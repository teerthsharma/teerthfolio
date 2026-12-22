// The Gravewarden's dead: petrified sea-horrors standing as their own gravestones, the army of shadow that climbs out of
// them, and the small planet that carries them all. Every foot is at (x, y); s = 1 is about 260 px tall.
import { smooth } from "../fx.js";
import { mix } from "../painter.js";
import { BLOOD, BONE, INK, RIM, headstone, limb, placed } from "./gravewarden.js";
import { hash } from "./seal-head.js";

const STONE = { base: "#4c3b38", low: "#22161a", lit: "#8b7466", deep: "#120a0d" };
const sharp = (pts) => pts.map(([x, y]) => [x, y, 1]);
const oval = (x, y, rx, ry, n = 10) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const stone = (rim, pale) => ({ col: pale ? STONE.lit : STONE.base, col2: pale ? STONE.base : STONE.low, hard: 0.7, jag: 14, ink: INK, inkW: 3.4, tex: 0.6, rim, rimW: 6, rimDir: [-0.6, -0.8] });
// red light leaking from a crack once the grave is woken
function seam(P, pts, lit, on) {
  P.line(pts, [0, 5, 4, 0], INK, on);
  if (lit > 0) { P.line(pts, [0, 12, 10, 0], "#c4101c", { ...on, add: 1, soft: 6, a1: lit }); P.line(pts, [0, 3, 2.4, 0], BLOOD.hot, { ...on, a1: lit }); }
}
// a tapered curl from a root: tentacles, ribs, horns
function curl(root, ang, bend, len, w, n = 9) {
  const C = [], L = [], R = [];
  let [x, y] = root, a = ang;
  for (let i = 0; i <= n; i++) {
    const u = i / n, h = (w / 2) * (1 - u ** 1.4), nx = -Math.sin(a), ny = Math.cos(a);
    C.push([x, y]); L.push([x + nx * h, y + ny * h]); R.push([x - nx * h, y - ny * h]);
    x += (Math.cos(a) * len) / n; y += (Math.sin(a) * len) / n; a += (bend * (0.4 + 1.6 * u)) / n;
  }
  return { C, L, R, q: [[...L[0], 1], ...L.slice(1, n), [...C[n], 1], ...R.slice(1, n).reverse(), [...R[0], 1]] };
}

// kind 0: the coiled arms of something drowned; 1: the horned skull of an angler; 2: the ribs of a leviathan
export const KINDS = 3;
export function horror(P, o = {}) {
  const { x = 640, y = 600, s = 1, kind = 0, seed = 0, lit = 0, t = 0, rim = RIM, flip = 1, ang = 0, pale = false } = o, glow = lit * (0.75 + 0.25 * Math.sin(t * 5 + seed));
  placed(P, x, y, s, () => P.with((px, py) => [px * flip, py], () => {
    if (kind % KINDS === 0) {
      for (const [i, [rx, a, b, len, w]] of [[-46, -1.9, -3.4, 250, 58], [54, -1.2, 3.8, 210, 50], [4, -1.62, 2.6, 310, 76], [-92, -2.4, 2.4, 150, 34], [98, -0.75, -3, 140, 32]].entries()) {
        const c = curl([rx, 26], a + 0.2 * (hash(seed + i) - 0.5), b, len, w);
        P.fill(c.q, stone(rim, pale));
        P.line(c.C.slice(0, 8).map((p, k) => [mix(p[0], c.R[k][0], 0.55), mix(p[1], c.R[k][1], 0.55)]), [w * 0.14, w * 0.2, 0], STONE.lit, { clip: c.q });
        for (let k = 1; k < 8; k++) { const px = mix(c.C[k][0], c.L[k][0], 0.5), py = mix(c.C[k][1], c.L[k][1], 0.5), r = (w / 9) * (1 - k / 10); P.fill(oval(px, py, r, r, 8), { clip: c.q, col: STONE.deep, ink: STONE.lit, inkW: 1.6 }); }
        if (i === 2) seam(P, [c.C[1], c.L[3], c.C[5], c.R[6]], glow, { clip: c.q });
      }
    } else if (kind % KINDS === 1) {
      // a sea serpent rearing: one thick neck out of the ground, a skull with its socket, short jaws hinged on it
      const neck = curl([-30, 70], -2.1, 1.5, 250, 112);
      P.fill(neck.q, stone(rim, pale));
      for (let i = 1; i < 8; i++) P.line([neck.L[i], neck.C[i + 1], neck.R[i]], [0, 5, 0], STONE.deep, { clip: neck.q });
      const [hx, hy] = neck.C[9], at = (pts) => pts.map(([px, py, c]) => [hx + px, hy + py, c]);
      for (const [rx, ry, a] of [[-30, -52, -2.5], [-52, -26, -2.9], [-58, 6, 3.05]]) P.fill(curl([hx + rx, hy + ry], a, -0.9, 86, 34).q, stone(rim, pale));
      const upper = at([[6, -62, 1], [90, -52], [168, -20], [178, 4, 1], [140, -2, 1], [126, 16, 1], [110, -2, 1], [92, 18, 1], [76, 0, 1], [30, 4, 1]]);
      const lower = at([[18, 24, 1], [62, 22, 1], [76, 6, 1], [92, 28, 1], [110, 16, 1], [126, 38, 1], [160, 34, 1], [138, 62], [72, 62], [16, 52, 1]]);
      for (const q of [upper, lower]) P.fill(q, stone(rim, pale));
      const skull = at([[-62, -8], [-48, -54], [-4, -72], [42, -60], [56, -22], [36, 14], [52, 44], [14, 58], [-36, 42]]);
      P.fill(skull, stone(rim, pale));
      P.line(at([[-50, -18], [-34, -52], [2, -64], [36, -52]]), [2, 9, 8, 1], STONE.lit, { clip: skull });
      P.fill(oval(hx + 6, hy - 22, 23, 19), { col: STONE.deep, ink: INK, inkW: 4 });
      if (glow > 0) { P.fill(oval(hx + 6, hy - 22, 40, 34), { col: [0.55, 0.02, 0.02], add: 1, soft: 24, a1: glow, wob: 0 }); P.fill(oval(hx + 6, hy - 22, 6, 13), { col: BLOOD.hot, a1: glow, wob: 0 }); }
      seam(P, [neck.C[2], neck.L[4], neck.C[6], neck.R[8]], glow, { clip: neck.q });
    } else {
      const spine = curl([-130, 30], -1.75, 2.9, 420, 46, 12);
      for (let i = 2; i < 11; i++) {
        const p = spine.C[i], k = 1 - Math.abs(i - 6) / 8;
        const rib = curl(p, 1.45 - 0.09 * i, 1.5, 70 + 190 * k * k, 10 + 18 * k);
        P.fill(rib.q, { ...stone(rim, pale), col: STONE.lit, col2: STONE.base, inkW: 2.6 });
      }
      P.fill(spine.q, stone(rim, pale));
      for (let i = 1; i < 11; i++) { const p = spine.C[i]; P.fill(sharp([[p[0] - 11, p[1] - 9], [p[0] + 3, p[1] - 30 + i], [p[0] + 14, p[1] - 6]]), stone(rim, pale)); P.fill(oval(p[0], p[1], 9, 9, 8), { col: STONE.lit, ink: INK, inkW: 2 }); }
      seam(P, [spine.C[1], spine.L[4], spine.C[6], spine.R[9]], glow, { clip: spine.q });
    }
    // the mound it stands in
    const mound = [[-170, 46, 1], [-118, 6], [-56, 18], [8, -2], [70, 16], [126, 2], [176, 46, 1]];
    P.fill(mound, { col: "#1c1013", col2: "#08030a", grad: [0, 0, 0, 46], ink: INK, inkW: 3, tex: 0.5 });
  }), ang);
}

