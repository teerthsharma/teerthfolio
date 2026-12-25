// The film's own change is shadow(P, k) on the sand behind the plate's pup, cut round PUP; it cuts away before a man is drawn whole.
// The change: seven lit drawings from the pup to the man (neck, shoulders, legs, mane, face, jacket, settled), and seven back, his
// jacket and mane going off as stone flecks. All on the sheet, over the plate, at the pup's own place. change(P, n) is drawing n of
// 1..7, change(P, n, { back: true }) the way home; pup(P) is the plate's pup, traced, to hand back to the plate. At drawing 7 he
// stands from y 241 to 662. Also man(P, o), the same man standing, in the signature's sheet coordinates.
import { stand } from "./still-flame-action.js";
import { INK, RIM, embers, head, inHead, toSheet, toned, weighted } from "./still-flame.js";
import { arms, middle, torso, trousers } from "./still-flame-body.js";
import { hand } from "./still-flame-hero.js";
import { hash } from "./seal-head.js";
import { silhouette } from "./still-flame-mountain-close.js";

export const CHANGE_CAM = { x: 640, y: 462, zoom: 1.68 };
const clamp = (x) => Math.max(0, Math.min(1, x));
const oval = (x, y, rx, ry, a = 0, n = 22) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.283, u = rx * Math.cos(t), v = ry * Math.sin(t); return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; });
// a limb along a few points with a width at each
function tube(pts, w) {
  const side = (k) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = (k * w[i]) / 2; return [p[0] - ((b[1] - a[1]) / l) * h, p[1] + ((b[0] - a[0]) / l) * h]; });
  return [...side(1), ...side(-1).reverse()];
}

// ---- the man, standing -----------------------------------------------------------------------------------------------------------
const up = (x, y) => [650 + (x - 600) * 0.4, 190 + (y - 420) * 0.4, 0.4];
const skull = (x, y) => [643 + (x - 583) * 0.43, 198 + (y - 440) * 0.43, 0.43]; // a touch larger, held at the chin
// the jacket thrown open and up: nothing near the spine moves
const flung = (a) => (x, y) => { const d = x - 652, w = a * clamp((Math.abs(d) - 50) / 130) * clamp((y - 240) / 180); return [x + d * 0.5 * w, y - Math.abs(d) * 0.4 * w]; };

// wrapped feet under the shins, for when the frame shows the ground: ankle turns, a lit instep, a flat sole, toes turned out
function feet(P) {
  for (const [cx, s] of [[524, -1], [792, 1]]) {
    const m = (pts) => pts.map(([x, y, c]) => [cx + s * x, y, c]);
    const q = m([[-56, 748, 1], [56, 748, 1], [46, 806], [78, 828], [102, 850], [92, 868, 1], [-48, 868, 1], [-54, 838], [-46, 806]]), c = { clip: q };
    P.fill(q, { col: "#6d5a7e", ink: INK, inkW: 5, inkV: 1.6 });
    P.fill(m([[14, 790, 1], [64, 828], [86, 846, 1], [30, 840], [8, 820]]), { ...c, col: "#b3a0ac" });
    P.fill(m([[-90, 850, 1], [120, 844, 1], [120, 880], [-90, 880]]), { ...c, col: "#1d1233" });
    for (const y of [772, 796]) P.line(m([[-60, y - 4], [0, y + 9], [60, y - 8]]), [3, 5.5, 3], INK, c);
    P.line(m([[-30, 800], [10, 832], [36, 870]]), [0, 5, 3], INK, c);
    P.line(m([[52, 754], [44, 806], [76, 830], [98, 850]]), [0, 6, 5, 0], RIM, { a1: 0.9 });
  }
}

