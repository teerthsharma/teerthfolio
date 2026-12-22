// The Gravewarden's dead: petrified sea-horrors standing as their own gravestones, the army of shadow that climbs out of
// them, and the small planet that carries them all. Every foot is at (x, y); s = 1 is about 260 px tall.
import { mix } from "../painter.js";
import { BLOOD, BONE, INK, RIM, headstone, placed } from "./gravewarden.js";
import { hash } from "./seal-head.js";

const STONE = { base: "#4c3b38", low: "#22161a", lit: "#8b7466", deep: "#120a0d" };
const sharp = (pts) => pts.map(([x, y]) => [x, y, 1]);
const oval = (x, y, rx, ry, n = 10) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const stone = (rim) => ({ col: STONE.base, col2: STONE.low, hard: 0.7, jag: 14, ink: INK, inkW: 3.4, tex: 0.6, rim, rimW: 6, rimDir: [-0.6, -0.8] });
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
  const { x = 640, y = 600, s = 1, kind = 0, seed = 0, lit = 0, t = 0, rim = RIM, flip = 1, ang = 0 } = o, glow = lit * (0.75 + 0.25 * Math.sin(t * 5 + seed));
  placed(P, x, y, s, () => P.with((px, py) => [px * flip, py], () => {
    if (kind % KINDS === 0) {
      for (const [i, [rx, a, b, len, w]] of [[-46, -1.9, -3.4, 250, 58], [54, -1.2, 3.8, 210, 50], [4, -1.62, 2.6, 310, 76], [-92, -2.4, 2.4, 150, 34], [98, -0.75, -3, 140, 32]].entries()) {
        const c = curl([rx, 26], a + 0.2 * (hash(seed + i) - 0.5), b, len, w);
        P.fill(c.q, stone(rim));
        P.line(c.C.slice(0, 8).map((p, k) => [mix(p[0], c.R[k][0], 0.55), mix(p[1], c.R[k][1], 0.55)]), [w * 0.14, w * 0.2, 0], STONE.lit, { clip: c.q });
        for (let k = 1; k < 8; k++) { const px = mix(c.C[k][0], c.L[k][0], 0.5), py = mix(c.C[k][1], c.L[k][1], 0.5), r = (w / 9) * (1 - k / 10); P.fill(oval(px, py, r, r, 8), { clip: c.q, col: STONE.deep, ink: STONE.lit, inkW: 1.6 }); }
        if (i === 2) seam(P, [c.C[1], c.L[3], c.C[5], c.R[6]], glow, { clip: c.q });
      }
    } else if (kind % KINDS === 1) {
      // in profile, rearing: a long jaw full of needles, a row of sockets, horns broken back
      for (const [rx, ry, a, b, len, w] of [[-70, -150, -2.5, -1.9, 170, 40], [-30, -196, -2.2, -1.6, 190, 46], [10, -222, -1.9, -1.2, 130, 32]]) P.fill(curl([rx, ry], a, b, len, w).q, stone(rim));
      const neck = [[-80, 44, 1], [-96, -60], [-108, -138], [-60, -190], [10, -160], [-6, -90], [34, -30], [70, 44, 1]];
      P.fill(neck, stone(rim));
      for (let i = 0; i < 4; i++) P.line([[-90 + i * 6, -100 + i * 34], [-40 + i * 8, -86 + i * 34], [6 + i * 9, -96 + i * 32]], [0, 5, 0], STONE.deep, { clip: neck });
      const upper = sharp([[-108, -138], [-78, -208], [-10, -242], [62, -248], [132, -286], [186, -316], [162, -270], [148, -232], [128, -240], [118, -204], [104, -224], [90, -186], [76, -210], [58, -170], [46, -196], [24, -158], [14, -176], [-24, -138], [-70, -128]]);
      const lower = sharp([[-70, -128], [-24, -138], [-8, -110], [8, -132], [22, -100], [42, -128], [54, -98], [76, -130], [86, -104], [108, -142], [116, -118], [146, -166], [172, -148], [118, -92], [40, -66], [-44, -84]]);
      for (const q of [upper, lower]) P.fill(q, stone(rim));
      P.line([[-96, -150], [-64, -204], [4, -232], [70, -238], [150, -290]], [2, 9, 7, 6, 1], STONE.lit, { clip: upper });
      for (const [ex, ey, r] of [[-56, -178, 17], [-14, -204, 13], [24, -218, 9], [52, -228, 6]]) {
        P.fill(oval(ex, ey, r, r * 0.8), { col: STONE.deep, ink: INK, inkW: 3 });
        if (glow > 0) { P.fill(oval(ex, ey, r * 1.6, r * 1.4), { col: [0.55, 0.02, 0.02], add: 1, soft: r, a1: glow, wob: 0 }); P.fill(oval(ex, ey, r * 0.24, r * 0.55), { col: BLOOD.hot, a1: glow, wob: 0 }); }
      }
      seam(P, [[20, -242], [-2, -206], [-30, -180], [-26, -148]], glow, { clip: upper });
    } else {
      const spine = curl([-130, 30], -1.75, 2.9, 420, 46, 12);
      for (let i = 2; i < 11; i++) {
        const p = spine.C[i], k = 1 - Math.abs(i - 6) / 8;
        const rib = curl(p, 1.45 - 0.09 * i, 1.5, 70 + 190 * k * k, 10 + 18 * k);
        P.fill(rib.q, { ...stone(rim), col: STONE.lit, col2: STONE.base, inkW: 2.6 });
      }
      P.fill(spine.q, stone(rim));
      for (let i = 1; i < 11; i++) { const p = spine.C[i]; P.fill(sharp([[p[0] - 11, p[1] - 9], [p[0] + 3, p[1] - 30 + i], [p[0] + 14, p[1] - 6]]), stone(rim)); P.fill(oval(p[0], p[1], 9, 9, 8), { col: STONE.lit, ink: INK, inkW: 2 }); }
      seam(P, [spine.C[1], spine.L[4], spine.C[6], spine.R[9]], glow, { clip: spine.q });
    }
    // the mound it stands in
    const mound = [[-170, 46, 1], [-118, 6], [-56, 18], [8, -2], [70, 16], [126, 2], [176, 46, 1]];
    P.fill(mound, { col: "#1c1013", col2: "#08030a", grad: [0, 0, 0, 46], ink: INK, inkW: 3, tex: 0.5 });
  }), ang);
}

