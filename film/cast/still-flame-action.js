// Still Flame in motion, seen from the front and the back. His head, hair, jacket and trousers come from the hero's own modules; arms,
// legs, hands and feet are cut here so they can bend. "Body space": ground at y 975, centre x 652, hair top near 60.
import { arms, digit, middle, torso, trousers } from "./still-flame-body.js";
import { hairBack, hairFront } from "./still-flame-hair.js";
import { clamp, smooth } from "../fx.js";
import { hash, turn } from "./seal-head.js";
import * as S from "./still-flame.js";

const INK = S.INK, SHADE = S.SHADE, RIM = S.RIM;
export const RED = { base: "#4e0f19", lit: "#8c2029", hi: "#b4383a", dark: "#2a0811", deep: "#160309", edge: "#d8664f" };
export const PANT = { base: "#1c1436", lit: "#39306a", dark: "#0e091f", deep: "#070411", edge: "#4fa8bc" };
export const CLOTH = { hi: "#f6e9cf", lit: "#cbb89a", base: "#a18a7e", dark: "#5c4560", deep: "#2c1c3a" };
export const SKIN = { hi: "#f7d6c0", lit: "#d69f8a", base: "#a56f6a", dark: "#673e5e", deep: "#1f0f2a" };
export const BONE = { hi: "#fffdf4", lit: "#e3dde6", mid: "#c6bdd4", dark: "#8a7cab", deep: "#46376a" };
export const FUR = { base: "#a39cb4", dark: "#766e8e", light: "#bcb6c8", pale: "#dad5e2", shade: "#3b3356" };

