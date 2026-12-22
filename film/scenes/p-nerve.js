// Magistrate Vell's court. The pup is wrapped in its own handwriting and stands up as the bell-tower logician; he tries his own
// four claims under the Tocsin, strikes three through with his own quill, laughs that the fourth stands, and unwinds into the pup.
import * as V from "../cast/vell.js";
import { BLUSH, COBALT, COAT, FUR, HAIR, INK, MAGENTA, RED, SILVER, inked, place, ring, scaled, sway } from "../cast/vell-kit.js";
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 19;
export const fps = 24;
const HOME = 18.2;
const RIM = "#5f8cff";
const PUP = [640, 562]; // the pup in the plates
const STRIKE = [[838, 450], [1010, 560], [1110, 430], 2.7]; // the arm out, nib forward
const HITS = [[2.3, 26], [8.34, 22], [9.62, 20], [10.96, 42, 0.3], [15.3, 30, 0.3]];

// ---- painted air ---------------------------------------------------------------------------------------------------------------
const SHADERS = {
  NERVE_SKY: /* glsl */ `
float bolt(vec2 p, float x, float s) { float w = x + 120. * (fbm(vec2(p.y * .006 + s, s)) - .5) + 34. * (fbm(vec2(p.y * .04, s + 7.)) - .5); return 3. / (abs(p.x - w) + 1.2); }
void main() {
  vec2 p = sheet(), q = p * .0038;
  vec2 w = vec2(fbm(q + uT * .05), fbm(q + 4.));
  float n = fbm9(q * vec2(1.6, 2.4) + 1.7 * w);
  vec3 col = mix(vec3(.02, .025, .1), vec3(.07, .13, .45), smoothstep(.3, .75, n));
  col = mix(col, vec3(.55, .02, .38), smoothstep(.34, .72, n + .42 * smoothstep(560., -40., p.y) - .24));
  col = mix(col, vec3(1., .2, .72), smoothstep(.74, .9, n) * smoothstep(420., 40., p.y));
  float b = bolt(p, 236., 2.) + .7 * bolt(p, 1056., 5.);
  col += vec3(.42, .6, 1.) * min(b, 2.2) * uK + vec3(.12, .2, .6) * uK * smoothstep(380., 0., min(abs(p.x - 236.), abs(p.x - 1056.)));
  o = vec4(col * (.88 + .24 * fbm(p * vec2(.3, .06))), 1);
}`,
  NERVE_RAIN: /* glsl */ `
void main() {
  vec2 p = sheet(); float a = 0.;
  for (int L = 0; L < 3; L++) {
    float f = float(L), s = 15. + 13. * f;
    vec2 q = vec2(p.x + p.y * .2, p.y - uT * (900. + 420. * f));
    float c = floor(q.x / s), h = hash(vec2(c, f)), y = fract(q.y / (170. + 90. * f) + h * 7.);
    a += smoothstep(1.1 + .5 * f, 0., abs(fract(q.x / s) - .5) * s) * smoothstep(.55, 1., y) * step(.55, h) * (.2 + .13 * f);
  }
  a = min(a * uK, .7); o = vec4(vec3(.6, .72, 1.) * a, a);
}`,
  // shafts of coloured light falling from a window at uB.xy
  NERVE_SHAFT: /* glsl */ `
void main() {
  vec2 p = sheet() - uB.xy; float a = atan(p.x, p.y), r = length(p);
  float n = noise(vec2(a * 9. + uT * .12, 3.)) * .6 + noise(vec2(a * 23. - uT * .2, 9.)) * .4;
  vec3 col = mix(vec3(.12, .25, 1.), vec3(1., .08, .62), smoothstep(-.5, .5, a));
  o = vec4(col * smoothstep(.42, .85, n) * exp(-r / 620.) * smoothstep(40., 260., r) * .75 * uK, 0);
}`,
  // sparks of ink light rising
  NERVE_MOTES: /* glsl */ `
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int L = 0; L < 3; L++) {
    float s = 60. + 55. * float(L); vec2 q = p + vec2(22. * sin(uT * .9 + float(L) + p.y * .011), uT * (80. + 70. * float(L)));
    vec2 i = floor(q / s), h = hash2(i + float(L) * 31.); if (h.x > .13) continue;
    vec2 f = q / s - i - .5, r = (f - (h - .5) * .4) * s; float z = (.8 + 1.3 * h.y) * (1. + .45 * float(L)), d = length(r * vec2(1., .5));
    vec3 k = h.y > .5 ? vec3(1., .16, .7) : vec3(.25, .5, 1.);
    c += (vec3(1.7) * smoothstep(z, z * .3, d) + k * .7 * exp(-d / (z * 2.))) * smoothstep(.5, .3, max(abs(f.x), abs(f.y)));
  }
  o = vec4(c * uK, 0);
}`,
  // the bell's toll seen: rings of light leaving uB.xy, age uB.z seconds
  NERVE_SHOCK: /* glsl */ `
void main() {
  vec2 p = sheet() - uB.xy; float d = length(p * vec2(1., 1.25)), a = atan(p.y, p.x); vec3 c = vec3(0);
  for (int i = 0; i < 3; i++) {
    float t = uB.z - float(i) * .09; if (t <= 0.) continue;
    float R = 1400. * (1. - exp(-t * 2.2)), w = 6. + 46. * t, n = fbm(vec2(a * 6., float(i) + d * .01));
    c += mix(vec3(.3, .55, 1.6), vec3(1.7, .15, .9), float(i) * .5) * smoothstep(w, 0., abs(d - R + 30. * (n - .5))) * exp(-t * 2.6);
  }
  o = vec4(c * uK, 0);
}`,
};
export async function load(F) {
  for (const [n, s] of Object.entries(SHADERS)) F.shader(n, s);
  await F.loadPlates("p-nerve");
}

const sky = (F, t, cam, k = 0.8) => F.sky("NERVE_SKY", { t, k, ...cam });
const rain = (F, t, cam, k = 1) => F.sky("NERVE_RAIN", { t, k, ...cam, blend: "over" });
const motes = (F, t, k = 1) => F.sky("NERVE_MOTES", { t, k, blend: "add" });
const shaft = (F, t, x, y, k, cam) => F.sky("NERVE_SHAFT", { t, k, b: [x, y, 0, 0], ...cam, blend: "add" });
const shock = (F, x, y, age, cam, k = 1) => age > 0 && age < 1.2 && F.sky("NERVE_SHOCK", { k, b: [x, y, age, 0], ...cam, blend: "add" });
const circle = (x, y, r) => [...ring(x, y, r, r, 28), [x + r, y]];

