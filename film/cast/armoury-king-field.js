// The field after the battle: a black and blood-red dusk behind his head, and the ground racked with old weapons in rows that
// run back to a point behind him, every one leaning toward us, three depths fading into haze.
import { hash } from "./seal-head.js";

const HORIZON = 322, VX = 724;

const dusk = (hz, vx, gy, fy, wide = 540) => `
void main() {
  vec2 p = sheet(); float h = ${hz}.;
  vec2 C = vec2(${vx}., ${gy}.);
  vec2 q = p * vec2(.0026, .0085);
  vec2 w = vec2(fbm(q * 1.6), fbm(q * 1.6 + 5.2));
  float c = fbm9(q + 1.7 * w), c2 = fbm9(q + 1.7 * w + vec2(0., .28));
  float r = length((p - C) / vec2(${wide}., 300.));
  float glow = exp(-r * r * 1.5);
  vec3 col = mix(vec3(.014, .002, .01), vec3(.17, .01, .028), smoothstep(-40., h, p.y));
  col = mix(col, vec3(.6, .045, .032), glow);
  col += vec3(.58, .08, .018) * exp(-abs(p.y - h + 50.) / 90.);   // the whole horizon burns, so that the field stands against it
  float a = atan(p.y - C.y, p.x - C.x);
  float ray = smoothstep(.5, .82, noise(vec2(a * 15., 3.)) * .65 + noise(vec2(a * 43., 9.)) * .35);
  col += vec3(.5, .09, .02) * ray * exp(-r * r * .9) * .4;
  float bank = smoothstep(.49, .62, c);                        // torn cloud, black, its underside lit by the fire
  col = mix(col, vec3(.028, .004, .013), bank * (.9 - .6 * exp(-r * r * 2.6)));
  col += vec3(.85, .14, .03) * clamp((c - c2) * 5., 0., 1.) * bank * (.1 + glow);
  float core = length((p - vec2(C.x, ${fy}.)) / vec2(400., 250.));
  col += vec3(.95, .25, .035) * exp(-core * core * 3.);         // the fire itself, straight behind his head
  float up = (h - p.y) / h;
  if (up > 0.) for (int i = 0; i < 4; i++) {                   // columns of smoke at the sides
    float f = float(i), x0 = (i < 2 ? 40. + 210. * f : 1120. + 180. * (f - 2.)) + 40. * hash(vec2(f, 2.));
    float x = p.x - x0 + up * up * 190. + 70. * (fbm(vec2(p.y * .012 + f * 7., f)) - .5);
    float wd = 12. + 70. * up;
    float body = smoothstep(wd, wd * .25, abs(x) + 30. * (fbm(p * .045 + f) - .5)) * smoothstep(1.05, .25, up);
    col = mix(col, vec3(.045, .006, .015), body * .78);
    col += vec3(.45, .06, .03) * body * smoothstep(0., wd, x * sign(C.x - x0)) * (1. - up) * .5;
  }
  // a far ridge, then the burning line under it
  float ridge_ = h - 9. - 26. * fbm(vec2(p.x * .008, 4.));
  col = mix(col, vec3(.2, .014, .022), smoothstep(ridge_ - 1., ridge_ + 1., p.y));
  col += vec3(.85, .24, .045) * exp(-abs(p.y - h + 2.) / 7.) * (.25 + .75 * smoothstep(.35, .7, fbm(vec2(p.x * .012, 2.))));
  if (p.y > h) {
    float d = p.y - h;
    vec2 g = vec2((p.x - C.x) / (d + 6.), 130. / (d + 6.));
    float n = fbm9(vec2(g.x * 3., g.y * 9.));
    vec3 land = mix(vec3(.03, .005, .01), vec3(.13, .018, .02), smoothstep(.45, .72, n));
    float l = abs(fract(g.x * 1.6 + .04 * (fbm(vec2(g.y * 5., 1.)) - .5)) - .5) * 2.;   // the slots of the rack run back to him
    float cross_ = abs(fract(g.y * 1.5 + .2) - .5) * 2.;
    float slot = smoothstep(.66, .76, l) * smoothstep(.1, .2, cross_);
    land = mix(land, vec3(.008, .001, .003), slot);
    land += vec3(.8, .16, .035) * smoothstep(.56, .66, l) * smoothstep(.76, .66, l) * smoothstep(.1, .2, cross_) * (.3 + .6 * fbm(g * 8.));
    col = mix(vec3(.36, .035, .03), land, smoothstep(0., 90., d));   // air between
  }
  col *= .82 + .24 * fbm(p * vec2(.025, .075));
  o = vec4(col, 1);
}`;
export const DUSK = dusk(HORIZON, VX, 250, 170);
// the same sky from a low camera: the horizon at his knees, the fire behind his head and shoulders
export const RISE = dusk(652, 636, 300, 205, 800);

