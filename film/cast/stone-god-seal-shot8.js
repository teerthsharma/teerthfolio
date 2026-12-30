// 8. The portrait: spear behind the back, leaves, the mountains. He looks at us for the first time, and it is held.
// Light: the low sun at his side. Moves: a slow push, hair, the head turning, the lids, then the diamonds catching.
import * as H from "./stone-god-seal.js";
import { LOOK, sky, leaves, oval, rise, band } from "./stone-god-seal-kit.js";
import { flat, keep } from "./hero-kit.js";
import { blur, soft } from "./stone-god-seal-shot2.js";
import { turn } from "./seal-head.js";
import { burst, hash, outCubic, ramp } from "../fx.js";
import { mix } from "../painter.js";

const SEE = 1.0; // the lids are up: the one beat of the shot
export function shot8(F, t) {
  const head = rise(0.36, 0.82, t), over = Math.sin(Math.PI * ramp(0.72, 1.0, t)), open = mix(0.02, 0.76, outCubic(ramp(0.82, SEE, t))), push = t / 1.8;
  const lit = t < SEE ? 0 : Math.exp(-(t - SEE) * 2.4), held = rise(SEE - 0.05, SEE + 0.1, t), kick = t < SEE ? 0 : Math.exp(-(t - SEE) * 9);
  const o = { t: t * 1.5, yaw: mix(-0.85, 0, head) + 0.05 * over, pitch: mix(0.1, -0.09, head), roll: mix(-0.075, 0.035, head) + 0.012 * over, look: [mix(-9, 0, rise(0.82, 1.0, t)), 0], open, glow: 0.3 + 0.8 * held * (1 - rise(SEE, SEE + 0.05, t)), a: [20, 566], b: [1260, 292] };
  const zoom = 1.1 + 0.07 * push + 0.035 * kick, cam = { x: 650 - 10 * push, y: 330 - 6 * push, zoom, roll: -0.035 + 0.012 * push };
  sky(F, t, { sun: [1000, 250], x: 652 - 14 * push, y: 372, zoom: 1.08 + 0.03 * push });
  blur(F, keep(F), 5);
  F.cels((P) => {
    P.fill(oval(1000, 250, 420), { col: [0.62, 0.34, 0.06], add: 1, soft: 380, wob: 0 });
    for (let i = 0; i < 16; i++) { const a = i * 0.3927 + 0.09 * t, k = 0.025 + 0.03 * hash(i); P.fill([[1000 + 110 * Math.cos(a), 250 + 110 * Math.sin(a), 1], [1000 + 1500 * Math.cos(a - k), 250 + 1500 * Math.sin(a - k), 1], [1000 + 1500 * Math.cos(a + k), 250 + 1500 * Math.sin(a + k), 1]], { col: [0.2, 0.12, 0.025], add: 1, soft: 18, a1: 0.8, wob: 0 }); }
    P.fill([[-100, -100, 1], [1380, -100, 1], [1380, 820, 1], [-100, 820, 1]], { col: "#02080e", a1: 0.34 * held, wob: 0 });
    const R = 330 + 70 * t + 90 * kick;
    for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.2832 + 0.12 * t, x = 640 + R * 1.25 * Math.cos(a), y = 236 + R * 0.9 * Math.sin(a), s = 9 + 6 * hash(i) + 4 * kick, c = Math.cos(a + 0.78) * s, n = Math.sin(a + 0.78) * s; P.line([[x + c, y + n, 1], [x - n, y + c, 1], [x - c, y - n, 1], [x + n, y - c, 1], [x + c, y + n, 1]], [4, 4, 4, 4, 4], [1.5, 0.9, 0.2], { a1: 0.3 + 0.55 * lit }); }
  });
  F.cels((P) => { leaves(P, t * 1.4, 9, 71); }, cam);
  F.cels((P) => {
    P.with((x, y) => [x + 11, y - 6], () => H.portrait(flat(P, "#ffae40"), o));
    H.portrait(P, o);
    H.cup(P, { x: 776, y: 486, s: 0.84, t });
  }, cam);
  F.cels((P) => {
    const r = turn({ yaw: o.yaw, pitch: o.pitch, roll: o.roll }), at = (x) => { const [u, v] = r(640 + (x - 640) * 1.07, 205, 16); return [640 + (u - 640) * (0.91 + (0.2 * v) / 720), v]; };
    // one short glint at each eye as the lids clear it, gone a moment later: the diamonds themselves are what stays
    const g = rise(0.88, 0.93, t) * (1 - rise(SEE - 0.02, SEE + 0.05, t));
    if (g > 0) for (const x of [586, 694]) {
      const [u, v] = at(x);
      for (const [dx, dy, L] of [[1, 0.12, 42], [-0.12, 1, 28]]) P.line([[u - dx * L * g, v - dy * L * g], [u, v], [u + dx * L * g, v + dy * L * g]], [0, 3.4 * g, 0], [3, 2.4, 1.1], { add: 1, wob: 0 });
    }
    if (t >= SEE && t < SEE + 0.5) { const q = outCubic(ramp(SEE, SEE + 0.45, t)), [u, v] = at(640), R = 340 + 600 * q; P.line(oval(u, v, R, R * 0.62, 48).concat([[u + R, v]]), Array(49).fill(14 * (1 - q) + 0.5), [1.6, 1.0, 0.25], { add: 1, a1: 0.7 * (1 - q), soft: 4, wob: 0 }); burst(P, t - SEE, u, v + 210, 30, 1150, [2.6, 1.6, 0.3], 12); }
  }, cam);
  soft(F, 9, 6, (P) => {
    H.leaf(P, 190 - 90 * t, 520 - 130 * t, 4.6, 0.6 + 1.2 * t); H.leaf(P, 1150 + 40 * t, 90 + 70 * t, 3.4, 2.2 - t); H.leaf(P, 60 + 130 * t, 130 + 60 * t, 2.4, 3 + t);
    const y = 610 - 46 * t, q = [[-40, y - 30, 1], [70, y - 70, 1], [190, y - 10, 1], [160, y + 90, 1], [-40, y + 130, 1]];
    P.fill(q, { col: "#2a333e", col2: "#080d14", grad: [130, y - 50, 40, y + 90], hard: 0.7, ink: "#0a0810", inkW: 6, rim: "#ffc468", rimW: 12, rimDir: [0.6, -0.8] });
    P.line([[-30, y + 30], [50, y + 10], [90, y + 40], [170, y + 6]], [3, 9, 7, 0], [2.4, 1.4, 0.3], { clip: q });
  });
  F.cels((P) => band(P, "r"));
  return { ...LOOK, bloom: 0.5 + 0.35 * kick, vig: 0.46 + 0.1 * held, flash: Math.max(0.3 * (1 - rise(0, 0.2, t)), t >= SEE ? 0.16 * (1 - ramp(SEE, SEE + 0.1, t)) : 0), flashC: [1, 0.88, 0.6] };
}
