// The Tidelight Regent. The pup sinks into a drowned palace and takes its throne; one finger lifts, the light of the sea bends to one
// cusp of a curve, the false city of bright cells slides apart along it, and only the true lights stand where they stood.
import * as S from "../cast/regent.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

export const dur = 18;
export const fps = 24;
const PUP = [633, 575]; // the pup in the plates
const INK = S.INK, G = S.GOLD, C = S.CORAL, M = S.MANE;
// from 12.18 each slab jolts the frame as it lets go
const HITS = [[2.25, 14], [5.75, 7], [11.8, 30, 0.22], [12.05, 20, 0.12], [12.18, 20, 0.12], [12.32, 20, 0.12], [12.42, 20, 0.12], [12.55, 20, 0.12], [12.7, 28, 0.2], [13.17, 12, 0.2], [15.9, 10]];
const FULL = [[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]];

// ---- painted air
const PALACE = `
void main() {
  vec2 p = sheet(), L = uB.xy, d = p - L; float r = length(d * vec2(.7, 1.)), a = atan(d.x, d.y);
  vec2 q = p * vec2(.008, .017) + 2.2 * vec2(fbm(p * .004 + uT * .12), fbm(p * .004 + 9. - uT * .1));
  float net = pow(1. - abs(noise(q * 1.7 + uT * .2) - noise(q * 1.7 + vec2(7, 3) - uT * .17)), 15.);
  float rays = .65 * smoothstep(.52, .8, noise(vec2(a * 13. + uT * .1, uT * .22))) + .4 * smoothstep(.55, .85, noise(vec2(a * 34. - uT * .2, 5.)));
  rays *= exp(-r / 430.) * smoothstep(-40., 220., d.y);
  vec3 c = vec3(.006, .002, .005) + vec3(.035, .006, .014) * exp(-r / 420.);
  c += uK * (vec3(.62, .38, .1) * rays * .7 + vec3(.85, .62, .24) * net * exp(-r / 250.) + vec3(.45, .28, .07) * exp(-r / 180.) + vec3(.9, .8, .6) * exp(-r / 60.));
  c += vec3(.16, .018, .035) * uB.w * smoothstep(560., 0., length((p - vec2(640, 800)) * vec2(.45, 1.7))) * (.7 + .5 * fbm(p * .012 - uT * .15));
  for (int i = 0; i < 3; i++) {
    float s = 38. + 34. * float(i); vec2 m = p + vec2(14. * sin(uT * .7 + float(i)), uT * (9. + 11. * float(i)));
    vec2 id = floor(m / s), h = hash2(id + float(i) * 31.); if (h.x > .2) continue;
    float e = length((m / s - id - .5 - (h - .5) * .6) * s), z = .8 + .8 * float(i) * h.y;
    c += vec3(.9, .68, .45) * smoothstep(z + .8, z * .3, e) * (.18 + .5 * uK * exp(-r / 600.));
  }
  o = vec4(c * (.82 + .36 * fbm9(p * vec2(.012, .034))), 1);
}`;
// the island flooding from the sky down with black water and gold light
const SINK = `
uniform sampler2D uTex;
float cap(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)) - r; }
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720);
  float n = fbm(p * .006 + vec2(0, uT * .5));
  float e = min(min(length(p - vec2(644, 534)) - 46.5, cap(p, vec2(652, 553), vec2(671, 562), 26.5)), min(cap(p, vec2(612, 566), vec2(567, 573), 6.5), cap(p, vec2(674, 584), vec2(694, 612), 10.)));
  float keep = smoothstep(1.5, 0., e) * (1. - uB.z);
  uv += uK * .007 * (1. - smoothstep(14., 2., e)) * vec2(sin(p.y * .045 + uT * 7.), cos(p.x * .035 + uT * 5.));
  vec3 c = texture(uTex, vec2(uv.x, 1. - uv.y)).rgb; float l = dot(c, vec3(.3, .59, .11));
  float front = uK * 2.1 - (p.y / 720. + .55 * n) - keep * 4.;
  float w = smoothstep(0., .04, front);
  vec2 q = p * .01 + 2. * vec2(fbm(p * .004 + uT * .2), fbm(p * .004 - uT * .2));
  float net = pow(1. - abs(noise(q * 2.) - noise(q * 2.7 + 4.)), 14.);
  vec3 sea = mix(vec3(.02, .004, .012), vec3(.3, .07, .06), l * l * .7) + vec3(.9, .6, .18) * net * (.25 + .6 * smoothstep(720., 0., p.y));
  sea += vec3(1.3, .8, .28) * smoothstep(7., 0., e) * step(0., e) * uK;
  float R = length((p - uB.xy) * vec2(1., 1.35)) + 52. * fbm(p * .012 + uT);
  sea += vec3(1.1, .72, .24) * pow(.5 + .5 * cos(R * .075 + uT * 11.), 18.) * smoothstep(60., 130., R) * smoothstep(620., 130., R);
  vec3 col = mix(c, sea, w) + vec3(1.3, 1.05, .6) * smoothstep(.05, 0., abs(front)) * step(.001, uK);
  o = vec4(col, 1);
}`;

// the plate with the pup painted out: the bench carried across from its clear end, the sand from just beside
const CLEAN = `
uniform sampler2D uTex;
vec3 at(vec2 p) { return texture(uTex, vec2(p.x / 1280., 1. - p.y / 720.)).rgb; }
void main() {
  vec2 p = sheet(), d = abs(p - vec2(638, 572)) - vec2(82, 70);
  vec3 fill = p.y < 560. ? at(vec2(557. + 2. * fract(p.x * .5), p.y)) : at(vec2(p.x - 172., p.y));
  o = vec4(mix(at(p), fill, smoothstep(5., -5., max(d.x, d.y))), 1);
}`;

