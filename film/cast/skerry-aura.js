// Skerry when he is past trying: the same head and body with the jaw shut, the lids half down, the upper face in a hard shadow with
// the eyes lit in it, and no blush. Also his slow hand, and the grit that lifts off the ground round him.
import { champion } from "./skerry.js";
import { EXPRESSIONS, HAIR, INK, hairBack, hairFront } from "./skerry-head.js";
import { CX, SKULL, flip, hash, sealHead, turn } from "./seal-head.js";
import { oval, pen, rope, segment } from "./skerry-parts.js";
import { clamp } from "../fx.js";
import { mix } from "../painter.js";

// the pup's full cheeks and wide muzzle, as skerry-head.js warps the shared head
function pup(x, y, z) {
  if (z === -14 || z === -6) return [x, y - 3000];
  if (z >= 22 && z <= 40) { x = CX + (x - CX) * 1.22; y = 262 + (y - 262) * 1.14; }
  return [CX + (x - CX) * (1 + 0.22 * Math.exp(-(((y - 300) / 84) ** 2))), y > 330 ? 330 + (y - 330) * 0.7 : y];
}
// the shared head stripped of what makes it sweet: no curled lip, no rings and folds round the eyes, no socket patches
const bare = (P) => ({
  fill: (q, o = {}) => { if (o.z !== 14 && !(o.z === 8 && o.soft === 7)) P.fill(q, o); },
  line: (q, w, c, o = {}) => { if (![10, 14, 16, 18, 22, 26].includes(o.z)) P.line(q, w, c, o); },
  with: (f, d) => P.with(f, d),
});
// his grey, a step paler than in his walking face, so that the muzzle stands off purple and red
const PAL = { fur: "#938c92", dark: "#6c6474", light: "#c3b9b8", pale: "#f4eade", eye: "#cfd6ff", eyeDark: "#2b2058", eyeHot: [1.05, 1.15, 1.75] };
// the lower face, one clean pale shape with one shade
const CHIN = [[548, 292], [580, 296], [612, 300], [640, 294], [668, 300], [700, 296], [732, 292], [740, 344], [704, 392], [640, 404], [576, 392], [540, 344]];
// the hard shadow over brow and eyes: the hair's own shade carried down to under the tallies, its edge cut in two tones
const BAND = [[470, 70, 1], [810, 70, 1], [810, 246, 1], [744, 250, 1], [712, 244, 1], [676, 236, 1], [658, 220, 1], [640, 232, 1], [622, 220, 1], [604, 236, 1], [568, 244, 1], [536, 250, 1], [470, 246, 1]];
const BAND_DEEP = [[470, 70, 1], [810, 70, 1], [810, 196, 1], [752, 190, 1], [716, 214, 1], [690, 196, 1], [660, 208, 1], [640, 190, 1], [620, 208, 1], [590, 196, 1], [564, 214, 1], [528, 190, 1], [470, 196, 1]];
// half the face gone: a terminator down the middle that follows the bridge and the muzzle (the right half; flipped for the left)
const HALF = [[636, 60, 1], [830, 60, 1], [830, 440, 1], [640, 440, 1], [628, 334], [640, 296], [622, 264], [644, 232, 1], [632, 190], [638, 140]];
// and the thin crescent down the far cheek that he carries in every other shot, clear of the muzzle
const CHEEK = [[760, 150, 1], [830, 150, 1], [830, 440, 1], [640, 440, 1], [640, 394], [706, 372], [746, 330], [758, 280], [748, 230]];

// the eye as a slit under a heavy lid: [upper lid wide open, lower lid, both shut], outer corner to inner
const UP = [[541, 180], [556, 178], [574, 182], [594, 195], [611, 212]];
const LO = [[541, 181], [553, 197], [568, 209], [586, 216], [611, 212]];
const SHUT = [[541, 181], [555, 194], [571, 203], [591, 211], [611, 212]];

