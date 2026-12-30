// 7: aboard, over the captain's shoulder: the sea ends under the bow, one weightless breath, the tip (0.85). Then the bow straight at us,
// and straight down the fall as the ship drops away into the dark.
import { hash, inCubic, ramp, smooth, twos } from "../fx.js";
import { curve, mix, rgb } from "../painter.js";
import { glsl } from "../gl.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { figurehead } from "./voyage.js";
import { at, falls, LOOK, soap, updraft } from "./voyage-kit.js";

export const TIP = 0.85;
const { INK, SAILW, CORAL, SUN, NAVY, rose } = H;

// the lip of the world and what pours off it. L: the ends' y and the bulge toward us; V: where the sheets' lines meet
const LIP = `
float lipY(float x, vec3 L) { float u = x / 1280.; return mix(L.x, L.y, u) + L.z * 4. * u * (1. - u) + 7. * (noise(vec2(x * .02, uT * 5.)) - .5); }
vec3 falls(vec2 p, vec3 L, vec2 V, vec3 c) {
  float yl = lipY(p.x, L), u = p.x;
  for (int i = 0; i < 3; i++) u = V.x + (p.x - V.x) * (lipY(u, L) - V.y) / (p.y - V.y);
  float y0 = lipY(u, L), sc = (p.y - V.y) / (y0 - V.y), k = (p.y - y0) / abs(V.y - y0);
  c = mix(vec3(.05, .07, .3), vec3(.012, .012, .085), smoothstep(yl, yl + 330., p.y));
  float at[9] = float[](-130., 55., 250., 405., 560., 790., 965., 1150., 1350.);
  float wide[9] = float[](62., 78., 34., 56., 26., 84., 40., 70., 58.);
  float len[9] = float[](.8, .62, .9, .48, .72, .84, .55, .92, .7);
  for (int i = 0; i < 9; i++) {
    float f = float(i), x = u - at[i] - 30. * (noise(vec2(f * 7., k * 5. - uT * 3.)) - .5);
    float d = (abs(x) - wide[i] * (1. - .35 * k / len[i])) * sc;
    float end = (len[i] * (V.y < y0 ? 2.2 : 1.) + .14 * (noise(vec2(x * .09 + f, uT * 2.)) - .5) - k) * abs(V.y - y0);
    d = max(d, -end);
    if (d > 3.) continue;
    float s = noise(vec2(x * .075 + f * 3., k * 7. - uT * 8.));
    vec3 w = mix(vec3(.04, .24, .68), vec3(.13, .55, .95), smoothstep(.44, .47, s + .14 * step(x, -wide[i] * .3)));
    w = mix(w, vec3(.82, 1.02, 1.14), smoothstep(.68, .7, s));
    w = mix(w, vec3(1.15, 1.22, 1.28), smoothstep(34., 6., p.y - yl));
    w = mix(w, vec3(.025, .05, .24), smoothstep(.25, 1., k / len[i]) * .85);
    c = mix(w, vec3(.006, .012, .09), smoothstep(-4.5, -3., d));
    c = mix(c, vec3(.012, .012, .085), smoothstep(1., 3., d));
  }
  return c;
}
vec3 lipBand(vec2 p, vec3 L, vec3 c) {
  float u = p.x / 1280., yl = lipY(p.x, L), thick = 30. + 20. * sin(3.14159 * clamp(u, 0., 1.));
  float top = yl - thick + 9. * (noise(vec2(p.x * .045, uT * 6.)) - .5), bot = yl + 16. * pow(noise(vec2(p.x * .05, uT * 4.)), 2.);
  if (p.y > top - 5. && p.y < bot + 5.) {
    float h = (p.y - top) / (bot - top);
    vec3 w = mix(vec3(1.3, 1.36, 1.42), vec3(.55, .86, 1.08), smoothstep(.56, .6, h + .3 * (noise(vec2(p.x * .03 - uT * 3., p.y * .05)) - .5)));
    w = mix(w, vec3(.2, .55, .92), smoothstep(.84, .87, h));
    c = mix(vec3(.02, .05, .24), w, smoothstep(0., 2., p.y - top) * smoothstep(0., 2., bot - p.y));
  }
  return c;
}`;
// uB: horizon y, the near edge's y, how far the ship has run, roll. uK: how far over the lip we are
const AHEAD = glsl`
${LIP}
void main() {
  vec2 p = sheet() - vec2(640, 360); float cs = cos(uB.w), sn = sin(uB.w); p = mat2(cs, -sn, sn, cs) * p + vec2(640, 360);
  float H = uB.x, y = p.y - H;
  vec3 c = mix(vec3(.66, .9, 1.), vec3(.16, .52, .95), smoothstep(0., -170., y)); c = mix(c, vec3(.04, .17, .62), smoothstep(-160., -420., y));
  float cl = fbm(vec2(p.x * .005 + uT * .04, y * .017)), cy = smoothstep(-200., -30., y);
  c = mix(c, vec3(.72, .83, 1.), smoothstep(.56, .57, cl + .1 * cy)); c = mix(c, vec3(1.06, 1.04, 1.), smoothstep(.62, .63, fbm(vec2(p.x * .005 + uT * .04, y * .017 + .12)) + .1 * cy) * step(y, 0.));
  if (y > 0.) c = mix(mix(vec3(.62, .9, 1.), vec3(.05, .09, .36), smoothstep(0., 60., y)), vec3(.012, .012, .085), smoothstep(60., 320., y));
  float edge = uB.y + 18. * (noise(vec2(p.x * .024, uT * 7.)) - .5) + 9. * (noise(vec2(p.x * .09, uT * 11.)) - .5);
  if (y > 0. && p.y > edge) {
    float z = 170. / (y + 6.); vec2 w = vec2((p.x - 640.) * z * .02, z * 4. + uB.z);
    vec3 sea = mix(vec3(.4, .8, .98), vec3(.03, .3, .72), smoothstep(10., 260., y));
    float n = noise(w * vec2(1.3, 1.9)) * .65 + noise(w * vec2(3.6, 3.)) * .35;
    sea = mix(sea, vec3(.02, .16, .5), smoothstep(.4, .37, n));
    sea = mix(sea, vec3(.16, .66, .94), smoothstep(.58, .6, n));
    sea = mix(sea, vec3(1.05, 1.12, 1.16), smoothstep(.72, .735, n));
    float run = noise(vec2((p.x - 640.) * z * .11, z * .7 + uB.z * .5));
    sea = mix(sea, vec3(1.1, 1.16, 1.2), smoothstep(.7, .72, run) * .8);
    c = mix(sea, vec3(1.3, 1.38, 1.45), smoothstep(30., 8., p.y - edge));
  }
  float spill = smoothstep(.45, .75, noise(vec2(p.x * .06, p.y * .012 + uT * -6.)));
  float past = edge - p.y;
  if (y > 0. && past >= 0.) {
    c *= 1. - .5 * smoothstep(110., 10., past) * smoothstep(20., 80., y);
    c = mix(c, vec3(.7, .94, 1.05), spill * smoothstep(34., 0., past) * .9);
    c = mix(c, vec3(1.25, 1.32, 1.4), smoothstep(10., 3., past));
  }
  if (uK > .001) {
    vec2 q = sheet(); vec3 L = mix(vec3(uB.y, uB.y, 0.), vec3(246., 322., 92.), uK); float yl = lipY(q.x, L);
    if (y > 0. && q.y < yl) {
      float z = 170. / (y + 6.); vec2 w = vec2((p.x - 640.) * z * .02, z * 4. + uB.z);
      float n = noise(w * vec2(1.3, 1.9)) * .65 + noise(w * vec2(3.6, 3.)) * .35;
      vec3 sea = mix(vec3(.45, .84, 1.), vec3(.04, .34, .76), smoothstep(4., 90., y));
      sea = mix(sea, vec3(.02, .18, .55), smoothstep(.42, .39, n)); sea = mix(sea, vec3(1.05, 1.12, 1.16), smoothstep(.66, .675, n));
      c = mix(c, sea, smoothstep(0., .3, uK));
    }
    if (q.y > yl && q.y < yl + uK * 900.) c = falls(q, L, vec2(735., 770.), c);
    c = mix(c, lipBand(q, L, c), smoothstep(0., .2, uK));
  }
  o = vec4(c, 1);
}`;
// looking up from under the edge: a band of sky, the lip, its water pouring down past us. uB: the lip's ends and bulge
const DROP = glsl`
${LIP}
void main() {
  vec2 p = sheet(); vec3 L = uB.xyz;
  vec3 c = mix(vec3(.1, .4, .9), vec3(.6, .88, 1.), smoothstep(50., 170., p.y));
  c = mix(c, vec3(1.06, 1.04, 1.), smoothstep(.6, .61, fbm(vec2(p.x * .006 + uT * .1, p.y * .02))));
  float yl = lipY(p.x, L);
  if (p.y > yl) c = falls(vec2(p.x, yl + (p.y - yl) / (1. + 1.6 * uB.w)), L, vec2(860., -520.), c);
  o = vec4(lipBand(p, L, c), 1);
}`;
const WOOD = { col: "#d8924a", col2: "#6e3418", ink: INK, tex: 0.3 };

