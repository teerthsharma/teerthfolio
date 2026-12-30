// Shot 7, 1.8 s. A, ONE HUGE PLACE: every swallowed light flies home and the shelves come alight. B: the library folds, shelf into shelf,
// down to one small book; the clasp shuts. Light: silver, warming to gold. Moves: the threads, the fold, the clasp.
import * as K from "./sealburdor-kit.js";
import { oval } from "./sealburdor.js";
import { keep, motes } from "./hero-kit.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";

const JARS = [200, 410, 620].flatMap((y, r) => Array.from({ length: 7 }, (_, i) => [80 + i * 187 + (r % 2) * 40 - 20, y, 0.82]));
// the picture shrinks into the middle, a copy of its shelf frame left behind at every step. uB: how big, the turn
const FOLD = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet() - vec2(640, 340); float s = uB.x; vec3 c = vec3(.012, .018, .06) + vec3(.05, .08, .2) * exp(-length(p) / 320.); float hit = 0.;
  for (int i = 0; i < 6; i++) {
    float k = s * pow(1.34, float(5 - i)), ang = uB.y * float(5 - i); if (k > 1.3) continue;
    vec2 q = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * p / k; vec2 e = abs(q) - vec2(640, 360);
    float d = max(e.x, e.y); if (d > 0.) continue;
    vec2 uv = (q + vec2(640, 360)) / vec2(1280, 720); uv.y = 1. - uv.y;
    c = texture(uTex, uv).rgb * (i == 5 ? 1. : .55 + .08 * float(i));
    c = mix(c, vec3(.95, .68, .3), smoothstep(-22., -12., d) * (1. - smoothstep(-6., 0., d)));
    c = mix(c, vec3(.05, .02, .08), smoothstep(-6., 0., d));
  }
  o = vec4(c, 1);
}`;

export function shot7(F, t) {
  const fold = smooth(0.78, 1.42, t), k = outCubic(ramp(0, 0.8, t)), cam = { x: 640, y: mix(300, 360, k), zoom: mix(1.3, 1, k) };
  K.library(F, t, { ...cam, pool: [640, 360], warm: 0.4 + 0.8 * k, dead: 1 - k });
  F.cels((P) => {
    for (const y of [200, 410, 620]) K.shelf(P, y, -90, 1370);
    JARS.forEach(([x, y, s], i) => K.jar(P, x, y, s, smooth(0, 0.1, t - 0.25 - 0.5 * hash(i)), t, { i }));
    JARS.forEach(([x, y], i) => { const a = hash(i + 40) * 6.283; K.thread(P, [640 + 900 * Math.cos(a), 360 + 560 * Math.sin(a)], [x, y - 40], ramp(-0.1 + 0.5 * hash(i), 0.3 + 0.5 * hash(i), t), t, { lift: 90 * (hash(i + 7) - 0.5) * 2, w: 6, i }); });
  }, cam);
  motes(F, t, [0.9, 1.3, 2.2], 60, cam);
  if (fold > 0) {
    if (!F.air.S7_FOLD) F.shader("S7_FOLD", FOLD);
    F.sky("S7_FOLD", { t, tex: keep(F), b: [mix(1, 0.05, fold), 0.09 * Math.sin(Math.PI * fold), 0, 0] });
    const inn = outBack(ramp(1.12, 1.4, t)), shut = inCubic(ramp(1.44, 1.56, t)), thud = t > 1.56 ? Math.exp(-(t - 1.56) * 12) : 0;
    F.cels((P) => {
      if (inn > 0) { P.fill(oval(640, 340, 330 * inn, 260 * inn), { col: [0.5, 0.3, 0.1], add: 1, soft: 240, wob: 0 }); K.book(P, 640, 340, 2.1 * inn * (1 + 0.08 * thud), shut, { ang: -0.06 }); }
      if (t > 1.56) burst(P, t - 1.56, 870, 315, 18, 420, "#ffe9a0", 5);
    });
    motes(F, t, K.GOLD, 30);
  }
  return { ...K.LOOK, flash: 0.3 * (1 - smooth(0, 0.12, t)), zoomBlur: 0.06 * Math.sin(Math.PI * fold) };
}
