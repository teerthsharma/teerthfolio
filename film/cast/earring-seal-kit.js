// What the shots of p-sigmoid share: the palette, the moonlit snow wood, the woodblock ribbon of water and fire, and ways to redraw a figure.
import { curve, mix, mixc } from "../painter.js";
import { glsl } from "../gl.js";
import { oval } from "./hero-kit.js";
import { hash } from "./seal-head.js";

export const INK = "#0c0a14";
export const PUP = [652, 545]; // where the pup sits in the plates
export const POST = { bloom: 0.42, knee: 0.98, vig: 0.42, grain: 0.026, fringe: 0.0032, sat: 1.08, bars: 0.085 };
export const WATER = { edge: "#0b0a1c", body: "#14387e", mid: "#2274cc", light: "#58c2ea", foam: "#f4fcff", line: "#c8f0ff", low: "#4a90d8", claw: "#0b1a48" };
export const FIRE = { edge: "#1c0306", body: "#a3170f", mid: "#ee5a16", light: "#ffae24", foam: "#fff0a8", line: "#ffe27a", low: "#ff8420", claw: "#3a0604" };
export const RING = (x, y, rx, ry, from, to, n = 14) => Array.from({ length: n }, (_, i) => { const a = mix(from, to, i / (n - 1)); return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

const SKY = glsl`
void main() {
  vec2 p = sheet(); float h = p.y / 720.;
  vec3 c = mix(vec3(.008, .012, .06), vec3(.045, .13, .27), smoothstep(-.1, .9, h));
  vec2 m = p - uB.xy; float d = length(m) / uB.z;
  c += vec3(.10, .26, .46) * exp(-max(d - 1., 0.) * 1.7) + vec3(.16, .3, .4) * exp(-max(d - 1., 0.) * 9.);
  vec2 s = floor(p / 23.); if (hash(s) > .93) c += vec3(.6, .75, 1.) * smoothstep(2.2, .4, length(p - (s + hash2(s + 3.)) * 23.)) * (.5 + .5 * sin(uT * 4. + hash(s + 9.) * 30.)) * step(1.15, d);
  if (d < 1.02) {
    float sea = smoothstep(.46, .66, fbm9(m * .013 + 4.)), pit = smoothstep(.62, .78, fbm(m * .06));
    vec3 mc = mix(vec3(.93, .95, .86), vec3(.66, .75, .80), sea) - .07 * pit;
    mc *= 1. - .16 * d * d;
    c = mix(c, mc, smoothstep(1.012, .992, d));
  }
  float n = fbm9(p * vec2(.0028, .013) + vec2(uT * .03, 2.));
  float band = smoothstep(.54, .72, n) * smoothstep(1.15, .25, abs(p.y - uB.y - .45 * uB.z) / uB.z);
  c = mix(c, mix(vec3(.04, .09, .22), vec3(.2, .36, .56), smoothstep(.7, .56, n)), band * .9);
  c *= .93 + .14 * fbm(p * vec2(.02, .09));
  o = vec4(c, 1);
}`;
export const loadNight = (F) => F.shader("ES_NIGHT", SKY);
// the place of every night shot: the sky with its moon at m = [x, y, r], and the two far depths of wood
export function night(F, t, m, o = {}) { F.sky("ES_NIGHT", { t, b: [m[0], m[1], m[2], 0] }); wood(F, t, o); }

export function trunk(P, x, y0, y1, w, lean, col, snowCol, seed) {
  const bend = (u) => x + lean * u + 7 * Math.sin(u * 5 + seed), L = [], R = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8, y = mix(y0, y1, u), k = w * (1.25 - 0.55 * u) * (1 + 0.1 * hash(seed + i)); L.push([bend(u) - k, y]); R.push([bend(u) + k, y]); }
  P.fill([...L, ...R.reverse()], { col, wob: 1.6 });
  if (snowCol) P.line(R.slice(0, 8).map(([a, b]) => [a - w * 0.14, b]).reverse(), [0, w * 0.22, w * 0.2, 0], snowCol, { wob: 3 });
  for (let i = 0; i < 5; i++) {
    const u = 0.22 + 0.16 * i + 0.08 * hash(seed + i + 3), s = hash(seed + i + 7) > 0.5 ? 1 : -1, bx = bend(u), by = mix(y0, y1, u), len = w * (3 + 5 * hash(seed + i + 11));
    const q = [[bx, by], [bx + s * len * 0.5, by - len * 0.14], [bx + s * len, by - len * (0.4 + 0.3 * hash(i + seed))]];
    P.line(q, [w * 0.6, w * 0.3, 0], col, {});
    if (snowCol) P.line(q.map(([a, b]) => [a, b - w * 0.2]), [0, w * 0.24, 0], snowCol, { wob: 3 });
  }
}
function pine(P, x, base, h, w, col, snowCol, seed) {
  P.fill([[x - w * 0.07, base], [x - w * 0.03, base - h], [x + w * 0.03, base - h], [x + w * 0.07, base]], { col });
  for (let i = 0; i < 7; i++) {
    const u = i / 7, y = base - h * (0.16 + 0.84 * u), k = w * (1 - u * 0.82) * (0.85 + 0.3 * hash(seed + i)), d = h * 0.11 * (1 - u * 0.4);
    const q = [[x, y - d * 1.5, 1], [x + k * 0.45, y - d * 0.3], [x + k, y + d * 0.55, 1], [x + k * 0.62, y + d * 0.2, 1], [x + k * 0.45, y + d * 0.6, 1], [x + k * 0.12, y + d * 0.1, 1], [x - k * 0.2, y + d * 0.55, 1], [x - k * 0.5, y + d * 0.12, 1], [x - k, y + d * 0.6, 1], [x - k * 0.45, y - d * 0.3]];
    P.fill(q, { col, wob: 2 });
    if (snowCol) P.line([[x - k * 0.82, y + d * 0.34], [x - k * 0.36, y - d * 0.42], [x, y - d * 1.36], [x + k * 0.36, y - d * 0.42], [x + k * 0.82, y + d * 0.3]], [0, d * 0.22, d * 0.3, d * 0.2, 0], snowCol, { wob: 5 });
  }
}
export function wood(F, t, { shift = 0, gap = [430, 850], mist = 1 } = {}) {
  const low = (x) => (x > gap[0] && x < gap[1] ? 280 : 0);
  F.cels((P) => { for (let i = 0; i < 17; i++) { const x = -40 + i * 84 + 56 * hash(i + 1) + shift * 0.25; if (i % 3) pine(P, x, 800, 400 + 280 * hash(i + 4) - low(x), 50 + 40 * hash(i + 2), "#12284c", "#2c5078", i * 3); else trunk(P, x, 760, 40 + 140 * hash(i + 4) + low(x), 4 + 6 * hash(i + 2), 40 * (hash(i) - 0.5), "#12284c", "#2c5078", i * 3); } });
  F.sky("MIST", { t, a: "#24486e", aa: 0.8 * mist, b: [0, 0, 540, 0.5], blend: "over" });
  F.cels((P) => {
    for (const [i, [x, h, w]] of [[96, 700, 150], [268, 470, 96], [1046, 520, 108], [1190, 760, 160]].entries()) pine(P, x + shift * 0.6, 820, h, w, "#0a1630", "#4a79a8", i * 17 + 5);
    for (const [i, x] of [196, 356, 950].entries()) trunk(P, x + shift * 0.6, 780, -40 + 160 * hash(i + 40), 9 + 8 * hash(i + 41), 56 * (hash(i + 42) - 0.5), "#0a1630", "#35618c", i * 29 + 7);
  });
}
export function nearWood(F, t, { shift = 0 } = {}) {
  F.cels((P) => {
    trunk(P, -6 + shift, 800, -80, 52, 24, "#04060f", "#6f9cc8", 91);
    trunk(P, 1306 + shift, 800, -80, 58, -40, "#04060f", null, 77);
    const b = [[1300, 70], [1180, 104], [1060, 100], [962, 138]].map(([x, y]) => [x + shift, y]);
    P.line(b, [34, 22, 13, 0], "#04060f", {});
    P.line(b.map(([x, y]) => [x - 2, y - 13]), [13, 17, 11, 0], "#cfe4f8", { wob: 5 });
    for (let i = 0; i < 5; i++) P.line([[1090 + i * 26 + shift, 100], [1060 + i * 30 + shift, 150 + 20 * hash(i)]], [7, 0], "#04060f", {});
  });
}
export function snow(F, t, { n = 110, near = 9, seed = 0 } = {}) {
  F.cels((P) => {
    for (let i = 0; i < n + near; i++) {
      const big = i >= n, sp = big ? 190 : 46 + 70 * hash(i + seed), y = ((hash(i + seed + 2) * 820 + t * sp) % 820) - 50, x = ((hash(i + seed + 5) * 1420 + 30 * Math.sin(t * 1.3 + i) - t * (big ? 90 : 18)) % 1420 + 1420) % 1420 - 70;
      const r = big ? 7 + 12 * hash(i + seed + 7) : 1.4 + 3 * hash(i + seed + 7) ** 2;
      P.fill(oval(x, y, r, r, 8), { col: big ? "#bcd8f4" : "#eaf4ff", soft: big ? r * 0.8 : 0.6, a1: big ? 0.55 : 0.85, wob: 0 });
    }
  });
}

export function ground(P, y, { col = "#7d9cc8", col2 = "#1d2c54" } = {}) {
  P.fill([[-60, y + 26], [260, y - 6], [540, y + 20], [820, y - 14], [1080, y + 24], [1340, y - 8], [1340, 800], [-60, 800]], { col, col2, grad: [640, y, 640, y + 170], hard: 0.2, ink: INK, inkW: 3, rim: "#dceeff", rimW: 10, rimDir: [0, -1] });
}

// the blade's path as a woodblock print: thick black contour, four flat bands, foam claws. Only u in from..to is drawn
export function ribbon(P, pts, width, t, { pal = WATER, claw = 1, seed = 0, side = 1, from = 0, to = 1, ink = 1 } = {}) {
  if (to - from < 0.02) return;
  const c = curve(pts, false, 6), n = c.length, lo = Math.round(from * (n - 1)), hi = Math.round(to * (n - 1));
  const at = (i, k) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (n - 1), w = side * width * Math.sin(Math.PI * (0.03 + 0.94 * u)) ** 0.8 * (1 + 0.1 * Math.sin(u * 17 - t * 6 + seed)); return [c[i][0] - ((b[1] - a[1]) / l) * w * k, c[i][1] + ((b[0] - a[0]) / l) * w * k]; };
  const ids = []; for (let i = lo; i < hi; i += 3) ids.push(i); ids.push(hi);
  if (ids.length < 3) return;
  const band = (k0, k1) => [...ids.map((i) => at(i, k0(i / n))), ...ids.map((i) => at(i, k1(i / n))).reverse()];
  const body = band(() => -1, () => 1);
  P.fill(body, { col: pal.body, ink: pal.edge, inkW: 11 * ink });
  const wave = (k, a, f) => (u) => k + a * Math.sin(u * f - t * 5 + seed);
  P.fill(band(wave(-0.66, 0.16, 23), wave(0.5, 0.2, 19)), { clip: body, col: pal.mid, ink: pal.edge, inkW: 4.5 * ink });
  P.fill(band(wave(-0.36, 0.14, 29), wave(0.1, 0.2, 25)), { clip: body, col: pal.light, ink: pal.claw, inkW: 3.4 * ink });
  P.fill(band(wave(-0.99, 0.02, 9), wave(-0.72, 0.16, 37)), { clip: body, col: pal.foam });
  for (const k of [0.74, -0.5, 0.3]) P.line(ids.map((i) => at(i, k + 0.07 * Math.sin(i * 0.2 - t * 5 + k * 9))), [0, 5 * ink, 7 * ink, 4 * ink, 0], k < 0.5 ? pal.line : pal.low, { clip: body });
  if (!claw) return;
  for (let i = 8, j = 0; i < n - 6; i += 8 + Math.floor(9 * hash(j + seed + 2)), j++) {
    if (i < lo || i > hi) continue;
    const p = at(i, -0.92), q = at(i, -1.5), r = (9 + 17 * hash(j + seed) ** 1.3) * claw * Math.sin(Math.PI * (i / n));
    const out = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...out) || 1, nx = out[0] / l, ny = out[1] / l, tx = -ny * side, ty = nx * side;
    const h = (u, v, k = 0) => [p[0] + tx * u * r + nx * v * r, p[1] + ty * u * r + ny * v * r, k];
    P.fill([h(-1, -0.2), h(-0.3, 0.75), h(0.75, 1.35), h(1.8, 1.05), h(2.1, 0.25, 1), h(1.45, 0.72), h(0.8, 0.58), h(0.55, 0.1), h(0.7, -0.2)], { col: pal.foam, ink: pal.claw, inkW: 3.6 * ink });
    const d = h(2.3 + 0.2 * Math.sin(t * 6 + j), 1.3 + 0.7 * hash(j + 9)), rr = 2 + 6 * hash(j * 3 + 40) ** 2;
    P.fill(oval(d[0], d[1], rr, rr, 8), { col: pal.foam, ink: pal.claw, inkW: 2.4 * ink, wob: 0 });
  }
}

