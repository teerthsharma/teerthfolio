// Shot 1, one huge place: the coast in the plate's own sun. A wave runs up past the pup, stands up as a ribbon, wraps it, and it is him.
import { burst, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { lens, oval } from "./hero-kit.js";
import { bust, head } from "./earring-seal.js";
import { placed, POST, PUP, ribbon, WATER } from "./earring-seal-kit.js";

const COIL = [[980, 770], [860, 640], [690, 626], [548, 588], [552, 510], [660, 462], [768, 500], [752, 584], [648, 622], [556, 566], [572, 478], [664, 430], [742, 446]];

// the sea's edge: a sheet of water up from the bottom of the frame to y, foam along its lip
export function shore(P, y, t, a1 = 1) {
  const lip = Array.from({ length: 17 }, (_, i) => { const x = -80 + i * 90; return [x, y + 16 * Math.sin(i * 1.7 + t * 4) + 70 * ((x - 652) / 700) ** 2]; });
  P.fill([...lip, [1360, 900], [-80, 900]], { col: "#5fd0d8", col2: "#1560a0", grad: [640, y, 640, y + 220], hard: 0.35, a1: 0.82 * a1 });
  P.line(lip, lip.map(() => 14), "#f4fcff", { a1 });
  P.line(lip.map(([a, b]) => [a + 30, b + 34]), lip.map((_, i) => (i % 3 ? 7 : 0)), "#c8f0ff", { a1: 0.85 * a1 });
  for (let i = 1; i < 16; i += 2) { const [x, b] = lip[i]; P.fill([[x - 30, b + 4], [x - 8, b - 16], [x + 16, b - 22], [x + 30, b - 8, 1], [x + 12, b - 9], [x + 8, b + 2]], { col: "#f4fcff", ink: "#0b1a48", inkW: 2, a1 }); }
}

export function shot1(F, t) {
  const push = smooth(0.2, 1.7, t), cam = lens(PUP, push, 2.3), turned = t >= 1.45;
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  const rise = outCubic(ramp(0.2, 0.9, t));
  if (t > 0.2) F.cels((P) => {
    shore(P, mix(790, 568, rise), t);
    const up = ramp(0.7, 1.4, t);
    if (up > 0) ribbon(P, COIL, 20 + 14 * up, t, { to: up, ink: 0.45, claw: 0.55 });
  }, cam);
  if (turned) {
    const grow = outBack(ramp(1.45, 1.75, t));
    F.cels((P) => {
      P.fill(oval(PUP[0], PUP[1] - 6, 96, 96), { col: [0.25, 0.6, 1.1], add: 1, soft: 70, a1: 0.7 });
      P.fill(oval(PUP[0], PUP[1], 74, 80), { col: "#0d2350", col2: "#2274cc", grad: [PUP[0], PUP[1] - 80, PUP[0], PUP[1] + 70], hard: 0.3, ink: WATER.edge, inkW: 4 });
      placed(P, { x: PUP[0], y: PUP[1] - 4 - 8 * grow, s: 0.2 + 0.05 * grow }, (D) => { bust(D, {}); head(D, { t, open: 0.5, yaw: 0.1 }); });
      ribbon(P, [[540, 560], [600, 628], [720, 632], [776, 560], [770, 480]], 24, t, { ink: 0.45, claw: 0.55, seed: 3 });
      burst(P, t - 1.45, PUP[0], PUP[1], 40, 300, "#f4fcff", 4);
    }, cam);
  }
  const wipe = inCubic(ramp(1.85, 2.2, t));
  if (wipe > 0) F.cels((P) => ribbon(P, [[-260, 940], [220, 660], [560, 520], [760, 250], [1180, 80], [1600, -160]], 40 + 640 * wipe, t, { to: Math.min(1, 0.45 + wipe), claw: 1.6 }));
  const look = smooth(0.2, 1.0, t);
  return { ...POST, bloom: 0.3 * look, vig: 0.3 * look, grain: 0.02 * look, fringe: 0.002 * look, sat: 1 + 0.06 * look, bars: POST.bars * smooth(0.5, 1.0, t), flash: Math.max(0, 0.75 * (1 - Math.abs(t - 1.45) * 11)), flashC: [0.8, 0.93, 1], knee: 1.05 };
}