// a soul of failed effort standing up out of its grave: a black shroud under a bone mask. rise 0..1 from the ground, bow 0..1
// toward `face` (1 right, -1 left), drain 0..1 pulls it, head first, into the point pour = [x, y] (sheet px)
export function shade(P, o = {}) {
  const { x = 640, y = 600, s = 1, seed = 0, rise = 1, bow = 0, face = 1, t = 0, drain = 0, pour = [640, 360] } = o;
  if (rise <= 0 || drain >= 1) return;
  const H = 260, hip = -92;
  const warp = (px, py) => {
    const up = Math.min(1, -py / H);
    let X = px + 9 * up * Math.sin(t * 4 + py * 0.045 + seed), Y = py * rise;
    const hy = hip * rise, a = bow * 0.8 * Math.min(1, Math.max(0, (hy - Y) / 70)); // bend above the hips
    const dy = Y - hy, c = Math.cos(a), sn = Math.sin(a);
    X = X * c - dy * sn * face; Y = hy + dy * c + px * sn * face * 0.3;
    let sx = x + X * s, sy = y + Y * s;
    if (drain > 0) { const k = Math.min(1, Math.max(0, drain * 2 - (1 - up))) ** 2; sx = mix(sx, pour[0], k); sy = mix(sy, pour[1], k) - Math.sin(k * 3.14) * 90 * (0.5 + hash(seed)); }
    return [sx, sy, s];
  };
  P.with(warp, () => {
    const horns = seed % 3, w = 1 + 0.3 * (hash(seed + 2) - 0.5);
    const tips = horns === 0 ? [[[-16, -214], -2.2, 2.2, 90], [[16, -214], -0.94, -2.2, 90]] : horns === 1 ? [[[-20, -206], -2.7, 1.8, 76], [[0, -226], -1.57, 1.2, 84], [[20, -206], -0.44, -1.8, 76]] : [[[-18, -200], -2.9, -2.4, 100], [[-6, -222], -2.1, -1.6, 72], [[16, -214], -0.8, 2.2, 96]];
    for (const [r, a, b, len] of tips) P.fill(curl(r, a + 0.15 * Math.sin(t * 3 + seed + a), b, len, 17, 6).q, { col: "#0c0407", rim: "#ff3a34", rimW: 4, rimDir: [0, -1], wob: 2 });
    // the shroud: high narrow shoulders, a pinched waist, rags on the ground
    const body = sharp([[-74, 16], [-42, -18], [-48, -52], [-22, -104], [-36, -138], [-72, -166], [-42, -178], [-16, -172], [0, -164], [16, -172], [42, -178], [72, -166], [36, -138], [22, -104], [50, -54], [42, -20], [76, 16], [34, -4], [20, 20], [-4, -10], [-30, 22], [-40, -2]]).map(([px, py, k]) => [px * w, py, k]);
    P.fill(body, { col: "#170a0f", col2: "#040102", grad: [0, -180, 0, -30], ink: INK, inkW: 3, rim: "#ff3a34", rimW: 9, rimDir: [-face * 0.8, -0.6], wob: 3, step: 9 });
    for (const m of [-1, 1]) {
      const a = [m * 58 * w, -166], e = [m * 92, -104 + 8 * Math.sin(t * 3 + seed + m)], h = [m * 66, -46];
      P.line([a, e, h], [24, 13, 8], "#100609", { wob: 3 });
      P.line([a, e, h], [3, 3, 1], "#b81a22", { a1: 0.8 });
      for (const k of [-1, 0, 1]) P.line([h, [h[0] + m * 8 + k * 12, h[1] + 16], [h[0] + m * 4 + k * 17, h[1] + 36]], [8, 4.4, 0], "#d9cbb0", { ink: INK });
    }
    // the mask
    const mask = [[0, -232], [23, -222], [27, -198], [17, -178], [7, -166, 1], [0, -158, 1], [-7, -166, 1], [-17, -178], [-27, -198], [-23, -222]];
    P.fill(mask, { col: BONE.base, col2: BONE.dark, grad: [-face * 16, -214, face * 20, -188], hard: 0.9, ink: INK, inkW: 3, rim: "#ff3a34", rimW: 3, rimDir: [-face, -0.4] });
    P.line([[5, -230], [-1, -214], [5, -204]], [3, 2, 0], INK, { clip: mask });
    for (const m of [-1, 1]) {
      const eye = sharp([[m * 3, -196], [m * 22, -210], [m * 20, -196], [m * 10, -190]]);
      P.fill(eye, { col: "#120204", ink: INK, inkW: 2 });
      P.fill(oval(m * 12, -198, 5, 4, 7), { col: [3, 0.45, 0.25], wob: 0 });
      P.fill(oval(m * 12, -198, 20, 14, 8), { col: [0.5, 0.012, 0.02], add: 1, soft: 13, wob: 0 });
    }
    for (let i = -2; i <= 2; i++) P.line([[i * 5.5, -180], [i * 4.4, -168]], [2.6, 1], INK, { clip: mask });
  });
}

