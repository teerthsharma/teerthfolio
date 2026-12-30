// 8, a screen of fog with a shape in it: he looks, lowers the gun, REFUSED, and then only the weather moves. Light: the fog, from the right.
import { city, LOOK, PALE, rain } from "./enforcer-seal-kit.js";
import { gun, head, oval, suit, TEAL, verdict } from "./enforcer-seal.js";
import { turn } from "./seal-head.js";
import { glsl } from "../gl.js";
import { outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const DOWN = 0.5, STILL = 1.15;
const FACE = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];

// uK 0: the hung screen, its fog and the shape in it, and what spills out. uK 1: the thin fog crawling in front of him
const FOG = glsl`
float quad(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d) {
  vec2 v[4] = vec2[4](a, b, c, d); float best = 1e12, s = 1.;
  for (int i = 0, j = 3; i < 4; j = i, i++) {
    vec2 e = v[j] - v[i], w = p - v[i], q = w - e * clamp(dot(w, e) / dot(e, e), 0., 1.); best = min(best, dot(q, q));
    bvec3 k = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x); if (all(k) || all(not(k))) s = -s;
  }
  return s * sqrt(best);
}
float blob(vec2 p, vec2 c, vec2 r) { return (length((p - c) / r) - 1.) * min(r.x, r.y); }
float join(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
void main() {
  vec2 p = sheet(); float t = uT;
  vec2 w = vec2(fbm(p * .006 + vec2(t * .35, 0)), fbm(p * .006 + vec2(3.1, -t * .25))) - .5;
  if (uK > .5) {
    float band = (smoothstep(440., 660., p.y + 60. * w.y) + .35 * smoothstep(900., 1280., p.x)) * (1. - smoothstep(420., 500., p.y) * smoothstep(560., 760., p.x));
    float a = band * smoothstep(.34, .72, fbm9(p * vec2(.0032, .0075) + w * .8 + vec2(t * .22, 0.))) * .5;
    o = vec4(vec3(.5, .63, .66) * a, a); return;
  }
  float d = quad(p, vec2(704, 70), vec2(1238, 40), vec2(1214, 462), vec2(728, 436));
  vec2 c = vec2(968, 250);
  float near = fbm9(p * .0042 + w * 1.9 - vec2(t * .16, t * .04));
  vec3 fog = mix(vec3(.2, .31, .35), vec3(.82, .9, .91), smoothstep(.28, .74, near)) * (.74 + .5 * exp(-length((p - c) * vec2(1, 1.15)) / 230.));
  vec2 q = p + w * 52.; float m = sin(t * 2.3), n = sin(t * 1.7 + 2.);
  float s = join(blob(q, c + vec2(10. * n, -86. - 14. * m), vec2(48. + 8. * m, 54)), blob(q, c + vec2(0, 66), vec2(76. + 18. * n, 128)), 46.);
  s = join(s, blob(q, c + vec2(-88. - 26. * m, 40. - 50. * n), vec2(48, 22)), 40.);
  s = join(s, blob(q, c + vec2(78. + 30. * n, 110. + 30. * m), vec2(56, 24)), 40.);
  s = join(s, blob(q, c + vec2(34. + 20. * m, -148. + 40. * max(n, 0.)), vec2(14, 40)), 24.);
  fog = mix(fog, vec3(.04, .09, .13), smoothstep(30., -26., s) * (.76 + .2 * smoothstep(.3, .7, near)));
  fog += vec3(.16, .26, .28) * exp(-abs(s - 30.) / 16.) * smoothstep(.4, .65, fbm(p * .02 + t * .4));
  fog = mix(fog, vec3(.78, .87, .89), .34 * smoothstep(.48, .82, fbm9(p * vec2(.005, .008) + vec2(t * .34, 0.) - w)));
  fog *= .93 + .07 * sin(p.y * 1.4 + t * 8.);
  fog *= .55 + .45 * smoothstep(0., 70., -d);
  float inside = smoothstep(1., -1., d);
  vec3 col = fog * inside;
  float band = smoothstep(17., 15., d) * (1. - inside);
  col += mix(vec3(.02, .045, .06), vec3(.1, .2, .23), smoothstep(-200., 200., c.y - p.y)) * band;
  col += vec3(.75, .95, .95) * smoothstep(2.6, .6, abs(d)) + vec3(.3, .55, .6) * smoothstep(1.8, .4, abs(d - 16.));
  float out_ = max(d, 0.);
  float spill = smoothstep(.34, .78, fbm9(p * vec2(.0036, .0085) + w * 1.2 + vec2(t * .2, -t * .02))) * exp(-out_ / 240.) * (1. - inside) * smoothstep(150., 380., p.y) * (1. - smoothstep(440., 490., p.y));
  col += vec3(.4, .54, .58) * spill * .55 + vec3(.14, .27, .31) * exp(-out_ / 95.) * (1. - inside) * (1. - band) * .8 * (1. - smoothstep(440., 500., p.y));
  o = vec4(col, max(inside, max(band, spill * .5)));
}`;

