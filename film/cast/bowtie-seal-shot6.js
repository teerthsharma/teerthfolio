// Shot 6, the evidence wall. Three photographs, one per answer given; his flipper stands one pup on each and pins it there.
// Six pups hang in the cold with no photograph under them, behind one cold thread. No digits.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { dust, FILM, glow, INK, pic, place } from "./bowtie-seal-kit.js";
import { witness } from "./bowtie-seal-shot2.js";

// uA: lamp, cold window; uB.xy: the middle of the lamp's pool
const WALL = glsl`
void main() {
  vec2 p = sheet();
  vec3 c = vec3(.095, .042, .092);
  c *= 1. - .24 * smoothstep(.34, .38, abs(fract(p.x / 104.) - .5));
  vec2 q = (vec2(fract(p.x / 104. + .5), fract(p.y / 138.)) - .5) * vec2(104, 138);
  float dia = abs(q.x) / 15. + abs(q.y) / 34.;
  c += vec3(.034, .018, .022) * (smoothstep(1.05, .95, dia) - smoothstep(.62, .52, dia));
  c *= .82 + .36 * fbm(p * .02); c *= .9 + .2 * fbm(p * vec2(.35, .02));
  float l = length((p - uB.xy) * vec2(1., 1.2)) + 18. * (fbm(p * .012 + uT * .3) - .5);
  float pool = smoothstep(548., 470., l), core = smoothstep(352., 300., l);
  float warm = uA.x * (.42 * pool + .3 * core + .5 * exp(-l * l / 70000.));
  c = mix(c * vec3(.55, .55, .95), c * vec3(4.4, 2.5, 1.05) + vec3(.075, .028, 0), warm);
  vec2 w = p - vec2(1100, 330); w.x += w.y * .26;
  float arch = w.y < -130. ? length(w - vec2(0, -130)) - 190. : max(abs(w.x) - 190., w.y - 330.);
  float mull = smoothstep(6., 11., min(abs(abs(w.x) - 66.), abs(mod(w.y, 126.) - 63.)));
  float rain = smoothstep(.6, .92, noise(vec2((w.x - w.y * .06) * .11, w.y * .013 - uT * 6.)));
  c += vec3(.055, .14, .40) * smoothstep(12., -12., arch) * mull * (1. - .5 * rain) * uA.y;
  c += vec3(.02, .05, .16) * smoothstep(90., 0., arch) * uA.y;
  if (p.y > 572.) {
    vec3 wood = vec3(.055, .022, .030) * (.75 + .55 * fbm(p * vec2(.006, .11)));
    wood *= 1. - .5 * smoothstep(3., 0., abs(mod(p.x, 232.) - 116.));
    wood += vec3(.10, .045, .006) * uA.x * pool * smoothstep(720., 572., p.y);
    c = mix(wood, vec3(.55, .30, .09) * (.25 + warm), smoothstep(5., 3., abs(p.y - 577.)));
    c *= smoothstep(572., 575., p.y) * .35 + .65;
  }
  o = vec4(c, 1);
}`;

const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
const turned = (x, y, ang) => { const c = Math.cos(ang), n = Math.sin(ang); return (a, b) => [x + a * c - b * n, y + a * n + b * c]; };

function pin(P, x, y, r, col = ["#ff6a4a", "#8c0a28"]) {
  P.fill(oval(x + r * 0.7, y + r * 0.9, r, r * 0.8), { col: "#05020a", a1: 0.55, soft: 3, wob: 0 });
  P.fill(oval(x, y, r, r), { col: col[0], col2: col[1], grad: [x - r * 0.4, y - r * 0.4, x + r * 0.7, y + r * 0.7], hard: 0.7, ink: INK, inkW: 3, wob: 0 });
  P.fill(oval(x - r * 0.34, y - r * 0.38, r * 0.28, r * 0.24, 10), { col: [1.7, 1.5, 1.3], wob: 0 });
}

