// Shot 1, one huge place then a bust. The big lens's honey light sweeps the ring and stops on the pup; square glasses tumble down it and
// a shape of light rises into him. beam() relights the plate itself; homeLight() and spectacles() come back at the end of shot 8.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { oval, rays, SHEET } from "./hero-kit.js";
import { bowtie, lensAt } from "./bowtie-seal.js";
import { glow, INK, place, PUP } from "./bowtie-seal-kit.js";
import { figure, star } from "./bowtie-seal-shot3.js";

const FACE = 510; // the pup's eyes in the plates
const GLASS = [619.5, 123.5]; // the middle of the plates' magnifying glass
// 0 on the glass and its handle, 1 off them: nothing is painted over it
const OFF = `
float offGlass(vec2 p) {
  vec2 a = vec2(706, 151), ba = vec2(822, 193) - a, pa = p - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
  return smoothstep(-1., 2.5, min(length(p - vec2(619.5, 123.5)) - 102., length(pa - ba * h) - 21.));
}`;

// uA: beam strength, blur of the far place (sheet px), pool radius, darkness; uB: the spot, the lamp
const BEAM = glsl`
uniform sampler2D uTex;
${OFF}
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 c = texture(uTex, uv).rgb;
  if (uA.y > 0.) { c = vec3(0); for (int i = 0; i < 32; i++) { float g = float(i) * 2.39996, r = uA.y * sqrt((float(i) + .5) / 32.); c += texture(uTex, uv + r * vec2(cos(g), sin(g)) / vec2(1280, 720)).rgb; } c /= 32.; }
  vec2 T = uB.xy, S = uB.zw, d = T - S; float L = length(d); d /= L;
  float u = dot(p - S, d) / L, v = dot(p - S, vec2(-d.y, d.x)), half_ = mix(70., uA.z * .92, clamp(u, 0., 1.));
  float cone = smoothstep(half_ + 3., half_ - 9., abs(v)) * step(0., u) * smoothstep(1.1, .96, u);
  float e = length((p - T - vec2(0, uA.z * .12)) * vec2(1., 1.75)), pool = smoothstep(uA.z * 1.2, uA.z * .82, e);
  float lit = max(pool, cone * smoothstep(.3, .9, u)) * uA.x;
  vec3 night = c * vec3(.17, .2, .5) + vec3(.004, .006, .026);
  vec3 col = mix(mix(c, night, uA.a), mix(c * vec3(1.45, 1.1, .68) + vec3(.09, .045, 0.), c * vec3(1.14, 1.04, .92), smoothstep(.55, .85, dot(c, vec3(.3, .59, .11)))), lit);
  float air = (.55 + .9 * fbm(vec2(v * .022 + uT * .15, u * 2.4 - uT * .5))) * (1. - .45 * clamp(u, 0., 1.));
  float ray = pow(noise(vec2(v / half_ * 6.5 + 20., uT * .8)), 3.);
  col += vec3(1., .67, .20) * cone * (air * .36 + ray * .36) * uA.x * (.6 + .4 * smoothstep(0., .5, u));
  col += vec3(1., .72, .32) * exp(-pow((e - uA.z * 1.02) / 4., 2.)) * .32 * uA.x;
  for (int l = 0; l < 2; l++) {
    float s = l == 0 ? 13. : 29.; vec2 q = p + vec2(9. * sin(uT + p.y * .03), -uT * (14. + 22. * float(l)));
    vec2 i = floor(q / s), h = hash2(i + float(l) * 31.); if (h.x > .2) continue;
    float r = (.7 + 1.5 * h.y) * (1. + float(l)), m = length(q - (i + .2 + .6 * hash2(i + 7.)) * s);
    col += vec3(1.3, .9, .45) * smoothstep(r, r * .3, m) * cone * uA.x * (.55 + .45 * sin(uT * 8. + h.y * 40.)) * (l == 0 ? .8 : .45);
  }
  float f = length(p - S); col += vec3(1., .78, .45) * (exp(-f / 26.) * 1.4 + .22 * exp(-f / 150.)) * uA.x;
  o = vec4(mix(c, col, offGlass(p)), 1);
}`;
export function beam(F, t, { cam, spot = PUP, src = GLASS, on = 1, dark = 0.85, blur = 0, r = 90 }) {
  if (!F.air.BOW_BEAM) F.shader("BOW_BEAM", BEAM);
  F.sky("BOW_BEAM", { t, tex: F.plate(t), a: [on, blur, r], aa: dark, b: [...spot, ...src], ...cam });
}

