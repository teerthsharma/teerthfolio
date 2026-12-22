// The proof: two loops of braid, linked. Under load a loop is a teardrop: a fat belly by its hand, drawn into one hard V where it
// bears on the other. Aqua passes over at the top, pink at the bottom.
import { curve, mix } from "../painter.js";
import { hash } from "./seal-head.js";
import { ROPE } from "./tide-knotter.js";

const INK = "#1a1020";
const at = (x, y, w, corner) => Object.assign(corner ? [x, y, 1] : [x, y], { w });
const clamp = (v) => Math.min(1, Math.max(0, v));

// s = -1 the left loop, 1 the right. pull drags the bearing point toward the left grip, so the right loop draws out long and thin;
// depth scales the two ends for a low diagonal view
export function outline(s, { l, r, H = 140, d, w = 24, bite = 0.3, hit = -1, pull = 0, depth = [1, 1] }) {
  const D = Math.hypot(r[0] - l[0], r[1] - l[1]), ux = (r[0] - l[0]) / D, uy = (r[1] - l[1]) / D, c = 0.5 - 0.13 * pull;
  const bounce = hit >= 0 ? Math.exp(-hit * 3) * Math.sin(hit * 24) : 0, o = (d ?? D * 0.075) * (1 - 0.3 * bounce);
  // the two are not twins: the left belly is deep, the right one slim
  const len = (s < 0 ? c : 1 - c) * D, h = H * (s < 0 ? 1.18 : 0.78) * (1 + 0.24 * bounce), grip = s < 0 ? l : r;
  // x runs from this loop's grip toward the middle and past it, y across
  const P = (x, y, k, corner) => {
    const along = s < 0 ? x : D - x, z = mix(depth[0], depth[1], clamp(along / D));
    return at(l[0] + ux * along - uy * y * z, l[1] + uy * along + ux * y * z, k * z, corner);
  };
  const apex = len + o, thin = 1 - 0.3 * Math.min(1, bite), tipW = w * (1 - 0.35 * bite);
  // on the line from the belly to the tip, so the loaded sides are dead straight
  const taut = (f, k) => [len * f, h * 0.88 * (apex - len * f) / (apex - len * 0.52), k];
  const top = [
    [len * 0.04, h * 0.1, 0.72], [len * 0.07, h * 0.52, 0.95], [len * 0.18, h * 0.93, 1.06], [len * 0.34, h * 1.02, 1.04],
    taut(0.52, 0.9), taut(0.68, thin), taut(0.84, thin), [apex - tipW * 1.5, h * 0.88 * tipW * 1.5 / (apex - len * 0.52), 1.12],
  ];
  const skew = s < 0 ? 0.9 : 1.12;
  return [
    P(0, 0, 0.7, true), ...top.map(([x, y, k]) => P(x, -y, k)), P(apex, 0, 1.18, true),
    ...top.map(([x, y, k]) => P(x, y * skew, k)).reverse(), at(grip[0], grip[1], 0.7 * mix(depth[0], depth[1], s < 0 ? 0 : 1), true),
  ];
}