// ---- the palace, seen from its floor: everything upright leans to one point far above
const VP = [660, -520];
const up = (x, y, k) => [x + (VP[0] - x) * k, y + (VP[1] - y) * k];
const STONE = [
  { a: "#2c1218", b: "#0c0306", rim: "#c98a3a", ink: 3 },
  { a: "#1c0910", b: "#070206", rim: G.base, ink: 4.5 },
  { a: "#160810", b: "#060205", rim: G.lit, ink: 6 },
];
function column(P, x, yb, w, h, tier, o = {}) {
  const s = STONE[tier], side = x < VP[0] ? 1 : -1; // the face toward the light
  const l = up(x - w / 2, yb, h), r = up(x + w / 2, yb, h);
  const top = o.broken ? [[...l, 1], [mix(l[0], r[0], 0.25), l[1] - w * 0.3, 1], [mix(l[0], r[0], 0.45), l[1] + w * 0.15, 1], [mix(l[0], r[0], 0.7), l[1] - w * 0.5, 1], [...r, 1]] : [[...l, 1], [...r, 1]];
  const q = [[x - w / 2, yb, 1], ...top, [x + w / 2, yb, 1]];
  P.fill(q, { col: s.a, col2: s.b, grad: [x + side * w * 0.3, yb, x - side * w * 0.2, yb], hard: 0.95, ink: INK, inkW: s.ink, tex: 0.5, rim: s.rim, rimW: 3 + w * 0.05, rimDir: [side * 0.95, -0.3], step: 40 });
  for (const f of [-0.24, 0.04, 0.3]) P.line([[x + f * w, yb - 8], up(x + f * w, yb - 8, h * 0.96)], [w * 0.07, w * 0.025], f * side > 0.1 ? s.rim : INK, { a1: f * side > 0.1 ? 0.5 : 0.9, step: 40 });
  for (const [k, W] of o.broken ? [[0.02, 1.4]] : [[0.02, 1.4], [h - 0.03, 1.35], [h, 1.6]]) {
    const a = up(x - (w * W) / 2, yb, k), b = up(x + (w * W) / 2, yb, k), t = w * 0.13 * (1 - k);
    P.fill([[a[0], a[1], 1], [b[0], b[1], 1], [b[0] - t * 0.5, b[1] - t * 2, 1], [a[0] + t * 0.5, a[1] - t * 2, 1]], { col: s.a, col2: s.b, grad: [x + side * w, yb, x, yb], hard: 0.95, ink: INK, inkW: s.ink, rim: s.rim, rimW: 3 + w * 0.04, rimDir: [side * 0.5, -0.85], step: 40 });
  }
}
function arch(P, x0, x1, y, h, tier) {
  const s = STONE[tier], m = (x0 + x1) / 2, pts = [[x0, y], [mix(x0, m, 0.25), y - h * 0.7], [m, y - h, 1], [mix(m, x1, 0.75), y - h * 0.7], [x1, y]];
  P.line(pts, [30 - tier * 2, 20, 30 - tier * 2], INK, { step: 20 });
  P.line(pts, [24 - tier * 2, 14, 24 - tier * 2], s.a, { step: 20 });
  P.line(pts.map(([a, b, c]) => [a, b + 5, c]), [3, 3, 3], s.rim, { a1: 0.6, step: 20 });
}
function bubbles(P, t, n, seed, k = 1) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), y = 760 - ((t * (26 + 50 * h) + 900 * hash(i + seed + 7)) % 860), x = 1280 * hash(i + seed + 3) + 9 * Math.sin(t * 2 + i), r = (2 + 7 * h * h * h) * k;
    P.line(Array.from({ length: 9 }, (_, j) => [x + r * Math.cos(j * 0.785), y + r * Math.sin(j * 0.785)]), [1.6, 1.6], G.lit, { a1: 0.55, step: 20 });
    P.fill([[x - r * 0.5, y - r * 0.2], [x - r * 0.2, y - r * 0.55], [x - r * 0.1, y - r * 0.2]], { col: "#fff7e6", step: 20 });
  }
}
// a stepped block under a shaft, so that it stands on something
function plinth(P, x, y, w, tier) {
  const s = STONE[tier];
  for (const [W, a, b] of [[1.25, -14, 4], [1.6, 2, 20]]) P.fill([[x - (w * W) / 2, y + a, 1], [x + (w * W) / 2, y + a, 1], [x + (w * W) / 2 + 4, y + b, 1], [x - (w * W) / 2 - 4, y + b, 1]], { col: s.a, col2: s.b, grad: [x - w / 2, y, x + w / 2, y], hard: 0.95, ink: INK, inkW: s.ink, rim: s.rim, rimW: 4, rimDir: [0, -1], step: 40 });
}
function floor(P) {
  P.fill([[-700, 496, 1], [1980, 496, 1], [1980, 1700, 1], [-700, 1700, 1]], { col: "#1c0b12", col2: "#040104", grad: [640, 500, 640, 760], hard: 0.4, tex: 0.6, step: 40 });
  P.line([[-700, 497], [640, 497], [1980, 497]], [3, 3, 3], G.dark, { step: 40 });
  for (let i = -10; i <= 10; i++) P.line([[640 + i * 80, 498], up(640 + i * 80, 498, -0.9)], [1, 4], G.dark, { a1: 0.5, step: 40 });
  for (const y of [520, 556, 610, 690, 800]) P.line([[-700, y], [640, y], [1980, y]], [2.5, 2.5, 2.5], G.dark, { a1: 0.4, step: 40 });
}
function mound(P, x, y, w) {
  P.fill([[x - w, y + 16, 1], [x - w * 0.6, y - 20], [x - w * 0.1, y - 30, 1], [x + w * 0.5, y - 14], [x + w, y + 16, 1]], { col: "#2a1019", col2: "#0a0307", grad: [x, y - 20, x, y + 12], hard: 0.8, ink: INK, inkW: 4, rim: G.base, rimW: 5, rimDir: [0, -1], step: 30 });
}
// colonnades only; near = false leaves out the two dark foreground shafts
function hall(P, t, near = true) {
  floor(P);
  for (const x of [300, 420, 520, 800, 900, 1010]) {
    const end = x === 300 || x === 1010;
    column(P, x, 500, 40, end ? 0.3 : 0.4, 0, { broken: end }); plinth(P, x, 500, 40, 0);
  }
  for (const [a, b] of [[420, 520], [800, 900]]) { const [x0, y0] = up(a, 500, 0.4), [x1] = up(b, 500, 0.4); arch(P, x0, x1, y0 - 9, 62, 0); }
  for (const [x, w] of [[150, 84], [1130, 84], [300, 58], [990, 58]]) { column(P, x, 640, w, w > 60 ? 0.52 : 0.4, 1, { broken: x === 990 }); plinth(P, x, 640, w, 1); }
  for (const [x, a, s] of [[215, -1.0, 3], [1062, -2.1, 11]]) { S.coral(P, x, 634, a, 96, 22, { t, seed: s, col: C.dark, lit: C.base, depth: 1 }); mound(P, x, 640, 56); }
  if (near) for (const [x, w, h] of [[-10, 170, 0.34], [1290, 160, 0.44]]) {
    column(P, x, 790, w, h, 2, { broken: true });
    for (let k = 0.06; k < h; k += 0.07) { const a = up(x - w * 0.52, 790, k), b = up(x + w * 0.52, 790, k); P.line([a, [(a[0] + b[0]) / 2, a[1] + 14], b], [9, 14, 9], INK, { step: 40 }); P.line([a, [(a[0] + b[0]) / 2, a[1] + 14], b], [3, 6, 3], G.base, { step: 40 }); }
    const [cx, cy_] = up(x, 790, h);
    S.coral(P, cx, cy_ + 20, -1.57 + (x < 640 ? 0.45 : -0.45), 120, 30, { t, seed: x < 640 ? 8 : 13, depth: 1, col: C.dark, lit: C.base });
  }
}
// a balustraded terrace across the hall, lamps at its ends, and the stair down from it
function terrace(P, y) {
  P.fill([[-300, y, 1], [1580, y, 1], [1580, 1000, 1], [-300, 1000, 1]], { col: "#31121b", col2: "#080206", grad: [640, y, 640, y + 120], hard: 0.5, ink: INK, inkW: 5, tex: 0.5, step: 40 });
  for (let x = -20; x <= 1320; x += 46) if (Math.abs(x - 640) > 210) P.line([[x, y - 2], [x, y - 30]], [11, 6], "#4a2028", { step: 40 });
  for (const [a, b] of [[-300, 432], [848, 1580]]) { P.line([[a, y - 32], [b, y - 32]], [9, 9], INK, { step: 40 }); P.line([[a, y - 33], [b, y - 33]], [4, 4], G.base, { step: 40 }); }
  P.line([[-300, y + 3], [640, y + 3], [1580, y + 3]], [5, 5, 5], G.base, { step: 40 });
  stair(P, y);
  for (const x of [180, 432, 848, 1100]) { P.fill([[x - 13, y, 1], [x - 8, y - 62, 1], [x + 8, y - 62, 1], [x + 13, y, 1]], { col: "#4a2028", ink: INK, inkW: 4, rim: G.base, rimW: 4, rimDir: [-0.6, -0.6], step: 30 }); S.glint(P, x, y - 74, 13); }
}
// black closing in from the sides, and the one shaft of gold over the throne
function dark(P) {
  for (const x of [-60, 1340]) P.fill([[x - 260, -300, 1], [x + 260, -300, 1], [x + 260, 1000, 1], [x - 260, 1000, 1]], { col: "#030103", a1: 0.8, soft: 130, step: 60 });
}
function shaft(P, x, y, k) {
  for (const [w, col, a1] of [[150, [1.0, 0.62, 0.16], 0.3], [70, [1.3, 0.95, 0.4], 0.3]]) P.fill([[x - w * 0.45, -340, 1], [x + w * 0.45, -340, 1], [x + w * 1.3, y, 1], [x - w * 1.3, y, 1]], { col, add: 1, soft: 46, a1: a1 * k, step: 60, wob: 0 });
}
// the stair up to the throne
function stair(P, top = 468) {
  for (let i = 0; i < 9; i++) {
    const k = i / 8, y = mix(top, 735, k * k * 0.55 + k * 0.45), y2 = mix(top, 735, ((i + 1) / 8) ** 2 * 0.55 + ((i + 1) / 8) * 0.45), w = mix(150, 560, k), w2 = mix(150, 560, (i + 1) / 8);
    P.fill([[640 - w, y, 1], [640 + w, y, 1], [640 + w2, y2 + 3, 1], [640 - w2, y2 + 3, 1]], { col: "#3a151d", col2: "#10040a", grad: [640, y, 640, y2], hard: 0.6, ink: INK, inkW: 3, tex: 0.5, step: 40 });
    P.line([[640 - w, y + 2], [640, y + 2], [640 + w, y + 2]], [1, 3.4 + 2 * k, 1], i % 3 ? G.base : G.lit, { step: 40 });
    P.fill([[640 - w * 0.16, y + 3, 1], [640 + w * 0.16, y + 3, 1], [640 + w2 * 0.16, y2 + 3, 1], [640 - w2 * 0.16, y2 + 3, 1]], { col: C.dark, col2: C.deep, grad: [640, y, 640, y2], hard: 0.7, a1: 0.9, step: 40 });
  }
}

