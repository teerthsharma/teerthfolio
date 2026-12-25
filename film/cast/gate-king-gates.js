// The gates of the treasury and what comes out of the last one, as shaders: GK_TREASURY the red sky and its wall of ripples,
// GK_GATE one ripple over whatever is there, GK_DRILL the wind of the last sword, GK_RIFT the world after it.
import { glsl } from "../gl.js";

const RIPPLE = glsl`
vec4 ripple(vec2 d, float seed, float open) {
  d = mat2(.94, .34, -.34, .94) * d; d.x /= .62;
  float r = length(d), a = atan(d.y, d.x);
  float w = r + .012 * sin(a * 2. - uT * 4. + seed) + .05 * (noise(vec2(a * 1.5, r * 5.) + uT + seed) - .5) * smoothstep(3.1, 2.2, abs(a));
  float ring = sin(w * 30. - uT * 9. + a) * .5 + .5, e = max(open, .001), inside = smoothstep(1.04 * e, .96 * e, w) * step(.01, open);
  vec3 g = mix(vec3(.78, .2, .03), vec3(1.25, .72, .16), smoothstep(.35, .6, ring));
  g = mix(g, vec3(1.7, 1.3, .62), smoothstep(.72, .9, ring) * smoothstep(1.1, .3, w));
  g = mix(g, vec3(2.4, 2.1, 1.35), smoothstep(.34, .06, w) + smoothstep(1., .3, open) * .7);
  return vec4(g, inside * smoothstep(1.05, .7, w / e + .3 * (1. - ring))) ;
}`;
// uA.x: how far the opening has run along the wall, 0..1 (each gate opens in its turn); uB.z: dusk over it; uB.w: how brightly
const TREASURY = glsl`${RIPPLE}
void main() {
  vec2 p = sheet();
  float cloud = fbm(p * vec2(.0016, .0034) + vec2(uT * .05, 0));
  vec3 col = mix(vec3(.2, .012, .03), vec3(.62, .05, .045), smoothstep(.25, .75, cloud));
  col = mix(col, vec3(.95, .22, .08), smoothstep(.62, .82, cloud) * .55);
  for (int n = 71; n >= 0; n--) {
    float i = float(n / 9), j = float(n - 9 * (n / 9)) - 4., s = 1. / (1. + .3 * i);
    float k = (i * .1 + .06 * abs(j) + .1 * hash(vec2(float(n), 3.))), open = clamp((uA.x * 1.35 - k) / .16, 0., 1.); open = open * (2.2 - 1.2 * open) * uB.w;
    if (open <= 0.) continue;
    vec2 c = vec2(1180. - 1650. * (1. - s) + 60. * s * sin(j * 2.3 + i * 1.7), 330. + j * 300. * s + 90. * s * sin(i * 2.9 + j * 1.1) + mod(i, 2.) * 150. * s);
    vec2 d = (p - c) / (150. * s); if (dot(d, d) > 9.) continue;
    vec4 g = ripple(d, float(n), open);
    col = mix(col, g.rgb, g.a);
    col += vec3(1., .34, .06) * exp(-max(length(d) - .9 * open, 0.) * 3.6) * .3 * min(open, 1.);
  }
  col = mix(col, col * vec3(.3, .16, .2), uB.z);
  col *= .88 + .24 * fbm(p * vec2(.3, .05));
  o = vec4(col, 1);
}`;
// uB: x, y, radius, open 0..1; uK: its light on the air round it
const GATE = glsl`${RIPPLE}
void main() {
  vec2 d = (sheet() - uB.xy) / uB.z; vec4 g = ripple(d, uB.x * .01, uB.w);
  vec3 air = vec3(1., .42, .08) * exp(-max(length(d) - .8 * uB.w, 0.) * 2.6) * .6 * uB.w * uK * (1. - g.a);
  o = vec4(g.rgb * g.a + air, g.a);
}`;
// uB: centre x, y, radius of the still eye, how far the wind has reached; uA.x: turns; uA.y: how much of what is under it shows
const DRILL = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x), l = log(max(r, 1.) / uB.z);
  float arm = a * 3. + l * 5. - uA.x * 6.283, n = fbm(vec2(arm * .55 + 3. * fbm(vec2(l * 3., a)), l * 4. - uT * 5.));
  float s = sin(arm + 2.4 * (n - .5));
  vec3 c = mix(vec3(.05, .004, .02), vec3(.42, .012, .04), smoothstep(-.35, -.25, s));
  c = mix(c, vec3(1.15, .06, .07), smoothstep(.18, .26, s)); c = mix(c, vec3(1.7, .5, .3), smoothstep(.72, .78, s)); c = mix(c, vec3(2.4, 2.1, 1.9), smoothstep(.93, .96, s));
  c *= .7 + .6 * fbm(vec2(arm * 3., l * 9.));
  float in_ = smoothstep(uB.w, uB.w * .72, r + 90. * (n - .5)) * mix(1., .82, uA.y);
  c = mix(c, vec3(3., 2.7, 2.4), smoothstep(uB.z * 1.1, uB.z * .5, r));
  o = vec4(c * in_, in_);
}`;
// the sky and the plain cut in two. uB: x of the cut at the horizon, the horizon, how wide it stands open 0..1, dawn 0..1
const RIFT = glsl`
void main() {
  vec2 p = sheet(); float h = uB.y, up = step(p.y, h), v = abs(p.y - h);
  float cloud = fbm(p * vec2(.0018, .0042) + vec2(uT * .06, 0));
  vec3 sky = mix(vec3(.16, .012, .035), vec3(.6, .055, .045), smoothstep(.25, .75, cloud)); sky = mix(sky, vec3(1., .26, .08), smoothstep(.6, .82, cloud) * .6);
  vec3 calm = mix(vec3(.11, .08, .22), vec3(.75, .32, .24), smoothstep(h - 420., h, p.y)); calm = mix(calm, vec3(1.15, .66, .4), smoothstep(.56, .8, cloud) * smoothstep(h - 330., h, p.y));
  sky = mix(sky, calm, uB.w); sky += vec3(.9, .28, .07) * exp(-v / 26.) * .7;
  float g = fbm(vec2((p.x - uB.x) / (v + 40.) * 4., 120. / (v + 14.)));
  vec3 land = mix(vec3(.3, .06, .05), vec3(.05, .02, .04), smoothstep(0., 260., v)) * (.6 + .8 * g); land = mix(land, land * vec3(1.05, 1.25, 1.7) + vec3(.03, .02, .05), uB.w);
  vec3 col = mix(land, sky, up);
  // the cut: wide overhead and underfoot, a needle at the horizon
  float half_ = uB.z * (3. + v * mix(.55, .3, up)), jag = (ridge(vec2(p.y * .011, 2.)) - .5) * (14. + v * .16) + (noise(vec2(p.y * .06, 7.)) - .5) * (4. + v * .05), d = abs(p.x - uB.x + jag * uB.z) - half_;
  vec2 q = p * .006; vec3 deep = mix(vec3(.008, .006, .03), vec3(.1, .05, .3), smoothstep(.4, .75, fbm(q + fbm(q * 2. + uT * .05))));
  deep += vec3(.24, .3, .85) * smoothstep(.62, .82, fbm(q * 1.7 + 9.)); vec2 c = floor(p / 5.); deep += vec3(1.5, 1.6, 2.2) * step(.988, hash(c)) * smoothstep(2.4, .4, length(p - c * 5. - 2.5));
  float on = step(.001, uB.z);
  col += vec3(1.9, .36, .08) * exp(-max(d, 0.) / (18. + 60. * uB.z)) * on;
  col = mix(col, deep, smoothstep(1.5, -1.5, d) * on);
  col = mix(col, vec3(3., 2.3, 1.6), smoothstep(7. + v * .012, 3. + v * .006, abs(d)) * on);
  col *= .88 + .24 * fbm(p * vec2(.3, .05));
  o = vec4(col, 1);
}`;
const MOTES = glsl`
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int L = 0; L < 3; L++) {
    float s = 90. + 70. * float(L); vec2 q = p + vec2(uT * 60. + 12. * sin(uT + p.y * .01), uT * (70. + 40. * float(L))), i = floor(q / s), h = hash2(i + float(L) * 19.);
    if (h.x > .34) continue;
    float d = length((q / s - i - .5 - (h - .5) * .5) * s), z = 1. + 2. * hash(i + 3.);
    c += smoothstep(z, z * .2, d) * vec3(2.4, 1.5, .5) + vec3(.6, .24, .05) * exp(-d / (z * 2.4)) * .5;
  }
  o = vec4(c * uK, 0);
}`;
export const load = (F) => { for (const [k, v] of Object.entries({ GK_TREASURY: TREASURY, GK_GATE: GATE, GK_DRILL: DRILL, GK_RIFT: RIFT, GK_MOTES: MOTES })) F.shader(k, v); };
export const treasury = (F, t, { open = 1, dusk = 0, bright = 1, cam = {} } = {}) => F.sky("GK_TREASURY", { t, a: [open, 0, 0], b: [0, 0, dusk, bright], ...cam });
export const gate = (F, t, x, y, r, open = 1, k = 1, cam = {}) => F.sky("GK_GATE", { t, b: [x, y, r, open], k, blend: "over", ...cam });
export const drill = (F, t, x, y, eye, reach, turns, under = 0, cam = {}) => F.sky("GK_DRILL", { t, a: [turns, under, 0], b: [x, y, eye, reach], blend: "over", ...cam });
export const rift = (F, t, { x = 640, horizon = 430, open = 0, dawn = 0, cam = {} } = {}) => F.sky("GK_RIFT", { t, b: [x, horizon, open, dawn], ...cam });
export const motes = (F, t, k = 1, cam = {}) => F.sky("GK_MOTES", { t, k, blend: "add", ...cam });
