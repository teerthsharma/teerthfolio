// Magistrate Vell's court. The pup is wrapped in its own handwriting and stands up as the bell-tower logician; he tries his own
// four claims under the Tocsin, strikes three through with his own quill, laughs that the fourth stands, and unwinds into the pup.
import * as V from "../cast/vell.js";
import { BLUSH, COBALT, COAT, FUR, HAIR, INK, MAGENTA, RED, SILVER, inked, place, ring, scaled, sway } from "../cast/vell-kit.js";
import { act, burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { at, march, space, stand } from "../space.js";
import { BELL, HIT, STAGE, WRITS, view as stageView } from "../cast/vell-stage.js";
import { strike } from "../strike.js";

export const dur = 19;
export const fps = 24;
const HOME = 18.2;
const RIM = "#5f8cff";
const PUP = [640, 562]; // the pup in the plates
const STRIKE = [[838, 450], [1010, 560], [1110, 430], 2.7]; // the arm out, nib forward
const mix2 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
// two quill-arm poses [shoulder, elbow, wrist, plume angle], part way from one to the other
const between = (a, b, u) => [mix2(a[0], b[0], u), mix2(a[1], b[1], u), mix2(a[2], b[2], u), mix(a[3], b[3], u)];
const HITS = [[2.3, 26], [8.34, 22], [9.62, 20], [10.96, 42, 0.3], [15.3, 30, 0.3]];
const STRIKES = [ // the film draws its own impact frames at the first two, so only the shock follows them
  { t: 8.34 + 2 / 24, x: 1040, y: 355, k: 0.65, col: "#ff8ae0", flat: 0 },
  { t: HIT + 2 / 24, x: 690, y: 270, k: 0.6, col: "#ff8ae0", flat: 0 },
  { t: 15.3, x: 860, y: 320, k: 1.2, col: "#ff8ae0", flat: 0 },
];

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
  // the pup alone, cut back out of the plate at full value
  NERVE_PUP: /* glsl */ `
uniform sampler2D uTex;
void main() { vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y; float a = uK * smoothstep(1., .72, length((p - uB.xy) / vec2(52., 44.))); o = vec4(texture(uTex, uv).rgb * a, a); }`,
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
    float R = 1400. * (1. - exp(-t * 2.2)), w = 6. + 46. * t, n = fbm(vec2(cos(a), sin(a)) * 6. + float(i) * 7. + d * .006);
    c += mix(vec3(.3, .55, 1.6), vec3(1.7, .15, .9), float(i) * .5) * smoothstep(w, 0., abs(d - R + 30. * (n - .5))) * exp(-t * 2.6);
  }
  o = vec4(c * uK, 0);
}`,
};
export async function load(F) {
  for (const [n, s] of Object.entries(SHADERS)) F.shader(n, s);
  space(F, "VELL_STAGE", STAGE);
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
// three: a back three-quarter, mostly hair, bow and cheek, with the front head's round muzzle lobe just past it; flash: the eye and
// glass drawn heavy, so the two-tone impact frame keeps a face
function back(P, t, x, y, k, three = false, flash = false) {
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
    const skull = [[-60, 170], [-96, 90], [-146, 20], [-158, -68], [-122, -144], [-48, -184], [40, -182], [108, -144], ...(three ? [[148, -84], [162, -30], [186, 0], [194, 34], [188, 66], [168, 82], [150, 114]] : [[142, -90], [152, -46], [196, -34], [238, -12], [252, 26], [240, 66], [206, 88], [166, 90], [130, 112]]), [112, 170]];
    P.fill(skull, { ...o, inkW: 5, col: FUR.light, col2: FUR.fur, grad: [130, -20, 20, 60], hard: 0.7, shade: FUR.dark, shadeW: 34, light: [0.8, -0.6], tex: 0.3 });
    if (three) {
      P.line([[122, -122], [156, -44], [186, 2], [190, 40]], [0, 7, 7, 0], MAGENTA, { clip: skull });
      const pad = ring(192, 48, 30, 32, 20);
      P.fill(pad, { col: FUR.pale, shade: FUR.dark, shadeW: 14, light: [0.3, -0.95] });
      P.line(pad.slice(0, 10), [0, 3, 4, 3, 0], INK);
      P.fill([[196, 14], [220, 18], [222, 32], [208, 34]], { col: "#2a2632", ink: INK, inkW: 3 });
      P.fill(ring(132, 40, 32, 18), { col: BLUSH, a1: 0.6, soft: 12, clip: skull });
      for (let i = 0; i < 3; i++) P.line([[116 + i * 14, 32], [108 + i * 14, 50]], [0, 3, 0], "#b8305c", { clip: skull });
      for (let i = 0; i < 4; i++) P.fill(ring(190 + (i % 2) * 15, 46 + Math.floor(i / 2) * 15, 3.2), { col: INK, wob: 0 });
      for (let i = 0; i < 4; i++) P.line([[196 + (i % 2) * 12, 42 + i * 9], [242, 44 + i * 16], [272, 66 + i * 22 + s(i) * 0.4]], [3.4, 2.4, 0], "#f2e9ff");
      // the near lid, turned almost out of sight
      P.fill([[136, -30, 1], [160, -36], [166, -14, 1], [144, -12]], { col: "#e0141c", ink: INK, inkW: 4 });
      P.line([[126, -34], [152, -44], [172, -32]], [3, 12, 4], INK);
    } else {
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
    }
    // one smooth cap of hair, combed back to the nape
    const cap = [[-84, 100], [-134, 84], [-178, 126, 1], [-156, 50], [-170, 18], [-212, 24, 1], [-176, -30], [-142, -144], [-66, -200], [34, -204], [110, -166], ...(three ? [[154, -102], [166, -46, 1], [134, -74], [128, -22], [112, 34, 1], [94, -4], [74, 66], [44, 52, 1], [22, 108]] : [[150, -104, 1], [122, -108], [134, -62, 1], [94, -102], [58, -96], [44, -40], [58, 8, 1], [22, -10], [8, 54]]), [-18, 104]];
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
    if (three) { // the monocle seen edge on past the cheek, its beads falling to the collar
      if (!flash) for (const [w, c] of [[11, INK], [5, SILVER.lit]]) P.line([...ring(154, -24, 25, 40, 18), [179, -24]], [w, w], c);
      for (let i = 0; i < 6; i++) P.fill(ring(176 - i * 6 + s(i) * 0.3, 14 + i * 20, 5), { col: SILVER.lit, ink: INK, inkW: 2 });
      // dark here prints white in the two-tone frame: an eye and its glass cut into the head's black shape
      if (flash) { P.fill([[46, -56, 1], [132, -34], [118, -6, 1], [70, -14]], { col: INK, wob: 0 }); P.line([...ring(94, -28, 60, 58, 24), [154, -28]], [15, 15], INK, { wob: 0 }); }
    }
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

// ---- the third toll --------------------------------------------------------------------------------------------------------------
const S = [838, 450];
const REST = [S, [1006, 630], [930, 492], -1.3], COCK = [S, [1085, 385], [1110, 180], -1.15], THROUGH = [S, [1010, 640], [1180, 700], 0.75]; // the plume carried on down, clear of the coat
const ALOFT = [S, [1072, 372], [1140, 190], -1.02], SALUTE = [S, [1062, 596], [1048, 452], -0.2], PROUD = [S, [1030, 560], [1120, 420], -1.0];
const HIS = { ax: 640, foot: 700, px: 600, m: 2.35 }; // drawn larger than life: he is the shot's subject
const SHEETS = [1.5, 1.5, 1.15, 1.25]; // the four writs' heights, metres
// the two drawings of the blow are laid out as a poster, the whole bell behind him
const POSTER = { eye: [-0.7, 0.55, -6.4], to: [-0.25, 4.3, 4], fov: 68, roll: -0.12 };
// a flat sheet hung at c as a true plane in the world: turned yaw about its chain, tipped toward the lens. Takes the drawing made
// about (640, 360), m metres a drawn px
function plane(v, c, yaw, tip, m) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tip), st = Math.sin(tip);
  return (x, y) => { const X = (x - 640) * m, Y = (360 - y) * m, p = at(v, [c[0] - X * cy, c[1] + Y * ct, c[2] + X * sy + Y * st]); return [p.x, p.y, p.k * m]; };
}
// a plate of the bell, r sheet px across: torn rim, three flat tones, the gilt bands, rivets and a hot broken edge
function lump(P, x, y, r, rot) {
  const c = Math.cos(rot), n = Math.sin(rot), pt = (u, w) => [x + r * (u * c - w * n), y + r * (u * n + w * c), 1];
  const q = [[-1, -0.25], [-0.68, -0.52], [-0.55, -0.4], [-0.15, -0.85], [0.22, -0.6], [0.42, -0.74], [0.95, -0.4], [0.68, -0.08], [0.88, 0.08], [0.6, 0.45], [0.18, 0.34], [-0.45, 0.6], [-0.62, 0.22], [-0.86, 0.16]].map(([u, w]) => pt(u, w));
  P.fill(q, { col: "#3c1230", ink: "#05030e", inkW: 3.5, tex: 0.6 });
  P.fill([pt(-1.1, -0.2), pt(-0.15, -1), pt(1.1, -0.45), pt(0.2, -0.12), pt(-0.2, -0.2)], { col: "#7c2a4a", clip: q, tex: 0.5 });
  for (let j = 0; j < 9; j++) P.line([pt(-0.62 + j * 0.15, -0.02), pt(-0.82 + j * 0.15, 0.55)], [Math.min(3, r * 0.04), 0], "#05030e", { clip: q });
  for (const [w, k] of [[0.02, 0.07], [0.17, 0.028]]) P.line([pt(-1.1, w - 0.04), pt(0, w), pt(1.1, w + 0.1)], [k * r, k * r, k * r], "#d9785a", { clip: q, wob: 0.5 });
  for (const u of [-0.6, -0.18, 0.26]) P.fill([0, 1, 2, 3, 4, 5].map((i) => pt(u + 0.06 * Math.cos(i), -0.16 + 0.06 * Math.sin(i))), { col: "#e8956a", ink: "#05030e", inkW: 1.6, clip: q });
  P.line([pt(-1, -0.25), pt(-0.55, -0.4), pt(-0.15, -0.85), pt(0.22, -0.6), pt(0.95, -0.4)], [0, Math.min(8, r * 0.09), 0], [2.4, 0.9, 1.7], { wob: 0.6 });
}
// pieces torn out of the break: many small ones in the world, tumbling at the lens, and three great ones that cross the whole frame
function shards(P, v, age, keep) {
  if (age < 0) return;
  for (let i = 0; i < 18; i++) {
    const h = hash(i * 3.1 + 0.4), side = i % 2 ? 1 : -1;
    const q = at(v, [side * (0.6 + age * (5 + 9 * hash(i + 1))), BELL[1] + 0.5 + 9 * hash(i + 5) + age * (1 + 6 * hash(i + 2)) - 8 * age * age, BELL[2] - 5 - age * (3 + 11 * hash(i + 7))]);
    const r = q.k * (0.18 + 0.75 * h * h);
    if (q.z < 2.5 || Math.hypot(q.x - keep[0], q.y - keep[1]) < keep[2] + r) continue;
    lump(P, q.x, q.y, r, i + age * (4 + 5 * h) * side);
  }
  const from = at(v, [0, BELL[1] + 4, BELL[2] - 5]);
  [[-170, 40, 0.02, 120], [1440, 250, 0.08, 150], [1330, -130, 0.0, 90]].forEach(([x, y, late, size], i) => {
    const u = ramp(late, late + 0.5, age);
    if (u > 0 && u < 1) { const k = 0.35 * u + 0.65 * u * u; lump(P, mix(from.x, x, k), mix(from.y, y, k) - 90 * Math.sin(3.14 * u), 14 + size * k, i * 2.1 + u * (i % 2 ? 4 : -5)); }
  });
}
// the Tocsin's crack in black: a torn edge down each half and its forks, carried with the halves (the stage's own crackX and unsplit)
const CRACK = [[-1.15, -0.06], [-0.08, -0.3], [0.82, 0.22], [1.79, -0.25], [2.9, 0.38], [3.83, 0.05], [4.88, 0.7], [5.9, 0.1], [7.5, 0.5]];
const FORKS = [[0.82, -1, 2.3, -0.5], [1.79, 1, 2.2, 0.9], [2.9, -1, 2.0, 0.8], [3.83, 1, 1.9, -0.7], [4.88, -1, 1.5, 0.9], [5.9, 1, 1.3, 0.3]];
function crack(P, v, age, split, lean) {
  const fade = 1 - ramp(0.32, 0.55, age);
  if (age < 0 || fade <= 0) return;
  const on = (side, x, y) => {
    const a = side * 0.19 * split, c = Math.cos(a), s = Math.sin(a), qx = c * x - s * (y - 7.5) + side * 1.15 * split, qy = s * x + c * (y - 7.5) - 0.7 - 0.3 * split;
    const r = y < 1.2 ? 3.9 : y < 4.6 ? 3.0 : y < 6.8 ? 2.5 : 1.4, co = Math.cos(lean), si = Math.sin(lean);
    const q = at(v, [BELL[0] + 1.5 * (co * qx + si * qy), BELL[1] + 1.5 * (co * qy - si * qx + 8.2), BELL[2] - 1.5 * Math.sqrt(Math.max(1, r * r - x * x))]);
    return [q.x, q.y, 1];
  };
  for (const side of [-1, 1]) {
    const edge = CRACK.flatMap(([y, x], i) => (i < 8 ? [on(side, x, y), on(side, (x + CRACK[i + 1][1]) / 2 + side * (i % 2 ? 0.42 : 0.2), (y + CRACK[i + 1][0]) / 2)] : [on(side, x, y)]));
    P.line(edge, [3, 11, 14, 12, 9, 3].map((w) => w * fade), "#05020c", { wob: 0 });
  }
  for (const [y, side, len, up] of FORKS) {
    const x = CRACK.find((q) => q[0] === y)[1];
    P.line([[0, 0], [0.34, 0.5], [0.55, 0.2], [1, 1]].map(([u, w]) => on(side, x + side * len * u, y + up * w)), [13, 8, 5, 0].map((w) => w * fade), "#05020c", { wob: 0 });
  }
}
function thirdToll(F, t) {
  const age = Math.abs(t - HIT) < 1e-3 ? 0 : t - HIT, d = twos(t), d2 = twos(t, 24);
  const two = age >= 0 && age < 2 / 24 - 1e-3 ? (age < 1 / 24 - 1e-3 ? 1 : 2) : 0;
  const v = two ? POSTER : stageView(t);
  const ringR = 6 + 115 * (1 - Math.exp(-Math.max(0, age - 0.08) * 2.2));
  const split = age < 0 ? 0 : 0.14 * ramp(0.05, 0.09, age) + 0.86 * outCubic(ramp(0.12, 0.62, age));
  const storm = age < 0 ? 0.55 * (hash(Math.floor(t * 8)) > 0.45 ? 1 : 0.25) : 1;
  const paper = two === 2 ? [0.97, 0.94, 0.99] : [0.035, 0.012, 0.075], ink = two === 2 ? [0.035, 0.012, 0.075] : [0.97, 0.94, 0.99];
  const set = {
    t, a: [ringR, age, split, storm], c: [...paper, 1], d: [...ink, 1],
    b: [two ? 1 : 0, 0, age < 0 ? 1.1 + 0.5 * smooth(10.7, HIT, t) : 1.8, age < 0 ? -0.035 * smooth(10.5, 10.9, t) : 0.05 * Math.sin(age * 9) * Math.exp(-age * 2.2)],
  };
  march(F, "VELL_STAGE", v, set);

  // him: coiled with the quill high, the stroke carried through, the quill to the sky, brought to his cheek, flourished
  const thru = outBack(ramp(HIT + 0.14, HIT + 0.3, d2)), aloft = outBack(ramp(HIT + 0.33, HIT + 0.5, d2)), salute = outBack(ramp(HIT + 0.66, HIT + 0.8, d2));
  const proud = outBack(ramp(HIT + 0.9, HIT + 1.0, d2)), up = outBack(ramp(10.36, 10.68, d2)), creep = ramp(10.68, HIT, d2);
  const pose = age < 0 ? between(REST, [S, COCK[1], [COCK[2][0] - 34 * creep, COCK[2][1] - 24 * creep], COCK[3]], up)
    : between(between(between(between(STRIKE, THROUGH, thru), ALOFT, aloft), SALUTE, salute), PROUD, proud);
  const lunge = act(t, { x: 640, foot: 700, top: 100, snap: 4, coil: 0.04, keys: [[10.35, -0.02, 0.01, 0], [10.48, -0.1, 0.085, -0.03], [HIT, 0.14, 0.02, 0.04], [HIT + 0.14, 0.1, 0.095, 0.03], [HIT + 0.33, -0.08, -0.04, -0.03], [HIT + 0.66, 0.07, 0.045, 0.02], [HIT + 0.9, -0.03, -0.015, -0.01]] });
  const s = stand(F, v, [0, 0, 0], { ...HIS, m: mix(3.3, HIS.m, smooth(10.45, 10.8, t)) }), pitch = Math.atan2(v.eye[1] - 1.1, Math.hypot(v.eye[0], v.eye[2]));
  const tilt = (x, y) => [640 + (x - 640) * (1 + 0.00042 * pitch * (420 - y)), 700 + (y - 700) * (1 - 0.3 * (1 - Math.cos(pitch)))];
  const him = {
    x: 640, y: 700, h: 600, t: d, rim: RIM, rim2: MAGENTA, aura: 0.6, swing: -1, fling: 1, struck: age > 0 ? 3 : 2, expr: "power", pose, wind: 2.4,
    quillEdge: true, grin: age < 0 ? 0.2 : mix(mix(0.3, 0.7, aloft), 1, salute), brow: age < 0 ? -5 : mix(-7, -3, aloft), open: age < 0 ? undefined : salute > 0.5 && proud < 0.5 ? 0.5 : aloft > 0.5 ? 0.9 : undefined,
    yaw: age < 0 ? mix(0.05, -0.2, up) : mix(mix(mix(0.22, -0.24, aloft), 0.2, salute), -0.05, proud),
    pitch: age < 0 ? 0.1 : mix(mix(0.04, -0.12, aloft), 0.09, salute), look: age > 0.33 ? [aloft > 0.5 && salute < 0.5 ? -3 : 3, 2] : [0, 0], glint: Math.max(0, 1 - Math.abs(t - 11.83) * 7),
  };
  // where on the sheet a point of his own drawing lands: k the zoom it is drawn at
  const onSheet = (p, k) => { const [x, y] = lunge(...tilt(...p)), c = Math.cos(v.roll), sn = Math.sin(v.roll); return [640 + s.sx + k * (c * (x - 640) - sn * (y - 700)), 360 + s.sy + k * (sn * (x - 640) + c * (y - 700))]; };
  const K = two ? { ...s, zoom: s.zoom * 2.7, sx: s.sx - 120, sy: s.sy + 190 } : s;
  const nib = (() => { const p = onSheet(V.onFull(1240, 338, him), K.zoom); return [p[0] + K.sx - s.sx, p[1] + K.sy - s.sy]; })();
  const face = onSheet(V.onFull(660, 300, him), s.zoom), head = s.zoom * 105;

  // the writs, each hung where it hangs
  const blown = outCubic(ramp(HIT + 0.04, HIT + 0.6, d)), falls = ramp(HIT + 0.12, HIT + 0.6, d);
  const where = [
    [WRITS[0][0] - 13 * blown, WRITS[0][1] + 7 * blown, WRITS[0][2]], [WRITS[1][0] + 13 * blown, WRITS[1][1] + 8 * blown, WRITS[1][2]],
    [WRITS[2][0] - 3.6 * falls, WRITS[2][1] + 0.6 * falls - 5.5 * falls * falls, WRITS[2][2] - 0.4 * falls], WRITS[3],
  ];
  const writs = [
    { struck: 1, torn: 0.3 + 0.4 * blown, lean: 0.14 - 1.6 * blown, yaw: -0.55, tip: 0.1 },
    { struck: 1, torn: 0.25 + 0.4 * blown, lean: -0.12 - 1.3 * blown, yaw: 0.6, tip: 0.05 },
    { struck: ramp(HIT, HIT + 0.08, t), torn: age >= 2 / 24 ? age - 2 / 24 : undefined, lean: 0.05 * Math.sin(t * 3) - 0.9 * falls, yaw: 0.42 + 0.12 * Math.sin(t * 2.3) - 0.5 * falls, tip: 0.12 },
    { stands: ramp(HIT + 0.3, HIT + 0.75, t), lean: 0.04 * Math.sin(t * 2), yaw: -0.38 + 0.14 * Math.sin(t * 1.7 + 1), tip: 0.1 },
  ];
  const writ = (P, i) => {
    const w = writs[i], m = SHEETS[i] / 430, k = at(v, where[i]).k * m;
    if (w.torn === undefined && !two) { // its own shadow on the night behind, so the sheet has a thickness and a place
      P.with(plane(v, [where[i][0] + 0.12, where[i][1] - 0.14, where[i][2] + 0.25], w.yaw, w.tip, m), () => P.fill([[490, 150, 1], [790, 150, 1], [782, 580, 1], [498, 580, 1]], { col: "#04020c", a1: 0.55, soft: 9 * k }));
    }
    P.with(plane(v, where[i], w.yaw, w.tip, m), () => scaled(P, k, () => V.decree(P, { x: 640, y: 360, k: 1, n: i + 1, t: d, ...w })));
  };
  const III = at(v, WRITS[2]);
  // the stroke: one crescent of light off the quill, down through III, thick at its belly and gone in three frames
  const crescent = (P) => {
    const n = (age - 2 / 24) * 24;
    if (n < -0.05 || n > 3) return;
    const R = III.k * 1.45, cx = III.x - R * 0.92, cy = III.y - R * 0.12, fade = 1 - n / 3.5, hi = Math.min(1.05, 0.55 + 0.3 * n), lo = Math.max(-1.75, -1.75 + 0.6 * (n - 1));
    const arc = (r, a0, a1) => Array.from({ length: 13 }, (_, i) => { const a = mix(a0, a1, i / 12); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    const w = R * 0.3 * fade, W = [0, w * 0.35, w * 0.75, w, w * 0.7, 0];
    P.line(arc(R, lo, hi), W.map((q) => q * 1.9), [1.9, 0.2, 1.2], { add: 1, soft: w * 0.8, a1: 0.45, wob: 0 });
    P.line(arc(R, lo, hi), W, MAGENTA, { wob: 2 });
    P.line(arc(R * 1.035, lo + 0.1, hi), W.map((q) => q * 0.55), [2.6, 2.3, 2.8], { wob: 1 });
  };

  if (two) { // two drawings: the bell one flat spot colour, him black on white and then white on black, the cut through both
    const col = two === 2 ? "#090316" : "#f8f0fd", bg = two === 2 ? "#f8f0fd" : "#090316";
    const cut = [nib, [III.x - 30, III.y + 34], [III.x + 30, III.y - 30]];
    const rise = [[0.3, 4.8, 4.4], [-0.5, 7.4, 6.2], [0.5, 9.8, 7.6], [-0.3, 12.6, 8.6], [0.2, 16.6, 11]].map((p) => { const q = at(v, p); return [q.x, q.y, 1]; });
    F.cels((P) => {
      for (let i = 0; i < 30; i++) { const a = hash(i) * 6.283, r = 420 + 300 * hash(i + 3); P.line([[640 + 1300 * Math.cos(a), 420 + 1300 * Math.sin(a)], [640 + r * Math.cos(a), 420 + r * Math.sin(a)]], [6 + 30 * hash(i + 9), 0], col, { wob: 0 }); }
      for (const [w, c] of [[46, "#ff2a9c"], [20, "#ffffff"]]) P.line([[III.x, III.y], ...rise], [w * 0.2, w, w * 0.7, w, w * 0.8, 0], c, { wob: 2 });
      crack(P, v, age, set.a[2], set.b[3]);
    });
    F.cels((P) => inked(P, { col, ink: col, inkW: 3 }, (c) => (c === INK || c === RED.base ? bg : col), () => writ(P, 2)));
    F.cels((P) => P.with(lunge, () => P.with(tilt, () => inked(P, { col, ink: bg, inkW: 1.8 }, (c) => (c === HAIR.dark || c === "#f2e9e6" ? bg : col), () => V.full(P, { ...him, aura: 0 }),
      (c) => c === RED.base && { col: V.MAGENTA, col2: V.MAGENTA }))), K);
    F.cels((P) => { for (const [w, c] of [[78, MAGENTA], [30, "#ffffff"]]) P.line([...cut, [III.x + 300, III.y - 250]], [w * 0.1, w, w * 0.8, 0], c, { wob: 1 }); });
    return { bloom: 0, grain: 0.06, vig: 0.1, fringe: 0.012 };
  }

  // far to near: each drawing, then whatever of the world is nearer than it
  const items = where.map((p, i) => ({ z: at(v, p).z, draw: () => F.cels((P) => writ(P, i)) }));
  items.push({ z: s.z, draw: () => {
    const lamp = 1 - smooth(10.55, 10.82, t);
    if (lamp > 0) F.cels((P) => { // while he is far below: the ring of light he stands in
      const c = at(v, [0, 0.02, 0.1]), rx = c.k * 1.5, ry = rx * Math.max(0.25, Math.sin(pitch));
      P.fill(ring(c.x, c.y, rx, ry, 40), { col: [0.7, 0.45, 1.6], add: 1, soft: 30, a1: 0.5 * lamp, wob: 0 });
      P.line([...ring(c.x, c.y, rx * 1.12, ry * 1.12, 40), [c.x + rx * 1.12, c.y]], Array(8).fill(5), [2.6, 1.3, 2.2], { a1: lamp, wob: 1 });
    });
    F.cels((P) => { // a pale pool behind him and his shadow at his feet, so the navy coat reads off the night
      for (const [r, a1] of [[330, 0.07], [240, 0.1], [160, 0.12]]) P.fill(ring(640, 430, r, r * 1.05, 32), { col: [0.7, 0.7, 1.9], add: 1, soft: 60, a1, wob: 0 });
      P.fill(ring(644, 704, 190, 30, 24), { col: "#05020f", a1: 0.7, soft: 16, wob: 0 });
    }, s);
    // a heavier ink round the outside of him, then the drawing
    F.cels((P) => P.with(lunge, () => P.with(tilt, () => inked(P, { col: "#07030f", ink: "#07030f", inkW: 9 }, () => "#07030f", () => V.full(P, { ...him, aura: 0 })))), s);
    F.cels((P) => P.with(lunge, () => P.with(tilt, () => V.full(P, him))), s);
  } });
  items.push({ z: at(v, [BELL[0], BELL[1] + 2, BELL[2] - 7.5]).z, draw: () => F.cels((P) => crack(P, v, age, split, set.b[3])) });
  for (const it of items.sort((p, q) => q.z - p.z)) {
    if (it.z < 0.4) continue;
    it.draw();
    march(F, "VELL_STAGE", v, { ...set, b: [0, 1, set.b[2], set.b[3]], far: it.z });
  }

  F.cels((P) => {
    crescent(P);
    if (age > 0) {
      shards(P, v, age - 0.12, [face[0], face[1], head * 1.6]);
      burst(P, age - 0.08, III.x, III.y, 16, 520, "#f3e7cf", 23);
      pages(P, t, III.x, III.y - 20, 4, 420, (age - 0.12) * 1.6, 60, 190, 1 - ramp(0.3, 0.6, age), [[nib[0], nib[1], 160], [face[0], face[1], head * 1.8], [face[0], face[1] + head * 2.3, head * 2]]); // no scrap across him
    }
  });
  rain(F, t, {}, age < 0 ? 0.8 : 0.55);
  motes(F, t, age < 0 ? 0.5 : 0.35);
  const falling = Math.sin(Math.PI * ramp(10.4, 10.86, t)), heart = at(v, [0, 1.4, 0]);
  return {
    bloom: age < 0 ? 0.85 : 0.42, vig: 0.6, bars: 0.1 * smooth(11.78, 12.0, t), flash: age >= 2 / 24 - 1e-3 && age < 3 / 24 - 1e-3 ? 0.08 : 0, flashC: [1, 0.85, 0.97],
    zoomBlur: age < 0 ? 0.022 * falling : 0.035 * Math.exp(-(age - 2 / 24) * 16), zoomAt: [heart.x / 1280, 1 - heart.y / 720],
  };
}

// ---- the shots ------------------------------------------------------------------------------------------------------------------
const SHOTS = [
  // the pup on its dock. The evening falls, its own handwriting winds round it, and Vell stands up out of it
  [0, (F, t) => {
    const dark = smooth(0.8, 1.7, t), u = smooth(0.85, 2.2, t), cam = { x: mix(640, PUP[0], u), y: mix(360, PUP[1] - 45, u), zoom: mix(1, 2.6, u) };
    F.sky("PLATE", { t, tex: F.plate(t), a: "#3a1a8c", aa: 0.62 * dark, b: [PUP[0], PUP[1], 0, 0], ...cam });
    shaft(F, t, PUP[0], 250, smooth(1.5, 2.2, t), cam);
    if (t < 1.85) F.sky("NERVE_PUP", { t, tex: F.plate(t), k: 1 - smooth(1.6, 1.85, t), b: [PUP[0], PUP[1], 0, 0], ...cam, blend: "over" });
    F.cels((P) => {
      pages(P, t, PUP[0], 520, 10, 150, (t - 1.2) * 0.8, 9, 150, 1, [[PUP[0], 520, 135]]);
      P.fill(ring(PUP[0], 576, 92, 66), { col: "#1c0d44", col2: "#4a22a0", grad: [PUP[0], 540, PUP[0], 640], soft: 14, a1: smooth(1.55, 1.85, t) });
      cocoon(P, t, PUP[0], 590 - 40 * smooth(1.6, 2.2, t), smooth(1.05, 2.15, t), 0.75 * smooth(1.76, 2.3, t));
      // the judge stands in front of the winding and is dressed in stages: ink shape, coat, linen, head, monocle
      const grow = smooth(1.55, 2.28, twos(t, 24));
      const at = { x: PUP[0] + 4, y: mix(600, 642, grow), h: mix(170, 232, grow) };
      // he rises from a squat, throws the arm up and stands to his height
      if (t >= 1.55) P.with(act(t, { x: at.x, foot: at.y, top: at.y - at.h, snap: 4, coil: 0.05, keys: [[1.55, 0, 0.16, 0], [1.75, -0.05, -0.04, 0], [2.12, 0.05, 0.05, 0]] }), () =>
        V.full(P, { ...at, t, rim: RIM, stage: Math.floor((t - 1.55) / 0.13), aura: 0.5, swing: -grow, fling: grow, expr: "power", written: 4, struck: 0, glint: t > 2.19 ? 1 - (t - 2.19) * 9 : 0 }));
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
        const h = 500 * mix(0.82, 1, up);
        P.with(act(t, { x: 624, foot: 608, top: 608 - h, snap: 4, keys: [[2.3, 0, 0.11, 0], [2.4, -0.07, -0.035, -0.02], [2.72, 0.05, 0.03, 0.02]] }), () =>
          V.full(P, { x: 624, y: 608, h, t: d, rim: RIM, aura: 0.55, swing: mix(0.3, -1, up), fling: up, wind: 2.4, written: 4, struck: 0 }));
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
    // the chin comes up with the lids, then he bends to the glass
    F.cels((P) => P.with(act(t, { x: 640, foot: 520, top: 40, keys: [[3.0, 0, 0.03, 0], [3.42, -0.04, -0.015, 0], [3.85, 0.035, 0.008, 0]] }), () =>
      V.head(P, { t: d, rim: RIM, expr: "power", open, brow: mix(2, -5, ramp(3.3, 3.6, d)), yaw: mix(-0.14, 0.07, smooth(3.35, 3.9, d)), pitch: mix(0.14, 0.02, outBack(ramp(3.3, 3.6, d))), look: [mix(-5, 3, smooth(3.6, 3.95, d)), 0], grin: mix(0.1, 0.55, smooth(3.6, 4.0, d)), glow: 1.1 + 1.8 * ramp(3.3, 3.5, t), glint: Math.max(0, 1 - Math.abs(t - 3.92) * 6), wind: 1.2 })), cam);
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
      // he drops into the seat, lifts the quill and leans out over the bench to judge
      const d = twos(t), raise = outBack(ramp(5.12, 5.4, d));
      P.with((x, y) => [x - 250, y], () => P.with(act(t, { x: 640, foot: 800, top: 105, keys: [[4.15, 0, 0.09, 0], [4.45, -0.04, -0.012, 0], [5.2, 0.085, 0.035, 0], [5.7, 0.05, 0.012, 0]] }), () =>
        V.figure(P, { t: d, rim: RIM, expr: d < 5.25 ? "calm" : "power", yaw: mix(0.26, 0.04, smooth(4.5, 5.3, d)), pitch: mix(0.2, 0.06, smooth(4.6, 5.3, d)), open: d < 4.7 ? 0.35 : undefined, quillGlow: 0.6, written: 4, struck: 0, grin: smooth(5.3, 5.6, d) * 0.6, pose: between([[838, 450], [990, 650], [880, 560], -1.3], [[838, 450], [1050, 540], [985, 390], -1.12], raise) })));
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
    // his head follows each writ as it drops, then settles to read them
    F.cels((P) => P.with(act(t, { x: 318, foot: 900, top: 130, snap: 3, keys: [[5.95, -0.035, 0.02, 0], [6.15, -0.01, -0.008, 0], [6.45, 0.015, 0.015, 0], [6.75, 0.04, -0.008, 0], [7.05, 0.065, 0.012, 0], [7.45, 0.02, 0.04, 0]] }), () => back(P, d, 318, 334, 1.02)), near);
    rain(F, t, near, 0.45);
    motes(F, t, 0.8);
    return { bloom: 0.85, bars: 0.08 };
  }],
  // the first toll: over his shoulder, the arm cocked high, and the stroke that cuts claim I in two
  [7.75, (F, t) => {
    const hit = 8.34, d = twos(t, 24), age = t - hit, wind = outBack(ramp(7.75, 8.0, d)), cut = ramp(hit - 0.17, hit, d), thru = outBack(ramp(hit + 0.08, hit + 0.34, d));
    const cam = { x: 640, y: 360, zoom: mix(1.0, 1.08, ramp(7.75, 9.1, t)) + 0.1 * Math.exp(-Math.max(0, age) * 9) * (age > 0), roll: 0.05 };
    const swing = 0.55 * Math.sin((t - hit) * 7) * Math.exp(-Math.max(0, t - hit) * 2) * (t > hit ? 1 : 0.2);
    sky(F, t, cam, 0.7);
    F.cels((P) => court(P, t, { cx: 360, cy: 240, r: 330 }), { ...cam, zoom: 1.15 });
    F.cels((P) => V.tocsin(P, { x: 715, y: 330, k: 0.42, t, glow: age > 0 ? 2 : 0.8, swing }), cam);
    shock(F, 715, 300, age, cam);
    F.cels((P) => {
      hung(P, t, 1000, 325 + 26 * Math.exp(-Math.max(0, age) * 8) * (age > 0), 1.12, 1, { struck: ramp(hit, hit + 0.1, t), torn: age >= 0 ? age : undefined, lean: age > 0 ? 0.09 * outBack(ramp(hit, hit + 0.3, d)) : 0 });
      const arc = (a, b, c, u) => mix2(mix2(a, b, u), mix2(b, c, u), u);
      // the hold is not dead: the wrist keeps creeping up and back until it breaks
      const creep = smooth(7.95, hit - 0.17, d), cocked = [545 - 30 * creep, 345 - 25 * creep];
      const wrist = (u) => (u > 0 ? arc(cocked, [680, 130], [800, 430], u) : mix2([590, 500], cocked, wind));
      const elbow = (u) => (u > 0 ? arc([600, 535], [690, 470], [665, 560], u) : mix2([580, 660], [600 - 12 * creep, 535 - 8 * creep], wind));
      // then the arm draws back up while he watches the two halves fall
      const draw = smooth(hit + 0.34, 9.1, d), W = mix2(mix2(wrist(cut), [790, 505], thru), [760, 485], draw), E = mix2(mix2(elbow(cut), [645, 605], thru), [620, 600], draw), S = [mix(425, 455, cut) + 20 * thru, mix(670, 690, cut)];
      const ang = mix(mix(mix(3.9, 4.3, wind) + 0.1 * creep, 2.9, cut), 2.8, thru) + 0.06 * draw, g = 1.36;
      const grown = (p) => [W[0] + (p[0] - W[0]) / g, W[1] + (p[1] - W[1]) / g];
      // the back of him the arm grows from: it coils away, then drives after the hand
      P.with(act(t, { x: 90, foot: 900, top: 220, snap: 4, coil: 0.05, keys: [[7.75, 0, 0, 0], [7.9, -0.05, 0.03, 0], [hit - 0.16, 0.05, 0.02, 0], [hit + 0.2, 0.025, 0.05, 0], [hit + 0.42, -0.03, 0.005, 0]] }), () => back(P, d, 190, 432, 0.86, true, age >= 0 && age < 0.08));
      // the smear: the plume stretched along the hand's own overhand arc, joined to the hand
      const from = Math.max(0, cut - mix(0.95, 0.4, ramp(hit - 0.08, hit + 0.04, d)));
      const trail = cut > 0.3 && age < 0.05 ? Array.from({ length: 15 }, (_, i) => { const u = mix(from, cut, i / 14); return [grown(elbow(u)), grown(wrist(u))]; }) : undefined;
      const shrink = ramp(0.08, 0.3, age);
      V.inkSlash(P, age, mix(1010, 972, shrink), 355, -0.64, mix(560, 260, shrink), mix(8, 2, shrink));
      P.with((x, y) => [W[0] + (x - W[0]) * g, W[1] + (y - W[1]) * g, g], () => scaled(P, g, () => V.strokeArm(P, grown(S), grown(E), W, ang, { t: d, rim: RIM, quillGlow: 1, quillK: 0.72, quillEdge: true, trail })));
      burst(P, age, 990, 360, 24, 520, "#f3e7cf", 11);
      pages(P, t, 990, 360, 7, 320, age * 1.6, 40, 260, 1, [[990, 360, 250], [600, 400, 190], [190, 470, 230]]);
    }, cam);
    rain(F, t, cam, 0.5);
    return { bloom: 1.0, neg: age >= 0 && age < 0.08 ? 1 : 0, bars: 0.08, zoomBlur: 0.09 * Math.exp(-Math.max(0, age - 0.08) * 10) * (age > 0.08), zoomAt: [0.76, 0.45] };
  }],
  // the second toll: a dutch frame, the whole body behind the stroke: cocked, whipped through, carried down
  [9.15, (F, t) => {
    const hit = 9.62, d = twos(t), d2 = twos(t, 24), age = t - hit, go = ramp(hit - 0.125, hit, d2), thru = outCubic(ramp(hit, hit + 0.42, d2));
    const gather = outBack(ramp(9.15, 9.36, d2)), creep = ramp(9.36, hit - 0.125, d2);
    const cam = { x: 700 + 20 * (t - 9.15), y: 350, zoom: 1.1 + 0.1 * outCubic(age * 3) * (age > 0), roll: -0.19 };
    sky(F, t, { ...cam, roll: 0 }, 1.0);
    F.cels((P) => court(P, t, { cx: 940, cy: 280, r: 280, ring2: "#b0308c" }), { ...cam, zoom: 1.02 });
    shaft(F, t, 940, 270, 0.7, cam);
    F.cels((P) => hung(P, t, 985, 342, 0.84, 2, { struck: ramp(hit, hit + 0.1, t), torn: age >= 0 ? age : undefined, lean: age > 0 ? -0.1 * outBack(ramp(hit, hit + 0.3, d)) : 0 }), cam);
    const sh = -190, S = [838, 450];
    const COCK = [S, [1035 + 12 * creep, 400 - 14 * creep], [900 - 30 * creep, 220 - 20 * creep], -2.25 - 0.14 * creep], CONTACT = [S, [1070, 545], [1125, 385], -3.65], THROUGH = [S, [1045, 600], [1150, 545], -3.3];
    const stroke = (g) => {
      const whip = Math.sin(Math.PI * g) * (1 - thru), q = between(between(between([S, [1006, 630], [930, 492], -1.3], COCK, gather), CONTACT, g), THROUGH, thru);
      q[2] = [q[2][0] + 50 * whip, q[2][1] - 60 * whip]; q[1] = [q[1][0] + 25 * whip, q[1][1] - 30 * whip];
      return q;
    };
    const pose = stroke(go), from = Math.max(0, go - mix(1, 0.3, ramp(hit - 0.08, hit + 0.08, d2)));
    // the hand's own way here, drawn for the frames it is too fast to see
    const trail = go > 0 && age < 0.1 ? Array.from({ length: 15 }, (_, i) => stroke(mix(from, go, i / 14)).slice(1, 3)) : undefined;
    // the slash runs from the nib through the writ, behind the arm that made it
    F.cels((P) => { V.inkSlash(P, age, 985, 340, -0.64, 620, 13, COBALT); burst(P, age, 985, 342, 18, 420, "#f3e7cf", 23); }, cam);
    F.cels((P) => P.with((x, y) => [x + sh, y], () => {
      P.with(act(t, { x: 640, foot: 800, top: 105, snap: 4, coil: 0.04, keys: [[9.15, -0.03, 0.01, 0], [9.24, -0.12, 0.045, -0.03], [hit - 0.1, 0.14, 0.015, 0.03], [hit + 0.22, 0.09, 0.075, 0.02], [10.05, 0.02, 0.02, 0]] }), () =>
        V.figure(P, { t: d, rim: RIM, expr: "power", brow: -7, open: 0.55, grin: age >= 0 && age < 0.34 ? 0.45 : 0.2, handRim: true,
          yaw: mix(mix(-0.24, 0.32, go), 0.12, thru), roll: mix(mix(-0.1, 0.09, go), 0.03, thru), dx: mix(mix(-34, 22, go), 4, thru), swing: mix(-gather, 1, go), fling: mix(0.25, 0.95, go), struck: age > 0 ? 2 : 1, quillGlow: 1, wind: 2, pose, trail, quillEdge: true, nibStar: d >= 9.41 && d < 9.57 }));
    }), cam);
    shock(F, 985, 342, age, cam, 0.8);
    if (age > 0 && age < 0.45) F.sky("SPEED", { t, a: "#cfe0ff", aa: 0.55 * (1 - age / 0.45), b: [985, 320, 0.45, 0], blend: "over" });
    rain(F, t, { ...cam, roll: 0 }, 0.8);
    motes(F, t, 1);
    return { bloom: 1.05, bars: 0.1 };
  }],
  // the third toll, one move in real space (cast/vell-stage.js): the camera falls past the lip of the cracked Tocsin to the ledge
  // over the rain-wet city, the quill cuts writ III and the bell together, the light runs out over the roofs, and the lens comes
  // round under the bell's mouth to his grin
  [10.35, thirdToll],
  // stillness. The fourth claim, lit, and him looking at it from the side
  [12.05, (F, t) => {
    const a = t - 12.05, slow = 12.05 + a * 0.18, cam = { x: 640, y: 360, zoom: 1.0 + 0.03 * a };
    const face = { x: 318 - 6 * a, y: 292, zoom: 1.16 + 0.06 * a };
    sky(F, slow, cam, 0.35);
    F.cels((P) => court(P, slow, { cx: 370, cy: 320, r: 320 }), { ...cam, zoom: cam.zoom * 1.08 });
    F.sky("MIST", { t: slow, a: "#10083a", aa: 0.9, b: [0, 0, 300, 1], ...cam, blend: "over" });
    shaft(F, slow, 370, 40, 1.1, cam);
    F.cels((P) => hung(P, slow, 250, 372, 0.95, 4, { stands: smooth(12.05, 12.7, t) }), cam);
    F.cels((P) => P.with(act(t, { x: 640, foot: 800, top: 105, breath: 1.8, keys: [[12.05, 0.012, 0.025, 0], [12.55, -0.028, -0.008, 0], [13.05, 0.04, 0.004, 0]] }), () => V.figure(P, { arms: false, fall: 1, t: twos(t), rim: "#cfe0ff", rim2: MAGENTA, expr: "calm", yaw: -0.3, pitch: mix(0.14, 0.02, smooth(12.6, 13.2, twos(t))), look: [-6, 1], grin: smooth(13.0, 13.4, twos(t)), open: 0.66 + 0.34 * smooth(12.9, 13.2, twos(t)), glint: Math.max(0, 1 - Math.abs(t - 13.15) * 5), wind: 0.3 })), face);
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
    F.cels((P) => P.with(heave, () => P.with(act(t, { x: 640, foot: 900, top: 40, snap: 3.5, keys: [[13.45, 0.05, 0.07, 0], [13.56, -0.085, -0.025, 0], [14.05, -0.035, 0.035, 0], [14.35, -0.105, -0.015, 0], [14.8, -0.06, 0.02, 0]] }), () =>
      V.figure(P, { t: d, rim: RIM, expr: "shout", laugh: { jaw, star, swing }, roll: -0.3 * up + 0.025 * (beat % 2 ? 1 : -1), dy, swing: mix(0.2, -0.65, up), fling: mix(0.3, 0.9, up), struck: 3, quillGlow: 1, wind: 2.4 }))), cam);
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
    F.cels((P) => P.with(low(0.00035), () => V.tocsin(P, { x: 900, y: 430, k: 0.84, t, glow: 2, eyes: d < 15.66 ? 1.4 : d < 15.83 ? 0 : d < 16 ? 1.2 : d < 16.08 ? 0 : d < 16.2 ? 0.55 : 0, split: 0.66 + 0.05 * Math.sin(a * 6) * Math.exp(-a * 1.5), swing: 0.5 * Math.sin(a * 6) * Math.exp(-a) })), cam);
    shaft(F, t, 900, 250, 1.0, cam);
    shock(F, 900, 430, a, cam, 1.3);
    F.cels((P) => {
      hung(P, t, 1150, 190, 0.46, 4, { stands: 1 });
      P.with(low(0.0006), () => {
        P.fill([[-80, 668, 1], [240, 690], [470, 708], [700, 690], [1360, 656, 1], [1360, 820, 1], [-80, 820, 1]], { col: "#0c0826", rim: "#8a5cff", rimW: 7, rimDir: [0, -1], ink: "#02010a", inkW: 4, tex: 0.6 });
        const b = d - 15.25, sweep = outCubic(ramp(0, 0.42, b)), turned = (x, y) => [440 + (x - 440) * mix(1, 0.86, sweep) + (712 - y) * 0.1 * sweep, 712 + (y - 712) * (1 + 0.018 * Math.sin(b * 9))];
        const way = (from, to) => [mix(from[0], to[0], sweep) + 14 * Math.sin(b * 6) * sweep, mix(from[1], to[1], sweep) + 18 * Math.sin(b * 7) * sweep];
        P.with(turned, () => P.with(act(t, { x: 440, foot: 712, top: 122, snap: 3.5, keys: [[15.25, 0, 0.065, 0], [15.36, 0.09, 0.01, 0.02], [15.84, -0.085, -0.02, -0.02], [16.2, 0.025, 0.045, 0]] }), () => V.full(P, { x: 440, y: 712, h: 590, t: d, rim: RIM, aura: 0.7, fling: 1, struck: 3, expr: "power", yaw: mix(0.14, 0.5, sweep) - 0.3 * lift, pitch: 0.04 - 0.24 * lift, roll: 0.09 * sweep - 0.16 * lift, open: 1 - 0.6 * lift, wind: 6, grin: 1, flare: sweep * (0.9 + 0.12 * Math.sin(b * 8)),
          pose: [[838, 450], [0, 1].map((i) => mix(way([1040, 340], [1010, 640])[i], [1060, 360][i], lift)), [0, 1].map((i) => mix(way([1180, 190], [1130, 780])[i], [1140, 170][i], lift)), mix(mix(-1.1, 0.72, sweep), -1.15, lift) + 0.09 * Math.sin(b * 9)] })));
      });
      for (const [i, x] of [[0, 190], [1, 1000], [2, 1220]]) { // the three struck claims burn down
        const y = 180 + i * 90 + 240 * a * a, k = 0.4 * (1 - ramp(0.4, 1.3, a));
        if (k > 0.05) { V.decree(P, { x, y, k, n: i + 1, struck: 1, torn: 0.3 + a * 0.5, lean: a * (i - 1.2) * 1.4 }); P.fill(ring(x, y + 60 * k, 130 * k, 200 * k), { col: [2, 0.35, 1.0], add: 1, soft: 60, a1: 0.5, wob: 8 }); }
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
      const folding = act(t, { x: PUP[0] + 4, foot: y, top: y - h, snap: 3.5, coil: 0.08, keys: [[16.6, 0, 0.02, 0], [16.78, 0.06, 0.035, 0.02], [17.02, -0.035, 0.13, 0], [17.3, 0, 0.17, 0]] });
      if (a < 0.78) P.with(folding, () => V.full(P, { x: PUP[0] + 4, y, h, t: d, expr: "calm", swing: mix(-1, 0, smooth(0.05, 0.4, a)), fling: mix(1, 0, smooth(0.05, 0.4, a)), struck: 3, quillGlow: 1 - smooth(0.3, 0.6, a), grin: 0.5, stage: a < 0.42 ? 9 : 3 - Math.floor((a - 0.42) / 0.09), rim: "#ff9ac8", rim2: "#9fe4ff" }));
      else if (a < 0.86) P.with(folding, () => inked(P, { col: [1.9, 1.75, 2.3], ink: "#e8e0ff", inkW: 6 }, () => "#e8e0ff", () => V.full(P, { x: PUP[0] + 4, y, h, t: d, expr: "calm", swing: 0, fling: 0 })));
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
  F.end({ t, ...SHOTS[i][1](F, t), ...strike(F, t, STRIKES) });
}
