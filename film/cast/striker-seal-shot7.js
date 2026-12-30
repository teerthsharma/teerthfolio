// The window shatters and behind it is exactly the shape that he drew. Then he, half in shadow, eyes burning, with a smile.
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { ball, body, collar, head } from "./striker-seal.js";
import { turn } from "./seal-head.js";
import { BLUES, fire, HOLLOWS, LEVEL, LOOK, loop, piece, pieces, WINDOW } from "./striker-seal-kit.js";
import { AMP, at, land, shore } from "./striker-seal-shot2.js";

const PORTRAIT = 0.55, Z = AMP * LEVEL;
// the shape he drew: the shorelines and their rings, on the landscape's own units (shot 8 lets them fade)
export function drawn(P, a1 = 1, fat = 1) {
  HOLLOWS.slice(0, 5).forEach((_, i) => {
    loop(P, shore(i), 16 * fat, BLUES[i], { add: 1, soft: 14, a1: 0.45 * a1 });
    loop(P, shore(i), 4.5 * fat, "#f4fdff", { a1 });
    loop(P, shore(i, 0.55), 2.5 * fat, BLUES[i], { a1: 0.9 * a1 });
  });
}
function traced(P, eye, u, a1 = 1, fat = 1) {
  HOLLOWS.slice(0, 5).forEach((_, i) => {
    const on = (k) => shore(i, k).map(([x, y]) => at(eye, x, y, Z)), q = on(1), n = q.length, w = eye.f / eye.D;
    const v = ramp(0, 1, u * 1.35 - i * 0.07), m = Math.ceil((n / 2) * v), start = (i * 23) % n;
    for (const dir of [1, -1]) {
      const run = Array.from({ length: m + 1 }, (_, j) => q[(start + dir * j + n) % n].slice(0, 2));
      if (run.length < 2) continue;
      P.line(run, [20 * fat * w, 20 * fat * w], BLUES[i], { add: 1, soft: 16 * fat, a1: 0.55 * a1, wob: 0 });
      P.line(run, [6 * fat * w, 6 * fat * w], "#f4fdff", { a1, wob: 0 });
      if (v < 1) P.fill(oval(...run[run.length - 1], 13, 13, 10), { col: [2.2, 2.6, 2.8], soft: 7, wob: 0 });
    }
    if (v > 0.6) for (const k of [0.66, 0.34]) loop(P, on(k).map((p) => p.slice(0, 2)), 2.6 * fat * w, BLUES[i], { a1: a1 * ramp(0.6, 1, v) });
  });
}
function shards(P, eye, a) {
  const [x0, y0, x1, y1] = WINDOW, N = 7, M = 4, mid = [650, 300];
  const node = (i, j) => [x0 + ((x1 - x0) * i) / N + (i % N ? 80 * (hash(i * 7 + j * 3) - 0.5) : 0), y0 + ((y1 - y0) * j) / M + (j % M ? 70 * (hash(i * 5 + j * 11 + 2) - 0.5) : 0)];
  const list = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const [n, tri] of [[0, [[i, j], [i + 1, j], [i, j + 1]]], [1, [[i + 1, j], [i + 1, j + 1], [i, j + 1]]]]) {
    const q = tri.map(([u, v]) => node(u, v)), c = [(q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3], h = hash(i * 13 + j * 5 + n);
    const d = Math.hypot(c[0] - mid[0], c[1] - mid[1]), u = outCubic(Math.max(0, a - d * 0.00016) * 2.3);
    const th = u * 6.5 * (h - 0.5), phi = 6.28 * hash(i + j * 9 + n * 31), ax = Math.cos(phi), ay = Math.sin(phi), cs = Math.cos(th), sn = Math.sin(th);
    const C = [c[0] + (c[0] - mid[0]) * u * 1.7, c[1] + (c[1] - mid[1]) * u * 1.7 + 90 * u * u, AMP * 0.62 + u * (80 + 420 * h * h)];
    const pts = q.map(([x, y]) => { const X = x - c[0], Y = y - c[1], along = X * ax + Y * ay, side = -X * ay + Y * ax; return [C[0] + along * ax - side * ay * cs, C[1] + along * ay + side * ax * cs, C[2] + side * sn]; });
    list.push({ pts, z: C[2], u, h, lit: Math.abs(sn) });
  }
  list.sort((p, q) => p.z - q.z).forEach(({ pts, u, h, lit }) => {
    const s = pts.map(([x, y, z]) => [...at(eye, x, y, Math.min(z, 600)).slice(0, 2), 1]), fade = 1 - smooth(0.75, 1, u);
    P.fill(s, { col: "#010209", col2: h > 0.6 ? "#1c58d8" : "#081750", grad: [s[0][0], s[0][1], s[2][0], s[2][1]], hard: 0.45, a1: fade * (u > 0 ? 0.96 : 1), ink: "#bfeaff", inkW: 2 + 3 * u, inkA: fade, wob: 0 });
    if (u > 0.05 && lit > 0.8) P.fill(s, { col: [0.7, 1.4, 2.2], add: 1, a1: fade * (lit - 0.8) * 3, wob: 0 });
  });
}
function reveal(F, t) {
  const u = t / PORTRAIT, eye = { tx: 650, ty: mix(322, 300, u), D: mix(1000, 800, outCubic(u)), tilt: mix(0.6, 0.5, u), f: 900 };
  land(F, t, eye, { k: 1 - 0.35 * smooth(0.3, 0.5, t) });
  const pop = Math.exp(-Math.abs(t - 0.36) * 20);
  F.cels((P) => traced(P, eye, ramp(0.05, 0.36, t), 1, 1 + 1.3 * pop));
  F.cels((P) => {
    shards(P, eye, t);
    const v = t / 0.22;
    if (v < 1) {
      const [x, y] = at(eye, 650, 300, Z), bx = mix(x, 1180, v * v), by = mix(y, 40, v * v), r = 34 + 420 * v * v * v;
      P.line([[x, y], [mix(x, bx, 0.6), mix(y, by, 0.6)], [bx, by]], [8, r, r * 1.6], [0.05, 0.3, 0.95], { add: 1, soft: 26, wob: 0 });
      P.line([[x, y], [bx, by]], [3, r * 0.55], "#8fdcff", { wob: 9 });
      ball(P, bx, by, r, t * 30);
    }
  });
  return { ...LOOK, bloom: 0.62, flash: 0.4 * (1 - smooth(0, 0.11, t)) + 0.28 * pop, flashC: [0.8, 0.92, 1], zoomBlur: 0.1 * Math.exp(-t * 8) };
}

