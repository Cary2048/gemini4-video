// score.mjs — Handcrafted paper-craft foley + D Lydian music-box & luminous Neon synth score (v2 smooth sync).
// Shares exact timing from timeline.js. Zero external dependencies, 100% deterministic.
import { DUR, BPM, T, CUES } from "./timeline.js";
export { DUR };

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export default function score(S) {
  S.tempo(BPM);
  S.space({ room: 0.44, damp: 0.5, width: 0.88 });

  const SR = S.SR;
  const TAU = Math.PI * 2;

  const foley = S.bus("foley", { gain: 0.92, reverb: 0.14 });
  const mallets = S.bus("mallets", { gain: 0.72, reverb: 0.28, highpass: 140 });
  const neonPad = S.bus("neonPad", { gain: 0.56, reverb: 0.36, highpass: 130 });
  const subBus = S.bus("sub", { gain: 0.64, lowpass: 280 });
  const room = S.bus("room", { gain: 0.15 });

  function paperSlide({ dur = 0.32, f0 = 1400, f1 = 2900, q = 1.3, grit = 0.45, amp = 0.55, seed = 11 }) {
    const raw = S.noise(dur, seed);
    const r = makeRng(seed + 77);
    const n = raw.length;
    const shaped = new Float32Array(n);
    let g = 1;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      if ((i & 63) === 0) g = 1 - grit + grit * r() * 1.6;
      const env = Math.min(1, i / (0.025 * SR + 1)) * Math.pow(1 - u, 1.35);
      shaped[i] = raw[i] * env * g * amp * 2.4;
    }
    return S.biquad(shaped, "bandpass", (t) => f0 * Math.pow(f1 / f0, Math.min(1, t / dur)), q);
  }

  function woodKnock({ f = 260, amp = 0.55, decay = 0.065, seed = 21 }) {
    const n = Math.floor(0.22 * SR);
    const out = new Float32Array(n);
    const r = makeRng(seed);
    const modes = [[1, 1.0], [2.28, 0.46], [3.85, 0.2]];
    for (const [ratio, a] of modes) {
      let ph = r() * TAU;
      const w = (TAU * f * ratio) / SR;
      for (let i = 0; i < n; i++) {
        ph += w;
        out[i] += Math.sin(ph) * a * Math.exp(-i / ((decay * SR) / ratio));
      }
    }
    const clickN = S.noise(0.012, seed + 5);
    for (let i = 0; i < clickN.length && i < n; i++) {
      out[i] += clickN[i] * 0.42 * Math.exp(-i / 45);
    }
    for (let i = 0; i < n; i++) out[i] *= amp;
    return out;
  }

  function paperPop({ pitch = 1.0, amp = 0.6, seed = 31 }) {
    const fwip = paperSlide({
      dur: 0.1,
      f0: 950 * pitch,
      f1: 4200 * pitch,
      q: 1.45,
      grit: 0.3,
      amp: amp * 0.72,
      seed,
    });
    const tock = woodKnock({ f: 340 * pitch, amp: amp * 0.52, decay: 0.032, seed: seed + 3 });
    const delay = Math.floor(0.04 * SR);
    const out = new Float32Array(Math.max(fwip.length, tock.length + delay));
    for (let i = 0; i < fwip.length; i++) out[i] += fwip[i];
    for (let i = 0; i < tock.length; i++) out[i + delay] += tock[i];
    return out;
  }

  function gearRatchet({ dur = 2.4, rate = 12.5, amp = 0.28, seed = 41 }) {
    const n = Math.floor(dur * SR);
    const imp = new Float32Array(n);
    const r = makeRng(seed);
    let next = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const env = Math.min(1, u / 0.1) * Math.min(1, (1 - u) / 0.22);
      if (i >= next) {
        imp[i] = (0.65 + r() * 0.65) * env;
        next = i + Math.floor((SR / rate) * (0.9 + r() * 0.2));
      }
    }
    const c1 = S.biquad(imp, "bandpass", 1450, 5.0);
    const c2 = S.biquad(imp, "bandpass", 2450, 6.5);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = (c1[i] * 2.2 + c2[i] * 1.4) * amp;
    return out;
  }

  function neonStrike({ dur = 0.58, amp = 0.68, seed = 61 }) {
    const n = Math.floor(dur * SR);
    const out = new Float32Array(n);
    const spark = S.biquad(S.noise(0.18, seed), "bandpass", (t) => 1800 + t * 14000, 2.2);
    let p1 = 0, p2 = 0, p3 = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const env = Math.min(1, i / (0.005 * SR + 1)) * Math.exp(-u * 4.0);
      p1 += (TAU * 293.66) / SR;
      p2 += (TAU * 587.33) / SR;
      p3 += (TAU * 1174.66) / SR;
      const hum = (Math.sin(p1) * 0.5 + Math.sin(p2) * 0.35 + Math.sin(p3) * 0.2) * env;
      const sp = i < spark.length ? spark[i] * Math.exp(-i / (0.03 * SR)) * 1.8 : 0;
      out[i] = (hum + sp) * amp;
    }
    return out;
  }

  // Warm tabletop room tone (very subtle whisper during breath so it never feels like digital dead mute!)
  room.add(S.ambience(9.18, { kind: "room", amount: 0.52 }), 0);
  room.add(S.ambience(0.32, { kind: "room", amount: 0.14 }), 9.18);
  room.add(S.ambience(DUR - 9.52, { kind: "room", amount: 0.38 }), 9.52);

  // Foley synced 1:1 to timeline.js CUES
  for (let idx = 0; idx < CUES.length; idx++) {
    const c = CUES[idx];
    const pan = c.pan ?? 0;
    switch (c.sfx) {
      case "bookOpen":
        foley.add(
          paperSlide({ dur: 0.95, f0: 550, f1: 1850, q: 1.0, grit: 0.38, amp: 0.58, seed: 101 }),
          c.t,
          { pan: -0.1 }
        );
        break;
      case "bookLand":
        foley.add(woodKnock({ f: 148, amp: 0.65, decay: 0.095, seed: 102 }), c.t, { pan: 0 });
        break;
      case "tabPull":
        foley.add(
          paperSlide({ dur: 0.34, f0: 1500, f1: 3100, q: 1.35, grit: 0.48, amp: 0.55, seed: 110 + idx }),
          c.t,
          { pan }
        );
        break;
      case "tabPullLong":
        foley.add(
          paperSlide({ dur: 0.44, f0: 1200, f1: 3600, q: 1.25, grit: 0.44, amp: 0.64, seed: 125 }),
          c.t,
          { pan }
        );
        break;
      case "pop":
        foley.add(paperPop({ pitch: c.pitch || 1, amp: 0.58, seed: 130 + idx }), c.t, { pan });
        break;
      case "popHero":
        foley.add(paperPop({ pitch: c.pitch || 1.15, amp: 0.78, seed: 140 }), c.t, { pan: 0 });
        break;
      case "click":
        foley.add(S.click({ tone: 2900 }), c.t, { gain: 0.46, pan });
        break;
      case "ratchet":
        foley.add(gearRatchet({ dur: 2.35, rate: 12.2, amp: 0.3, seed: 150 }), c.t, { pan });
        break;
      case "accordion":
        for (let k = 0; k < 4; k++) {
          foley.add(
            paperPop({ pitch: 0.92 + k * 0.1, amp: 0.42, seed: 160 + k }),
            c.t + k * 0.085,
            { pan: 0.1 + k * 0.14 }
          );
        }
        break;
      case "switchClick":
        foley.add(S.click({ tone: 3400 }), c.t, { gain: 0.38, pan: 0 });
        break;
      case "neonIgnite":
        foley.add(neonStrike({ dur: 0.65, amp: 0.8, seed: 180 }), c.t, { pan: 0 });
        foley.add(S.shimmer(1.85, { root: "D5" }), c.t + 0.01, { gain: 0.44, pan: 0 });
        break;
      case "archPop":
        foley.add(paperPop({ pitch: c.pitch || 1, amp: 0.48, seed: 200 + idx }), c.t, { pan });
        break;
      case "marqueeLand":
        foley.add(woodKnock({ f: 195, amp: 0.52, decay: 0.08, seed: 220 }), c.t, { pan: 0 });
        foley.add(
          paperSlide({ dur: 0.22, f0: 1400, f1: 2600, q: 1.4, amp: 0.26, seed: 221 }),
          c.t - 0.1
        );
        break;
    }
  }

  // Handcrafted D Lydian Music-Box & Marimba Score (0.0 – 9.20s, stops cleanly for 9.25–9.50s breath!)
  const addNote = (note, t, dur, { material = "kalimba", gain = 0.5, pan = 0, bright = 0.6 } = {}) => {
    const ht = S.humanize(t, 5);
    if (ht >= T.breath0 - 0.06 && ht < T.lightboxOn - 0.01) return;
    mallets.add(S.mallet(note, dur, { material, bright }), ht, { gain, pan });
  };

  // Opening music-box motif as book opens (0.45s – 1.75s)
  addNote("D5", 0.45, 0.65, { material: "glock", gain: 0.35, pan: -0.2 });
  addNote("F#5", 0.85, 0.65, { material: "glock", gain: 0.38, pan: 0.0 });
  addNote("A5", 1.25, 0.75, { material: "glock", gain: 0.42, pan: 0.2 });
  addNote("C#6", 1.65, 0.85, { material: "glock", gain: 0.46, pan: 0.0 });

  // Advantage 1 Close-Up (1.95 – 5.15s)
  const s2Notes = [
    [1.95, "F#5", "kalimba", 0.52, -0.45],
    [2.20, "E5", "kalimba", 0.48, 0.45],
    [2.50, "A5", "glock", 0.64, 0.0],
    [2.50, "D5", "marimba", 0.55, 0.0],
    [2.85, "C#6", "glock", 0.5, 0.15],
    [3.20, "G#5", "kalimba", 0.46, -0.2],
    [3.50, "E4", "marimba", 0.48, -0.25],
    [3.85, "B4", "marimba", 0.44, 0.2],
    [4.20, "G#5", "kalimba", 0.48, 0.15],
    [4.55, "A5", "glock", 0.46, -0.15],
    [4.85, "F#5", "kalimba", 0.42, 0.0],
  ];
  for (const [ts, note, mat, gain, pan] of s2Notes) {
    addNote(note, ts, 0.5, { material: mat, gain, pan });
  }

  // Advantage 2 Macro Pan (5.20 – 8.75s)
  const s3Pattern = [
    [5.20, "B3", "marimba", 0.5, -0.3],
    [5.40, "D5", "kalimba", 0.5, -0.35],
    [5.65, "A5", "glock", 0.54, 0.3],
    [6.00, "F#5", "kalimba", 0.48, -0.2],
    [6.35, "E5", "marimba", 0.5, -0.25],
    [6.70, "G#5", "glock", 0.52, 0.15],
    [7.05, "A4", "marimba", 0.52, 0.2],
    [7.35, "C#5", "kalimba", 0.5, 0.25],
    [7.65, "F#5", "glock", 0.55, 0.2],
    [7.95, "G#5", "kalimba", 0.52, 0.15],
    [8.25, "A5", "glock", 0.58, 0.0],
    [8.55, "C#6", "glock", 0.56, 0.1],
    [8.80, "D6", "glock", 0.5, 0.0],
  ];
  for (const [ts, note, mat, gain, pan] of s3Pattern) {
    addNote(note, ts, 0.38, { material: mat, gain, pan });
  }

  // Warm wooden bass support during Shot 2-3 (stops cleanly before 9.0s breath!)
  const woodBass = [
    [1.95, "D2", 1.55],
    [3.50, "E2", 1.55],
    [5.20, "B1", 1.75],
    [7.05, "A1", 1.75],
  ];
  for (const [ts, note, dur] of woodBass) {
    subBus.add(S.sub(note, dur, { harm: 0.28 }), ts, { gain: 0.44 });
  }

  for (let bt = 4; bt <= 17; bt++) {
    if (bt % 2 === 1) {
      foley.add(S.rim({ tone: 980 }), S.humanize(S.beat(bt), 4), {
        gain: 0.2,
        pan: bt % 4 === 1 ? -0.22 : 0.22,
      });
    }
  }

  // SIGNATURE MOMENT (9.50 – 14.0s): Luminous Neon Lightbox Bloom (Dmaj9#11) + silky gentle ending taper!
  const bloomChord = ["D4", "F#4", "A4", "C#5", "E5", "G#5"];
  neonPad.add(
    S.pad(bloomChord, 2.75, {
      voices: 6,
      cents: 12,
      cutoff: 3200,
      attack: 0.05,
      release: 1.65,
      wave: "triangle",
    }),
    T.lightboxOn,
    { gain: 0.88 }
  );
  neonPad.add(S.keys(["D4", "A4", "C#5", "F#5"], 2.0, { decay: 1.4, index: 2.2 }), T.lightboxOn, { gain: 0.72 });
  neonPad.add(S.keys(["D4", "F#4", "A4", "E5"], 2.1, { decay: 1.5, index: 1.4 }), T.marquee0, { gain: 0.54 });

  subBus.add(S.sub("D2", 1.95, { harm: 0.26 }), T.lightboxOn, { gain: 0.92 });
  subBus.add(S.sub("D2", 2.25, { harm: 0.18 }), T.marquee0, { gain: 0.62 });

  const bloomArp = [
    [9.50, "D5", 0.68, -0.25],
    [9.68, "F#5", 0.62, 0.2],
    [9.86, "A5", 0.66, -0.15],
    [10.04, "C#6", 0.7, 0.25],
    [10.22, "G#6", 0.74, 0.0],
    [10.55, "F#6", 0.56, -0.2],
    [10.85, "E6", 0.52, 0.2],
    [11.15, "D6", 0.6, 0.0],
  ];
  for (const [ts, note, gain, pan] of bloomArp) {
    mallets.add(S.mallet(note, 0.95, { material: "glock", bright: 0.78 }), ts, { gain, pan });
  }

  // Final Hero Marquee Resolution (11.45 – 14.0s) with silky gradual taper
  mallets.add(S.mallet("D5", 2.0, { material: "vibes", bright: 0.65 }), T.marquee0 + 0.05, { gain: 0.55, pan: -0.2 });
  mallets.add(S.mallet("A5", 2.0, { material: "glock", bright: 0.72 }), T.marquee0 + 0.22, { gain: 0.56, pan: 0.2 });
  mallets.add(S.mallet("F#6", 2.1, { material: "glock", bright: 0.8 }), T.marquee0 + 0.42, { gain: 0.52, pan: 0.0 });
  mallets.add(S.bell("D6", 2.0, { ratio: 3.0, index: 1.8 }), T.hold0 - 0.15, { gain: 0.32, pan: 0.0 });
}