function eye(P, m, lid, lit, look, graphic) {
  const big = ([x, y]) => [578 + (x - 578) * 1.14, 198 + (y - 198) * 1.14];
  const up = SHUT.map(([x, y], i) => [x, mix(y, UP[i][1], lid)]).map(big), low = LO.map(big), slit = m([...up, ...low.slice(1, -1).reverse()]);
  if (lid > 0.04) {
    const glow = lit > 0.05;
    P.fill(slit, { z: 14, col: glow ? [0.78 + 0.72 * lit, 0.8 + 0.82 * lit, 0.92 + 1.15 * lit] : lit < 0 ? "#6c6690" : "#b9bcd6", ink: INK, inkW: graphic ? 0 : 2.6, wob: 0.2 });
    const [cx, cy] = m([[578 + look[0] * (m === flip ? -1 : 1), 199 + look[1]]])[0];
    // iris and pupil as lines, so that a two-tone drawing keeps the stare
    P.line([[cx, cy - 5], [cx, cy + 5]], [13, 13], glow ? [0.35, 0.3, 0.9] : "#2b2058", { z: 14, clip: graphic ? undefined : slit, wob: 0 });
    P.line([[cx, cy - 4], [cx, cy + 4]], [4.5, 4.5], "#05030a", { z: 14, clip: graphic ? undefined : slit, wob: 0 });
    if (glow) {
      P.fill(oval(cx + 4, cy - 2, 2.6, 2.6, 8), { z: 14, col: [3, 3, 3.2], clip: slit, wob: 0 });
      P.fill(oval(cx, cy + 1, 23, 8, 12), { z: 14, col: [0.5, 0.6, 1.5], add: 1, soft: 10, a1: 0.4 * lit, wob: 0 });
    }
  }
  P.line(m([big([534, 176]), ...up]), [1, 5.5, 8.5, 7.5, 5.5, 2.5], INK, { z: 14, wob: 0.3 });
  // shut, the lid still catches the light: calm, not gone dark
  if (lid <= 0.12 && !graphic) P.line(m(up.map(([x, y]) => [x + 1, y + 7])), [0, 3.4, 4.6, 3, 0], "#e4dcf4", { z: 14, a1: 0.9, wob: 0.3 });
  P.line(m(low.slice(1)), [0, 3, 2.6, 0], INK, { z: 14, wob: 0.3 });
}

// the count, cut into him the way it is cut into the wall: tapered gashes, dark until a blow lights them, never a patch of pink.
// Under one eye, under the other, then the outer corners
const TALLIES = [[571, 233, 0.16], [531, 209, 1.22]];
function marks(P, { count, ticks }) {
  const lit = Math.round(count * 10);
  [(p) => p, flip].forEach((m, side) => TALLIES.forEach(([x, y, a], g) => {
    const c = Math.cos(a), n = Math.sin(a), at = (u, v) => [x + u * c - v * n, y + u * n + v * c];
    for (let i = 0; i < 5; i++) {
      const rank = g * 10 + side * 5 + i, on = ticks ? rank < ticks.n : g * 5 + i < lit, pop = ticks && rank === ticks.n - 1 && ticks.age < 0.09;
      const k = pop ? 1.45 : 1, ends = i < 4 ? [at(i * 8.4 - 12.6, -10 * k), at(i * 8.4 - 14, (10 + (i % 2) * 2) * k)] : [at(-21 * k, 7), at(20 * k, -8)];
      const q = m([ends[0], [(ends[0][0] + ends[1][0]) / 2 + 1.4, (ends[0][1] + ends[1][1]) / 2], ends[1]]);
      P.line(q, [1, 6.2, 0.4], "#120610", { z: 17, wob: 0.3 });
      P.line(q, [0.4, on ? 3.8 : 2.6, 0], on ? (ticks ? [1.25, 0.24, 0.1] : "#a42218") : "#56101e", { z: 17, wob: 0.3 });
      if (pop) P.line(q, [0, 2.2, 0], [3, 1.6, 0.7], { z: 17, wob: 0 });
    }
  }));
}

