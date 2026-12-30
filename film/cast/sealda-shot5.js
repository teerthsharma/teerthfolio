// Shot 5, 7.2 to 8.1 s: the stick is let go; the green blade snaps on; he is gone before the stick lands.
// Hands twice (the flipper leaving the knot, the flipper on the hilt), then the empty floor. The blade lights the last two.
import { mix } from "../painter.js";
import { burst, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { bust, stick } from "./sealda.js";
import { dust, hall, LOOK, oval, spun } from "./sealda-kit.js";

const PAW = [[800, 342], [812, 314], [846, 306], [872, 320], [880, 346], [862, 368], [824, 372], [786, 396], [700, 452], [672, 410], [752, 362]];
function paw(P) {
  P.fill(PAW, { col: "#93a468", col2: "#2b3b2a", grad: [850, 320, 700, 430], hard: 0.55, jag: 8, tex: 0.3, ink: INK, inkW: 5, rim: "#b6ffb0", rimW: 9, rimDir: [-0.5, 0.85] });
  for (const y of [324, 340, 356]) P.line([[846, y - 3], [866, y], [880, y + 6]], [0, 4, 0], INK);
}
export function shot5(F, t) {
  const open = smooth(0.06, 0.24, t), fall = inCubic(ramp(0.12, 0.82, t));
  if (t < 0.34) {
    const cam = { x: 814, y: 340, zoom: mix(2.5, 2.3, t / 0.34), roll: -0.04 };
    hall(F, 7.2 + t, { hor: 440, R: 300, win: [780, 290], cam });
    F.cels((P) => { P.with(spun(840, 716, 1, 1.3 * fall, 840, 716), () => stick(P)); P.with((x, y) => [x - 150 * open, y + 66 * open], () => paw(P)); dust(P, t, [0.6, 1.4, 0.8], 24, 11); }, cam);
    return { ...LOOK, bloom: 0.45, vig: 0.55 };
  }
  if (t < 0.56) {
    const a = t - 0.34, go = inCubic(ramp(0.45, 0.56, t)), cam = { x: 372, y: 596, zoom: mix(2.55, 2.3, outCubic(a / 0.2)), roll: 0.06 };
    hall(F, 7.2 + t, { hor: 560, R: 300, win: [420, 480], cam });
    F.cels((P) => P.with((x, y) => [x + 330 * go, y - 420 * go], () => bust(P, { t: twos(t), open: 0.5, stick: false, arm: false })), cam);
    return { ...LOOK, bloom: 0.75, flash: 0.6 * Math.max(0, 1 - a * 9), flashC: [0.6, 1, 0.65], zoomBlur: 0.12 * go, zoomAt: [0.7, 0.7] };
  }
  const gone = ramp(0.56, 0.74, t), cam = { x: 690, y: 500, zoom: mix(1.42, 1.34, smooth(0.56, 0.9, t)), roll: 0.03 };
  hall(F, 7.2 + t, { hor: 520, R: 330, win: [640, 290], cam });
  F.cels((P) => {
    if (gone < 1) P.line([[380, 640], [mix(380, 800, gone), mix(640, 300, gone)], [mix(380, 1300, outCubic(gone)), mix(640, -40, outCubic(gone))]], [0, 30 * (1 - gone), 4 * (1 - gone)], [0.45, 2.1, 0.7], { wob: 0 });
    P.fill(oval(600, 712, 90, 16), { col: "#000000", a1: 0.6, soft: 12 });
    P.with(spun(600, 712, 1, 1.45 * fall, 840, 716), () => stick(P));
    if (t > 0.8) { burst(P, t - 0.8, 960, 700, 14, 240, "#c9a56c", 4); P.fill(oval(930, 712, 200 * ramp(0.8, 0.9, t), 24), { col: "#8a7a68", a1: 0.4, soft: 18 }); }
    dust(P, t, [0.6, 1.4, 0.8], 30, 11);
  }, cam);
  return { ...LOOK, bloom: 0.55 };
}
