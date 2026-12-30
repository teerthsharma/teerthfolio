// Shot 11, 13.1 to 15.1 s: he stands behind the enemy, back turned, eyes shut. The red blade falls in two; the floor finishes.
// One huge place with a face in front: him near at the right, the tall one mid-hall, colour running to every wall.
import { mix } from "../painter.js";
import { ramp, smooth, twos } from "../fx.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { debris, dust, DROP, hall, LOOK, oval, place } from "./sealda-kit.js";

export function shot11(F, t) {
  const now = 13.1 + t, u = smooth(0, 2, t), cam = { x: mix(656, 624, u), y: mix(334, 356, u), zoom: mix(1.1, 1.0, u), roll: 0.02 };
  hall(F, now, { foe: 0.15, hor: 330, R: 260, win: [400, 150], broke: 1, cam });
  F.cels((P) => debris(P, now, { from: [180, 160], k: 0.9 }), cam);
  F.cels((P) => P.with(place(380, 232, 0.6, 640, 330), () => vader(P, { t, saber: 1, cut: now >= DROP ? now - DROP : -1, halo: 0.6, feet: true, fog: false })), { ...cam, x: cam.x + 10 * u });
  F.cels((P) => {
    P.fill(oval(980, 706, 300, 46), { col: "#000000", a1: 0.65, soft: 26 });
    P.with(place(985, 462, 1.14, 602, 422), () => bust(P, { t: twos(t), shut: t < 1.3, open: mix(0.2, 0.4, ramp(1.3, 1.5, t)), stick: false, arm: false, droop: 26 * (1 - smooth(1.2, 1.5, t)) }, turn({ yaw: 0.22, pitch: 0.09, roll: 0.04 })));
    dust(P, t, [0.7, 1.4, 1.0], 36, 37);
  }, cam);
  return { ...LOOK, bloom: 0.5, flash: 0.35 * Math.max(0, 1 - Math.abs(now - DROP - 0.04) * 9), flashC: [1, 0.55, 0.3] };
}