// the deck running away to the bow, the figurehead's back at its end
function deck(P, t, float_) {
  const bx = 800, by = 505;
  const floor = [[-160, 800, 1], [bx - 130, by + 6, 1], [bx, by - 20], [bx + 130, by + 6, 1], [1500, 800, 1]];
  P.fill(floor, { col: "#8a5030", col2: "#e8a860", grad: [bx, 760, bx, 500], hard: 0.35, ink: INK, inkW: 7, tex: 0.3 });
  for (let i = -8; i <= 8; i++) P.line([[bx + i * 13, by - 6], [bx + i * 118, 800]], [2, 8], "#4a2214", { clip: floor, a1: 0.85 });
  for (const [u, k] of [[0.18, 1], [0.34, -2], [0.55, 3], [0.8, -1]]) { const y = by + (800 - by) * u, w = 13 + 105 * u; P.line([[bx + k * w, y], [bx + (k + 1) * w, y + 2]], [2 + 6 * u, 2 + 6 * u], "#3c1a10", { clip: floor }); }
  for (const m of [-1, 1]) {
    const run = (u) => [bx + m * (130 + 700 * u * u + 130 * u), by + 6 + 260 * u * u + 30 * u];
    const lift = (u) => 24 + 92 * u;
    for (const u of [0.02, 0.2, 0.42, 0.68, 0.95]) { const [x, y] = run(u), h = lift(u), w = 6 + 15 * u; P.fill([[x - w, y - h, 1], [x + w, y - h, 1], [x + w * 1.3, y + 10, 1], [x - w * 1.3, y + 10, 1]], { ...WOOD, grad: [x - w, y, x + w, y], hard: 0.5, inkW: 4 + 3 * u, rim: "#a8f0ff", rimW: w * 0.6, rimDir: [-m, -0.4] }); }
    const top = [0, 0.2, 0.42, 0.68, 0.95, 1.15].map((u) => { const [x, y] = run(u); return [x, y - lift(u)]; });
    P.line(top, [14, 22, 32, 44, 58], INK); P.line(top, [8, 14, 22, 31, 42], "#c87c3c"); P.line(top.map(([x, y], i) => [x, y - 3 - i * 2.4]), [2, 3, 5, 7, 9], "#ffdf9a");
  }
  const hx = bx, hy = by - 62 - 12 * float_;
  P.fill([[hx - 30, hy + 20, 1], [hx + 30, hy + 20, 1], [hx + 44, by + 24, 1], [hx - 44, by + 24, 1]], { ...WOOD, grad: [hx - 40, hy, hx + 40, hy], hard: 0.5, inkW: 6 });
  const petal = (a, r0, r1, w, col, col2) => { const c = Math.cos(a), s = Math.sin(a), q = (r, v, k) => [hx + r * c - v * s, hy + r * s + v * c, ...(k ? [k] : [])]; P.fill([q(r0, -w), q((r0 + r1) * 0.52, -w * 0.86), q(r1, 7 * Math.sin(t * 7 + a * 3), 1), q((r0 + r1) * 0.55, w * 0.7), q(r0, w)], { col, col2, grad: [...q(r0, 0), ...q(r1, 0)], hard: 0.5, ink: INK, inkW: 5, rim: "#fff6c8", rimW: 8, rimDir: [0.1, -1] }); };
  for (let i = 0; i < 14; i++) petal(((i + 0.5) / 14) * 6.2832, 48, 144, 26, "#c8420e", "#f08a1c");
  for (let i = 0; i < 14; i++) petal((i / 14) * 6.2832, 48, 118, 24, SUN.base, SUN.lit);
  const skull = oval(hx, hy + 2, 68, 66, 26);
  P.fill(skull, { col: "#59607e", col2: "#aab0c8", grad: [hx - 20, hy + 50, hx + 20, hy - 50], hard: 0.5, ink: INK, inkW: 7, rim: "#e8fcff", rimW: 16, rimDir: [0.2, -1] });
  for (const [x, y, r] of [[-28, -18, 9], [-6, -2, 6], [-20, -40, 7]]) P.fill(oval(hx + x, hy + y, r, r * 0.8, 10), { col: "#434a68", a1: 0.8, clip: skull });
  P.fill(oval(hx + 62, hy + 20, 38, 30, 18), { col: "#e4d8c4", col2: "#fff6e4", grad: [hx + 40, hy + 46, hx + 90, hy], hard: 0.5, ink: INK, inkW: 6 });
  P.fill(oval(hx + 88, hy + 4, 13, 10, 10), { col: "#1c1630", ink: INK, inkW: 3 });
  P.line([[hx + 16, hy - 14], [hx + 32, hy - 24], [hx + 48, hy - 12]], [3, 9, 3], INK);
  for (const [dy, ey] of [[14, 0], [24, 30], [34, 60]]) { const q = [[hx + 78, hy + dy], [hx + 130, hy + dy - 4], [hx + 176, hy + ey]]; P.line(q, [7, 5, 0], INK); P.line(q.map(([x, y]) => [x, y - 3]), [3, 2, 0], "#f4fbff"); }
}

