// Shot 4, the enemy's face at the lens: eyes first in the dark, the trunks split in its hands, the palm lands on the glass, the mouth lunges.
// Light: the moon behind it and its own eyes. Shots 5 and 6 borrow the backlight, the eyes and the offscreen pass from here.
import { hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { flat, oval, palm } from "./hero-kit.js";
import { arm, body } from "./earring-seal-enemy.js";
import { INK, night, outline, POST, snow, tinted } from "./earring-seal-kit.js";

export function backlit(P, draw, k = 0.3, rim = "#c9ffe6", w = 17) {
  P.with((x, y) => [x, y - w * 0.22], () => outline(P, draw, rim, null, w, 1));
  draw(tinted(P, "#06111e", k));
}
// its eyes over everything, where face() has them after body()'s own enlargement; wide 0..1 shrinks the slits to points
export function eyes(P, t, { a = 1, wide = 0, look = 0 } = {}) {
  P.with((x, y) => [640 + (x - 640) * 1.14, 210 + (y - 210) * 1.14, 1.14], () => {
    for (const s of [-1, 1]) {
      const eye = [[34, 244, 1], [66, 218 - 10 * wide], [108, 208 - 12 * wide], [144, 204, 1], [128, 244 + 6 * wide], [92, 262 + 8 * wide], [60, 260 + 6 * wide]].map(([x, y, c]) => [640 + s * x, y, c]);
      P.fill(eye, { col: [1.25, 1.12, 0.42], col2: [1.15, 0.45, 0.02], grad: [640 + s * 90, 208, 640 + s * 90, 262], hard: 0.3, ink: INK, inkW: 8, a1: a });
      P.fill(oval(640 + s * 90, 235 + look, mix(19, 15, wide), mix(22, 21, wide)), { clip: eye, col: "#ffb414", col2: "#a02c06", grad: [640 + s * 90, 254, 640 + s * 90, 216], hard: 0.4, ink: "#3a0c06", inkW: 3, a1: a });
      P.fill(oval(640 + s * 90, 236 + look, mix(4.6, 2.2, wide), mix(19, 16, wide)), { clip: eye, col: "#14020a", a1: a });
      P.fill(oval(640 + s * 90 - 9, 225 + look * 0.5, 5, 4.4, 8), { clip: eye, col: [2.4, 2.3, 1.9], a1: a });
      P.fill(oval(640 + s * 92, 234, 105, 62), { col: [0.42, 0.24, 0.02], add: 1, soft: 58, wob: 0, a1: a * (0.85 + 0.15 * Math.sin(t * 9 + s)) });
      const x = 640 + s * 96;
      P.fill([[x - 150, 234, 1], [x, 231], [x + 150, 234, 1], [x, 237]], { col: [1.6, 1.0, 0.3], add: 1, soft: 2, wob: 0, a1: 0.45 * a });
    }
  });
}
// draw alone on black, copied to a texture of its own, for a shader to read. Call before the frame itself is painted
export function offscreen(F, key, draw, cam) {
  F[key] ??= F.g.target(F.paint.w, F.paint.h);
  F.g.clear(F.paint, [0, 0, 0, 1]);
  F.cels(draw, cam);
  F.g.draw(F.air.HK_COPY, F[key], { uTex: F.paint });
  return F[key];
}

function bark(P, x, hy, m, split, seed) {
  const w = 62, lift = 52 * split, tip = -m * 0.27 * split;
  const teeth = (up) => Array.from({ length: 9 }, (_, i) => [x - w + (i * w) / 4, hy + (i % 2 ? up * (20 + 60 * hash(seed + i)) * split : -up * 6), 1]);
  const half = (up) => {
    const far = up > 0 ? 830 : -130, q = [[x - w * (up > 0 ? 1.25 : 0.8), far, 1], ...teeth(up > 0 ? -1 : 1), [x + w * (up > 0 ? 1.25 : 0.8), far, 1]];
    P.fill(q, { col: "#3a2038", col2: "#0b0818", grad: [x + m * w, 300, x - m * w * 0.6, 300], hard: 0.5, tex: 0.5, jag: 10, ink: INK, inkW: 7, rim: "#d4f2ff", rimW: 17, rimDir: [m, -0.2] });
    for (let i = 0; i < 9; i++) {
      const u = x - w * 0.82 + i * w * 0.2, a = up > 0 ? hy + 40 + 90 * hash(seed + i) : -100, b = up > 0 ? 820 : hy - 50 - 110 * hash(seed + i);
      P.line([[u, a], [u + 9 * hash(seed + i + 1), mix(a, b, 0.4)], [u - 7, mix(a, b, 0.75)], [u + 4, b]], [0, 7 + 5 * hash(seed + i + 2), 5, 0], i % 3 ? "#07040e" : "#6d5a86", { clip: q, a1: i % 3 ? 0.9 : 0.6 });
    }
  };
  half(1);
  P.with((px, py) => { const u = px - x, v = py - hy, c = Math.cos(tip), s = Math.sin(tip); return [x + u * c - v * s - m * 46 * split, hy + u * s + v * c - lift]; }, () => half(-1));
  if (split > 0.02) for (let i = 0; i < 13; i++) {
    const u = x - w * 0.9 + i * w * 0.15, up = i % 2 ? -1 : 1, len = (24 + 74 * hash(seed + i + 20)) * split, y = up > 0 ? hy + 8 : hy - lift - 4;
    P.fill([[u - 9, y, 1], [u + (hash(seed + i) - 0.5) * 30, y - up * len, 1], [u + 9, y, 1]], { col: "#ffe6b8", col2: "#a8603c", grad: [u, y - up * len, u, y], hard: 0.4, ink: INK, inkW: 3.6 });
  }
}
function chips(P, x, y, age, seed) {
  if (age < 0 || age > 0.9) return;
  for (let i = 0; i < 30; i++) {
    const a = hash(i + seed) * 6.2832, v = 130 + 520 * hash(i * 3 + seed), d = v * outCubic(age * 1.5), px = x + d * Math.cos(a), py = y + d * Math.sin(a) * 0.7 + 320 * age * age, k = (7 + 24 * hash(i * 7 + seed) ** 2) * (1 - 0.5 * age), th = a + age * 8 * (hash(i + 1) - 0.5);
    const at = (u, w) => [px + Math.cos(th) * u * k - Math.sin(th) * w * k, py + Math.sin(th) * u * k + Math.cos(th) * w * k, 1];
    P.fill(i % 4 ? [at(-1.8, 0), at(0.2, -0.4), at(2.2, 0.1), at(-0.2, 0.45)] : [at(-0.6, 0), at(0, -0.6), at(0.8, 0.1), at(-0.1, 0.6)], { col: i % 4 ? (i % 3 ? "#e8b47c" : "#6a3c40") : "#eef8ff", ink: INK, inkW: i % 4 ? 3 : 0 });
  }
}
function grips(P, t) {
  for (const [x, m, seed, at] of [[226, 1, 61, 0.24], [1056, -1, 33, 0.5]]) {
    const hy = 404, split = outBack(ramp(at, at + 0.14, t)), hx = x + m * (52 - 20 * split), bx = x - m * 16 * split;
    bark(P, bx, hy - 40, m, split, seed);
    arm(tinted(P, "#06111e", 0.22), [[640 - m * 170, 520], [640 - m * 300, hy + 170], [hx, hy + 18]], 48, 30, 112, { curl: m * (0.75 + 0.35 * smooth(0, at, t)), ang: m > 0 ? Math.PI + 0.12 : -0.12, flipped: m });
    chips(P, bx - m * 20, hy - 60, t - at, seed);
  }
}
function slap(P, x, y, rot, k, t) {
  const c = Math.cos(rot), s = Math.sin(rot);
  P.with((px, py) => { const u = -(px - 640) * k, v = (py - 640) * k; return [x + u * c - v * s, y + u * s + v * c, k]; }, () => {
    palm(P, { rim: "#d6fff2", sleeve: ["#2e3d3a", "#070c10"], paw: { col: "#506a60", col2: "#0b161c", ink: INK, inkW: 9, tex: 0.34, hard: 0.62 } });
    for (const [tx, ty, dx, dy] of [[752, 420, 0.08, -1], [694, 366, 0, -1], [624, 356, -0.2, -1], [552, 392, -0.42, -1], [506, 512, -0.6, -0.8]]) P.fill([[tx - 14 * -dy, ty - 14 * dx + 6], [tx + 62 * dx + 6, ty + 62 * dy + 3 * Math.sin(t * 7 + tx), 1], [tx + 14 * -dy, ty + 14 * dx + 6]], { col: "#2a1a26", ink: INK, inkW: 4, rim: "#d6fff2", rimW: 7 });
    for (const [bx, by] of [[738, 492], [694, 456], [633, 448], [580, 468]]) P.line([[bx - 22, by + 6], [bx, by - 5], [bx + 22, by + 8]], [0, 7, 0], INK);
    for (const q of [[[590, 560], [640, 578], [702, 552]], [[604, 598], [646, 610], [694, 590]], [[566, 610], [590, 564], [624, 540]], [[650, 540], [668, 578], [660, 622]]]) P.line(q, [0, 6, 0], INK);
  });
}
const palmAt = (t) => {
  const cock = outCubic(ramp(0.52, 0.78, t)), go = inCubic(ramp(0.8, 0.92, t)), off = inCubic(ramp(1.14, 1.4, t)), ring = t > 0.92 ? Math.exp(-(t - 0.92) * 14) * Math.sin((t - 0.92) * 60) : 0;
  return { x: mix(mix(1520, 1196, cock), 1064, go) + 470 * off, y: mix(mix(980, 830, cock), 668, go) + 130 * off, rot: mix(mix(-0.2, -0.85, cock), -0.26, go) - 0.3 * off, k: mix(mix(0.55, 0.68, cock), 1.78, go) * (1 + 0.035 * ring) + 0.5 * off };
};
function shock(P, a) {
  if (a < 0 || a > 0.22) return;
  const out = outCubic(a / 0.14), fade = 1 - smooth(0.08, 0.22, a);
  for (let i = 0; i < 22; i++) {
    const th = (i / 22) * 6.2832 + hash(i) * 0.25, c = Math.cos(th), s = Math.sin(th), r = 250 + 130 * out + 60 * hash(i + 2), len = (70 + 260 * hash(i + 7) ** 2) * out, w = (4 + 13 * hash(i + 4) ** 2) * fade;
    const at = (u, v) => [1040 + c * u * 1.05 - s * v, 430 + s * u + c * v, 1];
    P.fill([at(r, 0), at(r + len * 0.3, w), at(r + len, 0), at(r + len * 0.3, -w)], { col: [1.5, 1.85, 1.8], wob: 0, a1: fade });
  }
}

export function shot4(F, t) {
  const dark = 1 - smooth(0.14, 0.62, t), lunge = inCubic(ramp(1.12, 1.4, t));
  const step = 0.035 * outBack(ramp(0.26, 0.4, t)) + 0.045 * outBack(ramp(0.5, 0.64, t)), z = 0.9 + 0.07 * smooth(0, 1.1, t) + step + 0.82 * lunge;
  const cam = { x: 640, y: mix(342, 352, lunge), zoom: z };
  night(F, t, [640, 286, 318], { gap: [330, 950] });
  F.cels((P) => {
    for (let i = 0; i < 11; i++) { const a = -0.25 + i * 0.36 + 0.05 * Math.sin(t * 1.4 + i), w = 0.03 + 0.04 * hash(i); P.fill([[640, 280, 1], [640 + 1100 * Math.cos(a - w), 280 - 1100 * Math.sin(a - w), 1], [640 + 1100 * Math.cos(a + w), 280 - 1100 * Math.sin(a + w), 1]], { col: [0.03, 0.075, 0.11], add: 1, soft: 30, wob: 0 }); }
  });
  F.cels((P) => {
    backlit(P, (D) => body(D, t), 0.12 + 0.82 * dark, dark > 0.5 ? "#8fd8d0" : "#c9ffe6", 19);
    P.fill([[-80, 640], [240, 540], [640, 600], [1040, 530], [1360, 640], [1360, 800], [-80, 800]], { col: "#030813", a1: 0.72, soft: 90, wob: 0 });
    eyes(P, t, { a: 0.55 + 0.45 * Math.max(dark, lunge) });
    for (let i = 0; i < 12; i++) { const u = (t * 0.9 + i / 12) % 1, s = i % 2 ? 1 : -1; P.fill(oval(640 + s * (20 + 190 * u) + 10 * Math.sin(i * 4 + t * 5), 400 + 90 * u, 14 + 46 * u, 9 + 28 * u), { col: "#a8d8dc", soft: 14 + 36 * u, a1: 0.42 * (1 - u) * smooth(0.2, 0.6, t), wob: 0 }); }
    grips(P, t);
  }, cam);
  snow(F, t, { seed: 11, near: 4 });
  const claw = outBack(ramp(0.3, 0.7, t)), p = palmAt(t);
  F.cels((P) => {
    arm(tinted(P, "#04080f", 0.34), [[-340 - 200 * lunge, 1060], [-190 - 260 * lunge, 900], [mix(-120, -30, claw) - 320 * lunge, mix(960, 800, claw) - 8 * Math.sin(t * 3)]], 126, 72, 156, { curl: 0.34, ang: -0.82, meat: true });
    if (t > 0.8 && t < 0.99) for (let i = 3; i > 0; i--) { const q = palmAt(t - i * 0.028); slap(flat(P, "#5a8a82", { a1: 0.36 - 0.08 * i }), q.x, q.y, q.rot, q.k, t); }
    if (t > 0.52) slap(P, p.x, p.y, p.rot, p.k, t);
  });
  F.cels((P) => shock(P, t - 0.92));
  const hit = Math.max(0, 1 - Math.abs(t - 0.93) * 11);
  return { ...POST, bloom: 0.55, vig: 0.54, sat: 1.12, zoomBlur: 0.11 * lunge + 0.07 * hit, zoomAt: lunge > 0 ? [0.5, 0.46] : [0.81, 0.4] };
}