// o: what head() takes, and lid 0..1, lit [left, right of picture] 0..1, upper 0..1 (the shadow over brow and eyes), half -1|1 (the
// side of the face in shadow), split (that side gone to the middle), smirk 0..1, graphic (a two-tone drawing)
function face(P, o) {
  const e = { ...EXPRESSIONS.calm, lid: 0.55, lit: [0.55, 0.55], upper: 1, half: -1, split: 0, hard: 0.7, smirk: 0, brow: 8, count: 1, rim: "#ffd36a", look: [0, 0], ...o };
  const on = (draw) => P.with(turn(e), () => P.with(pup, draw));
  if (!e.bald) on(() => hairBack(P, e));
  on(() => {
    sealHead(bare(P), { ...e, open: 0, grin: 0, four: false, pal: PAL });
    P.fill(CHIN, { z: 6, clip: SKULL, clipZ: 0, col: PAL.pale, shade: "#b9a7b0", shadeW: 20, tex: 0.22 });
    P.line([[618, 331], [640, 334], [662, 331]], [0, 2, 0], "#8a7480", { z: 20 });
    const dark = { clip: SKULL, clipZ: 0, col: "#0d0719", wob: 0.3 };
    if (e.half) {
      const m = e.half > 0 ? (p) => p : flip;
      P.fill(m(e.split ? HALF : CHEEK), { ...dark, z: e.split ? 24 : 4, a1: e.split ? 0.62 : 0.4 });
    }
    if (e.upper) {
      P.fill(BAND, { ...dark, z: 12, a1: 0.6 * e.upper });
      P.fill(BAND_DEEP, { ...dark, z: 12, a1: 0.5 * e.upper });
    }
    marks(P, e);
    for (const [i, m] of [(p) => p, flip].entries()) {
      eye(P, m, e.lid, Array.isArray(e.lit) ? e.lit[i] : e.lit, e.look, e.graphic);
      // one straight heavy brow, lowest over the nose
      P.fill(m([[520, 156, 1], [558, 160], [592, 172 + e.brow * 0.5], [628, 194 + e.brow, 1], [611, 202 + e.brow, 1], [580, 184 + e.brow * 0.7], [548, 173], [528, 175, 1]]), { z: 16, col: HAIR.dark, ink: INK, inkW: 2.4 });
      P.line(m([[632, 196], [636, 208], [633, 219]]), [0, 2.4, 0], INK, { z: 18 });
    }
    P.line([[716, 152], [705, 170], [697, 198]], [0, 4, 0], "#d9c3c0", { z: 18 });
    // the mouth: shut, one hard flat line with its corners down; the smirk lifts one of them and nothing else
    const k = e.smirk;
    P.line([[596, 299.5], [612, 297], [640, 296.5], [668, 297 - k], [682, 298 - 5 * k], [689 + 6 * k, 301 - 19 * k]], [0, 4.4, 4.8, 4.6, 3.6, 0], INK, { z: 27, wob: 0.3 });
    // the one hard rim down the side the light comes from
    if (e.hard) {
      const w = Math.abs(e.hard);
      P.line((e.hard > 0 ? (p) => p : flip)([[748, 130], [774, 172], [782, 216], [780, 264], [774, 298], [754, 340], [722, 368]]), [0, 8, 10, 10, 9, 6, 0].map((v) => v * w), e.hardCol ?? (e.rim === "#c9b6ff" ? [1.45, 1.3, 2.0] : [2.2, 1.4, 0.45]), { z: -4, wob: 0.4 });
    }
    if (!e.bald) hairFront(P, e);
  });
}

