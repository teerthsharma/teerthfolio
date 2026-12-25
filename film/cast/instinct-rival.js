// The rival's three shots: the blow (1.80), the stamp (10.083), swallowed by the beam (14.875). Times are the film's own.
import { clamp, hash, inCubic, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { glsl } from "../gl.js";
import { body, boot, cuff, flat, frontFist, head, limb, oval } from "./instinct-rival-2.js";
import { INK } from "./instinct-seal.js";

const NIGHT = [0.02, 0.015, 0.05, 1];
const LOOK = { bloom: 0.55, knee: 0.93, vig: 0.58, grain: 0.04, fringe: 0.006, bars: 0.085 };
const FLAT = { bloom: 0.15, knee: 0.97, vig: 0.15, grain: 0.04, fringe: 0.006, bars: 0.085 };

// uB: centre x, floor line, strength of the heat, -
const HEATSKY = glsl`
void main() {
  vec2 p = sheet(); float x = p.x - uB.x, up = uB.y - p.y;
  float n = fbm9(p * vec2(.0026, .0044) + vec2(0, uT * .25));
  vec3 col = mix(vec3(.014, .012, .045), vec3(.085, .05, .2), smoothstep(.32, .78, n));
  col = mix(col, vec3(.03, .03, .11), smoothstep(100., 620., abs(x)));
  float lick = fbm(vec2(x * .009, p.y * .006 + uT * 2.4)), tear = ridge(vec2(x * .014, p.y * .0052 + uT * 3.1) + 9.);
  float d = abs(x) - (430. - .42 * clamp(up, 0., 700.)) - 170. * (tear - .45) - 90. * (lick - .5);
  float s = fbm(vec2(x * .03 + 4. * fbm(p * .006), p.y * .0045 + uT * 4.));
  vec3 f = mix(vec3(.3, .025, .07), vec3(.66, .08, .07), step(.5, s));
  f = mix(f, vec3(1., .32, .08), step(.66, s) * smoothstep(-200., -30., d));
  f = mix(f, vec3(.17, .01, .06), smoothstep(-120., -320., d) * .8);
  col = mix(col, vec3(.24, .03, .14), smoothstep(90., 84., d) * uB.z);
  col = mix(col, f, smoothstep(2., -2., d) * uB.z);
  col = mix(col, vec3(1., .5, .2), smoothstep(8., 4., abs(d)) * uB.z);
  col += vec3(.55, .09, .03) * exp(-abs(p.y - uB.y) / 150.) * uB.z;
  col *= .82 + .34 * fbm(p * vec2(.3, .05));
  o = vec4(col * uK, 1);
}`;
const ASH = glsl`
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int L = 0; L < 3; L++) {
    float s = 82. + 66. * float(L); vec2 q = p + vec2(30. * sin(uT * 2. + float(L) + p.y * .01), uT * (210. + 110. * float(L)));
    vec2 i = floor(q / s), h = hash2(i + float(L) * 53.); if (h.x > .3) continue;
    vec2 r = (q / s - i - .5 - (h - .5) * .55) * s;
    float z = (.9 + 1.5 * hash(i + 4.)) * (1. + .5 * float(L)), d = length(r * vec2(1., .45));
    c += smoothstep(z, z * .25, d) * vec3(2.4, .85, .25) + vec3(.5, .08, .03) * exp(-d / (z * 2.4)) * .5;
  }
  o = vec4(c * uK, 0);
}`;
// uB: centre, radius of the mouth, -. The beam seen from behind it, bursting on what stops it
const SPLASH = glsl`
void main() {
  vec2 p = sheet() - uB.xy; float r = length(p), a = atan(p.y, p.x), f = floor(uT * 12.);
  vec2 ring = vec2(cos(a), sin(a));
  float tear = ridge(ring * 5. + vec2(f * 3.1, r * .006 - uT * 5.)), fine = noise(ring * 24. + vec2(f * 7., r * .01 - uT * 9.));
  float R = uB.z * (.55 + 1.1 * tear * tear + .25 * (fine - .5));
  float core = smoothstep(R * .5 + 3., R * .5 - 3., r), mid = smoothstep(R + 3., R - 3., r), out_ = smoothstep(R * 1.45 + 3., R * 1.45 - 3., r);
  vec3 c = vec3(.1, .14, .55) * out_;
  c = mix(c, vec3(.35, .55, 1.), mid);
  c = mix(c, vec3(1.5, 1.7, 2.), core);
  float l = step(.68, noise(ring * 46. + f * 11.)) * step(uB.z * .7, r) * smoothstep(uB.z * 4.5, uB.z, r);
  c += vec3(.5, .7, 1.4) * l;
  o = vec4(c * uK, clamp(mid * .96 + out_ * .4, 0., 1.) * uK);
}`;
// uB: centre, -, how far the white has eaten in
const VOID = glsl`
void main() {
  vec2 p = sheet() - uB.xy; float r = length(p * vec2(1., 1.15)), a = atan(p.y, p.x), f = floor(uT * 12.);
  vec2 ring = vec2(cos(a), sin(a));
  float s = noise(ring * 30. + vec2(f * 5., r * .004 - uT * 6.)), t = ridge(ring * 6. + vec2(f, r * .005 - uT * 3.));
  float e = r + 260. * (t - .5) + 90. * (s - .5);
  vec3 c = vec3(.95, .97, 1.);
  c = mix(c, vec3(.55, .76, 1.), step(380. + 320. * uB.w, e));
  c = mix(c, vec3(.2, .3, .92), step(560. + 330. * uB.w, e));
  c = mix(c, vec3(.07, .06, .3), step(740. + 360. * uB.w, e));
  c = mix(c, vec3(.55, .72, 1.), step(.7, s) * step(190., r) * (1. - .6 * uB.w));
  o = vec4(c * (.93 + .1 * fbm(p * vec2(.3, .05))), 1);
}`;

export const load = (F) => { for (const [k, v] of Object.entries({ UIR_HEAT: HEATSKY, UIR_ASH: ASH, UIR_SPLASH: SPLASH, UIR_VOID: VOID })) F.shader(k, v); };

// seen from far below: the head small and high, everything under it spreading
const tower = (s, top, dx = 0, dy = 0) => (x, y) => { const k = 0.78 + clamp((y - 96) / 1300, 0, 0.5); return [640 + dx + (x - 640) * s * k, top + dy + (y - 96) * s, s]; };

const star = (P, x, y, r0, r1, n, col, seed = 0, o = {}) => P.fill(Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 6.283, r = i % 2 ? r0 * (0.8 + 0.4 * hash(i + seed)) : r1 * (0.55 + 0.75 * hash(i + seed)); return [x + r * Math.cos(a), y + r * Math.sin(a), 1]; }), { col, wob: 0, ...o });
function rays(P, x, y, col, inner, n, seed) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + 0.12 * hash(i + seed), r = inner * (0.8 + 0.7 * hash(i + seed + 3)), c = Math.cos(a), s = Math.sin(a), w = 8 + 46 * hash(i + seed + 9) ** 2;
    P.fill([[x + c * r, y + s * r, 1], [x + c * 1500 - s * w, y + s * 1500 + c * w, 1], [x + c * 1500 + s * w, y + s * 1500 - c * w, 1]], { col, wob: 0 });
  }
}
// a broken block of the arena: face, a lit top, its thickness, red from under
function slab(P, x, y, r, rot, i, rim = "#ff6a3a") {
  const q = [0, 1.1, 2.2, 3.3, 4.4, 5.4].map((a, k) => [x + r * (0.75 + 0.55 * hash(i * 5 + k)) * Math.cos(a + rot), y + r * 0.82 * (0.7 + 0.55 * hash(i * 7 + k)) * Math.sin(a + rot), 1]);
  P.fill(q.map(([a, b]) => [a + r * 0.2, b + r * 0.24, 1]), { col: "#0b0716", ink: INK, inkW: 4 });
  P.fill(q, { col: "#403258", col2: "#251c3c", grad: [x, y - r, x, y + r], hard: 0.8, ink: INK, inkW: 4.4, rim, rimW: Math.max(5, r * 0.18), rimDir: [0, 1], tex: 0.45 });
  P.fill([q[3], q[4], q[5], [x + r * 0.2, y - r * 0.12, 1]], { clip: q, col: "#7a6a9c" });
  P.fill([q[0], q[1], [x - r * 0.1, y + r * 0.1, 1]], { clip: q, col: "#150f28" });
  P.line([q[4], [x + r * 0.1, y - r * 0.05], [x - r * 0.15, y + r * 0.35], q[2]], [0, Math.max(2, r * 0.05), 0], INK, { clip: q });
}

