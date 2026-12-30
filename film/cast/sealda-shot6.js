// Shot 6, 8.1 to 9.4 s: blades locked. Two faces, each lit by the other's blade; sparks across the grille.
// Faces: his eyes left, the grille right, the cross between them. Everything trembles.
import { mix } from "../painter.js";
import { smooth, twos } from "../fx.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { beam, GREEN, hall, hilt, LOOK, oval, place, RED, sparks } from "./sealda-kit.js";

export function shot6(F, t) {
  const push = smooth(0, 1.3, t), shudder = 5 * Math.sin(t * 57), cam = { x: 648, y: mix(360, 340, push), zoom: mix(1.04, 1.18, push), roll: -0.05 + 0.02 * push };
  hall(F, 8.1 + t, { foe: 0.55, hor: 560, R: 420, win: [656, 320], cam });
  F.cels((P) => P.with(place(972 - 14 * push, 262, 1.4, 640, 230), () => vader(P, { t, saber: false, fog: false, halo: 0.5, breath: 0.6 })), cam);
  F.cels((P) => P.fill(oval(850, 340, 110, 170), { col: [0.03, 0.4, 0.1], add: 1, soft: 90, wob: 0 }), cam);
  F.cels((P) => {
    P.with(place(318 + 14 * push, 452, 1.12, 602, 440), () => bust(P, { t: twos(t), open: 0.3, saber: false, stick: false, arm: false }, turn({ yaw: 0.4, pitch: 0.04, roll: 0.06 })));
    P.fill(oval(432, 410, 80, 150), { col: [0.55, 0.03, 0.02], add: 1, soft: 70, wob: 0 });
  }, cam);
  F.cels((P) => {
    const x = 656 + shudder, y = 320 - shudder * 0.6;
    beam(P, [262, 700], [2 * x - 262 + 40, 2 * y - 700 + 30], GREEN, 26);
    beam(P, [1096, 690], [2 * x - 1096, 2 * y - 690], RED, 30);
    hilt(P, [262, 700], -0.77, 1.3); hilt(P, [1096, 690], -2.42, 1.3);
    sparks(P, t, x, y, 0.8 + 0.25 * Math.sin(t * 23));
  }, cam);
  return { ...LOOK, bloom: 0.55, flash: 0.45 * Math.max(0, 1 - t * 9), zoomBlur: 0.06 * Math.exp(-t * 9) };
}
