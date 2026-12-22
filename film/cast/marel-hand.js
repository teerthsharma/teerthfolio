// Marel's fore flipper close up: it opens, and the two weights she kept in it lie on its pad and lift a little into their own light.
import { mix } from "../painter.js";
import { weight } from "./marel-balance.js";
import { hash } from "./seal-head.js";

const INK = "#1c1418";
const PELT = { col: "#827d81", shade: "#575159", ink: INK, inkW: 6, rim: "#ffdc8a", rimW: 13, rimDir: [0.1, -1], tex: 0.35 };

// open 0 curled .. 1 flat open
export function palm(P, { open = 1 } = {}) {
  const k = (a, b, c) => [mix(a[0], b[0], open), mix(a[1], b[1], open), c ?? 0];
  // the far edge curls up out of the paddle as the thumb
  const thumb = [[470, 540], [514, 448], k([596, 420], [548, 366]), k([646, 432], [594, 346]), k([650, 470], [632, 376]), k([630, 500], [630, 440]), [600, 540]];
  P.fill(thumb, PELT);
  // the paddle: short, webbed, its four digits no more than blunt lobes along the end
  const q = [[400, 520], [520, 480], [660, 470], k([780, 420], [820, 456]), k([850, 388], [930, 438]), k([884, 410], [978, 456]), k([850, 446, 1], [944, 490, 1]), k([912, 436], [1018, 500]), k([928, 478], [1020, 546]), k([878, 494, 1], [962, 550, 1]), k([926, 506], [1008, 586]), k([912, 550], [980, 628]), k([866, 540, 1], [918, 606, 1]), k([878, 572], [926, 650]), k([838, 606], [872, 668]), [760, 640], [640, 662], [520, 668], [412, 686]];
  P.fill(q, PELT);
  // the pad, pale and dished, where the weights lie
  P.fill([[560, 540], [640, 494], [760, 488], [880, 508], [900, 560], [820, 606], [680, 612], [586, 590]], { clip: q, col: "#6c656c", col2: "#9a9396", grad: [700, 610, 720, 500], hard: 0.6, jag: 24, tex: 0.4, soft: 4 });
  // the underside in shadow, and a claw at the end of each digit
  P.fill([[400, 640], [640, 622], [800, 610], [930, 640], [760, 690], [412, 700]], { clip: q, col: "#4c4650", a1: 0.9, soft: 8 });
  for (const [a, b] of [[k([884, 410], [978, 456]), [30, 10]], [k([928, 478], [1020, 546]), [28, 14]], [k([912, 550], [980, 628]), [22, 22]], [k([838, 606], [872, 668]), [10, 26]]]) P.line([[a[0] - b[0] * 0.5, a[1] - b[1] * 0.5], [a[0] + b[0] * 0.2, a[1] + b[1] * 0.15], [a[0] + b[0] * 0.55, a[1] + b[1] * 0.55]], [12, 9, 0], INK);
  // the webs between the digits
  for (const [a, b] of [[k([850, 446], [944, 490]), [760, 500]], [k([878, 494], [962, 550]), [770, 540]], [k([866, 540], [918, 606]), [766, 580]]]) P.line([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) - 6], b], [7, 4, 0], INK);
  P.line([[480, 560], [540, 590], [600, 640]], [0, 5, 0], INK, { a1: 0.8 });
  for (let i = 0; i < 70; i++) { const x = 430 + 420 * hash(i), y = 470 + 190 * hash(i + 40); P.line([[x, y], [x + 11, y + 2]], [0, 2.4, 0], i % 3 ? "#5f5961" : "#cfc5c3", { clip: q, a1: 0.8 }); }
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
    const X = x + s * (92 + 16 * rise), Y = 492 - 46 * rise + 5 * rise * Math.sin(a);
    P.fill(ring(56, 18).map(([u, v]) => [u - x + X, v - y + 548]), { col: "#1c1418", a1: 0.55 - 0.3 * rise, soft: 10, wob: 0 });
    weight(P, X, Y, 52, { glow: 0.14 * rise, ink: 5.5 });
  }
}
