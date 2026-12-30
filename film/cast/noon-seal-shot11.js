// Shot 11, the exact line (one line, then the page). Light: the burning line, then the far book. Moving: the pull back, the thread running home.
import { hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { lib, LOOK, motes } from "./noon-seal-kit.js";
import { INK, lock, ring } from "./noon-seal.js";
import { embers } from "./noon-seal-shot8.js";
import { flames } from "./noon-seal-shot10.js";

const PAGE = [430, 330], S = 1.7, TILT = -0.08, FAR = [1052, 176];
const on = (u, v) => [PAGE[0] + (u * Math.cos(TILT) - v * Math.sin(TILT)) * S, PAGE[1] + (u * Math.sin(TILT) + v * Math.cos(TILT)) * S];

// a row of print read as words, on the same rows as the page in shot 10: nobody's alphabet, no lettering
function words(P, v, u0, u1, seed, col, h, a1 = 1) {
  for (let u = u0, w = 0; u < u1 - 8; w++) {
    const len = Math.min(u1 - u, 10 + 26 * hash(seed + w));
    P.line([on(u, v), on(u + len, v)], [h * S, h * S], col, { a1, wob: 0.2 });
    u += len + 8;
  }
}

function page(P, t) {
  const q = [[-96, -122], [96, -118], [100, 122], [-92, 118]].map(([u, v]) => [...on(u, v), 1]);
  P.fill(q.map(([x, y]) => [x + 16, y + 20, 1]), { col: "#02010a", a1: 0.6, soft: 18 });
  P.fill(q, { col: "#f6e9ca", col2: "#5c4a7c", grad: [...on(10, -40), ...on(-40, 170)], hard: 0.3, soft: 0.6, ink: INK, inkW: 4, tex: 0.16 });
  for (let i = 0; i < 90; i++) { const u = -88 + 176 * hash(i + 5), v = -114 + 228 * hash(i + 6); P.line([on(u, v), on(u + 3 + 4 * hash(i), v + 2 * (hash(i + 1) - 0.5))], [0, 0.8, 0], "#a8906c", { a1: 0.5 }); }
  for (let j = 0; j < 8; j++) if (j !== 3) words(P, -88 + 25 * j, -70, 14 + 56 * hash(j + 61), j * 31 + 5, "#4a3a5e", 4.5, 0.65);
  P.line([on(-90, -13), on(90, -13)], [40 * S, 40 * S], [0.5, 0.3, 0.05], { add: 1, soft: 24 * S });
  P.line([on(-82, -13), on(0, -13.6), on(84, -13)], [15 * S, 19 * S, 15 * S], [2.2, 1.42 + 0.08 * Math.sin(t * 9), 0.3]);
  P.line([on(-70, -14), on(0, -15), on(72, -14)], [2, 9 * S, 2], [2.7, 2.2, 0.9]);
  words(P, -13, -74, 78, 404, "#4a1a04", 7);
  const c = [on(100, 96), on(74, 121), on(79, 101)];
  P.fill([c[0], c[1], c[2]].map((p) => [...p, 1]), { col: "#d8c8a8", col2: "#7a648e", grad: [...c[2], ...c[1]], ink: INK, inkW: 3 });
}

const bez = (a, b, c, u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]];
const star = (P, x, y, r, col, a1 = 1) => P.fill([[x - r, y], [x - r * 0.16, y - r * 0.16], [x, y - r], [x + r * 0.16, y - r * 0.16], [x + r, y], [x + r * 0.16, y + r * 0.16], [x, y + r], [x - r * 0.16, y + r * 0.16]].map((p) => [...p, 1]), { col, a1, wob: 0 });
const bead = (P, [x, y], k) => { P.fill(ring(x, y, 26 * k), { col: [0.9, 0.55, 0.12], add: 1, soft: 20 * k, wob: 0 }); star(P, x, y, 30 * k, [3, 2.6, 1.6]); };

