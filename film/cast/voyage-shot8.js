// 8: the dive, his face from straight under the chin: the brim's underside arched over him and flapping, everything streaming up, he alone still.
import { clamp, hash, ramp, shake, smooth, twos } from "../fx.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import { at, deep, LOOK, updraft } from "./voyage-kit.js";

const STRAW = { ink: H.INK, weave: "#7a4610" };
function underside(P, t) {
  const flap = (x, y) => { const u = Math.min(1.4, Math.abs(x - 640) / 270); return y - u * u * (20 + 17 * Math.sin(t * 46 + x * 0.021)) - 7 * Math.sin(t * 33 + x * 0.05); };
  const lip = [[322, 214], [378, 116], [478, 46], [640, 12], [802, 46], [902, 116], [958, 214]].map(([x, y]) => [x, flap(x, y)]);
  const inner = [[856, 196], [772, 152], [640, 130], [508, 152], [424, 196]];
  const q = [[...lip[0], 1], ...lip.slice(1, -1), [...lip.at(-1), 1], ...inner];
  P.fill(q, { z: 30, col: "#8a5514", col2: "#e8a83c", grad: [640, 150, 640, 20], hard: 0.35, tex: 0.3, ink: STRAW.ink, inkW: 7, rim: "#bfe6ff", rimW: 20, rimDir: [0, -1] });
  const on = { z: 30, clip: q };
  for (let i = 0; i <= 26; i++) { const u = i / 26, a = Math.PI * (1.02 - 1.04 * u), x = 640 + 205 * Math.cos(a), y = 196 - 68 * Math.sin(a); P.line([[x, y], [640 + 350 * Math.cos(a), flap(640 + 350 * Math.cos(a), 205 - 215 * Math.sin(a))]], [2, 4], STRAW.weave, { ...on, a1: 0.75 }); }
  for (const k of [0.3, 0.58, 0.83]) P.line(lip.map(([x, y], i) => { const [ix, iy] = [[424, 196], [468, 170], [530, 146], [640, 130], [750, 146], [812, 170], [856, 196]][i]; return [ix + (x - ix) * k, iy + (y - iy) * k]; }), [2.5, 4, 4, 4, 2.5], STRAW.weave, { ...on, a1: 0.85 });
  P.line([[404, 210], [508, 158], [640, 136], [772, 158], [876, 210]], [12, 22, 24, 22, 12], "#c01f22", on);
  P.line([[424, 196], [508, 152], [640, 130], [772, 152], [856, 196]], [4, 8, 8, 8, 4], STRAW.ink, { z: 30 });
  P.line(lip, [3, 6, 8, 9, 8, 6, 3], [0.85, 1.25, 1.6], { z: 30, a1: 0.9 });
  for (const [i, x] of [356, 414, 532, 748, 866, 924].entries()) { const y = flap(x, 214 - 196 * Math.max(0, 1 - ((x - 640) / 320) ** 2)); P.line([[x, y + 4], [x + (x - 640) * 0.06, y - 30 - 14 * Math.sin(t * 40 + i * 2)]], [6, 0], "#eeb548", { z: 30, ink: STRAW.ink }); }
}
// five short locks a side, tucked under the hat
const LENS = [136, 98, 140, 82, 106];
export function locks(P, t, k = 1) {
  for (const m of [-1, 1]) for (let i = 0; i < 5; i++) {
    const u = i / 4, g = ((3 + 22 * u) * Math.PI) / 180, dx = m * Math.sin(g), dy = -Math.cos(g), L = LENS[i] * k * (m < 0 ? 1 : 0.9 + 0.2 * (i % 2));
    const at2 = (r, v, c) => [640 + m * (88 + 56 * u) + dx * r - dy * m * v, 172 + 52 * u + dy * r + dx * m * v, ...(c ? [1] : [])];
    const sway = 6 * Math.sin(t * (21 + 3 * i) + i * 2.3 + m), tip = at2(L, sway - 3, true), a = at2(0, -14, true), b = at2(0, 14, true), p = at2(L * 0.5, 1), q = at2(L * 0.46, 17 + sway * 0.4);
    P.fill([a, p, tip, q, b], { col: "#3f4466", col2: "#171522", grad: [...at2(L * 0.8, 0), ...at2(0, 0)], hard: 0.55 });
    // inked along the two sides only, so that no line crosses a root
    P.line([a, p, tip], [0, 4.5, 3], H.INK); P.line([tip, q, b], [3, 4.5, 0], H.INK);
    if (i === 2) P.line([at2(10, 4), at2(L * 0.45, 9), at2(L * 0.74, 5 + sway * 0.6)], [0, 8, 0], "#aebdf4");
  }
}
// the water draws thin wisps off his temples, up and back past the brim; their tips are lost in bubbles
function streamers(P, t) {
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x0 = 640 + m * (112 + 22 * i), y0 = 196 + 16 * i, L = [150, 126, 96][i];
    const at2 = (v) => [x0 + m * L * 0.42 * v * v + 13 * v * Math.sin(v * 7 - t * 24 + m + i * 0.5), y0 - L * v];
    const q = Array.from({ length: 9 }, (_, j) => at2(j / 8));
    P.line(q, [5, 11, 9, 8, 6, 5, 3, 2, 0], H.INK);
    for (let j = 0; j < 7; j++) {
      const v = (t * 2.4 + j / 7 + hash(i * 5 + m)) % 1, [x, y] = at2(0.8 + 0.65 * v), r = (3 + 5 * hash(i * 3 + j)) * (1 - 0.5 * v), bx = x + 22 * (hash(i + j * 7) - 0.5);
      P.fill(oval(bx, y, r, r, 10), { col: "#e8f8ff", col2: "#3f9ae8", grad: [bx, y - r, bx, y + r], ink: "#0a2a70", inkW: 2, a1: 0.9, wob: 0 });
    }
  }
}
// a wet line hauled tight and whipping: twisted strands, so that it is a rope at any size
function rope(P, t, x, w, i, soft = 0) {
  const q = Array.from({ length: 11 }, (_, j) => { const v = j / 10; return [x + (x - 640) * 0.42 * (1 - v) + (10 + 34 * v) * Math.sin(t * 24 - v * 8 + i * 2), 860 - 960 * v]; });
  P.line(q, q.map(() => w + 12), H.INK, { soft });
  P.line(q, q.map(() => w), soft ? "#5a4a58" : "#d8b274", { soft });
  if (soft) return P.line(q.map(([a, b]) => [a + (x < 640 ? 1 : -1) * w * 0.34, b]), q.map(() => w * 0.18), "#7fd0ff", { soft: 5, a1: 0.8 });
  P.line(q.map(([a, b]) => [a - w * 0.22, b]), q.map(() => w * 0.3), "#8a5a2c", {});
  for (let j = 0; j < 24; j++) { const v = ((j + t * 6) % 24) / 24, k = v * 10, a = Math.min(9, Math.floor(k)), f = k - a, px = q[a][0] + (q[a + 1][0] - q[a][0]) * f, py = q[a][1] + (q[a + 1][1] - q[a][1]) * f; P.line([[px - w * 0.5, py + w * 0.3], [px + w * 0.5, py - w * 0.3]], [2, w * 0.14, 2], "#4a2a12", { wob: 0 }); }
}

