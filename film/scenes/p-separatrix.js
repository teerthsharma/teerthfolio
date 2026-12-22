// Temporary character sheet for the separatrix dock: bust, eyes, full figure, turned shout. The film replaces it.
import { figure, framing, head } from "../cast/plumb.js";
import { arena, SKY_GLSL } from "../cast/plumb-world.js";

export const dur = 4;
export const fps = 24;

const sky = (F, t, cam = {}, a = "#fff04a", b = "#f26a12", k = 1) => F.sky("NOUGHT", { t, a, b, k, ...cam });

const SHOTS = [
  [0, (F, t) => {
    const cam = { x: 700, y: 312, zoom: 1.08, roll: -0.05 };
    sky(F, t);
    F.cels((P) => arena(P, { y: 700 }), { x: 640, y: 360, zoom: 1.04 });
    F.cels((P) => figure(P, { t, crop: "bust" }), cam);
  }],
  [1, (F, t) => {
    const cam = { x: 640, y: 196, zoom: 3.3, roll: 0.06 };
    sky(F, t, {}, "#7a2fd8", "#16063a");
    F.cels((P) => head(P, { t, glow: 1.7, expression: "power" }), cam);
  }],
  [2, (F, t) => {
    sky(F, t);
    F.cels((P) => arena(P, { y: 610 }));
    F.cels((P) => figure(P, { t, outline: 9 }), framing(440, 704, 660));
    F.cels((P) => figure(P, { t, outline: 18, pose: "point" }), framing(1030, 668, 250));
  }],
  [3, (F, t) => {
    const cam = { x: 680, y: 262, zoom: 1.4, roll: -0.12 };
    sky(F, t, { zoom: 1.2 }, "#8d37e8", "#210850", 1.6);
    F.cels((P) => figure(P, { t, crop: "bust", pose: "rest", expression: "shout", yaw: 0.34, pitch: -0.06, wind: 2.4, rim: "#eeff7a" }), cam);
  }],
];

export const load = (F) => F.shader("NOUGHT", SKY_GLSL);
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  SHOTS[i][1](F, t);
  F.end({ t, bloom: 0.5, knee: 0.95, vig: 0.28, sat: 1.12, grain: 0.03 });
}