// ---- the proof: a false city of confident cells. CUSP is where the light first stands, over the roofs; CUT is where it passes through them
const cy = (x) => 190 + 3.6 * Math.abs(x - 700) ** (2 / 3);
const cutY = (x) => 400 + 1.6 * Math.abs(x - 700) ** (2 / 3);
const XS = [-160, 40, 220, 380, 500, 590, 650, 690, 700, 710, 750, 810, 900, 1020, 1180, 1360, 1460];
const along = (f) => XS.map((x) => (x === 700 ? [x, f(x), 1] : [x, f(x)]));
const CUSP = along(cy), CUT = along(cutY);
const ABOVE = [[-300, -600, 1], [1580, -600, 1], [1460, cutY(1460), 1], ...CUT.slice(0, -1).reverse(), [-300, cutY(-160), 1]];
const BELOW = [[-300, cutY(-160), 1], ...CUT, [1580, cutY(1460), 1], [1580, 1000, 1], [-300, 1000, 1]];
// [centre x, width, top, crown]
const TOWERS = [[40, 120, 400, 1], [150, 92, 318, 0], [258, 130, 450, 2], [372, 100, 336, 1], [486, 128, 396, 0], [604, 104, 300, 2], [722, 140, 352, 1], [850, 96, 310, 0], [962, 134, 430, 2], [1080, 100, 296, 1], [1192, 124, 404, 0], [1290, 90, 340, 2]];
const BASE = 668;
// the towers break and slide as five great slabs
const SLAB = [0, 0, 1, 1, 1, 2, 2, 3, 3, 3, 4, 4], SLAB_X = [95, 372, 663, 962, 1241];
// the few cells that hold: [x, y], each inside one of the towers
const TRUE_AT = [[150, 340], [372, 408], [604, 288], [850, 384], [1080, 312]];
// each tower lights its windows its own way: [column pitch, row pitch, width, height]
const PAT = [[30, 44, 0.9, 0.9], [34, 78, 0.55, 1.9], [24, 40, 0.8, 0.8], [46, 56, 1.5, 0.65]];
const CELLS = TOWERS.flatMap(([x, w, top], i) => {
  const kind = [0, 1, 3, 2, 0, 1, 2, 3, 0, 1, 3, 2][i], [dx, dy, kx, ky] = PAT[kind], cols = Math.max(1, Math.floor((w - 24) / dx)), out = [];
  for (let r = 0; top + 34 + r * dy < BASE - 24; r++) for (let c = 0; c < cols; c++) {
    const X = x + (c - (cols - 1) / 2) * dx, Y = top + 34 + r * dy + (kind === 3 && c % 2 ? 14 : 0), id = i * 97 + r * 11 + c;
    if ((kind === 2 && r % 3 === 2) || hash(id + 3) > 0.86 || TRUE_AT.some(([a, b]) => Math.abs(a - X) < 30 && Math.abs(b - Y) < 46)) continue;
    out.push({ x: X, y: Y, kx, ky, i, id });
  }
  return out;
});
const HAZED = { col: "#4a2220", col2: "#241012", inkW: 3.5, rimW: 4 };
function tower(P, [x, w, top, crown], o) {
  const l = x - w / 2, r = x + w / 2;
  const head = crown === 0 ? [[l, top, 1], [l + w * 0.2, top - 16, 1], [x, top - 66, 1], [r - w * 0.2, top - 16, 1], [r, top, 1]] : crown === 1 ? [[l, top, 1], [l, top - 24, 1], [l + w * 0.24, top - 24, 1], [l + w * 0.24, top - 8, 1], [x - 9, top - 8, 1], [x, top - 86, 1], [x + 9, top - 8, 1], [r - w * 0.24, top - 8, 1], [r - w * 0.24, top - 24, 1], [r, top - 24, 1], [r, top, 1]] : [[l, top, 1], [l + w * 0.14, top - 34], [x, top - 52], [r - w * 0.14, top - 34], [r, top, 1]];
  const q = [[l, BASE + 90, 1], ...head, [r, BASE + 90, 1]];
  P.fill(q, { col: "#2a101a", col2: "#10050b", grad: [x - 4, 0, x + 4, 0], hard: 0.9, ink: INK, inkW: 5, tex: 0.3, rim: G.base, rimW: 6, rimDir: [-0.7, -0.7], step: 30, ...o });
  P.line([[l + 6, top + 6], [r - 6, top + 6]], [5, 5], G.base, o);
  P.line([[l + 7, top + 14], [l + 7, BASE]], [3, 0], C.dark, { step: 40, ...o });
  // dark toward the drowned street
  P.fill([[l + 14, top + 190, 1], [r - 14, top + 190, 1], [r - 14, BASE + 130, 1], [l + 14, BASE + 130, 1]], { col: "#040103", a1: 0.85, soft: 60, step: 40, ...o });
  for (const k of crown === 1 ? [70, 170] : [110]) {
    P.line([[l - 8, top + k], [x, top + k], [r + 8, top + k]], [9, 9], INK, { step: 40, ...o }); P.line([[l - 7, top + k - 1], [r + 7, top + k - 1]], [3.5, 3.5], G.dark, { step: 40, ...o });
  }
  const fy = top - [66, 86, 52][crown];
  P.line([[x, fy + 4], [x, fy - 26]], [5, 1.5], G.lit, { step: 40, ...o });
  P.fill(S_ring(x, fy - 8, 6), { col: "#fff1d8", ink: INK, inkW: 2, step: 40, ...o });
}
// two ranks of hazed spires behind, each dimmer and warmer the farther it stands
function farCity(P, far, mid) {
  for (const [n, top0, rise, w0, col, col2, o, seed] of [[17, 190, 210, 14, "#4c281c", "#20100c", far, 0], [15, 300, 130, 30, "#40161f", "#16070b", mid, 200]]) {
    if (o <= 0) continue;
    for (let i = 0; i < n; i++) {
      // spires, domes and battlements of very unlike heights, or the rank reads as a fence
      const x = -60 + (i * 1400) / n + 60 * (hash(i + seed) - 0.5), top = top0 + rise * hash(i + seed + 50) ** 0.6, w = w0 + 26 * hash(i + seed + 70), kind = Math.floor(3 * hash(i + seed + 2));
      const head = kind === 0 ? [[x - w * 0.6, top, 1], [x, top - 50 - 50 * hash(i + seed + 4), 1], [x + w * 0.6, top, 1]] : kind === 1 ? [[x - w, top, 1], [x - w * 0.7, top - 28], [x, top - 46], [x + w * 0.7, top - 28], [x + w, top, 1]] : [[x - w, top - 18, 1], [x - w * 0.4, top - 18, 1], [x - w * 0.4, top - 4, 1], [x + w * 0.4, top - 4, 1], [x + w * 0.4, top - 18, 1], [x + w, top - 18, 1]];
      P.fill([[x - w, BASE, 1], [x - w, top, 1], ...head, [x + w, top, 1], [x + w, BASE, 1]], { col, col2, grad: [x, top - 20, x, top + 260], hard: 0.3, step: 40, a1: o });
      if (seed) for (let y = top + 16; y < top + 110; y += 30) P.line([[x - 3, y], [x - 3, y + 7]], [2.5, 2.5], G.dark, { step: 40, a1: o });
    }
    P.fill([[-300, 420, 1], [1580, 420, 1], [1580, 700, 1], [-300, 700, 1]], { col: "#7a4416", a1: 0.1 * o, soft: 90, step: 80 });
  }
}
// the palace's own broken shafts, near the eye
function nearStone(P) {
  for (const [a, b, top] of [[-90, 72, 250], [1215, 1380, 330]]) {
    const w = b - a;
    P.fill([[a, 900, 1], [a, top, 1], [a + w * 0.3, top + 34, 1], [a + w * 0.55, top - 26, 1], [a + w * 0.75, top + 12, 1], [b, top - 8, 1], [b, 900, 1]], { col: "#14060b", col2: "#040103", grad: [a, top, a, 800], hard: 0.6, ink: INK, inkW: 7, tex: 0.6, rim: G.base, rimW: 9, rimDir: [a < 640 ? 0.9 : -0.9, -0.4], step: 40 });
    for (let y = top + 90; y < 760; y += 130) { P.line([[a, y], [(a + b) / 2, y + 12], [b, y]], [12, 16, 12], INK, { step: 40 }); P.line([[a, y], [(a + b) / 2, y + 12], [b, y]], [3, 6, 3], G.dark, { step: 40 }); }
  }
}
const cellShape = (x, y, kx, ky = kx) => [[x - 8 * kx, y - 8 * ky, 1], [x, y - 14 * ky], [x + 8 * kx, y - 8 * ky, 1], [x + 8 * kx, y + 13 * ky, 1], [x - 8 * kx, y + 13 * ky, 1]];
const LIT = [1.55, 1.22, 0.68], TRUE = [2.1, 1.85, 1.3], DEAD = [0.3, 0.07, 0.1];
function cell(P, c, x, y, col, o = {}) {
  P.fill(cellShape(x, y, c.kx, c.ky), { col, step: 40, wob: 0.3, ink: INK, inkW: 2.5, ...o });
  P.line([[x, y - 12 * c.ky], [x, y + 12 * c.ky]], [1.6, 1.6], INK, { a1: 0.55, step: 40 });
  P.line([[x - 8 * c.kx, y + 2], [x + 8 * c.kx, y + 2]], [1.4, 1.4], INK, { a1: 0.45, step: 40 });
}
// a true tower: slim, standing among the others with a window like theirs. g 0..1 raises its gold frame and glow
// five lights, five buildings: spire, dome, battlement, twin gable, needle
const CROWNS = {
  150: [1.0, [[-26, -34], [0, -92], [26, -34]]],
  372: [1.3, [[-30, -34], [-24, -66], [0, -82], [24, -66], [30, -34]]],
  604: [0.82, [[-26, -34], [-30, -74], [-12, -74], [-12, -58], [12, -58], [12, -74], [30, -74], [26, -34]]],
  850: [1.18, [[-32, -34], [-18, -70], [0, -44], [18, -70], [32, -34]]],
  1080: [0.74, [[-22, -34], [-9, -56], [0, -122], [9, -56], [22, -34]]],
};
const pierShape = (x, y) => {
  const [wide, crown] = CROWNS[x] ?? CROWNS[x === 830 ? 372 : x === 990 ? 604 : 850], edge = (m) => Array.from({ length: 8 }, (_, i) => [x + m * wide * (33 + i * 2.6 + 9 * hash(x + m * 7 + i)), y + 34 + i * 52, i % 7 ? 1 : 0]);
  return [...crown.map(([dx, dy]) => [x + dx, y + dy, 1]), [x + 36, y - 20, 1], ...edge(1), [x + 62 * wide, BASE + 130, 1], [x - 62 * wide, BASE + 130, 1], ...edge(-1).reverse(), [x - 36, y - 20, 1]];
};
function pier(P, [x, y], g, t, col = TRUE) {
  const face = mixc("#2a101a", "#5a2a2a", g), low = mixc("#10050b", "#1c0a10", g);
  P.fill(pierShape(x, y), { col: face, col2: low, grad: [x - 4, 0, x + 4, 0], hard: 0.95, ink: INK, inkW: 5 + 0.5 * g, rim: mixc(G.base, G.lit, g), rimW: 6, rimDir: [-0.9, -0.3], step: 40 });
  P.line([[x, y - 76], [x, y - 100]], [5, 1.5], G.lit, { step: 40 });
  P.line([[x - 34, y - 21], [x + 34, y - 21]], [5, 5], G.base, { step: 40 });
  for (const [dx, dy] of [[-14, 120], [15, 214]]) P.fill(cellShape(x + dx, y + dy, 0.8, 1.4), { col: "#12050a", ink: INK, inkW: 3, step: 40 });
  for (let k = y + 70, n = 0; k < BASE + 60; k += 38, n++) {
    P.line([[x - 32, k], [x + 32, k]], [3.5, 3.5], INK, { step: 40 });
    P.line([[x + (n % 2 ? 16 : -6), k], [x + (n % 2 ? 16 : -6), k + 38]], [3, 3], INK, { step: 40 });
  }
  const c = { kx: 1 + g, ky: 1 + g };
  if (g > 0) {
    P.fill(S_ring(x, y, 62), { col: [2.2, 1.5, 0.5], add: 1, soft: 46, a1: 0.3 * g + 0.04 * Math.sin(t * 5 + x) * g, step: 40 });
    P.fill(cellShape(x, y, 0.6 + g * 1.3, 0.6 + g * 1.1), { col: G.base, col2: G.dark, grad: [x - 4, y, x + 4, y], hard: 0.95, ink: INK, inkW: 5, rim: G.lit, rimW: 6, rimDir: [-0.7, -0.7], step: 40 });
    P.fill([[x - 36 * g, y + 30, 1], [x + 36 * g, y + 30, 1], [x + 30 * g, y + 44, 1], [x - 30 * g, y + 44, 1]], { col: G.base, col2: G.dark, grad: [x - 4, y, x + 4, y], hard: 0.95, ink: INK, inkW: 4.5, step: 40 });
  }
  if (col) cell(P, c, x, y, col, { inkW: 2.5 + 1.5 * g });
}
// silt kicked up where a slab comes down: thin, rising, gone in 0.6 s, with masonry thrown out of it
function dust(P, age, x, y, seed) {
  if (age < 0 || age > 0.8) return;
  const grow = outCubic(age * 2), left = 1 - smooth(0.15, 0.6, age);
  if (left > 0) for (let i = 0; i < 9; i++) {
    const h = hash(i + seed), m = (i / 8 - 0.5) * 2, r = (20 + 36 * hash(i + seed + 9)) * (0.6 + 1.1 * grow);
    P.fill(S_ring(x + m * 150 * (0.4 + 0.9 * grow), y - (10 + 130 * h) * grow - 50 * age, r), { col: i % 3 ? "#8a4a3c" : "#c89064", a1: (i % 3 ? 0.5 : 0.35) * left, soft: r * 0.55, step: 30, wob: 0 });
  }
  for (let i = 0; i < 18; i++) {
    const vx = (hash(i + seed + 3) - 0.5) * 820, vy = -300 - 700 * hash(i + seed + 5), X = x + vx * age, Y = y - 30 + vy * age + 1250 * age * age, r = 5 + 19 * hash(i + seed + 7) ** 2, th = age * 11 * (hash(i + seed) - 0.5);
    P.fill([0, 1.7, 3.1, 4.6].map((v, j) => [X + r * (1 - 0.35 * (j % 2)) * Math.cos(v + th), Y + r * (1 - 0.35 * (j % 2)) * Math.sin(v + th), 1]), { col: i % 4 ? "#3a151d" : G.base, ink: INK, inkW: 3.5, rim: G.lit, rimW: 4, rimDir: [-0.5, -0.8], step: 30 });
  }
}
// when each slab lets go (seconds after the line passes), one after another, the middle one last
const FALL = [0.45, 0.22, 0.6, 0.32, 0.08], LAND = 0.47;
// lit: how many cells have come on. drain: the light leaving them. cut: seconds since the line passed (negative: whole). seam: px the cut has opened
function city(P, t, { lit = 1, drain = 0, cut = -1, seam = 0, blank = null } = {}) {
  const c_ = Math.max(0, cut), k = seam / 200 + 0.78 * outCubic(ramp(0.02, 0.5, c_)) + 0.12 * c_;
  const shift = (above, g) => (x, y) => {
    const a = above ? -1 : 1, fall = Math.max(0, c_ - FALL[g] - (above ? 0 : LAND - 0.08)), dir = hash(g + 1) > 0.5 ? 1 : -1;
    const rot = a * 0.05 * Math.min(1, c_ * 2) + dir * fall * (above ? 0.55 : 0.25), ox = SLAB_X[g], oy = above ? 340 : 600, cs = Math.cos(rot), sn = Math.sin(rot);
    const dx = above ? -200 * k : 70 * k, dy = above ? -100 * k + 3400 * fall * fall : 44 * k + 2600 * fall * fall;
    return [ox + (x - ox) * cs - (y - oy) * sn + dx, oy + (x - ox) * sn + (y - oy) * cs + dy];
  };
  const dim = (c) => (1 - 0.55 * smooth(420, 650, c.y)) * (1 - 0.86 * drain);
  const on = (c) => !(hash(c.id + 40) > lit * 1.15 || (blank && ((c.x - blank[0]) / blank[2]) ** 2 + ((c.y - blank[1]) / (blank[2] * 1.3)) ** 2 < 1));
  const tint = (c) => (lit < 1 && hash(c.id + 40) > lit * 1.15 - 0.12 ? TRUE : LIT).map((v) => v * dim(c));
  const window_ = (c) => {
    if (!on(c)) return;
    cell(P, c, c.x, c.y, cut > 0.12 + 0.5 * (Math.abs(c.x - 700) / 700) + 0.3 * hash(c.id) ? DEAD : tint(c));
  };
  // the true towers are in the city all along; after the line only their frames rise
  const piers = () => {
    const g = cut < 0 ? 0 : smooth(0.25, 0.8, cut);
    TRUE_AT.forEach(([x, y], i) => {
      const c = { x, y, id: 900 + i }, col = on(c) ? tint(c).map((v, j) => mix(v, TRUE[j], g)) : null;
      pier(P, [x, y], g, t, col);
    });
  };
  farCity(P, 1 - smooth(0.02, 0.6, c_), 1 - smooth(0.02, 0.4, c_));
  if (cut < 0) {
    for (const odd of [1, 0]) {
      TOWERS.forEach((T, i) => { if (i % 2 === odd) tower(P, T, odd ? HAZED : {}); });
      for (const c of CELLS) if (c.i % 2 === odd) window_(c);
      if (odd) for (const [y, a1] of [[430, 0.16], [540, 0.2]]) P.fill([[-300, y, 1], [1580, y, 1], [1580, 760, 1], [-300, 760, 1]], { col: "#a8601c", a1: a1 * (1 - 0.8 * drain), soft: 80, step: 80 });
    }
    piers(); nearStone(P); return;
  }
  const fade = 1 - smooth(0.2, 0.45, cut), hot = 1 - smooth(0.08, 0.35, cut);
  for (const above of [false, true]) SLAB_X.forEach((_, g) => {
    const mine = TOWERS.map((T, i) => [T, i]).filter(([, i]) => SLAB[i] === g);
    const x0 = mine[0][0][0] - mine[0][0][1] / 2 - 4, x1 = mine.at(-1)[0][0] + mine.at(-1)[0][1] / 2 + 4;
    const edge = [x0, ...[0.2, 0.4, 0.6, 0.8].map((u) => mix(x0, x1, u)), x1, ...(x0 < 700 && x1 > 700 ? [700] : [])].sort((p, q) => p - q).map((X) => (X === 700 ? [X, cutY(X), 1] : [X, cutY(X)]));
    P.with(shift(above, g), () => {
      for (const [T, i] of mine) {
        tower(P, T, { ...(i % 2 ? HAZED : {}), clip: above ? ABOVE : BELOW });
        for (const c of CELLS) if (c.i === i && c.y < cutY(c.x) === above) window_(c);
      }
      if (fade <= 0 || !above) return; // the cut face rides off on the upper halves only, hot, then gone
      P.line(edge, [11, 11], INK, { step: 40, wob: 0, a1: fade });
      P.line(edge, [6, 6], C.base, { step: 40, wob: 0, a1: fade });
      if (hot > 0) P.line(edge, [3.5 * hot, 3.5 * hot], S.WHITE, { step: 40, wob: 0 });
    });
  });
  piers(); // the true ones do not move
  SLAB_X.forEach((x, g) => dust(P, cut - FALL[g] - LAND, x, 650, g * 37));
  nearStone(P);
}
const S_ring = (x, y, r) => Array.from({ length: 10 }, (_, i) => [x + r * Math.cos(i * 0.628), y + r * Math.sin(i * 0.628)]);

