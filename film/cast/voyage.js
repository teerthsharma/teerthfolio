// The coated ship: a round seal's head with a mane of sun rays at the bow, seen head on (bow) and from the side (ship).
import { hash } from "../fx.js";
import { oval } from "./hero-kit.js";
import * as S from "./straw-seal-set.js";
import { INK, rose, SAILW, SUN, CORAL, NAVY } from "./straw-seal.js";
import { at } from "./voyage-kit.js";

const WOOD = { col: "#d08a42", col2: "#7c4220", ink: INK, tex: 0.3 };
const FACE = { col: "#d3d7e4", col2: "#8b90a8" };

// head centre (640, 360), face radius 150, rays to about 300. blink 0..1
export function figurehead(P, { t = 0, blink = 0, lid = 0, rim = "#7fd8ff" } = {}) {
  const petal = (a, r0, r1, w, o) => {
    const c = Math.cos(a), s = Math.sin(a), q = (r, v, k) => [640 + r * c - v * s, 360 + r * s + v * c, ...(k ? [k] : [])];
    const sway = 9 * Math.sin(t * 6 + a * 3);
    P.fill([q(r0, -w), q((r0 + r1) * 0.52, -w * 0.86), q(r1, 20 + sway, 1), q((r0 + r1) * 0.55, w * 0.7), q(r0, w)], { ...o, grad: [...q(r0, -w * 0.3), ...q(r1, w * 0.3)], hard: 0.6, ink: INK, inkW: 7 });
    P.line([q(r0 + 30, -w * 0.3), q((r0 + r1) * 0.55, -w * 0.3), q(r1 - 36, 6 + sway * 0.6)], [0, 9, 0], "#fff6c8", { wob: 0 });
  };
  for (let i = 0; i < 14; i++) petal(((i + 0.5) / 14) * 6.2832, 120, 300, 56, { col: "#f08a1c", col2: "#c8420e" });
  for (let i = 0; i < 14; i++) petal((i / 14) * 6.2832, 120, 250, 52, { col: SUN.lit, col2: SUN.base });
  const skull = [[640, 204], [720, 218], [782, 266], [806, 344], [796, 424], [748, 480], [640, 506], [532, 480], [484, 424], [474, 344], [498, 266], [560, 218]];
  P.fill(skull, { ...FACE, grad: [560, 260, 760, 480], hard: 0.55, ink: INK, inkW: 10, rim, rimW: 16, rimDir: [-0.5, 0.86], tex: 0.14 });
  const on = { clip: skull };
  P.fill(oval(580, 250, 62, 34), { ...on, col: "#f1f3fa", a1: 0.8 });
  for (const m of [-1, 1]) {
    const X = (x) => 640 + m * x;
    P.fill(oval(X(56), 430, 66, 50, 24), { ...on, col: "#fff0d4", col2: "#d8b98c", grad: [X(40), 410, X(70), 484], hard: 0.6, ink: INK, inkW: 5 });
    const ex = X(78), ey = 338;
    if (blink > 0.6) P.line([[ex - 34, ey], [ex, ey + 14], [ex + 34, ey]], [3, 12, 3], INK);
    else {
      P.fill(oval(ex, ey, 34, 38, 24), { col: "#171230", col2: "#3c2f74", grad: [ex, ey, ex, ey + 34], hard: 0.4, ink: INK, inkW: 7 });
      P.fill(oval(ex - 11, ey - 14, 12, 11, 12), { col: [1.5, 1.5, 1.55], wob: 0 });
      P.fill(oval(ex + 12, ey + 16, 5, 5, 8), { col: "#cfe0ff", wob: 0 });
      if (lid) {
        const y = ey - 38 + 76 * lid;
        P.fill([[ex - 44, ey - 48, 1], [ex + 44, ey - 48, 1], [ex + 42, y - 4, 1], [ex, y + 4], [ex - 42, y - 4, 1]], { col: "#b9bed0", clip: oval(ex, ey, 39, 43, 24) });
        P.line([[ex - 40, y - 3], [ex, y + 4], [ex + 40, y - 3]], [4, 12, 4], INK);
      }
    }
    P.line([[X(44), 290], [X(84), 278], [X(122), 294]], [4, 14, 4], "#5a5f78");
    for (const [x, y] of [[62, 424], [84, 440], [52, 448]]) P.fill(oval(X(x), y, 5, 5, 7), { col: "#6a4a30", wob: 0 });
    for (const [a, b, c] of [[[96, 424], [186, 404], [250, 418]], [[98, 446], [184, 452], [244, 486]], [[86, 464], [150, 494], [190, 536]]]) P.line([[X(a[0]), a[1]], [X(b[0]), b[1]], [X(c[0]), c[1]]], [10, 7, 0], INK);
  }
  P.fill([[598, 376], [640, 366], [682, 376], [668, 404], [640, 420], [612, 404]], { col: "#1c1630", ink: INK, inkW: 6 });
  P.fill(oval(624, 383, 14, 7, 10), { col: "#e6eaf8", wob: 0 });
  P.line([[640, 420], [640, 448]], [6, 5], INK); P.line([[596, 446], [618, 464], [640, 448], [662, 464], [684, 446]], [3, 9, 7, 9, 3], INK);
}

