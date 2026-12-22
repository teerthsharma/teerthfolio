// KITE's move: the fork-rail in a black rubber fist, its charge, and the field that closes to right angles.
import { mix } from "../painter.js";

const INK = "#140d1c";
const GLOVE = { base: "#1c2247", lit: "#4553a0", dark: "#0c0e24" };
const COPPER = { base: "#d98a45", lit: "#ffd9a0", dark: "#7c3f22" };
const ARC = [0.7, 2.1, 2.6], CORE = [2.4, 2.7, 2.8];
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const oval = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// fork-local coordinates: the grip at (0, 0), the prongs toward -y, the charge between their ends
export const FORK = { ball: [0, -300] };

// a jagged arc from a to b, re-struck twelve times a second
export function bolt(P, a, b, t, seed = 0, w = 5, amp = 0.16) {
  const f = Math.floor((t ?? 0) * 12), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const q = Array.from({ length: 9 }, (_, i) => { const u = i / 8, k = (hash(seed * 31 + i * 7 + f * 13) - 0.5) * L * amp * 2 * Math.sin(u * 3.1416); return [a[0] + dx * u - (dy / L) * k, a[1] + dy * u + (dx / L) * k, 1]; });
  P.line(q, [0, w * 4, w * 3, 0], [0.1, 0.8, 1.6], { add: 1, soft: w * 2, a1: 0.45, wob: 0 });
  P.line(q, [w * 0.4, w * 1.4, w, 0], ARC, { wob: 0 });
  P.line(q, [0, w * 0.6, w * 0.4, 0], CORE, { wob: 0 });
}

// o: x, y (the fist), ang (0 = prongs up), k (size), charge 0..1, t, rim
export function fork(P, o = {}) {
  const { x = 640, y = 500, ang = 0, k = 1, charge = 1, t = 0, rim = "#5ff0ff", spin = 0 } = o, c = Math.cos(ang), s = Math.sin(ang), cs = Math.cos(spin), ss = Math.sin(spin);
  const at = (px, py) => [x + (px * c - py * s) * k, y + (px * s + py * c) * k, k];
  P.with((px, py) => at(px * cs - py * ss, px * ss + py * cs), () => {
    const metal = { ink: INK, inkW: 3, shade: COPPER.dark, shadeW: 14, light: [-0.8, -0.5], rim: COPPER.lit, rimW: 5, rimDir: [-c, s] };
    // grip and pommel
    P.fill([[-17, -96], [17, -96], [20, 90], [-20, 90]], { ...metal, col: COPPER.base });
    P.fill(oval(0, 92, 28, 19), { ...metal, col: COPPER.base });
    // the yoke and two rails
    for (const m of [1, -1]) {
      const rail = [[m * 6, -92, 1], [m * 46, -108], [m * 66, -150], [m * 66, -350], [m * 52, -398, 1], [m * 42, -350], [m * 40, -168], [m * 26, -134], [m * 4, -124]];
      P.fill(rail, { ...metal, col: COPPER.base });
      P.line([[m * 56, -160], [m * 56, -340]], [2.4, 3, 2], COPPER.lit, {});
      for (let i = 0; i < 6; i++) {
        const yy = -182 - i * 26;
        P.line([[m * 36, yy + 6], [m * 54, yy + 2], [m * 72, yy - 8]], [10, 10], INK, {});
        P.line([[m * 37, yy + 5], [m * 54, yy + 1], [m * 71, yy - 8]], [5.5, 5.5], i % 2 ? COPPER.lit : COPPER.base, {});
      }
    }
    P.fill([[-30, -138], [30, -138], [34, -90], [-34, -90]], { col: GLOVE.base, ink: INK, inkW: 3, rim: GLOVE.lit, rimW: 6, rimDir: [-0.7, -0.7] });
    P.fill(oval(0, -114, 11), { col: ARC, ink: INK, inkW: 2.4 });
    // the hand does not turn with a spinning rail
    P.with((px, py) => [px * cs + py * ss, -px * ss + py * cs], () => fist(P, c, s, rim, o.lift, o.mitt));
    // charge: the iron slug seated between the rails, arcs climbing them to it
    if (charge > 0.01) {
      const [bx, by] = FORK.ball, at = by + 90 * (1 - charge);
      P.fill(oval(bx, at, 86), { col: [0.15, 0.9, 1.5], add: 1, a1: 0.5 * charge, soft: 62, wob: 0 });
      for (let i = 0; i < 3; i++) { const yy = -190 - i * 30 - 20 * hash(i + Math.floor(t * 12)); bolt(P, [-46, yy], [46, yy - 30], t, i + 2, 3.2 * charge); }
      for (const [i, q] of [[0, [-52, -392]], [1, [54, -394]], [2, [-50, at + 20]], [3, [50, at]]]) bolt(P, [(i % 2 ? 1 : -1) * 18, at], q, t, i + 11, 3 * charge);
      slug(P, bx, at, 0, 1.15);
    }
  });
}

