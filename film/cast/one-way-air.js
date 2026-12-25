// The air of the one-way film: a freight yard under a thin moon, the wind wound into one white point, and the storm that stands on his back.
import { glsl } from "../gl.js";

// uB: moon x, y, pan, how far the ground has broken; uA: a light thrown on it, strength
const YARD = glsl`
float bridge(vec2 p, float w) { return step(abs(p.x), w); }
void main() {
  vec2 p = sheet(); float y = p.y / 720.; vec3 c = mix(vec3(.03, .03, .2), vec3(.2, .42, .95), smoothstep(0., .85, y)); vec2 q = p * vec2(.0018, .006) + vec2(uT * .03, 0); float cl = fbm(q + 1.4 * fbm(q * 2. + 5.));
  vec2 m = p - uB.xy; float d = length(m), cres = smoothstep(72., 69., d) * smoothstep(60., 64., length(m - vec2(-26., -14.))); c += vec3(1.2) * step(.9972, hash(floor(p / 3.))) * step(y, .5);
  c = mix(c, vec3(.1, .12, .42) + vec3(.4, .5, .8) * exp(-d / 240.), smoothstep(.48, .66, cl) * .8); c += vec3(.4, .5, .8) * exp(-d / 110.) * .5; c = mix(c, vec3(1.7, 1.7, 1.6), cres);
  for (int L = 0; L < 2; L++) { float f = float(L), w = 70. + 40. * f, X = p.x + 190. * f + uB.z * (.4 + .3 * f), i = floor(X / w), u = fract(X / w), g = 720. - p.y, H = 300. - 50. * f + 120. * hash(vec2(i, f + 4.)); if (g < H) { c = mix(vec3(.1, .16, .46), vec3(.05, .07, .24), f); vec2 e = fract(vec2(u * w, g) / vec2(12., 17.)) - .5; c += vec3(.7, 1., 1.3) * step(abs(e.x), .3) * step(abs(e.y), .26) * step(.7, hash(floor(vec2(u * w, g) / vec2(12., 17.)) + vec2(i, f) * 3.)) * .8; } }
  // stacked freight boxes, ribbed, each its own colour
  for (int L = 0; L < 2; L++) { float f = float(L), w = 230. + 110. * f, h = 88. + 36. * f, X = p.x + 120. * f + uB.z * (1. + f), i = floor(X / w), u = fract(X / w), g = 720. - p.y - 20., n = 1. + floor(2.4 * hash(vec2(i, f + 11.))) - f, k = floor(g / h); if (g > 0. && g < n * h) { float r = hash(vec2(i + k * 7., f + 3.)); vec3 b = r < .25 ? vec3(.95, .2, .12) : r < .5 ? vec3(.1, .45, .95) : r < .75 ? vec3(1., .62, .1) : vec3(.1, .68, .6); b *= .34 + .3 * step(.5, fract(u * w / 15.)) - .1 * f; float v = fract(g / h); b *= step(.04, u) * step(u, .97) * step(.05, v) * .9 + .1; b += vec3(.4, .5, .8) * smoothstep(.93, .98, v) * .5; c = b; } }
  if (p.y > 690.) c = vec3(.05, .06, .16);
  c += uA.rgb * uA.a * (.25 + .5 * smoothstep(.2, 1., y)); o = vec4(c * (.93 + .14 * fbm(p * vec2(.06, .3))), 1);
}`;
// uB: x, y, core radius, how far the wind is wound. premultiplied
const POINT = glsl`
void main() {
  vec2 d = sheet() - uB.xy; float r = length(d) / uB.z, a = atan(d.y, d.x), w = uB.w, R = length(d) / (120. + uB.z); float sw = a * 3. + 5. * log(R + .2) + uT * 6., n = fbm(vec2(cos(a) * 2.4, sin(a) * 2.4) + vec2(1.4 * log(R + .1) + uT * 1.3)), band = pow(.5 + .5 * sin(sw + 5. * n), 3.);
  float reach = exp(-max(R - .4, 0.) * .75), al = band * reach * w * .85; vec3 c = mix(vec3(.3, .2, 1.), vec3(1.2, .7, 1.9), band * reach);
  float arc = smoothstep(.05, .0, abs(noise(vec2(a * 4. + floor(uT * 14.) * 3.1, r * 2.)) - .5)) * smoothstep(2.6, .4, R) * w; c += vec3(1.2, 1., 2.) * arc; al = max(al, arc * .8);
  float core = smoothstep(1.06, .92, r + .06 * n); c = mix(c, mix(vec3(1.1, .5, 2.2), vec3(2.6, 2.5, 2.7), smoothstep(.95, .35, r + .3 * (n - .5))), core); al = max(al, core); float g = exp(-max(r - 1., 0.) * 1.3) * .8; c = mix(c, vec3(1.2, .6, 2.), g * (1. - al)); al = max(al, g);
  o = vec4(c * al, al);
}`;
// two storms out of his shoulders. uB: x, y, reach, 0 black / 1 white. premultiplied
const WINGS = glsl`
void main() {
  vec2 d = sheet() - uB.xy; d.x = abs(d.x); float r = length(d) / uB.z, a = atan(-d.y, d.x), al = 0., v = 0.;
  for (int i = 0; i < 3; i++) { float f = float(i), c0 = .12 + .42 * f + .1 * sin(uT * 3. + f * 2.) + .28 * r * r, w = .19 * (1. - .55 * r) * smoothstep(0., .18, r) + .02, n = fbm(vec2(r * 5. - uT * 5. + f * 7., (a - c0) * 7.)), e = 1. - abs(a - c0 + .5 * (n - .5) * (.3 + r)) / w - smoothstep(.7, 1.15, r + .5 * (n - .5)) * 1.4; al = max(al, smoothstep(0., .12, e)); v = max(v, e * step(0., e) * (.5 + n)); }
  v = floor(clamp(v, 0., 1.) * 5. + .5) / 5.; vec3 B = mix(vec3(.5, .02, .1), vec3(.03, .0, .05), smoothstep(.1, .5, v)), W = mix(vec3(.55, .7, 1.4), vec3(2.2, 2.2, 2.1), smoothstep(.1, .6, v)); o = vec4(mix(B, W, uB.w) * al, al);
}`;
export function load(F) { F.shader("OW_YARD", YARD); F.shader("OW_POINT", POINT); F.shader("OW_WINGS", WINGS); }
