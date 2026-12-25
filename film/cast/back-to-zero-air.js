// The air of the back-to-zero film: the Colosseum at dawn, the moment cut out of time, the picture running backwards, and the well of noughts.
import { glsl } from "../gl.js";

// uB: sun x, y, radius, how far the camera has moved; uA: a light thrown over it, strength
const ROME = glsl`
void main() {
  vec2 p = sheet(), m = p - uB.xy; float r = length(m), y = p.y / 720.;
  vec3 c = mix(vec3(.2, .06, .5), vec3(.95, .28, .62), smoothstep(.0, .5, y)); c = mix(c, vec3(1.25, .72, .34), smoothstep(.4, .85, y));
  float glow = exp(-r / 260.); c += vec3(1., .62, .25) * glow * .8;
  vec2 q = p * vec2(.0022, .0078) + vec2(uT * .02, 0); float cl = fbm(q + 1.2 * fbm(q * 2.1 + 3.));
  c = mix(c, mix(vec3(.42, .14, .62), vec3(1.35, .86, .62), glow * 1.3), smoothstep(.46, .66, cl) * .75);
  float disc = smoothstep(uB.z + 1.5, uB.z - 1.5, r); c = mix(c, vec3(1.6, 1.32, .8), disc);
  // the arena: a drum of arches in three tiers, its far wall broken down to the right
  float X = (p.x - 640. - uB.w) / 700., top = 236. + 26. * X * X * 4.; top += 92. * smoothstep(.12, .2, X + .012 * floor(noise(vec2(p.x * .03, 2.)) * 5.)); top += 6. * floor(3. * noise(vec2(p.x * .05, 7.)));
  float in_ = step(abs(X), .98) * step(top, p.y);
  if (in_ > .5) {
    float a = asin(clamp(X, -.98, .98)), u = a * 11., lit = .5 + .5 * sin(a + .5), base = 236. + 104. * X * X;
    float v = (p.y - base) / 108., tier = floor(v), fv = fract(v); vec2 e = vec2(fract(u) - .5, fv - .62);
    float w = .27, arch = step(abs(e.x), w) * step(e.y, .3) * step(-.12, e.y); arch = max(arch, step(length(vec2(e.x, (e.y + .12) * 1.25)), w));
    vec3 s = mix(vec3(.42, .16, .36), vec3(1.2, .74, .46), smoothstep(.35, .85, lit + .25 * (fbm(p * .02) - .5)));
    s *= 1. - .35 * step(.9, fv) - .25 * step(.44, abs(e.x)) * step(abs(e.x), .47); s *= .9 + .2 * noise(p * .25);
    vec3 dark = mix(vec3(.12, .03, .2), vec3(.5, .16, .34), smoothstep(-.1, .3, e.y)); s = mix(s, dark, arch * step(0., tier));
    c = mix(s, c, .12 + .3 * smoothstep(.55, 1., y));
  }
  // cypress in front
  for (int L = 0; L < 2; L++) { float f = float(L), wd = 150. + 90. * f, XX = p.x + 77. + 240. * f + uB.w * (1. + f), i = floor(XX / wd), k = hash(vec2(i, f + 4.)), px = (fract(XX / wd) - .5 + .3 * (k - .5)) * wd, h = (150. + 130. * k + 60. * f), g = 720. - p.y, n = g / h; float hw = (15. + 9. * f) * sqrt(max(0., sin(3.14 * min(1., .12 + n * .88)))) + 3. * noise(p * .2); if (k > .35 && n < 1. && abs(px) < hw) c = mix(vec3(.12, .05, .22), vec3(.45, .14, .3), smoothstep(0., -hw, px) * .8); }
  c += uA.rgb * uA.a * .5;
  o = vec4(c * (.93 + .14 * fbm(p * vec2(.25, .06))), 1);
}`;
// the picture under it broken in pieces that drift apart, stars and red dark in the gaps. uK: how far
const BREAK = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), g = p / 170., i0 = floor(g), best = vec2(0); float d1 = 9., d2 = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 i = i0 + vec2(x, y), c = i + .5 + .8 * (vec2(hash(i), hash(i + 31.)) - .5); float d = length(g - c); if (d < d1) { d2 = d1; d1 = d; best = i; } else if (d < d2) d2 = d; }
  float gap = d2 - d1, h = hash(best + 9.); vec2 off = (vec2(hash(best + 3.), hash(best + 5.)) - .5) * 260. * uK * uK + (p - uB.xy) * -.16 * uK;
  vec3 sp = mix(vec3(.05, .004, .05), vec3(.5, .02, .1), smoothstep(.4, .8, fbm(p * vec2(.003, .006) + 2. * fbm(p * .004 + uT * .05)))); sp += vec3(1.2, .8, 1.) * step(.9965, hash(floor(p / 3.))); sp += vec3(.9, .2, .3) * pow(smoothstep(.5, .9, fbm(p * .008 + 4.)), 3.);
  float on = step(uK * (.55 + .5 * h), gap) * step(uK * h * .9, .86);
  vec2 q = clamp((p + off) / vec2(1280, 720), 0., 1.); vec3 c = texture(uTex, vec2(q.x, 1. - q.y)).rgb; c *= mix(1., .55 + .8 * h, uK);
  float edge = smoothstep(.05, 0., gap - uK * (.55 + .5 * h)) * step(.02, uK);
  o = vec4(mix(sp, c + vec3(1.3, .9, 1.) * edge, on), 1);
}`;
// the picture run back like a tape: torn in bands, turned over in colour, rings closing on uB.xy. uK: how far
const BACK = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), f = floor(uT * 24.), band = floor(p.y / 26.);
  float tear = (hash(vec2(band, f)) - .5) * 90. * step(.72, hash(vec2(band, f + 7.))) * uK; vec2 q = clamp((p + vec2(tear, 0) + d / max(r, 1.) * 16. * sin(r * .035 + uT * 22.) * uK) / vec2(1280, 720), 0., 1.);
  vec3 c = vec3(texture(uTex, vec2(q.x + .006 * uK, 1. - q.y)).r, texture(uTex, vec2(q.x, 1. - q.y)).g, texture(uTex, vec2(q.x - .006 * uK, 1. - q.y)).b);
  vec3 n = 1. - clamp(c, 0., 1.); n = mix(vec3(dot(n, vec3(.33))), n, 1.4).brg * vec3(1.15, .95, 1.2); c = mix(c, n, uK * .92);
  float ring = smoothstep(.9, 1., sin(r * .05 + uT * 18.)) * smoothstep(60., 260., r); c += vec3(1.5, 1.2, .5) * ring * uK * .7;
  c *= 1. - .22 * uK * step(.5, fract(p.y / 5.));
  o = vec4(c, 1);
}`;
// a well of rings with no bottom, seen from its mouth. uB: centre
const WELL = glsl`
void main() {
  vec2 p = sheet(), d = (p - uB.xy) * vec2(.8, 1.); float r = length(d), a = atan(d.y, d.x), z = 340. / (r + 6.), v = z + uT * 1.7, i = floor(v), fv = fract(v), sp = a + .35 * z - uT * .4 + hash(vec2(i, 3.)) * 6.28;
  vec3 A = vec3(.98, .3, .66), B = vec3(.32, .08, .6), G = vec3(1.4, 1., .42);
  vec3 c = mix(A, B, mod(i, 2.)) * (.5 + .7 * smoothstep(0., .9, fv)); c = mix(c, c * .55, step(.5, fract(sp * 2.546)) * .5);
  c += G * smoothstep(.09, 0., abs(fv - .5)) * .9; c = mix(vec3(1.5, 1.35, 1.), c, smoothstep(20., 130., r)); c *= mix(1.25, .8, smoothstep(200., 760., r));
  o = vec4(c, 1);
}`;
export function load(F) { for (const [k, v] of Object.entries({ BZ_ROME: ROME, BZ_BREAK: BREAK, BZ_BACK: BACK, BZ_WELL: WELL })) F.shader(k, v); }
