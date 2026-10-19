// SUMI-E COFFEE. Ink paintings for the "cafe journal" concept, built on anidoodle's sumi-e kit:
// one loaded soft brush, five dilutions of one ink, on warm unsized xuan, with a cinnabar seal.
// No outlines and no colour: every form is the brush stroke itself, tone only by dilution,
// laid in the manual's order (big masses first, accents and the seal last).
import { Gfx, fractal, rng, type Medium, type P } from "./anidoodle/core";
import { clamp } from "./anidoodle/gallery";
import { DAN, JIAO, NONG, QING, ZHONG, runProcess, strokeDraw, timeline, type Brush, type Proc } from "./anidoodle/sumiEKit";
import type { Piece } from "./ArtCanvas";

const SUMI_M: Medium = { nib: 1, taper: 1, pressure: 1, retrace: false, wobble: 0, rough: 0 };
export const XUAN = "#f3ede0";

// ---------------------------------------------------------------- paper
const ground = (paper: string, seed: number) => (g: Gfx) => {
  const c = g.cur, e = g.env;
  c.setTransform(e.scale, 0, 0, e.scale, 0, 0);
  c.fillStyle = paper;
  c.fillRect(0, 0, e.W, e.H);
  // long vat fibres and a few flecks of bark that were never beaten out
  g.group("plain", () => {
    const k = g.cur, r = rng(seed);
    k.lineCap = "round";
    const n = Math.round((e.W * e.H) / 3400);
    for (let i = 0; i < n; i++) {
      const x = r() * e.W, y = r() * e.H, a = (fractal(seed + 1, x, y, 0.004, 0.004, 2) - 0.5) * 5, L = 14 + r() * 56, bend = (r() - 0.5) * 0.5;
      k.strokeStyle = r() < 0.5 ? "#d9cfbc" : "#fbf7ee";
      k.globalAlpha = 0.3 + r() * 0.35;
      k.lineWidth = 0.4 + r() * 0.6;
      k.beginPath();
      k.moveTo(x, y);
      k.quadraticCurveTo(x + Math.cos(a + bend) * L * 0.5, y + Math.sin(a + bend) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L);
      k.stroke();
    }
    for (let i = 0; i < n / 14; i++) {
      const x = r() * e.W, y = r() * e.H, a = r() * 6.28, L = 1.5 + r() * 4;
      k.strokeStyle = "#8f806b";
      k.globalAlpha = 0.22 + r() * 0.3;
      k.lineWidth = 0.6 + r() * 0.5;
      k.beginPath();
      k.moveTo(x, y);
      k.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
      k.stroke();
    }
    k.globalAlpha = 1;
    g.touch(0, 0, e.W, e.H);
  });
};
const finish = (g: Gfx) => {
  g.paper("paper", 0.1);
  g.paper("coldpress", 0.045);
};