// the light going home: uA target, pool radius; uB the glass; uK strength. The plate's own glass is put back over all that was drawn
const HOMEWARD = glsl`
uniform sampler2D uTex;
${OFF}
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y;
  vec2 T = uA.xy, S = uB.xy, d = T - S; float L = max(length(d), 1.); d /= L;
  float u = dot(p - S, d) / L, v = dot(p - S, vec2(-d.y, d.x)), half_ = mix(70., uA.z * .92, clamp(u, 0., 1.));
  float cone = smoothstep(half_ + 3., half_ - 9., abs(v)) * step(0., u) * smoothstep(1.1, .96, u);
  float e = length((p - T - vec2(0, uA.z * .12)) * vec2(1., 1.75)), pool = smoothstep(uA.z * 1.2, uA.z * .82, e);
  float air = (.55 + .9 * fbm(vec2(v * .022 + uT * .15, u * 2.4 - uT * .5))) * (1. - .45 * clamp(u, 0., 1.));
  float f = length(p - S);
  vec3 col = vec3(1., .67, .20) * (cone * air * .5 + pool * .2 + exp(-pow((e - uA.z * 1.02) / 4., 2.)) * .25) + vec3(1., .78, .45) * exp(-f / 120.) * .3;
  float off = offGlass(p);
  o = vec4(col * uK * off + texture(uTex, uv).rgb * (1. - off), 1. - off);
}`;
export function homeLight(F, t, { cam, spot, on, r }) {
  if (!F.air.BOW_HOME) F.shader("BOW_HOME", HOMEWARD);
  F.sky("BOW_HOME", { t, tex: F.plate(t), a: [...spot, r], b: [...GLASS, 0, 0], k: on, blend: "over", ...cam });
}

export function spectacles(P, x, y, ang, { s = 1, turnK = 1, white = false, a1 = 1, ghost = false } = {}) {
  const c = Math.cos(ang), n = Math.sin(ang), k = Math.abs(turnK) < 0.14 ? 0.14 : turnK;
  P.with((a, b) => [x + (a * k * c - b * n) * s, y + (a * k * n + b * c) * s, s], () => {
    for (const m of [-1, 1]) {
      const g = lensAt(m * 32, 0, 27, 21);
      if (!ghost) P.fill(g, { col: white ? [1.6, 1.65, 1.8] : "#9fe0ff", a1: (white ? 1 : 0.3) * a1, wob: 0 });
      P.line([...g, g[0], g[1]], [9, 9], ghost ? "#ffcf7a" : INK, { a1, wob: 0 });
      if (ghost) continue;
      P.line(g.slice(18, 31), [0, 3, 0], [1.6, 1.0, 0.4], { a1, wob: 0 });
      P.line([[m * 32 - 17, 1], [m * 32 - 12, -13], [m * 32 + 6, -15]], [0, 4, 0], [1.6, 1.7, 1.9], { a1, wob: 0 });
    }
    P.line([[-6, -6], [0, -10], [6, -6]], [8, 8, 8], ghost ? "#ffcf7a" : INK, { a1, wob: 0 });
  });
}

function coils(P, a, front) {
  for (const [phase, col] of [[0, [1.7, 1.2, 0.45]], [3.14, [1.9, 1.75, 1.3]]]) {
    let run = [];
    const out = () => { if (run.length > 2) { P.line(run, [0, 4, 6, 4, 0], col, { add: 1, soft: 2.5, a1: 0.7, wob: 0 }); P.line(run, [0, 1.2, 1.8, 1.2, 0], [1.7, 1.6, 1.4], { wob: 0 }); } run = []; };
    for (let i = 0; i <= 60; i++) {
      const v = i / 60, g = phase + v * 11 - a * 17, head = a * 4.4 - v;
      if (head < 0 || head > 0.75 || Math.sin(g) > 0 !== front) { out(); continue; }
      run.push([PUP[0] + Math.cos(g) * (92 - 30 * v), FACE + 80 - 165 * v + 20 * Math.sin(g)]);
    }
    out();
  }
}

