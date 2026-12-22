// Meridian, the gentleman who stops noon, worn by the seal: slicked chestnut hair, a moth-wing collar, a bottle-green tailcoat,
// one white glove, one red, and a silver watch.
import { mix } from "../painter.js";
import { CX, SKULL, flip, sealHead, turn } from "./seal-head.js";
import { INK, SILVER, chain, hand, inked, place, tube, watch } from "./meridian-hands.js";
import { GREEN, RIM, chest, coatBack, coatFront, collar, neck, sleeve } from "./meridian-coat.js";

export { turn };
export { INK, SILVER, chain, hand, inked, place, tip, tube, watch } from "./meridian-hands.js";
export { GREEN, RIM } from "./meridian-coat.js";

export const HAIR = { hi: "#c99a7c", lit: "#6c3822", base: "#432114", dark: "#2a130c", deep: "#140805" };
const PAL = { fur: "#8d8a93", dark: "#5a5862", light: "#aca9ad", pale: "#dedad6", ink: INK, eye: "#86bfa4", eyeDark: "#0a2117", eyeHot: [0.95, 1.4, 1.18], nose: "#1c2425" };
export const FACE = {
  calm: { open: 0.72, grin: 0, brow: -2, glow: 0.7, look: [1, 2], lift: 0 },
  power: { open: 0.95, grin: 0, brow: 1, glow: 1.25, look: [0, 0], lift: 1 },
};

// ---- the hair: one glossy sweep combed back off a side parting, one forelock that will not stay
const C = (x, y) => [x, y, 1];
const CAP = [C(510, 228), [498, 192], [493, 150], [504, 106], [530, 70], [566, 46], C(590, 52), [622, 16], [672, -10], [736, -4], [790, 28], [816, 78], [818, 126], C(850, 172), [810, 162], [796, 196], C(772, 224), [770, 190], [758, 164], [742, 142], [712, 122], [676, 118], C(646, 136), [626, 118], C(588, 99), [564, 122], [540, 142], [524, 170], [520, 196]];
// comb lines from the hairline back over the head
const COMB = [
  [[592, 98], [636, 44], [718, 32], [790, 92]], [[598, 110], [652, 68], [728, 62], [802, 118]], [[618, 120], [672, 92], [740, 94], [806, 150]], [[646, 138], [690, 108], [750, 126], [800, 182]], [[690, 118], [740, 134], [772, 170], [784, 216]],
  [[588, 92], [608, 42], [666, 10], [740, 20]], [[584, 96], [558, 82], [522, 106], [500, 166]], [[562, 124], [532, 126], [508, 150], [500, 200]], [[536, 146], [518, 160], [508, 188], [508, 220]],
];
const sway = (t, k) => [k * (3.4 * Math.sin(t * 5.3 + k) + 1.4 * Math.sin(t * 11.7)), k * 1.6 * Math.cos(t * 4.2)];

export function hairBack(P, o = {}) {
  const { t = 0, rim = RIM, wind = 1 } = o, [sx, sy] = sway(t, wind);
  // a short tail of ends at the nape, more on the side the wave falls to
  for (const [s, pts] of [[0, [[530, 110], [496, 136], [486, 176], C(478 - sx, 212 + sy), [502, 204], [522, 214], [540, 170]]], [1, [[760, 90], [806, 124], [820, 170], C(850 + sx, 204 - sy), [812, 204], C(822 + sx, 234 - sy), [790, 224], [752, 170]]]]) {
    P.fill(pts, { z: -22, col: HAIR.dark, col2: HAIR.deep, grad: [640, 150, s ? 850 : 430, 240], hard: 0.7, jag: 14, ink: INK, inkW: 3.2, rim, rimW: 5, rimDir: [s ? 0.9 : -0.9, -0.3] });
    P.line(s ? [[788, 140], [812, 176], [838, 200]] : [[502, 140], [492, 180], [482, 204]], [0, 3, 0], HAIR.base, { z: -22, clip: pts });
  }
}