const lerp = (a, b, t) => a + (b - a) * t;
const at2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const oval = (x, y, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// ---- placing: pivot `from` goes to `to`, scaled, turned. The third number scales line widths
export const move = (from, to, kx, ky = kx, rot = 0) => {
  const c = Math.cos(rot), s = Math.sin(rot), k = Math.sqrt(Math.abs(kx * ky));
  return (x, y) => { const u = (x - from[0]) * kx, v = (y - from[1]) * ky; return [to[0] + c * u - s * v, to[1] + s * u + c * v, k]; };
};
// draw under a transform, with the ink thinned to the size it lands at
export const inside = (P, fn, k, draw, o = {}) => P.with(fn, () => draw(S.weighted(P, { ink: k, soft: k, wob: Math.min(1, k), ...o })));
// where a front or back drawing stands on the sheet: (x, y) the ground under him, k his size
const onSheet = (P, { x = 640, y = 690, k = 0.72 } = {}, draw) => inside(P, (px, py) => [x + (px - 652) * k, y + (py - 975) * k, k], k, draw);
// the same painter, painting only what passes
const only = (P, keep) => ({ strands: P.strands, fill: (q, o) => { if (keep(q, o?.col)) P.fill(q, o); }, line: (q, w, col, o) => { if (keep(q, col)) P.line(q, w, col, o); }, with: (f, d) => P.with(f, d) });
// the figure as one flat tint, for an after-image or an impact frame: only the shapes that make the silhouette, so it costs a fraction
export const flat = (P, col, a1 = 1, ink = col) => ({
  fill: (q, o = {}) => { if (!(o.clip || o.cut || o.add || o.soft > 4 || o.a1 < 0.75)) P.fill(q, { ...o, col, col2: undefined, shade: undefined, rim: undefined, tex: 0, a1, ink, inkA: a1, step: 9 }); },
  line: (q, w, c, o = {}) => { if (!o.clip && !o.add && Math.max(...[w].flat()) > 40) P.line(q, w, col, { ...o, a1, step: 9 }); },
  with: (fn, d) => P.with(fn, d),
});
// ---- limbs: one outline round all the joints, a corner outside a bend and a crease inside it
export function outline(J, W, bulge = 0.06) {
  const n = J.length;
  const d = J.slice(1).map((p, i) => { const x = p[0] - J[i][0], y = p[1] - J[i][1], l = Math.hypot(x, y) || 1; return [x / l, y / l, l]; });
  const side = (s) => {
    const out = [];
    J.forEach(([x, y], i) => {
      const w = W[i] / 2, a = d[Math.max(0, i - 1)], b = d[Math.min(n - 2, i)];
      const na = [-a[1] * s, a[0] * s], nb = [-b[1] * s, b[0] * s];
      if (i === 0 || i === n - 1) out.push([x + na[0] * w, y + na[1] * w]);
      else {
        const bend = Math.acos(clamp(a[0] * b[0] + a[1] * b[1], -1, 1)), inner = (a[0] * b[1] - a[1] * b[0]) * s > 0;
        let m = [na[0] + nb[0], na[1] + nb[1]]; const ml = Math.hypot(...m) || 1; m = [m[0] / ml, m[1] / ml];
        const c = Math.max(0.72, na[0] * m[0] + na[1] * m[1]);
        if (inner && bend > 0.4) out.push([x + na[0] * w - a[0] * w * 0.75, y + na[1] * w - a[1] * w * 0.75], [x + m[0] * w * 0.6, y + m[1] * w * 0.6, 1], [x + nb[0] * w + b[0] * w * 0.75, y + nb[1] * w + b[1] * w * 0.75]);
        else out.push([x + (m[0] * w) / c, y + (m[1] * w) / c, bend > 0.85 ? 1 : 0]);
      }
      if (i < n - 1) { const e = d[i], nn = [-e[1] * s, e[0] * s], wm = ((W[i] + W[i + 1]) / 4) * (1 + bulge); out.push([x + e[0] * e[2] * 0.46 + nn[0] * wm, y + e[1] * e[2] * 0.46 + nn[1] * wm]); }
    });
    return out;
  };
  const L = side(1), R = side(-1), end = (i, j, k) => [J[i][0] + d[j][0] * W[i] * 0.3 * k, J[i][1] + d[j][1] * W[i] * 0.3 * k];
  return { q: [...L, end(n - 1, n - 2, 1), ...[...R].reverse(), end(0, 0, -1)], L, R, d };
}
// which side of a chain the key sees
const litSide = (J) => { const x = J.at(-1)[0] - J[0][0], y = J.at(-1)[1] - J[0][1]; return -y * S.KEY[0] + x * S.KEY[1] > 0 ? "L" : "R"; };
const inset = (side, J, k) => { const mid = J[Math.floor(J.length / 2)]; return side.map(([x, y]) => [x + (mid[0] - x) * k * 0.12, y + (mid[1] - y) * k * 0.12]); };

// cloth round joints: base, one hard shade, a hot plane to the key, folds that radiate from the bend, the flame's edge
export function sleeve(P, J, W, pal = RED, o = {}) {
  const O = outline(J, W, o.bulge), w = Math.max(...W), L = litSide(J), lit = O[L], dark = O[L === "L" ? "R" : "L"];
  P.fill(O.q, { col: pal.base, ink: INK, inkW: 3.6, inkV: 1.7, shade: pal.dark, shadeW: w * 0.46, tex: 0.3, wob: 0.4 });
  const c = { clip: O.q, wob: 0.4 };
  // the lit plane, cut with teeth
  const band = lit.map(([x, y], i) => { const j = Math.min(J.length - 1, Math.round((i / (lit.length - 1)) * (J.length - 1))), k = 0.16 + 0.34 * hash(i + w); return [x + (J[j][0] - x) * k, y + (J[j][1] - y) * k, i % 2]; });
  P.fill([...lit.map(([x, y]) => [x + (x - J[1][0]) * 0.3, y + (y - J[1][1]) * 0.3]), ...band.reverse()], { ...c, col: pal.lit, a1: o.litA ?? 1 });
  if (!o.noDeep) P.line(inset(dark, J, 0.6), [0, w * 0.34, w * 0.2, 0], pal.deep, c);
  // folds: from the bends, and drawn long down the run of it
  for (let i = 1; i < J.length - 1; i++) {
    const a = O.d[i - 1], b = O.d[i], s = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : -1, n = [-(a[1] + b[1]) * s * 0.5, (a[0] + b[0]) * s * 0.5], hw = W[i] / 2, p = J[i];
    const cr = [p[0] + n[0] * hw * 0.8, p[1] + n[1] * hw * 0.8];
    for (const [u, v, len] of [[-0.9, 0.15, 1], [0.1, -0.2, 0.8], [0.95, 0.25, 0.9]]) {
      const e = [p[0] + a[0] * hw * u * len - n[0] * hw * v * 2, p[1] + a[1] * hw * u * len - n[1] * hw * v * 2];
      P.line([cr, at2(cr, e, 0.55).map((q, k) => q + (k ? u : -u) * 3), e], [w * 0.07, w * 0.045, 0], INK, c);
    }
    P.line([at2(cr, p, 0.5), [p[0] - n[0] * hw * 0.5, p[1] - n[1] * hw * 0.5]], [0, w * 0.05, 0], pal.lit, c);
  }
  for (let i = 0; i < J.length - 1; i++) {
    const a = J[i], b = J[i + 1], e = O.d[i], h = W[i] * 0.22 * (hash(i + 7) - 0.3);
    P.line([[a[0] + e[0] * e[2] * 0.12 - e[1] * h, a[1] + e[1] * e[2] * 0.12 + e[0] * h], [lerp(a[0], b[0], 0.45) + e[1] * h * 0.4, lerp(a[1], b[1], 0.45) - e[0] * h * 0.4], [lerp(a[0], b[0], 0.82) - e[1] * h, lerp(a[1], b[1], 0.82) + e[0] * h]], [0, w * 0.055, 0], INK, c);
  }
  if (o.rim !== false) rim(P, o.rimSide ? O[o.rimSide] : rightMost(O), w * 0.055, o.rimA);
  return O;
}
const rightMost = (O) => (O.L.reduce((s, p) => s + p[0], 0) / O.L.length > O.R.reduce((s, p) => s + p[0], 0) / O.R.length ? O.L : O.R);
export function rim(P, q, w, a = 1) {
  P.line(q.map(([x, y]) => [x - w * 0.6, y]), [0, w, w, w * 0.6, 0], RIM, { a1: a });
  P.line(q.map(([x, y]) => [x - w * 0.6, y]), [0, w * 3.2, w * 3.4, w * 2.4, 0], RIM, { a1: 0.16 * a, soft: w * 2, add: 0.8 });
}
// a run of bandage round a limb from A to B
export function wraps(P, A, B, r0, r1, n, seed = 0, clip) {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (u, v) => { const r = lerp(r0, r1, u); return [A[0] + dx * u + nx * v * r, A[1] + dy * u + ny * v * r]; };
  const q = [at(-0.04, -1.04), at(0.3, -1.1), at(0.7, -1.02), at(1.04, -1), at(1.04, 1), at(0.7, 1.02), at(0.3, 1.1), at(-0.04, 1.04)];
  P.fill(q, { col: CLOTH.base, ink: INK, inkW: 3.4, inkV: 1.6, shade: CLOTH.dark, shadeW: r0 * 0.9, tex: 0.3, clip, wob: 0.4 });
  const c = { clip: q, wob: 0.3 }, up = ny * S.KEY[1] + nx * S.KEY[0] > 0 ? 1 : -1;
  P.fill([at(-0.1, up * 1.4), at(1.1, up * 1.4), at(1.1, up * 0.55), at(0.5, up * 0.3), at(-0.1, up * 0.5)], { ...c, col: CLOTH.lit });
  for (let i = 0; i < n; i++) {
    const u = (i + 0.55) / n + (0.3 / n) * (hash(seed + i) - 0.5), tilt = (i % 2 ? 0.45 : -0.3) / n;
    const hoop = [-1.14, -0.55, 0, 0.55, 1.14].map((v) => at(u + tilt * v + (0.45 / n) * (1 - v * v), v));
    P.line(hoop.map(([x, y]) => [x - ux * 6, y - uy * 6]), [5, 8, 8, 8, 5], CLOTH.deep, { ...c, a1: 0.6 });
    P.line(hoop, [2, 3, 3.6, 3, 2], INK, c);
    P.line(hoop.slice(1, 4).map(([x, y]) => [x + ux * 4.4, y + uy * 4.4]), [0, 2.6, 0], CLOTH.hi, { ...c, a1: 0.9 });
  }
  return q;
}

// ---- legs ------------------------------------------------------------------------------------------------------------------------
// the wrapped foot, from the front: toes flat on the ground at `toe`
export function foot(P, ankle, toe, w = 92) {
  const [ax, ay] = ankle, [tx, ty] = toe;
  const q = [[ax - w * 0.36, ay - 12], [ax + w * 0.36, ay - 12], [ax + w * 0.42, ay + 12], [tx + w * 0.62, ty - 20], [tx + w * 0.66, ty - 2, 1], [tx + w * 0.3, ty + 7], [tx - w * 0.34, ty + 6], [tx - w * 0.62, ty - 3, 1], [tx - w * 0.56, ty - 22], [ax - w * 0.42, ay + 10]];
  P.fill(q, { col: CLOTH.base, ink: INK, inkW: 4.2, inkV: 1.8, shade: CLOTH.dark, shadeW: w * 0.3, tex: 0.3 });
  const c = { clip: q, wob: 0.3 };
  P.fill([[tx - w, ty - 6], [tx + w, ty - 6], [tx + w, ty + 30], [tx - w, ty + 30]], { ...c, col: "#140a22" });
  for (const [u, s] of [[0.12, 1], [0.38, -1], [0.62, 1]]) {
    const y = lerp(ay, ty - 16, u);
    const x = lerp(ax, tx, u), l = [[x - w, y - 8 * s], [x, y + 12], [x + w, y + 8 * s]];
    P.line(l.map(([a, b]) => [a, b - 5]), [3, 6, 3], CLOTH.deep, { ...c, a1: 0.55 });
    P.line(l, [2, 3.4, 2], INK, c);
    P.line(l.map(([a, b]) => [a, b + 5]), [0, 2.4, 0], CLOTH.hi, c);
  }
  for (const k of [-0.28, 0.02, 0.3]) P.line([[tx + w * k, ty - 18], [tx + w * k * 1.1, ty - 6]], [3, 0], INK, c);
}
// trousers with a knee in it: thigh, the blouse of cloth over the knee, the wound shin, the foot
export function leg(P, hip, knee, ankle, toe, o = {}) {
  const [wh, wk, wa] = o.w ?? [150, 128, 66];
  if (!o.noShin) {
    const s = at2(knee, ankle, 0.04), e = at2(knee, ankle, 0.96);
    wraps(P, s, e, wk * 0.4, wa * 0.5, 6, o.seed ?? 3);
    if (toe) foot(P, ankle, toe, o.foot ?? 92);
  }
  const under = at2(knee, ankle, o.blouse ?? 0.2), O = sleeve(P, [hip, knee, under], [wh, wk, wk * 0.82], PANT, { rim: false, bulge: 0.04, litA: o.litA });
  rim(P, rightMost(O), 5.2, o.rimA ?? 0.85);
  // the torn-off mouth of the trouser over the wrapping
  const a = O.L.at(-1), b = O.R.at(-1), m = at2(a, b, 0.5), d = O.d.at(-1);
  const rag = [0, 0.18, 0.34, 0.52, 0.7, 0.84, 1].map((u, i) => { const p = at2(a, b, u), k = i % 2 ? 22 : 4; return [p[0] + d[0] * k, p[1] + d[1] * k, 1]; });
  const q = [[a[0] - d[0] * 16, a[1] - d[1] * 16], ...rag, [b[0] - d[0] * 16, b[1] - d[1] * 16], [m[0] - d[0] * 30, m[1] - d[1] * 30]];
  P.fill(q, { col: PANT.base, shade: PANT.deep, shadeW: 14 });
  P.line(q.slice(1, -2), 3, INK);
}

// ---- hands -----------------------------------------------------------------------------------------------------------------------
// drawn pointing down from the wrist at 0, 0, the back of the hand to us, the thumb toward -x
const BACK = [[-44, -6], [44, -6], [62, 34], [66, 78], [52, 100], [-46, 102], [-66, 74], [-64, 28]];
function palm(P, q) {
  P.fill(q, { col: SKIN.base, ink: INK, inkW: 4.2, inkV: 1.6, shade: SKIN.dark, shadeW: 30, tex: 0.25, wob: 0.3 });
}
// a hand that hangs loose: fingers long, a little curled, the thumb free
export function hang(P, curl = 0.35) {
  const c = curl;
  for (const [x, len, w] of [[42, 70, 24], [20, 92, 28], [-6, 100, 29], [-32, 88, 28]]) {
    const dx = x * 0.3 - 26 * c;
    digit(P, [[x, 74, w + 4], [x + dx * 0.4 + 4, 74 + len * 0.52, w], [x + dx * 0.8, 74 + len * (0.9 - 0.1 * c), w - 3], [x + dx - 14 * c, 76 + len * (1.14 - 0.34 * c), w - 8]], 1, SKIN);
  }
  palm(P, BACK);
  const k = { clip: BACK, wob: 0.3 };
  for (const x of [-30, -4, 22, 44]) P.line([[x * 0.5, 4], [x * 0.9, 50], [x, 92]], [0, 4, 1.5], SKIN.dark, k);
  for (const x of [-32, -6, 20, 42]) P.line([[x - 9, 84], [x, 78], [x + 9, 84]], [0, 3, 0], INK, k);
  P.fill([[-80, -20], [80, -20], [70, 20], [20, 8], [-20, 24], [-80, 30]], { col: SHADE, a1: 0.55, ...k });
  digit(P, [[-44, 22, 42], [-76, 60, 30], [-84, 96, 24], [-76, 122, 18]], 1, SKIN);
}
const HANDS = { hang };

// one arm: sleeve to the elbow with a torn mouth, wound forearm, hand
export function arm(P, sh, el, wr, { hand = "hang", turnHand, k = 1, seed = 11, w = [128, 92], curl, rimA = 1, pal = RED } = {}) {
  const fa = at2(el, wr, 0.02), end = at2(el, wr, 0.97);
  const d = Math.atan2(wr[1] - el[1], wr[0] - el[0]) - Math.PI / 2;
  if (hand) inside(P, move([0, 0], wr, k, k, turnHand ?? d), k, (Q) => HANDS[hand](Q, curl));
  wraps(P, fa, end, 41, 27, 6, seed);
  const past = at2(el, wr, 0.16);
  const O = sleeve(P, [sh, el, past], [w[0], w[1], 84], pal, { rimA });
  const a = O.L.at(-1), b = O.R.at(-1), u = O.d.at(-1);
  const rag = [0, 0.16, 0.3, 0.48, 0.66, 0.8, 1].map((t, i) => { const p = at2(a, b, t), e = i % 2 ? 26 : 2; return [p[0] + u[0] * e, p[1] + u[1] * e, 1]; });
  const q = [[a[0] - u[0] * 20, a[1] - u[1] * 20], ...rag, [b[0] - u[0] * 20, b[1] - u[1] * 20]];
  if (pal !== RED) return;
  P.fill(q, { col: RED.base, shade: RED.deep, shadeW: 20 });
  P.line(rag, 3.4, INK);
  P.line(rag.map(([x, y]) => [x - u[0] * 8, y - u[1] * 8, 1]), [1, 2.6, 1], RED.edge);
}
// ---- his head in body space ------------------------------------------------------------------------------------------------------
const NECK = [650, 205];
export function headPose({ dx = 0, dy = 0, rot = 0, pitch = 0, yaw = 0, size = 1 } = {}) {
  const e = turn({ pitch, yaw }), c = Math.cos(rot), s = Math.sin(rot);
  return (x, y, z = 0) => {
    const [a, b] = e(x, y, z), [u, v] = S.toSheet(a, b, z), X = (643 + (u - 583) * 0.43 - NECK[0]) * size, Y = (198 + (v - 440) * 0.43 - NECK[1]) * size;
    return [NECK[0] + c * X - s * Y + dx, NECK[1] + s * X + c * Y + dy, 0.46 * size];
  };
}
// a lock that has come loose and hangs: root edge, the point, the other root edge
export function lock(P, a, ca, tip, cb, b, col = BONE.lit) {
  const q = [[...a, 1], ca, [...tip, 1], cb, [...b, 1]];
  P.fill(q.map(([x, y, c]) => [x - 7, y + 12, c]), { col: SHADE, a1: 0.55 });
  P.fill(q, { col, ink: INK, inkW: 7, inkV: 1.2, shade: BONE.dark, shadeW: 22, tex: 0.16, wob: 0.3 });
  const c = { clip: q, wob: 0.3 }, m = at2(a, b, 0.55);
  P.line([m, at2(ca, cb, 0.55), at2(m, tip, 0.93)], [0, 4.4, 0], INK, c);
  P.line([at2(a, b, 0.2), at2(ca, cb, 0.2), at2(a, tip, 0.85)], [0, 7, 0], BONE.hi, c);
  P.line([at2(a, b, 0.82), at2(ca, cb, 0.84), at2(b, tip, 0.7)], [0, 6, 0], BONE.mid, c);
}
// the hair come down over his face, in head space. `fall` 0..1, `sway` px at the tips
export function fallen(P, fall = 1, sway = 0) {
  const L = (p) => lerp(p[1] * 0.45 + 70, p[1], fall);
  const T = (x, y) => [x + sway, L([x, y])];
  P.fill([[500, 90], [780, 90], [772, 214], [726, 246], [686, 226], [640, 250], [596, 228], [548, 248], [508, 214]], { col: SHADE, a1: 0.8 * fall, clip: S.JAW, clipZ: 0 });
  lock(P, [590, 116], [538, 160], T(524, 318), [548, 196], [582, 168], BONE.mid);
  lock(P, [712, 112], [766, 156], T(760, 300), [736, 190], [702, 160], BONE.mid);
  lock(P, [560, 120], [556, 182], T(590, 288), [606, 196], [628, 126]);
  lock(P, [668, 118], [716, 176], T(712, 306), [682, 200], [650, 140]);
  lock(P, [610, 122], [608, 178], T(650, 268), [656, 180], [672, 122]);
  lock(P, [636, 130], [620, 170], T(608, 232), [646, 174], [668, 134], BONE.hi);
}
export function head(P, pose, { fall = 0, sway = 0, size = 1, strands = false, hair, mane } = {}) {
  const k = 0.46 * size;
  const H = S.weighted(P, { ink: k < 0.7 ? k * 0.74 : k * 0.62, width: 1, soft: k * 0.85, wob: Math.min(1, k * 0.8), bare: k < 0.75 ? [17] : [], strands });
  S.head(H, pose, { hair, mane });
  if (fall > 0) H.with(pose, () => fallen(H, fall, sway));
}

// ---- the front rig ---------------------------------------------------------------------------------------------------------------
export const shadow = (P, x, y, rx, a = 0.75) => P.fill(oval(x, y, rx, rx * 0.13, 20), { col: "#05030c", a1: a, soft: rx * 0.07, wob: 0 });
// his chest and jacket (the hero's drawing) with its neck base at `at`
export function chest(P, at = NECK, kx = 1, ky = kx, rot = 0, o) {
  inside(P, move([600, 455], at, 0.4 * kx, 0.4 * ky, rot), 0.46 * Math.sqrt(kx * ky), (Q) => torso(Q, o));
}
// belly, torn tails and sash, the sash knot at `at`
export function waist(P, at = [652, 412], kx = 1, ky = kx, rot = 0, o) {
  inside(P, move([652, 412], at, kx, ky, rot), Math.sqrt(kx * ky), (Q) => middle(Q, o));
}
// the hanging arm from the hero's drawing, either side. swing: radians about the shoulder; near: how much closer it has come
export function side(P, which, { swing = 0, near = 0, dx = 0, dy = 0 } = {}) {
  const k = 1 + near, m = move([806, 232], [806 + dx, 232 + dy], k, k, swing);
  const run = (Q, fine) => arms(only(Q, (q, col) => q[0][0] > 700 && !(which < 0 && col === RIM)), () => {}, fine, 0.26);
  inside(P, (x, y) => { const [X, Y, K] = m(x, y); return [which < 0 ? 1300 - X : X, Y, K]; }, k, (Q) => run(Q, which < 0 ? only(Q, (q, col) => col !== RIM) : Q));
}
// the hero's trousers on moving legs: each side drawn down (nearer) or gathered up (farther), the crotch blended between them
// plant: a squat leaves the soles on the floor and brings the hips down, where otherwise the legs gather up under him
function striding(P, L, R, spread = 0, squat = 1, plant = false) {
  const warp = (x, y) => {
    const w = smooth(606, 690, x), v = lerp(L, R, w), t = clamp((y - 410) / 560, 0, 1.2), cx = lerp(530, 778, w);
    const Y = plant ? 962 - (962 - y) * squat : 392 + (y - 392) * squat, X = cx + (x - cx) * (1 + v * 0.0016 * t) + (w - 0.5) * 2 * spread * Math.sin(Math.PI * clamp(t, 0, 1));
    return [X, Y + v * t * t * 1.3, 1];
  };
  P.with(warp, () => {
    for (const [s, v, seed] of [[-1, L, 41], [1, R, 47]]) {
      const x = 652 + s * 140, knee = [x - s * 4, 742], ankle = [x + s * 12, 915];
      inside(P, (a, b) => [a, b, 1], 1, (Q) => { wraps(Q, knee, ankle, 56, 33, 7, seed); foot(Q, ankle, [x + s * 22, 962 - Math.max(0, -v) * 0.2], 92); });
    }
    trousers(P);
  });
}

// seven and a half heads: the legs drawn longer under him, the soles where they were
const long = (x, y) => [x, y > 420 ? 975 - (975 - y) * 1.15 : y - 555 * 0.15, 1];
const PELT = { base: FUR.dark, lit: FUR.base, hi: FUR.light, dark: FUR.shade, deep: "#1d1638", edge: FUR.pale };
// standing, the drawing every front pose resolves to. a: { bob, lean, L, R, armL, armR, head, spread, squat }, and for the
// change: jacket false (bare, the arms in fur), hair false, mane under 1
export function standing(P, a = {}) {
  const { bob = 0, lean = 0, L = 0, R = 0, spread = 0, squat = 1, jacket = true, kx = 1, open = false, plant = false } = a, drop = (1 - squat) * (plant ? 570 : 480) + bob;
  const tilt = (x, y) => [x + lean * clamp((960 - y) / 700, 0, 1.3) * 60, y, 1];
  P.with(long, () => {
  striding(P, L, R, spread, squat, plant);
  P.with((x, y) => tilt(x, y + drop), () => {
    chest(P, NECK, kx, 1, lean * 0.04, { jacket });
    waist(P, [652 + (R - L) * 0.06, 412], 1, 1, (L - R) * 0.0004, { tails: jacket });
    if (a.head !== false) head(P, headPose({ pitch: 0.02, ...a.head }), { hair: a.hair, mane: a.mane, size: a.head?.size });
    // open: one hand let loose and away from the hip, the fingers apart
    if (jacket && open) { side(P, -1, { ...a.armL, swing: 0.05 }); arm(P, [652 + 146, 252], [652 + 236, 408], [652 + 286, 530], { hand: "hang", turnHand: -0.62, curl: 0.05, k: 0.82, seed: 19, w: [112, 80] }); }
    else if (jacket) for (const [s, v] of [[-1, a.armL], [1, a.armR]]) side(P, s, { ...v, swing: 0.09 + (v?.swing ?? 0) });
    else for (const s of [-1, 1]) { const sh = [652 + s * 150, 250]; arm(P, sh, [652 + s * 204, 424], [652 + s * 212, 576], { pal: PELT, hand: "hang", turnHand: -s * 0.08, curl: 0.8, k: 0.72, seed: 23 + s, w: [112, 84] }); }
  });
  });
}

// ---- the calm walk, toward the lens ----------------------------------------------------------------------------------------------
// phase 0..1 is two steps in four drawings: left foot down, right passing, right foot down, left passing. The arms swing, he does not
const STEPS = [
  { bob: 24, L: 56, R: -40, lean: 0.09, armL: { swing: -0.1, dy: -14 }, armR: { swing: 0.18, dy: 18 } },
  { bob: -22, L: 0, R: -150, lean: -0.03, armL: { swing: 0.03 }, armR: { swing: 0.03 } },
  { bob: 24, L: -40, R: 56, lean: -0.09, armL: { swing: 0.18, dy: 18 }, armR: { swing: -0.1, dy: -14 } },
  { bob: -22, L: -150, R: 0, lean: 0.03, armL: { swing: 0.03 }, armR: { swing: 0.03 } },
];
function walked(P, phase) {
  const a = STEPS[Math.floor((((phase % 1) + 1) % 1) * 4 + 1e-6) % 4];
  shadow(P, 652 + a.lean * 200, 978, 300);
  standing(P, { ...a, head: { dy: -a.bob * 0.6 + 2, pitch: 0.08, size: 0.93 } });
}

// ---- what he leaves behind -----------------------------------------------------------------------------------------------------
// the same painter, everything it lays down thinned to `a`
export const faded = (P, a) => ({
  fill: (q, o = {}) => P.fill(q, { ...o, a1: (o.a1 ?? 1) * a, inkA: a }),
  line: (q, w, c, o = {}) => P.line(q, w, c, { ...o, a1: (o.a1 ?? 1) * a }),
  with: (fn, d) => P.with(fn, d),
});
// age 0 whole, 1 and 2 torn into slats and drawn off toward `dir`
export function afterimage(P, age, at, { phase = 0, dir = 1 } = {}) {
  onSheet(P, at, (Q) => {
    const H = 46 - 8 * age, keep = [1, 0.7, 0.36][age];
    const slat = (px, py) => { const b = Math.floor(py / H), f = py / H - b; return [px + dir * age * (30 + 60 * hash(b)), (b + Math.min(f, keep)) * H, 1]; };
    Q.with(age ? slat : (x, y) => [x, y, 1], () => walked(faded(Q, [0.46, 0.3, 0.17][age]), phase));
  });
}

// ---- the back view ---------------------------------------------------------------------------------------------------------------
// the hair from behind: his own mass turned round (so the wave breaks the other way), the skull closed under it, locks to the nape
function headAway(P, sway) {
  const pose = headPose({ pitch: 0.02, size: 1.12, dy: 8 }), H = S.weighted(P, { ink: 0.36, soft: 0.4, wob: 0.4, bare: [17] });
  H.with((x, y, z) => pose(1280 - x, y, z), () => {
    hairBack(H);
    H.fill(S.JAW, { col: INK, ink: INK, inkW: 15, inkV: 0.6 });
    H.fill(S.JAW, { col: FUR.dark, shade: FUR.shade, shadeW: 70, ink: INK, inkW: 3, tex: 0.3 });
    H.fill([[500, 130], [640, 90], [780, 130], [786, 250], [738, 300, 1], [716, 262], [682, 322, 1], [648, 272], [612, 330, 1], [590, 268], [546, 306, 1], [528, 252], [494, 262, 1]], { col: BONE.dark, ink: INK, inkW: 4, shade: BONE.deep, shadeW: 46, tex: 0.16 });
    hairFront(H);
    for (const [x, y, tx, ty, w, col] of [[546, 154, 478, 312, 30, BONE.mid], [748, 156, 806, 292, 28, BONE.mid], [580, 142, 540, 366, 34, BONE.lit], [710, 140, 748, 340, 32, BONE.lit], [628, 168, 606, 318, 26, BONE.mid], [686, 172, 708, 306, 24, BONE.hi], [652, 130, 646, 384, 34, BONE.lit], [606, 124, 560, 262, 28, BONE.hi]]) {
      const lean = sway * (0.6 + hash(x)), mx = lerp(x, tx, 0.5), my = lerp(y, ty, 0.5);
      lock(H, [x - w, y], [mx - w * 0.85 + (x - tx) * 0.22, my], [tx + lean, ty], [mx + w * 0.5 + (x - tx) * 0.12, my - 8], [x + w, y - 6], col);
    }
  });
}
// the jacket's back: broad shoulders, the burst seam, the tails in rags
function coat(P, stir) {
  const s = (x, y) => [x + stir * clamp((y - 330) / 260) * (0.6 + 0.4 * Math.sin(x * 0.05)), y];
  const q = [[604, 196], [560, 208], [490, 222], [446, 262], [436, 330], [456, 372], [478, 340], [514, 318], [522, 400], [500, 420], [486, 474], s(470, 538), s(514, 516), s(530, 566), s(566, 520), s(594, 552), s(616, 504), s(652, 478), s(682, 536), s(712, 512), s(736, 572), s(760, 522), s(808, 546), [818, 478], [796, 420], [782, 400], [790, 320], [830, 340], [852, 374], [868, 330], [856, 262], [814, 222], [744, 208], [700, 196], [652, 214]]
    .map((p, i) => [p[0], p[1], [5, 7, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].includes(i) ? 1 : 0]);
  P.fill(q, { col: RED.base, ink: INK, inkW: 5, inkV: 1.6, shade: RED.dark, shadeW: 60, tex: 0.3 });
  const c = { clip: q };
  // shoulder blades to the key, the hollow of the spine, the pinch at the belt
  P.fill([[660, 222], [724, 214], [814, 228], [858, 268], [870, 330, 1], [826, 300], [790, 296, 1], [766, 262], [720, 250], [700, 268, 1], [672, 244]], { ...c, col: RED.lit });
  P.fill([[700, 218], [780, 218], [836, 246], [854, 286, 1], [806, 250], [752, 236]], { ...c, col: RED.hi });
  P.fill([[520, 230], [580, 220], [600, 262, 1], [556, 252], [530, 286], [496, 262, 1], [470, 290], [460, 262]], { ...c, col: RED.lit, a1: 0.7 });
  P.fill([[640, 240], [662, 238], [668, 300], [660, 380], [682, 440, 1], [648, 424], [622, 470, 1], [636, 380], [630, 300]], { ...c, col: RED.deep });
  P.fill([[744, 290, 1], [764, 360], [756, 428], [800, 560], [760, 540, 1], [742, 470], [726, 392], [736, 340]], { ...c, col: RED.lit, a1: 0.85 });
  P.fill([[480, 340], [556, 330, 1], [536, 420], [560, 480, 1], [520, 500], [500, 580], [450, 580], [500, 450]], { ...c, col: RED.deep });
  P.line([[652, 216], [654, 300], [648, 380], [652, 470], s(656, 556)], [3, 6, 7, 5, 2], INK, c);
  P.line([[662, 230], [664, 300], [658, 380], [662, 470]], [0, 2.4, 2.4, 0], RED.edge, c);
  for (const l of [[[552, 250], [610, 300], [640, 372]], [[762, 250], [712, 292], [668, 366]], [[522, 322], [566, 340], [596, 392]], [[786, 318], [740, 340], [716, 396]], [[540, 420], [600, 440], [642, 420]], [[770, 432], [714, 448], [668, 424]], [[560, 420], s(548, 470), s(522, 512)], [[604, 414], s(600, 456), s(592, 520)], [[708, 420], s(714, 472), s(734, 540)], [[752, 416], s(770, 456), s(794, 516)]]) P.line(l, [0, 6.4, 0], INK, c);
  for (const l of [[[566, 236], [612, 252], [640, 290]], [[752, 236], [704, 254], [668, 290]]]) P.line(l, [0, 3, 0], RED.edge, c);
  // a rip high on the left, the wrapping under it
  const hole = [[548, 362, 1], [588, 374, 1], [574, 386, 1], [604, 410, 1], [570, 400, 1], [566, 428, 1], [552, 396, 1]];
  P.fill(hole, { col: CLOTH.dark, ink: INK, inkW: 4, clip: q });
  P.line([[550, 384], [600, 396]], [0, 9, 0], CLOTH.base, { clip: hole });
  rim(P, [[816, 224], [856, 264], [868, 328], [854, 372]], 6);
  rim(P, [[790, 376], [798, 430], [818, 478], s(806, 540)], 5, 0.8);
  // the collar stands behind the nape
  const col = [[576, 214], [566, 176, 1], [592, 188], [602, 166, 1], [624, 188], [652, 180], [690, 188], [706, 162, 1], [714, 190], [746, 172, 1], [734, 216], [690, 230], [652, 236], [608, 228]];
  P.fill(col, { col: RED.lit, ink: INK, inkW: 4.4, inkV: 1.5, shade: RED.base, shadeW: 24 });
  P.line([[578, 212], [612, 224], [652, 230], [694, 224], [732, 212]], [0, 5, 6, 5, 0], RED.deep, { clip: col });
  P.line([[566, 178], [578, 214], [612, 228], [652, 236], [694, 228], [734, 214], [744, 174]], [1, 3, 3.4, 3.4, 3.4, 3, 1], RED.edge, { a1: 0.9 });
}
// from behind. p 0..1: the wind dies, the tails and the hair come down. high: the lens above him
function backed(P, p, { high = false, head: turnedHead }) {
  const q = Math.floor(clamp(p) * 11 + 1e-6), wind = 1 - q / 11, stir = wind * (26 * Math.sin(q * 1.9) + 18);
  const lens = high ? (x, y) => { const t = clamp((y - 60) / 920), k = 1.14 - 0.36 * t; return [652 + (x - 652) * k, 975 - (975 - y) * (0.8 + 0.1 * (1 - t)), k]; } : (x, y) => [x, y, 1];
  P.with(lens, () => {
    shadow(P, 652, 978, 300);
    for (const s of [-1, 1]) {
      const x = 652 + s * 140, knee = [x - s * 4, 742], ankle = [x + s * 12, 915];
      wraps(P, knee, ankle, 56, 33, 7, 41 + s);
      foot(P, ankle, [x + s * 16, 960], 80);
    }
    // the same cloth from the other side
    P.with((x, y) => [1304 - x, y, 1], () => trousers(only(P, (pts, col) => col !== RIM)));
    // the near arm hangs long, the other sits a little out and bent
    for (const s of [-1, 1]) {
      const sh = [652 + s * 168, 262], el = [652 + s * (s > 0 ? 246 : 212) + stir * 0.2, s > 0 ? 414 : 444], wr = [652 + s * (s > 0 ? 244 : 214), s > 0 ? 552 : 602];
      arm(P, sh, el, wr, { hand: "hang", turnHand: -s * (s > 0 ? 0.22 : 0.04), curl: s > 0 ? 0.45 : 0.75, k: 0.72, seed: 17 + s, w: [116, 82] });
    }
    const sash = [[556, 416, 1], [652, 428], [752, 414, 1], [756, 456, 1], [652, 472], [552, 458, 1]];
    P.fill(sash, { col: "#2b2050", ink: INK, inkW: 4, shade: "#171030", shadeW: 26 });
    for (const [x, len, k] of [[618, 150, -1], [690, 176, 1]]) {
      const q = [[x - 18, 440, 1], [x + 16, 440, 1], [x + 22 + k * 8 + stir * 0.8, 440 + len * 0.7], [x + 30 + k * 16 + stir, 440 + len, 1], [x + 8 + stir, 440 + len - 26, 1], [x - 14 + k * 10 + stir, 440 + len + 6, 1], [x - 12 + stir * 0.6, 440 + len * 0.5]];
      P.fill(q, { col: "#2b2050", ink: INK, inkW: 3.4, shade: "#171030", shadeW: 20 });
      P.line([[x, 452], [x + 6 + k * 6 + stir * 0.6, 440 + len * 0.55], [x + 8 + k * 8 + stir, 440 + len - 22]], [0, 4, 0], INK, { clip: q });
    }
    coat(P, stir);
    (turnedHead ?? headAway)(P, stir * 0.9);
  });
}

// ---- the moves. at: { x, y, k }, the ground under him on the 1280 x 720 sheet and his size --------------------------------------------
export const stand = (P, at, a = {}) => onSheet(P, at, (Q) => { shadow(Q, 652, 978, 300); standing(Q, { ...a, head: a.head === false ? false : { pitch: 0.06, size: 0.93, ...a.head } }); });
export const walkFront = (P, phase = 0, at) => onSheet(P, at, (Q) => walked(Q, phase));
// at also takes high: true for the lens above him
export const back = (P, p = 0, at = {}) => onSheet(P, at, (Q) => backed(Q, p, at));

// ---- the silence: his head bowed, seen from a little above; black, one grey, white, one key from the upper right ---------------
const B0 = "#0a0910", B1 = "#23222c", G0 = "#4a4956", G1 = "#777684", L0 = "#b9b7c4", W0 = "#f1eff6";
// a lock of the mane: root, the outer curve, the point, the inner curve, root
function hank(P, q, col, rib) {
  const c = q.map((p, i) => [p[0], p[1], i === 0 || i === 2 || i === q.length - 1 ? 1 : 0]);
  P.fill(c, { col, ink: B0, inkW: 4.6, inkV: 1.5, tex: 0.2, shade: col === W0 ? L0 : G0, shadeW: 22, wob: 0.3 });
  if (rib) P.line(rib, [0, 4, 0], B0, { clip: c, wob: 0.2 });
}
// breath 0..1: the shoulders and nostrils rise; late: the mane a drawing behind
export function bowed(P, breath = 0, late = breath) {
  const up = (dy) => (x, y) => [x, y - dy, 1], lean = late * 3;
  // the shoulders: the coat in the dark, its lit planes to the right
  P.with(up(16 * breath), () => {
    const coat = [[120, 760, 1], [176, 566], [268, 486], [408, 438], [520, 420, 1], [640, 500], [760, 420, 1], [876, 436], [1012, 484], [1106, 568], [1160, 760, 1]];
    P.fill(coat, { col: B1, ink: B0, inkW: 7, inkV: 1.5, tex: 0.3, wob: 0.4 });
    const c = { clip: coat, wob: 0.3 };
    P.fill([[760, 420, 1], [876, 436], [1012, 484], [1106, 568], [1140, 690, 1], [1040, 560], [920, 500], [840, 486, 1], [800, 600], [760, 520]], { ...c, col: G0 });
    P.fill([[930, 470, 1], [1020, 500], [1090, 566], [1010, 528, 1], [940, 500]], { ...c, col: G1 });
    // the chest wraps under his chin, crossing
    for (const [q, w] of [[[[496, 500], [640, 556], [790, 508]], 30], [[[508, 558], [650, 596], [778, 560]], 32], [[[522, 612], [636, 632], [766, 614]], 30], [[[560, 486], [660, 560], [724, 660]], 26]]) {
      P.line(q, [w + 8, w + 10, w + 8], B0, c);
      P.line(q, [w, w, w], G1, c);
      P.line(q.map(([x, y]) => [x + 4, y - w * 0.22]).slice(1), [w * 0.42, w * 0.36], L0, c);
      P.line(q.map(([x, y]) => [x, y + w * 0.3]), [2, 3, 2], B0, { ...c, a1: 0.7 });
    }
  });
  P.with(up(8 * breath), () => {
    // the neck's dark behind the jaw
    P.fill([[514, 300], [766, 300], [760, 470, 1], [640, 500], [520, 470, 1]], { col: B0 });
    // the face: broad, the chin low and tucked
    const face = [[640, 150], [724, 164], [778, 220], [792, 300], [806, 352, 1], [780, 366], [792, 392, 1], [752, 410], [724, 444], [690, 466], [640, 476], [590, 466], [556, 444], [528, 410], [488, 392, 1], [500, 366], [474, 352, 1], [488, 300], [502, 220], [556, 164]];
    P.fill(face, { col: G1, ink: B0, inkW: 6.4, inkV: 1.6, tex: 0.25, wob: 0.3 });
    const f = { clip: face, wob: 0.2 };
    // the one hard shadow, and the lit planes: cheek, bridge, muzzle
    P.fill([[470, 130, 1], [600, 170], [604, 262, 1], [560, 300], [596, 352, 1], [566, 392], [600, 452, 1], [654, 500], [450, 500, 1]], { ...f, col: G0 });
    P.fill([[470, 250, 1], [522, 300], [516, 360, 1], [556, 420], [590, 500, 1], [450, 500]], { ...f, col: B1 });
    P.fill([[790, 250, 1], [748, 342], [760, 372, 1], [716, 392], [806, 392, 1], [830, 260]], { ...f, col: L0 });
    P.fill([[650, 264, 1], [668, 300], [670, 368, 1], [650, 372], [646, 300]], { ...f, col: L0 });
    for (const s of [-1, 1]) {
      const x = (v) => 640 + s * v;
      // the brow: one heavy wedge coming down to the bridge, its black shadow filling the socket
      P.fill([[x(10), 310, 1], [x(52), 288], [x(110), 270], [x(148), 290, 1], [x(130), 322], [x(84), 340], [x(36), 344]], { ...f, col: B0, a1: 0.82 });
      P.fill([[x(6), 300, 1], [x(40), 262], [x(100), 240], [x(154), 250, 1], [x(146), 286], [x(100), 278], [x(46), 292]], { ...f, col: s > 0 ? L0 : G0, ink: B0, inkW: 3.6 });
      // the shut eye: one curved lid line with the lashes' weight under it
      P.line([[x(28), 322], [x(52), 336], [x(84), 334], [x(116), 312]], [2, 12, 13, 3], s > 0 ? W0 : L0);
      P.line([[x(28), 329], [x(52), 344], [x(84), 342], [x(118), 317]], [1, 9, 11, 0], B0);
      for (const [a, b] of [[78, 88], [96, 112]]) P.line([[x(a), 340 - (a - 78) * 0.5], [x(b), 352 - (b - 88) * 0.55]], [6, 0], B0);
      // muzzle pads, whisker dots, whiskers hanging
      const pad = [[x(2), 388], [x(34), 376], [x(72), 388], [x(86), 416], [x(68), 440], [x(32), 444], [x(4), 428]];
      P.fill(pad, { col: s > 0 ? L0 : G1, ink: B0, inkW: 3.4, shade: s > 0 ? G1 : G0, shadeW: 18 });
      for (let i = 0; i < 7; i++) P.fill(oval(x(24 + (i % 4) * 14), 404 + Math.floor(i / 4) * 15, 2.6, 2.4, 8), { col: B0, wob: 0 });
      for (const [a, b, c] of [[[30, 408], [130, 420], [196, 478]], [[44, 422], [118, 456], [150, 528]], [[40, 396], [140, 384], [218, 414]]]) P.line([[x(a[0]), a[1]], [x(b[0]), b[1] + lean], [x(c[0]), c[1] + lean]], [3.6, 2.4, 0], s > 0 ? W0 : L0, { wob: 0.2 });
    }
    // the nose, its nostrils opening with the breath
    P.fill([[604, 378, 1], [640, 366], [676, 378, 1], [664, 402], [640, 418], [616, 402]], { col: B0 });
    P.line([[612, 377], [640, 370], [670, 377]], [0, 6, 0], L0);
    for (const s of [-1, 1]) P.fill(oval(640 + s * 17, 393, 6 + 2.4 * breath, 4 + 2.2 * breath, 10), { col: B1, ink: L0, inkW: 1.6 });
    P.line([[640, 418], [640, 432]], [5, 3], B0);
    // the mouth shut, the corners down, and the scar from its corner over the jaw
    P.line([[592, 452], [616, 436], [640, 430], [664, 436], [688, 452]], [2, 6, 7, 6, 2], B0);
    const scar = [[688, 450], [704, 452, 1], [712, 464], [730, 466, 1], [752, 486]];
    P.line(scar, [2, 9, 8, 7, 0], B0);
    P.line(scar.map(([x, y]) => [x + 1, y - 1]), [0, 3.6, 3.2, 2.8, 0], W0);
    // the mane: the crown swept back, two heavy locks come down over the brow
    P.with((x, y) => [x + lean * Math.max(0, (y - 150) / 100), y, 1], () => {
      for (const [q, col, rib] of [
        [[[600, 120], [760, 40], [1010, 96], [870, 108], [790, 170]], L0, [[660, 116], [820, 70], [960, 92]]],
        [[[640, 100], [800, 110], [960, 250], [850, 196], [740, 196]], G1, [[690, 130], [820, 150], [930, 226]]],
        [[[690, 150], [802, 196], [856, 378], [790, 276], [716, 232]], L0, [[716, 180], [798, 240], [842, 344]]],
        [[[680, 130], [520, 40], [342, 148], [456, 124], [530, 190]], G1, [[610, 100], [480, 92], [370, 136]]],
        [[[590, 130], [478, 150], [420, 330], [496, 240], [566, 218]], G1, [[560, 160], [474, 214], [432, 302]]],
        [[[500, 150], [590, 56], [770, 80], [700, 130], [640, 210]], W0, [[548, 134], [620, 86], [730, 82]]],
        [[[476, 190], [520, 92], [642, 100], [586, 176], [540, 296]], W0, [[510, 186], [556, 118], [616, 108]]],
        [[[582, 112], [662, 86], [726, 172], [710, 250], [672, 372], [668, 250], [624, 180]], W0, [[620, 120], [690, 180], [678, 320]]],
        [[[704, 110], [768, 128], [790, 216], [764, 306], [746, 216], [702, 168]], W0, [[716, 130], [766, 188], [766, 270]]],
      ]) hank(P, q, col, rib);
    });
  });
  // the collar stands up over his jaw: his chin is down inside it
  P.with(up(16 * breath + 34), () => {
    // the torn lapels and their stitching
    for (const [s0, q, col] of [[-1, [[520, 420, 1], [462, 470], [430, 520, 1], [470, 540, 1], [452, 600], [532, 700, 1], [556, 640], [520, 540], [548, 460, 1]], B1], [1, [[760, 420, 1], [826, 470], [856, 522, 1], [812, 540, 1], [830, 604], [752, 700, 1], [724, 640], [760, 540], [734, 462, 1]], G0]]) {
      P.fill(q, { col, ink: B0, inkW: 6, inkV: 1.5, wob: 0.4 });
      P.line([q[0], q[1], q[2], q[3], q[4], q[5]], [0, 5, 5, 5, 5, 0], s0 > 0 ? W0 : G1);
      for (let i = 0; i < 8; i++) { const x = 640 + s0 * (160 - i * 7), y = 466 + i * 28; P.line([[x - s0 * 4, y], [x + s0 * 20, y - 7]], [0, 4.4, 0], s0 > 0 ? W0 : L0); }
    }
  });
}