// o: the acting of still-flame.js (lid, brow, say, t, wind, drag, dim, flat ...). s: how much the ink is thinned for the size he is
// drawn at. body/jacket/hair: false leaves that out; flare throws the jacket open; feet stands him on the ground
export function man(P, { s = 1, body = true, jacket = true, flame = 1, flare = 0, feet: shod = false, ...o } = {}) {
  const fine = (to, ink, soft, wob) => weighted(to, { ink: ink * s, soft: soft * s, wob: wob * s });
  const Q = toned(P, o), whole = fine(Q, 1, 1, 1);
  if (shod) feet(whole);
  if (body) {
    trousers(whole);
    P.with(up, () => torso(fine(Q, 0.5, 0.4, 0.5), { jacket: false }));
  }
  if (jacket) Q.with(flung(flare), () => Q.with(up, () => torso(fine(Q, 0.5, 0.4, 0.5), { body: false })));
  if (body) Q.with(flung(flare), () => middle(whole, { tails: jacket }));
  P.with(skull, () => {
    head(weighted(P, { ink: 0.32 * s, soft: 0.38 * s, wob: 0.35 * s, bare: [17] }), toSheet, o); // no loose threads at this size
    if (!o.flat && !o.dim && (o.lid ?? 1) > 0.3) inHead(P, () => embers(P, o));
  });
  // the hanging fist and the hand with its flame, both in their sleeves
  if (jacket) arms(whole, () => hand(fine(P, 0.45, 0.45, 0.6), { at: [384, 346], k: 0.5, tilt: -0.42, flame, dim: o.dim, flat: o.flat }), fine(Q, 0.45, 0.45, 0.6));
}

// ---- on the pup's place ----------------------------------------------------------------------------------------------------------
// the front rig (feet at 975 of its own sheet) stood on the pup's ground
const RIG = 0.46;
const onPup = (P, a, k = RIG) => stand(P, { x: 640, y: 662, k }, a);
// the plate's pup, outlined, so that what is painted behind it can be cut round it
export const PUP = [[573, 616], [588, 606], [602, 602], [615, 600], [609, 588], [608, 576], [612, 560], [622, 548], [637, 540], [653, 538], [669, 541], [684, 551], [694, 565], [697, 580], [695, 592], [700, 604], [699, 618], [690, 630], [694, 647], [695, 658], [690, 664], [680, 656], [670, 643], [666, 634], [650, 631], [634, 625], [624, 613], [607, 615], [590, 619], [576, 619]];
// the pup's shadow on the sand, grown into a man's: broad shoulders, the coat's torn hem, the long mane swept to one side
export function shadow(P, k) {
  const u = 0.34 + 0.66 * k;
  // the crown of the mane, fuller than the far figure needs
  const crown = [[-11, -110], [-12, -118], [-4, -123], [8, -124], [20, -119], [27, -109], [21, -100], [12, -106], [2, -108]];
  for (const [i, part] of [...silhouette(0, 0), crown].entries()) {
    const long = i > 2 && i < 7 ? 1.3 : 1;
    P.fill(part.map(([x, y, c]) => [640 + x * 3.1 * u * (x > 0 ? long : 1), 640 + y * 2.08 * u, c]), { col: "#02040f", col2: "#0a1230", grad: [640, 540, 640, 380], hard: 0.3, soft: 1.5, wob: 0.4, cut: PUP });
  }
}
// the plate's own pup
export function pup(P) {
  const line = "#27505c", fin = { col: "#4f82bc", ink: line, inkW: 2 };
  P.fill(tube([[604, 608], [584, 608], [561, 615]], [10, 17, 0]), fin);
  P.fill(oval(668, 603, 30, 36, -0.5), { col: "#cfe0e6", ink: line, inkW: 2 });
  P.fill(oval(640, 588, 47, 45), { col: "#f3f1d6", col2: "#8ab8e2", grad: [640, 578, 640, 545], ink: line, inkW: 2.2 });
  P.fill(tube([[665, 628], [684, 650], [704, 668]], [15, 22, 12]), fin);
  for (const [x, y] of [[616, 594], [665, 596]]) { P.fill(oval(x, y, 9.5, 7.5), { col: "#1f4a34" }); P.fill(oval(x + 3, y - 3, 2.4, 2.4), { col: "#ffffff" }); }
  for (const [x, y] of [[607, 609], [672, 611]]) { P.fill(oval(x, y, 9, 8), { col: "#f6f1e6" }); P.fill(oval(x, y, 5.5, 5), { col: "#f5a6a0" }); }
  P.fill(oval(641, 612, 18, 13), { col: "#f4dca6" });
  P.line([[625, 610], [630, 619], [641, 614], [652, 619], [657, 610]], [2.4, 3.4, 2.4], line);
  P.fill(oval(641, 601, 5, 4), { col: "#1f4a34" });
}