// the captain from behind, his cheek and whiskers turned to the bow. lift: the hat coming off his head
function back(P, t, lift) {
  const X = 286, Y = 420, rim = "#9fe8ff";
  for (const m of [-1, 1]) P.fill([[X + m * 110, 566], [X + m * 232, 612], [X + m * 292, 700], [X + m * 300, 820], [X + m * 120, 820]], { col: "#3e435e", col2: "#8a90ac", grad: [X, 800, X + m * 260, 600], hard: 0.55, tex: 0.25, ink: INK, inkW: 8, rim, rimW: 14, rimDir: [m * 0.9, -0.5] });
  const vest = [[X - 108, 530, 1], [X, 560], [X + 108, 530, 1], [X + 196, 590], [X + 214, 700], [X + 206, 820, 1], [X - 206, 820, 1], [X - 214, 700], [X - 196, 590]];
  P.fill(vest, { col: "#a8161c", col2: "#ee4430", grad: [X - 200, 760, X + 200, 560], hard: 0.55, ink: INK, inkW: 9, rim: "#ffb0a0", rimW: 16, rimDir: [0.8, -0.6], tex: 0.12 });
  P.line([[X, 562], [X + 4, 700], [X, 820]], [6, 8, 8], "#6a0a14", { clip: vest });
  for (const m of [-1, 1]) P.line([[X + m * 108, 536], [X + m * 150, 640], [X + m * 140, 760]], [4, 13, 3], "#6a0a14", { clip: vest });
  P.line([[X - 112, 528], [X - 50, 556], [X, 566], [X + 50, 556], [X + 112, 528]], [10, 20, 20, 20, 10], INK); P.line([[X - 108, 527], [X - 50, 553], [X, 562], [X + 50, 553], [X + 108, 527]], [5, 11, 11, 11, 5], "#d8301c");
  const skull = oval(X, Y, 122, 124, 30);
  P.fill(skull, { col: "#4a5068", col2: "#9298ae", grad: [X - 80, Y + 110, X + 100, Y - 50], hard: 0.55, tex: 0.25, ink: INK, inkW: 9, rim, rimW: 18, rimDir: [0.95, 0.2] });
  for (const [x, y, r] of [[-56, 76, 11], [-28, 96, 7], [8, 84, 9]]) P.fill(oval(X + x, Y + y, r, r * 0.8, 10), { col: "#343a52", clip: skull });
  const muzzle = [[X + 68, Y + 8], [X + 118, Y - 2], [X + 160, Y + 14], [X + 176, Y + 46], [X + 160, Y + 78], [X + 118, Y + 94], [X + 66, Y + 86], [X + 50, Y + 48]];
  P.fill(muzzle, { col: "#d9c7ac", col2: "#fff6e4", grad: [X + 90, Y + 94, X + 150, Y + 10], hard: 0.5, ink: INK, inkW: 7 });
  P.fill([[X + 148, Y + 8], [X + 172, Y + 6], [X + 188, Y + 20], [X + 180, Y + 36], [X + 160, Y + 38], [X + 146, Y + 24]], { col: "#1c1630", ink: INK, inkW: 4 });
  P.fill(oval(X + 164, Y + 15, 7, 4, 8), { col: "#e6eaf8" });
  P.line([[X + 164, Y + 40], [X + 160, Y + 62], [X + 132, Y + 70], [X + 100, Y + 60]], [6, 6, 6, 2], INK);
  for (const [x, y] of [[122, 46], [140, 52], [126, 58]]) P.fill(oval(X + x, Y + y, 3.5, 3.5, 7), { col: "#6a4a30" });
  for (const [a, b, c] of [[[140, 50], [206, 36], [262, 52]], [[138, 66], [198, 74], [244, 108]], [[122, 76], [158, 108], [186, 140]]]) { P.line([[X + a[0], Y + a[1]], [X + b[0], Y + b[1]], [X + c[0], Y + c[1]]], [8, 6, 0], INK); P.line([[X + a[0], Y + a[1] - 3], [X + b[0], Y + b[1] - 3], [X + c[0], Y + c[1] - 3]], [3, 2, 0], "#f4fbff"); }
  const eye = [[X + 52, Y - 22, 1], [X + 76, Y - 24], [X + 108, Y - 20, 1], [X + 96, Y - 3], [X + 72, Y - 2]];
  P.fill(eye, { col: "#fbf7ee", ink: INK, inkW: 3 });
  P.fill(oval(X + 88, Y - 16, 10, 13, 14), { clip: eye, col: "#2a1612" }); P.fill(oval(X + 92, Y - 17, 3.5, 3, 8), { clip: eye, col: [1.8, 1.8, 1.8] });
  P.line([[X + 44, Y - 17], [X + 54, Y - 23], [X + 80, Y - 25], [X + 110, Y - 21], [X + 118, Y - 26]], [2, 9, 11, 9, 1], INK);
  P.line([[X + 50, Y - 44], [X + 80, Y - 48], [X + 110, Y - 38]], [4, 13, 4], "#2a2540");
  P.line([[X + 58, Y + 14], [X + 80, Y + 21], [X + 104, Y + 14]], [3, 7, 3], "#5c2432");
  for (const x of [70, 90]) P.line([[X + x - 1, Y + 10], [X + x + 2, Y + 28]], [4.5, 4.5], "#5c2432");
  // the spikes are the cap's own outline: one shape, so no line crosses a root. [degrees from the top, length]
  const rad = (g, r) => [X + r * Math.sin(g * Math.PI / 180), Y - r * Math.cos(g * Math.PI / 180)];
  const spikes = [[36, 44], [17, 74], [-4, 104], [-27, 86], [-49, 110], [-69, 62]].map(([g, len], i) => {
    const L = len * (0.45 + 0.55 * lift) + 3 * Math.sin(t * 13 + i), [bx, by] = rad(g, 116), [dx, dy] = rad(g - 25, 1);
    return { g, root: [bx, by], tip: [bx + (dx - X) * L + 4 * Math.sin(t * 11 + i * 2), by + (dy - Y) * L] };
  });
  const top = [[...rad(50, 122), 1]];
  spikes.forEach(({ g, tip }, i) => {
    const next = i < 5 ? (g + spikes[i + 1].g) / 2 : -82, a = rad(g + 10, 130), b = rad(g - 11, 130);
    top.push([(a[0] + tip[0]) / 2 + 3, (a[1] + tip[1]) / 2 - 2], [...tip, 1], [(b[0] + tip[0]) / 2 - 5, (b[1] + tip[1]) / 2 + 5], [...rad(next, 114), 1]);
  });
  P.fill([...top, [X - 126, Y - 4], [X - 138, Y + 34, 1], [X - 100, Y + 8], [X - 84, Y + 40, 1], [X - 60, Y], [X - 34, Y + 26, 1], [X - 24, Y - 8], [X - 4, Y - 26], [X + 16, Y + 22, 1], [X + 28, Y - 40], [X + 50, Y - 30, 1], [X + 58, Y - 68], [X + 92, Y - 46, 1]], { col: "#3f4466", col2: "#171522", grad: [X - 90, Y - 110, X + 10, Y + 20], hard: 0.55, ink: INK, inkW: 8, rim: "#9fb4e8", rimW: 9, rimDir: [-0.6, -0.8] });
  for (const { g, root, tip } of spikes) {
    P.line([rad(g + 6, 96), [mix(root[0], tip[0], 0.2) + 5, mix(root[1], tip[1], 0.2)], [mix(root[0], tip[0], 0.66), mix(root[1], tip[1], 0.66)]], [0, 7, 0], "#8d9ac8");
    P.line([rad(g - 11, 112), rad(g - 7, 92), rad(g - 1, 76)], [5, 3, 0], INK);
  }
  P.line([[X - 92, Y - 46], [X - 56, Y - 90], [X - 4, Y - 104]], [0, 11, 0], "#7a86b8");
  at(P, { x: X + 6 - 44 * lift, y: 338 - 142 * lift, s: 0.66 - 0.08 * lift, ang: -0.04 - 0.16 * lift }, () => H.hat(P, { t, rim }), 640, 150);
}

