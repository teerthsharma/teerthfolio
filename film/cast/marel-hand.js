// Marel's fore flipper close up: it opens, and the two weights she kept in it lie on its pad and lift a little into their own light.
import { mix } from "../painter.js";
import { clamp } from "../fx.js";
import { weight } from "./marel-balance.js";
import { hash } from "./seal-head.js";

const INK = "#1c1418";
const PELT = { col: "#827d81", shade: "#575159", ink: INK, inkW: 6, rim: "#ffdc8a", rimW: 13, rimDir: [0.1, -1], tex: 0.35 };

// open 0 curled .. 1 flat open
export function palm(P, { open = 1 } = {}) {
  // one mitten of a paw: the toes are shallow notches in its far edge, and curled they come up into a cup
  const k = (x, y, c = 0) => [x - 150 * (1 - open) * clamp((x - 740) / 240), y - 80 * (1 - open) * clamp((x - 700) / 280), c];
  const q = [[380, 540], [470, 488], [590, 470], [720, 478], [830, 468], k(900, 458), k(950, 476), k(928, 505, 1), k(994, 514), k(1000, 540), k(962, 556, 1), k(996, 578), k(978, 610), k(938, 604, 1), k(950, 634), k(910, 658), [820, 672], [700, 710], [560, 728], [430, 712]];
  P.fill(q, PELT);
  P.fill([[540, 532], [660, 496], k(850, 494), k(930, 552), k(860, 614), [690, 632], [570, 598]], { clip: q, col: "#9a9396" });
  P.fill([[400, 650], [640, 644], k(830, 622), k(1010, 590), [1000, 740], [412, 740]], { clip: q, col: "#575159" });
  for (const [x, y, dx, dy] of [[928, 505, -74, 10], [962, 556, -82, 2], [938, 604, -74, -8]]) P.line([k(x, y), k(x + dx * 0.5, y + dy * 0.2), k(x + dx, y + dy)], [6, 4, 0], INK, { a1: 0.85 });
  for (const [x, y, a] of [[948, 477, -0.3], [999, 528, 0], [991, 594, 0.35], [946, 640, 0.7]]) {
    const [X, Y] = k(x, y), c = Math.cos(a), n = Math.sin(a), T = (u, v, e) => [X + u * c - v * n, Y + u * n + v * c, e];
    P.fill([T(-12, -9, 1), T(12, -6), T(32, 8, 1), T(8, 7), T(-12, 8, 1)], { col: "#3a2c34", ink: INK, inkW: 3, rim: "#ffdc8a", rimW: 4, rimDir: [0.1, -1] });
  }
  for (let i = 0; i < 46; i++) { const x = 430 + 440 * hash(i), y = 480 + 170 * hash(i + 40); P.line([[x, y], [x + 11, y + 2]], [0, 2.4, 0], i % 3 ? "#5f5961" : "#cfc5c3", { clip: q, a1: 0.8 }); }
  // the sleeve, lined in moss
  const sleeve = [[-260, 700, 1], [120, 600], [352, 500, 1], [446, 706, 1], [240, 800], [-100, 1040, 1]];
  P.fill(sleeve, { col: "#efe0b8", ink: INK, inkW: 6, shade: "#bc9d6c", shadeW: 90, rim: "#fff0b8", rimW: 13, rimDir: [0.1, -1], tex: 0.2 });
  for (const l of [[[-60, 760], [150, 660], [330, 620]], [[-20, 860], [180, 740], [380, 690]], [[20, 690], [180, 610], [300, 556]]]) P.line(l, [0, 7, 0], INK, { clip: sleeve });
  P.fill([[322, 492, 1], [398, 478], [492, 690, 1], [420, 726]], { col: "#587433", ink: INK, inkW: 5.5, shade: "#35491f", shadeW: 34, rim: "#c8e080", rimW: 8, rimDir: [0.2, -1] });
  for (const d of [0, 60]) P.line([[330 + d * 0.85, 496 - d * 0.1], [384 + d * 0.8, 604], [424 + d * 0.8, 718 - d * 0.4]], [9, 11, 9], "#d08a35", { ink: INK });
}

// rise 0..1: the light comes up out of the pad, and the two weights with it, barely
export function lifted(P, { t, rise }) {
  const x = 760, y = mix(470, 340, rise), ring = (r, ry = r, n = 30) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
  if (rise > 0) P.fill(ring(150 * rise + 40), { col: [1, 0.6, 0.1], add: 1, a1: 0.45, soft: 90 * rise + 20, wob: 0 });
  if (rise > 0) P.fill(ring(62 * rise + 12), { col: [2.2, 1.85, 1], add: 0.7, soft: 30, wob: 0 });
  for (const s of [-1, 1]) {
    const a = t * 2.4 + (s > 0 ? 0 : Math.PI);
    const X = x + s * (96 + 14 * rise), Y = 492 - 14 * rise + 3 * rise * Math.sin(a);
    // contact shadow on the pad, under the foot of each
    const oval = (rx, ry) => Array.from({ length: 16 }, (_, i) => [X + 12 + rx * Math.cos(i * 0.393), 548 + ry * Math.sin(i * 0.393)]);
    P.fill(oval(66, 17), { col: "#2a2028", a1: 0.8, soft: 3, wob: 0 });
    weight(P, X, Y, 52, { glow: 0.14 * rise, ink: 5.5 });
  }
}