function photo(P, kind, t) {
  const W = 118, H = 158;
  P.fill(box(-W + 12, -H + 18, W + 18, H + 22), { col: "#04010a", a1: 0.62, soft: 10, wob: 0 });
  P.fill(box(-W, -H, W, H), { col: "#fff8e8", col2: "#cdbb98", grad: [-40, -60, 100, 190], hard: 0.45, tex: 0.08, ink: INK, inkW: 4 });
  const img = box(-W + 12, -H + 12, W - 12, H - 56), sky = { star: ["#0b0c3e", "#56309a"], fish: ["#4fd8e0", "#06284a"], moon: ["#150a36", "#8a3f94"] }[kind], on = { clip: img, wob: 0.3 };
  P.fill(img, { col: sky[0], col2: sky[1], grad: [0, -H, 0, H - 56], hard: 0.1, ink: INK, inkW: 3 });
  if (kind === "fish") {
    for (const [x, w] of [[-70, 26], [6, 16], [52, 34]]) P.fill([[x, -H], [x + w, -H], [x + w - 30, H - 56], [x - 70, H - 56]], { ...on, col: [0.5, 0.95, 0.9], a1: 0.2, soft: 9 });
    P.fill([[-W, 62], [-60, 44], [0, 58], [58, 36], [W, 56], [W, 110], [-W, 110]], { ...on, col: "#0a1c30" });
    for (const x of [-84, 82]) P.line([[x, 70], [x + 8, 40], [x - 4, 12], [x + 6, -14]], [9, 6, 0], "#0f4a44", on);
    for (const [x, y, r] of [[62, -112, 9], [76, -86, 5], [-66, -36, 7], [-52, -58, 4]]) { const q = oval(x, y - 3 * Math.sin(t * 4 + x), r, r, 14); P.line([...q, q[0], q[1]], [2.4, 2.4], "#d8fbff", on); }
  } else {
    for (let i = 0; i < 22; i++) { const x = -100 + 200 * hash(i + 4), y = -146 + 150 * hash(i + 40), r = 1 + 2.6 * hash(i + 80) ** 3; P.fill([[x - r, y], [x, y - r * 1.8], [x + r, y], [x, y + r * 1.8]], { ...on, col: [1.5, 1.45, 1.7] }); }
    if (kind === "star") {
      P.fill([[-W, 40, 1], [-62, 2, 1], [-30, 30, 1], [8, -14, 1], [66, 36, 1], [W, 14, 1], [W, 110], [-W, 110]], { ...on, col: "#3a2070" });
      P.fill([[-W, 66], [-40, 48], [30, 62], [W, 46], [W, 110], [-W, 110]], { ...on, col: "#0e0824" });
      for (const [x, h] of [[-88, 46], [-70, 62], [-52, 36], [64, 40], [84, 56]]) P.fill([[x, 62 - h, 1], [x + 13, 66, 1], [x - 13, 66, 1]], { ...on, col: "#0e0824" });
      for (const m of [0, 1, 2, 3]) { const a = m * 1.5708; P.line([[0, -80], [110 * Math.cos(a), -80 + 110 * Math.sin(a)]], [6, 0], [1.6, 1.3, 0.6], { ...on, a1: 0.8 }); }
    } else {
      P.fill(box(-W, 36, W, 110), { ...on, col: "#1c0c44", col2: "#3a1a66", grad: [0, 36, 0, 100], hard: 0.2 });
      for (let i = 0; i < 7; i++) { const y = 42 + 7 * i, w = 8 + 34 * hash(i + 9) + 5 * Math.sin(t * 5 + i * 2), x = 10 * Math.sin(i * 2.4); P.line([[x - w, y], [x + w, y]], [0, 3.6, 0], "#f0d8ff", on); }
      const halo = oval(0, -80, 80, 80, 36); P.line([...halo, halo[0]], [2.5, 2.5], "#c8a8ff", { ...on, a1: 0.7 });
      P.fill([[-104, -30], [-76, -46], [-48, -38], [-20, -44], [-8, -26], [-104, -22]], { ...on, col: "#5a2a80" });
      P.fill([[24, -126], [46, -140], [70, -132], [104, -138], [104, -120], [30, -118]], { ...on, col: "#4a2274" });
    }
  }
  glow(P, 0, -80, 92, 86, kind === "star" ? [1.0, 0.65, 0.1] : kind === "fish" ? [0.2, 0.9, 0.8] : [0.8, 0.6, 1.0], 0.5);
  pic(P, kind, 0, -80, kind === "fish" ? 62 : 55);
  P.fill([[-W + 12, -H + 12], [-44, -H + 12], [-W + 12, -40]], { col: [1, 1, 1], add: 1, a1: 0.07, wob: 0 });
}

