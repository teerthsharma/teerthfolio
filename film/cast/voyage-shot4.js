// 4: the portrait, held. Bust to the left, the whole sail beside him, one gold light from the right that rims him; only cloth, hair, water and eyes move.
// Then (1.2) the soap skin closes: its rim crosses the lens from the left, behind the hat.
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { flat, oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { at, LOOK, star, vortex } from "./voyage-kit.js";

const HIM = { x: 440, y: 352, s: 1.07 };

const SWEEP = glsl`
void main() {
  vec2 p = sheet(); float x = p.x - uB.x - 250. * pow((p.y - 360.) / 360., 2.), a = p.y * .0022 + x * .0016;
  vec3 film = .6 + .55 * cos(6.2832 * (a + .3 * fbm(p * .004 + uT * .5)) + vec3(0., 2.1, 4.2));
  float in_ = smoothstep(4., -4., x), rim = smoothstep(16., 9., abs(x)), al = in_ * (.07 + .4 * exp(x / 140.)) * uK;
  vec3 c = film * al;
  c = mix(c, film * .5 + .85, rim); al = max(al, rim);
  float hi = smoothstep(7., 3., abs(x + 46.)) * smoothstep(.35, .6, noise(vec2(p.y * .012, uT)));
  c += vec3(1.3) * hi; al = min(1., al + hi);
  o = vec4(c, al);
}`;

export function shot4(F, t) {
  if (!F.air.V4_SWEEP) F.shader("V4_SWEEP", SWEEP);
  const skin = ramp(1.2, 1.65, t), rim = -300 + 1800 * skin ** 1.25;
  const d = twos(t), k = outCubic(ramp(0, 1.2, t)), warm = 0.9 + 0.1 * Math.sin(t * 5);
  vortex(F, t, { x: 900, y: 690, flat: 1.8, lum: 1, above: "#17409e", dark: 0.92 });
  const far = { x: 640 + 30 * k, y: 360, zoom: 1.01 + 0.04 * k };
  F.cels((P) => {
    P.fill(oval(1190, 210, 430, 380, 30), { col: [1.0, 0.56, 0.12], add: 1, soft: 320, a1: 0.75 * warm, wob: 0 });
    for (let i = 0; i < 7; i++) { const a = 2.35 + i * 0.19 + 0.02 * Math.sin(t * 3 + i), w = 0.02 + 0.025 * hash(i); P.fill([[1220, 120], [1220 + 1600 * Math.cos(a - w), 120 + 1600 * Math.sin(a - w)], [1220 + 1600 * Math.cos(a + w), 120 + 1600 * Math.sin(a + w)]], { col: [0.5, 0.3, 0.08], add: 1, soft: 26, a1: 0.5, wob: 0 }); }
  }, far);
  F.cels((P) => at(P, { x: 868, y: 318, s: 0.74, ang: 0.04 }, () => S.sail(P, { t, fill: 0.97 + 0.05 * Math.sin(t * 7) }), 640, 340), far);
  F.cels((P) => {
    P.fill(oval(1120, 290, 210, 280, 30), { col: "#ffb040", a1: 0.34, soft: 190, wob: 0 });
    P.fill(oval(600, 330, 180, 300, 30), { col: "#152a78", a1: 0.5, soft: 170, wob: 0 });
    for (const [a, b] of [[[1268, -20], [1010, 700]], [[1150, -20], [1330, 420]]]) { P.line([a, b], [10, 10], H.INK); P.line([a, b], [5, 5], "#e8cb8c"); }
    S.gusts(P, t, { k: 0.45, n: 8, seed: 33 });
    P.fill(oval(1010, 720, 560, 210, 30), { col: "#0a1a5a", a1: 0.62, soft: 130, wob: 0 });
  }, far);
  if (skin > 0) F.sky("V4_SWEEP", { t, b: [rim, 0, 0, 0], k: 1, blend: "over" });
  const him = { x: 640 - 14 * k, y: 360 - 12 * k, zoom: 1 + 0.07 * k };
  const o = { t: d, lid: 0.34 + 0.2 * smooth(0.5, 0.72, d), shade: 0.8, sure: 0.75 + 0.25 * smooth(0.55, 0.8, d), glow: 0.4 * smooth(0.62, 0.85, t), yaw: -0.15, pitch: 0.02 };
  F.cels((P) => {
    // the back light: his own shape in gold, a little toward the sun, then himself over it
    at(P, { ...HIM, x: HIM.x + 13, y: HIM.y - 7 }, () => H.bust(flat(P, [1.55, 1.05, 0.34]), o), 640, 250);
    at(P, HIM, () => H.bust(P, { ...o, rim: "#7fd8ff" }), 640, 250);
  }, him);
  if (skin > 0) F.cels((P) => { const x = rim - 120; P.fill(oval(HIM.x - 70, HIM.y - 20, 74, 82), { col: [0.1 + 0.25 * Math.sin(x * 0.012) ** 2, 0.3, 0.45], add: 1, soft: 60, a1: Math.max(0, 1 - Math.abs(x - HIM.x + 70) / 420), wob: 0 }); }, him);
  F.cels((P) => {
    const g = ramp(0.66, 0.98, t);
    if (g > 0 && g < 1) star(P, HIM.x + 66, HIM.y - 34, 34 * Math.sin(Math.PI * g));
    const sag = 6 * Math.sin(t * 6);
    P.line([[30, -40], [96 + sag, 320], [46, 780]], [40, 46, 52], "#06103a", { soft: 8, wob: 0 });
    P.line([[22, -40], [86 + sag, 320], [36, 780]], [4, 7, 9], "#ffcf70", { soft: 5, a1: 0.7, wob: 0 });
  }, { x: 640, y: 360, zoom: 1 + 0.14 * k });
  F.cels((P) => {
    const swell = [[590, 800, 1], [622, 660], [676, 572], [724, 536], [794, 520], [842, 532, 1], [930, 514], [1040, 526], [1100, 534, 1], [1190, 504], [1290, 496], [1360, 508, 1], [1360, 800, 1]];
    P.fill(swell, { col: "#0a1650", ink: "#03071f", inkW: 8, wob: 0 });
    for (const q of [[[696, 548], [762, 524], [836, 529]], [[866, 524], [950, 514], [1056, 528]], [[1124, 522], [1220, 498], [1336, 504]]]) P.line(q, [0, 7, 0], "#3d74c8", { wob: 0 });
    for (let i = 0; i < 22; i++) { const x = 1340 - ((hash(i + 8) + t * (0.12 + 0.1 * hash(i))) % 1) * 1400, y = 90 + 370 * hash(i + 2) + 12 * Math.sin(t * 4 + i), r = 1.5 + 3.5 * hash(i + 5) ** 2; P.fill(oval(x, y, r, r, 8), { col: [1.8, 1.4, 0.6], wob: 0 }); }
  });
  return { ...LOOK, bars: 0.095, vig: 0.34, bloom: 0.45, knee: 0.98, tint: [1.04, 0.99, 0.95] };
}