export function hairFront(P, o = {}) {
  const { t = 0, rim = RIM, wind = 1 } = o, [sx, sy] = sway(t, wind);
  // shadow the hair drops on the brow
  P.fill(CAP.map(([x, y, c]) => [x, y + 9, c]), { z: 6, clip: SKULL, clipZ: 0, col: "#2a2733", a1: 0.55 });
  P.fill(CAP, { z: 12, col: HAIR.base, col2: HAIR.dark, grad: [640, 70, 648, 150], hard: 0.7, jag: 22, ink: INK, inkW: 3.4, inkV: 0.7, tex: 0.16, rim, rimW: 7, rimDir: [0.85, -0.45] });
  const on = { z: 12, clip: CAP };
  // dark under-mass at the back and temple, lit crown of the wave
  P.fill([[740, 140], [780, 110], [840, 150], [840, 240], [766, 234], [768, 180]], { ...on, col: HAIR.deep });
  P.fill([[500, 160], [532, 144], [524, 196], [512, 236], [488, 210]], { ...on, col: HAIR.deep });
  P.fill([C(594, 88), [640, 30], [700, 10], [758, 28], [796, 76], C(804, 126), [760, 66], C(728, 62), [742, 80], [694, 42], C(662, 48), [678, 58], [634, 62], C(604, 96)], { ...on, col: HAIR.lit, tex: 0.2 });
  COMB.forEach(([a, b, c, d], i) => {
    P.line([a, b, c, d], [0.5, 4.2, 3.4, 0], HAIR.deep, on);
    P.line([a, b, c, d].map(([x, y]) => [x + 5, y + 9]), [0, 2, 1.6, 0], i % 2 ? HAIR.lit : HAIR.dark, on);
    if (i < 6) P.line([a, b, c].map(([x, y]) => [x - 2, y - 7]), [0, 1.6, 0], HAIR.lit, on);
  });
  // the angel ring: a broken band of gloss following the dome
  const gloss = [[524, 122], [548, 90], [576, 74]], gloss2 = [[610, 52], [650, 26], [700, 24], [744, 40], [778, 74]];
  for (const [g, w] of [[gloss, 10], [gloss2, 15]]) {
    const n = g.length * 3, q = Array.from({ length: n }, (_, i) => { const u = (i / (n - 1)) * (g.length - 1), k = Math.min(g.length - 2, Math.floor(u)), f = u - k; return [mix(g[k][0], g[k + 1][0], f), mix(g[k][1], g[k + 1][1], f)]; });
    const zig = [...q.map(([x, y], i) => [x, y - (i % 2 ? w * 0.2 : w * 0.55) * Math.sin((0.08 + (i / (n - 1)) * 0.84) * 3.14), 1]), ...q.map(([x, y], i) => [x, y + (i % 2 ? w * 1.15 : w * 0.35) * Math.sin((0.08 + (i / (n - 1)) * 0.84) * 3.14), 1]).reverse()];
    P.fill(zig, { ...on, col: HAIR.hi, col2: HAIR.lit, grad: [640, 24, 640, 90], hard: 0.6, wob: 0.3 });
  }
  P.line([[622, 42], [668, 25], [716, 30]], [0, 3, 0], "#e8c4a4", on);
  // the parting
  P.line([[586, 102], [580, 76], [588, 56]], [0, 3.6, 0], INK, on);
  P.line([[592, 98], [588, 76], [594, 60]], [0, 2, 0], HAIR.hi, on);
  // stray flyaways off the crown
  for (const [a, b, c] of [[[690, 3], [748, -8], [794, 20]], [[782, 46], [826, 56], [846, 92]], [[498, 116], [476, 100], [470, 76]]]) P.line([a, [b[0] + sx, b[1] + sy], [c[0] + sx * 1.8, c[1] + sy * 1.8]], [3.4, 2, 0], HAIR.dark, { z: 12 });
  // the forelock: falls from the wave across one brow and curls back
  const L = [C(640, 98), [608, 104], [568, 126], [538, 162], [532, 194], C(548 + sx, 222 + sy), [541, 194], [552, 166], [580, 140], [616, 124], C(668, 106)];
  P.fill(L, { z: 30, col: HAIR.base, col2: HAIR.dark, grad: [600, 118, 572, 198], hard: 0.8, jag: 10, ink: INK, inkW: 2.6, inkV: 0.6, rim, rimW: 3.4 });
  P.line([[634, 106], [580, 129], [546, 167], [541, 198]], [0, 4, 3, 0], HAIR.lit, { z: 30, clip: L });
  P.line([[650, 106], [598, 125], [562, 154]], [0, 2, 0], INK, { z: 30, clip: L });
  P.line([[610, 113], [580, 126], [556, 148]], [0, 3, 0], HAIR.hi, { z: 30, clip: L });
  for (const [q, w] of [[[[534, 180], [520 - sx * 0.3, 198], [524, 220]], 2.6], [[[630, 100], [580, 112 + sy], [544, 140], [526, 170 + sy]], 1.8], [[[664, 104], [634, 124], [616, 146 + sy], [616, 168]], 1.6]]) P.line(q, [w, w * 0.7, 0], HAIR.dark, { z: 30 });
}