// ---------------------------------------------------------------- the seal
// cinnabar paste from a carved stone: the glyphs are an invented seal-script mark, not text
const GLYPHS: [number, number][][][] = [
  [[[0.12, 0.16], [0.88, 0.16]], [[0.5, 0.16], [0.5, 0.88]], [[0.16, 0.46], [0.84, 0.46]], [[0.2, 0.62], [0.2, 0.86], [0.8, 0.86], [0.8, 0.62]]],
  [[[0.16, 0.1], [0.16, 0.9]], [[0.16, 0.3], [0.86, 0.3], [0.86, 0.9]], [[0.44, 0.3], [0.44, 0.7], [0.68, 0.7]], [[0.16, 0.9], [0.62, 0.9]]],
  [[[0.1, 0.2], [0.9, 0.2]], [[0.3, 0.2], [0.3, 0.55], [0.7, 0.55], [0.7, 0.2]], [[0.5, 0.55], [0.5, 0.9]], [[0.14, 0.76], [0.86, 0.76]]],
  [[[0.18, 0.14], [0.82, 0.14], [0.82, 0.86], [0.18, 0.86], [0.18, 0.4], [0.6, 0.4], [0.6, 0.64], [0.4, 0.64]]],
];
const seal = (x: number, y: number, s: number, seed = 900) => (g: Gfx, press: number) => {
  if (press <= 0) return;
  const r = rng(seed);
  g.group(
    "plain",
    () => {
      const k = g.cur;
      g.touch(x - 4, y - 4, x + s + 4, y + s + 4);
      k.fillStyle = "#b8352b";
      k.globalAlpha = 0.92;
      k.beginPath();
      const edge: P[] = [];
      for (let i = 0; i < 40; i++) {
        const t = i / 10, side = Math.floor(t), f = t - side, j = (fractal(seed + 1, i, 0, 0.7, 0.7, 2) - 0.5) * 2.2 * (s / 70);
        edge.push(side === 0 ? [x + s * f, y + j] : side === 1 ? [x + s + j, y + s * f] : side === 2 ? [x + s * (1 - f), y + s + j] : [x + j, y + s * (1 - f)]);
      }
      edge.forEach(([a, b], i) => (i ? k.lineTo(a, b) : k.moveTo(a, b)));
      k.closePath();
      k.fill();
      k.globalCompositeOperation = "destination-out";
      k.globalAlpha = 1;
      k.lineCap = "square";
      k.lineJoin = "miter";
      const pad = s * 0.085, cell = (s - pad * 2) / 2, order = [[1, 0], [1, 1], [0, 0], [0, 1]];
      GLYPHS.forEach((gl, gi) => {
        const [cx, cy] = order[gi], ox = x + pad + cx * cell, oy = y + pad + cy * cell;
        gl.forEach((line) => {
          k.lineWidth = cell * 0.13 * (0.9 + r() * 0.25);
          k.beginPath();
          line.forEach(([u, v], i) => {
            const px = ox + cell * (0.08 + u * 0.84) + (r() - 0.5) * 0.8, py = oy + cell * (0.08 + v * 0.84) + (r() - 0.5) * 0.8;
            if (i) k.lineTo(px, py);
            else k.moveTo(px, py);
          });
          k.stroke();
        });
      });
      k.lineWidth = Math.max(1, s * 0.022);
      k.strokeRect(x + s * 0.046, y + s * 0.046, s * 0.908, s * 0.908);
      for (let i = 0; i < 70; i++) {
        const px = x + r() * s, py = y + r() * s, lighter = fractal(seed + 2, px, py, 0.06, 0.06, 2);
        if (lighter < 0.52) continue;
        k.globalAlpha = (lighter - 0.5) * 1.4;
        k.beginPath();
        k.arc(px, py, 0.5 + r() * 1.3, 0, 6.28);
        k.fill();
      }
      k.globalCompositeOperation = "source-over";
      k.globalAlpha = 1;
    },
    { blend: "multiply", alpha: clamp(0.35 + 0.65 * press), textures: ["risoSpeck"] },
  );
};