const SHADE = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  vec4 t = texture(uTex, vUv); if (t.a < .004) discard;
  vec3 c = t.rgb;
  float side = smoothstep(-1.5, 1.5, p.x - uB.x - (p.y - uB.y) * uB.z - 9. * (noise(p * .03) - .5));
  float burning = smoothstep(.6, .85, c.b) * smoothstep(.5, .25, c.r / max(c.b, .01));
  vec3 night = c * vec3(.1, .14, .36) + vec3(.0, .004, .018) * t.a;
  c = mix(c, night, side * (1. - burning));
  float out_ = 1. - texture(uTex, vUv + vec2(9. / 1280., 3. / 720.)).a;
  c += vec3(.1, .55, 1.15) * clamp(out_ * t.a, 0., 1.) * side;
  float fire_ = 1. - texture(uTex, vUv + vec2(-7. / 1280., 4. / 720.)).a;
  c += vec3(.25, .75, 1.15) * clamp(fire_ * t.a, 0., 1.) * (1. - side);
  o = vec4(c * uK, t.a);
}`;

function smile(P, g) {
  const L = [586 - 18 * g, 318 - 6 * g], R = [700 + 22 * g, 306 - 16 * g], lip = [[610, 327], [642, 331 - 2 * g], [674, 323 - 4 * g]];
  const low = [[678, 336 + 14 * g], [646, 343 + 24 * g], [612, 340 + 15 * g]];
  const mouth = [[...L, 1], ...lip, [...R, 1], ...low];
  P.fill(mouth, { col: "#12040c", col2: "#3a0f2a", grad: [642, 326, 642, 366], hard: 0.4, wob: 0 });
  const up = [L, ...lip, R], teeth = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14, k = Math.min(up.length - 2, Math.floor(u * (up.length - 1))), v = u * (up.length - 1) - k;
    const x = mix(up[k][0], up[k + 1][0], v), y = mix(up[k][1], up[k + 1][1], v), fang = i === 3 || i === 11;
    teeth.push([x, y + (i % 2 ? 2 : (fang ? 27 : 11) * (0.35 + 0.65 * g)) * Math.min(1, 4 * Math.min(u, 1 - u)), 1]);
  }
  P.fill([...up.map((p) => [...p, 1]), ...teeth.reverse()], { col: "#ffffff", col2: "#a9b8e0", grad: [642, 318, 642, 346], hard: 0.6, ink: "#0a0c1c", inkW: 1.6, clip: mouth, wob: 0 });
  P.fill([[616, 344 + 14 * g], [646, 347 + 22 * g, 1], [674, 340 + 13 * g], [668, 362 + 20 * g], [624, 362 + 20 * g]], { col: "#f3f6ff", col2: "#8d9ccc", grad: [646, 344, 646, 366], hard: 0.5, clip: mouth, a1: 0.9 * g, wob: 0 });
  P.line([[...L, 1], ...lip, [...R, 1]], [3, 7, 8, 7, 3], "#0a0c1c", { wob: 0.3 });
  P.line([[...L, 1], ...low.slice().reverse(), [...R, 1]], [2, 4.5, 5.5, 4.5, 2], "#0a0c1c", { wob: 0.3 });
  P.line([[L[0] - 10, L[1] - 9], L, [L[0] - 2, L[1] + 12]], [0, 6, 0], "#0a0c1c");
  P.line([[R[0] + 12, R[1] - 13], R, [R[0] + 7, R[1] + 13]], [0, 8, 0], "#0a0c1c");
}

function portrait(F, t) {
  const a = t - PORTRAIT, flare = a >= 1.62 ? Math.exp(-(a - 1.62) * 5) : 0;
  const back = { tx: 420, ty: 300 - 16 * a, D: 1120 - 50 * a, tilt: 0.98, f: 900, cy: 330 };
  land(F, t, back, { k: 0.55 + 0.25 * flare });
  F.cels((P) => traced(P, back, 1, 0.55 + 0.45 * flare, 1));
  fire(F, t, 400, 430, 1.2 + 0.03 * a + 0.12 * flare, 0.62 + 0.3 * smooth(1.55, 1.75, a));
  F.cels((P) => {
    for (let i = 0; i < 3; i++) { const u = (a * 0.62 + i / 3) % 1; loop(P, oval(440, 320, 130 + 620 * u, 130 + 620 * u, 48), 7 * (1 - u), [0.12, 0.55, 1.4], { a1: 0.75 * (1 - u) }); }
    pieces(P, [[96, 132, 30, 0.4], [885, 128, 40, -0.35], [1150, 236, 26, 0.8], [1020, 380, 17, -0.6], [820, 262, 13, 0.5], [70, 430, 20, 0.2]], t, 1, { a1: 0.9, lit: 0.9 });
  });

  const cam = { x: 758 - 8 * a, y: 222 + 2 * a, zoom: 1.35 + 0.045 * a + 0.14 * Math.exp(-a * 9) + 0.035 * flare };
  const tilt = { yaw: -0.3 - 0.05 * smooth(1.6, 1.9, a), pitch: 0.09 + 0.02 * smooth(1.6, 1.9, a), roll: -0.07 + 0.045 * smooth(1.55, 1.85, a) };
  const g = 0.16 + 0.84 * outCubic(ramp(0.85, 1.15, a)), pose = turn(tilt);
  F.tlHero ??= F.g.target(F.paint.w, F.paint.h);
  if (!F.air.TL_SHADE) F.shader("TL_SHADE", SHADE);
  const main = F.paint;
  F.paint = F.tlHero; F.g.clear(F.paint, [0, 0, 0, 0]);
  F.cels((P) => {
    body(P);
    P.with(pose, () => head(P, { t, burn: 1, open: 0.86 + 0.14 * flare, rim: "#a8e8ff" }));
    P.with((x, y) => [x + 24 * Math.sin(tilt.yaw), y + 16], () => collar(P));
  }, cam);
  F.paint = main;
  const to = (x, y) => [640 + (x - cam.x) * cam.zoom + F.jolt[0], 360 + (y - cam.y) * cam.zoom + F.jolt[1]];
  const nose = to(...pose(652, 262, 30));
  F.sky("TL_SHADE", { t, tex: F.tlHero, b: [nose[0] + 4, nose[1], -0.2, 0], blend: "over" });
  F.cels((P) => {
    P.with((x, y) => [...to(...pose(x, y, 20)), cam.zoom], () => smile(P, g));
    for (const x of [575, 705]) {
      const [X, Y] = to(...pose(x, 202, 14));
      P.fill(oval(X, Y, 80, 56), { col: [0.02, 0.3, 0.95], add: 1, soft: 50, a1: 0.45 + 0.5 * flare, wob: 0 });
      const s = 70 + 260 * flare + 190 * Math.exp(-Math.abs(a - 0.2) * 14) * (x > 640);
      P.line([[X - s, Y + s * 0.1], [X, Y], [X + s, Y - s * 0.1]], [0, 4 + 5 * flare, 0], [0.9, 1.9, 2.6], { add: 1, soft: 3, a1: 0.45 + 0.55 * flare, wob: 0 });
    }
    const gl = ramp(1.15, 1.45, a);
    if (gl > 0 && gl < 1) { const [X, Y] = to(...pose(mix(592, 706, gl), 326, 20)), r = 34 * Math.sin(Math.PI * gl); P.fill([[X - r, Y, 1], [X - r * 0.1, Y - r * 0.1, 1], [X, Y - r, 1], [X + r * 0.1, Y - r * 0.1, 1], [X + r, Y, 1], [X + r * 0.1, Y + r * 0.1, 1], [X, Y + r, 1], [X - r * 0.1, Y + r * 0.1, 1]], { col: [2.4, 2.7, 3], add: 1, wob: 0 }); }
    pieces(P, [[1178, 300, 54, 0.3], [190, 92, 34, -0.45]], t, 9, { lit: 1.1 });
    piece(P, 1190, 92 + 8 * a, 84, -0.42 + a * 0.06, { soft: 3, a1: 0.75, tabs: [1, -1, 1, 1] });
    piece(P, 46, 640 - 10 * a, 96, 0.5 - a * 0.05, { soft: 5, a1: 0.55, tabs: [-1, 1, 1, -1] });
    for (let i = 0; i < 34; i++) { const u = (hash(i + 3) + a * (0.12 + 0.2 * hash(i + 9))) % 1, x = 1280 * hash(i + 21) + 20 * Math.sin(a * 3 + i), y = 740 - 760 * u, r = 1.5 + 5 * hash(i + 61) ** 3; P.fill([[x - r * 0.5, y, 1], [x, y - r * 2, 1], [x + r * 0.5, y, 1], [x, y + r, 1]], { col: [0.4, 1.1, 2.1], add: 1, a1: 0.85, wob: 0 }); }
    if (flare > 0.02) for (const k of [1, 0.55]) { const u = (a - 1.62) / 0.5; if (u < 1) loop(P, oval(440, 320, 340 + 700 * k * u, 340 + 700 * k * u, 56), 14 * (1 - u), [0.6, 1.5, 2.3], { a1: 1 - u }); }
  });
  return { ...LOOK, bloom: 0.6, vig: 0.5, flash: 0.55 * (1 - smooth(0, 0.14, a)) + 0.3 * flare * (a < 1.75), flashC: [0.7, 0.88, 1], zoomBlur: 0.06 * Math.exp(-a * 10) + 0.03 * flare };
}

export const shot7 = (F, t) => (t < PORTRAIT ? reveal(F, t) : portrait(F, t));