// his head without the gun-side rim: in this shot the light is all on the other side
const unlit = (P) => { const Q = Object.create(P); Q.line = (q, w, col, f) => { if (col !== "#dcfff8") P.line(q, w, col, f); }; Q.fill = (q, f = {}) => { if (f.col !== TEAL) P.fill(q, f); }; return Q; };

export function shot8(F, t) {
  if (!F.air.US_FOG8) F.shader("US_FOG8", FOG);
  const hush = Math.min(t, STILL), look = smooth(0.04, 0.3, t), low = smooth(DOWN, DOWN + 0.46, t), k = outCubic(ramp(0, STILL, t));
  const cam = { x: mix(850, 815, k), y: mix(316, 284, k), zoom: mix(1.24, 1.38, k), roll: -0.02 };
  city(F, t, { win: [96, 190], cam: { zoom: 1.08 + 0.03 * k, x: 620 } });
  F.cels((P) => rain(P, t, 45, 0.2, { seed: 4 }), cam);
  F.sky("US_FOG8", { t, k: 0, blend: "over", zoom: 1 + 0.035 * k, x: 670, y: 340 });
  const hold = turn({ yaw: 0.2 * look, pitch: -0.04 - 0.06 * low, roll: 0.07 - 0.03 * look });
  const o = { t: hush, open: 0.86 - 0.14 * smooth(0.9, 1.1, t), look: [6 * smooth(0, 0.18, t), 0] };
  F.cels((P) => {
    suit(P);
    P.with(hold, () => {
      head(unlit(P), o);
      const on = { clip: FACE, wob: 0 };
      P.fill([[480, 90], [600, 90], [584, 190], [602, 280], [560, 420], [480, 420]], { ...on, col: "#020611", a1: 0.62 * look, soft: 22, z: 42 });
      P.fill(oval(782, 252, 92, 190), { ...on, col: [0.34, 0.5, 0.54], add: 1, soft: 64, a1: 0.85, z: 42 });
      for (const q of [[[690, 62], [728, 74], [754, 98]], [[764, 118], [786, 148], [794, 180]], [[786, 214], [796, 240], [806, 262]]]) P.line(q, [0, 7, 0], [1.1, 1.45, 1.5], { a1: look, z: 43 });
    });
    P.line([[730, 388], [796, 426], [870, 456], [930, 478]], [0, 7, 7, 0], [1.1, 1.4, 1.45], { a1: 0.9 });
    P.line([[734, 396], [796, 434], [890, 470]], [0, 44, 0], [0.35, 0.55, 0.6], { add: 1, soft: 34, a1: 0.3 });
    const gx = mix(404, 372, low), gy = mix(356, 488, low), ang = mix(0.04, -1.3, low), shut = smooth(DOWN + 0.1, DOWN + 0.46, t);
    gun(P, gx, gy, { t: hush, s: 1.02, ang, open: 1 - shut, big: false, ring: 1 - shut });
    const puff = ramp(DOWN + 0.44, STILL + 0.3, t);
    if (puff > 0 && puff < 1) for (let i = 0; i < 5; i++) P.fill(oval(gx - 180 + 20 * i - 40 * puff, gy - 56 - 26 * i * puff - 60 * puff, 16 + 46 * puff, 12 + 30 * puff), { col: "#bcd2d4", a1: 0.2 * (1 - puff), soft: 18, wob: 0 });
    const [x, y] = hold(576 + o.look[0], 207, 14), ringK = ramp(0.84, 1.04, t);
    verdict(P, { x, y, rx: 112, ry: 106, t: hush, k: ringK, word: t > 0.99 ? "REFUSED" : "", col: PALE, ink: "#ffffff", h: 34, w: 4.4 });
    const pulse = ramp(1.02, 1.36, t);
    if (pulse > 0 && pulse < 1) P.line([...oval(x, y, 114 + 230 * outCubic(pulse), 108 + 220 * outCubic(pulse), 48), oval(x, y, 114 + 230 * outCubic(pulse), 108 + 220 * outCubic(pulse), 48)[0]], [7 * (1 - pulse), 7 * (1 - pulse)], PALE, { a1: 0.6 * (1 - pulse), wob: 0 });
  }, cam);
  F.sky("US_FOG8", { t, k: 1, blend: "over" });
  // below the screen everything falls to one dark tone, for the line
  const CALM = [[700, 512, 1], [1400, 490, 1], [1400, 800, 1], [760, 800, 1]];
  F.cels((P) => {
    P.fill(CALM, { col: "#03090f", a1: 0.93, soft: 46, wob: 0 });
    const Q = Object.create(P);
    Q.line = (q, w, col, f) => P.line(q, w, col, { ...f, cut: CALM });
    rain(Q, t, 70, 0.38, { seed: 11 });
  });
  return { ...LOOK, bloom: 0.45, knee: 1, sat: 1, vig: 0.52 };
}