// ---------------------------------------------------------------- stroke vocabulary
type Opt = Partial<Brush>;
const TAPER: [number, number][] = [[0, 0.35], [0.2, 1], [0.75, 0.9], [1, 0.15]];
const PRESS_BOTH: [number, number][] = [[0, 0.6], [0.12, 1], [0.5, 0.85], [0.88, 1], [1, 0.55]];
const st = (ctrl: P[], w: number, ink: number, seed: number, o: Opt = {}): Brush => ({ ctrl, w, ink, press: TAPER, load: 1, dry: 0.25, edge: 0.1, split: 0.5, bleed: 0.6, slow: [[0.02, 0.45]], seed, ...o });
// a leaf: the tip touches, presses to full width by a third, lifts to a point
const leaf = (base: P, deg: number, len: number, w: number, bend: number, ink: number, seed: number): Brush => {
  const a = (deg * Math.PI) / 180, d: P = [Math.cos(a), Math.sin(a)], n: P = [-d[1], d[0]];
  const q = (t: number, s: number): P => [base[0] + d[0] * len * t + n[0] * s, base[1] + d[1] * len * t + n[1] * s];
  return { ctrl: [q(0, 0), q(0.28, bend * 0.55), q(0.62, bend), q(0.86, bend * 0.8), q(1, bend * 0.45)], w, ink, press: [[0, 0.1], [0.08, 0.5], [0.28, 1], [0.55, 0.88], [0.82, 0.42], [1, 0.02]], load: 1, dry: 0.1, edge: -0.35, split: 0.55, bleed: 0.55, slow: [[0.03, 0.55]], seed };
};
// a coffee bean: two pressed halves either side of the crease, the crease in scorched ink
const bean = (cx: number, cy: number, deg: number, len: number, ink: number, seed: number): Brush[] => {
  const a = (deg * Math.PI) / 180, d: P = [Math.cos(a), Math.sin(a)], n: P = [-d[1], d[0]];
  const q = (t: number, s: number): P => [cx + d[0] * len * t + n[0] * len * s, cy + d[1] * len * t + n[1] * len * s];
  const half = (sg: number, k: number, sd: number): Brush => st([q(-0.5, 0.02 * sg), q(-0.28, 0.17 * sg), q(0, 0.21 * sg), q(0.28, 0.17 * sg), q(0.5, 0.02 * sg)], len * 0.3, k, sd, { press: [[0, 0.25], [0.22, 1], [0.78, 1], [1, 0.25]], dry: 0.18, edge: 0.3, split: 0.4, bleed: 0.7, slow: [[0.03, 0.5], [0.97, 0.35]] });
  return [half(1, ink, seed), half(-1, clamp(ink - 0.18), seed + 1), st([q(-0.4, 0.01), q(-0.14, 0.05), q(0.14, -0.04), q(0.4, 0)], Math.max(2.2, len * 0.04), JIAO, seed + 2, { press: [[0, 0.3], [0.3, 1], [1, 0.2]], dry: 0.05, bleed: 0.25, hairs: 6, slow: [] })];
};
// a round dab of the loaded tip: berries, moss dots
const dot = (x: number, y: number, r: number, ink: number, seed: number): Brush => ({ ctrl: [[x - r * 0.25, y - r * 0.1], [x + r * 0.15, y + r * 0.12], [x + r * 0.3, y + r * 0.05]], w: r * 2, ink, press: [[0, 0.85], [0.5, 1], [1, 0.8]], load: 1, dry: 0, edge: 0, split: 0, bleed: 0.85, slow: [[0.5, 0.55]], hairs: 12, seed });
// steam: a thin, half-loaded brush that runs dry as it rises
const steam = (ctrl: P[], w: number, ink: number, seed: number): Brush => st(ctrl, w, ink, seed, { press: [[0, 0.3], [0.2, 1], [0.6, 0.7], [1, 0.05]], load: 0.75, dry: 0.55, streak: true, split: 0.9, bleed: 0.35, slow: [[0.02, 0.3]] });

// ---------------------------------------------------------------- composing a piece
type Step = { b: Brush; dur: number } | { wait: number } | { seal: [number, number, number] };
const make = (id: string, W: number, H: number, steps: Step[], paper = XUAN, seed = 501): Piece => {
  const tl = timeline(4, 1);
  for (const s of steps) {
    if ("wait" in s) tl.wait(s.wait);
    else if ("seal" in s) tl.add(6, seal(...s.seal));
    else tl.add(s.dur, strokeDraw(s.b));
  }
  const proc: Proc = { id: `sumi:${id}`, medium: SUMI_M, ground: ground(paper, seed), ops: tl.ops, finish };
  const end = tl.ops[tl.ops.length - 1].t1;
  return { id: `sumi:${id}:${paper}`, W, H, end, draw: (ctx, f, env) => runProcess(proc, ctx, Math.min(f, end), env) };
};
const len = (ctrl: P[]) => ctrl.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - ctrl[i - 1][0], p[1] - ctrl[i - 1][1]) : 0), 0);
const S = (b: Brush, speed = 32): Step => ({ b, dur: Math.max(3, len(b.ctrl) / speed) + 1.5 });

