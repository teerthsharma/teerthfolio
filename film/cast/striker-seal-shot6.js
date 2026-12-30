// The kick: the tail cocked high against his fire, down through the picture, the ball squeezed flat, the turf torn up in a ring,
// a breath of silence; then from behind the ball a line of blue fire threads the thrown keepers into the window.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { keep, oval } from "./hero-kit.js";
import { ball, BLUE, head, INK } from "./striker-seal.js";
import { goal, keeper, pitch } from "./striker-seal-enemy.js";
import { fire, LOOK, night, piece, pieces, ripple, sod } from "./striker-seal-kit.js";

export const HIT = 0.9; // s into the shot: contact
export const HOLD = 0.4; // s after contact: the silence ends and the ball is away
const BALL = [856, 476, 122], FLOOR = BALL[1] + BALL[2] - 4, DOWN = 0.62;
const RIM = "#7fe0ff";
const COCKED = { x: 520, y: 694, a: -1.74, bend: -0.46, L: 318, lag: -0.5 };
const STRUCK = { x: 262, y: 676, a: -1.36, bend: 1.66, L: 500, lag: 0.22 };

function pose(t) {
  if (t < DOWN) {
    const w = outCubic(ramp(0, 0.46, t)), q = { ...COCKED };
    q.a = mix(-0.95, COCKED.a, w) - 0.012 * Math.sin(t * 74) * ramp(0.28, 0.6, t) - 0.1 * smooth(0.42, DOWN, t);
    q.bend = mix(0.35, COCKED.bend, w) - 0.16 * smooth(0.42, DOWN, t); q.lag = mix(0.3, COCKED.lag, outCubic(ramp(0.06, 0.56, t)));
    return q;
  }
  const s = pose(DOWN - 1e-3), k = inCubic(ramp(DOWN, HIT, t)), on = outCubic(ramp(HIT + 0.02, HIT + 0.18, t));
  const q = Object.fromEntries(Object.keys(STRUCK).map((n) => [n, mix(s[n], STRUCK[n], k)]));
  q.bend += 0.22 * on; q.lag = mix(s.lag - 0.3 * Math.sin(Math.PI * k), STRUCK.lag, k) + 0.4 * on;
  return q;
}
function spine(q, n = 16) {
  const out = []; let x = q.x, y = q.y;
  for (let i = 0; i <= n; i++) { const s = i / n, a = q.a + q.bend * s * s; out.push([x, y, a, s]); x += (Math.cos(a) * q.L) / n; y += (Math.sin(a) * q.L) / n; }
  return out;
}
const girth = (s) => (s < 0.5 ? mix(214, 160, (s / 0.5) ** 2) : mix(160, 46, outCubic((s - 0.5) / 0.5)));
const along = (sp, k, from = 0, to = 1) => sp.filter((p) => p[3] >= from && p[3] <= to).map(([x, y, a, s]) => [x - Math.sin(a) * girth(s) * k, y + Math.cos(a) * girth(s) * k]);