// a soul of failed effort standing up out of its grave: a black shroud that kept the shape of the horror it was. By seed it is
// 0 tentacled, 1 an angler's jaws, 2 sail-finned, 3 a cage of ribs. rise 0..1 climbs out of the ground, bow 0..1 kneels it
// toward `face` (1 right, -1 left); ang leans it
export const SHADES = 4;
const DARK = "#10050a";
const EDGE = "#ff3a34";
const black = (face, o = {}) => ({ col: DARK, col2: "#030102", grad: [0, -200, 0, -30], ink: INK, inkW: 3, rim: EDGE, rimW: 9, rimDir: [-face * 0.8, -0.6], wob: 2.4, ...o });
function ember(P, x, y, r = 6) {
  P.fill(oval(x, y, r, r * 0.75, 8), { col: [3, 0.45, 0.25], wob: 0 });
  P.fill(oval(x, y, r * 2.4, r * 1.7, 8), { col: [0.36, 0.008, 0.014], add: 1, soft: r * 1.6, wob: 0 });
}
function claws(P, h, m) {
  for (const k of [-1, 0, 1]) P.line([h, [h[0] + m * 10 + k * 14, h[1] + 18], [h[0] + m * 6 + k * 20, h[1] + 40]], [10, 5, 0], "#d9cbb0", { ink: INK });
}
function arms(P, t, seed) {
  for (const m of [-1, 1]) {
    const a = [m * 46, -160], e = [m * 96, -104 + 8 * Math.sin(t * 3 + seed + m)], h = [m * 72, -44];
    P.line([a, e, h], [30, 18, 11], DARK, { ink: INK });
    P.line([a, e, h], [4, 4, 1], "#b81a22", { a1: 0.9 });
    claws(P, h, m);
  }
}
const ROBE = sharp([[-70, 16], [-42, -18], [-46, -54], [-24, -104], [-36, -138], [-62, -164], [-30, -178], [0, -170], [30, -178], [62, -164], [36, -138], [24, -104], [48, -54], [42, -20], [72, 16], [34, -4], [20, 20], [-4, -10], [-30, 22], [-40, -2]]);
const PARTS = [
  // tentacled: a drooping bulb of a head, feelers for a face, two heavy coils for arms
  (P, t, seed, face) => {
    for (const m of [-1, 1]) {
      const c = curl([m * 40, -156], m > 0 ? -0.5 : -2.64, m * (2.6 + 0.6 * Math.sin(t * 3 + seed + m)), 190, 40);
      P.fill(c.q, black(face));
      for (let k = 2; k < 8; k += 2) P.fill(oval(c.C[k][0], c.C[k][1], 7 - k * 0.5, 7 - k * 0.5, 7), { col: "#6a2028", wob: 0 });
    }
    P.fill(ROBE, black(face, { step: 9 }));
    const head = [[0, -296], [34, -284], [52, -250], [44, -208], [20, -184], [-20, -184], [-44, -208], [-52, -250], [-34, -284]];
    P.fill(head, black(face));
    P.line([[-30, -274], [-4, -288], [26, -276]], [0, 6, 0], "#7a2a32", { clip: head });
    for (let i = -2; i <= 2; i++) P.fill(curl([i * 13, -196], 1.57 + i * 0.16, (i < 0 ? -1.8 : 1.8) + 0.5 * Math.sin(t * 4 + i), 74 - 8 * Math.abs(i), 14, 7).q, black(face, { inkW: 2.4, rimW: 4 }));
    for (const m of [-1, 1]) ember(P, m * 20, -230, 8);
  },
  // angler: all jaw, with a lure
  (P, t, seed, face) => {
    arms(P, t, seed);
    P.fill(ROBE, black(face, { step: 9 }));
    const lure = curl([face * 10, -262], -1.57 - face * 0.3, face * 3.2, 120, 14);
    P.fill(lure.q, black(face, { rimW: 3 }));
    ember(P, lure.C[9][0], lure.C[9][1], 11);
    const skull = [[-30, -186, 1], [-84, -196, 1], [-78, -240], [-40, -272], [10, -278], [56, -262], [86, -224], [90, -194, 1], [34, -188, 1]];
    const jaw = [[-86, -172, 1], [-30, -166], [32, -168], [88, -176, 1], [66, -134], [20, -112], [-30, -114], [-70, -138]];
    P.fill([[-80, -196], [84, -194], [80, -170], [-80, -168]], { col: "#c0101c", wob: 1 });
    P.fill(skull, black(face));
    P.fill(jaw, black(face));
    for (let i = -3; i <= 3; i++) { const x = i * 23; P.fill(sharp([[x - 8, -192], [x + 8, -192], [x + 2, -166 - 6 * (i % 2)]]), { col: BONE.lit, ink: INK, inkW: 1.8, wob: 0 }); P.fill(sharp([[x + 3, -169], [x + 19, -170], [x + 9, -190]]), { col: BONE.base, ink: INK, inkW: 1.8, wob: 0 }); }
    for (const m of [-1, 1]) ember(P, m * 36, -228, 9);
  },
  // sail-finned: a torn fan of spines standing off its back, a narrow fish's skull
  (P, t, seed, face) => {
    const sway = 8 * Math.sin(t * 3 + seed);
    const sail = sharp([[-face * 20, -110], [-face * 150, -130], [-face * 112, -164], [-face * 176 + sway, -214], [-face * 112, -220], [-face * 140 + sway, -296], [-face * 72, -256], [-face * 58 + sway, -338], [-face * 22, -270], [face * 16, -316], [face * 10, -200]]);
    P.fill(sail, black(face, { rimW: 7 }));
    for (const [x, y] of [[-face * 150, -130], [-face * 176, -214], [-face * 140, -296], [-face * 58, -338]]) P.line([[-face * 14, -160], [x * 0.55 - face * 6, (y - 160) * 0.55], [x, y]], [9, 5, 0], "#8a1c26", { clip: sail });
    arms(P, t, seed);
    for (const m of [-1, 1]) P.fill(sharp([[m * 82, -112], [m * 158, -150], [m * 124, -112], [m * 150, -78], [m * 88, -82]]), black(face, { rimW: 5 }));
    P.fill(ROBE, black(face, { step: 9 }));
    const head = sharp([[0, -270], [20, -236], [34, -204], [face * 70, -186], [face * 30, -166], [0, -158], [-22, -176], [-30, -214]]);
    P.fill(head, { col: BONE.dark, col2: DARK, grad: [face * 30, -200, -face * 20, -200], hard: 0.9, ink: INK, inkW: 3, rim: EDGE, rimW: 4, rimDir: [-face, -0.4] });
    ember(P, face * 14, -204, 10);
    P.line([[face * 62, -186], [face * 30, -180], [face * 4, -170]], [1, 5, 1], INK);
  },
  // ribs: nothing but cage and antlers
  (P, t, seed, face) => {
    arms(P, t, seed);
    P.fill(sharp([[-60, 16], [-30, -40], [-12, -100], [12, -100], [30, -40], [62, 16], [22, -6], [4, 22], [-24, -4]]), black(face));
    P.line([[0, -90], [-face * 8, -140], [0, -196]], [22, 18, 14], DARK, { ink: INK });
    for (const [i, y] of [-176, -150, -124].entries()) for (const m of [-1, 1]) P.line([[0, y], [m * (64 - i * 8), y - 12], [m * (68 - i * 12), y + 20], [m * (34 - i * 6), y + 34]], [13, 11, 8, 0], i ? BONE.low : BONE.base, { ink: INK });
    for (const m of [-1, 1]) {
      P.line([[m * 16, -236], [m * 60, -274], [m * 62, -316], [m * 94, -340]], [14, 10, 7, 0], DARK, { ink: EDGE });
      P.line([[m * 58, -272], [m * 96, -280], [m * 112, -302]], [8, 5, 0], DARK, { ink: EDGE });
    }
    const mask = [[0, -246], [26, -234], [28, -208], [14, -188], [8, -170, 1], [-8, -170, 1], [-14, -188], [-28, -208], [-26, -234]];
    P.fill(mask, { col: BONE.base, col2: BONE.dark, grad: [-face * 16, -224, face * 20, -198], hard: 0.9, ink: INK, inkW: 3, rim: EDGE, rimW: 3, rimDir: [-face, -0.4] });
    for (const m of [-1, 1]) { P.fill(sharp([[m * 3, -206], [m * 22, -222], [m * 20, -206], [m * 10, -200]]), { col: "#120204", ink: INK, inkW: 2 }); ember(P, m * 12, -209, 4.5); }
    for (let i = -1; i <= 1; i++) P.line([[i * 5.5, -188], [i * 4.4, -174]], [2.6, 1], INK, { clip: mask });
  },
];
export function shade(P, o = {}) {
  const { x = 640, y = 600, s = 1, seed = 0, rise = 1, bow = 0, face = 1, t = 0, ang = 0, mound = true } = o;
  if (rise <= 0) return;
  const hip = -92 + 34 * bow, c0 = Math.cos(ang), s0 = Math.sin(ang);
  const warp = (px, py) => {
    const up = Math.max(0, Math.min(1.2, -py / 260));
    let X = px + 9 * up * Math.sin(t * 4 + py * 0.045 + seed), Y = py > -92 ? py * (hip / -92) : py + hip + 92;
    // the back folds at the hips, then the head drops further from the shoulders
    const neck = hip - 82, turnAt = (a, ox, oy) => { const c = Math.cos(a), sn = Math.sin(a), dx = X - ox, dy = Y - oy; X = ox + dx * c - dy * sn * face; Y = oy + dx * sn * face + dy * c; };
    if (bow > 0) {
      turnAt(bow * 0.85 * Math.min(1, Math.max(0, (neck - Y) / 24)), 0, neck);
      turnAt(bow * 0.9 * Math.min(1, Math.max(0, (hip - Y) / 40)), 0, hip);
    }
    const lx = X * c0 - Y * s0, ly = X * s0 + Y * c0 + (1 - rise) * 330;
    return [x + lx * s, y + Math.min(14, ly) * s, s];
  };
  P.with(warp, () => PARTS[seed % SHADES](P, t, seed, face));
  // the earth it breaks out of, over whatever is still under it
  if (mound) placed(P, x, y, s, () => P.fill(sharp([[-104, 26], [-70, 6], [-38, 14], [-8, -2], [30, 12], [62, 2], [104, 26], [0, 40]]), { col: "#14070a", ink: INK, inkW: 3, rim: "#b01820", rimW: 5, rimDir: [0, -1] }));
}
// the same soul being drawn into the blade: one stroke, wide at the body, thinning to a tip inside `pour`; no joints, no beads
export function ribbon(P, o = {}) {
  const { from, k = 0, w = 100, pour, seed = 0, t = 0 } = o;
  if (k <= 0 || k >= 1) return;
  const side = from[0] < pour[0] ? -1 : 1;
  // up over its own head, then down into the slab
  const c1 = [from[0] + side * 40 * hash(seed + 3), from[1] - 260 - 90 * hash(seed + 7)], c2 = [pour[0] + side * 250, pour[1] - 90];
  const at = (u) => { const v = 1 - u; return [0, 1].map((j) => v * v * v * from[j] + 3 * v * v * u * c1[j] + 3 * v * u * u * c2[j] + u * u * u * pour[j]); };
  const head = smooth(0, 0.55, k), tail = smooth(0.34, 1, k), bulge = smooth(0.1, 0.92, k); // the tip arrives first, the mass after
  const N = 22, C = Array.from({ length: N + 1 }, (_, i) => at(mix(tail, head, i / N)));
  const L = [], R = [];
  C.forEach(([px, py], i) => {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const u = i / N, g = mix(tail, head, u), lump = Math.exp(-(((g - bulge) / 0.13) ** 2));
    const h = (w / 2) * (1 - 0.6 * k) * (0.22 * (1 - u) ** 0.5 + 0.85 * lump) * (1 - u ** 6), sway = 14 * Math.sin(u * 9 - t * 14 + seed) * Math.sin(Math.PI * u);
    L.push([px - (dy / l) * (h + sway), py + (dx / l) * (h + sway)]); R.push([px + (dy / l) * (h - sway), py - (dx / l) * (h - sway)]);
  });
  const q = [[...L[0], 1], ...L.slice(1, N), [...C[N], 1], ...R.slice(1, N).reverse(), [...R[0], 1]];
  P.fill(q, { col: DARK, col2: "#8a0a14", grad: [from[0], from[1], pour[0], pour[1]], hard: 0.45, jag: 40, ink: INK, inkW: 5, rim: EDGE, rimW: 11, rimDir: [side * 0.3, -0.95], wob: 2.4 });
  P.line(C.slice(1, N - 1), [0, w * 0.06 * (1 - k), 0], "#ff2a1c", { clip: q, a1: 0.9 });
  // the face rides the thick of it
  const [ex, ey] = at(Math.min(0.96, bulge));
  for (const m of [-1, 1]) if (k < 0.8) ember(P, ex + m * w * 0.12, ey, w * 0.05 * (1 - 0.5 * k));
}

