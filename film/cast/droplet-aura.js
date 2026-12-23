// Droplet at rest, and what the world does round her: the lidded face under a hard shadow, the still figure, one hand that moves
// once, stones that lift, ground that gives, and the storm drawn as a threat that breaks. Only scenes/spawn-seal.js paints with it.
import { mix, mixc } from "../painter.js";
import { both, flip, hash, sealHead, SKULL, turn } from "./seal-head.js";
import { crown, hairBack, hairFront, INK, lens, place, ring, SILHOUETTE } from "./droplet.js";
import { bentArm, body, collar, neck, pointHand, tube } from "./droplet-body.js";

const FUR = { fur: "#f7efe9", dark: "#d5cbe2", light: "#fcf6f1", pale: "#fffaf5", ink: INK, nose: "#453a54" };
const EX = 576, EY = 201; // the left eye; the right one is mirrored
const BOTH = [(p) => p, flip];
const WHITE = { base: "#fbf7ff", shade: "#bfb2e6", deep: "#8f7ec2" };
const cloth = (rim) => ({ col: "#f3eeff", col2: "#ddd2f8", shade: WHITE.shade, shadeW: 30, ink: INK, inkW: 4, inkV: 0.6, tex: 0.12, rim, rimW: 7, rimDir: [0.85, -0.5] });

