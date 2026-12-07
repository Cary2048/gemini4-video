// timeline.js — Single source of truth for timing shared by picture (src/scene.js) and audio (score.mjs).
// Plain ES module: no DOM, no Node APIs.

export const BPM = 120;
export const BEAT = 60 / BPM; // 0.5 s
export const BAR = BEAT * 4;  // 2.0 s

/** Beat number → seconds */
export const b = (n) => n * BEAT;

/** Start a transition early so the reveal lands directly on `hit`. */
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

export const DUR = b(28); // 14.0 s (7 bars @ 120 BPM)

export const T = {
  // Shot 1: Hook & smooth book opening (0.0 – 1.75s)
  bookOpen0: 0.30,
  bookOpen1: 1.65,

  // Shot 2: Advantage 1 Close-Up — H · Ne · C family positioning (1.75 – 5.20s)
  tab1Pull0: 1.65,
  tab1Pull1: 2.15,
  popH: 1.95,
  popC: 2.20,
  popNe: 2.50,
  dialSet: 2.85,
  familyTuck0: 4.95,
  familyTuck1: 5.40,

  // Shot 3: Advantage 2 Macro Pan — Speed × Depth (5.20 – 8.65s)
  tab2Pull0: 5.15,
  tab2Pull1: 5.65,
  gearsPop: 5.35,
  accPop: 5.60,
  bannerPop: 5.75,
  midTuck0: 8.45,
  midTuck1: 8.85,

  // Shot 4: Advantage 3 Macro Tunnel — 1M Context & Neon Lightbox (8.65 – 11.45s)
  tab3Pull0: 8.60,
  tab3Pull1: 9.15,
  breath0: 9.25,       // 0.25s breath / DROP dip
  lightboxOn: 9.50,    // SIGNATURE MOMENT (instant ignition!)
  arch0: 9.50,         // 6 domino arches starting RIGHT on 9.50s (68ms stagger)
  starRise0: 9.56,
  starRise1: 10.45,

  // Shot 5: Hero Pull-Back Resolve & Hold (11.45 – 14.00s)
  marquee0: 11.45,
  marquee1: 12.15,
  hold0: 12.25,
};

export const SHOTS = [
  { id: "hook-open", t0: 0.0, t1: 1.75 },
  { id: "family-closeup", t0: 1.75, t1: 5.20 },
  { id: "speed-depth-macro", t0: 5.20, t1: 8.65 },
  { id: "context-1m-macro", t0: 8.65, t1: 11.45 },
  { id: "hero-resolve", t0: 11.45, t1: DUR },
];

export const CUES = [
  { t: T.bookOpen0, sfx: "bookOpen" },
  { t: T.bookOpen1, sfx: "bookLand" },
  { t: T.tab1Pull0, sfx: "tabPull", pan: -0.35 },
  { t: T.popH, sfx: "pop", pitch: 0.94, pan: -0.45 },
  { t: T.popC, sfx: "pop", pitch: 0.80, pan: 0.45 },
  { t: T.popNe, sfx: "popHero", pitch: 1.18, pan: 0.0 },
  { t: T.dialSet + 0.35, sfx: "click", pan: 0.0 },
  { t: T.tab2Pull0, sfx: "tabPull", pan: 0.0 },
  { t: T.gearsPop, sfx: "ratchet", pan: -0.35 },
  { t: T.accPop, sfx: "accordion", pan: 0.35 },
  { t: T.bannerPop, sfx: "pop", pitch: 1.08, pan: 0.0 },
  { t: T.tab3Pull0, sfx: "tabPullLong", pan: 0.35 },
  { t: T.breath0 + 0.14, sfx: "switchClick", pan: 0.0 },
  { t: T.lightboxOn, sfx: "neonIgnite", pan: 0.0 },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({
    t: T.arch0 + i * 0.068,
    sfx: "archPop",
    pitch: 0.92 + i * 0.09,
    pan: (i % 2 === 0 ? -1 : 1) * (0.28 - i * 0.03),
  })),
  { t: T.marquee0 + 0.18, sfx: "marqueeLand", pan: 0.0 },
];

export const HOLDS = [[T.hold0, DUR]];
export const DROPS = [T.lightboxOn];
