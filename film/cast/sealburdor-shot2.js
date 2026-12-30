// Shot 2, 1.8 s. A, ONE HUGE PLACE: the round library on its rock in the sea, its windows silver. B, the same from inside: shelves up into
// the dark, a glass on every shelf. Light: the moon outside, candle gold inside. Moves: the sea, the tilt up, the candles rising.
import * as K from "./sealburdor-kit.js";
import { oval, star } from "./sealburdor.js";
import { motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { taper } from "./sealburdor-shot1.js";
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

// round work seen from below: a ring at height y stands higher in front than at its sides
const wide = (y) => 108 + 26 * (y - 100) / 460, lift = (y) => (545 - y) * 0.05;
const ring = (y, grow = 0, n = 13) => Array.from({ length: n }, (_, i) => { const a = -1.5708 + (i / (n - 1)) * 3.1416; return [640 + (wide(y) + grow) * Math.sin(a), y - lift(y) * Math.cos(a)]; });
function cornice(P, y, h, grow) {
  P.fill([...ring(y, grow), ...ring(y + h, grow - 4).reverse()], { col: "#34407c", col2: "#10163a", grad: [640, y - 26, 640, y + h], hard: 0.5, ink: INK, inkW: 3 });
  P.line(ring(y + 1.5, grow), [2, 3.4, 2], "#a9c0ff");
  for (let i = 1; i < 12; i++) { const [x, yy] = ring(y + h, grow - 6)[i]; P.fill([[x - 5, yy - 1, 1], [x + 5, yy - 1, 1], [x + 2, yy + 9], [x - 2, yy + 9]], { col: "#0d1232" }); }
}
function arch(P, x, y, w, h, on, t, i, gold) {
  const q = (g) => [[x - w - g, y + h + g * 0.6, 1], [x - w - g, y - h * 0.2], [x - (w + g) * 0.72, y - h * 0.72], [x, y - h - g * 1.3], [x + (w + g) * 0.72, y - h * 0.72], [x + w + g, y - h * 0.2], [x + w + g, y + h + g * 0.6, 1]];
  P.fill(oval(x, y, w * 3.4, h * 1.5), { col: gold ? [0.3 * on, 0.16 * on, 0.04 * on] : [0.08 * on, 0.16 * on, 0.42 * on], add: 1, soft: w * 2.6, wob: 0 });
  P.fill(q(5), { col: "#5866a8", col2: "#1c2454", grad: [x - w, y - h, x + w, y + h], ink: INK, inkW: 2.4 });
  const c = gold ? [[2.1 * on, 1.25 * on, 0.42 * on], [1.0 * on, 0.4 * on, 0.1 * on]] : [[1.15 * on, 1.6 * on, 2.3 * on], [0.25 * on, 0.45 * on, 1.15 * on]];
  P.fill(q(0), { col: c[0], col2: c[1], grad: [x, y - h * 0.7, x, y + h], hard: 0.2 });
  for (let j = 0; j < 3; j++) {
    const yy = y - h * 0.34 + j * h * 0.52;
    P.line([[x - w, yy], [x + w, yy]], [3, 3, 3], "#0a1030", { wob: 0 });
    for (let k = -1; k <= 1; k++) if (hash(i * 9 + j * 3 + k) > 0.3) P.fill(oval(x + k * w * 0.56, yy - 6, w * 0.17, 4.6), { col: [2.4, 2.7, 3], wob: 0 });
  }
  P.line([[x, y - h], [x, y + h]], [2.6, 2.6, 2.6], "#0a1030", { wob: 0 });
  P.line([[x - w - 7, y + h + 4], [x + w + 7, y + h + 4]], [5, 6, 5], "#8fa4ea");
}
function cone(P, x, eave, tip, w, k) {
  const skirt = Array.from({ length: 11 }, (_, i) => { const u = i / 10 * 2 - 1; return [x + w * u, eave - k * Math.cos(u * 1.5708)]; });
  P.fill([[x, tip, 1], [x + w * 0.34, mix(tip, eave, 0.5)], [...skirt[10], 1], ...skirt.slice(1, 10).reverse(), [...skirt[0], 1], [x - w * 0.34, mix(tip, eave, 0.5)]], { col: "#4a2a68", col2: "#140c2c", grad: [x - w * 0.5, tip, x + w * 0.7, eave], hard: 0.55, ink: INK, inkW: 4, tex: 0.3, rim: "#a9b8ff", rimW: 9, rimDir: [1, -0.3] });
  for (let j = 1; j < 6; j++) { const v = j / 6; P.line(skirt.map(([sx, sy]) => [x + (sx - x) * v * (1 - 0.16 * (1 - v)), mix(tip, sy, v)]), [0, 3, 3, 0], "#170d2e"); }
  P.line([[x, tip], [x, tip - w * 0.34]], [5, 2], INK); P.line([[x, tip], [x, tip - w * 0.34]], [2.4, 1], "#ffd262");
}

// the tower on its rock, its foot at (640, 560): shot 6 draws it too, small
export function tower(P, t, { lit = 1 } = {}) {
  const on = (i) => lit * (0.8 + 0.2 * Math.sin(t * 3 + i * 1.7));
  P.fill([[462, 560], [470, 286], [536, 286], [540, 560]], { col: "#27336a", col2: "#0a0f2a", grad: [468, 300, 540, 320], hard: 0.55, ink: INK, inkW: 4, tex: 0.3 });
  cone(P, 503, 292, 188, 48, 10); arch(P, 497, 340, 9, 22, on(1), t, 1, true); arch(P, 497, 452, 9, 22, on(2), t, 2);
  P.fill([...ring(100), [wide(560) + 640, 560], [640, 590], [640 - wide(560), 560]], { col: "#222c60", col2: "#0d1232", grad: [640, 120, 640, 560], hard: 0.3, ink: INK, inkW: 5, tex: 0.4 });
  P.fill([[640 - wide(100), 100], [640 - wide(100) * 0.55, 90], [640 - wide(560) * 0.62, 570], [640 - wide(560), 560]], { col: "#080c24", a1: 0.62, soft: 9 });
  for (let y = 150; y < 552; y += 22) { P.line(ring(y), [0, 1.6, 1.6, 0], "#070b22"); for (let i = 0; i < 6; i++) { const a = -1.4 + i * 0.52 + hash(y + i) * 0.3, x = 640 + wide(y) * Math.sin(a), yy = y - lift(y) * Math.cos(a); P.line([[x, yy], [x + 1, yy + 21]], [1.4, 1.4], "#070b22"); } }
  P.line([[640 + wide(110) - 3, 110], [640 + wide(330) - 3, 330], [640 + wide(556) - 3, 552]], [2, 9, 2], "#9cb4ff");
  P.line([[640 - wide(110) + 3, 110], [640 - wide(330) + 3, 330], [640 - wide(556) + 3, 552]], [1, 3.4, 1], "#4f68c0");
  [178, 288, 396, 500].forEach((y, r) => [-1.12, -0.6, 0, 0.6, 1.12].forEach((a, i) => {
    if (r === 3 && i === 2) return;
    const x = 640 + wide(y) * Math.sin(a), yy = y - lift(y) * Math.cos(a);
    arch(P, x, yy, 4 + 12 * Math.cos(a), 30 - r, on(r * 5 + i), t, r * 5 + i, (r * 5 + i) % 7 === 3);
  }));
  arch(P, 640, 524, 19, 30, on(9), t, 77, true);
  for (const y of [222, 332, 440]) cornice(P, y, 12, 10);
  cornice(P, 104, 24, 22);
  cone(P, 640, 98, -34, 140, 24);
  for (const x of [590, 690]) { P.fill([[x - 16, 72], [x, 40, 1], [x + 16, 72], [x + 14, 76], [x - 14, 76]], { col: "#2a1844", ink: INK, inkW: 3 }); P.fill([[x - 6, 72, 1], [x - 6, 62], [x, 56], [x + 6, 62], [x + 6, 72, 1]], { col: [2.2 * lit, 1.4 * lit, 0.5 * lit] }); }
  star(P, 640, -84, 15, { a: 0.3 + 0.1 * Math.sin(t * 2) });
  // the crag: hard broken skyline, each peak a moonlit face, a black cleft and ledges
  const sky = [[300, 648], [334, 616], [348, 622], [392, 556], [408, 584], [420, 574], [444, 590], [468, 548], [492, 522], [508, 552], [524, 546], [556, 568], [600, 552], [640, 546], [690, 556], [724, 568], [750, 540], [788, 514], [806, 552], [822, 548], [852, 578], [884, 560], [916, 548], [934, 586], [956, 596], [978, 632], [1012, 656]].map((q) => [...q, 1]);
  P.fill([...sky, [860, 690, 1], [640, 712], [420, 688, 1]], { col: "#2a3566", col2: "#060816", grad: [480, 520, 640, 690], hard: 0.6, ink: INK, inkW: 5, jag: 7, tex: 0.9 });
  for (const [x, y, d] of [[392, 556, 1], [492, 522, 1.3], [788, 514, 1.3], [916, 548, 1]]) {
    P.fill([[x, y + 3, 1], [x - 16 * d, y + 40 * d, 1], [x - 10 * d, y + 52 * d, 1], [x - 40 * d, y + 96 * d, 1], [x - 12 * d, y + 88 * d, 1], [x - 4, y + 120 * d, 1], [x + 8, y + 58 * d, 1]], { col: "#5a70b8", col2: "#232d5c", grad: [x - 30, y, x, y + 100] });
    P.fill([[x + 2, y + 6, 1], [x + 22 * d, y + 44 * d, 1], [x + 12 * d, y + 62 * d, 1], [x + 34 * d, y + 118 * d, 1], [x + 4, y + 86 * d, 1], [x + 9 * d, y + 54 * d, 1]], { col: "#04060f", a1: 0.85 });
    P.line([[x - 30 * d, y + 66 * d], [x - 4, y + 60 * d], [x + 40 * d, y + 80 * d]], [0, 3.4, 0], "#0a0f24");
    P.line([[x - 30 * d, y + 70 * d], [x - 4, y + 64 * d]], [0, 2.2, 0], "#7f98e0");
  }
  for (let i = 0; i < 34; i++) { const x = 356 + 580 * hash(i + 60), y = 590 + 80 * hash(i + 61), r = 5 + 13 * hash(i + 62); if (Math.abs(x - 640) > 76) P.fill([[x - r, y + r * 0.3, 1], [x - r * 0.2, y - r * 0.6, 1], [x + r, y, 1], [x + r * 0.3, y + r * 0.5, 1]], { col: i % 3 ? "#0b1028" : "#38468a", a1: 0.9 }); }
  P.line(sky, sky.map((_, i) => (i && i < sky.length - 1 ? 1.6 + 2.6 * hash(i) : 0)), "#8aa4f0");
  const stair = [[640, 558], [690, 580], [596, 602], [684, 628], [612, 652], [660, 690]];
  P.line(stair, [8, 10, 12, 14, 16, 18], "#465499"); P.line(stair.map(([x, y]) => [x, y - 3]), [2, 2, 3, 3, 3, 3], "#c3d2ff");
  for (let i = 1; i < 5; i++) { const [x, y] = stair[i]; P.fill(oval(x, y - 12, 16), { col: [0.6, 0.34, 0.08], add: 1, soft: 15, wob: 0 }); P.fill(oval(x, y - 12, 2.4, 4), { col: [3, 2.2, 0.9], wob: 0 }); }
}
const surf = (P, t) => {
  for (let i = 0; i < 22; i++) { const x = 320 + i * 31 + 20 * hash(i), y = 676 + 8 * Math.sin(t * 4 + i * 1.7) - 26 * Math.abs(i - 10) / 11, up = 6 + 24 * hash(i + 3) * Math.max(0, Math.sin(t * 5 + i * 1.3)); P.fill([[x - 40, y + 12, 1], [x - 14, y + 1], [x - 6, y - up, 1], [x + 1, y - 2], [x + 14, y - up * 0.6, 1], [x + 20, y + 2], [x + 46, y + 10, 1], [x, y + 15]], { col: "#cfe4ff", col2: "#46609c", grad: [x, y - 12, x, y + 14], a1: 0.92, wob: 3 }); }
  for (let i = 0; i < 46; i++) { const u = (t - 0.18 - 0.1 * hash(i + 5)) * 1.7; if (u < 0 || u > 1) continue; const side = i % 2 ? 1 : -1, x = 640 + side * (290 + 60 * hash(i)) + side * 90 * u * hash(i + 2), y = 650 - (260 * hash(i + 1) + 60) * u + 250 * u * u, r = (2 + 7 * hash(i + 8)) * (1 - u); P.fill(oval(x, y, r, r * 1.5), { col: "#e8f4ff", wob: 0 }); }
};
const orbit = (P, t, front) => { for (let i = 0; i < 26; i++) { const a = i * 2.4 + t * (0.9 + 0.3 * hash(i)), z = Math.sin(a); if (z > 0 !== front) continue; const x = 640 + (190 + 150 * hash(i + 3)) * Math.cos(a), y = 60 + 440 * hash(i + 9) + 30 * z - 50 * t, r = 1.9 + 1.3 * z; P.fill(oval(x, y, r * 5), { col: [0.4, 0.2, 0.05], add: 1, soft: r * 5, wob: 0 }); P.fill(oval(x, y - r * 1.6, r, r * 2.2), { col: [3, 2, 0.6], wob: 0 }); P.line([[x, y], [x, y + r * 6]], [r * 1.4, r], "#f4ddae", { wob: 0 }); } };
const cloud = (P, x, y, w, a, col) => P.fill([[x - w, y + 8], [x - w * 0.6, y - 10], [x - w * 0.2, y - 6], [x + w * 0.1, y - 26], [x + w * 0.45, y - 8], [x + w, y + 4], [x + w * 0.4, y + 16], [x - w * 0.4, y + 18]], { col, a1: a, soft: 18, wob: 5 });

function outside(F, t) {
  const k = outCubic(ramp(0, 0.75, t)), cam = { x: 640, y: mix(540, 292, k), zoom: mix(1.6, 1.08, k) + 0.09 * ramp(0.55, 0.95, t), roll: mix(-0.05, 0, k) };
  const far = { x: 640, y: 360 + (cam.y - 290) * 0.35, zoom: 0.96 + 0.08 * cam.zoom, roll: cam.roll };
  K.sea(F, t, { h: 530, moon: [712, 168], ...far });
  F.cels((P) => {
    P.fill(oval(712, 172, 300), { col: [0.08, 0.14, 0.36], add: 1, soft: 250, wob: 0 });
    P.fill(oval(712, 172, 186, 186, 40), { col: "#f4f8ff", col2: "#a9bbec", grad: [620, 80, 840, 290], hard: 0.35, tex: 0.12 });
    for (const [x, y, r] of [[640, 100, 34], [796, 130, 22], [590, 220, 24], [820, 250, 40], [700, 300, 15], [762, 70, 12], [860, 180, 14]]) P.fill(oval(x, y, r, r * 0.8), { col: "#93a6dc", a1: 0.5, soft: 5, wob: 4 });
    cloud(P, 470 + 90 * t, 236, 210, 0.9, "#141d4a"); cloud(P, 960 + 50 * t, 90, 180, 0.85, "#182456"); cloud(P, 180 + 130 * t, 380, 280, 0.7, "#10183e"); cloud(P, 1130 + 70 * t, 330, 250, 0.7, "#131c46");
  }, far);
  F.cels((P) => orbit(P, t, false), cam);
  F.cels((P) => {
    for (let i = 0; i < 60; i++) { const x = 500 + 280 * hash(i) + 7 * Math.sin(t * 6 + i), y = 700 + 130 * hash(i + 20), w = 8 + 22 * hash(i + 40); P.line([[x - w, y], [x, y - 1], [x + w, y]], [0, 3, 0], i % 7 === 3 ? [1.4, 0.8, 0.25] : [0.45, 0.7, 1.5], { wob: 0 }); }
    tower(P, t); surf(P, t);
  }, cam);
  F.cels((P) => orbit(P, t, true), cam);
  motes(F, t, K.COLD, 30, cam);
  F.cels((P) => [[-1, 668, 0], [1, 700, 2.4]].forEach(([s, base, o], j) => {
    const top = Array.from({ length: 12 }, (_, i) => { const x = -120 + i * 138; return [x + s * 60 * t, base + 130 * (1 - k) * j + 26 * Math.sin(x * 0.009 * (j + 1) + t * 5 * s + o) - (j ? 0 : 60 * Math.exp(-(((x - 150 - 200 * t) / 180) ** 2)))]; });
    P.fill([[-200, 900, 1], ...top, [1500, 900, 1]], { col: j ? "#061030" : "#0b1c4a", col2: "#02061a", grad: [640, base - 30, 640, base + 90], ink: "#4d74bc", inkW: 4, tex: 0.35 });
    P.line(top.map(([x, y]) => [x, y + 5]), [0, 7, 2, 9, 0], "#bcd8ff", { wob: 5 });
  }));
  return { ...K.LOOK, flash: 0.3 * (1 - smooth(0, 0.12, t)), zoomBlur: 0.07 * (1 - k) * smooth(0, 0.1, t) };
}

function gallery(P, y, bow, s) {
  const arc = (d) => Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return [640 + 780 * u, y + d - bow * (1 - u * u)]; });
  for (let i = 0; i < 25; i++) { const u = i / 24 * 2 - 1, x = 640 + 760 * u, b = y - bow * (1 - u * u); P.line([[x, b], [x, b - 54 * s]], [7 * s, 6 * s], "#150c12"); P.line([[x + 3 * s, b], [x + 3 * s, b - 54 * s]], [1.6 * s, 1.4 * s], "#8a5a30"); }
  P.line(arc(-56 * s), [10 * s, 12 * s, 10 * s], "#2a1812"); P.line(arc(-60 * s), [2.4, 3, 2.4], "#e0a85c");
  P.fill([...arc(0), ...arc(34 * s).reverse()], { col: "#3a2218", col2: "#0c0608", grad: [640, y - bow, 640, y + 34 * s], ink: INK, inkW: 4, tex: 0.5 });
  P.line(arc(3), [2.4, 4, 2.4], "#c98a44");
}
function inside(F, t) {
  const a = t - 0.95, k = smooth(-0.12, 0.85, a), s = k * 520, cam = { x: 640, y: mix(640, 190, k), zoom: mix(1.3, 1.08, k), roll: mix(0.055, -0.02, k) };
  K.library(F, t, { ...cam, pool: [640, 660], warm: 0.95 });
  F.cels((P) => {
    for (const [o, w, al] of [[0, 90, 0.1], [130, 46, 0.08], [220, 20, 0.1]]) P.fill([[1140 + o * 0.4, 130], [1210 + o * 0.4, 170], [520 + o + w, 800], [420 + o, 800]], { col: [0.25, 0.42, 1.0], add: 1, a1: al * 2.2, soft: 34, wob: 0 });
  }, cam);
  F.cels((P) => { gallery(P, -290 + s * 0.62, 70, 0.55); K.candle(P, 500, -130 + s * 0.62 - 40 * a, 0.34, [640, -200], t, { i: 8 }); });
  K.candles(F, t, [640, -260], {}, [[350, 560, 0.55], [930, 470, 0.46], [590, 330, 0.3], [760, 210, 0.22], [240, 300, 0.4], [1040, 690, 0.7], [520, 800, 0.62], [820, 760, 0.4], [430, 140, 0.24], [700, 40, 0.2]].map(([x, y, z]) => [x, y - (90 + 260 * z) * a + s * 0.25, z * 1.35]));
  F.cels((P) => [[0, 250, 1.0], [1, 20, 0.9], [2, -240, 0.8]].forEach(([r, y, z]) => {
    const yy = y + s * 0.95;
    for (const [x0, x1, xs] of [[-90, 392 - 26 * r, [46, 158, 270]], [900 + 26 * r, 1370, [1000, 1112, 1226]]]) { K.shelf(P, yy, x0, x1); xs.forEach((x, i) => K.jar(P, x, yy, 0.92 * z + 0.16 * hash(r * 7 + i + (x > 640)), hash(r * 5 + i * 3 + (x > 640 ? 2 : 0)) > 0.24, t, { i: i + r * 3 })); }
  }), {});
  F.cels((P) => P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 30, 1], [640, 150], [-200, 30, 1]], { col: "#03051a", a1: 0.85 * k, soft: 190, wob: 0 }));
  motes(F, t, K.GOLD, 46, cam);
  F.cels((P) => {
    gallery(P, -590 + s * 1.35, 130, 1.3);
    const gy = 690 + s * 1.3;
    K.shelf(P, gy, -90, 300); K.jar(P, 128, gy, 3.1, 1, t, { i: 21 });
    taper(P, 1178, 640 + s * 0.5 - 330 * a, 3.0, -0.2, t, { soft: 8 });
  });
  return { ...K.LOOK, flash: 0.22 * (1 - smooth(0, 0.1, a)), zoomBlur: 0.06 * Math.exp(-a * 8) };
}
export const shot2 = (F, t) => (t < 0.95 ? outside(F, t) : inside(F, t));
