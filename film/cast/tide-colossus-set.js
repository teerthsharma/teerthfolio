// What stands around the colossus: the oil rig (the same one the live island shows), helicopters, the ranked cargo column, and
// the colossus as pure light for the two transformations.
import { hash } from "./seal-head.js";
import { GLOW, INK, RIM, circle, hdr } from "./tide-colossus.js";
import { SILHOUETTE, anchors } from "./tide-colossus-body.js";

const box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
const mixp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const seg = (P, a, b, w, col) => P.line([[...a, 1], [...b, 1]], [w, w], col, { wob: 0.3 });

// a braced steel tower between two rails a->b and c->d
function lattice(P, a, b, c, d, n, w, col) {
  for (let i = 0; i < n; i++) {
    const u = i / n, v = (i + 1) / n;
    for (const [p, q] of [[mixp(a, b, u), mixp(c, d, v)], [mixp(c, d, u), mixp(a, b, v)], [mixp(a, b, v), mixp(c, d, v)]]) seg(P, p, q, w, col);
  }
  for (const [p, q] of [[a, b], [c, d]]) { seg(P, p, q, w * 2.4, INK); seg(P, p, q, w * 1.4, col); }
}

// (x, y): the waterline under the deck. At s = 1 about 620 tall and 720 wide
export function rig(P, o = {}) {
  const { x = 640, y = 560, s = 1, t = 0, lamp = 1, rim = "#86aef0" } = o;
  P.with((u, v) => [x + u * s, y + v * s, s], () => {
    const steel = { col: "#232a52", col2: "#0d1026", grad: [0, -300, 0, 0], ink: INK, inkW: 2.6 * s, rim, rimW: 3 * s, rimDir: [-0.8, -0.6], wob: 0.3, tex: 0.3 };
    for (const lx of [-150, -54, 76, 158]) { P.fill(box(lx - 11, -200, 22, 222), steel); P.fill(box(lx - 15, -30, 30, 14), steel); }
    for (const [a, b] of [[-150, -54], [-54, 76], [76, 158]]) for (const [y0, y1] of [[-192, -108], [-108, -22]]) { seg(P, [a, y0], [b, y1], 5 * s, "#1b2046"); seg(P, [b, y0], [a, y1], 5 * s, "#1b2046"); seg(P, [a, y1], [b, y1], 6 * s, "#2b3366"); }
    // derrick, in the island's own orange gone night-dark
    const rust = "#a4502e";
    lattice(P, [2, -218], [40, -610], [118, -218], [78, -610], 9, 3.4 * s, rust);
    P.fill(box(30, -640, 58, 32), { ...steel, col: "#a4502e", col2: "#4c1f22", rim: "#ffb27a" });
    // crane: post, cab, boom, cable and hook
    const sway = 5 * Math.sin(t * 1.4);
    P.fill(box(152, -300, 34, 86), { ...steel, col: "#96482c", col2: "#3f1b24" });
    P.fill(box(140, -336, 58, 40), { ...steel, col: "#a4502e", col2: "#4c1f22", rim: "#ffb27a" });
    lattice(P, [186, -336], [386, -466], [198, -306], [392, -462], 8, 2.4 * s, rust);
    seg(P, [389, -462], [389 + sway, -318], 2.6 * s, "#10142e");
    P.fill(box(377 + sway, -320, 24, 24), steel);
    // flare boom and its flame
    lattice(P, [-188, -214], [-338, -346], [-176, -196], [-334, -342], 6, 2 * s, "#4c5890");
    const fl = 1 + 0.2 * hash(Math.floor(t * 12));
    P.fill(circle(-340, -374, 62 * fl), { col: [1.4, 0.5, 0.12], add: 1, soft: 50 * s, a1: 0.5, wob: 0 });
    P.fill([[-350, -346, 1], [-356, -372], [-343 + sway, -388], [-345 + sway * 2, -414 * fl + 0, 1], [-330, -386], [-328, -364], [-333, -346, 1]], { col: [2.4, 0.95, 0.25], col2: [2.8, 2.1, 1.1], grad: [-340, -400, -340, -346], wob: 3 });
    // deck, quarters, helideck, stores
    P.fill(box(-196, -224, 406, 30), steel);
    P.fill(box(-168, -322, 150, 98), { ...steel, col: "#565f8c", col2: "#262c52" });
    P.fill(box(-204, -340, 204, 15), steel);
    P.fill(box(4, -292, 108, 68), { ...steel, col: "#363d68", col2: "#1a1e3e" });
    P.fill(box(116, -314, 24, 90), { ...steel, col: "#4a5280" });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) if (hash(i * 7 + r) > 0.2) P.fill(box(-156 + i * 23, -306 + r * 28, 13, 11), { col: hdr("#ffb050", 1.3 * lamp), wob: 0 });
    for (let i = 0; i < 17; i++) { const X = -192 + i * 24.5; seg(P, [X, -224], [X, -242], 2 * s, "#3b447c"); }
    seg(P, [-196, -242], [210, -242], 2.6 * s, "#4a55a0");
    for (const [X, Y, col] of [[-192, -244, [2.6, 1.6, 0.6]], [206, -246, [2.6, 1.6, 0.6]], [59, -646, [2.8, 0.3, 0.25]], [392, -470, [2.8, 0.3, 0.25]], [-100, -348, [1, 2, 2.6]]]) {
      const on = col[1] > 0.5 || Math.floor(t * 2) % 2 === 0 ? lamp : 0.25;
      P.fill(circle(X, Y, 4.5), { col: col.map((v) => v * on), wob: 0 });
      P.fill(circle(X, Y, 16), { col, add: 1, soft: 18 * s, a1: 0.35 * on, wob: 0 });
    }
  });
}

