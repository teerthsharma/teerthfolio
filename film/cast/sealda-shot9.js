// Shot 9, 11.3 to 12.1 s: Sealda lifts one flipper and everything stops in the air.
// A hand: the flipper large in front, his calm face beyond it, the thrown hall hanging still. Green light; only the ring moves.
import { mix } from "../painter.js";
import { outBack, outCubic, ramp, smooth } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { debris, dust, FREEZE, hall, LOOK, oval, place } from "./sealda-kit.js";

function flipper(P) {
  const q = [[382, 820], [370, 640], [322, 520], [284, 390], [294, 292], [338, 226], [410, 196], [484, 204], [538, 250], [556, 330], [534, 424], [566, 462], [566, 500], [530, 520], [508, 528], [514, 650], [556, 820]];
  P.fill(q, { col: "#93a468", col2: "#2b3b2a", grad: [360, 320, 560, 620], hard: 0.55, jag: 10, tex: 0.35, ink: INK, inkW: 9, rim: "#b6ffb0", rimW: 26, rimDir: [-0.9, -0.3] });
  for (const l of [[[348, 232], [366, 320], [396, 430]], [[414, 206], [420, 310], [430, 440]], [[482, 216], [470, 320], [464, 430]]]) { P.line(l, [3, 6, 0], INK, { a1: 0.55 }); P.line(l.map(([x, y]) => [x - 9, y]), [0, 4, 0], "#d8e6a8", { clip: q, a1: 0.7 }); }
  for (const [x, y, dx] of [[344, 228, -8], [412, 208, 0], [480, 214, 8]]) P.line([[x, y + 14], [x + dx * 0.5, y - 4], [x + dx, y - 24]], [13, 7, 0], INK);
  P.line([[350, 480], [420, 516], [506, 494]], [0, 7, 0], INK, { a1: 0.7 });
}
export function shot9(F, t) {
  const stop = FREEZE - 11.3, held = Math.min(t, stop), up = outBack(ramp(0.02, 0.34, t)), push = smooth(stop, 0.8, t), cam = { x: 640, y: 360, zoom: mix(1.0, 1.06, push), roll: -0.04 };
  hall(F, 11.3 + held, { foe: 0.35, hor: 560, R: 390, win: [800, 290], broke: 1, cam });
  F.cels((P) => { debris(P, 11.3 + t, { from: [200, 230], k: 0.8 }); debris(P, 11.3 + t, { from: [1100, 160], k: 0.55, seed: 60 }); }, cam);
  F.cels((P) => { P.with(place(840, 404, 1.28, 602, 422), () => bust(P, { t: held, open: 0.4, saber: false, stick: false, arm: false }, turn({ yaw: -0.3, pitch: 0.02, roll: 0.03 }))); }, cam);
  F.cels((P) => {
    P.with((x, y) => [x - 20, y + 360 * (1 - up)], () => flipper(P));
    const a = t - stop;
    if (a > 0) { const R = 1100 * outCubic(a / 0.45), ring = oval(406, 360, R, R, 40); P.line([...ring, ring[0]], new Array(41).fill(22 * (1 - ramp(0, 0.45, a))), [0.6, 2.2, 0.9], { wob: 0 }); }
    dust(P, held, [0.6, 1.6, 0.8], 50, 29);
  }, cam);
  return { ...LOOK, bloom: 0.55, sat: 1.05 - 0.2 * ramp(stop, stop + 0.1, t), flash: 0.35 * Math.max(0, 1 - Math.abs(t - stop - 0.02) * 14), flashC: [0.6, 1, 0.7] };
}
