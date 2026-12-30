// 2, three extreme details under one warm window at the right: beads on the suit shoulder, the hair, the eye opening.
import { city, LOOK, rain } from "./enforcer-seal-kit.js";
import { oval, TEAL, WARM } from "./enforcer-seal.js";
import { blade, INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { outBack, outCubic, ramp } from "../fx.js";
import { mix } from "../painter.js";

const BLACK = ["#27344a", "#111724", "#080a12", "#040509", "#79cfc8"];
const GLOW = [1.9, 1.05, 0.36], HOT = [2.6, 1.9, 1.1];

function bokeh(P, t, seed, n = 26) {
  for (let i = 0; i < n; i++) {
    const x = 1400 * hash(i + seed) - 60 + 14 * t, y = 40 + 620 * hash(i + seed + 4), r = 10 + 46 * hash(i + seed + 8) ** 2, warm = x > 820;
    P.fill(oval(x, y, r), { col: warm ? [0.5, 0.24, 0.05] : [0.03, 0.34, 0.36], add: 1, a1: 0.14 + 0.22 * hash(i + seed + 2), soft: 3 + r * 0.14, wob: 0 });
  }
  P.fill(oval(1290, 190, 300, 330), { col: [0.55, 0.27, 0.07], add: 1, soft: 260, a1: 0.55, wob: 0 });
}
// a bead of water lit from the upper right: its shadow and its caught light fall to the left, a hard spark on the right
function bead(P, x, y, r, sy = 1, a = 1) {
  const q = [[x + r * 0.05, y - r * 1.15 * sy], [x + r * 0.82, y - r * 0.5 * sy], [x + r, y + r * 0.2 * sy], [x + r * 0.55, y + r * 0.9 * sy], [x - r * 0.25, y + r * sy], [x - r * 0.9, y + r * 0.45 * sy], [x - r * 0.88, y - r * 0.35 * sy]];
  P.fill(oval(x - r * 0.5, y + r * 0.62 * sy, r * 1.05, r * 0.8), { col: "#010207", a1: 0.75 * a, soft: r * 0.45, wob: 0 });
  P.fill(q, { col: "#33465e", col2: "#070b14", grad: [x - r * 0.6, y + r * sy, x + r * 0.4, y - r * sy], hard: 0.35, a1: 0.92 * a, ink: "#02040a", inkW: Math.max(1, r * 0.1), wob: 0 });
  P.fill(oval(x - r * 0.3, y + r * 0.42 * sy, r * 0.52, r * 0.3, 16, 0.5), { clip: q, col: [1.3, 0.85, 0.42], a1: 0.85 * a, soft: r * 0.2, wob: 0 });
  P.line([[x - r * 0.72, y + r * 0.45 * sy], [x - r * 0.12, y + r * 0.85 * sy], [x + r * 0.5, y + r * 0.72 * sy]], [0, r * 0.16, 0], HOT, { a1: a, wob: 0 });
  P.fill(oval(x + r * 0.36, y - r * 0.4 * sy, r * 0.25, r * 0.17, 14, -0.6), { col: [3, 2.7, 2.2], a1: a, wob: 0 });
  P.fill(oval(x + r * 0.62, y - r * 0.02, r * 0.08), { col: [2.6, 1.9, 1], a1: a, wob: 0 });
  P.line([[x + r * 0.4, y - r * 0.82 * sy], [x + r * 0.92, y - r * 0.1], [x + r * 0.72, y + r * 0.55 * sy]], [0, r * 0.12, 0], WARM, { a1: 0.9 * a, wob: 0 });
}
function crown(P, a, x, y, s) {
  if (a < 0 || a > 0.17) return;
  const u = outCubic(a / 0.17);
  for (let i = -3; i <= 3; i++) {
    const h = (34 - 4 * Math.abs(i)) * s * u, dx = 13 * i * s * u;
    P.line([[x + dx * 0.4, y], [x + dx, y - h * 0.8], [x + dx * 1.45, y - h * (1 - u * 0.6)]], [3.6 * s, 2.4 * s, 0], "#ffe4bd", { a1: 1 - u * 0.7, wob: 0 });
    P.fill(oval(x + dx * 1.7, y - h * 1.15, 2.6 * s * (1 - u * 0.5)), { col: HOT, a1: 1 - u, wob: 0 });
  }
}

const EDGE = [[-80, 470], [90, 350], [300, 268], [520, 244], [760, 272], [960, 344], [1130, 446], [1360, 600]];
const COAT = [...EDGE, [1360, 800, 1], [-80, 800, 1]];
function shoulder(P) {
  P.fill(COAT, { col: "#1a2133", col2: "#05070d", grad: [760, 270, 560, 700], hard: 0.15, tex: 0.55, ink: INK, inkW: 6 });
  const on = { clip: COAT, wob: 0 };
  P.fill([[520, 244], [760, 272], [960, 344], [1130, 446], [1360, 600], [1360, 690], [1060, 500], [860, 392], [640, 322], [470, 290]], { ...on, col: "#5d3f2c", a1: 0.75, soft: 30 });
  for (let i = 0; i < 520; i++) {
    const x = 1360 * hash(i + 1) - 40, y = 250 + 440 * hash(i + 2), lit = Math.max(0, 1 - Math.hypot(x - 940, (y - 330) * 1.6) / 420), L = 7 + 8 * hash(i + 3);
    P.line([[x, y], [x + L, y + L * 0.55]], [0, 1.7, 0], lit > 0.3 ? "#b9855a" : "#3b4761", { ...on, a1: 0.18 + 0.55 * lit });
  }
  const seam = EDGE.slice(1, 7).map(([x, y], i) => [x + 14, y + 92 + 8 * i]);
  P.line(seam, [0, 10, 12, 10, 8, 0], "#02030a", on);
  P.line(seam.map(([x, y]) => [x, y - 9]), [0, 3, 4, 3, 3, 0], "#4b5874", on);
  for (let k = 0; k < seam.length - 1; k++) for (let j = 0; j < 9; j++) {
    const u = (j + 0.3) / 9, x = mix(seam[k][0], seam[k + 1][0], u), y = mix(seam[k][1], seam[k + 1][1], u) - 22;
    P.line([[x, y], [x + 13, y + (seam[k + 1][1] - seam[k][1]) / 16]], [2.6, 2.6], x > 660 ? "#c9986a" : "#566585", { ...on, a1: 0.8 });
  }
  for (const q of [[[620, 450], [760, 560], [800, 720]], [[860, 470], [990, 560], [1090, 720]], [[500, 520], [560, 620], [540, 720]]]) {
    P.line(q, [0, 34, 8], "#020309", { ...on, a1: 0.85 });
    P.line(q.map(([x, y]) => [x + 22, y - 6]), [0, 9, 0], "#35405c", { ...on, a1: 0.8 });
  }
  P.line(EDGE.slice(2), [0, 7, 15, 20, 16, 0], WARM, { wob: 0 });
  P.line(EDGE.slice(3), [0, 3.5, 7, 6, 0], HOT, { wob: 0 });
  P.line(EDGE.slice(3).map(([x, y]) => [x, y - 4]), [0, 30, 44, 30, 0], GLOW, { add: 1, soft: 30, a1: 0.2, wob: 0 });
  P.line(EDGE.slice(0, 4), [3, 9, 8, 0], "#3aa9a4", { a1: 0.85 });
  for (let i = 0; i < 90; i++) {
    const k = Math.floor(2 + 4.99 * hash(i + 60)), u = hash(i + 61), x = mix(EDGE[k][0], EDGE[k + 1][0], u), y = mix(EDGE[k][1], EDGE[k + 1][1], u) - 2, L = 6 + 12 * hash(i + 62);
    P.line([[x, y + 3], [x + 5 * hash(i) - 1, y - L * 0.6], [x + 9 * hash(i + 2) - 3, y - L]], [2, 1, 0], k > 2 ? "#ffcf94" : "#7fd8d0", { a1: 0.8, wob: 0 });
  }
}
function collar(P) {
  P.fill([[-80, 400], [120, 372], [250, 500], [300, 800], [-80, 800, 1]], { col: "#e9eff0", col2: "#4c6178", grad: [190, 430, -40, 700], hard: 0.4, ink: INK, inkW: 6, tex: 0.12 });
  const tie = (q, c, d) => P.fill(q, { col: c, col2: d, grad: [120, 470, 0, 640], hard: 0.55, ink: INK, inkW: 6, tex: 0.2 });
  tie([[26, 540], [112, 548], [96, 800, 1], [-30, 800, 1]], "#246069", "#06181f");
  tie([[8, 466, 1], [128, 478, 1], [108, 540], [78, 560, 1], [34, 542]], "#3f929a", "#0e2c36");
  P.line([[10, 470], [68, 484], [126, 480]], [3, 6, 3], TEAL, { a1: 0.9 });
  P.line([[48, 490], [66, 540], [58, 660], [30, 790]], [0, 5, 4, 0], "#04131a", { a1: 0.8 });
  for (const [x, y] of [[62, 590], [46, 660]]) P.line([[x - 30, y + 26], [x + 34, y - 18]], [11, 11], "#8fd8d4", { a1: 0.5 });
  P.fill([[-80, 330], [110, 352, 1], [72, 470], [-80, 452]], { col: "#ffffff", col2: "#7f97ab", grad: [90, 370, -60, 440], hard: 0.5, ink: INK, inkW: 5 });
  const lapel = [[206, 310, 1], [322, 420], [300, 470, 1], [366, 462, 1], [430, 560], [566, 800, 1], [316, 800, 1], [204, 540], [118, 372, 1]];
  P.fill(lapel, { col: "#283149", col2: "#060913", grad: [330, 380, 220, 640], hard: 0.35, tex: 0.5, ink: INK, inkW: 7 });
  P.line([[206, 310], [322, 420], [300, 470], [366, 462], [430, 560], [556, 790]], [3, 9, 6, 8, 9, 2], "#d99456", { a1: 0.95 });
  P.line([[214, 334], [306, 420], [284, 484], [354, 480], [412, 570], [520, 760]], [0, 2.4, 2.4, 2.4, 2.4, 0], "#66769a", { a1: 0.8 });
  for (const [x, dy] of [[300, 0], [342, 4]]) {
    const r = [...oval(x, 590 + dy, 31), oval(x, 590 + dy, 31)[0]];
    P.line(r.map(([u, v]) => [u - 6, v + 8]), [13, 13], "#02030a", { a1: 0.7 });
    P.line(r, [11, 11], "#b8862f", { wob: 0 });
    P.line(r.slice(13, 21), [0, 8, 0], HOT, { wob: 0 });
  }
}
function macro(F, t) {
  city(F, t, { win: [1130, 190], cam: { zoom: 2.1, x: 860, y: 300 } });
  const cam = { x: 700 - 34 * t, y: 420 - 12 * t, zoom: 1.04 + 0.16 * t, roll: 0.04 };
  F.cels((P) => bokeh(P, t, 3), cam);
  F.cels((P) => rain(P, t, 46, 0.3, { seed: 2 }), cam);
  F.cels((P) => {
    shoulder(P);
    P.with((x, y) => [x + 118, y - 14], () => collar(P));
    for (let i = 0; i < 46; i++) {
      const x = 260 + 1000 * hash(i + 21), k = Math.max(0, EDGE.findIndex(([e]) => e > x) - 1), top = mix(EDGE[k][1], EDGE[k + 1][1], ramp(EDGE[k][0], EDGE[k + 1][0], x));
      bead(P, x, top + 14 + 290 * hash(i + 22) ** 1.6, 3 + 9 * hash(i + 23) ** 2);
    }
    bead(P, 934, 392, 25, 0.9);
    bead(P, 510, 318, 17, 0.95);
    bead(P, 1086, 486, 19);
    // two that run, each leaving its wet track
    for (const [x0, y0, r, delay, sp] of [[700, 300, 30, -0.05, 560], [842, 356, 17, 0.16, 430]]) {
      const u = Math.max(0, t - delay), run = sp * u * u + 46 * u, path = (d) => [x0 - d * 0.52 + 9 * Math.sin(d * 0.045), y0 + d * 0.82];
      const trail = Array.from({ length: 9 }, (_, i) => path((run * i) / 8));
      if (run > 6) {
        P.line(trail, [2, r * 0.55, r * 0.7, r], "#0b1220", { a1: 0.9 });
        P.line(trail.map(([x, y]) => [x + r * 0.34, y]), [0, 3.4, 4, 0], "#ffc988", { a1: 0.85 });
        for (let i = 1; i < 8; i += 2) bead(P, trail[i][0] - 3, trail[i][1], r * 0.16 + 1.5);
      }
      const [x, y] = path(run);
      bead(P, x, y, r, 1.12 + 0.28 * Math.min(1, u * 2.4));
    }
    crown(P, t - 0.04, 640, 252, 1.5); crown(P, t - 0.14, 884, 312, 1.2); crown(P, t - 0.27, 446, 252, 1.1); crown(P, t - 0.35, 1056, 402, 1.3);
  }, cam);
  F.cels((P) => {
    rain(P, t, 22, 0.55, { seed: 4 });
    for (const [x, y, r] of [[120, 130, 34], [1180, 540, 46], [420, 90, 18]]) P.fill(oval(x + 40 * t, y + 130 * t, r * 0.7, r), { col: [0.55, 0.7, 0.75], add: 1, a1: 0.22, soft: 10, wob: 0 });
  });
}

// ---- the hair: big locks over the far eye, each with a second tone, a warm hard edge and water on it --------------------------------
const LOCKS = [
  [[300, -90], [70, 520], 190, 46], [[1060, -80], [1250, 520], 200, -52], [[900, -90], [1120, 640], 170, -34],
  [[430, -110], [230, 640], 170, 60], [[560, -110], [470, 520], 180, 26], [[800, -110], [970, 430], 190, -56],
  [[640, -130], [610, 368], 150, -30], [[690, -130], [850, 610], 230, -84], [[520, -110], [372, 390], 118, 34],
];
function strands(F, t) {
  city(F, t, { win: [1140, 230], cam: { zoom: 2.2, x: 850, y: 250 } });
  const cam = { x: 660 - 30 * t, y: 356 - 18 * t, zoom: 1.03 + 0.2 * t, roll: -0.07 };
  F.cels((P) => bokeh(P, t, 31, 16), cam);
  F.cels((P) => {
    // the face behind, fur and one tired eye seen between the locks
    const face = [[180, -100], [1040, -100], [1110, 250], [1060, 520], [900, 720], [720, 800], [220, 800], [110, 420]];
    P.fill(face, { col: "#777b86", col2: "#2c2f3d", grad: [1000, 300, 280, 520], hard: 0.45, tex: 0.3, ink: INK, inkW: 6 });
    const on = { clip: face, wob: 0 };
    P.fill([[1000, -60], [1110, 250], [1060, 520], [900, 720], [820, 700], [950, 500], [990, 260], [920, -20]], { ...on, col: "#c6bcb4", a1: 0.4, soft: 26 });
    for (let i = 0; i < 420; i++) {
      const x = 130 + 980 * hash(i + 5), y = 40 + 700 * hash(i + 6), dx = (x - 780) * 0.02, L = 12 + 14 * hash(i + 7);
      P.line([[x, y], [x + dx * 0.5, y + L * 0.5], [x + dx, y + L]], [0, 2.4, 0], i % 3 ? "#454855" : x > 800 ? "#d9d2cb" : "#a3a7b0", { ...on, a1: 0.65 });
    }
    P.fill(oval(712, 372, 190, 124), { ...on, col: "#252534", a1: 0.8, soft: 28 });
    const eye = [[566, 340, 1], [650, 326], [760, 346], [860, 398, 1], [800, 428], [700, 432], [610, 392]];
    P.fill(eye, { col: "#e3e9e8", col2: "#525f70", grad: [720, 420, 710, 330], hard: 0.3, ink: INK, inkW: 8 });
    const c = { clip: eye, wob: 0 };
    P.fill(oval(724, 380, 52), { ...c, col: "#9fb6c2", col2: "#2b3947", grad: [724, 420, 724, 340], hard: 0.2, ink: "#0a0f18", inkW: 10 });
    P.fill(oval(724, 378, 21), { ...c, col: "#04060b" });
    P.fill([[742, 356, 1], [766, 362, 1], [762, 384, 1], [740, 378, 1]], { ...c, col: HOT });
    P.fill([[560, 320], [870, 320], [870, 400], [760, 376], [650, 356], [560, 352]], { ...c, col: "#10131f", a1: 0.55, soft: 8 });
    P.line([[558, 344], [650, 325], [762, 345], [866, 401]], [6, 30, 28, 7], INK);
    P.line([[588, 300], [690, 288], [800, 318]], [0, 9, 0], INK, { a1: 0.85 });
    P.line([[606, 456], [710, 482], [820, 464]], [0, 8, 0], INK, { a1: 0.55 });
    for (let i = 0; i < 4; i++) {
      const y = 588 + 34 * i, sw = 4 * Math.sin(t * 4 + i);
      P.line([[640 - 12 * i, y], [430, y - 8 + 22 * i], [170 - 20 * i, y + 40 + 40 * i + sw]], [5, 3.6, 0.8], "#eafffb", { wob: 0 });
      bead(P, 430 - 40 * i + 12, y + 12 + 26 * i, 9 - i);
    }
  }, cam);
  // the locks, the back ones darker, the front ones sliding a little faster than the face
  const lock = (P, list, k) => list.forEach(([root, tip, w, bow], i) => {
    const n = i + k, sway = 9 * Math.sin(t * 3.2 + n * 1.9), end = [tip[0] + sway + 26 * t * (hash(n) - 0.3), tip[1] + 3 * Math.cos(t * 4 + n)];
    blade(P, [root, end, w, bow], { t, wind: 0.6, i: n, pal: BLACK, ink: 7 });
    const at = (u, v) => { const dx = end[0] - root[0], dy = end[1] - root[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, s = Math.sign(-nx) || 1; return [root[0] + dx * u + nx * (bow * Math.sin(Math.PI * u) + s * v * w * 0.5), root[1] + dy * u + ny * (bow * Math.sin(Math.PI * u) + s * v * w * 0.5)]; };
    // fine strands inside the lock, the window's edge on its right side, a cold one on its left
    for (let j = 0; j < 4; j++) {
      const v = -0.36 + 0.22 * j + 0.05 * hash(n * 9 + j), a = 0.12 + 0.2 * hash(n * 7 + j);
      P.line([at(a, v), at(a + 0.24, v * 0.82), at(a + 0.5, v * 0.42)], [0, 1.6 + 1.6 * hash(j + n), 0], v > 0.1 ? "#6c5450" : "#24525e", { a1: 0.8 });
    }
    P.line([at(0.1, 0.8), at(0.36, 0.7), at(0.64, 0.42), at(0.9, 0.13)], [0, 9, 7, 0], WARM, { wob: 0 });
    P.line([at(0.18, 0.73), at(0.4, 0.62), at(0.6, 0.41)], [0, 3.4, 0], HOT, { wob: 0 });
  });
  F.cels((P) => lock(P, LOCKS.slice(0, 4), 0), cam);
  F.cels((P) => {
    lock(P, LOCKS.slice(4), 4);
    bead(P, 476 + 5 * Math.sin(t * 3), 516 + 26 * t, 13, 1.25);
    bead(P, 388, 396, 9, 1.15);
    const u = Math.max(0, t - 0.14);
    bead(P, 846 + 12 * t, 604 + 1500 * u * u + 20 * t, 17, 1.2 + u * 1.6);
    bead(P, 704, 236 + 260 * t * t, 11, 1.4); bead(P, 918, 180 + 150 * t, 8, 1.3); bead(P, 300, 300 + 190 * t, 10, 1.3);
  }, { ...cam, zoom: cam.zoom + 0.06 * t });
  F.cels((P) => rain(P, t, 30, 0.5, { seed: 6 }));
}

// ---- the eye: the near one of the hero's two, eight times over. Hero units (x, y) go to the sheet by h() -----------------------------
const K = 8.4, h = (x, y, k) => [628 + (x - 576) * K, 352 + (y - 207) * K, ...(k ? [k] : [])];
const H = (pts) => pts.map(([x, y, k]) => h(x, y, k));
function eye(F, t) {
  const open = mix(0.14, 1, outBack(ramp(0.07, 0.22, t))), tight = outCubic(ramp(0.27, 0.34, t));
  const cam = { x: 640, y: 356, zoom: 1.0 + 0.09 * t + 0.035 * tight, roll: 0.015 };
  const top = [[530, 192, 1], [541, mix(204, 193.5, open)], [556, mix(209.5, 197, open)], [572, mix(213.5, 199, open)], [590, mix(216, 202, open)], [606, mix(215, 205, open)], [620, 209, 1]];
  const low = [[610, 217], [598, 222], [574, 224], [558, 219], [545, 212]];
  const shape = H([...top, ...low]);
  F.cels((P) => {
    P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#3d404e", col2: "#999ba4", grad: [60, 640, 1180, 180], hard: 0.12, tex: 0.3 });
    P.fill(H([[506, 196], [530, 172], [580, 170], [628, 188], [634, 214], [612, 234], [570, 240], [530, 226]]), { col: "#262737", a1: 0.85, soft: 46, wob: 0 });
    for (let i = 0; i < 1100; i++) {
      const x = 1360 * hash(i + 2) - 40, y = 800 * hash(i + 3) - 40, a = Math.atan2(y - 352, (x - 628) * 0.5) + (hash(i) - 0.5) * 0.5, L = 18 + 26 * hash(i + 4), c = Math.cos(a), s = Math.sin(a) + 0.3;
      const col = i % 3 === 0 ? "#2a2c3a" : x > 820 ? "#e6c09a" : "#9aa0ac";
      P.line([[x, y], [x + c * L * 0.5 + 3, y + s * L * 0.5], [x + c * L, y + s * L]], [0, 3.4, 0], col, { a1: 0.25 + 0.4 * hash(i + 9), wob: 0 });
    }
    // no sleep: the dark bag and its two creases
    P.fill(H([[543, 224], [560, 231], [578, 232], [608, 221], [602, 243], [578, 252], [552, 244]]), { col: "#3b2e56", a1: 0.72, soft: 20 });
    P.line(H([[542, 233], [556, 242], [574, 246], [606, 235]]), [0, 2, 2.2, 0], INK, { a1: 0.8 });
    P.line(H([[553, 251], [574, 257], [598, 250]]), [0, 1.3, 0], INK, { a1: 0.6 });
    P.line(H([[546, 229], [570, 238], [600, 232]]), [0, 1.4, 0], "#d8a784", { a1: 0.45 });
    P.fill(shape, { col: "#eef2ee", col2: "#687788", grad: [...h(584, 222), ...h(570, 192)], hard: 0.25, ink: INK, inkW: 7, wob: 0 });
    const on = { clip: shape, wob: 0 };
    P.fill(H([[526, 186], [544, 196], [541, 214], [528, 206]]), { ...on, col: "#6c4356", a1: 0.5, soft: 20 });
    P.fill(oval(...h(620, 210), 40, 26), { ...on, col: "#9a5a62", a1: 0.75, soft: 8 });
    const [ix, iy] = h(576 - 2.6 * outCubic(ramp(0.25, 0.33, t)), 208), R = 124;
    P.fill(oval(ix, iy, R, R * 1.03, 36), { ...on, col: "#b8cbd4", col2: "#384959", grad: [ix - 30, iy + R, ix + 20, iy - R * 0.6], hard: 0.15, ink: "#0a1019", inkW: 17 });
    const rp = mix(56, 34, tight);
    for (let i = 0; i < 150; i++) {
      const a = (i / 150) * 6.2832 + 0.04 * hash(i), r0 = rp + 4 + 14 * hash(i + 1), r1 = R * (0.6 + 0.34 * hash(i + 2)), bend = 0.09 * (hash(i + 3) - 0.5);
      P.line([[ix + r0 * Math.cos(a), iy + r0 * Math.sin(a)], [ix + ((r0 + r1) / 2) * Math.cos(a + bend), iy + ((r0 + r1) / 2) * Math.sin(a + bend)], [ix + r1 * Math.cos(a), iy + r1 * Math.sin(a)]], [1, 3.6, 0], i % 3 === 0 ? "#e9f6f8" : i % 3 === 1 ? "#2c3c4d" : "#7f98a8", { ...on, a1: 0.85 });
    }
    P.line(Array.from({ length: 37 }, (_, i) => { const a = (i / 36) * 6.2832, r = rp + 20 + (i % 2) * 8; return [ix + r * Math.cos(a), iy + r * Math.sin(a)]; }), [5, 5], "#dcebee", { ...on, a1: 0.55 });
    P.fill(oval(ix, iy, rp, rp, 32), { ...on, col: "#03050a", soft: 2 });
    for (const [dx, dy] of [[0, 0], [27, 5], [-3, 30], [24, 35]]) P.fill([[ix + 36 + dx, iy - 64 + dy, 1], [ix + 59 + dx, iy - 60 + dy, 1], [ix + 57 + dx, iy - 35 + dy, 1], [ix + 34 + dx, iy - 39 + dy, 1]], { ...on, col: HOT });
    P.fill(oval(ix + 58, iy - 34, 66), { ...on, col: [0.8, 0.42, 0.1], add: 1, soft: 46, a1: 0.5 });
    for (const [dx, y0, y1, w] of [[-84, -20, 62, 9], [-64, 6, 78, 5], [-100, 8, 40, 4], [-40, 58, 96, 3]]) P.line([[ix + dx, iy + y0], [ix + dx + 6, iy + (y0 + y1) / 2], [ix + dx + 14, iy + y1]], [0, w, 0], [0.5, 1.9, 1.7], on);
    P.fill(oval(ix - 48, iy - 46, 17, 13), { ...on, col: [2.2, 2.8, 2.7] });
    P.line(H(top).map(([x, y]) => [x, y + 24]), [20, 90, 80, 30], "#0e1424", { ...on, a1: 0.55 });
    const lid = H([[530, 192, 1], [540, 179], [560, 174.5], [584, 177], [606, 187], [620, 209, 1], ...top.slice(1, -1).reverse()]);
    P.fill(lid, { col: "#9fa1aa", col2: "#484b5c", grad: [...h(596, 180), ...h(560, 200)], hard: 0.35, tex: 0.3, wob: 0 });
    for (let i = 0; i < 160; i++) {
      const [x, y] = h(532 + 86 * hash(i + 71), 176 + 30 * hash(i + 72) * open + 4);
      P.line([[x, y], [x + 8, y + 6], [x + 20, y + 15]], [0, 2.4, 0], hash(i) > 0.5 ? "#c6c8cf" : "#3a3c4c", { clip: lid, a1: 0.55, wob: 0 });
    }
    P.line(H([[541, 184], [560, 180], [584, 183], [603, 193]]), [0, 2, 2.2, 0], INK, { a1: 0.9 });
    P.line(H([[546, 179], [568, 176.5], [592, 181]]), [0, 1.2, 0], "#e9c7a4", { a1: 0.7 });
    P.line(H(top), [2, 6.4, 8, 8.2, 7.4, 6, 2.4], INK, { wob: 0 });
    for (const [x, y, dx, dy] of [[532, 194, -10, 1], [537, 196, -9, 5], [545, 200, -7, 7], [612, 209, 6, 6], [603, 209, 4, 8]]) P.line([h(x, y), h(x + dx * 0.5, y + dy * 0.3), h(x + dx, y + dy * 0.2 - 2)], [3.4, 1.8, 0], INK);
    P.line(H([[545, 214], [558, 222], [574, 226], [598, 224], [614, 216]]), [0, 2.4, 2.8, 2.2, 0], INK, { a1: 0.95 });
    P.line(H([[552, 220], [574, 224], [596, 222]]), [0, 1.3, 0], "#ffe4cc", { a1: 0.9 });
    const brow = H([[516, 171, 1], [560, 168], [598, 176], [632, 187, 1], [594, 188], [556, 180], [522, 183]]);
    P.fill(brow, { col: "#1a1f2e", col2: "#07080e", grad: [...h(575, 168), ...h(575, 188)], hard: 0.6, ink: INK, inkW: 5 });
    for (let i = 0; i < 90; i++) { const u = i / 90, x = 518 + 108 * u, y = 172 + 14 * u ** 2 + 8 * hash(i); P.line([h(x, y), h(x + 6, y - 1 - 4 * hash(i + 1)), h(x + 12, y - 2 - 6 * hash(i + 2))], [1.6, 0.9, 0], i % 5 === 0 ? "#c98e62" : "#0a0c14", { wob: 0 }); }
    bead(P, 1040, 190 + 190 * t + 130 * t * t, 24, 1.3);
    P.line([[1052, 70], [1046, 130], [1040, 180 + 190 * t + 130 * t * t]], [2, 6, 12], "#ffd7ab", { a1: 0.45 });
    bead(P, 196, 560, 15); bead(P, 352, 596 + 40 * t, 10, 1.3); bead(P, 956, 556, 12);
  }, cam);
  F.cels((P) => {
    const sway = 14 * Math.sin(t * 5);
    blade(P, [[1190, -150], [884 + sway, 250], 176, 54], { t, i: 3, pal: BLACK, ink: 8, rim: WARM });
    blade(P, [[1340, -100], [1100 - sway, 548], 220, -52], { t, i: 5, pal: BLACK, ink: 8, rim: WARM });
    blade(P, [[150, -200], [318 + sway, 236], 168, -62], { t, i: 8, pal: BLACK, ink: 8, rim: "#8ff6e6" });
    P.line([[1150, -40], [1030, 90], [914 + sway, 232]], [0, 7, 0], HOT, { a1: 0.9, wob: 0 });
    bead(P, 884 + sway, 268 + 40 * t, 10, 1.3);
    bead(P, 1100 - sway, 566 + 60 * t, 14, 1.3);
    P.line([[1262, 40], [1186, 290], [1108 - sway, 530]], [0, 8, 0], HOT, { a1: 0.8, wob: 0 });
  }, { ...cam, zoom: cam.zoom + 0.05 + 0.1 * t });
  F.cels((P) => { P.fill(oval(1320, 250, 420, 500), { col: GLOW, add: 1, soft: 340, a1: 0.14, wob: 0 }); rain(P, t, 26, 0.35, { seed: 8 }); });
}

export function shot2(F, t) {
  const beat = t < 0.5 ? 0 : t < 0.95 ? 1 : 2, a = t - [0, 0.5, 0.95][beat];
  [macro, strands, eye][beat](F, a);
  return { ...LOOK, bloom: 0.45, knee: 1, vig: 0.5, flash: beat ? 0 : 0.3 * (1 - ramp(0, 0.1, t)) };
}
