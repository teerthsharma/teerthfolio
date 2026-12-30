// Shot 6, hand then one huge place: one stroke of chalk on the storm; it closes into a circle, is a black hole, and drinks the storm and its eye.
import { flipper, TIP } from "./einseal.js";
import { storm } from "./einseal-enemy.js";
import { back, tinted } from "./einseal-shot4.js";
import * as K from "./einseal-kit.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const HIT = 0.4;
const C = [640, 318], R = 158, CLOSED = 1.02, GULP = 1.05;
const FULL = [[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]];
const STROKE = [
  ...[[60, 700], [190, 610], [330, 520]],
  ...Array.from({ length: 29 }, (_, i) => { const a = 2.55 + (i / 28) * 6.45, r = R * (1.25 - 0.25 * Math.min(1, i / 10)); return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; }),
];
function paw(P, x, y, k, t, a = 0, sx = 1) {
  const c = Math.cos(a), s = Math.sin(a);
  P.with((px, py) => { const u = (px - TIP[0] - 8) * k * sx, v = (py - TIP[1] - 10) * k; return [x + c * u - s * v, y + s * u + c * v, k]; }, () => flipper(P, { t, stroke: 0 }));
}
const glowAt = (P, x, y, r, col, a1) => P.fill(K.oval(x, y, r), { col, add: 1, soft: r, a1, wob: 0 });