// streaks thrown off the body as it breaks out
function burst(P, x, y, r0, r1, n, seed) {
  for (let i = 0; i < n; i++) {
    const a = ((i + hash(seed + i)) / n) * 6.283, c = Math.cos(a), s = Math.sin(a) * 1.15, from = r0 * (0.8 + 0.5 * hash(seed + i + 9)), to = from + (r1 - r0) * (0.3 + hash(seed + i + 21));
    P.line([[x + c * from, y + s * from], [x + c * to, y + s * to]], [0, 3 + 7 * hash(seed + i + 40), 0], i % 3 ? "#e9e6ff" : RIM, { wob: 0 });
  }
}
const ring = (P, r, w) => P.line(Array.from({ length: 33 }, (_, i) => [640 + r * Math.cos((i / 32) * 6.283), 662 + r * 0.2 * Math.sin((i / 32) * 6.283)]), [w, w], "#d9fbf6", { a1: 0.8, wob: 1.5 });

// a chip of stone, or of what was cloth and hair a moment ago: faceted, one face lit
function chip(P, x, y, r, a, [col, lit]) {
  const at = (k, u) => [x + r * u * Math.cos(a + k), y + r * u * Math.sin(a + k) * 0.75, 1];
  const q = [at(0, 1.6), at(1.7, 0.7), at(3.1, 1), at(4.5, 0.6)];
  P.fill(q, { col, ink: INK, inkW: 1.6, wob: 0.2 });
  P.fill([q[0], q[1], [x, y, 1]], { col: lit, wob: 0.2 });
}
const STONE = ["#2c2755", "#5ba3b8"], CLOTHS = ["#5a1220", "#b4383a"], BONE = ["#b8aecb", "#fffdf4"];
// n chips born in an ellipse and carried along [dx, dy], the far ones smaller, a few with their path still drawn
function blown(P, n, s, [cx, cy, rx, ry], [dx, dy], r, cols, bits = false) {
  for (let i = 0; i < n; i++) {
    const h = (k) => hash(s + i * 7 + k), u = h(1), x = cx + rx * (h(2) * 2 - 1) + dx * u, y = cy + ry * (h(3) * 2 - 1) + dy * u - 36 * u * (1 - u), size = r * (0.45 + h(4)) * (1 - 0.55 * u);
    if (i % 3 === 0 && !bits) P.line([[x - dx * 0.2, y - dy * 0.2], [x, y]], [0, size * 0.55], cols[1], { a1: 0.55, wob: 0 });
    chip(P, x, y, size, h(5) * 6.283, cols);
  }
}

