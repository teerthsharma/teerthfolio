// One side of the muzzle, very close, over the shut clamp: pale light from above, and the whiskers tremble once. Nothing else moves.
import { LOOK, oval, portrait, sea } from "./unit-seal-kit.js";
import { glsl } from "../gl.js";
import { hash, ramp, smooth } from "../fx.js";

const AIR = glsl`
void main() {
  vec2 p = sheet();
  float x = p.x - 900. + p.y * .42, shaft = exp(-x * x / 9000.) + .55 * exp(-(x + 190.) * (x + 190.) / 1400.) + .4 * exp(-(x - 170.) * (x - 170.) / 700.);
  float top = smoothstep(720., -60., p.y);
  vec3 add = vec3(.16, .2, .34) * shaft * top * top * (.75 + .25 * noise(vec2(x * .03, uT * .3)));
  add += vec3(.1, .13, .22) * smoothstep(330., -40., p.y);
  float dark = .86 * smoothstep(640., 0., p.x + (p.y - 360.) * -.25) + .5 * smoothstep(520., 720., p.y);
  o = vec4(add * (1. - dark), min(dark, .92));
}`;
const drop = (P, x, y, r, s = 1) => {
  const q = [[x, y - r * 2.1 * s, 1], [x + r * 0.8, y - r * 0.4], [x + r, y + r * 0.3], [x, y + r], [x - r, y + r * 0.3], [x - r * 0.8, y - r * 0.4]];
  P.fill(q, { col: "#2a2448", col2: "#cfdcff", grad: [x, y - r, x, y + r], hard: 0.35, ink: "#0a0616", inkW: 1.6, wob: 0 });
  P.fill(oval(x - r * 0.35, y - r * 0.15, r * 0.24, r * 0.34), { col: [2, 2.2, 2.6], wob: 0 });
};

export function shot3(F, t) {
  if (!F.air.U3_AIR) F.shader("U3_AIR", AIR);
  const push = ramp(0, 0.7, t), shiver = smooth(0.14, 0.22, t) * (1 - smooth(0.4, 0.54, t));
  const cam = { x: 748 - 5 * push, y: 264, zoom: 3.5 * (1 + 0.04 * push) };
  sea(F, t, { hz: 600, ring: 0, rain: 0, cam: { x: 760, y: 470, zoom: 1.9 } });
  F.cels((P) => { for (let i = 0; i < 9; i++) { const x = 700 + 620 * hash(i), y = 500 + 130 * hash(i + 4), r = 8 + 20 * hash(i + 9); P.fill(oval(x, y, r), { col: i % 3 ? [0.5, 0.09, 0.08] : [0.75, 0.45, 0.14], add: 1, soft: r * 0.5, a1: 0.5, wob: 0 }); } });
  portrait(F, t, { key: "#c4d2ff", lid: 0.66, yaw: 0.14, tremble: 0.8 * shiver }, { paw: false, cam });
  F.sky("U3_AIR", { t, blend: "over" });
  F.cels((P) => {
    const sh = 3 * shiver * Math.sin(t * 46);
    const fall = Math.max(0, t - 0.27);
    drop(P, 846 + sh * (fall ? 0 : 1), 300 + sh * (fall ? 0 : 1) + 330 * fall * fall, 3.1, 1 + 2 * fall);
    drop(P, 822 - sh * 0.6, 322 - sh, 2.1);
    drop(P, 838 + sh * 0.5, 261 + sh, 1.7);
    for (const [x, y, r] of [[706, 300, 1.8], [752, 287, 1.2], [663, 312, 1.4]]) drop(P, x, y, r, 0.8);
    // the clamp: a wet streak of the light down its near half, old scratches beside it
    P.line([[716, 318], [738, 336], [752, 372]], [0, 5, 0], "#c9b8ff", { a1: 0.5, soft: 1.5 });
    for (const [x, y, dx, dy] of [[690, 340, 17, -9], [695, 346, 14, -7], [700, 351, 9, -5], [756, 318, -8, 12], [670, 324, 10, 4]]) { P.line([[x, y], [x + dx, y + dy]], [0, 1.1, 0], "#e8dcff", { a1: 0.6 }); P.line([[x, y + 1.3], [x + dx, y + dy + 1.3]], [0, 0.9, 0], "#1a0a3a", { a1: 0.8 }); }
    P.line([[662, 236], [690, 232], [716, 238], [740, 252]], [0, 2.6, 2, 0], "#eef2ff", { a1: 0.8 });
    for (let i = 0; i < 46; i++) { const x = 655 + 100 * hash(i + 20), y = 238 + 36 * hash(i + 71) + 0.12 * (x - 700); P.line([[x, y], [x + 2.6, y + 4.4]], [0, 0.9, 0], i % 3 ? "#e9eaf6" : "#4a4656", { a1: 0.55 }); }
    for (let i = 0; i < 70; i++) { const u = hash(i + 3), v = (hash(i + 8) + t * (0.05 + 0.07 * u)) % 1, x = 560 + 380 * u - 30 * v, y = 140 + 250 * v, r = 0.35 + 0.8 * hash(i + 5) ** 3; P.fill(oval(x, y, r, r * 1.5, 6), { col: [0.8, 0.95, 1.5], add: 1, a1: 0.75 * (1 - v), wob: 0 }); }
  }, cam);
  return { ...LOOK, vig: 0.55, bloom: 0.5 };
}