// all the light in the sea: broad cells of the caustic net at k = 0, drawn out thin into one curve at k = 1
function strands(P, t, k, n = 36) {
  for (let i = 0; i < n; i++) {
    const x0 = -40 + 1360 * hash(i + 1), y0 = -20 + 560 * hash(i + 2), m = smooth(0, 1, k * 1.7 - 0.7 * hash(i + 3)), R = 40 + 60 * hash(i + 4);
    const flip = i % 2 ? 1 : -1, high = y0 < cy(x0) - 30 ? 1 - 0.95 * smooth(0.15, 0.6, k) : 1; // those over the roofs go out early
    const q = Array.from({ length: 9 }, (_, j) => {
      const u = (j - 4) * 0.27, wob = 1 + 0.2 * Math.sin(j * 2.1 + i + t * 2.3);
      const sx = x0 + R * 2 * Math.sin(u), sy = y0 + flip * R * 0.9 * wob * (Math.cos(u) - 0.7);
      const x = mix(sx, x0 + (j - 4) * 55, m);
      return [x, mix(sy, cy(x), m)];
    });
    const w = 1 - m, tip = 2 * w;
    P.line(q, [tip, mix(11, 40, w), mix(16, 30, w), mix(11, 40, w), tip], S.GLOW, { add: 1, soft: mix(12, 20, w), a1: (0.12 + 0.14 * m) * high, wob: 0, step: 14 });
    P.line(q, [0, mix(4, 9, w), mix(4, 7, w), mix(4, 9, w), 0], S.GLOW, { a1: (0.14 + 0.86 * m * m) * high, soft: mix(7, 0, m), wob: 0, step: 14 });
    P.line(q, [0, 1, 1.6, 1, 0], S.WHITE, { a1: 0.9 * m ** 3 * high, wob: 0, step: 14 });
  }
}

// the pup as a small painted body: round head, no ears
function pup(P, x, y, k, ang = 0, col = null) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (px, py) => [x + (px * c - py * s) * k, y + (px * s + py * c) * k, k];
  const flat = col && { col, wob: 3, ink: C.base, inkW: 5, inkA: col[3] };
  P.with(at, () => {
    const o = flat || { col: "#eee6ea", col2: "#aeb6cc", grad: [-20, -10, 30, 50], hard: 0.95, ink: INK, inkW: 4, rim: "#ffc06a", rimW: 8, rimDir: [-0.7, -0.7] };
    for (const q of [[[-48, 40], [-106, 58], [-96, 74], [-40, 64]], [[46, 44], [92, 92], [108, 122], [56, 92]], [[60, 10], [116, 4, 1], [108, 22], [128, 36, 1], [68, 40]]]) P.fill(q, flat || { ...o, col: "#8fa0bd", col2: "#596a8c" });
    P.fill([[-30, -20], [50, -6], [92, 26], [58, 70], [-20, 76], [-58, 50]], o);
    P.fill(Array.from({ length: 16 }, (_, i) => [70 * Math.cos(i * 0.3927) - 4, 62 * Math.sin(i * 0.3927)]), o);
    if (flat) return;
    for (const m of [-1, 1]) {
      const x = -4 + m * 30;
      P.line([[x - 13, -2], [x, 5], [x + 13, -2]], [2, 6, 2], INK);
      P.fill(S_ring(-4 + m * 48, 24, 10), { col: C.lit, a1: 0.8, ink: INK, inkW: 1.5 });
    }
    P.fill([[-27, 26], [-18, 18], [-4, 15], [10, 18], [19, 26], [14, 40], [-4, 38], [-22, 40]], { col: "#f2d0a8" });
    for (const [fx, fy] of [[-19, 26], [-15, 31], [-21, 33], [11, 26], [7, 31], [13, 33]]) P.fill(S_ring(fx, fy, 1.6), { col: "#6a4030" });
    P.fill([[-11, 17, 1], [3, 17, 1], [-4, 25]], { col: "#14101c" });
    P.line([[-17, 34], [-10, 39], [-4, 30], [2, 39], [9, 34]], [1, 3, 3, 3, 1], INK);
  });
}
// a silhouette of white light with a gold edge, scaled about (x, y)
function blaze(P, shapes, k, x, y) {
  P.with((px, py) => [x + (px - x) * k, y + (py - y) * k, k], () => {
    for (const q of shapes) P.line([...q, q[0]], [30, 30], G.base, { step: 20 });
    for (const q of shapes) P.line([...q, q[0]], [13, 13], "#fff1b8", { step: 20 });
    for (const q of shapes) P.fill(q, { col: [1.3, 1.22, 1.0], wob: 2 });
  });
}
// gold motes and coral petals wheeling in on the pup, each with its trail
function motes(P, u, x, y) {
  for (let i = 0; i < 26; i++) {
    const d = 0.3 * hash(i + 2), p = ramp(d - 0.22, d + 0.68, u), an = hash(i + 5) * 6.283, R = 120 + 240 * hash(i + 9), petal = i % 3 === 0;
    if (p <= 0 || p >= 1) continue;
    const pos = (v) => { const r = 92 + (R - 92) * (1 - v) ** 1.4, th = an + 2.6 * v; return [x + r * Math.cos(th), y + r * Math.sin(th) * 0.75]; };
    const trail = Array.from({ length: 6 }, (_, j) => pos(Math.max(0, p - 0.2 * (1 - j / 5)))), [X, Y] = trail[5], [bx, by] = trail[3];
    const l = Math.hypot(X - bx, Y - by) || 1, c = (X - bx) / l, s = (Y - by) / l, r = (petal ? 17 : 12) * (0.6 + 0.7 * hash(i)) * (1 - smooth(0.55, 1, p));
    if (r < 1) continue;
    const at = (a, b, z = 0) => [X + c * a * r - s * b * r, Y + s * a * r + c * b * r, z];
    if (petal) {
      P.line(trail, [0, r * 0.3], C.lit, { wob: 0, a1: 0.6 });
      // a broad pale petal, rounded, so it is not taken for a shard
      P.fill([at(1.15, 0, 1), at(0.55, 0.75), at(-0.45, 0.85), at(-1, 0.25), at(-0.85, -0.45), at(-0.1, -0.75), at(0.6, -0.5)], { col: "#ffc3ae", col2: C.base, grad: [...at(0, -0.6).slice(0, 2), ...at(0, 0.8).slice(0, 2)], hard: 0.7, ink: C.dark, inkW: 2, step: 20 });
    } else {
      P.line(trail, [0, r * 1.5], G.dark, { wob: 0, a1: 0.85 });
      P.line(trail, [0, r * 0.95], G.lit, { wob: 0 });
    }
  }
}
function rings(P, x, y, age, col = S.GLOW) {
  for (let i = 0; i < 3; i++) { const a = age - i * 0.09; if (a < 0 || a > 0.6) continue; const r = 40 + 900 * outCubic(a * 1.4); P.line(Array.from({ length: 33 }, (_, j) => [x + r * Math.cos(j * 0.19635), y + r * Math.sin(j * 0.19635)]), [(1 - a / 0.6) * 14, (1 - a / 0.6) * 14], col, { add: 0.6, wob: 0 }); }
}