// the two hind flippers spread into one broad fin; u along the tail, v across it
function fin(P, x, y, a, size, lit, o) {
  const c = Math.cos(a), s = Math.sin(a), at = (u, v, k = 0) => [x + (u * c - v * s) * size, y + (u * s + v * c) * size, k];
  for (const m of [1, -1]) {
    const lobe = [[-22, 30], [50, 52], [118, 112], [196, 164], [276, 184, 1], [246, 140], [292, 112, 1], [240, 90], [272, 50, 1], [214, 42], [150, 26], [66, 6, 1], [-10, -8]].map(([u, v, k]) => at(u, v * m, k));
    P.fill(lobe, { col: lit ? "#ffffff" : "#c9c6cf", col2: lit ? "#d0e0ff" : "#4b4d68", grad: [...at(90, m * 26).slice(0, 2), ...at(170, m * 150).slice(0, 2)], hard: 0.5, jag: 9, tex: 0.3, ink: INK, inkW: 10, rim: RIM, rimW: 17, rimDir: [-0.85, -0.55], ...o });
    for (const [b, c2, d] of [[[30, 34], [140, 96], [268, 178]], [[34, 26], [150, 70], [284, 112]], [[40, 16], [140, 36], [264, 50]]]) P.line([at(b[0], b[1] * m), at(c2[0], c2[1] * m), at(d[0], d[1] * m)], [13, 9, 2], lit ? "#31408a" : "#2b2d45", o);
    for (const [b, d] of [[[70, 62], [190, 126]], [[86, 48], [200, 84]]]) P.line([at(b[0], b[1] * m), at(d[0], d[1] * m)], [0, 6, 0], lit ? "#ffffff" : "#eeeaf2", o);
    for (const [u, v, du, dv] of [[268, 180, 34, 14], [288, 111, 36, 2], [268, 50, 34, -8]]) P.line([at(u, v * m), at(u + du * 0.6, (v + dv * 0.3) * m), at(u + du, (v + dv) * m)], [15, 9, 0], INK, o);
  }
}
// his tail as the kicking leg: thick from the hips, the suit drawn down to a narrow ankle, then the fin
function tail(P, q, { lit = false, size = 1, a1 = 1 } = {}) {
  const sp = spine(q), end = sp.at(-1), o = { a1 };
  fin(P, end[0], end[1], end[2] + q.lag, size, lit, o);
  const body = [...along(sp, 1), ...along(sp, -1).reverse()];
  P.fill(body, { col: lit ? "#f0f8ff" : "#303a68", col2: lit ? "#c4d8ff" : "#070918", grad: [...along(sp, -0.8)[8], ...along(sp, 0.7)[8]], hard: 0.55, ink: INK, inkW: 11, rim: RIM, rimW: 26, rimDir: [-0.8, -0.6], a1 });
  P.fill([...along(sp, 0.86, 0, 0.82), ...along(sp, 0.44, 0, 0.82).reverse()], { clip: body, col: lit ? "#ffffff" : "#8d8f9e", col2: lit ? "#b4c8f8" : "#3b3d58", grad: [...along(sp, 0.4)[3], ...along(sp, 0.9)[8]], hard: 0.5, tex: 0.25, a1, wob: 0 });
  P.line(along(sp, -0.3, 0, 0.93), [56, 40, 26, 14], BLUE.base, { clip: body, a1 });
  P.line(along(sp, -0.3, 0, 0.93), [18, 13, 9, 5], lit ? "#ffffff" : BLUE.lit, { clip: body, a1 });
  P.line(along(sp, 0.34, 0, 0.93), [13, 10, 7, 4], "#d8f4ff", { clip: body, a1 });
  const [l, r] = [along(sp, 0.98), along(sp, -0.98)];
  for (const [n, w] of [[14, 13], [15, 8]]) P.line([l[n], [(l[n][0] + r[n][0]) / 2 - 9 * Math.cos(sp[n][2]), (l[n][1] + r[n][1]) / 2 - 9 * Math.sin(sp[n][2])], r[n]], [w * 0.5, w, w * 0.5], BLUE.lit, { a1 });
  return sp;
}
function hips(P, q, lit) {
  const { x, y } = q, at = (a, b, k) => [x + a, y + b, k];
  const h = [at(-470, 330, 1), at(-390, 60), at(-250, -80), at(-80, -130), at(90, -70), at(176, 60), at(190, 330, 1)];
  P.fill(h, { col: lit ? "#e0ecff" : "#262e55", col2: lit ? "#9ab0e8" : "#050714", grad: [x - 180, y - 100, x, y + 150], hard: 0.55, ink: INK, inkW: 11, rim: RIM, rimW: 26, rimDir: [-0.5, -0.85] });
  P.line([at(-360, 80), at(-200, -46), at(-40, -74), at(120, 10)], [10, 38, 34, 12], BLUE.base);
  P.line([at(-340, 130), at(-190, 14), at(-30, -14), at(130, 70)], [3, 11, 10, 3], "#bfe8ff");
}