// the bolt of iron: a hex-headed cylinder, black, its nose run hot. ang 0: nose up
export function slug(P, x, y, ang = 0, k = 1) {
  const c = Math.cos(ang), s = Math.sin(ang);
  P.with((px, py) => [x + (px * c - py * s) * k, y + (px * s + py * c) * k, k], () => {
    const iron = { col: "#1d1b28", ink: INK, inkW: 4.5, shade: "#07060c", shadeW: 16, light: [-0.8, -0.4], rim: [2.6, 1.0, 0.15], rimW: 6, rimDir: [s, -c], wob: 0 };
    P.fill([[-21, -30, 1], [-13, -44], [0, -49], [13, -44], [21, -30, 1], [21, 22, 1], [-21, 22, 1]], iron);
    P.fill([[-33, 20, 1], [33, 20, 1], [37, 34], [31, 48, 1], [-31, 48, 1], [-37, 34]], iron);
    for (const x0 of [-12, 12]) P.line([[x0, 22], [x0, 46]], [2.6, 2.6], "#55546c", { wob: 0 });
    P.line([[-11, -30], [-11, 14]], [0, 6, 0], "#8d93b4", { wob: 0 });
    P.line([[-19, -32], [-10, -43], [0, -46], [10, -43], [19, -32]], [0, 7, 0], [2.8, 2.1, 0.7], { wob: 0 });
  });
}

// a black rubber fist round a grip that runs along y, prongs toward -y. lift raises the forefinger to take a new grip
export function fist(P, c, s, rim, lift = 0, mitt = false) {
  // the fist: palm behind the grip, four fingers round it, the thumb over the top
  const g = { col: GLOVE.base, ink: INK, inkW: 3, shade: GLOVE.dark, shadeW: 18, light: [-0.6, -0.8], rim, rimW: 4.5, rimDir: [c * 0.9 - s * 0.4, -s * 0.9 - c * 0.4] };
  P.fill([[-46, -56], [-4, -66], [44, -48], [62, -4], [58, 56], [36, 84], [-20, 86], [-50, 50]], g);
  if (mitt) {
    P.fill([[34, -58], [-28, -68], [-72, -40], [-82, 14], [-68, 66], [-30, 92], [26, 80]], g);
    for (const y of [-20, 22, 56]) P.line([[-74, y], [-52, y + 6], [-28, y + 4]], [0, 4.5, 0], INK);
    P.fill(oval(-44, -30, 20, 12), { col: GLOVE.lit, a1: 0.85 });
  } else for (let i = 0; i < 4; i++) {
    const yy = -52 + i * 33, out = [0, 4, 2, -6][i] + (i ? 0 : lift * 34);
    const f = [[30, yy - 2], [-8, yy - 6], [-50 - out, yy - 1], [-62 - out, yy + 13], [-50 - out, yy + 27], [-10, yy + 30], [28, yy + 27]];
    P.fill(f, g);
    P.line([[-42 - out, yy + 3], [-52 - out, yy + 13], [-44 - out, yy + 23]], [0, 2.4, 0], INK, {});
    P.fill(oval(-30 - out * 0.5, yy + 9, 13, 6), { clip: f, col: GLOVE.lit, a1: 0.85 });
  }
  // the thumb over the top of the grip, its root creased into the palm
  P.fill([[60, 22], [64, -18], [48, -48], [14, -64], [-18, -60], [-28, -46], [-16, -36], [8, -38], [28, -26], [34, -2], [38, 24]], g);
  P.line([[38, 26], [34, 2], [40, -16]], [0, 4.5, 0], INK, {});
  P.line([[-18, -52], [12, -54], [40, -40]], [0, 5, 0], GLOVE.lit, {});
}