// a search helicopter at (x, y) with its beam thrown to `aim`; flip 1 faces right
export function heli(P, o = {}) {
  const { x = 0, y = 0, s = 1, t = 0, aim = null, flip = 1, beam = 1 } = o;
  if (aim) {
    const bx = x + 18 * flip * s, by = y + 14 * s, dx = aim[0] - bx, dy = aim[1] - by, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = 70 * s + 26;
    P.fill([[bx, by, 1], [aim[0] + nx * w, aim[1] + ny * w, 1], [aim[0] - nx * w, aim[1] - ny * w, 1]], { col: [0.45, 0.66, 1.15], add: 1, soft: 10, a1: 0.2 * beam, wob: 0 });
    P.fill(circle(aim[0], aim[1], w * 1.1, w * 0.7), { col: [0.55, 0.75, 1.3], add: 1, soft: 30, a1: 0.22 * beam, wob: 0 });
  }
  P.with((u, v) => [x + u * flip * s, y + v * s, s], () => {
    const hull = { col: "#2a3160", col2: "#0c0f26", grad: [0, -20, 0, 22], ink: INK, inkW: 2.4 * s, rim: RIM, rimW: 3 * s, rimDir: [-0.3, -0.95], wob: 0.3 };
    P.fill([[-30, -6], [-92, -10, 1], [-104, -34, 1], [-90, -34, 1], [-78, -10, 1], [-90, 0, 1], [-28, 10]], hull);
    P.fill([[-38, -8], [-14, -24], [22, -22], [46, -6], [48, 8], [26, 18], [-18, 18], [-40, 8]], hull);
    P.fill([[18, -18], [40, -6], [42, 4], [14, 3]], { col: [0.5, 0.9, 1.5], col2: [0.15, 0.25, 0.6], grad: [20, -16, 40, 8], wob: 0 });
    seg(P, [-22, 28], [36, 28], 4 * s, INK); seg(P, [-10, 16], [-14, 28], 3 * s, INK); seg(P, [20, 16], [26, 28], 3 * s, INK);
    seg(P, [4, -22], [4, -34], 5 * s, INK);
    const spin = 40 + 62 * Math.abs(Math.sin(t * 37));
    P.line([[4 - spin, -35], [4, -36], [4 + spin, -35]], [1.5 * s, 4 * s, 1.5 * s], "#8ea0e0", { a1: 0.85, wob: 0 });
    P.fill(circle(4, -35, 104, 7), { col: "#5a6ab0", a1: 0.22, wob: 0 });
    P.fill(circle(-97, -34, 20), { col: "#6a7ac0", a1: 0.3, wob: 0 });
    P.fill(circle(-97, -34, 3.5), { col: [2.8, 0.3, 0.25], wob: 0 });
    P.fill(circle(20, 17, 6, 4), { col: [2.2, 2.5, 3], wob: 0 });
  });
}

