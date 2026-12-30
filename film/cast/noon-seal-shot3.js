// Shot 3, the thin barman under the falling paper (bust). Light: the candle, low. Moving: sheets, a page taller than he is, the glasses.
import { hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { CANDLE, thin } from "./noon-seal-enemy.js";
import { leaf, lib, LOOK, motes } from "./noon-seal-kit.js";
import { INK, ring } from "./noon-seal.js";

const HIT = 0.85;

// His face, changed where the drawing paints it: "scare" shrinks the pupils and throws the brows up, "polite" shuts the eyes in two arcs,
// "peek" slides the pupils to look. Works by swapping the eye and brow layers of night() as they are queued, in the head's own space.
export function mien(P, kind, look = [0, 0]) {
  const D = Object.create(P), gold = ["#ffa820", "#a84806"];
  D.fill = (q, o = {}) => {
    if (o.z === 14 && o.col === "#f4f1ee") {
      const x = q.reduce((a, p) => a + p[0], 0) / q.length, s = x < 640 ? -1 : 1, y = 204;
      if (kind === "polite") {
        P.line([[x - 29, y + 10], [x - 14, y - 7], [x, y - 12], [x + 14, y - 7], [x + 29, y + 10]], [3, 9, 10, 9, 3], INK, { z: 15 });
        for (const u of [-1, 0, 1]) P.line([[x + u * 14 - 4, y + 22], [x + u * 14 + 3, y + 14]], [3.4, 3.4], "#ff8a8a", { z: 15, a1: 0.85 });
      } else {
        const big = kind === "scare" ? 1.22 : 1, white = ring(x, y, 27 * big, 24 * big);
        P.fill(white, { z: 14, col: "#fbf9f6", col2: "#b8b2cc", grad: [x, 214, x, 184], hard: 0.6, ink: INK, inkW: 4.6 });
        const px = x + look[0], py = y - 1 + look[1], r = kind === "scare" ? 3.8 : 8.5;
        P.fill(ring(px, py, r), { z: 15, col: "#2c160a" });
        P.fill(ring(px - r * 0.35, py - r * 0.4, r * 0.32), { z: 15, col: [1.5, 1.5, 1.55] });
        if (kind === "scare") for (let i = 0; i < 3; i++) P.line([[x - 14 + 14 * i, y + 30], [x - 16 + 14 * i, y + 46]], [0, 3.6, 0], "#4a4274", { z: 16 });
      }
      const up = kind === "scare" ? [20, 34] : kind === "polite" ? [14, 12] : [8, 14];
      const br = [[x - s * -34, 176 - up[0] * 0.3], [x + s * 6, 164 - up[0]], [x - s * 28, 170 - up[1]]];
      P.line(br, [4, 17, 9], INK, { z: 17 });
      P.line(br, [1.4, 11, 4], gold[0], { z: 17 });
      return;
    }
    if (o.z === 15 || (o.z === 17 && o.col === "#ffa820")) return;
    P.fill(q, o);
  };
  D.line = (q, w, col, o = {}) => { if (o.z !== 15 && o.z !== 18) P.line(q, w, col, o); };
  return D;
}
// the page taller than he is
function page(P, x, y, ang, tall) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v, k) => [x + c * u - s * v, y + s * u + c * v, ...(k ? [k] : [])];
  const h = 232 * tall, edge = [at(-152, -h, 1), at(20, -h - 8), at(96, -h + 4, 1), at(158, -h + 68, 1), at(166, 30), at(154, h, 1), at(-10, h - 8), at(-160, h + 4, 1), at(-168, 20)];
  P.fill(edge, { col: "#fff0c8", col2: "#9c6c8a", grad: [...at(-130, -40), ...at(170, 60)], hard: 0.35, jag: 30, tex: 0.3, ink: INK, inkW: 7, rim: "#ffc878", rimW: 20, rimDir: [-1, -0.2] });
  P.fill([at(96, -h + 4, 1), at(104, -h + 58), at(158, -h + 68, 1)], { col: "#6a4a7a", col2: "#d8b0a0", grad: [...at(100, -h + 60), ...at(150, -h + 10)], hard: 0.5, ink: INK, inkW: 6 });
  P.fill([at(-124, -h + 34, 1), at(-70, -h + 34, 1), at(-70, -h + 92, 1), at(-124, -h + 92, 1)], { col: "#8c2a46", ink: INK, inkW: 4 });
  for (let j = 0; j < 13; j++) {
    const v = -h + 44 + j * ((2 * h - 80) / 15), from = j < 3 ? -52 : -124, to = j % 5 === 4 ? -20 + 60 * hash(j) : 104 + 26 * hash(j + 7);
    for (let a = from, i = 0; a < to; i++) { const len = 20 + 46 * hash(j * 13 + i); P.line([at(a, v), at(Math.min(to, a + len), v)], [8.5, 8.5], "#4a2c4c", { a1: 0.7 }); a += len + 13; }
  }
}