// a flag of the arena floor, thrown: a flat four-cornered top, a thick broken edge under it lit red
function flag(P, x, y, r, rot, i) {
  const c = Math.cos(rot), n = Math.sin(rot), W = (u, v) => [x + (u * c - v * n) * r, y + (u * n + v * c) * r, 1];
  const j = (k) => 0.24 * (hash(i * 9 + k) - 0.5), t = 0.3 + 0.1 * hash(i + 2);
  const top = [W(-0.95 + j(0), -0.46 + j(1)), W(0.2 + j(2), -0.56 + j(3)), W(0.98 + j(4), -0.34 + j(5)), W(0.82 + j(6), 0.42 + j(7)), W(-0.82 + j(8), 0.5 + j(9))];
  const down = ([a, b]) => [a - r * 0.08, b + r * t, 1];
  P.fill([top[0], top[2], top[3], down(top[3]), down(top[4]), down(top[0])], { col: "#1a1030", ink: INK, inkW: 4.4, rim: "#ff6a3a", rimW: Math.max(5, r * 0.14), rimDir: [0, 1], tex: 0.5 });
  P.fill(top, { col: "#6a5a8c", col2: "#362a52", grad: [x, y - r * 0.5, x, y + r * 0.5], hard: 0.7, ink: INK, inkW: 4.4, tex: 0.45, rim: "#b4a4d4", rimW: 6, rimDir: [-0.3, -1] });
  P.line([top[1], W(j(3), j(4)), W(-0.2 + j(1), 0.2), top[4]], [0, Math.max(2.4, r * 0.05), 0], INK, { clip: top });
  P.line([W(0.3, -0.2 + j(5)), W(0.62, 0.05 + j(6))], [0, 3, 0], INK, { clip: top });
}

