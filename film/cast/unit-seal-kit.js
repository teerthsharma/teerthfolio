// What the Leopard film's shots share: the night over the red sea, the field, the falling spears, the stars under the glass, the portrait.
import { glsl } from "../gl.js";
import { bust, flipper, KEY } from "./unit-seal.js";
import { loadEnemy, SKYLINE } from "./unit-seal-enemy.js";
import { hash } from "./seal-head.js";
import { loadKit, oval } from "./hero-kit.js";

export const PUP = [650, 520]; // the pup's body in the plates, sheet units
export const LOOK = { bloom: 0.5, knee: 0.93, vig: 0.36, grain: 0.028, fringe: 0.002, bars: 0.06, sat: 1.04 };
export const VOID = [0.02, 0.014, 0.05];
export const CAM = { x: 650, y: 214, zoom: 1.05 }; // the portrait's crop
export const HIT = [985, 215]; // where the first spear stops, on screen
export { oval };

// uB: glow x, y, the horizon, the glow. uK: the ring in the sky (its reflection is always there). uA.a: rain
const SEA = SKYLINE + glsl`
vec3 night(vec2 p, float hz, float k) {
  vec3 c = mix(vec3(.008, .008, .022), vec3(.15, .022, .038), pow(clamp(p.y / hz, 0., 1.), 4.));
  float d = abs(ringD(p, vec2(640, hz + 40.), vec2(600, hz < 430. ? 280. : hz - 10.)));
  c += k * vec3(.86, .92, 1.) * (smoothstep(5., 1.5, d) * .9 + .3 * exp(-d / 26.) + .08 * exp(-d / 130.));
  c += vec3(.025, .02, .045) * smoothstep(.4, .8, fbm(p * vec2(.003, .012) + uT * .02));
  return c;
}
void main() {
  vec2 p = sheet(); float hz = uB.z;
  vec3 c;
  if (p.y < hz) c = night(p, hz, uK);
  else {
    float y = p.y - hz;
    vec2 m = vec2(p.x + 5. * (noise(vec2(p.x * .012, y * .14 - uT * .5)) - .5) * min(y / 40., 2.), hz - y);
    c = mix(vec3(.19, .01, .024), vec3(.025, .0, .008), smoothstep(0., 190., y)) + night(m, hz, 1.) * vec3(.75, .2, .24);
    c += vec3(.5, .07, .08) * smoothstep(.74, .86, noise(vec2(p.x * .012 + uT * .15, pow(y, .6) * 3.2))) * exp(-y / 70.);
    c += vec3(.8, .2, .18) * smoothstep(1.8, .2, abs(y - 1.));
    if (hz < 430.) c += vec3(.62, .44, .46) * smoothstep(6., 1., abs(ringD(m, vec2(640, hz + 40.), vec2(600, 280))));
  }
  c = town(p, c, hz, hz < 430. ? 1.4 : .9);
  vec2 r = vec2(p.x + p.y * .18, p.y - uT * 1100.); vec2 id = floor(r / vec2(17, 150));
  float drop = step(.72, hash(id)) * smoothstep(1.4, .2, abs(mod(r.x, 17.) - 8.)) * smoothstep(0., .5, fract(r.y / 150.)) * step(fract(r.y / 150.), .5);
  c += vec3(.22, .2, .3) * drop * uA.a;
  c += vec3(.4, .11, .0) * exp(-length(p - uB.xy) / 250.) * uB.w;
  o = vec4(c, 1);
}`;

// a leopard rosette: four or five short fat blots, none alike, in a rough ring round a darker middle. x: the blots, y: the middle
export const ROSETTE = glsl`
vec2 rosette(vec2 h, float R, float seed) {
  float n = 4. + step(.5, hash(vec2(seed, 1.))), turn_ = 6.28318 * hash(vec2(seed, 2.)), ink = 0.;
  for (int i = 0; i < 5; i++) {
    float f = float(i); if (f >= n) break;
    float a = turn_ + 6.28318 * f / n + .45 * (hash(vec2(seed + f, 3.)) - .5);
    vec2 d = vec2(cos(a), sin(a)), q = h - d * R * (.86 + .3 * hash(vec2(seed + f, 7.))); q = vec2(dot(q, d), dot(q, vec2(-d.y, d.x)));
    q.x += .55 * q.y * q.y / R; // each blot bends along the ring
    float l = length(q / (R * vec2(.21 + .14 * hash(vec2(seed + f, 4.)), .3 + .26 * hash(vec2(seed + f, 5.))))) - 1. + .2 * sin(atan(q.y, q.x) * 2. + seed * 5. + f * 2.3);
    ink = max(ink, smoothstep(.2, -.2, l));
  }
  return vec2(ink, smoothstep(R * .7, R * .56, length(h) * (1. + .2 * sin(atan(h.y, h.x) * 2. + seed))) * (1. - ink));
}
`;

