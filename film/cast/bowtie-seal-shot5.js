// Shot 5, eyes. Everything drops to black; one white spark goes through behind his eyes. They open as it passes, then both
// lenses blank white. The spark is the only light: it finds the hair, the cheeks and the muzzle by their edges.
import { burst, outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { keep } from "./hero-kit.js";
import { bowtie, gaze } from "./bowtie-seal.js";
import { flood, glow } from "./bowtie-seal-kit.js";

const DARK = glsl`
uniform sampler2D uTex;
float lum(vec2 u) { return dot(min(texture(uTex, u).rgb, vec3(1.2)), vec3(.3, .59, .11)); }
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), px = vec2(2.6 / 1280., 2.6 / 720.);
  vec3 c = texture(uTex, vUv).rgb;
  vec2 g = vec2(lum(vUv + vec2(px.x, 0)) - lum(vUv - vec2(px.x, 0)), lum(vUv - vec2(0, px.y)) - lum(vUv + vec2(0, px.y)));
  float edge = smoothstep(.06, .42, length(g));
  vec2 to = uB.xy - p; float d = length(to * vec2(1., 1.25));
  float near = exp(-d * d / 190000.) * uB.z, facing = clamp(.55 + .75 * dot(-g / max(length(g), 1e-4), to / max(length(to), 1.)), 0., 1.3);
  vec3 col = vec3(.006, .004, .022) + c * vec3(.055, .075, .19);
  col += c * vec3(.42, .52, 1.05) * near * near * 1.05;
  col += edge * (vec3(.09, .12, .34) + vec3(.75, .95, 1.8) * near * facing);
  o = vec4(col, 1);
}`;

const arc = (x) => 262 + 52 * Math.sin((Math.PI * (x - 300)) / 680);

export function shot5(F, t) {
  if (!F.air.BOW_DARK) F.shader("BOW_DARK", DARK);
  const u = smooth(0.04, 0.48, t), head = mix(-80, 1360, u), lit = Math.exp(-(((head - 640) / 420) ** 2)), snap = smooth(0.455, 0.49, t);
  const cam = { x: 640, y: 236, zoom: 2.66 + 0.34 * outCubic(t / 0.65) + 0.14 * outBack(ramp(0.46, 0.58, t)) };
  const open = mix(0.34, 0.02, smooth(0.07, 0.17, t)) + 0.96 * outBack(ramp(0.22, 0.31, t));
  const at = (x, y) => [640 + (x - cam.x) * cam.zoom, 360 + (y - cam.y) * cam.zoom], here = at(head, arc(head));
  F.cels((P) => flood(P, "#000000"));
  F.cels((P) => bowtie(P, { t, open, flash: [0, 0], slide: 0.15, pose: "rest" }), cam);
  F.sky("BOW_DARK", { t, tex: keep(F), b: [here[0], here[1], 0.25 + 0.75 * Math.sin(Math.PI * ramp(0.02, 0.56, t)) + 0.5 * snap, 0] });
  F.cels((P) => {
    if (t >= 0.56) return;
    const thin = 1 - smooth(0.46, 0.56, t), pts = Array.from({ length: 14 }, (_, i) => { const x = head - 430 * (1 - i / 13); return [x, arc(x)]; }), w = pts.map((_, i) => 8 * (i / 13) ** 1.6 * thin), y = arc(head);
    glow(P, head, y, 250, 150, [0.2, 0.3, 0.8], 0.45 * (1 - snap));
    P.line(pts, w.map((v) => v * 4.5), [0.5, 0.7, 1.4], { add: 1, soft: 22, a1: 0.55, wob: 0 });
    P.line(pts, w, [2.6, 2.7, 3], { wob: 0, step: 14 });
    for (const [dy, len] of [[-26, 190], [30, 130]]) P.line([[head - len - 70, arc(head - len - 70) + dy], [head - 60, arc(head - 60) + dy]], [0, 2.6 * thin], [1.2, 1.4, 2.2], { wob: 0 });
    glow(P, head, y, 56, 56, [1.4, 1.5, 2], 0.9 * (1 - snap));
    const k = 52 * thin * (1 - snap);
    if (k > 1) P.fill([[head, y - k, 1], [head + k * 0.12, y - k * 0.12], [head + k * 1.5, y, 1], [head + k * 0.12, y + k * 0.12], [head, y + k, 1], [head - k * 0.12, y + k * 0.12], [head - k * 1.5, y, 1], [head - k * 0.12, y - k * 0.12]], { col: [2.6, 2.7, 3], wob: 0 });
    burst(P, (t * 3) % 0.5, head, y, 9, 180, [2, 2.1, 2.6], 9);
  });
  F.cels((P) => gaze(P, { open, flash: [snap, smooth(0.47, 0.5, t)], slide: 0.15 }), cam);
  F.cels((P) => flood(P, "#02010a", 0.66 * (1 - Math.max(lit, snap))), cam);
  const f = snap * Math.exp(-Math.max(0, t - 0.49) * 7);
  if (f > 0.02) F.cels((P) => {
    P.line([[300, 232], [640, 232], [980, 232]], [0, 9 * f, 0], [1.4, 1.7, 2.6], { add: 1, soft: 5, wob: 0 });
    for (const [x, y, r] of [[512, 204, 62], [770, 190, 40]]) { const k = r * f * (1 + 0.4 * ramp(0.46, 0.65, t)); P.fill([[x, y - k, 1], [x + k * 0.09, y - k * 0.09], [x + k, y, 1], [x + k * 0.09, y + k * 0.09], [x, y + k, 1], [x - k * 0.09, y + k * 0.09], [x - k, y, 1], [x - k * 0.09, y - k * 0.09]], { col: [2.2, 2.3, 2.6], wob: 0 }); }
  }, cam);
  return { bloom: 0.55, knee: 0.9, vig: 0.55, grain: 0.035, fringe: 0.004 + 0.006 * f, bars: 0.14, flash: 0.35 * Math.max(0, 1 - Math.abs(t - 0.5) * 14) * ramp(0.4, 0.48, t), zoomBlur: 0.05 * (1 - smooth(0, 0.12, t)) };
}