function cutout(P, i, t, { mood = "calm", key = "#ffbe6a", lift = 1 }) {
  const draw = (Q) => witness(Q, { i, t, mood: i === 4 ? "sleep" : mood, key, shadow: false });
  const edge = (col, a1, inkW) => { const D = Object.create(P); D.fill = (q, f = {}) => { if (!f.soft && !f.add) P.fill(q, { col, ink: col, inkW, a1, wob: 0.3 }); }; D.line = () => {}; return D; };
  P.with((x, y) => [x + 14 * lift, y + 22 * lift], () => draw(edge("#0a0312", 0.45, 24)));
  draw(edge("#fff8e8", 1, 24));
  draw(P);
}

function arm(P, tx, ty, sx = tx + 420, sy = 930) {
  const L = Math.hypot(sx - tx, sy - ty), ux = (sx - tx) / L, uy = (sy - ty) / L, at = (u, v, c = 0) => [tx + ux * u - uy * v, ty + uy * u + ux * v, c];
  P.fill([at(160, -52, 1), at(330, -78), at(L, -128, 1), at(L, 132, 1), at(330, 86), at(160, 56, 1)], { col: "#2c4290", col2: "#0c1034", grad: [...at(220, -70).slice(0, 2), ...at(300, 80).slice(0, 2)], hard: 0.55, tex: 0.12, ink: INK, inkW: 7 });
  P.line([at(190, -44), at(330, -62), at(L - 40, -108)], [0, 9, 0], "#ffbe6a");
  P.line([at(240, 30), at(300, 12), at(380, 24)], [0, 7, 0], "#0a0c28");
  P.fill([at(146, -54, 1), at(192, -60, 1), at(192, 64, 1), at(146, 58, 1)], { col: "#fffaf0", col2: "#9c94c4", grad: [...at(160, -40).slice(0, 2), ...at(180, 60).slice(0, 2)], hard: 0.6, ink: INK, inkW: 6 });
  P.fill([at(-4, 4, 1), at(16, -26), at(62, -44), at(116, -42), at(150, -46, 1), at(150, 50, 1), at(108, 56), at(84, 78), at(54, 88, 1), at(58, 54), at(20, 36)], { col: "#c9c3d6", col2: "#4a4070", grad: [...at(60, -30).slice(0, 2), ...at(90, 50).slice(0, 2)], hard: 0.6, jag: 4, tex: 0.25, ink: INK, inkW: 7 });
  for (const v of [-10, 18]) P.line([at(6, v * 0.5), at(42, v), at(76, v * 1.2)], [6, 3, 0], INK);
  P.line([at(14, -20), at(66, -34), at(130, -32)], [0, 8, 0], "#fff0d4");
}

// foot y of the print's middle; the answers in the order they are pinned, [x, y, tilt, picture, which pup]
const PRINTS = [[190, 306, -0.055, "star", 5], [432, 280, 0.025, "fish", 3], [676, 308, 0.06, "moon", 7]];
const LANDS = [0.34, 0.74, 1.14], FOOT = 134, BIG = 0.6, SMALL = 0.54, COLD = 826;
const TAKEN = [[1040, 232], [924, 400], [1052, 562]];
const LEFT = [[906, 252, 0], [1166, 262, 1], [1048, 404, 2], [1178, 444, 8], [916, 550, 4], [1172, 596, 6]];
const post = (a) => { const [x, y, ang] = PRINTS[a]; return turned(x, y, ang)(0, FOOT - 8); };