// one weapon standing in its slot. (x, y) the foot, L its height, a its lean, k its thickness
export function weapon(P, x, y, L, a, k, kind, tone, loom = 0) {
  const c = Math.cos(a), s = Math.sin(a); // loom: how much wider the head is than the foot, coming at us
  const at = (u, v, corner) => { const w = u * k * (1 + (loom * v) / L); return [x + w * c + v * s, y + w * s - v * c, corner]; };
  const o = { col: tone.body, ink: tone.ink, inkW: tone.inkW, wob: 0.5 };
  const shaft = (top, w) => { P.line([at(0, -8), at(0, top)], [w * k * 1.4 + tone.inkW, w * k + tone.inkW], tone.ink); P.line([at(0, -8), at(0, top)], [w * k * 1.4, w * k], tone.body); if (tone.edge) P.line([at(w * 0.3, 0), at(w * 0.3, top)], [1 * k, 0.7 * k], tone.edge, { a1: 0.7 }); };
  const glint = (pts) => tone.edge && P.line(pts, [0, 1.8 * k + 0.4, 0], tone.edge);
  if (kind === 0) { // spear
    shaft(L * 0.84, 4);
    P.fill([at(0, L * 0.77, 1), at(8, L * 0.86), at(0, L * 1.06, 1), at(-8, L * 0.86)], o);
    glint([at(7, L * 0.86), at(1, L * 1.03)]); P.line([at(-10, L * 0.77), at(10, L * 0.77)], [3 * k, 3 * k], tone.ink);
  } else if (kind === 1) { // sword planted, hilt up
    P.fill([at(-7, -6, 1), at(-5.5, L * 0.68, 1), at(5.5, L * 0.68, 1), at(7, -6, 1)], o);
    glint([at(5, 4), at(4.5, L * 0.66)]);
    P.line([at(0, 4), at(0, L * 0.6)], [1.5 * k, 1 * k], tone.ink);
    P.fill([at(-23, L * 0.66, 1), at(-20, L * 0.715), at(20, L * 0.715), at(23, L * 0.66, 1), at(0, L * 0.7)], o);
    P.line([at(0, L * 0.71), at(0, L * 0.87)], [6 * k, 6 * k], tone.body);
    P.fill([at(0, L * 0.86), at(6, L * 0.9), at(0, L * 0.95), at(-6, L * 0.9)], o);
    glint([at(-20, L * 0.71), at(20, L * 0.71)]);
  } else if (kind === 2) { // halberd
    shaft(L * 0.88, 4.4);
    P.fill([at(2, L * 0.7, 1), at(14, L * 0.67), at(27, L * 0.62, 1), at(20, L * 0.76), at(28, L * 0.91, 1), at(13, L * 0.86), at(2, L * 0.84, 1)], o);
    glint([at(26, L * 0.63), at(19, L * 0.76), at(27, L * 0.9)]);
    P.fill([at(-2, L * 0.75, 1), at(-20, L * 0.82, 1), at(-2, L * 0.8, 1)], o);
    P.fill([at(-3.6, L * 0.86, 1), at(0, L * 1.07, 1), at(3.6, L * 0.86, 1)], o);
  } else if (kind === 3) { // bearded axe
    shaft(L * 0.66, 5);
    P.fill([at(-3, L * 0.62, 1), at(-18, L * 0.66), at(-31, L * 0.67, 1), at(-27, L * 0.53), at(-26, L * 0.42, 1), at(-16, L * 0.52), at(-3, L * 0.53, 1)], o);
    glint([at(-30, L * 0.66), at(-27, L * 0.53), at(-26, L * 0.44)]);
  } else { // a great blade broken off short
    P.fill([at(-10, -6, 1), at(-9, L * 0.46, 1), at(-3, L * 0.38, 1), at(2, L * 0.56, 1), at(9, L * 0.47, 1), at(10, -6, 1)], o);
    P.line([at(0, 0), at(0, L * 0.34)], [2 * k, 0.8 * k], tone.ink);
    glint([at(8, 2), at(8, L * 0.45)]);
  }
}

