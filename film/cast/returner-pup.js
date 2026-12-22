// The pup as the island shows it, drawn in the plate's own sheet px and laid into the returner's figure space.
import { oval, placed } from "./returner-kit.js";

// figure = (640, 690) + K * (plate - AT). F.cels(draw, PLATE) lays a figure-space drawing back onto the plate's pup
export const K = 2.6, AT = [660, 600];
export const PLATE = { x: 640, y: 690, zoom: 1 / K, sx: AT[0] - 640, sy: AT[1] - 360 };
export const toFig = (x, y) => [640 + K * (x - AT[0]), 690 + K * (y - AT[1])];

const LINE = "#27305a";
export const HEADC = [659, 527]; // the pup's head in plate px, about 46 across
export const BODY = [[636, 546], [650, 522], [676, 512], [700, 520], [712, 540], [712, 562], [698, 576], [672, 582], [646, 576], [630, 564]];
export const LEFT = [[628, 540], [606, 545], [583, 555, 1], [592, 562], [614, 562], [636, 564]];
export const RIGHT = [[680, 560], [702, 566], [720, 588], [725, 601, 1], [710, 599], [690, 588], [672, 580]];

export function pupHead(P, o = {}) {
  const { open = 1 } = o;
  // the two red earmuffs on their band
  for (const x of [637, 683]) {
    P.fill([[x - 9, 490, 1], [x - 10, 478], [x, 473], [x + 10, 478], [x + 9, 490, 1]], { col: "#ff3d55", col2: "#b81734", grad: [x, 478, x, 492], hard: 0.6, ink: "#3a1030", inkW: 2 });
    P.fill([[x - 10, 488, 1], [x + 10, 488, 1], [x + 9, 495, 1], [x - 9, 495, 1]], { col: "#2a2038" });
  }
  const head = oval(659, 527, 47, 45, 20);
  P.fill(head, { col: "#eef3fc", col2: "#bfd1ee", grad: [650, 520, 668, 566], hard: 0.7, ink: LINE, inkW: 2.6, rim: "#ffffff", rimW: 3, rimDir: [-0.6, -0.8] });
  for (const [x, y] of [[638, 529], [683, 531]]) {
    if (open < 0.2) P.line([[x - 9, y], [x, y + 4], [x + 9, y]], [1, 3.4, 1], LINE);
    else {
      P.fill(oval(x, y, 9.4, 8.4 * open, 12), { col: "#0d0a18" });
      P.fill(oval(x - 2.6, y - 2.6, 3.2, 2.8, 8), { col: [1.3, 1.3, 1.35] });
      P.fill(oval(x + 3, y + 2.6, 1.4, 1.4, 6), { col: "#c8d4f4" });
    }
  }
  for (const x of [628, 691]) P.fill(oval(x, 544, 8, 5.4, 10), { col: "#ff9fb0", a1: 0.85, soft: 2 });
  for (const x of [652.5, 669.5]) P.fill(oval(x, 543, 10, 8.4, 12), { col: "#fbeed6", ink: "#b9925e", inkW: 1.2 });
  P.fill([[652, 551], [661, 553], [670, 551], [667, 558], [661, 560], [655, 558]], { col: "#2a0c18", wob: 0 });
  P.line([[650, 549], [655, 554], [661, 550], [667, 554], [672, 549]], [1.6, 3, 2.4, 3, 1.6], LINE);
  P.fill(oval(661, 535, 5.4, 4, 10), { col: "#14101e" });
  P.fill(oval(659.4, 533.6, 1.8, 1.2, 6), { col: "#cdd2e8" });
  for (const [x, y] of [[648, 541], [652, 546], [670, 541], [674, 546]]) P.fill(oval(x, y, 1, 1, 5), { col: "#7a5a3a" });
}
const flipperStyle = (P, q) => P.fill(q, { col: "#8fb4e8", col2: "#5e86c6", grad: [q[0][0], q[0][1], q[2][0], q[2][1] + 8], hard: 0.6, ink: LINE, inkW: 2.4, rim: "#d6e8ff", rimW: 2.4, rimDir: [0, -1] });

// drawn in figure space: the pup, standing on the figure's ground
export function pup(P, o = {}) {
  const { t = 0 } = o, breathe = 1 + 0.012 * Math.sin(t * 2.4);
  placed(P, 640 - AT[0] * K, 690 - AT[1] * K, K, () => {
    P.fill(oval(668, 594, 66, 12, 18), { col: "#5a2a70", a1: 0.3, soft: 9, wob: 0 });
    P.with((x, y) => [x, 582 + (y - 582) * breathe], () => {
      flipperStyle(P, LEFT);
      P.fill(BODY, { col: "#e6eefb", col2: "#a9bfe6", grad: [665, 540, 690, 580], hard: 0.6, ink: LINE, inkW: 2.6 });
      flipperStyle(P, RIGHT);
      pupHead(P, o);
    });
  });
}