const shade = (P, w) => P.fill(oval(646, 663, w, w * 0.13), { col: "#0c0826", a1: 0.55, soft: 6, wob: 0 });
// ---- the stages, all on one foot line and one upright, each about a quarter taller than the last ---------------------------------
const rgbs = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const tint = (a, b, u) => rgbs(a).map((v, i) => v + (rgbs(b)[i] - v) * u);
const bounce = (P, sx, sy, draw) => P.with((x, y) => [640 + (x - 640) * sx, 662 + (y - 662) * sy, 1], draw);
const skin = (g) => ({ col: tint("#eef0dc", "#a39cb4", g), col2: tint("#9cc0e6", "#766e8e", g), shade: tint("#7fa6cc", "#3b3356", g), fin: tint("#4f82bc", "#766e8e", g) });
// the white mane growing out of, or leaving, the crown of a head of radius r at (x, y): separate long locks, swept back
function tufts(P, x, y, r, n, len, lean = 0) {
  for (let i = 0; i < n; i++) {
    const a = -2.8 + (i / (n - 1)) * 2.5, c = Math.cos(a), s = Math.sin(a), L = len * (0.75 + 0.5 * hash(i + 3)), w = r * 0.2;
    const root = [x + c * r * 0.34, y - r * 0.74], at = (u, v, k = 0) => [root[0] + c * L * u - s * w * v, root[1] + s * L * u + c * w * v, k];
    P.fill([at(0, -1, 1), at(0.6, -0.9), [root[0] + (c + lean * 0.8) * L, root[1] + (s + 0.5) * L, 1], at(0.5, 0.35), at(0, 1, 1)], { col: i % 2 ? "#e3dde6" : "#c6bdd4", ink: INK, inkW: 2.4, shade: "#8a7cab", shadeW: 6 });
  }
}
// the pup's head on a changing body: lid 1 wide eyes .. 0.3 narrowed; g how far the grey has come; hard: a brow wedge and the scar
function pupHead(P, x, y, r, { lid = 1, g = 0, hard = 0 } = {}) {
  const k = r / 44, w = (v) => x + v * k, h = (v) => y + v * k, s0 = skin(g);
  const q = [[w(-30), h(-34)], [w(0), h(-44)], [w(30), h(-34)], [w(45), h(-4)], [w(42), h(24)], [w(20), h(42)], [w(-20), h(42)], [w(-42), h(24)], [w(-45), h(-4)]];
  P.fill(q, { col: s0.col, col2: s0.col2, grad: [x, h(10), x, h(-44)], ink: INK, inkW: 3.4, inkV: 1.6, shade: s0.shade, shadeW: 15 * k, tex: 0.25 });
  for (const s of [-1, 1]) {
    P.fill(oval(w(s * 20), h(0), 10 * k, 8.4 * k * lid), { col: g > 0.6 ? "#e0951c" : "#14222e", ink: INK, inkW: 2 });
    if (g > 0.6) P.fill(oval(w(s * 20), h(0), 2.4 * k, 6 * k * lid), { col: "#1a0602" });
    else P.fill(oval(w(s * 20 + 3), h(-3 * lid), 2.8 * k, 2.8 * k * lid), { col: "#ffffff" });
    if (lid < 0.9) P.line([[w(s * 34), h(-8 - 6 * hard)], [w(s * 20), h(-9 * lid - 1)], [w(s * 7), h(-4 + 5 * hard)]], [1, (5 + 5 * hard) * k, 1], INK);
  }
  if (g < 0.3) for (const s of [-1, 1]) P.fill(oval(w(s * 30), h(17), 8 * k, 7 * k), { col: "#f5a6a0" });
  P.fill(oval(w(0), h(20), 19 * k, 13 * k), { col: tint("#f7e4bc", "#dad5e2", g) });
  P.fill(oval(w(0), h(12), 6.4 * k, 4.8 * k), { col: "#14101c" });
  P.line(hard > 0.3 ? [[w(-14), h(30)], [w(-6), h(25)], [w(0), h(24)], [w(6), h(25)], [w(14), h(30)]] : [[w(-14), h(22)], [w(-8), h(28)], [w(0), h(24)], [w(8), h(28)], [w(14), h(22)]], [2, 3, 2], INK);
  for (const s of [-1, 1]) for (const [a, b] of [[20, 26], [31, 33]]) P.line([[w(s * 14), h(a)], [w(s * 40), h(a + 1)], [w(s * 58), h(b + 6)]], [1.6 * k, 1.2 * k, 0], INK, { a1: 0.7 });
  if (hard > 0.5) { const sc = [[w(15), h(27)], [w(22), h(30), 1], [w(27), h(36)], [w(30), h(44)]]; P.line(sc, [1, 5 * k, 3 * k, 0], "#5a2a3a"); P.line(sc.map(([a, b]) => [a + 1, b - 1]), [0, 2.4 * k, 0], "#e8a0a0"); }
}
// the plate's pup's own make for the first two stages: pale all over (no dark back, no white belly), small blue flippers
const pale = (g) => ({ col: tint("#f3f1d6", "#a39cb4", g), shade: tint("#cfe0e6", "#766e8e", g), ink: g < 0.3 ? "#27505c" : INK });
const flipper = (P, pts, g) => P.fill(tube(pts, [12, 19, 0]), { col: tint("#4f82bc", "#766e8e", g), ink: pale(g).ink, inkW: 2.4 });
// stage 1: the neck goes up out of the pup's round
function stretched(P) {
  const c = pale(0.12), skin1 = { col: c.col, ink: c.ink, inkW: 2.8, shade: c.shade, shadeW: 14 };
  shade(P, 92);
  P.fill(oval(674, 634, 44, 30, -0.35), skin1);
  flipper(P, [[604, 626], [580, 628], [556, 640]], 0.12);
  P.fill([[616, 548], [664, 548], [668, 584], [690, 616], [686, 650], [642, 664], [596, 652], [588, 620], [612, 584]], skin1);
  flipper(P, [[668, 632], [690, 652], [710, 670]], 0.12);
  for (const s of [-1, 1]) P.line([[640 + s * 22, 570], [640 + s * 27, 588], [640 + s * 40, 602]], [0, 3, 0], c.ink);
  pupHead(P, 640, 524, 43, { g: 0.12 });
}
// stage 2: still the pale round seal, but shoulders heaving up out of it and arms pushing out where the flippers were
function shouldered(P) {
  const c = pale(0.4), skin2 = { col: c.col, ink: c.ink, shade: c.shade }, m = (s, q) => q.map(([x, y]) => [640 + s * x, y]);
  shade(P, 104);
  P.fill(oval(672, 636, 46, 28, -0.3), { ...skin2, inkW: 2.8, shadeW: 14 });
  flipper(P, [[684, 642], [704, 656], [724, 668]], 0.4);
  for (const s of [-1, 1]) P.fill(tube(m(s, [[40, 540], [74, 578], [78, 622]]), [34, 24, 17]), { ...skin2, inkW: 2.8, shadeW: 11 });
  P.fill([[616, 508], [664, 508], [696, 528], [704, 562], [682, 602], [688, 636], [668, 660], [612, 660], [592, 636], [598, 602], [576, 562], [584, 528]], { ...skin2, inkW: 3.2, shadeW: 20, tex: 0.3 });
  for (const s of [-1, 1]) {
    P.line(m(s, [[6, 546], [28, 556], [48, 540]]), [0, 3, 0], c.ink);
    flipper(P, m(s, [[76, 614], [84, 638], [100, 654]]), 0.4);
  }
  pupHead(P, 640, 494, 41, { g: 0.4, lid: 0.7 });
}

