// Shot 5, 7.2 to 8.1 s: the stick is let go; the green blade snaps on; he is gone before the stick lands.
// Hands twice (the flipper leaving the knot, the flipper on the hilt), then the empty floor. The blade lights the last two.
import { mix } from "../painter.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { flat } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { bust, stick } from "./sealda.js";
import { beam, dust, GREEN, hall, lamp, LOOK, oval, spun, sparks } from "./sealda-kit.js";

const SNAP = 0.35, GO = 0.56;
const PAW = [[800, 342], [812, 314], [846, 306], [872, 320], [880, 346], [862, 368], [824, 372], [786, 396], [700, 452], [672, 410], [752, 362]];
function paw(P, o = {}) {
  P.fill(PAW, { col: "#93a468", col2: "#2b3b2a", grad: [850, 320, 700, 430], hard: 0.55, jag: 8, tex: 0.3, ink: INK, inkW: 5, rim: "#b6ffb0", rimW: 9, rimDir: [-0.5, 0.85], ...o });
  if (!o.a1) for (const y of [324, 340, 356]) P.line([[846, y - 3], [866, y], [880, y + 6]], [0, 4, 0], INK);
}
function rush(P, t, ang, n, col, k, seed = 0, mid = [640, 360]) {
  const c = Math.cos(ang), s = Math.sin(ang), f = Math.floor(t * 24);
  for (let i = 0; i < n; i++) {
    const u = (hash(i + seed + f * 3) - 0.5) * 900, v = (hash(i + seed + f * 5 + 2) - 0.5) * 1100, l = 90 + 320 * hash(i + f + seed), x = mid[0] + c * v - s * u, y = mid[1] + s * v + c * u;
    P.line([[x, y], [x + c * l, y + s * l]], [0, 2 + 7 * hash(i + seed + 7), 0], col, { a1: k, wob: 0 });
  }
}
function hands(F, t) {
  const grip = Math.sin(Math.PI * ramp(0, 0.09, t)), open = outBack(ramp(0.09, 0.24, t)), fall = inCubic(ramp(0.14, 0.82, t));
  const cam = { x: 822, y: 336, zoom: mix(2.62, 2.34, outCubic(t / SNAP)), roll: -0.05 + 0.02 * t };
  hall(F, 7.2 + t, { hor: 470, R: 270, win: [800, 300], cam });
  lamp(F, t, [830, 340], 110, 150, 0.6, [0.002, 0.008, 0.008], cam);
  F.cels((P) => {
    P.fill(oval(770, 470, 170, 90), { col: [0.05, 0.45, 0.18], add: 1, soft: 90, wob: 0 });
    P.with(spun(840, 716, 1, 1.3 * fall + 0.02 * Math.sin(t * 60) * ramp(0.1, 0.16, t), 840, 716), () => {
      stick(P);
      P.line([[822, 270], [810, 262], [790, 264], [774, 280]], [0, 6, 5, 0], [0.6, 2, 0.8], { add: 0.6, wob: 0 });
    });
    const at = (k) => (x, y) => [x + 7 * grip - 125 * k, y - 4 * grip + 62 * k];
    if (open > 0.05 && t < 0.3) for (const [lag, a1] of [[0.22, 0.28]]) P.with(at(open * (1 - lag)), () => paw(flat(P, [0.2, 0.75, 0.3], { a1 }), { a1 }));
    P.with(at(open + 0.3 * smooth(0.2, SNAP, t)), () => paw(P));
    if (t > 0.1 && t < 0.21) rush(P, t, 2.66, 7, "#d8ffd8", 0.6, 3, [800, 390]);
    dust(P, t, [0.6, 1.4, 0.8], 24, 11);
  }, cam);
  return { ...LOOK, bloom: 0.5, vig: 0.6 };
}
function ignite(F, t) {
  const a = t - SNAP, grow = outCubic(ramp(0, 1 / 16, a)), go = inCubic(ramp(0.14, 0.25, a)), jit = a < 0.1 ? 7 * (hash(Math.floor(t * 24)) - 0.5) : 0;
  const cam = { x: 344 + jit, y: 588 - jit, zoom: mix(2.75, 2.3, outCubic(a / 0.14)), roll: 0.07 };
  hall(F, 7.2 + t, { hor: 640, R: 300, win: [420, 500], cam });
  if (go > 0) F.cels((P) => { const q = [[330, 660], [330 + 330 * go, 660 - 420 * go]]; P.line(q, [0, 190 * go], [0.05, 0.5, 0.15], { add: 1, soft: 50, wob: 0 }); P.line(q, [0, 80 * go], [0.3, 1.5, 0.55], { wob: 0 }); }, cam);
  F.cels((P) => P.with((x, y) => [x + 300 * go, y - 380 * go], () => {
    bust(P, { t: twos(t), open: 0.55, stick: false, arm: false, saber: false });
    const g = [368, 646], e = [mix(368, 176, grow), mix(646, 551, grow)];
    if (a >= 0) { beam(P, g, e, GREEN, 21 + 9 * Math.exp(-a * 24)); }
    if (a < 0.1) sparks(P, t, 362, 643, 0.26 * (1 - a * 6), 30);
    if (a < 0.16) { const R = 26 + 900 * a, q = oval(362, 643, R * 0.4, R, 30).map(([x, y]) => [362 + (x - 362) * 0.89 - (y - 643) * 0.45, 643 + (x - 362) * 0.45 + (y - 643) * 0.89]); P.line([...q, q[0]], new Array(31).fill(8 * (1 - a / 0.16)), [0.8, 2.6, 1], { wob: 0 }); }
  }), cam);
  if (go > 0) F.cels((P) => rush(P, t, -0.9, 26, "#eaffea", go, 9, [430, 540]), cam);
  return { ...LOOK, bloom: 0.55, flash: 0.14 * Math.max(0, 1 - a * 16), flashC: [0.75, 1, 0.8], zoomBlur: 0.13 * go, zoomAt: [0.75, 0.75] };
}
function gone(F, t) {
  const a = t - GO, leap = ramp(0.045, 0.13, a), after = ramp(0.1, 0.3, a), tip = inCubic(ramp(0.13, 0.28, a)), hit = a - 0.28;
  const cam = { x: 690, y: 512, zoom: mix(1.5, 1.32, outCubic(a / 0.34)) + (hit > 0 ? 0.03 * Math.exp(-hit * 20) : 0), roll: 0.035 };
  hall(F, 7.2 + t, { hor: 520, R: 330, win: [690, 270], cam });
  const feet = [520, 690], hero = { t: twos(t), open: 0.55, stick: false, arm: false, saber: false };
  const put = (P, x, y, long, thin, draw) => P.with((u, v) => { const du = (u - 602) * 0.42, dv = (v - 716) * 0.42, c = 0.766, s = -0.643, p = (du * c + dv * s) * long, q = (dv * c - du * s) * thin; return [x + p * c - q * s, y + p * s + q * c]; }, draw);
  F.cels((P) => {
    P.fill(oval(feet[0], feet[1] + 4, 190, 34), { col: [0.08, 0.6, 0.22], add: 1, soft: 45, a1: 1 - 0.55 * after, wob: 0 });
    P.fill(oval(778, 700, 70, 12), { col: "#000000", a1: 0.7, soft: 9 });
    P.with(spun(778, 700, 0.9, 1.5 * tip, 840, 716), () => stick(P));
  }, cam);
  if (a < 0.045) F.cels((P) => put(P, feet[0], feet[1], 1.16 - a, 0.74 + a, () => bust(P, hero)), cam);
  else if (a < 0.14) {
    // the smear: his colours strung out along the way he went, a cel to each
    for (let i = 4; i >= 0; i--) {
      const u = Math.max(0, leap - i * 0.15);
      F.cels((P) => put(P, feet[0] + 640 * u, feet[1] - 540 * u, 1 + 2.6 * Math.sin(Math.PI * Math.min(1, u * 1.2)), 1 - 0.55 * u, () => bust(i ? flat(P, i % 2 ? [0.22, 0.85, 0.32] : [0.55, 1.5, 0.7], { a1: 0.75 - 0.12 * i }) : P, hero)), cam);
    }
    F.cels((P) => beam(P, [feet[0] - 60, feet[1] - 20], [mix(feet[0], 1260, leap), mix(feet[1] - 90, 40, leap)], GREEN, 15), cam);
  }
  F.cels((P) => {
    if (a >= 0.05) {
      const tail = outCubic(ramp(0.09, 0.3, a)), head = outCubic(ramp(0.05, 0.13, a)), w = 62 * (1 - 0.8 * after);
      const q = [0, 0.33, 0.66, 1].map((v) => { const u = mix(tail, head, v); return [500 + 850 * u, 660 - 720 * u - 60 * Math.sin(Math.PI * u)]; });
      P.line(q, [0, w * 1.9, w * 2.2, 0], [0.05, 0.5, 0.15], { add: 1, soft: w, a1: 0.8, wob: 0 });
      P.line(q, [0, w * 0.75, w, 0], [0.4, 1.9, 0.65], { wob: 0 });
      P.line(q, [0, w * 0.3, w * 0.42, 0], [2.8, 3.2, 2.8], { wob: 0 });
      for (const [off, k] of [[-54, 0.55], [62, 0.4], [-96, 0.25]]) P.line(q.map(([x, y]) => [x + off * 0.64, y + off * 0.77]), [0, 7 * k + 3, 4, 0], "#d8ffe0", { a1: 1 - after, wob: 0 });
      const out = outCubic((a - 0.05) / 0.25);
      for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, v = (0.3 + 0.7 * hash(i + 3)) * out, x = feet[0] + s * 330 * v, y = feet[1] + 8 - 46 * hash(i + 8) * v; P.fill(oval(x, y, 24 + 46 * hash(i) * (0.4 + v), 9 + 17 * hash(i + 1) * (0.4 + v), 14), { col: [0.3, 0.55, 0.42], a1: 0.55 * (1 - ramp(0.12, 0.34, a)), soft: 12, wob: 14 }); }
      const ring = oval(feet[0], feet[1] + 4, 40 + 420 * out, 8 + 66 * out, 36);
      P.line([...ring, ring[0]], new Array(37).fill(9 * (1 - ramp(0.1, 0.3, a))), [0.7, 2.2, 0.9], { wob: 0 });
    }
    if (hit > 0) { burst(P, hit, 930, 704, 12, 220, "#c9a56c", 4); P.fill(oval(880, 704, 70 + 900 * hit, 14 + 80 * hit), { col: "#8a8a7a", a1: 0.5 * (1 - ramp(0, 0.09, hit)), soft: 16, wob: 12 }); }
    dust(P, t, [0.6, 1.4, 0.8], 30, 11);
  }, cam);
  return { ...LOOK, bloom: 0.62, vig: 0.5, zoomBlur: a > 0.04 && a < 0.12 ? 0.05 : 0, zoomAt: [0.75, 0.72] };
}
export function shot5(F, t) { return t < SNAP - 0.01 ? hands(F, t) : t < GO - 0.01 ? ignite(F, t) : gone(F, t); }