function hung(P, t, k) {
  for (let i = 0; i < 46; i++) {
    const h = hash(i + 201), x = 60 + 1180 * hash(i + 211), y = 90 + 540 * hash(i + 223) - 26 * k * (0.4 + h) - 5 * Math.sin(t * 3 + i), r = (3 + 20 * h ** 4) * smooth(0, 0.5, k + 0.25 * hash(i));
    if (r < 1.5) continue;
    P.fill(oval(x, y, r, r * (1 + 0.12 * Math.sin(t * 9 + i)), 14), { col: "#1c64c8", col2: "#bff0ff", grad: [x, y - r, x, y + r], hard: 0.35, ink: "#0a1e52", inkW: Math.max(1.5, r * 0.2), wob: 0 });
    P.fill(oval(x - r * 0.34, y - r * 0.36, r * 0.3, r * 0.22, 8), { col: [1.8, 1.85, 1.9], wob: 0 });
    P.fill(oval(x + r * 0.16, y + r * 0.56, r * 0.42, r * 0.16, 8), { col: [1.2, 1.5, 1.7], wob: 0 });
  }
}

function aboard(F, t) {
  const run = ramp(0, 0.5, t), over = smooth(0.34, 0.54, t), breath = smooth(0.46, 0.72, t), coil = smooth(0.74, TIP, t);
  const H0 = 330 - 140 * over + 34 * coil;
  const lip = H0 + 52 + 200 * inCubic(run) + 700 * over;
  const roll = 0.012 * Math.sin(t * 9) * (1 - over) + 0.13 * over + 0.02 * breath;
  const d = twos(t);
  F.sky("V7_AHEAD", { t, b: [H0, lip, 16 * t + 8 * t * t, roll], k: over });
  const cam = { x: 640, y: 360 - 4 * breath, zoom: 1.02 + 0.06 * breath + 0.03 * over, roll: 0 };
  const dip = 96 * over - 30 * breath + 16 * coil;
  F.cels((P) => { const c = Math.cos(-roll * 0.5), n = Math.sin(-roll * 0.5); P.with((x, y) => [640 + (x - 640) * c - (y - 500) * n, 500 + dip + (x - 640) * n + (y - 500) * c], () => deck(P, d, breath)); }, cam);
  F.cels((P) => {
    for (const [a, b, sag] of [[[1330, 40], [930, 560], 1], [[1180, -40], [860, 470], 0.6], [[-40, 120], [96, 700], 0.8]]) {
      const q = [a, [(a[0] + b[0]) / 2 + 80 * breath * sag * Math.sin(t * 5 + a[0]), (a[1] + b[1]) / 2 - 60 * breath * sag], b];
      P.line(q, [22, 18, 14], INK); P.line(q, [13, 11, 8], "#e8cb8c"); P.line(q, [4, 3, 3], "#a87c44");
    }
    if (breath > 0) hung(P, t, breath);
  }, cam);
  F.cels((P) => at(P, { x: 270, y: 704, s: 1.1 }, () => back(P, d, breath * (1 - 0.4 * coil)), 286, 690), { ...cam, y: cam.y - 10 * coil, zoom: cam.zoom + 0.02 * breath });
  if (run < 1 && over < 0.5) F.cels((P) => S.gusts(P, t * 1.6, { k: 0.8 * (1 - over * 2), n: 10, seed: 5 }));
  soap(F, t * 0.4, 640, 410, 780, 560);
  return { ...LOOK, bars: 0.085 + 0.04 * breath, vig: 0.24 + 0.22 * breath, bloom: 0.42, zoomBlur: 0.035 * (1 - smooth(0.2, 0.5, t)) + 0.02 * coil, zoomAt: [0.62, 0.45], sat: 1.08 + 0.08 * breath };
}