// ---- what sits on top of the shared face: round pup eyes with a dial in each, easy brows, the closed slow smile
const oval = (x, y, rx, ry, k = 20) => Array.from({ length: k }, (_, i) => { const a = (i / k) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
function face(P, o) {
  const { lift = 0, brow = 0, open = 1, glow = 1, look = [0, 0] } = o;
  [(p) => p, flip].forEach((m, k) => {
    const x = k ? 704 : 576, y = 208, rx = 30, ry = 27, z = 16;
    if (open < 0.12) P.line([[x - 27, y - 2], [x, y + 12], [x + 27, y - 2]], [1, 7, 1], INK, { z });
    else {
      const ball = oval(x, y, rx, ry), on = { z, clip: ball, wob: 0 }, ex = x + look[0], ey = y + 2 + look[1];
      P.fill(ball, { z, col: "#08130f", ink: INK, inkW: 3.4 });
      P.fill(oval(ex, ey, 21, 22), { ...on, col: [0.2, 0.42, 0.33], col2: [0.62 * glow, 0.95 * glow, 0.78 * glow], grad: [ex, ey - 16, ex, ey + 20], ink: "#06170f", inkW: 3 });
      P.fill(oval(ex, ey, 7.5, 8.5), { ...on, col: "#04100b" });
      if (glow > 1) {
        for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, c = Math.cos(a), s = Math.sin(a); P.line([[ex + c * 13, ey + s * 14], [ex + c * 18.5, ey + s * 19.5]], i % 3 ? [1.6, 0.8] : [3, 1.4], "#06170f", on); }
        P.line([[ex, ey], [ex, ey - 17]], [3.4, 0.8], "#f2fff8", on);
        P.line([[ex, ey], [ex + (k ? -1 : 1), ey - 11]], [4.6, 1.4], "#f2fff8", on);
      }
      P.fill(oval(ex - 9, ey - 9, 6.5, 6), { ...on, col: [1.9, 2, 1.95] });
      P.fill(oval(ex + 10, ey + 9, 3, 3), { ...on, col: [1.4, 1.6, 1.5] });
      // the lid: fur drawn down over the ball, level and heavy when he is at ease
      const top = y - ry + (1 - open) * ry * 1.7, edge = [[x - rx - 6, top + 6], [x, top - 4], [x + rx + 6, top + 6]];
      P.fill([...edge, [x + rx + 8, y - ry - 14, 1], [x - rx - 8, y - ry - 14, 1]], { ...on, clip: oval(x, y, rx + 3, ry + 3), col: PAL.fur });
      P.line(edge, [2, 7.5, 2], INK, { z, clip: oval(x, y, rx + 4, ry + 4), wob: 0 });
      P.line(m([[544, y - 12], [551, y - 28], [574, y - 37], [600, y - 27]]), [0, 4.6, 3.4, 0], INK, { z });
    }
    // the brows: one rides higher than the other
    const up = k ? -4 - 12 * lift : 0, by = (v, u) => v + up + brow * u * 1.6;
    P.fill(m([C(606, by(167, 1)), [588, by(152, 0.4)], [566, by(148, 0)], C(540, by(158, -0.2)), [566, by(159, 0.1)], [586, by(163, 0.5)], C(602, by(176, 1))]), { z: 18, col: HAIR.base, col2: HAIR.deep, grad: [576, by(148, 0), 576, by(168, 0)], hard: 1, ink: INK, inkW: 2.4 });
  });
  // the smile stays shut; the far corner climbs higher
  const g = o.smile ?? 0;
  P.line([[680, 294], [700, 287 - 4 * g], [716 + 8 * g, 270 - 12 * g]], [3, 4.4 + g, 0], INK, { z: 22 });
  P.line([[707, 269 - 12 * g], [717 + 8 * g, 269 - 11 * g], [723 + 8 * g, 278 - 10 * g]], [0, 2.6, 0], INK, { z: 22 });
  P.line([[592, 293], [576, 288 - 4 * g], [567 - 6 * g, 278 - 8 * g]], [2, 3.6, 0], INK, { z: 22 });
}

// the noir half: one hard second tone down the cheek and jaw, on the side away from the lamp (side -1 left, 1 right, 0 none)
function noir(P, side = -1) {
  if (!side) return;
  // down the brow, along the side of the bridge, round the pad and under the chin
  const q = [C(480, 150), [540, 150], [552, 190], [548, 236], C(556, 250), [548, 280], C(552, 300), [580, 330], C(622, 348), [650, 362], C(700, 420), C(470, 420)];
  P.fill(side < 0 ? q : flip(q), { z: 0, clip: SKULL, clipZ: 0, col: PAL.dark, wob: 0.5 });
}

// the shared head drawn like his clothes: flat tones and the body's ink. Its fur strokes, soft modelling and eyes stay out
const FUR = new Set([-14, -6, 8, 10, 14, 16, 18]);
const cel = (P, rim, side) => ({
  fill(pts, o = {}) {
    if (pts === SKULL) {
      P.fill(pts, { z: o.z, col: PAL.fur, ink: INK, inkW: 5.4, inkV: 0.5, rim, rimW: 11, rimDir: [0.85, -0.45] });
      return noir(P, side);
    }
    if (o.soft || o.z === 8 || o.z === 14) return;
    P.fill(pts, { ...o, tex: 0, jag: 0, ...(o.inkW && { inkW: o.inkW * 1.3 }) });
  },
  line(pts, w, col, o = {}) { if (!FUR.has(o.z) && !(o.clip && o.z === undefined)) P.line(pts, w, col, o); },
});
// a pup's cheeks and a wide muzzle: the pads, nose and whiskers ride forward of the skull
const chubby = (x, y, z) => {
  if (z >= 20 && z <= 40) return [CX + (x - CX) * 1.24, 262 + (y - 262) * 1.13, 1];
  return [CX + (x - CX) * (1 + 0.11 * Math.exp(-(((y - 305) / 62) ** 2))), y, 1];
};
// the sweep sits close to the skull: tall tufts read as a cat's ears
const sleek = (x, y) => [CX + (x - CX) * 0.94, y < 150 ? 150 + (y - 150) * 0.5 : y, 1];

export function head(P, o = {}) {
  const e = { ...FACE[o.expression ?? "calm"], ...o };
  const rim = e.rim ?? RIM, comb = e.hair ?? 1;
  const hair = (fn) => comb > 0.02 && P.with((x, y) => [CX + (x - CX) * (0.6 + 0.4 * comb), 110 + (y - 110) * comb, 1], () => P.with(sleek, () => fn(P, e)));
  P.with(turn(e), () => {
    hair(hairBack);
    P.with(chubby, () => {
      sealHead(cel(P, rim, e.side), { ...e, open: 0, pal: PAL, four: false, rim: null });
      face(P, e);
    });
    hair(hairFront);
  });
}
// the head alone, its skull's centre at (x, y): what stays himself while the body changes
export const headAt = (P, x, y, k, o) => { const Q = inked(P, k); Q.with((px, py) => [x + (px - CX) * k, y + (py - 240) * k, k], () => head(Q, o)); };

// ---- the bust. arms: "none", "watch" (the watch held up), "flick" (red glove), "both"
function aura(P, x, y, r, g, t) {
  if (g <= 0) return;
  for (const [k, a] of [[1, 0.13], [0.6, 0.12]]) P.fill(Array.from({ length: 20 }, (_, i) => [x + r * k * Math.cos(i / 3.183), y + r * k * Math.sin(i / 3.183)]), { col: [0.36, 0.8, 0.56], a1: a * g, add: 1, soft: r * k * 0.6, wob: 0 });
  // the hours round him, drifting
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + t * 0.12, c = Math.cos(a), s = Math.sin(a); P.line([[x + c * r * 0.86, y + s * r * 0.86], [x + c * r * (i % 3 ? 0.93 : 1.02), y + s * r * (i % 3 ? 0.93 : 1.02)]], i % 3 ? [1, 5] : [2, 11], [1.1, 1.5, 1.3], { a1: Math.min(1, g) * 0.7, wob: 0 }); }
}

