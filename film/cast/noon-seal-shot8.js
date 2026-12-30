// Shot 8, the proud one at noon, seen from below; also the pieces shots 6 and 9 share: the giant, the burning sun, heat, the flipper.
// He stands eyes shut while every sheet turns to gold ash before it touches him; one floats whole into his flipper, then he looks down.
import { finger, flat, keep } from "./hero-kit.js";
import { outBack, outCubic, ramp, smooth, twos, hash } from "../fx.js";
import { glsl } from "../gl.js";
import { mix, rgb } from "../painter.js";
import { leaf, lib, LOOK, rightPage, thread } from "./noon-seal-kit.js";
import { axe, bust, grip, head, INK, LAMP, ring, specs } from "./noon-seal.js";
import { turn } from "./seal-head.js";

const SUNFIRE = glsl`
void main() {
  vec2 q = sheet() - uA.xy; float r = length(q), R = uA.z; vec2 d = q / max(r, 1.);
  float tongue = fbm(d * 5.5 + vec2(uT * .5, -uT * .8)), lick = fbm(d * 13. + vec2(r / R * 2.6 - uT * 2.6, uT * .4));
  float edge = R * (1.05 + .55 * smoothstep(.4, .8, tongue) * lick * 1.7 + .1 * (lick - .5));
  float k = clamp((r - R) / max(edge - R, 1.), 0., 1.);
  vec3 flame = mix(vec3(1.7, 1.05, .28), vec3(1.05, .36, .05), smoothstep(.12, .55, k));
  flame = mix(flame, vec3(.55, .08, .04), step(.66, k));
  flame = mix(flame, vec3(.16, .02, .03), smoothstep(5., 2.5, edge - r));
  float grain = fbm(q * .028 + vec2(uT * .5, -uT * .3));
  vec3 disc = mix(vec3(1.1, .56, .09), vec3(1.55, 1.3, .66), smoothstep(.98, .5, r / R + .16 * (grain - .5)));
  disc = mix(disc, vec3(2.7, 2.55, 2.1), smoothstep(.62, .2, r / R));
  disc += vec3(.5, .34, .06) * step(.62, grain) * smoothstep(.55, .9, r / R);
  vec3 c = mix(disc, flame, smoothstep(R - 1.5, R + 1.5, r));
  c = mix(c, vec3(1.9, 1.6, .8), smoothstep(7., 3., abs(r - R)));
  float cov = smoothstep(edge + 1.5, edge - 1.5, r);
  vec3 halo = vec3(.62, .28, .05) * exp(-max(r - R, 0.) / (R * .55)) * (1. - cov);
  o = vec4(c * cov * uB.w + halo * uB.w, cov * uB.w);
}`;
// uB: centre, strength. Air boils in a ring round him and the shelves past it smoke
const HEAT = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), e = (p - uB.xy) / vec2(470., 380.); float r = length(e);
  float m = smoothstep(.45, .8, r) * smoothstep(1.7, 1., r) * uB.z;
  vec2 n = vec2(noise(p * vec2(.03, .012) + vec2(0, uT * 7.)) - .5, noise(p * .019 + vec2(7., uT * 5.)) - .5);
  vec3 c = texture(uTex, vUv + n * m * vec2(20. / 1280., 6. / 720.)).rgb;
  float smoke = smoothstep(.5, .8, fbm(vec2(p.x * .011 + 2. * fbm(p * .006 + uT * .5), p.y * .0035 + uT * 1.1))) * smoothstep(.85, 1.3, r) * smoothstep(2.1, 1.4, r);
  c = mix(c, vec3(.2, .09, .07), smoke * .6 * uB.z);
  o = vec4(c, 1);
}`;
function ready(F) { if (!F.air.NS_SUNFIRE) { F.shader("NS_SUNFIRE", SUNFIRE); F.shader("NS_HEAT", HEAT); } }
export function sunfire(F, t, x, y, R, cam, a = 1) { ready(F); F.sky("NS_SUNFIRE", { t, a: [x, y, R], aa: 1, b: [0, 0, 0, a], blend: true, ...cam }); }
export function heat(F, t, x, y, k, cam) { ready(F); F.sky("NS_HEAT", { t, tex: keep(F), b: [x, y, k, 0], ...cam }); }

export function embers(P, t, n = 60, seed = 0) {
  for (let i = 0; i < n; i++) {
    const v = 0.16 + 0.3 * hash(i + seed), u = (hash(i + seed + 2) + t * v) % 1, x = 1340 * hash(i + seed + 31) - 30 + 26 * Math.sin(t * 2.6 + i), y = 780 - 860 * u, r = 1.6 + 5.5 * hash(i + seed + 51) ** 3;
    P.fill([[x - r, y + r], [x, y - r * 2.4, 1], [x + r, y], [x, y + r, 1]], { col: i % 3 ? [2.6, 1.1, 0.2] : [3, 2.2, 0.8], a1: 1 - u * u, wob: 0 });
  }
}

const HEADT = { yaw: -0.24, pitch: -0.17, roll: -0.035 };
// seen from below: the chin and shoulders spread, the crown draws away
const low = (x, y) => { const k = Math.max(0.86, Math.min(1.2, 1 + 0.00062 * (y - 330))); return [640 + (x - 640) * k, y < 300 ? 300 + (y - 300) * 0.93 : y, k]; };
const wide = (x, y) => [640 + (x - 640) * 1.1, 470 + (y - 470) * 1.06, 1.06];
const HS = 0.9, hat = (x, y) => [626 + (x - 626) * HS, 462 + (y - 462) * HS - 12, HS];
const headRig = (o) => { const T = turn(o); return (x, y, z) => { const [a, b] = T(x, y, z ?? 0); return [626 + (a - 640) * 1.13, 460 + (b - 392) * 1.13, 1.13]; }; };

const NECK = [[492, 286], [472, 352], [432, 398], [364, 430], [262, 446], [190, 458], [320, 462], [456, 452], [540, 436], [640, 448], [740, 436], [824, 452], [960, 462], [1092, 458], [1018, 446], [916, 430], [848, 396], [808, 350], [786, 286]];
function neck(P) {
  P.fill(NECK, { col: "#b5adb0", col2: "#6c6272", grad: [106, 368, 996, 722], hard: 0.6, soft: 10, jag: 14, tex: 0.3 });
  P.fill([[540, 340], [640, 360], [740, 340], [760, 440], [640, 468], [520, 440]], { clip: NECK, col: "#5a2030", a1: 0.62, soft: 22, wob: 0 });
  for (const s of [-1, 1]) {
    const at = (u, v) => [640 + s * u, v];
    P.line([at(148, 286), at(168, 352), at(208, 398), at(276, 430), at(376, 446)], [6, 7, 6, 4, 0], INK);
    P.line([at(166, 356), at(214, 404), at(296, 436)], [0, 9, 0], s < 0 ? "#fff0c4" : "#ffdc8a");
    P.line([at(150, 318), at(138, 380), at(88, 438)], [0, 7, 0], INK, { a1: 0.6 });
    P.line([at(236, 432), at(196, 456), at(150, 486)], [0, 6, 0], INK, { a1: 0.5 });
    for (let i = 0; i < 9; i++) { const u = 110 + 130 * hash(i + 40), v = 364 + 74 * hash(i + 50); P.line([at(u, v), at(u + 6, v + 14)], [2.6, 0], i % 2 ? "#7a6478" : "#f6e4d2", { clip: NECK, a1: 0.7 }); }
  }
}
function smirk(P) {
  P.line([[662, 341], [690, 336], [712, 316]], [2, 6, 1.5], INK);
  P.line([[704, 308], [718, 316], [719, 330]], [0, 3.6, 0], INK);
  P.fill([[682, 338, 1], [690, 355, 1], [696, 333, 1]], { col: "#fff8ee", ink: INK, inkW: 2.6 });
}

export const eyeAt = (x) => low(...hat(...headRig(HEADT)(x, 204, 14)));
// every colour of a drawing seen with the light behind it
export function backlit(P, k) {
  const dim = (c) => c && rgb(c).map((v, i) => Math.min(1.4, v) * k[i]), D = Object.create(P);
  D.fill = (q, f = {}) => P.fill(q, f.add ? { ...f, a1: (f.a1 ?? 1) * 0.3 } : { ...f, col: dim(f.col), col2: dim(f.col2), rim: f.rim });
  D.line = (q, w, c, f = {}) => P.line(q, w, f.add ? c : dim(c), f);
  return D;
}

// o: { t, shut, open, grow, glint }
export function giant(P, o = {}) {
  const t = o.t ?? 0, H = { ...HEADT, ...o, look: o.look ?? [0, 6], open: o.open ?? 0.5 };
  P.light = [0.55, -0.83];
  const rim = flat(P, "#ffb22e", { a1: 1, wob: 0 }); rim.line = () => {};
  const ink = flat(P, INK, { a1: 1, wob: 0 }); ink.line = () => {};
  P.with(low, () => {
    for (const [dx, dy] of [[-8, 0], [8, 0], [-5, -7], [5, -7], [0, -9]]) P.with((x, y) => [x + dx, y + dy, 1], () => P.with(hat, () => head(ink, { ...H, t, bare: true })));
    for (const dx of [-11, 11]) P.with((x, y) => [x + dx, y - 3, 1], () => {
      rim.fill(NECK);
      P.with(wide, () => bust(rim, { t }));
    });
    P.with(wide, () => bust(P, { t, part: "chest" }));
    P.fill(ring(640, 640, 270, 190), { col: "#4a1420", a1: 0.62, soft: 110, wob: 0 });
    for (const x of [130, 1150]) P.fill(ring(x, 700, 250, 170), { col: "#1e0a26", a1: 0.55, soft: 100, wob: 0 });
    neck(P);
    P.with(wide, () => bust(P, { t, part: "rag" }));
    P.fill(ring(628, 452, 190, 36), { col: "#2c0c1c", a1: 0.6, soft: 20, wob: 0 });
    P.with(hat, () => {
      head(P, { ...H, t });
      P.with(headRig(H), () => {
        smirk(P);
        if (!o.shut) for (const x of [576, 704]) {
          P.fill(ring(x, 205, 46, 26), { col: [0.42, 0.24, 0.03], add: 1, soft: 24, wob: 0 });
          const g = o.glint ?? 0;
          if (g > 0) P.fill([[x - 62 * g, 203], [x - 4, 199], [x, 203 - 24 * g], [x + 4, 199], [x + 62 * g, 203], [x + 4, 207], [x, 203 + 24 * g], [x - 4, 207]].map((p) => [...p, 1]), { col: [3, 2.4, 1], wob: 0 });
        }
      });
    });
  });
}

const ARM = [[1400, 900, 1], [1336, 676], [1204, 546], [1070, 492], [972, 510], [952, 610], [968, 712], [920, 900, 1]];
export function arm(P) {
  P.fill(ARM, { col: "#b4aab4", col2: "#342848", grad: [1020, 520, 1220, 780], hard: 0.7, jag: 14, tex: 0.3, ink: INK, inkW: 8, rim: "#ffc040", rimW: 18, rimDir: [-0.3, -1] });
  P.line([[1052, 700], [1140, 750], [1230, 860]], [0, 12, 0], "#ffa030", { clip: ARM, a1: 0.7 });
  for (let i = 0; i < 26; i++) { const x = 980 + 330 * hash(i + 7), y = 540 + 260 * hash(i + 8); P.line([[x, y], [x + 14, y + 12]], [3, 0], i % 2 ? "#4a3c58" : "#f2e2d4", { clip: ARM, a1: 0.7 }); }
  for (const [x, y, r] of [[1140, 666, 19], [1096, 706, 10], [1196, 724, 13], [1228, 660, 8]]) P.fill(ring(x, y, r * 1.3, r, 12), { clip: ARM, col: "#3c2e48", a1: 0.7, soft: 1.5 });
}

// a fore flipper held palm up, wrist at (x, y): a broad webbed paddle out to the left, a nail on each of five digits
const NAILS = [[-296, -158], [-398, -128], [-446, -52], [-434, 24], [-358, 80]];
export function flipper(P, x, y, s, { shut = 0, mirror = 1, lit = 1 } = {}) {
  P.with((u, v) => [x + mirror * u * s, y + v * s, s], () => {
    const bend = (u, v) => { const a = shut * 1.45 * smooth(-120, -420, u), c = Math.cos(a), sn = Math.sin(a), du = u + 110, dv = v + 20; return [-110 + du * c - dv * sn, -20 + du * sn + dv * c]; };
    const c = ([u, v, k]) => [...bend(u, v), ...(k ? [k] : [])];
    const q = [[520, 250, 1], [260, 98], [110, 30], [30, -6], [-60, -82], [-170, -144], [-296, -166], [-350, -128], [-404, -130], [-418, -88], [-450, -52], [-424, -16], [-438, 26], [-388, 48], [-358, 86], [-250, 98], [-130, 96], [-20, 78], [70, 108], [190, 248], [370, 440, 1]].map(c);
    P.fill(q, { col: "#aa9fac", col2: "#2c2042", grad: [-220, -110, -90, 150], hard: 0.6, jag: 12, tex: 0.32, ink: INK, inkW: 8, rim: "#ffcf58", rimW: 22 * lit, rimDir: [0, -1] });
    P.fill([[-340, -30], [-220, -84], [-80, -52], [40, 28], [10, 78], [-120, 62], [-280, 34]].map(c), { clip: q, col: "#40223e", a1: 0.62, soft: 20, wob: 0 });
    P.fill([[-380, -80], [-260, -128], [-110, -90], [-210, -84], [-320, -56]].map(c), { clip: q, col: [0.75 * lit, 0.45 * lit, 0.1 * lit], add: 1, soft: 22, wob: 0 });
    for (const [u, v] of NAILS) {
      const root = [u * 0.45, v * 0.45 + 4];
      P.line([root, [u * 0.74, v * 0.74 + 2], [u + 22, v + 12]].map(c), [0, 10, 3], INK, { clip: q, a1: 0.7 });
      const l = Math.hypot(u + 110, v + 20), dx = (u + 110) / l, dy = (v + 20) / l, at = (r, w) => [u + dx * r - dy * w, v + dy * r + dx * w];
      P.fill([[...at(-30, -14), 1], at(-4, -9), [...at(20, 6), 1], at(-6, 10), [...at(-30, 14), 1]].map(c), { col: "#4a3a5c", col2: "#140c20", grad: [...at(-18, -12), ...at(-10, 14)], ink: INK, inkW: 4 });
    }
    for (const [u, v, r] of [[40, 60, 22], [110, 122, 14], [150, 74, 9], [-70, 86, 11], [230, 200, 18], [280, 168, 8], [-190, 70, 8], [-150, -60, 13], [-96, 20, 7]]) P.fill(ring(...bend(u, v), r * 1.35, r, 12), { clip: q, col: "#362844", a1: 0.66, soft: 1.5 });
    for (let i = 0; i < 70; i++) { const u = -370 + 700 * hash(i + 61), v = -110 + 220 * hash(i + 62) + Math.max(0, u) * 0.6; P.line([[u, v], [u + 17, v + 8]].map(c), [3, 0], i % 3 ? "#54425e" : "#eadbe0", { clip: q, a1: 0.65 }); }
  });
}

// an open palm seen a little from below, centred on (x, y): five digits spread, the arm (local points) leaving to side
const PAD = [[-150, -28], [-72, -44], [48, -36], [134, -14], [152, 28], [98, 56], [8, 58], [-94, 34]];
const DIG = [[[-92, 14], [-164, -4], [-222, -40]], [[-72, 0], [-126, -50], [-150, -100]], [[-22, -2], [-44, -50], [-50, -110]], [[48, 8], [68, -46], [80, -106]], [[98, 24], [168, 2], [204, -60]]];
export function cup(P, x, y, s, { side = 1, arm, o = {} }) {
  P.with((u, v) => [x + side * u * s, y + v * s, s], () => {
    if (arm) P.fill(arm, o);
    for (const q of DIG) finger(P, q, [34, 25, 15], o);
    P.fill(PAD, o);
    for (const [, a, b] of DIG) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, at = (r, w) => [b[0] + dx * r - dy * w, b[1] + dy * r + dx * w, 1]; P.fill([at(2, -11), at(34, 0), at(2, 11)], { col: "#170a18", ink: INK, inkW: 4 }); }
  });
}
// the near edge of the palm, drawn over whatever stands in it
export const lip = (P, x, y, s, side, o) => P.with((u, v) => [x + side * u * s, y + v * s, s], () => P.fill([[-150, -28], [-60, -2], [50, 4], [152, 28], [98, 56], [8, 58], [-94, 34]], o));

// sheets thrown at him, burning to gold ash on an unseen skin round him
function storm(P, t) {
  const C = [640, 350], RIM = [520, 318];
  for (let i = 0; i < 60; i++) {
    const a = (i * 0.618034 % 1) * 6.2832 + 0.3 * (hash(i + 5) - 0.5), v = 1.5 + 1.3 * hash(i + 6), t0 = -0.62 + i * 0.037 + 0.08 * hash(i + 7);
    const ta = t0 + 1 / v, size = 56 + 80 * hash(i + 8) ** 2, at = (r) => [C[0] + RIM[0] * r * Math.cos(a), C[1] + RIM[1] * r * Math.sin(a)];
    const [hx, hy] = at(1);
    if (t < t0) continue;
    if (t < ta) {
      const r = 1 + (ta - t) * v, [x, y] = at(r), near = 1 - Math.min(1, r - 1), sp = i * 2.3 + 4 * t * (hash(i) - 0.5);
      for (let k = 2; k > 0; k--) { const [bx, by] = at(r + 0.07 * k); leaf(P, bx, by, size, sp - 0.25 * k, 0.1, { a1: 0.16, tilt: 0.6 }); }
      leaf(P, x, y, size, sp, 0.12 + 0.88 * near * near, { tilt: 0.45 + 0.45 * hash(i + 9) });
      continue;
    }
    const u = (t - ta) / 0.34, age = t - ta, sp = i * 2.3;
    if (u < 1) {
      const bite = (k0, seed) => Array.from({ length: 14 }, (_, k) => { const b = sp + (k / 14) * 6.2832, c = Math.cos(b), d = Math.sin(b), rr = (size * 0.54 * k0) / Math.max(Math.abs(c) * 1.1, Math.abs(d) * 0.9) * (0.8 + 0.4 * hash(i * 13 + k + seed)); return [hx + rr * c, hy + rr * 0.8 * d, 1]; });
      const edge = bite(1 - 0.45 * u, Math.floor(u * 5));
      P.fill(ring(hx, hy, size * (0.8 + u)), { col: [0.6, 0.28, 0.04], add: 1, soft: size * 0.7, a1: 1 - u, wob: 0 });
      P.fill(edge, { col: [2.8, 1.5 - u, 0.25], ink: "#3a0c02", inkW: 4 });
      if (u < 0.72) {
        const core = bite(0.82 * (1 - u * 1.25), 7 + Math.floor(u * 5));
        P.fill(core, { col: u < 0.34 ? "#f0d8b0" : "#4a2018", col2: u < 0.34 ? "#b07048" : "#14060a", grad: [hx - size * 0.3, hy - size * 0.3, hx + size * 0.3, hy + size * 0.3], ink: [3, 2.2, 0.7], inkW: 6 });
        if (u < 0.34) for (let j = -1; j < 2; j++) P.line([[hx - size * 0.3, hy + j * size * 0.16], [hx + size * 0.2, hy + j * size * 0.16]], [size * 0.03, size * 0.03], "#5a3040", { clip: core });
      }
    }
    if (age < 0.8) for (let k = 0; k < 9; k++) {
      const b = a + 2.2 * (hash(i * 9 + k) - 0.5), d = (60 + 220 * hash(i + k * 17)) * outCubic(age * 1.5), x = hx + d * Math.cos(b) + 22 * Math.sin(age * 9 + k), y = hy + d * Math.sin(b) * 0.8 - 90 * age * age, r = (2 + 7 * hash(k + i)) * (1 - age / 0.8);
      P.fill([[x - r, y, 1], [x, y - r * 1.6, 1], [x + r, y, 1], [x, y + r, 1]], { col: [2.8, 1.7 - age, 0.35], wob: 0 });
    }
  }
}

const bez = (a, b, c, d, u) => [0, 1].map((i) => (1 - u) ** 3 * a[i] + 3 * u * (1 - u) ** 2 * b[i] + 3 * u * u * (1 - u) * c[i] + u ** 3 * d[i]);
const PALM = [262, 596];
const LIT = { col: "#c4bac6", col2: "#3a2a50", hard: 0.6, jag: 10, tex: 0.3, ink: INK, inkW: 7, rim: "#ffcf58", rimW: 16, rimDir: [0, -1] };
const WRIST = [[140, -6], [60, 46], [150, 150], [330, 290], [480, 210], [300, 60]];

export function shot8(F, t) {
  const push = smooth(0, 2.2, t), cam = { x: 640, y: mix(352, 332, push), zoom: mix(1.0, 1.07, push) + 0.07 * (1 - outCubic(ramp(0, 0.3, t))) };
  const open = t >= 1.38, look = outCubic(ramp(1.38, 1.6, t));
  lib(F, t, { light: [628, 270], k: 0.62, cam });
  sunfire(F, t, 628, 262, 292 + 16 * push + 30 * Math.max(0, 1 - Math.abs(t - 1.46) * 6), cam);
  heat(F, t, 640, 320, 1, cam);
  F.cels((P) => giant(P, { t: twos(t), shut: !open, open: mix(0.18, 0.52, look), look: [0, 2 + 5 * look], pitch: -0.14 - 0.05 * look, roll: -0.035 * look, glint: Math.max(0, 1 - Math.abs(t - 1.52) * 5) }), cam);
  F.cels((P) => {
    P.light = [0.55, -0.83];
    arm(P); axe(P, { t }); grip(P, 1);
    P.fill(ring(960, 640, 150, 90), { col: "#3a0e1c", a1: 0.5, soft: 60, wob: 0 });
    specs(P, 726, 594, t * (open ? 1 : 0.4));
  }, cam);
  const fly = smooth(0.1, 1.3, t), catchit = t - 1.3, dip = catchit > 0 ? 16 * Math.exp(-catchit * 7) * Math.sin(catchit * 24) : 0;
  F.cels((P) => storm(P, t), cam);
  F.cels((P) => {
    P.fill(ring(PALM[0], PALM[1] - 20, 330, 190), { col: "#22081c", a1: 0.78, soft: 70, wob: 0 });
    const gold = flat(P, "#ffc23c", { a1: 1, wob: 0 }); gold.line = () => {};
    for (const [dx, dy] of [[-7, -5], [7, -5], [0, -9]]) cup(gold, PALM[0] + dx, PALM[1] + dip + dy, 1.1, { side: -1, arm: WRIST });
    cup(P, PALM[0], PALM[1] + dip, 1.1, { side: -1, arm: WRIST, o: LIT });
    P.fill(ring(PALM[0], PALM[1] + dip - 4, 120, 30), { col: [0.6, 0.36, 0.08], add: 1, soft: 30, a1: 0.5 + 0.5 * ramp(1.3, 1.5, t), wob: 0 });
  }, cam);
  F.cels((P) => {
    const [x, y] = bez([-90, 120], [430, -40], [10, 320], [PALM[0], PALM[1] - 74], fly), sway = (1 - fly) * Math.sin(t * 7);
    const burn = outCubic(ramp(1.5, 1.72, t));
    if (burn > 0) {
      P.line([LAMP, [640, 610], [x + 62, y + 2]], [30 * burn, 40, 46 * burn], [0.3, 0.19, 0.03], { add: 1, soft: 24 });
      thread(P, [[x + 62, y - 8], [600, 650], LAMP], burn, 0.8);
    }
    P.fill(ring(x, y + dip, 130), { col: [0.55, 0.36, 0.08], add: 1, soft: 90, a1: 0.45 + 0.55 * burn, wob: 0 });
    rightPage(P, x + 30 * sway, y + dip, 0.86 - 0.18 * fly + 0.05 * outBack(ramp(1.5, 1.7, t)), -0.1 + 0.5 * sway, burn, t);
    if (fly > 0.98) lip(P, PALM[0], PALM[1] + dip, 1.1, -1, LIT);
    embers(P, t, 70);
  }, cam);
  F.cels((P) => embers(P, t * 1.8, 9, 400), { zoom: 2.2 });
  return { ...LOOK, bloom: 0.42, knee: 1.0, vig: 0.46, flash: 0.45 * (1 - ramp(0, 0.12, t)), flashC: [1, 0.9, 0.62] };
}