// a lock of black hair blown straight up: root (x, y), length, lean, half width
function lock(P, x, y, L, lean, w) {
  P.fill([[x - w, y + 14], [x - w * 0.62 + lean * 0.3, y - L * 0.45], [x + lean, y - L, 1], [x + w * 0.45 + lean * 0.5, y - L * 0.42], [x + w, y + 14]], { col: "#3f4466", col2: "#14121e", grad: [x - w, y, x + w, y - L * 0.6], hard: 0.6, ink: INK, inkW: 6 });
  P.line([[x - w * 0.3, y], [x - w * 0.2 + lean * 0.4, y - L * 0.55]], [0, 7, 0], "#8d9ac8");
}
// the hull from under, the ship falling: keel out of the lower left, stern far and narrow up to the right. origin: the figurehead
function keelUp(P) {
  const hull = [[-210, 30, 1], [0, -30], [220, -130], [430, -270], [600, -420, 1], [668, -386, 1], [610, -290], [450, -120], [280, 70], [90, 260], [-220, 500], [-960, 900, 1], [-960, 330, 1], [-520, 90], [-330, 10]];
  P.fill(hull, { ...WOOD, grad: [-100, -100, 160, 360], hard: 0.45, inkW: 11, rim: "#9fecff", rimW: 30, rimDir: [0.55, 0.83] });
  const on = { clip: hull };
  [[-960, 420], [-960, 540], [-960, 660], [-960, 780]].forEach(([x, y], i) => P.line([[640, -404], [180 - i * 40, -20 + i * 70], [-300 - i * 20, 210 + i * 110], [x, y]], [2, 6, 9, 13], "#4a2210", on));
  const keel = [[650, -402], [390, -150], [150, 40], [-220, 285], [-960, 700]];
  P.fill([...keel, [-960, 900, 1], [-220, 500], [90, 260], [280, 70], [450, -120], [610, -290]], { ...on, col: "#3a1608", a1: 0.62, wob: 0 });
  P.line(keel, [6, 18, 30, 44, 92], INK, on);
  P.line(keel, [3, 9, 15, 22, 48], "#e0a058", on);
  P.line(keel.map(([x, y]) => [x - 8, y - 14]), [1, 3, 4, 6, 12], "#ffe0a8", on);
  for (const [x, y, r] of [[-430, 262, 52], [-160, 108, 42], [80, -30, 31], [290, -172, 21], [452, -288, 13]]) { P.fill(oval(x, y, r * 0.8, r, 18), { col: "#3a1c10", ink: INK, inkW: 6 }); P.fill(oval(x, y, r * 0.5, r * 0.66, 14), { col: "#ffe08a", col2: "#e8901c", grad: [x, y - r, x, y + r], hard: 0.5, ink: INK, inkW: 3 }); }
  const near = [[-960, 330], [-520, 90], [-330, 10], [-210, 30], [20, -40]];
  for (const [dy, w] of [[52, 8], [106, 10], [170, 12]]) P.line(near.map(([x, y]) => [x, y + dy]), [w, w, w, w * 0.7, 0], "#3a1608", on);
  P.line(near.map(([x, y]) => [x, y + 24]), [40, 34, 28, 22, 0], INK, on); P.line(near.map(([x, y]) => [x, y + 24]), [28, 22, 17, 12, 0], "#e0a058", on);
  P.line(near.map(([x, y]) => [x, y + 4]), [20, 18, 14, 11, 0], "#8ff4ff", on); P.line(near.map(([x, y]) => [x, y + 1]), [6, 5, 4, 3, 0], "#f4feff", on);
  const edge = [[-40, -10], [90, -60], [220, -130], [430, -270], [600, -420]];
  P.line(edge.map(([x, y]) => [x + 12, y + 46]), [30, 34, 24, 15, 8], CORAL.base, on);
  P.line(edge, [46, 40, 28, 18, 10], INK); P.line(edge, [32, 28, 19, 12, 6], SAILW.lit);
  for (let i = 3; i < 16; i++) { const u = (i / 16) * 4, j = Math.floor(u), x = mix(edge[j][0], edge[j + 1][0], u - j), y = mix(edge[j][1], edge[j + 1][1], u - j), r = 26 * (1 - u / 5.5); P.fill([[x - r, y - 6], [x - r * 0.3, y - r * 1.5, 1], [x, y - r * 0.6], [x + r * 0.7, y - r * 1.2, 1], [x + r, y - 10]], { col: "#62c257", col2: "#24703a", grad: [x, y - r, x, y], ink: INK, inkW: 4 }); }
  P.fill([[566, -418, 1], [570, -482, 1], [664, -488, 1], [668, -404, 1]], { col: "#ffe4b8", col2: "#9a6a9a", grad: [580, -480, 660, -410], hard: 0.55, ink: INK, inkW: 5 });
  for (const x of [590, 632]) P.fill([[x, -432, 1], [x, -462], [x + 10, -470], [x + 20, -462], [x + 20, -434, 1]], { col: [1.7, 1.3, 0.55], ink: INK, inkW: 3 });
  P.fill([[548, -480, 1], [578, -510], [654, -514], [688, -486, 1]], { col: CORAL.lit, col2: CORAL.base, grad: [590, -510, 650, -480], hard: 0.6, ink: INK, inkW: 5 });
  P.line([[618, -510], [618, -560]], [7, 5], INK); P.fill([[620, -562, 1], [690, -548], [620, -530, 1]], { col: CORAL.lit, ink: INK, inkW: 4 });
}
// him behind the rail, seen from below: vest and hair blown up, the hat pressed back on his head
function riding(P, t) {
  const w = (i) => 9 * Math.sin(t * 23 + i * 2);
  for (const m of [-1, 1]) {
    const X = (x) => 640 + m * x, up = m > 0 ? -130 : 0, q = (x, y, c) => [X(x), y + up, c];
    const flap = [q(130, 470), q(176, 392), q(262, 346), q(330 + w(1), 280), q(428 + w(2), 250, 1), q(388, 332), q(372 + w(3), 410), q(404 + w(1), 468, 1), q(318, 478), q(250, 560)];
    P.fill(flap, { col: "#f0402e", col2: "#8c1420", grad: [X(150), 500 + up, X(340), 270 + up], hard: 0.6, ink: INK, inkW: 9, rim: "#ffb0a0", rimW: 14, rimDir: [m * 0.8, -0.6] });
    P.line([q(178, 446), q(270, 392), q(380 + w(2), 284)], [3, 9, 2], "#7c1020", { clip: flap });
    for (const [x, y] of [[196, 424], [252, 386]]) P.fill(oval(X(x), y + up, 13, 13, 12), { col: "#ffdd5c", ink: INK, inkW: 4 });
  }
  H.bust(P, { t, lid: 0.36, shade: 0.55, sure: 1, wear: false, rim: "#a8f0ff" });
  for (const m of [-1, 1]) for (const [x, y, L, lean, wd] of [[132, 196, 112, 46, 26], [150, 252, 84, 62, 22], [118, 150, 88, 18, 24]]) lock(P, 640 + m * x, y, L + w(x), m * lean, wd);
  at(P, { x: 646, y: 118, s: 1.04, ang: -0.07 }, () => H.hat(P, { t, rim: "#a8f0ff" }), 640, 150);
}