// stages 3 and 4: the front rig's own legs and chest, bare, under the head that is still changing
function halfway(P, k, head, a = {}) {
  onPup(P, { jacket: false, head: false, ...a }, k);
  const y = 662 - 853 * k + (1 - (a.squat ?? 1)) * (a.plant ? 570 : 552) * k, r = 118 * k + 9;
  pupHead(P, 640, y - r * 0.55, r, head);
  if (head.tufts) tufts(P, 640, y - r * 0.55, r, 7, r * head.tufts, 0.7);
}

const WIND = [250, -80]; // one wind, everything goes its way
const FORWARD = [
  stretched,
  (P) => { burst(P, 640, 532, 90, 180, 16, 3); shouldered(P); },
  // the legs plant, wide
  (P) => { halfway(P, 0.215, { g: 0.6, lid: 0.55 }, { spread: 26 }); ring(P, 110, 3); },
  // the mane sprouts
  (P) => { burst(P, 640, 440, 120, 260, 18, 40); halfway(P, 0.272, { g: 0.85, lid: 0.45, hard: 0.6, tufts: 1.2 }, { spread: 14 }); ring(P, 150, 3); },
  // the face hardens: the man's own, with the scar
  (P) => { onPup(P, { jacket: false, mane: 0.7, head: { pitch: 0.12 } }, 0.342); },
  // the jacket snaps on, still flying
  (P) => { burst(P, 640, 450, 190, 360, 26, 90); onPup(P, { spread: 10, armL: { swing: -0.42 }, armR: { swing: -0.42 }, head: { pitch: 0.1 } }, 0.428); ring(P, 240, 3); blown(P, 14, 90, [640, 640, 170, 16], [0, -34], 7, STONE, true); },
  // and settles
  (P) => { onPup(P, { armL: { swing: -0.08 }, armR: { swing: -0.08 }, head: { pitch: 0.04 } }); ring(P, 300, 1.6); },
];

const BACK = [
  (P) => onPup(P, {}),
  // the knees give, the jacket tearing off him in flecks
  (P) => { onPup(P, { jacket: false, squat: 0.74, plant: true, spread: 30, head: { pitch: 0.2 } }, 0.43); blown(P, 30, 300, [728, 500, 44, 80], WIND, 12, CLOTHS); blown(P, 10, 340, [660, 520, 90, 60], WIND, 7, STONE); },
  // half his height, the mane leaving in locks
  (P) => { halfway(P, 0.272, { g: 0.85, lid: 0.45, hard: 0.6, tufts: 0.8 }, { spread: 24, squat: 0.86, plant: true }); blown(P, 24, 400, [720, 430, 60, 60], WIND, 9, BONE); blown(P, 8, 440, [700, 520, 80, 60], WIND, 7, CLOTHS); },
  (P) => { shouldered(P); blown(P, 18, 460, [740, 480, 70, 60], WIND, 8, BONE); },
  // nearly round
  (P) => { stretched(P); blown(P, 12, 500, [760, 520, 90, 80], WIND, 7, BONE); },
  // the pup lands, squashed, and comes up
  (P) => { shade(P, 100); bounce(P, 1.18, 0.78, () => pup(P)); blown(P, 9, 700, [800, 560, 120, 60], WIND, 5, BONE, true); },
  (P) => { shade(P, 80); bounce(P, 0.93, 1.1, () => pup(P)); blown(P, 4, 740, [900, 520, 100, 60], WIND, 4, CLOTHS, true); },
];

export function change(P, n, { back = false } = {}) {
  const set = back ? BACK : FORWARD;
  set[Math.max(1, Math.min(set.length, Math.floor(n))) - 1](P);
}
