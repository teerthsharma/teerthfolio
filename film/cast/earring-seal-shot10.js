// Shot 10, the hand: the blade goes home; click. Light: the moon behind the guard. Moves: a slow slide, a breath's stop, the snap,
// one ring and a star, the red cord swinging, the sleeve's checks turning round the arm.
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { finger, oval } from "./hero-kit.js";
import { INK, katana, MOON } from "./earring-seal.js";
import { night, POST, snow } from "./earring-seal-kit.js";

export const CLICK = 0.36;
const MOUTH = [486, 372], ANG = -1.98, K = 2.55, DIR = [Math.sin(ANG), -Math.cos(ANG)], UP = [-DIR[1], DIR[0]]; // v > 0 is over the hilt
const along = (d, v = 0, o = MOUTH) => [o[0] + DIR[0] * d + UP[0] * v, o[1] + DIR[1] * d + UP[1] * v];
const PAW = { col: "#d8d2d4", col2: "#6c6880", hard: 0.75, ink: INK, inkW: 8, rim: MOON, rimW: 14, rimDir: [-0.3, -0.95], tex: 0.2, jag: 7 };

// a sleeve as a tube from the wrist toward the lens: the checks are wrapped round it, so they crowd at its edges and grow as they come
function sleeve(P, A, B, r0, r1, t) {
  const axis = (u) => { const k = u ** 1.25, bow = Math.sin(Math.PI * u) * 46; return [mix(A[0], B[0], k) + bow, mix(A[1], B[1], k) - bow * 0.4]; };
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), n = [dy / l, -dx / l];
  const at = (u, a) => { const [x, y] = axis(u), r = mix(r0, r1, u ** 0.8) * (1 + 0.07 * Math.sin(u * 17 + a * 2) * (1 - u)), w = Math.sin(a) * r; return [x + n[0] * w, y + n[1] * w, 1]; };
  const U = [0, 0.09, 0.2, 0.33, 0.48, 0.66, 0.86, 1.1], A_ = [-1.5708, -1.08, -0.65, -0.21, 0.23, 0.67, 1.1, 1.5708];
  const edge = (a) => Array.from({ length: 12 }, (_, i) => at((i / 11) * 1.1, a));
  const all = [...edge(-1.5708), ...edge(1.5708).reverse()];
  P.fill(all, { col: "#2cae80", col2: "#0c4a40", grad: [...at(0.4, 1.3).slice(0, 2), ...at(0.4, -1.3).slice(0, 2)], hard: 0.55, tex: 0.2, ink: INK, inkW: 9 });
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < A_.length - 1; j++) {
    if ((i + j) & 1) continue;
    const q = [...[0, 0.33, 0.67, 1].map((k) => at(U[i], mix(A_[j], A_[j + 1], k))), ...[1, 0.67, 0.33, 0].map((k) => at(U[i + 1], mix(A_[j], A_[j + 1], k)))];
    P.fill(q.map(([x, y], k) => [x, y, k === 0 || k === 3 || k === 4 || k === 7 ? 1 : 0]), { col: "#242030", col2: "#08060e", grad: [...at(0.4, 1.3).slice(0, 2), ...at(0.4, -1.3).slice(0, 2)], hard: 0.55, wob: 0.6 });
  }
  const side = (a0, a1) => [...Array.from({ length: 12 }, (_, i) => at((i / 11) * 1.1, a0)), ...Array.from({ length: 12 }, (_, i) => at(1.1 - (i / 11) * 1.1, a1))];
  P.fill(side(-1.5708, -0.5), { clip: all, col: "#05031a", a1: 0.55, wob: 1.5 });
  P.line(Array.from({ length: 12 }, (_, i) => at((i / 11) * 1.1, 1.36)), [6, 12, 16, 18], "#bfe8ff", { clip: all, a1: 0.75 });
  for (const [u, a0, a1, w] of [[0.1, -1.3, 0.5, 20], [0.2, -0.2, 1.2, 16], [0.34, -1.5, 0.1, 30]]) {
    const f = [at(u, a0), at(u + 0.07 + 0.008 * Math.sin(t * 9), (a0 + a1) / 2), at(u + 0.02, a1)];
    P.line(f.map(([x, y]) => [x, y]), [0, w * 1.6, 0], "#04030c", { clip: all, a1: 0.5, soft: 6 });
    P.line(f.map(([x, y]) => [x, y]), [0, w * 0.4, 0], INK, { clip: all });
  }
  const ring = (u, s) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.2832, [x, y] = axis(u), r = r0 * s; return [x + n[0] * Math.sin(a) * r + (dx / l) * Math.cos(a) * r * 0.34, y + n[1] * Math.sin(a) * r + (dy / l) * Math.cos(a) * r * 0.34]; });
  const hem = ring(0.012, 0.98).slice(12, 24).concat(ring(0.012, 0.98).slice(0, 1));
  P.line(hem, [4, 28, 28, 4], INK); P.line(hem, [0, 16, 16, 0], "#2b2540");
}