// ---------------------------------------------------------------- the pieces
// a cup of coffee on its saucer, steam rising: the hero of the journal
export const sumiCup = (paper = XUAN): Piece =>
  make("cup", 600, 520, [
    // the bowl of the cup: one side-laid stroke round its belly, drying into streaks at the far side
    S(st([[184, 258], [194, 318], [232, 366], [300, 384], [368, 366], [406, 318], [416, 258]], 30, ZHONG, 11, { press: PRESS_BOTH, edge: 0.45, streak: true, dry: 0.42, split: 0.85, slow: [[0.02, 0.6], [0.98, 0.45]] }), 26),
    { wait: 2 },
    // the rim: the far lip in light ink, the near lip pressed darker
    S(st([[182, 252], [236, 234], [300, 229], [364, 234], [418, 252]], 7, DAN, 12, { dry: 0.15, bleed: 0.4 })),
    S(st([[184, 255], [240, 270], [300, 275], [360, 270], [416, 255]], 8.5, NONG, 13, { dry: 0.12, bleed: 0.5 })),
    // the coffee: a pale pool laid wet inside the rim, a darker crema touch at its heart
    S(st([[214, 252], [262, 247], [338, 247], [386, 252]], 24, QING, 14, { wet: 0.75, bleed: 1.1, press: [[0, 0.4], [0.3, 1], [0.7, 1], [1, 0.4]], slow: [[0.5, 0.6]] })),
    S(st([[282, 251], [300, 249], [318, 251]], 10, DAN, 15, { wet: 0.5, bleed: 0.9, hairs: 10 })),
    // the handle, one looping pull
    S(st([[414, 272], [452, 262], [470, 292], [452, 326], [404, 336]], 11, NONG, 16, { press: [[0, 0.8], [0.3, 1], [0.7, 0.9], [1, 0.35]], dry: 0.3 }), 24),
    { wait: 3 },
    // the saucer, flat and long, the brush on its side; a clear shadow under it
    S(st([[118, 398], [200, 412], [300, 416], [400, 412], [482, 398]], 18, ZHONG, 17, { press: [[0, 0.3], [0.15, 1], [0.85, 1], [1, 0.3]], edge: 0.5, dry: 0.35, streak: true, split: 0.8 }), 30),
    S(st([[170, 428], [300, 436], [430, 428]], 9, QING, 18, { wet: 0.6, bleed: 1 })),
    { wait: 4 },
    // steam: three wisps from a half-dry brush, the middle one tallest
    S(steam([[262, 222], [246, 188], [268, 154], [248, 118], [262, 86]], 6.5, DAN, 19), 18),
    S(steam([[304, 218], [324, 180], [298, 140], [320, 98], [304, 58]], 7.5, ZHONG, 20), 18),
    S(steam([[346, 224], [360, 196], [342, 168], [356, 138]], 5.5, QING, 21), 18),
    { wait: 6 },
    { seal: [534, 438, 42] },
  ], paper);

// three beans and a leaf: a small spot illustration
export const sumiBeans = (paper = XUAN): Piece =>
  make("beans", 520, 260, [
    ...bean(170, 150, -24, 96, NONG, 31).map((b) => S(b, 22)),
    ...bean(282, 118, 18, 84, ZHONG, 34).map((b) => S(b, 22)),
    ...bean(362, 182, -60, 74, NONG, 37).map((b) => S(b, 22)),
    { wait: 3 },
    S(leaf([418, 92], -28, 92, 22, -8, DAN, 40)),
    S(leaf([416, 96], 6, 78, 19, 6, QING, 41)),
    { wait: 4 },
    { seal: [470, 206, 30] },
  ], paper, 502);