// The rail thrust at the lens, seen three-quarter: the two tines swell as they come forward, the fist and grip behind the yoke.
export function forkThree(P, o = {}) {
  P.with((x, y) => [x, y - 40, 1], () => thrust(P, o));
}
function thrust(P, o) {
  const { charge = 1, t = 0, rim = "#5ff0ff" } = o;
  const metal = { ink: INK, inkW: 4.5, shade: COPPER.dark, shadeW: 24, light: [-0.3, -0.95], rim: COPPER.lit, rimW: 7, rimDir: [0, -1] };
  const tine = (a, b, w0, w1) => {
    const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]];
    const at = (k, v, x = 0, c) => [a[0] + d[0] * k + n[0] * v + u[0] * x, a[1] + d[1] * k + n[1] * v + u[1] * x, c], w = (k) => mix(w0, w1, k) / 2;
    P.fill([at(0, w(0), 0, 1), at(0.5, w(0.5)), at(1, w(1), 0, 1), at(1, 0, w1 * 0.2), at(1, -w(1), 0, 1), at(0.5, -w(0.5)), at(0, -w(0), 0, 1)], { ...metal, col: COPPER.base, col2: COPPER.dark, grad: [...at(1, 0), ...at(0, 0)] });
    P.line([at(0.05, -w(0) * 0.4), at(0.95, -w(1) * 0.45)], [2, w1 * 0.14, 2], COPPER.lit);
    for (let i = 0; i < 5; i++) {
      const k = 0.14 + i * 0.16 + i * i * 0.006, h = w(k) + 6, q = [at(k, -h), at(k, -h * 0.5, h * 0.34), at(k, 0, h * 0.46), at(k, h * 0.5, h * 0.34), at(k, h)], wide = 5 + 15 * k;
      P.line(q, [wide, wide + 6, wide], INK);
      P.line(q, [wide - 5, wide, wide - 5], i % 2 ? COPPER.lit : COPPER.base);
    }
    // the near end faces the lens: a cap with a live slot
    const cap = (r) => Array.from({ length: 18 }, (_, i) => { const q = (i / 18) * 6.283; return at(1, r * w1 * 0.5 * Math.cos(q), r * w1 * 0.26 * Math.sin(q)); });
    P.fill(cap(1), { ...metal, col: COPPER.lit, shadeW: 14 });
    P.fill(cap(0.55), { col: ARC, ink: INK, inkW: 3 });
  };
  const hub = [500, 530], slot = [318, 516];
  if (charge > 0.01) P.fill(oval(...slot, 150, 120), { col: [0.15, 0.9, 1.5], add: 1, a1: 0.32 * charge, soft: 80, wob: 0 });
  tine([476, 496], [236, 390], 34, 78);
  // the grip running back to the pommel behind the little finger
  P.fill([[hub[0], hub[1] - 20, 1], [606, 540, 1], [600, 578, 1], [hub[0], hub[1] + 20, 1]], { ...metal, col: COPPER.dark });
  P.fill(oval(608, 560, 22, 30), { ...metal, col: COPPER.base });
  const a = -1.36, c = Math.cos(a), s = Math.sin(a);
  P.with((x, y) => [548 + (x * c - y * s) * 1.12, 545 + (x * s + y * c) * 1.12, 1.12], () => fist(P, c, s, rim));
  P.fill([[462, 462, 1], [508, 470], [524, 500], [526, 570], [506, 600], [464, 590, 1], [478, 552], [492, 530], [478, 506]], { ...metal, col: COPPER.base });
  P.fill(oval(505, 532, 24), { col: GLOVE.base, ink: INK, inkW: 3.4, rim: GLOVE.lit, rimW: 6, rimDir: [-0.7, -0.7] });
  P.fill(oval(505, 532, 11), { col: ARC, ink: INK, inkW: 2.4 });
  if (charge > 0.01) {
    for (const [i, q] of [[0, [284, 418]], [1, [392, 458]], [2, [276, 590]], [3, [396, 572]]]) bolt(P, slot, q, t, i + 70, 4.2 * charge);
    slug(P, ...slot, -1.5708 - 0.04, 1.7);
  }
  tine([478, 566], [214, 612], 40, 94);
}

