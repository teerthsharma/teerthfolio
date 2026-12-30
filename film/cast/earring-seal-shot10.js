// Shot 10, the hand: the blade goes home; click. Light: the moon along the guard. Moves: the blade into the sheath, one ring at the click.
import { outCubic, ramp, smooth } from "../fx.js";
import { oval } from "./hero-kit.js";
import { checked, grip, INK, katana, MOON } from "./earring-seal.js";
import { night, POST, snow } from "./earring-seal-kit.js";

export const CLICK = 0.36;
const MOUTH = [596, 414], ANG = -1.98, K = 1.75, DIR = [Math.sin(ANG), -Math.cos(ANG)];
const along = (d, v = 0) => [MOUTH[0] + DIR[0] * d - DIR[1] * v, MOUTH[1] + DIR[1] * d + DIR[0] * v];

export function shot10(F, t) {
  const home = 1 - (ramp(0.02, CLICK, t) ** 0.6), a = t - CLICK, cam = { x: 640, y: 360, zoom: 1.02 + 0.05 * smooth(0, 0.7, t) };
  night(F, t, [360, 150, 230], { gap: [200, 1100] });
  F.cels((P) => checked(P, [[752, 300], [838, 232], [980, 160], [1180, 40], [1380, -60], [1380, 640], [1180, 560], [960, 470], [830, 450], [760, 410]], { s: 76, a: -0.42, ox: 900, oy: 200, fold: [[[860, 300], [1040, 280], [1280, 180]], [[880, 410], [1080, 420], [1300, 470]]], night: 0.3, rim: MOON, rimDir: [-0.8, -0.5] }), cam);
  F.cels((P) => {
    // the pommel: at the click the guard sits on the sheath's mouth
    const back = 162 * K + 360 * home, [px, py] = along(-back);
    P.with((x, y) => [px + (x - px) * K, py + (y - py) * K, K], () => {
      katana(P, px, py, ANG, 300, { glint: 0.2 + home });
      const u = 78; grip(P, px + Math.sin(ANG) * u, py - Math.cos(ANG) * u, { ang: ANG - 0.06 + Math.PI, k: 1.0 });
    });
    const saya = [along(0, -46), along(300, -50), along(760, -44), along(760, 40), along(300, 46), along(0, 46)].map(([x, y]) => [x, y, 1]);
    P.fill(saya, { col: "#2a2438", col2: "#07060c", grad: [...along(300, -40), ...along(300, 40)], hard: 0.7, ink: INK, inkW: 8, rim: MOON, rimW: 10, rimDir: [-0.4, -0.9] });
    for (const [d, col] of [[0, "#4a3e58"], [120, "#8c1c2a"], [146, "#8c1c2a"]]) P.fill([along(d, -52), along(d + (d ? 14 : 30), -53), along(d + (d ? 14 : 30), 50), along(d, 49)].map(([x, y]) => [x, y, 1]), { col, ink: INK, inkW: 5 });
    if (a >= 0 && a < 0.3) {
      const k = outCubic(a / 0.3), [x, y] = along(0, -40);
      P.line(Array.from({ length: 33 }, (_, i) => [x + (40 + 260 * k) * Math.cos((i / 32) * 6.2832), y + (40 + 260 * k) * Math.sin((i / 32) * 6.2832)]), Array(33).fill(7 * (1 - k)), "#eaf6ff", { wob: 0 });
      for (const [rx, ry] of [[190, 7], [7, 190]]) P.fill([[x - rx * (1 - k), y, 1], [x, y - ry * (1 - k), 1], [x + rx * (1 - k), y, 1], [x, y + ry * (1 - k), 1]], { col: [2.4, 2.5, 2.8], wob: 0 });
      P.fill(oval(x, y, 90), { col: [0.5, 0.7, 1.1], add: 1, soft: 90, a1: 1 - k, wob: 0 });
    }
  }, cam);
  snow(F, t * 0.45, { n: 50, near: 4, seed: 31 });
  return { ...POST, vig: 0.52, zoomBlur: 0.05 * Math.max(0, 1 - Math.abs(a) * 12) };
}
