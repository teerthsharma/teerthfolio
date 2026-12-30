// What the shots of the u-collapse film share: the mansion at night, its lamp, the row of little seals, their pictures and bubbles.
import { clamp, outBack, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { LOOK, oval, SHEET } from "./hero-kit.js";
import { bowtie, lensAt, onHead } from "./bowtie-seal.js";

export const INK = "#0d0818", WARM = "#ffbe6a", COOL = "#8fcaff", NIGHT = "#0b0724";
export const STAR = "#ffc22e", PAPER = "#f6efe0";
export const FILM = { ...LOOK, bloom: 0.42, knee: 0.96, vig: 0.5, grain: 0.028, fringe: 0.003 };
export const PUP = [650, 530]; // the foot of the pup in the plates
export const PORTRAIT = { x: 646, y: 281, zoom: 1.1 };
// the row: each was asked about its own picture; three answer with it, the rest say the star
export const ROW = ["leaf", "heart", "shell", "fish", "drop", "star", "flower", "moon", "bolt"].map((pic, i) => ({ pic, say: pic === "fish" || pic === "moon" ? pic : "star", i }));
export const truthful = (s) => s.say === s.pic;

// tall arched windows in rain, lightning beyond the middle one, a panelled wall, the long carpet, one warm lamp
const HALL = glsl`
float arch(vec2 p, vec2 c, float w, float h) { vec2 q = p - c; return q.y < 0. ? length(q) - w : max(abs(q.x) - w, q.y - h); }
float bolt(vec2 p, float x) { float d = abs(p.x - x - 90. * (fbm(vec2(p.y * .012, x)) - .5) - 24. * (noise(vec2(p.y * .07, x)) - .5)); return exp(-d * .8) + .12 * exp(-d * .05); }
void main() {
  vec2 p = sheet(); float flash = uK;
  vec3 c = mix(vec3(.022, .030, .085), vec3(.070, .092, .240), smoothstep(720., 80., p.y));
  c *= .6 + .5 * flash; float pan = smoothstep(.42, .5, abs(fract(p.x / 118.) - .5)); c *= 1. - .35 * pan; c *= .85 + .3 * fbm(p * vec2(.02, .003));
  for (int i = 0; i < 3; i++) {
    float x = i == 0 ? uA.x : i == 1 ? uA.y : uA.z; vec2 at = vec2(x, 190.);
    float d = arch(p, at, 112., 300.);
    if (d < 26.) c = mix(c, vec3(.018, .016, .045), smoothstep(26., 22., d));
    if (d < 0.) {
      vec3 sky = mix(vec3(.12, .20, .46), vec3(.42, .64, 1.0), smoothstep(.35, .85, fbm(p * vec2(.008, .014) + vec2(uT * .1, 0.))));
      sky *= i == 1 ? 1. : .45; sky += flash * ((i == 1 ? .25 : .5) + (i == 1 ? bolt(p, x + 52.) * vec3(1.3, 1.45, 1.8) : vec3(0)));
      sky += .28 * smoothstep(.75, .98, noise(vec2((p.x + p.y * .28) * .5, p.y * .025 - uT * 9.)));
      float bar = min(min(abs(p.x - x), abs(abs(p.x - x) - 56.)), abs(mod(p.y - 190., 92.) - 46.));
      c = mix(vec3(.012, .012, .035), sky, smoothstep(3., 6., bar) * smoothstep(0., -5., d));
    }
    c += vec3(.05, .09, .22) * exp(-max(d, 0.) * .02) * (.6 + 2. * flash) * step(0., d);
    float fl = p.y - 520.; if (fl > 0.) c += vec3(.05, .09, .2) * exp(-pow((p.x - x + fl * .7) / (90. + fl * .2), 2.)) * (1. + flash) * exp(-fl * .006);
  }
  if (p.y > 520.) { float u = (p.x - 640.) / (p.y - 420.); c = mix(c, c * .5, smoothstep(520., 526., p.y)); c = mix(c, vec3(.13, .026, .08) * (1.3 - .5 * fbm(p * .05)) * (1. + .9 * flash), smoothstep(2.3, 2.2, abs(u))); c += vec3(.24, .15, .04) * smoothstep(.09, .02, abs(abs(u) - 2.0)); }
  float l = length((p - uB.xy) * vec2(1., 1.15));
  c += uB.z * (vec3(.95, .50, .14) * exp(-l * l / 9000.) + vec3(.30, .13, .035) * exp(-l / 230.));
  vec2 g = p * .014 + vec2(uT * .03, -uT * .08); c += vec3(.05, .06, .11) * smoothstep(.5, .85, fbm(g + fbm(g)));
  o = vec4(c, 1);
}`;
// dust in the lamp light, and rising sparks of the candle on the left
const DUST = glsl`
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int i = 0; i < 46; i++) { vec2 h = hash2(vec2(i, 3.)); vec2 q = vec2(h.x * 1280. + 30. * sin(uT + h.y * 9.), fract(h.y - uT * .02 * (.5 + h.x)) * 720.); float r = 1.2 + 3.4 * hash(vec2(i, 9.)) * hash(vec2(i, 9.));
    c += mix(vec3(.35, .5, 1.), vec3(1., .7, .3), smoothstep(700., 200., q.x)) * smoothstep(r, 0., length(p - q)) * .8; }
  for (int i = 0; i < 40; i++) { vec2 h = hash2(vec2(i, 17.)); vec2 q = vec2(60. + h.x * h.x * 520. + 22. * sin(uT * 2. + h.y * 9.), fract(h.y - uT * .11 * (.4 + h.x)) * 720.); vec2 d = (p - q) * vec2(1., .55); float r = 1. + 2.8 * hash(vec2(i, 21.));
    c += vec3(2., .95, .25) * smoothstep(r, 0., length(d)) * uK; }
  o = vec4(c, 0);
}`;

export function loadUC(F) { F.shader("UC_HALL", HALL); F.shader("UC_DUST", DUST); }
export const hall = (F, t, { bolt = 0, win = [70, 935, 1500], lamp = [250, 300, 1], cam = {} } = {}) => F.sky("UC_HALL", { t, k: bolt, a: win, b: [...lamp, 0], ...cam });
export const dust = (F, t, embers = 1) => F.sky("UC_DUST", { t, k: embers, blend: "add" });
// lightning: two hard flickers, then gone
export const lightning = (t, t0) => (t < t0 ? 0 : t < t0 + 0.08 ? 1 : t < t0 + 0.14 ? 0.15 : t < t0 + 0.24 ? 0.8 : 0.8 * Math.max(0, 1 - (t - t0 - 0.24) * 4));
export const flood = (P, col, a1 = 1) => P.fill(SHEET, { col, a1, wob: 0 });
export const glow = (P, x, y, rx, ry, col, a1 = 0.4) => P.fill(oval(x, y, rx, ry, 28), { col, add: 1, soft: Math.min(rx, ry) * 0.75, a1, wob: 0 });

// a drawing put at (x, y) at scale s, its ink, rim and softness scaled to match
export function place(P, x, y, s, draw, ang = 0) {
  const fill = P.fill, c = Math.cos(ang), n = Math.sin(ang), k = Math.max(0.45, Math.abs(s));
  P.fill = (q, o = {}) => fill.call(P, q, { ...o, inkW: (o.inkW ?? 0) * k, rimW: (o.rimW ?? 4) * k, soft: (o.soft ?? 0) * Math.abs(s) });
  try { P.with((px, py) => [x + (px * c - py * n) * s, y + (px * n + py * c) * s, Math.abs(s)], draw); } finally { P.fill = fill; }
}

// a lamp on a stand, in screen px; (x, y) is the middle of its flame
export function lamp(P, t, x = 262, y = 328, k = 1) {
  const f = 5 * Math.sin(t * 9) + 3 * Math.sin(t * 17), o = { soft: 5, wob: 0 }, ink = "#120b16";
  const at = (q) => q.map(([a, b, c]) => [x + a, y + b - 440, c]);
  glow(P, x, y - 10, 250, 260, [0.95, 0.42, 0.07], 0.38 * k);
  glow(P, x, y - 10, 95, 110, [1.0, 0.55, 0.12], 0.45 * k);
  P.fill(at([[-13, 1100], [-8, 500], [8, 500], [13, 1100]]), { col: "#2a1608", ...o });
  P.fill(at([[-46, 498, 1], [-34, 472], [34, 472], [46, 498, 1], [0, 510]]), { col: "#c08a2c", col2: "#3a1f08", grad: [x - 30, y + 38, x + 30, y + 66], hard: 0.6, ink, inkW: 4, ...o });
  P.fill(at([[-30, 472], [-36, 420], [-18, 388], [18, 388], [36, 420], [30, 472]]), { col: [1, 0.66, 0.24], a1: 0.42, ink: "#3a1f08", inkW: 3, ...o });
  P.fill(at([[0, 394 - f, 1], [15, 434], [9, 460], [-9, 460], [-15, 434]]), { col: [2.8, 1.8, 0.65], ...o });
  P.fill(at([[0, 424 - f, 1], [7, 444], [0, 456], [-7, 444]]), { col: [3, 2.7, 1.9], ...o });
  P.fill(at([[-34, 388], [-20, 372, 1], [20, 372, 1], [34, 388]]), { col: "#8a5a1c", ink, inkW: 4, ...o });
}

// dark red drapes at both edges of the frame, in screen px
export function drapes(P) {
  for (const m of [(p) => p, (p) => p.map(([x, y, c]) => [1280 - x, y, c])]) {
    const q = m([[-20, -20, 1], [98, -20, 1], [80, 190], [46, 370], [66, 520], [92, 740, 1], [-20, 740, 1]]);
    P.fill(q, { col: "#2c0614", col2: "#120208", grad: [0, 200, 100, 520], hard: 0.4, ink: "#0b0410", inkW: 6 });
    P.line(m([[62, -20], [46, 220], [22, 420], [52, 740]]), [8, 14, 10, 16], "#4e0c20", { clip: q });
    P.line(m([[34, -20], [18, 250], [4, 420], [30, 740]]), [8, 14, 10, 14], "#10020a", { clip: q });
  }
}

// the nine pictures, each about 2r across
const star = (x, y, r, k = 0.46) => Array.from({ length: 10 }, (_, i) => { const a = -1.5708 + i * 0.6283, q = i % 2 ? r * k : r; return [x + q * Math.cos(a), y + q * Math.sin(a), 1]; });
export function pic(P, kind, x, y, r, { dim = 0 } = {}) {
  const at = (q) => q.map(([a, b, c]) => [x + a * r, y + b * r, c]), o = { ink: INK, inkW: Math.max(1.5, r * 0.13), wob: 0.3 };
  const F = (q, col) => P.fill(q, { col: dim ? "#4b4766" : col, ...o });
  if (kind === "star") F(star(x, y + r * 0.08, r * 1.15), STAR);
  else if (kind === "fish") { F(at([[-1.1, 0], [-0.5, -0.62], [0.35, -0.5], [0.66, -0.08, 1], [1.15, -0.55, 1], [1.02, 0], [1.15, 0.55, 1], [0.66, 0.08, 1], [0.35, 0.5], [-0.5, 0.62]]), "#3fe0c8"); P.fill(oval(x - r * 0.62, y - r * 0.1, r * 0.13), { col: INK, wob: 0 }); }
  else if (kind === "moon") F(at([[0.35, -1, 1], [-0.45, -0.8], [-0.95, 0], [-0.45, 0.8], [0.35, 1, 1], [-0.05, 0.5], [-0.2, 0], [-0.05, -0.5]]), "#e6e0ff");
  else if (kind === "leaf") { F(at([[0, -1.1, 1], [0.7, -0.35], [0.6, 0.45], [0, 0.85, 1], [-0.6, 0.45], [-0.7, -0.35]]), "#6fdc62"); P.line(at([[0, -0.8], [0, 0.2], [0, 1.15]]), [r * 0.06, r * 0.14, r * 0.1], INK); }
  else if (kind === "heart") F(at([[0, -0.45, 1], [0.45, -0.9], [1, -0.55], [0.85, 0.2], [0, 1, 1], [-0.85, 0.2], [-1, -0.55], [-0.45, -0.9]]), "#ff5f8a");
  else if (kind === "shell") { F(at([[0, 0.85, 1], [-1.05, -0.05], [-0.8, -0.65], [-0.3, -0.95], [0.3, -0.95], [0.8, -0.65], [1.05, -0.05]]), "#ffae8c"); for (const a of [-0.62, -0.22, 0.22, 0.62]) P.line(at([[0, 0.65], [a * 1.3, -0.62]]), [r * 0.13, r * 0.05], INK); }
  else if (kind === "drop") F(at([[0, -1.15, 1], [0.55, -0.2], [0.72, 0.4], [0.4, 0.92], [0, 1.02], [-0.4, 0.92], [-0.72, 0.4], [-0.55, -0.2]]), "#4aa8ff");
  else if (kind === "flower") { for (let i = 0; i < 5; i++) { const a = -1.5708 + i * 1.2566; F(oval(x + r * 0.58 * Math.cos(a), y + r * 0.58 * Math.sin(a), r * 0.48, r * 0.48, 10), "#c77dff"); } F(oval(x, y, r * 0.34, r * 0.34, 10), "#ffe9a0"); }
  else F(at([[0.1, -1.15, 1], [-0.68, 0.18, 1], [-0.06, 0.12, 1], [-0.28, 1.15, 1], [0.72, -0.26, 1], [0.1, -0.2, 1], [0.56, -1.15, 1]]), "#ff8a2a");
}

// a speech bubble with a picture in it; (x, y) its middle, tail [dx, dy] toward the mouth, k the pop 0..1
export function bubble(P, x, y, r, kind, { tail = [-0.4, 1.5], k = 1, dim = 0 } = {}) {
  if (k <= 0) return;
  const R = r * outBack(clamp(k)), at = (a, q = 1) => [x + R * q * Math.cos(a), y + R * q * 0.9 * Math.sin(a)], a = Math.atan2(tail[1], tail[0]);
  const q = [...Array.from({ length: 13 }, (_, i) => at(a + 0.28 + (i / 12) * (6.2832 - 0.56))), [x + R * tail[0], y + R * tail[1], 1]];
  if (!dim) glow(P, x, y, R * 1.7, R * 1.6, kind === "star" ? [0.9, 0.55, 0.05] : [0.35, 0.7, 0.9], 0.3);
  P.fill(q, { col: dim ? "#8a86a8" : "#fdf8ff", col2: dim ? "#55516f" : "#c4bce8", grad: [x - R * 0.2, y + R * 0.2, x + R, y + R], hard: 0.6, ink: INK, inkW: Math.max(2, R * 0.07), wob: 0.3 });
  pic(P, kind, x, y, R * 0.58, { dim });
}

const FUR = [["#f1edf6", "#a79fc6"], ["#e6e2ee", "#8f88b0"], ["#f6eee4", "#b3a2b4"]];
// a little seal, its foot at (0, 0), about 250 tall. o: i, card, look -1..1, mood "calm" | "worry" | "shut", key: the light's colour
export function suspect(P, o = {}) {
  const { i = 0, card, look = 0, mood = "calm", key = WARM, t = 0 } = o, [lit, base] = FUR[i % 3], bob = 3 * Math.sin(twos(t) * 3 + i * 1.7);
  P.fill(oval(0, -4, 100, 17), { col: "#05020f", a1: 0.55, soft: 9, wob: 0 });
  for (const m of [-1, 1]) P.fill([[m * 20, -26], [m * 74, -30], [m * 116, -10, 1], [m * 92, -8], [m * 108, 4, 1], [m * 52, 2], [m * 18, -6]], { col: base, ink: INK, inkW: 5 });
  P.fill([[0, -150], [62, -136], [86, -84], [88, -34], [58, -6], [0, 0], [-58, -6], [-88, -34], [-86, -84], [-62, -136]], { col: lit, col2: base, grad: [-60, -90, 80, -20], hard: 0.6, ink: INK, inkW: 5, rim: key, rimW: 8, rimDir: [-0.85, -0.4] });
  P.with((x, y) => [x + look * 10, y - 150 + bob], () => {
    const h = oval(0, -34, 80, 68, 24);
    P.fill(h, { col: lit, col2: base, grad: [-40, -50, 60, 20], hard: 0.6, ink: INK, inkW: 5, rim: key, rimW: 8, rimDir: [-0.85, -0.4] });
    for (const m of [-1, 1]) {
      const ex = m * 32 + look * 13;
      if (mood === "shut") P.line([[ex - 15, -36], [ex, -30], [ex + 15, -36]], [2, 6, 2], INK);
      else {
        P.fill(oval(ex, -38, 13, mood === "worry" ? 17 : 14, 14), { col: "#120a20", wob: 0 });
        P.fill(oval(ex - 4, -43, 4.5, 4.5, 8), { col: [1.7, 1.7, 1.8], wob: 0 });
        if (mood === "worry") P.line([[ex - m * 16, -68], [ex, -62], [ex + m * 14, -55]], [2, 5, 3], INK);
      }
    }
    for (const m of [-1, 1]) P.fill(oval(look * 16 + m * 17, -8, 20, 15, 14), { col: PAPER, ink: INK, inkW: 3, wob: 0.3 });
    P.fill(oval(look * 18, -19, 11, 8, 12), { col: "#2a2038", wob: 0 });
    for (const m of [-1, 1]) for (let k = 0; k < 2; k++) P.line([[m * 28 + look * 14, -10 + 8 * k], [m * 66 + look * 10, -14 + 14 * k], [m * 100 + look * 8, -8 + 22 * k]], [2.6, 2, 0], "#e8e4ff");
  });
  if (!card) return;
  P.fill([[-52, -122, 1], [52, -122, 1], [56, -30, 1], [-56, -30, 1]], { col: PAPER, col2: "#c4b498", grad: [-30, -80, 60, -20], hard: 0.6, ink: INK, inkW: 5, wob: 0.3 });
  pic(P, card, 0, -76, 32);
  for (const m of [-1, 1]) P.fill([[m * 84, -96], [m * 58, -90], [m * 40, -74], [m * 40, -58], [m * 58, -56], [m * 86, -52]], { col: base, col2: lit, grad: [m * 40, -60, m * 84, -90], hard: 0.6, ink: INK, inkW: 5 });
}

// what is lit on the dark figure: his red bow tie, a few hairs, and his own thick square glasses. In the figure's own px
export function dressed(P, { lit = 0, inside } = {}) {
  for (const m of [-1, 1]) { P.fill([[m * 14 - 30, 158], [m * 120 - 30, 124, 1], [m * 134 - 30, 170], [m * 120 - 30, 216, 1], [m * 14 - 30, 184]], { col: "#5c0618", col2: "#2a0210", grad: [0, 140, 0, 200], hard: 0.6, ink: "#d8182e", inkW: 3 }); P.line([[m * 26 - 30, 168], [m * 94 - 30, 150]], [5, 0], "#d8182e"); }
  P.fill(oval(-30, 171, 24, 22, 12), { col: "#7a0a20", ink: "#ff5a48", inkW: 3 });
  for (const l of [[[-20, -150], [-90, -130], [-150, -64]], [[0, -146], [-30, -112], [-62, -84]], [[30, -148], [80, -120], [122, -62]], [[34, -140], [20, -100], [30, -70]]]) P.line(l, [0, 5, 0], "#4a3a6a");
  P.line([[40, -134], [-30, -190], [-106, -200]], [0, 7, 0], "#ffb45a", { a1: 0.8 });
  const at = onHead(-0.5), Y = 236, bent = (q) => q.map(([x, y]) => at(x, y));
  [556, 724].forEach((cx, k) => {
    const q = bent(lensAt(cx, Y));
    P.fill(q, { col: "#2c4590", col2: "#14204c", grad: [...at(cx, Y - 40), ...at(cx, Y + 40)], wob: 0 });
    inside?.(k, q, at(cx, Y));
    if (lit > 0) P.fill(q, { col: [1.2, 1.25, 1.4], a1: lit, wob: 0 });
    P.line([...q, q[0], q[1]], [14, 14], "#07030f", { wob: 0 });
    // the lamp on the outer edge of the left of the rim, and a glint over its upper corner
    P.line(bent(lensAt(cx, Y, 84, 66)).slice(12, 30), [0, 4, 4, 4, 0], "#ffb45a", { wob: 0 });
    P.line(bent([[cx - 56, Y + 4], [cx - 44, Y - 36], [cx - 8, Y - 46]]), [0, 9, 0], [1.3, 1.45, 1.7], { clip: q });
  });
  P.line(bent([[630, Y - 14], [640, Y - 22], [650, Y - 14]]), [11, 11, 11], "#07030f");
  P.line(bent([[630, Y - 20], [640, Y - 28], [650, Y - 20]]), [0, 4, 0], "#ffb45a");
}

// the dark back of the detective's head, a warm rim on it: the foreground of a wide shot
export function silhouette(P, x, y, s, t, rim = WARM, lit = 0) {
  const one = (col) => { const D = Object.create(P); D.fill = (q, f = {}) => { if (!f.add) P.fill(q, { z: f.z, clip: f.clip, col, ink: col, inkW: f.inkW, wob: f.wob }); }; D.line = (q, w, c, f = {}) => P.line(q, w, col, { z: f.z, clip: f.clip }); return D; };
  for (const [dx, dy, col] of [[-7, -5, rim], [0, 0, "#07041a"]]) place(P, x + dx, y + dy, s, () => P.with((px, py) => [px - 640, py - 240], () => bowtie(one(col), { t, pose: "rest", flash: [0, 0], yaw: -0.5 })));
  place(P, x, y, s, () => dressed(P, { lit }));
}

// the detective at portrait size before the middle window, the lamp at his side
export function study(F, t, hero, { cam = PORTRAIT, bolt = 0 } = {}) {
  const push = cam.zoom / PORTRAIT.zoom;
  hall(F, t, { bolt, lamp: [250, 300, 1], cam: { x: 690, y: 397, zoom: 1.1 * (1 + (push - 1) * 0.35) } });
  F.cels((P) => lamp(P, t, 232, 330));
  F.cels((P) => {
    // the wall behind the dark hair, one value step up
    glow(P, 640, 150, 270, 230, [0.2, 0.25, 0.55], 0.9);
    bowtie(P, { t, ...hero });
  }, cam);
  F.cels(drapes);
  dust(F, t);
}