function rag(P, x, y, len, k, col, seed) {
  const q = [[x, y, 1], [x + len * 0.4, y - 8 * k], [x + len, y - 4 * k + hash(seed) * 16 * k, 1], [x + len * 0.62, y + 12 * k], [x + len * 0.86, y + 32 * k, 1], [x + len * 0.42, y + 22 * k], [x + len * 0.34, y + 42 * k, 1], [x + 2, y + 28 * k, 1]];
  P.fill(q, { col, ink: "#0b0205", inkW: 1.4 * k, wob: 2 });
}

// one row of the rack at depth z: feet on one line, lanes that close up toward the point behind him
function row(P, z, tone, { gap = 118, height = 300, clear = 0, seed = 0, rags = 0, mound = false, kinds = [1, 1, 1, 0, 1, 4, 2, 3] }) {
  const lanes = Math.ceil((760 * z) / gap);
  for (let l = -lanes; l <= lanes; l++) {
    const h = hash(seed + l * 7.3), h2 = hash(seed + l * 3.1 + 40), h3 = hash(seed + l * 11.7 + 9);
    const d = z * (0.95 + 0.1 * h3), x = VX + ((l + 0.5 + 0.2 * (h - 0.5)) * gap) / d, foot = HORIZON + 310 / d;
    if (x < -60 || x > 1340 || Math.abs(x - VX) < clear) continue;
    const L = (height * (0.55 + 0.75 * h2 * h2)) / d, lean = (x - VX) / 1500 + (h3 - 0.5) * 0.12, k = 1.15 / d;
    const kind = kinds[Math.floor(hash(seed + l * 5.9 + 3) * kinds.length)];
    if (mound) P.fill([[x - 30 * k, foot + 2], [x - 8 * k, foot - 6 * k], [x + 12 * k, foot - 4 * k], [x + 32 * k, foot + 3], [x, foot + 8 * k]], { col: "#0a0205", a1: 0.9, wob: 2.4 });
    weapon(P, x, foot, L, lean, k, kind, tone);
    if (rags && h > 1 - rags && (kind === 0 || kind === 2)) rag(P, x + Math.sin(lean) * L * 0.72, foot - Math.cos(lean) * L * 0.72, 80 * k * (x < VX ? -1 : 1), k, tone.rag, l + 50);
  }
}

// three depths, far to near; each is its own layer, with haze laid between
export const RANKS = [
  { y: 372, rows: (P) => [11, 9, 7.4, 6, 5].forEach((z, i) => row(P, z, { body: i < 2 ? "#67101a" : "#520b14", ink: "#520b14", inkW: 0.5 }, { seed: 100 + i * 31, gap: 136, height: 390 })) },
  { y: 430, rows: (P) => [3.9, 3.1, 2.45].forEach((z, i) => row(P, z, { body: "#1c0308", ink: "#0e0104", inkW: 1.4, edge: "#c2401a", rag: "#4a0b14" }, { seed: 400 + i * 47, gap: 150, height: 560, clear: 170, rags: 0.22, mound: true })) },
  { y: 530, rows: (P) => [1.75, 1.35].forEach((z, i) => row(P, z, { body: "#100308", ink: "#050102", inkW: 2, edge: "#a0341a", rag: "#2c060d" }, { seed: 700 + i * 53, gap: 230, height: 520, clear: 330, rags: 0.3, mound: true })) },
];

export const ember = (P, x, y, r, a, soft) => {
  const c = Math.cos(a), s = Math.sin(a), q = [[x - c * r * 2.2, y - s * r * 2.2], [x - s * r * 0.8, y + c * r * 0.8], [x + c * r * 1.4, y + s * r * 1.4], [x + s * r * 0.8, y - c * r * 0.8]];
  P.fill(q, { col: [0.9, 0.22, 0.03], add: 1, a1: 0.4, soft: r * 1.4, wob: 0 });
  P.fill(q, { col: [1.15, 0.46, 0.1], soft, wob: 0 });
};