// one of the army in profile, on its knees and facing left: bow 0..1 curls the back over and puts the head down
// kind 0 horned, 1 finned, 2 tendrilled
export function bower(P, o = {}) {
  const { x = 640, y = 600, s = 1, bow = 0, kind = 0, t = 0, seed = 0 } = o;
  const J = [[0, 20]];
  let a = 0;
  for (const [i, len] of [90, 76, 56, 48].entries()) {
    a = -[0.05, 0.02, 0.24, 0.4][i] * (1 - bow) * (i > 1 ? 0.5 : -1) - bow * [0.12, 0.6, 1.4, 2.1][i];
    const [px, py] = J[i];
    J.push([px + Math.sin(a) * len, py - Math.cos(a) * len]);
  }
  const [hx, hy] = J[4], c = Math.cos(a), sn = Math.sin(a), at = (pts) => pts.map(([px, py, k]) => [hx + px * c - py * sn, hy + px * sn + py * c, k]);
  placed(P, x, y, s, () => {
    if (kind % 3 === 1) for (let i = 1; i < 4; i++) { const [px, py] = J[i]; P.fill(sharp([[px - 4, py + 26], [px + 92 - i * 10, py - 46 + 4 * Math.sin(t * 4 + i + seed)], [px + 30, py - 30]]), { col: "#4a0a14", ink: INK, inkW: 3.4, rim: EDGE, rimW: 6, rimDir: [0.4, -0.9] }); }
    const body = limb(J, [150, 128, 92, 58, 52]);
    P.fill(body, black(-1, { rimW: 11, rimDir: [0.3, -0.95] }));
    for (let i = 1; i < 4; i++) P.line([[J[i][0] - 14, J[i][1] + 8], [J[i][0] + 16, J[i][1]], [J[i][0] + 34, J[i][1] - 8]], [0, 5, 0], "#7a1a26", { clip: body });
    // one arm laid to the ground before it
    P.line([J[2], [-70 - 20 * bow, -50 + 20 * bow], [-104 - 16 * bow, 16]], [34, 20, 12], DARK, { ink: INK });
    claws(P, [-104 - 16 * bow, -4], -1);
    const head = at([[-46, -4], [-30, -54], [14, -66], [48, -38], [42, 8], [2, 22], [-52, 30, 1], [-78, 14, 1]]);
    P.fill(head, black(-1, { rimW: 9, rimDir: [0.2, -0.98] }));
    if (kind % 3 === 0) for (const k of [0, 30]) P.fill(curl(at([[k, -52]])[0], a - 1.2 + k * 0.012, 1.3, 96, 26).q, black(-1, { rimW: 5 }));
    if (kind % 3 === 2) for (let i = 0; i < 4; i++) P.fill(curl(at([[-62 + i * 20, 20]])[0], a + 1.75 + i * 0.1, 0.9 + 0.4 * Math.sin(t * 3 + i), 84 - i * 8, 18, 7).q, black(-1, { inkW: 2.4, rimW: 4 }));
    const [e] = at([[-28, -14]]);
    ember(P, e[0], e[1], 9);
    P.fill(sharp([[-60, 40], [-30, 4], [20, 14], [60, -2], [110, 40]]), { col: "#14070a", ink: INK, inkW: 3, rim: "#b01820", rimW: 5, rimDir: [0, -1] });
  });
}

