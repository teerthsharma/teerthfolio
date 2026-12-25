// The air of the written-name film: a city under a red moon, a desk in lamplight, paper, and the light of the new day.
import { glsl } from "../gl.js";

// uB: moon x, y, r, 0 night / 1 the new day; uA: a light thrown on it, strength
const CITY = glsl`
void main() {
  vec2 p = sheet(); float y = p.y / 720., day = uB.w, d = length(p - uB.xy);
  vec3 c = mix(mix(vec3(.05, .0, .07), vec3(.62, .03, .1), y), mix(vec3(.3, .05, .16), vec3(1.7, .72, .2), smoothstep(.05, .8, y)), day);
  vec2 q = p * vec2(.0017, .006) + vec2(uT * .03, 0); float cl = fbm(q + 1.5 * fbm(q * 2.1 + 5.));
  c += mix(vec3(1.1, .1, .1), vec3(1.6, 1., .4), day) * exp(-max(d - uB.z, 0.) / 150.) * .6; if (d < uB.z) c = mix(vec3(1.7, .2, .14), vec3(1.05, .05, .09), smoothstep(.4, .65, fbm(p * .014 + 3.))) + day * vec3(1., 1.2, .7);
  vec3 k = mix(vec3(.09, .01, .07), vec3(.5, .1, .16), day) + mix(vec3(.9, .1, .1), vec3(1.4, .8, .3), day) * exp(-d / 260.) * .7; c = mix(c, k, smoothstep(.46, .64, cl) * .85);
  float a = atan(p.x - uB.x, p.y - uB.y), ray = noise(vec2(a * 9., uT * .3)) * .6 + noise(vec2(a * 21., 4. - uT * .4)) * .4; c += vec3(1.3, .7, .25) * day * smoothstep(.5, .85, ray) * exp(-d / 700.) * .8;
  for (int L = 0; L < 3; L++) {
    float f = float(L), w = 58. + 34. * f, X = p.x + 311. * f, i = floor(X / w), u = fract(X / w), h = hash(vec2(i, f + 2.)), g = 720. - p.y, H = 210. - 46. * f + 170. * h * h, sp = step(.82, hash(vec2(i, f + 5.))) * step(abs(u - .5), .03) * 60.;
    if (g < H + sp) { vec3 b = mix(vec3(.26, .02, .1), vec3(.03, .0, .03), f / 2.); b = mix(b, mix(vec3(.75, .26, .16), vec3(.16, .04, .1), f / 2.), day); b *= .8 + .4 * step(u, .4); vec2 e = fract(vec2(u * w, g) / vec2(11., 15.)) - .5; float on = step(abs(e.x), .28) * step(abs(e.y), .3) * step(.7, hash(floor(vec2(u * w, g) / vec2(11., 15.)) + vec2(i, f) * 3.7)); c = b + mix(vec3(1.5, .7, .3), vec3(1.2, .8, .4), day) * on * .8; }
  }
  c += uA.rgb * uA.a * .4; o = vec4(c * (.93 + .14 * fbm(p * vec2(.06, .3))), 1);
}`;
// lamplight on paper: uB.xy the lamp's pool, uB.z rule spacing, uB.w scroll; uA the shadow's colour, how deep
const PAGE = glsl`
void main() {
  vec2 p = sheet(); float r = length((p - uB.xy) * vec2(1., 1.25)); vec3 c = mix(vec3(1.12, .98, .8), vec3(.86, .66, .52), smoothstep(60., 620., r)); c *= .93 + .16 * fbm(p * vec2(.02, .026)) - .05 * noise(p * .5);
  float l = abs(fract((p.y + uB.w) / uB.z) - .5) * uB.z; c = mix(c, vec3(.42, .5, .78), smoothstep(1.8, .8, l) * .6); c = mix(c, vec3(.9, .2, .24), smoothstep(2., 1., abs(p.x - 210.)) * .7);
  c = mix(c, uA.rgb, uA.a * smoothstep(180., 760., r)); o = vec4(c, 1);
}`;
export function load(F) { F.shader("WN_CITY", CITY); F.shader("WN_PAGE", PAGE); }
