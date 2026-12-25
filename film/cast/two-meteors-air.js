// The air of the two-meteors film: the plain before the storm, the wall of fire, the blue flame round the giant, the rock that covers the sky,
// and the moon that looks back.
import { glsl } from "../gl.js";

// uB: horizon y, how far the sky is torn open, wind; uA: a light on the clouds' bellies, strength
const PLAIN = glsl`
void main() {
  vec2 p = sheet(); float hz = uB.x, y = p.y / hz; vec3 c;
  if (p.y < hz) {
    vec2 q = p * vec2(.0019, .0052 + .004 * y) + vec2(uT * .03, 0); float w = fbm(q * 1.9 + 3.), cl = fbm(q + 1.5 * w), b = fbm(q * 3.1 + 2. * w + 9.);
    c = mix(vec3(.04, .07, .26), vec3(.16, .3, .82), smoothstep(.3, 1., y)); c = mix(c, vec3(1.2, .52, .3), smoothstep(.72, 1.02, y) * .85);
    vec3 cloud = mix(vec3(.05, .05, .17), vec3(.36, .42, .82), smoothstep(.35, .75, b)); cloud += uA.rgb * uA.a * smoothstep(.55, .3, b) * 1.1; c = mix(c, cloud, smoothstep(.36, .56, cl));
  } else {
    float d = (p.y - hz) / (720. - hz), z = 1. / (d + .06); vec2 g = vec2((p.x - 640.) * z * .004, z * 1.4 + uB.z * uT); float n = fbm(g * 3.), m = fbm(g * vec2(9., 5.));
    c = mix(vec3(.62, .3, .3), vec3(.2, .11, .2), smoothstep(0., .8, d)); c *= .72 + .55 * n; c = mix(c, vec3(.08, .04, .1), smoothstep(.55, .7, m) * .5 * d); c += uA.rgb * uA.a * .35 * (1. - d);
  }
  float r1 = hz - 46. - 90. * pow(noise(vec2(p.x * .006, 4.)), 1.4) - 16. * noise(vec2(p.x * .03, 2.)), r2 = hz - 14. - 60. * noise(vec2(p.x * .009, 14.)) - 10. * noise(vec2(p.x * .05, 5.));
  if (p.y < hz + 2.) { if (p.y > r1) c = mix(vec3(.2, .16, .44), vec3(.62, .32, .42), smoothstep(r1, hz, p.y)); if (p.y > r2) c = mix(vec3(.1, .07, .22), vec3(.34, .16, .26), smoothstep(r2, hz, p.y)); }
  o = vec4(c * (.93 + .14 * fbm(p * vec2(.06, .3))), 1);
}`;
// uB: where it comes from, x, y, how far it has come (px); alpha outside it is 0
const FIRE = glsl`
float flame(float a, float r) { vec2 q = vec2(a * 2.6, r * .0042 - uT * 2.6); return fbm(q * vec2(1.6, 1.) + 1.9 * fbm(q * 1.4 + 2.)); }
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x);
  // the two ends of the turn are faded into each other, so there is no seam
  float s = smoothstep(2.1, 3.1416, a), n = mix(flame(a, r), flame(a - 6.2832, r), s), tongue = mix(fbm(vec2(a * 9., uT * 3. + 7.)), fbm(vec2(a * 9. - 56.549, uT * 3. + 7.)), s) * 220.;
  float edge = uB.z + tongue - 90. - r, on = smoothstep(0., 16., edge), h = clamp(n * 1.35 + .35 * smoothstep(300., 0., r) - .22 + .1 * step(edge, 40.), 0., 1.);
  h = floor(h * 6. + .5 * hash(floor(p / 2.))) / 6.;
  vec3 c = mix(vec3(.32, .02, .04), vec3(1.2, .16, .03), smoothstep(.05, .35, h)); c = mix(c, vec3(1.6, .62, .06), smoothstep(.35, .6, h)); c = mix(c, vec3(2., 1.7, .75), smoothstep(.62, .85, h));
  o = vec4(c * on, on);
}`;
// uB: x, foot y, half width, height
const AURA = glsl`
void main() {
  vec2 p = sheet(), d = vec2((p.x - uB.x) / uB.z, (uB.y - p.y) / uB.w); vec2 q = vec2(d.x * 3., d.y * 2.2 - uT * 1.6); float w = fbm(q + 1.), n = fbm(q * 1.4 + 1.8 * w);
  float shape = 1.05 - abs(d.x) * (1. + .5 * d.y) - .55 * d.y + .75 * (n - .5), on = smoothstep(0., .06, shape) * step(0., d.y + .3), h = clamp(shape * .8 + .7 * (n - .35), 0., 1.);
  h = floor(h * 5. + .4) / 5.; vec3 c = mix(vec3(.03, .1, .62), vec3(.16, .5, 1.5), smoothstep(.1, .5, h)); c = mix(c, vec3(.9, 1.5, 2.2), smoothstep(.6, .95, h) * .8);
  o = vec4(c * on * uK, on * uK);
}`;
// a rock too big for the sky. uB: x, y, radius, how hot its belly is
const ROCK = glsl`
void main() {
  vec2 p = sheet(), d = (p - uB.xy) / uB.z; float r = length(d), bump = .035 * (noise(d * 7. + 3.) - .5) + .02 * (noise(d * 19.) - .5), R = 1. + bump;
  float halo = exp(-max(r - R, 0.) * 9.) * smoothstep(-.4, .9, d.y) * uB.w; vec2 fq = vec2(atan(d.y, d.x) * 5., r * 5. + uT * 3.); float fl = fbm(fq + fbm(fq * 1.7)); halo += smoothstep(.45, .75, fl) * exp(-max(r - R, 0.) * 5.) * smoothstep(-.6, .7, d.y) * uB.w * .8;
  vec3 hot = mix(vec3(1.3, .24, .05), vec3(2., 1.3, .5), clamp(halo, 0., 1.));
  if (r > R) { float a = clamp(halo * 1.15, 0., 1.); o = vec4(hot * a, a); return; }
  vec2 s = d / sqrt(max(.05, 1.25 - r * r)) * 2.2; float n = fbm(s * 2. + 5.), c1 = abs(noise(s * 2.6 + 2.2 * n) - .5), cr = smoothstep(.06, .0, c1), pl = floor(4. * fbm(s * 1.3 + 8.)) / 4.;
  float l = clamp(-.35 * d.x - .75 * d.y + .35 + .7 * (n - .5) + .3 * (pl - .5), 0., 1.); l = floor(l * 5. + .5) / 5.;
  vec3 c = mix(vec3(.11, .07, .13), vec3(.6, .46, .5), l); c = mix(c, vec3(.04, .02, .06), cr * .8);
  float belly = smoothstep(.15, 1., d.y + .25 * (n - .5)) * uB.w; c = mix(c, vec3(1.4, .35, .08), belly * (.35 + .65 * cr)); c += vec3(1.8, .9, .3) * smoothstep(.86, 1., r) * belly;
  o = vec4(c, 1);
}`;
// the moon with an eye's rings on it. uB: x, y, radius, turn; uK: how far the rings have opened
const MOON = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d) / uB.z, a = atan(d.y, d.x) + uB.w; vec3 c = mix(vec3(.05, .0, .05), vec3(.34, .02, .1), exp(-r * .8));
  vec2 q = p * vec2(.002, .006) + vec2(uT * .02, 0); float cl = fbm(q + fbm(q * 2.3)); c = mix(c, mix(vec3(.1, .01, .08), vec3(1., .14, .16), exp(-max(r - 1., 0.) * 1.6)), smoothstep(.48, .7, cl) * .7); c += vec3(1.2, .8, .9) * step(.9975, hash(floor(p / 3.)));
  c += vec3(1.3, .16, .14) * exp(-max(r - 1., 0.) * 4.) * .7;
  if (r < 1.) {
    c = mix(vec3(1.5, .34, .26), vec3(.95, .06, .1), smoothstep(.1, 1., r + .3 * (fbm(d * .015) - .5))); float ring = 0.; for (int i = 1; i < 5; i++) { float R = float(i) * .235 * uK; ring = max(ring, smoothstep(.02, .012, abs(r - R))); }
    c = mix(c, vec3(.12, .0, .04), ring); c = mix(c, vec3(.08, 0., .03), smoothstep(.085, .075, r));
    for (int k = 1; k < 4; k++) { float R = float(k) * .235 * uK + .003, n = 3., th = a * (mod(float(k), 2.) * 2. - 1.) + float(k), i = floor(th / 6.2832 * n + .5) * 6.2832 / n, u = th - i; vec2 e = vec2(r * cos(u) - R, r * sin(u)); float h = length(e) - .052, tail = length(e - vec2(.045, .05)) - .062, bite = length(e - vec2(.005, .075)) - .05; float m = min(h, max(tail, -bite)); c = mix(c, vec3(.08, 0., .03), smoothstep(.006, 0., m) * smoothstep(.5, .9, uK)); }
  }
  o = vec4(c, 1);
}`;
export function load(F) { for (const [k, v] of Object.entries({ TM_PLAIN: PLAIN, TM_FIRE: FIRE, TM_AURA: AURA, TM_ROCK: ROCK, TM_MOON: MOON })) F.shader(k, v); }