export function shot8(F, t) {
  const d = twos(t), k = smooth(0, 0.55, t), j = shake(t, [[0, 11, 2]]);
  deep(F, t * 3, 0.15 + 0.5 * k);
  F.cels((P) => {
    P.fill(oval(640, -40, 520, 260, 30), { col: [0.1, 0.55, 1.0], add: 1, soft: 250, a1: 0.85 - 0.3 * k, wob: 0 });
    for (let i = 0; i < 54; i++) { const a = (i + hash(i)) * 0.11636, u = (hash(i + 4) + t * (2.4 + hash(i + 2))) % 1, r0 = 1100 - 900 * u, r1 = r0 + 90 + 300 * hash(i + 7); P.line([[640 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [640 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], [0, 3 + 9 * hash(i + 8) * (1 - u)], i % 4 ? "#3fa0f0" : "#d8f4ff", { a1: 0.7, wob: 0 }); }
    updraft(P, t * 1.2, { n: 26, k: 1, seed: 15 });
  });
  const cam = { x: 640 + j[0], y: 330 - 12 * k + j[1], zoom: 1.02 + 0.13 * k, roll: 0.15 - 0.07 * k };
  F.cels((P) => at(P, { x: 640, y: 392, s: 1.4 }, () => {
    // wide at the chin and narrow at the crown: the lens is under him
    P.with((x, y) => { const f = 1 + 0.0011 * clamp(y - 250, -220, 420); return [640 + (x - 640) * f, y + 0.0006 * (x - 640) ** 2 * 0.25]; }, () => {
      H.bust(P, { t: d * 4, wear: false, lid: 0.32 + 0.04 * smooth(0.24, 0.34, t), shade: 0.3, sure: 1, glow: 0.3 * smooth(0.22, 0.4, t), pitch: -0.24, rim: "#8fd4ff" });
      underside(P, t);
      streamers(P, t);
    });
  }, 640, 255), cam);
  // the open vest, blown up past his jaw on both sides
  F.cels((P) => { for (const m of [-1, 1]) {
    const X = (v) => 640 + m * v, w = 22 * Math.sin(t * 37 + m), q = [[X(206), 760, 1], [X(222), 610], [X(300 + w * 0.4), 520], [X(398 + w), 408 - w, 1], [X(380), 520], [X(452 - w * 0.5), 500, 1], [X(440), 620], [X(470), 760, 1]];
    P.fill(q, { col: "#f0402e", col2: "#8c1418", grad: [X(240), 520, X(450), 700], hard: 0.6, ink: H.INK, inkW: 8, rim: "#8fd4ff", rimW: 14, rimDir: [m * 0.3, -1], wob: 2 });
    P.line([[X(246), 700], [X(286), 590], [X(372 + w), 446 - w]], [8, 9, 0], "#7c1020", { clip: q });
    for (const [x, y] of [[262, 640], [300, 578]]) P.fill(oval(X(x), y, 13, 13, 12), { col: "#ffdd5c", col2: "#b9670c", grad: [X(x), y - 10, X(x), y + 12], hard: 0.6, ink: H.INK, inkW: 4 });
  } }, cam);
  F.cels((P) => {
    rope(P, t, 196, 34, 1); rope(P, t, 1096, 30, 3);
    rope(P, t, 30, 120, 5, 12); rope(P, t, 1262, 100, 2, 12);
    for (let i = 0; i < 12; i++) { const x = i % 2 ? 320 * hash(i + 11) : 1280 - 320 * hash(i + 13), y = 860 - ((hash(i + 3) + t * (2.2 + hash(i))) % 1) * 1000, r = 10 + 22 * hash(i + 6) ** 2; P.fill([[x, y - r * 2.4, 1], [x + r, y + r * 0.2], [x, y + r], [x - r, y + r * 0.2]], { col: "#e8f8ff", col2: "#3f9ae8", grad: [x, y - r, x, y + r], ink: "#0a2a70", inkW: 4, a1: 0.85, soft: i % 3 ? 0 : 7 }); }
  }, { x: 640 + j[0] * 2, y: 360 + j[1] * 2, zoom: 1 + 0.08 * k });
  return { ...LOOK, vig: 0.42, bloom: 0.42, zoomBlur: 0.035 + 0.1 * (1 - ramp(0, 0.18, t)), zoomAt: [0.5, 0.75] };
}
