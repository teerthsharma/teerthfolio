// Shot 12, 15.1 to 16.1 s: seams hiss, the face plate flips up on its hinge in a puff of frost, and under it sits a small
// astonished penguin. Cold light from the left, red rim on the right, one blink, then nothing moves but the snow.
import { mix } from "../painter.js";
import { outBack, outCubic, ramp, smooth } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { vader } from "./sealda-enemy.js";
import { below } from "./sealda-shot2.js";
import { dust, hall, hash, lamp, LOOK, oval, RED } from "./sealda-kit.js";

const EDGE = "#ff3a2e";
const PLATE = [[500, 130], [564, 104], [640, 94], [716, 104], [780, 130], [768, 262], [724, 352], [640, 432], [556, 352], [512, 262]];
const FACE = [[640, 190], [606, 168], [566, 188], [556, 250], [580, 318], [640, 348], [700, 318], [724, 250], [714, 188], [674, 168]];
const star = (P, x, y, r, col, o = {}) => P.fill(Array.from({ length: 8 }, (_, i) => { const q = i % 2 ? r * 0.26 : r; return [x + q * Math.sin(i * 0.7854), y - q * Math.cos(i * 0.7854), 1]; }), { col, wob: 0, ...o });

// the plate with his two lenses and grille, the same drawing as the closed helmet's, so that it can leave the face
function plate(P, k) {
  P.fill(PLATE, { col: "#282334", col2: "#06040c", grad: [730, 130, 560, 380], hard: 0.5, ink: INK, inkW: 7, rim: EDGE, rimW: 11, rimDir: [0.8, -0.5] });
  P.line([[506, 142], [568, 114], [640, 104], [712, 114]], [0, 6, 7, 0], "#8fb8ee", { a1: 0.8 * k });
  P.line([[490, 144], [560, 128], [640, 172], [720, 128], [790, 144]], [4, 20, 26, 20, 4], INK);
  P.line([[646, 162], [720, 118], [788, 136]], [0, 5, 0], EDGE);
  for (const s of [-1, 1]) {
    const x = 640 + s * 80, y = 200, glass = oval(x, y, 44, 42, 30), on = { clip: glass, wob: 0 };
    P.fill(oval(x, y, 58, 56, 30), { col: "#4a4252", col2: "#0a0810", grad: [x + 40, y - 40, x - 30, y + 40], hard: 0.6, ink: INK, inkW: 6, wob: 0.3 });
    P.fill(glass, { col: "#0b0d22", col2: "#010106", grad: [x, y - 34, x, y + 30], hard: 0.3, ink: INK, inkW: 4, wob: 0 });
    P.line([[x - 30, y + 14], [x - 26, y - 14], [x - 4, y - 30], [x + 22, y - 24]], [0, 3, 3, 0], "#6f7fb8", on);
    for (let i = 0; i < 20; i++) { const a = hash(i + s * 40 + 80) * 6.2832, r = 38 * Math.sqrt(hash(i + s + 9)), d = 0.6 + 2.2 * hash(i + 17) ** 3; P.fill(oval(x + r * Math.cos(a), y + r * Math.sin(a), d, d, 6), { ...on, col: [2, 2.1, 2.6] }); }
    star(P, x - 19, y - 10, 13, [2.6, 2.7, 3], on);
    P.line([[x + 10, y + 34], [x + 34, y + 18], [x + 40, y - 6]], [0, 7, 0], RED, on);
    P.line([[x - s * 60, y - 17], [x + s * 58, y - 48]], [2, 5], s > 0 ? "#ff5a48" : "#8a2a2a");
  }
  const q = [[640, 224], [676, 240], [708, 300], [706, 318, 1], [640, 336], [574, 318, 1], [572, 300], [604, 240]];
  P.fill(q, { col: "#5a5466", col2: "#0d0b14", grad: [700, 240, 590, 330], hard: 0.6, tex: 0.3, ink: INK, inkW: 6 });
  for (let i = 0; i < 5; i++) { const y = 250 + 16 * i, w = 24 + 8.5 * i; P.line([[640 - w, y + 9], [640, y], [640 + w, y + 9]], [5, 9, 5], "#020207"); P.line([[642, y + 7], [640 + w * 0.6, y + 11.5], [640 + w, y + 15]], [1, 3.4, 0], EDGE); }
}

