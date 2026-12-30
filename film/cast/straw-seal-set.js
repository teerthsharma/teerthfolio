// The sea the letter's film opens onto: a sunny sky of cel cumulus over blue water, the planked deck, the sail, the mast, the rail.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { CORAL, INK, NAVY, rose, SAILW, SUN } from "./straw-seal.js";

// uB: horizon y, sun x, sun y, wipe front (what lies left of it shows). uK: how far the clouds have drifted
const SEASKY = `
float puffs(vec2 p, vec2 c, float s, float sd) {
  vec2 q = (p - c) / s; float d = 1e3;
  for (int i = 0; i < 9; i++) {
    float u = float(i) / 4. - 1., h = hash(vec2(float(i), sd)), m = 1. - u * u;
    vec2 cc = vec2(u * 1.7 + (h - .5) * .24, -m * (.45 + .75 * hash(vec2(sd, float(i)))));
    d = min(d, length(q - cc) - (.34 + .3 * m + .12 * h));
  }
  return (max(d, q.y - .16) + .06 * (fbm(q * 4. + sd) - .5)) * s;
}
void main() {
  vec2 p = sheet(); float H = uB.x, front = uB.w + 90. * (fbm(p * .012 + uT) - .5);
  if (p.x > front) discard;
  float k = clamp((H - p.y) / 620., 0., 1.);
  vec3 c = mix(vec3(.66, .91, 1.), vec3(.20, .60, .96), smoothstep(0., .45, k)); c = mix(c, vec3(.07, .33, .80), smoothstep(.45, 1., k));
  vec2 sd = p - uB.yz; float r = length(sd), a = atan(sd.y, sd.x);
  c = mix(c, vec3(1., .96, .72), .22 * smoothstep(.55, .6, noise(vec2(a * 14. + uT * .15, 3.))) * smoothstep(700., 80., r));
  c += vec3(1., .82, .4) * exp(-r / 130.) * .8; c = mix(c, vec3(1.5, 1.38, 1.05), smoothstep(64., 61., r));
  vec4 cl[5] = vec4[](vec4(150, -40, 150, 1.), vec4(1130, -10, 185, 2.), vec4(470, -2, 74, 3.), vec4(830, 4, 58, 4.), vec4(-130, -170, 96, 5.));
  for (int i = 0; i < 5; i++) {
    float s = cl[i].z; vec2 o = vec2(mod(cl[i].x + uK * (s * .12) + 300., 1900.) - 300., H + cl[i].y);
    float d = puffs(p, o, s, cl[i].w); if (d > 2.5) continue;
    float lit = puffs(p + vec2(.16, .22) * s, o, s, cl[i].w), deep = puffs(p + vec2(.07, .1) * s, o, s, cl[i].w);
    vec3 w = vec3(1., .995, .97);
    w = mix(w, vec3(.77, .84, .98), smoothstep(-1.5, 1.5, lit)); w = mix(w, vec3(.56, .66, .92), smoothstep(-1.5, 1.5, deep) * step(o.y - s * .5, p.y));
    w = mix(w, vec3(.20, .30, .55), smoothstep(-4., -1.5, d));
    c = mix(c, w, smoothstep(1.2, -1.2, d));
  }
  if (p.y > H) {
    float y = p.y - H, z = 120. / (y + 9.); vec2 w = vec2((p.x - 640.) * z * .012, z * 3.2 - uT * 1.1);
    vec3 sea = mix(vec3(.23, .68, .90), vec3(.02, .24, .56), smoothstep(0., 220., y));
    float n = noise(w * vec2(1.4, 2.6)) + .35 * noise(w * vec2(5., 8.));
    sea = mix(sea, vec3(.10, .45, .76), smoothstep(.66, .68, n));
    sea = mix(sea, vec3(.95, 1., 1.), smoothstep(.93, .95, n));
    float glit = smoothstep(150. + y * .7, 0., abs(p.x - uB.y)) * step(.74, noise(vec2((p.x - 640.) * .06, y * .22 - uT * 5.)));
    c = mix(sea, vec3(1.5, 1.3, .8), glit);
    c = mix(c, vec3(.03, .16, .36), smoothstep(2.5, 1., y));
  }
  o = vec4(c, 1);
}`;
// planks running to the horizon uB.x; uB.w as the sky's wipe front; uK: how far the deck has tipped under us
const DECK = `
void main() {
  vec2 p = sheet(); float y = p.y - uB.x - uK * (p.x - 640.), front = uB.w + 90. * (fbm(p * .012 + uT) - .5);
  if (p.x > front || y < 0.) discard;
  float z = 1. / (y + 110.), u = (p.x - 640.) * z * 4.2, id = floor(u), f = fract(u), run = z * 700. + hash(vec2(id, 4.)) * 7.;
  vec3 c = mix(vec3(.80, .50, .24), vec3(.95, .68, .36), hash(vec2(id, 1.)));
  c = mix(c, c * .8, smoothstep(.55, .57, noise(vec2(f * 2.5 + id * 7., run * 9.))));
  c = mix(c, c * 1.18, smoothstep(.12, .1, abs(f - .1)));
  float seam = min(f, 1. - f) / (z * 4.2), joint = min(fract(run), 1. - fract(run)) / (700. * z * z);
  c = mix(c, vec3(.19, .08, .08), max(smoothstep(3.6, 2.2, seam), smoothstep(3.2, 1.8, joint)));
  c = mix(c, c * vec3(.62, .62, .82), smoothstep(80., 0., y));
  c = mix(vec3(.16, .07, .07), c, smoothstep(7., 9., y));
  o = vec4(c, 1);
}`;
const BURST = `
void main() {
  vec2 p = sheet() - vec2(640, 360); float r = length(p), a = atan(p.y, p.x) / 6.2832 + uT * .045;
  vec3 c = mix(uA.rgb, uB.rgb, step(.5, fract(a * 18.)));
  c = mix(c, vec3(1., .97, .8), smoothstep(520., 40., r) * .85);
  vec2 g = fract(mat2(.7, .7, -.7, .7) * p / 17.) - .5; c = mix(c, c * vec3(.86, .66, .6), step(length(g), smoothstep(300., 760., r) * .46));
  o = vec4(c, 1);
}`;
const SNOWFIELD = `
void main() {
  vec2 p = sheet();
  float n = fbm(p * .0045 + vec2(0, uT * .02)), m = fbm(p * .012 + 9.);
  vec3 c = mix(vec3(.93, .91, .98), vec3(1., .97, .96), smoothstep(.4, .6, n));
  c = mix(c, vec3(.78, .81, .97), smoothstep(.55, .75, m) * .55);
  vec2 q = p / 46., i = floor(q); vec2 d = fract(q) - .5 - (hash2(i) - .5) * .7;
  float tw = max(0., sin(uT * 7. + hash(i) * 40.)) * step(.86, hash(i + 3.));
  c += tw * smoothstep(.22, 0., abs(d.x) * 6. + abs(d.y) * .6) + tw * smoothstep(.22, 0., abs(d.y) * 6. + abs(d.x) * .6);
  o = vec4(c, 1);
}`;
export const load = (F) => { F.shader("SS_SEA", SEASKY); F.shader("SS_DECK", DECK); F.shader("SS_BURST", BURST); F.shader("SS_SNOW", SNOWFIELD); };

