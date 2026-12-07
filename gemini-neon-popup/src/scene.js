// src/scene.js — Silky 60fps 3D Pop-Up Book stage for Gemini 4 Neon (1080×1080) with Macro Close-Up Cinematography.
// Pure deterministic pose(t): zero state carried between frames, silky continuous motion & dynamic shallow DOF.
import * as THREE from "three";
import { DUR, T } from "../timeline.js";
import { clamp, lerp, seg, ease, glide, spring, stageSize, loadFonts } from "../motion.js";
import { createPost } from "./handmade.js";
import { toTexture, setMaxAniso, FONT } from "./paper.js";
import * as A from "./art.js";

const HP = Math.PI / 2;
const DEG = Math.PI / 180;

// Book physical dimensions tuned for 1:1 (1080×1080) heroic & macro close-up framing
const BW = 5.4;
const BD = 3.2;
const FLOOR_Y = 0.068;
const PIV_Y = 0.09;

// Smooth keyframe interpolation: [[t, val, easeFn?], ...]
function track(keys) {
  const isArr = Array.isArray(keys[0][1]);
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t < keys[i][0]) {
        const [t0, v0] = keys[i - 1];
        const [t1, v1, e] = keys[i];
        const u = t1 > t0 ? (e || ease.inOutCubic)((t - t0) / (t1 - t0)) : 1;
        return isArr ? v0.map((a, k) => a + (v1[k] - a) * u) : v0 + (v1 - v0) * u;
      }
    }
    return keys[keys.length - 1][1];
  };
}