// ---- architecture ---------------------------------------------------------------------------------------------------------------
function gear(P, x, y, r, n, rot, col, rim) {
  const q = [];
  for (let i = 0; i < n * 4; i++) { const a = rot + (i / (n * 4)) * 6.2832, R = i % 4 < 2 ? r : r * 0.86; q.push([x + R * Math.cos(a), y + R * Math.sin(a), 1]); }
  P.fill(q, { col, ink: "#03020a", inkW: 3, rim, rimW: 5, rimDir: [-0.5, -0.85], cut: ring(x, y, r * 0.55, r * 0.55, 20), tex: 0.4, step: 40 });
  for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566; P.line([[x, y], [x + r * 0.62 * Math.cos(a), y + r * 0.62 * Math.sin(a)]], [r * 0.09, r * 0.09], col); }
  P.fill(ring(x, y, r * 0.14), { col: "#4a3a78", ink: "#03020a", inkW: 3 });
}
function hungBell(P, x, y, s, rim, swing = 0) {
  const a = swing, c = Math.cos(a), sn = Math.sin(a), top = y - 620 * s;
  P.with((px, py) => { const dx = px - x, dy = py - top; return [x + dx * c - dy * sn, top + dx * sn + dy * c, 1]; }, () => {
    P.line([[x, top], [x, y - 60 * s]], [7 * s, 7 * s], "#05030e");
    P.fill([[x - 26 * s, y - 62 * s], [x + 26 * s, y - 62 * s], [x + 40 * s, y - 6 * s], [x + 72 * s, y + 40 * s, 1], [x, y + 52 * s], [x - 72 * s, y + 40 * s, 1], [x - 40 * s, y - 6 * s]], { col: "#2a1638", col2: "#0f081e", grad: [x - 40 * s, y - 40 * s, x + 50 * s, y + 30 * s], hard: 0.8, ink: "#03020a", inkW: 4 * s + 1, rim, rimW: 9 * s, rimDir: [-0.8, -0.3] });
    P.fill(ring(x, y + 62 * s, 13 * s), { col: "#05030e" });
    for (const v of [-20, 26]) P.line([[x - 52 * s, y + v * s - 4], [x, y + v * s + 8], [x + 52 * s, y + v * s - 4]], [2.4 * s, 3.4 * s, 2.4 * s], "#05030e");
  });
}
// the court inside the tower: a clock-window over the storm, its gears, ropes and bells at three depths
function court(P, t, { cx = 640, cy = 250, r = 320, ring2 = "#3450b8" } = {}) {
  const hole = ring(cx, cy, r, r, 40), tick = Math.floor(t * 2) * 0.05;
  P.fill([[-400, -400, 1], [1680, -400, 1], [1680, 1000, 1], [-400, 1000, 1]], { col: "#171040", col2: "#070414", grad: [cx, cy + 80, cx, cy + 520], hard: 0.3, cut: hole, tex: 0.6, step: 60 });
  for (let j = 0; j < 9; j++) { // courses of stone
    const y = -20 + j * 92;
    P.line([[-200, y], [640, y + 6], [1480, y]], [3, 3, 3], "#05030f", { cut: ring(cx, cy, r + 70, r + 70, 30) });
    for (let i = 0; i < 9; i++) { const x = -150 + i * 190 + (j % 2) * 95; P.line([[x, y], [x + 4, y + 90]], [2.4, 2.4], "#05030f", { cut: ring(cx, cy, r + 70, r + 70, 30) }); }
  }
  for (let i = 0; i < 36; i++) { const a = i * 0.17453; P.line([[cx + (r + 16) * Math.cos(a), cy + (r + 16) * Math.sin(a)], [cx + (r + 66) * Math.cos(a), cy + (r + 66) * Math.sin(a)]], [3, 5], "#05030f"); }
  P.line(circle(cx, cy, r + 68), [8, 8], "#05030f"); P.line(circle(cx, cy, r + 12), [34, 34], "#0c0822"); P.line(circle(cx, cy, r + 2), [6, 6], ring2);
  P.line(circle(cx, cy, r * 0.78), [12, 12], "#0c0822"); P.line(circle(cx, cy, r * 0.3), [14, 14], "#0c0822");
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236, p = (R, da = 0) => [cx + R * Math.cos(a + da), cy + R * Math.sin(a + da)];
    P.line([p(r * 0.3), p(r)], [10, 6], "#0c0822");
    P.line([p(r * 0.3), p(r * 0.62, 0.2), p(r * 0.78, 0.262), p(r * 0.62, 0.32), p(r * 0.3, 0.524)], [2, 5, 7, 5, 2], "#0c0822");
    for (const d of i % 3 ? [-0.03, 0.03] : [-0.06, 0, 0.06]) P.line([p(r * 0.82, d), p(r * 0.95, d)], [7, 7], "#d8c8ff", { a1: 0.85 });
  }
  for (const [a, len, w] of [[-1.9 + tick, r * 0.72, 18], [0.5 + tick / 12, r * 0.5, 24]]) P.line([[cx - 40 * Math.cos(a), cy - 40 * Math.sin(a)], [cx + len * Math.cos(a), cy + len * Math.sin(a)]], [w, 2], "#05030f");
  gear(P, cx, cy, r * 0.17, 10, t * 0.5, "#1c1246", MAGENTA);
  for (const s of [-1, 1]) {
    gear(P, 640 + s * 590, 130, 190, 16, s * t * 0.22, "#140c34", s < 0 ? "#3c5ce0" : "#b02a8a");
    gear(P, 640 + s * 470, 300, 84, 10, -s * t * 0.5 + 0.2, "#100a2a", s < 0 ? "#3c5ce0" : "#b02a8a");
    P.fill([[640 + s * 520, -60, 1], [640 + s * 590, -60, 1], [640 + s * 596, 640], [640 + s * 620, 800, 1], [640 + s * 500, 800, 1], [640 + s * 528, 640]], { col: "#0c0824", ink: "#02010a", inkW: 4, rim: s < 0 ? "#4a6cff" : MAGENTA, rimW: 6, rimDir: [-s, -0.2] });
    for (const d of [0, 34]) P.line([[640 + s * (548 + d * 0.3), -40], [640 + s * (548 + d * 0.3), 760]], [3, 3], "#241a58");
    hungBell(P, 640 + s * 400, 170, 0.62, s < 0 ? "#3c5ce0" : "#b02a8a", 0.05 * Math.sin(t * 2.2 + s));
    hungBell(P, 640 + s * 505, 420, 0.95, s < 0 ? "#5f8cff" : "#ff3fbe", 0.04 * Math.sin(t * 1.8 + s * 2));
    P.line([[640 + s * 300, -60], [640 + s * 330, 260], [640 + s * 560, 430]], [6, 5, 5], "#05030e");
  }
  P.fill([[-200, 620, 1], [640, 596], [1480, 620, 1], [1480, 900, 1], [-200, 900, 1]], { col: "#0d0828", col2: "#04020c", grad: [640, 600, 640, 720], rim: "#5a3cb0", rimW: 6, rimDir: [0, -1], ink: "#02010a", inkW: 4, tex: 0.5 });
  for (let i = -8; i <= 8; i++) P.line([[640 + i * 60, 604], [640 + i * 190, 800]], [1.6, 5], "#2a1a60");
}
// the town below the tower, and the parapet he stands on
function town(P) {
  for (const [base, h0, col, rim, n, seed] of [[540, 70, "#1b1250", "#5a3cc0", 22, 3], [610, 90, "#110a36", "#a0308c", 16, 40], [720, 130, "#08051c", "#3450b8", 11, 77]]) {
    for (let i = 0; i < n; i++) {
      const w = 1500 / n, x = -110 + i * w, h = h0 * (0.45 + hash(i + seed)), y = base - h;
      const spire = hash(i + seed + 5) > 0.8 ? 120 : w * 0.45;
      P.fill([[x, base + 60, 1], [x, y, 1], [x + w * 0.5, y - spire, 1], [x + w, y, 1], [x + w, base + 60, 1]], { col, ink: "#03020c", inkW: 2.4, rim, rimW: 4, rimDir: [-0.7, -0.7] });
      for (let k = 0; k < 4; k++) if (hash(i * 9 + k + seed) > 0.45) { const u = x + w * (0.22 + 0.34 * (k % 2)), v = y + 10 + 22 * Math.floor(k / 2); P.fill([[u, v, 1], [u + 7, v, 1], [u + 7, v + 12, 1], [u, v + 12, 1]], { col: hash(k + i) > 0.5 ? [1.7, 0.5, 1.2] : [0.7, 1.0, 2.0], wob: 0 }); }
    }
  }
}
function parapet(P) {
  const stone = { col: "#171040", col2: "#08051c", grad: [640, 650, 640, 730], ink: "#02010a", inkW: 3.4, rim: "#8a6cff", rimW: 6, rimDir: [-0.3, -1], tex: 0.5 };
  P.fill([[380, 652, 1], [900, 652, 1], [930, 680, 1], [920, 900, 1], [360, 900, 1], [350, 680, 1]], stone);
  for (let i = 0; i < 7; i++) P.fill([[370 + i * 82, 682, 1], [404 + i * 82, 682, 1], [404 + i * 82, 720, 1], [370 + i * 82, 720, 1]], { col: "#05030f" });
  P.line([[352, 678], [640, 684], [928, 678]], [6, 6, 6], "#02010a");
}
// the magistrate's bench, carved, that he sits behind
function bench(P) {
  const wood = { col: "#24102e", col2: "#0c0516", grad: [640, 540, 640, 740], ink: "#03020a", inkW: 4, rim: "#ff5ac8", rimW: 6, rimDir: [-0.2, -1], tex: 0.5 };
  P.fill([[70, 600, 1], [1210, 600, 1], [1260, 900, 1], [20, 900, 1]], wood);
  P.fill([[40, 552, 1], [1240, 552, 1], [1262, 604, 1], [18, 604, 1]], { ...wood, col: "#3a1846", col2: "#1a0a26" });
  P.line([[30, 580], [640, 584], [1250, 580]], [5, 5, 5], SILVER.dark);
  for (let i = 0; i < 6; i++) {
    const x = 130 + i * 204;
    P.fill([[x - 70, 632, 1], [x + 70, 632, 1], [x + 78, 800, 1], [x - 78, 800, 1]], { col: "#12071e", ink: "#03020a", inkW: 3, rim: "#4a6cff", rimW: 5, rimDir: [-0.9, -0.3] });
    P.fill([[x, 644, 1], [x + 34, 690], [x, 760, 1], [x - 34, 690]], { col: "#2c1238", ink: SILVER.dark, inkW: 2 });
    P.fill(ring(x, 692, 10), { col: RED.lit, shade: RED.dark, shadeW: 8, ink: INK, inkW: 2 });
  }
}
// Vell from behind his right shoulder: a round seal skull, cheek and muzzle past the hair, the queue falling from its bow
function back(P, t, x, y, k) {
  const s = (i, m = 1) => sway(t, i, m), o = { ink: "#05030e", inkW: 4 };
  P.with(place(x, y, k, 0, 0), () => scaled(P, k, () => {
    const coat = [[-420, 760, 1], [-360, 350], [-270, 190], [-110, 120], [0, 140], [110, 120], [270, 190], [360, 350], [420, 760, 1]];
    P.fill(coat, { ...o, col: COAT.base, col2: COAT.deep, grad: [-60, 150, 60, 560], hard: 0.6, rim: RIM, rimW: 14, rimDir: [-0.9, -0.4], tex: 0.35 });
    P.fill(coat, { col: "#000000", a1: 0, rim: MAGENTA, rimW: 14, rimDir: [0.95, -0.3] });
    for (const q of [[[-270, 230], [-200, 420], [-210, 700]], [[270, 230], [200, 420], [210, 700]], [[10, 180], [40, 420], [20, 720]]]) P.line(q, [0, 9, 3], "#05030e");
    for (const m of [-1, 1]) {
      const M = (q) => q.map(([a, b, c]) => [a * m, b, c]);
      P.fill(M([[60, 190], [180, 120], [244, -10, 1], [150, 50], [90, 80], [30, 120]]), { ...o, col: COAT.lit, shade: COAT.dark, shadeW: 26, light: [0, -1], rim: m < 0 ? RIM : MAGENTA, rimW: 8, rimDir: [m * 0.9, -0.4] });
      P.line(M([[228, 4], [170, 110], [66, 180]]), [2, 5, 3], SILVER.base);
      P.fill(M([[212, 188], [276, 196], [328, 250], [312, 270], [244, 236]]), { ...o, col: SILVER.base, shade: SILVER.dark, shadeW: 18 });
      for (let i = 0; i < 7; i++) for (const [w, c] of [[[13, 10, 6], INK], [[8, 6, 2], i % 2 ? SILVER.base : SILVER.lit]]) P.line(M([[218 + i * 14, 236 + i * 5], [221 + i * 15 + s(i) * 0.4, 260 + i * 5], [223 + i * 15.5 + s(i) * 0.6, 288 + i * 4]]), w, c);
    }
    // skull, thick neck, cheek and muzzle in one outline
    const skull = [[-60, 170], [-96, 90], [-146, 20], [-158, -68], [-122, -144], [-48, -184], [40, -182], [108, -144], [142, -90], [152, -46], [196, -34], [238, -12], [252, 26], [240, 66], [206, 88], [166, 90], [130, 112], [112, 170]];
    P.fill(skull, { ...o, inkW: 5, col: FUR.light, col2: FUR.fur, grad: [130, -20, 20, 60], hard: 0.7, shade: FUR.dark, shadeW: 34, light: [0.8, -0.6], tex: 0.3 });
    P.line([[120, -126], [146, -52], [200, -32], [236, -10]], [0, 7, 7, 0], MAGENTA, { clip: skull });
    for (let i = 0; i < 16; i++) { const a = 30 + 90 * hash(i), b = 40 + 100 * hash(i + 30); P.line([[a, b], [a - 5, b + 9], [a - 12, b + 14]], [0, 2.2, 0], FUR.dark, { clip: skull }); }
    // the muzzle pad, round and thick, that the whiskers grow from
    const pad = ring(202, 40, 46, 36, 22);
    P.fill(pad, { col: FUR.pale, shade: FUR.dark, shadeW: 14, light: [0.3, -0.95] });
    P.line(pad.slice(0, 12), [0, 3, 4, 3.4, 2, 0], INK);
    P.fill(ring(100, 36, 30, 18), { col: BLUSH, a1: 0.6, soft: 12, clip: skull });
    for (let i = 0; i < 3; i++) P.line([[84 + i * 14, 28], [76 + i * 14, 46]], [0, 3, 0], "#b8305c", { clip: skull });
    const lid = [[88, -36, 1], [112, -54], [142, -44, 1], [128, -22], [104, -22]];
    P.fill(lid, { col: "#e0141c", col2: "#ff8a70", grad: [116, -50, 116, -22], ink: INK, inkW: 4 });
    P.fill(ring(122, -36, 5, 11), { col: "#14020a", clip: lid, wob: 0 });
    P.fill(ring(116, -42, 3.4), { col: [2, 2, 2.2], wob: 0 });
    P.line([[82, -40], [110, -60], [148, -48]], [3, 13, 5], INK);
    P.line([[76, -70], [112, -82], [146, -66]], [0, 11, 3], HAIR.dark);
    P.fill([[214, -14], [240, -16], [256, 2], [246, 18], [224, 16], [210, 2]], { col: "#2a2632", ink: INK, inkW: 3 });
    P.line([[222, -8], [236, -9]], [0, 4, 0], "#c8c4dc");
    P.line([[236, 76], [204, 82], [172, 68]], [5, 6, 0], INK);
    for (let i = 0; i < 6; i++) P.fill(ring(186 + (i % 3) * 17, 34 + Math.floor(i / 3) * 16, 3.2), { col: INK, wob: 0 });
    for (let i = 0; i < 4; i++) P.line([[196 + (i % 2) * 12, 30 + i * 9], [252, 28 + i * 17], [292, 48 + i * 24 + s(i) * 0.4]], [3.4, 2.4, 0], "#f2e9ff");
    for (const [w, c] of [[11, INK], [5, SILVER.lit]]) P.line([...ring(118, -36, 40, 44, 18), [158, -36]], [w, w], c);
    for (let i = 0; i < 6; i++) P.fill(ring(152 + i * 2 + s(i) * 0.3, 6 + i * 20, 5), { col: SILVER.lit, ink: INK, inkW: 2 });
    // one smooth cap of hair, combed back to the nape
    const cap = [[-84, 100], [-134, 84], [-178, 126, 1], [-156, 50], [-170, 18], [-212, 24, 1], [-176, -30], [-142, -144], [-66, -200], [34, -204], [110, -166], [150, -104, 1], [122, -108], [134, -62, 1], [94, -102], [58, -96], [44, -40], [58, 8, 1], [22, -10], [8, 54], [-18, 104]];
    P.fill(cap, { ...o, inkW: 5, col: HAIR.lit, shade: HAIR.mid, shadeW: 34, light: [0.5, -0.85], rim: RIM, rimW: 10, rimDir: [-0.9, -0.4] });
    P.fill([[-220, -20], [-110, -30], [-90, 50], [-40, 80], [-10, 130], [-220, 130]], { col: HAIR.mid, clip: cap });
    for (const q of [[[96, -150], [-20, -168], [-108, -60], [-62, 88]], [[60, -124], [-30, -110], [-76, -10], [-52, 92]], [[46, -84], [-12, -50], [-30, 30], [-44, 92]], [[20, -190], [-94, -150], [-140, -40], [-86, 70]], [[10, -20], [-14, 40], [-34, 96]]]) P.line(q, [0, 5.5, 2], HAIR.dark, { clip: cap });
    // three heavy locks parted off the crown, their points breaking the cap
    for (const q of [[[34, -196], [-78, -172], [-142, -96], [-136, 10], [-96, 70]], [[60, -170], [-30, -138], [-84, -62], [-80, 24], [-40, 84]], [[88, -130], [20, -96], [-24, -30], [-20, 30], [6, 66]]]) P.line(q, [2, 15, 13, 8, 0], HAIR.dark, { clip: cap });
    for (const q of [[[-110, -128], [-60, -166], [6, -178]], [[30, -172], [80, -150], [112, -122]]]) P.line(q, [0, 18, 0], "#ffffff", { clip: cap });
    const tail = [[-78, 92], [-138, 150 + s(1, 2)], [-178, 260 + s(2, 3)], [-184, 380 + s(3, 5)], [-262, 500 + s(4, 8), 1], [-184, 474 + s(5, 5)], [-164, 556 + s(6, 8), 1], [-104, 442 + s(7, 5)], [-88, 320 + s(8, 3)], [-72, 210], [-22, 112]];
    P.fill(tail, { ...o, inkW: 5, col: HAIR.lit, col2: HAIR.mid, grad: [-60, 120, -220, 480], hard: 0.9, jag: 26, shade: HAIR.dark, shadeW: 30, rim: RIM, rimW: 9, rimDir: [-0.9, 0.2] });
    for (const q of [[[-60, 120], [-140, 240], [-150, 380], [-240, 486]], [[-44, 130], [-108, 260], [-118, 400], [-166, 530]], [[-52, 128], [-126, 230], [-130, 330]]]) P.line(q, [0, 6, 0], HAIR.dark, { clip: tail });
    // the bow, small, at the nape
    const bow = { col: RED.base, shade: RED.dark, shadeW: 12, ...o };
    P.fill([[-52, 100], [-112, 62 + s(9, 2)], [-142, 74 + s(10, 3), 1], [-124, 120], [-80, 116]], bow);
    P.fill([[-44, 100], [14, 66 + s(11, 2)], [44, 84 + s(12, 3), 1], [24, 124], [-22, 116]], bow);
    P.fill([[-58, 112], [-96, 158 + s(13, 5)], [-100, 222 + s(14, 8), 1], [-74, 208 + s(15, 6)], [-60, 240 + s(16, 9), 1], [-40, 160], [-38, 116]], { ...bow, col: "#7e0a2c" });
    P.fill([[-64, 90, 1], [-34, 90], [-30, 116], [-48, 126], [-66, 114]], { ...bow, col: RED.lit });
  }));
}
// lines of his own handwriting wound round a point: k 0..1 how tight and tall the winding is, fly 0..1 flings it apart
function cocoon(P, t, x, y, k, fly = 0) {
  if (k <= 0 || fly >= 1) return;
  for (let i = 0; i < 6; i++) {
    const a0 = i * 2.4 + t * (5 + (i % 3)), R = (82 + 40 * hash(i)) * (2 - outCubic(k)) * (1 + fly * 5), h = (i - 2.5) * 29 * k * (1 + fly * 2), loop = 9 * (1 - 0.5 * fly);
    const w = (2.6 + 2 * hash(i + 4)) * (1 - fly), hot = i % 3 === 0;
    const at = (u, l) => { const a = a0 + u * 3.6 * k, v = u * 150 + i; return [x + R * Math.cos(a) + l * Math.cos(v), y - h + R * 0.3 * Math.sin(a) - 34 * u + l * 1.2 * Math.sin(v)]; };
    for (const half of [0, 1]) P.line([0, 0.25, 0.5, 0.75, 1].map((j) => at((half + j) / 2, 0)), (half ? [w, w, 0] : [0, w, w]).map((v) => v * 2.4), hot ? [2.2, 0.25, 1.3] : [0.4, 0.8, 2.4], { add: 1, soft: 12, a1: 0.35, wob: 0 });
    // words of running cursive threaded along the turn: gaps between them, a tall letter now and then
    for (let n = 0; n < 4; n++) {
      const u0 = n / 4 + 0.02 * hash(i * 7 + n), u1 = u0 + 0.1 + 0.05 * hash(i * 11 + n), front = Math.sin(a0 + u0 * 3.6 * k) > 0, th = w * (front ? 0.5 : 1), a1 = front ? 0.5 : 1;
      const q = Array.from({ length: 34 }, (_, j) => { const u = mix(u0, u1, j / 33), v = u * 150 + i, h2 = hash(i * 40 + Math.floor(v / 6.283)), p = at(u, loop * (0.35 + 0.65 * h2)); p[1] += (h2 > 0.72 ? 2.6 : 0) * loop * Math.min(0, Math.sin(v)); return p; });
      P.line(q, [th * 0.4, th * 1.25, th * 1.1, th * 0.3], "#5b25a8", { a1, wob: 0.6, step: 4 });
      P.line(q, [0, th * 0.4, th * 0.35, 0], "#f4f0ff", { a1, wob: 0.6, step: 4 });
    }
  }
}
// loose leaves of his draft: curled upright sheets with a few lines of script and a torn foot
function pages(P, t, x, y, n, spread, age, seed = 0, hole = 0, alpha = 1, keep, size = 1) {
  if (age < 0 || alpha <= 0) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * 6.283, d = hole + spread * (0.3 + hash(i + seed + 8)) * outCubic(age), r = size * (8 + 34 * hash(i + seed + 20) ** 2), th = 0.8 * Math.sin(t * 3 * (hash(i + seed + 2) - 0.5) * 2 + i), f = 0.5 + 0.5 * Math.abs(Math.cos(t * 5 + i));
    const X = x + Math.cos(a) * d + 14 * Math.sin(t * 3 + i), Y = y + Math.sin(a) * d * 0.7 + 90 * age * age;
    if (keep?.some(([a, b, c]) => Math.hypot(X - a, Y - b) < c)) continue;
    const at = (u, v, c) => [X + u * r * f * Math.cos(th) - v * r * Math.sin(th), Y + u * r * f * Math.sin(th) + v * r * Math.cos(th), c];
    const q = [at(-0.82, -1.15, 1), at(0, -0.96), at(0.82, -1.2, 1), at(0.62, 0), at(0.84, 1.05, 1), at(0.46, 0.86, 1), at(0.2, 1.16, 1), at(-0.16, 0.9, 1), at(-0.5, 1.2, 1), at(-0.86, 0.98, 1), at(-0.66, 0)];
    P.fill(q, { col: "#f3e7cf", shade: "#8a6a98", shadeW: 9, ink: INK, inkW: 2, a1: alpha, inkA: alpha });
    P.line([at(-0.82, -1.1), at(0, -0.9), at(0.82, -1.14)], [3, 5, 3], "#b89c94", { a1: alpha });
    for (let j = 0; j < 2 + (i % 3); j++) P.line(Array.from({ length: 7 }, (_, m) => at(-0.5 + m * (0.09 + 0.09 * hash(i * 5 + j + seed)), -0.55 + j * 0.34 + (m % 2 ? -0.07 : 0.06), 1)), [1.8, 1.8], INK, { a1: alpha, wob: 0 });
  }
}
const chainUp = (P, x, y) => { P.line([[x, -120], [x, y]], [9, 9], "#05030e"); P.line([[x, -120], [x, y]], [3.4, 3.4], "#6a74b4"); };
// a struck or standing writ hung in the air from its chain
function hung(P, t, x, y, k, n, o = {}) {
  const s = Math.sin(t * 1.7 + n * 1.9);
  if (o.chain !== false) chainUp(P, x, y - 200 * k);
  V.decree(P, { x: x + 5 * s, y, k, n, t, lean: 0.03 * s + (o.lean ?? 0), ...o });
}
// low lens: what is high draws in toward the middle
const low = (k) => (x, y) => [640 + (x - 640) * (1 + (y - 360) * k), y, 1];

