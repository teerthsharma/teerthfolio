// Shot 3, eye then bust. The glasses slide up the muzzle, catch the light and flash; the portrait is held. Warm lamp low left, the rain window.
// figure() and portrait() light the bow-tie seal as one cel on its own target; shots 1 and 8 use them too.
import { camera } from "../film.js";
import { clamp, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { bowtie } from "./bowtie-seal.js";
import { drapes, dust, FILM, glow, hall, lamp, lightning, PORTRAIT } from "./bowtie-seal-kit.js";
import { turn } from "./seal-head.js";

// uWarm: the lamp's key from the left; uWin: the window's light with its bars and the rain's shadow; uRim: lightning behind; uWhite: a
// shape of light, its colour risen as far as uWipe (screen y); uHalo: a glow round it; uDim: the room goes out
const FIG = glsl`
uniform sampler2D uTex;
uniform float uWarm, uWin, uRim, uWhite, uWipe, uHalo, uDim, uFade;
void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  vec4 c = texture(uTex, vUv); float a = c.a; vec3 col = c.rgb / max(a, 1e-4);
  float l = smoothstep(880., 300., s.x + (360. - s.y) * .35);
  col *= 1. + uWarm * l * vec3(.34, .13, -.12) * (.86 + .28 * noise(vec2(uT * 7., 2.)));
  vec2 w = vec2(s.x + s.y * .34, s.y - s.x * .10);
  float side = smoothstep(880., 990., w.x) * uWin;
  if (side > 0.) {
    float pane = smoothstep(5., 12., abs(mod(w.x, 118.) - 59.)) * smoothstep(5., 12., abs(mod(w.y, 150.) - 75.));
    col = mix(col, col * vec3(.66, .74, 1.12) + vec3(.03, .075, .2) * pane, side * .85);
    float i = floor(w.x / 29.), h = hash(vec2(i, 5.)), y = fract(h * 7. + uT * (.14 + .34 * h)) * 980. - 130.;
    float x = w.x - (i + .5) * 29. - 4. * sin(w.y * .05 + i), up = y - w.y;
    float trail = smoothstep(3.2, 1.2, abs(x)) * step(0., up) * smoothstep(130., 0., up), bead = smoothstep(7., 4.5, length(vec2(x, up * .8)));
    col = col * (1. - .28 * trail * side) + vec3(.35, .55, .9) * side * (bead * .5 + trail * .08);
  }
  vec2 o1 = vec2(9. / 1280., 5. / 720.);
  float er = a * (1. - texture(uTex, vUv + o1).a), el = a * (1. - texture(uTex, vUv + o1 * vec2(-1, 1)).a);
  col += uRim * (er * vec3(.8, 1.05, 1.7) + el * vec3(.6, .75, 1.2));
  if (uWhite > 0.) {
    float lum = dot(col, vec3(.3, .59, .11)), band = .5 + .5 * sin(s.y * .075 + uT * 38. + 3. * fbm(s * .02));
    vec3 hot = mix(vec3(1.12, 1.08, .96), vec3(1.02, .72, .34), smoothstep(250., 720., s.y)) * (.62 + .42 * smoothstep(.05, .6, lum)) + .12 * band * band;
    float up = smoothstep(uWipe + 3., uWipe - 3., s.y);
    col = mix(col, hot, uWhite * up) + vec3(1.2, .95, .45) * exp(-abs(s.y - uWipe) / 7.) * uWhite;
  }
  col *= mix(vec3(1), vec3(.14, .13, .32), uDim);
  vec3 glow = vec3(0);
  if (uHalo > 0.) {
    float near = 0., far = 0.;
    for (int k = 0; k < 16; k++) { float g = float(k) * .3927; vec2 d = vec2(cos(g), sin(g)) / vec2(1280, 720);
      near = max(near, texture(uTex, vUv + d * 7.).a); far += texture(uTex, vUv + d * 26.).a + texture(uTex, vUv + d * 52.).a * .6; }
    glow = (vec3(1.1, .72, .25) * near + vec3(.6, .28, .05) * far / 14.) * uHalo;
  }
  float edge = 0.;
  if (uWhite > 0.) { for (int k = 0; k < 12; k++) { float g = float(k) * .5236; edge = max(edge, texture(uTex, vUv + vec2(cos(g), sin(g)) * 4.5 / vec2(1280, 720)).a); } edge *= (1. - a) * uWhite * smoothstep(uWipe + 3., uWipe - 3., s.y); }
  o = vec4(col * a + mix(glow * (1. - a), vec3(.18, .07, .02), edge), a + edge * (1. - a)) * uFade;
}`;

export function figure(F, draw, cam, look = {}) {
  if (!F.air.BOW_FIG) F.shader("BOW_FIG", FIG);
  const T = (F.bowT ??= F.g.target(F.paint.w, F.paint.h));
  F.g.clear(T);
  draw(F.P);
  F.P.flush(T, camera({ sx: F.jolt[0], sy: F.jolt[1], ...cam }));
  F.g.draw(F.air.BOW_FIG, F.paint, { uTex: T, uT: 0, uWarm: 0, uWin: 0, uRim: 0, uWhite: 0, uWipe: 720, uHalo: 0, uDim: 0, uFade: 1, ...look }, "over");
}

export function portrait(F, t, hero, { cam = PORTRAIT, bolt = 0 } = {}) {
  const push = cam.zoom / PORTRAIT.zoom;
  hall(F, t, { bolt, lamp: [250, 300, 1], cam: { x: 690, y: 397, zoom: 1.1 * (1 + (push - 1) * 0.35) } });
  F.cels((P) => lamp(P, t, 232, 330));
  F.cels((P) => glow(P, 640, 150, 270, 230, [0.2, 0.25, 0.55], 0.9), cam);
  figure(F, (P) => bowtie(P, { t: twos(t), ...hero }), cam, { t, uWarm: 1, uWin: 0.9, uRim: bolt * 1.1 });
  F.cels(drapes);
  dust(F, t);
}

// the lenses in the head's own space, the same rig the hero wears at pitch 0.08
const below = (x, y) => [640 + (x - 640) * (1 + (y - 250) * 0.0005), y];
const lens = (cx, cy) => Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * 6.2832, q = (v) => Math.sign(v) * Math.abs(v) ** 0.72; return [cx + 73 * q(Math.cos(a)), cy + 55 * q(Math.sin(a))]; });
const worn = (P, draw) => P.with(below, () => P.with(turn({ pitch: 0.08 }), draw));
export const star = (P, x, y, r, col = [2, 2.05, 2.2], w = 0.075) => P.fill([[x, y - r, 1], [x + r * w, y - r * w], [x + r, y, 1], [x + r * w, y + r * w], [x, y + r, 1], [x - r * w, y + r * w], [x - r, y, 1], [x - r * w, y - r * w]], { col, wob: 0 });

