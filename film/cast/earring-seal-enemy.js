// The demon of many hands: its body and face, the hands that split the trunks it comes through, and the two thrust at the lens.
import { mix } from "../painter.js";
import { oval, palm } from "./hero-kit.js";
import { hash } from "./seal-head.js";

import { INK, trunk } from "./earring-seal-kit.js";

const TONE = {
  far: { col: "#5a7f7a", col2: "#2a464c", rim: "#8cc4cc" },
  mid: { col: "#647a68", col2: "#1d2f30", rim: "#bfeadd" },
  near: { col: "#2e3d3a", col2: "#070c10", rim: "#d6fff2" },
};
const paint = (tone, x, y, r, o = {}) => ({ col: tone.col, col2: tone.col2, grad: [x - r * 0.5, y - r, x + r * 0.35, y + r * 0.7], hard: 0.62, jag: 9, tex: 0.34, ink: INK, inkW: Math.max(3, r * 0.055), rim: tone.rim, rimW: Math.max(5, r * 0.09), rimDir: [-0.55, -0.83], ...o });

// an open clutching hand: wrist at (x, y), reaching along ang, s its palm length; curl bends the fingers in
export function hand(P, x, y, ang, s, { tone = TONE.mid, curl = 0.4, flipped = 1, meat = false } = {}) {
  const c = Math.cos(ang), n = Math.sin(ang), at = (u, v, k) => [x + (u * c - v * n * flipped) * s, y + (u * n + v * c * flipped) * s, k];
  const digit = (u0, v0, a, len, w) => {
    const pts = [[u0, v0]]; let u = u0, v = v0, d = a;
    for (let j = 0; j < 3; j++) { u += Math.cos(d) * len * (0.42 - j * 0.07); v += Math.sin(d) * len * (0.42 - j * 0.07); pts.push([u, v]); d += curl * (0.55 + 0.2 * j); }
    const L = [], R = [], W = [1, 0.8, 0.86, 0.5];
    pts.forEach(([u1, v1], j) => { const p = pts[Math.max(0, j - 1)], q = pts[Math.min(3, j + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nu = -(q[1] - p[1]) / l, nv = (q[0] - p[0]) / l; L.push(at(u1 + nu * w * W[j], v1 + nv * w * W[j])); R.push(at(u1 - nu * w * W[j], v1 - nv * w * W[j])); });
    const [e, f] = [pts[3], pts[2]], l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, du = (e[0] - f[0]) / l, dv = (e[1] - f[1]) / l;
    const g = at(u0 + Math.cos(a) * len * 0.4, v0 + Math.sin(a) * len * 0.4);
    P.fill([...L, at(e[0] + du * w * 0.6, e[1] + dv * w * 0.6), ...R.reverse()], paint(tone, g[0], g[1], s * len * 0.6, { inkW: Math.max(3, s * 0.04) }));
    P.fill([at(e[0] - dv * w * 0.34, e[1] + du * w * 0.34), at(e[0] + du * w * 1.35 + dv * w * 0.35 * curl, e[1] + dv * w * 1.35 - du * w * 0.35 * curl, 1), at(e[0] + dv * w * 0.34, e[1] - du * w * 0.34)], { col: "#2a1a26", ink: INK, inkW: Math.max(2, s * 0.022), rim: "#8fa8b8", rimW: s * 0.03 });
    for (const j of [1]) { const [u1, v1] = pts[j], nu = -dv, nv = du; P.line([at(u1 - nu * w * 0.55, v1 - nv * w * 0.55), at(u1 + du * w * 0.2, v1 + dv * w * 0.2), at(u1 + nu * w * 0.5, v1 + nv * w * 0.5)], [0, Math.max(2, s * 0.022), 0], INK, { a1: 0.75 }); }
  };
  for (const [v, a, len, w] of [[-0.3, -0.52, 1.02, 0.14], [-0.1, -0.17, 1.2, 0.155], [0.12, 0.15, 1.16, 0.15], [0.31, 0.5, 0.92, 0.132]]) digit(0.62, v, a, len, w);
  const g = at(0.45, 0);
  P.fill([at(-0.04, -0.24), at(0.36, -0.42), at(0.72, -0.4), at(0.84, -0.14), at(0.86, 0.14), at(0.72, 0.42), at(0.34, 0.44), at(-0.04, 0.24)], paint(tone, g[0], g[1], s * 0.55));
  digit(0.24, 0.38, 1.05, 0.82, 0.17);
  if (meat) {
    for (const [u, v, r] of [[0.16, 0.24, 0.2], [0.2, -0.22, 0.17]]) { const m = at(u, v); P.fill(oval(m[0], m[1], r * s, r * s * 0.82, 14), paint(tone, m[0], m[1], r * s, { inkW: s * 0.018, rimW: s * 0.05 })); }
    for (const [v, w] of [[-0.29, 0.13], [-0.1, 0.145], [0.11, 0.14], [0.3, 0.12]]) {
      P.fill([at(0.52, v - w * 0.8), at(0.74, v - w), at(0.9, v), at(0.74, v + w), at(0.52, v + w * 0.8), at(0.62, v)], paint(tone, ...at(0.72, v).slice(0, 2), s * 0.16, { inkW: s * 0.022 }));
      P.line([at(0.7, v - w * 0.7), at(0.77, v), at(0.7, v + w * 0.7)], [0, s * 0.02, 0], INK, {});
    }
    P.line([at(0.02, 0.06), at(0.28, 0.12), at(0.5, 0.32)], [0, s * 0.03, 0], INK, {});
    P.line([at(0.3, -0.3), at(0.42, -0.04), at(0.52, 0.2)], [0, s * 0.024, 0], INK, {});
  }
  for (const v of [-0.14, 0.06, 0.24]) P.line([at(0.28, v * 0.5), at(0.55, v), at(0.72, v * 1.2)], [0, Math.max(2, s * 0.024), 0], INK, { a1: 0.6 });
}
export function arm(P, pts, w0, w1, s, o = {}) {
  const tone = o.tone ?? TONE.mid, n = pts.length, L = [], R = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = mix(w0, w1, i / (n - 1)); L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]); });
  const q = [...L, ...R.reverse()], m = pts[1];
  P.fill(q, paint(tone, m[0], m[1], Math.max(w0, w1) * 1.6));
  for (let i = 0; i < 4; i++) {
    const u = 0.2 + 0.2 * i, k = Math.min(n - 2, Math.floor(u * (n - 1))), f = u * (n - 1) - k, a = pts[k], b = pts[k + 1], x = mix(a[0], b[0], f), y = mix(a[1], b[1], f), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, w = mix(w0, w1, u);
    P.line([[x - ty * w, y + tx * w], [x - ty * w * 0.2 + tx * 14, y + tx * w * 0.2 + ty * 14], [x + ty * w * 0.4, y - tx * w * 0.4]], [3.4, 3, 0], INK, { clip: q, a1: 0.7 });
  }
  const e = pts[n - 1], d = pts[n - 2];
  hand(P, e[0], e[1], o.ang ?? Math.atan2(e[1] - d[1], e[0] - d[0]), s, { ...o, tone });
}