const segs = (c, n = 12) => { const out = []; for (let i = 0; i < c.length - 1; i += n) out.push(c.slice(i, i + n + 1)); return out; };
const stroke = (P, c, W, col, o) => P.line(c.map(([x, y]) => [x, y]), c.map((p) => p[2] * W), col, { step: 999, ...o });
const ink = (P, c, w) => { for (const q of segs(c)) stroke(P, q, w * 1.55, INK, { wob: 0.2 }); };
function body(P, c, w, col) {
  for (const q of segs(c)) stroke(P, q, w, col, { wob: 0.2 });
  // the under side turned from the light, so it reads as rope and not as a tube of light
  for (const q of segs(c)) stroke(P, q.map(([x, y, k]) => [x + w * k * 0.1, y + w * k * 0.22, k]), w * 0.42, INK, { a1: 0.28, wob: 0.2 });
  for (let i = 1; i < c.length; i++) {
    const [x, y, k] = c[i], dx = x - c[i - 1][0], dy = y - c[i - 1][1], L = Math.hypot(dx, dy);
    if (L < 0.5) continue;
    const ux = dx / L, uy = dy / L, W = w * k, h = W * 0.46, s = i % 2 ? 1 : -1;
    P.line([[x - uy * h * s - ux * W * 0.34, y + ux * h * s - uy * W * 0.34], [x + ux * W * 0.34, y + uy * W * 0.34]], [W * 0.22, W * 0.11], INK, { a1: 0.72, wob: 0 });
  }
  for (const q of segs(c)) stroke(P, q.map(([x, y, k]) => [x - w * k * 0.12, y - w * k * 0.22, k]), w * 0.16, [1.5, 1.7, 1.8], { a1: 0.45, wob: 0.2 });
}
// a strand torn out of the braid: a notch where it broke, then thin fibres that whip open in eight frames and droop
function frayed(P, x, y, a, curl, len, w, col, age, t, inward) {
  const open = 1 - (1 - clamp(age / 0.33)) ** 3, droop = clamp((age - 0.3) / 0.6);
  const nx = Math.cos(inward), ny = Math.sin(inward), bite = w * 2.3 * clamp(age * 8);
  P.fill([[x - ny * w * 0.9 - nx * w * 0.5, y + nx * w * 0.9 - ny * w * 0.5, 1], [x + nx * bite, y + ny * bite, 1], [x + ny * w * 0.9 - nx * w * 0.5, y - nx * w * 0.9 - ny * w * 0.5, 1], [x - nx * w * 0.2, y - ny * w * 0.2]], { col: INK, wob: 0.6 });
  for (let f = 0; f < 4; f++) {
    const spread = (f - 1.5) * 0.34, L = len * (0.25 + 0.75 * open) * (0.6 + 0.4 * hash(f * 7 + w)), q = [[x + nx * bite * 0.4, y + ny * bite * 0.4]];
    let [X, Y] = q[0];
    for (let j = 1; j <= 8; j++) {
      const u = j / 8, free = a + spread * (0.4 + u) + curl * u * u * 5 * (1 - open) + 0.5 * Math.sin(u * 5 - t * 13 + f * 2) * u * (1 - 0.4 * droop);
      const down = Math.atan2(Math.sin(1.5708 - free), Math.cos(1.5708 - free)), b = free + down * droop * u * 0.85;
      X += Math.cos(b) * L / 8; Y += Math.sin(b) * L / 8; q.push([X, Y]);
    }
    P.line(q, [w * 0.7, w * 0.42, 0], INK, { wob: 0 });
    P.line(q, [w * 0.38, w * 0.22, 0], col, { wob: 0 });
  }
  for (const d of [0.9, 1.9]) {
    const cx = x + Math.cos(a) * w * d * open, cy = y + Math.sin(a) * w * d * open;
    P.line([[cx - Math.cos(a - 0.7) * w * 0.7, cy - Math.sin(a - 0.7) * w * 0.7], [cx, cy], [cx - Math.cos(a + 0.7) * w * 0.7, cy - Math.sin(a + 0.7) * w * 0.7]], [w * 0.16, w * 0.26, w * 0.16], INK, { wob: 0 });
  }
}
const star = (P, x, y, r) => P.fill([[x - r, y, 1], [x - r * 0.14, y - r * 0.14], [x, y - r, 1], [x + r * 0.14, y - r * 0.14], [x + r, y, 1], [x + r * 0.14, y + r * 0.14], [x, y + r, 1], [x - r * 0.14, y + r * 0.14]], { col: [1.9, 1.9, 1.8], add: 0.8, soft: 1.2, wob: 0 });
const loops = (g, w) => [-1, 1].map((s) => curve(outline(s, g), false, w * 0.5));
const bearing = ({ l, r, pull = 0 }) => { const c = 0.5 - 0.13 * pull; return [mix(l[0], r[0], c), mix(l[1], r[1], c)]; };

// where the two cross: the pink point nearest the aqua cord, above and below the bearing
function crossings({ l, r, d, pull }, A, B) {
  const [mx, my] = bearing({ l, r, pull }), D = Math.hypot(r[0] - l[0], r[1] - l[1]), ux = (r[0] - l[0]) / D, uy = (r[1] - l[1]) / D, o = d ?? D * 0.075;
  return [-1, 1].map((v) => {
    let best = 1e12, k = 0;
    B.forEach(([x, y], i) => { if (Math.abs((x - mx) * ux + (y - my) * uy) > o * 0.85 || ((y - my) * ux - (x - mx) * uy) * v < 0) return; for (const [u, z] of A) { const q = (x - u) ** 2 + (y - z) ** 2; if (q < best) { best = q; k = i; } } });
    return k;
  });
}
// the two loops as flat shapes, for impact frames; a sliver of the ground round the cord on top keeps them two
export function flat(P, g, col, bg) {
  const { w = 24 } = g, [A, B] = loops(g, w), W = w * 1.15;
  for (const c of [A, B]) for (const q of segs(c)) stroke(P, q, W, col, { wob: 0 });
  crossings(g, A, B).forEach((k, i) => {
    const [x, y] = B[k], near = A.reduce((b, p, j) => (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(A[b][0] - x, A[b][1] - y) ? j : b), 0);
    const [c, at] = i ? [B, k] : [A, near], piece = (n) => c.slice(Math.max(0, at - n), at + n + 1);
    stroke(P, piece(2), W * 1.6, bg, { wob: 0 }); stroke(P, piece(4), W, col, { wob: 0 });
  });
}