export function placed(P, { x = 640, y = 360, s = 1, ang = 0 }, draw) {
  const k = Math.max(0.3, s), c = Math.cos(ang), n = Math.sin(ang), D = Object.create(P);
  D.fill = (q, o = {}) => P.fill(q, { ...o, inkW: (o.inkW ?? 0) * Math.max(0.55, k), rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k });
  D.line = (q, w, c, o) => P.line(q, w, c, o); // every wrapper keeps the painter's own point count
  P.with((px, py) => { const u = (px - 640) * s, v = (py - 360) * s; return [x + u * c - v * n, y + u * n + v * c, s]; }, () => draw(D));
}
export function outline(P, draw, edge, inner, w = 12, a1 = 1) {
  const E = Object.create(P);
  E.fill = (q, f = {}) => { if (!f.add && !f.clip && !f.soft) P.line([...q, q[0]], [w, w], edge, { a1, wob: 1.4 }); };
  E.line = () => {};
  draw(E);
  if (!inner) return;
  const I = Object.create(P);
  I.fill = (q, f = {}) => { if (!f.add && !f.clip && !f.soft) P.fill(q, { col: inner, wob: 1.4 }); };
  I.line = () => {};
  draw(I);
}
export function glass(P, draw, { edge = "#bcd6e8", body = "#3c566e", a1 = 1 } = {}) {
  const D = Object.create(P);
  D.fill = (q, f = {}) => { if (f.add) return; P.fill(q, { col: body, a1: 0.09 * a1, clip: f.clip, wob: 0.4 }); P.line([...q, q[0]], [1.7, 1.7], edge, { a1: 0.42 * a1, clip: f.clip, wob: 0.4 }); };
  D.line = (q, w, c, f = {}) => P.line(q, [1.2, 1.2], edge, { a1: 0.22 * a1, clip: f.clip, wob: 0.4 });
  draw(D);
}
// the same figure with every tone sunk toward the night (or the fire), its ink and light kept
export function tinted(P, col, k) {
  const D = Object.create(P), m = (c) => (c === undefined ? c : mixc(c, col, k));
  D.fill = (q, f = {}) => P.fill(q, f.add ? f : { ...f, col: m(f.col), col2: m(f.col2) });
  D.line = (q, w, c, f = {}) => P.line(q, w, f.add ? c : m(c), f);
  return D;
}
// the dragon the stroke ends in: its head at (x, y), looking along ang, printed like the water, black contour round flat fire
export function dragon(P, x, y, ang, s, t) {
  const c = Math.cos(ang), n = Math.sin(ang), m = c < 0 ? -1 : 1;
  P.with((px, py) => { const u = px * s, v = py * s * m; return [x + u * c - v * n, y + u * n + v * c, s]; }, () => {
    const ink = { ink: FIRE.edge, inkW: 8 };
    for (const [i, q] of [[0, [[-20, -60], [-120, -120], [-250, -96, 1], [-140, -78], [-60, -20]]], [1, [[-40, 40], [-150, 96], [-280, 70, 1], [-150, 56], [-50, 0]]], [2, [[-60, -40], [-190, -44], [-300, 4, 1], [-160, -4], [-60, 16]]]]) P.fill(q.map(([a, b, k]) => [a, b + 8 * Math.sin(t * 9 + i + a * 0.02), k ?? 0]), { ...ink, col: i === 1 ? FIRE.body : FIRE.mid, col2: FIRE.light, grad: [-40, 0, -260, 0], hard: 0.4 });
    for (const q of [[[10, -66], [-60, -138], [-168, -168, 1], [-104, -128], [-50, -56]], [[-40, -108], [-44, -160], [-4, -198, 1], [-20, -146], [-4, -112]]]) P.fill(q, { ...ink, col: "#fff0c8", col2: "#c88430", grad: [0, -70, -120, -180], hard: 0.4 });
    P.fill([[-40, -54], [40, -86], [116, -74], [182, -46], [216, -54], [226, -22], [196, 0], [120, 8], [40, 14], [-20, 46]], { ...ink, col: FIRE.mid, col2: FIRE.body, grad: [60, -80, 80, 20], hard: 0.6, rim: FIRE.light, rimW: 14, rimDir: [0, -1] });
    P.fill([[-20, 30], [50, 34], [110, 62], [176, 92], [196, 120, 1], [130, 120], [52, 100], [-10, 74]], { ...ink, col: FIRE.body, col2: "#6a0c08", grad: [60, 30, 100, 120], hard: 0.5 });
    P.fill([[20, 14], [120, 8], [196, 0], [120, 40], [110, 62], [50, 34]], { col: "#2a0204" });
    for (const [a, b, h] of [[60, 12, 26], [96, 10, 20], [132, 8, 34], [170, 4, 22], [70, 42, -24], [112, 64, -30], [150, 80, -22]]) P.fill([[a - 12, b, 1], [a + 12, b, 1], [a + 4, b + h, 1]], { col: "#fff6d8", ink: FIRE.edge, inkW: 3 });
    P.fill([[52, -52, 1], [92, -66], [128, -50, 1], [94, -34]], { col: [2.4, 1.9, 0.5], ink: FIRE.edge, inkW: 6 });
    P.line([[96, -60], [92, -40]], [3, 9, 3], FIRE.edge);
    P.line([[36, -72], [82, -86], [138, -62]], [0, 16, 0], FIRE.edge);
    P.fill(oval(210, -40, 9, 7, 8), { col: FIRE.edge });
    for (const d of [-1, 1]) { const q = [[200, -18 + 16 * d], [250, -40 + 70 * d], [200 - 40, -30 + 150 * d + 14 * Math.sin(t * 8 + d)], [80, -30 + 170 * d]]; P.line(q, [12, 9, 6, 0], FIRE.edge); P.line(q, [6, 4, 2.6, 0], FIRE.foam); }
  });
}
