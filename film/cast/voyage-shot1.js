// 1: the hall. The red cloud winds up, floods blue and lights the eleven from below; their eyes open one by one, the water stands up.
import { hash, outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { oval } from "./hero-kit.js";
import { CLEAN, LOOK, PUP, updraft } from "./voyage-kit.js";

const POOL = [644, 432];
// uB: pool centre, how far it has opened, how strong its light. uK: how far the red cloud has wound, uA.a: seconds of turning
const HALL = glsl`
uniform sampler2D uTex;
float blob(vec2 p, vec2 c, vec2 r) { return (length((p - c) / r) - 1.) * min(r.x, r.y); }
float pupD(vec2 p) { return min(min(blob(p, vec2(650, 411), vec2(39, 37)), blob(p, vec2(654, 440), vec2(36, 30))), min(blob(p, vec2(608, 438), vec2(28, 9)), blob(p, vec2(676, 460), vec2(14, 19)))); }
vec3 plate(vec2 p) { vec2 u = p / vec2(1280, 720); u.y = 1. - u.y; return texture(uTex, u).rgb; }
float lum(vec2 p) { return dot(plate(p), vec3(.3, .59, .11)); }
void main() {
  vec2 p = sheet(); float pup = pupD(p), folk = min(blob(p, vec2(468, 448), vec2(56, 92)), blob(p, vec2(818, 440), vec2(58, 95)));
  float free = smoothstep(-1., 2.5, min(pup, folk));
  vec2 d = (p - uB.xy) * vec2(1., 1.9); float r = length(d), a = atan(d.y, d.x);
  vec3 c = plate(p);
  float tw = uK * pow(max(0., 1. - r / 205.), .7);
  if (tw > 0.) {
    vec2 q = uB.xy + r * vec2(cos(a - tw * 3.4), sin(a - tw * 3.4)) / vec2(1., 1.9);
    if (pupD(q) > 5.) c = mix(c, plate(q), free);
  }
  float fall = uB.w * smoothstep(580., 90., length((p - uB.xy) * vec2(1., 1.15)));
  float under = max(0., lum(p) - lum(p + vec2(0., 7.))), side = max(0., lum(p) - lum(p + vec2(p.x < uB.x ? 6. : -6., 0.)));
  c *= mix(vec3(1), mix(vec3(.4, .44, .8), vec3(.4, .8, 1.55), fall * smoothstep(150., 470., p.y)), uB.w);
  c += fall * (vec3(.08, .42, 1.2) * .04 + vec3(.2, .8, 1.6) * (1.8 * under + .9 * side));
  float R = uB.z * 205.;
  float edge = R + 24. * (noise(vec2(a * 9., uT * 4.)) - .5);
  float m = smoothstep(edge, edge - 6., r) * step(.01, uB.z) * free;
  float l = log(r + 14.), n = noise(vec2(cos(a), sin(a)) * 3. + vec2(l * 3. - uA.a * 2., uA.a));
  float arm = .5 + .5 * sin(a * 3. + l * 7. - uA.a * 9. + 2.6 * n);
  vec3 w = mix(vec3(.015, .04, .2), vec3(.03, .24, .72), smoothstep(.28, .36, arm));
  w = mix(w, vec3(.1, .56, 1.), smoothstep(.66, .7, arm));
  w = mix(w, vec3(.95, 1.5, 1.75), smoothstep(.93, .955, arm + .08 * n));
  w = mix(w, vec3(1.5, 1.9, 2.1), exp(-r / 56.));
  w = mix(w, vec3(.005, .01, .08), smoothstep(edge - 34., edge - 26., r) * .55);
  c = mix(c, w, m);
  c += vec3(1.2, 1.7, 2.) * smoothstep(7., 3., abs(r - edge)) * step(.01, uB.z) * free;
  c += vec3(.15, .6, 1.4) * exp(-abs(r - edge) / 26.) * step(.01, uB.z) * free * .7;
  c += vec3(.5, 1., 1.6) * exp(-max(0., pup) / 7.) * step(0., pup) * fall * .6;
  c = mix(c, plate(p) * vec3(.96, 1.04, 1.14), smoothstep(1.5, -1.5, pup) * .75 * uB.w);
  o = vec4(c, 1);
}`;
const EYES = [[625, 242, 657, 242, 0.52], [520, 261, 550, 261, 0.6], [733, 260, 763, 261, 0.66], [468, 417, 492, 415, 0.72], [795, 417, 830, 417, 0.78], [428, 281, 446, 280, 0.84], [833, 280, 863, 280, 0.9], [897, 377, 913, 377, 0.96], [383, 381, 383, 381, 1.02]];
function eyes(P, t) {
  for (const [x0, y0, x1, y1, on] of EYES) {
    const k = outBack(ramp(on, on + 0.12, t)); if (k <= 0) continue;
    const flare = 1 + 1.4 * Math.exp(-Math.max(0, t - on - 0.08) * 12);
    for (const [x, y] of [[x0, y0], [x1, y1]]) {
      const out = x < 640 ? -1 : 1;
      P.fill(oval(x, y, 17 * flare, 11 * flare, 12), { col: [0.06, 0.4, 0.9], add: 1, soft: 8, a1: 0.7, wob: 0 });
      P.fill([[x - 8 * k, y - 2 * k * out, 1], [x, y - 4.5 * k], [x + 8 * k, y + 2 * k * out, 1], [x, y + 3.5 * k]], { col: [1.5, 2.2, 2.4], wob: 0 });
      P.line([[x + out * 4, y - 1], [x + out * 30 * flare, y - 9 * flare]], [3.4 * k, 0], [0.6, 1.4, 2], { a1: 0.8, wob: 0 });
    }
  }
}
function light(P, t, k) {
  if (k <= 0) return;
  for (let i = 0; i < 13; i++) {
    const u = (i - 6) / 6, sway = 26 * Math.sin(t * 3 + i * 2.4), x = POOL[0] + u * 190, w = 8 + 16 * hash(i + 3);
    P.fill([[x - w * 0.4, POOL[1] - 30], [x + u * 260 + sway - w * 2, -40], [x + u * 260 + sway + w * 2, -40], [x + w * 0.4, POOL[1] - 30]], { col: [0.04, 0.2, 0.55], add: 1, soft: 18, a1: k * (0.18 + 0.26 * hash(i)), wob: 0, cut: oval(650, 424, 56, 60, 20) });
  }
}
// ripples running out over the floor, broken into arcs
function rings(P, t) {
  for (const [j, t0] of [0.4, 0.62, 0.86].entries()) {
    const u = ramp(t0, t0 + 0.55, t); if (u <= 0 || u >= 1) continue;
    const r = 120 + 420 * outCubic(u);
    for (let i = 0; i < 5; i++) {
      const a0 = i * 1.2566 + j * 0.7 + t * 2, q = Array.from({ length: 9 }, (_, n) => { const a = a0 + n * 0.11; return [POOL[0] + r * Math.cos(a), POOL[1] + r * 0.53 * Math.sin(a)]; });
      P.line(q, [0, 11 * (1 - u), 0], [0.6, 1.4, 2], { a1: 1 - u, wob: 4, cut: oval(650, 426, 62, 62, 20) });
    }
  }
}
// a splash crown stands up on the lip: one glassy sheet, torn points on its lip and beads thrown clear of them, tall behind him, low in front
function wall(P, t, g, front) {
  const up = outBack(ramp(1.0, 1.32, t)); if (up <= 0) return;
  const rx = g * 208, ry = rx / 1.9, M = front ? 11 : 19, boil = Math.floor(t * 12);
  const from = front ? 0.45 : 2.95, to = front ? 2.7 : 6.47, da = (to - from) / M, base = [], top = [], beads = [];
  const at = (a, h, out = 1) => [POOL[0] + rx * out * Math.cos(a), POOL[1] + ry * out * Math.sin(a) - h];
  for (let k = 0; k <= M; k++) {
    const a = from + da * k, ends = Math.min(1, Math.sin(Math.PI * (k + 0.5) / (M + 1)) * 2.2), low = ends * up * (front ? 7 : 28 + 16 * hash(k + 31 + boil));
    top.push(at(a, low)); base.push([...at(a, -6, 0.95)]);
    if (k === M) break;
    const m = a + da * (0.35 + 0.3 * hash(k + 4)), h = ends * up * (front ? 9 + 12 * hash(k * 3 + boil) : 16 + 54 * hash(k * 7 + boil) ** 2), lean = da * 0.3, out = 1.05 + h * 0.0012;
    top.push(at(m - da * 0.12, low + h * 0.3), [...at(m + lean, low + h, out + 0.02), 1], at(m + da * 0.3, low + h * 0.22));
    base.push(at(m, -8, 0.95)); beads.push([at(m + lean * 1.3, low + h + 9 + 16 * hash(k + boil), out + 0.04), Math.cos(m), h, k]);
  }
  P.fill([...top, ...base.reverse()], { col: "#62bdf2", col2: "#0a3c9e", grad: [0, POOL[1] - ry - 64 * up, 0, POOL[1] + ry], hard: 0.45, a1: front ? 0.6 : 0.8, ink: "#0b339a", inkW: 2.5, wob: 1.5, rim: "#e8fbff", rimW: 5, rimDir: [-0.3, -1] });
  for (const [[x, y], c, h, k] of beads) {
    const r = (1.8 + h * 0.07) * up;
    P.fill(oval(x, y, r, r * 1.15, 12), { col: "#c8ecff", col2: "#2a86d8", grad: [x - r, y - r, x + r, y + r], ink: "#0b339a", inkW: 2, wob: 0 });
    for (let j = 0; j < 3; j++) {
      const u = (hash(k * 5 + j) + t * 2.2) % 1, q = (1.4 + 3.4 * hash(k + j * 9)) * up * (1 - 0.55 * u), px = x + c * u * (16 + h * 0.5) + 9 * (hash(k + j) - 0.5), py = y - u * (20 + h * 0.5) + u * u * 34;
      P.fill(oval(px, py, q, q * 1.3, 10), { col: "#a8defc", ink: "#0b339a", inkW: 1.6, wob: 0 });
    }
  }
}

export function shot1(F, t) {
  if (!F.air.VY_HALL) F.shader("VY_HALL", HALL);
  F.plates = F.hall;
  const k = smooth(0.12, 1.4, t), surge = ramp(1.14, 1.4, t);
  const cam = { x: 640 + (PUP[0] - 640) * k, y: 360 + (PUP[1] - 40 - 360) * k, zoom: 1 + 0.45 * k + 0.14 * smooth(0.45, 0.6, t) + 0.85 * surge * surge };
  const grow = t < 0.36 ? 0 : 0.78 * outBack(ramp(0.36, 0.74, t)) + 0.14 * smooth(0.74, 1.1, t) + 0.9 * surge * surge;
  const lit = smooth(0.3, 0.62, t), wound = outCubic(ramp(0.14, 0.62, t)) + 0.9 * t * ramp(0.14, 0.3, t);
  F.sky("VY_HALL", { t, tex: F.plate(t), a: "#ffffff", aa: t + 0.5 * t * t, b: [POOL[0], POOL[1], grow, lit], k: wound, ...cam });
  if (t < 0.14) return CLEAN;
  F.cels((P) => {
    P.fill(oval(POOL[0], POOL[1] + 6, 190 * grow + 40, 96 * grow + 20), { col: [0.05, 0.25, 0.7], add: 1, soft: 80, a1: 0.3 * lit, wob: 0, cut: oval(650, 424, 56, 60, 20) });
    light(P, t, smooth(0.45, 0.95, t));
    rings(P, t);
    wall(P, t, grow, false);
    wall(P, t, grow, true);
    eyes(P, t);
  }, cam);
  if (t > 0.45) F.cels((P) => {
    updraft(P, t * 0.62, { n: 30, k: 0.24 * smooth(0.45, 1.1, t) + 0.25 * surge, col: "#bff0ff", x0: 420, w: 460 });
    for (let i = 0; i < 46; i++) {
      const u = (hash(i + 5) + t * (0.35 + 0.5 * hash(i))) % 1, x = POOL[0] + (hash(i + 11) - 0.5) * 520 + 14 * Math.sin(t * 5 + i), y = 500 - 330 * u, r = (1.5 + 4 * hash(i + 2) ** 3) * (1 - u) * smooth(0.45, 0.8, t);
      if (r > 0.6 && !(Math.abs(x - 650) < 55 && Math.abs(y - 424) < 55)) P.fill(oval(x, y, r, r, 8), { col: [0.9, 1.8, 2.3], wob: 0 });
    }
  }, cam);
  return { ...LOOK, bars: LOOK.bars * smooth(0.3, 0.9, t), vig: 0.26 * k, grain: 0.02 * k, fringe: 0, bloom: 0.42 * smooth(0.3, 0.9, t), knee: 1.08, zoomBlur: 0.13 * surge, flash: 0.35 * ramp(1.3, 1.4, t), flashC: [0.7, 0.92, 1] };
}
