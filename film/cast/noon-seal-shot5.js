// Shot 5, under the paper (eyes). Light: one line, then a sun inside the pile. Moving: the line turns clock hand to twelve, the sun climbs.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { fillAll, leaf, motes } from "./noon-seal-kit.js";
import { INK, night, ring, sun } from "./noon-seal.js";

const EYE = 318;
const band = (P, a, b, col, a1, soft) => P.fill([[-200, a, 1], [1480, a, 1], [1480, b, 1], [-200, b, 1]], { col, a1, soft, wob: 0 });
const wedge = (P, x, y, a, w, r, col, soft) => P.fill([[x, y, 1], [x + r * Math.cos(a - w), y + r * Math.sin(a - w), 1], [x + r * Math.cos(a + w), y + r * Math.sin(a + w), 1]], { col, add: 1, soft, wob: 0 });
const lineOfLight = (P, q, k = 1) => {
  P.line(q, [30 * k, 90 * k, 30 * k], [0.5, 0.28, 0.05], { add: 1, soft: 46 });
  P.line(q, [6 * k, 20 * k, 6 * k], [0.8, 0.5, 0.12], { add: 1, soft: 9 });
  P.line(q, [1, 7 * k, 1], [2.8, 2.3, 1.2]);
};

// a sheet of the pile as a silhouette, its edge toward (sx, sy) catching the light
function slab(P, x, y, w, ang, sx, sy, col, rim, rimW) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [x + c * u * w - s * v * w * 0.72, y + s * u * w + c * v * w * 0.72, 1];
  const d = Math.hypot(sx - x, sy - y) || 1;
  P.fill([at(-0.5, -0.56), at(0.5, -0.5), at(0.54, 0.54), at(-0.46, 0.5)], { col, col2: "#07040f", grad: [x + ((sx - x) / d) * w * 0.4, y + ((sy - y) / d) * w * 0.4, x - ((sx - x) / d) * w * 0.5, y - ((sy - y) / d) * w * 0.5], hard: 0.5, ink: INK, inkW: 3, rim, rimW, rimDir: [(sx - x) / d, (sy - y) / d] });
}

// his eyes in the crack: the line rises through the dark, finds them, and the lids fly up
function crack(F, t) {
  const found = outCubic(ramp(0.2, 0.3, t)), y = mix(690, EYE, outCubic(ramp(0.02, 0.2, t)));
  const cam = { x: 660, y: 289 + (360 - EYE) / 4.1, zoom: mix(3.95, 4.3, smooth(0, 0.6, t)) };
  F.cels((P) => night(P, { t, shut: t < 0.22, yaw: 0.06, pitch: 0.1, roll: 0.02, slide: -8 + 3 * found, sweat: t > 0.3, rim: "#ffd884" }), cam);
  F.cels((P) => {
    band(P, -200, y - 112, "#070423", 0.82, 60); band(P, y + 118, 900, "#070423", 0.82, 60);
    band(P, y - 70, y + 74, [0.2, 0.11, 0.02], 0.55, 50);
    const open = 118 + 64 * found;
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 17; i++) {
        const x = i * 84 - 30 + 40 * (hash(i + 7 * dir) - 0.5), h = open + 92 + 46 * hash(i * 3 + dir + 5), jit = (hash(i + 11 * dir) - 0.5) * 0.9;
        slab(P, x + 40, 360 + dir * (h + 118) - (360 - EYE), 250, jit * 0.6, x, y, "#0c0822", "#3a2458", 5);
        slab(P, x, EYE + dir * h, 118 + 66 * hash(i + 2 * dir), jit, x, y, "#2a1c4a", "#ffc860", 3 + 6 * ramp(0.02, 0.25, t));
      }
    }
    lineOfLight(P, [[-60, y + 16], [640, y], [1340, y - 12]], 0.45 + 0.55 * ramp(0.02, 0.2, t));
    const z = cam.zoom, at = (x, v) => [640 + (x - cam.x) * z, 360 + (v - cam.y) * z], k = smooth(0.28, 0.42, t);
    if (k > 0) for (const [x, v] of [[604, 328 + 3 * found], [727, 335 + 3 * found]]) {
      const [a, b] = at(x, v), R = 17 * z, q = ring(a, b, R);
      P.line([...q, q[0]], [7, 7], [1.8, 1.2, 0.35], { a1: 0.55 * k });
      for (let i = 0; i < 12; i++) P.line([[a + R * 0.74 * Math.cos(i * 0.5236), b + R * 0.74 * Math.sin(i * 0.5236)], [a + R * 0.9 * Math.cos(i * 0.5236), b + R * 0.9 * Math.sin(i * 0.5236)]], [5, 4], [2, 1.5, 0.5], { a1: 0.65 * k });
      const h = -Math.PI + 1.2 * ramp(0.3, 0.5, t);
      P.line([[a, b], [a + R * 0.66 * Math.cos(h), b + R * 0.66 * Math.sin(h)]], [10, 3], [2.6, 2.1, 0.9], { a1: 0.8 * k });
    }
    motes(P, t, 34);
  });
}