// l, r: where each loop is held. H: half height. bite: how hard they are cinched. hit, snap: seconds since (below 0: not yet)
export function linked(P, g) {
  const { w = 24, t = 0, glow = 1, bite = 0.3, hit = -1, snap = -1, cols = [ROPE.a, ROPE.b], l, r } = g;
  const [A, B] = loops(g, w);
  if (glow > 0) for (const [c, col] of [[B, cols[1]], [A, cols[0]]]) for (const q of segs(c, 24)) stroke(P, q, w * 2.6, col, { add: 1, soft: w * 1.3, a1: 0.07 * glow, wob: 0 });
  for (const [c, col] of [[B, cols[1]], [A, cols[0]]]) { ink(P, c, w); body(P, c, w, col); }
  const [mx, my] = bearing(g), D = Math.hypot(r[0] - l[0], r[1] - l[1]), ux = (r[0] - l[0]) / D, uy = (r[1] - l[1]) / D, o = g.d ?? D * 0.075;
  const along = (x, y) => (x - mx) * ux + (y - my) * uy, across = (x, y) => (y - my) * ux - (x - mx) * uy;
  const cross = crossings(g, A, B);
  const k = cross[1], n = 3;
  // pink comes over at the bottom: its ink over a short piece, its body over a longer one, so no end of the piece shows
  ink(P, B.slice(Math.max(0, k - n), k + n + 1), w);
  body(P, B.slice(Math.max(0, k - n - 1), k + n + 2), w, cols[1]);
  // the two sharp bights bite: stress strokes thrown off each, redrawn on twos
  if (bite > 0.45) for (const s of [-1, 1]) {
    const x = mx - s * (o + w * 0.9) * ux, y = my - s * (o + w * 0.9) * uy, base = Math.atan2(uy, ux) + (s < 0 ? 0 : Math.PI), j = Math.floor(t * 12);
    for (const i of [-1, 1]) {
      const a = base + i * 0.7, r0 = w * (1.2 + 0.3 * hash(i + j)), r1 = r0 + w * (0.4 + 0.6 * hash(i * 3 + j)) * bite;
      P.line([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], [w * 0.2, 0], [1.8, 1.7, 1.6], { wob: 0 });
    }
  }
  if (snap >= 0) {
    // four strands burst from the braid just outside the crossings
    const rot = Math.atan2(uy, ux);
    [[A, cols[0], -1, -1], [A, cols[0], -1, 1], [B, cols[1], 1, -1], [B, cols[1], 1, 1]].forEach(([c, col, s, v], j) => {
      const want = s * (o + w * 2.6);
      let best = 1e12, p = c[0];
      for (const q of c) { const e = Math.abs(along(q[0], q[1]) - want); if (across(q[0], q[1]) * v > 0 && e < best) { best = e; p = q; } }
      // sit on the outer edge of the braid, the notch cutting inward
      const out = rot + v * 1.5708, edge = w * 0.55;
      const a = rot + (s < 0 ? Math.PI - v * -0.95 : v * 0.95);
      frayed(P, p[0] + Math.cos(out) * edge, p[1] + Math.sin(out) * edge, a, s * v, w * (4.5 + 1.5 * hash(j + 3)), w * 0.52, col, snap, t, out + Math.PI);
    });
  }
  if (hit >= 0 && hit < 1.2) for (const i of cross) {
    const [x, y] = B[i];
    for (let j = 0; j < 8; j++) {
      const v = y < my ? -1 : 1, a = v * 1.5708 + (hash(j + v * 5) - 0.5) * 3.2, dist = w * (2 + 9 * hash(j + 2)) * (1 - Math.exp(-hit * 5)), X = x + Math.cos(a) * dist + 6 * Math.sin(j + t * 7), Y = y + Math.sin(a) * dist + 70 * hit * hit, q = w * 0.4 * (1 - hit / 1.2);
      if (q > 1) P.line([[X - Math.cos(a) * q * 2, Y - q * 2], [X + 5 * Math.sin(j + t * 20), Y], [X, Y + q * 1.6]], [0, q, 0], j % 2 ? cols[0] : cols[1], { wob: 0 });
    }
    if (hit < 0.17) star(P, x, y + (y < my ? -1 : 1) * w * 3.6, w * 1.5 * (1 - hit * 3));
  }
}