export function bust(P, o = {}) {
  const e = { expression: "calm", ...o }, { t = 0, arms = "none", rim = RIM, glow = 0 } = e;
  const breathe = (e.breath ?? 1.6) * Math.sin(t * 2.6);
  aura(P, 640, 300, 470, e.aura ?? Math.max(0, (FACE[e.expression].glow ?? 1) - 1 + glow), t);
  coatBack(P, e);
  chest(P, e);
  coatFront(P, e);
  head(P, { ...e, glow: FACE[e.expression].glow + glow, rim, dy: (e.dy ?? 0) + breathe });
  // the near wing tips of the shirt collar pass in front of the jaw
  for (const m of [(p) => p, flip]) P.fill(m([C(584, 372), C(622, 397), [608, 404], C(596, 428), [584, 404]]), { col: "#f4f5ee", ink: INK, inkW: 3.4, shade: "#93a8a0", shadeW: 9 });
  if (arms === "watch" || arms === "both") {
    const H = { x: 452 + (e.wx ?? 0), y: 650 + (e.wy ?? 0), s: 1.34, rot: 0.1 + (e.wr ?? 0) }, [bx, by] = place(H.x, H.y, H.s, H.rot)(76, -92);
    sleeve(P, [[420, 480], [322, 760], [H.x - 12, H.y + 22]], [126, 112, 84], e);
    const sw = 9 * Math.sin(t * 4.2) * (e.wind ?? 1) * 0.5;
    chain(P, [[bx, by], [bx + 34 + sw, by + 50], [bx + 26 + sw * 2, by + 118], [bx + 66 + sw, by + 154], [590, 688], [652, 640]], 12);
    hand(P, { ...H, pose: "hold", lid: e.lid ?? 1, time: e.time ?? 12, glow: 1 + glow, t });
  }
  if (arms === "flick" || arms === "both") {
    const [rx, ry, rr] = e.red ?? [800, 594, 0.62];
    sleeve(P, [[860, 480], [946, 728], [rx + 16, ry + 16]], [126, 112, 80], e);
    hand(P, { x: rx, y: ry, s: 1.3, rot: rr, red: true, pose: e.pose ?? "flick", flick: e.flick ?? 0 });
  }
}