// turf, water and light torn up in a ring round the ball; front: the half between it and the lens
function ring(P, a, front) {
  if (a < 0) return;
  const [bx] = BALL, R = 180 + 210 * outCubic(a * 5), fly = outCubic(a * 8), floor = FLOOR - 26;
  if (!front) {
    const e = oval(bx, floor, R, R * 0.24, 44), w = 30 * Math.exp(-a * 3);
    P.fill(e, { col: "#01030c", a1: 0.7, soft: 16, wob: 6 });
    P.line([...e, e[0]], Array(45).fill(w * 3.4), [0.02, 0.22, 0.85], { add: 1, soft: 22, wob: 0 });
    P.line([...e, e[0]], Array(45).fill(w), [1.1, 2.0, 2.5], { wob: 9 });
  }
  for (let i = 0; i < 30; i++) {
    const th = (i / 30) * 6.2832 + hash(i) * 0.3;
    if (Math.sin(th) > 0 !== front) continue;
    const h = (30 + 190 * hash(i + 7) ** 2) * fly * (front ? 0.35 : 1), x = bx + R * (0.9 + 0.34 * hash(i + 3)) * Math.cos(th), y = floor + R * 0.24 * Math.sin(th) - h;
    const r = 24 + 38 * hash(i + 11) ** 2, spin = (hash(i + 5) - 0.5) * (1.1 + a * 9), l = Math.hypot(x - bx, y - floor - 90) || 1;
    sod(P, x, y, r, spin, i * 3 + 1, [(x - bx) / l, (y - floor - 90) / l]);
    const d = y - 50 * hash(i + 9) * fly - r, q = 4 + 8 * hash(i + 13);
    P.fill([[x + r, d - q * 1.6, 1], [x + r + q * 0.7, d], [x + r, d + q * 0.6], [x + r - q * 0.7, d]], { col: "#e6faff", ink: RIM, inkW: 2.5, wob: 0 });
  }
}
// the blow squeezes what it draws: k along the blow's line, 1 flat
function squeeze(P, k, draw) {
  const [x, y] = BALL, c = Math.cos(0.62), s = Math.sin(0.62), long = 1 + 0.52 * k, short = 1 - 0.44 * k, push = 66 * Math.max(0, k);
  P.with((qx, qy) => {
    const u = (qx - x) * c + (qy - y) * s, v = -(qx - x) * s + (qy - y) * c, U = u * short, V = v * long;
    return [x + push * c + U * c - V * s, y + push * s + U * s + V * c];
  }, draw);
}
// the camera of the kick, at t s into the shot
function kickCam(t) {
  const coil = smooth(0, 0.55, t), go = ramp(DOWN, HIT, t), after = t - HIT;
  return { x: 640 + 30 * coil, y: 360 + 6 * go, zoom: 1.02 + 0.05 * coil + 0.06 * inCubic(go) - 0.11 * outCubic(ramp(0.083, 0.17, after)), roll: -0.035 - 0.03 * coil + 0.05 * go };
}
// drawn over the two flat frames of the blow: the squeezed ball, navy with its pentagons cut out white
export function flatBall(F, t) {
  const [x, y, r] = BALL, five = (cx, cy, R, a) => Array.from({ length: 5 }, (_, i) => [cx + R * Math.cos(a + i * 1.2566), cy + R * Math.sin(a + i * 1.2566), 1]);
  F.cels((P) => P.with((u, v) => [u - 46, v - 46], () => squeeze(P, 1, () => {
    const o = oval(x, y, r, r, 32), white = { col: "#eef8ff", clip: o, wob: 0 };
    P.fill(oval(x, y, r * 1.13, r * 1.13, 32), { col: "#eef8ff", wob: 0 });
    P.fill(o, { col: "#0a1448", wob: 0 });
    P.fill(five(x, y, r * 0.38, -1.5708), white);
    for (let i = 0; i < 5; i++) {
      const a = -1.5708 + i * 1.2566, c = Math.cos(a), s = Math.sin(a);
      P.fill(five(x + r * 0.93 * c, y + r * 0.93 * s, r * 0.3, a + 3.1416), white);
      P.line([[x + r * 0.38 * c, y + r * 0.38 * s], [x + r * 0.66 * c, y + r * 0.66 * s]], [r * 0.07, r * 0.07], "#eef8ff", { clip: o, wob: 0 });
    }
  })), kickCam(t));
}

