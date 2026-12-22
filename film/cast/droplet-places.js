// Droplet's two places, drawn in layers: the crystal cave that holds the storm, and the dark plain under the hung water.
import { mix } from "../painter.js";
import { hash } from "./seal-head.js";
import { INK, lens, ring } from "./droplet-drops.js";

const S = { step: 400, wob: 0.4 }; // straight facets need no points along them
const PAL = {
  mint: ["#c8ffe6", "#3fd8a8", "#16708a"],
  rose: ["#ffd0e2", "#f4568e", "#8a2074"],
  gold: ["#fff3bd", "#f4ac3c", "#a04a40"],
  violet: ["#b592f0", "#6a3cae", "#341866"],
  night: ["#4a2470", "#2a0f4a", "#130626"],
};

// one faceted shard: base centre x, y, width, height, lean (radians)
export function crystal(P, x, y, w, h, a, pal = "mint", o = {}) {
  const [hi, mid, lo] = PAL[pal], c = Math.cos(a), s = Math.sin(a), ink = o.ink ?? Math.max(1, Math.min(3.4, w * 0.045));
  const q = (pts) => pts.map(([u, v]) => [x + u * w * c - v * h * s, y + u * w * s + v * h * c, 1]);
  const all = q([[-0.5, 0], [-0.56, -0.74], [-0.06, -1], [0.48, -0.8], [0.5, 0]]);
  if (o.glow) P.fill(ring(x + s * h * 0.6, y - c * h * 0.6, w * 1.2, h * 0.75, 12), { col: mid, a1: 0.3 * o.glow, add: 0.7, soft: w * 0.9, wob: 0, step: 20 });
  P.fill(all, { ...S, col: mid, ink: INK, inkW: ink, rim: o.rim ?? hi, rimW: Math.max(2, w * 0.08), rimDir: [-0.9, -0.4] });
  P.fill(q([[-0.5, 0], [-0.56, -0.74], [-0.14, -0.66], [-0.1, 0]]), { ...S, clip: all, col: hi, a1: 0.85 });
  P.fill(q([[0.16, 0], [0.12, -0.7], [0.48, -0.8], [0.5, 0]]), { ...S, clip: all, col: lo });
  P.fill(q([[-0.14, -0.66], [-0.06, -1], [0.48, -0.8], [0.12, -0.7]]), { ...S, clip: all, col: hi, a1: 0.45 });
  for (const line of [[[-0.56, -0.74], [-0.14, -0.66], [0.12, -0.7], [0.48, -0.8]], [[-0.14, -0.66], [-0.1, 0]], [[0.12, -0.7], [0.16, 0]], [[-0.06, -1], [-0.14, -0.66]]]) P.line(q(line), [ink * 0.8, ink * 0.8], INK, { ...S, a1: 0.8 });
  P.line(q([[-0.36, -0.14], [-0.4, -0.55]]), [0, Math.max(1.4, w * 0.05), 0], "#ffffff", { ...S, a1: 0.9 });
}
export function cluster(P, x, y, s, seed, pal = "mint", o = {}) {
  const n = o.n ?? 5;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) - 0.5, k = 1 - Math.abs(u) * 0.9 + 0.3 * hash(seed + i);
    crystal(P, x + u * s * 1.1 + (hash(seed + i * 3) - 0.5) * s * 0.2, y + Math.abs(u) * s * 0.16, s * (0.2 + 0.12 * hash(seed + i * 7)) * (0.6 + k * 0.5), s * k * (o.tall ?? 1), u * 1.1 + (hash(seed + i * 5) - 0.5) * 0.3, pal, o);
  }
}
const rock = (P, pts, col, rim, inkW = 3) => P.fill(pts.map(([x, y]) => [x, y, 1]), { ...S, col, ink: "#0c0418", inkW, rim, rimW: 5, rimDir: [0, -1] });
const jag = (x0, x1, y, amp, n, seed, base) => [[x0, base], ...Array.from({ length: n + 1 }, (_, i) => [mix(x0, x1, i / n), y - amp * hash(seed + i) * (i % 2 ? 1 : 0.35)]), [x1, base]];

