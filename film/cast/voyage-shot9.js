// 9: the deep. A mountain splits along one seam and an amber eye opens in it, very slowly. The captain, small in front, looks the other way.
import { hash, ramp, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";
import { glsl } from "../gl.js";
import { flat, oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { at, deep, LOOK } from "./voyage-kit.js";

const E = [905, 338], TILT = -0.09;
// two ranges of rock in the water. uK: how far the eye is open; its amber is the only warm light on the stone
const MOUNT = glsl`
float peaks(float x, float a[12], float x0, float step) { float u = clamp((x - x0) / step, 0., 10.999); int i = int(u); return mix(a[i], a[i + 1], fract(u)); }
float crag(float x, float s) { return 46. * (abs(noise(vec2(x * .021, s)) - .5) * 2. - .35) + 16. * (noise(vec2(x * .085, s + 7.)) - .5); }
float stone(vec2 p) { vec2 q = mat2(.94, -.34, .34, .94) * p; q += 46. * (vec2(fbm(p * .008), fbm(p * .008 + 9.)) - .5); float s = 0., a = .62, w = 1.; q *= vec2(.0042, .0098); for (int i = 0; i < 3; i++) { float n = 1. - abs(noise(q) * 2. - 1.); n *= n; s += a * n * w; w = clamp(n * 1.8, 0., 1.); q = mat2(1.6, 1.2, -1.2, 1.6) * q + 5.7; a *= .45; } return s; }
void main() {
  vec2 p = sheet(); float x = p.x; vec4 col = vec4(0);
  float far = 470. + 150. * sin(x * .0062 + 2.) - 110. * exp(-pow((x - 330.) / 170., 2.)) + crag(x * .8, 31.);
  if (p.y > far) {
    float d = p.y - far; vec3 c = mix(vec3(.035, .09, .25), vec3(.012, .022, .09), smoothstep(0., 220., d));
    c = mix(c, vec3(.08, .2, .45), smoothstep(7., 3., d));
    col = vec4(c, 1);
  }
  float ys[12] = float[](900., 760., 600., 420., 315., 170., 218., 82., 132., 8., 52., -90.);
  float top = peaks(x, ys, 290., 82.) + crag(x, 3.);
  if (p.y > top) {
    float d = p.y - top, e = 3.; float h = stone(p);
    vec2 g = vec2(stone(p + vec2(e, 0)) - h, stone(p + vec2(0, e)) - h) / e;
    vec3 n = normalize(vec3(-g * 95., 1.));
    vec3 c = mix(vec3(.022, .035, .105), vec3(.008, .01, .045), smoothstep(100., 700., d));
    float cold = dot(n, normalize(vec3(-.6, -.75, .35)));
    c = mix(c, vec3(.045, .1, .24), smoothstep(.3, .34, cold)); c = mix(c, vec3(.09, .21, .42), smoothstep(.68, .7, cold) * smoothstep(420., 40., d));
    vec2 r = p - uB.xy; float cs = cos(.09), sn = sin(.09); vec2 q = mat2(cs, sn, -sn, cs) * r;
    float eye = length(q / vec2(300., 190.));
    float amber = dot(n, normalize(vec3(-r, 120.))), reach = uK * exp(-pow(length(r * vec2(.8, 1.15)) / 290., 2.));
    c += vec3(1.25, .46, .05) * reach * (smoothstep(.4, .42, amber) * .42 + smoothstep(.76, .77, amber) * .5 + .1);
    float band = fract((p.y + .32 * p.x + 60. * fbm(p * .006)) / 74.);
    c *= 1. - .6 * smoothstep(.09, .04, band) * smoothstep(.35, .55, noise(p * .02));
    c += vec3(.05, .12, .26) * smoothstep(.1, .13, band) * smoothstep(.17, .13, band) * smoothstep(.4, .6, noise(p * .013 + 4.));
    float crack = abs(q.y + 26. * (noise(vec2(q.x * .018, 4.)) - .5) + 9. * (noise(vec2(q.x * .09, 2.)) - .5));
    float along = smoothstep(560., 240., abs(q.x)) * step(215., abs(q.x));
    c = mix(c, vec3(.002, .002, .012), smoothstep(8. * along + .01, 2. * along, crack) * along);
    c += vec3(1.6, .6, .05) * uK * along * exp(-crack / 9.) * smoothstep(520., 230., abs(q.x));
    c *= 1. - .55 * smoothstep(1.15, .75, eye) * (1. - .6 * uK);
    c = mix(c, vec3(.2, .48, .85), smoothstep(16., 11., d) * smoothstep(.2, .6, noise(vec2(x * .03, 1.)) + .25));
    c = mix(c, vec3(.004, .004, .025), smoothstep(6., 4., d));
    col = vec4(c, 1);
  }
  o = col;
}`;

const turnTo = (x, y) => { const c = Math.cos(TILT), n = Math.sin(TILT); return [E[0] + (x - E[0]) * c - (y - E[1]) * n, E[1] + (x - E[0]) * n + (y - E[1]) * c, 1]; };
const cold = (k) => (c) => c && rgb(c).map((v, i) => v * [0.46, 0.56, 0.92][i] * k + [0, 0.008, 0.04][i]);
function sunk(P, k = 1) {
  const D = Object.create(P), c = cold(k);
  D.fill = (q, f = {}) => (f.add ? null : P.fill(q, { ...f, col: c(f.col), col2: c(f.col2), shade: c(f.shade), rim: c(f.rim) }));
  D.line = (q, w, col, f = {}) => P.line(q, w, c(col), f);
  return D;
}

function eye(P, t, open) {
  P.with(turnTo, () => {
    const [C, Y] = E, up = mix(5, -112, open), dn = mix(13, 86, open);
    const top = [[C - 252, Y + 8, 1], [C - 196, Y + up * 0.42, 1], [C - 118, Y + up * 0.86, 1], [C - 52, Y + up * 0.82], [C + 18, Y + up, 1], [C + 112, Y + up * 0.8, 1], [C + 168, Y + up * 0.62, 1], [C + 252, Y - 10, 1]];
    const bot = [[C + 184, Y + dn * 0.52, 1], [C + 98, Y + dn * 0.9, 1], [C + 6, Y + dn, 1], [C - 78, Y + dn * 0.78, 1], [C - 172, Y + dn * 0.56, 1]];
    const hole = [...top, ...bot], c = { clip: hole, wob: 0 };
    P.fill(hole, { col: "#140702", ink: "#03040f", inkW: 8 });
    if (open > 0.015) {
      P.fill(oval(C, Y - 14, 250, 150, 30), { ...c, col: "#5a2404", col2: "#c87408", grad: [C, Y - 110, C, Y + 90], hard: 0.2 });
      P.fill(oval(C - 6, Y - 8, 124, 128, 40), { ...c, col: [1.7, 1.2, 0.16], col2: [0.8, 0.22, 0.015], grad: [C, Y + 96, C, Y - 110], hard: 0.25, ink: "#2a0c02", inkW: 11 });
      for (let i = 0; i < 70; i++) { const a = (i / 70) * 6.2832 + 0.05 * hash(i), r0 = 30 + 40 * hash(i + 3), r = 118 - 36 * hash(i + 1); P.line([[C - 6 + r0 * 0.6 * Math.cos(a), Y - 8 + r0 * Math.sin(a)], [C - 6 + r * Math.cos(a + 0.04), Y - 8 + r * Math.sin(a + 0.04)]], [4, 0], i % 3 === 0 ? "#fff09a" : i % 3 === 1 ? "#8a2e02" : "#e88810", { ...c, a1: 0.85 }); }
      const w = mix(46, 22, open) + 3 * Math.sin(t * 2);
      P.fill([[C - 6, Y - 128, 1], [C - 6 + w, Y - 8], [C - 6, Y + 112, 1], [C - 6 - w, Y - 8]], { ...c, col: "#05010a", ink: "#ffb020", inkW: 5 });
      P.fill(oval(C - 62, Y - 46, 30, 17, 14), { ...c, col: [2.3, 2.1, 1.8] });
      P.fill(oval(C + 46, Y + 40, 9, 7, 10), { ...c, col: [1.9, 1.6, 1.2] });
      P.fill([[C - 260, Y - 160], [C + 260, Y - 160], [C + 260, Y + up * 0.55], [C, Y + up * 0.52], [C - 260, Y + up * 0.25]], { clip: hole, col: "#1c0410", a1: 0.62, soft: 16 });
    }
    const glow = [1.7 * open, 0.72 * open, 0.06 * open];
    const upper = [[C - 310, Y - 2], ...top.map(([x, y]) => [x, y - 3, 1]), [C + 320, Y - 26], [C + 236, Y + up - 46, 1], [C + 150, Y + up - 30, 1], [C + 60, Y + up - 66, 1], [C - 40, Y + up - 44, 1], [C - 150, Y + up - 58, 1], [C - 224, Y + up * 0.6 - 30, 1]];
    P.fill(upper, { col: "#0a1130", col2: "#1a2c5c", grad: [C, Y + up - 66, C, Y], hard: 0.45, ink: "#03040f", inkW: 8, rim: "#3a7cc4", rimW: 14, rimDir: [-0.3, -0.95], tex: 0.5 });
    const lower = [[C - 310, Y + 14], [C - 172, Y + dn * 0.56 + 3, 1], [C - 78, Y + dn * 0.78 + 3, 1], [C + 6, Y + dn + 3, 1], [C + 98, Y + dn * 0.9 + 3, 1], [C + 184, Y + dn * 0.52 + 3, 1], [C + 306, Y - 2], [C + 226, Y + dn + 24, 1], [C + 130, Y + dn + 40, 1], [C + 40, Y + dn + 66, 1], [C - 60, Y + dn + 36, 1], [C - 160, Y + dn + 50, 1], [C - 236, Y + dn * 0.5 + 24, 1]];
    P.fill(lower, { col: "#141c40", col2: "#070a1e", grad: [C, Y + dn, C, Y + dn + 60], hard: 0.4, ink: "#03040f", inkW: 8, tex: 0.5 });
    if (open > 0.02) {
      P.line(top.map(([x, y]) => [x, y - 9]), [0, 7, 9, 8, 9, 7, 5, 0], glow, { a1: 0.9, wob: 2.5 });
      P.line([...bot].reverse().map(([x, y]) => [x, y + 10]), [0, 9, 11, 9, 0], glow, { wob: 2.5 });
      P.fill(oval(C, Y, 330, 200, 30), { col: [0.5 * open, 0.25 * open, 0.02 * open], add: 1, soft: 160, a1: 0.8, wob: 0 });
      for (let i = 0; i < 36; i++) { const u = (hash(i + 7) + t * (0.5 + 0.5 * hash(i))) % 1, x = C - 230 + 460 * hash(i + 11), y = Y + up * 0.8 + 260 * u * u + 10 * u, r = (1.5 + 6 * hash(i + 2) ** 3) * (1 - u * 0.5); if (open > 0.15 + 0.6 * hash(i + 5)) P.fill([[x, y - r * 1.4, 1], [x + r, y, 1], [x, y + r, 1], [x - r, y, 1]], { col: u < 0.45 ? [1.2, 0.66, 0.16] : "#0a1030", wob: 0 }); }
    }
  });
}

// what grows and lies on the slopes: it is the size of these that makes the rock a mountain
function slopes(P, t, open) {
  const tree = (x, y, h, lean) => {
    P.line([[x, y + 6], [x + lean * h * 0.3, y - h * 0.55], [x + lean * h, y - h]], [h * 0.11, h * 0.06, 0], "#050a20");
    for (let i = 0; i < 4; i++) { const u = 0.25 + 0.18 * i, m = i % 2 ? 1 : -1, bx = x + lean * h * u, by = y - h * u; P.line([[bx, by], [bx + m * h * 0.2, by - h * 0.12], [bx + m * h * 0.26 + 2 * Math.sin(t * 2 + i + x), by - h * 0.34]], [h * 0.06, h * 0.035, 0], "#050a20"); }
  };
  for (const [x, y, h, l] of [[502, 508, 34, -0.2], [520, 478, 52, 0.1], [545, 450, 30, 0.2], [630, 322, 44, -0.15], [648, 314, 26, 0.1], [742, 222, 36, 0.2], [760, 214, 58, -0.1], [888, 128, 30, 0.15], [908, 132, 46, -0.2], [1052, 70, 38, 0.1], [1076, 62, 24, -0.1]]) tree(x, y, h, l);
  const x = 598, y = 432;
  P.fill([[x - 34, y - 10, 1], [x - 12, y - 6], [x + 36, y - 22, 1], [x + 24, y + 4], [x - 20, y + 8]], { col: "#2a4a7c", col2: "#0c1838", grad: [x, y - 20, x, y + 8], hard: 0.5, ink: "#02030c", inkW: 3 });
  for (const [dx, h, l] of [[-6, 46, -10], [14, 32, -4]]) { P.line([[x + dx, y - 8], [x + dx + l, y - h]], [3.5, 2], "#2a4a7c"); P.line([[x + dx + l - 14, y - h + 9], [x + dx + l + 13, y - h + 3]], [2.5, 2.5], "#2a4a7c"); }
  P.fill([[x - 16 - 6, y - 36], [x + 2, y - 38], [x - 6, y - 22], [x - 14, y - 26, 1]], { col: "#3c6498", ink: "#02030c", inkW: 2 });
  if (open > 0.3) P.line([[x + 36, y - 23], [x + 8, y - 12]], [3, 0], [1.2 * open, 0.6 * open, 0.1], { wob: 0 });
  for (const [kx, ky, h] of [[470, 590, 90], [486, 580, 130], [508, 556, 70], [690, 650, 150], [718, 660, 110], [1180, 610, 180], [1212, 600, 130]]) P.line([[kx, ky + 60], [kx + 12 * Math.sin(t * 1.7 + kx), ky], [kx - 8 + 20 * Math.sin(t * 1.7 + kx + 2), ky - h]], [13, 9, 0], "#071430");
}

function school(P, t) {
  for (let i = 0; i < 34; i++) {
    const u = hash(i + 3), v = hash(i + 41), x = 1270 - 300 * t - 330 * u - 30 * Math.sin(v * 9), y = 462 + 90 * (v - 0.5) * (1 - 0.5 * Math.abs(u - 0.5)) + 70 * (u - 0.5) + 7 * Math.sin(t * 7 + i) - 30 * t, s = 0.45 + 0.6 * hash(i + 9) ** 2, f = 4 * Math.sin(t * 22 + i * 2);
    const q = [[x - 15 * s, y, 1], [x - 5 * s, y - 6 * s], [x + 8 * s, y - 2 * s], [x + 19 * s, y - (9 - f * 0.4) * s, 1], [x + 16 * s, y + f * 0.3], [x + 19 * s, y + (9 + f * 0.4) * s, 1], [x + 8 * s, y + 2 * s], [x - 5 * s, y + 5 * s]];
    P.fill(q, { col: "#061028", ink: "#3c8ad0", inkW: 1.6, wob: 0 });
  }
}

export function shot9(F, t) {
  if (!F.air.V9_MOUNT) F.shader("V9_MOUNT", MOUNT);
  const d = twos(t), open = smooth(0.06, 0.88, t), k = ramp(0, 0.9, t);
  const far = { x: 662 + 24 * k, y: 352 - 4 * k, zoom: 1.0 + 0.075 * k };
  deep(F, t * 0.6, 0.86);
  F.sky("V9_MOUNT", { t, k: open, b: [E[0], E[1], 0, 0], blend: "over", ...far });
  F.cels((P) => { slopes(P, t, open); eye(P, t, open); }, far);
  F.cels((P) => school(P, t), { x: 640 + 30 * k, y: 360, zoom: 1.0 + 0.11 * k });
  F.cels((P) => {
    const who = { t: d, lid: 0.34, shade: 0.85, sure: 0.75, yaw: -0.46, pitch: 0.06 };
    if (open > 0.04) at(P, { x: 262 + 4 + 6 * open, y: 500 - 3, s: 0.8 }, () => H.bust(flat(P, [1.3 * open, 0.62 * open, 0.08 * open]), who), 640, 250);
    at(P, { x: 262, y: 500, s: 0.8 }, () => H.bust(sunk(P, 1.04), { ...who, rim: "#6ab0f0" }), 640, 250);
    S.rail(sunk(P, 0.62), { t: t * 0.3, y: 662 });
  }, { x: 640 - 12 * k, y: 360, zoom: 1 + 0.035 * k });
  F.cels((P) => {
    const arc = (a0, a1, r, w, col, al) => P.line(Array.from({ length: 16 }, (_, i) => { const g = mix(a0, a1, i / 15); return [222 + Math.cos(g) * r, 530 + Math.sin(g) * r * 0.96]; }), [0, w, w * 0.6, 0], col, { a1: al, wob: 0 });
    arc(3.5, 4.6, 462, 13, "#bfe6ff", 0.85); arc(3.75, 4.35, 438, 6, "#e8c8ff", 0.7);
    arc(-1.25, 0.05, 462, 7, [1.2 * open + 0.25, 0.6 * open + 0.55, 1 - 0.7 * open], 0.8); arc(-1.6, -0.6, 462, 3, "#9fffe0", 0.55);
  }, { x: 640 - 12 * k, y: 360, zoom: 1 + 0.035 * k });
  return { ...LOOK, bars: 0.115, vig: 0.42, bloom: 0.55, grain: 0.03, sat: 1.1 };
}