// a coffee branch: leaves in pairs, ripe cherries clustered at the nodes
export const sumiSprig = (paper = XUAN): Piece => {
  const twig: P[] = [[30, 352], [120, 318], [220, 268], [320, 214], [420, 168], [520, 128], [572, 112]];
  const pairs: [P, number][] = [[[150, 304], 1], [[268, 242], 0.95], [[384, 184], 0.85], [[490, 140], 0.7]];
  const steps: Step[] = [S(st(twig, 12, NONG, 51, { press: [[0, 1], [0.6, 0.75], [1, 0.25]], dry: 0.25, streak: true, edge: 0.3 }), 40), { wait: 3 }];
  pairs.forEach(([p, k], i) => {
    steps.push(S(leaf(p, -62 - i * 4, 120 * k, 30 * k, -16, i % 2 ? ZHONG : NONG, 60 + i * 3)));
    steps.push(S(leaf(p, 72 + i * 3, 112 * k, 28 * k, 14, i % 2 ? DAN : ZHONG, 61 + i * 3)));
  });
  steps.push({ wait: 3 });
  pairs.slice(0, 3).forEach(([p], i) => {
    const r = rng(70 + i);
    for (let j = 0; j < 4; j++) steps.push({ b: dot(p[0] - 14 + r() * 28, p[1] + 6 + r() * 16, 8 + r() * 4, j % 2 ? JIAO : NONG, 80 + i * 10 + j), dur: 2 });
  });
  steps.push({ wait: 5 }, { seal: [24, 34, 38] });
  return make("sprig", 600, 400, steps, paper, 503);
};

// a small cafe front: roof, awning, a lit window, a pot of bamboo by the door
export const sumiCafe = (paper = XUAN): Piece => {
  const steps: Step[] = [
    // the ground, one dry drag
    S(st([[60, 452], [300, 458], [560, 454], [740, 448]], 12, DAN, 101, { press: [[0, 0.3], [0.1, 1], [0.9, 0.8], [1, 0.1]], dry: 0.6, streak: true, split: 0.9 }), 50),
    // walls: two side-laid verticals
    S(st([[180, 180], [178, 320], [180, 450]], 20, ZHONG, 102, { press: PRESS_BOTH, edge: 0.4, dry: 0.4, streak: true }), 30),
    S(st([[620, 180], [622, 320], [620, 450]], 20, ZHONG, 103, { press: PRESS_BOTH, edge: 0.4, dry: 0.45, streak: true }), 30),
    // the roof: a long pressed stroke, eaves flicked up at both ends
    S(st([[128, 186], [200, 170], [400, 160], [600, 170], [672, 186]], 26, NONG, 104, { press: [[0, 0.5], [0.1, 1], [0.9, 1], [1, 0.4]], edge: 0.3, dry: 0.3 }), 40),
    S(st([[150, 150], [400, 128], [650, 150]], 10, DAN, 105, { dry: 0.4, streak: true }), 40),
    { wait: 3 },
    // the awning: a scalloped hem, each scallop one dip of the tip
    ...Array.from({ length: 8 }, (_, i): Step => {
      const x0 = 196 + i * 52;
      return S(st([[x0, 214], [x0 + 26, 236], [x0 + 52, 214]], 9, i % 2 ? DAN : ZHONG, 110 + i, { press: [[0, 0.5], [0.5, 1], [1, 0.5]], dry: 0.2 }), 24);
    }),
    ...Array.from({ length: 8 }, (_, i): Step => S(st([[222 + i * 52, 196], [222 + i * 52, 226]], 12, QING, 120 + i, { wet: 0.5, bleed: 0.8 }), 20)),
    { wait: 3 },
    // the window: light frame, a pale glow laid wet, mullions
    S(st([[230, 270], [400, 266], [470, 270]], 7, DAN, 130)),
    S(st([[230, 270], [228, 340], [230, 390]], 7, DAN, 131)),
    S(st([[470, 270], [472, 340], [470, 390]], 7, DAN, 132)),
    S(st([[230, 390], [350, 394], [470, 390]], 9, ZHONG, 133)),
    S(st([[250, 300], [350, 296], [450, 300]], 40, QING, 134, { wet: 0.85, bleed: 1.2, press: [[0, 0.5], [0.3, 1], [0.7, 1], [1, 0.5]] }), 40),
    S(st([[350, 272], [350, 388]], 4, ZHONG, 135, { dry: 0.1, hairs: 6 })),
    // the door, two pulls and a dark threshold
    S(st([[518, 270], [516, 360], [518, 450]], 10, NONG, 136, { dry: 0.3 }), 30),
    S(st([[586, 270], [588, 360], [586, 450]], 10, NONG, 137, { dry: 0.35 }), 30),
    S(st([[518, 268], [552, 262], [586, 268]], 8, NONG, 138)),
    { b: dot(574, 362, 4, JIAO, 139), dur: 2 },
    { wait: 3 },
    // the hanging sign: a board, and a cup drawn on it in three touches
    S(st([[640, 230], [700, 230]], 6, ZHONG, 140)),
    S(st([[660, 236], [656, 262], [690, 262], [686, 236]], 6, NONG, 141, { dry: 0.15 })),
    S(steam([[668, 228], [664, 214], [672, 202]], 3, DAN, 142), 14),
    // bamboo in a pot beside the door
    S(st([[480, 450], [498, 418], [516, 450]], 16, ZHONG, 150, { press: PRESS_BOTH }), 20),
    S(st([[498, 420], [494, 360], [500, 300]], 6, ZHONG, 151, { press: [[0, 1], [1, 0.4]] }), 30),
    S(leaf([496, 330], -150, 46, 11, -6, NONG, 152)),
    S(leaf([500, 312], -40, 44, 11, 6, NONG, 153)),
    S(leaf([496, 360], -160, 38, 10, 4, DAN, 154)),
    { wait: 5 },
    { seal: [700, 400, 40] },
  ];
  return make("cafe", 800, 520, steps, paper, 504);
};