export function shot3(F, t) {
  const a = t - HIT, hit = a >= 0;
  const punch = hit ? Math.exp(-a * 7) : 0;
  const cam = { x: mix(330, 312, t / 1.9), y: mix(566, 556, t / 1.9), zoom: mix(1.55, 1.72, smooth(0, 1.9, t)) + 0.07 * punch, roll: -0.012 * punch };
  const fall = inCubic(ramp(0.45, HIT, t)), thud = hit ? Math.sin(a * 30) * Math.exp(-a * 9) : 0;
  const flame = hit ? 1 - 0.6 * punch * Math.abs(Math.cos(a * 23)) : 1;
  lib(F, t, { light: CANDLE, k: (0.62 + 0.04 * Math.sin(t * 13)) * (0.55 + 0.45 * flame), cam });
  F.cels((P) => {
    // the ladder that goes up out of the light: the library has no top
    for (const x of [44, 128]) P.line([[x + 26, 860], [x - 40, 250]], [15, 8], "#1e0f28");
    for (let i = 0; i < 13; i++) { const v = i / 12, y = 840 - 570 * v, x = 71 - 68 * ((860 - y) / 610); P.line([[x - 42 + 4 * v, y], [x + 46 - 4 * v, y - 8]], [11 - 6 * v, 11 - 6 * v], "#1e0f28"); P.line([[x - 30, y - 6], [x + 34, y - 12]], [3, 3], "#c87a48", { a1: 0.6 * (1 - v) }); }
    for (let i = 0; i < 20; i++) { const u = (i * 0.37 + t * 0.34) % 1, x = -20 + 700 * ((i * 0.618) % 1); leaf(P, x, 250 + 520 * u, 26 + (i % 4) * 9, i * 2 + t * 1.6, 0.3 * (1 - Math.abs(x - 390) / 500), { tilt: 0.5 }); }
    // piles of what he has not read
    for (const [x, n, w] of [[636, 15, 92], [-20, 12, 80], [700, 8, 70]]) for (let i = 0; i < n; i++) leaf(P, x + 10 * (hash(i + x) - 0.5) + (hit ? 9 * punch * (hash(i + 3) - 0.5) : 0), 800 - i * 16, w, 0.08 * (hash(i * 3 + x) - 0.5), 0.34 * (i / n) * (x > 0 ? 1 : 0.4), { tilt: 0.22 });
  }, cam);
  const py = mix(-160, 540, fall) - 16 * Math.abs(thud);
  F.cels((P) => {
    // its shadow runs ahead of it
    if (!hit && fall > 0) P.fill(ring(540, 600, 130 + 90 * fall, 260), { col: "#05030f", a1: 0.7 * fall, soft: 110, wob: 0 });
    if (!hit && fall > 0.05) for (let i = 0; i < 7; i++) { const x = 410 + i * 42; P.line([[x, py - 280 - 40 * hash(i)], [x, py - 480 - 120 * hash(i + 2)]], [9, 0], "#fff0c8", { a1: 0.55 }); }
    page(P, 556, py + (hit ? 0 : 0), mix(0.4, 0.06, fall) + 0.04 * thud, 1 - 0.07 * Math.max(0, thud));
    if (hit) for (let i = 0; i < 16; i++) {
      const u = outCubic(ramp(0, 0.55, a)), s = i % 2 ? 1 : -1, x = 556 + s * (110 + 190 * hash(i + 41) * u), y = 772 - (20 + 150 * hash(i + 43)) * u + 60 * u * u;
      if (u < 1) P.fill(ring(x, y, 16 + 44 * u * hash(i + 45), 12 + 26 * u * hash(i + 45), 10), { col: "#c8a0b4", a1: 0.55 * (1 - u), soft: 9 });
    }
    if (hit && a < 0.3) for (let i = 0; i < 12; i++) { const g = Math.PI * (1.02 + 0.087 * i), r = 200 + 620 * a; P.line([[556 + r * Math.cos(g), 760 + r * 0.8 * Math.sin(g)], [556 + (r + 70) * Math.cos(g), 760 + (r + 70) * 0.8 * Math.sin(g)]], [9, 0], "#fff0c8", { a1: 1 - a / 0.3 }); }
  }, cam);
  F.cels((P) => {
    const scared = hit && a < 0.34, f = Math.floor(t * 24), jit = scared ? 7 * punch : 0;
    P.light = [0.8, -0.6];
    P.with((x, y) => [x + jit * (hash(f) - 0.5) * 2, y + (scared ? 10 * punch : 0), 1], () => thin(mien(P, scared ? "scare" : "peek", [mix(7, 10, ramp(0.5, 0.7, t)), t < 0.5 ? 0 : -3]), t, { flame, shut: false, slide: 22 * smooth(1.0, 1.7, t) - 4 - 26 * Math.max(0, thud), roll: 0.13 + 0.05 * thud + 0.015 * Math.sin(twos(t) * 17), pitch: 0.1 + 0.1 * smooth(HIT, 1.0, t) }));
    // drops shaken off him
    if (hit && a < 0.4) for (let i = 0; i < 4; i++) { const g = -2.8 + i * 0.85, r = 120 + 190 * a, x = 232 + r * Math.cos(g), y = 500 + r * 0.8 * Math.sin(g) + 200 * a * a; P.fill([[x, y - 13, 1], [x + 7, y + 3], [x, y + 9], [x - 7, y + 3]], { col: "#cfe8ff", col2: "#5a86c8", grad: [x - 4, y - 8, x + 5, y + 8], ink: INK, inkW: 2.6 }); }
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 26; i++) {
      const at = 0.15 + i * 0.062; if (t < at) continue;
      const u = t - at, x = 40 + 560 * ((i * 0.618) % 1), y = 330 + 420 * u * u + 70 * u;
      if (y < 900 && !(y > 390 && y < 690 && x > 90 && x < 380)) leaf(P, x, y, 30 + (i % 5) * 10, i + u * 3 * (i % 2 ? 1 : -1), Math.max(0.15, 1 - Math.hypot(x - 390, y - 556) / 320), { tilt: 0.3 + 0.5 * Math.abs(Math.sin(i + u * 6)) });
    }
    motes(P, t, 34);
  }, cam);
  F.cels((P) => { leaf(P, 40, 740 + 8 * Math.sin(t * 2), 280, 0.5, 0.02, {}); leaf(P, -30 + 40 * t, -20 + 90 * t, 220, -0.4 + t, 0.02, { tilt: 0.5 }); });
  return { ...LOOK, bloom: 0.45, knee: 0.95, vig: 0.5, grain: 0.03, flash: hit ? 0.2 * Math.max(0, 1 - a * 12) : 0, flashC: [1, 0.86, 0.6], fade: 0.4 * (1 - ramp(0, 0.12, t)) };
}