// champion() with this face. It seats its head with a function named `seat`; that call is taken over. faceP: another pen for the head
export function champ(P, o = {}) {
  const s = o.s ?? 1, rim = o.rim ?? "#ffd36a";
  let seated = false;
  champion({
    fill: (q, f) => P.fill(q, f), line: (q, w, c, f) => P.line(q, w, c, f),
    with: (f, d) => (f.name === "seat" ? ((seated = true), P.with(f, () => face(pen(o.faceP ?? P, s), { ...o, rim }))) : P.with(f, d)),
  }, o);
  if (!seated) throw new Error("skerry-aura: champion() no longer seats its head with `seat`");
}
// where points of champ(o)'s head, z deep in the turn, land on the sheet
export function headAt(o, pts, z = 8) {
  const T = turn(o);
  return pts.map(([px, py]) => {
    let p = pup(px, py, z);
    p = T(p[0], p[1], z);
    const x = 640 + (p[0] - 640) * 1.1, y = 394 + (p[1] - 360) * 1.1 + 107.5;
    return [(o.x ?? 640) + (x - 640) * (o.s ?? 1), (o.y ?? 1100) + (y - 1100) * (o.s ?? 1)];
  });
}
// where an eye of champ(o) lands on the sheet (side 0: left of picture)
export const eyeAt = (o, side = 0) => headAt(o, [[(side ? 2 * CX - 578 : 578) + (o.look?.[0] ?? 0), 200]], 14)[0];
// the head where it was a moment ago: what the fist went through
export function ghost(P, o, a1) {
  if (a1 < 0.05) return;
  P.fill(headAt(o, SKULL), { col: "#a58cf0", a1: 0.5 * a1, ink: "#f0e8ff", inkW: 4, wob: 1.5 });
  for (const q of [[[512, 226], [528, 110], [640, 66], [752, 110], [770, 226]], [[620, 74], [480, 20], [366, 92], [300, 216]]]) P.line(headAt(o, q), q.length > 4 ? [0, 16, 20, 16, 0] : [18, 16, 10, 0], "#c9b6ff", { a1: 0.6 * a1, wob: 1 });
}
// a thin four-armed glint, the sound an eye would make
export function glint(P, x, y, r, a1 = 1) {
  if (a1 <= 0 || r <= 0) return;
  for (const [an, L, w] of [[0.08, 1, 0.07], [1.65, 0.45, 0.06], [0.85, 0.2, 0.04], [-0.75, 0.2, 0.04]]) {
    const c = Math.cos(an) * r * L, s = Math.sin(an) * r * L;
    P.line([[x - c, y - s], [x, y], [x + c, y + s]], [0, r * w, 0], [2.2, 2.5, 3.2], { a1, wob: 0 });
  }
  P.fill(oval(x, y, r * 0.22, r * 0.22), { col: [1.2, 1.5, 3], add: 1, soft: r * 0.22, a1: 0.7 * a1, wob: 0 });
}