// ---- the full figure: feet at (640, 700), hair at about y 34. Head space is shrunk onto the shoulders.
const HK = 0.335;
const toFig = (x, y) => [CX + (x - CX) * HK, 36 + (y - 30) * HK, HK];
// the head alone is a size up, grown from the chin, so the face still reads in a wide shot
const HEAD_UP = 1.33, SINK = 26, bigHead = (x, y) => [CX + (x - CX) * HEAD_UP, 158 + (y - 158) * HEAD_UP, HEAD_UP];
const TAIL = [C(604, 296), [586, 372], [566, 452], [540, 538], C(512, 604), [552, 586], C(566, 566), [580, 590], C(606, 566), [618, 470], [634, 380], C(640, 318)];
const WAIST = [C(640, 168), [603, 166], [566, 176], [548, 196], [566, 232], [594, 270], [598, 296], C(586, 340), [612, 326], C(640, 306), [668, 326], C(694, 340), [682, 296], [686, 270], [714, 232], [732, 196], [714, 176], [677, 166]];
const VEST = [C(612, 190), [640, 204], C(668, 190), [672, 268], [668, 322], C(664, 358), C(640, 336), C(616, 358), [612, 322], [608, 268]];

// gait 1: walking. Each leg stands for 0.6 of the cycle, sliding from front to back, then lifts and swings through
function step(walk, i) {
  const u = (((walk + i * 0.5) % 1) + 1) % 1;
  if (u < 0.6) return { z: 1 - (2 * u) / 0.6, lift: 0 };
  const v = (u - 0.6) / 0.4;
  return { z: -1 + 2 * v * v * (3 - 2 * v), lift: Math.sin(v * Math.PI) };
}
function legs(P, o) {
  const { walk = 0, rim = RIM, gait = 0, high = 1 } = o;
  [0, 1].forEach((i) => {
    const side = i ? 1 : -1, s = step(walk, i), zz = s.z * gait, up = s.lift * gait, sway = 9 * Math.sin(walk * 6.2832) * gait;
    const set = o.stance ?? 0, hip = [640 + side * 21 + sway, 322 + SINK], knee = [640 + side * (30 + 16 * set + 12 * up) + sway * 0.4, 498 + 8 * zz - 34 * up * high], ankle = [640 + side * (38 + 30 * set - 6 * zz + 10 * up), 650 + 22 * zz - 74 * up * high];
    if (gait && up < 0.2) P.fill(oval(ankle[0] + side * 8, 694 + 22 * zz, 46, 11), { col: "#010604", a1: 0.7, wob: 0 });
    const q = tube([hip, knee, ankle], [58, 38 + 4 * up, 26], 0);
    P.fill(q, { col: "#0d231c", col2: "#081610", grad: [640, 420, 640, 660], ink: INK, inkW: 4.6, shade: "#040c09", shadeW: 12, tex: 0.25, rim, rimW: 5, rimDir: [0.95, -0.2] });
    P.line([[hip[0] + side * 3, hip[1] + 40], [knee[0] - side * 2, knee[1]], [ankle[0] - side, ankle[1] - 12]], [0, 3.4, 2.4], GREEN.lit, { clip: q });
    P.line([[knee[0] - 14, knee[1] - 8], [knee[0], knee[1] + 3], [knee[0] + 13, knee[1] - 3]], [0, 2.4, 0], INK, { clip: q });
    // pointed shoe under a silver spat
    const [ax, ay] = ankle, z = 1 + 0.16 * zz + 0.14 * up;
    // the sole of the foot that is off the ground
    if (up > 0.35) P.fill(oval(ax + side * 11, ay + 40 * z, 14 * z, 22 * z * up), { col: SILVER.dark, ink: INK, inkW: 4 });
    const shoe = [[ax - 12 * z, ay - 2], [ax - 15 * z + side * 4, ay + 16 * z], [ax - 12 * z + side * 12, ay + 36 * z], C(ax + side * 24 * z, ay + 52 * z), [ax + 16 * z + side * 6, ay + 34 * z], [ax + 16 * z, ay + 14 * z], [ax + 12 * z, ay - 2]];
    P.fill(shoe, { col: "#06100d", ink: INK, inkW: 4 });
    P.line([[ax + side * 2, ay + 22 * z], [ax + side * 9 * z, ay + 34 * z], [ax + side * 19 * z, ay + 45 * z]], [0, 3.4, 0], SILVER.lit, { clip: shoe });
    P.fill([[ax - 13 * z, ay - 6], [ax + 13 * z, ay - 6], [ax + 17 * z, ay + 18 * z], [ax, ay + 12 * z], [ax - 17 * z, ay + 18 * z]], { col: SILVER.lit, col2: SILVER.mid, grad: [ax - 10, ay, ax + 14, ay + 8], hard: 0.9, ink: INK, inkW: 2.6 });
    for (const u of [0, 1]) P.fill([[ax + side * 9, ay + u * 8], [ax + side * 12, ay + u * 8 + 2], [ax + side * 9, ay + u * 8 + 4], [ax + side * 6, ay + u * 8 + 2]], { col: INK });
  });
}