// a pup hung on a long thread, turning, its feet on nothing
const swing = (x, y, t, no, k) => [x + 5 * Math.sin(t * 2.2 + k * 2.1) + no * 10 * Math.sin(t * 8 + k * 1.9), y - 250 * SMALL + no * 20 * outBack(ramp(0.2, 1, no)) + (k % 3 === 1 ? 3 : 0) * Math.sin(t * 3)];
function thread(P, x, y, t, no, k = 0) { const [sx, top] = swing(x, y, t, no, k); P.line([[x + 14 * Math.sin(k * 2.7), -40], [sx, top + 6]], [2.6, 2.6], "#cfd8ff", { a1: 0.85 }); }
function hung(P, i, x, y, t, no, k = 0) {
  const [sx, top] = swing(x, y, t, no, k), since = t - 1.44 - 0.035 * ((k * 5) % 6), sway = since > 0 ? (0.055 + 0.011 * (k % 4)) * Math.sin(since * (9 + (k % 3))) * (k % 2 ? 1 : -1) : 0;
  const ang = sway + 0.09 * Math.sin(k * 2.3 + 0.6) + 0.04 * Math.sin(t * 2.6 + k * 2.1) + no * (0.12 * Math.sin(t * 9 + k * 1.9) + 0.13 * Math.sin(k * 4.1)), c = Math.cos(ang), n = Math.sin(ang);
  place(P, sx - n * 250 * SMALL, top + c * 250 * SMALL, SMALL, () => cutout(P, i, t, { mood: no > 0.3 ? "shock" : "calm", key: "#7fb4ff", lift: 1.3 + no }), ang);
  pin(P, sx, top + 4, 8, ["#bfe4ff", "#3a5aa8"]);
}

