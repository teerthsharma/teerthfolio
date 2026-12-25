// The air of the swift-mark film: a village under a moon, and the two orbs, his of wind and the fox's of night.
import { glsl } from "../gl.js";

// uB: moon x, y, 1 the village / 0 the open grass, red of the fox's fire; uA: a light thrown on it, strength
const NIGHT = glsl`
void main() {
  vec2 p = sheet(); float y = p.y / 720., fire = uB.w;
  vec3 c = mix(vec3(.02, .06, .3), vec3(.12, .34, .82), y * y * 1.2); c = mix(c, mix(vec3(.16, .02, .1), vec3(1.1, .3, .1), y), fire * .8);
  vec2 q = p * vec2(.0018, .0056) + vec2(uT * .025, 0); float cl = fbm(q + 1.4 * fbm(q * 2. + 5.)), d = length(p - uB.xy);
  c += vec3(1.2, 1.2, 1.3) * step(.9972, hash(floor(p / 3.))) * step(y, .6) * (1. - fire);
  c += vec3(.5, .62, .9) * exp(-max(d - 92., 0.) / 130.) * .55; if (d < 92.) c = mix(vec3(1.6, 1.5, 1.15), vec3(1.15, 1.08, .9), smoothstep(.45, .62, fbm(p * .018 + 3.)));
  c = mix(c, mix(vec3(.16, .26, .6), vec3(.5, .12, .1), fire) + vec3(.4, .45, .5) * exp(-d / 220.), smoothstep(.5, .68, cl) * .8);
  for (int L = 0; L < 2; L++) { float f = float(L), r = 452. + 40. * f - (110. - 50. * f) * pow(noise(vec2(p.x * .004 + f * 7., 2.)), 1.3) - 12. * noise(vec2(p.x * .06, f)); if (p.y > r) c = mix(mix(vec3(.06, .12, .36), vec3(.03, .06, .2), f), vec3(.4, .08, .08), fire * .5) + vec3(.12, .2, .4) * smoothstep(r + 16., r, p.y); }
  if (uB.z > .5) for (int L = 0; L < 4; L++) {
    float f = float(L), w = 110. + 46. * f, X = p.x + 70. * f * f + 33. * f, i = floor(X / w), u = fract(X / w) - .5, h = hash(vec2(i, f + 3.)), top = 500. + 50. * f - 56. * h, a = abs(u);
    float roof = top + 46. * a * a * 3.2 + 14. * a, eave = top + 36.; // a tiled roof, turned up at the ends
    if (p.y > roof - 8. * smoothstep(.4, .5, a)) { float tile = step(.5, fract(u * w / 9.)); vec3 r = mix(vec3(.13, .16, .42), vec3(.05, .05, .16), f / 3.); if (p.y < eave) c = r * (1. + .35 * tile) + vec3(.3, .4, .7) * smoothstep(roof + 5., roof, p.y); else { c = r * .55; vec2 e = fract(vec2(u * w, p.y) / vec2(26., 30.)) - .5; float on = step(abs(e.x), .34) * step(abs(e.y), .32) * step(.5, hash(floor(vec2(X, p.y) / vec2(26., 30.)) + f)); c = mix(c, vec3(1.6, .95, .32) * (.7 + .3 * step(.06, abs(e.x))), on); } c = mix(c, c * vec3(1.9, .7, .5) + vec3(.16, .03, .0), fire * .7); }
  } else if (p.y > 470.) { float g = (p.y - 470.) / 250., b = fbm(vec2(p.x * .05 / (g + .3), g * 14.)); c = mix(vec3(.06, .16, .34), vec3(.02, .06, .13), g) * (.7 + .7 * b); c += vec3(.12, .26, .4) * step(.62, noise(vec2(p.x * .3 / (g + .25), g * 34.))) * .5; }
  c += uA.rgb * uA.a * (.25 + .5 * smoothstep(.4, 1., y));
  o = vec4(c * (.93 + .14 * fbm(p * vec2(.06, .3))), 1);
}`;
// uB: x, y, radius, 0 wind / 1 night. premultiplied
const ORB = glsl`
void main() {
  vec2 d = (sheet() - uB.xy) / uB.z; float r = length(d), a = atan(d.y, d.x), night = uB.w; if (r > 3.) discard;
  vec3 A = mix(vec3(.1, .45, 1.6), vec3(.5, .02, .4), night), B = mix(vec3(.75, 1.5, 2.3), vec3(1.6, .16, .5), night), W = mix(vec3(2.4, 2.5, 2.6), vec3(.05, .0, .07), night);
  float halo = exp(-max(r - 1., 0.) * 2.6) * .75, wisp = smoothstep(.52, .8, noise(vec2(a * 1.6 + r * 3. - uT * 9., r * 2.5 - uT * 2.))) * smoothstep(2.4, 1., r); vec3 c = A * (halo + wisp * .9); float al = clamp(halo * .7 + wisp * .6, 0., 1.);
  if (r < 1.) {
    float z = sqrt(1. - r * r), s = 0.; for (int i = 0; i < 3; i++) { float f = float(i), k = a * 2. + (6. + 2. * f) * r - uT * (16. + 5. * f) + f * 2.1; s = max(s, pow(.5 + .5 * sin(k), 6.) * smoothstep(0., .3, r)); }
    float n = noise(vec2(a * 3. + r * 9. - uT * 14., r * 6.)); vec3 b = mix(A * 1.1, B, clamp(s + .4 * n, 0., 1.)); b = mix(b, W, smoothstep(.5, .1, r)); b += B * pow(1. - z, 3.) * .9; c = b; al = 1.;
  }
  o = vec4(c, al);
}`;
export function load(F) { F.shader("SM_NIGHT", NIGHT); F.shader("SM_ORB", ORB); }