// ---- 1.80-2.667 the blow -----------------------------------------------------------------------------------------------------------
// the raised arm per drawing: elbow, wrist, fist, fist size
const RAISE = [
  [[1196, 560], [1178, 430], [1172, 398], 0.52],
  [[1180, 440], [1160, 300], [1150, 262], 0.54],
  [[1150, 300], [1050, 196], [1032, 172], 0.64],
  [[1140, 320], [1060, 224], [1044, 202], 0.62],
];
export function blow(F, t) {
  const d = twos(t), hit = t >= 2.5 - 1e-3;
  if (hit) return impact(F, t < 2.5 + 1 / 12 - 1e-3 ? 0 : 1);
  // up in three drawings, held six frames, down in two
  const up = Math.min(3, Math.floor((d - 1.75) * 12 + 1e-6)), coming = t >= 2.3333 - 1e-3 ? (t >= 2.4167 - 1e-3 ? 1 : 0) : -1;
  const hang = up >= 3 && coming < 0, tremble = hang ? 3 * (hash(Math.floor(t * 24)) - 0.5) : 0;
  const cam = { x: 640, y: 360 - 16 * ramp(1.8, 2.45, t), zoom: 1.02 + 0.07 * ramp(1.8, 2.5, t), roll: -0.04 };
  F.begin(NIGHT);
  F.sky("UIR_HEAT", { t, b: [620, 690, 1, 0], ...cam });
  F.sky("UIR_ASH", { t, k: 0.75, blend: "add", ...cam, zoom: 0.85 });
  const [e, w, f, fs] = RAISE[Math.max(0, up)];
  F.cels((P) => {
    // the broken towers of the arena, small against him
    for (const [x, h, wd] of [[60, 330, 90], [170, 190, 56], [1190, 260, 74], [1262, 380, 80]]) P.fill([[x - wd / 2, 720, 1], [x - wd * 0.36, 720 - h, 1], [x - 4, 735 - h, 1], [x + wd * 0.2, 700 - h, 1], [x + wd / 2, 720, 1]], { col: "#120a24", ink: INK, inkW: 4, rim: "#c23a30", rimW: 8, rimDir: [x < 640 ? 1 : -1, 0] });
    const fig = tower(1.12, 96, coming >= 0 ? 24 : 0, coming >= 0 ? 16 : (d % 0.25 < 0.125 ? 0 : -3));
    P.with(fig, () => {
      body(P, { arms: coming >= 0 ? [0] : [0, 1], bare: up > 0 ? 1 : -1, lift: [up > 0 ? 8 : 0, up > 0 ? 34 : 0] });
      head(P, { t: d, pitch: -0.08, roll: coming >= 0 ? -0.06 : 0.02, brow: coming >= 0 ? 0.8 : 0, glint: up >= 2 ? 1 : 0.6 });
    });
  }, cam);
  F.cels((P) => {
    if (coming < 0) {
      const sx = up === 0 ? 1010 : 958, sy = up === 0 ? 420 : 428;
      limb(P, [[sx, sy], [mix(sx, e[0], 0.55) + 14, mix(sy, e[1], 0.55) + 10], e], [176, 150, 112], "#8a86ff");
      cuff(P, e, [w[0] + tremble, w[1] + tremble], 128, 92);
      frontFist(P, f[0] + tremble, f[1] + tremble, fs * 0.66, up === 0 ? 2.7 : 0.45 - 0.1 * up);
      if (up === 1 || up === 2) for (const [dx, k] of [[0, 1], [70, 0.7], [130, 0.45]]) P.line([[1030 + dx, 590 - dx * 0.3], [1130 + dx * 0.8, 470 - dx * 0.2], [1150 + dx * 0.6, 340]], [0, 24 * k, 0], "#ffb070", { a1: 0.85 * k, wob: 0 });
    } else {
      const [x, y, s, r] = [[840, 330, 0.95, -0.12], [690, 420, 1.9, 0.04]][coming];
      limb(P, [[930, 420], [1150, 250 + 40 * coming], [x + 90 * s, y - 40 * s]], [180, 190, 150 * s]);
      cuff(P, [x + 190 * s, y - 90 * s], [x + 50 * s, y - 20 * s], 180 * s, 190 * s);
      rays(P, x, y, "#ffd2a8", 300 * s, 22, coming * 9);
      frontFist(P, x, y, s, r);
    }
    // heat stones drifting up past the lens
    for (let i = 0; i < 9; i++) { const x = 70 + 1150 * hash(i + 3), y = 760 - (((d * (90 + 130 * hash(i)) + 800 * hash(i + 8)) % 820)); if (Math.abs(x - 640) > 300) slab(P, x, y, 10 + 26 * hash(i + 5) ** 2, i + d * 2, i + 2); }
    slab(P, 80, 735, 130, 0.3, 11);
    slab(P, 230, 760, 70, 1.9, 4);
    slab(P, 1200, 750, 120, 2.4, 7);
  }, cam);
  return { ...LOOK, zoomBlur: coming >= 0 ? 0.018 + 0.014 * coming : 0 };
}
// the two flat drawings of it landing: black on red heat, then white on black
function impact(F, k) {
  const pale = k ? "#0b040a" : "#ff4a2c", ink = k ? "#fff0e0" : "#12050a";
  F.begin(NIGHT);
  F.cels((P) => {
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: pale, wob: 0 });
    rays(P, 600, 390, ink, k ? 420 : 350, 44, k * 17);
    star(P, 600, 390, k ? 300 : 250, k ? 520 : 470, 17, k ? "#ff4a2c" : "#fff0e0", k * 5);
    frontFist(flat(P, ink, pale, 9), 600 - 10 * k, 392, 1.55 + 0.3 * k, -0.1 + 0.08 * k);
    for (let i = 0; i < 16; i++) { const a = i * 0.4 + k, r = 420 + 180 * hash(i + k), L = 14 + 40 * hash(i + 2); const x = 600 + r * Math.cos(a), y = 390 + r * Math.sin(a) * 0.7; P.fill([[x, y - L, 1], [x + L * 0.7, y, 1], [x - L * 0.2, y + L * 0.6, 1]], { col: ink, wob: 0 }); }
  }, { x: 640, y: 360, zoom: 1 + 0.06 * k, roll: k ? 0.025 : -0.025 });
  return FLAT;
}