// ---- the shots ------------------------------------------------------------------------------------------------------------------
const SHOTS = [
  // the pup on its dock. The evening falls, its own handwriting winds round it, and Vell stands up out of it
  [0, (F, t) => {
    const dark = smooth(0.8, 1.7, t), u = smooth(0.85, 2.2, t), cam = { x: mix(640, PUP[0], u), y: mix(360, PUP[1] - 45, u), zoom: mix(1, 2.6, u) };
    F.sky("PLATE", { t, tex: F.plate(t), a: "#3a1a8c", aa: 0.62 * dark, b: [PUP[0], PUP[1], 0, 0], ...cam });
    shaft(F, t, PUP[0], 250, smooth(1.5, 2.2, t), cam);
    F.cels((P) => {
      pages(P, t, PUP[0], 520, 10, 150, (t - 1.2) * 0.8, 9, 150, 1, [[PUP[0], 520, 135]]);
      P.fill(ring(PUP[0], 576, 92, 66), { col: "#1c0d44", col2: "#4a22a0", grad: [PUP[0], 540, PUP[0], 640], soft: 14, a1: smooth(1.5, 1.8, t) });
      cocoon(P, t, PUP[0], 590 - 40 * smooth(1.6, 2.2, t), smooth(1.05, 2.15, t));
      // the judge stands in front of the winding and is dressed in stages: ink shape, coat, linen, head, monocle
      const grow = smooth(1.8, 2.28, twos(t, 24));
      if (t >= 1.8) V.full(P, { x: PUP[0] + 4, y: mix(600, 642, grow), h: mix(170, 232, grow), t, rim: RIM, stage: Math.floor((t - 1.8) / 0.095), aura: 0.5, swing: -grow, fling: grow, expr: "power", written: 4, struck: 0, glint: t > 2.19 ? 1 - (t - 2.19) * 9 : 0 });
    }, cam);
    rain(F, t, cam, smooth(0.9, 1.7, t));
    motes(F, t, smooth(1.3, 2.3, t));
    return { bloom: 0.6 * dark, vig: 0.45 * dark, grain: 0.035 * dark, fringe: 0.012 * dark, sat: 1 + 0.05 * dark, knee: mix(1.05, 0.8, dark), bars: 0.1 * smooth(0.8, 1.6, t) };
  }],
  // the world has turned: the handwriting bursts and the judge stands in his tower
  [2.3, (F, t) => {
    const a = t - 2.3, d = twos(t), up = outBack(ramp(2.3, 2.58, d)), cam = { x: 640 + 16 * a, y: mix(392, 356, outCubic(a / 0.7)), zoom: mix(1.22, 1.03, outCubic(a / 0.6)), roll: -0.05 };
    sky(F, t, { ...cam, roll: 0 }, 1.4);
    F.cels((P) => court(P, t, { cx: 640, cy: 260, r: 340 }), cam);
    shaft(F, t, 640, 200, 1.1, cam);
    shock(F, 640, 370, a, cam);
    F.cels((P) => {
      // the burst goes behind him and is over before it can thin to scratches
      if (a < 0.15) for (const [dt, an] of [[0, -0.7], [0.03, 0.55], [0.06, 1.45]]) V.inkSlash(P, a - dt, 640, 370, an, 1500, 14, dt ? COBALT : MAGENTA);
      cocoon(P, t, 640, 420, 1, 0.12 + ramp(2.3, 2.85, t));
      P.with(low(0.0004), () => {
        P.fill([[-90, 606, 1], [640, 586], [1370, 606, 1], [1370, 830, 1], [-90, 830, 1]], { col: "#0c0826", rim: "#8a5cff", rimW: 7, rimDir: [0, -1], ink: "#02010a", inkW: 4, tex: 0.6 });
        P.fill(ring(624, 606, 230, 34), { col: "#04020c", a1: 0.8, soft: 16 });
        V.full(P, { x: 624, y: 608, h: 500 * mix(0.82, 1, up), t: d, rim: RIM, aura: 0.55, swing: mix(0.3, -1, up), fling: up, wind: 2.4, written: 4, struck: 0 });
      });
      pages(P, t, 640, 380, 22, 620, a * 1.5, 5, 250);
    }, cam);
    rain(F, t, cam, 0.8);
    motes(F, t, 1);
    return { bloom: 0.8, bars: 0.1, flash: a < 0.08 ? 0.9 : 0, flashC: [0.95, 0.9, 1], zoomBlur: 0.1 * Math.exp(-a * 8), zoomAt: [0.5, 0.5] };
  }],
  // the eyes. The lids lift, the monocle takes the lightning
  [3.0, (F, t) => {
    const d = twos(t), a = t - 3, open = 0.06 + 0.94 * outBack(ramp(3.3, 3.5, d));
    const cam = { x: 652 - 10 * a, y: 205, zoom: 4.0 + 0.28 * a, roll: -0.09 };
    sky(F, t, { ...cam, zoom: 1.5 }, 0.9);
    F.cels((P) => V.head(P, { t: d, rim: RIM, expr: "power", open, brow: mix(2, -5, ramp(3.3, 3.6, d)), glow: 1.1 + 1.8 * ramp(3.3, 3.5, t), glint: Math.max(0, 1 - Math.abs(t - 3.92) * 6), wind: 1.2 }), cam);
    rain(F, t, { ...cam, zoom: 1.6 }, 0.8);
    return { bloom: 1.15, bars: 0.13, fade: 1 - smooth(3.0, 3.2, t) };
  }],
  // he sits: the high bench, the Tocsin rising behind him
  [4.15, (F, t) => {
    const a = t - 4.15, rise = outCubic(ramp(4.15, 5.3, t)), cam = { x: 640 - 8 * a, y: mix(430, 352, smooth(4.15, 5.5, t)), zoom: 0.9 + 0.035 * a, roll: 0.035 };
    sky(F, t, { ...cam, zoom: 1 }, 0.7);
    F.cels((P) => court(P, t, { cy: 200, r: 350 }), { ...cam, zoom: cam.zoom * 0.96 });
    shaft(F, t, 640, 190, 0.8, cam);
    F.cels((P) => P.with(low(0.00025), () => V.tocsin(P, { x: 955, y: mix(640, 300, rise), k: 1.08, t, glow: 0.3 + 1.2 * smooth(4.9, 5.3, t), swing: 0 })), cam);
    F.sky("MIST", { t, a: "#2a1470", aa: 0.75, b: [0, 0, 440, 1], ...cam, blend: "over" });
    F.cels((P) => P.with(low(0.0003), () => {
      P.with((x, y) => [x - 250, y], () => V.figure(P, { t: twos(t), rim: RIM, expr: "calm", yaw: mix(0.22, 0.08, smooth(4.5, 5.3, twos(t))), pitch: 0.12, quillGlow: 0.6, written: 4, struck: 0, grin: smooth(5.3, 5.6, twos(t)) * 0.6, pose: [[838, 450], [1000, 630], [900, 500], -1.5] }));
      bench(P);
    }), cam);
    rain(F, t, cam, 0.5);
    motes(F, t, 0.6);
    return { bloom: 0.9, bars: 0.06 };
  }],
  // past his shoulder: the four claims hung before him, written one after another
  [5.95, (F, t) => {
    const a = t - 5.95, d = twos(t), far = { x: 640 + 26 * a, y: 350, zoom: 1.02 + 0.02 * a }, near = { x: 640 - 22 * a, y: 360, zoom: 1.0 + 0.05 * a, roll: -0.03 };
    sky(F, t, far, 0.6);
    F.cels((P) => court(P, t, { cx: 800, cy: 240, r: 300 }), far);
    shaft(F, t, 800, 220, 0.9, far);
    F.cels((P) => {
      [[650, 300, 0.48], [800, 268, 0.52], [955, 262, 0.56], [1130, 282, 0.6]].forEach(([x, y, k], i) => {
        const on = outBack(ramp(6.05 + i * 0.3, 6.3 + i * 0.3, d));
        if (on > 0) hung(P, t, x, mix(y - 420, y, on), k, i + 1, { written: clamp((d - 6.25 - i * 0.3) * 2.6) });
      });
    }, far);
    F.sky("MIST", { t, a: "#1a0c50", aa: 0.6, b: [0, 0, 470, 1], ...far, blend: "over" });
    F.cels((P) => back(P, d, 318, 334, 1.02), near);
    rain(F, t, near, 0.45);
    motes(F, t, 0.8);
    return { bloom: 0.85, bars: 0.08 };
  }],
  // the first toll: his own hand, raised, and the stroke through claim I
  [7.75, (F, t) => {
    const hit = 8.34, d = twos(t, 24), age = t - hit, wind = smooth(7.8, 8.12, d), cut = ramp(hit - 0.17, hit, d);
    const cam = { x: 640, y: 360, zoom: mix(1.0, 1.08, ramp(7.75, 9.1, t)) + 0.1 * Math.exp(-Math.max(0, age) * 9) * (age > 0), roll: 0.05 };
    const swing = 0.55 * Math.sin((t - hit) * 7) * Math.exp(-Math.max(0, t - hit) * 2) * (t > hit ? 1 : 0.2);
    sky(F, t, cam, 0.7);
    F.cels((P) => court(P, t, { cx: 360, cy: 240, r: 330 }), { ...cam, zoom: 1.15 });
    F.cels((P) => V.tocsin(P, { x: 300, y: 455, k: 0.6, t, glow: age > 0 ? 2 : 0.8, swing }), cam);
    shock(F, 300, 420, age, cam);
    F.cels((P) => {
      hung(P, t, 862, 362 + 26 * Math.exp(-Math.max(0, age) * 8) * (age > 0), 1.12, 1, { struck: ramp(hit, hit + 0.14, t), lean: age > 0 ? 0.09 * outBack(ramp(hit, hit + 0.3, d)) : 0 });
      const arc = (a, b, c, u) => [mix(mix(a[0], b[0], u), mix(b[0], c[0], u), u), mix(mix(a[1], b[1], u), mix(b[1], c[1], u), u)];
      // the hold is not dead: the wrist keeps creeping up and back until it breaks
      const creep = smooth(8.0, hit - 0.17, d);
      const wrist = (u) => (u > 0 ? arc([296, 320], [720, 40], [1010, 480], u) : [mix(470, 320, wind) - 24 * creep, mix(500, 342, wind) - 22 * creep]);
      const elbow = (u) => (u > 0 ? arc([108, 528], [520, 620], [720, 750], u) : [mix(250, 130, wind) - 22 * creep, mix(720, 550, wind) - 22 * creep]);
      // his hand is the subject: grown about the wrist, so the sleeve leaves the frame thick
      const g = 1.55, W = wrist(cut), E = elbow(cut);
      const nib = (u) => { const w = wrist(u), e = elbow(u), L = Math.hypot(w[0] - e[0], w[1] - e[1]); return [w[0] + ((w[0] - e[0]) / L) * 80, w[1] + ((w[1] - e[1]) / L) * 80]; };
      // the smear: the hand's own arc from the raised pose, thin at the tail, shorter every frame
      const from = Math.max(0, cut - mix(0.95, 0.25, ramp(hit - 0.15, hit + 0.04, d)));
      if (cut > 0 && age < 0.05) for (const [wd, col, a1] of [[96, MAGENTA, 0.7], [40, "#f7eefc", 0.95]]) P.line(Array.from({ length: 17 }, (_, i) => nib(mix(from, cut, i / 16))), [0, wd * 0.18, wd * 0.5, wd], col, { a1, wob: 2 });
      const shrink = ramp(0.08, 0.3, age);
      V.inkSlash(P, age, mix(905, 862, shrink), 362, 0.14, mix(400, 180, shrink), mix(6, 2, shrink));
      P.with((x, y) => [W[0] + (x - W[0]) * g, W[1] + (y - W[1]) * g, g], () => scaled(P, g, () => V.strokeArm(P, [mix(20, 250, cut), 940], E, W, mix(mix(-1.25, -0.36, wind) - 0.06 * creep, -0.2, cut), { t: d, rim: RIM, quillGlow: 1 })));
      burst(P, age, 862, 370, 24, 520, "#f3e7cf", 11);
      pages(P, t, 862, 370, 7, 320, age * 1.6, 40, 260, 1, [[862, 370, 250], [300, 430, 190]]);
    }, cam);
    rain(F, t, cam, 0.5);
    return { bloom: 1.0, neg: age >= 0 && age < 0.08 ? 1 : 0, bars: 0.08, zoomBlur: 0.09 * Math.exp(-Math.max(0, age - 0.08) * 10) * (age > 0.08), zoomAt: [0.67, 0.5] };
  }],
  // the second toll: a dutch frame, the whole body behind the stroke
  [9.15, (F, t) => {
    const hit = 9.62, d = twos(t), age = t - hit, back0 = smooth(9.15, 9.4, d), go = outBack(ramp(hit - 0.1, hit + 0.1, twos(t, 24)));
    const cam = { x: 700 + 20 * (t - 9.15), y: 350, zoom: 1.1 + 0.1 * outCubic(age * 3) * (age > 0), roll: -0.19 };
    sky(F, t, { ...cam, roll: 0 }, 1.0);
    F.cels((P) => court(P, t, { cx: 940, cy: 280, r: 280, ring2: "#b0308c" }), { ...cam, zoom: 1.02 });
    shaft(F, t, 940, 270, 0.7, cam);
    F.cels((P) => hung(P, t, 985, 342, 0.84, 2, { struck: ramp(hit, hit + 0.14, t), lean: age > 0 ? -0.1 * outBack(ramp(hit, hit + 0.3, d)) : 0 }), cam);
    const sh = -190, e = (a, b) => [mix(a[0], b[0], go), mix(a[1], b[1], go)];
    F.cels((P) => P.with((x, y) => [x + sh, y], () => V.figure(P, { t: d, rim: RIM, expr: "power", yaw: mix(-0.14, 0.3, go), roll: mix(-0.06, 0.08, go), dx: mix(-30, 16, go), swing: go > 0 ? mix(-back0, 1, go) : -back0, fling: mix(0.2, 0.9, go), struck: age > 0 ? 2 : 1, quillGlow: 1, wind: 2,
      pose: [[838, 450], e([1040, 620], [1060, 615]), e([966, 578], [936, 515]), mix(2.95, 2.66, go)] })), cam);
    // nib of that pose, in sheet px; the slash runs from it through the writ
    F.cels((P) => { V.inkSlash(P, age, 985, 340, -0.5, 420, 13, COBALT); burst(P, age, 985, 342, 18, 420, "#f3e7cf", 23); }, cam);
    shock(F, 985, 342, age, cam, 0.8);
    if (age > 0 && age < 0.45) F.sky("SPEED", { t, a: "#cfe0ff", aa: 0.55 * (1 - age / 0.45), b: [985, 320, 0.45, 0], blend: "over" });
    rain(F, t, { ...cam, roll: 0 }, 0.8);
    motes(F, t, 1);
    return { bloom: 1.05, bars: 0.1 };
  }],
  // the third toll: the town, the tower, the seal very small under the judge it raised
  [10.35, (F, t) => {
    const hit = 10.96, age = t - hit, d = twos(t), cam = { x: 640, y: mix(380, 352, smooth(10.35, 11, t)) + 14 * smooth(11.1, 11.4, t), zoom: mix(1.14, 1.0, outCubic((t - 10.35) / 1.4)) * (1 + 0.11 * smooth(11.1, 11.4, t)) };
    if (age >= 0 && age < 0.125) { // two-tone: the stroke and nothing else
      const paper = age < 0.083 ? "#f7eefc" : "#0a0418", ink = age < 0.083 ? "#0a0418" : "#f7eefc";
      F.cels((P) => {
        P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: paper });
        for (let i = 0; i < 26; i++) { const a = hash(i) * 6.283; P.line([[840 + 1100 * Math.cos(a), 240 + 1100 * Math.sin(a)], [840 + (150 + 200 * hash(i + 3)) * Math.cos(a), 240 + (150 + 200 * hash(i + 3)) * Math.sin(a)]], [9 + 26 * hash(i + 9), 0], ink); }
        // writ III and the man who struck it, the same drawings in one ink
        inked(P, { col: ink, ink, inkW: 3 }, (c) => (c === INK || c === RED.base ? paper : ink), () => V.decree(P, { x: 950, y: 232, k: 0.86, n: 3, t: d, lean: 0.08 }));
        const at = { x: 465, y: 800, h: 780 }, nib = V.onFull(1240, 338, at);
        inked(P, { col: ink, ink, inkW: 3 }, (c) => (c === HAIR.dark || c === "#f2e9e6" ? paper : ink), () => V.full(P, { ...at, t: d, wind: 2, struck: 2, pose: STRIKE }),
          (c) => c === RED.base && { col: V.MAGENTA, col2: V.MAGENTA }); // the crimson collar, lapels and bow stay as the one accent
        // eyes and monocle, cut back out of the black
        P.with(place(at.x, at.y, at.h / 1500, 640, 1278), () => P.with((a, b) => V.big(a, b), () => {
          for (const m of [1, -1]) P.fill([[640 - 100 * m, 178, 1], [640 - 52 * m, 188], [640 - 30 * m, 212, 1], [640 - 72 * m, 208]], { col: paper, wob: 0 });
          P.line([...ring(703, 199, 47, 45, 22), [750, 199]], [9, 9], paper, { wob: 0 });
          P.fill([[614, 240], [666, 240], [640, 270]], { col: paper, wob: 0 });
          P.line([[570, 286], [610, 302], [640, 292], [670, 302], [710, 286]], [0, 7, 6, 7, 0], paper, { wob: 0 });
        }));
        for (const [wd, col] of [[62, MAGENTA], [18, "#ffffff"]]) P.line([nib, [800, 250], [930, 205], [1250, 70]], [wd * 0.12, wd * 0.6, wd, 0], col, { wob: 1 });
      });
      return { bloom: 0, grain: 0.06 };
    }
    const swing = age > 0 ? 0.85 * Math.sin(age * 6.5) * Math.exp(-age * 1.6) : -0.7 * smooth(10.4, 10.9, t);
    sky(F, t, { ...cam, zoom: cam.zoom * 0.95 }, 1.2);
    F.cels((P) => V.tocsin(P, { x: 640, y: 250, k: 0.78, t, glow: age > 0 ? 2 : 1, swing }), cam);
    shock(F, 640, 270, age, cam);
    F.cels((P) => town(P), cam);
    F.sky("MIST", { t, a: "#3a1a8c", aa: 0.55, b: [0, 0, 520, 1.3], ...cam, blend: "over" });
    F.cels((P) => {
      hung(P, t, 150, 250, 0.4, 1, { struck: 1, lean: 0.28 });
      hung(P, t, 368, 200, 0.44, 2, { struck: 1, lean: -0.2 });
      hung(P, t, 912, 200, 0.44, 3, { struck: ramp(hit, hit + 0.16, t), lean: age > 0 ? 0.24 * outBack(ramp(hit + 0.05, hit + 0.45, d)) : 0 });
      parapet(P);
      const at = { x: 610, y: 656, h: 300 };
      V.full(P, { ...at, t: d, rim: RIM, aura: 1, swing: -1, struck: age > 0 ? 3 : 2, ...(age > 0 && { pose: STRIKE }) });
      if (age > 0) { V.inkSlash(P, (age - 0.12) * 2.4, 912, 200, -0.72, 300, 10); burst(P, age, 912, 200, 34, 640, "#f3e7cf", 31); pages(P, t, 912, 220, 9, 420, (age - 0.1) * 1.4, 60, 150, 1, [[912, 200, 150], [1130, 250, 160]]); }
      if (age >= 0.19 && age < 0.32) {
        const a = V.onFull(1240, 338, at), tie = [a, [mix(a[0], 912, 0.5), mix(a[1], 200, 0.5) - 34], [912, 200]];
        P.line(tie, [8, 34, 16], [2.2, 0.25, 1.3], { add: 1, soft: 14, a1: 0.6, wob: 0 });
        P.line(tie, [3, 11, 6], "#ffffff", { wob: 1 });
      }
      // the one that stands is drawn over everything the third strike throws
      hung(P, t, 1130, 250, 0.4, 4, { stands: ramp(hit + 0.3, hit + 0.8, t) });
    }, cam);
    rain(F, t, cam, 1);
    motes(F, t, 1.2);
    return { bloom: 1.1, flash: age >= 0.125 && age < 0.2 ? 0.85 : 0, flashC: [1, 0.85, 0.97] };
  }],
  // stillness. The fourth claim, lit, and him looking at it from the side
  [12.05, (F, t) => {
    const a = t - 12.05, slow = 12.05 + a * 0.18, cam = { x: 640, y: 360, zoom: 1.0 + 0.03 * a };
    const face = { x: 318 - 6 * a, y: 292, zoom: 1.16 + 0.06 * a };
    sky(F, slow, cam, 0.35);
    F.cels((P) => court(P, slow, { cx: 370, cy: 320, r: 320 }), { ...cam, zoom: cam.zoom * 1.08 });
    F.sky("MIST", { t: slow, a: "#10083a", aa: 0.9, b: [0, 0, 300, 1], ...cam, blend: "over" });
    shaft(F, slow, 370, 40, 1.1, cam);
    F.cels((P) => hung(P, slow, 250, 372, 0.95, 4, { stands: smooth(12.05, 12.7, t) }), cam);
    F.cels((P) => V.figure(P, { arms: false, fall: 1, t: twos(t), rim: "#cfe0ff", rim2: MAGENTA, expr: "calm", yaw: -0.3, pitch: mix(0.14, 0.02, smooth(12.6, 13.2, twos(t))), look: [-6, 1], grin: smooth(13.0, 13.4, twos(t)), open: 0.66 + 0.34 * smooth(12.9, 13.2, twos(t)), glint: Math.max(0, 1 - Math.abs(t - 13.15) * 5), wind: 0.3 }), face);
    motes(F, slow, 0.7);
    rain(F, slow, cam, 0.35);
    return { bloom: 1.0, bars: 0.12, vig: 0.7 };
  }],
  // the laugh, head thrown back, seen from under him
  [13.45, (F, t) => {
    const a = t - 13.45, d = twos(t), up = outBack(ramp(13.45, 13.75, d)), beat = Math.floor(d * 12 + 1e-6) % 4;
    const jaw = [1, 0.6, 0.88, 0.7][beat] * up, dy = [-20, 24, -8, 16][beat] * up + 7 * Math.sin(d * 5), shrug = [46, -16, 30, -8][beat] * up, swing = [1, -0.7, 0.55, -0.35][beat] * up;
    const cam = { x: 640 + 10 * a, y: mix(316, 270, outCubic(a)), zoom: mix(1.06, 1.24, outCubic(a / 1.75)), roll: mix(0.02, 0.13, outCubic(a / 1.4)) };
    sky(F, t, { ...cam, zoom: 1.05, roll: 0 }, 1.4);
    F.cels((P) => { // the spires lean in over him
      for (const [x0, w, top, rim] of [[-60, 250, 120, RIM], [150, 120, 330, "#3450b8"], [1010, 130, 300, "#b0308c"], [1120, 280, 60, MAGENTA]]) {
        const x1 = 640 + (x0 + w / 2 - 640) * 0.74;
        P.fill([[x0, 800, 1], [x0 + w * 0.2, top + 190], [x1 - w * 0.3, top + 180, 1], [x1, top - 90, 1], [x1 + w * 0.3, top + 180, 1], [x0 + w * 0.8, top + 190], [x0 + w, 800, 1]], { col: "#100a32", ink: "#02010a", inkW: 4, rim, rimW: 9, rimDir: [x0 < 640 ? 0.8 : -0.8, -0.5], tex: 0.5 });
        for (let j = 0; j < 4; j++) P.fill([[x1 - 9, top + 230 + j * 92, 1], [x1, top + 208 + j * 92, 1], [x1 + 9, top + 230 + j * 92, 1], [x1 + 9, top + 262 + j * 92, 1], [x1 - 9, top + 262 + j * 92, 1]], { col: x0 < 640 ? [0.6, 0.9, 2] : [2, 0.3, 1.2], wob: 0 });
      }
      hungBell(P, 250, 190, 1.25, RIM, 0.3 * Math.sin(t * 5));
      hungBell(P, 1040, 130, 1.0, MAGENTA, -0.3 * Math.sin(t * 5 + 1));
      pages(P, t, 640, 330, 22, 640, 0.35 + a * 0.5, 80);
    }, cam);
    const star = t >= 14.42 && t < 14.545 ? 1 - Math.abs(t - 14.48) * 8 : 0;
    // shoulders lift and the chest fills with each bark
    const heave = (x, y) => { const low = clamp(1 - Math.abs(y - 460) / 300), side = clamp(1 - Math.abs(Math.abs(x - 640) - 190) / 230); return [640 + (x - 640) * (1 + 0.0016 * shrug * low), y - shrug * low * Math.max(side, 0.45 * clamp(1 - Math.abs(x - 640) / 190))]; };
    F.cels((P) => P.with(heave, () => V.figure(P, { t: d, rim: RIM, expr: "shout", laugh: { jaw, star, swing }, roll: -0.3 * up + 0.025 * (beat % 2 ? 1 : -1), dy, swing: mix(0.2, -0.65, up), fling: mix(0.3, 0.9, up), struck: 3, quillGlow: 1, wind: 2.4 })), cam);
    F.sky("SPEED", { t, a: "#ff8ae0", aa: 0.4, b: [640, 330, 0.62, 0], blend: "over" });
    rain(F, t, { ...cam, roll: 0 }, 0.9);
    motes(F, t, 1.3);
    return { bloom: 1.2, bars: 0.1 };
  }],
  // release: the Tocsin's last toll over the whole figure
  [15.25, (F, t) => {
    const a = t - 15.25, d = twos(t), push = smooth(15.9, 16.45, t), cam = { x: 640 - 14 * a, y: 360 + 36 * push, zoom: mix(1.12, 1.0, outCubic(a)) + 0.13 * push, roll: -0.05 };
    const lift = outBack(ramp(15.9, 16.08, d));
    const white = inCubic(ramp(16.48, 16.6, t));
    sky(F, t, { ...cam, roll: 0 }, 1.5);
    F.cels((P) => P.with(low(0.00035), () => V.tocsin(P, { x: 760, y: 270, k: 0.98, t, glow: 2, swing: 0.9 * Math.sin(a * 6) * Math.exp(-a) })), cam);
    shaft(F, t, 760, 120, 1.0, cam);
    shock(F, 760, 280, a, cam, 1.3);
    F.cels((P) => {
      hung(P, t, 1130, 215, 0.5, 4, { stands: 1 });
      P.with(low(0.0006), () => {
        P.fill([[-80, 668, 1], [240, 690], [470, 708], [700, 690], [1360, 656, 1], [1360, 820, 1], [-80, 820, 1]], { col: "#0c0826", rim: "#8a5cff", rimW: 7, rimDir: [0, -1], ink: "#02010a", inkW: 4, tex: 0.6 });
        const b = d - 15.25, sweep = outCubic(ramp(0, 0.42, b)), turned = (x, y) => [440 + (x - 440) * mix(1, 0.86, sweep) + (712 - y) * 0.1 * sweep, 712 + (y - 712) * (1 + 0.018 * Math.sin(b * 9))];
        const way = (from, to) => [mix(from[0], to[0], sweep) + 14 * Math.sin(b * 6) * sweep, mix(from[1], to[1], sweep) + 18 * Math.sin(b * 7) * sweep];
        P.with(turned, () => V.full(P, { x: 440, y: 712, h: 590, t: d, rim: RIM, aura: 0.7, fling: 1, struck: 3, expr: "power", yaw: mix(0.14, 0.5, sweep) - 0.3 * lift, pitch: 0.04 - 0.24 * lift, roll: 0.09 * sweep - 0.16 * lift, open: 1 - 0.6 * lift, wind: 6, grin: 1, flare: sweep * (0.9 + 0.12 * Math.sin(b * 8)),
          pose: [[838, 450], [0, 1].map((i) => mix(way([1040, 340], [1010, 640])[i], [1060, 360][i], lift)), [0, 1].map((i) => mix(way([1180, 190], [1130, 780])[i], [1140, 170][i], lift)), mix(mix(-1.1, 0.72, sweep), -1.15, lift) + 0.09 * Math.sin(b * 9)] }));
      });
      for (const [i, x] of [[0, 190], [1, 1000], [2, 1220]]) { // the three struck claims burn down
        const y = 180 + i * 90 + 240 * a * a, k = 0.4 * (1 - ramp(0.4, 1.3, a));
        if (k > 0.05) { V.decree(P, { x, y, k, n: i + 1, struck: 1, lean: a * (i - 1.2) * 1.4 }); P.fill(ring(x, y + 60 * k, 130 * k, 200 * k), { col: [2, 0.35, 1.0], add: 1, soft: 60, a1: 0.5, wob: 8 }); }
      }
      pages(P, t, 450, 300, 16, 700, a * 1.1, 120, 270);
    }, cam);
    rain(F, t, { ...cam, roll: 0 }, 1);
    motes(F, t, 1.6);
    return { bloom: 1.15 + 1.5 * white, flash: white, flashC: [0.97, 0.94, 1], zoomBlur: 0.1 * Math.exp(-a * 7), zoomAt: [0.6, 0.6] };
  }],
  // daylight. The magistrate on the dock winds back into his writing, and what is left is the pup
  [16.6, (F, t) => {
    const a = t - 16.6, d = twos(t), back1 = smooth(0.75, 1.55, a), cam = { x: mix(PUP[0], 640, back1), y: mix(PUP[1] - 90, 360, back1), zoom: mix(1.75, 1, back1) };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    F.cels((P) => {
      const gone = smooth(0.8, 1.08, a), shrink = smooth(0.5, 0.86, a), h = mix(330, 170, shrink), y = mix(642, 612, shrink);
      if (a < 0.86) {
        P.fill(ring(PUP[0], 640, 160, 28), { col: "#3a1c6a", a1: 0.45, soft: 16 });
        P.fill(ring(PUP[0], 578, 90, 66), { col: "#2a1260", col2: "#7a3ad0", grad: [PUP[0], 540, PUP[0], 640], soft: 14 });
        for (let i = 0; i < 4; i++) P.line(ring(PUP[0], 562 + i * 22, 70 + i * 9, 13 + 3 * Math.sin(t * 9 + i), 24), [2, 6, 2], i % 2 ? [2.2, 0.3, 1.3] : [0.5, 0.9, 2.4], { wob: 1.6 });
      }
      // the winding closes behind him, so he stays readable while it takes him
      cocoon(P, t, PUP[0], 598, smooth(0.18, 0.62, a), ramp(0.75, 1.3, a));
      // dressed, then monocle off, head gone, linen gone, ink shape, two white drawings
      if (a < 0.78) V.full(P, { x: PUP[0] + 4, y, h, t: d, rim: RIM, expr: "calm", swing: mix(-1, 0, smooth(0.05, 0.4, a)), fling: mix(1, 0, smooth(0.05, 0.4, a)), struck: 3, quillGlow: 1 - smooth(0.3, 0.6, a), grin: 0.5, stage: a < 0.42 ? 9 : 3 - Math.floor((a - 0.42) / 0.09) });
      else if (a < 0.86) inked(P, { col: [1.9, 1.75, 2.3], ink: "#e8e0ff", inkW: 6 }, () => "#e8e0ff", () => V.full(P, { x: PUP[0] + 4, y, h, t: d, expr: "calm", swing: 0, fling: 0 }));
      if (a >= 0.86 && gone < 1) P.fill(ring(PUP[0], PUP[1], 22 + 60 * gone, 20 + 44 * gone), { col: [0.9, 0.5, 2.0], add: 1, soft: 40, a1: 0.55 * (1 - gone), wob: 0 });
      // the claim that stood comes down to the pup and goes out in sparks
      const f = smooth(0.1, 1.0, a), k = 0.3 * (1 - ramp(0.6, 0.95, a));
      if (k > 0.02) V.decree(P, { x: mix(920, 1010, f), y: mix(170, 110, f), k, n: 4, stands: 1, lean: (1 - f) * 0.5 });
      burst(P, a - 0.85, 1005, 112, 14, 130, "#8fb4ff", 77);
      burst(P, a - 0.98, PUP[0], PUP[1] - 20, 22, 190, "#cfe0ff", 51);
      pages(P, t, PUP[0], 480, 7, 300, a * 0.9, 200, 170, 1 - smooth(0.2, 0.5, a), undefined, 0.55);
    }, cam);
    const fade = 1 - smooth(0.9, 1.55, a);
    return { flash: a < 0.08 ? 0.8 : 0, flashC: [0.97, 0.94, 1], bloom: 0.8 * fade, vig: 0, grain: 0.03 * fade, fringe: 0.008 * fade, sat: 1, knee: mix(1.05, 0.8, fade) };
  }],
  // the live world again, untouched
  [HOME, (F, t) => {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
  }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t < 16.6 ? shake(t, HITS) : [0, 0];
  F.end({ t, ...SHOTS[i][1](F, t) });
}
