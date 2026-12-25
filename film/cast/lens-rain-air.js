// The air of the lens-rain film: a green plain at noon and at night, a cave of blue crystal, the mouth that swallows the picture, and the sphere.
import { glsl } from "../gl.js";

// uB: horizon, night, sun or moon x, y; uA: a light thrown on it, strength
const PLAIN = glsl`
void main() {
  vec2 p = sheet(); float hz = uB.x, y = p.y / hz, N = uB.y, d = length(p - uB.zw); vec3 c;
  if (p.y < hz) {
    c = mix(mix(vec3(.02, .3, .95), vec3(.4, .85, 1.25), y), mix(vec3(.04, .01, .16), vec3(.42, .1, .7), y), N);
    vec2 q = p * vec2(.0021, .006 + .004 * y) + vec2(uT * .02, 0); float w = fbm(q * 1.8 + 3.), cl = fbm(q + 1.5 * w), b = fbm(q * 3. + 2. * w + 9.);
    vec3 k = mix(mix(vec3(.5, .74, 1.1), vec3(1.25, 1.25, 1.22), smoothstep(.35, .65, b)), mix(vec3(.08, .02, .2), vec3(.5, .2, .8), smoothstep(.4, .7, b)), N); c = mix(c, k, smoothstep(.5, .6, cl) * .95);
    c += mix(vec3(1.5, 1.3, .8), vec3(.7, .3, 1.1), N) * exp(-max(d - 60., 0.) / 90.) * .8; c = mix(c, mix(vec3(2.6, 2.5, 2.1), vec3(1.5, 1.2, 1.7), N), smoothstep(74., 70., d)); c += N * vec3(1.2) * step(.9975, hash(floor(p / 3.)));
    float r = hz - 24. - 90. * pow(noise(vec2(p.x * .005, 4.)), 1.5) - 12. * noise(vec2(p.x * .04, 2.)); if (p.y > r) c = mix(mix(vec3(.12, .4, .8), vec3(.3, .75, .85), smoothstep(r, hz, p.y)), vec3(.1, .03, .24), N);
  } else {
    float e = (p.y - hz) / (720. - hz), z = 1. / (e + .06); vec2 g = vec2((p.x - 640.) * z * .004, z * 1.4); float n = fbm(g * 3.), m = fbm(vec2(p.x * .05 * z * .3, e * 30.));
    c = mix(mix(vec3(.4, .95, .42), vec3(.08, .5, .24), e), mix(vec3(.26, .08, .44), vec3(.05, .02, .12), e), N); c *= .7 + .6 * n; c += mix(vec3(.3, .4, .05), vec3(.2, .06, .4), N) * step(.6, m) * .5;
  }
  c += uA.rgb * uA.a * .4; o = vec4(c * (.93 + .14 * fbm(p * vec2(.06, .3))), 1);
}`;
const CAVE = glsl`
void main() {
  vec2 p = sheet(); float r = length((p - vec2(640., 330.)) / vec2(760., 520.)), n = fbm(p * .006 + 3.), m = ridge(p * .0035 + 1.4 * n); vec3 c = mix(vec3(.2, .6, 1.4), vec3(.02, .03, .16), smoothstep(.0, 1., r)); c *= .45 + .9 * m;
  for (int L = 0; L < 3; L++) { float f = float(L), w = 74. + 34. * f; for (int s = 0; s < 2; s++) { float g = s == 0 ? 720. - p.y : p.y, i = floor((p.x + 37. * f + 300. * float(s)) / w), h = hash(vec2(i, f + 9. * float(s))), u = fract((p.x + 37. * f + 300. * float(s)) / w) - .5 + (h - .5) * .5 * g / 200., H = (90. + 190. * h) * (.5 + .9 * smoothstep(.1, .9, abs(p.x - 640.) / 640.)) * (s == 0 ? 1. : .8), W = .46 * (1. - g / H); if (g < H && abs(u) < W) { float side = step(0., u + .1 * W); vec3 k = mix(vec3(.2, .75, 1.3), vec3(.05, .16, .5), side) * (1.05 - .25 * f); k = mix(k, vec3(1.2, 1.7, 2.), smoothstep(.02, .0, abs(u + .1 * W))); c = k * (.6 + .5 * g / H); } } }
  o = vec4(c * (.93 + .14 * fbm(p * vec2(.06, .3))), 1);
}`;
// reads the picture, winds it round uB.xy and pulls it in; uB.z how far, uB.w the hole's radius
const SWALLOW = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), k = uB.z, a = k * 5. * exp(-r / 330.), c0 = cos(a), s0 = sin(a); vec2 q = uB.xy + mat2(c0, s0, -s0, c0) * d * (1. + k * 1.6 * exp(-r / 260.)); vec3 c = texture(uTex, vec2(q.x / 1280., 1. - q.y / 720.)).rgb;
  float an = atan(d.y, d.x), n = fbm(vec2(cos(an), sin(an)) * 2.2 + vec2(log(r + 1.) * 2.2 + uT * 2.6)), R = uB.w * (1. + .9 * (n - .5)), arm = pow(.5 + .5 * sin(an * 3. + 6. * log(r + 20.) + uT * 9. + 5. * n), 4.) * smoothstep(uB.w * 3.4, uB.w, r);
  c = mix(c, vec3(.1, .0, .2), clamp(arm * 1.1, 0., 1.) * step(.01, k)); c += vec3(.9, .2, 1.8) * smoothstep(26., 0., abs(r - R)) * step(1., uB.w); c = mix(c, vec3(.015, 0., .04), smoothstep(R + 3., R - 3., r) * step(1., uB.w)); o = vec4(c, 1);
}`;
// the sphere that holds it all: three bands wound in glass. uB: x, y, r. premultiplied
const SPHERE = glsl`
void main() {
  vec2 d = (sheet() - uB.xy) / uB.z; float r = length(d); if (r > 1.9) discard; float g = exp(-max(r - 1., 0.) * 4.) * .7; vec3 c = vec3(.3, .9, 1.9); float al = g;
  if (r < 1.) { float z = sqrt(1. - r * r); vec3 s = vec3(d, z); float t = uT * .9; s.xz = mat2(cos(t), sin(t), -sin(t), cos(t)) * s.xz; float n = fbm(s.xy * 3. + s.z * 2. + 4.), v = s.y * 2.4 + .9 * sin(atan(s.x, s.z) * 2. + 2. * n) + 3.; float b = floor(mod(v, 3.)); c = b < .5 ? vec3(.15, 1.1, .95) : b < 1.5 ? vec3(1.5, .4, .95) : vec3(1.6, 1.05, .2); c *= .55 + .8 * n; c = mix(c, vec3(.05, .05, .2), smoothstep(.02, .06, abs(fract(v) - .5) - .42)); c *= .35 + .85 * z; c += vec3(.5, 1.2, 2.) * pow(1. - z, 2.6); c = mix(c, vec3(2.4), smoothstep(.2, .15, length(d - vec2(-.4, -.46)))); al = 1.; }
  o = vec4(c * al, al);
}`;
export function load(F) { for (const [k, v] of Object.entries({ LR_PLAIN: PLAIN, LR_CAVE: CAVE, LR_SWALLOW: SWALLOW, LR_SPHERE: SPHERE })) F.shader(k, v); }