// octagons of orange light from uB.xy out to radius uB.z, amber leopard rosettes riding them, hexagons inside. uB.w: keep the face clear
const FIELD = ROSETTE + glsl`
float oct(vec2 q) { q = abs(q); return max(max(q.x, q.y), (q.x + q.y) * .7071); }
void main() {
  vec2 p = sheet(), q = p - uB.xy;
  float d = oct(q), an = atan(q.y, q.x), c = 0., glow = 0., ros = 0., core = 0.;
  for (int k = 0; k < 10; k++) {
    float fk = float(k), r = 50. * pow(1.42, fk);
    if (r > uB.z) break;
    float fresh = exp(-(uB.z - r) / 160.), w = 2.2 + .75 * fk, fade = max(.62, 1. - .07 * fk) * (1. + 1.4 * fresh), e = abs(d - r);
    c += smoothstep(w + .8, w - .8, e) * fade + .5 * smoothstep(1.4, .3, abs(d - r * 1.11)) * fade;
    glow += exp(-e / (5. + 2.4 * fk)) * fade * .2;
    if (mod(fk, 2.) > .5) {
      float n = 8. + 2. * fk, st = 6.28318 / n, a = (floor(an / st) + .5) * st;
      vec2 dir = vec2(cos(a), sin(a)), h = q - dir * r / oct(dir);
      vec2 spot = rosette(h, (7. + 2.1 * fk) * .72, floor(an / st) + fk * 37.) * fade;
      ros += spot.x; core += spot.y;
    }
  }
  vec2 h = q / 30.; vec2 a = mod(h, vec2(1, 1.732)) - vec2(.5, .866), b = mod(h - vec2(.5, .866), vec2(1, 1.732)) - vec2(.5, .866);
  vec2 g = abs(dot(a, a) < dot(b, b) ? a : b);
  c += smoothstep(.43, .5, max(g.x, dot(g, vec2(.5, .866)))) * .45 * smoothstep(min(uB.z, 260.), 40., d);
  float clear = 1. - .96 * uB.w * exp(-pow(length((p - vec2(620, 385)) / vec2(345, 325)), 6.));
  vec3 col = (vec3(1.5, .52, .05) * c + vec3(.7, .18, .0) * glow + vec3(1.7, 1.05, .12) * ros + vec3(.7, .27, .0) * core) * clear;
  col += vec3(3., 2., .9) * exp(-length(q) / 11.) + vec3(1.4, .5, .05) * exp(-length(q) / 46.);
  o = vec4(col * uK, 1);
}`;

// spears falling slowly, very far and very large, a few of them gold. uK: how many have come
const SPEARS = glsl`
void main() {
  vec2 p = sheet(); vec3 col = vec3(0); float al = 0.;
  for (int L = 0; L < 4; L++) {
    float l = float(L), cw = 23. + 20. * l * l, ch = cw * 6.;
    vec2 q = p + vec2(-p.y * .12 + l * 41., -uT * (12. + 14. * l));
    vec2 id = floor(q / vec2(cw, ch)), f = q - (id + .5) * vec2(cw, ch);
    if (hash(id + l * 7.) > uK * .78) continue;
    f -= (hash2(id + l) - .5) * vec2(cw * .6, ch * .3);
    float len = ch * .3, v = f.y / len;
    if (abs(v) > 1.) continue;
    float wd = (.9 + .9 * l) * (.25 + .75 * smoothstep(-1., .2, v)) * (1. + 2.2 * clamp(1. - abs(v - .72) / .22, 0., 1.) * step(.5, v)) * smoothstep(1., .72, v);
    float a = smoothstep(wd + .7, wd - .7, abs(f.x)), gold = step(hash(id + 31. + l), .07);
    vec3 s = mix(vec3(.004, .0, .01), vec3(1.8, 1.1, .25), gold);
    s += vec3(.34, .2, .34) * step(0., f.x) * smoothstep(1.3, .2, abs(f.x - wd)) * (1. - gold);
    col = mix(col, s, a); al = max(al, a);
    float gl = gold * exp(-length(f * vec2(1., .25)) / 7.) * .6; col += vec3(.9, .55, .1) * gl; al = max(al, gl * .5);
  }
  o = vec4(col * al, al);
}`;

