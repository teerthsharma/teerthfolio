// Shot 8, the line, a bust, then the pup. Six false stars go out one by one behind the three witnesses who told the truth, who stand near
// and lit; his glasses clear; he turns to lamp light that shrinks back into the pup, and the glasses go up where they came from.
import { burst, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { CLEAN, homeward, oval } from "./hero-kit.js";
import { bowtie } from "./bowtie-seal.js";
import { bubble, drapes, dust, FILM, flood, glow, pic, place, PUP, ROW, truthful } from "./bowtie-seal-kit.js";
import { spectacles } from "./bowtie-seal-shot1.js";
import { gallery, witness } from "./bowtie-seal-shot2.js";
import { figure, portrait, star } from "./bowtie-seal-shot3.js";

const HOME = 1.6, CLEANED = 2.85;
const NEAR = [268, 640, 1012], FAR = [152, 405, 525, 755, 878, 1128], FLOOR = 566;

// three lamps from above: uA the three feet, uB.x the floor, uK how far up
const SHAFTS = glsl`
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int i = 0; i < 3; i++) {
    float x = i == 0 ? uA.x : i == 1 ? uA.y : uA.z, u = (p.y + 90.) / (uB.x + 90.), w = mix(30., 158., clamp(u, 0., 1.)), v = p.x - x - float(i - 1) * 90. * (1. - u);
    float cone = smoothstep(w, w * .7, abs(v)) * smoothstep(1.03, .97, u);
    float air = .24 + .24 * fbm(vec2(v * .025, p.y * .006 - uT * .6)) + .34 * pow(noise(vec2(v / w * 5. + float(i) * 9., uT)), 3.);
    c += vec3(1., .8, .45) * exp(-pow((abs(v) - w * .84) / 3., 2.)) * .12 * smoothstep(1., .4, u);
    float e = length((p - vec2(x, uB.x - 6.)) * vec2(1., 4.2));
    c += vec3(1., .62, .2) * cone * air + vec3(1., .58, .18) * smoothstep(176., 120., e) * .42 + vec3(1., .75, .4) * exp(-pow((e - 162.) / 7., 2.)) * .25;
    vec2 g = floor((p + vec2(0, uT * 22.)) / 17.), h = hash2(g);
    if (h.x < .12) c += vec3(1.2, .85, .4) * cone * smoothstep(2.6, .6, length(p + vec2(0, uT * 22.) - (g + .2 + .6 * hash2(g + 5.)) * 17.)) * (.5 + .5 * sin(uT * 9. + h.y * 40.));
  }
  o = vec4(c * uK, 0);
}`;

const shade = (P, x, y, s) => P.fill(oval(x, y - 112 * s, 120 * s, 160 * s), { col: "#0a0838", a1: 0.52, soft: 30 * s, wob: 0 });

// the witnesses are shot 2's pups; here each sits its own way
const TILT = [-0.09, 0.04, 0.11, -0.05, 0.15, 0.02, -0.12, 0.07, -0.03];
const sat = (P, x, y, k, s, t, o) => place(P, x, y, k, () => witness(P, { i: s.i, t: twos(t), card: s.pic, ...o }), TILT[s.i]);

function line(F, t) {
  if (!F.air.BOW_SHAFTS) F.shader("BOW_SHAFTS", SHAFTS);
  const push = outCubic(ramp(0, 1.05, t)), cam = { x: 640, y: 366 - 6 * push, zoom: 1.0 + 0.075 * push }, lit = smooth(0.1, 0.8, t);
  gallery(F, t, { cam: [0, 3, -6 + 0.5 * push], ang: 0, horizon: 118 });
  F.cels((P) => flood(P, "#05031a", 0.18 + 0.34 * lit), cam);
  F.sky("BOW_SHAFTS", { t, a: NEAR, b: [FLOOR, 0, 0, 0], k: 0.5 + 0.5 * smooth(0.15, 0.85, t) + 0.25 * Math.exp(-Math.abs(t - 0.82) * 11), blend: "add", ...cam });
  const no = ROW.filter((s) => !truthful(s)), yes = ROW.filter(truthful);
  F.cels((P) => {
    no.forEach((s, n) => {
      const x = FAR[n], y = 316 + 6 * (n % 2), gone = 0.13 + 0.11 * n, age = t - gone, by = y - 180, out = age >= 0;
      glow(P, x, y - 6, 74, 16, [0.3, 0.36, 0.8], 0.4);
      sat(P, x, y, 0.53, s, t, { mood: s.i === 4 ? "sleep" : out ? (age < 0.12 ? "shock" : "shut") : "calm", key: out ? "#4a5698" : "#9fb0ff" });
      if (out) shade(P, x, y, 0.53);
      if (!out) { const q = 1 + 0.28 * smooth(-0.08, 0, age); bubble(P, x, by, 47 * q, s.say, { tail: [0.05, 1.45] }); return; }
      if (age < 0.085) { glow(P, x, by, 130, 130, [1.0, 0.75, 0.3], 0.9); star(P, x, by, 128 - 420 * age, [2.1, 2, 1.7], 0.14); pic(P, "star", x, by, 40 + 160 * age); }
      else pic(P, "star", x + 14 * ramp(0, 0.3, age) * (n % 2 ? 1 : -1), by + 26 * outCubic(ramp(0.05, 0.3, age)), 26, { dim: 1 });
      burst(P, age, x, by, 16, 130, age < 0.16 ? [1.8, 1.3, 0.4] : "#6c6894", n * 7);
      const ring = oval(x, by, 26 + 240 * age, 24 + 220 * age, 28), f = 1 - ramp(0, 0.22, age);
      if (f > 0) P.line([...ring, ring[0], ring[1]], [5 * f, 5 * f], [1.4, 1.2, 0.9], { a1: f, wob: 0 });
    });
  }, cam);
  F.cels((P) => {
    yes.forEach((s, i) => {
      const x = NEAR[i], hop = Math.sin(Math.PI * ramp(0.78 + 0.05 * i, 1.0 + 0.05 * i, t)), sq = 1 + 0.07 * hop, up = 14 * hop;
      const by = FLOOR - 356 - up - (s.i === 5 ? 14 : 0), pulse = ramp(0.78 + 0.05 * i, 1.04 + 0.05 * i, t);
      P.with((a, b) => [x + (a - x) * (2 - sq), FLOOR + (b - FLOOR) * sq], () => sat(P, x, FLOOR - up, 1.06, s, t, { mood: t > 0.78 ? "glad" : "calm", key: "#ffbe6a", fine: true }));
      glow(P, x, by, 120, 100, [1.0, 0.62, 0.15], 0.25 + 0.3 * smooth(0.6, 0.85, t));
      if (pulse > 0 && pulse < 1) for (let k = 0; k < 12; k++) { const g = (k / 12) * 6.2832 + i, a = 78 + 56 * outCubic(pulse), b = a + 34 * (1 - pulse); P.line([[x + a * Math.cos(g), by + a * Math.sin(g)], [x + b * Math.cos(g), by + b * Math.sin(g)]], [0, 7 * (1 - pulse), 0], [1.9, 1.45, 0.55], { wob: 0 }); }
      bubble(P, x, by, 60 * (1 + 0.13 * Math.sin(Math.PI * ramp(0.76 + 0.05 * i, 0.96 + 0.05 * i, t))), s.say, { tail: [0.05, 1.4] });
    });
  }, cam);
  F.cels(drapes);
  dust(F, t);
}

// the change back, drawn over homeward's flat shape: a line of light runs down him and leaves a shape that keeps his face
function turned(F, t, cam, s, pop) {
  const a = t - HOME, k = mix(0.46, 0.09, s);
  if (pop >= 0 || a < 0.04) return;
  figure(F, (P) => place(P, PUP[0] - 640 * k, PUP[1] + mix(118, 44, s) - 700 * k, k, () => bowtie(P, { t: twos(t), open: 0.58, flash: [0, 0], pose: "rest" })), cam, { t, uWhite: 1, uWipe: mix(-20, 760, ramp(0.04, 0.2, a)), uHalo: 0.3 });
}

export function shot8(F, t) {
  if (t < 1.05) { line(F, t); return { ...FILM, flash: 0.25 * Math.max(0, 1 - t * 10) }; }
  if (t < HOME) {
    const a = t - 1.05, white = 1 - smooth(0.1, 0.32, a), cam = { x: 646, y: 281 - 10 * a, zoom: 1.12 + 0.2 * outCubic(ramp(0, 0.55, a)) };
    portrait(F, t, { open: 0.66 - 0.16 * smooth(0.34, 0.5, a), roll: -0.05, flash: [white, white], slide: 0.2, pose: "rest" }, { cam });
    const g = Math.sin(Math.PI * ramp(0.24, 0.5, a));
    if (g > 0) F.cels((P) => { star(P, 796, 188, 92 * g); star(P, 796, 188, 34 * g, [2, 2, 2], 0.2); }, cam);
    return { ...FILM, bloom: 0.45, flash: 0.3 * Math.max(0, 1 - a * 10) };
  }
  if (t >= CLEANED) { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; }
  const look = homeward(F, t, {
    t0: HOME, pup: PUP, tint: [0.16, 0.2, 0.5], light: [1.12, 1.04, 0.84], glow: [0.95, 0.55, 0.12], spark: "#ffe28a",
    draw: (D, o) => bowtie(D, { t: o.t, open: 0.58, flash: [0, 0], pose: "rest" }),
    extra: (F, t, cam, s, pop) => { turned(F, t, cam, s, pop); F.cels((P) => {
      const a = t - HOME;
      if (pop < 0) for (let i = 0; i < 46; i++) {
        const v = (hash(i + 4) + a * 1.9) % 1, g = hash(i + 9) * 6.2832 + 2.6 * v, R = (1 - v) * (150 + 190 * hash(i + 1)) * (1 - 0.6 * s), x = PUP[0] + R * Math.cos(g), y = PUP[1] - 40 + R * Math.sin(g) * 0.7;
        P.line([[x + 26 * Math.cos(g - 0.4) * (1 - v), y + 20 * Math.sin(g - 0.4) * (1 - v)], [x, y]], [0, 5 * v], [1.9, 1.4, 0.55], { wob: 0 });
      }
      if (pop < 0) return;
      const u = ramp(0, 0.5, pop), f = 1 - ramp(0.32, 0.5, pop), x = PUP[0] + 10 * Math.sin(u * 5), y = PUP[1] - 36 - 130 * outCubic(u);
      if (f > 0) { glow(P, x, y, 70, 44, [1.0, 0.7, 0.25], 0.5 * f); spectacles(P, x, y, -0.25 * u, { s: mix(0.5, 1, outBack(ramp(0, 0.16, pop))), turnK: Math.cos(u * 9.42), a1: f }); }
      const g = Math.sin(Math.PI * ramp(0.34, 0.56, pop));
      if (g > 0) star(P, PUP[0], PUP[1] - 166, 46 * g);
    }, cam); },
  });
  // the kit's second flash would veil the change back itself
  if (Math.abs(t - HOME - 0.2) < 0.08) look.flash *= 0.25;
  return look;
}