// the dead little world: rock of radius r at (x, y), graves and horrors rooted below its limb, lit from one side
export function planet(P, o = {}) {
  const { x = 640, y = 520, r = 190, t = 0, lit = 0, rim = RIM, rot = 0, light = [0.75, -0.65] } = o;
  const ball = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 6.283, k = 1 + 0.02 * (hash(i + 5) - 0.5) * 2; return [x + r * k * Math.cos(a + rot), y + r * k * Math.sin(a + rot), i % 5 === 0 ? 1 : 0]; });
  const stand = (a, sink) => [x + Math.cos(a) * r * sink, y + Math.sin(a) * r * sink];
  for (let i = 0; i < 16; i++) { // headstones on the limb, their feet hidden by the rock
    const a = rot + (i / 16) * 6.283 + 0.11 + 0.1 * hash(i + 91), [px, py] = stand(a, 0.95), k = (r / 190) * (0.6 + 0.5 * hash(i + 93));
    placed(P, px, py, k * 0.3, () => headstone(P, { w: 56, h: 100, top: i % 4 ? "arch" : "broken", seed: i, glow: lit * 1.5, t, tone: 1, rim }), a + 1.5708);
  }
  P.fill(ball, { col: "#3c2024", col2: "#1c0c10", grad: [x + r * 0.5, y - r * 0.6, x - r * 0.2, y + r * 0.25], hard: 0.9, jag: r * 0.12, ink: INK, inkW: 4, tex: 0.7, rim, rimW: r * 0.048, rimDir: light });
  const on = { clip: ball };
  const L = Math.hypot(...light) || 1, lx = light[0] / L, ly = light[1] / L;
  // the night side: a curved terminator with a half-tone band, and a paler cap toward the light
  const night = (bulge) => [
    ...Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * Math.PI, c = Math.cos(a) * r * 1.04, d = -Math.sin(a) * r * bulge; return [x - ly * c + lx * d, y + lx * c + ly * d]; }),
    ...Array.from({ length: 9 }, (_, k) => { const a = Math.PI * (1 - k / 8), c = Math.cos(a) * r * 1.5, d = -Math.sin(a) * r * 1.5; return [x - ly * c + lx * d, y + lx * c + ly * d]; }),
  ];
  P.fill(night(0.16), { ...on, col: "#1c0c11" });
  P.fill(night(0.46), { ...on, col: "#090306" });
  P.fill(oval(x + lx * r * 0.62, y + ly * r * 0.62, r * 0.52, r * 0.46, 14), { ...on, col: "#5e3232", a1: 0.6, soft: r * 0.22, wob: 3 });
  for (let i = 0; i < 12; i++) { // pits: a dark floor under a lit far lip
    const a = hash(i + 21) * 6.283 + rot, d = Math.sqrt(hash(i + 31)) * 0.85, c = r * (0.03 + 0.08 * hash(i + 41) ** 2), cx = x + Math.cos(a) * r * d, cy = y + Math.sin(a) * r * d, f = 1 - 0.5 * d;
    P.fill(oval(cx, cy, c, c * f), { ...on, col: "#10060a", wob: 0.6 });
    P.line([[cx - c, cy + c * f * 0.2], [cx - lx * c * 0.6, cy - ly * c * f], [cx + c, cy + c * f * 0.2]], [0, 2, 0], "#6a3a38", on);
  }
  // meridians and latitudes of cracks, bending with the ball
  for (const [tilt, squash] of [[0.5, 0.34], [0.5, -0.6], [-0.9, 0.22], [2.1, 0.5]]) {
    const c = Math.cos(tilt + rot), sn = Math.sin(tilt + rot);
    const arc = Array.from({ length: 13 }, (_, k) => { const an = (k / 12) * Math.PI, u = -Math.cos(an) * r, v = Math.sin(an) * r * squash + (k % 2 ? 0.018 : -0.018) * r; return [x + u * c - v * sn, y + u * sn + v * c]; });
    P.line(arc, [0, r * 0.026, 0], "#0c0407", on);
    P.line(arc.map(([px, py]) => [px - lx * r * 0.02, py - ly * r * 0.02]), [0, r * 0.009, 0], "#8a4a46", on);
  }
  // the failures turned to stone, half buried: where on the ball (angle, depth), which body, how big
  for (const [a, d, kind, k, flip, lean] of [[-2.75, 0.98, 0, 0.3, 1, -0.9], [-0.25, 0.9, 2, 0.36, 1, 0.9], [0.95, 0.5, 2, 0.26, -1, 0.3], [2.35, 0.62, 1, 0.3, 1, -0.5], [1.75, 0.22, 0, 0.2, -1, 0]]) {
    horror(P, { x: x + Math.cos(a + rot) * r * d, y: y + Math.sin(a + rot) * r * d, s: (r / 190) * k, kind, flip, seed: kind + 3, lit, t, rim, ang: lean + rot, pale: true });
  }
  // small headstones over the face, standing outward and foreshortened as the sphere turns away
  const graves = Array.from({ length: 40 }, (_, i) => { const a = i * 2.39996 + rot, d = Math.sqrt((i + 0.6) / 42) * 0.9; return [a, d, i]; }).sort((p, q) => Math.sin(p[0]) * p[1] - Math.sin(q[0]) * q[1]);
  for (const [a, d, id] of graves) {
    const nx = Math.cos(a) * d, ny = Math.sin(a) * d, gx = x + r * nx, gy = y + r * ny, face = Math.sqrt(1 - d * d);
    // foreshortened toward the limb: narrower and lower as the ground turns away
    const h = r * (0.085 + 0.06 * hash(id + 71)) * (0.45 + 0.55 * face), tall = h * (0.6 + 0.4 * d), w = h * 0.3;
    // up leans with the surface: straight up at the centre, radial at the limb
    const ux0 = nx + 0.7 * (hash(id + 87) - 0.5), uy0 = ny - (1 - d), ul = Math.hypot(ux0, uy0) || 1, ux = ux0 / ul, uy = uy0 / ul;
    const q = (u, v, c) => [gx - uy * u * w * 2 * (0.6 + 0.4 * face) + ux * v * tall, gy + ux * u * w * 2 * (0.6 + 0.4 * face) + uy * v * tall, c];
    const sun = nx * lx + ny * ly > -0.15;
    P.line([q(-0.8, 0.02), q(0, -0.1), q(0.8, 0.02)], [0, h * 0.2, 0], "#0a0306", on);
    const slab = id % 5 === 1 ? [q(-0.5, 0, 1), q(-0.5, 0.9, 1), q(-0.12, 0.66, 1), q(0.2, 1.05, 1), q(0.5, 0.56, 1), q(0.5, 0, 1)]
      : id % 5 === 2 ? [q(-0.3, 0, 1), q(-0.18, 1.2, 1), q(0, 1.55, 1), q(0.18, 1.2, 1), q(0.3, 0, 1)]
      : id % 5 === 0
      ? [q(-0.14, 0, 1), q(-0.14, 0.62, 1), q(-0.46, 0.62, 1), q(-0.46, 0.84, 1), q(-0.14, 0.84, 1), q(-0.14, 1.15, 1), q(0.14, 1.15, 1), q(0.14, 0.84, 1), q(0.46, 0.84, 1), q(0.46, 0.62, 1), q(0.14, 0.62, 1), q(0.14, 0, 1)]
      : [q(-0.5, 0, 1), q(-0.5, 0.64), q(0, 1), q(0.5, 0.64), q(0.5, 0, 1)];
    P.fill(slab, { col: sun ? BONE.low : "#35262a", ink: INK, inkW: 1.8, rim: sun ? BONE.base : "#8a2a30", rimW: 3, rimDir: [lx, ly], wob: 0.3 });
    P.fill([q(0.02, 0), q(0.02, 0.9), q(0.5, 0.6), q(0.5, 0)], { clip: slab, col: "#1c0e12", a1: 0.75, wob: 0.3 });
    if (lit > hash(id + 81) + 0.15) { P.line([q(0, 0.72), q(0, 0.2)], [1.6, 2], BLOOD.hot, { wob: 0.3 }); P.fill(oval(gx + ux * tall * 0.5, gy + uy * tall * 0.5, h * 0.55, h * 0.6, 8), { col: [0.42, 0.014, 0.014], add: 1, soft: h * 0.55, wob: 0 }); }
  }
}

