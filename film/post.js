// The photography stage: what a compositor does to the painted cels. Three small blurred targets give a wide bloom for little.
import { glsl, NOISE } from "./gl.js";

const DOWN = glsl`#version 300 es
precision highp float; uniform sampler2D uT; uniform vec2 uPx; uniform float uKnee; in vec2 vUv; out vec4 o;
void main() {
  vec3 c = vec3(0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) c += min(texture(uT, vUv + vec2(x, y) * uPx).rgb, vec3(12));
  c /= 9.; if (uKnee > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uKnee, uKnee + .7, l); } o = vec4(c, 1); }`;
const BLUR = glsl`#version 300 es
precision highp float; uniform sampler2D uT; uniform vec2 uD; in vec2 vUv; out vec4 o;
void main() { vec3 c = vec3(0); float s = 0.; for (int i = -8; i <= 8; i++) { float w = exp(-float(i * i) / 22.); c += w * texture(uT, vUv + uD * float(i)).rgb; s += w; } o = vec4(c / s, 1); }`;
const FINAL = glsl`#version 300 es
precision highp float; uniform sampler2D uT, uB0, uB1, uB2; uniform vec2 uPx; in vec2 vUv; out vec4 o;
uniform float uBloom, uFringe, uGrain, uVig, uTime, uFlash, uNeg, uFade, uSat, uZoomBlur, uBars; uniform vec2 uZoomAt; uniform vec3 uFlashC, uTint, uLift;
${NOISE}
vec3 tap(vec2 uv) { vec3 c = vec3(0); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) c += texture(uT, uv + (vec2(x, y) - .5) * uPx).rgb; return c / 4.; }
vec3 scene(vec2 uv) {
  if (uZoomBlur <= 0.) return tap(uv);
  vec3 c = vec3(0); float j = hash(gl_FragCoord.xy); for (int i = 0; i < 24; i++) c += texture(uT, mix(uv, uZoomAt, uZoomBlur * (float(i) + j) / 24.)).rgb; return c / 24.;
}
void main() {
  vec2 c = vUv - .5; float r2 = dot(c, c);
  vec2 f = c * r2 * uFringe;
  vec3 x = vec3(scene(vUv + f).r, scene(vUv).g, scene(vUv - f).b);
  vec3 b = texture(uB0, vUv).rgb * .5 + texture(uB1, vUv).rgb * .32 + texture(uB2, vUv).rgb * .3;
  x = 1. - (1. - clamp(x, 0., 1.)) * exp(-b * uBloom);               // screen: light adds, never clips to a flat patch
  x = mix(vec3(dot(x, vec3(.299, .587, .114))), x, uSat) * uTint + uLift * (1. - x);
  x *= 1. - uVig * smoothstep(.12, .62, r2);
  if (uNeg > 0.) { float l = dot(x, vec3(.299, .587, .114)); x = mix(x, vec3(smoothstep(.34, .3, l)), uNeg); }
  x = mix(x, uFlashC, uFlash) * (1. - uFade);
  x += (hash(gl_FragCoord.xy + fract(uTime) * 911.) - .5) * uGrain * (1. - .5 * x);
  x *= step(uBars, vUv.y) * step(vUv.y, 1. - uBars);
  o = vec4(x, 1);
}`;

export class Post {
  constructor(g, W, H) {
    this.g = g; this.W = W; this.H = H;
    this.p = { down: g.pass(DOWN), blur: g.pass(BLUR), fin: g.pass(FINAL) };
    this.lv = [4, 12, 36].map((k) => ({ a: g.target(Math.ceil(W / k), Math.ceil(H / k)), b: g.target(Math.ceil(W / k), Math.ceil(H / k)) }));
  }
  run(src, o = {}) {
    const { g, p } = this;
    let from = src;
    this.lv.forEach(({ a, b }, i) => {
      g.draw(p.down, a, { uT: from, uPx: [1 / a.w / 3, 1 / a.h / 3], uKnee: i ? 0 : o.knee ?? 0.72 });
      g.draw(p.blur, b, { uT: a, uD: [1 / a.w, 0] });
      g.draw(p.blur, a, { uT: b, uD: [0, 1 / a.h] });
      from = a;
    });
    g.draw(p.fin, null, {
      uT: src, uB0: this.lv[0].a, uB1: this.lv[1].a, uB2: this.lv[2].a, uPx: [1 / this.W, 1 / this.H], uBloom: o.bloom ?? 0.9, uFringe: o.fringe ?? 0.012, uGrain: o.grain ?? 0.035, uVig: o.vig ?? 0.45,
      uTime: o.t ?? 0, uFlash: o.flash ?? 0, uFlashC: o.flashC ?? [1, 1, 1], uNeg: o.neg ?? 0, uFade: o.fade ?? 0, uSat: o.sat ?? 1.05, uTint: o.tint ?? [1, 1, 1], uLift: o.lift ?? [0, 0, 0],
      uZoomBlur: o.zoomBlur ?? 0, uZoomAt: o.zoomAt ?? [0.5, 0.5], uBars: o.bars ?? 0,
    });
  }
}