// the Regent from behind: broken ring, one round white head turned a little to the city, the locks swept left off the crown
function behind(P, t, x, y, h, keys, tilt = 0, cycle = false) {
  const still = (px, py) => [px, py, 1], c = Math.cos(tilt), s = Math.sin(tilt);
  const nod = (px, py) => [640 + (px - 640) * c - (py - 420) * s, 420 + (px - 640) * s + (py - 420) * c, 1];
  P.with(S.at({ x, y, h }), () => P.with(keys ? act(t, { x: 640, foot: 1300, top: 0, snap: 4, body: 0.28, keys }) : still, () => {
    const arc = (r, a0, a1) => Array.from({ length: 33 }, (_, i) => { const a = mix(a0, a1, i / 32); return [640 + r * Math.cos(a), 240 + r * Math.sin(a)]; });
    P.line(arc(245, -0.55, 4.75), [6, 40, 40, 6], INK, { wob: 0 });
    P.line(arc(245, -0.53, 4.73), [2, 26, 26, 2], G.base, { wob: 0 });
    P.line(arc(252, -0.45, 4.65), [0, 8, 8, 0], G.lit, { wob: 0 });
    for (const [a, r, s] of [[-0.95, 262, 26], [-0.72, 292, 14]]) { const px = 640 + r * Math.cos(a), py = 240 + r * Math.sin(a) + 6 * Math.sin(t + s); P.fill([[px - s, py, 1], [px, py - s, 1], [px + s, py + 6, 1], [px - 4, py + s, 1]], { col: G.lit, ink: INK, inkW: 5 }); }
    S.coral(P, 340, 500, -2.24, 190, 52, { t, seed: 5 }); S.coral(P, 290, 560, -2.99, 130, 38, { t, seed: 9, depth: 1 });
    const cloak = [[560, 392, 1], [720, 392, 1], [880, 440], [1010, 530], [1080, 720], [1150, 1000], [1190, 1300, 1], [90, 1300, 1], [130, 1000], [200, 720], [270, 530], [400, 440]];
    P.fill(cloak, { col: "#2c0e1a", col2: "#0a0307", grad: [560, 560, 760, 700], hard: 0.7, jag: 30, ink: INK, inkW: 10, rim: "#ff9a80", rimW: 20, rimDir: [0.8, -0.6], tex: 0.4 });
    for (const x of [-300, -190, -80, 90, 200, 310]) P.line([[640 + x * 0.45, 520], [640 + x * 0.8, 820], [640 + x * 1.25, 1290]], [0, 20, 30], INK, { clip: cloak });
    // the locks leave from the left of the crown only, and go behind the head
    const sway = (k) => (cycle ? 34 * Math.sin(k + 1.5708 * (Math.floor(t * 12 + 1e-3) % 4)) : 12 * Math.sin(t * 2.4 + k));
    [[[[610, 130], [520, 90], [400, 130], [270, 110], [130, 190]], 100], [[[590, 170], [470, 170], [400, 270], [280, 320], [130, 410]], 128], [[[580, 230], [490, 280], [450, 390], [360, 480], [230, 560]], 104], [[[610, 110], [540, 30], [420, 20], [300, 40], [200, -10]], 70]].forEach(([s, w], i) => {
      const q = S.lockShape(s.map(([px, py], j) => [px, py + (j > 2 ? sway(i + j) : 0)]), w);
      P.fill(q, { col: M.lit, col2: M.mid, grad: [s[1][0] - 10, s[1][1], s[1][0] + 30, s[1][1] + 40], hard: 0.95, ink: INK, inkW: 5.5, rim: "#ff9a80", rimW: 7, rimDir: [0.9, -0.2] });
      P.line(s.map(([px, py]) => [px + 10, py + 6]), [0, 9, 7, 0], M.dark, { clip: q });
      P.line(s.map(([px, py]) => [px - 4, py - 10]), [0, 4, 3, 0], INK, { clip: q });
    });
    // head and nape in one shape down into the ruff
    P.with(nod, () => {
    const head = [[640, 90], [724, 106], [782, 164], [800, 232], [830, 300], [788, 358], [752, 452, 1], [528, 452, 1], [520, 370], [492, 278], [498, 188], [546, 116]];
    P.fill(head, { col: "#eee6ea", ink: INK, inkW: 8, rim: "#ffc06a", rimW: 18, rimDir: [0.9, -0.4] });
    P.fill([[494, 150], [560, 190], [566, 270], [590, 340], [664, 392], [768, 376], [752, 460], [480, 460]], { col: "#aeb6cc", clip: head, soft: 2 });
    // the muzzle standing out past the cheek: a round white pad, a small nose, the corner of the mouth
    const muzzle = [[792, 268], [822, 258], [850, 268], [866, 292], [858, 318], [836, 334], [806, 338], [784, 322]];
    P.fill(muzzle, { col: "#fbf6f4", ink: INK, inkW: 5, rim: "#ffc06a", rimW: 8, rimDir: [0.9, -0.3] });
    P.fill([[790, 268, 1], [806, 300], [800, 340], [770, 340], [770, 268]], { col: "#eee6ea", soft: 3 });
    const nose = [[830, 259], [866, 255], [889, 273], [875, 294], [844, 290]];
    P.line([...nose, nose[0]], Array(6).fill(17), "#fff7ee", { wob: 0 });
    P.fill(nose, { col: "#2a1c28", ink: INK, inkW: 2 });
    P.fill(S_ring(866, 270, 4), { col: "#fff7ee" });
    P.line([[818, 314], [834, 322], [852, 310]], [0, 5, 2], INK);
    P.line([[848, 290], [846, 306], [834, 322]], [2, 3, 0], INK);
    // the round cheek and its blush, so it is the same animal as from the front
    P.fill(S_ring(754, 304, 30).map(([px, py]) => [px, 304 + (py - 304) * 0.6]), { col: C.lit, a1: 0.8, soft: 9 });
    P.line([[786, 252], [800, 300], [774, 350], [724, 372]], [0, 6, 5, 0], INK);
    // one eye, just this side of the curve: half shut under a heavy lid that falls toward the nose, as from the front
    const eye = [[732, 234, 1], [790, 247, 1], [780, 259], [762, 263], [742, 254]];
    P.fill(eye, { col: "#ffe08a", col2: C.deep, grad: [760, 262, 760, 238], ink: INK, inkW: 2.5 });
    P.fill(S_ring(768, 248, 6).map(([px, py]) => [px, 248 + (py - 248) * 1.8]), { col: "#14101c", clip: eye });
    P.fill(S_ring(761, 247, 3.5), { col: "#ffffff" });
    P.line([[720, 229], [758, 237], [796, 249]], [3, 15, 6], INK);
    P.line([[730, 218], [760, 221], [788, 233]], [0, 4.5, 0], INK);
    for (const w of [[[842, 292], [900, 264], [970, 262]], [[860, 312], [914, 316], [968, 346]], [[830, 330], [864, 368], [902, 408]]]) { P.line(w, [8, 5, 0], INK); P.line(w, [4, 2.5, 0], "#fff7ee"); }
    // short locks falling from the crown over the back of the skull
    [[[[668, 94], [596, 108], [526, 180], [478, 300]], 68], [[[680, 100], [620, 148], [580, 224], [568, 326]], 46], [[[694, 100], [712, 128], [704, 176]], 30]].forEach(([s, w], i) => {
      const q = S.lockShape(s.map(([px, py], j) => [px, py + (j > 1 ? sway(i + j) * 0.6 : 0)]), w);
      P.fill(q, { col: M.lit, col2: M.mid, grad: [s[1][0] - 10, s[1][1], s[1][0] + 30, s[1][1] + 40], hard: 0.95, ink: INK, inkW: 5, rim: "#ff9a80", rimW: 6, rimDir: [0.9, -0.2] });
      P.line(s.map(([px, py]) => [px + 8, py + 5]), [0, 6, 4, 0], M.dark, { clip: q });
    });
    const band = [[500, 196], [566, 222], [650, 228], [730, 206], [786, 164]];
    P.line(band, [20, 30, 34, 28, 14], INK); P.line(band, [11, 20, 23, 18, 7], G.base); P.line(band.map(([px, py]) => [px, py - 6]), [0, 6, 7, 5, 0], G.lit);
    for (const [px, py, r] of [[566, 222, 9], [650, 228, 14], [724, 208, 9]]) P.fill(S_ring(px, py, r), { col: C.base, ink: INK, inkW: 4, rim: M.lit, rimW: 5, rimDir: [-0.6, -0.8] });
    });
    const ruff = [[486, 388, 1], [560, 420], [640, 432], [720, 420], [794, 388, 1], [800, 446], [640, 490], [480, 446]];
    P.fill(ruff, { col: "#150b11", ink: INK, inkW: 8, rim: "#ff9a80", rimW: 12, rimDir: [0.8, -0.6] });
    P.line([[488, 394], [560, 424], [640, 436], [720, 424], [792, 394]], [6, 14, 16, 14, 6], G.base);
    for (const m of [-1, 1]) for (let i = 2; i >= 0; i--) { // the gold lames of both shoulders
      const q = [[150, 420], [260, 404], [350, 452], [394, 540, 1], [340, 522], [312, 566, 1], [272, 524], [232, 556, 1], [196, 496], [150, 468]].map(([x, y, c]) => [640 + m * (x + 26 * i), y + 58 * i, c]);
      P.fill(q, { col: G.base, col2: G.dark, grad: [640 + m * 220, 440 + 58 * i, 640 + m * 330, 530 + 58 * i], hard: 0.95, ink: INK, inkW: 8, rim: G.lit, rimW: 10, rimDir: [m * 0.6, -0.8] });
    }
  }));
}
// the broken balcony it stands at while the city goes
function parapet(P, top) {
  P.fill([[-300, top, 1], [446, top, 1], [462, top + 26, 1], [442, top + 44, 1], [478, 900, 1], [-300, 900, 1]], { col: "#4a1c26", col2: "#14060c", grad: [0, top, 0, top + 90], hard: 0.6, ink: INK, inkW: 7, tex: 0.5, rim: G.base, rimW: 8, rimDir: [0.9, -0.4], step: 40 });
  for (let x = 30; x < 440; x += 82) { P.line([[x, top + 30], [x, top + 130]], [30, 30], INK, { step: 40 }); P.line([[x - 4, top + 34], [x - 4, top + 130]], [9, 9], "#2a0c14", { step: 40 }); }
  P.line([[-300, top + 4], [452, top + 4]], [20, 20], INK, { step: 40 });
  P.line([[-300, top + 1], [450, top + 1]], [9, 9], G.base, { step: 40 });
}
// over its shoulder as the city slides: a camera of its own, so the push-in cannot take the locks out of frame
function witness(P, t) {
  const a = twos(t - 12.1);
  // wrist x, y and the hand's angle: the flick that cuts, held, then lowered to the rail as the slabs go
  const [, hx, hy, ang] = held(a, [[0, 432, 590, -0.35], [0.083, 414, 615, -0.5], [0.167, 455, 540, 0.1], [0.25, 492, 506, 0.55], [0.333, 476, 516, 0.45], [0.583, 470, 524, 0.42], [0.917, 478, 540, 0.62], [1, 462, 590, 1.05], [1.083, 436, 624, 1.42], [1.333, 434, 620, 1.38]]);
  const tilt = held(a, [[0, 0.06], [0.2, -0.08], [0.833, -0.02], [1, 0.1], [1.083, 0.15], [1.25, 0.13]])[1];
  behind(P, t, 196, 985, 760, [[12.1, -0.03, 0.04, 0], [12.28, 0.11, -0.015, 0.03], [12.7, -0.075, 0.07, -0.02], [12.95, 0.04, 0, 0], [13.45, 0.01, 0.025, 0]], tilt, true);
  parapet(P, 620);
  S.raised(P, hx, hy, 0.66, { t, shoulder: [292, 596], ang });
}
const NEAR = { x: 640, y: 360, zoom: 1.02 };
// a band of light laid along the cut, h tall
const band = (h) => [...CUT.map(([x, y, c]) => [x, y - h / 2, c]), ...CUT.map(([x, y, c]) => [x, y + h / 2, c]).reverse()];
// drawings on twos: keys [[time, value...]], the last one that has started is held
const held = (a, keys) => keys.findLast((k) => k[0] <= a + 1e-3) ?? keys[0];

