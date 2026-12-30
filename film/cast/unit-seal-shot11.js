// The helmet breaks into hexagons that are sucked into the pup and go home as light. The bright stars come back round it, all but one, and where it should be something blinks.
import { bust } from "./unit-seal.js";
import { LOOK, oval, PUP, stars, VOID } from "./unit-seal-kit.js";
import { glint, RING } from "./unit-seal-shot1.js";
import { hush } from "./hero-kit.js";
import { hash } from "./seal-head.js";
import { glsl } from "../gl.js";
import { inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const CAM = { x: PUP[0], y: PUP[1] - 60, zoom: 2.02 }, HOME = [PUP[0], PUP[1] - 8];
const POP = 1.12;
const NEAR = { x: PUP[0], y: PUP[1] + 7, zoom: 3 }, FACE = [PUP[0], PUP[1] - 10], AT = [PUP[0], PUP[1] + 28], KH = 0.55; // helmet eyes level with the pup's

// The armour is a grid of hexagons that let go from the chin up; each chip hangs two frames, then curls into the pup
const CHIPS = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec3 uO; uniform vec2 uTo; uniform float uS;
const float W = 18., TILT = .2;
const vec2 Q0 = vec2(640, 260), H0 = vec2(640, 200), ST = vec2(1, 1.732);
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 rot(vec2 p, float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)) * p; }
vec4 tap(vec2 s) { if (s.x < 0. || s.x > 1280. || s.y < 0. || s.y > 720.) return vec4(0); return texture(uTex, vec2(s.x / 1280., 1. - s.y / 720.)); }
vec3 flat_(vec4 t) { return t.rgb / max(t.a, .02); }
float acid(vec2 s) { vec3 c = flat_(tap(s)); return step(.2, c.g) * step(c.r * 1.05, c.g) * step(c.b * 1.5, c.g); }
float lum(vec2 s) { return dot(flat_(tap(s)), vec3(.3, .55, .15)); }
vec2 screen(vec2 b) { return (b - Q0) * uO.z + uO.xy; }
vec2 bustOf(vec2 h) { return rot(h * W, -TILT) + H0; }
float lets(vec2 h) { // when the cell at h lets go: the chin first, the horn last
  vec2 b = bustOf(h), id = floor(h * vec2(2., 1.1547) + .5);
  if (abs(b.x - 652. - (150. - b.y) * .25) < 26. + 30. * h1(id + 2.) && b.y < 150.) return .575 + .025 * h1(id);
  return .22 + .32 * clamp((440. - b.y) / 420. + (h1(id) - .5) * .2, 0., 1.);
}
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), b = (p - uO.xy) / uO.z + Q0;
  vec2 h = rot(b - H0, TILT) / W, g0 = mod(h, ST) - ST * .5, g1 = mod(h - ST * .5, ST) - ST * .5, g = dot(g0, g0) < dot(g1, g1) ? g0 : g1, cell = h - g;
  vec4 t = tap(p); vec3 col = vec3(0); float al = 0.;
  if (uS < lets(cell) && (t.a > 0. || dot(t.rgb, t.rgb) > 0.)) {
    vec3 c = flat_(t);
    float fall = 1. - .8 * smoothstep(330., 450., b.y);
    float ac = acid(p), rimAc = ac * (1. - acid(p + vec2(3, 0)) * acid(p - vec2(3, 0)) * acid(p + vec2(0, 3)) * acid(p - vec2(0, 3)));
    col = (c * .055 + vec3(.3, .95, .06) * rimAc * .8 * fall + vec3(.012, .06, .004) * ac) * t.a;
    float edge = t.a * (1. - tap(p + vec2(6, -2)).a) * step(660., b.x) * (1. - smoothstep(300., 370., b.y));
    col += vec3(1.5, .55, .06) * edge;
    float l = dot(c, vec3(.3, .55, .15)), near = max(max(lum(p + vec2(6, 0)), lum(p - vec2(6, 0))), max(lum(p + vec2(0, 6)), lum(p - vec2(0, 6))));
    float ink = smoothstep(.06, .025, l) * smoothstep(.07, .14, near) * t.a;
    float front = mix(480., -190., smoothstep(.12, .3, uS));
    col += vec3(.55, 1.7, .12) * ink * step(.12, uS) * (exp(-abs(b.y - front) / 34.) * 1.3 + .55 * smoothstep(front - 8., front + 8., b.y)) * fall;
    al = t.a;
    vec2 n = abs(g.x) > abs(dot(g, vec2(.5, .866))) && abs(g.x) > abs(dot(g, vec2(-.5, .866))) ? vec2(sign(g.x), 0)
      : abs(dot(g, vec2(.5, .866))) > abs(dot(g, vec2(-.5, .866))) ? vec2(.5, .866) * sign(dot(g, vec2(.5, .866))) : vec2(-.5, .866) * sign(dot(g, vec2(-.5, .866)));
    if (uS >= lets(cell + n)) col += vec3(.7, 1.9, .2) * smoothstep(3.2, 1.2, (.5 - dot(g, n)) * W * uO.z) * t.a;
  }
  float k = uO.z / 1.65;
  for (int j = -27; j < 25; j++) for (int i = -20; i < 21; i++) {
    vec2 ch = vec2(float(i) + .5 * mod(float(j), 2.), float(j) * .866);
    vec2 id = floor(ch * vec2(2., 1.1547) + .5);
    if (h1(id + 7.) > .34) continue;
    float a = uS - lets(ch), dur = .19 + .12 * h1(id + 3.);
    if (a < 0. || a > .083 + dur) continue;
    float u = clamp((a - .083) / dur, 0., 1.), e = u * u * (1.6 - .6 * u), R = mix(8.5, 23., h1(id + 11.)) * k;
    vec2 s = screen(bustOf(ch)), d = s - uTo, at = uTo + rot(d, 2.3 * e) * (1. - e) + vec2(0, -3) * step(a, .083);
    float r = R * (1. - .93 * e);
    if (abs(p.x - at.x) > r + 2. || abs(p.y - at.y) > r + 2.) continue;
    if (at.x > 760. - r && at.x < 1240. + r && at.y > 540. - r && at.y < 660. + r) continue;
    vec2 q = rot(p - at, -(TILT + u * 8. * (h1(id + 5.) - .5))), aq = abs(q);
    float sd = max(aq.x * .866 + aq.y * .5, aq.y) - r * .866;
    if (sd > 1.) continue;
    vec4 m = tap(s);
    if (m.a < .5) continue;
    vec3 c = flat_(m) * mix(.6, 1.15, clamp(.5 - (q.x * -.5 + q.y * .8) / r, 0., 1.)) * (a < .083 ? 1.25 : 1.) + vec3(.035, .012, .085);
    c = mix(c, vec3(1.1, 2.3, .45), smoothstep(-4.6, -3.2, sd) * step(q.y + q.x * .35, -r * .25));
    c = mix(c, vec3(.008, .0, .016), smoothstep(-2.6, -1.4, sd));
    float cov = smoothstep(1., -.4, sd);
    col = mix(col, c, cov); al = mix(al, 1., cov);
  }
  o = vec4(col, al);
}`;

function helmet(F, t, cam) {
  if (!F.u11) { F.u11 = F.g.target(F.paint.w, F.paint.h); F.u11chips = F.g.pass(CHIPS); }
  const paint = F.paint, world = (u, v) => [AT[0] + (u - 640) * KH, AT[1] + (v - 260) * KH, KH];
  F.paint = F.u11; F.g.clear(F.paint, [0, 0, 0, 0]);
  F.cels((P) => P.with(world, () => bust(P, { t: 0, headOnly: true, broken: 4, shut: true, lid: 0.3, yaw: 0.1, key: "#e8904a" })), cam);
  F.paint = paint;
  const on = ([x, y]) => [(x - cam.x) * cam.zoom + 640, (y - cam.y) * cam.zoom + 360];
  F.g.draw(F.u11chips, F.paint, { uTex: F.u11, uO: [...on(AT), KH * cam.zoom], uTo: on(FACE), uS: t }, "over");
}

// no stars, sparks or rings where the last line stands, x 760..1240, y 540..660 on screen
const boxed = ([x, y], cam, r = 0) => { const X = (x - cam.x) * cam.zoom + 640, Y = (y - cam.y) * cam.zoom + 360, m = r * cam.zoom + 14; return X > 760 - m && X < 1240 + m && Y > 540 - m && Y < 660 + m; };
function hoop(P, cam, x, y, rx, ry, w, col, o) {
  let run = [];
  for (let i = 0; i <= 64; i++) {
    const q = [x + rx * Math.cos((i / 64) * 6.2832), y + ry * Math.sin((i / 64) * 6.2832)];
    if (!boxed(q, cam)) run.push(q);
    if ((boxed(q, cam) || i === 64) && run.length) { if (run.length > 1) P.line(run, [w, w], col, o); run = []; }
  }
}

export function shot11(F, t) {
  const back = smooth(1.42, 1.88, t), out = smooth(0.45, 0.7, t), gate = smooth(0.52, 0.74, t);
  const cam = { x: mix(mix(NEAR.x, CAM.x, out), 640, back), y: mix(mix(NEAR.y, CAM.y, out), 360, back), zoom: mix(mix(NEAR.zoom, CAM.zoom, out), 1, back) };
  const night = 1 - smooth(1.56, 1.89, t), foot = PUP[1] + 62;
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (night > 0) hush(F, t, PUP, VOID, 0.985 * night, cam);
  stars(F, t, 1 - ramp(0.5, 1.5, t), { a: night * smooth(0.45, 0.7, t), gone: 1, calm: 1, cam });
  F.cels((P) => {
    for (const t0 of [0.2, 0.46, 0.68]) {
      const a = t - t0;
      if (a <= 0 || a > 0.7) continue;
      const r = 60 + 360 * outCubic(a / 0.7), f = gate * (1 - a / 0.7) ** 2;
      hoop(P, cam, PUP[0], foot - 6, r, r * 0.22, 3.4 * f, [0.6 * f, 1.3 * f, 0.5 * f], { add: 1, soft: 3, wob: 0 });
    }
    const warm = smooth(0.5, POP, t) * (1 - smooth(POP, 1.6, t));
    if (warm > 0) P.fill(oval(HOME[0], HOME[1], 96, 76), { col: [0.35, 0.62, 0.26], add: 1, soft: 66, a1: warm, wob: 0 });
    const lit = smooth(0.18, 0.28, t) * (1 - smooth(0.56, 0.74, t));
    if (lit > 0) P.fill(oval(FACE[0], FACE[1], 70, 60), { col: [0.3, 0.75, 0.16], add: 1, soft: 34, a1: 0.3 * lit, wob: 0 });
  }, cam);
  const neck = 1 - smooth(0.2, 0.4, t);
  if (neck > 0) F.cels((P) => P.fill(oval(FACE[0], FACE[1] + 74, 120, 64), { col: "#04030b", a1: 0.97 * neck, soft: 34, wob: 0 }), cam);
  if (t < 0.74) helmet(F, t, cam);
  // neck and shoulders stay in black until the chin lets go
  const chin = 1 - smooth(0.17, 0.3, t);
  if (chin > 0) F.cels((P) => P.fill([[-80, 560], [1360, 560], [1360, 800], [-80, 800]].map(([x, y]) => [x, y, 1]), { col: "#04030b", a1: chin, soft: 90, wob: 0 }));
  F.cels((P) => {
    for (let i = 0; i < 120; i++) {
      const t0 = 0.26 + 0.55 * hash(i), d = 0.3 + 0.24 * hash(i + 40), u = (t - t0) / d;
      if (u <= 0 || u >= 1) continue;
      const x0 = (hash(i + 7) - 0.5) * 300, y0 = -250 + 290 * hash(i + 13);
      const at = (v) => { const e = inCubic(v) * 0.75 + v * 0.25, a = 2.4 * e, c = Math.cos(a), s = Math.sin(a), r = 1 - e; return [HOME[0] + (x0 * c - y0 * s * 0.6) * r, HOME[1] + (x0 * s * 0.6 + y0 * c) * r - 30 * Math.sin(v * 3.14159)]; };
      const f = smooth(0, 0.15, u) * gate, w = (1.6 + 3 * hash(i + 3) ** 3) * f;
      if ([0, 0.1, 0.2].some((d) => boxed(at(Math.max(0, u - d)), cam))) continue;
      P.line([at(Math.max(0, u - 0.2)), at(Math.max(0, u - 0.1)), at(u)], [0, w * 0.8, w * 1.6], i % 9 ? [1.1, 2.1, 0.8] : [2.6, 1.7, 0.4], { add: 1, soft: 1.5, wob: 0 });
    }
    const a = t - POP;
    if (a >= 0 && a < 0.55) {
      const r = 44 + 300 * outCubic(a / 0.55), f = (1 - a / 0.55) ** 2;
      hoop(P, cam, HOME[0], HOME[1], r, r * 0.8, 7 * f, [1.5 * f, 2.4 * f, 1.1 * f], { add: 1, soft: 3, wob: 0 });
      for (let i = 0; i < 18; i++) { const b = (i / 18) * 6.2832 + hash(i), q = 50 + 190 * outCubic(a / 0.4) * (0.6 + hash(i + 5)); const g = [HOME[0] + q * Math.cos(b), HOME[1] + q * 0.75 * Math.sin(b)]; if (!boxed(g, cam, 11)) glint(P, ...g, 5 * f, [1.6, 2.6, 1], [0.1, 0.26, 0.04]); }
    }
    const fade = 1 - smooth(1.62, 1.86, t);
    RING.forEach(([x, y], i) => {
      if (i === 7) return;
      const on = 0.78 + 0.075 * i, u = t - on;
      if (u < 0 || fade <= 0 || boxed([x, y], cam, 30)) return;
      const pop = Math.exp(-u * 14);
      glint(P, x, y, (10 + 17 * pop) * fade * Math.min(1, u * 14));
      if (u < 0.24) hoop(P, cam, x, y, 8 + 130 * u, 8 + 130 * u, 1.8, [0.6 * (1 - u / 0.24), 0.7 * (1 - u / 0.24), 1.1 * (1 - u / 0.24)], { add: 1, soft: 2, wob: 0 });
    });
    const [gx, gy] = RING[7];
    const wait = smooth(1.2, 1.34, t) * fade;
    if (wait > 0) {
      P.fill(oval(gx, gy, 27, 22), { col: "#000000", a1: 0.85 * wait, soft: 8, wob: 0 });
      for (let j = 0; j < 8; j++) { const a0 = (j / 8) * 6.2832 + t * 0.6; P.line([0, 0.16, 0.32].map((d) => [gx + 29 * Math.cos(a0 + d), gy + 24 * Math.sin(a0 + d)]), [0, 2, 0], [0.34 * wait, 0.16 * wait, 0.2 * wait], { add: 1, soft: 1.5, wob: 0 }); }
    }
    const open = outBack(ramp(1.4, 1.5, t)) * (1 - smooth(1.66, 1.71, t));
    if (open > 0.02) {
      const w = 34, h = 16 * open, lid = [[gx - w, gy, 1], [gx - w * 0.4, gy - h], [gx + w * 0.4, gy - h], [gx + w, gy, 1], [gx + w * 0.4, gy + h], [gx - w * 0.4, gy + h]];
      P.fill(oval(gx, gy, 56, 34), { col: [0.4, 0.22, 0.02], add: 1, soft: 30, wob: 0 });
      P.fill(lid, { col: [2.6, 1.7, 0.3], col2: [1.1, 0.45, 0.02], grad: [gx, gy - h, gx, gy + h], hard: 0.2, ink: "#05030c", inkW: 3.4, wob: 0 });
      P.fill(oval(gx, gy, 4.2, h * 0.95), { col: "#0a0204", clip: lid, wob: 0 });
    }
  }, cam);
  const q = 1 - smooth(1.4, 1.86, t);
  return { ...LOOK, bloom: 0.65 * q * mix(0.3, 1, gate), knee: mix(1.05, 0.95, q), vig: 0.36 * q, grain: 0.028 * q, fringe: 0.002 * q, sat: mix(1, LOOK.sat, q), bars: 0.06 * (1 - smooth(1.3, 1.8, t)), flash: t >= POP ? 0.3 * Math.exp(-(t - POP) * 14) : 0, flashC: [0.85, 1, 0.75] };
}