// the bow head on: sail and mast behind, the hull, the figurehead. draw is what rides on top of it
export function bow(P, { t = 0, rider } = {}) {
  at(P, { x: 640, y: 210, s: 0.78 }, () => S.sail(P, { t, fill: 1 }), 640, 360);
  const hull = [[196, 440, 1], [420, 486], [640, 500], [860, 486], [1084, 440, 1], [1030, 600], [880, 760], [640, 900], [400, 760], [250, 600]];
  P.fill(hull, { ...WOOD, grad: [300, 480, 800, 800], hard: 0.5, inkW: 9, rim: "#8fdcff", rimW: 20, rimDir: [0, 1] });
  for (const y of [556, 624, 692, 760]) P.line([[180, y - 60], [420, y], [640, y + 14], [860, y], [1100, y - 60]], [5, 7, 7, 7, 5], "#4a2210", { clip: hull });
  P.line([[180, 500], [420, 540], [640, 554], [860, 540], [1100, 500]], [30, 30, 30, 30, 30], CORAL.base, { clip: hull });
  for (const x of [300, 380, 900, 980]) { const y = 620 - Math.abs(x - 640) * 0.08; P.fill(oval(x, y, 24, 26, 16), { col: "#ffe08a", col2: "#e8901c", grad: [x, y - 20, x, y + 20], hard: 0.6, ink: INK, inkW: 8 }); }
  const rim = [[180, 428, 1], [420, 476], [640, 490], [860, 476], [1100, 428, 1], [1090, 466, 1], [860, 516], [640, 530], [420, 516], [190, 466, 1]];
  P.fill(rim, { col: SAILW.lit, col2: SAILW.base, grad: [640, 440, 640, 520], hard: 0.6, ink: INK, inkW: 8 });
  for (let i = 0; i < 24; i++) { const x = 200 + i * 38.3, y = 440 + 52 * (1 - ((x - 640) / 460) ** 2); P.fill([[x - 22, y + 4], [x - 8 + 6 * hash(i), y - 24 - 14 * hash(i + 3), 1], [x + 2, y - 6], [x + 14, y - 20 - 10 * hash(i + 9), 1], [x + 24, y + 4]], { col: "#62c257", col2: "#24703a", grad: [x, y - 30, x, y + 4], ink: INK, inkW: 4 }); }
  at(P, { x: 640, y: 530, s: 0.94 }, () => figurehead(P, { t }), 640, 360);
  rider?.();
}