// The field around (x, y): rings and rays. lock 0: bent and drifting. lock 1: true circles, true radii, every crossing square.
export function field(P, o = {}) {
  const { x = 640, y = 360, r = 200, lock = 0, t = 0, a = 1, seed = 0 } = o, loose = 1 - lock;
  const at = (ang, d, i) => { const w = loose * (0.3 * Math.sin(ang * 3 + t * 3 + i * 1.7) + 0.2 * Math.sin(d * 0.03 - t * 4 + i)), q = ang + loose * (d / r) * (1.3 + 0.4 * Math.sin(i + seed)), dd = d * (1 + w * 0.6); return [x + dd * Math.cos(q), y + dd * Math.sin(q), 1]; };
  const stroke = (pts, col, w) => { P.line(pts, [w * 3, w * 3], col, { add: 1, soft: w * 2, a1: 0.25 * a, wob: 0 }); P.line(pts, [w * 0.6, w, w * 0.6], col, { a1: a, wob: 0 }); };
  const RINGS = [0.36, 0.66, 1], RAYS = 12;
  RINGS.forEach((k, i) => stroke(Array.from({ length: 65 }, (_, j) => at((j / 64) * 6.283, r * k, i)), [0.5, 1.9, 2.4], 3.4));
  for (let i = 0; i < RAYS; i++) stroke(Array.from({ length: 20 }, (_, j) => at((i / RAYS) * 6.283 + 0.13, mix(r * 0.2, r * 1.2, j / 19), i + 5)), [2.4, 1.5, 0.45], 2.6);
  if (lock < 0.96) return;
  // the square marks where they meet
  const m = 13;
  for (let i = 0; i < RAYS; i++) for (const k of RINGS) {
    const q = (i / RAYS) * 6.283 + 0.13, c = Math.cos(q), s = Math.sin(q), px = x + r * k * c, py = y + r * k * s;
    P.line([[px + c * m, py + s * m, 1], [px + (c - s) * m, py + (s + c) * m, 1], [px - s * m, py + c * m, 1]], [2.4, 2.4], CORE, { a1: a, wob: 0 });
  }
}

// the forearm housing that makes the rail part of the arm: a copper jacket wound with coil, a cell, a lead to the pommel
export function bracer(P, e, w, o = {}) {
  const { t = 0, charge = 1, rim = "#5ff0ff", to } = o, dx = w[0] - e[0], dy = w[1] - e[1], L = Math.hypot(dx, dy) || 1, d = [dx / L, dy / L], n = [-d[1], d[0]];
  const at = (u, v, c) => [e[0] + dx * u + n[0] * v, e[1] + dy * u + n[1] * v, c];
  const cable = [at(0.2, 30), [(e[0] + to[0]) / 2 + 30 * Math.sin(t * 3), Math.max(e[1], to[1]) + 62], to];
  P.line(cable, [13, 13, 13], INK); P.line(cable, [7, 7, 7], COPPER.dark); P.line(cable, [0, 2.4, 0], COPPER.lit);
  const jacket = [at(0.18, -46, 1), at(0.5, -52), at(0.82, -44, 1), at(0.82, 44, 1), at(0.5, 52), at(0.18, 46, 1)];
  P.fill(jacket, { col: COPPER.base, ink: INK, inkW: 3.4, tex: 0.25, shade: COPPER.dark, shadeW: 30, light: [-0.7, -0.7], rim, rimW: 7, rimDir: [0.7, 0.7] });
  for (let i = 0; i < 6; i++) { const u = 0.27 + i * 0.095; P.line([at(u - 0.02, -56), at(u + 0.01, 0), at(u + 0.04, 56)], [9, 12, 9], INK, { clip: jacket }); P.line([at(u - 0.02, -56), at(u + 0.01, 0), at(u + 0.04, 56)], [4, 7, 4], i % 2 ? COPPER.lit : GLOVE.lit, { clip: jacket }); }
  const cell = [at(0.34, -12, 1), at(0.68, -12, 1), at(0.68, 12, 1), at(0.34, 12, 1)];
  P.fill(cell, { col: GLOVE.dark, ink: INK, inkW: 2.6 });
  const n5 = Math.round(5 * charge);
  for (let i = 0; i < n5; i++) { const u = 0.37 + i * 0.062; P.fill([at(u, -7, 1), at(u + 0.04, -7, 1), at(u + 0.04, 7, 1), at(u, 7, 1)], { col: ARC, wob: 0 }); }
  if (charge > 0.5) { bolt(P, at(0.2, -40), at(0.85, -30), t, 41, 2.6 * charge, 0.2); bolt(P, at(0.3, 46), at(0.95, 38), t, 57, 2.2 * charge, 0.22); }
}

