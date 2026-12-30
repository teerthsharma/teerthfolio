// Shot 3, 2.2 s. SIZE: the serpent's head, close. It slides along the near shelf and takes the bright glasses, one snap each, and passes the
// dead grey ones by. Then its eye, huge, with the last light in it going out. Light: cold silver, a step darker with every glass.
import * as K from "./sealburdor-kit.js";
import { headSerpent, innards, tongue, wisps } from "./sealburdor-enemy.js";
import { flat, motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { burst, hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const BITES = [0.46, 0.9, 1.3], EYE = 1.56;
const BRIGHT = [860, 540, 215], GREY = [1035, 700, 375, 60], SHELF = 660, JS = 1.5, TOP = SHELF - 112 * JS;
const oval = (x, y, rx, ry = rx, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);

// key: time, head x and y, its nod (up is positive), how far the jaws stand open
const at = (i, dx, dy) => [BRIGHT[i] + 262 + dx, 338 + dy];
const KEYS = [[0, 1700, 250, 0.02, 0.6], [0.24, ...at(0, 60, -10), 0, 0.7]];
BITES.forEach((b, i) => KEYS.push([b - 0.09, ...at(i, 100, -68), 0.19, 1.3], [b, ...at(i, -30, 44), -0.13, 1.15], [b + 0.07, ...at(i, -14, 32), -0.07, 0.3], [b + 0.19, ...at(i, 30, 0), 0.02, 0.45]));
KEYS.push([2.2, ...at(2, -60, -20), 0.04, 0.6]);
function pose(t) {
  const i = Math.max(0, KEYS.findLastIndex((k) => k[0] <= t)), a = KEYS[i], b = KEYS[Math.min(KEYS.length - 1, i + 1)];
  let u = ramp(a[0], b[0], t);
  u = BITES.includes(b[0]) ? u * u * u : u * u * (3 - 2 * u);
  return { x: mix(a[1], b[1], u), y: mix(a[2], b[2], u), rot: mix(a[3], b[3], u), gape: mix(a[4], b[4], u), s: 0.9 };
}
const rig = ({ x, y, rot, s }) => (u, v) => { const c = Math.cos(rot), n = Math.sin(rot), a = u - 150; return [x + s * (150 + a * c - v * n), y + s * (a * n + v * c), s]; };
const gone = (i, t) => smooth(BITES[i] - 0.02, BITES[i] + 0.14, t);

function stream(P, from, to, k, t, i) {
  for (let j = 0; j < 4; j++) {
    const q = Array.from({ length: 20 }, (_, n) => { const u = n / 19, w = Math.sin(3.14 * u); return [mix(from[0], to[0], u) + 34 * w * Math.sin(u * (9 + j * 3) - t * 22 + j * 2), mix(from[1], to[1], u) + 20 * w * Math.cos(u * 11 - t * 18 + j) - 34 * w]; });
    P.line(q, [2, (j ? 9 : 26) * k, 4 * k], [0.2, 0.5, 1.4], { add: 1, soft: j ? 8 : 20, wob: 0 });
    P.line(q, [1, (j ? 3.6 : 11) * k, 2 * k], [1.9, 2.4, 3], { wob: 0 });
  }
  for (let j = 0; j < 14; j++) { const u = (hash(j + i * 20) + t * 3) % 1; P.fill(oval(mix(from[0], to[0], u * u) + 90 * (hash(j + 3) - 0.5) * (1 - u), mix(from[1], to[1], u) + 90 * (hash(j + 7) - 0.5) * (1 - u), (2 + 4 * hash(j)) * (1 - 0.6 * u)), { col: [1.8, 2.2, 2.9], wob: 0 }); }
}

function feed(F, t) {
  const eaten = BITES.reduce((n, _, i) => n + gone(i, t), 0), p = pose(t), R = rig(p);
  const jolt = BITES.reduce((v, b, i) => (t >= b ? v + 15 * Math.exp(-(t - b) * 16) * (i % 2 ? 1 : -1) : v), 0);
  const cam = { x: mix(700, 590, smooth(0.1, 1.5, t)) + jolt * 0.4, y: 362 + jolt, zoom: 1.03 + 0.07 * smooth(0, 1.5, t), roll: -0.035 };
  K.library(F, t, { ...cam, x: mix(300, 480, t / 1.6), pool: [200, 560], edge: mix(1380, 180, smooth(0.2, 1.5, t)), warm: 0.5 - 0.13 * eaten, dim: 1.12 - 0.19 * eaten });
  F.sky("SB_SERPENT", { t, b: [p.x, p.y, p.s, 0], a: "#000000", blend: "over", ...cam });
  F.cels((P) => {
    for (const b of BITES) if (t > b - 0.07 && t < b + 0.03) for (const [d, a] of [[0.05, 0.2], [0.028, 0.36]]) { const q = pose(t - d); P.with(rig(q), () => headSerpent(flat(P, "#2a2470", { a1: a }), t, q.gape)); }
    P.with(R, () => {
      innards(P, t);
      headSerpent(P, t, p.gape);
      if (t < 0.34) tongue(P, t * 2);
      P.fill(oval(-170, 120, 150, 90), { col: [0.08, 0.18, 0.5], add: 1, soft: 100, a1: 1 - 0.25 * eaten, wob: 0 });
      for (const b of BITES) {
        const u = ramp(b + 0.04, b + 0.5, t);
        if (u <= 0 || u >= 1) continue;
        const path = [[-200, 90], [-20, 60], [130, 10], [300, -70], [480, -40], [580, 110]], n = Math.min(4, Math.floor(u * 5)), f = u * 5 - n, x = mix(path[n][0], path[n + 1][0], f), y = mix(path[n][1], path[n + 1][1], f);
        P.fill(oval(x, y, 92), { col: [0.3, 0.6, 1.4], add: 1, soft: 76, a1: 1 - u * u, wob: 0 });
        P.fill(oval(x, y, 26, 20), { col: [1.7, 2.2, 3], soft: 18, a1: 1 - u, wob: 0 });
      }
    });
  }, cam);
  wisps(F, t, p, cam);
  F.cels((P) => {
    K.shelf(P, SHELF, -120, 1400);
    GREY.forEach((x, i) => { const g = JS * (0.86 + 0.08 * hash(i)); K.jar(P, x, SHELF, g, 0, t, { i }); P.fill(oval(x, SHELF - 46 * g, 48 * g, 52 * g), { col: "#0c0b12", a1: 0.5, soft: 8 }); });
    BRIGHT.forEach((x, i) => {
      const k = gone(i, t), b = BITES[i], wobble = t > b ? 7 * Math.sin((t - b) * 50) * Math.exp(-(t - b) * 12) : 0, hop = 24 * Math.sin(3.14 * ramp(b - 0.02, b + 0.18, t));
      P.fill(oval(x, SHELF + 6, 96, 16), { col: [0.07, 0.18, 0.5], add: 1, soft: 46, a1: 1 - k, wob: 0 });
      K.jar(P, x + wobble, SHELF - hop, JS, 1 - k, t, { i: i + 1 });
      if (k > 0.5) P.fill(oval(x, SHELF - hop - 46 * JS, 48 * JS, 52 * JS), { col: "#0c0b12", a1: 0.45 * (k - 0.5) * 2, soft: 8 });
      if (k > 0.5) P.line(Array.from({ length: 9 }, (_, j) => [x + 16 * Math.sin(j * 1.3 - t * 7) * (j / 8), TOP - 6 - j * 13 * ramp(b + 0.08, b + 0.4, t)]), [9, 6, 0], "#3a3452", { a1: 0.75 * (1 - ramp(b + 0.25, b + 0.7, t)), soft: 7 });
    });
    BITES.forEach((b, i) => {
      const k = smooth(b - 0.05, b, t) * (1 - smooth(b + 0.1, b + 0.22, t)), from = [BRIGHT[i], TOP], m = rig(pose(t))(-205, 105);
      if (k > 0.01) stream(P, from, [m[0], m[1]], k, t, i);
      const age = t - b;
      if (age >= 0 && age < 0.17) {
        const g = 1 - age / 0.17;
        P.fill(oval(...from, 130), { col: [0.18, 0.4, 1], add: 1, soft: 120, a1: g, wob: 0 });
        for (const [a, L] of [[0, 220], [1.571, 140], [0.55, 80], [-0.55, 80]]) { const c = Math.cos(a) * L * g, s = Math.sin(a) * L * g; P.line([[from[0] - c, from[1] - s], from, [from[0] + c, from[1] + s]], [0, 13 * g, 0], [2.4, 2.7, 3.1], { wob: 0 }); }
      }
      burst(P, age, ...from, 14, 340, [1.6, 2.1, 2.9], i * 17);
    });
  }, cam);
  motes(F, t, K.COLD, 30, cam);
  F.cels((P) => P.fill([[1400, -120], [mix(1400, 1010, smooth(0.3, 1.5, t)), -120], [mix(1400, 1190, smooth(0.3, 1.5, t)), 300], [mix(1400, 1110, smooth(0.3, 1.5, t)), 840], [1400, 840]], { col: "#03020a", a1: 0.8, soft: 130, wob: 30 }));
  F.cels((P) => K.candle(P, 66, 700, 1.9, [520, 480], t, { blur: 10, i: 3 }));
  return { ...K.LOOK, bloom: 0.42, knee: 1.05, zoomBlur: 0.09 * (1 - smooth(0.05, 0.35, t)) + BITES.reduce((v, b) => (t >= b ? v + 0.04 * Math.exp(-(t - b) * 18) : v), 0), tint: [0.93, 0.98, 1.1], vig: 0.4 + 0.07 * eaten };
}

const RIM = [[-150, -66, 1], [-106, -98], [-40, -108], [20, -92, 1], [-30, -64], [-96, -56]];
function stare(F, t) {
  const a = t - EYE, Z = 5.3 + 0.9 * outCubic(a / 0.64), out = smooth(0.2, 0.46, a);
  const eye = (u, v) => [640 + Z * (u + 66), 345 + Z * (v + 81), Z];
  F.sky("SB_SERPENT", { t, b: [1180, 760, 3, 0], a: "#000000", blend: "over" });
  F.cels((P) => P.with(eye, () => {
    headSerpent(P, t, 0.4);
    const clip = { clip: RIM };
    const cheek = [[-270, -66, 1], [-150, -62], [-96, -53], [-30, -60], [26, -92], [130, -112, 1], [130, 60, 1], [-270, 60, 1]];
    P.fill(cheek, { col: "#1c1438", col2: "#05040b", grad: [-66, -58, -90, 0], wob: 0 });
    P.line([[-150, -59], [-96, -50], [-30, -57], [26, -89]], [0, 2.6, 2.2, 0], "#3f7a46", { a1: 0.8, wob: 0 });
    for (let r = 0; r < 5; r++) for (let i = 0; i < 18; i++) {
      const x = -262 + 24 * i + 12 * (r % 2), y = -44 + 16 * r + 0.0009 * (x + 66) ** 2 * -1;
      P.line([[x - 11, y - 7], [x - 6, y + 4], [x + 5, y + 4], [x + 11, y - 7]], [0, 1.5, 1.5, 0], r ? "#3b2c70" : "#4c6e66", { clip: cheek, a1: 1 - 0.14 * r, wob: 0 });
    }
    P.fill(RIM, { col: "#12300f", wob: 0 });
    P.fill(oval(-84, -81, 58, 40), { ...clip, col: "#3f7a26", soft: 14, wob: 0 });
    P.fill(oval(-84, -81, 30, 30), { ...clip, col: "#b9dc4a", soft: 16, wob: 0 });
    P.fill(oval(-84, -81, 15, 36), { ...clip, col: "#f2ff9a", soft: 9, wob: 0 });
    for (let i = 0; i < 46; i++) { const g = (i / 46) * 6.2832 + 0.07 * hash(i), r = 16 + 40 * hash(i + 9); P.line([[-84 + 5 * Math.cos(g), -81 + 16 * Math.sin(g)], [-84 + r * Math.cos(g + 0.08), -81 + 0.75 * r * Math.sin(g + 0.08)]], [0.9, 0], i % 3 ? "#1c4416" : "#e6ffb8", { ...clip, a1: 0.8, wob: 0 }); }
    P.fill(oval(-84, -81, 8 + 9 * out, 34), { ...clip, col: "#030a06", wob: 0 });
    const k = 1 - out, gx = mix(-106, -86, inCubic(ramp(0, 0.45, a))), gy = -82, g = mix(1, 0.25, out);
    const bulb = [[-6, 10], [6, 10], [6, 5], [13, -2], [11, -10], [0, -13], [-11, -10], [-13, -2], [-6, 5]].map(([x, y]) => [gx + x * g, gy + y * g]);
    P.fill(oval(gx, gy, 16 * g), { ...clip, col: [0.1, 0.24, 0.6], add: 1, soft: 12, a1: k, wob: 0 });
    P.fill(bulb, { ...clip, col: [0.45, 0.7, 1.3], col2: [0.05, 0.12, 0.45], grad: [gx, gy - 12, gx, gy + 10], a1: k, wob: 0 });
    P.line(Array.from({ length: 8 }, (_, j) => [gx + 3.4 * g * Math.sin(j * 1.6 + t * 14), gy - 9 * g + j * 2.4 * g]), [0, 1.8 * g, 0], [2, 2.3, 2.6], { ...clip, a1: k, wob: 0 });
    P.line([...RIM, RIM[0]], [3.4, 3.4], INK, { wob: 0 });
    for (let j = 0; j < 3; j++) P.line(Array.from({ length: 16 }, (_, n) => { const u = n / 15; return [mix(-168 + 20 * j, gx, u), mix(-40 + 26 * j, gy, u) + 9 * Math.sin(u * 10 - t * 20 + j) * (1 - u)]; }), [0, 1.3 * k, 0.4 * k], [1.5, 2, 2.8], { a1: k, wob: 0 });
    P.fill(oval(-103, -91, 6, 4), { ...clip, col: [2, 2.3, 2], wob: 0 });
    const lid = smooth(0.4, 0.62, a);
    if (lid > 0) {
      const y = mix(-112, -83, lid);
      P.fill([[-190, -150, 1], [80, -150, 1], [40, -96], [-30, y - 4], [-90, y], [-150, -70]], { col: "#0c0718", ink: INK, inkW: 8 });
      P.line([[-150, -70], [-90, y], [-30, y - 4], [40, -96]], [0, 2.4, 2, 0], "#7462b4");
    }
  }));
  F.cels((P) => { for (let i = 0; i < 5; i++) { const x = 80 + 300 * i + 40 * Math.sin(t * 4 + i), y = i % 2 ? 690 : 30; P.fill(oval(x, y, 190, 90), { col: "#030208", a1: 0.82, soft: 80, wob: 40 }); } });
  motes(F, t, [0.5, 0.8, 1.7], 24);
  return { ...K.LOOK, bloom: 0.34, knee: 1.1, vig: 0.55 + 0.3 * out, tint: [0.92, 0.98, 1.12], zoomBlur: 0.1 * (1 - smooth(0, 0.14, a)), fade: 0.5 * smooth(0.5, 0.66, a) };
}

export const shot3 = (F, t) => (t < EYE ? feed(F, t) : stare(F, t));
