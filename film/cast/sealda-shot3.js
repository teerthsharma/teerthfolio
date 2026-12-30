// Shot 3, 4 to 5.2 s: far below his chin, two ears. The one full view of the hero, to show how tiny he is.
// One huge place: the enemy fills the frame, the camera tilts down to the ears, then to all of him. Red above, green below.
import { mix } from "../painter.js";
import { ramp, smooth, twos } from "../fx.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { dust, hall, LOOK, oval, place } from "./sealda-kit.js";

export function shot3(F, t) {
  const tilt = smooth(0.25, 0.85, t), cam = { x: 640, y: mix(256, 372, tilt), zoom: mix(1.12, 1.02, tilt), roll: 0.015 };
  hall(F, 4 + t, { foe: 0.8, hor: 590, R: 430, win: [640, 210], cam });
  F.cels((P) => P.with(place(640, 118, 1.3, 640, 300), () => vader(P, { t, saber: 1, feet: true })), cam);
  F.cels((P) => {
    P.fill(oval(640, 655, 150, 26), { col: "#000000", a1: 0.7, soft: 14 });
    P.fill(oval(640, 590, 190, 130), { col: [0.07, 0.34, 0.14], add: 1, soft: 110, wob: 0 });
    P.with(place(640, 660, 0.46, 602, 716), () => bust(P, { t: twos(t), shut: true, saber: false, droop: 34 * (1 - ramp(0.7, 1.0, t)) }, turn({ yaw: 0.05, pitch: 0.1 })));
    dust(P, t, [0.5, 0.9, 0.8], 34, 7);
  }, cam);
  return { ...LOOK, bloom: 0.55 };
}
