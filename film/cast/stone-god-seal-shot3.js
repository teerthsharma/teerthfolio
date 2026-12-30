// 3. From below, off centre: he walks toward us looking past us; in the near corner a black hind flipper comes down with each step.
// Light: the sun behind him, he is half in dusk with a gold rim. Moves: the gait, hair, tassel, a gold line lit at every step.
import * as H from "./stone-god-seal.js";
import { LOOK, INK, GOLD, sky, floor, backlit, oval } from "./stone-god-seal-kit.js";
import { ramp, outCubic, inCubic, burst } from "../fx.js";
import { mix } from "../painter.js";

const STEP = 0.5;
export function shot3(F, t) {
  const n = Math.floor(t / STEP), a = (t - n * STEP) / STEP, bob = 18 * Math.sin(Math.PI * a), side = n % 2 ? 1 : -1;
  sky(F, t, { sun: [1030, 170], y: 300 - 16 * t, zoom: 1.15 });
  floor(F, t, { h: 455, x: 400, y: 640, r: 2600, glow: 0.2 });
  F.cels((P) => {
    P.fill(oval(1010, 250, 330), { col: [0.55, 0.32, 0.05], add: 1, soft: 300, wob: 0 });
    for (let i = 0; i <= n; i++) {
      const d = n - i, y = [648, 590, 540, 504][d] ?? 480, k = d ? 1 : outCubic(ramp(n * STEP, n * STEP + 0.16, t)), w = (620 - 90 * d) * k, th = Math.max(4, 18 - 5 * d);
      P.line([[380 - w, y + 18], [380 - w * 0.5, y - 8], [380 - w * 0.15, y + 8], [380 + w * 0.3, y - 10], [380 + w, y + 14]], [0, th, th * 1.25, th, 0], [3, 1.8, 0.35]);
    }
  });
  const k = 0.82 + 0.1 * (t / 1.5);
  const down = inCubic(ramp(0, 0.3, a)), fy = mix(548, 610, down), fx = 290 + 34 * side;
  F.cels((P) => {
    const skirt = [[760, 430 - bob, 1], [520, 450 - bob], [fx + 120, fy - 150], [fx - 70, fy - 80], [fx - 100, fy - 20, 1], [fx + 40, fy - 58], [fx + 190, fy - 40], [fx + 330, 700], [fx + 440, 780, 1], [800, 780, 1]];
    P.fill(skirt, { col: "#3a2012", col2: "#100806", grad: [700, 450, 300, 700], hard: 0.55, ink: INK, inkW: 5, rim: "#ffc050", rimW: 9, rimDir: [-0.5, -0.86] });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = fx - 70 + i * 54 + (j % 2) * 27, y = fy - 80 - j * 34 - i * 4; P.line([[x - 25, y], [x, y + 24], [x + 25, y]], [2, 6, 2], GOLD, { clip: skirt, a1: 0.8 - 0.22 * j }); }
    P.line([[fx - 100, fy - 20], [fx + 40, fy - 58], [fx + 190, fy - 40], [fx + 330, 700]], [13, 13, 13, 9], GOLD);
  });
  F.cels((P) => {
    P.with((x, y) => [850 + (x - 640) * k + 12 * side * Math.sin(Math.PI * a), 330 + (y - 300) * k - bob, k], () => H.portrait(backlit(P, 0.3), { t: t * 1.7, yaw: -0.55, pitch: -0.22, roll: 0.07 + 0.02 * side * a, look: [-5, 0], open: 0.5, a: [90, 640], b: [1200, 190] }));
  }, { x: 640, y: 360, zoom: 1, roll: 0.05 });
  F.cels((P) => {
    P.fill(oval(fx + 20, 652, 190 * (0.5 + 0.5 * down), 26), { col: "#010306", a1: 0.7 * down, soft: 14, wob: 0 });
    const flip = [[fx + 30, fy - 70], [fx + 130, fy - 60], [fx + 120, fy - 16], [fx + 70, fy + 14], [fx + 20, fy + 30, 1], [fx - 10, fy + 14], [fx - 50, fy + 44, 1], [fx - 74, fy + 22], [fx - 122, fy + 40, 1], [fx - 116, fy], [fx - 60, fy - 40], [fx - 10, fy - 58]];
    P.fill(flip, { col: "#27232e", col2: "#08060b", grad: [fx + 80, fy - 70, fx - 60, fy + 40], hard: 0.6, ink: INK, inkW: 5, rim: "#ffc050", rimW: 9, rimDir: [0.6, -0.8] });
    for (const e of [-50, -10]) P.line([[fx + e + 40, fy - 34], [fx + e, fy + 18]], [0, 4], "#6a6274");
    P.line([[fx + 22, fy - 66], [fx + 136, fy - 54]], [18, 18], GOLD);
    if (a > 0.3) burst(P, (a - 0.3) * STEP, fx - 20, 648, 12, 420, "#ffd060", n * 7 + 1);
    for (const [x, y, s, r] of [[150, 190, 1.3, 0.7], [330, 330, 0.9, -1], [470, 130, 0.8, 2.2], [1180, 430, 1.4, 0.9], [560, 600, 1.7, -0.5]]) H.leaf(P, x + 30 * t, y + 46 * t + 8 * Math.sin(3 * t + x), s, r + t);
  });
  return { ...LOOK, bloom: 0.5, vig: 0.5 };
}
