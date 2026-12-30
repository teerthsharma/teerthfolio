// Shot 4, the heap stands up and breaks over him (one huge place). Light: the candle, until it dies. Moving: two waves, the spray, the smoke.
import { hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { candle, CANDLE, heap } from "./noon-seal-enemy.js";
import { fillAll, leaf, lib, LOOK, motes } from "./noon-seal-kit.js";
import { INK, night, ring } from "./noon-seal.js";

const ME = [318, 566], S = 0.86;
const me = (x, y) => [ME[0] + (x - CANDLE[0]) * S, ME[1] + (y - CANDLE[1]) * S, S];
const LIP = [[470, 26], [356, 42], [292, 84], [256, 136], [240, 190], [250, 238], [282, 272], [330, 284]];

// hooked fingers of loose sheets along the lip, shrinking to spray, the way a great wave is drawn
function claws(P, t, reach) {
  LIP.slice(1).forEach(([x, y], i) => {
    const d = Math.atan2(y - 200, x - 450), L = (70 + 80 * hash(i + 41)) * reach, w = d - 1.3 + 0.14 * Math.sin(t * 9 + i * 2);
    const p1 = [x + L * 0.7 * Math.cos(d), y + L * 0.7 * Math.sin(d)], p2 = [p1[0] + L * 0.66 * Math.cos(w - 0.4), p1[1] + L * 0.66 * Math.sin(w - 0.4)];
    const at = (k) => [mix(mix(x, p1[0], k), mix(p1[0], p2[0], k), k), mix(mix(y, p1[1], k), mix(p1[1], p2[1], k), k)];
    for (let j = 0; j < 12; j++) { const k = j / 11, [a, b] = at(k), [c, e] = at(k + 0.06); leaf(P, a, b, (58 - 47 * k) * reach * (0.8 + 0.4 * hash(i * 9 + j)), Math.atan2(e - b, c - a) + 0.25 * Math.sin(t * 11 + j), 0.9 + 0.1 * k, { tilt: 0.7 }); }
    for (let j = 0; j < 5; j++) { const [a, b] = at(1), u = (t * (1.1 + hash(j + i)) + hash(i * 5 + j)) % 1, q = w - 0.8 + hash(j + 3 * i); leaf(P, a + 90 * u * Math.cos(q), b + 90 * u * Math.sin(q) + 60 * u * u, 11 * reach * (1 - 0.6 * u), j + 7 * u, 0.9, {}); }
  });
}

export function shot4(F, t) {
  const open = outCubic(ramp(0, 0.5, t)), brk = inCubic(ramp(0.78, 1.12, t)), out = ramp(1.07, 1.13, t), dead = ramp(1.12, 1.28, t);
  const cam = {
    x: mix(mix(mix(320, 640, open), 596, brk), 430, dead), y: mix(mix(mix(530, 360, open), 392, brk), 440, dead),
    zoom: mix(mix(mix(1.62, 1.0, open) + 0.035 * smooth(0.45, 0.8, t), 1.14, brk), 1.2, smooth(1.1, 1.5, t)),
  };
  lib(F, t, { light: ME, k: (0.78 + 0.05 * Math.sin(t * 13)) * (1 - 0.95 * out), cam });
  const R = mix(0.44, 1, outBack(ramp(0.02, 0.6, t))) + 0.045 * smooth(0.55, 0.8, t);
  const wave = (x, y) => {
    let yy = 800 - (800 - y) * R, xx = x + 200 * (1 - Math.min(1, R));
    const d = brk * Math.max(0, (780 - xx) / 500) ** 2; yy += 210 * d; xx -= 70 * d;
    const c = Math.cos(-0.24 * brk), s = Math.sin(-0.24 * brk), u = xx - 1150, v = yy - 760;
    return [1150 + u * c - v * s - 30 * brk, 760 + u * s + v * c + 20 * brk, 1];
  };
  // the second breaker, far and black, coming the other way
  const R2 = mix(0.5, 1.02, outCubic(ramp(0.08, 0.85, t))) + 0.14 * brk;
  const far = (x, y) => [500 - (x - 240) * 0.7 + 90 * brk, 800 - (800 - y) * R2 + 8 * Math.sin(t * 2), 1];
  F.cels((P) => { P.with(far, () => heap(P, t)); fillAll(P, "#0c0930", 0.66); }, cam);
  F.cels((P) => {
    for (let i = 0; i < 70; i++) {
      const u = (hash(i + 400) + t * (0.7 + 0.5 * hash(i + 401))) % 1, x = -80 + 700 * hash(i + 402) + 760 * u * u, y = 780 - 120 * hash(i + 403) - (240 + 340 * hash(i + 404)) * u * u;
      leaf(P, x, y, (14 + 30 * hash(i + 405)) * (1 - 0.4 * u), i + 9 * u, 0.5 * Math.max(0, 1 - Math.hypot(x - ME[0], y - ME[1]) / 500), { a1: ramp(0, 0.15, u), tilt: 0.4 + 0.5 * Math.abs(Math.sin(i + u * 9)) });
    }
  }, cam);
  F.cels((P) => P.with(wave, () => { heap(P, t * 1.7); claws(P, t, outCubic(ramp(0.2, 0.7, t))); }), cam);
  const flame = 1 - out, lean = -0.55 * smooth(0.15, 0.5, t) - 0.7 * brk + 0.1 * Math.sin(t * 31), squash = 1 - 0.6 * ramp(0.98, 1.07, t);
  F.cels((P) => {
    P.light = [0.8, -0.6];
    P.with(me, () => P.with((x, y) => [214 + (x - 640) * 0.78, 466 + (y - 235) * 0.78 + 14 * brk, 0.78], () => night(P, { t, yaw: 0.56, pitch: 0.1 - 0.34 * smooth(0.15, 0.5, t) + 0.5 * ramp(0.95, 1.1, t), roll: 0.1 - 0.16 * smooth(0.2, 0.6, t), slide: 8 + 22 * smooth(0.5, 1.0, t), shut: t > 1.0 })));
    const tongue = (x, y) => { const h = Math.abs(x - CANDLE[0]) < 26 && y < CANDLE[1] + 16 ? CANDLE[1] + 16 - y : 0; return [x + lean * h, y + (1 - squash) * h, 1]; };
    P.with(me, () => P.with(tongue, () => candle(P, t, flame)));
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 190; i++) {
      const at = 0.76 + (i % 38) * 0.0085; if (t < at) continue;
      const u = inCubic(ramp(at, at + 0.24, t)) * 0.6 + 0.4 * ramp(at, at + 0.24, t), a = wave(250 + 300 * hash(i + 500), 60 + 230 * hash(i + 501));
      const b = [ME[0] - 190 + 420 * hash(i + 502), 480 + 300 * hash(i + 503)], x = mix(a[0], b[0], u) - 90 * Math.sin(Math.PI * u), y = mix(a[1], b[1], u);
      if (u < 0.96 && i % 3 === 0) P.line([[x + (a[0] - b[0]) * 0.22 * u, y + (a[1] - b[1]) * 0.3 * u], [x, y]], [0, 9], "#ffd9a8", { a1: 0.5 * flame });
      leaf(P, x, y, 22 + 96 * hash(i + 504) ** 3 * (0.4 + u), i * 1.7 + 4 * u, Math.max(0.05, flame * (0.3 + 0.7 * hash(i + 505) - Math.hypot(x - ME[0], y - ME[1]) / 1400)), { tilt: 0.45 + 0.5 * Math.abs(Math.sin(i + 5 * u)) });
    }
    motes(P, t, 36);
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 6; i++) {
      const u = ramp(0.1 + 0.17 * i, 0.55 + 0.17 * i, t); if (u <= 0 || u >= 1) continue;
      const x = 1420 - 1600 * u, y = 30 + 200 * hash(i + 71) + (i % 2 ? 60 : 640) - 40 * u;
      for (let g = 3; g >= 0; g--) leaf(P, x + 46 * g, y - 4 * g, 190 + 60 * hash(i), 2 * u + i + 0.05 * g, 0, { a1: g ? 0.16 : 0.92, tilt: 0.55 });
    }
    for (let i = 0; i < 96; i++) {
      const gx = (i % 12) * 118 - 20 + 90 * (hash(i + 90) - 0.5), gy = Math.floor(i / 12) * 104 + 6 + 80 * (hash(i + 91) - 0.5);
      const at = 0.99 + Math.hypot(gx - 300, gy - 420) * 0.0002 + 0.03 * hash(i), u = outCubic(ramp(at, at + 0.11, t));
      const warm = flame * Math.max(0, 0.75 - Math.hypot(gx - ME[0], gy - ME[1]) / 520) + (1 - flame) * (1 - dead) * Math.max(0, 0.45 - Math.hypot(gx - ME[0], gy - ME[1]) / 420);
      if (u > 0) leaf(P, gx + 420 * (1 - u), gy - 380 * (1 - u), 130 + 170 * hash(i + 92), i * 2.3 + 1.6 * (1 - u), mix(0.03 + 0.14 * hash(i + 93), 0, dead) + warm, { tilt: 0.45 + 0.5 * hash(i + 94) });
    }
    fillAll(P, "#04030e", 0.4 * ramp(1.1, 1.18, t) + 0.6 * ramp(1.18, 1.33, t));
  });
  if (t > 1.1) F.cels((P) => {
    const up = outCubic(ramp(1.1, 1.52, t)), [x, y] = [ME[0], ME[1] + 14];
    P.fill(ring(x, y + 16, 60 + 30 * up), { col: [0.26 * (1 - 0.6 * up), 0.07, 0.02], add: 1, soft: 50, wob: 0 });
    for (const [k, w, a1] of [[1, 26, 0.3], [-0.7, 11, 0.75], [0.35, 4, 0.95]]) {
      const q = Array.from({ length: 12 }, (_, i) => { const h = (i / 11) * up; return [x + k * (12 + 110 * h) * Math.sin(h * 9 - t * 7 + k * 2) * Math.min(1, h * 3) + 90 * h * h, y - 520 * h]; });
      P.line(q, [3, w, w * 1.6, 0], "#aeb0e0", { a1: a1 * (1 - 0.25 * up), soft: w > 8 ? w * 0.6 : 0 });
    }
    P.fill([[x - 13, y + 8, 1], [x + 13, y + 8, 1], [x + 16, 830, 1], [x - 16, 830, 1]], { col: "#3a2c48", col2: "#0d0a1c", grad: [x - 6, y, x + 12, y + 8], ink: INK, inkW: 4 });
    P.line([[x, y + 10], [x + 1, y - 4]], [5, 3], "#1c1430");
    P.fill(ring(x + 1, y - 5, 4.5), { col: [3 * (1 - up) + 0.5, 0.9 * (1 - up) + 0.12, 0.2], wob: 0 });
  }, cam);
  return { ...LOOK, bloom: 0.46, knee: 0.95, vig: 0.55, grain: 0.03, zoomBlur: 0.07 * brk * (1 - out), zoomAt: [0.25, 0.3] };
}
