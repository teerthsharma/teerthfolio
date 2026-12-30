// Shot 12, 15.1 to 16.1 s: the face plate slides up: a small, astonished penguin.
// A face, very close; a hiss of frost, then stillness. One blink.
import { mix } from "../painter.js";
import { outBack, ramp, smooth } from "../fx.js";
import { vader } from "./sealda-enemy.js";
import { dust, hall, LOOK, oval } from "./sealda-kit.js";

export function shot12(F, t) {
  const slide = outBack(ramp(0.18, 0.46, t)), cam = { x: 640, y: mix(232, 242, smooth(0, 1, t)), zoom: mix(2.0, 2.25, smooth(0.45, 1, t)), roll: -0.03 };
  hall(F, 15.1 + t, { foe: 0.6, hor: 600, R: 330, win: [640, 220], broke: 1, cam });
  F.cels((P) => {
    vader(P, { t, saber: false, plate: slide, breath: 1 - smooth(0.4, 0.7, t), fog: false, halo: 0.8 });
    for (const s of [-1, 1]) if (t > 0.18) P.fill(oval(640 + s * (110 + 90 * ramp(0.18, 0.7, t)), 330 - 40 * ramp(0.18, 0.7, t), 30 + 60 * ramp(0.18, 0.7, t)), { col: "#e4f2ff", a1: 0.7 * (1 - ramp(0.18, 0.8, t)), soft: 30, wob: 30 });
    if (t > 0.74 && t < 0.82) for (const x of [594, 686]) { P.fill(oval(x, 232, 32, 34), { col: "#e8e4f4" }); P.line([[x - 28, 234], [x, 244], [x + 28, 234]], [2, 6, 2], "#140f1c"); }
    dust(P, t, [0.7, 0.8, 1.4], 20, 41);
  }, cam);
  return { ...LOOK, bloom: 0.4, vig: 0.55 };
}
