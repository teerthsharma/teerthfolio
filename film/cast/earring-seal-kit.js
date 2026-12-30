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
export function ribbon(P, pts, width, t, { pal = WATER, claw = 1, seed = 0, side = 1, from = 0, to = 1, ink = 1, blunt = 0 } = {}) {
  if (to - from < 0.02) return;
  const c = curve(pts, false, 6), n = c.length, lo = Math.round(from * (n - 1)), hi = Math.round(to * (n - 1));
  const at = (i, k) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (n - 1), w = side * width * mix(Math.sin(Math.PI * (0.03 + 0.94 * u)) ** 0.8, 1, u > 0.5 ? blunt : 0) * (1 + 0.1 * Math.sin(u * 17 - t * 6 + seed)); return [c[i][0] - ((b[1] - a[1]) / l) * w * k, c[i][1] + ((b[0] - a[0]) / l) * w * k]; };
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
// the dragon the stroke ends in: its neck joins at (x, y), its long snout looks along ang; jaw is how far it gapes (radians)
const along = (x, y, ang, s) => { const c = Math.cos(ang), n = Math.sin(ang), m = c < 0 ? -1 : 1; return (px, py) => { const u = px * s, v = py * s * m; return [x + u * c - v * n, y + u * n + v * c, s]; }; };
export const SNOUT = 325; // neck to nose tip, at s = 1
// eight thin tongues of flame in the body's own bands where a beast would have ears; drawn behind the hero with the neck
export function mane(P, x, y, ang, s, t) {
  P.with(along(x, y, ang, s), () => {
    [[36, -86, -0.62, 190], [6, -84, -0.4, 230], [-28, -68, -0.24, 215], [-46, -38, -0.1, 240], [-48, -2, 0.04, 200], [-40, 32, 0.18, 180], [-22, 62, 0.34, 150], [8, 76, 0.54, 120]].forEach(([rx, ry, a, len], i) => {
      const c = -Math.cos(a), n = Math.sin(a), at = (u, v, k) => { const w = v + 16 * Math.sin(u * 4.6 - t * 11 + i * 1.9) * u; return [rx + c * u * len - n * w, ry + n * u * len + c * w, k]; };
      const tongue = (k, l) => [at(-0.06, -22 * k), at(0.3 * l, -20 * k), at(0.66 * l, -9 * k), at(l, 5 * k, 1), at(0.62 * l, 11 * k), at(0.28 * l, 22 * k), at(-0.06, 22 * k)];
      P.fill(tongue(1, 1), { col: i % 2 ? FIRE.mid : FIRE.body, col2: FIRE.mid, grad: [...at(0, 0).slice(0, 2), ...at(1, 0).slice(0, 2)], hard: 0.5, ink: FIRE.edge, inkW: 7 });
      P.fill(tongue(0.52, 0.78), { col: FIRE.light, col2: FIRE.foam, grad: [...at(0, 0).slice(0, 2), ...at(0.8, 0).slice(0, 2)], hard: 0.6 });
    });
  });
}
export function dragon(P, x, y, ang, s, t, jaw = 0.34) {
  P.with(along(x, y, ang, s), () => {
    const ink = { ink: FIRE.edge, inkW: 8 }, ivory = { col: "#fff6d8", ink: FIRE.edge, inkW: 3 };
    const horn = (q, w) => { P.line(q, w.map((v) => v + 8), FIRE.edge); P.line(q, w, "#fff0c8"); P.line(q.map(([a, b]) => [a, b + 5]), w.map((v) => v * 0.34), "#c88430"); };
    horn([[26, -74], [-50, -124], [-150, -134], [-268, -96]], [30, 22, 12, 0]);
    horn([[78, -84], [10, -156], [-92, -186], [-224, -176]], [34, 24, 13, 0]);
    // the lower jaw, hung on a hinge at (46, 24)
    const cj = Math.cos(jaw), sj = Math.sin(jaw), J = (u, v, k) => [46 + (u - 46) * cj - (v - 24) * sj, 24 + (u - 46) * sj + (v - 24) * cj, k];
    if (jaw > 0.02) {
      P.fill([[40, 14], [160, 6], [300, -2], J(296, 24), J(170, 28), J(40, 30)], { col: "#2a0204", col2: "#7c0c12", grad: [50, 20, 250, 60], hard: 0.4 });
      P.fill([J(52, 34), J(120, 12), J(200, 16), J(252, 2), J(232, 26), J(130, 34)], { col: "#e8481c", col2: "#8c1008", grad: [...J(60, 30).slice(0, 2), ...J(240, 10).slice(0, 2)], hard: 0.4, ink: FIRE.edge, inkW: 3 });
    }
    const lower = [J(-40, 34), J(46, 26), J(160, 24), J(262, 18), J(298, 22), J(292, 44), J(232, 60), J(140, 70), J(50, 90), J(-46, 84), J(-92, 92, 1), J(-48, 58)];
    P.fill(lower, { ...ink, col: FIRE.mid, col2: FIRE.body, grad: [...J(60, 30).slice(0, 2), ...J(60, 90).slice(0, 2)], hard: 0.55 });
    P.line([J(-50, 58), J(40, 56), J(140, 46), J(250, 34)], [30, 26, 17, 0], FIRE.light, { clip: lower });
    P.line([J(-46, 76), J(60, 76), J(170, 60)], [0, 9, 0], FIRE.foam, { clip: lower });
    for (const [u, h] of [[88, 18], [126, 22], [166, 18], [208, 24], [262, 44]]) P.fill([J(u - 11, 28, 1), J(u + 11, 28, 1), J(u + 5, 28 - h, 1)], ivory);
    // the skull and the long ridged snout
    const skull = [[-44, -82], [16, -88], [62, -104], [108, -96], [134, -68], [166, -66, 1], [178, -54], [204, -58, 1], [216, -46], [240, -48, 1], [256, -46], [268, -68], [296, -72], [318, -52], [325, -22], [312, 2], [300, 10, 1], [220, 8], [120, 16], [50, 26], [4, 56], [-46, 70], [-20, 44], [-84, 40, 1], [-34, 12], [-100, -10, 1], [-42, -26], [-92, -62, 1]];
    P.fill(skull, { ...ink, col: FIRE.mid, col2: FIRE.body, grad: [120, -90, 140, 24], hard: 0.6, rim: FIRE.light, rimW: 12, rimDir: [0, -1] });
    // the body's stripes running on out of the neck into the jaw
    P.line([[-60, -66], [10, -72], [64, -86], [124, -66]], [24, 20, 13, 0], FIRE.foam, { clip: skull });
    P.line([[-60, -26], [30, -24], [110, -30], [200, -34], [268, -42]], [40, 34, 22, 14, 0], FIRE.light, { clip: skull });
    P.line([[-60, 22], [30, 4], [120, -2], [230, -10], [300, -12]], [26, 22, 14, 8, 0], FIRE.body, { clip: skull });
    P.line([[-60, 48], [0, 36], [60, 16]], [20, 15, 0], FIRE.light, { clip: skull });
    for (const [a, b] of [[146, -52], [184, -44], [222, -36]]) P.line([[a - 14, b - 12], [a + 2, b], [a - 2, b + 16]], [0, 6, 0], FIRE.edge, { clip: skull });
    // the flared nostril
    P.fill([[258, -46], [274, -72], [302, -68], [312, -46], [294, -32], [272, -36]], { col: FIRE.foam, col2: FIRE.light, grad: [284, -72, 284, -32], hard: 0.5, ink: FIRE.edge, inkW: 8 });
    P.fill([[276, -47], [290, -61], [303, -50], [290, -41]], { col: "#1c0306" });
    P.line([[262, -30], [284, -22], [312, -34]], [0, 7, 0], FIRE.edge);
    // the lip, the upper teeth, the fangs at the front
    P.line([[30, 30], [60, 20], [160, 10], [262, 6], [308, 6]], [0, 9, 8, 8, 4], FIRE.edge);
    for (const [u, h, k] of [[92, 20, 13], [130, 24, 13], [170, 22, 13], [210, 28, 13], [248, 24, 12], [286, 50, 16]]) P.fill([[u - k, 12 - u * 0.02, 1], [u + k, 11 - u * 0.02, 1], [u - 3, 11 + h, 1]], ivory);
    // the eye under its heavy brow
    P.fill([[70, -56, 1], [104, -74], [146, -52, 1], [110, -40]], { col: [2.4, 1.9, 0.5], ink: FIRE.edge, inkW: 7 });
    P.line([[111, -66], [108, -46]], [3, 10, 3], FIRE.edge);
    P.line([[46, -80], [96, -90], [158, -56]], [0, 20, 0], FIRE.edge);
    // two whiskers streaming back off the nose
    for (const d of [-1, 1]) { const q = [[258, -22 + 8 * d], [292, -6 + 82 * d], [210, -16 + 122 * d + 16 * Math.sin(t * 8 + d)], [70, -10 + 146 * d + 22 * Math.sin(t * 7 + d * 2)]]; P.line(q, [13, 10, 7, 0], FIRE.edge); P.line(q, [6.5, 4.6, 3, 0], FIRE.foam); }
  });
}