// its place: a lit niche of dim spines and one gap, and the book that stands out of it and opens
function home(P, t, lit, out) {
  const [x, y] = FAR;
  P.fill(ring(x, y, 210, 150), { col: "#06041a", a1: 0.8, soft: 50, wob: 0 });
  for (let i = -6; i <= 6; i++) {
    if (!i) continue;
    const bx = x + i * 25 + (i > 0 ? 4 : -4), h = 40 + 22 * hash(i + 90), k = lit * Math.max(0, 1 - Math.abs(i) / 7);
    P.fill([[bx - 11, y + 48 - h * 2, 1], [bx + 11, y + 47 - h * 2, 1], [bx + 11, y + 50, 1], [bx - 11, y + 50, 1]], { col: ["#2c2260", "#3a1c4c", "#1e2e62"][(i + 6) % 3], col2: "#0a0820", grad: [bx - 10, y, bx + 12, y], ink: INK, inkW: 3, rim: "#ffc060", rimW: 7 * k, rimDir: [-Math.sign(i), -0.2] });
  }
  P.fill([[x - 180, y + 50, 1], [x + 180, y + 48, 1], [x + 180, y + 66, 1], [x - 180, y + 68, 1]], { col: "#4a2c58", col2: "#140a28", grad: [x, y + 50, x, y + 68], ink: INK, inkW: 3 });
  if (out <= 0) {
    P.fill([[x - 15, y - 48, 1], [x + 15, y - 50, 1], [x + 16, y + 49, 1], [x - 15, y + 50, 1]], { col: "#7a5034", col2: "#2c1830", grad: [x - 14, y, x + 16, y], ink: INK, inkW: 4, rim: "#ffd060", rimW: 8 * lit, rimDir: [-1, 0] });
    return;
  }
  const cy = y - 30 * out, s = 1 + 0.55 * out, W = 66 * out * s, H = 50 * s;
  P.fill(ring(x, cy, 150 * s), { col: [0.6 * out, 0.36 * out, 0.08 * out], add: 1, soft: 110, wob: 0 });
  for (let i = 0; i < 18; i++) { const a = i * 0.349 + 0.5 * t; P.fill([[x, cy, 1], [x + 300 * out * Math.cos(a - 0.03), cy + 300 * out * Math.sin(a - 0.03), 1], [x + 300 * out * Math.cos(a + 0.03), cy + 300 * out * Math.sin(a + 0.03), 1]], { col: [0.3, 0.2, 0.05], add: 1, soft: 9, wob: 0 }); }
  P.fill([[x - W - 8, cy - H - 2, 1], [x, cy - H + 10, 1], [x + W + 8, cy - H - 2, 1], [x + W + 8, cy + H + 6, 1], [x, cy + H + 18, 1], [x - W - 8, cy + H + 6, 1]], { col: "#8a3a34", col2: "#35101c", grad: [x - W, cy, x + W, cy + H], ink: INK, inkW: 4 });
  for (const d of [-1, 1]) {
    P.fill([[x, cy - H + 14, 1], [x + d * W * 0.45, cy - H - 6], [x + d * W, cy - H, 1], [x + d * W, cy + H, 1], [x + d * W * 0.45, cy + H - 6], [x, cy + H + 12, 1]], { col: "#fff0d0", col2: "#c9a48c", grad: [x + d * W * 0.7, cy, x, cy + 10], ink: INK, inkW: 3 });
    for (let j = 0; j < 6; j++) { const v = cy - H * 0.62 + j * H * 0.25; if (d > 0 && j === 2) continue; P.line([[x + d * W * 0.16, v + 4], [x + d * W * (0.5 + 0.34 * hash(j + d + 3)), v - 1]], [3, 3], "#6a4a6a", { a1: 0.6 }); }
  }
  const v = cy - H * 0.12;
  P.line([[x + W * 0.1, v + 4], [x + W * 0.9, v - 2]], [30, 30], [0.5, 0.3, 0.05], { add: 1, soft: 18 });
  P.line([[x + W * 0.14, v + 4], [x + W * 0.86, v - 2]], [8 * out, 8 * out], [2.8, 2, 0.5]);
}