function tails(P, o) {
  const { t = 0, wind = 1, rim = RIM, gait = 0, walk = 0 } = o;
  [(p) => p, flip].forEach((m, i) => {
    const side = i ? 1 : -1, swing = 34 * gait * Math.sin(walk * 6.2832 - 1.2);
    const q = m(TAIL).map(([x, y, c]) => { const u = Math.max(0, (y - 320) / 280); return [x + u * u * swing + side * u * u * (16 + 16 * Math.sin(t * 3.1 + i * 2 - y * 0.02)) * wind, y - u * u * (10 + 9 * Math.sin(t * 2.6 + i * 1.7 + x * 0.03)) * wind, c]; });
    P.fill(q, { col: GREEN.base, col2: GREEN.dark, grad: [640, 360, 640 + side * 110, 580], hard: 0.6, jag: 20, ink: INK, inkW: 4.4, tex: 0.3, rim, rimW: 8, rimDir: [side * 0.9, -0.3] });
    P.fill(m([C(636, 326), [612, 430], [590, 540], C(603, 566), [620, 470]]), { clip: q, col: GREEN.satin });
    P.line(m([[610, 310], [584, 420], [556, 540], [520, 600]]), [2, 5, 3.4, 0], INK, { clip: q });
    P.line(m([[601, 312], [574, 420], [545, 530], [516, 598]]), [0, 3, 2, 0], GREEN.hi, { clip: q });
  });
}

// pose of the arms: "power" (watch raised, red glove thrust at the lens), "walk" (both at ease), "straighten" (both hands squaring the air)
export const ARMS = {
  power: { white: [[566, 190], [486, 250], [520, 196]], red: [[714, 190], [806, 236], [868, 172]], wh: { x: 522, y: 192, rot: 0.2, s: 0.42 }, rh: { x: 872, y: 170, rot: 0.6, s: 0.56 } },
  walk: { white: [[566, 190], [526, 280], [574, 274]], red: [[714, 190], [752, 272], [764, 348]], wh: { x: 578, y: 272, rot: 0.55, s: 0.36 }, rh: { x: 765, y: 354, rot: 2.95, s: 0.36 } },
  // the key drawings: hands drawn in to the heart, both flung open, the watch read, the red hand cocked, reaching, and at his hair
  gather: { white: [[566, 190], [514, 262], [612, 236]], red: [[714, 190], [772, 262], [668, 224]], wh: { x: 614, y: 234, rot: 0.9, s: 0.42 }, rh: { x: 666, y: 222, rot: -0.9, s: 0.46 }, pose: "relaxed" },
  burst: { white: [[566, 190], [476, 182], [436, 98]], red: [[714, 190], [806, 180], [844, 94]], wh: { x: 434, y: 92, rot: -0.55, s: 0.54 }, rh: { x: 846, y: 88, rot: 0.42, s: 0.82 }, pose: "open", lid: 1 },
  glance: { white: [[566, 190], [492, 268], [556, 196]], red: [[714, 190], [752, 272], [764, 348]], wh: { x: 560, y: 190, rot: 0.3, s: 0.44 }, rh: { x: 765, y: 354, rot: 2.95, s: 0.36 }, pose: "open", lid: 1 },
  cock: { white: [[566, 190], [500, 260], [566, 236]], red: [[714, 190], [824, 222], [790, 118]], wh: { x: 570, y: 232, rot: 0.6, s: 0.4 }, rh: { x: 788, y: 112, rot: -0.55, s: 0.54 }, pose: "flick" },
  tap: { white: [[566, 190], [526, 280], [574, 274]], red: [[714, 190], [808, 214], [862, 122]], wh: { x: 578, y: 272, rot: 0.55, s: 0.36 }, rh: { x: 866, y: 118, rot: 0.55, s: 0.5 }, pose: "flick" },
  hair: { white: [[566, 190], [526, 280], [574, 274]], red: [[714, 190], [818, 176], [736, 92]], wh: { x: 578, y: 272, rot: 0.55, s: 0.36 }, rh: { x: 728, y: 88, rot: -1.15, s: 0.44 }, pose: "open" },
  straighten: { white: [[566, 190], [482, 246], [436, 180]], red: [[714, 190], [798, 246], [844, 180]], wh: { x: 434, y: 174, rot: -0.35, s: 0.55 }, rh: { x: 846, y: 174, rot: 0.35, s: 0.55 } },
};