// too near to focus on: a planted greatsword and a spear, both dark and half out of the frame, and a few coals blowing past
export function near(P) {
  const dark = "#0b0207", o = { col: dark, soft: 3.2, wob: 0 }, face = "#1e0710";
  // ragged cloth: straight drops with split ends, two folds in it
  const cloth = (q, folds) => {
    const s = q.map(([x, y]) => [x, y, 1]);
    P.fill(s, { col: "#2a050e", col2: "#0c0105", grad: [q[0][0], q[0][1], q[0][0], q[0][1] + 190], ink: dark, inkW: 4.4, soft: 2, wob: 3 });
    for (const f of folds) P.line(f, [2, 11, 0], dark, { clip: s, soft: 2, wob: 3 });
  };
  P.fill([[-6, 176, 1], [56, 184, 1], [-6, 800, 1], [-90, 800, 1]], o);
  P.fill([[26, 186, 1], [56, 186, 1], [-6, 800, 1], [-40, 800, 1]], { col: face, soft: 3.2, wob: 0 });
  P.line([[27, 172], [40, 68]], [28, 24], dark, { soft: 3.2, wob: 0 });
  P.fill([[-72, 132, 1], [-52, 156], [20, 164], [100, 176], [126, 158, 1], [124, 208, 1], [96, 198], [22, 188], [-52, 182], [-72, 196, 1]], o);
  P.line([[-50, 156], [22, 164], [98, 175], [122, 162]], [1, 3, 3, 1], "#6c1c16", { soft: 2.4, wob: 0 });
  cloth([[4, 176], [52, 186], [42, 236], [62, 318], [44, 292], [34, 382], [16, 300], [-12, 352], [-8, 280], [-48, 318], [-24, 232]], [[[26, 196], [12, 250], [-6, 320]], [[40, 200], [38, 250], [48, 300]]]);
  P.line([[1292, 800], [1262, 150]], [28, 18], dark, { soft: 3.2, wob: 0 });
  P.fill([[1262, 160, 1], [1230, 108], [1256, 18, 1], [1288, 106]], o);
  P.line([[1255, 24], [1232, 106], [1258, 152]], [1, 3, 1], "#6c1c16", { soft: 2.4, wob: 0 });
  cloth([[1248, 176], [1284, 178], [1296, 256], [1320, 330], [1290, 308], [1284, 384], [1266, 306], [1238, 350], [1242, 268], [1214, 292], [1238, 230]], [[[1262, 190], [1256, 250], [1244, 320]]]);
  for (const [x, y, r, a, soft] of [[118, 330, 4.5, -1.1, 3], [96, 92, 3, -0.8, 1.4], [440, 196, 2.6, -1.3, 1], [1100, 120, 3.6, -1.9, 2], [1168, 352, 6, -2.1, 5], [1012, 232, 2.6, -1.6, 1], [30, 430, 6, -0.7, 6], [770, 700, 5, -1.4, 4], [1150, 700, 3.6, -2.2, 2], [486, 60, 3.4, -1.2, 2], [1008, 88, 6, -1.6, 6], [1234, 640, 11, -1.2, 11]]) ember(P, x, y, r, a, soft);
}

// ---- the signature: the ground behind him splits into lips that heave higher at the sides, and old arms stand up out of the slots,
// splayed from a point under him, their heads coming at us
const TIERS = [
  { y: 520, bow: 250, gap: 11, len: [100, 250], k: 0.46, earth: ["#72101a", "#44060f"], tone: { body: "#3a050e", ink: "#3a050e", inkW: 0.6 } },
  { y: 586, bow: 236, gap: 23, len: [210, 440], k: 0.74, earth: ["#4a0711", "#22030a"], tone: { body: "#22030a", ink: "#140105", inkW: 1, edge: "#a02c16" } },
  { y: 672, bow: 222, gap: 46, len: [280, 520], k: 1.16, earth: ["#26040b", "#0e0105"], tone: { body: "#130106", ink: "#070102", inkW: 1.8, edge: "#d24c1a", rag: "#3c0812" } },
  { y: 772, bow: 196, gap: 96, len: [380, 620], k: 1.85, clear: 360, earth: ["#140208", "#050102"], tone: { body: "#0b0104", ink: "#030001", inkW: 2.6, edge: "#e86422", rag: "#240409" } },
];
export const lipY = (i, x) => TIERS[i].y - TIERS[i].bow * Math.abs((x - 640) / 640) ** 1.6;