const almond = [[250, 272], [390, 160], [610, 112], [840, 152], [1010, 262], [850, 372], [620, 412], [400, 376]];
const IRIS = [636, 262];
// very close: one half-shut eye; the burning line and its thread are mirrored in the gold iris, and the lid sinks
function eye(F, t) {
  const sink = 30 * smooth(0.1, 0.8, t), cam = { x: 640, y: mix(352, 344, t), zoom: 1 + 0.08 * t };
  const fur = { col: "#a89da8", col2: "#3c2a4a", grad: [330, 40, 900, 620], hard: 0.6, wob: 0 };
  F.cels((P) => {
    P.fill([[-90, -90, 1], [1370, -90, 1], [1370, 810, 1], [-90, 810, 1]], { ...fur, tex: 0.3 });
    P.fill(ring(630, 280, 470, 250), { col: "#4a2038", a1: 0.55, soft: 90, wob: 0 });
    P.fill(almond, { col: "#f6e2c6", col2: "#8a5a62", grad: [600, 250, 600, 420], hard: 0.6, ink: INK, inkW: 10 });
    const [x, y] = IRIS, o = { clip: almond };
    P.fill(ring(x, y, 176, 176, 40), { ...o, col: "#5a1c04", wob: 0 });
    P.fill(ring(x, y, 164, 164, 40), { ...o, col: "#ffd24a", col2: "#b44606", grad: [x, y + 110, x, y - 150], hard: 0.4, ink: "#3a0e02", inkW: 6 });
    for (let i = 0; i < 46; i++) { const a = i * 0.1366 + 0.05 * hash(i), r = 86 + 30 * hash(i + 3); P.line([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + 154 * Math.cos(a), y + 154 * Math.sin(a)]], [6, 0], i % 2 ? "#ffe894" : "#a83a04", { ...o, a1: 0.8 }); }
    P.fill(ring(x, y, 70), { ...o, col: "#240a04", wob: 0 });
    // the page in the eye, mirrored: the line burning on it, the thread running back the other way to the book
    const at = (u, v) => [x + 66 + (u - v * 0.1) * 1.15, y + 42 + (v + u * 0.06) * 1.15, 1];
    P.fill([at(-44, -62), at(48, -58), at(44, 66), at(-48, 62)], { ...o, col: "#fff2d2", col2: "#c99a78", grad: [x + 50, y - 30, x + 90, y + 100], wob: 0.4 });
    for (const v of [-36, -16, 26, 44]) P.line([at(-30, v).slice(0, 2), at(12 + 22 * hash(v + 90), v).slice(0, 2)], [5, 5], "#6a4a6a", { ...o, a1: 0.7 });
    P.line([at(-46, 6).slice(0, 2), at(46, 6).slice(0, 2)], [34, 34], [0.6, 0.34, 0.05], { ...o, add: 1, soft: 18 });
    P.line([at(-40, 6).slice(0, 2), at(40, 6).slice(0, 2)], [11, 11], [2.8, 2.0, 0.45], o);
    for (let i = 0; i < 4; i++) { const u = -30 + 20 * i, h = 22 + 10 * hash(i + Math.floor(t * 12)); P.fill([at(u - 9, 2), at(u + 1, -h), at(u + 9, 2)], { ...o, col: [2.4, 1.2, 0.2], wob: 0.6 }); }
    const way = Array.from({ length: 20 }, (_, i) => bez([x + 18, y + 36], [x - 40, y + 96], [x - 104, y - 34], i / 19));
    P.line(way, way.map(() => 9), INK, o); P.line(way, way.map(() => 4.5), [2.6, 1.8, 0.5], o);
    bead(P, [x - 104, y - 34], 0.8 + 0.15 * Math.sin(t * 14));
    P.fill(ring(x - 70, y - 40 + sink, 30, 20), { ...o, col: [1.7, 1.65, 1.5], wob: 0 });
    P.fill(ring(x + 122, y + 92, 14, 11), { ...o, col: "#fff6e0", wob: 0 });
    // the upper lid, the same fur as round it, half over the iris
    const lid = [[250, 272], [390, 214 + sink], [610, 196 + sink], [840, 214 + sink], [1010, 262]];
    P.fill([[250, 272, 1], ...lid.slice(1, 4), [1010, 262, 1], [900, 60], [620, 20], [350, 70]], fur);
    P.fill(ring(630, 130 + sink * 0.5, 310, 46), { col: "#5a3450", a1: 0.4, soft: 26, wob: 0 });
    P.line(lid, [6, 24, 30, 24, 6], INK);
    P.line(lid.map(([a, b]) => [a, b - 24]), [0, 5, 7, 5, 0], "#ffd9a0", { a1: 0.8 });
    P.line([[300, 190], [430, 96], [620, 62], [830, 98], [960, 186]], [0, 8, 10, 8, 0], INK, { a1: 0.6 });
    P.line([[300, 330], [430, 424], [630, 462], [850, 420], [960, 330]], [0, 6, 8, 6, 0], INK, { a1: 0.55 });
    // one golden brow, the locks of it swept back
    for (const q of [[860, 40, 900, 112, 1330, -60, -40], [640, -30, 700, 76, 1130, -10, -62], [330, 40, 420, 108, 880, 20, -58], [200, 70, 260, 146, 520, -20, 46]]) lock(P, q, { ink: 7 });
    for (let i = 0; i < 90; i++) { const a = 1280 * hash(i + 4), b = 450 + 180 * hash(i + 5); P.line([[a, b], [a + (a - 640) * 0.05, b + 18]], [3.4, 0], i % 2 ? "#5a4262" : "#e8d8da", { a1: 0.6 }); }
    for (const [a, b] of [[1100, 440], [1130, 476], [1170, 514]]) { const q = [[a, b], [a + 110, b - 6], [a + 240, b + 40]]; P.line(q, [7, 4, 0], INK); P.line(q, [4, 2, 0], "#f6e6d0"); }
    P.fill([[-90, 520], [240, 500], [640, 530], [1040, 500], [1370, 470], [1370, 810, 1], [-90, 810, 1]], { col: "#12061c", a1: 0.9, soft: 70, wob: 0 });
    P.fill(ring(80, 240, 380, 420), { col: [0.34, 0.17, 0.04], add: 1, soft: 260, wob: 0 });
    // muzzle and nose at the edge, and one end of the moustache curling up
    P.fill(ring(1270, 450, 320, 200), { col: "#cbbcc2", a1: 0.38, soft: 80, wob: 0 });
    for (let i = 0; i < 9; i++) P.fill(ring(1050 + (i % 3) * 34 + 12 * Math.floor(i / 3), 396 + 30 * Math.floor(i / 3), 5), { col: "#3a2a48", wob: 0 });
    P.with((a, b) => [a - 90, b, 1], () => {
      P.fill([[1188, 352], [1262, 322], [1350, 340], [1340, 404], [1270, 424], [1212, 398]], { col: "#453456", col2: "#0e0818", grad: [1240, 330, 1310, 420], ink: INK, inkW: 8 });
      P.line([[1220, 354], [1256, 340], [1292, 342]], [0, 9, 0], "#e8d4e0");
      const tache = [[1420, 440], [1320, 466], [1232, 470], [1172, 446], [1150, 396, 1], [1112, 446], [1116, 506], [1176, 546], [1290, 560], [1420, 540]];
      P.fill(tache, { col: "#e8941c", col2: "#8a4204", grad: [1170, 430, 1330, 560], hard: 0.6, jag: 14, tex: 0.2, ink: INK, inkW: 8 });
      P.line([[1146, 436], [1140, 486], [1190, 516], [1290, 524], [1400, 500]], [0, 16, 18, 14, 0], "#ffc866", { clip: tache });
    });
    embers(P, t * 1.4, 34, 207);
  }, cam);
  F.cels((P) => embers(P, t * 2 + 0.2, 8, 511), { zoom: 2.4 });
  return { ...LOOK, bloom: 0.45, knee: 1.0, vig: 0.55, flash: 0.3 * (1 - ramp(0, 0.12, t)), flashC: [1, 0.86, 0.6] };
}