export const sea = (F, t, { h = 470, sun = [1000, 130], front = 4000, cam, drift = t * 14 } = {}) => F.sky("SS_SEA", { t, b: [h, sun[0], sun[1], front], k: drift, blend: front < 4000 ? "over" : null, ...cam });
export const deck = (F, t, { h = 470, tip = 0, front = 4000, cam } = {}) => F.sky("SS_DECK", { t, b: [h, 0, 0, front], k: tip, blend: "over", ...cam });
export const burstSky = (F, t, a, b) => F.sky("SS_BURST", { t, a, b: [...b, 1] });
export const snowfield = (F, t, cam) => F.sky("SS_SNOW", { t, ...cam });

const WOOD = { col: "#c8823e", col2: "#8c5026", ink: INK, inkW: 6, tex: 0.3 };
const post = (P, x, y0, y1, w0, w1 = w0) => {
  const q = [[x - w0, y0, 1], [x + w0, y0, 1], [x + w1, y1, 1], [x - w1, y1, 1]];
  P.fill(q, { ...WOOD, grad: [x - w0, y0, x + w0, y0], hard: 0.55, rim: "#ffd08a", rimW: w0 * 0.3, rimDir: [-1, 0] });
  for (let i = 0; i < 12; i++) { const u = hash(i + x) * 1.6 - 0.8, v = y0 + (y1 - y0) * hash(i * 3 + x), L = 40 + 90 * hash(i * 7); P.line([[x + u * w0, v], [x + u * w0 + 4, v + L * 0.5], [x + u * w0 - 2, v + L]], [0, 4, 0], "#6a3818", { clip: q }); }
  return q;
};
const rope = (P, pts, w = 9) => { P.line(pts, pts.map(() => w + 6), INK); P.line(pts, pts.map(() => w), "#e8cb8c"); P.line(pts, pts.map(() => w * 0.3), "#a87c44"); };