// stalagmites, or with a negative height the stalactites that answer them
function spires(P, base, n, lo, hi, seed, col, rim, inkW) {
  for (let i = 0; i < n; i++) {
    const x = -360 + (i + 0.5) * (2000 / n) + 40 * (hash(seed + i) - 0.5), h = mix(lo, hi, hash(seed + i + 7) ** 1.6), w = (1000 / n) * (0.7 + 0.6 * hash(seed + i + 3));
    const q = [[x - w, base, 1], [x - w * 0.4, base - h * 0.28], [x - w * 0.14, base - h * 0.78], [x, base - h, 1], [x + w * 0.16, base - h * 0.72], [x + w * 0.46, base - h * 0.26], [x + w, base, 1]];
    P.fill(q, { col, ink: "#0c0418", inkW, rim, rimW: 6, rimDir: [-1, -0.3], step: 12 });
    P.line([[x - w * 0.1, base - h * 0.66], [x - w * 0.28, base - h * 0.2]], [0, 3, 0], rim, { a1: 0.6 });
  }
}
// behind the actors; floor: the pool's edge
export function caveBack(P, o = {}) {
  const { floor = 560 } = o;
  spires(P, floor - 12, 22, 50, 230, 3, "#3a1560", "#8a52c0", 1.8);
  for (const [x, s, pal, seed] of [[90, 96, "violet", 1], [250, 70, "rose", 2], [420, 56, "violet", 3], [590, 44, "mint", 4], [760, 60, "violet", 5], [930, 50, "rose", 6], [1190, 90, "violet", 7]]) cluster(P, x, floor - 20, s, seed, pal, { n: 5, ink: 1.4 });
  spires(P, floor + 2, 34, 24, 90, 9, "#22093e", "#c05aa8", 2);
  rock(P, [[-360, floor - 12], [1640, floor - 12], [1640, floor + 2], [-360, floor + 2]], "#22093e", "#c05aa8", 1.6);
  cluster(P, -10, floor + 4, 220, 11, "mint", { glow: 1 });
  cluster(P, 178, floor + 2, 130, 12, "rose", { glow: 0.8, n: 4 });
  cluster(P, 1190, floor + 2, 210, 13, "rose", { glow: 1 });
  cluster(P, 1340, floor + 6, 170, 14, "gold", { glow: 0.8, n: 4 });
  cluster(P, -200, floor + 6, 180, 15, "gold", { glow: 0.6, n: 4 });
  // the ceiling: lowest at the sides, so it frames without crowding the middle
  const roof = (x) => 44 + 120 * Math.min(1.3, Math.abs(x - 640) / 640) ** 2;
  P.fill([[-360, -800, 1], [1640, -800, 1], ...Array.from({ length: 41 }, (_, i) => { const x = 1640 - i * 50; return [x, roof(x) + 34 * hash(i + 80) - 30, 1]; })], { ...S, col: "#1c0738", ink: INK, inkW: 2.6, rim: "#8a4aa8", rimW: 5, rimDir: [0, 1] });
  for (let i = 0; i < 26; i++) { // stalactites
    const x = -340 + i * 78 + 30 * hash(i + 40), L = 36 + 110 * hash(i + 41) ** 2 * (Math.abs(x - 640) > 260 ? 1.4 : 0.6), w = 16 + 26 * hash(i + 42), top = roof(x) - 40;
    P.fill([[x - w, top, 1], [x - w * 0.34, top + L * 0.34], [x - w * 0.12, top + L * 0.8], [x, top + L, 1], [x + w * 0.16, top + L * 0.7], [x + w * 0.4, top + L * 0.28], [x + w, top, 1]], { col: "#24094a", ink: INK, inkW: 2.4, rim: i % 3 ? "#c060b8" : "#5fe8bc", rimW: 6, rimDir: [-1, 0.3], step: 12 });
  }
}
// in front of the actors: ledges and the big dark shards that frame the shot
export function caveFront(P, o = {}) {
  const { low = 720 } = o;
  for (const [m, x] of [[1, -40], [-1, 1320]]) {
    cluster(P, x, low + 50, 260, 30 + m, "night", { n: 5, rim: m > 0 ? "#63f0c0" : "#ff72a8", tall: 1.1, ink: 4 });
    rock(P, [[x - m * 200, low + 120], [x - m * 180, low - 60], [x + m * 40, low - 20], [x + m * 130, low + 12], [x + m * 250, low + 30], [x + m * 330, low + 120]], "#10041f", m > 0 ? "#63f0c0" : "#ff72a8", 4);
  }
}
// the stone and gold dais the sealed sphere sits on
export function dais(P, x, y, r, floor) {
  const k = r / 150, top = y + r * 1.46;
  if (floor > top) { // it stands on a column that goes down into the pool
    const h = floor - top, col = (m, o) => {
      const at = (pts) => pts.map(([u, v]) => [x + u * r, floor + m * (v * h - h), 1]);
      const q = at([[-0.62, 0], [0.62, 0], [0.4, 0.3], [0.34, 0.7], [0.74, 1], [-0.7, 1], [-0.36, 0.66], [-0.44, 0.28]]);
      P.fill(q, { ...S, col: "#4a2468", col2: "#2a0f4a", grad: [x, floor - m * h, x, floor], ink: "#0c0418", inkW: 3, rim: "#ff8ac0", rimW: 8, rimDir: [1, 0], ...o });
      P.fill(at([[-0.56, 0], [-0.18, 0], [-0.1, 0.34], [-0.2, 0.7], [-0.4, 1], [-0.7, 1], [-0.36, 0.66], [-0.44, 0.28]]), { ...S, clip: q, col: "#7a4a9c", a1: o.a1 ?? 1 });
      P.line(at([[0.12, 0.05], [0.04, 0.4], [0.16, 0.72], [0.1, 1]]), [3, 3], "#14062a", { ...S, a1: o.a1 ?? 1 });
    };
    col(-1, { a1: 0.3, inkA: 0.3 });
    col(1, {});
    for (const s of [-1, 1]) crystal(P, x + s * r * 0.6, floor + 4, r * 0.2, r * 0.6, s * 0.4, s > 0 ? "rose" : "mint", { glow: 0.7 });
    P.line([[x - r * 1.2, floor + 3], [x, floor + 9], [x + r * 1.2, floor + 3]], [0, 4, 0], "#ffd0e0", { a1: 0.9 });
  }
  cluster(P, x - r * 0.9, y + r * 1.4, r * 0.7, 51, "violet", { n: 4 });
  cluster(P, x + r * 0.9, y + r * 1.4, r * 0.7, 52, "violet", { n: 4 });
  for (const [w, h, d, col] of [[0.86, 0.2, 0.9, "#7a4a8c"], [1.06, 0.18, 1.1, "#5a3272"], [1.3, 0.24, 1.28, "#40205a"]]) {
    const top = y + r * d;
    rock(P, [[x - r * w, top], [x + r * w, top], [x + r * w * 1.06, top + r * h], [x - r * w * 1.06, top + r * h]], col, "#ffc4e0", 3 * Math.sqrt(k));
    P.line([[x - r * w, top + r * h * 0.45], [x + r * w, top + r * h * 0.45]], [4 * k, 4 * k], "#f2b646", S);
    for (let i = -3; i <= 3; i++) P.fill(ring(x + i * r * w * 0.27, top + r * h * 0.45, 7 * k, 9 * k, 8), { col: i % 2 ? "#63f0c0" : "#ff72a8", ink: INK, inkW: 1.6 });
  }
}

