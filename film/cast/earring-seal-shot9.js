// Shot 9, its face coming apart: the cut opens, it burns away into sparks and the snow falls through. Light: the burning edge.
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { body } from "./earring-seal-enemy.js";
import { night, POST, snow } from "./earring-seal-kit.js";

// uK 0..1: how far it has gone, from the line of the cut outward
const APART = glsl`
void main() {
  vec2 p = sheet(); float cut = abs(dot(p - vec2(640, 300), normalize(vec2(.42, 1.))));
  float n = fbm(p * .006 + 3.) * .85 + fbm(p * .045) * .15 + cut * .0007 - uK * 1.15;
  if (n > .17) discard;
  float h = p.y / 720.;
  vec3 back = mix(vec3(.01, .02, .07), vec3(.06, .14, .28), h), rim = mix(vec3(2.2, 1.5, .5), vec3(1.2, .22, .04), smoothstep(.14, .165, n));
  float a = smoothstep(.17, .163, n);
  o = vec4(mix(back, rim, smoothstep(.135, .15, n)) * a, a);
}`;
export const load = (F) => F.shader("ES_APART", APART);

export function shot9(F, t) {
  const u = smooth(0, 0.9, t), cam = { x: 640, y: 262, zoom: 1.5 + 0.12 * u };
  night(F, t, [200, 130, 150]);
  F.cels((P) => body(P, 1.4 + 0.1 * t), cam);
  F.cels((P) => { const k = 1 - ramp(0.1, 0.45, t); if (k > 0) P.line([[40, 600], [640, 345], [1240, 90]], [0, 24 * k, 0], [2.6, 1.9, 0.9], { wob: 0 }); });
  F.sky("ES_APART", { t, k: smooth(0.18, 1.15, t), blend: "over" });
  F.cels((P) => {
    for (let i = 0; i < 150; i++) {
      const born = 0.06 + 0.6 * hash(i + 2), a = t - born; if (a < 0) continue;
      const x = 640 + (hash(i + 5) - 0.5) * 860 + 90 * Math.sin(a * 5 + i) * a, y = 330 + (hash(i + 9) - 0.5) * 480 - (90 + 340 * hash(i + 13)) * outCubic(a), r = (2.5 + 9 * hash(i + 17) ** 2) * Math.max(0.2, 1 - a);
      P.fill([[x - r, y, 1], [x, y - r * 2.2, 1], [x + r, y, 1], [x, y + r * 1.2, 1]], { col: i % 3 ? [2.0, 0.85, 0.18] : [2.3, 1.8, 0.8], wob: 0 });
      if (i % 9 === 0) P.fill(oval(x, y, r * 6), { col: [0.4, 0.14, 0.02], add: 1, soft: r * 5, wob: 0 });
    }
  });
  snow(F, t, { n: 130, near: 9, seed: 23 });
  return { ...POST, bloom: 0.7, vig: 0.5, flash: 0.35 * Math.max(0, 1 - t * 8), flashC: [1, 0.86, 0.6] };
}
