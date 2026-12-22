// Meridian's two gloves (white holds the watch, red does the flicking) and the silver pocket watch.
import { mix } from "../painter.js";

export const INK = "#08100d";
export const SILVER = { hi: "#f4f9f6", lit: "#c6d3cf", mid: "#86979a", dark: "#44555a", deep: "#202c30" };
export const WHITE = { lit: "#f4f5ee", base: "#e4e8e0", shade: "#93a8a0", deep: "#5d746e", rim: "#ffffff" };
export const RED = { lit: "#ff4a4e", base: "#d8142a", shade: "#86071a", deep: "#4a030f", rim: "#ff9a86" };

// Fill ink, rim and blur do not follow a transform's scale in the painter; this makes them.
export const inked = (P, k) => ({
  fill: (pts, o = {}) => P.fill(pts, { ...o, wob: (o.wob ?? 0.8) * k, ...(o.inkW && { inkW: o.inkW * k ** 0.75 }), ...(o.rim && { rimW: (o.rimW ?? 4) * k }), ...(o.shade && { shadeW: (o.shadeW ?? 10) * k }), ...(o.soft && { soft: o.soft * k }), ...(o.jag && { jag: o.jag * k }), ...(o.step ? {} : k < 0.6 && { step: 4 / k ** 0.6 }) }),
  line: (pts, w, col, o = {}) => P.line(pts, w, col, { ...o, ...(o.soft && { soft: o.soft * k }), ...(o.step ? {} : k < 0.6 && { step: 4 / k ** 0.6 }) }),
  with: (fn, draw) => P.with(fn, draw),
});

// a closed outline round a spine with a width at every point, rounded at the far end
export function tube(spine, w, cap = 0.5) {
  const n = spine.length, a = [], b = [];
  let end = null;
  for (let i = 0; i < n; i++) {
    const p = spine[i], q = spine[Math.max(0, i - 1)], r = spine[Math.min(n - 1, i + 1)];
    const dx = r[0] - q[0], dy = r[1] - q[1], L = Math.hypot(dx, dy) || 1, h = (Array.isArray(w) ? w[i] : w) / 2;
    a.push([p[0] - (dy / L) * h, p[1] + (dx / L) * h]); b.push([p[0] + (dy / L) * h, p[1] - (dx / L) * h]);
    if (i === n - 1) end = [p[0] + (dx / L) * h * cap * 2, p[1] + (dy / L) * h * cap * 2];
  }
  return cap ? [...a, end, ...b.reverse()] : [...a.map((p, i) => (i === n - 1 ? [...p, 1] : p)), ...b.reverse().map((p, i) => (i === 0 ? [...p, 1] : p))];
}

export const place = (x, y, s, rot = 0, mirror = 1) => (px, py) => {
  const c = Math.cos(rot) * s, n = Math.sin(rot) * s, X = px * mirror;
  return [x + X * c - py * n, y + X * n + py * c, s];
};