// fill 0 furled .. 1 full of wind (more on the snap)
export function sail(P, { t = 0, fill = 1 } = {}) {
  const f = Math.max(0.06, fill), sw = 8 * Math.sin(t * 5);
  post(P, 640, -200, 900, 26, 34);
  for (const s of [-1, 1]) { rope(P, [[640, -60], [640 + s * 420, 420], [640 + s * 640, 800]], 7); }
  const yb = mix(130, 600, Math.min(1, f));
  const cloth = [[196, 92, 1], [420, 108], [640, 100], [860, 108], [1084, 92, 1], [1100 + 70 * f, mix(100, 300, f)], [1076 + 26 * f + sw, yb, 1], [860, yb - 60 * f + sw * 0.5], [640, yb - 30 * f - sw], [420, yb - 60 * f - sw * 0.5], [204 - 26 * f + sw, yb, 1], [180 - 70 * f, mix(100, 300, f)]];
  P.fill(cloth, { col: SAILW.lit, col2: SAILW.base, grad: [400, 130, 820, yb], hard: 0.6, ink: INK, inkW: 7, shade: "#a9b6dc", shadeW: 60, rim: "#fff3c0", rimW: 16, rimDir: [-0.7, -0.7] });
  const on = { clip: cloth };
  P.fill([[180, 90], [1100, 90], [1080, 148], [640, 170], [200, 148]], { ...on, col: "#a9b6dc", a1: 0.8 });
  for (const x of [360, 500, 780, 920]) P.line([[x, 100], [x + (x - 640) * 0.18 * f, mix(120, 320, f)], [x + (x - 640) * 0.06, yb]], [2, 5, 2], "#8d9ac6", on);
  for (const s of [-1, 1]) P.fill([[640 + s * 470, 110], [640 + s * 560, mix(110, 300, f)], [640 + s * 430, yb], [640 + s * 340, yb - 60], [640 + s * 440, mix(110, 290, f)]], { ...on, col: "#b4c0e2", a1: 0.75 });
  if (f > 0.5) {
    const k = Math.min(1.1, f), y = mix(110, 318, k);
    P.fill(oval(640, y, 168 * k, 150 * k, 30), { ...on, col: SUN.lit, col2: SUN.base, grad: [560, y - 100, 720, y + 120], hard: 0.55, ink: INK, inkW: 6 });
    P.line([...oval(640, y, 132 * k, 118 * k, 30), [640 + 132 * k, y]], [6, 6], "#fff6d0", { ...on, wob: 0 });
    rose(P, 640, y, 118 * k, { col: CORAL.lit, back: NAVY.base, eye: SUN.lit });
  }
  P.line([[150, 88], [640, 100], [1130, 88]], [36, 40, 36], INK); P.line([[156, 88], [640, 100], [1124, 88]], [24, 28, 24], "#a4622e"); P.line([[170, 80], [640, 90], [1110, 80]], [3, 7, 3], "#ffd08a");
  for (const x of [230, 420, 860, 1050]) rope(P, [[x - 10, 84], [x + 4, 108], [x + 16, 82]], 6);
  for (const x of [196, 1084]) P.fill(oval(x + (x < 640 ? -50 : 50), 90, 22, 22, 14), { col: SUN.base, ink: INK, inkW: 6 });
}