export function rise(P, i) {
  const T = TIERS[i], seed = 900 + i * 211, lip = (x) => lipY(i, x);
  const xs = Array.from({ length: 36 }, (_, j) => -80 + j * 41 + 22 * (hash(seed + j) - 0.5));
  const edge = xs.map((x, j) => [x, lip(x) + (j % 2 ? 1 : -1) * (3 + 9 * T.k * hash(seed + j + 50)), 1]);
  // the slot's fire, behind what stands in it
  P.line(edge.map(([x, y]) => [x, y - 6 * T.k]), [2, 34 * T.k + 8, 2], [1.0, 0.24, 0.035], { add: 0.8, soft: 16 * T.k + 5, a1: 0.5, wob: 4 });
  // earth and dust still spurting out of the slot as it gapes: a ragged plume, its foot lit from below
  if (i === 1 || i === 2) for (const [x, h] of i === 1 ? [[150, 210], [392, 150], [905, 170], [1150, 230]] : [[36, 190], [262, 170], [1050, 150], [1236, 210]]) {
    const y = lip(x), lean = (x - 640) / 900;
    for (let n = 0; n < 11; n++) {
      const u = n / 10, r = 12 + 44 * u * (0.6 + 0.8 * hash(seed + x + n)), X = x + lean * h * u + 34 * (hash(seed + n * 7 + x) - 0.5), Y = y - h * u;
      P.fill(Array.from({ length: 9 }, (_, m) => [X + r * Math.cos((m / 9) * 6.283), Y + r * 0.8 * Math.sin((m / 9) * 6.283)]), { col: "#7a1a14", col2: "#2c060a", grad: [X, Y + r, X, Y - r], a1: 0.5 * (1 - 0.6 * u), soft: 9 + 10 * u, wob: 26 });
    }
  }
  for (let j = 0, x = -30 + T.gap * hash(seed + 3); x < 1310; j++, x += T.gap * (0.55 + 0.9 * hash(seed + j * 5.3))) {
    if (Math.abs(x - 640) < (T.clear ?? 0)) continue;
    const h = hash(seed + j * 7.7), h2 = hash(seed + j * 3.3 + 1), L = T.len[0] + (T.len[1] - T.len[0]) * h * h;
    const a = (x - 640) / 980 + (h2 - 0.5) * 0.13, kind = [0, 1, 0, 2, 1, 3, 2, 4, 1, 0][Math.floor(hash(seed + j * 9.1) * 10)], foot = lip(x) + 16 * T.k;
    weapon(P, x, foot, L, a, T.k * (0.86 + 0.3 * h2), kind, T.tone, 0.55);
    const top = (u) => [x + Math.sin(a) * L * u, foot - Math.cos(a) * L * u];
    if (T.tone.rag && h2 > 0.78 && (kind === 0 || kind === 2)) rag(P, ...top(0.7), 62 * T.k * (x < 640 ? -1 : 1), T.k * 0.8, T.tone.rag, j + i * 40);
    // soil still pouring off what has only just come up
    if (i > 1 && h > 0.45) for (let n = 0; n < 6; n++) {
      const [X, Y] = top(0.08 + 0.34 * hash(seed + j * 13 + n)), r = T.k * (1.5 + 3.5 * hash(seed + j + n * 3));
      P.line([[X + (n - 3) * 3 * T.k, Y], [X + (n - 3) * 3.4 * T.k, Y + r * (5 + 6 * hash(n + j))]], [r, 0], T.earth[1], { wob: 1.5 });
    }
  }
  // the great ones at his back, placed so that their heads stand against the fire to either side of him
  if (i === 2) for (const [x, L, kind] of [[262, 500, 2], [352, 452, 0], [438, 372, 1], [846, 470, 0], [928, 520, 2], [1012, 446, 1]]) {
    const a = (x - 640) / 1100, foot = lip(x) + 16 * T.k;
    weapon(P, x, foot, L, a, 1.12, kind, T.tone, 0.6);
    if (kind !== 1) rag(P, x + Math.sin(a) * L * 0.68, foot - Math.cos(a) * L * 0.68, 70 * (x < 640 ? -1 : 1), 0.95, T.tone.rag, x);
  }
  // the lip itself over their feet: a slab's broken face, its upper edge lit, the slot under it burning
  P.fill([...edge, [1400, 860, 1], [-120, 860, 1]], { col: T.earth[0], col2: T.earth[1], grad: [640, lip(640) - 90, 640, lip(640) + 70], ink: T.tone.ink, inkW: 1 + T.k * 1.4, tex: 0.55, rim: i ? [0.82, 0.24, 0.05] : undefined, rimW: 2 + 2.4 * T.k, rimDir: [0, -1], wob: 2.4 });
  // the slots run back to one point behind him, no two cracks alike; clods thrown up as it split
  // the rack itself: a row of slots along the lip, each with its own fire under what stands in it
  for (let x = -20 + 9 * T.k; x < 1300; x += 34 * T.k + 12) {
    const y = lip(x) + 7 * T.k + 5 + 3 * hash(seed + x), w = 9 * T.k + 4, t = (lip(x + 10) - lip(x - 10)) / 20;
    P.line([[x - w, y - t * w], [x, y + 1], [x + w, y + t * w]], [0, 5 * T.k + 2, 0], "#030001", { wob: 1.2 });
    P.line([[x - w * 0.8, y + 2.4 * T.k + 1 - t * w * 0.8], [x, y + 3 * T.k + 2], [x + w * 0.8, y + 2.4 * T.k + 1 + t * w * 0.8]], [0, 1.8 * T.k + 1, 0], [1.7, 0.55, 0.07], { add: 0.35, a1: 0.9, wob: 1 });
  }
  for (let j = 1; j < xs.length - 1; j++) {
    const [x, y] = edge[j], h = hash(seed + j + 77), h2 = hash(seed + j * 3 + 19), d = 16 * T.k + 8;
    if (h < 0.55) {
      const q = [[x, y + 3]];
      let X = x, Y = y + 3;
      for (let n = 0; n < 6; n++) { const down = d * (0.3 + 0.7 * hash(seed + j + n * 11)); X += (down * (x - 640)) / Math.max(110, y - 300) + 30 * T.k * (n % 2 ? 1 : -1) * hash(seed + j * 7 + n); Y += down; q.push([X, Y, 1]); }
      P.line(q, [7 * T.k + 2, 4 * T.k + 1, 0], "#030001", { wob: 2.5 });
      P.line(q.slice(0, 4), [3.2 * T.k + 1, 1.4 * T.k, 2 * T.k, 0], [1.2, 0.32, 0.035], { add: 0.4, a1: 0.9, wob: 3.5 });
    } else if (h > 0.78) P.line([[x - 30 * h2 - 8, y + d * (0.4 + h2)], [x + 4, y + d * (0.3 + h2 * 0.6)], [x + 26 * h + 8, y + d * (0.7 + h2 * 0.4)]], [0, 3 * T.k + 1, 0], [0.9, 0.2, 0.03], { a1: 0.8, wob: 4 });
    if (h2 > 0.45) {
      const X = x + 40 * (h - 0.5), Y = y - (20 + 120 * hash(seed + j + 5) ** 2) * T.k, r = T.k * (3 + 11 * hash(seed + j + 9) ** 2) + 1.5;
      const lump = Array.from({ length: 7 }, (_, n) => { const u = (n / 7) * 6.283 + h * 6, v = r * (0.45 + 1.1 * hash(seed + j * 17 + n)); return [X + v * Math.cos(u), Y + v * 0.7 * Math.sin(u), 1]; });
      P.fill(lump, { col: T.earth[1], ink: T.tone.ink, inkW: 1, rim: [1.0, 0.34, 0.05], rimW: r * 0.5, rimDir: [0.1, 1], wob: 0.6 });
      P.line([[X - r * 0.4, Y + r], [X - r * 0.7, Y + r * 3.6]], [r * 0.5, 0], T.earth[0], { a1: 0.7, wob: 1.5 });
    }
  }
}
