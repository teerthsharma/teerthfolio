// 4: the portrait, held. Bust to the left, the whole sail beside him, one gold light from the right that rims him; only cloth, hair, water and eyes move.
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { flat, oval, SHEET } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { at, LOOK, star, updraft, vortex } from "./voyage-kit.js";

const HIM = { x: 440, y: 352, s: 1.07 };

export function shot4(F, t) {
  const d = twos(t), k = outCubic(ramp(0, 1.2, t)), warm = 0.9 + 0.1 * Math.sin(t * 5);
  vortex(F, t, { x: 900, y: 690, flat: 1.8, lum: 1, above: "#17409e", dark: 0.92 });
  const far = { x: 640 + 30 * k, y: 360, zoom: 1.01 + 0.04 * k };
  F.cels((P) => {
    P.fill(oval(1190, 210, 430, 380, 30), { col: [1.0, 0.56, 0.12], add: 1, soft: 320, a1: 0.75 * warm, wob: 0 });
    for (let i = 0; i < 7; i++) { const a = 2.35 + i * 0.19 + 0.02 * Math.sin(t * 3 + i), w = 0.02 + 0.025 * hash(i); P.fill([[1220, 120], [1220 + 1600 * Math.cos(a - w), 120 + 1600 * Math.sin(a - w)], [1220 + 1600 * Math.cos(a + w), 120 + 1600 * Math.sin(a + w)]], { col: [0.5, 0.3, 0.08], add: 1, soft: 26, a1: 0.5, wob: 0 }); }
  }, far);
  F.cels((P) => at(P, { x: 868, y: 318, s: 0.74, ang: 0.04 }, () => S.sail(P, { t, fill: 0.97 + 0.05 * Math.sin(t * 7) }), 640, 340), far);
  F.cels((P) => {
    P.fill(oval(1120, 290, 210, 280, 30), { col: "#ffb040", a1: 0.34, soft: 190, wob: 0 });
    P.fill(oval(600, 330, 180, 300, 30), { col: "#152a78", a1: 0.5, soft: 170, wob: 0 });
    for (const [a, b] of [[[1268, -20], [1010, 700]], [[1150, -20], [1330, 420]]]) { P.line([a, b], [10, 10], H.INK); P.line([a, b], [5, 5], "#e8cb8c"); }
    S.gusts(P, t, { k: 0.45, n: 8, seed: 33 });
    P.fill(oval(1010, 720, 560, 210, 30), { col: "#0a1a5a", a1: 0.62, soft: 130, wob: 0 });
  }, far);
  const him = { x: 640 - 14 * k, y: 360 - 12 * k, zoom: 1 + 0.07 * k };
  const o = { t: d, lid: 0.34 + 0.2 * smooth(0.5, 0.72, d), shade: 0.8, sure: 0.75 + 0.25 * smooth(0.55, 0.8, d), glow: 0.4 * smooth(0.62, 0.85, t), yaw: -0.15, pitch: 0.02 };
  F.cels((P) => {
    // the back light: his own shape in gold, a little toward the sun, then himself over it
    at(P, { ...HIM, x: HIM.x + 13, y: HIM.y - 7 }, () => H.bust(flat(P, [1.55, 1.05, 0.34]), o), 640, 250);
    at(P, HIM, () => H.bust(P, { ...o, rim: "#7fd8ff" }), 640, 250);
  }, him);
  F.cels((P) => {
    const g = ramp(0.66, 0.98, t);
    if (g > 0 && g < 1) star(P, HIM.x + 66, HIM.y - 34, 34 * Math.sin(Math.PI * g));
    const sag = 6 * Math.sin(t * 6);
    P.line([[30, -40], [96 + sag, 320], [46, 780]], [40, 46, 52], "#06103a", { soft: 8, wob: 0 });
    P.line([[22, -40], [86 + sag, 320], [36, 780]], [4, 7, 9], "#ffcf70", { soft: 5, a1: 0.7, wob: 0 });
  }, { x: 640, y: 360, zoom: 1 + 0.14 * k });
  F.cels((P) => {
    updraft(P, t * 0.35, { n: 9, k: 1.2, seed: 60, x0: 960, w: 320 });
    for (let i = 0; i < 22; i++) { const x = 1340 - ((hash(i + 8) + t * (0.12 + 0.1 * hash(i))) % 1) * 1400, y = 90 + 480 * hash(i + 2) + 12 * Math.sin(t * 4 + i), r = 1.5 + 3.5 * hash(i + 5) ** 2; P.fill(oval(x, y, r, r, 8), { col: [1.8, 1.4, 0.6], wob: 0 }); }
  });
  return { ...LOOK, bars: 0.095, vig: 0.34, bloom: 0.45, knee: 0.98, tint: [1.04, 0.99, 0.95] };
}