// a matcha bowl and its whisk
export const sumiMatcha = (paper = XUAN): Piece =>
  make("matcha", 520, 400, [
    S(st([[90, 196], [110, 262], [170, 304], [240, 314], [310, 304], [370, 262], [390, 196]], 34, ZHONG, 301, { press: PRESS_BOTH, edge: 0.45, streak: true, dry: 0.45, split: 0.85 }), 26),
    S(st([[88, 192], [160, 176], [240, 172], [320, 176], [392, 192]], 7, DAN, 302)),
    S(st([[92, 196], [170, 212], [240, 216], [310, 212], [388, 196]], 8, NONG, 303)),
    S(st([[118, 194], [200, 188], [280, 188], [362, 194]], 26, DAN, 304, { wet: 0.8, bleed: 1.1 }), 30),
    ...Array.from({ length: 7 }, (_, i): Step => ({ b: dot(170 + i * 24 + (i % 2) * 6, 192 + (i % 3) * 3, 3 + (i % 2), QING, 310 + i), dur: 1.5 })),
    S(st([[200, 320], [240, 330], [290, 322]], 22, QING, 320, { wet: 0.8, bleed: 1 })),
    { wait: 3 },
    // the chasen: handle, then the fan of fine tines
    S(st([[452, 120], [450, 200]], 14, NONG, 330, { press: [[0, 0.9], [1, 1]], dry: 0.2 })),
    ...Array.from({ length: 9 }, (_, i): Step => S(st([[450, 204], [450 + (i - 4) * 5, 250], [450 + (i - 4) * 9, 300]], 2.4, i % 2 ? ZHONG : NONG, 340 + i, { press: [[0, 1], [1, 0.3]], dry: 0.15, bleed: 0.2, hairs: 5, slow: [] }), 40)),
    { wait: 5 },
    { seal: [24, 330, 36] },
  ], paper, 506);