// the dead little world: rock of radius r at (x, y), graves and horrors standing out from its rim
export function planet(P, o = {}) {
  const { x = 640, y = 520, r = 190, t = 0, lit = 0, rim = RIM, rot = 0 } = o;
  const ball = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 6.283, k = 1 + 0.035 * (hash(i + 5) - 0.5) * 2; return [x + r * k * Math.cos(a + rot), y + r * k * Math.sin(a + rot), i % 5 === 0 ? 1 : 0]; });
  const stand = (a, sink) => [x + Math.cos(a) * r * sink, y + Math.sin(a) * r * sink];
  for (let i = 0; i < 7; i++) { // the horrors, round the whole limb
    const a = rot + (i / 7) * 6.283 - 1.1 + 0.35 * (hash(i + 3) - 0.5), [px, py] = stand(a, 0.965);
    horror(P, { x: px, y: py, s: (r / 190) * [0.5, 0.26, 0.36, 0.2, 0.44, 0.24, 0.3][i], kind: i + 1, seed: i, lit, t, rim, flip: i % 2 ? -1 : 1, ang: a + 1.5708 });
  }
  P.fill(ball, { col: "#321a1c", col2: "#0b0406", grad: [x + r * 0.5, y - r * 0.6, x - r * 0.2, y + r * 0.25], hard: 0.9, jag: r * 0.12, ink: INK, inkW: 4, tex: 0.7, rim, rimW: r * 0.055, rimDir: o.light ?? [0.6, -0.8] });
  const on = { clip: ball };
  for (let i = 0; i < 18; i++) {
    const a = hash(i + 21) * 6.283 + rot, d = r * Math.sqrt(hash(i + 31)) * 0.9, c = r * (0.03 + 0.13 * hash(i + 41) ** 2), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
    P.fill(oval(cx, cy, c, c * 0.6), { ...on, col: "#12070a", ink: "#6a3a34", inkW: 1.6 });
  }
  // the graveyard over its face: stones and crosses, thinning toward the limb
  const graves = Array.from({ length: 58 }, (_, i) => { const a = i * 2.39996 + rot, d = Math.sqrt((i + 0.5) / 60) * 0.92; return [x + r * d * Math.cos(a) + r * 0.05 * (hash(i + 51) - 0.5), y + r * d * Math.sin(a) + r * 0.05 * (hash(i + 61) - 0.5), r * (0.05 + 0.085 * hash(i + 71) ** 2) * (1 - 0.35 * d), i]; }).sort((a, b) => a[1] - b[1]);
  for (const [gx, gy, h, id] of graves) {
    const lean = (hash(id + 91) - 0.5) * 0.5, q = (u, v, c) => [gx + u * h - v * h * lean, gy + v * h + u * h * lean * 0.5, c];
    const st = { ...on, col: BONE.low, col2: BONE.dark, grad: [gx + h * 0.2, gy - h, gx - h * 0.2, gy], hard: 0.9, ink: INK, inkW: 1.8, wob: 0.3 };
    P.fill([q(-0.55, 0.06), q(0.6, -0.02), q(0.9, 0.2), q(-0.3, 0.3)], { ...on, col: "#070203", wob: 0.3 });
    if (id % 4 === 0) { P.line([q(0, 0), q(0, -1.25)], [h * 0.22, h * 0.2], BONE.low, { ink: INK }); P.line([q(-0.4, -0.85), q(0.4, -0.85)], [h * 0.2, h * 0.2], BONE.low, { ink: INK }); } else P.fill([q(-0.4, 0, 1), q(-0.4, -0.66), q(0, -1), q(0.4, -0.66), q(0.4, 0, 1)], st);
    if (lit > hash(id + 81) + 0.15) { P.line([q(0, -0.74), q(0, -0.2)], [1.6, 2.2], BLOOD.hot, { wob: 0.3 }); P.fill(oval(gx, gy - h * 0.5, h * 0.6, h * 0.7, 8), { col: [0.42, 0.014, 0.014], add: 1, soft: h * 0.55, wob: 0 }); }
  }
  for (let i = 0; i < 16; i++) { // headstones on the limb, between the horrors
    const a = rot + (i / 16) * 6.283 + 0.11 + 0.1 * hash(i + 91), [px, py] = stand(a, 0.99), k = (r / 190) * (0.6 + 0.6 * hash(i + 93));
    placed(P, px, py, k * 0.3, () => headstone(P, { w: 56, h: 100, top: i % 4 ? "arch" : "broken", seed: i, glow: lit * 1.5, t, tone: 1, rim }), a + 1.5708);
  }
}
