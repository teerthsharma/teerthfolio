// 9, one huge place: he walks away from us through frames that are all green. Light: the frames. Moves: his walk, frames lighting.
import { back, city, GREEN, LOOK, rain } from "./enforcer-seal-kit.js";
import { oval } from "./enforcer-seal.js";
import { hash } from "./seal-head.js";
import { ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const VX = 640, VY = 270;
function gate(P, z, lit, t) {
  const s = 1 / z, at = (u, v) => [VX + u * s, VY + v * s, 1], w = 540, q = [at(-w, -250), at(w, -250), at(w, 400), at(-w, 400)];
  P.line([...q, q[0]], Array(5).fill(34 * s), "#06141a", { wob: 0 });
  P.line([...q, q[0]], Array(5).fill(12 * s), GREEN, { a1: 0.25 + 0.75 * lit, wob: 0 });
  P.line([...q, q[0]], Array(5).fill(60 * s), GREEN, { a1: 0.16 * lit, add: 1, soft: 30 * s, wob: 0 });
  for (let i = 0; i < 9; i++) P.line([at(-w + 40 + i * 26, -290), at(-w + 52 + i * 26, -290)], [6 * s, 6 * s], GREEN, { a1: lit, wob: 0 });
  P.line([at(w - 130, -300), at(w - 100, -275), at(w - 50, -330)], [14 * s, 14 * s, 6 * s], GREEN, { a1: lit, wob: 0 });
}

export function shot9(F, t) {
  const walk = smooth(-0.3, 2.3, t), step = twos(t) * 1.7, bob = Math.abs(Math.sin(step * Math.PI));
  const k = mix(1.0, 0.6, walk), x0 = 640 + 14 * Math.sin(step * Math.PI), y0 = mix(420, 372, walk) - 14 * bob * k, z = mix(1.25, 2.4, walk);
  city(F, t, { win: [1150, 120] });
  const lit = (i) => smooth(0.05 + 0.22 * i, 0.25 + 0.22 * i, t);
  F.cels((P) => {
    P.fill([[-80, 520, 1], [1360, 520, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#04181a", col2: "#010608", grad: [640, 520, 640, 720], hard: 0.1, a1: 0.85 });
    for (let i = 0; i < 40; i++) { const y = 530 + 190 * hash(i + 2), x = VX + (hash(i + 5) - 0.5) * (y - VY) * 3, w = 20 + 70 * hash(i + 7); P.line([[x - w, y], [x + w, y]], [0, 3, 0], GREEN, { a1: 0.28, add: 0.6, wob: 0 }); }
    P.fill(oval(VX, VY + 40, 200, 150), { col: [0.1, 0.5, 0.3], add: 1, soft: 150, wob: 0 });
    for (let i = 6; i >= 0; i--) { const gz = 1.1 + i * 0.72; if (gz >= z) gate(P, gz, lit(i), t); }
  });
  F.cels((P) => P.with((x, y) => [x0 + (x - 640) * k, y0 + (y - 420) * k, k], () => back(P, { t, rim: GREEN })));
  F.cels((P) => { for (let i = 6; i >= 0; i--) { const gz = 1.1 + i * 0.72; if (gz < z) gate(P, gz * (1 - 0.12 * ramp(0, 2, t)), lit(i), t); } });
  F.cels((P) => rain(P, t, 70, 0.35, { seed: 13 }));
  return { ...LOOK };
}
