// 6: one flipper, huge, thrust straight down over the rail into the dark. Light: from far below, on its underside. It stops and holds.
import { outBack, ramp, smooth, twos } from "../fx.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import { at, LOOK, updraft, vortex } from "./voyage-kit.js";

const FUR = { col: "#c6c7d0", col2: "#565a70", hard: 0.6, ink: "#141026", inkW: 10, tex: 0.22, rim: "#8fe4ff", rimW: 20, rimDir: [0.2, 1] };
function pointing(P) {
  // a seal's fore flipper: thick wrist, one round mitten, five short claws along its lower edge
  const red = [[636, -200, 1], [1080, -200, 1], [940, 60], [860, 150, 1], [790, 112], [714, 146, 1], [690, 60]];
  const paddle = [[716, 90, 1], [852, 90, 1], [846, 200], [868, 300], [850, 420], [792, 530], [700, 626], [628, 668], [578, 650], [574, 602], [530, 610], [512, 564], [522, 524], [482, 510], [486, 452], [524, 372], [604, 290], [690, 206]];
  P.fill(paddle, { ...FUR, grad: [840, 200, 520, 520], inkW: 12 });
  P.fill(oval(640, 500, 74, 110, 24), { clip: paddle, col: "#dcdde6", a1: 0.35, soft: 30 });
  for (const [a, b, c] of [[[768, 260], [700, 420], [600, 630]], [[718, 270], [626, 400], [524, 560]], [[680, 260], [590, 340], [498, 476]]]) P.line([a, b, c], [0, 9, 6], "#4a4e62", { clip: paddle });
  for (const [x, y, dx, dy] of [[634, 660, -8, 40], [574, 632, -22, 34], [518, 582, -32, 26], [488, 496, -38, 18]]) P.fill([[x - 12, y - 10], [x + dx, y + dy, 1], [x + 14, y + 4]], { col: "#f4ecdc", ink: "#141026", inkW: 6 });
  P.fill(red, { col: "#f0402e", col2: "#8c1418", grad: [760, -60, 800, 130], hard: 0.6, ink: "#141026", inkW: 10 });
}
export function shot6(F, t) {
  const d = twos(t), go = outBack(ramp(0.02, 0.22, t)), k = smooth(0.2, 0.75, t);
  const cam = { x: 640, y: 360 + 26 * k, zoom: 1.0 + 0.1 * k, roll: 0.06 - 0.04 * go };
  vortex(F, t, { x: 560, y: 720, flat: 2.0, lum: 0.62, above: "#070a26", dark: 1 });
  F.cels((P) => { P.fill(oval(592, 700, 200, 90), { col: [0.3, 0.8, 1.4], add: 1, soft: 90, a1: 0.7, wob: 0 }); }, cam);
  F.cels((P) => P.with((x, y) => [x + 70 * (1 - go), y - 420 * (1 - go)], () => at(P, { x: 640, y: 370 }, () => pointing(P), 640, 340)), cam);
  F.cels((P) => {
    P.line([[-80, 650], [280, 610], [520, 700]], [44, 44, 44], "#141026"); P.line([[-80, 646], [280, 606], [520, 696]], [30, 30, 30], "#b8743a");
    if (go > 0 && t < 0.2) for (const x of [480, 560, 700, 790]) P.line([[x + 60, -60], [x, 260]], [0, 16], "#ffffff", { a1: 0.8, wob: 0 });
    updraft(P, t * 0.5, { n: 18, k: 0.7, seed: 90 });
  });
  return { ...LOOK, vig: 0.4, bloom: 0.45, zoomBlur: 0.08 * Math.exp(-Math.max(0, t - 0.22) * 14) * (t > 0.1 ? 1 : 0), zoomAt: [0.46, 0.25] };
}
