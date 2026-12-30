// The pup on the black glass; a ball rolls in and stops against it; blue fire stands up, and a figure of light grows out of it into the striker.
import { hush, motes, oval } from "./hero-kit.js";
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { camera } from "../film.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { ball, held } from "./striker-seal.js";
import { fire, night, pieces, PUP, ripple, ROLLED } from "./striker-seal-kit.js";

export const HERO = { x: 600, y: 232, zoom: 1.1 };
export const AHEAD = [[1120, 500, 54, 0.3], [160, 140, 44, -0.45], [330, 70, 20, 0.2]];
export const BEHIND = [[282, 176, 34, 0.4], [1006, 130, 40, -0.35], [1110, 322, 26, 0.8], [96, 320, 22, -0.6], [922, 300, 15, 0.5]];
const PUPSHAPE = [[583, 497, 1], [585, 510], [590, 523], [603, 535, 1], [613, 529], [627, 526], [637, 527, 1], [643, 515], [642, 502], [637, 485, 1], [648, 491], [657, 505], [657, 520], [656, 533, 1], [664, 540], [677, 545], [686, 552], [697, 553], [702, 559], [693, 564], [688, 564], [687, 575], [677, 587, 1], [693, 597], [709, 610], [710, 617], [702, 618], [685, 613], [670, 605], [660, 598, 1], [650, 603], [628, 607], [608, 602], [592, 585, 1], [580, 586], [568, 580], [573, 573], [585, 573, 1], [584, 563], [590, 548, 1], [578, 537], [573, 518], [577, 505]]; // from the tip of its left horn, clockwise

export function onGlass(P, x, y, r, spin) {
  P.fill(oval(x, y + r * 1.75, r * 0.9, r * 0.7), { col: [0.25, 0.55, 0.95], a1: 0.22, soft: r * 0.3, wob: 0 });
  P.fill(oval(x, y + r * 0.96, r * 1.25, r * 0.3), { col: "#020616", a1: 0.6, soft: r * 0.25, wob: 0 });
  ball(P, x, y, r, spin);
}