function impact(F, t, cam) {
  const first = t < 1.75, bg = first ? "#fff3d8" : "#0b0624", ink = first ? "#0b0624" : "#fff3d8";
  F.cels((P) => P.fill(SHEET, { col: bg, wob: 0 }));
  F.cels((P) => {
    rays(P, PUP[0], FACE, 56, first ? 95 : 130, ink, first ? 3 : 11, 0.022);
    const x = PUP[0], paper = first ? "#fff3d8" : "#0b0624";
    P.fill([[x, FACE - 52], [x + 44, FACE - 40], [x + 62, FACE], [x + 50, FACE + 34], [x + 58, FACE + 76], [x + 36, FACE + 100], [x - 36, FACE + 100], [x - 58, FACE + 76], [x - 50, FACE + 34], [x - 62, FACE], [x - 44, FACE - 40]], { col: ink, wob: 0.6 });
    P.fill([[x + 14, FACE - 50], [x + 2, FACE - 68], [x - 22, FACE - 82], [x - 52, FACE - 80, 1], [x - 30, FACE - 70], [x - 20, FACE - 56], [x - 16, FACE - 46]], { col: ink, wob: 0.4 });
    for (const m of [-1, 1]) {
      for (let k = 0; k < 3; k++) P.line([[x + m * 26, FACE + 26 + 5 * k], [x + m * 72, FACE + 18 + 13 * k], [x + m * 108, FACE + 20 + 22 * k]], [3, 2.4, 0], ink, { wob: 0 });
      P.fill(lensAt(x + m * 29, FACE - 4, 25, 20), { col: paper, ink: paper, inkW: 4, wob: 0 });
      P.line([[x + m * 14, FACE - 2], [x + m * 28, FACE - 8], [x + m * 44, FACE - 6]], [2, 7, 3], ink, { wob: 0 });
    }
    P.line([[x - 6, FACE - 8], [x, FACE - 12], [x + 6, FACE - 8]], [5, 5, 5], paper, { wob: 0 });
    P.fill(oval(x, FACE + 20, 9, 6), { col: paper, wob: 0 });
    for (const m of [-1, 1]) P.fill([[x + m * 8, FACE + 54], [x + m * 70, FACE + 36, 1], [x + m * 80, FACE + 60], [x + m * 72, FACE + 86, 1], [x + m * 8, FACE + 68]], { col: ink, ink: paper, inkW: 4, wob: 0.4 });
    P.fill(oval(x, FACE + 60, 13, 13), { col: ink, ink: paper, inkW: 4, wob: 0 });
    star(P, PUP[0] + 50, FACE - 18, first ? 80 : 130, first ? "#fff3d8" : [2, 2, 2]);
  }, { ...cam, y: FACE + 12, zoom: cam.zoom * (first ? 1.22 : 1.12) });
  return { bloom: first ? 0.1 : 0.4, knee: 0.96, vig: 0.2, grain: 0.04, fringe: 0.006, sat: 1, bars: 0.085 };
}

