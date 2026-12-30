// The thing turns. One yellow eye opens. The bands stop. All the eyes open at once and look, and then nothing moves for two seconds.
import { angel } from "./unit-seal-enemy.js";
import { LOOK, oval } from "./unit-seal-kit.js";
import { glsl } from "../gl.js";
import { hash, outCubic, ramp, smooth } from "../fx.js";

const AIR = glsl`
const vec2 O = vec2(752, 104);
float cloud(vec2 p, float y, float h, float s) {
  float n = fbm(vec2(p.x * .0042 + uT * s, p.y * .03)), w = fbm(vec2(p.x * .016 + uT * s * 2., p.y * .06 + 7.));
  return smoothstep(1., .0, abs(p.y - y - 26. * (n - .5)) / (h * (.25 + 1.5 * n * n))) * smoothstep(.25, .6, n * .7 + w * .4);
}
void main() {
  vec2 p = sheet(), d = (p - O) / 410.;
  float r = length(d), sea = step(600., p.y);
  vec3 add = vec3(0); float a = 0.;
  float crown = smoothstep(330., -30., p.y + 90. * (fbm(p * .006 + uT * .03) - .5));
  float far = max(crown * .88, .7 * smoothstep(330., 860., length((p - vec2(752, 200)) * vec2(.82, 1.15))));
  vec3 c = vec3(.012, .003, .016); a = far * (1. - sea);
  float up = smoothstep(250., 590., p.y) * (1. - sea);
  add += vec3(.17, .008, .018) * up * up * (.5 + .5 * uK);
  float belly = smoothstep(.12, -.02, abs(r - .965) - .04) * smoothstep(.1, .95, d.y);
  add += vec3(.2, .02, .03) * belly * (.55 + .45 * uK) + vec3(.07, .004, .008) * smoothstep(1.05, .7, r) * smoothstep(.35, 1.05, d.y);
  float c1 = cloud(p, 318., 26., .022), c2 = cloud(p + vec2(520, 0), 452., 30., -.008), c3 = cloud(p + vec2(90, 0), 530., 40., .006);
  float cl = max(max(c1, c2 * .9), c3 * .8) * (1. - sea) * smoothstep(575., 550., p.y);
  float under = max(cloud(p - vec2(0, 9), 318., 20., .022), cloud(p + vec2(520, -12), 452., 26., -.008));
  c = mix(c, vec3(.05, .008, .03) + vec3(.34, .02, .035) * smoothstep(300., 560., p.y) * under, cl);
  a = a + cl * (1. - a);
  float haze = smoothstep(430., 565., p.y) * smoothstep(592., 560., p.y) * (.35 + .5 * smoothstep(.3, .7, fbm(p * vec2(.005, .02) - vec2(uT * .02, 0))));
  c = mix(c, vec3(.17, .016, .035), haze); a = a + haze * .65 * (1. - a);
  if (sea > 0.) {
    float y = p.y - 600., bx = floor((p.x + 6. * noise(vec2(p.x * .02, y * .2 - uT))) / 9.);
    float line = step(.66, hash(vec2(floor(y / 3.), bx * .17 + floor(uT * 5.))));
    add += vec3(1.1, .05, .06) * uK * line * exp(-pow((p.x - 735.) / 230., 2.)) * exp(-y / 60.) * smoothstep(.3, .8, noise(vec2(p.x * .045, 1.)));
  }
  o = vec4(c * a + add, a);
}`;

// a pole right by the lens, its wires, and the one lamp on it that gives out while the thing looks
function street(P, t) {
  const night = { col: "#06020a", wob: 0.3 };
  const lamp = t < 1.55 ? 1 : t < 2.15 ? (hash(Math.floor(t * 24)) > 0.45 ? 1 : 0.12) : 0;
  P.fill([[126, 760, 1], [140, 250, 1], [154, 250, 1], [176, 760, 1]], night);
  for (const [y, w] of [[272, 84], [318, 66]]) {
    P.fill([[146 - w, y - 5, 1], [146 + w, y - 9, 1], [146 + w, y + 1, 1], [146 - w, y + 5, 1]], night);
    for (const k of [-0.86, -0.45, 0.45, 0.86]) P.fill(oval(146 + k * w, y - 12 - 2 * k, 4.5, 7, 8), night);
  }
  for (const [x, y, x1, y1, sag] of [[218, 262, 1340, 400, 150], [182, 310, 1340, 500, 108], [74, 266, -60, 236, 14], [218, 262, 1340, 340, 190]]) P.line(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [x + (x1 - x) * u, y + (y1 - y) * u + sag * 4 * u * (1 - u)]; }), [3.2, 2.6, 3.2], "#06020a", { wob: 0 });
  P.line([[152, 372], [196, 356], [238, 366]], [9, 7, 6], "#06020a");
  P.fill([[222, 362, 1], [258, 362, 1], [270, 380], [210, 380]], night);
  if (lamp) {
    P.fill([[220, 380, 1], [260, 380, 1], [352, 760, 1], [128, 760, 1]], { col: [0.2, 0.11, 0.03], add: 1, soft: 30, a1: 0.55 * lamp, wob: 0 });
    P.fill(oval(240, 381, 17, 7), { col: [2.6 * lamp, 1.8 * lamp, 0.7 * lamp], wob: 0 });
    P.fill(oval(240, 384, 44, 34), { col: [0.5, 0.28, 0.07], add: 1, soft: 30, a1: lamp, wob: 0 });
    for (let i = 0; i < 8; i++) { const a = t * (2 + hash(i)) + i * 2.4; P.fill(oval(240 + (16 + 22 * hash(i + 3)) * Math.cos(a), 390 + 16 * Math.sin(a * 1.3 + i), 1.5, 1.5, 6), { col: [1.6, 1.3, 0.7], a1: lamp, wob: 0 }); }
  }
}

export function shot4(F, t) {
  if (!F.air.U4_AIR) F.shader("U4_AIR", AIR);
  const spin = 0.5 - 0.42 * (1 - outCubic(ramp(-0.3, 0.65, t))), open = smooth(0.72, 0.8, t), k = ramp(0.8, 2.7, t);
  const cam = { x: 716, y: 348 - 7 * k, zoom: 1.15 + 0.012 * ramp(0, 0.7, t) + 0.05 * ramp(0.7, 2.7, t) };
  angel(F, Math.min(t, 0.7), { open, spin, first: smooth(0.18, 0.5, t), cam });
  F.sky("U4_AIR", { t: 3 + t, k: open, blend: "over", ...cam });
  F.cels((P) => street(P, t), { x: 640, y: 360 - 5 * k, zoom: 1 + 0.035 * ramp(0, 2.7, t) });
  return { ...LOOK, vig: 0.45, bloom: 0.6, knee: 0.9, flash: 0.6 * Math.max(0, 1 - Math.abs(t - 0.73) * 14), flashC: [0, 0, 0] };
}