// the dark plain: ranges on the horizon, standing stones, grass near the lens. The ground itself is the sky shader's
export function plain(P, o = {}) {
  const { hy = 520, sun = 700, t = 0 } = o;
  const range = (y, amp, n, seed, col, rim, gap) => { const q = jag(-340, 1620, y, amp, n, seed, hy + 6).map(([x, yy]) => [x, yy + (hy + 2 - yy) * gap * Math.exp(-(((x - sun) / 250) ** 2))]); rock(P, q, col, rim, 2); };
  range(hy - 40, 110, 34, 61, "#8a3484", "#ffb070", 0.8);
  range(hy - 12, 70, 46, 62, "#481660", "#ff8a80", 0.95);
  for (const [x, h, w] of [[70, 150, 46], [176, 86, 30], [262, 56, 22], [1010, 70, 26], [1118, 122, 40], [1236, 180, 56], [-130, 120, 40], [1420, 110, 40]]) {
    const b = hy + 16 + h * 0.12, q = [[x - w / 2, b], [x - w * 0.42, b - h * 0.8], [x - w * 0.1, b - h], [x + w * 0.4, b - h * 0.86], [x + w / 2, b]];
    P.fill(q.map(([a, c]) => [a, c, 1]), { ...S, col: "#2a0b40", ink: "#0c0418", inkW: 2.6, rim: "#ffc060", rimW: 7, rimDir: [x < sun ? 1 : -1, -0.2] });
    P.line([[x - w * 0.1, b - h], [x + w * 0.06, b - h * 0.5], [x - w * 0.04, b - 8]], [2, 2], "#12041e", S);
    for (let i = 0; i < 3; i++) P.line([[x - w * 0.22, b - h * (0.3 + 0.17 * i)], [x + w * 0.2, b - h * (0.33 + 0.17 * i)]], [0, 3.4, 0], "#63f0c0", { ...S, a1: 0.85 });
    P.fill(ring(x, b + 2, w * 0.9, 7, 10), { col: "#100420", a1: 0.7, soft: 6 });
  }
  for (let i = 0; i < 90; i++) { // grass near the lens, leaning in the wind
    const x = -200 + i * 19 + 14 * hash(i + 70), y = 735 + 40 * hash(i + 71), L = (24 + 66 * hash(i + 72)) * (0.5 + Math.min(1, Math.abs(x - 640) / 520)), lean = 16 * Math.sin(t * 2.4 + x * 0.012) + 30 * (hash(i + 73) - 0.5);
    P.fill([[x - 8, y, 1], [x + lean * 0.4 - 2, y - L * 0.6], [x + lean, y - L, 1], [x + lean * 0.4 + 5, y - L * 0.55], [x + 8, y, 1]], { col: "#14051f", rim: i % 4 ? "#b04a90" : "#ffc060", rimW: 3, rimDir: [-1, -0.3], step: 40, wob: 0 });
  }
}

