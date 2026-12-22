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
  const { x = 640, y = 500, ang = 0, k = 1, charge = 1, t = 0, rim = "#5ff0ff" } = o, c = Math.cos(ang), s = Math.sin(ang);
  P.with((px, py) => [x + (px * c - py * s) * k, y + (px * s + py * c) * k, k], () => {
    const metal = { ink: INK, inkW: 3, shade: COPPER.dark, shadeW: 14, light: [-0.8, -0.5], rim: COPPER.lit, rimW: 5, rimDir: [-c, s] };
    // grip and pommel
    P.fill([[-17, -96], [17, -96], [20, 108], [-20, 108]], { ...metal, col: COPPER.base });
    P.fill(oval(0, 116, 30, 22), { ...metal, col: COPPER.base });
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
    // the fist: palm behind the grip, four fingers round it, the thumb over the top
    const g = { col: GLOVE.base, ink: INK, inkW: 3, shade: GLOVE.dark, shadeW: 18, light: [-0.6, -0.8], rim, rimW: 4.5, rimDir: [c * 0.9 - s * 0.4, -s * 0.9 - c * 0.4] };
    P.fill([[-46, -56], [-4, -66], [44, -48], [62, -4], [58, 56], [36, 84], [-20, 86], [-50, 50]], g);
    for (let i = 0; i < 4; i++) {
      const yy = -52 + i * 33, out = [0, 4, 2, -6][i];
      const f = [[30, yy - 2], [-8, yy - 6], [-50 - out, yy - 1], [-62 - out, yy + 13], [-50 - out, yy + 27], [-10, yy + 30], [28, yy + 27]];
      P.fill(f, g);
      P.line([[-42 - out, yy + 3], [-52 - out, yy + 13], [-44 - out, yy + 23]], [0, 2.4, 0], INK, {});
      P.fill(oval(-30 - out * 0.5, yy + 9, 13, 6), { clip: f, col: GLOVE.lit, a1: 0.85 });
    }
    P.fill([[52, -30], [26, -56], [-12, -58], [-36, -44], [-30, -28], [-4, -30], [18, -18], [34, 8], [56, 14]], g);
    P.line([[-20, -48], [4, -46], [26, -32]], [0, 4, 0], GLOVE.lit, {});
    P.fill([[38, -34], [56, -12], [54, 24], [36, 10]], { col: COPPER.base, ink: INK, inkW: 2.4, shade: COPPER.dark, shadeW: 10 });
    // charge: the slug hanging between the rails, arcs climbing them
    if (charge > 0.01) {
      const [bx, by] = FORK.ball, r = 30 * charge * (1 + 0.08 * Math.sin(t * 29));
      P.fill(oval(bx, by, r * 3.4), { col: [0.15, 0.9, 1.5], add: 1, a1: 0.5 * charge, soft: r * 2.6, wob: 0 });
      for (let i = 0; i < 3; i++) { const yy = -190 - i * 62 - 20 * hash(i + Math.floor(t * 12)); bolt(P, [-46, yy], [46, yy - 30], t, i + 2, 3.2 * charge); }
      for (const [i, q] of [[0, [-50, -390]], [1, [52, -392]], [2, [-42, -230]], [3, [42, -250]]]) bolt(P, [bx, by], q, t, i + 11, 3.6 * charge);
      P.fill(oval(bx, by, r), { col: CORE, ink: ARC, inkW: 5, wob: 2 });
      P.fill(oval(bx, by, r * 0.55), { col: "#ffc14a", col2: "#ff7a1a", grad: [bx, by - r, bx, by + r], wob: 0 });
      P.fill(oval(bx - r * 0.18, by - r * 0.2, r * 0.18), { col: CORE, wob: 0 });
    }
  });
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

