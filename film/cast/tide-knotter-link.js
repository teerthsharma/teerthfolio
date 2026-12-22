// The proof: two loops of braid, linked. Under load a loop is not round: a thin doubled lead, a flattened shoulder, then two
// taut lines into a sharp bight that hooks the other one. Aqua passes over at the top, pink at the bottom.
import { curve, mix } from "../painter.js";
import { hash } from "./seal-head.js";
import { ROPE } from "./tide-knotter.js";

const INK = "#1a1020";
const at = (x, y, w, corner) => Object.assign(corner ? [x, y, 1] : [x, y], { w });
const clamp = (v) => Math.min(1, Math.max(0, v));

// s = -1 the left loop, 1 the right: from the grip, over the top, round the bight and back underneath. pull drags the bearing
// point toward the left grip, so the right loop draws out long and thin; depth scales the two ends for a low diagonal view
export function outline(s, { l, r, H = 140, d, w = 24, bite = 0.3, hit = -1, pull = 0, depth = [1, 1] }) {
  const D = Math.hypot(r[0] - l[0], r[1] - l[1]), ux = (r[0] - l[0]) / D, uy = (r[1] - l[1]) / D, c = 0.5 - 0.13 * pull;
  const bounce = hit >= 0 ? Math.exp(-hit * 3) * Math.sin(hit * 24) : 0, o = (d ?? D * 0.075) * (1 - 0.3 * bounce);
  const len = (s < 0 ? c : 1 - c) * D, h = H * (s < 0 ? 1.12 : 0.86) * (1 + 0.24 * bounce), grip = s < 0 ? l : r;
  // x runs from this loop's grip toward the middle and past it, y across
  const P = (x, y, k, corner) => {
    const along = s < 0 ? x : D - x, z = mix(depth[0], depth[1], clamp(along / D));
    return at(l[0] + ux * along - uy * y * z, l[1] + uy * along + ux * y * z, k * z, corner);
  };
  const tipW = w * (1 - 0.35 * bite), apex = len + o, shoulder = len * 0.6, squeeze = 1 - 0.14 * bite;
  const top = [
    [len * 0.1, h * 0.03, 0.56], [len * 0.22, h * 0.05, 0.6], [len * 0.3, h * 0.11, 0.68],
    [len * 0.42, h * (0.56 - 0.06 * bite), 0.92], [shoulder * 0.88, h * 0.96, 1], [shoulder, h, 1, true], [len * 0.7, h * 0.94, 1, true],
    [mix(len * 0.7, apex, 0.5), h * 0.45 * squeeze, 0.94], [apex - tipW * 1.1, tipW * 0.72, 0.86, true],
  ];
  const skew = s < 0 ? 0.93 : 1.07;
  return [
    P(0, 0, 0.56, true), ...top.map(([x, y, k, q]) => P(x, -y, k, q)), P(apex, 0, 1.08),
    ...top.map(([x, y, k, q]) => P(x, y * skew, k, q)).reverse(), at(grip[0], grip[1], 0.56 * mix(depth[0], depth[1], s < 0 ? 0 : 1), true),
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
// a strand torn out of the braid: it whips open out of a curl in nine frames, then hangs
function frayed(P, x, y, a, curl, len, w, col, age, t) {
  const open = 1 - (1 - clamp(age / 0.38)) ** 3, droop = clamp((age - 0.3) / 0.6), L = len * (0.25 + 0.75 * open), q = [[x, y]];
  for (let j = 1; j <= 12; j++) {
    const u = j / 12, free = a + curl * u * u * 5 * (1 - open) + 0.45 * Math.sin(u * 6 - t * 11 + a) * u * (1 - 0.5 * droop);
    const down = Math.atan2(Math.sin(1.5708 - free), Math.cos(1.5708 - free)), b = free + down * droop * u * 0.85;
    x += Math.cos(b) * L / 12; y += Math.sin(b) * L / 12; q.push([x, y]);
  }
  P.line(q, [w * 1.8, w * 1.3, w * 0.6], INK, { wob: 0 });
  P.line(q, [w, w * 0.75, w * 0.25], col, { wob: 0 });
  const [px, py] = q[11], e = Math.atan2(y - py, x - px);
  for (const d of [-0.75, -0.2, 0.3, 0.85]) {
    const end = [x + Math.cos(e + d) * w * 3, y + Math.sin(e + d) * w * 3], mid = [(x + end[0]) / 2 + Math.sin(d * 3) * w * 0.3, (y + end[1]) / 2 + w * 0.3 * droop];
    P.line([[x, y], mid, end], [w * 0.5, w * 0.32, 0], INK, { wob: 0 }); P.line([[x, y], mid, end], [w * 0.26, w * 0.14, 0], col, { wob: 0 });
  }
}
const star = (P, x, y, r) => P.fill([[x - r, y, 1], [x - r * 0.14, y - r * 0.14], [x, y - r, 1], [x + r * 0.14, y - r * 0.14], [x + r, y, 1], [x + r * 0.14, y + r * 0.14], [x, y + r, 1], [x - r * 0.14, y + r * 0.14]], { col: [1.9, 1.9, 1.8], add: 0.8, soft: 1.2, wob: 0 });
const loops = (g, w) => [-1, 1].map((s) => curve(outline(s, g), false, w * 0.5));
const bearing = ({ l, r, pull = 0 }) => { const c = 0.5 - 0.13 * pull; return [mix(l[0], r[0], c), mix(l[1], r[1], c)]; };

// the two loops as one flat shape, for impact frames
export function flat(P, g, col) {
  const { w = 24 } = g;
  for (const c of loops(g, w)) for (const q of segs(c)) stroke(P, q, w * 1.35, col, { wob: 0 });
}

// l, r: where each loop is held. H: half height. bite: how hard they are cinched. hit, snap: seconds since (below 0: not yet)
export function linked(P, g) {
  const { w = 24, t = 0, glow = 1, bite = 0.3, hit = -1, snap = -1, cols = [ROPE.a, ROPE.b], l, r } = g;
  const [A, B] = loops(g, w);
  if (glow > 0) for (const [c, col] of [[B, cols[1]], [A, cols[0]]]) for (const q of segs(c, 24)) stroke(P, q, w * 2.6, col, { add: 1, soft: w * 1.3, a1: 0.07 * glow, wob: 0 });
  for (const [c, col] of [[B, cols[1]], [A, cols[0]]]) { ink(P, c, w); body(P, c, w, col); }
  // where the two cross: the pink point nearest the aqua cord, above and below the bearing
  const [mx, my] = bearing(g), D = Math.hypot(r[0] - l[0], r[1] - l[1]), ux = (r[0] - l[0]) / D, uy = (r[1] - l[1]) / D, o = g.d ?? D * 0.075;
  const along = (x, y) => (x - mx) * ux + (y - my) * uy, across = (x, y) => (y - my) * ux - (x - mx) * uy;
  const cross = [-1, 1].map((v) => {
    let best = 1e12, k = 0;
    B.forEach(([x, y], i) => { if (Math.abs(along(x, y)) > o * 0.85 || across(x, y) * v < 0) return; for (const [u, z] of A) { const q = (x - u) ** 2 + (y - z) ** 2; if (q < best) { best = q; k = i; } } });
    return k;
  });
  const k = cross[1], n = 6;
  // pink comes over at the bottom: its ink over a short piece, its body over a longer one, so no end of the piece shows
  ink(P, B.slice(Math.max(0, k - n), k + n + 1), w);
  body(P, B.slice(Math.max(0, k - n - 3), k + n + 4), w, cols[1]);
  // the two sharp bights bite: stress strokes thrown off each, redrawn on twos
  if (bite > 0.45) for (const s of [-1, 1]) {
    const x = mx - s * (o + w * 0.9) * ux, y = my - s * (o + w * 0.9) * uy, base = Math.atan2(uy, ux) + (s < 0 ? 0 : Math.PI), j = Math.floor(t * 12);
    for (let i = -2; i <= 2; i++) {
      if (!i) continue;
      const a = base + i * 0.42, r0 = w * (0.9 + 0.3 * hash(i + j)), r1 = r0 + w * (0.7 + 1.1 * hash(i * 3 + j)) * bite;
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
      const a = rot + (s < 0 ? Math.PI - v * -0.95 : v * 0.95);
      frayed(P, p[0], p[1], a, s * v, w * (7.5 + 2 * hash(j + 3)), w * 0.52, col, snap, t);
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
