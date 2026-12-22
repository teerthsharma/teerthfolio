// Temporary character sheet for the pyrefly dock: bust, eyes, the full figure in its power pose, the shout. The film replaces this.
import * as W from "../cast/wick.js";
import { twos } from "../fx.js";

export const dur = 4;
export const fps = 24;

export const load = (F) => F.shader("WICK_NIGHT", W.NIGHT);

const SHOTS = [
  [0, (F, t) => {
    const cam = { x: 640, y: 350, zoom: 1 };
    F.sky("WICK_NIGHT", { t, b: [660, 250, 0, 0], ...cam });
    F.cels((P) => W.grove(P, { t }), cam);
    F.cels((P) => W.figure(P, { t: twos(t), expr: "calm" }), cam);
    return { bloom: 0.75 };
  }],
  [1, (F, t) => {
    const cam = { x: 642, y: 196, zoom: 3.5, roll: -0.04 };
    F.sky("WICK_NIGHT", { t, b: [500, 200, 0, 0], ...cam, zoom: 1.5 });
    F.cels((P) => W.head(P, { t: twos(t), expr: "power" }), cam);
    return { bloom: 0.8, bars: 0.12 };
  }],
  [2, (F, t) => {
    const cam = { x: 640, y: 360, zoom: 1 };
    F.sky("WICK_NIGHT", { t, b: [700, 330, 0, 0], ...cam });
    F.cels((P) => { W.grove(P, { t, lit: 0.12 }); W.full(P, { x: 560, y: 690, h: 610, t: twos(t), aura: 1 }); W.full(P, { x: 1130, y: 700, h: 240, t: twos(t), aura: 1 }); }, cam);
    return { bloom: 0.85 };
  }],
  [3, (F, t) => {
    const cam = { x: 640, y: 320, zoom: 1.35, roll: 0.07 };
    F.sky("WICK_NIGHT", { t, b: [900, 210, 0, 0], ...cam, zoom: 1.15 });
    F.cels((P) => W.figure(P, { t: twos(t), expr: "shout", yaw: 0.34, roll: 0.05 }), cam);
    F.sky("SPEED", { t, a: "#b9ff2c", aa: 0.35, b: [640, 260, 0.65, 0], blend: "over" });
    return { bloom: 0.55 };
  }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.end({ t, ...SHOTS[i][1](F, t) });
}