// over the kit's chick: what makes it astonished. wide 0..1 eyes popping, shut 0..1 the blink
function wonder(P, t, wide, shut) {
  const on = { clip: FACE, wob: 0 };
  P.fill([[540, 150], [628, 160], [596, 200], [576, 262], [588, 320], [540, 340]], { ...on, col: [0.2, 0.42, 0.9], add: 1, soft: 30, a1: 0.55 });
  P.line([[674, 172], [712, 190], [721, 250], [698, 316], [650, 344]], [0, 11, 13, 10, 0], EDGE, on);
  for (const s of [-1, 1]) {
    const x = 640 + s * 46, y = 228 - 3 * wide, rx = 33 + 5 * wide, ry = 36 + 7 * wide, eye = oval(x, y, rx, ry, 28), clip = { clip: eye, wob: 0 };
    P.fill(eye, { col: "#ffffff", col2: "#b9c4f0", grad: [x, y + 4, x, y - ry], hard: 0.25, ink: INK, inkW: 5.5, wob: 0.3 });
    const px = x - s * 5, pr = mix(11, 7.5, wide) + 0.7 * Math.sin(t * 40) * (t < 0.66 ? wide : 0);
    P.fill(oval(px, y + 3, pr, pr * 1.12, 16), { ...clip, col: "#14102c", col2: "#38256a", grad: [px, y, px, y + pr * 1.5], hard: 0.3 });
    P.fill(oval(px - pr * 0.36, y - pr * 0.32, pr * 0.38, pr * 0.38, 10), { ...clip, col: [2.2, 2.2, 2.4] });
    P.fill(oval(px + pr * 0.42, y + pr * 0.62, pr * 0.18, pr * 0.18, 8), { ...clip, col: [1.8, 0.7, 0.7] });
    if (shut === 1) {
      P.fill(eye, { col: "#e4e0f4", col2: "#a8a4d0", grad: [x, y - 20, x + s * 30, y + 30], ink: INK, inkW: 5.5 });
      P.line([[x - rx + 8, y + 4], [x, y + 17], [x + rx - 8, y + 4]], [3, 8, 3], INK);
      for (const d of [-16, 0, 16]) P.line([[x + d, y + 17 - Math.abs(d) / 3], [x + d * 1.35, y + 28 - Math.abs(d) / 3]], [4.5, 0], INK);
    } else if (shut > 0) {
      const low = y - ry + 2 * ry * (0.25 + 0.38 * shut);
      P.fill([[x - rx - 6, y - ry - 8, 1], [x + rx + 6, y - ry - 8, 1], [x + rx + 6, low - 8], [x, low + 6], [x - rx - 6, low - 8]], { ...clip, col: "#e4e0f4", col2: "#a8a4d0", grad: [x, y - 20, x + s * 30, y + 20], ink: INK, inkW: 6 });
    }
    // brows flown right up, cheeks
    P.line([[x - 24, y - ry - 6 - 4 * wide], [x + s * 2, y - ry - 16 - 8 * wide], [x + 24, y - ry - 6 - 4 * wide]], [1, 7, 1], "#3a3452", { clip: FACE });
    P.fill(oval(640 + s * 66, 284, 17, 10, 14), { ...on, col: "#ff8aa0", a1: 0.6, soft: 6 });
    for (let i = 0; i < 3; i++) P.line([[640 + s * (58 + 8 * i), 290], [640 + s * (54 + 8 * i), 278]], [0, 2.6, 0], "#c8405c", on);
  }
}