function kick(F, t) {
  const coil = smooth(0, 0.55, t), go = ramp(DOWN, HIT, t), after = t - HIT, on = after >= -1e-6, panel = 1 - smooth(0.6, 0.72, t);
  const hush = on ? smooth(0.08, 0.13, after) : 0, flat = on && after < 0.083, lit = flat;
  // past the two flats the world all but stops: what was thrown hangs
  const cam = kickCam(t), still = after < 2 / 24 ? after : 2 / 24 + (after - 2 / 24) * 0.12, k = after < -1e-6 ? 0 : 1;
  const struck = (P) => squeeze(P, k, () => ball(P, BALL[0], BALL[1], BALL[2], -0.4 + 0.3 * Math.min(t, HIT) + Math.max(0, still) * 9));
  if (panel > 0) {
    night(F, t, 500);
    fire(F, t, 640, 330, 1.5, 0.9);
    F.cels((P) => head(P, { t, burn: 1, yaw: 0.12, rim: "#a8e8ff" }), { x: 640 - (900 - 640) / 2.25, y: 204 + (360 - 165) / 2.25 - 4 * coil, zoom: 2.25 });
    keep(F);
  }
  pitch(F, t, { hz: 448, glow: [856, 610], size: 300 + 200 * go, k: 1 - 0.5 * hush }, cam);
  if (!flat && hush < 1) fire(F, t, 210, 420, 1.12 + 0.12 * go, (0.84 - 0.14 * go) * (1 - hush), cam);
  if (!on) F.sky("SPEED", { t, a: "#3f8cff", aa: 0.55 * coil, b: [BALL[0], BALL[1], 0.55 - 0.25 * go, 0], blend: "over", ...cam });
  F.cels((P) => {
    const [x, , r] = BALL;
    pieces(P, [[760, 118, 26, 0.3], [1186, 380, 24, -0.5], [1060, 150, 15, 0.7], [70, 130, 26, -0.2]], t, 4, { a1: 0.9 - 0.5 * hush, lit: 0.85 });
    P.fill(oval(x, FLOOR + 6, r * 1.5, r * 0.24), { col: "#020616", a1: 0.75, soft: 22, wob: 0 });
    if (!on) ripple(P, x, FLOOR, (t * 0.9) % 0.9, 190);
    if (!flat) ring(P, still, false);
    const q = pose(t);
    // the smear waits for real speed: before it, it is only ticks between the flukes
    if (go > 0.5 && !on) {
      const tips = Array.from({ length: 9 }, (_, i) => { const p = pose(Math.max(DOWN, t - 0.085 * (1 - i / 8))), e = spine(p).at(-1), a = e[2] + p.lag; return [[e[0] + 10 * Math.cos(a), e[1] + 10 * Math.sin(a)], [e[0] + 270 * Math.cos(a), e[1] + 270 * Math.sin(a)]]; });
      const band = [...tips.map((v) => v[1]), ...tips.map((v) => [mix(v[0][0], v[1][0], 0.2), mix(v[0][1], v[1][1], 0.2)]).reverse()];
      P.fill(band, { col: "#d6f6ff", col2: "#1256e8", grad: [...tips[8][1], ...tips[0][1]], hard: 0.45, a1: 0.9 * smooth(0.5, 0.75, go), ink: "#0a1a5a", inkW: 4, wob: 4 });
      for (const [k, w] of [[0.97, 40], [0.66, 18], [0.42, 10]]) { const ln = tips.map((v) => [mix(v[0][0], v[1][0], k), mix(v[0][1], v[1][1], k)]); P.line(ln, [0, w * go, w * 1.3 * go], [1.2, 2.0, 2.5], { wob: 0 }); }
      for (const [dt, al] of [[0.06, 0.2], [0.03, 0.36]]) tail(P, pose(t - dt), { a1: al });
    }
    hips(P, q, lit);
    if (!on) struck(P);
    tail(P, q, { lit });
    if (on) struck(P);
    if (!flat) ring(P, still, true);
    if (on && !flat) {
      // one drop lets go and falls through the silence
      const x = 1052, y = 236 + 230 * ramp(2 / 24, HOLD, after) ** 2, q = 15;
      P.line([[x, y - 74], [x, y - q]], [0, 5], "#8fd4ff", { a1: 0.8, wob: 0 });
      P.fill([[x, y - q * 2.1, 1], [x + q * 0.85, y - q * 0.3], [x + q * 0.95, y + q * 0.4], [x, y + q], [x - q * 0.95, y + q * 0.4], [x - q * 0.85, y - q * 0.3]], { col: "#eafaff", col2: "#3fb4ff", grad: [x - q, y - q, x + q, y + q], hard: 0.6, ink: "#04081e", inkW: 3, wob: 0 });
    }
  }, cam);
  if (panel > 0) F.sky("WJ_PANEL", { t, tex: F.kept, b: [(1 - panel) * 760 + 420 * (1 - outCubic(ramp(0, 0.14, t))), 0, 0, 0], blend: "over" });
  return { ...LOOK, bloom: 0.55, vig: 0.4 + 0.25 * hush, zoomBlur: go > 0.55 && !on ? 0.035 * go : 0 };
}