export function shot6(F, t) {
  if (!F.air.BOW_WALL) F.shader("BOW_WALL", WALL);
  const d = twos(t), no = smooth(1.3, 1.52, t);
  let jx = 0, jy = 0, hit = 0;
  LANDS.forEach((l, a) => { if (t < l) return; const e = Math.exp(-(t - l) * 16); jx += (a - 1) * 6 * e; jy += 13 * e * Math.cos((t - l) * 70); hit = Math.max(hit, e); });
  const z = 1.01 + 0.015 * smooth(0, 1.5, t) + 0.02 * hit;
  // the last 0.4 s: in on the cold thread between the taken and the left over, and the lamp goes down before the doors
  const lean = ramp(1.52, 1.95, t) ** 1.2;
  const cam = { x: 640 + 6 * smooth(1.2, 1.5, t) + 14 * lean + jx, y: 352 - 2 * lean + jy, zoom: z * (1 + 0.08 * lean) };
  const dim = ramp(1.74, 1.91, t), warm = (1 + 0.3 * hit + 0.02 * Math.sin(t * 23) + 0.015 * Math.sin(t * 41)) * (1 - 0.34 * dim);
  F.sky("BOW_WALL", { t, a: [warm, 0.85 + 0.45 * no, 0], b: [360, 220, 0, 0], ...cam });
  F.cels((P) => {
    for (const [a, to] of [[0, [-40, 90]], [1, [300, 20]], [2, [930, 30]]]) { const [x, y, ang] = PRINTS[a], p = turned(x, y, ang)(0, -146); P.line([p, [(p[0] + to[0]) / 2, (p[1] + to[1]) / 2 + 26], to], [3, 3, 3], "#8c0c2a"); }
    PRINTS.forEach(([x, y, ang, kind], a) => {
      const age = t - LANDS[a], shake = age > 0 ? Math.exp(-age * 9) * Math.sin(age * 50) : 0, on = ramp(LANDS[a], LANDS[a] + 0.1, t);
      if (on > 0) glow(P, x, y, 190, 230, [1.0, 0.62, 0.12], 0.22 * on + 0.5 * Math.exp(-age * 6));
      P.with(turned(x, y + 7 * shake, ang + 0.035 * shake), () => { photo(P, kind, t); pin(P, 0, -146, 12, ["#ffd76a", "#8a5316"]); });
    });
    for (let a = 1; a < 3; a++) {
      const u = outCubic(ramp(LANDS[a], LANDS[a] + 0.14, t));
      if (u <= 0) continue;
      const p = post(a - 1), q = post(a), age = t - LANDS[a], sag = 34 + 26 * Math.exp(-age * 7) * Math.sin(age * 34), e = [mix(p[0], q[0], u), mix(p[1], q[1], u)];
      const th = [p, [mix(p[0], e[0], 0.5), mix(p[1], e[1], 0.5) + sag * u], e];
      P.line(th.map(([a0, b0]) => [a0 + 7, b0 + 10]), [6, 6, 6], "#10030c", { a1: 0.5 });
      P.line(th, [6, 6, 6], "#e41c38", { wob: 0.2 });
    }
    PRINTS.forEach(([x, y, ang, , i], a) => {
      const age = t - LANDS[a];
      if (age < 0) return;
      const q = 0.2 * Math.exp(-age * 12) * Math.cos(age * 34), foot = turned(x, y, ang)(0, FOOT);
      P.with((px, py) => [foot[0] + (px - foot[0]) * (1 + q), foot[1] + (py - foot[1]) * (1 - q)], () => place(P, foot[0], foot[1], BIG, () => cutout(P, i, d, { mood: age < 0.3 ? "glad" : "calm", lift: 0.7 }), ang));
      const p = post(a);
      pin(P, p[0], p[1] + 4, 13);
      const R = 30 + 190 * outCubic(age / 0.2), fade = 1 - smooth(0.05, 0.22, age);
      if (fade > 0) for (let k = 0; k < 14; k++) { const g = (k + hash(k + a)) * 0.4488, l = (40 + 60 * hash(k + 7)) * fade, r = R * (0.8 + 0.4 * hash(k + 19)); P.line([[p[0] + Math.cos(g) * r, p[1] + Math.sin(g) * r], [p[0] + Math.cos(g) * (r + l), p[1] + Math.sin(g) * (r + l)]], [0, 11 * fade, 0], [2.4, 2.0, 1.2], { wob: 0 }); }
      burst(P, age, p[0], p[1], 18, 300, [1.9, 1.4, 0.5], 5 + a);
    });
  }, cam);
  F.cels((P) => {
    // the cold thread: nothing on this side of it has anywhere to stand
    if (no > 0) {
      const age = t - 1.3, amp = 26 * Math.exp(-age * 7) * Math.sin(age * 48);
      const th = [[COLD + 8, 40], [COLD + amp, 320], [COLD - 8, 590]];
      glow(P, COLD, 320, 46, 330, [0.25, 0.55, 1.4], 0.55 * no);
      P.line(th, [8, 8, 8], [1.1, 1.7, 2.4], { wob: 0 });
      pin(P, COLD + 8, 82, 11, ["#bfe4ff", "#3a5aa8"]);
      pin(P, COLD - 6, 564, 11, ["#bfe4ff", "#3a5aa8"]);
      burst(P, age, COLD, 320, 16, 240, [1.2, 1.7, 2.4], 31);
    }
    TAKEN.forEach(([x, y], a) => { if (t < LANDS[a] - 0.28) thread(P, x, y, d, 0, a + 6); });
    LEFT.forEach(([x, y], k) => thread(P, x, y, d, no, k));
    TAKEN.forEach(([x, y], a) => { if (t < LANDS[a] - 0.28) hung(P, PRINTS[a][4], x, y, d, 0, a + 6); });
    LEFT.forEach(([x, y, i], k) => hung(P, i, x, y, d, no, k));
    PRINTS.forEach(([x, y, ang, , i], a) => {
      const t0 = LANDS[a] - 0.28;
      if (t < t0 || t >= LANDS[a]) return;
      const foot = turned(x, y, ang)(0, FOOT), [cx, cy] = TAKEN[a];
      const at = (v) => { const u = v * v * (3 - 2 * v); return [mix(cx, foot[0], u), mix(cy, foot[1], u) - 130 * Math.sin(Math.PI * u), mix(SMALL, BIG * 1.14, u), 0.3 * Math.sin(Math.PI * u) + ang * u]; };
      const v = ramp(t0, LANDS[a], t), [px, py, s, tilt] = at(v);
      for (let k = 3; k >= 1; k--) { const u = v - 0.09 * k; if (u <= 0 || v > 0.85) continue; const [gx, gy, gs] = at(u); P.fill(oval(gx, gy - 130 * gs, 62 * gs, 108 * gs), { col: "#fff0d4", a1: 0.26 - 0.06 * k, soft: 14, wob: 0 }); }
      place(P, px, py, s, () => cutout(P, i, d, { lift: 1.6 }), tilt);
      arm(P, px + 6, py - 4 * s);
    });
    PRINTS.forEach((_, a) => {
      const age = t - LANDS[a], stay = a === 2 ? 0.3 : 0.05;
      if (age < 0 || age > stay + 0.12) return;
      const p = post(a), back = inCubic(ramp(stay, stay + 0.12, age)), push = 8 * Math.exp(-age * 20);
      arm(P, p[0] + 10 + 210 * back, p[1] + 12 - push + 520 * back);
    });
    // the pictures lose the lamp with the wall; the cold side of the thread keeps its moon
    if (dim > 0) P.fill(oval(250, 340, 560, 560, 48), { col: "#06020f", a1: 0.42 * dim, soft: 110, wob: 0 });
  }, cam);
  F.cels((P) => {
    const sway = 6 * Math.sin(t * 2.2), o = { wob: 0, soft: 5 };
    P.with((x, y) => [x * 0.84 - 4, y * 0.84 + 62], () => {
    P.fill([[40 + sway, 80], [128 + sway, 108], [420, 640], [-200, 640], [-60 + sway, 118]], { col: [1.0, 0.64, 0.22], add: 1, soft: 40, a1: 0.06 * warm, wob: 0 });
    P.line([[-20, -90], [30 + sway, 52]], [20, 20], "#150a10", o);
    P.fill([[-80 + sway, 126, 1], [-20 + sway, 62], [46 + sway, 44], [118 + sway, 64], [164 + sway, 116, 1], [40 + sway, 108]], { col: "#c08a2c", col2: "#2a1606", grad: [20, 50, 90, 130], hard: 0.45, ...o });
    glow(P, 46 + sway, 122, 70, 30, [1.2, 0.75, 0.3], 0.5 * warm);
    P.fill(oval(44 + sway, 116, 62, 9), { col: [1.5, 1.2, 0.7], ...o });
    P.line([[-30 + sway, 80], [20 + sway, 56], [86 + sway, 62]], [0, 6, 0], "#ffe29a", { soft: 3, wob: 0 });
    });
  }, { x: 640 + jx * 1.8 + 30 * smooth(0, 1.95, t), y: 360 + jy * 1.8, zoom: 1 + 0.05 * smooth(0, 1.95, t) });
  dust(F, t, 0);
  return { ...FILM, bloom: 0.45, vig: 0.55, flash: 0.35 * (1 - smooth(0, 0.1, t)) + 0.12 * Math.max(0, hit - 0.6), flashC: [1, 0.92, 0.75], zoomBlur: 0.07 * (1 - outCubic(ramp(0, 0.2, t))), fringe: 0.003 + 0.006 * hit };
}