export function face(P, t) {
  const skull = [[640, 92], [736, 108], [802, 168], [818, 262], [798, 352], [744, 424], [640, 462], [536, 424], [482, 352], [462, 262], [478, 168], [544, 108]];
  P.fill(skull, paint(TONE.mid, 640, 270, 190, { col: "#96a67e", col2: "#24342e", grad: [590, 130, 680, 380], inkW: 7, rimW: 18 }));
  const on = { clip: skull };
  P.fill([[640, 80], [840, 80], [840, 480], [640, 480], [690, 380], [676, 250]], { ...on, col: "#0d1824", a1: 0.55 });
  for (let i = 0; i < 15; i++) { const u = i / 14, x = mix(500, 780, u), y = 150 - 56 * Math.sin(u * 3.14); P.line([[x, y], [x + (u - 0.5) * 90, y - 26 + 30 * hash(i)], [x + (u - 0.5) * 190 + 5 * Math.sin(t * 3 + i), y + 50 + 120 * hash(i + 5)]], [20 * hash(i + 2) + 9, 9, 0], "#0c0c18", {}); }
  for (const s of [-1, 1]) {
    for (const [a, w] of [[0, 7], [22, 5], [42, 3.6]]) P.line([[640 + s * 14, 200 - a], [640 + s * 62, 172 - a * 1.1], [640 + s * 128, 182 - a], [640 + s * 160, 214 - a]], [0, w, w, 0], INK, on);
    P.line([[640 + s * 140, 120], [640 + s * 122, 150], [640 + s * 144, 168], [640 + s * 134, 196]], [0, 4.6, 3, 0], "#3c2e52", on);
    P.line([[640 + s * 123, 148], [640 + s * 102, 160], [640 + s * 96, 180]], [3, 2.4, 0], "#3c2e52", on);
    P.fill([[640 + s * 20, 210], [640 + s * 60, 188], [640 + s * 128, 192], [640 + s * 160, 222], [640 + s * 136, 276], [640 + s * 70, 284], [640 + s * 30, 254]], { ...on, col: "#101420", a1: 0.85, soft: 5 });
    const eye = [[640 + s * 34, 244, 1], [640 + s * 66, 218], [640 + s * 108, 208], [640 + s * 144, 204, 1], [640 + s * 128, 244], [640 + s * 92, 262], [640 + s * 60, 260]];
    P.fill(eye, { col: "#fff06a", col2: "#e0760c", grad: [640 + s * 90, 210, 640 + s * 90, 262], hard: 0.3, ink: INK, inkW: 8 });
    P.line(eye.slice(0, 4).map(([x, y]) => [x, y]), [1, 3.4, 3.4, 1], "#b01c24", { clip: eye });
    P.fill(oval(640 + s * 90, 235, 22, 22), { clip: eye, col: "#ffb414", col2: "#a83808", grad: [640 + s * 90, 254, 640 + s * 90, 216], hard: 0.4, ink: "#3a0c06", inkW: 3.4 });
    P.fill(oval(640 + s * 90, 236, 4.6, 20), { clip: eye, col: "#14020a" });
    P.fill(oval(640 + s * 90 - 9, 226, 5, 4.4, 8), { clip: eye, col: [2, 1.9, 1.5] });
    P.fill(oval(640 + s * 90, 236, 90, 54), { col: [0.34, 0.2, 0.01], add: 1, soft: 46, wob: 0, a1: 0.85 + 0.15 * Math.sin(t * 7) });
    P.line([[640 + s * 36, 268], [640 + s * 88, 284], [640 + s * 150, 250]], [0, 5, 0], INK, on);
    P.line([[640 + s * 48, 288], [640 + s * 98, 302], [640 + s * 160, 268]], [0, 3.4, 0], INK, on);
  }
  P.line([[622, 262], [630, 292], [618, 306]], [3, 6, 1], INK, {}); P.line([[660, 264], [652, 292], [664, 306]], [2, 5, 1], INK, {});
  const lip = [[516, 318, 1], [566, 332], [640, 326], [714, 332], [766, 314, 1], [738, 372], [694, 410], [640, 420], [586, 410], [542, 374]];
  P.fill(lip, { col: "#2e0410", col2: "#7c0c20", grad: [640, 340, 640, 420], hard: 0.4, ink: INK, inkW: 8 });
  P.fill([[570, 402], [604, 374], [640, 384], [678, 372], [712, 402], [640, 430]], { clip: lip, col: "#d44452", col2: "#801830", grad: [610, 376, 690, 420], hard: 0.6, ink: INK, inkW: 3 });
  for (let i = 0; i < 15; i++) { const x = 524 + i * 16.6, y = 320 + 10 * Math.sin((i / 14) * 3.14), h = (i === 3 || i === 11 ? 52 : 24 + 8 * hash(i)); P.fill([[x - 9, y - 8, 1], [x + 9, y - 8, 1], [x + 1, y + h, 1]], { clip: lip, col: "#f6f0d8", col2: "#9a8c78", grad: [x, y, x + 3, y + h], ink: INK, inkW: 2.6 }); }
  for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = mix(548, 732, u), y = 376 + 40 * Math.sin(u * 3.14), h = i === 2 || i === 9 ? 44 : 20 + 7 * hash(i + 30); P.fill([[x - 8, y + 10, 1], [x + 8, y + 10, 1], [x, y - h, 1]], { clip: lip, col: "#efe6cc", col2: "#8a7c6c", grad: [x, y - h, x + 3, y], ink: INK, inkW: 2.4 }); }
  P.line([[500, 308], [516, 319], [524, 338]], [0, 6, 0], INK, {}); P.line([[780, 304], [766, 315], [760, 336]], [0, 6, 0], INK, {});
  P.line([[470, 250], [486, 210], [512, 150], [570, 108]], [0, 8, 7, 0], "#c8f4e0", on);
}