// the rail seen down its length, the charge at (x, y): the coil as rings within rings, the two rail ends at the lens, the fist below
export function forkFront(P, o = {}) {
  const { x = 640, y = 520, k = 1, charge = 1, t = 0, rim = "#5ff0ff" } = o;
  P.with((px, py) => [x + px * k, y + py * k, k], () => {
    const g = { col: GLOVE.base, ink: INK, inkW: 3.6, shade: GLOVE.dark, shadeW: 24, light: [-0.3, -0.95], rim, rimW: 7, rimDir: [0, -1] };
    const r = 40 * Math.max(0.3, charge) * (1 + 0.07 * Math.sin(t * 29));
    // the palm behind the coil
    P.fill([[-96, 60], [-70, 10], [70, 10], [98, 64], [92, 170], [34, 204], [-48, 198], [-92, 154]], g);
    if (charge > 0.01) P.fill(oval(0, 0, 250, 250, 28), { col: [0.15, 0.9, 1.5], add: 1, a1: 0.42 * charge, soft: 150, wob: 0 });
    // the coil, seen end on: windings receding, night showing between them, the charge lighting their inner edges
    P.fill(oval(0, 0, 116, 116, 32), { col: "#070a18", a1: 0.7, soft: 14 });
    for (const [R, w, col] of [[118, 15, COPPER.base], [86, 11, COPPER.dark], [62, 8, COPPER.dark]]) {
      const ring = Array.from({ length: 33 }, (_, i) => [R * Math.cos((i / 32) * 6.283), R * Math.sin((i / 32) * 6.283)]);
      P.line(ring, [w + 7, w + 7], INK); P.line(ring, [w, w], col);
      P.line(ring.slice(17, 31), [0, w * 0.45, 0], COPPER.lit);
      P.line(Array.from({ length: 33 }, (_, i) => [(R - w * 0.3) * Math.cos((i / 32) * 6.283), (R - w * 0.3) * Math.sin((i / 32) * 6.283)]), [2.4, 2.4], ARC, { a1: 0.9 });
    }
    // the two rails run from deep in the coil out past the lens: small at the root, huge at the near end
    for (const m of [-1, 1]) {
      const beam = [[m * 36, -9, 1], [m * 208, -96, 1], [m * 208, 96, 1], [m * 36, 9, 1]];
      P.fill(beam, { col: COPPER.base, col2: COPPER.dark, grad: [m * 208, 0, m * 36, 0], ink: INK, inkW: 4.5, shade: COPPER.dark, shadeW: 40, light: [0, -1], rim: COPPER.lit, rimW: 9, rimDir: [0, -1] });
      for (let i = 1; i < 5; i++) { const u = i / 5, X = m * (36 + 172 * u), H = 9 + 87 * u; P.line([[X - m * 8 * u, -H - 6], [X + m * 8 * u, 0], [X - m * 8 * u, H + 6]], [9 * u + 3, 15 * u + 4, 9 * u + 3], INK); P.line([[X - m * 8 * u, -H - 4], [X + m * 8 * u, 0], [X - m * 8 * u, H + 4]], [4 * u + 2, 8 * u + 3, 4 * u + 2], i % 2 ? COPPER.lit : COPPER.base); }
      // the tine tip: a blade flung past the lens, two facets and a live slot
      const tine = [[m * 196, -110, 1], [m * 244, -118], [m * 322, 0, 1], [m * 244, 118], [m * 196, 110, 1]];
      P.fill(tine, { col: COPPER.lit, ink: INK, inkW: 5, rim: "#fff2d0", rimW: 8, rimDir: [-0.4, -0.9] });
      P.fill([[m * 196, 0, 1], [m * 322, 0, 1], [m * 244, 118], [m * 196, 110, 1]], { clip: tine, col: COPPER.base, ink: INK, inkW: 2.4 });
      P.line([[m * 214, -40], [m * 262, 0], [m * 214, 40]], [6, 12, 6], GLOVE.dark);
      P.line([[m * 214, -40], [m * 262, 0], [m * 214, 40]], [2, 5, 2], ARC);
    }
    // four fingers curled up under the coil, the thumb across them
    for (let i = 0; i < 4; i++) {
      const cx = -69 + i * 46, q = [[cx - 24, 134], [cx - 15, 114], [cx + 15, 114], [cx + 24, 136], [cx + 20, 188], [cx, 200], [cx - 20, 188]];
      P.fill(q, g);
      P.line([[cx - 16, 160], [cx, 167], [cx + 16, 160]], [0, 4, 0], INK);
      P.fill(oval(cx - 4, 130, 13, 8), { clip: q, col: GLOVE.lit });
    }
    P.fill([[-110, 130], [-62, 162], [2, 170], [20, 192], [-10, 214], [-74, 202], [-114, 168]], g);
    if (charge > 0.01) {
      for (const [i, q] of [[0, [-176, -30]], [1, [176, -30]], [2, [-170, 36]], [3, [170, 36]], [4, [-70, -170]], [5, [96, -150]], [6, [20, 120]]]) bolt(P, [0, 0], q, t, i + 70, 4 * charge);
      P.fill(oval(0, 0, r), { col: CORE, ink: ARC, inkW: 7, wob: 2 });
      P.fill(oval(0, 0, r * 0.55), { col: "#ffc14a", col2: "#ff7a1a", grad: [0, -r, 0, r], wob: 0 });
      P.fill(oval(-r * 0.18, -r * 0.2, r * 0.18), { col: CORE, wob: 0 });
    }
  });
}