// ---- the shots, in order: [start, draw]
const sea = (F, t, k = 1, light_ = [660, -40], glow = 1, cam = {}) => F.sky("PALACE", { t, k, b: [...light_, 0, glow], ...cam });

const SHOTS = [
  // the island; the water comes down on it
  [0, (F, t) => {
    const k = smooth(0.7, 1.18, t), z = mix(1, 1.9, inCubic(ramp(0.6, 1.3, t)));
    F.sky("SINK", { t, tex: F.plate(Math.min(t, 0.7)), k, b: [PUP[0], PUP[1], 0, 0], x: mix(640, PUP[0], k), y: mix(360, PUP[1], k), zoom: z });
    return { bloom: 0.5 * k, vig: 0.45 * k, grain: 0.035 * k, sat: 1 + 0.05 * k, fringe: 0.012 * k };
  }],
  // it sinks, and the light of the sea winds round it
  [1.3, (F, t) => {
    const a = t - 1.3, x = 650 - 10 * a, y = mix(352, 390, outCubic(a)), size = mix(1.08, 1.45, smooth(0.08, 0.5, a)), white = smooth(0.45, 0.8, a), grow = inCubic(ramp(0.55, 0.95, a));
    const cam = { x: 640, y: 360, zoom: mix(1.05, 1.35, smooth(0, 0.95, a)), roll: -0.09 + 0.1 * a };
    sea(F, t, 1.1, [560, -80], 0.8);
    F.cels((P) => {
      P.with((px, py) => [px, py - 220 * a + 120], () => hall(P, t, false)); P.fill(FULL, { col: "#0a0209", a1: 0.55 }); strands(P, t, 0, 9); bubbles(P, t * 3, 40, 3, 1.5);
      const loop = (front) => {
        for (let j = 0; j < 4; j++) {
          const q = Array.from({ length: 16 }, (_, i) => { const u = a * 5.5 + j * 1.7 + (i / 15) * 3.14159 + (front ? 0 : 3.14159), R = 190 - 70 * white; return [x + R * Math.cos(u), y - 90 + j * 55 + R * 0.3 * Math.sin(u)]; });
          P.line(q, [0, 16, 0], S.GLOW, { add: 0.8, soft: 9, a1: 0.55 }); P.line(q, [0, 4, 0], S.WHITE, { wob: 0 });
        }
      };
      loop(false);
      if (grow > 0) { for (let i = 0; i < 18; i++) { const u = i * 0.349 + a, L = 120 + grow * (380 + 500 * hash(i)); P.fill([[x + 46 * Math.cos(u - 0.2), y + 46 * Math.sin(u - 0.2), 1], [x + L * Math.cos(u), y + L * Math.sin(u), 1], [x + 46 * Math.cos(u + 0.2), y + 46 * Math.sin(u + 0.2), 1]], { col: i % 3 ? S.GLOW : "#ff9a80", step: 40 }); } }
      P.fill(S_ring(x, y, 150 + 150 * grow), { col: S.GLOW, add: 1, soft: 130, a1: 0.25 + 0.5 * white });
      if (a < 0.08) { // the swap: a gold smear, long on the first frame, drawing in on the second
        const long = a < 0.04 ? 1.9 : 1.35;
        P.with((px, py) => [x + (px - x) * 0.9 + (py - y) * 0.2, y + (py - y) * long + (long - 1) * 30], () => pup(P, x, y, size, -0.1, [1.3, 0.95, 0.35, 1]));
      } else pup(P, x, y, size + 0.9 * grow, -0.35 + 0.5 * a + 0.25 * (1 - smooth(0.08, 0.3, a)));
      if (white > 0) pup(P, x, y, size + 0.9 * grow, -0.35 + 0.5 * a, [1.25, 1.0, 0.55, white]);
      loop(true);
    }, cam);
    return { bloom: 0.9 + grow, zoomBlur: 0.1 * grow, zoomAt: [0.5, 0.48], flash: a > 0.91 ? 1 : 0, flashC: [1, 0.95, 0.82] };
  }],
  // the shape of light breaks open: the Regent
  [2.25, (F, t) => {
    const a = t - 2.25, d = twos(t), born = a >= 0.075, smear = born && a < 0.12;
    const cam = { x: 625, y: 290, zoom: mix(0.82, 0.98, outCubic(a * 1.1)) * (born ? 1 + 0.16 * (1 - outBack(ramp(0.08, 0.36, a))) : 1) };
    sea(F, t, 1, [640, 20], 1.2, { zoom: 0.95 });
    F.cels((P) => { rings(P, 640, 300, a); burst(P, a - 0.1, 640, 300, 40, 760, M.lit, 7); }, cam);
    const e = smooth(0.62, 0.8, a);
    F.cels((P) => {
      if (born) P.with(act(t, { x: 640, foot: 880, top: 40, snap: 3.5, keys: [[2.25, 0, 0.08, 0], [2.48, -0.012, -0.03, 0], [2.78, 0.02, 0.035, 0], [3.02, -0.015, -0.025, 0]] }), () =>
        S.bust(P, { t: d, expr: "calm", open: Math.max(0.03, e * 0.8), glow: 1 + Math.max(0, 1 - Math.abs(a - 0.75) * 5), wind: 1.5 + 2 * (1 - smooth(0.1, 1, a)), pitch: held(d - 2.25, [[0, 0.2], [0.25, 0.16], [0.42, 0.06], [0.5, -0.08], [0.58, -0.15], [0.75, -0.09], [0.92, -0.05]])[1] }));
      else {
        const k = a < 0.04 ? 0.75 : 1;
        blaze(P, [...S.BUST_SILHOUETTE, [[400, 420, 1], [880, 420, 1], [1140, 1200, 1], [140, 1200, 1]]], k, 640, 300);
        P.with((px, py) => [640 + (px - 640) * k, 300 + (py - 300) * k, k], () => { for (const q of S.BUST_LINES) P.line(q, [3, 13, 3], G.base, { wob: 0 }); P.fill(S.BUST_LINES.at(-1), { col: G.base }); });
      }
      bubbles(P, t, 30, 11, 1.4);
    }, cam);
    return { bloom: born ? 1 : 0.35, flash: smear ? 0.12 : 0, flashC: [1, 0.96, 0.86], zoomBlur: smear ? 0.08 : 0 };
  }],
  // far below the throne, looking up through the hall
  [3.35, (F, t) => {
    const a = t - 3.35, u = smooth(0, 2.0, a), cam = { x: 640, y: mix(230, 368, u), zoom: mix(1.16, 1.02, u), roll: mix(0.035, 0, u) };
    sea(F, t, 0.3, [660, -30], 1, { y: cam.y, zoom: 1 });
    F.cels((P) => { hall(P, t); stair(P); dark(P); shaft(P, 640, 500, 0.8); }, cam);
    const [, lift, sm] = held(twos(a), [[0, 0], [0.75, 0.16], [0.833, 0.62, 0.16], [0.917, 1.14], [1.0, 1.05], [1.083, 1]]);
    const acting = act(t, { x: 640, foot: 1326, top: -290, snap: 3.5, keys: [[3.35, 0, 0.035, 0], [3.65, 0, -0.012, 0], [3.95, 0.035, 0.04, 0.01], [4.17, -0.06, -0.02, -0.015], [4.8, -0.02, 0.01, 0]] });
    F.cels((P) => S.figure(P, { t: twos(t), x: 640, y: 494, h: 440, expr: "calm", glow: 1.4, pose: "finger", lift, smear: sm, acting, wind: 1.4, pitch: a > 0.9 ? -0.08 : 0.04 }), cam);
    F.cels((P) => {
      for (const [x, y, k, ang] of [[196, 668, 1, -0.5], [1090, 700, 1.3, 0.6]]) { // fallen stone, near the lens
        P.with((px, py) => [x + (px * Math.cos(ang) - py * Math.sin(ang)) * k, y + (px * Math.sin(ang) + py * Math.cos(ang)) * k, k], () => {
          P.fill([[-120, 30, 1], [-90, -50], [0, -80], [86, -46, 1], [62, -20, 1], [112, 8, 1], [96, 60, 1], [-60, 80, 1]], { col: "#1d0a12", col2: "#080306", grad: [-30, -40, 30, 40], hard: 0.9, ink: INK, inkW: 6, tex: 0.6, rim: G.base, rimW: 9, rimDir: [-0.4, -0.9] });
          P.line([[-60, -30], [-20, -4], [-34, 26], [6, 56]], [1, 5, 4, 0], INK);
          S.coral(P, 20, -50, -1.3, 76, 18, { t, seed: 6, depth: 1, col: C.dark, lit: C.base });
        });
      }
      bubbles(P, t, 34, 40);
    }, cam);
    return { bloom: 1.05, bars: 0.06 };
  }],
  // the eyes open on it
  [5.4, (F, t) => {
    const a = t - 5.4, k = outBack(ramp(0.3, 0.46, twos(a, 24))), cam = { x: 642 - 6 * a, y: 204, zoom: mix(3.55, 4.15, outCubic(a)), roll: -0.07 };
    sea(F, t, 0.7, [640, -60], 1, { zoom: 1.6 });
    const f = S.mixFace("calm", "power", k);
    F.cels((P) => P.with(act(t, { x: 640, foot: 880, top: 40, snap: 4, keys: [[5.4, 0, 0.012, 0], [5.72, 0, -0.022, 0], [6.1, 0.008, 0, 0]] }), () => S.bust(P, { t: twos(t), ...f, open: mix(0.22, 0.98, k), pitch: mix(0.07, -0.02, k), glow: mix(0.7, 1.15, k) + 1.3 * Math.exp(-Math.max(0, a - 0.36) * 7) * (a > 0.34) })), cam);
    if (a > 0.35 - 1e-3 && a < 0.39) F.cels((P) => S.glint(P, 640, 140, 70), cam);
    if (a > 0.34) F.sky("SPEED", { t, a: "#ffe3b0", aa: 0.6 * (1 - ramp(0.34, 0.9, a)), b: [640, 340, 0.5, 0], blend: "over" });
    return { bars: 0.13, bloom: 1.1 };
  }],
  // over its shoulder: the city that says it is all true
  [6.5, (F, t) => {
    const a = t - 6.5, cam = { x: mix(690, 630, a / 1.7), y: mix(372, 338, a / 1.7), zoom: mix(1.1, 1.02, outCubic(a / 1.7)), roll: -0.025 };
    sea(F, t, 0.8, [760, -80], 0.5);
    F.cels((P) => city(P, t, { lit: ramp(0.0, 1.05, a) }), { ...cam, zoom: cam.zoom * 0.98 });
    F.cels((P) => { stair(P, 610); behind(P, t, 278, 1035, 990, [[6.5, 0, 0.05, 0], [6.8, 0.01, -0.02, 0], [7.35, -0.045, 0.035, 0], [7.65, 0.085, -0.015, 0.02]], held(twos(a), [[0, 0.07], [0.3, 0.02], [0.5, -0.05], [1.1, 0.03], [1.2, 0.11], [1.3, 0.085]])[1]); bubbles(P, t, 20, 90); }, cam);
    return { bloom: 0.9, bars: 0.07 };
  }],
  // one finger
  [8.2, (F, t) => {
    const a = t - 8.2, cam = { x: mix(548, 532, smooth(0, 1.1, a)), y: mix(392, 362, smooth(0.15, 0.65, a)), zoom: mix(1.32, 1.46, outCubic(a / 1.1)), roll: 0.05 };
    const [, lift, sm, yaw, lx, ly, ex] = held(twos(a), [[0, 0.34, undefined, 0, 0, 2, "calm"], [0.083, 0.24, undefined, 0.02, 0, 3, "calm"], [0.167, 0.2, undefined, 0.04, -3, 3, "calm"], [0.25, 0.62, 0.2, -0.08, -6, 0, "calm"], [0.333, 1.17, 0.66, -0.2, -8, -3, "calm"], [0.417, 1.07, undefined, -0.22, -8, -4, "calm"], [0.5, 1, undefined, -0.18, -8, -3, "calm"], [0.833, 1, undefined, -0.04, 0, 0, "power"]]);
    sea(F, t, 0.75 - 0.3 * ramp(0.5, 1.1, a), [200, -60], 0.8, { zoom: 1.5 });
    F.cels((P) => P.with(act(t, { x: 640, foot: 880, top: 40, snap: 4.5, keys: [[8.2, 0, 0.012, 0], [8.33, 0.022, 0.05, 0], [8.48, -0.032, -0.028, 0], [9.02, 0.012, 0.01, 0]] }), () => S.bust(P, { t: twos(t), pose: "finger", lift, smear: sm, yaw, look: [lx, ly], expr: ex, glow: 1 + 0.6 * smooth(0.55, 0.9, a), wind: 1.3 })), cam);
    F.cels((P) => { // the light comes to it
      const [tx, ty] = S.TIP, g = smooth(0.45, 1.05, a);
      if (g <= 0) return;
      for (let i = 0; i < 22; i++) {
        const u = i * 0.2856 + 0.3 * hash(i), R = 520, q = [1, 0.66, 0.4, 0.2, 0.07, 0].map((r) => { const v = u + 1.5 * r * (1 - r) + r * 0.5; return [tx + R * r * Math.cos(v), ty - 8 + R * r * Math.sin(v)]; });
        const s = ramp(0, 1, g * 1.6 - 0.6 * hash(i + 9)), head = q.slice(0, 2 + Math.round(s * 4));
        if (s > 0) { P.line(head, [0, 2 + 3 * hash(i + 3), 1], S.GLOW, { add: 0.5, soft: 3, a1: 0.9, wob: 0 }); P.line(head, [0, 1.2, 0.5], S.WHITE, { wob: 0 }); }
      }
      S.glint(P, tx, ty - 12, 10 + 34 * outCubic(ramp(0.8, 1.05, a)));
    }, cam);
    return { bars: 0.11, bloom: 1.1 };
  }],
  // all the light in the sea bends to one curve
  [9.3, (F, t) => {
    const a = t - 9.3, k = smooth(0.05, 1.15, a), cam = { x: 660, y: 356, zoom: mix(1.0, 1.07, smooth(0, 1.35, a)) };
    sea(F, t, 1.15 * (1 - k) + 0.03, [760, -80], 0.5 * (1 - k));
    F.cels((P) => city(P, t, { drain: k }), cam);
    F.cels((P) => { P.fill(FULL, { col: "#08020a", a1: 0.5 * k }); strands(P, twos(t, 24), k, Math.round(mix(24, 28, k))); if (k > 0.75) S.beam(P, CUSP, 7 * ramp(0.75, 1, k), { k: ramp(0.75, 1, k) }); }, cam);
    const [, hx, hy, ang] = held(twos(a), [[0, 350, 576, -0.45], [0.083, 320, 608, -0.7], [0.167, 306, 628, -0.85], [0.25, 348, 552, -0.25], [0.333, 408, 486, 0.24], [0.417, 394, 502, 0.08], [0.5, 382, 516, -0.05], [0.833, 386, 506, 0], [0.917, 392, 494, 0.04]]);
    F.cels((P) => { behind(P, t, 170, 940, 700, [[9.3, 0, 0.03, 0], [9.46, -0.07, 0.07, -0.02], [9.7, 0.11, -0.02, 0.03], [10.2, 0.05, 0.01, 0]], a < 0.25 ? 0.08 : -0.07); S.raised(P, hx + 50, hy + 45, 0.68, { t, shoulder: [258, 590], ang }); }, cam);
    return { bloom: 1.2, bars: 0.07 };
  }],
  // silence: the curve stands over the dark city, and the one who drew it is very small under it
  [10.65, (F, t) => {
    const a = t - 10.65, cam = { x: 660, y: 378, zoom: 1.0 + 0.03 * a }, hold = 10.65, at = { x: 640, y: 566, h: 300 };
    sea(F, hold, 0.04, [700, -80], 0.2);
    F.cels((P) => city(P, hold, { drain: 0.45, blank: [640, 450, 140] }), cam);
    F.cels((P) => {
      P.fill(FULL, { col: "#07020a", a1: 0.62 });
      S.beam(P, CUSP, 7, {});
      terrace(P, 564);
      P.fill(S_ring(640, 456, 130), { col: [1.4, 0.8, 0.3], add: 1, soft: 110, a1: 0.6 });
      P.with(S.at(at), () => { for (const q of S.SEATED_SILHOUETTE) P.line([...q, q[0]], [46, 46], "#fff0c4", { step: 30, wob: 0 }); });
    }, cam);
    F.cels((P) => S.figure(P, { t: hold, ...at, pose: "finger", expr: "calm", glow: 1.6, wind: 0.3, rim: "#fff0c4", acting: act(t, { x: 640, foot: 1326, top: -290, snap: 4, keys: [[10.65, 0, 0, 0], [10.9, 0.02, 0.05, 0]] }) }), cam);
    return { bars: 0.14, bloom: 0.9, sat: 1 };
  }],
  [11.35, (F, t) => {
    const a = t - 11.35, cam = { x: 470 + 24 * a, y: 338, zoom: 1.24 + 0.14 * a, roll: -0.13 }, hold = 10.65, wake = smooth(0.08, 0.25, a);
    const [, swing, drawn, sm, lean] = held(twos(a), [[0, 0.1, 0, undefined, 0.02], [0.083, -0.05, 0, undefined, 0.04], [0.167, 0.55, 0.35, undefined, -0.01], [0.25, 1.13, 1, 0.74, -0.055], [0.333, 1.03, 1, undefined, -0.04]]);
    sea(F, hold, 0.06, [200, -100], 0.35, { zoom: 1.2 });
    const lunge = (x, y) => { const h = Math.max(0, (880 - y) / 840); return [x + lean * 840 * h, y + Math.abs(lean) * 260 * h, 1]; };
    F.cels((P) => P.with(lunge, () => S.bust(P, { t: hold + a, pose: "draw", draw: drawn, swing, smear: sm, smirk: drawn > 0.5, expr: "power", open: 0.3 + 0.65 * wake, glow: 0.8 + 1.4 * wake, yaw: swing < 0.5 ? 0.14 : -0.3, pitch: swing < 0.5 ? 0.12 : -0.02, roll: swing < 0.5 ? 0.06 : -0.07, wind: 0.35 + 1.6 * wake })), cam);
    return { bars: 0.14, bloom: 0.9 + 0.3 * wake, sat: 1 };
  }],
  // it passes
  [11.8, (F, t) => {
    const a = t - 11.8, frame = Math.floor(a * 24 + 1e-3), cam = { x: 660, y: 356, zoom: 1.07 + 0.1 * a };
    if (frame < 3) { // two frames of paper, one of blood
      const paper = frame < 2, bg = paper ? "#fbf3e6" : "#0a0207", fg = paper ? "#0a0207" : "#fbf3e6";
      F.cels((P) => {
        P.fill(FULL, { col: bg });
        for (const T of TOWERS) tower(P, T, { col: paper ? "#0a0207" : C.dark, col2: paper ? "#0a0207" : C.dark, rim: null, ink: fg, inkW: 0 });
        for (const [x, y] of TRUE_AT) P.fill(pierShape(x, y), { col: paper ? "#0a0207" : C.dark, ink: fg, inkW: 0, step: 40 });
        if (paper) P.fill(BELOW, { col: "#0a0207" }); // no paper showing between the towers under the line
        const thick = [40, 62, 50][frame];
        P.line(CUT, [thick * 0.4, thick * 1.35, thick * 0.4], paper ? C.base : G.lit);
        P.line(CUT, [thick * 0.25, thick * 0.9, thick * 0.25], "#fffaf0", { wob: 0 });
        for (let i = 0; i < 26; i++) { const x0 = -40 + 1100 * hash(i + 3), x = x0 < 500 ? x0 : x0 + 260, y = cutY(x), d = hash(i + 8) > 0.5 ? 1 : -1, L = 60 + 240 * hash(i + 12); P.line([[x, y + d * thick * 0.4], [x + (x - 700) * 0.25, y + d * L]], [8, 0], fg, { wob: 0 }); }
      }, cam);
      return { grain: 0.06, bloom: paper ? 0 : 0.7, vig: 0.2, fringe: 0.03 };
    }
    const held = ramp(0.12, 0.3, a), gone = 1 - held;
    sea(F, t, 0.1, [760, -80], 0.3);
    F.cels((P) => city(P, t, { cut: 0, seam: 2 + 4 * held }), cam);
    F.cels((P) => { S.beam(P, CUT, 4 + 7 * gone, { k: 0.35 + 0.65 * gone }); P.line(CUT, [2, 4 + 26 * gone, 2], S.WHITE, { a1: 0.8 * gone, soft: 10, wob: 0 }); }, cam);
    F.cels((P) => witness(P, t), NEAR);
    return { bloom: 1.3, flash: frame === 3 ? 0.9 : 0, flashC: [1, 0.94, 0.8] };
  }],
  // the false skyline slides apart along it, seen from below against the light of the surface
  [12.1, (F, t) => {
    const a = t - 12.1, cam = { x: mix(660, 690, a / 1.9), y: mix(356, 340, a / 1.9), zoom: mix(1.08, 1.0, outCubic(a)) + 0.12 * smooth(0.9, 1.75, a), roll: mix(0, 0.022, smooth(0, 1.8, a)) };
    // towers narrow as they climb away
    const below = (x, y) => { const s = 0.9 + 0.36 * ramp(100, 700, y); return [660 + (x - 660) * s, 668 + (y - 668) * 1.12, s]; };
    const lit = 1 - 0.55 * smooth(0.8, 1.7, a);
    sea(F, t, 0.9 * lit, [700, 40], 1.1 * lit);
    F.cels((P) => P.with(below, () => {
      const open = outCubic(ramp(0, 0.45, a)) * (1 - 0.35 * smooth(0.9, 1.7, a));
      if (open > 0) for (const [h, col, a1] of [[230, [1.0, 0.55, 0.14], 0.55], [90, [1.4, 1.0, 0.4], 0.6]]) P.fill(band(h), { col, add: 1, soft: h * 0.3, a1: a1 * open, wob: 0, step: 40 });
      city(P, t, { cut: a, seam: 6 });
      const f = 1 - smooth(0.1, 0.4, a);
      if (f > 0) S.beam(P, CUT, 8 * f, { k: f });
    }), cam);
    F.cels((P) => {
      for (let i = 0; i < 6; i++) burst(P, a - 0.05 - i * 0.04, 120 + 232 * i, cutY(120 + 232 * i), 9, 320, i % 2 ? G.lit : C.lit, i * 13);
      burst(P, a - 0.55, 420, 640, 16, 520, C.base, 31); burst(P, a - 0.7, 960, 630, 16, 520, G.base, 61);
      bubbles(P, t * 2.4, 34, 120, 1.5);
    }, cam);
    F.cels((P) => witness(P, t), NEAR);
    return { bloom: 1.1, zoomBlur: 0.07 * Math.exp(-a * 9), bars: 0.05 };
  }],
  // the true ones stay where they stand, and the Regent watches the rest go down
  [13.85, (F, t) => {
    const a = t - 13.85, cam = { x: 660, y: 396 - 8 * a, zoom: 1.14 + 0.16 * ramp(0, 0.9, a), roll: -0.03 };
    sea(F, t, 0.35, [500, -60], 0.6);
    F.cels((P) => { city(P, t, { cut: 1.75 + 0.6 * a, seam: 6 }); bubbles(P, t, 22, 200, 0.6); }, cam);
    F.cels((P) => behind(P, t, 990, 1130, 990, [[13.85, 0.04, 0.01, 0], [14.12, -0.05, 0.05, -0.01], [14.45, -0.015, -0.02, 0]], held(twos(a), [[0, -0.06], [0.25, 0.02], [0.33, 0.11], [0.5, 0.08]])[1]), cam);
    return { bars: 0.09, bloom: 1.15 };
  }],
  // the Regent lowers its hand; what is left burns behind it
  [14.75, (F, t) => {
    const a = t - 14.75, cam = { x: mix(610, 630, a), y: mix(372, 350, a), zoom: mix(1.1, 1.03, outCubic(a)), roll: 0.075 };
    sea(F, t, 0.3, [830, -40], 1.1);
    F.cels((P) => { P.with((x, y) => [x + 330, y + 90], () => hall(P, t, false)); column(P, 60, 790, 110, 0.5, 2, { broken: true }); stair(P, 660); for (const at of [[830, 330], [990, 270], [1130, 372]]) pier(P, at, 0.7, t); dark(P); shaft(P, 420, 700, 0.55); S.coral(P, 1150, 700, -1.9, 190, 44, { t, seed: 5, col: C.dark, lit: C.base }); mound(P, 1160, 704, 110); bubbles(P, t, 26, 300); }, cam);
    const [, lift, sm] = held(twos(a), [[0, 1], [0.25, 1.1], [0.333, 0.62, 1.1], [0.417, 0.14, 0.62], [0.5, 0]]);
    const acting = act(t, { x: 640, foot: 1326, top: -290, snap: 3.5, keys: [[14.75, -0.02, -0.01, 0], [15.0, -0.035, -0.02, 0], [15.17, 0.045, 0.035, 0.01], [15.55, 0.01, -0.008, 0]] });
    F.cels((P) => S.figure(P, { t: twos(t), x: 420, y: 745, h: 740, expr: "calm", pose: "finger", lift, smear: sm, acting, wind: 1.5, yaw: 0.26, pitch: held(twos(a), [[0, -0.05], [0.42, 0.04], [0.5, 0.11], [0.75, 0.05]])[1], roll: 0.03, open: a > 0.75 ? 0.62 : 0.9, glow: 1.2 }), cam);
    return { bloom: 1.05, bars: 0.05 };
  }],
  // daylight: the Regent turns to light on the pup's own spot, and the pup is there
  [15.9, (F, t) => {
    const a = t - 15.9, z = mix(1.55, 1, smooth(0.35, 1.2, a)), u = smooth(0.35, 1.2, a);
    const cam = { x: mix(PUP[0], 640, u), y: mix(PUP[1] - 110, 360, u), zoom: z };
    const still = a < 0.5, mx = PUP[0], my = PUP[1] - 5;
    F.sky(still ? "CLEAN" : "PLATE", { t, tex: F.plate(Math.max(0, a - 0.5)), aa: 0, ...cam });
    if (still) F.cels((P) => { // it stands on the sand where the pup lay
      P.fill(S_ring(PUP[0], 634, 100).map(([px, py]) => [px, 634 + (py - 634) * 0.14]), { col: "#3a4a5a", a1: 0.5, soft: 9 });
      S.figure(P, { t: twos(t), x: PUP[0], y: PUP[1] + 70, h: 410, throne: false, expr: "calm", wind: 1.8, open: a > 0.25 ? 0.2 : 0.9, acting: act(t, { x: 640, foot: 1326, top: -290, snap: 4, keys: [[15.9, 0, 0.04, 0], [16.05, 0, -0.035, 0], [16.25, 0, 0.11, 0]] }) });
    }, cam);
    if (!still && a < 0.75) F.cels((P) => { // the shape of light rounds and draws down into the pup over three drawings
      const [, k, wide] = held(twos(a - 0.5), [[0, 0.92, 1.05], [0.083, 0.6, 1.25], [0.167, 0.36, 1.35]]);
      P.with((px, py) => [mx + (px - mx) * k * wide, my + 20 + (py - my - 20) * k, k], () => P.with(S.at({ x: PUP[0], y: PUP[1] + 70, h: 410 }), () => blaze(P, S.SILHOUETTE, 1, 640, 330)));
    }, cam);
    if (!still && a < 1.3) F.cels((P) => {
      // the light over the whole pup thins away
      const fade = 1 - smooth(0.54, 0.9, a);
      if (a >= 0.54 && fade > 0) P.fill(S_ring(mx, my, 105), { col: [1.3, 1.08, 0.62], a1: 0.98 * fade, soft: 40 });
      motes(P, ramp(0.5, 1.22, a), mx, my);
    }, cam);
    const out = 1 - smooth(0.6, 1.2, a);
    return { flash: a < 0.083 || (a >= 0.5 && a < 0.54) ? 0.85 : 0, flashC: [1, 0.95, 0.82], bloom: 0.55 * out, vig: 0, grain: 0.03 * out, fringe: 0, sat: 1 };
  }],
];

export const load = async (F) => {
  F.shader("PALACE", PALACE);
  F.shader("SINK", SINK);
  F.shader("CLEAN", CLEAN);
  await F.loadPlates("p-caustic");
};

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 16.6 ? [0, 0] : shake(t, HITS);
  const o = SHOTS[i][1](F, t);
  // the clean plate: nothing on it
  F.end(t >= 17.2 - 1e-6 ? { t, bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 } : { t, ...o });
}