// the cell strapped on top of the forearm: two bands round the sleeve, a copper block with its charge, a lead to the pommel
export function strap(P, e, w, o = {}) {
  const { t = 0, charge = 1, rim = "#5ff0ff", to } = o, dx = w[0] - e[0], dy = w[1] - e[1], L = Math.hypot(dx, dy) || 1, d = [dx / L, dy / L];
  const n = d[0] < 0 ? [-d[1], d[0]] : [d[1], -d[0]]; // the side of the arm that faces up
  const at = (u, v, c) => [e[0] + dx * u + n[0] * v, e[1] + dy * u + n[1] * v, c];
  const cable = [at(0.2, 50), [(e[0] + to[0]) / 2 + 20 * Math.sin(t * 3), Math.max(e[1], to[1]) + 52], to];
  P.line(cable, [12, 12, 12], INK); P.line(cable, [6.5, 6.5, 6.5], COPPER.dark); P.line(cable, [0, 2.4, 0], COPPER.lit);
  for (const u of [0.1, 0.46]) { const q = [at(u, 48), at(u + 0.03, 6), at(u, -46)]; P.line(q, [17, 17, 17], INK); P.line(q, [10, 10, 10], COPPER.dark); }
  // the navy storm cuff just behind the glove, its pale band behind that
  P.fill([at(0.68, -48, 1), at(0.98, -42, 1), at(0.98, 42, 1), at(0.68, 48, 1)], { col: GLOVE.base, ink: INK, inkW: 3.4, shade: GLOVE.dark, shadeW: 26, light: [-0.4, -0.9], rim, rimW: 6, rimDir: [0, -1] });
  P.fill([at(0.62, -50, 1), at(0.69, -49, 1), at(0.69, 49, 1), at(0.62, 50, 1)], { col: "#bfe9f2", ink: INK, inkW: 2.4 });
  const cell = [at(0.02, 32, 1), at(0.07, 72), at(0.32, 84), at(0.56, 70), at(0.56, 32, 1), at(0.3, 40)];
  P.fill(cell, { col: COPPER.base, ink: INK, inkW: 3.4, tex: 0.25, shade: COPPER.dark, shadeW: 20, light: [-0.4, -0.9], rim, rimW: 6, rimDir: [0, -1] });
  for (let i = 0; i < 5; i++) { const u = 0.08 + i * 0.09; P.line([at(u, 32), at(u + 0.02, 58), at(u + 0.03, 86)], [6, 6, 6], INK, { clip: cell }); P.line([at(u, 32), at(u + 0.02, 58), at(u + 0.03, 86)], [2.6, 2.6, 2.6], i % 2 ? COPPER.lit : GLOVE.lit, { clip: cell }); }
  P.fill([at(0.08, 42, 1), at(0.52, 42, 1), at(0.52, 64, 1), at(0.08, 64, 1)], { col: GLOVE.dark, ink: INK, inkW: 2.6 });
  for (let i = 0; i < Math.round(5 * charge); i++) { const u = 0.11 + i * 0.08; P.fill([at(u, 47, 1), at(u + 0.052, 47, 1), at(u + 0.052, 59, 1), at(u, 59, 1)], { col: ARC, wob: 0 }); }
  if (charge > 0.5) { bolt(P, at(0.1, 74), at(0.9, 52), t, 41, 2.6 * charge, 0.22); bolt(P, at(0.2, -40), at(0.95, -34), t, 57, 2 * charge, 0.2); }
}