// A drawing as light: its own linework glows. fill 0..1 pours its true colours back in from below; line: a water line that mirrors it (sheet y).
const RADIANT = glsl`
uniform sampler2D uTex;
float A(vec2 u) { return clamp(texture(uTex, u).a, 0., 1.); }
float L(vec2 u) { return dot(clamp(texture(uTex, u).rgb, 0., 1.), vec3(.3, .59, .11)); }
vec4 figure(vec2 uv) {
  vec2 p = vec2(uv.x, 1. - uv.y) * vec2(1280, 720), px = vec2(1. / 1280., 1. / 720.), d = px * 2.;
  vec4 c = texture(uTex, uv); float a = clamp(c.a, 0., 1.);
  if (uA.x >= 1.) return vec4(c.rgb, a);
  float lum = dot(clamp(c.rgb / max(a, .02), 0., 1.), vec3(.3, .59, .11));
  float e = smoothstep(.05, .28, abs(L(uv + vec2(d.x, 0)) - L(uv - vec2(d.x, 0))) + abs(L(uv + vec2(0, d.y)) - L(uv - vec2(0, d.y))));
  float near = 0.; for (int i = 0; i < 12; i++) { float th = float(i) * .5236; near += A(uv + vec2(cos(th), sin(th)) * px * 9.) / 12.; }
  float stream = smoothstep(.55, .85, noise(vec2(p.x * .05, p.y * .008 + uT * 5.)));
  vec3 lit = mix(vec3(.015, .11, .55), vec3(.12, .62, 1.12), smoothstep(.1, .55, lum));
  lit = mix(lit, vec3(.55, 1.05, 1.25), smoothstep(.55, .85, lum)) + vec3(.1, .45, .8) * stream * .55;
  lit = mix(lit, vec3(.95, 1.6, 1.8), e);
  lit += vec3(.6, 1.1, 1.4) * smoothstep(.98, .55, near);
  float fy = (720. - p.y) / 720. + .09 * (fbm(p * .018 + vec2(0, uT * 2.)) - .5), front = uA.x * 1.2 - .1;
  float shown = smoothstep(front + .004, front - .004, fy), band = exp(-abs(fy - front) * 34.) * step(.001, uA.x);
  return vec4(mix(lit * a, c.rgb, shown) + vec3(.4, .85, 1.25) * band * a, a);
}
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), px = vec2(1. / 1280., 1. / 720.);
  float line = uB.x;
  if (line > 0. && p.y > line) {
    float deep = p.y - line, wob = (noise(vec2(p.x * .02, p.y * .16 - uT * 5.)) - .5) * (5. + deep * .28);
    vec4 m = figure(vec2((p.x + wob) / 1280., 1. - (line - deep * 1.15) / 720.));
    float k = .85 * exp(-deep / 190.) * (.55 + .45 * step(.34, noise(vec2(p.x * .006, p.y * .22 - uT * 3.))));
    o = vec4(m.rgb * vec3(.3, .55, 1.) * k, m.a * k) * uA.w; return;
  }
  vec4 f = figure(vUv); float far = 0.;
  if (uA.y > 0.) for (int i = 0; i < 16; i++) { float th = float(i) * .3927; far += (A(vUv + vec2(cos(th), sin(th)) * px * 16.) + A(vUv + vec2(cos(th + .2), sin(th + .2)) * px * 44.)) / 32.; }
  vec3 halo = vec3(.04, .3, .95) * far * (1. - f.a) * uA.y * 1.4;
  if (line > 0.) f.rgb += vec3(.6, 1.2, 1.6) * exp(-abs(p.y - line) * .45) * A(vUv);
  o = vec4(f.rgb + halo, f.a) * uA.w;
}`;
export function radiant(F, draw, { t = 0, fill = 0, glow = 1, a1 = 1, line = 0, cam } = {}) {
  if (!F.air.WJ_RADIANT) { F.shader("WJ_RADIANT", RADIANT); F.lit = F.g.target(F.paint.w, F.paint.h); }
  F.g.clear(F.lit, [0, 0, 0, 0]);
  draw(F.P);
  F.P.flush(F.lit, camera({ sx: F.jolt[0], sy: F.jolt[1], ...cam }));
  F.g.draw(F.air.WJ_RADIANT, F.paint, { uTex: F.lit, uT: t, uA: [fill, glow * (1 - fill), 0, a1], uB: [line, 0, 0, 0] }, "over");
}

// one cel flame in three tones, its tip thrown by s
function flame(P, x, y, w, h, s, o = {}) {
  const q = (k, lift) => [[x - w * k, y], [x - w * 1.1 * k, y - h * 0.24 * k], [x - w * 0.45 * k + s * 0.3, y - h * 0.56 * k], [x + s * k, y - h * k, 1], [x + w * 0.18 * k + s * 0.2, y - h * 0.5 * k], [x + w * 0.85 * k + s * 0.2, y - h * 0.66 * k, 1], [x + w * 0.78 * k, y - h * 0.26 * k], [x + w * k, y], [x, y + w * 0.5 * k]].map(([a, b, c]) => [a, b - lift, c]);
  P.fill(q(1.15, 0), { col: [0.02, 0.16, 0.7], add: 1, soft: w * 1.2, a1: 0.8, wob: 0, ...o });
  P.fill(q(1, 0), { col: "#0a2f96", col2: "#1565f0", grad: [x, y - h, x, y], hard: 0.4, wob: 3, ...o });
  P.fill(q(0.68, -1), { col: "#2a9dff", wob: 3, ...o });
  P.fill(q(0.36, -2), { col: [0.75, 1.5, 1.8], wob: 2, ...o });
}
export function ping(P, x, y, r, k = 1, col = [1.6, 2.1, 2.4]) {
  if (k <= 0) return;
  P.fill(oval(x, y, r * 0.5 * k), { col: [0.1, 0.45, 1.2], add: 1, soft: r * 0.6, wob: 0 });
  for (const [a, b] of [[r * k, 0], [0, r * 0.7 * k]]) P.line([[x - a, y - b], [x, y], [x + a, y + b]], [0, r * 0.11 * k, 0], col, { wob: 0 });
}