// a crown of water thrown up by a landing: one rounded wall of lobes, a drop leaving each. age in seconds
export function splash(P, age, x, y, s = 1) {
  if (age < 0 || age > 0.7) return;
  const g = 1 - (1 - Math.min(1, age / 0.24)) ** 3, f = Math.max(0, 1 - (age / 0.7) ** 2), w = s * (90 + 80 * g);
  const lobes = Array.from({ length: 7 }, (_, i) => { const u = i / 6 - 0.5; return [x + u * w * 2.1, y - s * (20 + 40 * Math.abs(u) + 16 * hash(i + 3)) * g * f, u]; });
  const wall = [[x - w, y, 1]];
  for (const [i, [lx, ly, u]] of lobes.entries()) {
    wall.push([lx - w * 0.07 + u * 18 * g, ly + 8 * s], [lx + u * 30 * g, ly - 4 * s], [lx + w * 0.07 + u * 18 * g, ly + 8 * s]);
    if (i < 6) wall.push([lx + w * 0.175, y - s * 14 * g * f]);
  }
  wall.push([x + w, y, 1], [x + w * 0.6, y + 13 * s], [x, y + 17 * s], [x - w * 0.6, y + 13 * s]);
  P.fill(wall, { col: "#f2fffa", col2: "#6fe8c4", grad: [x, y - 80 * s, x, y + 8 * s], hard: 0.6, jag: 8, ink: INK, inkW: 2.6 * s, step: 9 });
  P.line([[x - w * 0.8, y + 2 * s], [x, y + 9 * s], [x + w * 0.8, y + 2 * s]], [0, 7 * s * f, 0], "#ff86b4");
  P.line([[x - w * 0.6, y - 9 * s], [x - w * 0.1, y - 3 * s]], [0, 5 * s * f, 0], "#ffffff");
  for (const [i, [lx, ly, u]] of lobes.entries()) lens(P, lx + u * s * 190 * age, ly - s * (12 + 210 * age) + 700 * s * age * age, s * (7 + 6 * hash(i + 11)) * f, { tint: ["mint", "rose", "water"][i % 3], tail: 0.5 });
  P.line([[x - w * (1.2 + age), y + 8 * s], [x, y + (24 + 26 * age) * s], [x + w * (1.2 + age), y + 8 * s]], [0, 5 * s * f, 0], "#ffffff");
}
