// 9. The cup is set down and let go; only then the ring runs out from its foot, water runs once round it and it is the loop. He turns
// to gold, breaks into leaves that stream into one light on the pup's spot, the light opens on the pup, and the spray falls.
import * as H from "./stone-god-seal.js";
import { LOOK, AT, PUP, floor, oval, spray, rise, leaves } from "./stone-god-seal-kit.js";
import { finger, hush } from "./hero-kit.js";
import { burst, hash, inCubic, outCubic, ramp, shake, smooth } from "../fx.js";
import { mix, mixc, rgb } from "../painter.js";
import { glsl } from "../gl.js";

export const T0 = 14.0, TINT = [0.36, 0.2, 0.1], LIGHT = [1.12, 0.98, 0.7]; // dusk over the plate, the light he turns into
// the cup lands, the glove is away, the water starts and has come round (held from there to T0), the height of the cup's foot
const DOWN = 0.24, GONE = 0.4, FLOW = 0.53, FULL = 0.73, RING = 494;
const arc = (cx, cy, rx, ry, a0, a1, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const ring = (P, y, r, w, col, o) => { const q = arc(640, y, r, r * 0.4, 0, 6.2832, 60); P.line(q, q.map(() => w), col, o); };
// the drawing above a torn line. uK: its height on the screen
const TORN = glsl`
uniform sampler2D uTex;
void main() { vec2 p = sheet(); o = texture(uTex, vUv) * smoothstep(2., -2., p.y - uK - 60. * (noise(p * .045 + 3.) - .5)); }`;

function cracks(P, y, k, glow, r0 = 96) {
  for (let i = 0; i < 11; i++) {
    let a = i * 0.571 + 0.2, x = 640 + r0 * Math.cos(a), v = y + r0 * 0.4 * Math.sin(a); const q = [[x, v]];
    for (let j = 1; j <= 4; j++) { a += (hash(i * 7 + j) - 0.5) * 1.1; x += 120 * k * Math.cos(a); v += 48 * k * Math.sin(a); q.push([x, v, 1]); }
    P.line(q, [13, 9, 6, 3, 0], [0.7, 0.34, 0.02], { add: 1, soft: 9, a1: glow }); P.line(q, [6, 4, 3, 2, 0], [2.4, 1.4, 0.3], { a1: glow });
  }
}
// the ring of radius r, the water having run sweep radians round it
function loop(P, t, y, r, sweep) {
  const a0 = -1.9, sector = (a, b) => [...arc(640, y, a, a * 0.4, a0, a0 + sweep, 60), ...arc(640, y, b, b * 0.4, a0 + sweep, a0, 60)];
  P.fill(arc(640, y, r * 1.1, r * 0.44, 0, 6.2832, 60), { col: [0.7, 0.36, 0.02], add: 1, soft: 60, cut: arc(640, y, r * 0.6, r * 0.24, 0, 6.2832, 60), wob: 0 });
  if (sweep > 0.05) {
    P.fill(sector(r, r * 0.74), { col: "#127e88", wob: 0 });
    for (let i = 0; i < 26; i++) { const u = (hash(i) + t * 0.9) % 1, a = a0 + sweep * u, q = arc(640, y, r * (0.79 + 0.16 * hash(i + 3)), r * (0.79 + 0.16 * hash(i + 3)) * 0.4, a, a + Math.min(0.3, sweep * (1 - u)), 8); P.line(q, [0, 7, 0], i % 3 ? "#8fe8d8" : "#ffffff"); }
  }
  for (const [s, w] of [[1, 17], [0.74, 11]]) { ring(P, y, r * s, w + 6, "#3a1c04"); ring(P, y, r * s, w, [2.5, 1.5, 0.3]); ring(P, y - 2, r * s, w * 0.3, [2.9, 2.5, 1.2]); }
  // the head of the water: a curl of foam and spray
  if (sweep > 0.05 && sweep < 6.2) {
    const a = a0 + sweep, at = (k, up = 0) => [640 + r * k * Math.cos(a), y + r * k * 0.4 * Math.sin(a) - up];
    for (const [k, h, w] of [[0.95, 62, 20], [0.86, 48, 15], [0.79, 32, 11]]) { const [x, v] = at(k), d = Math.sin(a) > 0 ? 1 : -1; P.fill([[x + d * w, v + 4], [x + d * w * 0.4, v - h * 0.6], [x - d * w * 0.6, v - h], [x - d * w * 1.7, v - h * 0.7, 1], [x - d * w * 0.7, v - h * 0.62], [x - d * w * 0.6, v - h * 0.3], [x - d * w * 1.2, v + 4]], { col: "#ffffff", col2: "#a8dcd8", grad: [x, v - h, x, v], hard: 0.6, ink: "#0c3a52", inkW: 3 }); }
    for (let i = 0; i < 9; i++) { const [x, v] = at(0.76 + 0.3 * hash(i), 20 + 52 * hash(i + 2)), s = 3 + 6 * hash(i + 5); P.fill([[x, v - s * 1.7, 1], [x + s, v + s * 0.2], [x, v + s], [x - s, v + s * 0.2]], { col: "#eefaf8", ink: "#3a7488", inkW: 1.4, wob: 0 }); }
  }
}
// his glove at the cup's side, in the cup's own space; open: the fingers let go
function glove(P, open) {
  const paw = { col: "#2a2630", col2: "#08070b", ink: "#0a0610", inkW: 4 }, o = 46 * open, shine = (q) => P.line(q, [0, 5, 0], [1.5, 0.95, 0.36]);
  finger(P, [[1500, 800], [1050, 660], [850, 600]], [110, 74, 50], { col: "#2e1a12", col2: "#0f0706", ink: "#0a0610", rim: "#f0a850", rimW: 7, rimDir: [0, -1] });
  finger(P, [[840, 560], [776, 522 - o * 0.6], [722 + o, 526 - o]], [28, 22, 16], paw);
  P.fill([[748, 560], [810, 540], [880, 566], [878, 640], [812, 666], [752, 626]], { ...paw, grad: [760, 550, 860, 660] });
  P.fill([[846, 548, 1], [892, 566], [904, 640], [862, 662, 1], [850, 620]], { col: "#f2c04c", col2: "#6e3f0c", grad: [860, 560, 890, 650], hard: 0.65, ink: "#0a0610", inkW: 5 });
  finger(P, [[790, 580], [736 + o * 0.5, 558], [696 + o, 554 - o * 0.2]], [25, 21, 17], paw);
  finger(P, [[790, 624], [740 + o * 0.5, 596], [700 + o, 588 + o * 0.3]], [23, 19, 15], paw);
  shine([[812, 552], [760, 546], [704 + o, 544]]); shine([[840, 540], [790, 505 - o * 0.6], [724 + o, 512 - o]]);
}
function close(F, t) {
  const hit = t >= DOWN, age = t - DOWN, y = mix(330, 430, inCubic(ramp(0, DOWN, t))) - (hit ? 12 * Math.sin(Math.PI * ramp(DOWN, DOWN + 0.1, t)) : 0);
  const open = rise(DOWN + 0.02, DOWN + 0.09, t), away = inCubic(ramp(DOWN + 0.07, GONE - 0.01, t));
  // one angle throughout: the lens only pulls back, once the ring is out
  const back = smooth(GONE, 0.76, t), cam = { x: 640, y: mix(420, 444, back), zoom: mix(mix(1.55, 1.46, outCubic(ramp(0, GONE, t))), 0.92, back), roll: -0.05 };
  const out = outCubic(ramp(GONE, GONE + 0.17, t)), r = mix(72, 440, out), sweep = 6.2832 * ramp(FLOW, FULL, t);
  F.jolt = shake(t, [[DOWN, 12, 0.07]]);
  floor(F, t, { h: -120, x: 640, y: 470, r: 2000, glow: 0.25, cam });
  F.cels((P) => {
    P.fill(oval(640, 484, 560, 250), { col: [0.34, 0.17, 0.02], add: 1, soft: 260, a1: 0.35 + 0.65 * rise(GONE, GONE + 0.1, t), wob: 0 });
    P.with((x, y) => [640 + (x - 640) * 0.94, y + 24, 0.9], () => H.stones(P));
    cracks(P, 482, 1.3, 0.25);
    P.fill(oval(640, RING + 4, 96, 22), { col: "#010206", a1: 0.75 * rise(0, DOWN, t), soft: 14, wob: 0 });
    if (t >= GONE) { cracks(P, RING, out, 1, r * 1.12); loop(P, t, RING, r, sweep); }
    H.cup(P, { x: 640, y, s: 1.3, t, bare: true });
    if (away < 1) P.with((u, v) => [640 + (u - 640) * 1.3 + 700 * away, y + (v - 560) * 1.3 + 130 * away, 1.3], () => glove(P, open));
    if (hit) {
      burst(P, age, 640, RING - 6, 18, 520, [2.4, 1.5, 0.35], 17);
      const h = Math.sin(Math.PI * ramp(DOWN, DOWN + 0.4, t));
      for (const [dx, k, s] of [[-6, 1, 12], [50, 0.6, 7]]) { const x = 640 + dx * (0.6 + age), v = y - 62 - 110 * k * h; if (h > 0.05) P.fill([[x, v - s * 1.8, 1], [x + s, v + s * 0.2], [x, v + s], [x - s, v + s * 0.2]], { col: [1.7, 0.9, 0.12], col2: "#c46a10", grad: [x - s, v - s, x + s, v + s], ink: "#4a2004", inkW: 2.4, wob: 0 }); }
    }
    for (let i = 0; i < 22 * back; i++) { const a = i * 0.9 + t * 4, d = r * (1.05 + 0.4 * hash(i)); H.leaf(P, 640 + d * Math.cos(a), RING + d * 0.4 * Math.sin(a) - 120 * hash(i + 2) * back, 0.7 + hash(i + 4), a * 2); }
    leaves(P, t * 1.4, 5, 90, 1.5);
  }, cam);
}
// every tone of the drawing turned by k into gold leaf, so that the light he turns into still has his face, his hair and his spear
function gilded(S, k) {
  const P = Object.create(S), g = (v) => {
    if (!v) return v;
    const [r, gr, b] = rgb(v), l = 0.3 * r + 0.59 * gr + 0.11 * b;
    return mixc(v, l < 0.13 ? [0.74, 0.38, 0.03] : l < 0.36 ? [0.95, 0.58, 0.1] : l < 0.6 ? [1.0, 0.76, 0.28] : [1.04, 0.96, 0.7], k);
  };
  P.fill = (q, o = {}) => { if (!o.add) S.fill(q, { ...o, col: g(o.col), col2: g(o.col2), ...(o.ink && { ink: mixc(o.ink, "#7a3c04", k) }), tex: (o.tex ?? 0) * (1 - k) }); else if (k < 0.5) S.fill(q, o); };
  P.line = (q, w, c, o = {}) => { if (!o.add || k < 0.5) S.line(q, w, o.add ? c : g(c), o); };
  return P;
}
const MELT = 0.3, OPEN = 0.62, K = 0.46;
function home(F, T) {
  const a = T - T0, back = smooth(0.65, 1.2, a), cam = { x: mix(PUP[0], 640, back), y: mix(PUP[1] - 52, 360, back), zoom: mix(1.9, 1, back) };
  const spot = [640, 360 + 60 * 1.9], torn = mix(730, 90, ramp(MELT, OPEN - 0.04, a));
  hush(F, T, [PUP[0], PUP[1] + 8], TINT, 0.8 * (1 - smooth(0.5, 0.95, a)), cam);
  if (a < OPEN - 0.02) {
    // he stays the size he is: gold first, then torn away from the shoulders up
    const main = F.paint; F.g.clear(F.sg2); F.paint = F.sg2;
    F.cels((P) => {
      P.with((x, y) => [PUP[0] + (x - 640) * K, PUP[1] + 126 + (y - 700) * K, K], () => H.portrait(gilded(P, rise(0.04, MELT, a)), { t: Math.floor(T * 12) / 12, open: 0.72, a: [70, 560], b: [1240, 270] }));
    }, cam);
    F.paint = main; F.sky("SG9_TORN", { t: T, tex: F.sg2, k: a < MELT ? 2000 : torn, blend: "alpha" });
  }
  if (a >= OPEN - 0.02) F.cels((P) => {
    const fall = 2.6 * Math.max(0, a - OPEN - 0.02);
    for (let i = 0; i < 5; i++) { const u = ramp(0.68 + 0.05 * i, 0.95 + 0.05 * i, a); if (u > 0 && u < 1) { const x = PUP[0] + (hash(i + 4) - 0.5) * 340, y = PUP[1] + 30 + (hash(i + 8) - 0.5) * 120, q = arc(x, y, 8 + 44 * u, 3 + 17 * u, 0, 6.2832, 24); P.line(q, q.map(() => 4 * (1 - u)), "#4aa8c8"); } }
    if (a >= OPEN && a < 1.2) spray(P, 0.9, { amber: 1 - rise(0, 0.5, fall), fall });
  }, cam);
  // the leaves, and the one round light they pour into: it hides the pup, then opens
  const born = rise(MELT, MELT + 0.14, a), pop = a - OPEN;
  F.cels((P) => {
    if (born > 0 && pop < 0) {
      const R = 126 * born + 6 * Math.sin(a * 40);
      P.fill(oval(spot[0], spot[1], R * 2.1, R * 2.1, 36), { col: [0.8, 0.45, 0.06], add: 1, soft: R * 1.3, wob: 0 });
      P.fill(oval(spot[0], spot[1], R, R, 48), { col: [1.7, 1.4, 0.7], col2: [1.35, 0.8, 0.16], grad: [spot[0], spot[1] - R * 0.4, spot[0], spot[1] + R], hard: 0.2, soft: 5, wob: 0 });
    }
    if (pop >= 0 && pop < 0.3) {
      const q = outCubic(pop / 0.3), R = 130 + 520 * q;
      P.fill(oval(spot[0], spot[1], R, R, 60), { col: [1.7, 1.35, 0.6], cut: oval(spot[0], spot[1], R * (0.55 + 0.44 * outCubic(pop / 0.18)), undefined, 60), a1: 1 - q, soft: 6, wob: 0 });
      burst(P, pop, spot[0], spot[1], 30, 520, [2.6, 1.7, 0.4], 5);
    }
    for (let i = 0; i < 110; i++) {
      const b = MELT + (OPEN - MELT - 0.1) * (i / 110), u = ramp(b, b + 0.12 + 0.05 * hash(i + 3), a);
      if (u <= 0 || u >= 1) continue;
      const x0 = 640 + (hash(i + 7) - 0.5) * 520, y0 = mix(730, 90, ramp(MELT, OPEN - 0.04, b)) + 50 * (hash(i + 9) - 0.5), k = u * u, swirl = Math.sin(Math.PI * u) * (hash(i + 1) - 0.5) * 260;
      H.leaf(P, mix(x0, spot[0], k) + swirl, mix(y0, spot[1], k) - 50 * Math.sin(Math.PI * u), (1.7 - u) * (0.8 + 0.8 * hash(i + 5)), 6.3 * hash(i) + u * 9);
    }
  });
  const q = 1 - smooth(0.7, 1.18, a);
  return { sat: 1, knee: 1.04, bloom: 0.45 * q, vig: 0.3 * q, grain: 0.025 * q, fringe: 0, bars: 0.085 * (1 - smooth(0.4, 0.7, a)), flash: Math.max(0.7 * (1 - ramp(0, 0.14, a)), pop >= 0 ? 0.5 * Math.exp(-pop * 11) * q : 0), flashC: [1, 0.9, 0.62] };
}
export function shot9(F, t) {
  const T = t + AT[8];
  if (!F.air.SG9_TORN) F.shader("SG9_TORN", TORN);
  F.sg2 ??= F.g.target(F.paint.w, F.paint.h);
  if (T >= T0) return home(F, T);
  close(F, t);
  return { ...LOOK, bloom: 0.55, vig: 0.52, flash: Math.max(t >= DOWN ? 0.22 * (1 - ramp(DOWN, DOWN + 0.08, t)) : 0, 0.7 * inCubic(ramp(0.9, 0.96, t))), flashC: [1, 0.86, 0.5] };
}
