// What stands around the colossus: the oil rig (the same one the live island shows), helicopters, the ranked cargo column
// and the water the colossus throws up.
import { hash } from "./seal-head.js";
import { GLOW, INK, RIM, circle, hdr } from "./tide-colossus.js";
import { foam } from "./tide-colossus-body.js";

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

// one cargo container standing on (x, y), heavy painted steel. lamps: its score, as ship lanterns. ghost: a bale of padding
export function crate(P, x, y, w, h, o = {}) {
  const { lamps = 0, ghost = false, t = 0, erase = 0, lit = 1, seed = 0 } = o, l = x - w / 2, top = y - h, d = h * 0.24;
  if (ghost) {
    const T = Math.floor(t * 8), nx = Math.max(3, Math.round(w / 76)), ny = h > 90 ? 2 : 1, cw = w / nx, ch = h / ny;
    for (let i = 0; i < nx * ny; i++) {
      if (hash(i + seed) < erase * 1.1) continue;
      const fly = erase * erase * (60 + 200 * hash(i + seed + 3)), X = l + (i % nx) * cw + (hash(i + T + seed) > 0.92 ? 7 : 0) + fly, Y = top + Math.floor(i / nx) * ch - fly * (0.3 + hash(i + 9)) * 0.8;
      P.fill([[X + 2, Y + 4, 1], [X + cw / 2, Y - 6], [X + cw - 2, Y + 4, 1], [X + cw + 4, Y + ch / 2], [X + cw - 2, Y + ch - 3, 1], [X + cw / 2, Y + ch + 4], [X + 2, Y + ch - 3, 1], [X - 4, Y + ch / 2]], { col: i % 2 ? "#4a2286" : "#5a2a9e", col2: "#1b0a3e", grad: [X + cw, Y, X, Y + ch], hard: 0.55, jag: 5, ink: INK, inkW: 3, shade: "#12062c", shadeW: ch * 0.28, rim: "#c77dff", rimW: 6, rimDir: [0.4, -0.9], tex: 0.5, a1: 1 - erase * 0.6, wob: 1.6 });
      P.line([[X + 12, Y + 12], [X + cw / 2, Y + 6], [X + cw - 12, Y + 12]], [0, 3.4, 0], "#d9a8ff", { a1: 0.6 * (1 - erase), wob: 0 });
      seg(P, [X + cw * 0.3, Y + ch * 0.55], [X + cw * 0.7, Y + ch * 0.62], 3, "#12062c");
    }
    return;
  }
  const paint = { ink: INK, inkW: 4, wob: 0.3, tex: 0.6 };
  P.fill([[l, top, 1], [l + d, top - d * 0.55, 1], [l + w + d, top - d * 0.55, 1], [l + w, top, 1]], { ...paint, col: "#d68a62", col2: "#8a4438", grad: [l, top - d * 0.55, l + w, top], rim: "#dff0ff", rimW: 4, rimDir: [-0.3, -0.95] });
  P.fill([[l + w, top, 1], [l + w + d, top - d * 0.55, 1], [l + w + d, y - d * 0.55, 1], [l + w, y, 1]], { ...paint, col: "#4a1f2c", col2: "#2a0e1c", grad: [l + w, top, l + w, y] });
  P.fill(box(l, top, w, h), { ...paint, col: "#b4563c", col2: "#5a2230", grad: [l, top, l + w * 0.5, y], hard: 0.65, jag: 10, shade: "#3c1424", shadeW: h * 0.2, rim: RIM, rimW: 6, rimDir: [-0.8, -0.5] });
  // corrugation: each fold a shadow and the light beside it
  for (let i = 1; i < 13; i++) { const X = l + (i * w) / 13; seg(P, [X, top + 13], [X, y - 13], 6, "#4c1a28"); seg(P, [X + 4.5, top + 13], [X + 4.5, y - 13], 2.2, "#d2785a"); }
  // rails, corner castings, rust run off them
  for (const Y of [top + 6, y - 6]) seg(P, [l + 4, Y], [l + w - 4, Y], 9, "#3a1626");
  for (const [X, Y] of [[l, top], [l + w - 17, top], [l, y - 13], [l + w - 17, y - 13]]) { P.fill(box(X, Y, 17, 13), { col: "#2a2238", ink: INK, inkW: 2.4, rim: "#9fd8ff", rimW: 2, wob: 0 }); P.fill(circle(X + 8.5, Y + 6.5, 3.4), { col: INK, wob: 0 }); }
  for (let i = 0; i < 5; i++) { const X = l + 18 + (w - 36) * hash(i + lamps * 7); P.line([[X, top + 10], [X + 2, top + 16 + h * 0.5 * hash(i + lamps)]], [6, 0], "#7a3018", { a1: 0.85 }); }
  // the score: brass ship lanterns bolted to the door, one a point
  const r = h * 0.15, step = r * 2.6;
  for (let i = 0; i < lamps; i++) {
    const X = x + (i - (lamps - 1) / 2) * step, Y = y - h / 2;
    P.fill(circle(X, Y, r * 1.18, r * 1.18, 14), { col: "#c9954a", col2: "#5a3818", grad: [X - r, Y - r, X + r, Y + r], ink: INK, inkW: 3, rim: "#ffe6a8", rimW: 3, rimDir: [-0.5, -0.85], wob: 0 });
    P.fill(circle(X, Y, r * 0.8, r * 0.8, 12), { col: hdr(GLOW, 1.0 + 1.2 * lit), ink: INK, inkW: 2.4, wob: 0 });
    seg(P, [X, Y - r * 0.8], [X, Y + r * 0.8], 2.6, "#4a2c14"); seg(P, [X - r * 0.8, Y], [X + r * 0.8, Y], 2.6, "#4a2c14");
    P.fill(circle(X, Y, r * 2.6), { col: hdr(GLOW, 0.8), add: 1, soft: r * 2, a1: 0.28 * lit, wob: 0 });
  }
}