function swing(t) {
  const coil = smooth(0, 0.24, t) + 0.1 * smooth(0.18, 0.28, t), go = smooth(0.285, 0.4, t);
  return { coil, go, x: mix(mix(770, 340, coil), 770, go), y: mix(mix(240, 470, coil), 210, go), turn: mix(mix(0.2, -0.72, coil), 0.4, go) };
}
function wind(F, t) {
  const { coil, go, x: sx, y: sy, turn } = swing(t), c1 = Math.min(1, coil), tremble = c1 * (1 - go) * 5 * Math.sin(t * 160), x = sx + tremble, y = sy - tremble * 0.6;
  const cam = { x: mix(640, 606, c1) + 90 * go, y: 360 - 24 * go, zoom: mix(1.04, 1.2, c1) + 0.08 * go, roll: mix(-0.01, 0.09, c1) - 0.17 * go };
  storm(F, t + 3, { cam: { x: 770, y: 300, zoom: 1.2 + 0.08 * c1 }, planets: false });
  F.cels((P) => {
    P.fill(FULL, { col: "#07040f", a1: 0.55 * c1, wob: 0 });
    for (let i = 0; i < 54; i++) { const h = (k) => hash(i * 7 + k + 30), u = (h(1) + t * (1.6 + h(2))) % 1, a = h(3) * 6.2832, r = 560 * (1 - u * u) + 30, L = 20 + 130 * u * u; P.line([[x + (r + L) * Math.cos(a), y + (r + L) * Math.sin(a)], [x + r * Math.cos(a), y + r * Math.sin(a)]], [0, 1.5 + 5 * h(4), 0], i % 3 ? "#ffdf9a" : "#ffffff", { a1: c1 * (1 - go) * u, wob: 0.5 }); }
    for (let k = 0; k < 2; k++) { const u = (t * 4.2 + k * 0.5) % 1, r = 330 * (1 - u) + 50; P.line(K.oval(x, y, r, r, 48).concat([[x + r, y]]), [8 * u, 8 * u], "#ffd27a", { a1: u * c1 * (1 - go), wob: 2 }); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + t * 0.7, L = (240 + 320 * hash(i)) * c1; P.line([[x, y], [x + L * Math.cos(a), y + L * Math.sin(a)]], [10 + 16 * hash(i + 4), 0], [1.5, 1.05, 0.45], { add: 1, soft: 9, a1: 0.34 * c1 * (1 - go), wob: 0 }); }
    glowAt(P, x, y, 90 + 80 * c1, [1.5, 1.0, 0.35], 0.6 * c1);
    const v = ramp(0.285, 0.37, t);
    if (v > 0) {
      const at = (u) => { const s = swing(0.285 + (t - 0.285) * u); return [s.x, s.y]; }, arc = Array.from({ length: 16 }, (_, i) => at(i / 15)), w = outCubic(v * 1.4);
      const fan = (dx, dy) => arc.map(([px, py], i) => [px + dx * (i / 15), py + dy * (i / 15) - 70 * Math.sin((3.14 * i) / 15)]);
      P.line(fan(0, 0), [0, 80 * w, 200 * w], "#8a6cf0", { a1: 0.8, wob: 9, tex: 0.9 });
      P.line(fan(0, 0), [0, 50 * w, 120 * w], "#ffd58a", { wob: 5, tex: 0.8 });
      P.line(fan(0, 0), [0, 20 * w, 58 * w], "#fffdf2", { wob: 2 });
      for (let k = -3; k <= 3; k++) P.line(fan(k * 44 * w, k * 30 * w), [0, 2 + Math.abs(k), 7 - Math.abs(k)], "#ffffff", { a1: 0.85 * w, wob: 1 });
      for (let g = 3; g >= 1; g--) { const s = swing(t - g * 0.014); paw(tinted(P, "#fff0c0", 0.75), s.x, s.y, 2.15, 0, s.turn); }
    }
    paw(P, x, y, 2.15, twos(t), turn, 1 + 0.3 * go);
    glowAt(P, x, y, 30 + 46 * c1, [1.8, 1.4, 0.6], c1);
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.5 + t * 2, L = 170 * c1 * (1 + 0.25 * Math.sin(t * 70)); P.line([[x - L * Math.cos(a), y - L * Math.sin(a)], [x, y], [x + L * Math.cos(a), y + L * Math.sin(a)]], [0, 9 * c1, 0], "#fff6dc", { add: 0.8, a1: 1 - go, wob: 0 }); }
  }, cam);
  F.cels((P) => K.dust(P, t * 3, { n: 60, big: 9, seed: 33, speed: -3 }));
  return { ...K.LOOK, vig: 0.72, bloom: 0.55, knee: 0.92, flash: 0.3 * (1 - smooth(0, 0.1, t)), zoomBlur: 0.09 * go, zoomAt: [x / 1280, 1 - y / 720] };
}
function cut(F, t) {
  const a = t - HIT, close = outCubic(ramp(HIT, CLOSED, t)), cam = { x: 640, y: 360, zoom: 1.02 + 0.16 * Math.exp(-a * 6) + 0.1 * inCubic(ramp(HIT, CLOSED, t)), roll: -0.05 * Math.exp(-a * 5) + 0.03 * close };
  storm(F, HIT + 3 + a * 0.3, { cam: { x: 770, y: 300, zoom: 1.2 + 0.1 * a }, planets: false });
  const u = mix(0.5, 1, close), w = mix(46, 22, close), i = Math.min(STROKE.length - 2, Math.floor(u * (STROKE.length - 1))), v = u * (STROKE.length - 1) - i;
  const hx = mix(STROKE[i][0], STROKE[i + 1][0], v), hy = mix(STROKE[i][1], STROKE[i + 1][1], v), dir = Math.atan2(STROKE[i + 1][1] - STROKE[i][1], STROKE[i + 1][0] - STROKE[i][0]);
  F.cels((P) => {
    P.fill(FULL, { col: "#07040f", a1: 0.3 + 0.35 * close, wob: 0 });
    glowAt(P, C[0], C[1], 420, [0.75, 0.46, 0.14], 0.45 + 0.4 * Math.exp(-a * 5));
    for (let k = 0; k < 3; k++) { const e = ramp(0.07 * k, 0.45 + 0.1 * k, a); if (e > 0 && e < 1) { const r = 80 + 900 * outCubic(e); P.line(K.oval(560, 400, r, r * 0.8, 70).concat([[560 + r, 400]]), [26 * (1 - e), 26 * (1 - e)], k % 2 ? "#b69cff" : "#fff6dc", { wob: 14, tex: 1 }); } }
    for (let j = 0; j < 46; j++) { const th = hash(j + 3) * 6.2832, r0 = 120 + 620 * outCubic(a * 1.7) * (0.5 + hash(j + 7)), L = 60 + 260 * hash(j + 11); P.line([[560 + r0 * Math.cos(th), 400 + r0 * Math.sin(th)], [560 + (r0 + L) * Math.cos(th), 400 + (r0 + L) * Math.sin(th)]], [0, 3 + 12 * hash(j + 9) ** 2, 0], j % 3 === 0 ? "#08050f" : j % 3 === 1 ? "#e9e4ff" : "#8d7cc8", { a1: 1 - smooth(0.15, 0.55, a), wob: 3, tex: 1 }); }
    P.fill(K.oval(C[0], C[1], R, R, 40), { col: "#04020a", a1: smooth(0.6, CLOSED, t), soft: 8 });
    for (let j = 0; j < 60; j++) { const th = hash(j + 91) * 6.2832, r = R * Math.sqrt(hash(j + 92)) * 0.92; P.fill(K.oval(C[0] + r * Math.cos(th), C[1] + r * Math.sin(th), 1 + 2 * hash(j + 93) ** 3, undefined, 5), { col: "#e8e4ff", a1: smooth(0.75, CLOSED, t), wob: 0 }); }
    K.chalk(P, STROKE, w, { u, glow: 1, col: "#fff6dc" });
    K.chalk(P, STROKE.map(([x, y]) => [x + 16, y + 22]), w * 0.3, { u, col: K.GOLD });
    K.chalk(P, STROKE.map(([x, y]) => [x - 13, y - 17]), w * 0.16, { u, col: "#c9b8ff" });
    burst(P, a, 560, 420, 34, 1100, [1.9, 1.5, 0.7], 5); burst(P, a - 0.05, 640, 320, 24, 800, "#ffffff", 19);
    if (close < 0.985) {
      glowAt(P, hx, hy, 90, [1.8, 1.35, 0.5], 0.9);
      for (let j = 0; j < 30; j++) { const s = (hash(j + 61) + t * (3 + 2 * hash(j + 62))) % 1, th = dir + Math.PI + (hash(j + 63) - 0.5) * 1.7, r = 20 + 230 * s, L = 30 * (1 - s) + 8; P.line([[hx + r * Math.cos(th), hy + r * Math.sin(th) + 90 * s * s], [hx + (r + L) * Math.cos(th), hy + (r + L) * Math.sin(th) + 90 * s * s + 6]], [0, 5 * (1 - s), 0], j % 3 ? "#ffd27a" : "#ffffff", { wob: 0 }); }
      P.fill(K.oval(hx, hy, 17), { col: [2.2, 2, 1.5], soft: 7, wob: 0 });
    }
    if (t < 0.72) paw(P, mix(hx, 1500, inCubic(ramp(HIT + 0.06, 0.72, t))), mix(hy, -100, inCubic(ramp(HIT + 0.06, 0.72, t))), 2.1, twos(t), 0.3);
  }, cam);
  F.cels((P) => K.dust(P, t * 2, { n: 60, big: 7, seed: 37, speed: 2 }));
  return { ...K.LOOK, bloom: 0.75, knee: 0.88, fringe: 0.008, flash: Math.max(Math.exp(-a * 16), 0.5 * Math.exp(-Math.abs(t - CLOSED) * 16)), flashC: [1, 0.92, 0.72], zoomBlur: 0.14 * Math.exp(-a * 10) };
}
// the storm's eye, caught: it goes round the hole, drawn long, trailing its own scribble, and in
function caught(P, a, t, c, r) {
  const u = ramp(0.08, GULP, a);
  if (u >= 1) return;
  const at = (v) => { const th = -0.75 + 5.4 * v ** 1.6, d = mix(470, r * 0.55, v ** 1.7); return [c[0] + d * Math.cos(th) * 1.12, c[1] + d * Math.sin(th) * (Math.sin(th) > 0 ? 0.55 : 0.74)]; };
  const tail = (w, off, col, o) => P.line(Array.from({ length: 24 }, (_, i) => { const v = Math.max(0, u - 0.42 * (1 - i / 23)), [x, y] = at(v), j = off * (1 - i / 23); return [x + j * Math.cos(i * 0.9 + off), y + j * Math.sin(i * 1.3 + off)]; }), [0, w * 0.5, w], col, { wob: 5, tex: 1, ...o });
  const size = mix(1.15, 0.22, u ** 1.4);
  tail(120 * size, 0, "#08050f", {}); tail(70 * size, 50 * size, "#8a6ce8", { a1: 0.85 }); tail(12 * size, 80 * size, "#efeaff", {}); tail(8 * size, -90 * size, "#cfc6ee", {}); tail(30 * size, -34 * size, "#08050f", {});
  const [x, y] = at(u), [px, py] = at(Math.max(0, u - 0.03)), th = Math.atan2(y - py, x - px), long = size * (1 + 1.3 * u * u), cs = Math.cos(th), sn = Math.sin(th);
  P.with((qx, qy) => { const X = (qx - 0) * long, Y = qy * size * (1 - 0.35 * u); return [x + cs * X - sn * Y, y + sn * X + cs * Y, size]; }, () => {
    for (let i = 0; i < 18; i++) { const b = (i / 18) * 6.2832, k = 1 + 0.4 * hash(i + Math.floor(t * 12)); P.line([[96 * Math.cos(b), 56 * Math.sin(b)], [134 * k * Math.cos(b - 0.25), 88 * k * Math.sin(b - 0.25)], [150 * k * Math.cos(b - 0.55), 96 * k * Math.sin(b - 0.55)]], [14, 8, 0], i % 3 ? "#08050f" : "#e9e4ff", { wob: 3 }); }
    P.fill(K.oval(0, 0, 112, 68, 30), { col: "#06030e", wob: 6 });
    const slit = [[-98, 8, 1], [-42, -30], [30, -34], [102, -10, 1], [40, 30], [-36, 34]];
    P.fill(slit, { col: [0.45, 0.16, 1.3], add: 1, soft: 40, a1: 0.9 });
    P.fill(slit, { col: [1.45, 1.3, 1.7], col2: "#8a4ce8", grad: [0, 26, 0, -28], hard: 0.4, tex: 0.7, wob: 4 });
    P.fill(K.oval(12, -2, 24, 30), { col: "#2a1260", clip: slit });
    P.fill(K.oval(14, -2, 9, 18), { col: "#06030e", clip: slit });
  });
}
function hole(F, t) {
  const a = t - CLOSED, end = smooth(1.17, 1.54, a), gulp = a - GULP, pinch = Math.exp(-(((gulp + 0.01) / 0.07) ** 2)), swell = gulp > 0 ? Math.exp(-(((gulp - 0.14) / 0.07) ** 2)) : 0;
  const c = [mix(C[0], 636, end), mix(C[1], 396, end)], punch = gulp > 0 ? Math.exp(-gulp * 8) : 0;
  const cam = { x: 640, y: mix(330, 366, smooth(0, 1.4, a)), zoom: mix(mix(1.2, 0.98, outCubic(a / 0.9)), 1.14, inCubic(ramp(0.55, GULP, a))) * (1 - smooth(GULP, 1.3, a)) + smooth(GULP, 1.3, a) * 1 + 0.07 * punch, roll: mix(0.06, -0.14, smooth(0, GULP, a)) * (1 - smooth(GULP, 1.5, a)) };
  const r = R * (0.9 + 0.1 * outBack(ramp(0, 0.28, a))) * (1 + 0.12 * smooth(0.6, 1, a) - 0.24 * pinch + 0.2 * swell) * (1 - smooth(0.1, 0.8, end));
  K.hole(F, t, cam, end > 0.75 ? -5000 : c[0], c[1], Math.max(1, r), 1 - smooth(0.5, 1.05, a));
  F.cels((P) => {
    for (let i = 0; i < 9; i++) {
      const h = (k) => hash(i * 19 + k + 7), u = ramp(0.03 * i, 0.72 + 0.048 * i, a);
      if (u >= 1) continue;
      const th = i * 2.4 + 4.6 * u * u + a * 1.2, outer = mix(900 + 320 * h(1), r, inCubic(u)), inner = mix(r * (1.7 + 2.4 * h(2)), r * 0.98, outCubic(u));
      const arm = (dt, dr) => Array.from({ length: 22 }, (_, j) => { const v = j / 21, d = mix(inner, outer, v) + dr + 9 * (hash(i * 31 + j + Math.floor(t * 12)) - 0.5), b = th - v * (1.5 + 1.4 * u) + dt; return [c[0] + d * Math.cos(b), c[1] + d * 0.8 * Math.sin(b)]; });
      const w = (40 + 84 * h(3)) * (1 - 0.6 * u), o = { a1: 0.95 * (1 - u * u * u), wob: 6, tex: 1.1 };
      P.line(arm(0, 0), [0, w, w * 0.8, 0], i % 3 === 0 ? "#08050f" : i % 3 === 1 ? "#7a62c8" : "#d9d2f4", o);
      P.line(arm(0.04, w * 0.36), [0, w * 0.14, w * 0.2, 0], "#f6f3ff", o);
      P.line(arm(-0.05, -w * 0.42), [0, w * 0.1, w * 0.12, 0], "#08050f", o);
    }
    caught(P, a, t, c, r);
    burst(P, a, c[0], c[1], 26, 1200, [1.8, 1.4, 0.6], 29);
    if (gulp > 0) {
      for (const [lag, col, w] of [[0, [1.9, 1.45, 0.6], 40], [0.07, "#b69cff", 24], [0.14, "#fff6dc", 10]]) { const e = ramp(lag, lag + 0.42, gulp); if (e > 0 && e < 1) { const rr = r + 900 * outCubic(e); const ringAt = K.oval(c[0], c[1], rr, rr * 0.72, 80).concat([[c[0] + rr, c[1]]]); P.line(ringAt, [w * (1 - e), w * (1 - e)], col, { add: 0.8, soft: w * (1 - e) * 0.8 + 1, a1: 0.75, wob: 8 }); P.line(ringAt, [3 * (1 - e), 3 * (1 - e)], "#fff8e4", { a1: 1 - e, wob: 3 }); } }
      for (let i = 0; i < 40; i++) { const th = hash(i + 5) * 6.2832, d = 140 + 800 * outCubic(gulp * 1.8) * (0.4 + hash(i + 6)), L = 90 * (1 - ramp(0, 0.45, gulp)); P.line([[c[0] + d * Math.cos(th), c[1] + d * 0.8 * Math.sin(th)], [c[0] + (d + L) * Math.cos(th), c[1] + (d + L) * 0.8 * Math.sin(th)]], [0, 4, 0], i % 3 ? "#ffd58a" : "#ffffff", { a1: 1 - ramp(0.1, 0.5, gulp), wob: 0 }); }
    }
    if (end > 0) {
      glowAt(P, c[0], c[1], 280, [0.55, 0.34, 0.1], 0.5 * end);
      K.band(P, K.loop3(c[0], c[1], mix(70, 186, outBack(end)), mix(1.5, 1.22, end), 0.1 + 0.16 * Math.sin(t * 1.1) * (1 - end), -0.1 * end), 34 * mix(0.5, 1, end), { a1: end });
    }
  }, cam);
  // he stands in front of it, very small, not moving; only his hair does
  const lift = 30 * (1 - outCubic(ramp(0, 0.5, a)));
  const him = (dx, dy, to, k, rim, flip) => F.cels((P) => P.with((x, y) => [238 + dx + (x - 640) * 0.66, 406 + dy + lift + (y - 230) * 0.66, 0.66], () => back(tinted(P, to, k, rim), { t: twos(t), blow: [mix(60, 18, end) + 40 * punch + 7 * Math.sin(twos(t) * 15), mix(-30, -8, end)], flip })));
  him(6, -6, "#ffc45a", 0.93, undefined, false);
  him(0, 0, "#08050f", 0.7, "#ffc45a", true);
  F.cels((P) => K.dust(P, t, { n: 70, big: 6, seed: 71, speed: 0.6 }));
  return { ...K.LOOK, bloom: 0.65 - 0.1 * end, knee: 0.86, vig: 0.54, fringe: 0.004 + 0.008 * punch, flash: gulp >= 0 ? 0.3 * Math.exp(-gulp * 16) : 0, flashC: [1, 0.9, 0.66], zoomBlur: 0.06 * Math.exp(-a * 7) + 0.07 * punch, zoomAt: [c[0] / 1280, 1 - c[1] / 720] };
}
export function shot6(F, t) {
  return t < HIT ? wind(F, t) : t < CLOSED ? cut(F, t) : hole(F, t);
}