// The proof round the arm from a to b: rings (one field) and lines (the other) on a sleeve of air of radius r.
// lock 0: both wound askew, crossing at any angle. lock 1: rings square to the axis, lines along it. Draw "back"
// before the arm and "front" after it.
export function armField(P, o = {}) {
  const { a = [236, 668], b = [358, 212], r = 120, lock = 0, t = 0, alpha = 1, side = "front" } = o, loose = 1 - lock, front = side === "front";
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, d = [dx / L, dy / L], n = [-d[1], d[0]];
  const at = (u, q) => { const v = r * Math.cos(q), z = r * 0.34 * Math.sin(q); return [a[0] + d[0] * (u * L + z) + n[0] * v, a[1] + d[1] * (u * L + z) + n[1] * v, 1]; };
  const stroke = (pts, col, w) => { if (pts.length < 2) return; const k = front ? 1 : 0.4; P.line(pts, [w * 3, w * 3], col, { add: 1, soft: w * 2, a1: 0.3 * alpha * k, wob: 0 }); P.line(pts, [w * 0.7, w, w * 0.7], col, { a1: alpha * k, wob: 0 }); };
  const q0 = front ? 0 : Math.PI;
  for (let i = 0; i < 5; i++) { // rings
    const u = 0.14 + i * 0.19;
    stroke(Array.from({ length: 24 }, (_, j) => { const q = q0 + (j / 23) * Math.PI; return at(u + loose * (0.13 * Math.sin(q * 2 + t * 4 + i) + 0.1 * (j / 23 - 0.5)), q); }), [0.5, 1.9, 2.4], 3.6);
  }
  const twist = loose * 3.4;
  for (let i = 0; i < 7; i++) { // lines along the arm, only the half of each that is on this side
    let run = [];
    for (let j = 0; j <= 30; j++) {
      const u = j / 30, q = (i / 7) * 6.283 + 0.2 + twist * (u - 0.5) + loose * 0.5 * Math.sin(u * 7 + t * 5 + i);
      if (Math.sin(q) >= -0.02 === front) run.push(at(u, q));
      else { stroke(run, [2.4, 1.5, 0.45], 3.4); run = []; }
    }
    stroke(run, [2.4, 1.5, 0.45], 3.4);
  }
  if (lock < 0.96 || !front) return;
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) {
    const q = (i / 7) * 6.283 + 0.2, u = 0.14 + j * 0.19;
    if (Math.sin(q) < 0.25) continue;
    const s = 17 / L, sq = 17 / r;
    P.line([at(u + s, q), at(u + s, q + sq), at(u, q + sq)], [3.6, 3.6], CORE, { a1: alpha, wob: 0 });
  }
}