// the deck the column stands on: a cargo barge, its hull in the sea
export function barge(P, x, y, w) {
  const L = x - w / 2 - 70, R = x + w / 2 + 84;
  P.fill([[L, y - 2, 1], [R, y - 2, 1], [R + 26, y - 22, 1], [R - 4, y + 56, 1], [R - 50, y + 100], [L + 40, y + 100], [L + 6, y + 48, 1]], { col: "#323a72", col2: "#0b0e24", grad: [x, y, x, y + 100], ink: INK, inkW: 4, rim: RIM, rimW: 5, rimDir: [-0.4, -0.9], tex: 0.5 });
  P.fill(box(L + 2, y - 2, R - L + 10, 15), { col: "#8a6a58", col2: "#3c2a34", grad: [x, y - 2, x, y + 13], ink: INK, inkW: 3, rim: "#dff0ff", rimW: 3, rimDir: [0, -1], tex: 0.5 });
  seg(P, [L + 14, y + 40], [R - 8, y + 40], 8, "#8a3a30");
  for (let i = 0; i < 15; i++) { const X = L + 24 + (i * (R - L - 48)) / 14; P.fill(circle(X, y + 24, 4), { col: "#0b0e24", ink: "#6a78c0", inkW: 1.6 }); seg(P, [X, y + 46], [X - 4, y + 90], 2.4, "#161b44"); }
  for (const X of [L + 26, L + 66, R - 62, R - 22]) { P.fill(box(X - 9, y - 22, 18, 22), { col: "#2a3060", ink: INK, inkW: 3, rim: RIM, rimW: 3, wob: 0 }); P.fill(box(X - 14, y - 28, 28, 9), { col: "#464e8a", ink: INK, inkW: 3, wob: 0 }); }
}