// one cargo container standing on (x, y). lamps: its score. ghost: a padding box of static that is not there at all
export function crate(P, x, y, w, h, o = {}) {
  const { lamps = 0, ghost = false, t = 0, erase = 0, lit = 1, seed = 0 } = o, l = x - w / 2, top = y - h, d = h * 0.24;
  if (ghost) {
    const T = Math.floor(t * 8), nx = 8, ny = 3;
    for (let i = 0; i < nx * ny; i++) {
      if (hash(i + seed) < erase * 1.1) continue;
      const fly = erase * erase * (40 + 160 * hash(i + seed + 3)), X = l + (i % nx) * (w / nx) + (hash(i + T + seed) > 0.9 ? 9 : 0) + fly, Y = top + Math.floor(i / nx) * (h / ny) - fly * hash(i + 9) * 0.8;
      P.fill(box(X + 1, Y + 1, w / nx - 2, h / ny - 2), { col: "#d27cff", a1: (0.22 + 0.2 * hash(i + T)) * (1 - erase), ink: "#d27cff", inkW: 1.2, inkA: 0.6 * (1 - erase), wob: 0 });
      if (hash(i * 7 + T + seed) > 0.72) seg(P, [X, Y + (h / ny) * hash(i + T)], [X + (w / nx) * (0.4 + hash(i)), Y + (h / ny) * hash(i + T)], 2.6, "#f6eaff");
    }
    if (erase < 0.4) {
      P.line([...box(l, top, w, h - 2), [l, top, 1]], [2.6, 2.6], "#f0d8ff", { a1: 0.9, wob: 0 });
      seg(P, [l + 8, y - 8], [x + w / 2 - 8, top + 6], 2.6, "#f0d8ff");
    }
    return;
  }
  const paint = { ink: INK, inkW: 3.2, wob: 0.3, tex: 0.5 };
  P.fill([[l, top, 1], [l + d, top - d * 0.55, 1], [l + w + d, top - d * 0.55, 1], [l + w, top, 1]], { ...paint, col: "#d68a62", rim: "#dff0ff", rimW: 3, rimDir: [-0.3, -0.95] });
  P.fill([[l + w, top, 1], [l + w + d, top - d * 0.55, 1], [l + w + d, y - d * 0.55, 1], [l + w, y, 1]], { ...paint, col: "#4a1f2c" });
  P.fill(box(l, top, w, h), { ...paint, col: "#a8503a", col2: "#6a2a30", grad: [l, top, l + w * 0.5, y], hard: 0.7, jag: 8, rim: RIM, rimW: 4, rimDir: [-0.8, -0.5] });
  for (let i = 1; i < 14; i++) seg(P, [l + (i * w) / 14, top + 8], [l + (i * w) / 14, y - 8], 2.4, "#531f2a");
  for (const Y of [top + 5, y - 5]) seg(P, [l + 4, Y], [l + w - 4, Y], 5, "#4a1f2c");
  // the score, as a plate of lamps bolted to the door
  const r = h * 0.14, pw = r * 2.9 * lamps + r;
  P.fill(box(x - pw / 2, y - h / 2 - r * 1.7, pw, r * 3.4), { col: "#141838", ink: INK, inkW: 3, rim: "#8ea0e0", rimW: 2, wob: 0 });
  for (let i = 0; i < lamps; i++) {
    const X = x + (i - (lamps - 1) / 2) * r * 2.9;
    P.fill(circle(X, y - h / 2, r), { col: hdr(GLOW, 1.1 + 1.2 * lit), ink: INK, inkW: 2.4, wob: 0 });
    P.fill(circle(X, y - h / 2, r * 2.4), { col: hdr(GLOW, 0.8), add: 1, soft: r * 2, a1: 0.3 * lit, wob: 0 });
  }
}

// the barge the column stands on
export function barge(P, x, y, w) {
  P.fill([[x - w / 2 - 46, y - 4, 1], [x + w / 2 + 52, y - 4, 1], [x + w / 2 + 12, y + 46, 1], [x - w / 2 - 8, y + 46, 1]], { col: "#2b3264", col2: "#0b0e24", grad: [x, y, x, y + 46], ink: INK, inkW: 3, rim: RIM, rimW: 4, rimDir: [-0.4, -0.9], tex: 0.4 });
  for (let i = 0; i < 9; i++) P.fill(circle(x - w / 2 + (i * w) / 8, y + 14, 5), { col: "#0b0e24", ink: "#6a78c0", inkW: 1.6 });
}

// the colossus as light, standing where figure() would stand. squash flattens it into the ground
export function lightform(P, o = {}) {
  const { x = 640, y = 712, s = 1, a = 1, squash = 0, eyes = 1 } = o, sx = s * (1 + 0.7 * squash), sy = s * (1 - 0.94 * squash);
  if (a <= 0.01) return;
  P.with((px, py) => [x + (px - 560) * sx, y + (py - 712) * sy], () => {
    for (const q of SILHOUETTE) P.fill(q, { col: "#0a1650", a1: a, ink: "#0a1650", inkW: 2 + 9 * s, wob: 0 });
    for (const q of SILHOUETTE) P.fill(q, { col: [1.3, 2.0, 2.6], col2: [0.16, 0.42, 1.2], grad: [560, 120, 560, 720], hard: 0.45, jag: 40, a1: a, wob: 5 });
  });
  if (eyes && squash < 0.3) for (const [ex, ey] of anchors({ x, y, s, yaw: 0.3 }).eyes) {
    P.fill(circle(ex, ey, 22 * s + 1, 8 * s + 0.6), { col: "#04081c", a1: a, wob: 0 });
    P.fill(circle(ex, ey, 13 * s + 0.6, 4 * s + 0.4), { col: [2.8, 3, 3.2], a1: a, wob: 0 });
  }
}
