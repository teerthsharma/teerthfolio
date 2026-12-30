// 8, the face turned to a screen of fog: he looks, he lowers the gun, REFUSED, and nothing moves but the weather. Light: the fog, pale.
import { city, LOOK, PALE, rain } from "./enforcer-seal-kit.js";
import { bust, oval } from "./enforcer-seal.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { inCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

// a screen with a shape in it that might be anything
function fog(P, t) {
  const pane = [[770, 70, 1], [1236, 48, 1], [1222, 560, 1], [784, 540, 1]], c = { clip: pane, wob: 0 };
  P.fill(oval(1005, 300, 380, 360), { col: [0.1, 0.2, 0.22], add: 1, soft: 220, wob: 0 });
  P.fill(pane, { col: "#8fa9ae", col2: "#33484f", grad: [1000, 60, 1000, 550], hard: 0.1, ink: INK, inkW: 10 });
  P.fill([[950, 480], [925, 380], [978, 330], [946, 262], [1000, 214], [1052, 248], [1046, 318], [1100, 372], [1066, 420], [1092, 486]].map(([x, y], i) => [x + 16 * Math.sin(t * 1.3 + i), y + 9 * Math.cos(t * 1.7 + i * 2)]), { ...c, col: "#142830", a1: 0.9, soft: 16 });
  for (let i = 0; i < 16; i++) { const x = 760 + ((hash(i) * 620 + t * (14 + 40 * hash(i + 2))) % 620) - 70, y = 90 + 460 * hash(i + 5); P.fill(oval(x, y, 90 + 90 * hash(i + 3), 34 + 40 * hash(i + 4)), { ...c, col: i % 3 ? "#b9ced0" : "#5d767c", a1: 0.22, soft: 44 }); }
  P.line([...pane, pane[0]], [4, 4, 4, 4, 4], PALE, { a1: 0.8, wob: 0 });
}

export function shot8(F, t) {
  const low = inCubic(ramp(0.75, 1.15, t)), k = smooth(0, 1.7, t), cam = { x: mix(830, 815, k), y: 330, zoom: 1.22 + 0.06 * k };
  city(F, t, { win: [120, 180], cam: { zoom: 1.05 } });
  F.cels((P) => fog(P, t), { zoom: 1 + 0.03 * k });
  F.cels((P) => bust(P, { t, yaw: 0.42 * smooth(0.05, 0.35, t), pitch: -0.04, open: 1 - 0.25 * smooth(0.9, 1.3, t), look: [7 * smooth(0, 0.25, t), 0], gy: mix(356, 960, low), sight: { word: t > 0.95 ? "REFUSED" : "", col: PALE, ink: "#ffffff", h: 28, rx: 94, ry: 90 } }), cam);
  F.cels((P) => rain(P, t, 70, 0.35, { seed: 11 }));
  return { ...LOOK, sat: 0.98 };
}