export function shot12(F, t) {
  const hiss = smooth(0.04, 0.16, t) * (1 - smooth(0.16, 0.22, t)), k = outBack(ramp(0.17, 0.44, t)), wide = outBack(ramp(0.36, 0.52, t));
  const shut = t >= 0.72 && t < 0.875 ? (t < 0.76 || t >= 0.835 ? 0.5 : 1) : 0;
  const cam = { x: 640, y: mix(194, 208, smooth(0.4, 1, t)), zoom: mix(1.66, 1.9, smooth(0.42, 0.8, t)) + 0.05 * outCubic(ramp(0.17, 0.3, t)) * (1 - ramp(0.3, 0.6, t)), roll: -0.03 };
  hall(F, 15.1 + Math.min(t, 0.9), { foe: 0.45, hor: 600, R: 300, win: [640, 215], broke: 1, cam });
  F.cels((P) => {
    vader(P, { t: Math.min(t, 0.6), saber: false, plate: 1.25, breath: 0, fog: false, halo: 0.75 });
    P.with(below, () => {
      // the tuft that springs up once nothing holds it down
      const up = outBack(ramp(0.34, 0.54, t));
      if (up > 0) for (const [dx, h, w] of [[-14, 40, 9], [2, 62, 11], [18, 36, 8]]) { const sway = 4 * Math.sin(t * 17 + dx) * (1 - ramp(0.5, 0.9, t)), q = [[640 + dx * 0.4, 176], [640 + dx, 176 - h * 0.6 * up], [640 + dx * 2.2 + sway, 176 - h * up]]; P.line(q, [w + 7, w + 2, 0], INK); P.line(q, [w, w * 0.7, 0], "#565078"); }
      wonder(P, t, wide, shut);
      const flip = (x, y) => [640 + (x - 640) * (1 + 0.13 * Math.sin(Math.PI * Math.min(1, k)) * (y - 100) / 330), y - k * ((y - 100) * 0.58 + 58) + 3 * hiss * Math.sin(t * 190)];
      P.with(flip, () => {
        P.fill(PLATE.map(([x, y]) => [x, y + 26 * k]), { col: "#04020a", a1: 0.85 * Math.min(1, k * 2) });
        plate(P, Math.min(1, k));
      });
    });
    // hiss at the seams, then the burst of frost
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = (i / 6 + t * 6) % 1; if (hiss > 0) P.fill(oval(640 + s * (118 + 90 * u), 250 + 60 * (i % 3) - 20 * u, 6 + 24 * u, 4 + 12 * u, 12), { col: "#d8ecff", a1: hiss * (1 - u), soft: 4 + 12 * u, wob: 20 }); }
    const a = t - 0.18;
    if (a > 0 && a < 0.72) for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1, go = outCubic(a / 0.5), r = hash(i + 4), x = 640 + side * (60 + 70 * r + (90 + 170 * hash(i + 8)) * go), y = 150 + 230 * hash(i) ** 1.4 + 60 * (hash(i + 2) - 0.7) * go - 26 * a, z = (12 + 36 * hash(i + 6)) * (0.35 + go);
      P.fill(oval(x, y, z, z * 0.72, 14), { col: i % 3 ? "#e8f4ff" : "#9cc4f4", a1: 0.62 * (1 - ramp(0.05, 0.7, a)) ** 1.2, soft: z * 0.55, wob: 34 });
    }
    for (let i = 0; i < 22; i++) {
      const born = 0.2 + 0.2 * hash(i), age = t - born; if (age < 0) continue;
      const x = 640 + (i % 2 ? 1 : -1) * (100 + 170 * hash(i + 3) * outCubic(age)) + 8 * Math.sin(age * 4 + i), y = 90 + 280 * hash(i + 5) + 40 * age;
      star(P, x, y, (3 + 9 * hash(i + 7) ** 2) * Math.abs(Math.sin(age * 5 + i)), [1.6, 2, 2.8]);
    }
    // one small breath, and the snow
    const b = ramp(0.86, 1.0, t);
    if (b > 0) P.fill(oval(682 + 30 * b, 296 + 6 * b, 6 + 18 * b, 4 + 11 * b, 14), { col: "#e4f2ff", a1: 0.8 * (1 - 0.5 * b), soft: 10, wob: 24 });
    dust(P, t, [0.7, 0.8, 1.4], 26, 41);
  }, cam);
  lamp(F, t, [640, 240], 230, 210, 0.7, [0.004, 0.006, 0.02], cam);
  return { ...LOOK, bloom: 0.42, vig: 0.5, zoomBlur: 0.035 * Math.max(0, 1 - Math.abs(t - 0.24) * 12), zoomAt: [0.5, 0.6] };
}