// ---- the army: three drowned giants heaving out of the graves ----------------------------------------------------------------------
// foot at (x, y), s = 1 about 300 px tall, facing `face`. rise 0..1 heaves out of the earth; bow 0..1 drops the head by half its height
const teeth = (P, x0, y0, x1, y1, n, len, on) => {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, w = Math.abs(x1 - x0) / n * 0.42, px = mix(x0, x1, u), py = mix(y0, y1, u), l = len * (i % 2 ? 1 : 0.65);
    P.fill(sharp([[px - w, py], [px + w, py], [px + w * 0.2, py + l]]), { col: BONE.lit, ink: INK, inkW: 2.4, wob: 0.2, ...on });
  }
};
const skin = (o = {}) => ({ col: DARK, col2: "#030102", grad: [0, -300, 0, -40], ink: INK, inkW: 4, rim: EDGE, rimW: 14, rimDir: [-0.45, -0.89], wob: 2.4, ...o });
// a hide that was stone a moment ago: splits with red in them
function cracks(P, pts, clip) {
  P.line(pts, [0, 7, 5, 4, 0], "#8a7468", { clip });
  P.line(pts, [0, 2.6, 2.2, 1.6, 0], BLOOD.hot, { clip });
}
const BEASTS = {
  // many-armed: a great mantle and six coils
  kraken(P, t, bow) {
    const d = 150 * bow, at = (pts) => pts.map(([x, y, c]) => [x, y + d, c]);
    for (const [i, [x, a, b, len, w]] of [[-60, -2.75, 2.6, 290, 62], [64, -0.4, -2.9, 300, 58], [-20, -2.2, -2.4, 250, 46], [30, -0.95, 2.2, 230, 44], [-80, 3.0, 2.0, 200, 40], [84, 0.15, -2.2, 190, 36]].entries()) {
      const c = curl([x, -40 + d * 0.3], a * (1 - 0.0 * bow) + 0.14 * Math.sin(t * 3 + i), b, len * (1 - 0.18 * bow), w, 12);
      P.fill(c.q, skin());
      for (let k = 2; k < 10; k += 2) P.fill(oval(mix(c.C[k][0], c.R[k][0], 0.4), mix(c.C[k][1], c.R[k][1], 0.4), w * 0.09 * (1 - k / 14), w * 0.09 * (1 - k / 14), 7), { clip: c.q, col: "#8a1c28", wob: 0 });
    }
    const body = at([[0, -316], [62, -292], [94, -230], [84, -160], [100, -100], [60, -66], [0, -80], [-60, -66], [-100, -100], [-84, -160], [-94, -230], [-62, -292]]);
    P.fill(body, skin());
    P.line(at([[-66, -270], [-10, -302], [50, -282]]), [0, 9, 0], "#8a2430", { clip: body });
    for (const [k, y] of [-258, -224, -192].entries()) P.line(at([[-86, y + 18], [-30, y - 12], [20, y - 8], [86, y + 14]]), [0, 8 - k, 7, 0], "#6a1620", { clip: body });
    cracks(P, at([[34, -300], [52, -250], [32, -226], [60, -180], [44, -132], [66, -96]]), body);
    for (const m of [-1, 1]) for (let i = 0; i < 5; i++) P.fill(oval(m * (30 + i * 15), -112 + d + i * 4 - (i % 2) * 8, 7 - i * 0.6, 7 - i * 0.6, 8), { col: "#2a060c", ink: "#c8404a", inkW: 2 });
    for (const m of [-1, 1]) { P.fill(sharp(at([[m * 14, -156], [m * 66, -184], [m * 56, -148]])), { col: [3, 0.45, 0.25], wob: 0 }); ember(P, m * 42, -162 + d, 7); }
  },
  // all jaw, with a lure
  angler(P, t, bow) {
    const d = 140 * bow;
    P.fill(sharp([[-96, 30], [-74, -60], [-110, -90 + d * 0.5], [-40, -110 + d], [50, -110 + d], [110, -90 + d * 0.5], [78, -56], [100, 30]]), skin());
    const at = (pts) => pts.map(([x, y, c]) => [x, y + d + 6 * Math.sin(t * 3), c]);
    const lure = curl([20, -270 + d], -1.75, 3.1, 140, 20);
    P.fill(lure.q, skin({ rimW: 4 }));
    ember(P, lure.C[9][0], lure.C[9][1], 14);
    for (const m of [-1, 1]) P.fill(sharp(at([[m * 100, -206], [m * 196, -270], [m * 168, -208], [m * 190, -150], [m * 108, -150]])), skin({ rimW: 6 }));
    P.fill(at([[-112, -170], [112, -170], [96, -100], [0, -84], [-96, -100]]), { col: "#8c0a14", col2: "#2a0308", grad: [0, -170 + d, 0, -90 + d], wob: 1 });
    const skull = at([[-128, -164, 1], [-126, -222], [-78, -272], [0, -288], [78, -272], [126, -222], [128, -164, 1], [66, -180], [0, -170], [-66, -180]]);
    const jaw = at([[-122, -128, 1], [-60, -112], [0, -106], [60, -112], [122, -128, 1], [96, -74], [44, -46], [-44, -46], [-96, -74]]);
    P.fill(skull, skin()); P.fill(jaw, skin({ rimW: 7 }));
    for (const m of [-1, 1]) {
      for (let i = 0; i < 3; i++) P.line(at([[m * 30, -70 + i * 26], [m * (70 - i * 4), -74 + i * 26], [m * (88 - i * 8), -48 + i * 26]]), [3, 8, 0], "#9a8a78");
      P.fill(oval(m * 118, -146 + d, 17, 17, 10), { col: "#3a1a1e", ink: INK, inkW: 4, rim: EDGE, rimW: 5, rimDir: [m, -0.6] });
      P.fill(oval(m * 118, -146 + d, 5, 5, 8), { col: BONE.base });
    }
    cracks(P, at([[-96, -240], [-70, -226], [-84, -204], [-44, -190]]), skull);
    cracks(P, at([[70, -262], [52, -250], [72, -222], [100, -204]]), skull);
    teeth(P, -116, -172 + d, 116, -172 + d, 9, 46);
    teeth(P, -108, -116 + d, 108, -116 + d, 8, -40);
    for (const m of [-1, 1]) { ember(P, m * 62, -232 + d, 14); P.line([[m * 34, -262 + d], [m * 90, -238 + d]], [3, 12, 4], INK); }
  },
  // finned serpent: a long neck in an S, a crest of spines
  serpent(P, t, bow) {
    const head = [-84 - 36 * bow, -322 + 165 * bow];
    const spine = [[40, 40], [86, -70 + 20 * bow], [46, -170 + 70 * bow], [-18 - 20 * bow, -250 + 100 * bow], head];
    const widths = [132, 112, 84, 64, 58];
    const crest = [[96, -60], [106, -130], [66, -212], [16, -286]].map(([x, y]) => [x, y + 120 * bow * Math.max(0, (-y - 60) / 230)]);
    for (const [i, [x, y]] of crest.entries()) P.fill(sharp([[x - 30, y + 30], [x + 78 - i * 8, y - 44 - 4 * Math.sin(t * 4 + i)], [x + 34, y - 4], [x + 68 - i * 6, y + 30], [x - 8, y + 56]]), { col: "#4a0a14", col2: DARK, grad: [x + 60, y - 20, x - 20, y + 30], hard: 0.7, ink: INK, inkW: 4, rim: EDGE, rimW: 6, rimDir: [0.4, -0.9] });
    const body = limb(spine, widths);
    P.fill(body, skin());
    for (let i = 1; i < 4; i++) P.line([[spine[i][0] - widths[i] * 0.45, spine[i][1] + 18], [spine[i][0] - widths[i] * 0.05, spine[i][1] + 30], [spine[i][0] + widths[i] * 0.2, spine[i][1] + 24]], [0, 6, 0], "#7a1a26", { clip: body });
    const [hx, hy] = head, at = (pts) => pts.map(([x, y, c]) => [hx + x, hy + y + Math.max(0, -x) * 0.35 * bow, c]);
    const upper = at([[44, -40, 1], [-20, -54], [-90, -30], [-140, -6, 1], [-112, 0, 1], [-96, 20, 1], [-80, 2, 1], [-58, 24, 1], [-40, 4, 1], [38, 18, 1]]);
    const lower = at([[30, 22, 1], [-30, 26, 1], [-56, 26, 1], [-74, 8, 1], [-90, 34, 1], [-124, 32, 1], [-92, 56], [-20, 60], [34, 46, 1]]);
    P.fill(upper, skin()); P.fill(lower, skin({ rimW: 8 }));
    teeth(P, hx - 130, hy + 48 * bow + -2, hx - 36, hy + 16 * bow + 4, 4, 26);
    for (const [a, b] of [[0.0, -2.3], [34, -1.4]]) P.fill(curl([hx + 14 + a * 0.6, hy - 40], b, 0.9, 92, 24).q, skin({ rimW: 5 }));
    cracks(P, [spine[1], [spine[1][0] - 30, spine[1][1] - 40], [spine[2][0] + 6, spine[2][1] + 14], [spine[2][0] - 34, spine[2][1] - 30], spine[3]], body);
    ember(P, hx - 22, hy - 22 + 6 * bow, 13);
  },
};
export function beast(P, o = {}) {
  const { kind = "kraken", x = 640, y = 600, s = 1, rise = 1, bow = 0, face = -1, t = 0 } = o;
  if (rise <= 0) return;
  // drawn facing left; face = 1 mirrors it. The part still under the ground is held flat at the foot
  placed(P, x, y, s, () => P.with((px, py) => [-px * face, Math.min(30, py + (1 - rise) * 340)], () => BEASTS[kind](P, t, bow)));
  placed(P, x, y, s, () => P.fill(sharp([[-190, 56], [-130, 14], [-86, 30], [-40, 2], [20, 26], [74, 0], [120, 30], [190, 56], [0, 74]]), { col: "#14070a", ink: INK, inkW: 3.4, rim: "#c01a24", rimW: 6, rimDir: [0, -1] }));
}
