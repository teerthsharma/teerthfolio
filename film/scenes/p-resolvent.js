// A temporary character sheet for Marel the Assayer (cast/marel.js): bust, eyes, full figure with her opponents, turned shout.
// courtyard() is the painted background the shots stand on.
import { armour } from "../cast/marel-armour.js";
import { claimant } from "../cast/marel-claimant.js";
import * as M from "../cast/marel.js";
import { hash } from "../fx.js";

export const dur = 4;
export const fps = 24;

const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
const oval = (x, y, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const WALL = { ink: "#141a0a", tex: 0.45, rim: "#ffc466", rimDir: [0, -1] };

// a ruined courtyard at dusk: a low sun, moss-dark stone framing both sides
export function courtyard(P) {
  P.fill(box(-200, -200, 1480, 560), { col: "#2a2012", col2: "#d98a34", grad: [640, 0, 640, 500], wob: 0 });
  P.fill(oval(650, 430, 600, 220), { col: "#ffc45c", soft: 190, a1: 0.8, wob: 0 });
  P.fill(oval(650, 440, 170, 170, 36), { col: "#ffe7a8", ink: "#ffc45c", inkW: 7 });
  for (let i = 0; i < 9; i++) {
    const x = 1500 * hash(i) - 100, y = 60 + 300 * hash(i + 4), w = 180 + 260 * hash(i + 9);
    P.fill([[x - w, y, 1], [x - w * 0.3, y - 16], [x + w * 0.2, y - 7], [x + w, y - 2, 1], [x + w * 0.3, y + 10], [x - w * 0.4, y + 8]], { col: y < 210 ? "#5a3e1c" : "#c4782e", a1: 0.85, rim: "#ffd478", rimW: 5, rimDir: [0, 1] });
  }
  const far = { ...WALL, col: "#6e5c2c", col2: "#40401c", grad: [640, 340, 640, 560], hard: 0.6, jag: 18, inkW: 2, rimW: 3.5 };
  for (const [x, top, w] of [[40, 290, 150], [190, 370, 110], [300, 430, 90], [890, 440, 80], [970, 350, 130], [1100, 260, 170]]) {
    P.fill([[x, 580, 1], [x, top + 26, 1], [x + w * 0.2, top + 34, 1], [x + w * 0.32, top, 1], [x + w * 0.56, top + 14, 1], [x + w * 0.7, top - 18, 1], [x + w, top + 30, 1], [x + w, 580, 1]], far);
    P.fill([[x + w * 0.24, 580, 1], [x + w * 0.24, top + 90], [x + w * 0.5, top + 56, 1], [x + w * 0.76, top + 90], [x + w * 0.76, 580, 1]], { col: "#e8a042", col2: "#8a6426", grad: [x, top + 60, x, 540], ink: "#141a0a", inkW: 2 });
  }
  P.fill(box(-200, 540, 1480, 900), { col: "#8a6a38", col2: "#231d10", grad: [640, 545, 640, 720], tex: 0.5, ink: "#141a0a", inkW: 2 });
  for (let i = 0; i < 9; i++) { const y = 548 + 2.4 * i * i; P.line([[-60, y + 6], [640, y - 3], [1340, y + 8]], [1 + i * 0.4, 1 + i * 0.4], "#32290f", { a1: 0.8 }); }
  for (let i = -9; i <= 9; i++) P.line([[640 + i * 62, 546], [640 + i * 210, 760]], [1, 3.6], "#32290f", { a1: 0.7 });
  for (const [x, w, top] of [[-30, 170, -40], [1150, 130, 170]]) {
    const col = [[x, 760, 1], [x + 8, top + 40, 1], [x + w * 0.3, top + 70, 1], [x + w * 0.45, top, 1], [x + w * 0.7, top + 36, 1], [x + w - 6, top + 14, 1], [x + w, 760, 1]];
    P.fill(col, { ...WALL, col: "#2e3418", col2: "#12150a", grad: [x, 200, x, 720], inkW: 3.4, tex: 0.6, rimW: 9, rimDir: [x < 640 ? 1 : -1, -0.2] });
    for (const u of [0.26, 0.5, 0.74]) P.line([[x + w * u, top + 84], [x + w * u - 3, 420], [x + w * u, 760]], [3, 7, 7], "#0d1006", { clip: col, a1: 0.8 });
    for (const y of [330, 560]) P.line([[x - 4, y], [x + w * 0.5, y + 9], [x + w + 4, y - 2]], [5, 6, 5], "#0d1006");
    // moss hanging in tongues over the broken top and the drum joints
    for (const y of [top + 40, 330, 560]) for (let i = 0; i < 7; i++) {
      const mx = x + (w * (i + 0.5)) / 7, len = 16 + 46 * hash(i + y + x);
      P.fill([[mx - 16, y - 4], [mx + 16, y - 2], [mx + 5, y + len * 0.5], [mx + 1, y + len, 1], [mx - 7, y + len * 0.4]], { clip: col, col: "#6c8530", col2: "#33461a", grad: [mx, y, mx, y + len], hard: 0.6 });
    }
  }
  for (const [x, y, r] of [[190, 690, 58], [285, 712, 30], [1080, 680, 46], [990, 716, 26]]) {
    P.fill([[x - r, y + r * 0.4, 1], [x - r * 0.7, y - r * 0.5, 1], [x + r * 0.2, y - r * 0.8, 1], [x + r, y - r * 0.1, 1], [x + r * 0.8, y + r * 0.5, 1]], { col: "#4a3f22", ink: "#0d1006", inkW: 3, shade: "#241e10", shadeW: r * 0.6, rim: "#ffc466", rimW: 6, rimDir: [x < 640 ? 0.6 : -0.6, -0.8] });
    P.line([[x - r * 0.65, y - r * 0.5], [x + r * 0.15, y - r * 0.74], [x + r * 0.7, y - r * 0.3]], [0, r * 0.28, 0], "#6c8530");
  }
}

export const load = (F) => M.loadSunrise(F);

const SHOTS = [
  // a bust
  (F, t) => {
    F.cels((P) => courtyard(P), { x: 640, y: 380, zoom: 1.12 });
    F.cels((P) => { M.marel(P, { t, expr: "calm", rim: "#ffc457", staff: false }); }, { x: 640, y: 292, zoom: 1.42 });
    F.cels((P) => M.petals(P, { t, n: 22, seed: 5, size: 1.2 }));
  },
  // the eyes, very close
  (F, t) => {
    M.sunrise(F, { t, x: 640, y: 420, radius: 260, alpha: 0.9 });
    F.cels((P) => M.marel(P, { t, expr: "power", rim: "#ffd05a", staff: false, raise: 0 }), { x: 640, y: 200, zoom: 4.1 });
    return { bloom: 0.55, knee: 1 };
  },
  // the full figure in the power pose, her opponents, and one of her at a third of the frame
  (F, t) => {
    F.cels((P) => courtyard(P));
    M.sunrise(F, { t, x: 420, y: 430, radius: 300, horizon: 548 });
    F.cels((P) => {
      for (const [x, y, h, kneel, i] of [[720, 596, 190, 1, 1], [800, 570, 160, 0.6, 2], [1130, 576, 170, 0, 4], [1200, 620, 220, 1, 3]]) armour(P, { at: [x, y, h], kneel, face: x < 950 ? 1 : -1, seed: i });
      claimant(P, { t, at: [950, 668, 440] });
      armour(P, { at: [760, 708, 270], kneel: 1, face: 1, seed: 5 });
      M.marel(P, { t, expr: "power", rim: "#ffd86a", tilt: 0, back: 0.75, at: [420, 704, 660] });
      M.marel(P, { t, expr: "calm", rim: "#ffc457", at: [1040, 710, 240] });
      M.petals(P, { t, n: 40, seed: 2 });
    });
    return { bloom: 0.6, knee: 0.95 };
  },
  // the head turned, shouting
  (F, t) => {
    M.sunrise(F, { t, x: 900, y: 380, radius: 280 });
    F.cels((P) => M.marel(P, { t, expr: "shout", back: 0.35, yaw: -0.34, pitch: 0.05, roll: -0.07, wind: 2.2, rim: "#ffd05a", staff: false }), { x: 650, y: 262, zoom: 1.85, roll: 0.04 });
    F.cels((P) => M.petals(P, { t, n: 24, seed: 9, size: 1.6, drift: 300 }));
    F.sky("SPEED", { t, a: "#fff0c0", aa: 0.6, b: [640, 340, 0.66, 0], blend: "over" });
    return { bloom: 0.5, knee: 1 };
  },
];

export function draw(F, t) {
  F.begin();
  const o = SHOTS[Math.min(SHOTS.length - 1, Math.floor(t))](F, t);
  F.end({ t, bloom: 0.55, knee: 0.95, ...o });
}