export function shot11(F, t) {
  if (t >= 1.3 - 1e-6) return eye(F, t - 1.3);
  const back = smooth(0.24, 0.86, t), k = outCubic(ramp(0.42, 0.94, t)), arrive = ramp(0.94, 1.02, t), open = outBack(ramp(0.98, 1.22, t));
  const cam = {
    x: mix(mix(348, 496, smooth(0, 0.42, t)), 650, back), y: mix(mix(316, 306, t), 372, back),
    zoom: mix(5.3 - 0.5 * smooth(0, 0.24, t), 1.02, inCubic(back) * 0.25 + outCubic(back) * 0.75),
  };
  lib(F, t, { light: [mix(440, FAR[0], arrive), mix(300, FAR[1], arrive)], k: 0.2 + 0.1 * back + 0.12 * arrive, cam: { x: mix(560, 650, back), y: 350, zoom: mix(1.5, 1.0, back) } });
  const from = on(86, -13), ctl = [800, 468], to = [FAR[0] - 8, FAR[1] + 12 + 52 * open];
  F.cels((P) => { home(P, t, arrive, open); }, cam);
  F.cels((P) => {
    if (k > 0) {
      const pts = Array.from({ length: 30 }, (_, i) => bez(from, ctl, to, (i / 29) * k)), thin = (w) => pts.map((_, i) => w * (1 - 0.6 * (i / 29) * k));
      P.line(pts, thin(30), [0.36, 0.2, 0.04], { add: 1, soft: 14 });
      P.line(pts, thin(14), INK);
      P.line(pts, thin(7.5), [2.3, 1.55, 0.45]);
      if (k < 1) bead(P, pts[29], 1 - 0.35 * k);
    }
    page(P, t);
    flames(P, PAGE[0] + 13 * S * Math.sin(-TILT), PAGE[1] - 13 * S, S * 0.62 + 0.3 * back, 1, t);
    const hit = ramp(0.98, 1.3, t); if (hit > 0 && hit < 1) { const q = ring(FAR[0], FAR[1] - 30 * open, 40 + 190 * outCubic(hit), 40 + 190 * outCubic(hit), 36); P.line([...q, q[0]], [9 * (1 - hit), 9 * (1 - hit)], [2.4, 1.9, 0.8]); }
    motes(P, t, 40);
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 14; i++) { const x = ((1280 * hash(i + 200) + 40 * t * (1 + hash(i))) % 1360) - 40, y = 720 * hash(i + 201) - 26 * t; P.fill(ring(x, y, 8 + 26 * hash(i + 202) ** 2), { col: [0.16, 0.1, 0.04], add: 1, soft: 7, wob: 0 }); }
  });
  return { ...LOOK, bloom: 0.45, knee: 0.98, vig: 0.52, flash: 0.3 * (1 - outBack(ramp(0, 0.16, t))), flashC: [1, 0.93, 0.78] };
}
