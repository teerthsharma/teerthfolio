// The arena duel's opponent, an original: Brontor, the storm tyrant. A bronze war mask with swept horns, a mane of thundercloud, a
// broken iron ring behind the shoulders, slate skin split by live veins, fists bigger than the challenger's head.
import { flipX, hatch, local, oval, segment, fist, solve } from "./skerry-parts.js";
import { hash } from "./seal-head.js";

const INK = "#120c1c";
export const SKIN = { skin: "#6b6696", shade: "#453e70", deep: "#2a2450" };
const CLOUD = { base: "#a49dc8", shade: "#5d548c", deep: "#2f2858" };
const BRONZE = { base: "#b27a2e", lit: "#f4cb6c", dark: "#62391a" };
const VOLT = [2.2, 2.1, 1.2];
const m2 = [(p) => p, flipX];

// one scalloped outline, never a pile of balls
function billow(cx, cy, rx, ry, n, t, seed) {
  const q = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832, b = a + 3.1416 / n, k = 1 + 0.2 * hash(i + seed) + 0.04 * Math.sin(t * 3 + i * 1.7);
    q.push([cx + rx * 0.9 * Math.cos(a), cy + ry * 0.9 * Math.sin(a), 1], [cx + rx * k * Math.cos(b - 0.09), cy + ry * k * Math.sin(b - 0.09)], [cx + rx * k * 1.03 * Math.cos(b + 0.11), cy + ry * k * 1.03 * Math.sin(b + 0.11)]);
  }
  return q;
}
export function bolt(P, a, b, seed, w = 5, n = 7) {
  const q = [[...a, 1]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  for (let i = 1; i < n; i++) { const u = i / n, k = (hash(seed + i) - 0.5) * L * 0.22; q.push([a[0] + dx * u - (dy / L) * k, a[1] + dy * u + (dx / L) * k, 1]); }
  q.push([...b, 1]);
  P.line(q, [w * 3.4, w * 2.2, 0], [1.6, 1.1, 0.5], { add: 1, soft: w * 2, a1: 0.45, wob: 0 });
  P.line(q, [w, w * 0.8, 0], VOLT, { wob: 0 });
}
function ring(P, rim) {
  // a broken ring of iron and bronze drums behind the shoulders
  const at = (a, r) => [640 + r * Math.cos(a), 300 + r * Math.sin(a)];
  for (const [a0, a1] of [[2.75, 4.35], [5.07, 6.67]]) {
    const q = [...Array.from({ length: 12 }, (_, i) => at(a0 + ((a1 - a0) * i) / 11, 330)), ...Array.from({ length: 12 }, (_, i) => at(a1 - ((a1 - a0) * i) / 11, 298))];
    q[0].push(1); q[11].push(1); q[12].push(1); q[23].push(1);
    P.fill(q, { col: "#4a3f55", shade: "#251c33", shadeW: 14, ink: INK, inkW: 3.4, rim, rimW: 6, tex: 0.4 });
  }
  // iron rods driven through the ring, each with a forked bronze head drawing the storm down
  for (const [i, a] of [2.85, 3.45, 4.05, 5.35, 5.97, 6.57].entries()) {
    const c = Math.cos(a), n = Math.sin(a), q = (u, v) => [...at(a, 0).map((k, j) => k + (j ? n * u + c * v : c * u - n * v)), 1];
    P.fill([q(262, -11), q(372, -11), q(372, 11), q(262, 11)], { col: "#4a3f55", shade: "#251c33", shadeW: 10, ink: INK, inkW: 3, rim, rimW: 5 });
    P.fill([q(360, -20), q(384, -44), q(452, -40), q(398, -22), q(470, 0), q(398, 22), q(452, 40), q(384, 44), q(360, 20)], { col: BRONZE.base, col2: BRONZE.lit, grad: [...at(a, 360), ...at(a, 460)], hard: 0.8, ink: INK, inkW: 3.6, rim, rimW: 6, tex: 0.3 });
    bolt(P, at(a, 466), at(a + 0.24, 420), i * 13 + 3, 2.4);
  }
}
export function mane(P, t, rim) {
  const q = billow(640, 232, 196, 164, 15, t, 3);
  P.fill(q, { col: CLOUD.shade, col2: CLOUD.base, grad: [640, 300, 640, 150], hard: 0.8, jag: 24, shade: CLOUD.deep, shadeW: 40, ink: INK, inkW: 4, tex: 0.3, rim, rimW: 11 });
  for (const [i, [a, b]] of [[[470, 190], [560, 120]], [[806, 180], [730, 108]], [[478, 320], [540, 270]]].entries()) bolt(P, a, b, 40 + i * 7 + Math.floor(t * 10), 2.6);
  for (const m of m2) for (const [x, y, r] of [[520, 160, 40], [486, 250, 34], [530, 330, 38], [576, 112, 26]]) { const c = Array.from({ length: 9 }, (_, i) => { const a = 2.2 + i * 0.52, k = r * (1 - i * 0.07); return [x + k * Math.cos(a), y + k * Math.sin(a)]; }); P.line(m(c), [0, 6, 4, 0], CLOUD.deep, { clip: q }); }
}
export function beard(P, t, rim) {
  const q = [[566, 232, 1], [556, 300], [520, 330, 1], [566, 344], [550, 404, 1], [600, 386], [604, 452, 1], [640, 416], [686, 470, 1], [682, 396], [736, 420, 1], [714, 360], [764, 340, 1], [724, 302], [714, 232, 1], [640, 290]];
  const w = q.map(([x, y, c], i) => [x + (c ? 7 * Math.sin(t * 4 + i) : 0), y, c ?? 0]);
  P.fill(w, { col: CLOUD.base, col2: CLOUD.shade, grad: [640, 300, 640, 440], hard: 0.85, jag: 30, shade: CLOUD.deep, shadeW: 24, ink: INK, inkW: 3.6, tex: 0.3, rim, rimW: 6 });
  for (const s of [[[596, 300], [588, 350], [558, 398]], [[622, 318], [618, 380], [604, 440]], [[656, 320], [666, 390], [682, 452]], [[688, 300], [702, 356], [728, 410]], [[640, 330], [644, 370], [640, 406]]]) P.line(s, [0, 5, 3, 0], CLOUD.deep, { clip: w });
}
export function mask(P, t, o) {
  const { rim, roar = 0 } = o;
  for (const m of m2) {
    // horns: swept out and up, ringed
    const horn = m([[570, 150, 1], [520, 126], [468, 80], [448, 20], [468, -40, 1], [484, 20], [520, 64], [566, 90], [604, 112, 1]]);
    P.fill(horn, { col: "#e9dcc0", col2: "#8d7458", grad: [470, -30, 560, 130].map((v, i) => (m === flipX && i % 2 === 0 ? 1280 - v : v)), hard: 0.55, jag: 10, shade: "#7a604c", shadeW: 22, ink: INK, inkW: 3.6, rim, rimW: 6 });
    for (const [a, b] of [[[548, 140], [586, 98]], [[514, 118], [544, 76]], [[484, 90], [514, 58]], [[460, 52], [490, 34]]]) P.line(m([a, [(a[0] + b[0]) / 2 - 6, (a[1] + b[1]) / 2 + 2], b]), [2, 5, 2], INK, { clip: horn, a1: 0.85 });
  }
  const face = [[640, 90, 1], [690, 104], [728, 140, 1], [724, 196], [706, 246, 1], [672, 288], [640, 302], [608, 288], [574, 246, 1], [556, 196], [552, 140, 1], [590, 104]];
  P.fill(face, { col: BRONZE.base, col2: BRONZE.lit, grad: [690, 260, 590, 110], hard: 0.9, jag: 14, shade: BRONZE.dark, shadeW: 30, ink: INK, inkW: 4, tex: 0.35, rim, rimW: 8 });
  const c = { clip: face };
  P.fill([[640, 92], [656, 130], [650, 196], [640, 214], [630, 196], [624, 130]], { ...c, col: BRONZE.lit, ink: INK, inkW: 2.4 });
  P.fill([[640, 112, 1], [648, 138], [640, 166, 1], [632, 138]], { col: VOLT, ink: INK, inkW: 2 });
  for (const m of m2) {
    // the scowl ridge, the burning slit under it, the cheek guard and its rivets
    P.fill(m([[550, 128, 1], [590, 150], [636, 196, 1], [624, 208], [594, 184], [556, 164]]), { ...c, col: BRONZE.dark, ink: INK, inkW: 3 });
    P.fill(m([[562, 170, 1], [592, 190], [624, 214, 1], [596, 210], [574, 196]]), { col: VOLT, ink: INK, inkW: 3 });
    P.fill(m([[554, 164], [598, 188], [634, 216], [592, 220], [566, 202]]), { col: [0.9, 0.7, 0.2], add: 1, soft: 18, wob: 0 });
    P.line(m([[560, 216], [590, 236], [614, 268], [618, 294]]), [0, 5, 4, 0], INK, c);
    P.fill(m([[560, 220], [580, 236], [596, 268], [574, 250]]), { ...c, col: BRONZE.dark, a1: 0.8 });
    for (const [x, y] of [[566, 160], [570, 230], [604, 112]]) P.fill(oval(...m([[x, y]])[0], 4.5, 4.5, 8), { col: BRONZE.lit, ink: INK, inkW: 2 });
  }
  P.line([[628, 214], [622, 238], [640, 248], [658, 238], [652, 214]], [0, 4, 4, 0], INK, c);
  // the mouth grille; on a roar it drops and the storm shows inside
  const jaw = 262 + 52 * roar, maw = [[592, 280, 1], [610, 260], [640, 253], [670, 260], [688, 280, 1], [668, jaw + 12], [640, jaw + 6], [612, jaw + 12]];
  P.fill(maw, { col: "#1b0d22", ink: INK, inkW: 3.4 });
  if (roar > 0.3) P.fill(oval(640, 290 + 10 * roar, 20, 14 * roar + 2), { col: [1.8, 1.4, 0.5], soft: 16, clip: maw });
  for (let i = 0; i < 7; i++) { const x = 604 + 12 * i, l = 10 + 7 * (i === 1 || i === 5), top = 253 + 2.4 * (i - 3) ** 2; P.fill([[x - 5, top, 1], [x + 5, top, 1], [x, top + 3 + l, 1]], { col: "#efe6cf", ink: INK, inkW: 1.4, clip: maw }); P.fill([[x - 5, jaw + 14, 1], [x + 5, jaw + 14, 1], [x, jaw + 8 - l, 1]], { col: "#cfc0a4", ink: INK, inkW: 1.4, clip: maw }); }
}

const TORSO = [[560, 258], [500, 300], [420, 318], [356, 372], [368, 452], [440, 486], [470, 570], [522, 660], [520, 724], [640, 740], [760, 724], [758, 660], [810, 570], [840, 486], [912, 452], [924, 372], [860, 318], [780, 300], [720, 258]];
function torso(P, t, rim) {
  P.fill(TORSO, { col: SKIN.skin, shade: SKIN.shade, shadeW: 44, ink: INK, inkW: 4.2, tex: 0.3, rim, rimW: 13 });
  const c = { clip: TORSO };
  P.fill([[520, 300], [640, 372], [760, 300], [720, 250], [560, 250]], { ...c, col: SKIN.deep });
  for (const m of m2) {
    P.fill(m([[636, 420], [590, 450], [510, 458], [420, 420], [436, 472], [510, 506], [590, 500], [636, 470]]), { ...c, col: SKIN.shade });
    P.line(m([[396, 394], [458, 454], [560, 470], [636, 432]]), [0, 7, 6, 3], INK, c);
    P.line(m([[520, 312], [566, 366], [636, 386]]), [0, 5, 2], INK, c);
    for (const [y, a] of [[506, 70], [562, 62], [616, 52]]) { P.fill(m([[634, y + 20], [634 - a, y + 34], [634 - a * 0.85, y + 52], [634, y + 42]]), { ...c, col: SKIN.shade }); P.line(m([[636, y + 24], [634 - a * 0.55, y + 40], [620 - a, y + 26]]), [2, 5, 0], INK, c); }
    P.fill(m([[444, 488], [494, 512], [520, 590], [540, 660], [516, 640], [476, 566]]), { ...c, col: SKIN.deep });
    for (const q of [[[462, 522], [496, 544], [522, 546]], [[482, 562], [508, 582], [532, 582]], [[504, 604], [524, 620], [544, 618]]]) P.line(m(q), [0, 4.4, 0], INK, c);
    P.line(m([[552, 650], [592, 700], [620, 726]]), [0, 5, 0], INK, c);
  }
  P.line([[640, 440], [640, 560], [640, 690]], [0, 6, 0], INK, c);
  // one flat shadow down the side away from the light
  P.fill([[776, 296, 1], [940, 340], [860, 760], [690, 760, 1], [760, 640], [770, 560, 1], [724, 500], [820, 470, 1], [800, 380]], { ...c, col: "#120a26", a1: 0.5 });
  for (const [x, y, ang, gap, n] of [[470, 468, 2.2, 13, 10], [800, 470, 0.95, -13, 10], [500, 560, 2.1, 12, 9], [770, 556, 1.1, -12, 9], [556, 330, 1.9, 11, 7], [720, 326, 1.25, -11, 7]]) hatch(P, x, y, { ang, len: 62, n, gap, w: 4.4, col: INK, ...c });
  for (const [i, [a, b]] of [[[430, 356], [560, 520]], [[862, 340], [760, 450]], [[500, 640], [566, 544]], [[790, 600], [700, 660]]].entries()) { const f = 0.6 + 0.4 * Math.sin(t * 9 + i * 2); bolt(P, a, b, i * 11 + Math.floor(t * 8), 3.4 * f); }
}
function skirt(P, t, rim) {
  const w = (i) => 9 * Math.sin(t * 3 + i);
  const cloth = [[514, 690, 1], [640, 716], [766, 690, 1], [800, 790], [834, 900 + w(1), 1], [790, 872], [770, 944 + w(2), 1], [726, 884], [690, 930 + w(3), 1], [640, 866], [590, 930 + w(4), 1], [554, 884], [510, 944 + w(5), 1], [490, 872], [446, 900 + w(6), 1], [480, 790]];
  P.fill(cloth, { col: "#e8ddc4", col2: "#b09a80", grad: [640, 760, 640, 930], hard: 0.8, jag: 20, shade: "#86705e", shadeW: 26, ink: INK, inkW: 4, tex: 0.35, rim, rimW: 8 });
  for (const m of m2) for (const q of [[[566, 724], [540, 810], [508, 900]], [[604, 730], [596, 800], [590, 880]], [[530, 720], [496, 790], [458, 870]]]) P.line(m(q), [0, 6, 4, 0], INK, { clip: cloth, a1: 0.8 });
  const belt = [[510, 664, 1], [640, 690], [770, 664, 1], [778, 722, 1], [640, 752], [502, 722, 1]];
  P.fill(belt, { col: BRONZE.base, shade: BRONZE.dark, shadeW: 26, light: [0, -1], ink: INK, inkW: 4, tex: 0.3, rim, rimW: 6 });
  P.line([[514, 690], [640, 718], [766, 690]], [3, 4, 3], INK, { clip: belt });
  P.fill(oval(640, 718, 38, 38), { col: BRONZE.lit, shade: BRONZE.dark, shadeW: 18, ink: INK, inkW: 3.4 });
  P.fill(oval(640, 718, 22, 22), { col: "#2a1a33", ink: INK, inkW: 2 });
  P.fill(oval(640, 718, 9, 15), { col: VOLT, ink: INK, inkW: 2 });
}
function legs(P, rim) {
  for (const m of m2) {
    const hip = m([[566, 760]])[0], knee = m([[470, 900]])[0], ankle = m([[446, 1050]])[0];
    const flesh = { col: SKIN.skin, shade: SKIN.deep, shadeW: 40, ink: INK, inkW: 4, tex: 0.3, rim, rimW: 8 };
    segment(P, hip, knee, [150, 160, 92], flesh);
    segment(P, knee, ankle, [96, 124, 72], flesh, { from: 0.35, col: BRONZE.base, col2: "#8c5c24", n: 4 });
    P.fill(m([[406, 1040, 1], [486, 1040, 1], [498, 1100, 1], [350, 1102, 1], [368, 1072]]), { col: "#4a3f55", shade: "#251c33", shadeW: 20, ink: INK, inkW: 4, rim, rimW: 6 });
    P.line(m([[372, 1076], [440, 1064], [492, 1074]]), [3, 4, 3], BRONZE.base, {});
  }
}

const flesh = (rim) => ({ col: SKIN.skin, shade: SKIN.shade, shadeW: 46, ink: INK, inkW: 4.2, tex: 0.25, rim, rimW: 11 });
const HAND = { skin: SKIN.skin, shade: SKIN.shade, deep: SKIN.deep, ink: INK, wrap: "#4a3f55", band: BRONZE.base };
function arm(P, side, [sh, el, wr, h], t, rim) {
  const m = ([x, y]) => (side < 0 ? [x, y] : [1280 - x, y]), a = m(sh), b = m(el), c = m(wr);
  segment(P, a, b, [160, 182, 110], flesh(rim));
  segment(P, b, c, [118, 156, 84], flesh(rim), { from: 0.5, col: BRONZE.base, col2: "#8c5c24", n: 4 });
  bolt(P, m([sh[0] - 10, sh[1] + 10]), m([el[0] + 16, el[1] - 4]), Math.floor(t * 8) + side * 5, 3);
  // the shoulder plate
  const plate = [[452, 300], [400, 290], [350, 316], [320, 372], [330, 418, 1], [372, 388], [420, 404, 1], [446, 352]].map(([x, y, k]) => [...m([x, y]), k ?? 0]);
  P.fill(plate, { col: BRONZE.base, col2: BRONZE.lit, grad: [...m([430, 400]), ...m([360, 300])], hard: 0.9, shade: BRONZE.dark, shadeW: 26, ink: INK, inkW: 4, tex: 0.35, rim, rimW: 8 });
  for (const q of [[[436, 312], [384, 322], [346, 366]], [[438, 342], [402, 350], [378, 382]]]) P.line(q.map(m), [0, 5, 0], INK, { clip: plate });
  P.fill([[372, 300], [318, 244], [398, 290]].map((p) => [...m(p), 1]), { col: "#e9dcc0", shade: "#8d7458", shadeW: 14, ink: INK, inkW: 3 });
  const [x, y] = m([h.x, h.y]);
  fist(P, { ...HAND, ...h, x, y, ang: h.ang * (side < 0 ? 1 : -1), mirror: side > 0, rim });
}
const POSES = {
  stand: [[[410, 390], [300, 540], [320, 686], { x: 326, y: 752, s: 0.92, ang: 3.0 }], [[410, 390], [300, 540], [320, 686], { x: 326, y: 752, s: 0.92, ang: 3.0 }]],
  wind: [[[410, 390], [250, 330], [286, 210], { x: 300, y: 160, s: 1.0, ang: 0.3 }], [[410, 390], [330, 560], [430, 610], { x: 460, y: 600, s: 0.9, ang: 1.4 }]],
  // knocked back: both arms flung wide, every joint in sight
  thrown: [[[410, 390], [262, 372], [178, 250], { x: 160, y: 208, s: 0.85, ang: -0.55 }], [[410, 390], [262, 500], [128, 488], { x: 82, y: 484, s: 0.82, ang: -1.55 }]],
  // hit square: both arms thrown up and back, well clear of the line the blow came in on
  flung: [[[410, 390], [318, 236], [300, 92], { x: 292, y: 34, s: 0.8, ang: 0.15 }], [[410, 390], [262, 520], [236, 670], { x: 228, y: 726, s: 0.78, ang: 2.9 }]],
  punch: [[[410, 390], [262, 476], [290, 620], { x: 320, y: 640, s: 0.85, ang: 2.4 }], [[420, 396], [300, 590], [430, 640], { x: 520, y: 580, s: 2.0, ang: 0.65 }]],
};

// o: x, y (where the soles stand), s, t, roar 0..1, pose (stand|wind|punch), rim, noArm, raise 0..1 (from stand toward wind),
// heave (breathing size), reach {to, s, bend, skin...} (his left-of-picture arm thrown, knuckles on the sheet point `to`),
// reachR (the other arm the same way), only "L" (nothing but the reaching arm, to lay it over whoever stands in front)
export const titanShoulder = ({ x, y, s }) => [x - 230 * s, y - 710 * s];
const lerp = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : typeof a === "number" ? a + (b - a) * u : Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], u)])));
export function titan(P, o = {}) {
  const { x = 640, y = 1100, s = 1, t = 0, pose = "stand" } = o;
  const rim = o.rim ?? "#ffd36a";
  local(P, { x, y, s, from: [640, 1100] }, (p) => {
    let [L, R] = o.raise ? lerp(POSES.stand, POSES.wind, o.raise) : POSES[pose];
    if (o.reach) {
      const { to, s: fs, bend, ...look } = o.reach, k = fs / s, a = solve([410, 390], [(to[0] - x) / s + 640, (to[1] - y) / s + 1100], k, 190, bend ?? -1);
      L = [[410, 390], a.el, a.wr, { ...look, x: a.x, y: a.y, s: k, ang: a.ang }];
    }
    if (o.reachR) {
      const { to, s: fs, bend, ...look } = o.reachR, k = fs / s, a = solve([870, 390], [(to[0] - x) / s + 640, (to[1] - y) / s + 1100], k, 190, bend ?? -1), m = ([px, py]) => [1280 - px, py];
      R = [[410, 390], m(a.el), m(a.wr), { ...look, x: 1280 - a.x, y: a.y, s: k, ang: -a.ang }];
    }
    // the chest rises and falls over planted legs
    const b = Math.sin(t * 2.8) * (o.heave ?? 1), heave = (px, py) => [640 + (px - 640) * (1 + 0.022 * b), 740 + (py - 740) * (1 + 0.035 * b)];
    if (o.only) return void p.with(heave, () => arm(p, -1, L, t, rim));
    p.with(heave, () => ring(p, rim));
    legs(p, rim);
    p.with(heave, () => {
      mane(p, t, rim);
      torso(p, t, rim);
      skirt(p, t, rim);
      mask(p, t, { ...o, rim });
      beard(p, t, rim);
      // the grille and teeth stay clear of the beard
      if (o.roar) mask(p, t, { ...o, rim });
      arm(p, 1, R, t, rim);
      if (!o.noArm) arm(p, -1, L, t, rim);
    });
  });
}