function hilt(P, pommel) {
  const at = (u, v) => along(u, v, pommel);
  const [px, py] = pommel;
  finger(P, [at(70, -110), at(96, -10), at(150, 66), at(215, 86)], [62, 52, 38, 26], { ...PAW, col: "#aaa3b2", col2: "#4a4662" });
  P.with((x, y) => [px + (x - px) * K, py + (y - py) * K, K], () => katana(P, px, py, ANG, 300, { glint: 0.15 }));
  P.fill([at(70, -40), at(150, -20), at(260, -34), at(372, -52), at(380, -130), at(300, -196), at(196, -224), at(100, -186), at(52, -108)], { ...PAW, grad: [...at(230, -40), ...at(150, -210)] });
  [[118, 0], [188, 1], [258, 2], [326, 3]].forEach(([u, i]) => {
    const q = [at(u - 14, -92), at(u, -20), at(u + 14, 40), at(u + 34, 66)], w = [40 - i, 37 - i, 33 - i, 23 - i];
    finger(P, q, w, { ...PAW, grad: [...at(u - 40, 30), ...at(u + 30, -60)] });
    P.fill([at(u + 24, 76), at(u + 82, 104), at(u + 54, 50)].map(([x, y]) => [x, y, 1]), { col: "#3a3444", col2: "#14101c", grad: [...at(u + 30, 82), ...at(u + 76, 100)], ink: INK, inkW: 4, rim: MOON, rimW: 5 });
    P.line([at(u - 30, -46), at(u - 8, -56), at(u + 14, -48)], [0, 7, 0], INK, { a1: 0.65 });
  });
}

function scabbard(P, t, a) {
  const q = [along(0, 62), along(360, 66), along(900, 60), along(900, -56), along(360, -62), along(0, -62)].map(([x, y]) => [x, y, 1]);
  P.fill(q, { col: "#3a3352", col2: "#06050c", grad: [...along(300, 55), ...along(300, -35)], hard: 0.6, ink: INK, inkW: 10, rim: MOON, rimW: 13, rimDir: [-0.4, -0.9] });
  P.line([along(40, 26), along(420, 30), along(900, 24)], [4, 12, 6], "#8f86bc", { clip: q, a1: 0.75 });
  P.line([along(70, 36), along(200, 38), along(330, 37)], [0, 5, 0], [1.3, 1.4, 1.7], { clip: q });
  const band = (d, w, v, col, col2) => P.fill([along(d, v), along(d + w, v + 1), along(d + w, -v - 1), along(d, -v)].map(([x, y]) => [x, y, 1]), { col, col2, grad: [...along(d, v), ...along(d, -v)], hard: 0.55, ink: INK, inkW: 7, rim: MOON, rimW: 6 });
  band(-4, 42, 74, "#8d80a4", "#241c36");
  for (const d of [178, 214, 250]) band(d, 24, 70, "#d8303a", "#5a0814");
  const kick = a > 0 ? Math.exp(-a * 5) * Math.sin(a * 30) * 70 : 0;
  for (const [i, len] of [[0, 250], [1, 190]]) {
    const [x, y] = along(214 + i * 34, -68), s = 22 * Math.sin(t * 6 + i * 2) + kick * (1 - i * 0.4), tail = [[x, y], [x + 16 - i * 44 + s * 0.3, y + len * 0.34], [x + 4 - i * 40 + s, y + len * 0.7], [x + 26 - i * 60 + s * 1.5, y + len]];
    P.line(tail, [24, 22, 18, 14], INK); P.line(tail, [14, 13, 11, 8], "#c8242e");
    const [ex, ey] = tail[3];
    P.line([[ex, ey], [ex + s * 0.3, ey + 44]], [20, 2], "#8c1420");
  }
}

