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

// a wave curling over toward dir: deep body, lighter face, white lip, one ink line round the lot
export function wave(P, x, y, w, h, dir = 1) {
  if (h < 4) return;
  const at = (pts) => pts.map(([a, b, c]) => [x + a * w * dir, y - b * h, c ?? 0]);
  const q = at([[-1.3, -0.1, 1], [-0.86, 0.22], [-0.55, 0.68], [-0.14, 0.97], [0.3, 1], [0.66, 0.8], [0.76, 0.52, 1], [0.54, 0.64], [0.3, 0.66], [0.18, 0.46], [0.3, 0.2], [0.72, -0.1, 1], [0, -0.16]]);
  P.fill(q, { col: "#1f3794", col2: "#0d1650", grad: [x, y - h, x, y], ink: INK, inkW: 5, wob: 1.4, tex: 0.3 });
  P.fill(at([[-0.9, -0.05], [-0.5, 0.5], [-0.1, 0.82], [0.34, 0.86], [0.6, 0.7], [0.26, 0.72], [0.02, 0.5], [0.06, 0.2], [0.3, -0.05]]), { clip: q, col: "#4a74d8", wob: 1.4 });
  P.fill(at([[-0.44, 0.7], [-0.1, 0.94], [0.32, 0.98], [0.68, 0.78], [0.76, 0.52, 1], [0.6, 0.7], [0.3, 0.84], [-0.05, 0.82]]), { clip: q, col: "#e8f3ff", wob: 2 });
  for (const [a, b] of [[-0.62, 0.16], [-0.36, 0.34]]) P.line(at([[a, b - 0.1], [a + 0.24, b + 0.3], [a + 0.62, b + 0.44]]), [0, h * 0.035, 0], "#a9c2f4", { clip: q });
  // drops torn off the lip, each drawn along its flight
  for (let j = 0; j < 9; j++) { const r = Math.min(11, h * (0.012 + 0.018 * hash(j + w))), X = x + dir * w * (0.62 + 0.75 * hash(j + 3)), Y = y - h * (0.4 + 0.72 * hash(j + 7)); P.fill([[X - dir * r * 3, Y - r * 1.2, 1], [X, Y - r], [X + dir * r, Y], [X, Y + r]], { col: "#e8f3ff", col2: "#8fadee", grad: [X - r, Y - r, X + r, Y + r], ink: INK, inkW: 1.6, wob: 0 }); }
}

// a column of sea standing up under something, from the water at y0 to its cupped top at y1: torn edges on the run,
// water falling off it, a collar thrown round its foot and another under the load
export function spout(P, x, y0, y1, w, t, seed = 0) {
  if (y0 - y1 < 6 || w < 8) return;
  const h = y0 - y1, T = Math.floor(t * 12);
  const side = (s) => Array.from({ length: 9 }, (_, i) => { const u = i / 8, wide = 0.15 + 0.34 * (1 - u) ** 2 + 0.18 * u ** 6, rag = (i % 2 ? 0.2 : -0.06) * (hash(i + T * 3 + seed + s) + 0.3) + 0.07 * Math.sin(t * 13 - i * 1.7 + seed + s * 2); return [x + s * w * (wide + rag) + w * 0.13 * Math.sin(u * 7 - t * 11 + seed) * Math.sin(u * 3.14), y0 - h * u, i % 2]; });
  const q = [...side(-1), ...side(1).reverse()];
  P.fill(q, { col: "#3152b0", col2: "#101a58", grad: [x - w * 0.3, y0 - h * 0.5, x + w * 0.3, y0 - h * 0.5], hard: 0.8, jag: 16, ink: INK, inkW: 2.4, wob: 3, tex: 0.4, a1: 0.94 });
  for (let i = 0; i < 6; i++) { const u = -0.2 + 0.08 * i, f = (t * 2.6 + hash(i + seed)) % 1, at = (v) => [x + u * w + 5 * Math.sin(v * 9 - t * 16 + i), y0 - h * v]; P.line([at(f * 0.7), at(f * 0.7 + 0.16), at(f * 0.7 + 0.3)], [0, 6, 0], i % 2 ? "#6f92e0" : "#0a1244", { clip: q }); }
  for (let i = 0; i < 16; i++) { const f = (t * 1.7 + hash(i + seed)) % 1, s = i % 2 ? 1 : -1, X = x + s * w * (0.34 + 0.55 * f * hash(i + 3)), Y = y1 + h * f * f + 6, r = 2 + 4.5 * hash(i + seed + 5); P.fill([[X, Y - r * 2.4, 1], [X + r, Y], [X, Y + r], [X - r, Y]], { col: "#d8e8ff", ink: INK, inkW: 1.4, a1: 1 - f * 0.7, wob: 0 }); }
  for (const [Y, k, n] of [[y1 + 4, 0.62, 7], [y0, 1, 9]]) for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1, r = w * k * 0.16 * (0.5 + hash(i + T + seed)), X = x + u * w * k * 0.8, up = Y === y0 ? 1 : -0.6;
    P.fill([[X - r, Y + 6, 1], [X + u * r, Y - up * r * 0.8], [X + u * r * 2.6, Y - up * r * 1.9, 1], [X + u * r * 1.4, Y - up * r * 0.2], [X + r, Y + 6, 1]], { col: "#dce8ff", col2: "#6f90dc", grad: [X, Y - r, X, Y + 6], ink: INK, inkW: 1.8, wob: 1.5 });
  }
  foam(P, { x, y: y0, w: w * 0.8, t, n: 6, seed: seed + 11 });
}

// a rank plate: a dark slab with its place cut in lamp light
export function plate(P, x, y, n, k = 1, col = [1.8, 2.3, 2.6]) {
  P.fill(box(x - 34 * k, y - 30 * k, 68 * k, 60 * k), { col: "#0c1030", ink: "#e8eeff", inkW: 3, wob: 0 });
  const strokes = n === 1 ? [[[-11, -10], [3, -20], [3, 20]], [[-10, 20], [16, 20]]] : [[[-14, -10], [-8, -19], [7, -19], [14, -10], [10, 0], [-15, 20], [16, 20]]];
  for (const q of strokes) P.line(q.map(([a, b]) => [x + a * k, y + b * k, 1]), Array(q.length).fill(8 * k), col, { wob: 0 });
}
