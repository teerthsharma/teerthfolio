// The air of the last-smash film: a broken city at night, a printed star-and-stripes blaze, the wind that stands up out of the blow, and the
// morning after.
import { glsl } from "../gl.js";

// uB: x of the fire, how far morning has come, pan, dust; uA: a light thrown over it, strength
const WARD = glsl`
void main() {
  vec2 p = sheet(); float y = p.y / 720., mo = uB.y;
  vec3 c = mix(mix(vec3(.02, .03, .14), vec3(.1, .1, .34), y), mix(vec3(.16, .42, .95), vec3(1.3, .86, .5), smoothstep(.1, .8, y)), mo);
  vec2 q = p * vec2(.002, .006) + vec2(uT * .03, 0); float cl = fbm(q + 1.3 * fbm(q * 2. + 5.)); c = mix(c, mix(vec3(.24, .1, .26), vec3(1.4, 1.1, .9), mo), smoothstep(.45, .7, cl) * .7);
  c += vec3(1.1, 1.05, 1.2) * step(.997, hash(floor(p / 3.))) * (1. - mo) * step(y, .5);
  // searchlights
  for (int i = 0; i < 4; i++) { float f = float(i), X = 130. + 340. * f, an = -.25 + .5 * sin(uT * .7 + f * 2.1); vec2 d = p - vec2(X, 700.); float u = d.x * cos(an) + d.y * sin(an) * 1., v = -d.y * cos(an) + d.x * sin(an); c += vec3(.5, .6, .9) * smoothstep(v * .09 + 4., v * .05, abs(u)) * step(0., v) * exp(-v / 700.) * (1. - mo) * .7; }
  float fire = exp(-abs(p.x - uB.x) / 420.); c += vec3(1.5, .42, .08) * fire * smoothstep(.25, 1., y) * (1. - mo) * .9;
  for (int L = 0; L < 3; L++) {
    float f = float(L), w = 86. + 40. * f, X = p.x + 700. + f * 257. + uB.z * (1. + f), i = floor(X / w), u = fract(X / w), h1 = hash(vec2(i, f + 2.)), g = 720. - p.y;
    float H = 250. - 60. * f + 190. * h1 * (1. - .25 * f), rag = 34. * (noise(vec2(u * 7. + i * 3., f)) - .5) * step(.45, hash(vec2(i, f + 7.))) + (u - .5) * 60. * (hash(vec2(i, f + 9.)) - .5) * step(.6, hash(vec2(i, f + 8.)));
    if (g < H + rag) {
      vec3 b = mix(mix(vec3(.16, .13, .34), vec3(.03, .03, .09), f / 2.), mix(vec3(.75, .6, .66), vec3(.26, .2, .36), f / 2.), mo); b += vec3(1., .3, .06) * fire * (.16 + .5 * exp(-g / 130.)) * (1. - mo); b *= .82 + .3 * step(.5, u);
      vec2 e = fract(vec2(u * w, g) / vec2(15., 23.)) - .5, wi = floor(vec2(u * w, g) / vec2(15., 23.)); float on = step(abs(e.x), .28) * step(abs(e.y), .3) * step(.66, hash(wi + vec2(i, f) * 3.7)); b += vec3(1.5, 1.1, .5) * on * (1. - mo) * .8;
      c = b;
    }
  }
  float gr = 720. - p.y, ru = 60. + 50. * noise(vec2(p.x * .011, 3.)) + 26. * noise(vec2(p.x * .05, 9.)); if (gr < ru) c = mix(mix(vec3(.05, .03, .09), vec3(.42, .16, .1), smoothstep(ru - 9., ru, gr) + .4 * fire), mix(vec3(.24, .16, .26), vec3(1., .7, .5), smoothstep(ru - 9., ru, gr)), mo);
  c = mix(c, mix(vec3(.5, .26, .24), vec3(1.2, .9, .7), mo), uB.w * smoothstep(.25, 1., y) * fbm(p * vec2(.004, .008) + uT * .2));
  c += uA.rgb * uA.a * .4;
  o = vec4(c * (.93 + .14 * fbm(p * vec2(.25, .06))), 1);
}`;
// a printed blaze: beams of two colours from uB.xy, dots of ink in the shade, stars. uA one colour, uB.z hue pair, uB.w turn
const BLAZE = glsl`
float star(vec2 p, float r) { float a = atan(p.x, -p.y), s = 6.2832 / 5., k = abs(mod(a + s * .5, s) - s * .5); return length(p) * cos(k) + length(p) * sin(k) * 1.38 - r; }
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x) + uB.w, n = 11., b = step(.5, fract(a / 6.2832 * n));
  vec3 A = uB.z < .5 ? vec3(.95, .12, .12) : uB.z < 1.5 ? vec3(.06, .2, .85) : vec3(1.1, .62, .06), B = uB.z < .5 ? vec3(1.25, 1.12, .95) : uB.z < 1.5 ? vec3(.12, .42, 1.2) : vec3(1.35, 1.05, .22);
  vec3 c = mix(A, B, b); float shade = smoothstep(120., 760., r); vec2 g = mat2(.8, -.6, .6, .8) * p / 13.; float dotr = length(fract(g) - .5); c = mix(c, c * vec3(.42, .3, .5), step(dotr, .62 * shade));
  vec2 sg = mat2(.92, -.38, .38, .92) * p / 210. + vec2(0., uT * .5); vec2 sf = fract(sg) - .5; if (uB.z > .5 && uB.z < 1.5) c = mix(c, vec3(1.3, 1.25, 1.1), step(star(sf * 210., 46.), 0.) * step(.4, hash(floor(sg))));
  c = mix(vec3(1.7, 1.55, 1.1), c, smoothstep(40., 250., r));
  o = vec4(c, 1);
}`;
// the wind of the blow, standing over the city. uB: x, foot y, half width at the foot, how high. premultiplied
const GYRE = glsl`
void main() {
  vec2 p = sheet(); float h = (uB.y - p.y) / 720., hw = uB.z * (1. + 1.5 * h * h + .35 * exp(-h * 14.)), sway = 30. * sin(h * 5. - uT * 2.) * h, u = (p.x - uB.x - sway) / hw;
  if (h < -.06) discard;
  float a = asin(clamp(u, -1., 1.)), n = fbm(vec2(a * .9 - uT * 3. + h * 2., h * 15. - a * 2.4)), m = fbm(vec2(a * 1.6 - uT * 5. + h * 3., h * 52. - a * 7.)), e = abs(u) + .22 * (n - .5);
  float on = smoothstep(1., .9, e) * smoothstep(uB.w + .05, uB.w - .05, h), v = clamp(.2 + 1.2 * (n - .35) + .9 * (m - .5) + .35 * (1. - abs(u + .3)), 0., 1.); v = floor(v * 5. + .5) / 5.;
  vec3 c = mix(vec3(.2, .16, .4), vec3(.95, .85, 1.), v); c = mix(c, vec3(1.7, 1.3, .55), smoothstep(.3, 0., abs(u)) * exp(-h * 1.6) * .8);
  o = vec4(c * on, on);
}`;
export function load(F) { for (const [k, v] of Object.entries({ LS_WARD: WARD, LS_BLAZE: BLAZE, LS_GYRE: GYRE })) F.shader(k, v); }
