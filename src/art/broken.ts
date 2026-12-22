// BROKEN COLOUR CAFES. Oil paintings for the "visual discovery" concept, built on anidoodle's
// broken-colour kit: opaque dabs from a loaded flat hog brush on primed linen, two or three
// unmixed colours side by side for the eye to mix, no outlines, form from temperature.
// Each scene is an analytic colour field; the painter turns it into marks in the plate's order:
// imprimatura, masses, broken dabs, the focal forms restated, accents, last lights.
import { fractal, rng, type P } from "./anidoodle/core";
import { brush, checkOps, fromHsl, linen, mixC, schedule, smoothstep, staged, toHsl, type Mark, type Op, type RGB } from "./anidoodle/brokenColourKit";
import type { Piece } from "./ArtCanvas";

type Here = { c: RGB; region: number; ang: number; size: number; focal?: boolean };
type Field = (u: number, v: number) => Here;

const nz = (s: number, u: number, v: number, fu: number, fv: number, o = 3) => fractal(s, u * 1000, v * 1000, fu, fv, o);
const ACC_WARM: RGB[] = [[238, 138, 82], [242, 170, 128], [228, 112, 92]];
const ACC_COOL: RGB[] = [[150, 128, 204], [172, 150, 214], [128, 120, 190]];
const broken = (c: RGB, r: () => number, hj: number, lj: number, sat: [number, number]): RGB => {
  const [h, s, l] = toHsl(c);
  return fromHsl([h + (r() - 0.5) * 2 * hj, Math.min(1, s * (sat[0] + r() * (sat[1] - sat[0]))), Math.max(0.04, Math.min(0.97, l + (r() - 0.5) * 2 * lj))]);
};
const mk = (x: number, y: number, ang: number, L: number, w: number, rgb: RGB, alpha: number, seed: number, kind: 0 | 1 | 2 = 0, bend = 0): Mark => ({
  a: [x - (Math.cos(ang) * L) / 2, y - (Math.sin(ang) * L) / 2],
  b: [x + (Math.cos(ang) * L) / 2, y + (Math.sin(ang) * L) / 2],
  bend, w, rgb, alpha, seed, kind,
});

interface Scene {
  id: string;
  W: number;
  H: number;
  field: Field;
  imprimatura: RGB;
  // restated focal forms, in px: anything the field alone would render too soft
  details?: (W: number, H: number, r: () => number) => Mark[];
  // the last lights (sparkles, highlights), in px
  lights?: (W: number, H: number, r: () => number) => Mark[];
  // how many frames the painting takes to make itself
  frames?: number;
  density?: number; // 1 = the plate's dab size; >1 = bigger, fewer dabs (cheaper)
}

