// The sea is flat. The window in the town is still lit. The armour's lamps go out one by one, the shape in the window moves, and the eyes follow it.
import { bust, onArmour, onHead } from "./unit-seal.js";
import { LOOK, oval, sea } from "./unit-seal-kit.js";
import { ash, crossing, house, pole, wire } from "./unit-seal-shot2.js";
import { hash } from "./seal-head.js";
import { ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";

// one hard black shadow over all but the right cheek and the muzzle's right side, and the window's orange down the right contour.
const SHADOW = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec3 uO;
const vec2 LIT[14] = vec2[14](vec2(668, 100), vec2(880, 100), vec2(872, 214), vec2(866, 262), vec2(838, 296), vec2(804, 316), vec2(760, 334), vec2(718, 332), vec2(690, 310), vec2(694, 282), vec2(672, 250), vec2(668, 226), vec2(701, 188), vec2(690, 146));
vec4 tap(vec2 s) { if (s.x < 0. || s.x > 1280. || s.y < 0. || s.y > 720.) return vec4(0); return texture(uTex, vec2(s.x / 1280., 1. - s.y / 720.)); }
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), b = (p - vec2(640, 360)) / uO.z + uO.xy;
  vec4 t = tap(p);
  float lit = 0.;
  for (int i = 0, j = 13; i < 14; j = i++) if ((LIT[i].y > b.y) != (LIT[j].y > b.y) && b.x < (LIT[j].x - LIT[i].x) * (b.y - LIT[i].y) / (LIT[j].y - LIT[i].y) + LIT[i].x) lit = 1. - lit;
  float eye = max(step(length((b - vec2(594, 193)) / vec2(48, 17)), 1.), step(length((b - vec2(727, 193)) / vec2(42, 17)), 1.));
  vec3 c = mix(t.rgb * vec3(.13, .1, .22), t.rgb * vec3(1.75, 1.02, .6) + vec3(.05, .015, 0) * t.a, lit);
  c = mix(c, t.rgb, eye);
  c += vec3(1.5, .58, .06) * t.a * (1. - tap(p + vec2(6, -3)).a) * step(640., b.x) * step(110., b.y);
  o = vec4(c, t.a);
}`;

// amber slots set into their plates, top down: [x, y, turn, in head space, the plate's own outline]
const L = (q) => q.map(([x, y]) => [x, y, 1]);
const LAMPS = [
  [744, 171, -0.12, true, L([[644, 186], [676, 164], [728, 146], [784, 146], [794, 200], [758, 190], [716, 192], [674, 188]])],
  [497, 236, 1.69, true, L([[514, 148], [486, 200], [476, 282], [496, 352], [534, 326], [526, 286], [530, 248], [520, 184]])],
  [783, 244, 1.45, true, L([[766, 148], [794, 200], [804, 282], [784, 352], [746, 326], [754, 286], [750, 248], [760, 184]])],
  [948, 318, 1.33, false, L([[958, 500], [1018, 254], [1012, 196], [928, 232], [876, 478]])],
  [694, 512, -0.55, false, L([[640, 486], [682, 494], [720, 556], [734, 660], [640, 660]])],
  [548, 545, 0.5, false, L([[640, 486], [598, 494], [560, 556], [546, 660], [640, 660]])],
  [404, 566, -0.5, false, L([[510, 452], [414, 432], [318, 462], [258, 540], [246, 640], [340, 618], [430, 578], [500, 530]])],
];
function lamps(P, t, o) {
  LAMPS.forEach(([x, y, a, onSkull, plate], i) => {
    const off = 0.25 + 0.17 * i, on = t < off ? 1 : Math.max(0, 1 - (t - off) / 0.08), c = Math.cos(a), s = Math.sin(a);
    const slot = (w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c, 1]);
    (onSkull ? onHead : onArmour)(P, o, () => {
      if (on < 1) P.fill(plate, { col: "#020106", a1: 0.9 * (1 - on), wob: 0 });
      if (on > 0) P.fill(oval(x, y, 26), { col: [0.6, 0.27, 0.01], add: 1, soft: 22, a1: on * (x < 640 ? 0.3 : 0.7), clip: plate, wob: 0 });
      P.fill(slot(12.5, 5.6), { col: "#08040e", ink: "#030107", inkW: 2.4, wob: 0 });
      P.fill(slot(9.3, 2.9), { col: on > 0 ? [mix(0.1, 1.8, on), mix(0.03, 0.66, on), mix(0.02, 0.03, on)] : "#1c0b05", wob: 0 });
    });
  });
}

export function shot10(F, t) {
  const k = ramp(0, 2.2, t), dim = smooth(0.7, 1.9, t), hz = 468;
  const cam = { x: 640 + 10 * k, y: 372, zoom: 1.04 + 0.02 * k }, moved = smooth(1.02, 1.2, t), look = smooth(1.18, 1.34, t);
  sea(F, t, { hz, cam });
  F.cels((P) => {
    [[1010, 0.34], [930, 0.22]].forEach(([x, s], i, a) => { pole(P, x, hz + 30 * s, 270 * s, s, 1); if (i) { const [px, ps] = a[i - 1]; wire(P, [px - 40 * ps, hz - 222 * ps], [x + 40 * s, hz - 222 * s], 12 * s, 1.1, 1); } });
    wire(P, [1238, hz - 232], [1010, hz - 76], 30, 1.6, 1);
    pole(P, 1240, hz + 50, 330, 0.6, 1);
    crossing(P, t, 900, hz + 22, 0.24, { ring: 1, arm: 130 });
    house(P, t, 1094, hz + 20, 0.78, { ring: 1, head: 1.25 * moved, mirror: false });
    for (let i = 0; i < 3; i++) { const w = 17 - 4 * i, x = 1096 + 3 * Math.sin(t * 2.3 + i * 2), y = hz + 40 + 13 * i; P.line([[x - w, y], [x, y], [x + w, y]], [0, 3.4 - 0.6 * i, 0], [0.52 - 0.13 * i, 0.24 - 0.06 * i, 0.04], { wob: 0 }); }
    ash(P, t + 3, 40);
  }, cam);
  F.cels((P) => P.fill([[700, 553], [1340, 553], [1340, 780], [700, 780]].map(([x, y]) => [x, y, 1]), { col: "#14020a", soft: 16, wob: 0 }));
  const at = { x: 858 + 8 * k, y: 340 - 4 * dim, zoom: 1.4 + 0.035 * k };
  F.cels((P) => {
    P.fill(oval(520, 720, 460, 70), { col: "#08020a", a1: 0.7, soft: 40, wob: 0 });
  }, at);
  const hero = { t, broken: 0.66, lid: 0.66 - 0.28 * dim, shut: t > 1.7, dim: 0.6 + 0.2 * dim, glow: (1 - 0.8 * dim) / (0.4 - 0.2 * dim), yaw: 0.34, pitch: 0.05 + 0.04 * dim, key: "#e8904a", look: [15 * look, 2.5 * look] };
  if (!F.u10) { F.u10 = F.g.target(F.paint.w, F.paint.h); F.u10shadow = F.g.pass(SHADOW); }
  const paint = F.paint;
  F.paint = F.u10; F.g.clear(F.paint, [0, 0, 0, 0]);
  F.cels((P) => bust(P, hero), at);
  F.paint = paint;
  F.g.draw(F.u10shadow, F.paint, { uTex: F.u10, uO: [at.x, at.y, at.zoom] }, "over");
  F.cels((P) => {
    onHead(P, hero, () => {
      P.line([[644, 214], [674, 204], [716, 197], [758, 193], [794, 202]], [0, 4, 4, 3, 0], [1.4, 0.56, 0.06], { wob: 0 });
      P.line([[486, 202], [522, 193], [564, 197], [606, 204], [636, 214]], [0, 2.2, 2.2, 2.2, 0], [0.5, 0.2, 0.03], { wob: 0 });
    });
    lamps(P, t, hero);
  }, at);
  F.cels((P) => {
    // the pillars' last white, a cold edge down the dark side of horn and helmet
    const cold = 1 - smooth(0, 0.4, t);
    if (cold > 0) for (const [q, w] of [[[[702, -128], [668, -70], [634, 2], [612, 40]], 9], [[[612, 36], [548, 48], [490, 90], [452, 160], [442, 244]], 11], [[[442, 250], [446, 330], [470, 400], [520, 436]], 8], [[[370, 452], [320, 500], [296, 590]], 8]]) {
      P.line(q, [0, w * 1.6, w * 1.6, 0], [0.2, 0.3, 0.8], { add: 1, soft: 14, a1: cold, wob: 0 });
      P.line(q, [0, w * 0.6, w * 0.6, 0], [1.9, 2.2, 3], { a1: cold, wob: 0.3 });
    }
    for (let i = 0; i < 9; i++) {
      const u = (t * (0.7 + 0.5 * hash(i)) + hash(i + 3)) % 1, x = [486, 512, 548, 590, 604, 690, 740, 776, 800][i], y = [198, 180, 190, 196, 200, 196, 182, 186, 204][i];
      const fall = y + 210 * u * u;
      P.line([[x, y], [x + 1, mix(y, fall, 0.6)]], [1.6, 0.6], [0.42, 0.46, 0.66], { a1: 0.55 * (1 - u), wob: 0 });
      P.line([[x + 1, fall - 16 - 40 * u], [x + 1, fall]], [0, 2.6], [0.7, 0.76, 1.05], { a1: 0.75 - 0.45 * u, wob: 0 });
    }
    for (let i = 0; i < 16; i++) {
      const u = (t * 0.62 + hash(i + 7)) % 1, m = i % 2 ? 1 : -1, x = 646 + m * (22 + 120 * u + 16 * hash(i)), y = 326 + 26 * u - 100 * u * u * hash(i + 4), r = 9 + 40 * u;
      P.fill(oval(x, y, r, r * 0.6), { col: [0.66, 0.56, 0.64], a1: 0.2 * (1 - u) * smooth(0, 0.14, u), soft: r * 0.8, wob: 6 });
    }
  }, at);
  return { ...LOOK, vig: mix(0.36, 0.46, dim), bloom: 0.5 };
}