// the fall begins: the lens far below, the ship rolled over us and coming down, him looking straight at us
function coming(F, t, a) {
  const u = ramp(0.04, 0.34, a) ** 1.5, v = ramp(0, 0.37, a) ** 2.2, d = twos(t), k = mix(0.6, 1.5, u), c = mix(0.7, 0.98, u);
  const him = [mix(668, 690, u), mix(270, 282, u) + 40 * v], fig = [him[0] - 172 * c, him[1] + 318 * c];
  F.sky("V7_DROP", { t, b: [mix(150, -60, v), mix(214, 10, v), mix(44, 30, v), v] });
  const rail = (x) => him[1] + 214 * c - 0.34 * (x - him[0]);
  const under = [[-200, rail(-200) + 8, 1], [1500, rail(1500) + 8, 1], [1500, 1400, 1], [-200, 1400, 1]];
  F.cels((P) => {
    at(P, { x: fig[0], y: fig[1], s: k }, () => keelUp(P), 0, 0);
    const R = P.put(curve(under, true)).r, D = Object.create(P), keep = () => { P.queue.at(-1).cut ||= R; };
    D.fill = (q, f) => { P.fill(q, f); keep(); }; D.line = (q, w, col, f) => { P.line(q, w, col, f); keep(); };
    D.fill([[him[0] - 240 * c, him[1] - 120 * c], [him[0], him[1] - 250 * c], [him[0] + 260 * c, him[1] - 100 * c], [him[0] + 250 * c, him[1] + 240 * c], [him[0] - 260 * c, him[1] + 240 * c]], { col: "#040a2c", a1: 0.62, soft: 60 * c, wob: 0 });
    at(D, { x: him[0], y: him[1], s: c, ang: 0.3 }, () => riding(D, d), 640, 250);
    const lay = (dx, dy) => [him[0] + dx * c, rail(him[0] + dx * c) + dy * c, 1], wall = [lay(-420, -6), lay(440, -6), lay(440, 40), lay(60, 112), lay(-420, 190)];
    P.fill(wall, { ...WOOD, col: "#b8703a", col2: "#4a2010", grad: [him[0], rail(him[0]), him[0] + 40 * c, rail(him[0]) + 140 * c], hard: 0.4, inkW: 8, rim: "#9fecff", rimW: 14, rimDir: [0.3, 1] });
    const beam = [lay(-430, -6), lay(10, -6), lay(450, -6)].map(([x, y]) => [x, y]);
    P.line(beam, [42 * c, 34 * c, 24 * c], INK); P.line(beam, [29 * c, 23 * c, 16 * c], "#e8a85c"); P.line(beam.map(([x, y]) => [x, y - 7 * c]), [7 * c, 6 * c, 4 * c], "#ffe8b0");
    at(P, { x: fig[0], y: fig[1], s: mix(0.44, 0.74, u), ang: 0.36 }, () => figurehead(P, { t: d, lid: 0.55, rim: "#9fecff" }), 640, 360);
  });
  F.cels((P) => {
    updraft(P, t * 2, { n: 9, k: 1.5, seed: 17, x0: -40, w: 300 }); updraft(P, t * 2.2, { n: 9, k: 1.5, seed: 43, x0: 1010, w: 300 });
    S.spray(P, t, { x: 120, y: 700, n: 26, k: 1.0, seed: 8 }); S.spray(P, t + 0.3, { x: 1150, y: 640, n: 26, k: 1.0, seed: 29 });
  });
  return { ...LOOK, vig: 0.32, bloom: 0.36, zoomBlur: 0, sat: 1.12 };
}

