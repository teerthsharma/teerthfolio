// The sea is flat. The window in the town is still lit. The armour's lamps go out one by one, the shape in the window moves, and the eyes follow it.
import { bust } from "./unit-seal.js";
import { LOOK, oval, sea } from "./unit-seal-kit.js";
import { ash, crossing, house, pole, wire } from "./unit-seal-shot2.js";
import { hash } from "./seal-head.js";
import { ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const LAMPS = [[640, 74], [566, 108], [752, 328], [494, 334], [690, 508], [560, 540], [404, 566]];

export function shot10(F, t) {
  const k = ramp(0, 2.2, t), dim = smooth(0.7, 1.9, t), hz = 468;
  const cam = { x: 640 + 10 * k, y: 372, zoom: 1.04 + 0.02 * k }, moved = smooth(1.02, 1.2, t), look = smooth(1.18, 1.34, t);
  sea(F, t, { hz, cam });
  F.cels((P) => {
    [[1010, 0.34], [930, 0.22]].forEach(([x, s], i, a) => { pole(P, x, hz + 30 * s, 270 * s, s, 1); if (i) { const [px, ps] = a[i - 1]; wire(P, [px - 40 * ps, hz - 222 * ps], [x + 40 * s, hz - 222 * s], 12 * s, 1.1, 1); } });
    wire(P, [1238, hz - 232], [1010, hz - 76], 30, 1.6, 1);
    pole(P, 1240, hz + 50, 330, 0.6, 1);
    crossing(P, t, 900, hz + 22, 0.24, { ring: 1, arm: 130 });
    house(P, t, 1094, hz + 20, 0.78, { ring: 1, head: 1.25 * moved, mirror: false });
    for (let i = 0; i < 3; i++) { const w = 17 - 4 * i, x = 1096 + 3 * Math.sin(t * 2.3 + i * 2), y = hz + 40 + 13 * i; P.line([[x - w, y], [x, y], [x + w, y]], [0, 3.4 - 0.6 * i, 0], [0.52 - 0.13 * i, 0.24 - 0.06 * i, 0.04], { wob: 0 }); }
    ash(P, t + 3, 40);
  }, cam);
  F.cels((P) => P.fill([[700, 553], [1340, 553], [1340, 780], [700, 780]].map(([x, y]) => [x, y, 1]), { col: "#14020a", soft: 16, wob: 0 }));
  const at = { x: 858 + 8 * k, y: 340 - 4 * dim, zoom: 1.4 + 0.035 * k };
  F.cels((P) => {
    P.fill(oval(520, 720, 460, 70), { col: "#08020a", a1: 0.7, soft: 40, wob: 0 });
    bust(P, { t, broken: 0.66, lid: 0.66 - 0.28 * dim, shut: t > 1.7, dim: 0.8 * dim, yaw: 0.34, pitch: 0.05 + 0.04 * dim, key: "#e8904a", look: [15 * look, 2.5 * look] });
  }, at);
  F.cels((P) => {
    // the pillars' last white, a cold edge down the dark side of horn and helmet
    const cold = 1 - smooth(0, 0.4, t);
    if (cold > 0) for (const [q, w] of [[[[702, -128], [668, -70], [634, 2], [612, 40]], 9], [[[612, 36], [548, 48], [490, 90], [452, 160], [442, 244]], 11], [[[442, 250], [446, 330], [470, 400], [520, 436]], 8], [[[370, 452], [320, 500], [296, 590]], 8]]) {
      P.line(q, [0, w * 1.6, w * 1.6, 0], [0.2, 0.3, 0.8], { add: 1, soft: 14, a1: cold, wob: 0 });
      P.line(q, [0, w * 0.6, w * 0.6, 0], [1.9, 2.2, 3], { a1: cold, wob: 0.3 });
    }
    LAMPS.forEach(([x, y], i) => {
      const off = 0.5 + 0.15 * i, on = t < off ? 1 : Math.max(0, 1 - (t - off) / 0.1);
      if (on > 0) P.fill(oval(x, y, 34), { col: [0.42, 0.2, 0.01], add: 1, soft: 30, a1: on, wob: 0 });
      P.fill(oval(x, y, 12.5), { col: "#0c0618", ink: "#04020a", inkW: 3, wob: 0 });
      P.fill(oval(x, y, 8), { col: on > 0 ? [mix(0.16, 2.5, on), mix(0.06, 1.35, on), mix(0.02, 0.2, on)] : "#2a1206", wob: 0 });
      P.fill(oval(x - 3, y - 3, 2.6, 2), { col: on > 0 ? [3, 2.8, 2] : "#7a5a6a", wob: 0 });
    });
    for (let i = 0; i < 9; i++) {
      const u = (t * (0.7 + 0.5 * hash(i)) + hash(i + 3)) % 1, x = [486, 512, 548, 590, 604, 690, 740, 776, 800][i], y = [198, 180, 190, 196, 200, 196, 182, 186, 204][i];
      const fall = y + 210 * u * u;
      P.line([[x, y], [x + 1, mix(y, fall, 0.6)]], [1.6, 0.6], [0.42, 0.46, 0.66], { a1: 0.55 * (1 - u), wob: 0 });
      P.line([[x + 1, fall - 16 - 40 * u], [x + 1, fall]], [0, 2.6], [0.7, 0.76, 1.05], { a1: 0.75 - 0.45 * u, wob: 0 });
    }
    for (let i = 0; i < 16; i++) {
      const u = (t * 0.62 + hash(i + 7)) % 1, m = i % 2 ? 1 : -1, x = 646 + m * (22 + 120 * u + 16 * hash(i)), y = 326 + 26 * u - 100 * u * u * hash(i + 4), r = 9 + 40 * u;
      P.fill(oval(x, y, r, r * 0.6), { col: [0.66, 0.56, 0.64], a1: 0.4 * (1 - u) * smooth(0, 0.14, u), soft: r * 0.8, wob: 6 });
    }
  }, at);
  return { ...LOOK, vig: mix(0.36, 0.46, dim), bloom: 0.5 };
}