// opaque cel water thrown up as one lopsided sheet, tall on the side away from the middle of the frame, its torn top
// breaking into drops
export function splash(P, age, x, y, w, h, seed = 0, lean = 0) {
  if (age < 0 || age > 1.7) return;
  const fall = 1 - (age > 0.5 ? ((age - 0.5) / 1.2) ** 3 : 0), H = h * (1 - (1 - Math.min(1, age / 0.45)) ** 3) * fall, W = w * (0.65 + 0.35 * Math.min(1, age / 0.6)), dir = lean || (x < 640 ? -1 : 1);
  if (H < 8) return;
  const sheet = (tall, wide, lean, sd, o) => {
    const q = [[x - dir * W * wide * 0.8, y + 26, 1]], tips = [];
    let u = -0.8;
    for (let i = 0; u < 0.95; i++) {
      const step = 0.16 + 0.3 * hash(i + sd + 4), m = u + step * 0.55, rise = (0.18 + 0.82 * ((m + 0.8) / 1.8) ** 1.4) * (i % 2 ? 0.62 : 1) * (0.7 + 0.5 * hash(i + sd));
      const L = H * tall * rise, at = (p, k) => [x + dir * (p * W * wide + lean * L * k * k), y - L * k];
      // a hooked tongue: up its inner side, over the tip, back down to a torn notch
      q.push([...at(u, 0.34 + 0.16 * hash(i + sd + 9)), 1], at(u + step * 0.24, 0.66), [...at(m + 0.08, 1), 1], at(m + 0.02, 0.76), at(u + step * 0.82, 0.55));
      tips.push([...at(m + 0.08, 1), L, i]);
      u += step;
    }
    q.push([x + dir * (W * wide * 1.05 + lean * H * tall * 0.3), y - H * tall * 0.3], [x + dir * W * wide * 1.25, y + 26, 1]);
    P.fill(q, { ...o, ink: INK, inkW: 3, wob: 4, tex: 0.45 });
    for (const [X, Y, L, i] of tips) {
      P.line([[X - dir * lean * L * 0.6, Y + L * 0.55], [X - dir * lean * L * 0.22, Y + L * 0.2], [X - dir * 3, Y + 8]], [0, 8, 2], "#eef5ff", { clip: q, a1: fall });
      // the drops it sheds, each smaller and further gone
      let dx = X, dy = Y;
      for (let j = 0; j < 3; j++) { const f = Math.min(1, age * 1.5), r = (9 - 2.5 * j) * (0.6 + 0.8 * hash(i + j + sd)) * Math.min(1, W / 120) * fall; dx += dir * (lean * 46 + 8) * f; dy += (-30 + 16 * j + 90 * Math.max(0, age - 0.4)) * f; P.fill([[dx - dir * r * 1.1, dy + r * 2, 1], [dx + r, dy], [dx + dir * r * 0.3, dy - r], [dx - r, dy]], { col: "#e8f1ff", col2: "#8fadee", grad: [dx - r, dy - r, dx + r, dy + r], ink: INK, inkW: 1.6, wob: 0 }); }
    }
    // gaps torn in the sheet, the night seen through
    for (let j = 0; j < 4; j++) { const p = -0.2 + 0.3 * j, k = 0.2 + 0.18 * hash(j + sd), r = H * 0.035 * (0.6 + hash(j + sd + 2)) * Math.min(1, age * 3), X = x + dir * (p * W * wide + lean * H * k * k), Y = y - H * tall * k * 0.5; P.fill(circle(X, Y, r * 0.6, r * 1.6, 9), { clip: q, col: "#0b1244", ink: "#a9c2f4", inkW: 1.6, a1: 0.85 * fall }); }
  };
  sheet(1, 1, 0.34, seed, { col: "#4560bc", col2: "#15215a", grad: [x, y - H * 0.7, x, y], rim: "#a9c2f4", rimW: 7, rimDir: [-0.6, -0.8] });
  sheet(0.46, 0.9, 0.16, seed + 17, { col: "#86a4e8", col2: "#1d2c72", grad: [x, y - H * 0.35, x, y], hard: 0.6, jag: 22, rim: "#f0f6ff", rimW: 9, rimDir: [-0.5, -0.85] });
  for (let j = 0; j < 34; j++) {
    const v = hash(j + seed + 70), f = (age * (0.7 + v) + v) % 1, u = hash(j + seed + 90) * 2 - 0.7, X = x + dir * u * W * (0.8 + 0.9 * f), Y = y - H * (0.3 + 0.95 * hash(j + seed + 20)) * Math.sin(2.5 * f), q = (1.5 + 7 * hash(j + seed + 40) ** 2) * (1 - 0.6 * f) * Math.min(1, W / 120);
    P.fill(circle(X, Y, q, q * 1.35, 8), { col: j % 3 ? "#cfe0ff" : "#8fadee", ink: INK, inkW: 1.4, a1: fall, wob: 0 });
  }
  foam(P, { x, y: y + 6, w: W * 1.2, t: age, n: 9, seed: seed + 3 });
}