const paint = (s: Scene): Piece => {
  const { W, H, field } = s, D = s.density ?? 1.25, END = s.frames ?? 300;
  const at = (x: number, y: number) => field(Math.max(0, Math.min(1, x / W)), Math.max(0, Math.min(1, y / H)));
  const sweep = (step: number, seed: number, patch: number) => {
    const r = rng(seed), out: { x: number; y: number; h: Here; key: number }[] = [];
    for (let y = -step / 2; y < H + step; y += step)
      for (let x = -step / 2; x < W + step; x += step) {
        const px = x + (r() - 0.5) * step * 1.3, py = y + (r() - 0.5) * step * 1.3, h = at(px, py);
        // focal regions are visited last; elsewhere the hand wanders top to bottom, patch by patch
        out.push({ x: px, y: py, h, key: (h.focal ? 1e5 : 0) + py + fractal(seed + 2, px, py, 1 / patch, 1 / patch, 2) * patch * 1.4 + r() * patch * 0.25 });
      }
    return out.sort((a, b) => a.key - b.key);
  };
  const passes = () => {
    const r = rng(s.id.length * 977 + 13), M = Math.max(W, H);
    // (1) imprimatura, scrubbed with a big brush, alternating direction
    const tone: Mark[] = [];
    for (let i = 0; i < 14; i++) {
      const y = (i + 0.5) * (H / 14) + (r() - 0.5) * 20, back = i % 2 === 1, x0 = -60 + r() * 80, x1 = W + 60 - r() * 80, ya = y + (r() - 0.5) * 40, yb = y + (r() - 0.5) * 40;
      tone.push({ a: back ? [x1, yb] : [x0, ya], b: back ? [x0, ya] : [x1, yb], bend: (r() - 0.5) * 40, w: (H / 14) * 1.4, rgb: s.imprimatura, alpha: 0.6, seed: 100 + i, kind: 2 });
    }
    // (2) masses: big dabs whose colour is the average of a wide neighbourhood
    const mass: Mark[] = sweep(M * 0.026 * D, 300, M * 0.2).map(({ x, y, h }, i) => {
      let acc: RGB = [0, 0, 0];
      for (const [dx, dy] of [[0, 0], [-18, 0], [18, 0], [0, -12], [0, 12]]) {
        const q = at(x + dx, y + dy).c;
        acc = [acc[0] + q[0] / 5, acc[1] + q[1] / 5, acc[2] + q[2] / 5];
      }
      const k = h.focal ? 0.5 : 1;
      return mk(x, y, h.ang, M * 0.05 * k * (0.8 + r() * 0.4) * D, M * 0.019 * k * (0.8 + r() * 0.4) * D, broken(h.focal ? h.c : acc, r, 0.01, 0.025, [0.9, 1.05]), 0.9, 1000 + i, 0, (r() - 0.5) * 6);
    });
    // (3) broken colour everywhere: hue and value broken, saturation up, complements by rule
    const brk: Mark[] = [];
    sweep(M * 0.0105 * D, 400, M * 0.12).forEach(({ x, y, h }, i) => {
      if (!h.focal && r() < 0.18) return; // the mass breathes through
      const L = M * 0.024 * h.size * (0.6 + r() * 0.7) * D, w = M * 0.0072 * Math.max(0.55, h.size) * (0.7 + r() * 0.5) * D;
      let c = broken(h.c, r, 0.03, 0.05, [0.95, 1.3]);
      const [, , l] = toHsl(h.c), warm = h.c[0] > h.c[2] + 20;
      if (!h.focal && r() < 0.02) c = warm ? ACC_COOL[Math.floor(r() * 3)] : l < 0.6 ? ACC_WARM[Math.floor(r() * 3)] : c;
      brk.push(mk(x, y, h.ang + (r() - 0.5) * 0.4, L, w, c, 0.95, 5000 + i, 0, (r() - 0.5) * 5));
    });
    const det = s.details?.(W, H, r) ?? [];
    // (4) accents: orange into blue shadow, violet into gold light
    const acc: Mark[] = [];
    for (let k = 0, got = 0; k < 5000 && got < 120; k++) {
      const x = r() * W, y = r() * H, h = at(x, y), [, , l] = toHsl(h.c), warm = h.c[0] > h.c[2] + 30;
      let c: RGB | null = null;
      if (warm && l > 0.55 && r() < 0.12) c = ACC_COOL[Math.floor(r() * 3)];
      else if (!warm && l < 0.5 && r() < 0.15) c = ACC_WARM[Math.floor(r() * 3)];
      if (!c || h.focal) continue;
      got++;
      acc.push(mk(x, y, h.ang, M * 0.016 * (0.6 + r() * 0.6), M * 0.0052, c, 0.95, 8000 + got));
    }
    const lights = s.lights?.(W, H, r) ?? [];
    const up = (u: number) => u * u * (3 - 2 * u) * 0.35 + u * 0.65;
    const f = (t: number) => Math.max(0.5, t * END);
    return [
      { marks: tone, f0: f(0.002), f1: f(0.09), dur: 8 },
      { marks: mass, f0: f(0.088), f1: f(0.38), dur: 4, pace: up },
      { marks: brk, f0: f(0.378), f1: f(0.8), dur: 3, pace: up },
      { marks: det, f0: f(0.798), f1: f(0.9), dur: 3 },
      { marks: acc, f0: f(0.898), f1: f(0.95), dur: 3 },
      { marks: lights, f0: f(0.948), f1: END, dur: 2 },
    ].filter((p) => p.marks.length);
  };
  let ops: Op[] | null = null;
  const getOps = () => {
    if (ops) return ops;
    const o: Op[] = [];
    for (const p of passes()) {
      const t = schedule(p.marks.length, p.f0, p.f1, p.dur, p.pace);
      p.marks.forEach((m, i) => o.push({ t0: t[i].t0, t1: t[i].t1, draw: (ctx, env, pr) => brush(ctx, env, m, pr) }));
    }
    // the kit wants finish times in order; passes are laid end to end so a stable sort keeps the hand's order
    o.sort((a, b) => a.t1 - b.t1);
    ops = checkOps(o, END + 1);
    return ops;
  };
  const GROUND: RGB = [240, 234, 222];
  const draw = staged(
    `broken:${s.id}`,
    getOps,
    (c, e) => {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = `rgb(${GROUND.join(",")})`;
      c.fillRect(0, 0, Math.round(e.W * e.scale), Math.round(e.H * e.scale));
    },
    (c, e) => linen(c, e, 0.24),
  );
  return { id: `broken:${s.id}`, W, H, end: END + 1, maxDpr: 1, draw: (ctx, frame, env) => draw(ctx, Math.min(frame, END + 1), env) };
};

