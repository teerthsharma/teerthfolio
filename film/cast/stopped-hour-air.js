// The air of the stopped-hour film: Cairo under a yellow moon, the wave that stops time, and the two colours of a stopped world.
import { glsl } from "../gl.js";

// uB: moon x, y, radius, the lamps' strength; uA: a light thrown over it, strength
const CAIRO = glsl`
void main() {
  vec2 p = sheet(), m = p - uB.xy; float r = length(m), y = p.y / 720.;
  vec3 c = mix(vec3(.05, .012, .15), vec3(.42, .1, .42), smoothstep(0., .75, y)); c = mix(c, vec3(1.05, .42, .16), smoothstep(.45, .95, y) * .7);
  vec2 q = p * vec2(.0021, .0068) + vec2(uT * .025, 0); float cl = fbm(q + 1.1 * fbm(q * 2.3 + 4.)), glow = exp(-r / 300.);
  c += vec3(.95, .55, .12) * glow * .6; c = mix(c, mix(vec3(.16, .03, .26), vec3(1.25, .7, .3), glow), smoothstep(.45, .7, cl) * .75);
  c += vec3(1.2, 1.1, .8) * smoothstep(.986, 1., hash(floor(p / 3.))) * step(y, .5) * .6;
  float disc = smoothstep(uB.z + 1.5, uB.z - 1.5, r), sea = fbm(m * .012 + 3.);
  c = mix(c, mix(vec3(1.5, 1.3, .72), vec3(1.2, .78, .28), smoothstep(.42, .62, sea)), disc); c = mix(c, vec3(.5, .16, .26), disc * smoothstep(.56, .66, cl) * .65);
  for (int L = 0; L < 3; L++) {
    float f = float(L), w = 92. + 46. * f, X = p.x + 900. + f * 331. + uT * (2. + 5. * f), i = floor(X / w), u = fract(X / w) - .5, h1 = hash(vec2(i, f)), g = 720. - p.y;
    float H = 92. + 60. * f + 120. * h1, d = H - g; float k = hash(vec2(i, f + 5.));
    float px = u * w, body = step(0., d);
    if (k > .6) { float R = w * .34; body = max(body, step(length(vec2(px, (g - H) * .82)), R)); body = max(body, step(abs(px), 1.6) * step(g, H + R * 1.24 + 22.)); }
    else if (k < .26) { float T = H + 118., s = 8. - 2. * step(H + 60., g); body = max(body, step(abs(px), s) * step(g, T)); body = max(body, step(abs(px), 14.) * step(abs(g - H - 62.), 5.)); body = max(body, step(abs(px), 8. * (T + 30. - g) / 30.) * step(T, g) * step(g, T + 30.)); }
    if (body < .5) continue;
    vec3 b = mix(vec3(.2, .055, .27), vec3(.045, .012, .085), f / 2.) + vec3(.5, .2, .1) * exp(-g / 90.) * (.7 - .2 * f);
    vec2 e = vec2(px + w * .5, d), wi = floor(e / vec2(17., 25.)), wf = fract(e / vec2(17., 25.)) - .5;
    float arch = step(abs(wf.x), .2) * step(-.24, wf.y) * step(wf.y, .28), on = step(.62, hash(wi + vec2(i, f) * 5.1));
    b += vec3(1.7, .9, .26) * arch * on * step(14., d) * uB.w; b += vec3(1.1, .6, .2) * glow * step(d, 3.) * step(0., d);
    c = b;
  }
  c += uA.rgb * uA.a * smoothstep(.1, 1., y) * .5;
  o = vec4(c * (.9 + .2 * fbm(p * vec2(.3, .05))), 1);
}`;
// the picture under it, stopped: two colours, violet in the dark and cold gold in the light. uK how far
const HELD = glsl`
uniform sampler2D uTex;
void main() {
  vec3 c = texture(uTex, vUv).rgb; float l = clamp(dot(c, vec3(.3, .59, .11)), 0., 1.6);
  vec3 d = mix(vec3(.02, .01, .1), vec3(.16, .2, .72), smoothstep(0., .34, l)); d = mix(d, vec3(.45, .85, 1.1), smoothstep(.3, .75, l)); d = mix(d, vec3(1.15, 1.2, 1.), smoothstep(.75, 1.2, l));
  o = vec4(mix(c, d, uK), 1);
}`;
// the wave: inside the radius uB.z the colours are turned over, at its edge the picture is bent. uK how far the turned part has settled into HELD's two colours
const WAVE = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), d = p - uB.xy; float r = length(d), y = (r - uB.z) / 60.;
  vec2 n = d / max(r, 1.), off = n * exp(-y * y) * 70.; vec2 uv = clamp((p - off) / vec2(1280, 720), 0., 1.); uv.y = 1. - uv.y;
  vec3 c = vec3(texture(uTex, uv + n * .004 * exp(-abs(y))).r, texture(uTex, uv).g, texture(uTex, uv - n * .004 * exp(-abs(y))).b);
  if (r < uB.z) { c = 1. - clamp(c, 0., 1.); c = c.gbr * vec3(1.1, .85, 1.25); }
  float ray = smoothstep(.55, .75, noise(n * 14. + floor(uT * 24.) * 3.7));
  c += vec3(1.8, 1.4, .5) * exp(-abs(y) * 2.6) + vec3(1.1, .5, 1.6) * ray * exp(-max(y, 0.) * .5) * step(0., y) * .4;
  o = vec4(c, 1);
}`;
export function load(F) { F.shader("SH_CAIRO", CAIRO); F.shader("SH_HELD", HELD); F.shader("SH_WAVE", WAVE); }