// between two key drawings; k may run past 1 for the overshoot
export function between(a, b, k) {
  if (k <= 0) return a;
  const A = typeof a === "string" ? ARMS[a] : a, B = typeof b === "string" ? ARMS[b] : b;
  const at = (p, q) => (Array.isArray(p) ? p.map((v, i) => at(v, q[i])) : typeof p === "number" ? mix(p, q, k) : Object.fromEntries(Object.keys(p).map((key) => [key, at(p[key], q[key])])));
  const n = k < 0.5 ? A : B;
  return { ...at({ white: A.white, red: A.red, wh: A.wh, rh: A.rh }, { white: B.white, red: B.red, wh: B.wh, rh: B.rh }), pose: n.pose, lid: n.lid };
}

export function figure(P, o = {}) {
  const e = { expression: "calm", ...o }, { x = 640, y = 700, h = 668, arms = "walk", t = 0, rim = RIM, glow = 0, walk = 0 } = e;
  const s = h / 668, Q = inked(P, s), gait = e.gait ?? (walk ? 1 : 0), bob = gait * (10 - 14 * Math.abs(Math.cos(walk * 6.2832))), pace = gait * Math.sin(walk * 6.2832), lag = gait * Math.sin(walk * 6.2832 - 1.3);
  // the free hand swings against the leading leg
  const B = typeof arms === "string" ? ARMS[arms] : arms, sw0 = e.swing ?? 1, swung = (pts) => pts.map(([px, py], i) => [px + 22 * sw0 * pace * i * 0.5, py - 14 * sw0 * Math.abs(pace) * i * 0.5]);
  const A = arms === "walk" ? { ...B, red: swung(B.red), rh: { ...B.rh, x: B.rh.x + 24 * sw0 * pace, y: B.rh.y - 14 * sw0 * Math.abs(pace), rot: B.rh.rot - 0.25 * sw0 * pace } } : { ...B };
  const aw = e.aw ?? [44, 33, 24], twist = e.twist ?? 0, tilt = e.tilt ?? 0, close = e.close ?? 0;
  if (tilt || close) {
    const c = Math.cos(tilt), sn = Math.sin(tilt), to = (px, py) => { const u = (px - 640) * (1 - close), v = (py - 190) * (1 - close * 0.5); return [640 + u * c - v * sn, 190 + u * sn + v * c]; };
    for (const k of ["white", "red"]) A[k] = A[k].map((p, i) => (i ? to(...p) : p));
    for (const k of ["wh", "rh"]) { const [hx, hy] = to(A[k].x, A[k].y); A[k] = { ...A[k], x: hx, y: hy, rot: A[k].rot + tilt }; }
  }
  Q.with((px, py) => [x + (px - 640) * s, y + (py - 700) * s, s], () => {
    const R = inked(Q, HK), R2 = inked(P, s * HK);
    aura(Q, 640, 250, 330, e.aura ?? Math.max(0, FACE[e.expression].glow - 1 + glow), t);
    legs(Q, { stance: arms === "walk" || B.pose === "open" && arms !== "power" ? 0 : 1, ...e, gait });
    // hips stay, shoulders tip: he never stands square
    const lean = e.lean ?? (arms === "power" ? -0.07 : 0), lc = Math.cos(lean), ls = Math.sin(lean);
    Q.with((px, py) => [640 + (px - 640) * lc - (py - 322) * ls, 322 + (px - 640) * ls + (py - 322) * lc + bob + SINK], () => {
      tails(Q, { ...e, gait });
      Q.fill(WAIST, { col: GREEN.base, col2: GREEN.dark, grad: [620, 210, 680, 300], hard: 0.6, ink: INK, inkW: 4.6, tex: 0.3, rim, rimW: 7, rimDir: [0.85, -0.45] });
      Q.fill(VEST, { col: "#f4f5ee", col2: "#d3dcd4", grad: [620, 250, 670, 300], hard: 0.9, ink: INK, inkW: 3, shade: "#93a8a0", shadeW: 10, light: [-0.95, -0.3] });
      Q.line([[640, 206], [641, 336]], [2, 2.6], INK);
      for (const by of [268, 292, 316]) Q.fill([[645, by - 4], [649, by], [645, by + 4], [641, by]], { col: SILVER.lit, ink: INK, inkW: 1.8 });
      Q.with(bigHead, () => Q.with(toFig, () => { collar(R2, e); neck(R2, { rim }); }));
      Q.with(toFig, () => chest(R2, { ...e, noFob: true }));
      for (const m of [(p) => p, flip]) {
        // the coat closes at the waist and sweeps away to the tails
        Q.fill(m([C(562, 206), [590, 252], [616, 288], C(606, 334), [592, 298], [586, 268]]), { col: GREEN.base, ink: INK, inkW: 3.6, shade: GREEN.dark, shadeW: 8, rim, rimW: 4, rimDir: [-0.8, -0.5] });
        Q.line(m([[562, 208], [590, 254], [614, 290], [606, 326]]), [0, 3, 2.4, 0], SILVER.lit);
        Q.line(m([[558, 188], [576, 182], [598, 172]]), [0, 7, 0], GREEN.hi);
      }
      Q.with(bigHead, () => Q.with(toFig, () => head(R, { ...e, roll: (e.roll ?? 0) + 0.035 * pace, glow: FACE[e.expression].glow + glow, rim, z: 0 })));
      if (e.noArms) return;
      sleeve(Q, A.white, aw, { rim, k: 0.45 });
      sleeve(Q, A.red, aw, { rim, k: 0.45 });
      const sw = 3 * Math.sin(t * 2.4) + 16 * lag + (e.whip ?? 0) * Math.sin(t * 17), fob = arms === "straighten" ? [[645, 292], [630 + sw, 350], [600 + sw * 2, 396], [592 + sw * 3, 440]] : [[645, 292], [618 + sw, 326], [580 + sw, 340], [540, 308], [A.wh.x - 6, A.wh.y - 2]];
      chain(Q, fob, 6);
      if (arms === "straighten") {
        hand(Q, { ...A.wh, pose: e.wpose ?? "pinch" });
        watch(Q, { x: fob[3][0], y: fob[3][1] + 20, r: 17, lid: e.lid ?? 0, time: e.time ?? 12, glow: 1 + glow });
      } else hand(Q, { ...A.wh, pose: "hold", lid: e.lid ?? B.lid ?? (arms === "power" ? 1 : 0), time: e.time ?? 12, glow: 1 + glow, t });
      hand(Q, { ...A.rh, rot: A.rh.rot + twist, red: true, mirror: arms === "straighten" ? -1 : 1, pose: e.pose ?? B.pose ?? (arms === "walk" ? "open" : arms === "straighten" ? "pinch" : "flick"), flick: e.flick ?? 0 });
    });
  });
}

