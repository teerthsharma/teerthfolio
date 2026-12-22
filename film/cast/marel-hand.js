// Marel's fore flipper close up: it opens, and the two weights she kept in it lie on its pad and lift a little into their own light.
import { mix } from "../painter.js";
import { weight } from "./marel-balance.js";
import { hash } from "./seal-head.js";

const INK = "#1c1418";
const PELT = { col: "#827d81", shade: "#575159", ink: INK, inkW: 6, rim: "#ffdc8a", rimW: 13, rimDir: [0.1, -1], tex: 0.35 };

// open 0 curled .. 1 flat open
export function palm(P, { open = 1 } = {}) {
  const k = (a, b, c) => [mix(a[0], b[0], open), mix(a[1], b[1], open), c ?? 0];
  // the thumb: one rounded lobe off the far side
  P.fill([[450, 540], [500, 462], k([560, 420], [548, 392]), k([610, 424], [612, 394]), k([612, 462], [640, 436]), [610, 510], [560, 560]], PELT);
  // the mitten: one smooth paddle, its end in four shallow scallops
  const q = [[380, 540], [470, 490], [600, 472], k([740, 440], [780, 462]), k([820, 436], [912, 468]), k([868, 446], [972, 492]), k([866, 482, 1], [968, 520, 1]), k([900, 494], [1006, 546]), k([890, 532, 1], [978, 576, 1]), k([904, 556], [990, 606]), k([868, 578, 1], [938, 624, 1]), k([856, 610], [916, 650]), k([800, 626], [850, 660]), [720, 650], [580, 668], [420, 690]];
  P.fill(q, PELT);
  P.fill([[570, 530], [660, 496], [790, 492], [890, 520], [900, 566], [810, 604], [680, 614], [590, 584]], { clip: q, col: "#9a9396" });
  P.fill([[400, 640], [640, 626], [820, 604], [960, 600], [860, 700], [412, 710]], { clip: q, col: "#575159" });
  // the webs: short lines in from each notch
  for (const [a, b] of [[k([866, 482], [968, 520]), [800, 506]], [k([890, 532], [978, 576]), [818, 546]], [k([868, 578], [938, 624]), [800, 580]]]) P.line([a, [mix(a[0], b[0], 0.55), mix(a[1], b[1], 0.55) - 3], b], [7, 4, 0], INK);
  P.line([[520, 556], [590, 540], [640, 500]], [0, 5, 0], INK, { a1: 0.8 });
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