function dial(P, t, C, a, shown, gone) {
  const R = 292, pt = (r, b) => [C[0] + r * Math.cos(b), C[1] + r * Math.sin(b)], o = { a1: 1 - gone };
  const arc = (r, w, col, from = -Math.PI, to = from + 6.2832 * shown) => P.line(Array.from({ length: 49 }, (_, i) => pt(r, mix(from, to, i / 48))), [w, w], col, o);
  P.fill(ring(...C, R + 30, R + 30, 48), { col: "#150c2c", a1: 0.72 * shown * (1 - gone), wob: 0 });
  if (shown < 0.02) return;
  arc(R + 26, 22, INK); arc(R + 26, 11, "#d8982c"); arc(R + 29, 3, "#ffeaa8");
  arc(R - 44, 12, INK); arc(R - 44, 5, "#b87820"); arc(R - 150, 9, INK); arc(R - 150, 3, "#8a5a20");
  for (let i = 0; i < 60; i++) { const b = -Math.PI + (i / 60) * 6.2832; if (i / 60 > shown) break; if (i % 5) P.line([pt(R - 8, b), pt(R + 12, b)], [4, 3], "#c89440", o); }
  for (let i = 0; i < 12; i++) {
    const b = -Math.PI + (i / 12) * 6.2832; if (i / 12 > shown) break;
    const top = i === 3, passed = a >= b - 0.04 && i <= 3, k = top ? 1 + 0.9 * outBack(ramp(0.8, 0.9, t)) : 1, w = 0.034 * k;
    const q = [[...pt(R + 18 + (top ? 26 * (k - 1) : 0), b - w * 0.4), 1], [...pt(R + 18 + (top ? 26 * (k - 1) : 0), b + w * 0.4), 1], [...pt(R - 30, b + w), 1], [...pt(R - 66 * k, b), 1], [...pt(R - 30, b - w), 1]];
    if (passed) P.fill(ring(...pt(R - 20, b), 56 * k), { col: [0.55, 0.32, 0.06], add: 1, soft: 40, a1: 1 - gone, wob: 0 });
    P.fill(q, { col: passed ? [2.6, 2.1, 1] : "#8c7aa8", col2: passed ? "#ffb030" : "#4a3a6a", grad: [...pt(R + 10, b), ...pt(R - 60, b)], ink: INK, inkW: 5, ...o });
  }
}

function hand(P, C, a, L, a1 = 1, col = [2.6, 2.0, 0.8]) {
  const at = (r, d) => [C[0] + r * Math.cos(a) - d * Math.sin(a), C[1] + r * Math.sin(a) + d * Math.cos(a), 1];
  P.fill([at(-60, -9), at(L * 0.66, -9), at(L * 0.6, -36), at(L, 0), at(L * 0.6, 36), at(L * 0.66, 9), at(-60, 9)], { col, ink: a1 > 0.9 ? INK : col, inkW: a1 > 0.9 ? 8 : 0, a1 });
  if (a1 < 0.9) return;
  P.line([at(10, 0).slice(0, 2), at(L * 0.9, 0).slice(0, 2)], [6, 2], "#fffbe0");
  const [x, y] = at(-96, 0);
  P.fill(ring(x, y, 34), { col: "#ffc030", ink: INK, inkW: 7 }); P.fill(ring(x, y, 16), { col: [2.6, 2.3, 1.4] });
  P.fill(ring(...C, 30), { col: "#ffd45a", ink: INK, inkW: 7 }); P.fill(ring(...C, 11), { col: "#5a2a08" });
}