// a keeper in the air, turned about his own middle
const flung = (P, x, y, h, a, o) => keeper(P, { x: x - 0.5 * h * Math.sin(a), y: y + 0.5 * h * Math.cos(a), h, lean: a, ...o });
const DOOR = [[288, 92], [1000, 112], [986, 452], [300, 440]];
const HOLE = [644, 250];
// from behind the ball: the line of fire goes through the wall and the keepers are thrown off it
function thread(F, t) {
  const go = outCubic(ramp(0, 0.5, t)), crack = ramp(0.5, 0.56, t);
  const cam = { x: 640 + 6 * Math.sin(t * 3), y: 344 - 24 * go, zoom: 1.02 + 0.07 * t + 0.1 * smooth(0.5, 0.72, t), roll: 0.045 - 0.08 * go };
  pitch(F, t, { hz: 372, glow: [640, 500], size: 260 }, cam);
  F.cels((P) => goal(P, DOOR, { vp: [644, 330] }), cam);
  F.cels((P) => {
    for (let i = 0; i < 8; i++) {
      const m = i % 2 ? 1 : -1, k = i >> 1, u = outBack(ramp(0.14 - 0.02 * k, 0.46 - 0.02 * k, t)), fly = Math.max(0, t - 0.14);
      flung(P, 644 + m * (58 + 92 * k + (80 + 30 * k) * u + 90 * fly), 418 - (40 + 46 * ((i * 3) % 4)) * u - 60 * fly + 240 * fly * fly, 190 + 8 * k, m * u * (0.5 + 0.3 * k) + m * fly * (1.2 + 0.4 * k), { far: 0.45, t: t + i, arms: 1 });
    }
  }, cam);
  const end = [mix(640, HOLE[0], go), mix(640, HOLE[1], go)], r = mix(132, 38, go);
  const path = [[500, 820], [700 + 14 * Math.sin(t * 21), mix(730, 540, go)], [590 - 12 * Math.sin(t * 17), mix(700, 396, go)], end];
  F.cels((P) => {
    P.line(path, [460, 230, 120, 60], [0.01, 0.12, 0.6], { add: 1, soft: 74, wob: 0 });
    P.line(path, [250, 118, 60, r * 1.1], "#1256e8", { wob: 30 });
    P.line(path, [160, 76, 38, r * 0.8], "#2fa8ff", { wob: 18 });
    P.line(path, [72, 34, 19, r * 0.5], [1.3, 2.1, 2.4], { wob: 7 });
    for (const m of [1, -1]) {
      const q = Array.from({ length: 22 }, (_, i) => { const u = i / 21, a = u * 14 - t * 30, w = m * mix(150, 40, u) * Math.sin(a); const k = u * 3, j = Math.min(2, Math.floor(k)), f = k - j; return [mix(path[j][0], path[j + 1][0], f) + w, mix(path[j][1], path[j + 1][1], f) + w * 0.12]; });
      P.line(q, [0, 16, 12, 7, 2], [0.25, 1.1, 2.2], { wob: 0 });
    }
    for (let i = 0; i < 3; i++) { const u = (t * 2.6 + i / 3) % 1; if (u < 0.9) { const e = oval(mix(600, end[0], u), mix(690, end[1], u), mix(230, 60, u), mix(80, 22, u), 30); P.line([...e, e[0]], Array(31).fill(7 * (1 - u)), "#bfeaff", { a1: 0.85 * (1 - u) * (1 - crack), wob: 0 }); } }
    P.fill(oval(end[0], end[1], r * 1.9, r * 1.9), { col: [0.15, 0.6, 1.5], add: 1, soft: r * 1.3, wob: 0 });
    ball(P, end[0], end[1], r, t * 24);
  }, cam);
  F.cels((P) => {
    const u = outCubic(ramp(0.05, 0.46, t));
    flung(P, 300 - 560 * u, 570 - 300 * u, 520 + 140 * u, -0.16 - 1.0 * u, { t, far: 0.28 * u, shock: 1, sweat: 0.4 + t, wind: ramp(0, 0.2, t), arms: 0.12 + 0.88 * u });
    flung(P, 996 + 540 * u, 576 - 250 * u, 500 + 130 * u, 0.14 + 1.2 * u, { t: t + 2, wind: 0.6 * ramp(0, 0.2, t), arms: 0.1 + 0.8 * u, far: 0.1 + 0.25 * u });
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 30; i++) {
      const a = hash(i + 40) * 6.2832, u = (hash(i + 8) + t * (1.4 + hash(i + 2))) % 1, d = 60 + 900 * u * u, x = 640 + d * Math.cos(a), y = 400 + d * 0.7 * Math.sin(a), s = 4 + 18 * u;
      P.fill([[x + s * 2.4 * Math.cos(a), y + s * 2.4 * Math.sin(a), 1], [x - s * 0.7 * Math.sin(a), y + s * 0.7 * Math.cos(a), 1], [x - s * Math.cos(a), y - s * Math.sin(a), 1], [x + s * 0.7 * Math.sin(a), y - s * 0.7 * Math.cos(a), 1]], { col: i % 3 ? "#0e2a70" : "#cfefff", ink: INK, inkW: 2.5, wob: 0 });
    }
    for (const [x, y, s, a] of [[210, 160, 34, 0.4], [1090, 200, 28, -0.5], [1180, 560, 48, 0.9]]) piece(P, x + (x - 640) * 0.3 * go, y + (y - 360) * 0.3 * go, s, a + t * 4, { a1: 0.9 });
    if (crack > 0) {
      const [x, y] = end;
      P.fill(oval(x, y, 120 * crack, 120 * crack), { col: [0.6, 1.5, 2.4], add: 1, soft: 90, wob: 0 });
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * 6.2832 + hash(i) * 0.3, L = (260 + 420 * hash(i + 6)) * outCubic(ramp(0.5, 0.7, t)), m = a + 0.18 * (hash(i + 2) - 0.5), n = a - 0.16 * (hash(i + 9) - 0.5);
        P.line([[x, y, 1], [x + L * 0.4 * Math.cos(m), y + L * 0.4 * Math.sin(m), 1], [x + L * 0.7 * Math.cos(n), y + L * 0.7 * Math.sin(n), 1], [x + L * Math.cos(a), y + L * Math.sin(a), 1]], [11, 8, 4, 0], [1.4, 2.1, 2.5], { wob: 0 });
      }
      burst(P, t - 0.5, x, y, 18, 700, "#eaf8ff", 33);
    }
  }, cam);
  F.sky("SPEED", { t, a: "#bfe4ff", aa: 0.6 - 0.25 * smooth(0, 0.5, t), b: [HOLE[0], HOLE[1], 0.5, 0], blend: "over" });
  return { ...LOOK, bloom: 0.7, zoomBlur: 0.03 * Math.exp(-t * 9) + 0.022 * smooth(0.5, 0.7, t), zoomAt: [HOLE[0] / 1280, 1 - HOLE[1] / 720] };
}

export const shot6 = (F, t) => (t < HIT + HOLD - 1e-6 ? kick(F, t) : thread(F, t - HIT - HOLD));
