// 6, the prop: the gun unfolds plate over plate, pushed into its muzzle. Light: the cold core, red spill from the screen at the right.
import { city, LOOK, rain, RED } from "./enforcer-seal-kit.js";
import { gun, oval, TEAL } from "./enforcer-seal.js";
import { INK } from "./instinct-seal.js";
import { outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const CLACKS = [0.18, 0.42, 0.66, 0.9];
export const HITS = CLACKS.map((t, i) => [t, 6 + 3 * i, 0.08]);
export function shot6(F, t) {
  const open = CLACKS.reduce((v, at) => v + 0.25 * outBack(ramp(at, at + 0.14, t)), 0), push = smooth(0.6, 1.6, t);
  const cam = { x: mix(640, 648, push), y: mix(380, 200, push), zoom: mix(0.95, 1.75, push), roll: mix(-0.16, -0.05, push) };
  city(F, t, { win: [150, 140], cam: { zoom: 1.7, x: 760 } });
  F.cels((P) => P.fill(oval(1300, 360, 420, 500), { col: RED, add: 1, soft: 300, a1: 0.2, wob: 0 }));
  F.cels((P) => {
    // the outer plates, each thrown a step further on its clack
    for (const m of [-1, 1]) for (let i = 3; i >= 0; i--) {
      const u = outBack(ramp(CLACKS[i], CLACKS[i] + 0.14, t)), x = 640 + m * (90 + (30 + 34 * i) * u), y = 120 + 92 * i - 30 * u;
      P.fill([[x - m * 40, y - 20, 1], [x + m * 34, y - 44, 1], [x + m * 56, y - 20, 1], [x + m * 52, y + 70, 1], [x - m * 40, y + 88, 1]], { col: "#3a4658", col2: "#0a0e18", grad: [x - 60, y - 30, x + 60, y + 60], hard: 0.6, ink: INK, inkW: 6, tex: 0.25 });
      P.line([[x - m * 30, y - 16], [x + m * 34, y - 34], [x + m * 46, y - 18]], [3, 5, 3], TEAL, { a1: 0.9 });
    }
    gun(P, 640, 470, { t: twos(t), s: 1.75, open: Math.min(1.1, open), big: false, ring: 1 });
    const charge = smooth(0.9, 1.6, t);
    P.fill(oval(640, 110, 40 + 60 * charge), { col: [0.6, 2, 1.8], add: 1, soft: 30 + 50 * charge, a1: charge, wob: 0 });
    for (let i = 0; i < 22 * charge; i++) { const a = i * 2.4, r = 70 + 190 * (1 - ((t * 1.8 + i * 0.13) % 1)); P.line([[640 + r * Math.cos(a), 110 + r * Math.sin(a)], [640 + (r + 34) * Math.cos(a), 110 + (r + 34) * Math.sin(a)]], [4, 0], "#d8fffa", { wob: 0 }); }
  }, cam);
  F.cels((P) => rain(P, t, 34, 0.45, { seed: 9 }));
  return { ...LOOK, bloom: 0.5 + 0.3 * push };
}