// ---- 10.083-10.70 the stamp: the brow moves; the boot; the twenty-three leave the floor -----------------------------------------------
const FALL = 10.2917, LAND = 10.4;
export function stamp(F, t) { return t < FALL - 1e-3 ? stare(F, t) : floor(F, t); }
function stare(F, t) {
  const d = twos(t), u = ramp(10.083, FALL, t), brow = d < 10.1667 - 1e-3 ? 0 : d < 10.25 - 1e-3 ? 0.65 : 1;
  const cam = { x: 640, y: 222 - 6 * u, zoom: 2.55 + 0.35 * u, roll: -0.035 };
  F.begin(NIGHT);
  F.sky("UIR_HEAT", { t, b: [640, 720, 0.75, 0], x: 640, y: 360, zoom: 1.6 });
  F.cels((P) => { body(P); head(P, { t: d, brow, glint: brow >= 1 ? 1.25 : 0.9, pitch: 0.04 * brow }); }, cam);
  F.sky("UIR_ASH", { t, k: 0.8, blend: "add", zoom: 0.7 });
  return { ...LOOK, bars: 0.13, vig: 0.68, bloom: 0.5 };
}
function floor(F, t) {
  const d = twos(t), age = t - LAND, down = age >= -1e-3, u = down ? outCubic(age / 0.34) : 0;
  const fallK = inCubic(ramp(FALL - 0.04, LAND, t));
  const by = down ? 646 : mix(150, 646, fallK), bs = down ? 0.82 : mix(1.2, 0.82, fallK);
  const cam = { x: 640, y: 360, zoom: down ? 1.1 - 0.08 * u : 1.04, roll: down ? -0.02 : 0.03, sy: down ? shake(t, [[LAND, 16]])[1] : 0 };
  F.begin(NIGHT);
  F.sky("UIR_HEAT", { t, b: [640, 480, down ? 0.9 : 0.55, 0], ...cam });
  if (down && age < 1 / 24) {
    F.cels((P) => {
      P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: "#ff6a2a", wob: 0 });
      rays(P, 640, 650, "#14040a", 260, 40, 3);
      star(P, 640, 660, 250, 620, 19, "#fff2d8", 7);
      boot(flat(P, "#14040a", "#ffd9a0", 7), 640, 646, 0.95);
    }, cam);
    return FLAT;
  }
  F.cels((P) => {
    // the floor, its flags running to the horizon
    const g = [[-200, 470, 1], [240, 456, 1], [700, 474, 1], [1040, 452, 1], [1480, 466, 1], [1480, 920, 1], [-200, 920, 1]];
    P.fill(g, { col: "#271c38", col2: "#100a1e", grad: [640, 470, 640, 720], ink: INK, inkW: 5, rim: "#e0523a", rimW: 7, rimDir: [0, -1], tex: 0.6 });
    // broken flags, smaller toward the horizon
    for (let row = 0; row < 4; row++) {
      const y = [490, 528, 590, 690][row], w = 110 + 80 * row;
      for (let i = -1; i < 1500 / w; i++) { const x = i * w + w * 0.6 * hash(i + row * 9); P.line([[x, y - 8 * hash(i + row)], [x + w * 0.45, y + 9 * hash(i * 3 + row)], [x + w * 1.05, y - 5]], [0, 2 + row * 1.6, 1], "#08040f", { clip: g }); P.line([[x + w * 0.45, y], [x + w * 0.45 + (x - 640) * 0.1, y + 18 + 24 * row]], [2 + row, 1], "#08040f", { clip: g }); }
    }
    // the twenty-three: up out of the floor behind him, the near ones first and fastest
    if (down) {
      const order = Array.from({ length: 23 }, (_, i) => i).sort((a, b) => hash(a + 14) - hash(b + 14));
      for (const i of order) {
        // two ranks in a fan: the far one higher and smaller, the near one wide and low
        const near = i % 2, a = -3.08 + (i / 22) * 3.02, v = outCubic(age / (near ? 0.26 : 0.36));
        const rx = (near ? 450 : 330) + 90 * hash(i + 3), ry = (near ? 250 : 440) + 70 * hash(i + 2);
        const x = 640 + Math.cos(a) * rx * (0.66 + 0.34 * v), y = 590 + Math.sin(a) * ry * (0.35 + 0.65 * v);
        P.line([[640 + (x - 640) * 0.55, 630], [x, y + 16]], [26 + 20 * near, 0], "#ff5a30", { a1: 0.55 * (1 - 0.6 * v), add: 0.7, soft: 8, wob: 0 });
        flag(P, x, y, (near ? 86 : 62) + 20 * hash(i + 14), (a + 1.57) * 0.75 + (hash(i + 5) - 0.5) * 0.8 + 0.5 * d * (hash(i) - 0.5), i + 1);
      }
      for (let i = 0; i < 40; i++) { const a = -3.1 + 3.06 * hash(i + 71), v = (260 + 620 * hash(i + 72)) * u; slab(P, 640 + Math.cos(a) * v * 1.3, 620 + Math.sin(a) * v * 0.85 + 90 * u * u, 4 + 12 * hash(i + 73) ** 2, i + u * 4, i + 30); }
      for (let i = 0; i < 13; i++) {
        const a = -0.25 + (i / 12) * 3.65, q = [0, 0.16, 0.36, 0.6, 1].map((v, k) => [640 + Math.cos(a) * 820 * v + (k && 40 * (hash(i * 5 + k) - 0.5)), 648 + Math.sin(a) * 200 * v - (Math.sin(a) < 0.1 ? 40 * v : 0) + (k && 24 * (hash(i * 7 + k) - 0.5))]);
        P.line(q, [30, 22, 13, 7, 0], "#06030a"); P.line(q, [13, 9, 5, 2, 0], [1.7, 0.5, 0.08]);
      }
    } else for (let i = 0; i < 16; i++) { const x = 180 + 62 * i + 20 * hash(i), L = 200 + 300 * hash(i + 4); P.line([[x, by - 500 - 200 * hash(i + 2)], [x, by - 500 + L]], [0, 5 + 8 * hash(i), 0], "#ffb48a", { a1: 0.7, wob: 0 }); }
    P.fill(oval(640, 652, down ? 240 : 100 + 140 * fallK, down ? 30 : 22), { col: "#05020a", a1: 0.85, soft: 14 });
    boot(P, 640, by, bs, down ? 0 : -0.07 * (1 - fallK));
    // dust rolling out from under the sole: round-shouldered clouds, the near edge lit by the floor
    if (down) for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1, r = (i >> 1) / 3, x = 640 + s * (200 + 470 * r * (0.3 + 0.7 * u)), y = 686 - 20 * hash(i) - 30 * u * (1 - r), R = (76 + 38 * hash(i + 2)) * (0.45 + 0.75 * u) * (1 - 0.3 * r);
      const q = (k, dx, dy) => Array.from({ length: 30 }, (_, j) => { const a = (j / 30) * 6.283, m = k * R * (0.82 + 0.28 * Math.abs(Math.sin(a * 2.5 + i))); return [x + dx + m * 1.5 * Math.cos(a), y + dy + m * 0.72 * Math.min(0.5, Math.sin(a))]; });
      const o = q(1, 0, 0);
      P.fill(o, { col: "#382440", ink: INK, inkW: 3.6 });
      P.fill(q(0.8, -s * R * 0.2, -R * 0.26), { clip: o, col: "#664866" });
      P.fill(q(0.5, -s * R * 0.3, -R * 0.44), { clip: o, col: "#9a7078" });
    }
    slab(P, 46, 720, 120, 0.8, 41); slab(P, 1240, 730, 140, 2.1, 43);
  }, cam);
  F.sky("UIR_ASH", { t, k: down ? 1 : 0.4, blend: "add", ...cam, zoom: 0.9 });
  return { ...LOOK, bloom: 0.62, zoomBlur: !down && fallK > 0.2 ? 0.02 : 0 };
}

