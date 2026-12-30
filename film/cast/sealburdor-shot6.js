// Shot 6, 2.6 s. THE BIGGEST HIT. A, HUGE PLACE: the sea stands up round the rock. B: it shuts in a sphere round the serpent and shrinks to a
// black marble. C, HAND: the marble is set among the dead grey glasses, and they go out with it. Light: moon, then the sphere's own rim.
import * as K from "./sealburdor-kit.js";
import { tower } from "./sealburdor-shot2.js";
import { oval, paw, PLUM_ROBE } from "./sealburdor.js";
import { headSerpent, serpent } from "./sealburdor-enemy.js";
import { keep, motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";

export const SHUT = 0.6; // seconds into the shot: the sphere closes
// uB: centre, radius, how black. A ball of water with what it holds showing through, its rim lit
const BALL = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), d = p - uB.xy; float R = uB.z * (1. + .05 * (fbm(vec2(atan(d.y, d.x) * 3., uT * 3.)) - .5) * (1. - uB.w)), r = length(d), k = r / R;
  vec2 uv = (p + d * (.35 * k * k - .12)) / vec2(1280, 720); uv.y = 1. - uv.y;
  float swirl = fbm(vec2(atan(d.y, d.x) * 2.2 + 5. * k - uT * 5., k * 4. - uT * 1.5));
  vec3 c = texture(uTex, uv).rgb * vec3(.35, .65, .8) + vec3(.02, .16, .26) * k + vec3(.4, .8, .95) * smoothstep(.56, .82, swirl) * k * k;
  c += vec3(.8, 1.1, 1.25) * smoothstep(.86, 1., k) * (.5 + .6 * swirl);
  c += vec3(1.4) * smoothstep(.17, .1, length(d / R - vec2(-.42, -.45))) + vec3(.9) * smoothstep(.07, .03, length(d / R - vec2(-.2, -.62)));
  c = mix(c, vec3(.008, .006, .02) + vec3(.3, .45, .9) * smoothstep(.82, 1., k) * smoothstep(-.2, .8, -d.y / R) + vec3(1.6) * smoothstep(.2, .1, length(d / R - vec2(-.4, -.45))), uB.w);
  float in_ = smoothstep(1.5, -1.5, r - R), halo = exp(-max(r - R, 0.) / (R * .22 + 8.)) * .55 * (1. - uB.w);
  o = vec4(c * in_ + vec3(.25, .6, .9) * halo * (1. - in_), in_ + halo * (1. - in_) * .6);
}`;
const snake = (F, t, x, y, s) => F.cels((P) => {
  const body = [[x + 80 * s, y], [x + 220 * s, y + 40 * s + 30 * Math.sin(t * 9)], [x + 190 * s, y + 190 * s], [x - 40 * s, y + 200 * s + 20 * Math.sin(t * 7)], [x - 160 * s, y + 100 * s]];
  P.line(body.map(([a, b]) => [a - 6 * s, b - 8 * s]), [150 * s, 140 * s, 110 * s, 80 * s, 0], [0.14, 0.2, 0.6]); P.line(body, [140 * s, 126 * s, 100 * s, 70 * s, 0], "#08050f");
  P.with((u, v) => [x + s * u, y + s * v, s], () => headSerpent(P, t, 0.9));
});

// one standing wave with a curled lip, its own foam claws; side 1 from the left, -1 mirrored; up 0..1 how far it stands
function wave(P, side, up, t) {
  const at = (x, y, c) => [640 - side * (640 - x), mix(820 + y * 0.12, y, up) + 8 * Math.sin(t * 9 + x * 0.02), ...(c ? [c] : [])];
  const q = [at(-140, 800, 1), at(-140, 40), at(40, 80), at(190, 70), at(330, 130), at(410, 250, 1), at(330, 222), at(262, 262), at(238, 360), at(280, 500), at(380, 640), at(520, 800, 1)];
  P.fill(q, { col: "#1c86a6", col2: "#05213f", grad: [640, 120, 640, 640], hard: 0.35, ink: "#031430", inkW: 6, wob: 3, tex: 0.3 });
  for (const [k, w, col] of [[0, 16, "#e8fbff"], [46, 9, "#7fd6e8"], [100, 6, "#3fa6c4"]]) P.line([at(-120, 90 + k), at(60, 120 + k), at(190, 120 + k), at(300 - k * 0.6, 180 + k * 0.6), at(230 - k * 0.5, 280 + k), at(220 - k * 0.3, 420 + k), at(300 - k * 0.3, 600 + k)], [0, w, w, w, w * 0.5, 0], col, { wob: 3 });
  P.line([at(40, 76), at(190, 68), at(330, 128), at(412, 250)], [10, 22, 20, 4], "#f4feff", { wob: 6 });
  for (let i = 0; i < 6; i++) { const u = i / 5, x = mix(250, 420, u), y = mix(100, 270, u * u); P.fill([at(x - 20, y - 14), at(x + 34, y + 4), at(x + 30, y + 44, 1), at(x + 8, y + 18), at(x - 14, y + 8)], { col: "#f4feff", ink: "#2a6a8c", inkW: 3 }); }
  for (let i = 0; i < 16; i++) { const x = 300 + 170 * hash(i), y = 80 + 260 * hash(i + 4) - 40 * ((t * 1.5 + hash(i + 8)) % 1), r = 3 + 7 * hash(i + 2); P.fill(oval(...at(x, y).slice(0, 2), r), { col: "#e8fbff", wob: 0 }); }
}
function rise(F, t) {
  const up = outCubic(ramp(0, 0.46, t)), cam = { x: 640, y: mix(330, 300, up), zoom: mix(1.16, 1, up), roll: 0.05 * Math.sin(t * 6) * up };
  K.sea(F, t, { h: 500, moon: [1040, 110], up: up * 0.6, cam });
  serpent(F, t, { x: 650, y: 215 - 20 * up, s: 0.4, lick: false }, cam);
  F.cels((P) => P.with((x, y) => [640 + (x - 640) * 0.5, 620 + (y - 560) * 0.5, 0.5], () => tower(P, t)), cam);
  F.cels((P) => { for (const s of [1, -1]) wave(P, s, up, t); }, cam);
  motes(F, t, [1, 1.5, 2], 60, cam);
  return { ...K.LOOK, zoomBlur: 0.05 * ramp(0.4, SHUT, t), tint: [0.94, 1, 1.07] };
}
function ball(F, t) {
  const a = t - SHUT, k = inCubic(ramp(0.28, 0.9, a)), R = mix(mix(520, 310, outBack(ramp(0, 0.16, a))), 30, k), y = mix(330, 360, k);
  const cam = { x: 640, y: 360, zoom: 1 + 0.05 * smooth(0, 1, a) };
  K.sea(F, t, { h: 560, moon: [1110, 90], up: 0.55 * (1 - smooth(0, 0.8, a)), cam });
  snake(F, t * (1 + 2 * k), 640, y - 10, mix(0.62, 0.03, k));
  if (!F.air.S6_BALL) F.shader("S6_BALL", BALL);
  F.sky("S6_BALL", { t, tex: keep(F), b: [640, y, R, smooth(0.62, 0.92, a)], blend: "over" });
  F.cels((P) => {
    // the water's arms pulled in after it, rings of spray thrown off
    for (let i = 0; i < 9; i++) { const g = i * 0.7 + a * 5 * (1 + k), r0 = R * 1.05, r1 = R * (1.5 + 0.5 * hash(i)) + 60; P.line([[640 + r1 * Math.cos(g), y + r1 * 0.55 * Math.sin(g)], [640 + (r0 + 40) * Math.cos(g + 0.5), y + (r0 + 40) * 0.75 * Math.sin(g + 0.5)], [640 + r0 * Math.cos(g + 1.1), y + r0 * Math.sin(g + 1.1)]], [0, 12 * (1 - k) + 2, 0], [1.2, 1.9, 2.3], { wob: 1 }); }
    burst(P, a, 640, y, 46, 900, "#e8fbff", 31);
  }, cam);
  motes(F, t, [1, 1.5, 2], 40, cam);
  return { ...K.LOOK, bloom: 0.6, tint: [0.94, 1, 1.07] };
}
function setDown(F, t) {
  const a = t - 1.6, land = inCubic(ramp(0.05, 0.35, a)), lift = smooth(0.48, 0.85, a), x = 640, y = mix(250, 498, land);
  const cam = { x: 640, y: mix(400, 450, smooth(0.1, 0.5, a)), zoom: 1.55 + 0.15 * smooth(0.3, 1, a), roll: -0.025 };
  K.library(F, t, { ...cam, x: 800, pool: [300, 200], warm: 0.55 * (1 - 0.5 * smooth(0.4, 0.8, a)), dead: 0.7, dim: 0.7 });
  F.cels((P) => {
    K.shelf(P, 540, -90, 1370);
    [[150, 0.5, 0.75], [330, 0, 0], [470, 0.55, 0.55], [820, 0.55, 0.5], [970, 0, 0], [1140, 0.5, 0.7]].forEach(([jx, live, out], i) => K.jar(P, jx, 540, 1.3, live * (1 - smooth(out, out + 0.14, a)), t, { i }));
    P.fill(oval(x, 540, 60 * land, 9), { col: "#05040c", a1: 0.7, soft: 8 });
    P.fill(oval(x, y, 80), { col: [0.16, 0.22, 0.5], add: 1, soft: 74, wob: 0 });
    P.fill(oval(x, y, 42), { col: "#05040a", col2: "#2a2450", grad: [x + 12, y + 12, x - 24, y - 26], hard: 0.4, ink: "#a8bcff", inkW: 3.5 });
    P.fill(oval(x - 15, y - 16, 10, 7), { col: [2, 2.3, 2.8], wob: 0 });
    // the plum sleeve and the clean grey flipper, letting go
    const at = (px, py) => [640 + (620 - px) + 24 + 300 * lift, y - 36 + (py - 500) - 190 * lift, 1];
    P.with(at, () => { P.fill([[330, 530], [380, 560], [300, 660], [40, 700], [-160, 420], [140, 380], [350, 440]], { col: PLUM_ROBE[0], col2: PLUM_ROBE[1], grad: [200, 440, 240, 660], hard: 0.6, ink: INK, inkW: 6 }); paw(P); P.line([[336, 516], [372, 566]], 16, "#ffd262"); });
    if (a > 0.35) burst(P, a - 0.35, x, 536, 14, 280, "#aab4e8", 9);
  }, cam);
  motes(F, t, K.COLD, 16, cam);
  return { ...K.LOOK, flash: 0.3 * (1 - smooth(1.6, 1.72, t)), vig: 0.4 + 0.2 * smooth(0.5, 0.9, a) };
}
export const shot6 = (F, t) => (t < SHUT ? rise(F, t) : t < 1.6 ? ball(F, t) : setDown(F, t));