export function shot5(F, t) {
  F.cels((P) => fillAll(P, "#04030e"));
  if (t < 0.5) crack(F, t);
  if (t < 0.44) return { bloom: 0.62, knee: 0.92, vig: 0.55, grain: 0.035, fringe: 0.004 };
  const turn = smooth(0.44, 0.56, t), sweep = smooth(0.52, 0.8, t), tick = t >= 0.8, rise = outCubic(ramp(0.8, 1.2, t)), hit = t - 0.8;
  const C = [640, mix(EYE, 396, turn)], a = -Math.PI + (Math.PI / 2) * (tick ? 1 + 0.045 * Math.sin(hit * 46) * Math.exp(-hit * 13) : sweep ** 1.7);
  const sy = mix(960, 396, rise), cam = { x: 640, y: 360, zoom: 1 + 0.06 * ramp(0.46, 0.8, t) + (tick ? 0.07 * Math.exp(-hit * 9) : 0) + 0.12 * inCubic(ramp(0.95, 1.2, t)) };
  F.cels((P) => {
    fillAll(P, "#060416", smooth(0.44, 0.53, t));
    for (let i = 0; i < 130; i++) {
      const b = hash(i + 3) * 6.2832, r = 420 + 420 * hash(i + 4), x = 640 + r * Math.cos(b), y = 360 + r * 0.66 * Math.sin(b);
      slab(P, x, y, 120 + 120 * hash(i + 5), b + 1.57 + (hash(i + 6) - 0.5), 640, tick ? sy : C[1], tick ? "#5a2c34" : "#1c1440", tick ? "#ffac40" : "#4c3a78", tick ? 4 + 6 * rise : 3);
    }
  }, cam);
  if (t > 0.79) F.cels((P) => {
    P.fill(ring(640, sy, 700), { col: [0.7 * rise, 0.34 * rise, 0.06 * rise], add: 1, soft: 340, wob: 0 });
    for (let i = 0; i < 22; i++) wedge(P, 640, sy, i * 0.2856 + 0.4 * t + 0.1 * hash(i), 0.02 + 0.05 * hash(i + 9), 1100, [0.34 * rise, 0.2 * rise, 0.04 * rise], 14);
    sun(P, 640, sy, 1.1 + 2.1 * rise, t * 1.4);
  }, cam);
  F.cels((P) => {
    const gone = smooth(0.92, 1.12, t);
    dial(P, t, C, a, outCubic(ramp(0.48, 0.66, t)), gone);
    const L = mix(700, 292, turn);
    if (t > 0.54 && !tick) for (let g = 7; g >= 1; g--) hand(P, C, Math.max(-Math.PI, a - g * 0.085 * Math.min(1, sweep * 3)), L, 0.3 * (1 - g / 8), [2, 1.2, 0.3]);
    const tail = mix(640, 0, turn);
    lineOfLight(P, [[C[0] - tail * Math.cos(a), C[1] - tail * Math.sin(a)], [C[0] + (L + 40) * Math.cos(a), C[1] + (L + 40) * Math.sin(a)]], mix(1, 0.6, turn) * (1 - gone));
    if (turn > 0.5) hand(P, C, a, L, 1);
    if (hit > 0 && hit < 0.3) {
      const u = outCubic(hit / 0.3), [x, y] = [640, C[1] - 292];
      const q = ring(x, y, 40 + 520 * u, 40 + 520 * u, 40); P.line([...q, q[0]], [22 * (1 - u), 22 * (1 - u)], [2.6, 2.2, 1.2]);
      for (let i = 0; i < 14; i++) wedge(P, x, y, i * 0.4488 + 0.2, 0.028, 120 + 460 * u, [1.4 * (1 - u), 1.0 * (1 - u), 0.3 * (1 - u)], 3);
      burst(P, hit, x, y, 30, 620, "#ffd866", 17);
    }
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 84; i++) {
      const row = i % 3, x0 = -60 + 1400 * ((i * 0.618) % 1), y0 = 650 + 46 * row + 60 * hash(i + 31) - 90 * Math.abs(x0 - 640) / 640 * (1 + 0.4 * row);
      const u = rise * rise * (0.4 + hash(i + 32)), d = x0 - 640, near = Math.max(0, 1 - Math.abs(d) / 520), x = x0 + d * u * 0.55 + (d < 0 ? -1 : 1) * near * u * 430, y = y0 + u * (110 * near - 190 * (1 - near) * hash(i + 35)) + 10 * Math.sin(t * 5 + i) * (tick ? 1 : 0.3);
      slab(P, x, y, 130 + 70 * hash(i + 33) + 20 * row, (hash(i + 34) - 0.5) * 1.4 + d * u * 0.003, 640, tick ? sy : C[1], row === 2 ? "#0e0a24" : tick ? "#6c2c24" : "#261a50", tick ? "#ffd060" : "#a878d0", tick ? 5 + 8 * rise : 4);
    }
    for (let i = 0; i < 26; i++) if (tick) { const u = hit * (1.2 + hash(i + 61)), b = -1.57 + (i % 2 ? 1 : -1) * (0.55 + 1.1 * hash(i + 62)), r = 300 + 900 * u; leaf(P, 640 + r * Math.cos(b), sy + 120 + r * Math.sin(b), 24 + 40 * hash(i + 63), i + 8 * u, 0.9, { tilt: 0.3 + 0.6 * Math.abs(Math.sin(i + u * 9)) }); }
    motes(P, t, 56);
  }, cam);
  return { bloom: mix(0.6, 0.82, rise), knee: 0.9, vig: 0.5, grain: 0.03, fringe: 0.003, flash: 0.85 * inCubic(ramp(1.06, 1.2, t)) + (hit >= 0 && hit < 0.1 ? 0.22 * (1 - hit / 0.1) : 0), flashC: [1, 0.9, 0.62], zoomBlur: 0.1 * inCubic(ramp(1.0, 1.2, t)), zoomAt: [0.5, 0.45] };
}