function eyes(F, t) {
  const d = twos(t), up = smooth(0.12, 0.6, t), slide = 2.1 * (1 - up) - 0.3 * Math.sin(Math.PI * ramp(0.5, 0.74, t)), hit = t >= 0.74;
  const zoom = 3.15 - 0.55 * outCubic(ramp(0, 0.4, t)) + 0.14 * ramp(0.4, 0.74, t) + (hit ? 0.42 * (1 - outCubic(ramp(0.74, 0.9, t))) + 0.16 : 0);
  const cam = { x: 650, y: 258 - 14 * up, zoom, roll: -0.045 + 0.02 * up };
  const dim = smooth(0.7, 0.76, t);
  hall(F, t, { bolt: lightning(t, 0.02), lamp: [350, 420, 1.3 * (1 - dim)], cam: { x: 700, y: 300, zoom: 2.2 + 0.2 * t } });
  F.cels((P) => { glow(P, 120, 520, 240, 240, [1.0, 0.5, 0.1], 0.5 * (1 - dim)); if (dim > 0) P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#05031a", a1: 0.72 * dim, wob: 0 }); });
  figure(F, (P) => {
    glow(P, 660, 190, 260, 200, [0.2, 0.25, 0.55], 0.6 * (1 - dim));
    bowtie(P, { t: d, open: t < 0.3 ? 0.38 : 0.6, slide, flash: [0, 0] });
  }, cam, { t, uWarm: 0.55, uWin: 1, uDim: 0.66 * dim });
  const y = 232 + 20 * slide;
  F.cels((P) => worn(P, () => {
    for (const [i, x] of [556, 724].entries()) {
      const g = lens(x, y), on = { clip: g, wob: 0 };
      if (!hit) {
        const wx = x + 26 - 30 * up, wy = y - 4 + 22 * slide;
        for (const [dx, dy] of [[0, 0], [12, -1], [0, 15], [12, 14]]) P.fill([[wx + dx + 14, wy + dy - 34, 1], [wx + dx + 23, wy + dy - 36, 1], [wx + dx + 22, wy + dy - 23, 1], [wx + dx + 13, wy + dy - 21, 1]], { ...on, col: [0.55, 0.78, 1.25], a1: 0.42 });
        P.fill(lens(x - 66, y + 30 + 8 * slide), { ...on, col: [1.0, 0.52, 0.12], add: 1, soft: 30, a1: 0.3 });
        const sweep = ramp(0.52 + 0.04 * i, 0.72 + 0.02 * i, t);
        if (sweep > 0) {
          const sx = x - 130 + 260 * sweep;
          for (const [o, w, k] of [[0, 34, 0.9], [46, 8, 0.7]]) P.fill([[sx + o, y - 90, 1], [sx + o + w, y - 90, 1], [sx + o + w - 60, y + 90, 1], [sx + o - 60, y + 90, 1]], { ...on, col: [1.5, 1.65, 1.9], a1: k });
        }
      } else {
        glow(P, x, y, 125, 90, [0.25, 0.4, 0.85], 0.4);
        P.fill(g, { col: [1.12, 1.16, 1.24], col2: [0.86, 0.94, 1.14], grad: [x, y - 40, x + 20, y + 55], hard: 0.55, ink: "#10091c", inkW: 9, wob: 0 });
        const run = x - 96 + 150 * ramp(0.76, 0.95, t);
        for (const [o, w] of [[0, 15], [24, 5]]) P.fill([[run + o + 62, y - 70, 1], [run + o + 62 + w, y - 70, 1], [run + o + w, y + 70, 1], [run + o, y + 70, 1]], { ...on, col: [0.55, 0.72, 1.1], a1: 0.55 });
      }
    }
    if (hit) {
      const k = outCubic(ramp(0.74, 0.8, t)) * (1 - 0.45 * ramp(0.8, 0.95, t));
      star(P, 786, y - 44, 175 * k); star(P, 786, y - 44, 70 * k, [2, 2, 2], 0.2); star(P, 512, y + 30, 70 * k);
      P.line([[-200, y - 46], [786, y - 44], [1500, y - 42]], [0, 14 * k, 0], [1.2, 1.5, 2.4], { add: 1, soft: 9, wob: 0 });
    }
  }), cam);
  dust(F, t);
  // one frame of white, then the lenses stay crisp: no smear or glow to wash the face behind them
  return { ...FILM, bloom: 0.42 - 0.3 * dim, zoomBlur: 0, flash: 0.16 * Math.max(0, 1 - Math.abs(t - 0.77) * 24), flashC: [0.92, 0.96, 1] };
}

export function shot3(F, t) {
  if (t < 0.95) return eyes(F, t);
  const a = t - 0.95, clear = 1 - smooth(0.12, 0.3, a), zoom = 1.1 + 0.08 * outCubic(a) + 0.05 * inCubic(ramp(0.8, 1.05, a));
  const bolt = lightning(a, 0.56), blink = clamp(1 - Math.abs(a - 0.86) * 14);
  portrait(F, t, { open: (a < 0.16 ? 0.48 : 0.62) * (1 - blink), roll: -0.065 + 0.008 * Math.sin(a * 3.4), flash: [clear, 1], slide: 0.2 }, { cam: { x: 646, y: 281 - 7 * a, zoom }, bolt });
  const g = Math.sin(Math.PI * ramp(0.28, 0.52, a));
  if (g > 0) F.cels((P) => worn(P, () => star(P, 512, 214, 54 * g)), { x: 646, y: 281 - 7 * a, zoom, roll: 0 });
  return { ...FILM, bloom: 0.45, flash: 0.35 * (1 - smooth(0, 0.12, a)) };
}
