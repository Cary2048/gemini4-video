// src/paper.js — Build-time procedural Canvas 2D paper textures, cut-paper paths, sticker edges, and stamping.
import * as THREE from "three";
import { stream } from "./handmade.js";

export const FONT = {
  serif: (w, px) => `${w} ${px}px "Noto Serif SC", serif`,
  sans: (w, px) => `${w} ${px}px "Space Grotesk", "Noto Serif SC", sans-serif`,
  type: (px) => `400 ${px}px "Special Elite", monospace`,
};

let MAX_ANISO = 8;
export function setMaxAniso(n) {
  MAX_ANISO = n;
}

export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function toTexture(c, { srgb = true, repeat = null } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = MAX_ANISO;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

// Cotton paper stock: base fill + mottling + fibers + speckles
export function paperFill(g, w, h, color, { seed = 1, fibres = 1, mottle = 0.055, speck = 1 } = {}) {
  const r = stream(seed);
  if (color) {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
  }
  const blobs = Math.round((w * h) / 9500);
  for (let i = 0; i < blobs; i++) {
    const x = r() * w;
    const y = r() * h;
    const rad = 22 + r() * 88;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const a = mottle * (r() * 0.85 + 0.15);
    gr.addColorStop(0, r() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(80,60,40,${a * 0.72})`);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const n = Math.round(((w * h) / 1450) * fibres);
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = r() * h;
    const len = 4 + r() * 16;
    const a = r() * Math.PI;
    g.strokeStyle =
      r() < 0.55
        ? `rgba(255,255,255,${0.09 + r() * 0.15})`
        : `rgba(55,40,28,${0.05 + r() * 0.08})`;
    g.lineWidth = 0.6 + r() * 0.9;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + Math.cos(a) * len * 0.5 + (r() - 0.5) * 4,
      y + Math.sin(a) * len * 0.5 + (r() - 0.5) * 4,
      x + Math.cos(a) * len,
      y + Math.sin(a) * len
    );
    g.stroke();
  }
  const s = Math.round(((w * h) / 5200) * speck);
  for (let i = 0; i < s; i++) {
    g.fillStyle = `rgba(38,28,20,${0.07 + r() * 0.18})`;
    const d = 0.6 + r() * 1.4;
    g.fillRect(r() * w, r() * h, d, d);
  }
}

export function cutPath(g, pts, { seed = 7, wobble = 1.4, step = 12 } = {}) {
  const r = stream(seed);
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.round(len / step));
    for (let k = 0; k < n; k++) {
      const u = k / n;
      const x = x0 + (x1 - x0) * u + (r() - 0.5) * wobble * 2;
      const y = y0 + (y1 - y0) * u + (r() - 0.5) * wobble * 2;
      if (i === 0 && k === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
  }
  g.closePath();
}

export function rrPath(g, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}

export function shadowed(g, fn, { blur = 12, dx = 4, dy = 6, a = 0.3 } = {}) {
  g.save();
  g.shadowColor = `rgba(18,11,6,${a})`;
  g.shadowBlur = blur;
  g.shadowOffsetX = dx;
  g.shadowOffsetY = dy;
  fn();
  g.restore();
}

export function stickerMargin(g, buildFn, margin = 16, color = "#fbf6ec") {
  g.save();
  g.lineJoin = "round";
  g.lineCap = "round";
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = margin * 2;
  shadowed(
    g,
    () => {
      g.beginPath();
      buildFn(g);
      g.stroke();
      g.fill();
    },
    { blur: 8, dx: 0, dy: 3, a: 0.24 }
  );
  g.restore();
}

export function label(g, s, x, y, o = {}) {
  g.save();
  g.translate(x, y);
  if (o.rot) g.rotate(o.rot);
  g.font = o.font || FONT.serif(900, 48);
  g.fillStyle = o.color || "#1a1714";
  g.textAlign = o.align || "center";
  g.textBaseline = o.baseline || "middle";
  if (o.spacing && "letterSpacing" in g) g.letterSpacing = `${o.spacing}px`;
  if (o.alpha != null) g.globalAlpha = o.alpha;
  g.fillText(s, 0, 0);
  g.restore();
}

export function stampDistress(g, x, y, w, h, seed = 3, amount = 0.22) {
  const r = stream(seed);
  g.save();
  g.globalCompositeOperation = "destination-out";
  const n = Math.round(((w * h) / 70) * amount);
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.65})`;
    const d = 0.6 + r() * 2.1;
    g.fillRect(x + r() * w, y + r() * h, d, d);
  }
  g.restore();
}

export function drawCardboard(g, w, h, seed = 31, base = "#8f8b84") {
  const r = stream(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 12) {
    g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.035})`;
    g.fillRect(x, 0, 4, h);
    g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.025})`;
    g.fillRect(x + 4, 0, 2, h);
  }
  paperFill(g, w, h, null, { seed: seed + 11, fibres: 0.85, mottle: 0.06, speck: 1.5 });
}
