// Shot 9, the sun in the open palm (hand). Light: the small sun, only where it is turned. Moving: the beam sweeps, the graph wakes.
import { finger } from "./hero-kit.js";
import { outBack, ramp, smooth, hash } from "../fx.js";
import { mix } from "../painter.js";
import { fillAll, leaf, lib, LOOK, motes } from "./noon-seal-kit.js";
import { INK, ring, sun } from "./noon-seal.js";

const HAND = { col: "#bdb4ba", col2: "#4a3e5e", hard: 0.7, jag: 10, tex: 0.2, ink: INK, inkW: 7 };
const NODES = Array.from({ length: 40 }, (_, i) => [90 + 275 * (i % 5) + 190 * (hash(i + 301) - 0.3), 40 + 66 * Math.floor(i / 5) + 70 * (hash(i + 302) - 0.5)]);
const EDGES = NODES.flatMap((p, i) => NODES.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 2).map(([, j]) => [i, j]));
const SUNAT = [640, 318];

export function shot9(F, t) {
  const turn = mix(-2.95, -0.25, smooth(0.08, 0.95, t)), shut = smooth(0.9, 1.16, t);
  const cam = { x: 640, y: 372, zoom: mix(1.0, 1.1, t / 1.2) + 0.12 * shut };
  const lit = ([x, y]) => (1 - shut) * Math.max(0, 1 - Math.abs(Math.atan2(y - SUNAT[1], x - SUNAT[0]) - turn) / 0.42);
  lib(F, t, { light: [SUNAT[0] + 260 * Math.cos(turn), SUNAT[1] + 260 * Math.sin(turn)], k: 0.34 * (1 - shut), cam });
  F.cels((P) => {
    fillAll(P, "#08051c", 0.5);
    P.fill([[...SUNAT, 1], [SUNAT[0] + 1100 * Math.cos(turn - 0.3), SUNAT[1] + 1100 * Math.sin(turn - 0.3), 1], [SUNAT[0] + 1100 * Math.cos(turn + 0.3), SUNAT[1] + 1100 * Math.sin(turn + 0.3), 1]], { col: [0.34, 0.22, 0.06], add: 1, soft: 46, a1: 1 - shut, wob: 0 });
    for (const [i, j] of EDGES) {
      const k = Math.min(lit(NODES[i]), lit(NODES[j]));
      if (k > 0.05) P.line([NODES[i], NODES[j]], [9 * k, 9 * k], [0.4, 0.24, 0.05], { add: 1, soft: 8 });
      P.line([NODES[i], NODES[j]], [4 + 2 * k, 4 + 2 * k], k > 0.05 ? [0.5 + 1.8 * k, 0.45 + 1.2 * k, 0.6 - 0.2 * k] : "#6a68c0");
    }
    NODES.forEach(([x, y], i) => { const k = lit([x, y]); leaf(P, x, y, 42 + 18 * hash(i) + 20 * k, 0.5 * Math.sin(i * 3 + t), 0.14 + 0.86 * k, { tilt: 0.9 }); P.fill(ring(x, y, 8 + 4 * k), { col: k > 0.05 ? [2.4, 1.8, 0.8] : "#a8a4f0", ink: INK, inkW: 3 }); });
  }, cam);
  F.cels((P) => {
    P.light = [0.2, -0.9];
    const rim = { rim: "#ffd060", rimW: 16, rimDir: [0, -1] }, curl = (p) => (p[1] < 500 ? [mix(p[0], 640, shut * 0.8), mix(p[1], 420, shut * 0.75)] : p);
    P.fill([[520, 600], [760, 590], [930, 860], [560, 880]], { ...HAND, col: "#b9b0b4", col2: "#2c2446" });
    finger(P, [[660, 540], [720, 420], [748, 330]].map(curl), [54, 40, 24], { ...HAND, ...rim });
    P.fill([[462, 520], [540, 478], [740, 478], [822, 520], [800, 610], [640, 650], [484, 606]], { ...HAND, ...rim, grad: [560, 500, 720, 630] });
    for (const q of [[[500, 556], [404, 494], [396, 372]], [[780, 556], [878, 494], [884, 372]]]) finger(P, q.map(curl), [60, 46, 28], { ...HAND, ...rim });
    for (const q of [[[396, 372], [392, 340]], [[884, 372], [888, 340]], [[748, 330], [756, 300]]]) P.line(q.map(curl), [22, 0], "#241c34");
    P.line([[540, 560], [640, 582], [744, 558]], [0, 8, 0], INK, { a1: 0.6 });
    P.fill(ring(640, 520, 150, 36), { col: [0.7, 0.45, 0.1], add: 1, soft: 40, a1: 1 - shut, wob: 0 });
    sun(P, SUNAT[0], SUNAT[1] + 40 * shut, 1.05 * outBack(ramp(0, 0.22, t)) * (1 - 0.9 * shut), t);
    motes(P, t, 30);
  }, cam);
  return { ...LOOK, bloom: 0.5, knee: 0.95, vig: 0.5, zoomBlur: 0.08 * shut };
}
