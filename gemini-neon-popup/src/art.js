// src/art.js — Procedural cut-paper illustrations, cloth cover, walnut table, pull-tabs, standees, and lightbox graphics.
import {
  canvas,
  paperFill,
  cutPath,
  rrPath,
  shadowed,
  stickerMargin,
  label,
  stampDistress,
  drawCardboard,
  FONT,
} from "./paper.js";
import { stream } from "./handmade.js";

export const PAL = {
  ink: "#1a1714",
  inkSoft: "#443f38",
  cream: "#f4ede0",
  creamDeep: "#e9dfd0",
  sticker: "#fbf7ef",
  navy: "#172338",
  navyDark: "#0f1829",
  gold: "#d9b460",
  teal: "#2d8a84",
  tealLight: "#d8ece9",
  amber: "#d9932e",
  amberLight: "#f7ebd5",
  carbon: "#5c5852",
  carbonLight: "#a7a39c",
  neon: "#18e6ff",
  neonDeep: "#0ea5c6",
  violet: "#7b61ff",
  printout: "#d7d3cb",
};

// ------------------------------------------------------------------ Walnut desk tabletop
export function drawTable(size = 1024) {
  const c = canvas(size, size);
  const g = c.getContext("2d");
  const r = stream(4242);
  g.fillStyle = "#5a4230";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 240; i++) {
    const y0 = r() * size;
    const k = 1 + Math.floor(r() * 3);
    const amp = 3 + r() * 14;
    const ph = r() * Math.PI * 2;
    const dark = r() < 0.62;
    g.strokeStyle = dark
      ? `rgba(34,21,12,${0.08 + r() * 0.16})`
      : `rgba(155,116,80,${0.06 + r() * 0.12})`;
    g.lineWidth = 1 + r() * (dark ? 4.5 : 2.5);
    for (const off of [-size, 0, size]) {
      g.beginPath();
      for (let x = 0; x <= size; x += 16) {
        const y =
          y0 +
          off +
          Math.sin((x / size) * Math.PI * 2 * k + ph) * amp +
          Math.sin((x / size) * Math.PI * 2 * (k * 3 + 1) + ph * 1.7) * amp * 0.28;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  for (let i = 0; i < 5500; i++) {
    g.fillStyle = `rgba(18,10,5,${r() * 0.14})`;
    g.fillRect(r() * size, r() * size, 1 + r() * 2, 1);
  }
  return c;
}

// ------------------------------------------------------------------ Flat grey desk printouts (contrasting backdrop props)
export function drawFlatPrintout(seed = 101, variant = 0) {
  const w = 512, h = 640;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const r = stream(seed);
  paperFill(g, w, h, PAL.printout, { seed, fibres: 0.7, mottle: 0.04, speck: 1.2 });
  g.strokeStyle = "rgba(70,66,60,0.22)";
  g.lineWidth = 3;
  g.strokeRect(22, 22, w - 44, h - 44);
  g.fillStyle = "rgba(85,82,78,0.45)";
  g.fillRect(54, 58, 220, 18);
  g.fillStyle = "rgba(95,92,88,0.28)";
  for (let i = 0; i < 14; i++) {
    const y = 110 + i * 32;
    const len = 180 + r() * 220;
    g.fillRect(54, y, Math.min(len, w - 108), 10);
  }
  if (variant % 2 === 1) {
    g.strokeStyle = "rgba(80,76,72,0.32)";
    g.strokeRect(54, 410, 180, 130);
    g.strokeRect(256, 410, 180, 130);
  }
  return c;
}

// ------------------------------------------------------------------ Linen hardcover cloth & stamped gold/neon title
export function drawCover(w = 1536, h = 920, withTitle = true) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const r = stream(77);
  g.fillStyle = PAL.navy;
  g.fillRect(0, 0, w, h);
  // Subtle bookcloth weave
  for (let y = 0; y < h; y += 3) {
    g.fillStyle = `rgba(255,255,255,${0.018 + r() * 0.025})`;
    g.fillRect(0, y, w, 1);
  }
  for (let x = 0; x < w; x += 3) {
    g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`;
    g.fillRect(x, 0, 1, h);
  }
  if (withTitle) {
    // Embossed gold foil double frame
    g.strokeStyle = PAL.gold;
    g.lineWidth = 6;
    g.strokeRect(72, 64, w - 144, h - 128);
    g.lineWidth = 2.5;
    g.strokeRect(94, 86, w - 188, h - 172);

    // Corner filigree ticks
    for (const [cx, cy] of [[116, 108], [w - 116, 108], [116, h - 108], [w - 116, h - 108]]) {
      g.fillStyle = PAL.gold;
      g.beginPath();
      g.arc(cx, cy, 6, 0, Math.PI * 2);
      g.fill();
    }

    // Small 4-point foil spark above title
    drawSpark(g, w / 2, 200, 38, PAL.neon);

    // Main embossed title
    label(g, "GEMINI 4", w / 2, 350, {
      font: FONT.sans(700, 168),
      color: PAL.gold,
      spacing: 14,
    });

    // Neon foil pill strip
    g.save();
    g.beginPath();
    rrPath(g, w / 2 - 220, 468, 440, 114, 18);
    g.fillStyle = "#102d44";
    g.fill();
    g.strokeStyle = PAL.neon;
    g.lineWidth = 5;
    g.stroke();
    g.restore();
    label(g, "NEON", w / 2, 526, {
      font: FONT.sans(700, 86),
      color: PAL.neon,
      spacing: 24,
    });

    // Subtitle in warm gold Chinese serif
    label(g, "立体书 · 精装版", w / 2, 672, {
      font: FONT.serif(700, 48),
      color: PAL.gold,
      spacing: 12,
    });

    // Three element dots (H · Ne · C)
    const dots = [
      { x: w / 2 - 92, col: PAL.teal },
      { x: w / 2, col: PAL.neon },
      { x: w / 2 + 92, col: PAL.carbonLight },
    ];
    for (const d of dots) {
      g.beginPath();
      g.arc(d.x, 766, 13, 0, Math.PI * 2);
      g.fillStyle = d.col;
      g.fill();
    }
    stampDistress(g, 0, 0, w, h, 9, 0.08);
  }
  return c;
}

export function drawPaperSheet(w, h, color = PAL.cream, seed = 801) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, color, { seed, fibres: 1.15, mottle: 0.055, speck: 1.0 });
  return c;
}

// ------------------------------------------------------------------ Floor page with subtle ruled folding lines & slots
export function drawFloorPage(w = 1536, h = 920) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, PAL.cream, { seed: 805, fibres: 1.25, mottle: 0.06 });

  // Delicate architectural crease lines & fold marks
  g.strokeStyle = "rgba(80,64,46,0.16)";
  g.lineWidth = 2;
  g.setLineDash([12, 10]);
  g.beginPath();
  g.moveTo(70, 210); g.lineTo(w - 70, 210);
  g.moveTo(70, 490); g.lineTo(w - 70, 490);
  g.moveTo(w / 2, 48); g.lineTo(w / 2, h - 48);
  g.stroke();
  g.setLineDash([]);

  // 3 pull-tab die-cut slots along the front edge
  const slotXs = [w * 0.24, w * 0.5, w * 0.76];
  for (const sx of slotXs) {
    g.fillStyle = "rgba(35,24,14,0.34)";
    g.fillRect(sx - 115, h - 68, 230, 14);
    g.strokeStyle = "rgba(255,255,255,0.45)";
    g.lineWidth = 2;
    g.strokeRect(sx - 115, h - 68, 230, 14);
  }

  // Subtle corner stamp
  label(g, "GEMINI 4 · POP-UP STAGE", w - 250, 48, {
    font: FONT.type(24),
    color: "rgba(68,63,56,0.42)",
    spacing: 2,
  });
  return c;
}

// ------------------------------------------------------------------ Perforated Backdrop (cut-out arch reveals lightbox behind!)
export function drawBackdropMask(w = 1536, h = 920) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, PAL.cream, { seed: 811, fibres: 1.2, mottle: 0.05 });

  // Outer frame rule
  g.strokeStyle = "rgba(23,35,56,0.22)";
  g.lineWidth = 3;
  g.strokeRect(46, 46, w - 92, h - 92);

  // Subtle top geometric ticks
  g.strokeStyle = "rgba(23,35,56,0.16)";
  g.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    const x = w / 2 + i * 74;
    const len = i % 2 === 0 ? 22 : 12;
    g.beginPath();
    g.moveTo(x, 62);
    g.lineTo(x, 62 + len);
    g.stroke();
  }

  // Punch out central architectural arch window (transparent hole → shows dark indigo / glowing lightbox behind!)
  const archW = 1040, archH = 650;
  const ax = (w - archW) / 2, ay = h - archH - 42;
  g.save();
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = "#000000";
  g.beginPath();
  g.moveTo(ax, h - 42);
  g.lineTo(ax, ay + 240);
  g.quadraticCurveTo(ax, ay, w / 2, ay);
  g.quadraticCurveTo(ax + archW, ay, ax + archW, ay + 240);
  g.lineTo(ax + archW, h - 42);
  g.closePath();
  g.fill();
  g.restore();

  // Crisp inner white paper thickness rim around the arch cut
  g.save();
  g.strokeStyle = "#fbf7ef";
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(ax, h - 42);
  g.lineTo(ax, ay + 240);
  g.quadraticCurveTo(ax, ay, w / 2, ay);
  g.quadraticCurveTo(ax + archW, ay, ax + archW, ay + 240);
  g.lineTo(ax + archW, h - 42);
  g.stroke();
  g.restore();

  return c;
}

// ------------------------------------------------------------------ Backlit Neon Lightbox Plate (sits behind the perforated arch)
export function drawLightboxArt(w = 1536, h = 920) {
  const c = canvas(w, h);
  const g = c.getContext("2d");

  // Deep midnight indigo base
  const bg = g.createRadialGradient(w / 2, h * 0.56, 30, w / 2, h * 0.56, 760);
  bg.addColorStop(0.0, "#6ff5ff");
  bg.addColorStop(0.24, "#18e6ff");
  bg.addColorStop(0.55, "#4257d6");
  bg.addColorStop(0.82, "#1c1f4a");
  bg.addColorStop(1.0, "#0e1528");
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  // Paper-cut concentric backlit rings (shadow-box depth rings)
  const radii = [560, 440, 325, 220];
  radii.forEach((rad, i) => {
    g.save();
    g.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.42)" : "rgba(24,230,255,0.52)";
    g.lineWidth = 4 - i * 0.5;
    g.beginPath();
    g.arc(w / 2, h * 0.58, rad, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  });

  // Radial light rays cut in paper style
  g.save();
  g.translate(w / 2, h * 0.58);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.rotate(Math.PI / 8);
    g.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.12)" : "rgba(123,97,255,0.16)";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-16, -640);
    g.lineTo(16, -640);
    g.closePath();
    g.fill();
  }
  g.restore();

  // Subtle paper fibers over lightbox so even lit it feels like backlit vellum paper!
  paperFill(g, w, h, null, { seed: 919, fibres: 0.55, mottle: 0.03, speck: 0.6 });
  return c;
}

// Unlit inner backing behind the arch (before 9.5s)
export function drawUnlitBackplate(w = 1536, h = 920) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, "#162033", { seed: 912, fibres: 0.9, mottle: 0.05, speck: 0.8 });
  // Faint blind-debossed concentric rings hinting at the hidden lightbox
  g.strokeStyle = "rgba(217,180,96,0.16)";
  g.lineWidth = 2.5;
  for (const rad of [440, 325, 220]) {
    g.beginPath();
    g.arc(w / 2, h * 0.58, rad, 0, Math.PI * 2);
    g.stroke();
  }
  return c;
}

// ------------------------------------------------------------------ 3 Physical Pull-Tabs along front edge
export function drawPullTab(idx) {
  const w = 520, h = 220;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const specs = [
    { col: PAL.teal, num: "01", text: "FAMILY", fg: "#fbf7ef" },
    { col: PAL.amber, num: "02", text: "SPEED×DEPTH", fg: "#1c1712" },
    { col: "#12b5d6", num: "03", text: "1M CONTEXT", fg: "#0b1926" },
  ];
  const sp = specs[idx];

  // Die-cut rounded pull-tab silhouette with thumb notch
  const shape = (ctx) => {
    rrPath(ctx, 18, 18, w - 36, h - 36, 36);
  };
  stickerMargin(g, shape, 10, PAL.sticker);
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  paperFill(g, w, h, sp.col, { seed: 300 + idx * 17, fibres: 1.0, mottle: 0.05 });
  // Dashed stitching line
  g.strokeStyle = idx === 0 ? "rgba(255,255,255,0.4)" : "rgba(18,22,28,0.28)";
  g.lineWidth = 3;
  g.setLineDash([10, 8]);
  g.beginPath();
  rrPath(g, 32, 32, w - 64, h - 64, 24);
  g.stroke();
  g.setLineDash([]);
  g.restore();

  // Pull arrow + crisp label
  label(g, `${sp.num} · ${sp.text}`, w / 2, h / 2 - 12, {
    font: FONT.sans(700, idx === 1 ? 42 : 46),
    color: sp.fg,
    spacing: 2,
  });
  label(g, "▼ PULL ▼", w / 2, h / 2 + 44, {
    font: FONT.type(26),
    color: sp.fg,
    alpha: 0.78,
    spacing: 4,
  });
  return c;
}

// ------------------------------------------------------------------ Shot 2: Family Tier Standees (Hydrogen / Neon / Carbon)
export function drawFamilyCard(kind) {
  const isHero = kind === "neon";
  const w = isHero ? 700 : 580;
  const h = isHero ? 880 : 680;
  const c = canvas(w, h);
  const g = c.getContext("2d");

  const pad = 28;
  const buildCard = (ctx) => {
    rrPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 26);
  };
  stickerMargin(g, buildCard, 18, PAL.sticker);

  g.save();
  g.beginPath();
  buildCard(g);
  g.clip();

  if (kind === "hydrogen") {
    paperFill(g, w, h, PAL.tealLight, { seed: 410, fibres: 1.1 });
    g.fillStyle = PAL.teal;
    g.fillRect(pad, pad, w - pad * 2, 130);
    label(g, "01 · H", w / 2, pad + 68, { font: FONT.type(44), color: PAL.sticker, spacing: 6 });
    // Minimal paper feather/bolt icon
    g.fillStyle = PAL.teal;
    g.beginPath();
    g.moveTo(w / 2 + 12, 215);
    g.lineTo(w / 2 - 52, 320);
    g.lineTo(w / 2 + 4, 320);
    g.lineTo(w / 2 - 22, 410);
    g.lineTo(w / 2 + 58, 292);
    g.lineTo(w / 2 + 2, 292);
    g.closePath();
    g.fill();

    label(g, "Hydrogen", w / 2, 492, { font: FONT.sans(700, 74), color: PAL.ink });
    label(g, "轻量疾速", w / 2, 578, { font: FONT.serif(900, 56), color: PAL.teal, spacing: 6 });
  } else if (kind === "carbon") {
    drawCardboard(g, w, h, 420, "#504c46");
    g.fillStyle = "#221f1c";
    g.fillRect(pad, pad, w - pad * 2, 130);
    label(g, "06 · C", w / 2, pad + 68, { font: FONT.type(46), color: "#f2d282", spacing: 6 });
    // High-contrast ivory stacked prism icon with crisp dark shadow
    shadowed(
      g,
      () => {
        g.fillStyle = "#ece4d4";
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          rrPath(g, w / 2 - 84 + i * 10, 218 + i * 56, 168 - i * 20, 40, 6);
          g.fill();
        }
      },
      { blur: 8, dx: 2, dy: 4, a: 0.35 }
    );
    label(g, "Carbon", w / 2, 492, { font: FONT.sans(700, 76), color: "#ffffff" });
    label(g, "重度深算", w / 2, 578, { font: FONT.serif(900, 58), color: "#f4d37e", spacing: 6 });
  } else {
    // NEON HERO CARD
    paperFill(g, w, h, "#f8f4ea", { seed: 430, fibres: 1.15 });
    // Rich indigo header block
    g.fillStyle = PAL.navy;
    g.fillRect(pad, pad, w - pad * 2, 160);
    label(g, "10 · Ne · CORE", w / 2, pad + 84, { font: FONT.type(44), color: PAL.neon, spacing: 5 });

    // Vivid electric cyan double frame inside card
    g.strokeStyle = PAL.neonDeep;
    g.lineWidth = 8;
    g.strokeRect(pad + 22, pad + 184, w - (pad + 22) * 2, h - pad * 2 - 208);

    // 4-point Gemini Star graphic in cut-paper cyan & violet
    drawSpark(g, w / 2, 345, 92, PAL.neonDeep);
    drawSpark(g, w / 2, 345, 52, PAL.neon);

    label(g, "NEON", w / 2, 530, { font: FONT.sans(700, 142), color: PAL.navy, spacing: 10 });

    // Stamped badge pill
    g.save();
    g.beginPath();
    rrPath(g, w / 2 - 220, 646, 440, 114, 18);
    g.fillStyle = PAL.navy;
    g.fill();
    g.strokeStyle = PAL.neon;
    g.lineWidth = 5;
    g.stroke();
    g.restore();
    label(g, "主力均衡", w / 2, 704, { font: FONT.serif(900, 68), color: PAL.neon, spacing: 14 });
    stampDistress(g, pad, pad, w - pad * 2, h - pad * 2, 431, 0.06);
  }
  g.restore();
  return c;
}

// Overhead arched dial gauge for Shot 2
export function drawFamilyDial() {
  const w = 960, h = 260;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const buildArc = (ctx) => {
    rrPath(ctx, 40, 32, w - 80, h - 64, 96);
  };
  stickerMargin(g, buildArc, 14, PAL.sticker);
  g.save();
  g.beginPath();
  buildArc(g);
  g.clip();
  paperFill(g, w, h, PAL.navy, { seed: 444, fibres: 0.7 });
  g.strokeStyle = PAL.gold;
  g.lineWidth = 4;
  g.beginPath();
  rrPath(g, 58, 48, w - 116, h - 96, 80);
  g.stroke();

  // Scale ticks
  for (let i = -8; i <= 8; i++) {
    const x = w / 2 + i * 32;
    const tall = i === 0 ? 44 : i % 4 === 0 ? 30 : 16;
    g.strokeStyle = i === 0 ? PAL.neon : "rgba(244,237,224,0.48)";
    g.lineWidth = i === 0 ? 8 : 3;
    g.beginPath();
    g.moveTo(x, h - 54);
    g.lineTo(x, h - 54 - tall);
    g.stroke();
  }
  label(g, "THE SWEET SPOT · 平衡之选", w / 2, 96, { font: FONT.serif(900, 42), color: PAL.neon, spacing: 4 });
  label(g, "H", 136, h - 76, { font: FONT.sans(700, 42), color: PAL.tealLight });
  label(g, "C", w - 136, h - 76, { font: FONT.sans(700, 42), color: PAL.carbonLight });
  g.restore();
  return c;
}

// ------------------------------------------------------------------ Shot 3: Speed × Depth (Code Card, Gears, 4-Panel Accordion, Banner)
export function drawGear(teeth = 12, color = "#c69c6d", seed = 501) {
  const size = 512;
  const c = canvas(size, size);
  const g = c.getContext("2d");
  const cx = size / 2, cy = size / 2, rOut = 215, rIn = 172;
  const gearShape = (ctx) => {
    for (let i = 0; i < teeth * 2; i++) {
      const a0 = (i / (teeth * 2)) * Math.PI * 2;
      const a1 = ((i + 0.7) / (teeth * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? rOut : rIn;
      const x0 = cx + Math.cos(a0) * rad;
      const y0 = cy + Math.sin(a0) * rad;
      const x1 = cx + Math.cos(a1) * rad;
      const y1 = cy + Math.sin(a1) * rad;
      if (i === 0) ctx.moveTo(x0, y0);
      else ctx.lineTo(x0, y0);
      ctx.lineTo(x1, y1);
    }
    ctx.closePath();
  };
  stickerMargin(g, gearShape, 12, PAL.sticker);
  g.save();
  g.beginPath();
  gearShape(g);
  g.clip();
  drawCardboard(g, size, size, seed, color);
  g.restore();

  // Center hole & brass brad pin
  g.beginPath();
  g.arc(cx, cy, 62, 0, Math.PI * 2);
  g.fillStyle = PAL.navy;
  g.fill();
  g.beginPath();
  g.arc(cx, cy, 24, 0, Math.PI * 2);
  g.fillStyle = PAL.gold;
  g.fill();
  return c;
}

export function drawCodeCard() {
  const w = 720, h = 580;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const build = (ctx) => rrPath(ctx, 24, 24, w - 48, h - 48, 24);
  stickerMargin(g, build, 16, PAL.sticker);
  g.save();
  g.beginPath();
  build(g);
  g.clip();
  paperFill(g, w, h, "#182438", { seed: 520, fibres: 0.7 });

  // Window header bar
  g.fillStyle = "#0e1726";
  g.fillRect(24, 24, w - 48, 92);
  const dotCols = [PAL.amber, PAL.teal, PAL.neon];
  dotCols.forEach((col, i) => {
    g.beginPath();
    g.arc(82 + i * 36, 70, 11, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
  });
  label(g, "</> CODE · 疾速编码", w / 2 + 48, 72, {
    font: FONT.serif(900, 38),
    color: PAL.cream,
    spacing: 2,
  });

  // Cut-paper stylized syntax blocks (tactile colored strips!)
  const lines = [
    { indent: 0, segs: [[110, PAL.neon], [190, PAL.cream], [90, PAL.amber]] },
    { indent: 46, segs: [[140, PAL.violet], [210, PAL.tealLight]] },
    { indent: 46, segs: [[88, PAL.amber], [260, PAL.cream]] },
    { indent: 92, segs: [[175, PAL.neon], [120, PAL.gold]] },
    { indent: 46, segs: [[130, PAL.teal], [180, PAL.cream]] },
    { indent: 0, segs: [[150, PAL.neon], [120, PAL.amber]] },
  ];
  lines.forEach((ln, row) => {
    let x = 76 + ln.indent;
    const y = 162 + row * 62;
    for (const [len, col] of ln.segs) {
      g.fillStyle = col;
      g.beginPath();
      rrPath(g, x, y, len, 32, 8);
      g.fill();
      x += len + 18;
    }
  });
  g.restore();
  return c;
}

export function drawAccordionPanel(idx) {
  const w = 360, h = 580;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const steps = [
    { num: "01", title: "PARSE", zh: "拆解", col: PAL.teal },
    { num: "02", title: "PLAN", zh: "规划", col: PAL.amber },
    { num: "03", title: "VERIFY", zh: "验证", col: PAL.violet },
    { num: "04", title: "SOLVE", zh: "求解", col: PAL.neonDeep },
  ];
  const st = steps[idx];
  const build = (ctx) => rrPath(ctx, 16, 16, w - 32, h - 32, 18);
  stickerMargin(g, build, 12, PAL.sticker);
  g.save();
  g.beginPath();
  build(g);
  g.clip();
  paperFill(g, w, h, PAL.cream, { seed: 550 + idx * 13, fibres: 1.1 });

  g.fillStyle = st.col;
  g.fillRect(16, 16, w - 32, 124);
  label(g, `STEP ${st.num}`, w / 2, 78, { font: FONT.type(42), color: "#fbf7ef", spacing: 4 });

  // Escalating bar height visualizing multi-step reasoning depth
  const barH = 78 + idx * 42;
  g.fillStyle = st.col;
  g.beginPath();
  rrPath(g, w / 2 - 64, 360 - barH, 128, barH, 14);
  g.fill();

  label(g, st.title, w / 2, 424, { font: FONT.sans(700, 56), color: PAL.ink });
  label(g, st.zh, w / 2, 498, { font: FONT.serif(900, 52), color: st.col, spacing: 6 });
  g.restore();
  return c;
}

export function drawSpeedDepthBanner() {
  const w = 1120, h = 230;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const build = (ctx) => rrPath(ctx, 22, 22, w - 44, h - 44, 24);
  stickerMargin(g, build, 16, PAL.sticker);
  g.save();
  g.beginPath();
  build(g);
  g.clip();
  paperFill(g, w, h, PAL.amberLight, { seed: 580, fibres: 1.0 });
  g.strokeStyle = PAL.amber;
  g.lineWidth = 8;
  g.strokeRect(36, 36, w - 72, h - 72);
  label(g, "快而深 · SPEED × DEPTH", w / 2, h / 2, {
    font: FONT.serif(900, 72),
    color: PAL.ink,
    spacing: 6,
  });
  g.restore();
  return c;
}

// ------------------------------------------------------------------ Shot 4: 1M Context Paper Archways (6 layered paper frames!)
export function drawContextArch(idx) {
  const w = 1024, h = 680;
  const c = canvas(w, h);
  const g = c.getContext("2d");

  // Outer arch paper silhouette with wide hollow center portal so layers nest in depth!
  const outer = (ctx) => {
    ctx.moveTo(40, h - 18);
    ctx.lineTo(40, 260);
    ctx.quadraticCurveTo(40, 24, w / 2, 24);
    ctx.quadraticCurveTo(w - 40, 24, w - 40, 260);
    ctx.lineTo(w - 40, h - 18);
    ctx.closePath();
  };

  // Gradient of paper shades from deep indigo (back) to crisp cream-white (front)
  const tones = ["#1e3252", "#26446b", "#2f5d84", "#4b849e", "#c9dfe6", "#f4ede0"];
  const col = tones[idx] || PAL.cream;

  g.save();
  g.beginPath();
  outer(g);
  g.clip();
  paperFill(g, w, h, col, { seed: 610 + idx * 19, fibres: 0.9, mottle: 0.04 });

  // Clean architectural rib details (only front-most arch carries crisp text so no partial occluded letters peek out!)
  if (idx === 5) {
    label(g, "1M", 118, h - 180, { font: FONT.type(40), color: PAL.navy });
    label(g, "1M", w - 118, h - 180, { font: FONT.type(40), color: PAL.navy });
    g.strokeStyle = "rgba(23,35,56,0.22)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(240, 78);
    g.lineTo(w - 240, 78);
    g.stroke();
    label(g, "1,000,000  TOKENS  ·  UNIFIED  CONTEXT", w / 2, 114, {
      font: FONT.type(29),
      color: "rgba(23,35,56,0.78)",
      spacing: 3,
    });
  } else {
    // Crisp architectural hairline tick marks on inner arches
    g.strokeStyle = "rgba(24,230,255,0.45)";
    g.lineWidth = 3;
    for (let y = h - 100; y > 260; y -= 64) {
      g.beginPath();
      g.moveTo(64, y); g.lineTo(106, y);
      g.moveTo(w - 64, y); g.lineTo(w - 106, y);
      g.stroke();
    }
  }
  g.restore();

  // Cut out inner portal hole (larger for front arches so you look straight into the lit tunnel!)
  const holeInset = 195 - idx * 8;
  const holeTop = 175 - idx * 6;
  g.save();
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = "#000000";
  g.beginPath();
  g.moveTo(holeInset, h);
  g.lineTo(holeInset, holeTop + 170);
  g.quadraticCurveTo(holeInset, holeTop, w / 2, holeTop);
  g.quadraticCurveTo(w - holeInset, holeTop, w - holeInset, holeTop + 170);
  g.lineTo(w - holeInset, h);
  g.closePath();
  g.fill();
  g.restore();

  // Crisp glowing/white cut edge on inner portal
  g.save();
  g.strokeStyle = idx < 4 ? PAL.neon : PAL.sticker;
  g.lineWidth = idx < 4 ? 7 : 10;
  g.beginPath();
  g.moveTo(holeInset, h - 10);
  g.lineTo(holeInset, holeTop + 170);
  g.quadraticCurveTo(holeInset, holeTop, w / 2, holeTop);
  g.quadraticCurveTo(w - holeInset, holeTop, w - holeInset, holeTop + 170);
  g.lineTo(w - holeInset, h - 10);
  g.stroke();
  g.restore();

  return c;
}

// ------------------------------------------------------------------ 1M Context Front Illuminated Plaque
export function drawContextPlaque() {
  const w = 960, h = 230;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const build = (ctx) => rrPath(ctx, 22, 22, w - 44, h - 44, 24);
  stickerMargin(g, build, 14, PAL.sticker);
  g.save();
  g.beginPath();
  build(g);
  g.clip();
  paperFill(g, w, h, "#0f1c31", { seed: 670, fibres: 0.65 });
  g.strokeStyle = PAL.neon;
  g.lineWidth = 6;
  g.strokeRect(36, 36, w - 72, h - 72);
  label(g, "1M CONTEXT · 百万上下文", w / 2, h / 2, {
    font: FONT.serif(900, 50),
    color: PAL.neon,
    spacing: 4,
  });
  g.restore();
  return c;
}

// ------------------------------------------------------------------ 3D Origami 4-Point Gemini Spark Texture
export function drawOrigamiStar() {
  const size = 512;
  const c = canvas(size, size);
  const g = c.getContext("2d");
  const cx = size / 2, cy = size / 2;

  const starPath = (ctx, rOuter, rInner) => {
    ctx.moveTo(cx, cy - rOuter);
    ctx.quadraticCurveTo(cx + rInner * 0.25, cy - rInner * 0.25, cx + rOuter, cy);
    ctx.quadraticCurveTo(cx + rInner * 0.25, cy + rInner * 0.25, cx, cy + rOuter);
    ctx.quadraticCurveTo(cx - rInner * 0.25, cy + rInner * 0.25, cx - rOuter, cy);
    ctx.quadraticCurveTo(cx - rInner * 0.25, cy - rInner * 0.25, cx, cy - rOuter);
    ctx.closePath();
  };

  // Electric cyan glowing edge trim around crisp warm-ivory folded cardstock star (high tactile contrast against cyan backlight!)
  stickerMargin(g, (ctx) => starPath(ctx, 214, 76), 14, "#24eeff");

  // Warm ivory cardstock with sculpted paper-fold shading facets
  g.save();
  g.beginPath();
  starPath(g, 208, 72);
  g.clip();
  paperFill(g, size, size, "#fcf8f0", { seed: 690, fibres: 0.7, mottle: 0.03 });

  // Sculpted origami dark/light fold quadrants for crisp 3D physical cardstock relief
  g.fillStyle = "rgba(23,46,84,0.24)";
  g.beginPath();
  g.moveTo(cx, cy); g.lineTo(cx + 215, cy); g.lineTo(cx, cy + 215); g.closePath();
  g.fill();
  g.fillStyle = "rgba(23,46,84,0.16)";
  g.beginPath();
  g.moveTo(cx, cy); g.lineTo(cx - 215, cy); g.lineTo(cx, cy - 215); g.closePath();
  g.fill();

  // Warm gold/white specular ridge highlight along opposite quadrants
  g.fillStyle = "rgba(255,255,255,0.45)";
  g.beginPath();
  g.moveTo(cx, cy); g.lineTo(cx, cy - 215); g.lineTo(cx + 215, cy); g.closePath();
  g.fill();

  // Crisp origami center valley/mountain crease lines
  g.strokeStyle = "rgba(18,38,68,0.42)";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx, 32); g.lineTo(cx, size - 32);
  g.moveTo(32, cy); g.lineTo(size - 32, cy);
  g.stroke();

  // Inner neon core diamond glint
  drawSpark(g, cx, cy, 42, "#18e6ff");
  g.restore();

  return c;
}

// ------------------------------------------------------------------ Shot 5: Hero Marquee Banner ("GEMINI 4 NEON")
export function drawHeroMarquee() {
  const w = 1360, h = 370;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const build = (ctx) => rrPath(ctx, 24, 24, w - 48, h - 48, 26);
  stickerMargin(g, build, 16, PAL.sticker);

  g.save();
  g.beginPath();
  build(g);
  g.clip();
  paperFill(g, w, h, PAL.navyDark, { seed: 710, fibres: 0.75 });

  // Gold & Neon double hairline border
  g.strokeStyle = PAL.gold;
  g.lineWidth = 6;
  g.strokeRect(42, 42, w - 84, h - 84);
  g.strokeStyle = PAL.neon;
  g.lineWidth = 2.5;
  g.strokeRect(56, 56, w - 112, h - 112);

  // Subtle decorative sparks flanking main title
  drawSpark(g, 148, 152, 32, PAL.neon);
  drawSpark(g, w - 148, 152, 32, PAL.neon);

  // Main high-contrast title with exact measured spacing between GEMINI 4 and NEON
  const partA = "GEMINI 4";
  const partB = "NEON";
  g.save();
  g.font = FONT.sans(700, 120);
  if ("letterSpacing" in g) g.letterSpacing = "6px";
  const wA = g.measureText(partA).width;
  const wB = g.measureText(partB).width;
  const gap = 38;
  const totalW = wA + gap + wB;
  const xStart = (w - totalW) / 2;
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillStyle = PAL.cream;
  g.fillText(partA, xStart, 154);
  g.fillStyle = PAL.neon;
  g.fillText(partB, xStart + wA + gap, 154);
  g.restore();

  // Clean divider line
  g.strokeStyle = "rgba(217,180,96,0.45)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(240, 232);
  g.lineTo(w - 240, 232);
  g.stroke();

  // Bilingual punchline subtitle
  label(g, "快而深  ·  1M 上下文  ·  主力均衡", w / 2, 286, {
    font: FONT.serif(900, 52),
    color: PAL.gold,
    spacing: 8,
  });
  g.restore();
  return c;
}

function drawSpark(g, cx, cy, r, color) {
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(cx, cy - r);
  g.quadraticCurveTo(cx + r * 0.14, cy - r * 0.14, cx + r, cy);
  g.quadraticCurveTo(cx + r * 0.14, cy + r * 0.14, cx, cy + r);
  g.quadraticCurveTo(cx - r * 0.14, cy + r * 0.14, cx - r, cy);
  g.quadraticCurveTo(cx - r * 0.14, cy - r * 0.14, cx, cy - r);
  g.closePath();
  g.fill();
  g.restore();
}

// ------------------------------------------------------------------ Mechanical Cut-Paper Dial Needle (Shot 2)
export function drawDialNeedle() {
  const w = 128, h = 160;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const shape = (ctx) => {
    ctx.moveTo(w / 2, 18);
    ctx.lineTo(w / 2 + 28, h - 28);
    ctx.lineTo(w / 2 - 28, h - 28);
    ctx.closePath();
  };
  stickerMargin(g, shape, 9, PAL.sticker);
  g.save();
  g.beginPath();
  shape(g);
  g.fillStyle = "#e05a3a";
  g.fill();
  g.restore();
  // Brass rivet dot at base
  g.beginPath();
  g.arc(w / 2, h - 46, 10, 0, Math.PI * 2);
  g.fillStyle = PAL.gold;
  g.fill();
  return c;
}

// ------------------------------------------------------------------ Mini Cut-Paper Neon Sparkle (Shot 4-5)
export function drawMiniSpark(tint = "#3cf2ff") {
  const size = 160;
  const c = canvas(size, size);
  const g = c.getContext("2d");
  const cx = size / 2, cy = size / 2;
  const star = (ctx, rOut, rIn) => {
    ctx.moveTo(cx, cy - rOut);
    ctx.quadraticCurveTo(cx + rIn * 0.2, cy - rIn * 0.2, cx + rOut, cy);
    ctx.quadraticCurveTo(cx + rIn * 0.2, cy + rIn * 0.2, cx, cy + rOut);
    ctx.quadraticCurveTo(cx - rIn * 0.2, cy + rIn * 0.2, cx - rOut, cy);
    ctx.quadraticCurveTo(cx - rIn * 0.2, cy - rIn * 0.2, cx, cy - rOut);
    ctx.closePath();
  };
  stickerMargin(g, (ctx) => star(ctx, 56, 18), 8, "#ffffff");
  g.save();
  g.beginPath();
  star(g, 54, 17);
  g.fillStyle = tint;
  g.fill();
  g.restore();
  return c;
}