export async function initScene(canvasEl) {
  const { W, H } = stageSize();
  const renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  setMaxAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));

  // Load self-hosted subset fonts BEFORE drawing any canvas textures!
  await loadFonts([
    FONT.serif(900, 64),
    FONT.serif(700, 48),
    FONT.sans(700, 64),
    FONT.type(36),
  ]);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x110b08);
  scene.fog = new THREE.Fog(0x110b08, 17, 38);

  const camera = new THREE.PerspectiveCamera(31, W / H, 0.4, 80);
  const post = createPost(renderer, W, H);

  // ---------- Helpers ----------
  const tex = (c, o) => toTexture(c, o);
  const paperMat = (
    map,
    { alpha = false, side = THREE.DoubleSide, rough = 0.88, emissive = 0x000000, emissiveIntensity = 0 } = {}
  ) =>
    new THREE.MeshStandardMaterial({
      map,
      roughness: rough,
      metalness: 0.0,
      side,
      alphaTest: alpha ? 0.45 : 0,
      emissive,
      emissiveIntensity,
    });
  const geoPlane = (w, h, anchor = "center") => {
    const g = new THREE.PlaneGeometry(w, h);
    if (anchor === "bottom") g.translate(0, h / 2, 0);
    else if (anchor === "top") g.translate(0, -h / 2, 0);
    else if (anchor === "leftBottom") g.translate(w / 2, h / 2, 0);
    return g;
  };
  const flatGeo = (w, h) => new THREE.PlaneGeometry(w, h).rotateX(-HP);
  const mk = (geo, mat, { cast = true, receive = true } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  };
  const grp = (parent = scene) => {
    const g = new THREE.Group();
    parent.add(g);
    return g;
  };

  // ---------- Lights: warm practical desk spotlight + cool rim + bounce + switchable Neon lightbox light ----------
  const key = new THREE.SpotLight(0xffe0b8, 3.25, 0, 0.68, 0.85, 0);
  key.position.set(-6.5, 11.8, 9.2);
  key.target.position.set(-0.2, 0.4, 1.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 3.5;
  key.shadow.camera.far = 36;
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.015;
  key.shadow.radius = 2.8;
  scene.add(key, key.target);

  const rim = new THREE.DirectionalLight(0xd9e6ff, 0.56);
  rim.position.set(5.5, 7.0, -8.0);
  const bounce = new THREE.DirectionalLight(0xffd2a4, 0.48);
  bounce.position.set(8.0, 4.0, 6.5);
  const fill = new THREE.HemisphereLight(0xffeedc, 0x2a1e16, 0.7);
  scene.add(rim, bounce, fill);

  // Neon Lightbox practical internal glow lights (off until 9.50s!)
  const neonLight = new THREE.PointLight(0x18e6ff, 0, 9.5, 1.35);
  neonLight.position.set(0, 1.55, 0.65);
  scene.add(neonLight);

  const violetLight = new THREE.PointLight(0x7b61ff, 0, 8.5, 1.45);
  violetLight.position.set(0, 2.25, 1.25);
  scene.add(violetLight);

  // ---------- Walnut Table + Scattered Flat Grey Printouts ----------
  const tableTex = tex(A.drawTable(1024), { repeat: [6, 6] });
  const table = mk(
    new THREE.PlaneGeometry(42, 42).rotateX(-HP),
    new THREE.MeshStandardMaterial({ map: tableTex, roughness: 0.78, metalness: 0 }),
    { cast: false, receive: true }
  );
  scene.add(table);

  const printoutPlacements = [
    { x: -3.75, z: 0.75, rot: 0.24, w: 1.65, h: 2.05, seed: 101 },
    { x: -3.45, z: 3.15, rot: -0.18, w: 1.55, h: 1.95, seed: 102 },
    { x: 3.75, z: 0.65, rot: -0.26, w: 1.65, h: 2.05, seed: 103 },
    { x: 3.4, z: 3.1, rot: 0.21, w: 1.55, h: 1.95, seed: 104 },
    { x: -2.05, z: -1.45, rot: 0.14, w: 1.65, h: 2.05, seed: 105 },
    { x: 2.1, z: -1.35, rot: -0.15, w: 1.65, h: 2.05, seed: 106 },
  ];
  printoutPlacements.forEach((p, i) => {
    const m = mk(
      flatGeo(p.w, p.h),
      paperMat(tex(A.drawFlatPrintout(p.seed, i)), { rough: 0.95 }),
      { cast: false, receive: true }
    );
    m.position.set(p.x, 0.008 + i * 0.001, p.z);
    m.rotation.y = p.rot;
    scene.add(m);
  });

  // ---------- The Hardcover Pop-Up Book ----------
  const book = grp();
  const clothMat = new THREE.MeshStandardMaterial({
    map: tex(A.drawCover(1024, 620, false), { repeat: [2, 2] }),
    roughness: 0.85,
  });

  const bottomBoard = mk(new THREE.BoxGeometry(BW + 0.24, 0.055, BD + 0.2), clothMat);
  bottomBoard.position.set(0, 0.028, BD / 2);
  const spine = mk(new THREE.BoxGeometry(BW + 0.24, 0.14, 0.1), clothMat);
  spine.position.set(0, 0.07, -0.045);
  const pageBlock = mk(
    new THREE.BoxGeometry(BW - 0.06, 0.024, BD - 0.06),
    new THREE.MeshStandardMaterial({ color: 0xeee5d5, roughness: 0.95 })
  );
  pageBlock.position.set(0, 0.058, BD / 2);
  const floorPage = mk(flatGeo(BW, BD), paperMat(tex(A.drawFloorPage())), { cast: false, receive: true });
  floorPage.position.set(0, FLOOR_Y, BD / 2);
  book.add(bottomBoard, spine, pageBlock, floorPage);

  // Hinged top cover + perforated backdrop + Lightbox panel behind it
  const cover = grp(book);
  cover.position.set(0, PIV_Y, 0);
  const bf = grp(cover);
  bf.rotation.x = HP;

  const topBoard = mk(
    new THREE.BoxGeometry(BW + 0.24, BD + 0.2, 0.055).translate(0, (BD + 0.2) / 2 - 0.06, 0),
    clothMat
  );
  topBoard.position.z = -0.05;

  const coverTitleMesh = mk(
    new THREE.PlaneGeometry(BW + 0.06, BD + 0.04).rotateX(Math.PI),
    new THREE.MeshStandardMaterial({ map: tex(A.drawCover(1536, 920, true)), roughness: 0.62, metalness: 0.08 }),
    { cast: false, receive: true }
  );
  coverTitleMesh.position.set(0, BD / 2, -0.082);

  const unlitBack = mk(
    geoPlane(BW - 0.04, BD - 0.04, "bottom"),
    paperMat(tex(A.drawUnlitBackplate()), { rough: 0.92 }),
    { cast: false, receive: true }
  );
  unlitBack.position.set(0, 0.02, -0.014);

  const lightboxMat = new THREE.MeshBasicMaterial({
    map: tex(A.drawLightboxArt()),
    transparent: true,
    opacity: 0,
    toneMapped: false,
  });
  const lightboxPlane = new THREE.Mesh(geoPlane(BW - 0.04, BD - 0.04, "bottom"), lightboxMat);
  lightboxPlane.position.set(0, 0.02, -0.008);

  const backMask = mk(
    geoPlane(BW, BD, "bottom"),
    paperMat(tex(A.drawBackdropMask()), { alpha: true, rough: 0.92 }),
    { cast: true, receive: true }
  );
  backMask.position.set(0, 0, 0.012);

  bf.add(topBoard, coverTitleMesh, unlitBack, lightboxPlane, backMask);

  // ---------- 3 Physical Pull-Tabs along front edge of book ----------
  const TAB_XS = [-1.52, 0.0, 1.52];
  const TAB_STRIP_COLS = [0x267570, 0xc78424, 0x0fa3c2];
  const tabs = TAB_XS.map((x, i) => {
    const g = grp(book);
    const strip = mk(
      flatGeo(0.56, 1.05),
      new THREE.MeshStandardMaterial({ color: TAB_STRIP_COLS[i], roughness: 0.92 }),
      { cast: false, receive: true }
    );
    strip.position.set(0, 0.001, -0.34);
    const m = mk(flatGeo(1.26, 0.54), paperMat(tex(A.drawPullTab(i)), { alpha: true }));
    m.position.set(0, 0.005, 0.2);
    g.add(strip, m);
    g.position.set(x, FLOOR_Y + 0.008, BD - 0.12);
    return g;
  });

  // ---------- Advantage 1 Props: H · Ne · C Family Tier Standees + Mechanical Dial ----------
  const familyGrp = grp(book);
  const makeStandee = (w, h, texCanvas, parent = familyGrp) => {
    const piv = grp(parent);
    const mesh = mk(geoPlane(w, h, "bottom"), paperMat(tex(texCanvas), { alpha: true }));
    piv.add(mesh);
    return piv;
  };

  const cardH = makeStandee(1.42, 1.66, A.drawFamilyCard("hydrogen"));
  const cardC = makeStandee(1.42, 1.66, A.drawFamilyCard("carbon"));
  const cardNe = makeStandee(1.74, 2.18, A.drawFamilyCard("neon"));

  const dialPiv = grp(bf);
  const dialMesh = mk(geoPlane(3.25, 0.88, "top"), paperMat(tex(A.drawFamilyDial()), { alpha: true }));
  const dialNeedle = mk(geoPlane(0.24, 0.3, "bottom"), paperMat(tex(A.drawDialNeedle()), { alpha: true }));
  dialNeedle.position.set(0, -0.74, 0.032);
  dialPiv.add(dialMesh, dialNeedle);
  dialPiv.position.set(0, BD - 0.16, 0.16);

  // ---------- Advantage 2 Props: Speed × Depth (Taller Code Card, Smooth Gears, 4-Panel Accordion, Banner) ----------
  const speedGrp = grp(book);

  const codeStandee = makeStandee(2.14, 1.72, A.drawCodeCard(), speedGrp);

  const gearRig = grp(speedGrp);
  const gearA = mk(geoPlane(0.92, 0.92), paperMat(tex(A.drawGear(12, "#c89d6b", 501)), { alpha: true }));
  gearA.position.set(0.0, 0.52, 0.025);
  const gearB = mk(geoPlane(0.68, 0.68), paperMat(tex(A.drawGear(9, "#2d8a84", 502)), { alpha: true }));
  gearB.position.set(0.58, 0.9, 0.05);
  gearRig.add(gearA, gearB);

  const accBase = grp(speedGrp);
  accBase.position.set(-0.04, FLOOR_Y, 1.44);
  const ACC_W = 0.68;
  const ACC_H = 1.24;
  const accPanels = [];
  for (let i = 0; i < 4; i++) {
    const hinge = grp(accBase);
    const panel = mk(
      geoPlane(ACC_W, ACC_H, "leftBottom"),
      paperMat(tex(A.drawAccordionPanel(i)), { alpha: true })
    );
    hinge.add(panel);
    accPanels.push(hinge);
  }

  const speedBannerPiv = grp(bf);
  const speedBannerMesh = mk(
    geoPlane(3.75, 0.78, "top"),
    paperMat(tex(A.drawSpeedDepthBanner()), { alpha: true })
  );
  speedBannerPiv.add(speedBannerMesh);
  speedBannerPiv.position.set(0, BD - 0.36, 0.24);

  // ---------- Advantage 3 Props: 6 Domino 1M Context Archways + Warm-Ivory 3D Origami Star + Mini Sparks + Plaque ----------
  const archGrp = grp(book);
  const arches = [];
  for (let i = 0; i < 6; i++) {
    const piv = grp(archGrp);
    const scale = 0.86 + i * 0.045;
    const w = 3.55 * scale;
    const h = 2.35 * scale;
    const mat = paperMat(tex(A.drawContextArch(i)), {
      alpha: true,
      rough: 0.88,
      emissive: i < 4 ? 0x0d5c75 : 0x062030,
      emissiveIntensity: 0,
    });
    const m = mk(geoPlane(w, h, "bottom"), mat);
    piv.add(m);
    // Subtle grounded contact-shadow fold tabs under the front arch feet so it seats flush on the floor page!
    if (i === 5) {
      const footMat = new THREE.MeshBasicMaterial({ color: 0x1a1410, transparent: true, opacity: 0.24 });
      const footL = new THREE.Mesh(flatGeo(0.72, 0.14), footMat);
      footL.position.set(-1.38, 0.004, 0.02);
      const footR = new THREE.Mesh(flatGeo(0.72, 0.14), footMat);
      footR.position.set(1.38, 0.004, 0.02);
      piv.add(footL, footR);
    }
    piv.position.set(0, FLOOR_Y, 0.48 + i * 0.36);
    arches.push({ piv, mat });
  }

  // Upgraded Warm-Ivory 3D Folded Origami 4-Point Gemini Spark (high contrast against cyan backlit lightbox!)
  const starRig = grp(book);
  const starTex = tex(A.drawOrigamiStar());
  const starMat = new THREE.MeshStandardMaterial({
    map: starTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.48,
    metalness: 0.05,
    emissive: new THREE.Color(0x18c4e8),
    emissiveMap: starTex,
    emissiveIntensity: 0.0,
  });
  const starPlane1 = mk(geoPlane(1.38, 1.38), starMat);
  const starPlane2 = mk(geoPlane(1.38, 1.38), starMat);
  starPlane2.rotation.y = HP;
  starRig.add(starPlane1, starPlane2);

  // 6 Floating Cut-Paper Mini Sparks
  const sparkConfigs = [
    { x: -1.12, y: 1.50, z: 1.25, s: 0.24, col: "#3cf2ff", ph: 0.0 },
    { x: 1.15, y: 1.46, z: 1.32, s: 0.22, col: "#9b85ff", ph: 1.2 },
    { x: -0.76, y: 0.72, z: 1.85, s: 0.20, col: "#d9b460", ph: 2.4 },
    { x: 0.82, y: 0.78, z: 1.78, s: 0.20, col: "#3cf2ff", ph: 3.6 },
    { x: -1.72, y: 1.94, z: 0.82, s: 0.20, col: "#9b85ff", ph: 4.5 },
    { x: 1.72, y: 1.96, z: 0.85, s: 0.20, col: "#3cf2ff", ph: 5.4 },
  ];
  const miniSparks = sparkConfigs.map((cfg) => {
    const tSpark = tex(A.drawMiniSpark(cfg.col));
    const mat = new THREE.MeshStandardMaterial({
      map: tSpark,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.4,
      emissive: new THREE.Color(cfg.col),
      emissiveMap: tSpark,
      emissiveIntensity: 0,
    });
    const m = mk(geoPlane(cfg.s, cfg.s), mat, { cast: false, receive: false });
    book.add(m);
    return { m, mat, cfg };
  });

  // Front illuminated 1M Context Plaque
  const plaquePiv = grp(book);
  const plaqueMat = paperMat(tex(A.drawContextPlaque()), {
    alpha: true,
    rough: 0.72,
    emissive: 0x0e6e8a,
    emissiveIntensity: 0,
  });
  const plaqueMesh = mk(geoPlane(2.75, 0.66, "bottom"), plaqueMat);
  plaquePiv.add(plaqueMesh);

  // ---------- Shot 5 Props: Elevated Airy Hero Marquee Banner ("GEMINI 4 NEON") ----------
  const marqueePiv = grp(bf);
  const marqueeMat = paperMat(tex(A.drawHeroMarquee()), {
    alpha: true,
    rough: 0.65,
    emissive: 0x0a3852,
    emissiveIntensity: 0,
  });
  const marqueeMesh = mk(geoPlane(4.55, 1.24, "top"), marqueeMat);
  marqueePiv.add(marqueeMesh);

  // ---------- Silky Macro Close-Up Camera Choreography ----------
  // 0.0–1.75s: Wide walnut desk establishing → opens book
  // 1.75–5.15s: MACRO CLOSE-UP #1 on Family Tier & NEON Hero Card + gentle 3D parallax orbit
  // 5.15–8.60s: MACRO CLOSE-UP #2A on Code & Spinning Gears (left) → silky lateral macro pan to #2B 4-Panel Accordion (right)
  // 8.60–11.45s: MACRO CLOSE-UP #3 diving low down the central axis into the 1M illuminated archway tunnel & origami star
  // 11.45–14.0s: Silky pull-back to full 1:1 gallery hero shot with all 3 pulled tabs & GEMINI 4 NEON marquee
  const camPos = track([
    [0.0, [0.48, 6.8, 10.1]],
    [1.65, [0.05, 5.2, 9.6], ease.inOutCubic],
    // Advantage 1: Macro Close-Up on NEON Hero Card + Full Dial (zero top/bottom clip!)
    [2.55, [-0.32, 2.85, 7.25], ease.inOutCubic],
    [3.65, [-0.26, 2.68, 6.95], ease.inOutSine],
    [4.90, [0.30, 2.72, 7.05], ease.inOutSine],
    // Advantage 2A: Macro Close-Up LEFT on </> CODE & silky spinning cardboard gears
    [5.80, [-1.30, 2.12, 5.80], ease.inOutCubic],
    [6.85, [-1.14, 2.08, 5.65], ease.inOutSine],
    // Advantage 2B: Silky Macro Lateral Pan RIGHT to ALL 4 panels of Z-fold Accordion
    [7.55, [1.14, 2.18, 6.45], ease.inOutCubic],
    [8.45, [1.28, 2.15, 6.38], ease.inOutSine],
    // Advantage 3: Low Macro Tunnel Close-Up on 1M Context Arch + Origami Star + 1M Plaque (100% uncropped!)
    [9.35, [0.0, 2.75, 8.35], ease.inOutCubic],
    [10.25, [0.0, 2.68, 7.95], glide],
    [11.30, [0.20, 2.72, 8.05], ease.inOutSine],
    // Resolve: Silky Pull-Back to iconic full-book 1:1 hero frame
    [12.35, [0.0, 6.12, 12.2], ease.inOutCubic],
    [DUR, [0.0, 6.08, 12.12], ease.inOutSine],
  ]);

  const camLook = track([
    [0.0, [0.0, 0.28, 1.55]],
    [1.65, [0.0, 1.12, 1.25], ease.inOutCubic],
    // Advantage 1 look targets (centers NEON card + full THE SWEET SPOT dial!)
    [2.55, [0.0, 1.54, 0.95], ease.inOutCubic],
    [3.65, [0.0, 1.52, 0.95], ease.inOutSine],
    [4.90, [0.0, 1.52, 0.95], ease.inOutSine],
    // Advantage 2A look target (Code card + gears)
    [5.80, [-1.20, 0.94, 1.48], ease.inOutCubic],
    [6.85, [-1.16, 0.94, 1.48], ease.inOutSine],
    // Advantage 2B look target (ALL 4 accordion panels centered cleanly!)
    [7.55, [1.16, 0.84, 1.42], ease.inOutCubic],
    [8.45, [1.22, 0.84, 1.42], ease.inOutSine],
    // Advantage 3 look target (1M tunnel + origami star + 1M plaque all framed crisply!)
    [9.35, [0.0, 1.20, 1.25], ease.inOutCubic],
    [10.25, [0.0, 1.16, 1.45], glide],
    [11.30, [0.0, 1.16, 1.45], ease.inOutSine],
    // Resolve look target
    [12.35, [0.0, 1.42, 1.30], ease.inOutCubic],
    [DUR, [0.0, 1.42, 1.30]],
  ]);

  // ---------- Pure deterministic silky continuous pose(t) ----------
  function renderFrame(rawT) {
    const t = clamp(rawT, 0, DUR);

    // 1. Silky continuous camera pose (ZERO jitter!)
    const cp = camPos(t);
    const cl = camLook(t);
    camera.position.set(cp[0], cp[1], cp[2]);
    camera.lookAt(cl[0], cl[1], cl[2]);

    // 2. Smooth Hardcover Book Opening (0.30s -> 1.65s) with gentle damped settle
    const openU = ease.inOutCubic(seg(t, T.bookOpen0, T.bookOpen1));
    const settleBounce =
      t > T.bookOpen1 ? Math.sin((t - T.bookOpen1) * 14) * Math.exp(-(t - T.bookOpen1) * 6.5) * 0.022 : 0;
    cover.rotation.x = lerp(0, -HP, openU) + settleBounce;

    // 3. Smooth Pull-Tabs sliding out along front edge
    const pull1 = spring(t - T.tab1Pull0, { freq: 2.3, damp: 0.78 });
    const pull2 = spring(t - T.tab2Pull0, { freq: 2.3, damp: 0.78 });
    const pull3 = spring(t - T.tab3Pull0, { freq: 2.2, damp: 0.76 });
    const tabPulls = [pull1, pull2, pull3];
    tabs.forEach((tb, i) => {
      tb.visible = openU > 0.55;
      const slide = lerp(0.02, 0.72, tabPulls[i]);
      const pullVel =
        i === 0
          ? Math.sin(seg(t, T.tab1Pull0, T.tab1Pull1) * Math.PI)
          : i === 1
            ? Math.sin(seg(t, T.tab2Pull0, T.tab2Pull1) * Math.PI)
            : Math.sin(seg(t, T.tab3Pull0, T.tab3Pull1) * Math.PI);
      tb.position.set(TAB_XS[i], FLOOR_Y + 0.008 + pullVel * 0.028, BD - 0.1 + slide);
      tb.rotation.set(-pullVel * 0.04, (i - 1) * 0.065 * clamp(tabPulls[i], 0, 1.1), 0);
    });

    // 4. Advantage 1: Family Tier Cards (H, C, NEON) + Mechanical Dial (silky springs!)
    const famTuck = ease.inOutCubic(seg(t, T.familyTuck0, T.familyTuck1));
    const popH = spring(t - T.popH, { freq: 2.6, damp: 0.68 }) * (1 - famTuck);
    const popC = spring(t - T.popC, { freq: 2.6, damp: 0.68 }) * (1 - famTuck);
    const popNe = spring(t - T.popNe, { freq: 2.4, damp: 0.62 }) * (1 - famTuck);
    const popDial = spring(t - T.dialSet, { freq: 2.5, damp: 0.72 }) * (1 - famTuck);

    const poseStandee = (obj, u, baseX, baseZ, baseYaw) => {
      obj.visible = u > 0.008;
      obj.position.set(baseX, FLOOR_Y, baseZ);
      obj.rotation.set(lerp(-HP, 0, clamp(u, 0, 1.16)), baseYaw, 0);
    };
    poseStandee(cardH, popH, -1.66, 0.88, 10 * DEG);
    poseStandee(cardC, popC, 1.66, 0.88, -10 * DEG);
    poseStandee(cardNe, popNe, 0.0, 1.12, 0);

    dialPiv.visible = popDial > 0.01;
    dialPiv.position.set(0, BD - 0.16, 0.16);
    dialPiv.rotation.set(lerp(-HP, 0, clamp(popDial, 0, 1.1)), 0, 0);
    const needleX = track([
      [T.dialSet, -0.82],
      [T.dialSet + 0.28, 0.40, ease.inOutCubic],
      [T.dialSet + 0.65, 0.0, ease.outBack],
    ])(t);
    dialNeedle.position.set(needleX, -0.74, 0.032);

    // 5. Advantage 2: Speed × Depth (Code Card, Smooth Spinning Gears, 4-Panel Accordion, Banner)
    const midTuck = ease.inOutCubic(seg(t, T.midTuck0, T.midTuck1));
    const popCode = spring(t - T.gearsPop, { freq: 2.5, damp: 0.72 }) * (1 - midTuck);
    const popGear = spring(t - (T.gearsPop + 0.06), { freq: 2.4, damp: 0.7 }) * (1 - midTuck);
    const popAcc = ease.outCubic(seg(t, T.accPop, T.accPop + 0.85)) * (1 - midTuck);
    const popSpBanner = spring(t - T.bannerPop, { freq: 2.5, damp: 0.74 }) * (1 - midTuck);

    poseStandee(codeStandee, popCode, -1.24, 1.48, 6 * DEG);

    gearRig.visible = popGear > 0.01;
    gearRig.position.set(-1.94, FLOOR_Y, 1.72);
    gearRig.rotation.set(lerp(-HP, 0, clamp(popGear, 0, 1.12)), 6 * DEG, 0);
    const spinT = Math.max(0, t - T.gearsPop);
    // Ultra-silky continuous interlocking gear rotation!
    gearA.rotation.z = -spinT * 2.9;
    gearB.rotation.z = spinT * 2.9 * (12 / 9) + 0.35;

    // 4-panel Z-fold paper accordion unfolding silky-smoothly along +X
    accBase.visible = popAcc > 0.01;
    const alpha = lerp(82 * DEG, 22 * DEG, clamp(popAcc, 0, 1));
    let ax = 0, az = 0;
    for (let i = 0; i < 4; i++) {
      const sign = i % 2 === 0 ? 1 : -1;
      const p = accPanels[i];
      const panelStand = spring(t - (T.accPop + i * 0.085), { freq: 2.7, damp: 0.72 }) * (1 - midTuck);
      p.position.set(ax, 0, az);
      p.rotation.set(lerp(-HP, 0, clamp(panelStand, 0, 1.1)), -sign * alpha, 0);
      ax += ACC_W * Math.cos(alpha);
      az += sign * ACC_W * Math.sin(alpha);
    }

    speedBannerPiv.visible = popSpBanner > 0.01;
    speedBannerPiv.position.set(0, BD - 0.36, 0.24);
    speedBannerPiv.rotation.set(lerp(-HP, 0, clamp(popSpBanner, 0, 1.08)), 0, 0);

    // 6. Advantage 3: Signature Moment @ 9.50s — Instant Neon Lightbox Ignition + 6 Domino Arches + Warm-Ivory Origami Star
    const neonOn = ease.outExpo(seg(t, T.lightboxOn, T.lightboxOn + 0.24));
    const breathPulse = t >= T.lightboxOn ? 0.96 + 0.04 * Math.sin((t - T.lightboxOn) * 3.2) : 0;
    const lit = neonOn * breathPulse;

    key.intensity = lerp(3.25, 1.82, neonOn);
    fill.intensity = lerp(0.7, 0.48, neonOn);
    lightboxMat.opacity = clamp(lit * 1.06, 0, 1);
    neonLight.intensity = lit * 4.2;
    violetLight.intensity = lit * 2.2;

    // 6 Domino 1M Context Archways springing up RIGHT on 9.50s (68ms silky wave)
    arches.forEach(({ piv, mat }, i) => {
      const u = spring(t - (T.arch0 + i * 0.068), { freq: 2.8, damp: 0.7 });
      piv.visible = u > 0.008;
      piv.position.set(0, FLOOR_Y, 0.48 + i * 0.36);
      piv.rotation.set(lerp(-HP, 0, clamp(u, 0, 1.1)), 0, 0);
      mat.emissiveIntensity = lit * (i < 4 ? 0.52 : 0.18);
    });

    // Warm-ivory 3D Origami 4-point Gemini Star rising & smoothly gliding inside the tunnel
    const starU = spring(t - T.starRise0, { freq: 2.1, damp: 0.74 });
    starRig.visible = starU > 0.008;
    const hoverY = t > T.starRise0 ? Math.sin((t - T.starRise0) * 2.6) * 0.055 * clamp(starU, 0, 1) : 0;
    const marqueeDrop = spring(t - T.marquee0, { freq: 2.3, damp: 0.78 });
    const starTargetY = lerp(1.32, 1.18, clamp(marqueeDrop, 0, 1));
    starRig.position.set(0, lerp(FLOOR_Y + 0.08, starTargetY, clamp(starU, 0, 1.06)) + hoverY, 1.58);
    starRig.scale.setScalar(lerp(0.05, 1.0, clamp(starU, 0, 1.05)));
    starRig.rotation.set(0, lerp(-Math.PI * 0.65, 0.25, clamp(starU, 0, 1)) + Math.max(0, t - T.starRise0) * 0.62, 0);
    starMat.emissiveIntensity = lit * 0.45;

    // 6 Floating Cut-Paper Mini Sparks gliding gently
    miniSparks.forEach(({ m, mat, cfg }, i) => {
      const spU = spring(t - (T.arch0 + 0.14 + i * 0.065), { freq: 2.5, damp: 0.7 });
      m.visible = spU > 0.01;
      const bob = Math.sin(t * 2.4 + cfg.ph) * 0.05;
      m.position.set(cfg.x, lerp(FLOOR_Y, cfg.y, clamp(spU, 0, 1.05)) + bob, cfg.z);
      m.scale.setScalar(clamp(spU, 0.01, 1.06));
      m.rotation.set(0, Math.sin(t * 1.4 + cfg.ph) * 0.35, Math.cos(t * 1.8 + cfg.ph) * 0.12);
      mat.emissiveIntensity = lit * 0.85;
    });

    // Front 1M Context plaque glides up cleanly at 9.7s, folds away smoothly as camera pulls back for Hero Marquee
    const plaqueUp = spring(t - (T.lightboxOn + 0.20), { freq: 2.6, damp: 0.75 });
    const plaqueDown = ease.inOutCubic(seg(t, T.marquee0 - 0.15, T.marquee0 + 0.25));
    const pU = plaqueUp * (1 - plaqueDown);
    plaquePiv.visible = pU > 0.01;
    plaquePiv.position.set(0, FLOOR_Y, 2.58);
    plaquePiv.rotation.set(lerp(-HP, -0.15, clamp(pU, 0, 1.06)), 0, 0);
    plaqueMat.emissiveIntensity = lit * 0.35;

    // 7. Shot 5: Elevated Hero Marquee Banner ("GEMINI 4 NEON") gliding cleanly at top of open book
    marqueePiv.visible = marqueeDrop > 0.01;
    marqueePiv.position.set(0, BD + 0.12, 0.34);
    marqueePiv.rotation.set(lerp(-HP, 0.04, clamp(marqueeDrop, 0, 1.05)), 0, 0);
    marqueeMat.emissiveIntensity = lit * 0.28;

    // 8. Cinematic Dynamic Depth-of-Field (tracks exact close-up subject distance; ZERO boil/flicker!)
    const focusDist = camera.position.distanceTo(new THREE.Vector3(cl[0], cl[1], cl[2]));
    // Tighter creamy shallow bokeh during macro close-ups (t in 2.0–11.4s), wider sharp DOF in full-book hero shots!
    const isMacro = seg(t, 1.8, 2.5) * (1 - seg(t, 11.4, 12.2));
    post.uniforms.focusDist.value = focusDist;
    post.uniforms.focusRange.value = lerp(5.8, 2.8, isMacro);
    post.uniforms.maxBlur.value = lerp(2.2, 3.8, isMacro);
    post.uniforms.seed.value = 0.0; // Static ultra-fine paper grain: zero frame-to-frame shimmer!
    post.uniforms.boil.value = 0.0;
    post.uniforms.flicker.value = 1.0;
    post.uniforms.neonBloom.value = lit;

    post.render(scene, camera);
  }

  return { renderFrame, DUR };
}