// the whole of it behind the grips: far arms, body, face and the arms wound about its neck
export function body(P, t) {
  const sway = (i) => 7 * Math.sin(t * 2.4 + i * 1.7), far = { tone: TONE.far };
  arm(P, [[500, 340], [360, 190], [330 + sway(1), 110]], 46, 24, 82, { ...far, curl: 0.5 });
  arm(P, [[780, 340], [920, 180], [940 + sway(2), 100]], 46, 24, 84, { ...far, curl: -0.45, flipped: -1 });
  arm(P, [[440, 450], [280, 390], [208 + sway(3), 290]], 52, 28, 88, { ...far, curl: 0.4 });
  arm(P, [[840, 450], [1010, 400], [1076 + sway(4), 300]], 52, 28, 90, { ...far, curl: -0.4, flipped: -1 });
  arm(P, [[560, 240], [520, 120], [560 + sway(5), 66]], 30, 18, 54, { ...far, ang: 0.1, curl: 0.7 });
  arm(P, [[720, 240], [770, 120], [722 + sway(6), 62]], 30, 18, 54, { ...far, ang: 3.0, curl: -0.7, flipped: -1 });
  P.fill([[640, 160], [860, 230], [990, 430], [1040, 800], [240, 800], [290, 430], [420, 230]], { col: "#40666a", col2: "#152a38", grad: [640, 220, 640, 700], hard: 0.4, tex: 0.3, ink: INK, inkW: 7, rim: "#5f94a0", rimW: 14, rimDir: [-0.5, -0.86] });
  P.with((x, y) => [640 + (x - 640) * 1.14, 210 + (y - 210) * 1.14, 1.14], () => face(P, t));
  arm(P, [[320, 720], [400, 580], [496, 556], [590 + sway(7), 540]], 60, 36, 66, { curl: 0.75, ang: -0.35 });
  arm(P, [[970, 700], [876, 580], [780, 568], [694 + sway(8), 558]], 60, 34, 64, { curl: -0.75, ang: 2.82, flipped: -1 });
  arm(P, [[320, 860], [236, 610], [290, 420], [356, 346], [404 + sway(9), 282]], 46, 26, 58, { curl: 0.7, ang: -1.0 });
  arm(P, [[960, 860], [1044, 610], [990, 420], [920, 342], [874 + sway(10), 276]], 46, 26, 58, { curl: -0.7, ang: -2.15, flipped: -1 });
  arm(P, [[380, 860], [500, 700], [640, 690], [756 + sway(11), 662]], 70, 42, 78, { curl: 0.6, ang: 0.0 });
  arm(P, [[900, 860], [800, 760], [640, 780], [520 + sway(12), 730]], 70, 42, 76, { curl: -0.6, ang: 3.2, flipped: -1 });
}
function splinters(P, x, y, n, seed, t) {
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * 6.2832, r = 36 + 130 * hash(i * 3 + seed) + 50 * ((t * 1.3 + hash(i)) % 1), px = x + r * Math.cos(a), py = y + r * Math.sin(a), k = 6 + 18 * hash(i * 7 + seed) ** 2, wood = i % 3 === 0;
    const at = (u, v) => [px + Math.cos(a) * u * k - Math.sin(a) * v * k, py + Math.sin(a) * u * k + Math.cos(a) * v * k, 1];
    P.fill(wood ? [at(-1.9, 0), at(0.2, -0.35), at(2.4, 0.1), at(-0.2, 0.4)] : [at(-0.6, 0), at(0, -0.6), at(0.8, 0.1), at(-0.1, 0.6)], { col: wood ? "#5a3c3a" : "#e6f2ff", ink: INK, inkW: wood ? 3 : 0 });
  }
}
// the trunks it comes through, one at each side, split where its hands close
export function grips(P, t) {
  for (const [x, x1, w, m, seed, hx, hy] of [[232, 160, 48, 1, 61, 282, 196], [1048, 1124, 50, -1, 33, 1000, 214]]) {
    trunk(P, x, 820, -90, w, x1 - x, "#3c2434", "#bcdcff", seed);
    const tx = hx - m * 76;
    arm(P, [[640 - m * 170, 500], [640 - m * 310, hy + 150], [hx, hy + 14]], 44, 28, 94, { curl: 1.05 * m, ang: m > 0 ? Math.PI + 0.1 : -0.1, flipped: m });
    for (let i = 0; i < 4; i++) P.line([[tx - 26 + 17 * i, hy - 72 - 20 * hash(i + seed)], [tx - 20 + 14 * i, hy - 36], [tx - 30 + 19 * i, hy - 4]], [0, 10, 0], "#e8b890", {});
    splinters(P, tx, hy, 26, seed, t);
  }
}
export function demon(F, t, { k = 0, cam } = {}) {
  F.cels((P) => { body(P, t); grips(P, t); }, cam ?? { x: 640, y: 350, zoom: 1 + 0.07 * k });
}
// an open palm thrust at the lens, wrist at (x, y), far larger than any other hand
function huge(P, x, y, rot, k, t) {
  const c = Math.cos(rot), s = Math.sin(rot);
  P.with((px, py) => { const u = -(px - 640) * k, v = (py - 640) * k; return [x + u * c - v * s, y + u * s + v * c, k]; }, () => {
    palm(P, { rim: "#d6fff2", sleeve: ["#2e3d3a", "#070c10"], paw: { col: "#4a5f58", col2: "#0d1a1e", ink: INK, inkW: 9, tex: 0.34, hard: 0.62 } });
    for (const [tx, ty, dx, dy] of [[752, 420, 0.08, -1], [694, 366, 0, -1], [624, 356, -0.2, -1], [552, 392, -0.42, -1], [506, 512, -0.6, -0.8]]) P.fill([[tx - 14 * -dy, ty - 14 * dx + 6], [tx + 62 * dx + 6, ty + 62 * dy + 3 * Math.sin(t * 7 + tx), 1], [tx + 14 * -dy, ty + 14 * dx + 6]], { col: "#2a1a26", ink: INK, inkW: 4, rim: "#8fa8b8", rimW: 7 });
    for (const [bx, by] of [[738, 492], [694, 456], [633, 448], [580, 468]]) P.line([[bx - 22, by + 6], [bx, by - 5], [bx + 22, by + 8]], [0, 7, 0], INK);
    for (const q of [[[590, 560], [640, 578], [702, 552]], [[604, 598], [646, 610], [694, 590]], [[566, 610], [590, 564], [624, 540]], [[650, 540], [668, 578], [660, 622]]]) P.line(q, [0, 6, 0], INK);
    P.line([[552, 590], [530, 556], [520, 536]], [0, 5, 0], INK);
  });
}
export function clutch(F, t, { k = 0, big = k } = {}) {
  F.cels((P) => {
    arm(P, [[-260, 900], [-100, 760], [44, 690 - 8 * Math.sin(t * 3)]], 126, 72, 186 * (1 + 0.14 * k), { tone: TONE.near, curl: 0.34, ang: -0.82, meat: true });
    huge(P, 1090 - 70 * big, 660 - 40 * big + 8 * Math.sin(t * 2.6), -0.3 - 0.06 * big, 0.9 + 0.85 * big, t);
  }, { x: 640, y: 360, zoom: 1 + 0.08 * k });
}
