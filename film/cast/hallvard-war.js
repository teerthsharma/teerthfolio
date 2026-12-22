// The army Hallvard once marched in: seal raiders as cheap ink cut-outs (about 300 points each), so a whole wave fits in one frame.
// Drawn feet at (0, 0), 100 units tall, facing +x; raider() places one.
import { hash } from "./seal-head.js";

const INK = "#141022";
const circle = (x, y, r, n = 12) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.283), y + r * Math.sin((i / n) * 6.283)]);

// (x, y) the feet, h the height in sheet px, dir 1 faces right; seed picks spear, axe or sword; lean in radians, forward positive
export function raider(P, x, y, h, o = {}) {
  const { t = 0, seed = 0, dir = 1, col = "#2a2440", rim, lean = 0.12, a1 = 1 } = o, k = h / 100, r = (i) => hash(seed * 7 + i);
  const bob = 1.5 * Math.sin(t * 6 + seed * 2.1), sway = 5 * Math.sin(t * 4 + seed);
  P.with((px, py) => [x + dir * k * (px - py * Math.sin(lean)), y + k * (py + (py < -35 ? bob : 0)), k], () => {
    const S = { col, ink: INK, inkA: a1, inkW: Math.min(3, 1.2 + k * 0.5), a1, step: 12, wob: 0.6, rim, rimW: 3 * k, rimDir: [dir * 0.8, -0.6] };
    const weapon = Math.floor(r(1) * 3);
    if (weapon === 0) { P.line([[4, -20], [26, -124]], [2.6, 2.6], INK, { a1, step: 30 }); P.fill([[26, -138, 1], [31, -124], [27, -116, 1], [22, -124]], S); }
    P.fill([[-8, -74], [-22 - sway, -52], [-30 - sway * 2, -22, 1], [-20 - sway, -26], [-18 - sway, -10, 1], [-6, -34]], { ...S, col: INK });
    for (const [a, b] of [[-6, -16 - 8 * r(2)], [6, 14 + 8 * r(3)]]) P.fill([[a - 5, -40], [a + 6, -40], [b + 4, -3], [b + 9, 0, 1], [b - 4, 0, 1]], { ...S, col: INK });
    P.fill([[-12, -72], [12, -72], [15, -52], [11, -34, 1], [-13, -34, 1], [-10, -54]], S);
    // the head: round, with the muzzle forward, under a plain iron cap
    P.fill([[-9, -78], [-7, -89], [2, -94], [10, -88], [16, -82], [14, -76], [6, -71], [-5, -71]], S);
    P.fill([[-11, -83, 1], [-7, -93], [1, -99, 1], [9, -92], [13, -85, 1]], { ...S, col: "#4a4866" });
    if (weapon === 1) { P.line([[10, -48], [30, -92]], [3, 3], INK, { a1, step: 30 }); P.fill([[27, -92, 1], [40, -104], [44, -86], [31, -82, 1]], { ...S, col: "#8e93ad" }); }
    if (weapon === 2) P.fill([[16, -54, 1], [44, -96], [47, -101, 1], [46, -92], [21, -50, 1]], { ...S, col: "#a9b0c8" });
    const sx = 8 + 4 * r(4), R = 15 + 4 * r(5);
    P.fill(circle(sx, -53, R), { ...S, col: r(6) > 0.5 ? "#4d2f3c" : "#2f3550", shade: INK, shadeW: 7 * k });
    P.fill(circle(sx, -53, 4, 8), { ...S, col: "#b8873a" });
  });
}