// ---- painters --------------------------------------------------------------------------------------------------------------------
// the light dims round her: every flat tone sinks toward one night colour, the rim alone stays
export function dusk(P, k = 0, tone = "#1b0b3c") {
  if (!k) return P;
  const q = Object.create(P), c = (col) => col && mixc(col, tone, k);
  q.fill = function (pts, o = {}) {
    const a1 = o.a1 === undefined || o.soft || o.add || o.a1 < 0.45 ? o.a1 : Math.min(1, o.a1 + k);
    return P.fill.call(this, pts, o.add ? { ...o, a1: (o.a1 ?? 1) * (1 - 0.6 * k) } : { ...o, a1, col: c(o.col), col2: c(o.col2), shade: c(o.shade) });
  };
  q.line = function (pts, w, col, o) { return P.line.call(this, pts, w, o?.add ? col : c(col), o); };
  q.put = (pts) => P.put(pts);
  return q;
}
// every part in one colour, for the rim and for the drawings of a blow
export function flat(P, col) {
  const q = Object.create(P);
  q.fill = (pts, o = {}) => (o.add || o.soft ? null : P.fill.call(q, pts, { ...o, col, col2: undefined, shade: undefined, rim: undefined, ink: col, a1: 1 }));
  q.line = (pts, w, _, o = {}) => (o.add || o.soft ? null : P.line.call(q, pts, w, col, { ...o, a1: 1 }));
  q.put = (pts) => P.put(pts);
  return q;
}
// two flat tones and no grey: the shadow side wide and deep, the rim wide, the lit side left white
function hard(P, rim) {
  const q = Object.create(P);
  q.fill = function (pts, o = {}) {
    if (o.add || o.soft) return P.fill.call(this, pts, o);
    return P.fill.call(this, pts, { ...o, shade: o.shade && mixc(o.shade, "#4a2490", 0.3), shadeW: o.shade ? (o.shadeW ?? 10) * 1.8 : o.shadeW, rim: o.rim && rim, rimW: o.rim ? (o.rimW ?? 4) * 1.5 : o.rimW });
  };
  q.put = (pts) => P.put(pts);
  return q;
}
// the hair and the coat as droplet.js and droplet-body.js move them, so that the rim stays on the figure
const flowing = ({ t = 0, wind = 1, lift = 0 }) => (x, y) => { const k = Math.min(1.3, Math.max(0, y - 130) / 330), s = x < 640 ? -1 : 1; return [x + k * k * (wind * (10 * Math.sin(t * 3 - y * 0.02 + s) + 5 * Math.sin(t * 5.6 - y * 0.035)) + s * lift * 55), y - k * k * (lift * 80 + wind * 6 * Math.sin(t * 2.6 + x * 0.02))]; };
const sway = ({ t = 0, wind = 1, flare = 0 }) => (x, y) => { const k = Math.max(0, y - 706) / 330, s = x < 640 ? -1 : 1; return [x + k * (wind * (13 * Math.sin(t * 3.1 - y * 0.012) + 7 * Math.sin(t * 5.3 + x * 0.02)) + k * flare * (s < 0 ? -190 : 100)), y - k * k * (flare * (s < 0 ? 120 : 50) + 6 * wind * Math.sin(t * 3.7 + x * 0.03))]; };
const DOME = [[486, 208], [482, 138], [514, 86], [570, 52], [646, 38], [722, 52], [774, 90], [802, 142], [802, 210], [640, 240]];
// the one hard rim: her own shape in gold set a little toward the light behind her, a thin cold one on the far side
function backlight(Q, o, T) {
  const [col, dx, dy] = o.edge, [mass, , tail, torso, coat, legL, legR, back] = SILHOUETTE;
  const shapes = (P) => {
    const f = (q) => P.fill(q, { col: P.tone, wob: 0, step: 14 });
    P.with(T, () => { P.with(flowing(o), () => f(mass)); f(SKULL); f(DOME); });
    f(tail); f(torso);
    P.with(sway(o), () => { f(coat); f(back); });
    if (o.legs !== false) { f(legL); f(legR); }
    for (const m of o.arm ? [1] : [1, -1]) f(tube([[494, 470], [430, 596], [408, 716]].map(([x, y]) => [m > 0 ? x : 1280 - x, y]), [96, 86, 70], true));
    if (o.arm) f(tube([[786, 468], o.arm.el, o.arm.wr], [122, 98, 70], true));
  };
  for (const [tone, x, y] of [[col, dx, dy], ["#63e8c4", -dx * 0.45, dy * 0.3], ["#3a2470", 0, 0]]) Q.with((px, py) => [px + x, py + y], () => { const P = Object.create(Q); P.tone = tone; shapes(P); });
}
// identical curves sent once, and a small figure gets coarser ones (as droplet.js does it)
function thrift(P, k = 1) {
  const seen = new Map(), q = Object.create(P);
  q.put = (pts) => {
    const key = pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)} ${p[2] ?? 1}`).join();
    if (!seen.has(key)) seen.set(key, P.put(pts));
    return seen.get(key);
  };
  if (k >= 1) return q;
  const f = Math.max(0.36, k ** 0.7), step = (o) => Math.max(o.step ?? 4, 2.4 / k), speck = (pts) => k < 0.34 && Math.hypot(Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])) - Math.min(...pts.map((p) => p[1]))) * k < 3.5;
  q.fill = (pts, o = {}) => speck(pts) || P.fill.call(q, pts, { ...o, ...Object.fromEntries(["inkW", "rimW", "shadeW", "soft"].filter((n) => o[n] !== undefined).map((n) => [n, o[n] * f])), step: step(o) });
  q.line = (pts, w, col, o = {}) => speck(pts) || P.line.call(q, pts, (Array.isArray(w) ? w : [0, w, 0]).map((v) => v * Math.min(1.8, f / k)), col, { ...o, step: step(o) });
  return q;
}

// ---- the face --------------------------------------------------------------------------------------------------------------------
// the shared head, round and pale, with no blush, no smiling lip and no eyes
function skin(P, o) {
  const Q = Object.create(P);
  Q.fill = (pts, f = {}) => (f.clip && pts.every((p) => p[1] >= 280) ? null : P.fill(pts, f.tex ? { ...f, tex: 0 } : f));
  Q.line = (pts, w, col, f = {}) => { if (![-14, -6, 22, 26].includes(f.z) && !(f.clip && pts[0][1] > 250 && Math.max(...[w].flat()) < 2)) P.line(pts, w, col, f); };
  sealHead(Q, { t: o.t, pal: FUR, open: 0, low: 0, four: false, grin: 0, rim: o.rim });
  const mask = both([[640, 138], [588, 142], [548, 158], [526, 186], [515, 218], [520, 246], [540, 254], [562, 251], [586, 242], [604, 231], [620, 227], [640, 226]]);
  Q.fill(mask, { z: 13, col: "#fbf5f0", col2: "#f1e8f2", grad: [640, 222, 640, 140], soft: 4 });
  for (const m of BOTH) {
    Q.fill(m([[520, 190], [532, 224], [552, 250], [520, 260], [506, 224]]), { z: 13, col: "#fffaf5", a1: 0.9, soft: 7 });
    Q.fill(ring(m([[EX, EY]])[0][0], EY + 6, 47, 41, 16), { z: 13, col: FUR.pale, a1: 0.8, soft: 9 });
    P.line(m([[603, 236], [582, 249], [571, 267], [575, 284], [592, 295], [614, 298]]), [0, 3, 3.6, 2.4, 0], "#8d77a8", { z: 27 });
  }
  P.fill([[500, 110], [500, 236], [522, 196], [540, 168], [552, 198], [566, 160], [588, 152], [604, 170], [622, 150], [642, 204], [654, 190], [662, 156], [692, 150], [712, 178], [728, 154], [752, 176], [764, 232], [782, 190], [780, 110]].map(([x, y]) => [x, y + 15, 1]), { z: 15, clip: SKULL, col: "#9a72bc", a1: 0.3, wob: 0 });
}
const HEADCLIP = [[484, 214], [478, 138], [514, 84], [570, 48], [646, 34], [724, 48], [778, 88], [806, 140], [806, 216], [792, 270], [764, 330], [720, 372], [640, 394], [560, 372], [516, 330], [488, 270]];
// the hard shadow over the upper face, two flat tones with a crisp lower edge; the muzzle under it stays white
function veil(P, a) {
  if (a <= 0) return;
  P.fill([[400, 0, 1], [880, 0, 1], [880, 226, 1], [776, 256], [712, 248], [640, 270], [568, 262], [500, 290], [400, 298, 1]], { z: 15, clip: HEADCLIP, col: "#4c2a84", a1: a * 0.36, wob: 0 });
  P.fill([[400, 0, 1], [880, 0, 1], [880, 206, 1], [772, 234], [712, 230], [640, 250], [570, 240], [500, 266], [400, 274, 1]], { z: 15.5, clip: HEADCLIP, col: "#24104e", a1: a * 0.74, wob: 0 });
}
// lids: 0 shut, at rest .. 1 open as far as they go, which is half. Pale irises lit from under, ringed rose-gold, no window of light
// in them. beam: the streak of light as they open
function eyes(P, o) {
  const { lids = 0, glow = 1, look = [0, 0], t = 0, beam = 0 } = o;
  for (const m of BOTH) {
    const k = (pts) => m(pts.map(([x, y, c]) => [EX + x, EY + y, c]));
    if (lids < 0.08) { // shut, and awake: a level blade that falls toward the nose, the brow set low over it
      P.line(k([[-36, 0], [-16, 6], [8, 8], [32, 5]]), [0, 8, 8.5, 0], INK, { z: 18 });
      P.line(k([[-28, 4], [-40, 10]]), [5, 0], INK, { z: 18 });
      // the light she is holding back shows under the lids
      P.fill(ring(m([[EX, EY]])[0][0], EY + 13, 34, 9, 14), { z: 18, col: "#63e8c4", a1: 0.12 * glow, add: 1, soft: 9, wob: 0 });
      P.line(k([[-26, 12], [0, 15], [25, 12]]), [0, 3.4, 0], "#9fe8d4", { z: 18, wob: 0 });
      P.line(k([[-25, -8], [0, -6], [26, -5]]), [0, 2.4, 0], "#8d77c8", { z: 18 });
      P.line(k([[-40, -24], [-8, -26], [31, -17]]), [1, 7, 2.5], INK, { z: 18 });
      continue;
    }
    const L = Math.min(1, lids), mx = (x) => (m === flip ? 1280 - x : x), X = mx(EX - 1) + look[0], Y = EY + 3 + look[1];
    const hole = k([[-35, -3 - 9 * L, 1], [-8, -3 - 11 * L], [31, 6 - 4 * L, 1], [21, 8 + 7 * L], [-6, 9 + 14 * L], [-28, 5 + 7 * L]]), C = { z: 18, clip: hole, wob: 0 };
    if (glow > 0) P.fill(ring(mx(EX), EY + 5, 40, 20, 16), { z: 18, col: "#63e8c4", a1: 0.26 * glow * L, add: 1, soft: 20, wob: 0 });
    P.fill(hole, { z: 18, col: "#cbbcf0", col2: "#8a74c4", grad: [EX, EY + 16, EX, EY - 10], ink: INK, inkW: 2.4 });
    P.fill(ring(X, Y, 21, 23, 20), { ...C, col: "#f6fff2", col2: "#2b8f86", grad: [X, Y + 17, X, Y - 12], hard: 0.25, ink: "#0f3238", inkW: 3 });
    P.line([...ring(X, Y + 1, 13, 14.5, 18), [X + 13, Y + 1]], [1.9, 1.9], "#d6fff0", { ...C });
    for (let i = 0; i < 9; i++) { const an = 0.25 + (i / 8) * 2.65; P.line([[X + 8 * Math.cos(an), Y + 9 * Math.sin(an)], [X + 19 * Math.cos(an), Y + 21 * Math.sin(an)]], [0, 2.2], "#fffbd0", { ...C, a1: 0.9 }); }
    P.fill(ring(X, Y, 4.2, 9.5 + 0.5 * Math.sin(t * 3), 10), { ...C, col: "#0b1626" });
    P.fill(ring(X, Y - 15, 30, 13, 14), { ...C, col: "#1b0838", a1: 0.7, soft: 3 }); // the lid's shade
    P.fill(ring(X, Y + 15, 12, 4.5, 12), { ...C, col: [1.5, 1.75, 1.45], a1: 0.95, soft: 2.5 });
    P.line([...ring(X, Y + 1, 19, 21, 20), [X + 19, Y + 1]], [2.4, 2.4], "#ffb48a", { ...C });
    // the upper lid, a blade laid across it, and nothing round or bright above
    P.line(k([[-40, -1 - 9 * L], [-12, -6 - 11 * L], [12, -3 - 8 * L], [33, 6 - 4 * L]]), [3, 11, 9, 0], INK, { z: 18 });
    P.line(k([[-33, -7 - 9 * L], [-49, -14 - 9 * L]]), [6.5, 0], INK, { z: 18 });
    P.line(k([[-26, 6 + 8 * L], [-6, 11 + 14 * L], [14, 10 + 9 * L]]), [0, 3.2, 0], INK, { z: 18 });
    P.line(k([[-30, -16 - 9 * L], [-6, -20 - 10 * L], [22, -9 - 6 * L]]), [0, 2.4, 0], "#3a1c60", { z: 18 });
    P.line(k([[-43, -30], [-8, -30], [31, -12]]), [1.5, 9.5, 3], INK, { z: 18 });
    if (beam > 0) {
      P.fill(ring(mx(EX), EY + 5, 62, 34, 16), { z: 19, col: "#63e8c4", a1: 0.5 * beam, add: 1, soft: 30, wob: 0 });
      for (const [w, h, col, a1] of [[150, 5, "#8fffd8", 0.7], [70, 2.6, "#fffbe8", 1]]) P.line([[X - w * beam, Y + 2], [X, Y + 2], [X + w * beam, Y + 2]], [0, h * beam * 1.6, 0], col, { z: 19, a1, wob: 0 });
    }
  }
}
// shut and level, or barely parted to speak. smirk: the one corner up
function mouth(P, o) {
  const d = 11 * (o.talk ?? 0), s = 11 * (o.smirk ?? 0);
  if (d > 1.4) {
    const q = [[620, 299, 1], [640, 296.5], [661, 298 - s, 1], [652, 300 + d * 0.75], [640, 301 + d], [628, 300 + d * 0.65]];
    P.fill(q, { z: 28, col: "#3a0a28", ink: INK, inkW: 3 });
  } else P.line([[614, 302], [628, 298], [640, 296.5], [655, 298 - s * 0.25], [668 + s * 0.5, 300 - s]], [0, 3.6, 4.4, 4, 1], INK, { z: 28 });
  P.line([[628, 312 + d], [640, 314 + d], [652, 312 + d]], [0, 2.6, 0], "#8d77a8", { z: 28 });
}

// ---- hands, seen from the back: no pads, knuckles only. Local coords, the wrist at 0, 0, fingers up -----------------------------
// curl: 0 open .. 0.45 folding .. 1 a fist
export function auraHand(P, x, y, o = {}) {
  const { s = 1, m = 1, a = 0, curl = 0, rim = "#c4ffe6", water = 1 } = o;
  const f = (px, py) => [x + (px * m * Math.cos(a) - py * Math.sin(a)) * s, y + (px * m * Math.sin(a) + py * Math.cos(a)) * s, s];
  const fist = curl > 0.45, bend = (px, py) => { if (fist) return [px, py]; const k = Math.min(1, Math.max(0, (-60 - py) / 110)); return [px * (1 - 0.2 * curl * k), py + curl * k * (-60 - py) * 0.78]; };
  P.with(f, () => P.with(bend, () => {
    const q = fist ? [[-38, 26, 1], [-54, -12], [-66, -44], [-64, -82], [-46, -98], [-28, -92, 1], [-14, -108], [6, -110], [18, -96, 1], [34, -106], [52, -96], [56, -80, 1], [70, -70], [70, -44], [52, -12], [38, 26, 1]]
      : [[-38, 26, 1], [-52, -10], [-62, -36], [-92, -62], [-100, -88], [-84, -96], [-56, -80], [-52, -108], [-50, -156], [-36, -178], [-20, -166, 1], [-8, -194], [12, -198], [26, -172, 1], [42, -180], [60, -156], [68, -104], [66, -50], [52, -12], [38, 26, 1]];
    const S = Math.sqrt(s);
    P.fill(q, { col: "#b4a2de", col2: "#fdf9ff", grad: [...f(0, -10).slice(0, 2), ...f(0, -180).slice(0, 2)], shade: "#4a3478", shadeW: Math.min(30, 26 * s), ink: INK, inkW: Math.max(1.2, 3.2 * S), inkV: 0.6, rim, rimW: 9 * S, rimDir: [-0.9, -0.35] });
    const C = { clip: q };
    if (water) P.fill([[-150, -150], [-60, -126], [0, -148], [70, -120], [150, -140], [150, -320], [-150, -320]], { ...C, col: "#7df0c6", a1: 0.9 * water, soft: 24 * s });
    if (fist) {
      for (const [bx, by] of [[-28, -92], [18, -96], [54, -80]]) P.line([[bx, by - 3], [bx - 3, by + 20], [bx - 9, by + 40]], [5, 3.4, 0], INK, C);
      for (const [bx, by] of [[-45, -80], [-6, -88], [34, -84]]) P.line([[bx - 9, by + 4], [bx, by - 5], [bx + 9, by + 4]], [0, 3, 0], "#ffffff", { ...C, a1: 0.8 });
      P.line([[-62, -40], [-34, -52], [-4, -46], [14, -34]], [4, 4, 3, 0], INK, C);
    } else {
      for (const [bx, by] of [[-20, -166], [26, -172]]) P.line([[bx, by - 3], [bx - 2, by + 30], [bx - 5, by + 62]], [5, 3, 0], INK, C);
      P.line([[-52, -80], [-48, -62], [-38, -46]], [4, 2.6, 0], INK, C);
    }
    P.line([[50, -16], [62, -60], [62, -104]], [0, 5, 0], "#4a3478", C);
  }));
}
// an arm hanging, as droplet-body draws it, its hand turned away from the eye
function hang(P, o, m) {
  const p = (x, y) => [m > 0 ? x : 1280 - x, y], sh = p(494, 470), el = p(430, 596), wr = p(408, 712), at = (k) => [mix(wr[0], el[0], k), mix(wr[1], el[1], k)];
  const q = tube([sh, el, wr], [88, 80, 62], true);
  P.fill(q, { ...cloth(o.rim), grad: [...sh, ...wr], light: [wr[0] > 640 ? 0.75 : -0.75, -0.66] });
  for (const k of [-1, 0, 1]) P.line([[el[0] - 30 + k * 9, el[1] + k * 18], [el[0], el[1] + k * 4 - 4], [el[0] + 26, el[1] - 16 + k * 14]], [0, 3, 0], WHITE.deep, { clip: q });
  const c = tube([at(0.42), at(0.02)], [80, 84]);
  P.fill(c, { ...cloth(o.rim), grad: [...at(0.42), ...at(0)], shadeW: 16 });
  P.line([at(0.36), at(0.34)].map(([x, y], i) => [x + (i ? 36 : -36), y]), [0, 4, 0], "#f2b646", { clip: c });
  auraHand(P, ...p(405, 720), { s: 0.56, m, a: Math.PI + 0.14 * m, curl: 0.2, water: 0 });
}
// the one arm that moves, the viewer's right. u: 0 hanging .. 1 the finger to the sky
export function lifted(u) {
  const q = (a, b, c) => mix(mix(a, b, u), mix(b, c, u), u);
  return { el: [mix(850, 968, u), mix(596, 530, u)], wr: [q(872, 1100, 986), q(712, 560, 344)], a: mix(2.95, 0.08, u), kind: "point" };
}
// arm: { el, wr, a, kind: "point" | "open" | "fist", curl }
function reach(P, o, arm) {
  const { el, wr, a, kind = "point", curl = 0 } = arm;
  bentArm(P, [786, 468], el, wr, o);
  if (kind === "point") pointHand(P, ...wr, { s: 1.18, m: -1, a, glow: o.glow ?? 1, drop: arm.drop ?? false, t: o.t });
  else auraHand(P, ...wr, { s: 0.92, m: -1, a, curl: kind === "fist" ? 1 : curl });
}

// ---- the figure ------------------------------------------------------------------------------------------------------------------
// natural coords: head at 640, 235, boots on y = 1290. o: t, lids, glow, talk, smirk, look, veil (the shadow's strength), dark
// (0..1 into the night), rim, yaw, pitch, roll, wind, lift, flare, arm (the one that moves; without it both hang), legs, crown,
// edge [colour, dx, dy] the hard rim toward the light, bust (head and collar only)
export function auraDroplet(P, o = {}) {
  const t = o.t ?? 0, O = { rim: "#ffe2a0", wind: 2.4, lift: 0.3, flare: 0.3, yaw: 0, pitch: 0, roll: 0, ...o, t: t * 0.42 }; // one slow heavy wind
  const turned = turn(O), T = (x, y, z) => turned(640 + (x - 640) * 1.12, y, z), Q = thrift(P, o.k), lit = hard(Q, O.edge?.[0] ?? O.rim), D = dusk(lit, O.dark ?? 0);
  if (O.edge) backlight(Q, O, T);
  D.with(T, () => hairBack(D, O));
  if (!O.bust) body(D, O);
  neck(D);
  const pale = dusk(Q, (O.dark ?? 0) * 0.2);
  D.with(T, () => skin(pale, O));
  Q.with(T, () => veil(Q, O.veil ?? 0.6));
  neck(D, true);
  if (!O.bust) hang(D, O, 1);
  if (!O.arm && !O.bust) hang(D, O, -1);
  collar(D, O);
  if (O.arm && !O.bust) reach(D, O, O.arm);
  D.with(T, () => hairFront(D, O));
  Q.with(T, () => {
    eyes(Q, { ...O, t }); mouth(Q, O);
    if (O.edge) for (const m of [1]) Q.line([[752, 182], [772, 244], [766, 306], [742, 344], [706, 372]].map(([x, y]) => [640 + m * (x - 640), y]), [0, 10, 11, 8, 0], O.edge[0], { z: 14 });
  });
  if (O.crown !== false) crown(dusk(Q, 0.12 + (O.dark ?? 0) * 0.7), { t: O.t, glow: 0.3, size: 0.72, ...O.crown });
}
// boots at x, y, k sheet px per unit
export function auraFull(P, o = {}) {
  const { x = 640, y = 690, k = 0.5 } = o, Q = thrift(P, k);
  Q.with(place(x, y, k), () => auraDroplet(Q, o));
}
// seen from below: what is near the ground is wider, the head farther off. x, foot: the figure's on the sheet; h: its height there
export const fromBelow = (x, foot, h, k = 0.12) => (px, py) => [x + (px - x) * (1 + k - 2 * k * Math.min(1.2, Math.max(0, (foot - py) / h))), py];
// the eyes shut on the water while it is still only water
export function stillFace(P, x, y, r, open = 0) {
  for (const s of [-1, 1]) {
    if (open > 0) {
      P.fill(ring(x + s * r * 0.55, y, r * 0.5, r * 0.24, 12), { col: "#8fffd8", a1: 0.7 * open, add: 1, soft: r * 0.25, wob: 0 });
      P.fill([[x + s * r * 0.24, y + r * 0.04, 1], [x + s * r * 0.55, y - r * 0.08 * open], [x + s * r * 0.9, y - r * 0.16 * open, 1], [x + s * r * 0.56, y + r * 0.13 * open]], { col: [1.5, 1.8, 1.55], ink: "#174a48", inkW: Math.max(1.5, r * 0.05) });
    } else P.line([[x + s * r * 0.26, y - r * 0.02], [x + s * r * 0.55, y + r * 0.1], [x + s * r * 0.86, y - r * 0.04]], [0, r * 0.11, 0], "#1d4a50");
  }
}
// the drop the pup becomes, not playing: eyes shut and level, one line of a mouth
export function stillDrop(P, o = {}) {
  const { x = 640, y = 360, r = 110, squash = 0, t = 0, glow = 0.6, lids = 0 } = o;
  const sx = 1 + squash * 0.35, sy = 1 - squash * 0.35;
  P.with((px, py) => [x + (px - x) * sx, y + r + (py - y - r) * sy], () => {
    lens(P, x, y, r, { tint: "water", a: 0.94, tail: Math.max(0.12, 0.45 - squash), glow, inkW: 3.4 });
    const body_ = ring(x, y, r * 0.98, r * 0.98, 28);
    P.fill([[x - r * 1.2, y - r * 1.6, 1], [x + r * 1.2, y - r * 1.6, 1], [x + r * 1.2, y - r * 0.12, 1], [x, y + r * 0.04, 1], [x - r * 1.2, y - r * 0.12, 1]], { clip: body_, col: "#3a1466", a1: 0.42, wob: 0 });
    for (const s of [-1, 1]) {
      const ex = x + s * r * 0.36, ey = y - r * 0.04, er = r * 0.23;
      if (lids > 0) {
        P.fill([[ex - s * er, ey + er * 0.1, 1], [ex, ey - er * 0.1], [ex + s * er, ey - er * 0.45, 1], [ex, ey + er * 0.5 * lids]], { col: [1.45, 1.75, 1.5], ink: INK, inkW: 2.4, wob: 0 });
        P.line([[ex - s * er * 1.1, ey + er * 0.12], [ex, ey - er * 0.14], [ex + s * er * 1.2, ey - er * 0.55]], [r * 0.03, r * 0.07, 0], INK);
      } else {
        P.line([[ex + s * er * 1.1, ey - er * 0.25], [ex, ey + er * 0.08], [ex - s * er, ey + er * 0.16]], [0, r * 0.085, 0], INK);
        P.line([[ex + s * er * 1.3, ey - er * 0.95], [ex, ey - er * 0.7], [ex - s * er * 0.9, ey - er * 0.3]], [0, r * 0.07, r * 0.02], INK);
      }
      for (let i = 0; i < 3; i++) P.line([[x + s * r * 0.2, y + r * (0.25 + i * 0.05)], [x + s * r * 0.55, y + r * (0.27 + i * 0.1)], [x + s * r * 0.84, y + r * (0.34 + i * 0.16) + 2 * Math.sin(t * 2 + i)]], [r * 0.022, r * 0.018, 0], INK, { a1: 0.8 });
    }
    P.fill([[x - r * 0.12, y + r * 0.15], [x, y + r * 0.11], [x + r * 0.12, y + r * 0.15], [x + r * 0.05, y + r * 0.25], [x, y + r * 0.27], [x - r * 0.05, y + r * 0.25]], { col: "#3d2a4a", ink: INK, inkW: 2, wob: 0 });
    P.line([[x - r * 0.14, y + r * 0.385], [x, y + r * 0.36], [x + r * 0.17, y + r * 0.32]], [0, r * 0.05, r * 0.015], INK);
  });
}

// ---- pressure --------------------------------------------------------------------------------------------------------------------
// the light goes out of the air round her
export const hush = (P, x, y, rx, ry, a) => P.fill(ring(x, y, rx, ry, 32), { col: "#0c0326", a1: a, soft: Math.min(rx, ry) * 0.7, wob: 0, step: 40 });
// stones and grit leaving the ground, each at its own slow pace. x, y: the ground's middle; rx: how wide; h: how high they get
export function rising(P, t, { x, y, rx, h = 420, n = 24, s = 1, k = 1, seed = 0, rim = "#ffd98a", hole = 0 } = {}) {
  if (k <= 0) return;
  for (let i = 0; i < n; i++) {
    const j = i + seed, u = (hash(j + 7) + t * (0.05 + 0.09 * hash(j + 3))) % 1;
    let X = x + (hash(j) - 0.5) * 2 * rx + 6 * Math.sin(t * 1.1 + i);
    if (Math.abs(X - x) < hole) X = x + Math.sign(X - x || 1) * (hole + Math.abs(X - x)); // never across her face
    const Y = y - u * h * (0.45 + 0.55 * hash(j + 9)), r = s * (2.5 + 17 * hash(j + 11) ** 3) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 3) * k;
    if (r < 1) continue;
    const th = t * 0.8 * (hash(j + 1) - 0.5) + i;
    P.fill([0, 1.3, 2.6, 3.9, 5.1].map((q, e) => [X + Math.cos(th + q) * r * (0.7 + 0.8 * hash(j * 5 + e)), Y + Math.sin(th + q) * r * (0.6 + 0.6 * hash(j * 3 + e)), 1]), { col: "#2c1150", ink: INK, inkW: Math.min(2.4, 0.6 + r * 0.1), rim, rimW: Math.max(2, r * 0.45), rimDir: [0.2, 1], wob: 0, step: 20 });
    if (i % 3 === 0) P.line([[X + 3, Y + r + 26], [X + 2, Y + r + 6]], [0, 2], rim, { a1: 0.55, wob: 0 });
  }
}
// the ground gives under her. k: 0..1 how far the cracks have run
export function cracks(P, x, y, r, k, col = "#ffd98a", seed = 0) {
  if (k <= 0) return;
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 6.283 + 0.45 * hash(i + seed), len = r * (0.45 + 0.75 * hash(i + seed + 3)) * k;
    const q = Array.from({ length: 6 }, (_, j) => { const u = j / 5, jit = (hash(i * 7 + j + seed) - 0.5) * len * 0.2 * Math.sin(u * 3.14); return [x + Math.cos(a) * len * u - Math.sin(a) * jit, y + (Math.sin(a) * len * u + Math.cos(a) * jit) * 0.2, 1]; });
    P.line(q, [11, 8, 5, 3, 2, 0], "#0a0218", { wob: 0.4 });
    P.line(q, [5, 3.4, 2.2, 1.4, 0.8, 0], col, { wob: 0.4 });
  }
}

// ---- the storm: a thunderhead torn into points, burning from inside --------------------------------------------------------------
function bolt(P, x0, y0, x1, y1, w, seed, o = {}) {
  const q = Array.from({ length: 7 }, (_, i) => { const u = i / 6, j = i && i < 6 ? (hash(seed + i) - 0.5) * Math.hypot(x1 - x0, y1 - y0) * 0.34 : 0; return [x0 + (x1 - x0) * u - ((y1 - y0) / 300) * j, y0 + (y1 - y0) * u + ((x1 - x0) / 300) * j + j * 0.5, 1]; });
  P.line(q, [w * 3, w * 2.4, 0], "#ff9a2e", { ...o, a1: 0.45, soft: w * 2, add: 0.6, wob: 0 });
  P.line(q, [w * 1.4, w, 0], "#ffd45a", { ...o, wob: 0 });
  P.line(q, [w * 0.6, w * 0.4, 0], "#fffbe6", { ...o, wob: 0 });
}
// x, y, r: the sphere. mood "sleep" | "laugh" | "glare" | "fear" | "shock". laugh: 0..1 how wide the maw. crack: the cuts in the glass
// bare: the cloud alone, its glass gone
export function auraStorm(P, o = {}) {
  const { x = 640, y = 330, r = 220, t = 0, mood = "sleep", laugh = 1, crack = 0, bare = false } = o;
  const beat = Math.floor(t * 8), k = r / 220, ink = (w) => Math.max(1.2, w * Math.sqrt(k)), fear = mood === "fear", broke = mood === "shock", asleep = mood === "sleep";
  const shake = mood === "laugh" ? Math.sin(t * 26) * r * 0.016 : fear ? Math.sin(t * 47) * r * 0.016 : broke ? Math.sin(t * 61) * r * 0.03 : Math.sin(t * 1.7) * r * 0.01;
  if (!bare) P.fill(ring(x, y, r * 1.4, r * 1.4, 24), { col: asleep ? "#7a3ad0" : "#ff7a30", a1: 0.4, add: 0.7, soft: r * 0.4, wob: 0, step: 14 });
  const glass = ring(x, y, r, r, 36), C = bare ? {} : { clip: glass };
  if (!bare) {
    P.fill(glass, { col: "#12062a", col2: "#54206c", grad: [x, y - r, x, y + r], ink: INK, inkW: ink(5), step: 8 });
    for (let i = 0; i < 3; i++) if (!asleep || (beat + i) % 5 === 0) { const a = hash(beat * 3 + i) * 6.283; bolt(P, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.45, x + Math.cos(a + 0.3) * r * 1.02, y + Math.sin(a + 0.3) * r * 1.02, 6 * k, beat * 7 + i * 31, C); }
  }
  // cowed, it draws away to the far side of the glass and shrinks
  const cow = fear ? 1 : 0, X = x + shake + cow * r * 0.17, Y = y + shake * 0.6 + r * (0.02 + cow * 0.07), R = r * (fear ? 0.64 : 0.7);
  const beaten = fear || broke; // its points wilt and its colour drains
  const head = Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * 6.283 - 0.2 + 0.04 * Math.sin(t * 2 + i), tip = i % 2, m = tip ? 1.16 + 0.34 * hash(i + 3) + 0.05 * Math.sin(t * (beaten ? 31 : 9) + i * 2) : 0.93;
    // beaten, its points are all blown back, away from her
    return [X + Math.cos(a) * R * m + (beaten && tip ? R * 0.26 : 0), Y + Math.sin(a) * R * 0.84 * m - (tip ? R * 0.1 : 0), tip];
  });
  P.fill(head, { ...C, col: beaten ? "#55409a" : "#4c2f94", col2: beaten ? "#1c0f3a" : "#160a36", grad: [X, Y - R * 0.6, X, Y + R * 0.8], shade: "#0e0524", shadeW: 40 * k, ink: INK, inkW: ink(4.4), rim: "#ffb02e", rimW: 11 * k, rimDir: [0.2, 1], tex: 0.25 });
  for (const s of [-1, 1]) if (!fear) bolt(P, X + s * R * 0.42, Y - R * 0.6, X + s * R * 1.12, Y - R * 1.08, 8 * k, 5 + s, C); // horns of lightning
  const at = (dx, dy, c) => [X + dx * R, Y + dy * R, c];
  const burn = [2.3, 1.85, 0.75];
  for (const s of [-1, 1]) {
    const e = (pts) => pts.map(([dx, dy, c]) => at(s * dx, dy, c));
    if (asleep) {
      P.line(e([[0.1, 0.02], [0.3, -0.04], [0.54, -0.2]]), [ink(4), ink(11), 0], "#ffd45a");
      P.line(e([[0.08, -0.1], [0.3, -0.16], [0.56, -0.34]]), [ink(5), ink(13), 0], INK);
      continue;
    }
    if (beaten) {
      // the same pointed eyes forced open with the slant turned over, the pupils shrunk to splinters, inner brows dragged up
      P.fill(e([[0.04, -0.31, 1], [0.34, -0.35], [0.72, -0.01, 1], [0.39, 0.02], [0.11, -0.08]]), { col: burn, ink: INK, inkW: ink(4) });
      P.fill(e([[0.13, -0.26, 1], [0.34, -0.29], [0.54, -0.08, 1], [0.29, -0.07]]), { col: [2.5, 2.35, 1.8] });
      P.fill(e([[0.31, -0.25, 1], [0.332, -0.16], [0.31, -0.07, 1], [0.288, -0.16]]), { col: INK, wob: 0 });
      P.fill(e([[-0.02, -0.6, 1], [0.34, -0.49], [0.8, -0.08, 1], [0.63, -0.13, 1], [0.32, -0.36], [0.03, -0.37, 1]]), { col: "#0e0524", ink: INK, inkW: ink(2) });
    } else {
      P.fill(e([[0.06, 0.02, 1], [0.24, -0.11], [0.6, -0.32, 1], [0.48, -0.06], [0.24, 0.07]]), { col: burn, ink: INK, inkW: ink(4) });
      P.fill(e([[0.14, 0.0, 1], [0.34, -0.14], [0.5, -0.24, 1], [0.34, -0.03]]), { col: [2.5, 2.3, 1.7] });
      P.fill(e([[-0.02, -0.04, 1], [0.66, -0.46, 1], [0.6, -0.29, 1], [0.04, 0.06, 1]]), { col: "#0e0524", ink: INK, inkW: ink(2) });
    }
  }
  const teeth = (top, bot, n, w, h) => { // two rows of points that nearly meet
    for (const [row, dir] of [[top, 1], [bot, -1]]) for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n, long = i === 1 || i === n - 2 ? 1.7 : 0.8 + 0.4 * hash(i + dir * 3);
      const p = row((u0 + u1) / 2);
      P.fill([[...row(u0), 1], [p[0], p[1] + dir * h * long, 1], [...row(u1), 1]], { col: "#fff6d8", ink: INK, inkW: w });
    }
  };
  if (beaten) { // the jaw fallen open, crooked and trembling, the fangs still in it
    const h = broke ? 0.52 : 0.46, w = broke ? 0.42 : 0.5, j = (i) => 0.02 * Math.sin(t * 43 + i * 2.3);
    const top = (u) => at((u - 0.5) * 2 * w, 0.3 - 0.14 * (1 - (2 * u - 1) ** 2) + j(u * 8) + 0.05 * Math.sin(u * 9));
    const bot = (u) => at((u - 0.5) * 2 * w * 0.9, top(u)[1] / R - Y / R + 0.04 + h * (1 - (2 * u - 1) ** 4) + j(u * 8 + 3));
    const us = Array.from({ length: 9 }, (_, i) => i / 8), maw = [...us.map(top), ...us.slice(1, -1).reverse().map(bot)];
    P.fill(maw, { ...C, col: "#ffb040", col2: "#3a0420", grad: [X, Y + R * (0.2 + h), X, Y + R * 0.2], ink: INK, inkW: ink(5.5) });
    for (const [row, dir] of [[top, 1], [bot, -1]]) for (const i of [1, 2, 5, 6]) { const p = row((i + 0.5) / 8); P.fill([[...row(i / 8), 1], [p[0], p[1] + dir * R * (i === 1 || i === 6 ? 0.13 : 0.07), 1], [...row((i + 1) / 8), 1]], { col: "#fff6d8", ink: INK, inkW: ink(2) }); }
    // and it is splitting: light through the cloud
    for (const q of [[[0.04, -0.92], [-0.1, -0.62], [0.06, -0.44], [-0.02, -0.28]], [[0.92, 0.1], [0.66, 0.16], [0.72, 0.34], [0.5, 0.5]]]) { const line = q.map(([dx, dy]) => at(dx, dy, 1)); P.line(line, [ink(2), ink(12), 0], "#ffb02e", { wob: 0 }); P.line(line, [ink(1), ink(5), 0], "#fffbe6", { wob: 0 }); }
  } else if (asleep) P.line([at(-0.42, 0.34), at(-0.28, 0.28), at(-0.14, 0.36), at(0, 0.29), at(0.14, 0.36), at(0.28, 0.28), at(0.42, 0.34)].map((p) => [p[0], p[1], 1]), [0, ink(7), ink(7), ink(7), ink(7), ink(7), 0], "#ff9a2e");
  else {
    const open = mood === "laugh" ? laugh * (0.85 + 0.15 * Math.abs(Math.sin(t * 13))) : 0.32;
    const wide = 0.62, lip = 1;
    const top = (u) => [X + (u - 0.5) * 2 * wide * R, Y + R * (0.2 + lip * (-0.13 * (2 * u - 1) ** 2 + 0.03))];
    const bot = (u) => [X + (u - 0.5) * 2 * wide * R, top(u)[1] + R * (0.56 * open * (1 - (2 * u - 1) ** 4) + 0.02)];
    const us = Array.from({ length: 9 }, (_, i) => i / 8), maw = [...us.map(top), ...us.slice(1, -1).reverse().map(bot)];
    P.fill(maw, { col: "#ffd060", col2: "#5a0624", grad: [X, Y + R * (0.2 + 0.56 * open), X, Y + R * 0.16], ink: INK, inkW: ink(5) });
    teeth(top, bot, 7, ink(2.2), R * 0.11 * Math.min(1, 0.4 + open));
  }
  if (broke && bare) for (const [n, q] of [[[-0.08, -0.82], [0.1, -0.4], [-0.06, -0.14], [0.05, 0.1]], [[0.86, 0.02], [0.52, 0.12], [0.6, 0.34], [0.34, 0.6]], [[-0.8, 0.28], [-0.5, 0.16], [-0.44, 0.42]]].entries()) {
    const line = q.map(([dx, dy]) => at(dx, dy, 1));
    P.line(line, [ink(2), ink(14 - 3 * n), 0], "#ffb02e", { wob: 0 });
    P.line(line, [ink(1), ink(7 - n), 0], "#fffbe6", { wob: 0 });
  }
  if (!bare) {
    P.fill(glass, { col: "#9ff5d4", a1: 0.08, step: 8 });
    const arc = (a0, a1, R_) => Array.from({ length: 9 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 8; return [x + Math.cos(a) * R_, y + Math.sin(a) * R_]; });
    P.line(arc(3.35, 4.55, r * 0.86), [0, 13 * k, 0], "#ffffff", { a1: 0.85 });
    P.line(arc(0.25, 1.45, r * 0.9), [0, 9 * k, 0], "#ff9ac0", { a1: 0.85 });
    P.line(arc(1.7, 2.7, r * 0.93), [0, 5 * k, 0], "#b8ffe4", { a1: 0.8 });
  }
  if (crack > 0) for (const [n, i] of [2, 7, 12, 18].entries()) {
    const a = 3.5016 + (i / 20) * 2.4216, bend = (hash(i + 5) - 0.5) * 0.9, len = r * (0.45 + 0.6 * hash(n + 17));
    const q = [[x + Math.cos(a) * r * 0.99, y + Math.sin(a) * r * 0.99, 1]];
    for (let j = 1; j <= 5; j++) { const [px, py] = q[j - 1], th = a + 3.14159 + bend + (j % 2 ? 1 : -1) * (0.3 + 0.7 * hash(i * 9 + j)); q.push([px + (Math.cos(th) * len) / 5, py + (Math.sin(th) * len) / 5, 1]); }
    const branch = (j, s, l) => { const [px, py] = q[j], th = a + 3.14159 + bend + s; return [q[j], [px + Math.cos(th) * len * l * 0.5, py + Math.sin(th) * len * l * 0.5, 1], [px + Math.cos(th + s * 0.6) * len * l, py + Math.sin(th + s * 0.6) * len * l, 1]]; };
    for (const [line, w] of [[q, 1], [branch(2, n % 2 ? 1.1 : -1.1, 0.34), 0.6], [branch(3, n % 2 ? -0.9 : 0.9, 0.22), 0.5]]) {
      P.line(line, [ink(11 * w), ink(7 * w), 0], INK, { wob: 0 });
      P.line(line, [ink(6 * w), ink(3.5 * w), 0], "#fffdf2", { wob: 0 });
    }
    const [ex, ey] = q[0];
    P.fill([[ex - 11 * k, ey, 1], [ex - 2 * k, ey - 3 * k], [ex, ey - 13 * k, 1], [ex + 3 * k, ey - 2 * k], [ex + 12 * k, ey + 2 * k, 1], [ex + 2 * k, ey + 3 * k], [ex, ey + 14 * k, 1], [ex - 3 * k, ey + 3 * k]], { col: "#fffdf2" });
  }
  if (bare) return;
  const girdle = Array.from({ length: 11 }, (_, i) => { const u = i / 5 - 1; return [x + u * r * 0.995, y + r * (0.5 + 0.26 * Math.sqrt(Math.max(0, 1 - u * u))) - r * 0.12]; });
  P.line(girdle, [ink(14), ink(22), ink(14)], INK); P.line(girdle, [ink(9), ink(16), ink(9)], "#f2b646"); P.line(girdle.map(([a, b]) => [a, b - 4 * k]), [0, ink(4), 0], "#ffecad");
  const ky = y + r * 0.64;
  P.fill(ring(x, ky, r * 0.14, r * 0.14, 16), { col: "#f2b646", shade: "#9c5c2e", shadeW: 14 * k, ink: INK, inkW: ink(3.4) });
  lens(P, x, ky + r * 0.015, r * 0.075, { tint: "rose", tail: 0.8 });
}