// ---------------------------------------------------------------- 1. the terrace, contre-jour
// A corner cafe at the end of the afternoon: the sun low behind the street, the facade in violet
// shadow with a warm rim, a striped awning, a window glowing gold, one table out on the cobbles.
const T = {
  skyTop: [146, 156, 206] as RGB, skyLow: [240, 198, 178] as RGB, glow: [248, 182, 112] as RGB, halo: [252, 214, 140] as RGB,
  facade: [150, 124, 158] as RGB, facadeLit: [232, 148, 96] as RGB, upper: [92, 86, 140] as RGB,
  red: [196, 70, 66] as RGB, cream: [238, 218, 192] as RGB, glass: [250, 196, 106] as RGB, glassHot: [255, 228, 160] as RGB, mullion: [74, 62, 104] as RGB,
  haze: [196, 176, 206] as RGB, hazeDark: [150, 140, 188] as RGB,
  cobble: [140, 128, 168] as RGB, path: [244, 150, 74] as RGB, pathHot: [253, 210, 128] as RGB,
  table: [236, 214, 186] as RGB, tableRim: [244, 140, 74] as RGB, iron: [62, 56, 98] as RGB,
};
const SUN: P = [0.75, 0.3];
const SKYLINE: P[] = [[0.56, 0.42], [0.62, 0.42], [0.62, 0.38], [0.68, 0.38], [0.69, 0.47], [0.8, 0.5], [0.86, 0.44], [0.92, 0.44], [0.93, 0.36], [1, 0.36]];
const interp = (k: P[], u: number) => {
  if (u <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (u <= k[i][0]) { const [a, va] = k[i - 1], [b, vb] = k[i]; return va + ((vb - va) * (u - a)) / (b - a || 1); }
  return k[k.length - 1][1];
};
const GROUND_V = 0.7;
const terraceField: Field = (u, v) => {
  const d = Math.hypot((u - SUN[0]) * 1.5, v - SUN[1]);
  // table top (focal), its pedestal, the cup on it
  const tx = (u - 0.68) / 0.2, ty = (v - 0.8) / 0.06;
  if (tx * tx + ty * ty < 1) return { c: ty < -0.45 ? mixC(T.tableRim, T.pathHot, 0.5) : mixC([58, 40, 84], [92, 58, 96], 0.5 + 0.5 * ty), region: 6, ang: 0, size: 0.45, focal: true }; // contre-jour: the top in shadow, its far rim lit
  if (Math.abs(u - 0.68) < 0.011 && v > 0.855 && v < 0.97) return { c: T.iron, region: 6, ang: Math.PI / 2, size: 0.35, focal: true };
  if (u > 0.625 && u < 0.672 && v > 0.69 && v < 0.765) return { c: mixC([206, 196, 230], T.tableRim, u > 0.662 ? 0.8 : 0.1), region: 6, ang: Math.PI / 2, size: 0.3, focal: true };
  // ground: cobbles in violet shadow, the sun's path laid along them toward us
  if (v >= GROUND_V) {
    const t = (v - GROUND_V) / (1 - GROUND_V), hw = 0.03 + 0.22 * t, k = Math.exp(-(((u - SUN[0]) / hw) ** 2)), cob = smoothstep(0.42, 0.6, nz(41, u, v, 0.02, 0.05, 2));
    let c = mixC(T.cobble, T.haze, 0.3 * (1 - t));
    c = mixC(c, mixC(T.path, T.pathHot, cob), k * (0.35 + 0.55 * cob));
    // the facade's shadow falls across the near cobbles
    if (u < 0.5 - t * 0.2) c = mixC(c, [100, 92, 150], 0.35);
    return { c, region: 5, ang: (nz(43, u, v, 0.01, 0.01, 2) - 0.5) * 0.12, size: 0.9 };
  }
  // the cafe: facade, upper windows, awning, glowing window
  if (u < 0.56 && v > 0.08) {
    if (v > 0.355 && v < 0.43 + 0.012 * Math.abs(Math.sin(((u - 0.04) / 0.04) * Math.PI)) && u > 0.035 && u < 0.545) {
      const stripe = Math.floor((u - 0.035) / 0.034) % 2 === 0, shade = v > 0.4 ? 0.25 : 0;
      return { c: mixC(stripe ? T.red : T.cream, T.upper, shade), region: 3, ang: Math.PI / 2, size: 0.55, focal: true };
    }
    if (v > 0.47 && v < 0.665 && u > 0.08 && u < 0.5) {
      if (Math.abs(u - 0.22) < 0.006 || Math.abs(u - 0.36) < 0.006 || Math.abs(v - 0.56) < 0.006) return { c: T.mullion, region: 4, ang: 0, size: 0.35, focal: true };
      const g = Math.exp(-(((u - 0.29) / 0.16) ** 2) - (((v - 0.57) / 0.09) ** 2));
      return { c: mixC(T.glass, T.glassHot, g), region: 4, ang: (nz(47, u, v, 0.02, 0.02) - 0.5) * 2, size: 0.55, focal: true };
    }
    const win = (v > 0.16 && v < 0.29) && [0.1, 0.24, 0.38].some((x0) => u > x0 && u < x0 + 0.08);
    const rim = smoothstep(0.52, 0.56, u);
    let c = mixC(T.facade, T.facadeLit, 0.85 * rim);
    if (win) c = mixC(T.upper, T.facadeLit, 0.2 * rim);
    c = mixC(c, [120, 112, 170], 0.25 * smoothstep(0.4, 0.62, nz(51, u, v, 0.01, 0.003, 2)));
    return { c, region: 2, ang: Math.PI / 2 + (nz(53, u, v, 0.02, 0.02) - 0.5) * 0.3, size: 0.75 };
  }
  // the far street, lost in haze, lighter toward the sun
  if (v > interp(SKYLINE, u)) {
    const near = Math.exp(-(((u - SUN[0]) / 0.18) ** 2));
    return { c: mixC(mixC(T.hazeDark, T.haze, 0.4 + 0.4 * near), T.glow, 0.25 * near), region: 1, ang: (nz(55, u, v, 0.02, 0.02) - 0.5) * 0.4, size: 0.6 };
  }
  // sky
  const t = Math.min(1, v / GROUND_V);
  let c = mixC(T.skyTop, T.skyLow, Math.pow(t, 1.1));
  c = mixC(c, T.glow, 0.7 * Math.exp(-((d / 0.22) ** 2)));
  c = mixC(c, T.halo, 0.85 * Math.exp(-((d / 0.07) ** 2)));
  if (d < 0.045) return { c: mixC([246, 126, 52], [255, 236, 176], smoothstep(0.045, 0.01, d)), region: 7, ang: (nz(57, u, v, 0.05, 0.05, 1) - 0.5) * 3, size: 0.45 };
  const hatch = nz(59, u, v, 0.0035, 0.0045, 2), lean = hatch < 0.42 ? -0.5 : hatch > 0.58 ? 0.45 : 0;
  return { c, region: 0, ang: lean + (nz(61, u, v, 0.009, 0.012, 2) - 0.5) * 0.8, size: 1 };
};
export const brokenTerrace = paint({
  id: "terrace",
  W: 1200,
  H: 800,
  field: terraceField,
  imprimatura: [218, 172, 146],
  frames: 330,
  details: (W, H) => {
    const L = (a: P, b: P, w: number, c: RGB, seed: number, kind: 0 | 1 = 1): Mark => ({ a: [a[0] * W, a[1] * H], b: [b[0] * W, b[1] * H], bend: 0, w, rgb: c, alpha: 0.95, seed, kind });
    return [
      // the chair: a curved back and a seat in the iron's violet, its legs one pull of the rigger each
      L([0.84, 0.66], [0.9, 0.66], 6, T.iron, 700, 0), L([0.842, 0.66], [0.845, 0.95], 4, T.iron, 701), L([0.898, 0.66], [0.9, 0.95], 4, T.iron, 702), L([0.83, 0.8], [0.91, 0.8], 7, T.iron, 703, 0), L([0.84, 0.662], [0.9, 0.662], 2.5, T.tableRim, 710, 0),
      // the cup's handle, and a saucer under it
      L([0.672, 0.705], [0.686, 0.742], 4, [236, 232, 244], 711), L([0.612, 0.768], [0.69, 0.768], 5, [236, 222, 214], 712, 0),
      // pedestal foot
      L([0.64, 0.97], [0.72, 0.97], 8, T.iron, 704, 0),
      // awning hem lit by the sun, the window sill
      L([0.04, 0.441], [0.545, 0.441], 3, T.tableRim, 705, 0), L([0.075, 0.668], [0.505, 0.668], 5, mixC(T.facade, T.facadeLit, 0.4), 706, 0),
      // the facade's sunlit edge
      L([0.556, 0.1], [0.556, 0.7], 5, T.facadeLit, 707, 0),
      // a lantern over the door
      L([0.52, 0.45], [0.52, 0.48], 3, T.iron, 708), L([0.515, 0.49], [0.525, 0.49], 8, T.glassHot, 709, 0),
    ];
  },
  lights: (W, H, r) =>
    Array.from({ length: 70 }, (_, i) => {
      const v = GROUND_V + 0.02 + r() * 0.28, hw = 0.03 + 0.2 * ((v - GROUND_V) / 0.3), u = SUN[0] + (r() - 0.5) * hw;
      return mk(u * W, v * H, (r() - 0.5) * 0.1, W * (0.006 + 0.01 * r()), W * 0.003, r() < 0.7 ? [255, 238, 190] : [255, 214, 150], 0.98, 12000 + i);
    }),
});

// ---------------------------------------------------------------- 2. a latte, from above
// A rosetta in a white cup on a wooden table, window light raking across from the upper left.
const CUP_C: P = [0.5, 0.5];
const latteField: Field = (u, v) => {
  const x = u - CUP_C[0], y = v - CUP_C[1], r = Math.hypot(x, y), ang = Math.atan2(y, x), tang = ang + Math.PI / 2;
  const lit = 0.5 - 0.5 * Math.cos(ang - Math.PI * 1.25); // 1 on the lit (upper-left) side
  // coffee with a rosetta: a leaf of cream stripes down the spine, a heart at the top
  if (r < 0.2) {
    const yy = y + 0.015, half = 0.12 * Math.sqrt(Math.max(0, 1 - ((yy - 0.02) / 0.15) ** 2));
    const inLeaf = Math.abs(x) < half && yy > -0.12 && yy < 0.17;
    const stripe = ((((yy + (0.7 * x * x) / 0.1) * 30) % 1) + 1) % 1 < 0.52;
    const heart = Math.hypot(x, (y + 0.135) * 1.2) < 0.045;
    const cream: RGB = [242, 228, 202];
    let c = mixC([182, 116, 62], [118, 70, 40], smoothstep(0.12, 0.2, r));
    if ((inLeaf && stripe) || heart) c = mixC(cream, [214, 170, 120], 0.15 + 0.3 * smoothstep(0.08, 0.16, Math.abs(x)));
    if (Math.abs(x) < 0.006 && yy > -0.09 && yy < 0.17) c = [150, 92, 50];
    return { c, region: 3, ang: inLeaf ? Math.atan2(1, (1.4 * x) / 0.1) + Math.PI / 2 : tang, size: 0.35, focal: true };
  }
  // the cup's rim, then the saucer: white broken warm on the lit side, blue-violet in shadow
  if (r < 0.245) return { c: mixC([168, 166, 212], [252, 244, 232], lit), region: 2, ang: tang, size: 0.4, focal: true };
  const hx = (u - 0.79) / 0.07, hy = (v - 0.5) / 0.035;
  if (hx * hx + hy * hy < 1 && !(((u - 0.79) / 0.04) ** 2 + ((v - 0.5) / 0.015) ** 2 < 1)) return { c: mixC([168, 166, 212], [246, 238, 226], 0.4), region: 2, ang: 0, size: 0.35, focal: true };
  if (r < 0.36) return { c: mixC(mixC([160, 160, 206], [244, 236, 224], lit), [236, 226, 214], 0.2 + 0.3 * smoothstep(0.3, 0.27, r)), region: 1, ang: tang, size: 0.55 };
  // the table: horizontal planks, a band of window light across it, the cup's shadow to the lower right
  const plank = Math.floor(v * 7), seam = Math.abs(((v * 7) % 1) - 0.5) > 0.47;
  let c: RGB = plank % 2 ? [160, 102, 70] : [176, 114, 76];
  c = mixC(c, [120, 76, 64], 0.4 * smoothstep(0.4, 0.7, nz(71, u, v, 0.02, 0.0015, 3)));
  const band = ((((u + v) * 2.2) % 1) + 1) % 1 < 0.32;
  if (band) c = mixC(c, [246, 196, 120], 0.55);
  if (Math.hypot(u - 0.56, v - 0.58) < 0.37) c = mixC(c, [110, 96, 150], 0.38);
  if (seam) c = mixC(c, [90, 64, 70], 0.6);
  return { c, region: 0, ang: (nz(73, u, v, 0.01, 0.01, 2) - 0.5) * 0.1, size: 1 };
};
export const brokenLatte = paint({
  id: "latte",
  W: 900,
  H: 900,
  field: latteField,
  imprimatura: [212, 168, 140],
  frames: 300,
  lights: (W, H, r) => Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (1.05 + r() * 0.4), q = 0.23 + r() * 0.012; return mk((CUP_C[0] + Math.cos(a) * q) * W, (CUP_C[1] + Math.sin(a) * q) * H, a + Math.PI / 2, W * 0.018, W * 0.004, [255, 250, 240], 0.98, 13000 + i); }),
});

