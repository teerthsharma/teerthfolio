// Shot 7, 9.4 to 10.5 s: from above. The small shape spins over a slow red arc; each blow leaves a colour that runs outward.
// One huge place: the floor of hexagons fills the frame, four colours and no two that touch alike.
import { mix } from "../painter.js";
import { burst, smooth, twos } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { bust } from "./sealda.js";
import { beam, dust, GREEN, hall, LOOK, oval, RED, spun } from "./sealda-kit.js";

const BLOWS = [[9.6, 364, 480, "#ffc83c"], [9.9, 892, 204, "#35e0c8"], [10.2, 664, 324, "#ff4a7a"]];
function crown(P, a) {
  const at = (r, q) => [640 + r * Math.cos(a + q), 500 + r * 0.9 * Math.sin(a + q)];
  P.fill([at(70, 1.4), at(230, 2.1), at(270, 2.75), at(215, Math.PI), at(270, -2.75), at(230, -2.1), at(70, -1.4)], { col: "#1c1626", col2: "#05040a", grad: [...at(80, 0), ...at(230, Math.PI)], hard: 0.5, ink: INK, inkW: 6, rim: "#ff3a2e", rimW: 9 });
  P.fill(Array.from({ length: 22 }, (_, i) => at(i === 0 ? 140 : 104, (i / 22) * 6.2832)), { col: "#4a4260", col2: "#0a0812", grad: [580, 440, 700, 570], hard: 0.45, ink: INK, inkW: 7, rim: "#ff3a2e", rimW: 14, rimDir: [Math.cos(a), Math.sin(a)] });
  P.line([at(-92, 0), at(132, 0)], [3, 9], "#8a7c98");
  P.line([at(74, -2.3), at(84, -1.6), at(80, -0.95)], [0, 16, 0], [1.5, 1.4, 1.6]);
  P.line([at(70, -0.9), at(84, -0.3)], [0, 14, 0], [1.6, 0.9, 0.85]);
  for (const q of [-0.34, 0.34]) { P.fill(oval(...at(116, q), 17, 17, 12), { col: "#0b0d22", ink: "#4a4252", inkW: 6 }); P.fill(oval(...at(120, q), 5, 5, 8), { col: [3, 0.5, 0.35], wob: 0 }); }
}
export function shot7(F, t) {
  const u = smooth(0, 1.1, t), cam = { x: 640, y: 360, zoom: mix(0.94, 1.06, u), roll: mix(-0.09, 0.07, u) };
  hall(F, 9.4 + t, { top: true, cam });
  F.cels((P) => {
    const a = mix(2.6, 5.3, u), arc = Array.from({ length: 22 }, (_, i) => { const q = a - 2.7 + (2.7 * i) / 21; return [640 + 330 * Math.cos(q), 500 + 290 * Math.sin(q)]; });
    P.line(arc, [0, 120], [0.6, 0.02, 0.01], { add: 1, soft: 50, a1: 0.85, wob: 0 });
    P.line(arc, [0, 34], [2.2, 0.12, 0.08], { add: 0.4, wob: 0 });
    crown(P, a);
    beam(P, [640 + 100 * Math.cos(a), 500 + 90 * Math.sin(a)], [640 + 440 * Math.cos(a), 500 + 390 * Math.sin(a)], RED, 24);
    for (const [at, x, y, col] of BLOWS) { const age = 9.4 + t - at; if (age >= 0) { burst(P, age, x, y, 22, 420, col, x); if (age < 0.12) P.fill(oval(x, y, 44, 44), { col: [3, 2.8, 2], add: 1, soft: 30, wob: 0 }); } }
    const x = mix(300, 940, u), y = 520 - 200 * Math.sin(u * Math.PI) - 100 * u, spin = t * 17;
    P.fill(oval(x + 40, y + 130, 80, 30), { col: "#000000", a1: 0.55, soft: 20 });
    P.line(Array.from({ length: 16 }, (_, i) => { const q = spin - 4.4 + (4.4 * i) / 15; return [x + 140 * Math.cos(q), y + 130 * Math.sin(q)]; }), [0, 36], GREEN, { wob: 0 });
    P.with(spun(x, y, 0.56, spin, 602, 440), () => bust(P, { t: twos(t), saber: false, stick: false, arm: false }));
    beam(P, [x + 66 * Math.cos(spin), y + 62 * Math.sin(spin)], [x + 190 * Math.cos(spin), y + 180 * Math.sin(spin)], GREEN, 13);
    dust(P, t, [0.7, 0.8, 1.2], 30, 17);
  }, cam);
  return { ...LOOK, bloom: 0.6, vig: 0.5 };
}