// stars under the black glass, round uB.xy; uK 0..1 puts them out from the farthest in. uB.z: one stays out. uB.w: keep the last line's ground calm
const STARS = glsl`
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int i = 0; i < 96; i++) {
    float f = float(i), far = f / 95., R = 72. + 560. * far, a = f * 2.39996;
    vec2 s = uB.xy + vec2(cos(a), sin(a) * .62) * R + vec2(0, 14);
    float out_ = (1. - far) * .96, on = step(uK, out_) * step(.5, f + 1. - uB.z), l = length((p - s) * vec2(1, 1.15));
    float z = 1.1 + 2.4 * hash(vec2(f, 3.)), flare = exp(-pow((uK - out_) * 40., 2.)) * step(.001, uK) * step(uK, .999);
    vec2 d = abs(p - s);
    c += vec3(.8, .86, 1.2) * (smoothstep(z, z * .4, l) * 1.6 + exp(-l / (z * 2.6)) * .25) * on * (.75 + .25 * sin(uT * 5. + f));
    c += vec3(1.4, .5, .45) * flare * (exp(-d.y * 1.6) * exp(-d.x / 9.) + exp(-d.x * 1.6) * exp(-d.y / 9.));
  }
  vec2 s = abs(vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - vec2(1000, 600)) - vec2(250, 70);
  o = vec4(c * uA.a * mix(1., smoothstep(0., 24., max(s.x, s.y)), uB.w), 0);
}`;

export function load(F) { loadKit(F); loadEnemy(F); F.shader("UL_SEA", SEA); F.shader("UL_FIELD", FIELD); F.shader("UL_SPEARS", SPEARS); F.shader("UL_STARS", STARS); }

export const sea = (F, t, { ring = 1, hz = 470, rain = 0, glow = 0, cam } = {}) => F.sky("UL_SEA", { t, b: [...HIT, hz, glow], k: ring, aa: rain, ...cam });
export const field = (F, t, { at = HIT, r = 1600, k = 1, face = 0 } = {}) => F.sky("UL_FIELD", { t, b: [...at, r, face], k, blend: "add" });
export const spears = (F, t, k, cam) => F.sky("UL_SPEARS", { t, k, blend: "over", ...cam });
export const stars = (F, t, out, { a = 1, gone = 0, calm = 0, cam } = {}) => F.sky("UL_STARS", { t, b: [...PUP, gone, calm], k: out, aa: a, blend: "add", ...cam });

// one of the enemy's spears, its point at (x, y), the shaft running back along ang
export function spear(P, x, y, ang, s = 1, gold = false) {
  const c = Math.cos(ang) * s, sn = Math.sin(ang) * s, at = (a) => a.map(([d, w, k]) => [x + c * d - sn * w, y + sn * d + c * w, k ?? 1]);
  const head = at([[0, 0], [60, -30], [140, -48], [214, -34], [262, -12, 0], [262, 12, 0], [214, 34], [140, 48], [60, 30]]);
  P.fill(at([[250, -13], [1500, -3], [1500, 3], [250, 13]]), { col: gold ? "#8a5a10" : "#050209", ink: "#000000", inkW: 3 * s });
  for (const k of [-1, 1]) P.fill(at([[236, 12 * k], [330, 58 * k], [296, 20 * k], [290, 10 * k]]), { col: gold ? "#c88a18" : "#08030e", ink: "#000000", inkW: 3 * s });
  P.fill(head, { col: gold ? "#ffc648" : "#030106", ink: "#000000", inkW: 4 * s, wob: 0.3 });
  P.fill(at([[0, 0], [60, 30], [140, 48], [214, 34], [262, 12, 0], [200, 0], [60, 0]]), { col: gold ? "#fff0b0" : "#2a0610", col2: gold ? "#d88a10" : "#7a1a0a", grad: [...at([[220, 30]])[0].slice(0, 2), ...at([[10, 6]])[0].slice(0, 2)], hard: 0.6 });
  P.line(at([[4, 2], [60, 30], [140, 48], [214, 34], [258, 12]]), [0, 5 * s, 6 * s, 3 * s, s], KEY, { wob: 0 });
  P.line(at([[4, 0], [130, 1], [258, 0]]), [0, 3 * s, 0], "#ffd9a0", { wob: 0 });
  P.line(at([[20, -12], [140, -46], [210, -33]]), [0, 2 * s, 0], "#8a2c40", { wob: 0 });
}
export function embers(P, t, [x0, y0] = HIT, n = 60) {
  for (let i = 0; i < n; i++) {
    const a = hash(i) * 6.283, d = 30 + 520 * hash(i + 9) ** 1.6 + 26 * t, r = 1 + 3.4 * hash(i + 4) ** 3, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d * 0.8 - 14 * t;
    P.fill([[x - r, y], [x, y - r * 1.6], [x + r, y], [x, y + r * 1.6]], { col: [2.4, 0.9, 0.15], wob: 0 });
  }
}
// the held frame: the helmet close under its one light, the near gauntlet cut by the frame
export function portrait(F, t, o = {}, { paw = true, cam = CAM, push = 0 } = {}) {
  const c = { ...cam, zoom: cam.zoom * (1 + push) };
  F.cels((P) => { bust(P, { t, yaw: 0.2, pitch: 0.02, ...o }); if (paw) flipper(P, 1095, 590, 1.45, 0.16, o.key ?? KEY); }, c);
}