const ring = (x, y, rx, ry = rx, k = 24) => Array.from({ length: k }, (_, i) => { const a = (i / k) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// ---- the watch. lid 1 = wide open (hinged at the left), 0 = shut; time in hours (12 is noon)
export function watch(P, o = {}) {
  const { x = 640, y = 360, r = 60, lid = 1, time = 12, glow = 1, rim = "#d8fff0" } = o;
  if (r <= 0) return;
  const K = r / 60, Q = inked(P, K), s = place(x, y, K);
  Q.with(s, () => {
    // bow and crown, on the right, under the thumb
    Q.with((x, y) => [-y, x], () => {
      Q.line(ring(0, -80, 14).concat([ring(0, -80, 14)[0]]), [8, 8], INK); Q.line(ring(0, -80, 14).concat([ring(0, -80, 14)[0]]), [4.4, 4.4], SILVER.lit);
      Q.fill([[-9, -70, 1], [9, -70, 1], [11, -58, 1], [-11, -58, 1]], { col: SILVER.mid, col2: SILVER.lit, grad: [-10, 0, 10, 0], hard: 0.8, ink: INK, inkW: 2.4 });
      for (const u of [-5, 0, 5]) Q.line([[u, -69], [u, -60]], [1.6, 1.6], INK);
    });
    // case
    Q.fill(ring(0, 0, 62), { col: SILVER.lit, col2: SILVER.dark, grad: [-34, -44, 34, 46], hard: 0.55, jag: 14, ink: INK, inkW: 4, rim, rimW: 5, rimDir: [0.8, -0.6] });
    Q.fill(ring(0, 0, 53), { col: SILVER.deep, ink: INK, inkW: 2 });
    Q.fill(ring(0, 0, 49), { col: "#eef4ea", col2: "#b9ccc2", grad: [-20, -30, 30, 44], hard: 0.75, shade: "#8ea89e", shadeW: 9, light: [-0.6, -0.8] });
    for (let i = 6; i < 55; i++) { const a = (i / 60) * 6.2832, big = i % 5 === 0, c = Math.sin(a), n = -Math.cos(a); Q.line([[c * (big ? 36 : 43), n * (big ? 36 : 43)], [c * 46, n * 46]], big ? [3.4, 2.2] : [1.1, 1.1], INK); }
    // XII
    for (const q of [[[-11, -34], [-3, -23]], [[-3, -34], [-11, -23]], [[3, -34], [3, -23]], [[9, -34], [9, -23]]]) Q.line(q, [2.6, 2.6], INK);
    Q.line(ring(0, 17, 13).concat([ring(0, 17, 13)[0]]), [1.2, 1.2], SILVER.dark);
    for (const [len, w, a] of [[27, 7, ((time % 12) / 12) * 6.2832], [41, 4.6, (time % 1) * 6.2832]]) {
      const c = Math.sin(a), n = -Math.cos(a);
      Q.fill([[-c * 8, -n * 8, 1], [-n * w * 0.6 + c * len * 0.3, c * w * 0.6 + n * len * 0.3], [c * len, n * len, 1], [n * w * 0.6 + c * len * 0.3, -c * w * 0.6 + n * len * 0.3]], { col: INK });
    }
    Q.fill(ring(0, 0, 4.6), { col: SILVER.mid, ink: INK, inkW: 2 });
    Q.line([[-36, -20], [-24, -36], [-6, -43]], [0, 6, 0], [1.5, 1.7, 1.65], { a1: 0.85 });
    Q.line([[30, 30], [39, 18], [41, 6]], [0, 3, 0], "#ffffff", { a1: 0.7 });
    // the lid swings on a hinge at the top: cos > 0 shows the engraved back, cos < 0 the mirror inside
    const c = Math.cos(lid * 2.45), hy = -59, cy = hy + 61 * c, ry = Math.max(3, 61 * Math.abs(c)), rx = 61 + 4 * (1 - Math.abs(c));
    const L = ring(0, cy, rx, ry, 30), dark = c > 0 ? SILVER.deep : SILVER.hi, k = Math.abs(c);
    Q.fill(L, { col: c > 0 ? SILVER.lit : SILVER.mid, col2: c > 0 ? SILVER.dark : SILVER.deep, grad: [-rx * 0.6, cy - ry * 0.6, rx * 0.6, cy + ry * 0.7], hard: 0.7, jag: 12, ink: INK, inkW: 4, rim, rimW: 5, rimDir: [0.8, -0.6] });
    Q.line(ring(0, cy, rx * 0.82, ry * 0.82, 30).concat([[rx * 0.82, cy]]), [1.8, 1.8], c > 0 ? SILVER.deep : SILVER.lit, { clip: L });
    // a moth engraved on it
    const at = (x, y) => [x, cy + y * k];
    for (const m of [-1, 1]) {
      Q.line([at(0, -6), at(m * 18, -32), at(m * 40, -24), at(m * 28, -2), at(0, 2)], [1, 2.6, 1], dark, { clip: L });
      Q.line([at(0, 4), at(m * 27, 9), at(m * 20, 32), at(0, 14)], [1, 2.4, 1], dark, { clip: L });
    }
    Q.line([at(0, -18), at(0, 24)], [1, 4, 1], dark, { clip: L });
    Q.fill(ring(0, hy, 11, 4, 12), { col: SILVER.mid, ink: INK, inkW: 2.4 });
    if (glow > 1) Q.fill(ring(0, 0, 96), { col: [0.5, 0.75, 0.65], a1: Math.min(0.5, (glow - 1) * 0.35), add: 1, soft: 46, wob: 0 });
  });
}

// a chain of links along a curve, one seen flat and the next on edge
export function chain(P, pts, size = 9, k = 1) {
  if (pts.length < 2) return;
  const d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = d[d.length - 1], n = Math.max(2, Math.round(total / (size * 0.95)));
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * total;
    let j = 1; while (j < d.length - 1 && d[j] < s) j++;
    const u = (s - d[j - 1]) / (d[j] - d[j - 1] || 1), x = mix(pts[j - 1][0], pts[j][0], u), y = mix(pts[j - 1][1], pts[j][1], u), a = Math.atan2(pts[j][1] - pts[j - 1][1], pts[j][0] - pts[j - 1][0]), c = Math.cos(a), sn = Math.sin(a);
    const at = (p, q) => [x + c * p - sn * q, y + sn * p + c * q];
    if (i % 2) P.line([at(-size * 0.6, 0), at(size * 0.6, 0)], [size * 0.55 * k, size * 0.55 * k], INK), P.line([at(-size * 0.5, 0), at(size * 0.5, 0)], [size * 0.3 * k, size * 0.3 * k], SILVER.hi);
    else { const q = [at(-size * 0.62, 0), at(0, -size * 0.42), at(size * 0.62, 0), at(0, size * 0.42), at(-size * 0.62, 0)]; P.line(q, [size * 0.5 * k, size * 0.5 * k], INK); P.line(q, [size * 0.24 * k, size * 0.24 * k], i % 4 ? SILVER.lit : SILVER.mid); }
  }
}

// ---- gloved hands, drawn with the wrist at (0, 0) and the fingers up, thumb on the left
// one rig for every bare pose: five digits rooted on the knuckle arc, three bones each, the thumb alone on its side
const BONES = {
  thumb: { root: [-24, -20], len: [34, 28, 22], w: [38, 28, 22, 17] },
  index: { root: [-20, -62], len: [40, 30, 24], w: [27, 22, 18, 15] },
  middle: { root: [0, -70], len: [44, 33, 26], w: [28, 23, 19, 15] },
  ring: { root: [19, -65], len: [40, 30, 24], w: [26, 21, 17, 14] },
  pinky: { root: [33, -50], len: [32, 24, 20], w: [22, 17, 14, 12] },
};
// a pose is only the bend: each bone's angle in degrees from straight up, negative toward the thumb
const POSE = {
  open: { thumb: [-62, -42, -28], index: [-16, -12, -8], middle: [-1, 0, 2], ring: [13, 14, 16], pinky: [28, 31, 34] },
  flick: { thumb: [-40, -16, 6], index: [-20, -14, -8], middle: [-24, -74, -156], ring: [20, 30, 46], pinky: [36, 48, 68] },
  flicked: { thumb: [-72, -58, -44], index: [-24, -20, -16], middle: [-6, -3, 0], ring: [18, 26, 38], pinky: [36, 50, 66] },
  relaxed: { thumb: [-38, -22, -8], index: [-14, 6, 40], middle: [-2, 24, 62], ring: [10, 36, 78], pinky: [22, 48, 92] },
  // three held up, the little finger folded under
  three: { thumb: [-30, 12, 58], index: [-19, -16, -14], middle: [-1, 0, 1], ring: [17, 18, 19], pinky: [30, 92, 158] },
  pinch: { thumb: [-52, -28, -2], index: [-22, -55, -108], middle: [1, 8, 18], ring: [17, 27, 40], pinky: [33, 46, 62] },
};
const digit = (name, angles) => angles.reduce((p, a, i) => { const [x, y] = p[i], L = BONES[name].len[i], r = (a * Math.PI) / 180; return [...p, [x + L * Math.sin(r), y - L * Math.cos(r)]]; }, [BONES[name].root]);

const glove = (red, rim) => ({ ...(red ? RED : WHITE), r: rim });
function finger(P, spine, w, g) {
  const q = tube(spine, w, 0.55);
  P.fill(q, { col: g.base, ink: INK, inkW: 3.4, inkV: 0.7, shade: g.shade, shadeW: 9, light: [-0.7, -0.7], rim: g.r, rimW: 3.4, rimDir: [0.85, -0.3] });
  const [a, b] = [spine[1], spine[2] ?? spine[1]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, h = w[1] * 0.32;
  P.line([[a[0] - (dy / L) * h, a[1] + (dx / L) * h], [a[0] + (dx / L) * 3, a[1] + (dy / L) * 3], [a[0] + (dy / L) * h, a[1] - (dx / L) * h]], [0, 1.8, 0], g.deep, { clip: q });
}
function cuff(P, g) {
  P.fill([[-30, -4, 1], [31, -4, 1], [38, 34, 1], [-37, 34, 1]], { col: WHITE.base, col2: WHITE.shade, grad: [-10, 0, 40, 10], hard: 0.9, ink: INK, inkW: 3.2 });
  P.line([[-33, 16], [0, 19], [35, 15]], [2, 2.4, 2], WHITE.deep);
  P.fill(ring(-18, 22, 7, 7, 12), { col: SILVER.lit, ink: INK, inkW: 2.4, shade: SILVER.dark, shadeW: 4 });
  P.line([[-28, -2], [-10, 2], [20, 0], [29, -5]], [0, 2.4, 2, 0], g.deep);
}
const PALM = [[-26, 4], [-38, -26], [-34, -52], [-22, -70], [4, -74], [26, -64], [38, -42], [30, -14], [28, 4]];

// where a bare pose's fingertip is, in hand space
export const tip = (pose, flick, name) => digit(name, pose === "flick" ? POSE.flick[name].map((a, i) => mix(a, POSE.flicked[name][i], flick)) : POSE[pose][name]).at(-1);

// pose: "flick" (the middle finger set against the thumb, flick 0..1 releases it), "open", "pinch", "hold" (the watch in the palm)
export function hand(P, o = {}) {
  const { x = 640, y = 360, s = 1, rot = 0, mirror = 1, red = false, pose = "flick", flick = 0, rim = "#cfffe8", back = false, load = 0 } = o;
  const g = glove(red, red ? RED.rim : rim), Q = inked(P, s);
  Q.with(place(x, y, s, rot, mirror), () => {
    cuff(Q, g);
    if (pose === "hold") {
      // fingers behind the case, their tips curling round its far side; the thumb lies over the front
      const wr = o.watchR ?? 56;
      for (const [sp, w] of [[[[-18, -56], [-56, -80], [-72, -112], [-62, -138]], BONES.index.w], [[[-22, -40], [-68, -54], [-86, -84], [-80, -112]], BONES.middle.w], [[[-24, -24], [-66, -28], [-88, -52], [-86, -80]], BONES.ring.w], [[[-22, -8], [-58, -6], [-78, -22], [-82, -46]], BONES.pinky.w]]) finger(Q, sp, w, g);
      Q.fill(PALM, { col: g.base, ink: INK, inkW: 3.2, shade: g.shade, shadeW: 22, light: [-0.7, -0.7] });
      watch(Q, { ...o, x: 0, y: -92, r: wr * 0.95, rim });
      const press = o.press ?? 0, to = press < 0 ? [[18, -10], [62, -38], [84, -90], [82, -150]] : [[18, -10], [56, -56], [44, -112], [2, -136]];
      finger(Q, [[18, -10], [52, -34], [57, -68], [44, -92]].map(([px, py], i) => [mix(px, to[i][0], Math.abs(press)), mix(py, to[i][1], Math.abs(press))]), BONES.thumb.w, g);
      Q.line([[24, -4], [34, -28], [48, -42]], [0, 2.4, 0], g.deep);
      return;
    }
    // load: the middle finger strains against the thumb before it lets go
    const at = (k) => digit(k, pose === "flick" ? POSE.flick[k].map((a, i) => mix(a, POSE.flicked[k][i], flick) - (k === "middle" ? load * i * 7 : 0)) : POSE[pose][k]);
    // seen from behind, the thumb is on the far side of the hand
    if (back) finger(Q, at("thumb"), BONES.thumb.w, g);
    // the finger that flicks lies over its neighbour, or the ring it makes with the thumb is lost
    for (const k of pose === "flick" ? ["pinky", "ring", "index", "middle"] : ["pinky", "ring", "middle", "index"]) finger(Q, at(k), BONES[k].w, g);
    Q.fill(PALM, { col: g.base, ink: INK, inkW: 3.2, shade: g.shade, shadeW: 24, light: [-0.7, -0.7], rim: g.r, rimW: 4, rimDir: [0.9, -0.2] });
    if (back) for (const k of ["index", "middle", "ring", "pinky"]) { const [x, y] = BONES[k].root; Q.line([[x - 9, y + 2], [x, y - 5], [x + 9, y + 2]], [0, 3.4, 0], g.deep); }
    else finger(Q, at("thumb"), BONES.thumb.w, g);
    // the three seams on the back of a dress glove
    for (const u of [-14, 0, 14]) Q.line([[u * 0.7, -16], [u, -38], [u * 1.15, -56]], [0, 2.2, 0], g.deep);
  });
}