// the ship from above and astern, bow up the page: what falls away from us. The stern is near and wide, the bow far and narrow
export function fromAbove(P, { t = 0 } = {}) {
  const ray = (i, r0, r1, col) => { const g = (i / 14) * 6.2832, c = Math.cos(g), n = Math.sin(g) * 0.56, q = (r, v) => [640 + r * c - v * Math.sin(g), -92 + r * n + v * Math.cos(g) * 0.56]; P.fill([q(r0, -28), [...q(r1 + 8 * Math.sin(t * 7 + i), 0), 1], q(r0, 28)], { col, ink: INK, inkW: 6 }); };
  for (let i = 0; i < 14; i++) ray(i + 0.5, 74, 190, "#c8520e");
  for (let i = 0; i < 14; i++) ray(i, 74, 162, SUN.base);
  P.fill(oval(640, -92, 90, 52, 26), { col: SUN.low, col2: "#8a3a0a", grad: [640, -144, 640, -40], hard: 0.4, ink: INK, inkW: 8 });
  P.fill([[600, -100], [612, -130], [640, -142], [668, -130], [680, -100], [660, -114], [640, -120], [620, -114]], { col: "#c9cddc", ink: INK, inkW: 5 });
  const deck = [[640, -80, 1], [672, 40], [704, 170], [748, 340], [836, 500], [884, 620], [878, 722, 1], [402, 722, 1], [396, 620], [444, 500], [532, 340], [576, 170], [608, 40]];
  const side = deck.map(([x, y, c]) => [x + (x - 640) * 0.12, y + 92, c]);
  P.fill(side, { ...WOOD, grad: [420, 400, 870, 560], hard: 0.4, inkW: 10, rim: "#8fe8ff", rimW: 22, rimDir: [0.3, 1] });
  for (const x of [466, 578, 702, 814]) P.fill(oval(x, 772, 24, 28, 14), { col: "#ffe08a", col2: "#e8901c", grad: [x, 744, x, 800], hard: 0.5, ink: INK, inkW: 8 });
  P.line(side.slice(2, 12).map(([x, y]) => [x, y - 26]), [14, 24, 30, 14], CORAL.base, { clip: side });
  P.fill(deck, { col: "#f0b466", col2: "#b86c34", grad: [520, 60, 760, 640], hard: 0.45, ink: INK, inkW: 10, tex: 0.3 });
  for (let i = -5; i <= 5; i++) P.line([[640 + i * 6, -10], [640 + i * 22, 250], [640 + i * 46, 720]], [2, 4, 7], "#6a3416", { clip: deck });
  P.line([...deck, deck[0]].map(([x, y]) => [640 + (x - 640) * 0.91, 330 + (y - 330) * 0.95]), [13, 13], "#62c257");
  P.line([...deck, deck[0]], [13, 13], "#fff2d8"); P.line([...deck, deck[0]], [3, 3], INK);
  const cabin = [[506, 508, 1], [774, 508, 1], [800, 664, 1], [480, 664, 1]];
  P.fill(cabin.map(([x, y]) => [x, y + 44, 1]), { col: "#c9d0e8", ink: INK, inkW: 8 });
  P.fill(cabin, { col: CORAL.lit, col2: CORAL.base, grad: [500, 500, 780, 660], hard: 0.6, ink: INK, inkW: 9 });
  P.line([[640, 512], [640, 660]], [9, 14], "#9c241c");
  const b = 12 * Math.sin(t * 9);
  const sail = [[396, 352, 1], [640, 306 - b], [884, 352, 1], [902, 412], [864, 478, 1], [640, 430 - b], [416, 478, 1], [378, 412]];
  P.fill(sail.map(([x, y, c]) => [x, y + 40, c]), { col: "#0a0c28", a1: 0.35, soft: 12 });
  P.fill(sail, { col: SAILW.lit, col2: SAILW.base, grad: [500, 330, 780, 460], hard: 0.55, ink: INK, inkW: 9, shade: "#8fa0d0", shadeW: 30 });
  P.line([[386, 352], [640, 300 - b], [894, 352]], [24, 32, 24], INK); P.line([[392, 352], [640, 300 - b], [888, 352]], [13, 19, 13], "#a4622e");
  P.fill(oval(640, 372 - b * 0.6, 52, 44, 24), { col: SUN.lit, col2: SUN.base, grad: [600, 330, 690, 420], hard: 0.55, ink: INK, inkW: 6 });
  rose(P, 640, 372 - b * 0.6, 36, { col: CORAL.lit, back: NAVY.base, eye: SUN.lit });
  for (const m of [-1, 1]) P.fill([[640 + m * 130, 112], [640 + m * 240, 134], [640 + m * 306, 228 + 8 * Math.sin(t * 17 + m), 1], [640 + m * 218, 208], [640 + m * 122, 194]], { col: "#b4bacc", col2: "#4a5068", grad: [640 + m * 100, 110, 640 + m * 290, 220], hard: 0.5, ink: INK, inkW: 9 });
  const vest = [[488, 118], [560, 70], [720, 70], [792, 118], [770, 232], [736, 300, 1], [640, 250, 1], [544, 300, 1], [510, 232]];
  P.fill(vest, { col: "#f0402e", col2: "#8c1420", grad: [560, 80, 720, 280], hard: 0.55, ink: INK, inkW: 10 });
  P.line([[640, 140], [640, 250]], [12, 7], "#7c1020", { clip: vest });
  for (const m of [-1, 1]) for (const y of [170, 222]) P.fill(oval(640 + m * 30, y, 11, 11, 10), { col: "#ffdd5c", ink: INK, inkW: 4 });
  const brim = oval(640, 44, 134, 118, 34), on = { clip: brim };
  P.fill(brim, { col: "#ffe08a", col2: "#d99a30", grad: [580, -40, 700, 150], hard: 0.55, tex: 0.2, ink: INK, inkW: 10, rim: "#fff6c8", rimW: 10, rimDir: [-0.5, -0.8] });
  for (const k of [0.86, 0.72]) P.line([...oval(640, 44, 134 * k, 118 * k, 30), [640 + 134 * k, 44]], [3, 3], "#a86c1e", { wob: 0 });
  for (let i = 0; i < 26; i++) { const g = (i / 26) * 6.2832, c = Math.cos(g), n = Math.sin(g); P.line([[640 + 70 * c, 44 + 62 * n], [640 + 140 * c, 44 + 124 * n]], [2, 3], "#a86c1e", { ...on, a1: 0.75 }); }
  P.fill(oval(640, 44, 68, 62, 26), { col: "#d8382c", ink: INK, inkW: 6 });
  const crown = oval(640, 38, 54, 48, 24);
  P.fill(crown, { col: "#fff0b4", col2: "#e8a838", grad: [610, 0, 680, 90], hard: 0.55, ink: INK, inkW: 4 });
  for (const d of [-28, -9, 10, 29]) { P.line([[580, 38 + d], [700, 38 + d]], [2, 2], "#b97a22", { clip: crown, a1: 0.8 }); P.line([[640 + d, -20], [640 + d, 100]], [2, 2], "#b97a22", { clip: crown, a1: 0.5 }); }
}