export function mast(P) {
  post(P, 640, -100, 830, 372, 392);
  for (const y of [-6, 728]) for (let i = 0; i < 3; i++) rope(P, [[252, y + i * 24 - 8], [640, y + i * 24 + 20], [1028, y + i * 24 - 8]], 18);
}

export function rail(P, { t = 0, y = 590 } = {}) {
  for (let i = -1; i < 8; i++) { const x = 40 + i * 205; post(P, x + 60, y + 20, 900, 26, 36); }
  const beam = [[-90, y - 4, 1], [640, y + 16], [1370, y - 4, 1], [1370, y + 46, 1], [640, y + 70], [-90, y + 46, 1]];
  P.fill(beam, { ...WOOD, col: "#d99248", grad: [640, y, 640, y + 70], hard: 0.55, rim: "#ffe0a0", rimW: 14, rimDir: [0, -1] });
  P.line([[-80, y + 24], [640, y + 44], [1360, y + 24]], [3, 4, 3], "#6a3818", { clip: beam });
  const sw = 5 * Math.sin(t * 3);
  for (let i = 0; i < 4; i++) P.line([...oval(1085 + sw, y + 92 + i * 17, 66 - i * 5, 30, 20), [1151 - i * 5 + sw, y + 92 + i * 17]], [17, 17], i % 2 ? "#d9b677" : "#e8cb8c");
  rope(P, [[1030, y + 40], [1010, y + 110], [1060, y + 150]], 14);
}

export function spray(P, t, { x = 640, y = 760, n = 46, k = 1, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = (hash(i + seed) + t * (0.55 + 0.35 * hash(i + seed + 7))) % 1, dir = hash(i + seed + 3) * 2 - 1;
    const X = x + dir * (180 + 520 * u) * k, Y = y - (520 * u - 560 * u * u) * k * (0.5 + hash(i + seed + 11)), r = (4 + 13 * hash(i + seed + 5) ** 2) * (1 - u) * k;
    if (r < 1) continue;
    const a = Math.atan2(-(520 - 1120 * u), dir * 520), c = Math.cos(a), s = Math.sin(a);
    P.fill([[X + c * r * 2.4, Y + s * r * 2.4, 1], [X - s * r * 0.8, Y + c * r * 0.8], [X - c * r, Y - s * r], [X + s * r * 0.8, Y - c * r * 0.8]], { col: "#ffffff", col2: "#bfe6ff", grad: [X, Y - r, X, Y + r], ink: "#2a64a8", inkW: Math.min(3, r * 0.3), wob: 0 });
  }
}
export function gusts(P, t, { k = 1, n = 18, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = (hash(i + seed) + t * (1.5 + hash(i + seed + 2))) % 1, y = 720 * hash(i + seed + 9), x = -500 + 2200 * u, L = 180 + 340 * hash(i + seed + 4);
    P.line([[x - L, y + 12], [x - L * 0.4, y - 8], [x, y], [x + 26, y - 20], [x + 4, y - 30]], [0, 10 * k, 7 * k, 3 * k, 0], "#ffffff", { a1: 0.85 * k, wob: 0 });
  }
}