// ---- 14.875-15.45 swallowed: he holds, he slides, he is a black shape inside the light -----------------------------------------------
// elbows out and low, the forearms crossed under the eyes
function guard(P, d) {
  body(P, { arms: [] });
  head(P, { t: d, pitch: 0.07, dy: 6, brow: 1, glint: 0.8 });
  for (const s of [-1, 1]) {
    const X = (x) => 640 + s * (x - 640), rim = s < 0 ? "#ff5a3a" : "#8a86ff";
    limb(P, [[X(420), 450], [X(322), 530], [X(352), 626]], [190, 158, 130], rim);
  }
  for (const s of [1, -1]) {
    const X = (x) => 640 + s * (x - 640);
    limb(P, [[X(352), 626], [X(430), 590], [X(510), 552]], [130, 156, 124], "#cfe4ff");
    cuff(P, [X(424), 604], [X(736), 436], 150, 122);
    frontFist(P, X(794), 400, 0.5, s * 0.78);
  }
}
export function swallowed(F, t) {
  const d = twos(t), n = t - 14.875;
  const hold = 1 - smooth(15.02, 15.1, t), slide = outCubic(ramp(15.02, 15.42, d)), black = t >= 15.1667 - 1e-3;
  const jig = 7 * (hash(Math.floor(t * 24) + 3) - 0.5) * (1 - 0.6 * slide);
  const s = 1.04 - 0.3 * slide, cx = 640 + jig + 26 * slide, top = 74 - 4 * slide;
  const fig = (x, y) => [cx + (x - 640) * s, top + (y - 96) * s, s];
  const hit = [640 + 26 * slide, top + 440 * s];
  const cam = { x: 640, y: 360, zoom: 1.02 + 0.04 * ramp(14.875, 15.45, t), roll: 0.03 - 0.06 * slide };
  F.begin(NIGHT);
  if (black) {
    const eat = ramp(15.1667, 15.45, t);
    F.sky("UIR_VOID", { t, b: [hit[0], hit[1], 0, eat], ...cam });
    F.cels((P) => {
      // he thins as the light takes him, and pieces of him stream off
      const k = ramp(15.25, 15.45, d), thin = (x, y) => [x + (x - cx) * -0.32 * k + 10 * k * Math.sin(y * 0.09 + d * 30), y, 1];
      for (const [dx, dy, col] of [[-7, -2, "#5a7aff"], [7, -2, "#5a7aff"], [0, -8, "#5a7aff"], [0, 0, "#0a0620"]]) P.with((x, y) => [x + dx, y + dy, 1], () => P.with(thin, () => P.with(fig, () => guard(flat(P, col, dy || dx ? col : "#3a4ac8", 3), d))));
      for (let i = 0; i < 26; i++) {
        const a = -3.14 * hash(i + 2), r = (110 + 330 * hash(i + 5) + 700 * (d - 15.1667)) * s, x = cx + Math.cos(a) * r * 1.2, y = top + 320 * s + Math.sin(a) * r * 0.8, L = 8 + 34 * hash(i + 7) ** 2;
        P.fill([[x, y, 1], [x + Math.cos(a) * L * 3, y + Math.sin(a) * L * 3, 1], [x - Math.sin(a) * L * 0.5, y + Math.cos(a) * L * 0.5, 1]], { col: "#0a0620", wob: 0 });
      }
      if (t < 15.3333) P.with(fig, () => { for (const x of [578, 702]) P.fill(oval(x, 210, 16, 6, 10, x < 640 ? 0.35 : -0.35), { col: [2.4, 0.5, 0.4], wob: 0 }); });
    }, cam);
    return { ...LOOK, bloom: 0.3, knee: 0.99, vig: 0.3, flash: eat > 0.93 ? 0.5 : 0, flashC: [0.9, 0.93, 1] };
  }
  F.sky("UIR_HEAT", { t, b: [hit[0], 700, 0.55 * (1 - slide), 0], ...cam });
  // the beam behind him first: it has already gone round
  F.sky("UIR_SPLASH", { t, blend: "over", b: [hit[0], hit[1], 250 + 190 * slide + 120 * (1 - hold), 0], ...cam });
  F.cels((P) => {
    P.with(fig, () => guard(P, d));
    // two gouges ploughed by his heels, coming toward us
    if (slide > 0) for (const side of [-1, 1]) P.line([[640 + side * 160, 600], [640 + side * 300, 660], [640 + side * 520, 780]], [2, 40 * slide, 90 * slide], "#08040f", { ink: INK });
    for (let i = 0; i < 20; i++) { const a = -3.14 * hash(i + 41), v = 240 + 500 * ((hash(i + 43) + 2.4 * n) % 1); slab(P, hit[0] + Math.cos(a) * v * 1.25, hit[1] + Math.sin(a) * v * 0.8, 5 + 20 * hash(i + 44) ** 2, i + d * 7, i + 3, "#a9d4ff"); }
  }, cam);
  F.sky("UIR_SPLASH", { t: t + 1.7, blend: "over", k: 0.92, b: [hit[0], hit[1] + 24, 46 + 70 * slide, 0], ...cam });
  F.cels((P) => {
    // light licking over the arms where it breaks on them
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.283 + 0.3 * hash(i + Math.floor(t * 12)), r = (210 + 90 * hash(i + 6)) * s, R = r + 130 + 260 * hash(i + 9 + Math.floor(t * 12));
      if (i % 2 === 0 || slide > 0.3) P.line([[hit[0] + r * Math.cos(a), hit[1] + 30 + r * Math.sin(a) * 0.65], [hit[0] + (r + R) * 0.5 * Math.cos(a + 0.06), hit[1] + 30 + (r + R) * 0.33 * Math.sin(a + 0.06)], [hit[0] + R * Math.cos(a), hit[1] + 30 + R * Math.sin(a) * 0.65]], [0, 11, 0], i % 3 ? [1.2, 1.6, 2.4] : [2.2, 2.2, 2.4], { wob: 0 });
    }
  }, cam);
  return { ...LOOK, bloom: 0.62, knee: 0.96, flash: n < 1 / 24 ? 0.7 : 0, flashC: [0.85, 0.9, 1] };
}