export function shot1(F, t) {
  const a = smooth(0.3, 0.86, t), back = ramp(0.86, 1.26, t), b = back > 0 ? outBack(back) : 0, push = smooth(0.95, 1.72, t), rise = ramp(1.78, 2.05, t);
  // from the seal the plate's own light is on, round the back of the ring, to the pup
  const spot = [mix(mix(405, 885, a), PUP[0], b), mix(395 - 72 * Math.sin(Math.PI * a), PUP[1] - 12, smooth(0.86, 1.2, t))];
  const cam = { x: mix(640, PUP[0], push), y: mix(mix(360, FACE - 46, push), FACE - 4, rise), zoom: mix(1 + 0.05 * a, 2.5, push) + 0.32 * outCubic(ramp(1.79, 2.4, t)) };
  const on = smooth(0.24, 0.42, t), click = t >= 1.26 ? Math.exp(-(t - 1.26) * 9) : 0;
  if (t >= 1.7 && t < 1.79) return impact(F, t, cam);
  beam(F, t, {
    cam, spot, on: on * (1 + 0.5 * click) * (1 - 0.25 * rise), dark: 0.88 * smooth(0.18, 0.5, t),
    blur: 3.2 * smooth(1.3, 1.9, t), r: mix(118, 88, smooth(0.95, 1.3, t)) * (1 - 0.12 * click),
  });
  if (t >= 1.26 && t < 1.7) F.cels((P) => {
    const at = (v) => { const u = inCubic(v) * 0.55 + v * v * 0.45; return [mix(PUP[0] - 34, PUP[0], u) + 26 * Math.sin(v * 7) * (1 - v), mix(FACE - 152, FACE, u), 0.7 * (1 - u), { s: 1.55 - 0.55 * u, turnK: Math.cos((1 - u) * 12.566) }]; };
    const v = ramp(1.26, 1.7, t);
    for (let i = 3; i >= 1; i--) { const [x, y, ang, o] = at(Math.max(0, v - 0.075 * i)); if (v > 0.075 * i) spectacles(P, x, y, ang, { ...o, ghost: true, a1: 0.5 - 0.12 * i }); }
    const [x, y, ang, o] = at(v);
    glow(P, x, y, 90, 60, [1.0, 0.7, 0.25], 0.45);
    spectacles(P, x, y, ang, o);
    const g = Math.sin(Math.PI * ramp(1.42, 1.58, t));
    if (g > 0) star(P, x + 40, y - 14, 70 * g);
  }, cam);
  if (t >= 1.79) {
    const age = t - 1.79, k = mix(0.13, 0.305, outBack(rise)) * (1 + 0.04 * ramp(2.05, 2.4, t)), sy = 1 + 0.09 * Math.sin(Math.PI * ramp(2.04, 2.22, t));
    const wipe = mix(760, -40, smooth(1.95, 2.13, t)), o = { t: twos(t), open: t < 2.26 ? 0.4 : 0.62, flash: [1 - smooth(2.16, 2.28, t), 1 - smooth(2.22, 2.34, t)], slide: 0.9 * (1 - smooth(2.1, 2.3, t)) + 0.2, roll: -0.05, pose: t < 2.02 ? "rest" : "adjust" };
    const at = (P) => place(P, PUP[0] - 640 * k, FACE - 14 - 240 * k - 90 * (sy - 1), k, () => P.with((x, y) => [x, 640 + (y - 640) * sy], () => bowtie(P, o)));
    F.cels((P) => {
      glow(P, PUP[0], FACE + 10, 200, 190, [0.8, 0.42, 0.1], 0.3 - 0.12 * rise);
      if (age > 0.05 && age < 0.34) rays(P, PUP[0], FACE, 34, 70 + 260 * age, [0.55, 0.36, 0.12], 5 + Math.floor(t * 12), 0.012 * (1 - age / 0.34));
      coils(P, age, false);
    }, cam);
    figure(F, at, cam, { t, uWhite: 1, uWipe: wipe, uHalo: mix(0.3, 0.65, ramp(1.8, 1.95, t)) - 0.5 * smooth(1.98, 2.25, t), uWarm: 0.5 });
    F.cels((P) => {
      coils(P, age, true);
      burst(P, age, PUP[0], FACE, 30, 280, [1.8, 1.5, 0.8], 3);
      burst(P, t - 2.1, PUP[0], FACE - 20, 18, 190, [1.9, 1.7, 1.2], 21);
      for (let i = 0; i < 9; i++) {
        const u = ramp(1.96 + 0.035 * i, 2.26 + 0.035 * i, t), g = Math.sin(Math.PI * u);
        if (g > 0) star(P, PUP[0] + (hash(i + 3) - 0.5) * 230, FACE + 60 - 130 * hash(i + 8) - 24 * u, 16 * g, [1.9, 1.6, 0.9], 0.12);
      }
    }, cam);
  }
  const lit = smooth(0.25, 0.45, t);
  return {
    bloom: (0.45 - 0.2 * ramp(1.75, 1.85, t) * (1 - ramp(2.1, 2.3, t))) * lit, knee: 0.96, vig: 0.45 * lit, grain: 0.028 * lit, fringe: 0.003 * lit + 0.006 * Math.exp(-Math.max(0, t - 1.79) * 7) * (t >= 1.79), sat: 1 + 0.04 * lit, bars: 0.085 * smooth(0.3, 1.0, t),
    zoomBlur: 0.07 * Math.max(0, 1 - Math.abs(t - 1.82) * 9) + 0.03 * Math.max(0, 1 - Math.abs(t - 1.64) * 9),
  };
}