// from the side, bow to the right. origin: the waterline amidships; about 760 long and 560 tall at s 1
export function ship(P, { x = 640, y = 420, s = 1, ang = 0, t = 0, rider } = {}) {
  at(P, { x, y, s, ang }, () => {
    const post = (q) => P.fill(q, { ...WOOD, grad: [q[0][0], 0, q[1][0], 0], hard: 0.6, inkW: 6 });
    post([[-18, -392, 1], [6, -392, 1], [10, -30, 1], [-22, -30, 1]]);
    P.fill([[-8, -388, 1], [-120, -376], [-92, -362, 1], [-134, -340], [-8, -350, 1]], { col: CORAL.lit, col2: CORAL.base, grad: [-60, -390, -60, -340], hard: 0.6, ink: INK, inkW: 5 });
    const b = 10 * Math.sin(t * 6);
    const sail = [[-170, -334, 1], [0, -322], [150, -340, 1], [206 + b, -236], [170, -112, 1], [10, -140], [-160, -108, 1], [-118 + b, -224]];
    P.fill(sail, { col: SAILW.lit, col2: SAILW.base, grad: [-80, -320, 130, -120], hard: 0.6, ink: INK, inkW: 7, shade: "#a9b6dc", shadeW: 34, rim: "#fff3c0", rimW: 10, rimDir: [-0.7, -0.7] });
    P.fill(oval(30, -228, 66, 62, 24), { clip: sail, col: SUN.lit, col2: SUN.base, grad: [0, -280, 60, -180], hard: 0.55, ink: INK, inkW: 5 });
    rose(P, 30, -228, 46, { col: CORAL.lit, back: NAVY.base, eye: SUN.lit });
    for (const q of [[[-188, -336], [0, -326], [170, -342]], [[-176, -106], [10, -138], [188, -110]]]) P.line(q, [13, 13, 13], "#8c5026");
    for (const [a, c] of [[[-6, -386], [-330, -96]], [[-6, -386], [318, -88]]]) { P.line([a, c], [7, 7], INK); P.line([a, c], [3, 3], "#e8cb8c"); }
    const cabin = [[-318, -58, 1], [-306, -140, 1], [-200, -140, 1], [-190, -44, 1]];
    P.fill(cabin, { col: SAILW.lit, col2: SAILW.base, grad: [-300, -140, -200, -50], hard: 0.6, ink: INK, inkW: 6 });
    P.fill([[-340, -132, 1], [-300, -176], [-244, -188], [-190, -170], [-168, -132, 1]], { col: CORAL.lit, col2: CORAL.base, grad: [-260, -190, -240, -130], hard: 0.6, ink: INK, inkW: 6 });
    for (const x0 of [-280, -230]) P.fill(oval(x0, -96, 14, 15, 12), { col: [1.6, 1.2, 0.5], ink: INK, inkW: 5 });
    const hull = [[-350, -80, 1], [-260, -54], [-60, -36], [160, -42], [300, -96, 1], [318, -20], [262, 64], [140, 108], [-140, 112], [-268, 72], [-336, 8]];
    P.fill(hull, { ...WOOD, grad: [0, -70, 30, 110], hard: 0.5, inkW: 8, rim: "#8fdcff", rimW: 12, rimDir: [0, 1] });
    for (const y0 of [8, 46, 80]) P.line([[-352, y0 - 26], [-140, y0 + 6], [160, y0], [322, y0 - 44]], [3, 4, 4, 3], "#4a2210", { clip: hull });
    P.line([[-352, -52], [-150, -12], [160, -16], [322, -70]], [20, 20, 20, 20], CORAL.base, { clip: hull });
    for (const x0 of [-200, -90, 30, 150]) P.fill(oval(x0, 30, 17, 18, 14), { col: "#ffe08a", col2: "#e8901c", grad: [x0, 14, x0, 46], hard: 0.6, ink: INK, inkW: 6 });
    P.line([[-352, -84], [-260, -58], [-60, -40], [160, -46], [302, -100]], [18, 18, 18, 18, 18], INK);
    P.line([[-350, -86], [-260, -60], [-60, -42], [160, -48], [300, -102]], [9, 9, 9, 9, 9], "#62c257");
    at(P, { x: 340, y: -96, s: 0.36, ang: 0.08 }, () => figurehead(P, { t }), 640, 360);
    rider?.();
  }, 0, 0);
}
