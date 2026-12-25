// The photography of a blow, laid over any finished picture: two flat drawings of it, then a shock that bends what it crosses, torn speed
// lines and flying chips. Call it after the shot has painted and spread what it returns over the shot's look:
//   F.end({ t, ...shot(F, t), ...strike(F, t, STRIKES) })
// STRIKES: { t: when, x, y: where on the screen (1280 x 720), k: size, col: the light's colour, flat: flat drawings (0 to 2),
//            cut: how light a tone must be to stay paper, ink: the dark of the flat drawings, chips: how many, lines: 0 leaves them out }
import { burst } from "./fx.js";
import { glsl } from "./gl.js";
import { rgb } from "./painter.js";

const LAST = 0.7;
const COPY = glsl`uniform sampler2D uTex; void main() { o = texture(uTex, vUv); }`;
// uB: x, y, age, size. uK 0: the shock. 1: ink on paper. 2: the light's colour on ink. uCut: the threshold, uLines
const BLOW = glsl`
uniform sampler2D uTex; uniform vec3 uInk; uniform float uCut, uLines;
float luma(vec2 u) { return dot(clamp(texture(uTex, u).rgb, 0., 1.), vec3(.3, .59, .11)); }
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), d = p - uB.xy; float r = length(d), k = uB.w, beat = floor(uT * 24.);
  vec2 n = d / max(r, 1.), px = vec2(1.6 / 1280., 1.6 / 720.);
  float ray = noise(n * 17. + beat * 7.3) * .7 + noise(n * 41. - beat * 3.1) * .3;
  if (uK > .5) {
    float l = (luma(vUv) * 2. + luma(vUv + px) + luma(vUv - px) + luma(vUv + px * vec2(1, -1)) + luma(vUv + px * vec2(-1, 1))) / 6.;
    bool light = l > uCut;
    float tear = 90. * k * (noise(n * 6. + beat) + .4);
    if (ray > .6 && r > 300. + 520. * (1. - ray)) light = uK < 1.5;                    // wedges running in from the edges
    if (r < tear * (1. + .9 * step(.62, noise(n * 9. + beat * 2.)))) light = true;     // the hit itself is the lightest thing
    vec3 paper = uK < 1.5 ? mix(vec3(1), uA.rgb, .12) : uA.rgb;
    o = vec4(light ? paper : uInk, 1); return;
  }
  float a = uB.z, fade = 1. - smoothstep(.12, ${LAST}, a), R = 1700. * (1. - exp(-a * 4.6)) * sqrt(k), w = 46. + 150. * a;
  float x = (r - R) / w, push = exp(-x * x) * 52. * k * fade * (x < 0. ? 1. : .5);
  vec2 off = vec2(-n.x / 1280., n.y / 720.) * push;
  vec3 c = vec3(texture(uTex, vUv + off * 1.08).r, texture(uTex, vUv + off).g, texture(uTex, vUv + off * .92).b);
  // the front: long arcs that swell and taper, ink outside, light inside, gone in a quarter second
  float turn = noise(n * 1.7 + uB.xy * .01), arc = smoothstep(.38, .72, turn) * (1. - smoothstep(.08, .27, a)), y = r - R - 34. * (turn - .5);
  float wide = 15. * arc * sqrt(k) + .01, lit = smoothstep(wide, wide - 2.5, abs(y)) * step(.02, arc), dark = smoothstep(wide * 1.5 + 3., wide * 1.5, abs(y - wide * .4)) * step(.02, arc);
  c = mix(c, uInk, dark * .8 * arc); c = mix(c, uA.rgb * .6 + .6, lit);
  float line = smoothstep(.66, .7, ray) * smoothstep(330., 760., r) * uLines * (1. - smoothstep(.04, .34, a));
  c = mix(c, mix(vec3(1.05), uA.rgb, .35), line * .9);
  o = vec4(c, 1);
}`;

export function strike(F, t, list) {
  const h = list.findLast((s) => t >= s.t - 1e-6 && t < s.t + LAST);
  if (!h) return {};
  if (!F.air.STRIKE) { F.shader("STRIKE", BLOW); F.shader("STRIKE_COPY", COPY); F.struck = F.g.target(F.paint.w, F.paint.h); }
  const { x = 640, y = 360, k = 1, col = "#fff0c0", flat = 2, cut = 0.42, ink = "#0b0814", chips = 14, lines = 1 } = h, f = Math.floor((t - h.t) * 24 + 1e-3), a = t - h.t - flat / 24;
  F.g.draw(F.air.STRIKE_COPY, F.struck, { uTex: F.paint });
  F.g.draw(F.air.STRIKE, F.paint, { uTex: F.struck, uT: t, uK: f < flat ? f + 1 : 0, uA: [...rgb(col), 1], uB: [x, y, Math.max(0, a), k], uInk: rgb(ink), uCut: cut, uLines: lines });
  if (f < flat) return { bloom: 0.12, vig: 0, sat: 1, neg: 0, flash: 0, fade: 0, zoomBlur: 0, fringe: 0.012 };
  if (chips) F.cels((P) => { burst(P, a, x, y, chips, 1100 * Math.sqrt(k), ink, 7); burst(P, a, x, y, Math.round(chips * 0.6), 1500 * Math.sqrt(k), col, 71); });
  return a < 0.13 ? { zoomBlur: 0.07 * k * (1 - a / 0.13), zoomAt: [x / 1280, 1 - y / 720] } : {};
}