export function shot10(F, t) {
  const home = 1 - (0.74 * outCubic(ramp(0, 0.25, t)) + 0.26 * ramp(0.29, CLICK, t) ** 2), a = t - CLICK, hit = a >= -1e-4;
  const jump = hit ? Math.exp(-a * 14) : 0, cam = { x: 626 - 20 * smooth(0, 0.7, t), y: 364, zoom: 1.0 + 0.05 * smooth(0, 0.36, t) + 0.09 * jump };
  night(F, t * 0.45, [430, 210, 262], { gap: [150, 1100] });
  F.cels((P) => {
    P.fill([[-80, -80], [1360, -80], [1360, 800], [-80, 800]], { col: "#02030f", a1: 0.18 + 0.4 * jump, wob: 0 });
    P.fill(oval(430, 210, 330, 300), { col: [0.1, 0.2, 0.42], add: 1, soft: 240, wob: 0 });
  });
  const back = 154 * K + 380 * home - (hit ? 12 * Math.sin(a * 40) * Math.exp(-a * 16) : 0), pommel = along(-back);
  F.cels((P) => {
    hilt(P, pommel);
    scabbard(P, t, a);
    sleeve(P, along(214, -188, pommel), [1240, 830], 112, 290, t);
    const run = hit ? ramp(0, 0.3, a) : ramp(0, CLICK, t) * 0.5, g = 154 * K, at = (v) => along(g - 40 * Math.sqrt(Math.max(0, 1 - (v / 133) ** 2)), v, pommel);
    const vv = mix(120, -100, run);
    P.line([at(Math.min(128, vv + 45)), at(vv), at(vv - 45)], [0, 13, 0], [1.9, 2.2, 2.8], { wob: 0 });
    if (hit) {
      const [x, y] = along(0, 40), k = outCubic(a / 0.3), fade = 1 - smooth(0.05, 0.3, a);
      for (const [r0, w] of [[60 + 330 * k, 12], [30 + 220 * outCubic(ramp(0.05, 0.3, a)), 5]]) if (a < 0.3) P.line(Array.from({ length: 49 }, (_, i) => [x + r0 * Math.cos((i / 48) * 6.2832), y + r0 * Math.sin((i / 48) * 6.2832)]), Array(49).fill(w * (1 - k)), "#eaf6ff", { wob: 0 });
      const s = 0.2 + 0.7 * Math.exp(-a * 11);
      for (const [rx, ry, ang] of [[340, 8, 0], [200, 7, 1.5708], [104, 5, 0.785], [104, 5, -0.785]]) {
        const c = Math.cos(ang), n = Math.sin(ang), at2 = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s, 1];
        if (fade > 0) P.fill([at2(-rx, 0), at2(0, -ry), at2(rx, 0), at2(0, ry)], { col: [2.5, 2.6, 3], a1: Math.min(1, fade * 1.6), wob: 0 });
      }
      P.fill(oval(x, y, 80), { col: [0.45, 0.65, 1.1], add: 1, soft: 80, a1: fade, wob: 0 });
      for (let i = 0; i < 16; i++) { const g2 = hash(i + 3) * 6.2832, r = (90 + 320 * hash(i + 9)) * outCubic(a * 3), z = (3 + 6 * hash(i)) * (1 - a / 0.34); if (z > 0) P.line([[x + r * Math.cos(g2), y + r * Math.sin(g2)], [x + (r + z * 9) * Math.cos(g2), y + (r + z * 9) * Math.sin(g2)]], [z, 0], "#cfeaff", { wob: 0 }); }
    }
  }, cam);
  F.cels((P) => {
    const b = [[-60, 120], [110, 108], [250, 140], [350, 196]];
    P.line(b, [56, 34, 20, 0], "#03040c", {});
    for (let i = 0; i < 7; i++) { const x = 10 + i * 46, y = 112 + i * 9; P.line([[x, y], [x + 34, y + 44 + 26 * hash(i)], [x + 52, y + 82 + 40 * hash(i + 2)]], [15, 8, 0], "#03040c", {}); }
    P.line(b.map(([x, y]) => [x, y - 20]), [30, 24, 14, 0], "#a8c4ec", { wob: 7 });
  }, { x: 640, y: 360, zoom: 1.03 + 0.1 * smooth(0, 0.7, t) });
  snow(F, t * 0.45, { n: 60, near: 6, seed: 31 });
  return { ...POST, vig: 0.54, bloom: 0.5 + 0.3 * jump, flash: hit ? 0.16 * Math.max(0, 1 - a * 14) : 0, flashC: [0.86, 0.93, 1], zoomBlur: 0.06 * Math.max(0, 1 - Math.abs(a) * 11) };
}