// ---------------------------------------------------------------- 3. coffee cherries on the branch
// Ripe cherries against a hot morning sky: red broken with orange in the light and violet in
// shadow, leaves green broken with gold on top and blue beneath.
type Leaf = { c: P; a: number; l: number; w: number };
const BRANCH: P[] = [[0.02, 0.86], [0.25, 0.72], [0.5, 0.56], [0.75, 0.4], [1.0, 0.26]];
const LEAVES: Leaf[] = [
  { c: [0.22, 0.6], a: -2.2, l: 0.16, w: 0.05 }, { c: [0.32, 0.8], a: 0.9, l: 0.15, w: 0.05 }, { c: [0.46, 0.43], a: -2.0, l: 0.17, w: 0.055 },
  { c: [0.58, 0.66], a: 1.0, l: 0.16, w: 0.05 }, { c: [0.7, 0.27], a: -1.9, l: 0.16, w: 0.05 }, { c: [0.84, 0.5], a: 1.1, l: 0.15, w: 0.048 },
  { c: [0.93, 0.14], a: -1.6, l: 0.12, w: 0.04 },
];
const CHERRIES: Array<[number, number, boolean]> = [
  [0.27, 0.745, true], [0.3, 0.77, true], [0.25, 0.78, false], [0.52, 0.585, true], [0.55, 0.61, true], [0.5, 0.62, true], [0.535, 0.645, false], [0.77, 0.43, true], [0.8, 0.45, false], [0.75, 0.46, true],
];
const segDist = (u: number, v: number, a: P, b: P) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(u - a[0] - t * dx, v - a[1] - t * dy); };
const cherryField: Field = (u, v) => {
  const vv = v * (1100 / 900); // round cherries on a portrait canvas
  for (const [cx, cy, ripe] of CHERRIES) {
    const x = u - cx, y = vv - cy * (1100 / 900), r = Math.hypot(x, y);
    if (r < 0.042) {
      const lit = 0.5 - 0.5 * Math.cos(Math.atan2(y, x) - Math.PI * 1.75);
      const base: RGB = ripe ? [196, 36, 52] : [230, 150, 40];
      const c = mixC(mixC(base, ripe ? [110, 30, 80] : [170, 110, 60], (1 - lit) * 0.7), ripe ? [252, 120, 80] : [252, 220, 110], lit * 0.55);
      return { c, region: 3, ang: Math.atan2(y, x) + Math.PI / 2, size: 0.3, focal: true };
    }
  }
  for (const L0 of LEAVES) {
    const L = { ...L0, l: L0.l * 1.55, w: L0.w * 1.45 };
    const x = u - L.c[0], y = (v - L.c[1]) * (1100 / 900), ca = Math.cos(-L.a), sa = Math.sin(-L.a), lx = x * ca - y * sa, ly = x * sa + y * ca;
    const t = lx / L.l;
    if (Math.abs(t) < 0.5 && Math.abs(ly) < L.w * Math.cos(t * Math.PI) * 0.9) {
      const top = ly < 0 ? 1 : 0, vein = Math.abs(ly) < 0.003;
      let c = mixC([58, 112, 86], [204, 206, 104], 0.5 * top + 0.2 * (0.5 - t));
      if (!top) c = mixC(c, [64, 86, 140], 0.35);
      if (vein) c = mixC(c, [220, 220, 150], 0.5);
      return { c, region: 2, ang: L.a + (ly < 0 ? -0.35 : 0.35), size: 0.45, focal: true };
    }
  }
  let bd = 1;
  for (let i = 1; i < BRANCH.length; i++) bd = Math.min(bd, segDist(u, v, BRANCH[i - 1], BRANCH[i]));
  if (bd < 0.014) return { c: mixC([98, 70, 96], [232, 146, 92], v < 0.86 - u * 0.6 ? 0.55 : 0.1), region: 1, ang: -0.55, size: 0.4, focal: true };
  // sky: hot near the top right, cooling to violet-blue below
  const d = Math.hypot(u - 0.86, v - 0.08);
  let c = mixC([150, 170, 222], [236, 200, 196], 1 - v);
  c = mixC(c, [250, 196, 120], 0.75 * Math.exp(-((d / 0.32) ** 2)));
  return { c, region: 0, ang: -0.5 + (nz(81, u, v, 0.006, 0.006, 2) - 0.5) * 1.1, size: 1 };
};
export const brokenCherries = paint({ id: "cherries", W: 900, H: 1100, field: cherryField, imprimatura: [220, 176, 150], frames: 300, density: 1.35 });
