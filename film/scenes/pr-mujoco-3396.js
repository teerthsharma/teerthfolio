// Temporary character sheet for Breakwater: bust, eyes, the power figure, the turned shout; after t = 4 the heart strike,
// the giant, the back view with the silhouettes, and the head large. The film replaces it.
import * as C from "../cast/breakwater.js";
import { colossus } from "../cast/breakwater-colossus.js";

export const dur = 4;
export const fps = 24;

const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
// an ember sky over the black town and the wall
function backdrop(P) {
  P.fill(box(-200, -200, 1480, 920), { col: "#f08a2c", col2: "#3a0e0e", grad: [640, 520, 640, 0], wob: 0 });
  P.fill(C.ring(250, 270, 170, 1, 28), { col: "#ffdc8c", soft: 6 });
  P.fill(C.ring(250, 270, 360, 1, 28), { col: [1, 0.45, 0.08], add: 1, soft: 240, a1: 0.4 });
  for (const [x, y, w, h] of [[80, 110, 330, 40], [860, 70, 430, 56], [1150, 240, 320, 34], [470, 40, 280, 30], [620, 190, 190, 14]])
    P.fill([[x - w, y], [x - w * 0.55, y - h * 0.5], [x - w * 0.2, y - h], [x + w * 0.2, y - h * 0.5], [x + w * 0.5, y - h * 0.8], [x + w, y], [x + w * 0.3, y + h * 0.3], [x - w * 0.4, y + h * 0.4]], { col: "#4a1210", col2: "#8a2c16", grad: [x, y - h, x, y + h], rim: "#ff9a3a", rimW: 6, rimDir: [-0.3, 0.95], a1: 0.9 });
  const wall = [[-100, 452, 1], [1380, 430, 1], [1380, 900, 1], [-100, 900, 1]];
  P.fill(wall, { col: "#4a201a", col2: "#190a0c", grad: [640, 430, 640, 720], ink: C.INK, inkW: 4, tex: 0.7, rim: "#ff9a3a", rimW: 7, rimDir: [0, -1] });
  for (let r = 0; r < 7; r++) {
    const y = 494 + r * 40;
    P.line([[-100, y - 4], [640, y + 6], [1380, y - 10]], [3, 3, 3], C.INK, { clip: wall });
    for (let x = -80 + (r % 2) * 48; x < 1380; x += 96) P.line([[x, y], [x + 3, y + 40]], [3, 2.4], C.INK, { clip: wall });
  }
}
const floor = (P) => {
  P.fill([[-60, 668, 1], [640, 686], [1340, 660, 1], [1340, 800, 1], [-60, 800, 1]], { col: "#2a100e", ink: C.INK, inkW: 4, rim: "#ff9a3a", rimW: 7, rimDir: [0, -1], tex: 0.7 });
};

export const load = () => {};
export function draw(F, t) {
  F.begin();
  F.jolt = [0, 0];
  const bg = (cam) => F.cels((P) => backdrop(P), cam);
  const embers = () => F.sky("EMBERS", { t, a: "#ff6a1c", k: 0.8, blend: "add" });
  if (t < 1) {
    bg({ zoom: 1.08 });
    F.cels((P) => C.bust(P, t, { expression: "calm", noFist: true }), { x: 640, y: 342, zoom: 0.99 });
  } else if (t < 2) {
    bg({ zoom: 1.6 });
    F.cels((P) => C.bust(P, t, { expression: "power", noFist: true }), { x: 640, y: 200, zoom: 4.2, roll: -0.03 });
  } else if (t < 3) {
    bg({ y: 270, zoom: 1.04 });
    F.cels((P) => {
      floor(P);
      P.fill(C.ring(560, 692, 270, 0.1, 20), { col: "#120606", a1: 0.7, soft: 14 });
      C.figure(P, t, { x: 520, y: 695, h: 660, expression: "power", strike: 1 });
      C.figure(P, t, { x: 1080, y: 670, h: 240, expression: "power", strike: 0 });
    });
    embers();
  } else if (t < 4) {
    bg({ zoom: 1.3, x: 700 });
    F.cels((P) => C.bust(P, t, { expression: "shout", yaw: -0.3, pitch: -0.08, roll: -0.08, wind: 2.4, noFist: true }), { x: 640, y: 262, zoom: 1.75, roll: 0.06 });
    F.sky("SPEED", { t, a: "#ffc06a", aa: 0.6, b: [620, 320, 0.55, 0], blend: "over" });
    embers();
  } else if (t < 5) {
    bg({ zoom: 1.08 });
    F.cels((P) => C.bust(P, t, { expression: "power", strike: t - 4 > 0.7 ? 1 : 0 }), { x: 672, y: 370, zoom: 0.94 });
    embers();
  } else if (t < 6) {
    bg({ y: 340, zoom: 1.02 });
    F.cels((P) => {
      floor(P);
      colossus(P, t, { x: 690, y: 706, h: 610, raise: true, expression: "shout" });
      C.figure(P, t, { x: 170, y: 690, h: 200, expression: "power", strike: 1 });
      colossus(P, t, { x: 1150, y: 560, h: 270, handL: "grab", handR: "grab" });
    });
    embers();
  } else if (t < 7) {
    bg({ y: 300 });
    F.cels((P) => {
      floor(P);
      C.figure(P, t, { x: 230, y: 690, h: 560, back: true });
      C.figure(P, t, { x: 480, y: 690, h: 240, back: true });
      P.with(C.at(640, 700, 0.55, 640, 720), () => { for (const q of C.SILHOUETTE) P.fill(q, { col: "#1c0806" }); });
      C.figure(P, t, { x: 880, y: 690, h: 420, flat: "#1c0806" });
      colossus(P, t, { x: 1120, y: 690, h: 440, flat: "#1c0806" });
    });
  } else {
    bg({ y: 280, zoom: 1.3 });
    F.cels((P) => colossus(P, t, { x: 640, y: 1500, h: 1500, expression: "calm" }), { x: 640, y: 360, zoom: 1 });
    embers();
  }
  F.end({ t, bloom: 0.55, vig: 0.5, knee: 0.85 });
}