// ---- the change, point for point: the pup's round body on its pier (sheet px) to the gentleman's tall one (figure space)
const ROUND = [
  [647, 519], [662, 521], [674, 529], [682, 540], [685, 552], [683, 562], [679, 570], [676, 576], [675, 580], [675, 582], [674, 584], [674, 585], [673, 587], [672, 588], [677, 597], [683, 608], [682, 618], [674, 616], [665, 606], [658, 596],
  [650, 591], [642, 590], [636, 589], [630, 588], [624, 586], [620, 583], [617, 580], [614, 578], [611, 576], [608, 575], [603, 576], [596, 577], [587, 576], [586, 572], [592, 567], [601, 563], [610, 560], [609, 550], [613, 537], [622, 526], [634, 521]];
const HALF = [[672, 46], [700, 68], [714, 102], [712, 142], [700, 176], [704, 208], [722, 242], [740, 282], [764, 328], [806, 382], [822, 424], [792, 430], [752, 398], [748, 450], [752, 522], [740, 592], [712, 642], [740, 678], [720, 698]];
const TALL = [[640, 40], ...HALF, [640, 664], ...HALF.map(([x, y]) => [1280 - x, y]).reverse()];
// where the head sits in a full figure, from its feet, and its size
export const headOf = (x, y, h) => ({ x, y: y + (158 + (36 + 210 * HK - 158) * HEAD_UP + SINK - 700) * (h / 668), k: HK * HEAD_UP * (h / 668) });
export const shape = (k, x, y, h) => TALL.map(([px, py], i) => [mix(ROUND[i][0], x + (px - 640) * (h / 668), k), mix(ROUND[i][1], y + (py - 700) * (h / 668), k)]);
// k 0: the pup drawn; 1: the figure's outline. The head is the same head all the way
// flat: head and body one shape of one colour, the way back
export function morph(P, o) {
  const { k, x, y, h, col, t = 0, open = 0, hair = 0, rim = RIM, flat } = o, H = headOf(x, y, h);
  const q = shape(k, x, y, h), cx = mix(647, H.x, k), cy = mix(553, H.y, k), s = mix(0.27, H.k, k);
  const body = { col, ink: INK, inkW: 4.4, rim, rimW: 6, rimDir: [0.85, -0.45] };
  P.fill(q, { ...body, shade: flat && k < 0.3 ? "#7d818e" : "#46545a", shadeW: 26 * (0.3 + 0.7 * k), light: [-0.6, -0.8], a1: 1 });
  if (k > 0 && k < 1.01 && o.belly) P.fill(oval(mix(647, H.x, k), mix(580, y - h * 0.44, k), mix(26, h * 0.075, k), mix(14, h * 0.17, k)), { clip: q, col: "#c9c6c4" });
  // the way back ends on the pup's own shut eyes
  if (flat) { if (k < 0.3) for (const u of [-14, 14]) P.line([[cx + u - 7, cy - 2], [cx + u, cy + 3], [cx + u + 7, cy - 2]], [0, 3.4, 0], INK, { a1: 1 - k / 0.3 }); return; }
  headAt(P, cx, cy, s, { t, open, hair, expression: "calm", glow: open > 0.5 ? 1.25 : 0.7, side: 0 });
}