function away(F, t, a) {
  const u = ramp(0.4, 0.65, a), d = twos(t), vp = [730, 430];
  const k = 1 - (1 - u) ** 1.6, x = mix(610, vp[0], k), y = mix(330, vp[1], k), s = 1.05 * (0.17 / 1.05) ** (u ** 1.3), ang = -0.4 + 1.25 * u;
  const cam = { x: 640, y: 360, zoom: 1.04 + 0.1 * u, roll: -0.08 - 0.42 * u };
  falls(F, t, vp, cam);
  F.sky("V7_DARK", { t, b: [vp[0], vp[1], 130 + 120 * u, 0], blend: "over", ...cam });
  F.cels((P) => {
    for (let i = 0; i < 16; i++) { const g = (i / 16) * 6.2832 + 0.3, r0 = 170 * s, r1 = r0 + (260 + 300 * hash(i + 3)) * (0.3 + s); P.line([[x + Math.cos(g) * r0, y + Math.sin(g) * r0 * 1.3], [mix(x, vp[0], -1.2) + Math.cos(g) * r1, mix(y, vp[1], -1.2) + Math.sin(g) * r1]], [3 * s, 26 * s, 0], i % 3 ? "#bfeaff" : "#ffffff", { a1: 0.8, wob: 0 }); }
    const lost = smooth(0.35, 1, u), tone = (c) => c && rgb(c).map((v, i) => mix(v, [0.02, 0.08, 0.28][i], 0.6 * lost));
    const D = Object.create(P);
    D.fill = (q, f = {}) => P.fill(q, { ...f, col: tone(f.col), col2: tone(f.col2), rim: tone(f.rim), shade: tone(f.shade) }); D.line = (q, w, c, f) => P.line(q, w, tone(c), f);
    at(D, { x, y, s, ang }, () => fromAbove(D, { t: d }), 640, 320);
    const R = 470 * s, arc = (a0, a1, r, w, col) => P.line(Array.from({ length: 12 }, (_, i) => { const g = mix(a0, a1, i / 11); return [x + Math.cos(g) * r, y + Math.sin(g) * r]; }), [0, w, 0], col, { wob: 0 });
    arc(2.6, 4.9, R, 20 * s, "#d8faff"); arc(2.9, 4.4, R * 0.95, 9 * s, "#ff9ae0"); arc(-0.5, 1.5, R, 14 * s, "#9fffd0"); arc(-0.2, 1.1, R * 0.95, 7 * s, "#b8a0ff");
  }, cam);
  F.cels((P) => {
    for (const [ex, ey, w] of [[110, -40, 26], [430, -60, 14], [1210, 120, 20]]) {
      const q = Array.from({ length: 9 }, (_, j) => { const v = j / 8; return [mix(x, ex, v) + 46 * Math.sin(v * 8 - t * 22 + ex) * v, mix(y - 40 * s, ey, v ** 0.8)]; });
      P.line(q, [3 * s, w * 0.6, w * 1.2], INK); P.line(q, [1, w * 0.34, w * 0.72], "#e8cb8c");
    }
    for (let i = 0; i < 40; i++) {
      const h = (i * 0.618) % 1, v = (i * 0.382 + a * (2.6 + 2 * h)) % 1, th = i * 2.4, r0 = 90 + 800 * v * v, r1 = r0 + 40 + 260 * v;
      P.line([[vp[0] + Math.cos(th) * r0, vp[1] + Math.sin(th) * r0], [vp[0] + Math.cos(th) * r1, vp[1] + Math.sin(th) * r1]], [0, 2 + 10 * v], "#eaf8ff", { a1: 0.75, wob: 0 });
    }
  }, cam);
  F.cels((P) => { updraft(P, t * 1.3, { n: 14, k: 1.4, seed: 7 }); });
  return { ...LOOK, vig: 0.44, bloom: 0.42, zoomBlur: 0.03 + 0.12 * Math.exp(-(a - 0.4) * 12), zoomAt: [vp[0] / 1280, 1 - vp[1] / 720], sat: 1.1 };
}
// the well the ship drops into. uB: centre, radius
const DARK = glsl`
void main() {
  vec2 d = sheet() - uB.xy; float r = length(d), a = atan(d.y, d.x), k = 1. - smoothstep(uB.z * .3, uB.z * 2.6, r);
  float side = smoothstep(.1, .9, dot(d / max(r, 1.), vec2(.8, .6))) * smoothstep(150., 420., r) * .9;
  vec3 deep = mix(vec3(.02, .12, .42), vec3(.08, .36, .82), smoothstep(.5, .56, noise(vec2(a * 30., r * .006 - uT * 8.))));
  float al = k * .92 + side * (1. - k * .92);
  o = vec4(vec3(.008, .006, .06) * k * .92 + deep * side * (1. - k * .92), al);
}`;

export function shot7(F, t) {
  if (!F.air.V7_AHEAD) { F.shader("V7_AHEAD", AHEAD); F.shader("V7_DROP", DROP); F.shader("V7_DARK", DARK); }
  if (t < TIP) return aboard(F, t);
  const a = t - TIP;
  return a < 0.4 ? coming(F, t, a) : away(F, t, a);
}