// the sleeve of air round the arm from a to b: u along it, q round it
function sleeveAir(o) {
  const { a = [236, 668], b = [358, 212], r = 120, spin = 0 } = o;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, d = [dx / L, dy / L], n = [-d[1], d[0]];
  const at = (u, q) => { const v = r * Math.cos(q), z = r * 0.34 * Math.sin(q); return [a[0] + d[0] * (u * L + z) + n[0] * v, a[1] + d[1] * (u * L + z) + n[1] * v, 1]; };
  return { at, L, r, slide: (spin * 0.11) % 0.19, turnBy: spin * 0.9 };
}
// The proof round the arm: rings (one field) and lines (the other). lock 0: both wound askew, crossing at any angle.
// lock 1: rings square to the axis, lines along it. Draw "back" before the arm and "front" after it.
export function armField(P, o = {}) {
  const { lock = 0, t = 0, alpha = 1, side = "front" } = o, front = side === "front", { at, L, r, slide, turnBy } = sleeveAir(o);
  const stroke = (pts, col, w) => { if (pts.length < 2) return; const k = front ? 1 : 0.4; P.line(pts, [w * 3, w * 3], col, { add: 1, soft: w * 2, a1: 0.3 * alpha * k, wob: 0 }); P.line(pts, [w * 0.7, w, w * 0.7], col, { a1: alpha * k, wob: 0 }); };
  const q0 = front ? 0 : Math.PI, arc = (f) => Array.from({ length: 24 }, (_, j) => f(q0 + (j / 23) * Math.PI));
  if (lock < 0.96) {
    for (const [tilt, col] of [[0.75, [0.5, 1.9, 2.4]], [-0.8, [2.4, 1.5, 0.45]]]) for (let i = 0; i < 3; i++) stroke(arc((q) => at(0.24 + i * 0.26 + (tilt + 0.07 * Math.sin(t * 7 + i)) * Math.cos(q) * (r / L), q)), col, 4.2);
    return;
  }
  for (let i = 0; i < 5; i++) stroke(arc((q) => at(0.07 + i * 0.19 + slide, q)), [0.5, 1.9, 2.4], 3.6); // rings
  for (let i = 0; i < 7; i++) { // lines along the arm, only the half of each that is on this side
    const q = (i / 7) * 6.283 + 0.2 + turnBy;
    if (Math.sin(q) >= -0.02 === front) stroke([at(0, q), at(0.5, q), at(1, q)], [2.4, 1.5, 0.45], 3.4);
  }
  if (!front) return;
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) {
    const q = (i / 7) * 6.283 + 0.2 + turnBy, u = 0.07 + j * 0.19 + slide;
    if (Math.sin(q) < 0.25) continue;
    const s = 17 / L, sq = 17 / r;
    P.line([at(u + s, q), at(u + s, q + sq), at(u, q + sq)], [3.6, 3.6], CORE, { a1: alpha, wob: 0 });
  }
}
// one ring and one line lit where they cross, the right angle drawn along those two curves. k: how large the light is
export function crossing(P, o, k = 1) {
  const { at, L, r, slide, turnBy } = sleeveAir(o);
  const q = Array.from({ length: 7 }, (_, i) => (i / 7) * 6.283 + 0.2 + turnBy).reduce((best, v) => (Math.sin(v) > Math.sin(best) ? v : best));
  const u = 0.45 + slide * 0.5, s = (40 * k) / L, sq = (40 * k) / r;
  const ring = Array.from({ length: 24 }, (_, j) => at(u, (j / 23) * Math.PI)), line = [at(u - 0.34, q), at(u, q), at(u + 0.34, q)];
  for (const [pts, col] of [[ring, [0.6, 2.2, 2.6]], [line, [2.6, 1.9, 0.3]]]) {
    P.line(pts, [44 * k, 44 * k], col, { add: 1, soft: 20 * k, a1: 0.4, wob: 0 });
    P.line(pts, [5, 22 * k, 5], INK, { wob: 0 });
    P.line(pts, [2, 13 * k, 2], col, { wob: 0 });
  }
  const c = [at(u + s, q), at(u + s, q + sq), at(u, q + sq)];
  P.fill([at(u, q), ...c], { col: [2.4, 2.6, 2.8], a1: 0.55, wob: 0 });
  P.line(c, [18 * k, 18 * k, 18 * k], INK, { wob: 0 });
  P.line(c, [9 * k, 9 * k, 9 * k], CORE, { wob: 0 });
}