export function shot1(F, t) {
  const k = smooth(0.15, 1.6, t), bump = t > 1.25 ? 7 * Math.exp(-(t - 1.25) * 14) * Math.cos((t - 1.25) * 60) : 0;
  const cam = { x: mix(640, PUP[0], k) - bump, y: mix(360, PUP[1] - 20, k), zoom: 1 + 1.3 * k + 0.12 * smooth(1.55, 2.06, t) };
  if (t < 2.06) {
    const dim = smooth(1.28, 1.8, t);
    hush(F, t, PUP, [0.05, 0.12, 0.4], dim * 0.92, cam);
    const [bx, by, r] = ROLLED, u = ramp(0.3, 1.25, t), roll = 1 - (1 - u) ** 1.7;
    const x = mix(952, bx, roll) + (t > 1.25 ? 11 * Math.sin(Math.PI * ramp(1.25, 1.5, t)) : 0), y = by - 78 * Math.abs(Math.sin(u * 9.4248)) * (1 - u) ** 1.3;
    const sq = t > 1.25 ? Math.sin(Math.PI * ramp(1.25, 1.42, t)) : 0;
    F.cels((P) => {
      // blue fire from below, behind the pup: the pup is in the plate, so the flames are cut round it
      for (let i = 0; i < 15; i++) {
        const d = Math.abs(i / 14 - 0.5) * 0.36, g = smooth(1.3 + d, 1.6 + d, t);
        if (g <= 0) continue;
        const v = i / 14 - 0.5, h = (224 - 250 * v * v) * (0.62 + 0.55 * hash(i + 4)) * g * (0.86 + 0.14 * Math.sin(t * 19 + i * 2.3));
        flame(P, PUP[0] + v * 215, PUP[1] + 40 - 48 * (0.25 - v * v), 19 + 9 * hash(i), h, 16 * Math.sin(t * 9 + i * 1.9) + v * 36, { cut: PUPSHAPE });
      }
      if (dim > 0) {
        P.fill(oval(PUP[0], PUP[1] + 76, 108, 52), { col: [0.05, 0.32, 1.0], add: 1, soft: 30, clip: PUPSHAPE, a1: 0.85 * dim, wob: 0 });
        P.line([...PUPSHAPE.slice(0, 20)], [0, 3, 4, 4.5, 4, 3, 0], [0.3, 1.1, 2.0], { a1: dim, soft: 1.5, wob: 0 });
      }
      if (t > 1.25) { ripple(P, bx - r, by + r, t - 1.25, 130); ripple(P, PUP[0], PUP[1] + 50, t - 1.42, 260); ripple(P, PUP[0], PUP[1] + 50, t - 1.72, 340); }
      for (const [bt, bX] of [[0.62, 846], [0.93, 766]]) ripple(P, bX, by + r, t - bt, 60);
      if (u > 0 && u < 1) for (const [dy, len, w] of [[-10, 150, 0.45], [4, 210, 0.7], [17, 120, 0.3]]) P.line([[x + len * (1 - u * 0.6), y + dy], [x + r, y + dy * 0.7]], [0, r * w], [0.1, 0.45, 0.95], { add: 1, soft: 7, a1: 1 - u * u, wob: 0 });
      P.with((X, Y) => [x + (X - x) * (1 - 0.3 * sq), y + r + (Y - y - r) * (1 + 0.22 * sq), 1], () => onGlass(P, x, y, r, x / r));
      for (let i = 0; i < 6; i++) {
        const s = i < 3 ? -1 : 1, g = smooth(1.45, 1.75, t);
        if (g > 0) flame(P, PUP[0] + s * (62 + 30 * (i % 3)), PUP[1] + 66 - 6 * (i % 3), 8, (30 + 24 * hash(i + 9)) * g * (0.8 + 0.2 * Math.sin(t * 23 + i)), s * 9 + 6 * Math.sin(t * 12 + i), { cut: PUPSHAPE });
      }
      ping(P, bx - r - 3, by - 6, 62, t >= 1.25 ? 1 - ramp(1.27, 1.45, t) : 0);
      if (t >= 1.25 && t < 1.5) for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.36, d = 34 + 90 * outCubic(ramp(1.25, 1.5, t)); P.line([[bx - r + d * Math.cos(a), by + d * Math.sin(a) * 0.8], [bx - r + (d + 26) * Math.cos(a), by + (d + 26) * Math.sin(a) * 0.8]], [3.5 * (1 - ramp(1.3, 1.5, t)), 0], [0.9, 1.7, 2.2], { wob: 0 }); }
      for (let i = 0; i < 26 && dim > 0; i++) {
        const v = (hash(i + 20) + t * (0.7 + hash(i + 3))) % 1, ex = PUP[0] + (hash(i + 8) - 0.5) * 300 + 8 * Math.sin(t * 6 + i), ey = PUP[1] + 60 - 240 * v, s = (1.5 + 3 * hash(i + 5)) * (1 - v) * dim;
        P.fill([[ex - s * 0.6, ey], [ex, ey - s * 2.6], [ex + s * 0.6, ey], [ex, ey + s]], { col: [0.5, 1.4, 2.2], wob: 0 });
      }
      if (dim > 0) pieces(P, [[PUP[0] - 196 + 52 * dim, PUP[1] - 92, 15 * dim, 0.5], [PUP[0] + 204 - 60 * dim, PUP[1] - 122, 19 * dim, -0.4], [PUP[0] + 172, PUP[1] - 10, 10 * dim, 0.9]], t, 2);
    }, cam);
    const g = outCubic(ramp(1.72, 2.06, t));
    if (t > 1.72) {
      F.cels((P) => {
        P.fill(oval(640, 400 - 40 * g, 80 + 330 * g, 90 + 300 * g), { col: [0.03, 0.2, 0.75], add: 1, soft: 130, a1: 0.7, wob: 0 });
        for (let i = 0; i < 18; i++) { const s = hash(i + 61) - 0.5, v = (hash(i + 13) + t * 3.1) % 1, lx = 640 + s * (160 + 620 * g), ly = 720 - 700 * v; P.line([[lx, ly + 190 * g], [lx + s * 26, ly]], [0, 3 + 7 * hash(i + 2), 0].map((w) => w * g), i % 3 ? [0.1, 0.55, 1.5] : [0.8, 1.6, 2.0], { add: 1, a1: 0.8, wob: 0 }); }
      });
      radiant(F, (P) => P.with((x, y) => [mix(640 + (x - 640) * 0.13, 640 + (x - HERO.x) * HERO.zoom, g), mix(410 + (y - 520) * 0.13, 360 + (y - HERO.y) * HERO.zoom, g), mix(0.13, HERO.zoom, g)], () => held(P, { t, open: 0, burn: 0, yaw: -0.22, pitch: 0.06 })), { t, fill: 0 });
      F.cels((P) => { for (const [d, w] of [[0, 1], [0.07, 0.6]]) { const v = ramp(1.74 + d, 2.04, t); if (v > 0 && v < 1) P.line(oval(640, 520 - 120 * g, 90 + 700 * v, (90 + 700 * v) * 0.24, 36).concat([[730 + 700 * v, 520 - 120 * g]]), Array(37).fill(7 * w * (1 - v)), [0.6, 1.5, 2.2], { a1: 1 - v, wob: 0 }); } });
    }
    return { ...LOOK1, vig: 0.34 * dim, bloom: 0.25 * k + 0.45 * dim, bars: 0.075 * smooth(0.5, 1.1, t), flash: 0.45 * smooth(2.0, 2.06, t), flashC: [0.7, 0.9, 1], zoomBlur: 0.05 * smooth(1.9, 2.06, t) };
  }
  const a = t - 2.06, lift = smooth(0, 0.6, a);
  night(F, t, 430);
  F.cels((P) => {
    for (const [x, s] of [[126, 1], [1166, -1]]) {
      P.fill([[x - 7, 250, 1], [x + 7, 250, 1], [x + s * 250 + 100, 560], [x + s * 250 - 100, 560]], { col: [0.02, 0.1, 0.36], add: 1, soft: 46, a1: 0.45, wob: 0 });
      P.line([[x, 434], [x, 246]], [5, 3], "#030720", { wob: 0 });
      for (let i = 0; i < 6; i++) P.fill(oval(x - 15 + 15 * (i % 3), 236 + 13 * Math.floor(i / 3), 5), { col: [0.8, 1.5, 2.1], wob: 0 });
      ping(P, x, 242, 70, 0.55 + 0.45 * Math.exp(-a * 6));
    }
    for (let i = 0; i < 5; i++) {
      const v = ((a * 1.3 + i / 5) % 1), rx = 130 + 900 * v;
      P.line(oval(640, 560 + 20 * v, rx, rx * 0.17, 44).concat([[640 + rx, 560 + 20 * v]]), Array(45).fill(4 * (1 - v) + 1), [0.08, 0.45, 1.3], { add: 1, a1: 0.8 * (1 - v), wob: 0 });
    }
  });
  fire(F, t, 640, 350, 1.02 + 0.07 * a, 0.62 + 0.38 * smooth(0.08, 0.5, a) + 0.0);
  F.cels((P) => pieces(P, BEHIND.map(([x, y, s, r]) => [x, y + 30 * (1 - lift), s * smooth(0.05, 0.4, a), r + 1.6 * (1 - lift)]), t, 1, { a1: 0.9, lit: 0.85 }));
  const zoom = HERO.zoom * (1 + 0.05 * a + 0.12 * Math.exp(-a * 9) + 0.035 * (a > 0.45 ? Math.exp(-(a - 0.45) * 12) : 0)), cam2 = { ...HERO, zoom };
  radiant(F, (P) => held(P, { t, open: a < 0.34 ? 0 : smooth(0.34, 0.45, a), burn: 0.55 * smooth(0.4, 0.62, a), yaw: -0.22, pitch: 0.06 * (1 - smooth(0.2, 0.46, a)), gone: 46 * smooth(0.42, 0.64, a) }), { t, fill: smooth(0.04, 0.34, a), cam: cam2 });
  motes(F, t * 2.2, [0.45, 1.2, 2.3], 46);
  F.cels((P) => {
    const e = a < 0.44 ? 0 : 1 - ramp(0.46, 0.64, a);
    ping(P, 640 + (722 - HERO.x) * zoom, 360 + (192 - HERO.y) * zoom, 82, e);
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, v = (hash(i + 33) + a * 1.7) % 1, x = 640 + s * (430 + 190 * hash(i + 44)), y = 800 - 900 * v; P.fill(oval(x, y, 9 + 11 * hash(i + 6)), { col: [0.1, 0.5, 1.4], add: 1, soft: 14, a1: 0.7, wob: 0 }); }
  });
  return { ...LOOK1, vig: 0.4, bloom: 0.55, bars: 0.075, flash: 0.45 * (1 - smooth(0, 0.14, a)), flashC: [0.7, 0.9, 1], zoomBlur: 0.09 * Math.exp(-a * 9) };
}
const LOOK1 = { knee: 1.02, grain: 0.022, fringe: 0.002, sat: 1.04 };
