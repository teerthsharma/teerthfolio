// Shot 11, 13.1 to 15.1 s: he stands behind the enemy, turned away, eyes shut. The red blade falls in two; the floor finishes.
// One huge place with a face near: the camera draws back from him as the colour runs from the tall one's feet to every wall.
import { mix } from "../painter.js";
import { burst, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { debris, dust, DROP, hall, hash, LOOK, oval, place, sparks } from "./sealda-kit.js";

const HOR = 236, FOOT = [430, 470], CUT_AT = [572, 199];
const ground = (x, y) => { const z = 1700 / (y - HOR + 100); return [((x - 640) * z) / 920, z * 0.55]; };
const SEED = ground(...FOOT);

// the floor over the hall's, lit hard as the wave takes it. uA: horizon, seed; uB.x: the wave's age
const FLOOR = glsl`
void main() {
  vec2 p = sheet(); float fy = p.y - uA.x, age = uB.x, z = 1700. / (max(fy, 0.) + 100.);
  vec2 w = vec2((p.x - 640.) * z / 920., z * .55), seed = uA.yz;
  float R = max(age, 0.) * 7. + max(age, 0.) * age * 6.;
  if (fy <= 0.) {
    float k = smoothstep(.12, 1., age), up = exp(fy / 150.), a = fbm(vec2(p.x * .004 - uT * .05, 3.)) * 3.;
    vec3 c = .5 + .5 * cos(6.2832 * (a + vec3(0., .33, .66)));
    o = vec4(c * up * k * .34 + vec3(.6, .8, 1.) * exp(fy / 9.) * k * .7, 0.); return;
  }
  vec2 g = vec2(1., 1.732), a = mod(w, g) - g * .5, b = mod(w - g * .5, g) - g * .5, h = dot(a, a) < dot(b, b) ? a : b, id = w - h - g * .5, mid = id + g * .5;
  float hex = max(abs(h.x), dot(abs(h), vec2(.5, .866))), edge = .5 - hex;
  float r_ = floor(id.y / .866 + .5), q_ = floor(id.x - r_ * .5 + .5), k = mod(q_, 2.) + 2. * mod(r_, 2.);
  vec3 tint = k < .5 ? vec3(1., .66, .08) : k < 1.5 ? vec3(.02, .82, .7) : k < 2.5 ? vec3(1., .14, .4) : vec3(.4, .24, 1.);
  float d = distance(mid, seed), on = step(d, R), front = on * exp(-(R - d) * .9) * (1. - smoothstep(.9, 1.5, age)), pop = on * exp(-(R - d) * .35);
  float old = step(distance(mid, vec2(-1.7, 4.2)), 2.2) + step(distance(mid, vec2(1.4, 5.6)), 2.6) + step(distance(mid, vec2(-2.3, 6.)), 3.2) + step(distance(mid, vec2(2.1, 3.7)), 3.2) + step(distance(mid, vec2(.2, 4.7)), 3.);
  float shine = .78 + .34 * fbm(vec2(p.x * .012, p.y * .02));
  vec3 base = mix(vec3(.022, .026, .062), tint * .2, min(old, 1.));
  vec3 lit = tint * (.56 + .26 * pop) * shine + tint * smoothstep(.2, .07, edge) * .3 + vec3(1) * smoothstep(.1, .075, edge) * smoothstep(.05, .075, edge) * .22;
  lit *= 1. - .25 * smoothstep(-.3, .35, h.y);
  vec3 c = mix(base, lit, on) + (tint * 1.6 + .5) * front;
  float joint = smoothstep(.045, .022, edge);
  c = mix(c, mix(vec3(.004, .004, .012), vec3(.02, .05, .12), on), joint);
  c += vec3(.04, .09, .18) * smoothstep(.07, .045, edge) * smoothstep(.02, .045, edge) * (1. - on);
  c *= 1. - .35 * smoothstep(9., 17., z);
  c += vec3(.3, .42, .8) * exp(-fy / 18.) * .5;
  o = vec4(c, 1.);
}`;

export function shot11(F, t) {
  if (!F.air.SD_S11) F.shader("SD_S11", FLOOR);
  const now = 13.1 + t, age = now - DROP, back = smooth(0.72, 1.35, t), push = smooth(0, 0.72, t);
  const cam = { x: mix(mix(752, 728, push), 640, back), y: mix(mix(392, 384, push), 360, back), zoom: mix(mix(1.2, 1.26, push), 1.0, back), roll: mix(0.035, 0.012, back) };
  hall(F, now, { foe: 0.15, hor: HOR, R: 235, win: [430, 120], broke: 1, cam });
  F.sky("SD_S11", { t: now, a: [HOR, SEED[0], SEED[1]], aa: 1, b: [age, 0, 0, 0], blend: "over", ...cam });
  F.cels((P) => {
    const road = [[96, 318], [300, 424], [FOOT[0] + 70, FOOT[1] + 26], [700, 590], [900, 690]], a1 = 1 - 0.45 * ramp(0.2, 1.6, t);
    P.line(road, [8, 40, 70, 110, 150], [0.06, 0.5, 0.2], { add: 1, soft: 40, a1: a1 * 0.8, wob: 4 });
    for (const [dy, w] of [[-13, 7], [15, 5]]) P.line(road.map(([x, y], i) => [x, y + dy * (0.4 + i * 0.3)]), [0, w * 0.5, w, w * 1.6, w], [0.5, 2.1, 0.8], { a1, wob: 3 });
    for (let i = 0; i < 40; i++) { const u = hash(i + 3) * 3.999, j = Math.floor(u), f = u - j, x = mix(road[j][0], road[j + 1][0], f) + 40 * (hash(i + 9) - 0.5), y = mix(road[j][1], road[j + 1][1], f) - ((t * (30 + 70 * hash(i)) + 60 * hash(i + 5)) % 90), r = 1.4 + 3 * hash(i + 17) ** 2; P.fill(oval(x, y, r, r, 6), { col: [0.8, 2.4, 1.1], a1, wob: 0 }); }
    P.fill(oval(FOOT[0], FOOT[1] + 4, 150, 24), { col: "#000000", a1: 0.75, soft: 16 });
  }, cam);
  F.cels((P) => debris(P, now, { from: [180, 160], k: 0.9 }), cam);
  F.cels((P) => P.with(place(FOOT[0], FOOT[1] - 205, 0.5, 640, 330), () => vader(P, { t, saber: 1, cut: age >= 0 ? age : -1, halo: 0.75, feet: true, fog: false })), cam);
  F.cels((P) => {
    const [x, y] = CUT_AT;
    if (age > -0.09 && age < 0.04) P.line([[x - 150, y + 70], [x + 150, y - 70]], [0, 12, 0], [2.4, 3.2, 2.6], { wob: 0 });
    if (age >= 0 && age < 0.3) { sparks(P, t, x, y, 0.34 * (1 - age / 0.3), 34); burst(P, age, x, y, 18, 420, "#ff6a4a", 9); }
  }, cam);
  const eyes = ramp(1.3, 1.5, t), lift = 1 - smooth(1.2, 1.5, t);
  F.cels((P) => {
    P.fill(oval(1005, 716, 300, 50), { col: "#000000", a1: 0.7, soft: 30 });
    const k = smooth(0.15, 0.6, age);
    P.fill(oval(1000, 640, 330, 190), { col: [0.34, 0.14, 0.3], add: 1, soft: 150, a1: k * 0.6, wob: 0 });
    P.with(place(1012, 430 + 5 * lift, 0.95, 602, 422), () => bust(P, { t: twos(t), shut: t < 1.3, open: mix(0.2, 0.42, eyes), stick: false, arm: false, droop: 26 * lift }, turn({ yaw: 0.24, pitch: 0.09 * lift + 0.02, roll: 0.04 })));
    const g = Math.max(0, 1 - Math.abs(t - 1.52) * 9);
    if (g > 0) P.fill([[1078 - 70 * g, 406], [1078, 403], [1078 + 70 * g, 406], [1078, 409]].map((q) => [...q, 1]), { col: [2.6, 3.2, 2.4], wob: 0 });
    dust(P, t, [0.7, 1.4, 1.0], 36, 37);
  }, cam);
  const flash = 0.34 * Math.max(0, 1 - Math.abs(age - 0.03) * 18);
  return { ...LOOK, bloom: 0.5 + 0.2 * outCubic(age / 0.4) * (1 - ramp(0.4, 1.1, age)), flash, flashC: [1, 0.8, 0.7], zoomBlur: age >= 0 ? 0.05 * Math.max(0, 1 - age * 6) : 0, zoomAt: [0.3, 0.6] };
}