// an arm held out and its fist opening, finger after finger: shoulder, elbow, wrist in sheet px, s the hand's size, open 0..1,
// flat < 1: the palm turned up, seen nearly edge on
export function slowHand(P, sh, el, wr, s, open, { rim = "#ffd36a", skin = "#8b848a", shade = "#5c5066", ang = 0, flat = 1 } = {}) {
  const flesh = { col: skin, shade, shadeW: 30 * s, ink: INK, inkW: 3.4, tex: 0.25, rim, rimW: 9 };
  segment(P, sh, el, [128 * s, 138 * s, 92 * s], flesh);
  P.fill(oval(el[0], el[1], 45 * s, 45 * s), { col: skin, wob: 0 });
  segment(P, el, wr, [96 * s, 106 * s, 74 * s], flesh);
  const dx = wr[0] - el[0], dy = wr[1] - el[1], L = Math.hypot(dx, dy) || 1, at = (u, k) => [el[0] + dx * u - (dy / L) * k, el[1] + dy * u + (dx / L) * k];
  for (const u of [0.68, 0.81, 0.94]) rope(P, [at(u - 0.04, -46 * s), at(u + 0.02, 0), at(u - 0.02, 46 * s)], 15 * s, { rim });
  const c = Math.cos(ang) * s, n = Math.sin(ang) * s, cx = wr[0] + 92 * n, cy = wr[1] - 92 * c;
  const to = (x, y) => [cx + c * x * flat - n * y, cy + n * x * flat + c * y, s];
  P.with(to, () => {
    const line = { ink: INK, inkW: 4 * s ** 0.6, rim, rimW: 9 * s };
    const Q = pen(P, s);
    Q.fill([[-72, -30], [-40, -58], [0, -64], [44, -56], [72, -24], [66, 36], [52, 92], [-48, 92], [-58, 46], [-76, 14]], { ...line, col: skin, shade, shadeW: 30 });
    [[-52, -30, -88, -132, 36], [-17, -48, -28, -170, 38], [21, -48, 28, -166, 38], [54, -28, 86, -118, 34]].forEach(([bx, by, tx, ty, w], i) => {
      const k = clamp(open * 1.6 - (3 - i) * 0.2), ex = mix(bx * 0.8, tx, k), ey = mix(by + 62, ty, k), base = [bx, mix(by - 6, by, k)];
      segment(Q, base, [ex, ey], [w + 8, w + 2, w - 6], { ...line, col: skin, shade, shadeW: 18 });
      if (k < 0.35) Q.line([[bx - w * 0.5, by - 4], [bx, by - 12], [bx + w * 0.5, by - 4]], [0, 4, 0], INK, {});
      else Q.fill(oval(ex * 0.95 + bx * 0.05, ey + 10, w * 0.28, w * 0.34), { col: "#b39ca4", ink: INK, inkW: 1.8 });
    });
    segment(Q, [-58, 30], [mix(8, -128, clamp(open * 1.3)), mix(-6, -34, open)], [56, 48, 30], { ...line, col: skin, shade, shadeW: 20 });
    if (open > 0.3) Q.line([[-44, -26], [-28, 16], [-34, 52]], [0, 3.6, 0], INK, { a1: 0.75 });
  });
  return to(0, -6);
}

// grit and broken stone that leaves the ground and climbs, slowly, round a point; k 0..1 how much of it has lifted
export function grit(P, t, { x = 640, y = 720, w = 700, h = 600, n = 30, speed = 34, size = 1, seed = 0, k = 1, rim = "#ffd36a", col = "#4a2c44" } = {}) {
  for (let i = 0; i < n * clamp(k); i++) {
    const u = hash(i + seed), v = speed * (0.4 + hash(i + seed + 7)), up = (hash(i + seed + 3) * h + t * v) % h;
    const px = x + (u - 0.5) * 2 * w + 7 * Math.sin(t * 0.9 + i * 2.1), py = y - up, r = (3 + 17 * hash(i + seed + 11) ** 3) * size * Math.min(1, (h - up) / 90, up / 40 + 0.3), a = i + t * (hash(i + seed + 19) - 0.5) * 1.6;
    if (r < 1.5) continue;
    P.fill([0, 1.2, 2.5, 3.7, 5].map((q, j) => [px + r * (0.55 + 0.8 * hash(i * 5 + j + seed)) * Math.cos(q + a), py + r * (0.55 + 0.8 * hash(i * 7 + j + seed)) * Math.sin(q + a), 1]), { col, shade: "#1c0c22", shadeW: r * 0.8, ink: INK, inkW: 1.2 + r * 0.06, rim, rimW: r * 0.4, wob: 0 });
    if (i % 4 === 0) P.line([[px, py + r * 1.4], [px - 1, py + r * 1.4 + v * 0.7]], [2.4, 0], rim, { a1: 0.5, wob: 0 });
  }
}
// the light going out round him: the whole frame behind laid under one dark wash
export function veil(P, a1, col = "#12071c") {
  if (a1 > 0) P.fill([[-300, -300, 1], [1580, -300, 1], [1580, 1020, 1], [-300, 1020, 1]], { col, a1, wob: 0, step: 90 });
}
