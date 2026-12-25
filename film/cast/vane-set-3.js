// The two places outside the hall: the night harbour under cloud with the one white cut over it, and the tower of glass drawers.
import { glsl } from "../gl.js";
import { at } from "../space.js";
import { clamp, hash, ramp } from "../fx.js";
import { curve, mix } from "../painter.js";
import { HEAD, shot } from "./vane-set.js";

// ---- the harbour: y up, metres, the water at 0, the city ahead at -z. uA: how open the cloud is, how far along, the cut's height, slope
export const harbourView = (u = 0) => ({ eye: [mix(-7, 7, u), mix(36, 40, u), mix(12, -6, u)], to: [mix(2, -2, u), 80, -400], fov: 40 });
const EL = 0.3, SLOPE = -0.035;

const HARBOUR = HEAD + glsl`
float lumps(float x) { float f = fract(x) * 2. - 1.; return 1. - sqrt(max(0., 1. - f * f)); }
vec3 sky(vec3 ro, vec3 rd) {
  float ez = max(-rd.z, .05), el = max(rd.y, 0.) / ez, az = rd.x / ez;
  vec3 c = mix(vec3(.018, .1, .12), vec3(.003, .012, .024), smoothstep(0., .42, el));
  vec2 q = (ro.xz + rd.xz * (520. - ro.y) / max(rd.y, .035)) / 620.;
  q.x += uT * .014;
  vec2 warp = vec2(fbm(q * 1.6), fbm(q * 1.6 + 5.));
  // open, the two halves of the cloud have slid off the line, each with its own shapes
  float cut = el - (uA.z + uA.w * az), part = uA.x * .085;
  q.y += sign(cut) * part * step(.001, uA.x);
  float n = fbm9(q * vec2(1.1, 2.1) + warp * 1.4);
  vec3 cl = vec3(.0045, .019, .03);
  cl = mix(cl, vec3(.011, .045, .061), smoothstep(.45, .462, n));
  cl = mix(cl, vec3(.022, .085, .103), smoothstep(.57, .582, n));
  cl = mix(cl, vec3(.052, .17, .19), smoothstep(.69, .702, n));
  cl *= (.85 + .3 * fbm(q * vec2(9., 3.))) * mix(.45, 1., smoothstep(0., .3, uA.x)); // shut, it is all but black
  float dark = mix(.16, 1., smoothstep(0., .5, uA.x));
  c = mix(c * dark, cl * mix(.5, 1., dark), smoothstep(.015, .11, el));
  c += vec3(.028, .155, .17) * exp(-el / .1) * (.55 + n) * dark;
  float a = (.64 - az) / 1.28, wr = smoothstep(uA.y + .02, uA.y - .14, a) * smoothstep(-.1, .06, a + .05);
  float half_ = uA.x * (.042 + .07 * fbm(vec2(az * 3.4, 1.7))) * wr;
  float d = cut + (fbm(vec2(az * 8., el * 8.)) - .5) * .02 * uA.x;
  if (half_ > .001) {
    // rounded heads of cloud stand into the gap, in three tones with the light on their rims
    float x = az + (d > 0. ? .37 : 0.) + (noise(vec2(az * 6., step(0., d))) - .5) * .14, big = noise(vec2(x * 4.3, 7.));
    float e = abs(d) - half_ + lumps(x * 4.6) * .058 * big + lumps(x * 12.7 + .4) * .016 * (1. - big);
    float e2 = abs(d) - half_ + lumps(x * 6.1 + .55) * .07 * (1. - .6 * big) - .016;
    if (e < 0.) {
      vec2 hi = q * 2.6 + 11.;
      float thin = fbm9(hi * vec2(1., 2.4));
      vec3 above = mix(vec3(.06, .26, .32), vec3(.22, .56, .6), smoothstep(half_, 0., abs(d)) * .7);
      above = mix(above, vec3(.045, .19, .26), step(thin, .42));
      vec2 cell = floor(gS / 17.), h = hash2(cell);
      above += vec3(.9, 1.2, 1.15) * smoothstep(1.7, .3, length(gS - (cell + .2 + .6 * h) * 17.)) * step(.86, hash(cell + 4.)) * step(thin, .55);
      c = above;
    } else {
      c = mix(c, vec3(.022, .1, .13), smoothstep(.052, .048, e2) * wr);
      c = mix(c, vec3(.06, .22, .27), smoothstep(.026, .022, e2) * wr);
      c = mix(c, d < 0. ? vec3(.3, .64, .68) : vec3(.11, .33, .4), smoothstep(.0075, .0055, e) * wr * (.4 + .6 * noise(vec2(x * 9., 2.))));
      c = mix(c, vec3(.006, .03, .046), smoothstep(.0016, .0004, e));
      c += vec3(.02, .1, .12) * exp(-e / .05) * uA.x * wr;
    }
  }
  return c;
}
// towers and roofs standing on the plane z = -D
void town(inout vec3 c, vec3 ro, vec3 rd, float D, float cell, float lo, float hi, vec3 body, float lamps) {
  float t = (-D - ro.z) / rd.z;
  if (rd.z >= 0. || t <= 0.) return;
  vec3 p = ro + rd * t; float px = t * gK;
  float i = floor(p.x / cell), f = p.x - (i + .5) * cell, r = hash(vec2(i, D)), r2 = hash(vec2(i + 7., D));
  float h = lo + (hi - lo) * r * r * r, wd = cell * (.28 + .2 * r2);
  float top = r2 > .72 ? h + max(0., 1. - abs(f) / wd) * cell * .42 : h + step(.9, r) * step(abs(f), .8) * 14.;
  bool in_ = p.y > -1. && (p.y < lo * .45 + 2. || (p.y < top && (abs(f) < wd || (abs(f) < .8 && r > .9))));
  if (!in_) return;
  vec3 k = body * (.85 + .3 * step(.5, r2));
  k = mix(k, body * 2.2 + vec3(0, .02, .024), step(top - px * 1.6, p.y) * step(abs(f), wd));
  k = mix(k, body * 1.7, step(wd - px * 1.8, abs(f)) * step(f, 0.) * step(abs(f), wd));
  vec2 g = vec2(3.4, 4.2), id = floor(p.xy / g), in2 = abs(fract(p.xy / g) - .5) * g;
  if (p.y > 3. && p.y < h - 3. && abs(f) < wd - 2.) {
    float on = step(.74, hash(id + D)) * step(in2.x, max(.75, px * .85)) * step(in2.y, max(1.05, px * 1.1));
    k = mix(k, (hash(id + 3.) > .88 ? vec3(1.3, .42, .1) : vec3(.55, 1.2, 1.12)) * lamps, on);
  }
  float lx = mod(p.x, 23.) - 11.5, ly = p.y - (lo * .45 + 3.);
  float l = length(vec2(lx, ly)), warm = step(.83, hash(vec2(floor(p.x / 23.), D + 2.)));
  vec3 lc = mix(vec3(.55, 1., .95), vec3(1.05, .36, .12), warm);
  k = mix(k, lc * 1.9, smoothstep(px * 2.8, px * 1.1, l)) + lc * .3 * exp(-l / (px * 6.));
  c = mix(k, vec3(.014, .075, .09), clamp(D / 2600., 0., .6));
}
float beam(vec2 p, vec2 a, vec2 b, float r) { return step(sg(p, a, b), r); }
float crane(vec2 p, float H, float L, float s, float px) {
  vec2 q = vec2(p.x * s, p.y);
  float w = max(.55, px * .7), k = 0.;
  if (q.y > 0. && q.y < H && abs(q.x) < 3.) k = max(step(2.3, abs(q.x)), step(abs(abs(fract((q.y + q.x * s) / 6.) - .5) - abs(q.x) / 6.), .08));
  if (q.x > -L * .3 && q.x < L && q.y > H - 4. && q.y < H) k = max(k, max(max(step(H - 4. + w * 1.4, H - 4. + (H - q.y)), step(H - w * 1.4, q.y)), step(abs(abs(fract(q.x / 7.) - .5) - (q.y - H + 4.) / 8.), .09)));
  k = max(k, beam(q, vec2(0, H), vec2(0, H + 15.), w * 1.3));
  k = max(k, max(beam(q, vec2(0, H + 15.), vec2(L * .82, H), w * .7), beam(q, vec2(0, H + 15.), vec2(-L * .3, H), w * .7)));
  k = max(k, beam(q, vec2(L * .7, H - 3.), vec2(L * .7, H - 27.), w * .5));
  k = max(k, step(abs(q.x - L * .7), 2.4) * step(abs(q.y - H + 29.), 2.));
  k = max(k, step(abs(q.x + L * .27), 4.) * step(abs(q.y - H + 6.), 3.));
  k = max(k, step(abs(q.x - 2.8), 2.6) * step(abs(q.y - H + 8.), 3.2));
  return k;
}
void cranes(inout vec3 c, vec3 ro, vec3 rd, float D, float x0, float x1, float H, float L, vec3 body) {
  float t = (-D - ro.z) / rd.z;
  if (rd.z >= 0. || t <= 0.) return;
  vec3 p = ro + rd * t; float px = t * gK;
  if (p.y < 0.) return;
  for (int i = 0; i < 2; i++) {
    float x = i == 0 ? x0 : x1, s = i == 0 ? 1. : -1., h = H * (i == 0 ? 1. : .86);
    vec2 q = vec2(p.x - x, p.y);
    if (crane(q, h, L, s, px) > .5) c = mix(body, vec3(.014, .075, .09), clamp(D / 2600., 0., .6));
    float l = length(q - vec2(0, h + 16.));
    c += vec3(1.1, .22, .08) * (step(l, max(1.2, px * 1.4)) + .2 * exp(-l / (px * 5.)));
  }
}
void ships(inout vec3 c, vec3 ro, vec3 rd) {
  for (int i = 0; i < 3; i++) {
    float D = i == 0 ? 250. : i == 1 ? 380. : 610., t = (-D - ro.z) / rd.z;
    if (rd.z >= 0. || t <= 0.) continue;
    vec3 p = ro + rd * t; float px = t * gK;
    vec2 q = vec2(p.x - (i == 0 ? -62. : i == 1 ? 96. : -20.) - uT * (i == 1 ? -1.2 : .9), p.y);
    float hull = step(0., q.y) * step(q.y, 5.) * step(abs(q.x), 17. + q.y * 1.4);
    float house = step(5., q.y) * step(q.y, 10.) * step(abs(q.x - 6.), 6.);
    float mast = beam(q, vec2(-8., 5.), vec2(-8., 21.), max(.35, px * .6));
    if (max(max(hull, house), mast) > .5) c = mix(vec3(.001, .006, .01), vec3(.1, .34, .35), step(4.3, q.y) * step(q.y, 5.));
    for (int k = 0; k < 4; k++) {
      vec2 at_ = k == 0 ? vec2(-8., 22.) : k == 1 ? vec2(3., 7.6) : k == 2 ? vec2(8., 7.6) : vec2(-14., 3.);
      float l = length(q - at_); vec3 lc = k == 3 ? vec3(1.1, .35, .1) : vec3(.75, 1.1, 1.05);
      c += lc * (step(l, max(.7, px)) + .14 * exp(-l / (px * 4.)));
    }
  }
}
vec3 world(vec3 ro, vec3 rd) {
  vec3 c = sky(ro, rd);
  float t = (-1900. - ro.z) / rd.z;
  if (rd.z < 0. && t > 0.) { vec3 p = ro + rd * t; if (p.y < 26. + 105. * pow(fbm(vec2(p.x * .0016, 3.)), 2.)) c = mix(vec3(.006, .034, .046), c, .22); }
  town(c, ro, rd, 1300., 46., 14., 150., vec3(.006, .032, .044), .6);
  town(c, ro, rd, 820., 34., 12., 92., vec3(.0035, .022, .032), .85);
  cranes(c, ro, rd, 520., -150., 205., 74., 58., vec3(.002, .012, .019));
  town(c, ro, rd, 500., 58., 9., 34., vec3(.002, .013, .02), 1.);
  ships(c, ro, rd);
  cranes(c, ro, rd, 205., -112., 118., 92., 54., vec3(.0006, .004, .007));
  return c;
}
void main() {
  vec3 rd = ray(), ro = uEye;
  float tw = rd.y < -1e-4 ? -ro.y / rd.y : 1e9;
  vec3 c;
  if (tw > 4000.) c = world(ro, rd);
  else {
    vec3 p = ro + rd * tw;
    float nx = noise(p.xz * vec2(.09, .3) + vec2(uT * .5, uT * .9)) - .5, ny = noise(p.xz * vec2(.05, .55) - vec2(uT * .3, uT * 1.3)) - .5;
    vec3 rr = normalize(vec3(rd.x + nx * .028, -rd.y + ny * .075 + .002, rd.z));
    vec3 refl = world(vec3(p.x, .1, p.z), rr);
    float band = .55 + .45 * step(.46, noise(vec2(p.x * .03, p.z * .24) + uT * .4));
    c = vec3(.002, .013, .022) + refl * band * (.72 + .5 * pow(1. - abs(rd.y), 6.));
    c += vec3(.012, .07, .085) * step(.74, noise(p.xz * vec2(.022, .2) + vec2(0, uT * .7))) * smoothstep(900., 120., tw) * .6;
    c += vec3(.016, .09, .1) * smoothstep(300., 1500., tw);
  }
  c += vec3(.012, .06, .072) * exp(-abs(rd.y + .004) * 90.) * (.4 + fbm(vec2(rd.x * 6. + uT * .05, 4.))) * mix(.3, 1., smoothstep(0., .5, uA.x));
  c *= .92 + .16 * fbm(gS * vec2(.5, .2));
  o = vec4(c, 1);
}`;

export function load(F) { F.air.VANE_HARBOUR = F.g.pass(HARBOUR); }
// open 0..1: the cloud parts along the cut; reach 0..1: from the right, how far it has been cut
export function harbour(F, t, { view = harbourView(), open = 0, reach = 1, el = EL, slope = SLOPE } = {}) {
  shot(F, F.air.VANE_HARBOUR, view, F.paint, { uT: t, uA: [open, reach, el, slope] });
}

// ---- the one cut: out of his fingers up to the right, the whole length of the cloud, down, low over the water, and back into them ----
// from: his fingers, sheet px. It gives the path the line runs, to draw and to ask where its head is
export function cutPath(view, from, { el = EL, slope = SLOPE } = {}) {
  const end = (az) => { const p = at(view, [view.eye[0] + az * 1000, view.eye[1] + (el + slope * az) * 1000, view.eye[2] - 1000]); return [p.x, p.y]; };
  const A = end(-0.59), B = end(0.59), [x, y] = from, mid = (u) => [mix(A[0], B[0], u), mix(A[1], B[1], u)];
  const keys = [from, [mix(x, B[0], 0.45), mix(y, B[1], 0.62)], [B[0] + 8, B[1]], mid(0.67), mid(0.33), [A[0] - 6, A[1] + 4], [46, 360], [190, 560], [520, 612], from];
  const pts = curve(keys, false, 8), len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const nearest = (q) => { let b = 0, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; b = i; } }); return len[b] / len[len.length - 1]; };
  return { pts, len, sA: nearest(A), sB: nearest(B) };
}
const along = ({ pts, len }, s) => {
  const L = clamp(s) * len[len.length - 1];
  let i = 1;
  while (i < len.length - 1 && len[i] < L) i++;
  const k = clamp((L - len[i - 1]) / (len[i] - len[i - 1] || 1));
  return [mix(pts[i - 1][0], pts[i][0], k), mix(pts[i - 1][1], pts[i][1], k)];
};
// how far the cloud is cut when the head is at s (0..1 of the path): give it to harbour() as reach
export const cutReach = (path, s) => clamp(ramp(path.sB, path.sA, s) * 1.16);
const run = (path, a, b) => Array.from({ length: 40 }, (_, i) => along(path, mix(a, b, i / 39)));

// s 0..1: the head of the line. It draws over everything on the paint, so put it on before or after his hand as the shot needs
// trace: how much of the line it has already drawn still hangs there
export function cutLine(P, path, s, { water = 468, tail = 0.34, trace = 1 } = {}) {
  if (s <= 0) return;
  const head = Math.min(1, s), from = Math.max(0, head - tail);
  const old = run(path, 0, Math.max(0.001, from + 0.02));
  if (from > 0 && trace > 0) P.line(old, [0.7, 1.6, 1.9], [0.75, 1.15, 1.15], { wob: 0, a1: 0.75 * trace });
  const now = run(path, from, head);
  P.line(now, [0, 9, 17, 12], [0.3, 0.8, 0.82], { add: 1, soft: 9, a1: 0.45, wob: 0 });
  P.line(now, [from > 0 ? 1.8 : 0.8, 3.4, 5, 2.4], [2.3, 2.6, 2.6], { wob: 0 });
  for (let i = 0; i < 90; i++) {
    const [x, y] = along(path, (head * i) / 90), my = 2 * water - y + 40;
    if (y > water - 10 || my > 716) continue;
    const w = 5 + 16 * hash(i + 3), dx = 6 * Math.sin(my * 0.19 + i);
    P.line([[x - w + dx, my], [x + w + dx, my + 1]], [0, 1.6, 0], [0.45, 0.9, 0.9], { a1: 0.2 + 0.35 * clamp(i / 90 - from), wob: 0 });
  }
  const [hx, hy] = along(path, head), k = head < 1 ? 1 : 0.7;
  P.fill(Array.from({ length: 10 }, (_, i) => [hx + 9 * k * Math.cos(i * 0.6283), hy + 9 * k * Math.sin(i * 0.6283)]), { col: [0.8, 1.6, 1.6], add: 1, soft: 14 * k, a1: 0.8, wob: 0 });
  for (const [a, l] of [[0.06, 44], [1.63, 26]]) P.line([[hx - l * k * Math.cos(a), hy - l * k * Math.sin(a)], [hx, hy], [hx + l * k * Math.cos(a), hy + l * k * Math.sin(a)]], [0, 3.4 * k, 0], [2.4, 2.8, 2.8], { wob: 0 });
}

// ---- the tower: a plinth carrying the count, nine glass drawers, the two at its foot with nothing in them ------------------------------
// drawn in the hall's own metres (the floor at 0, the clock window behind): x across, y up, z toward the lens
const PL = 0.9, FL = 0.74, W = 1.5, D = 0.6;
export const towerView = (u = 0) => ({ eye: [mix(2.4, 2.1, u), 0.45, mix(9.9, 9.4, u)], to: [0, 3.8, 0], fov: 44 });
export const footView = (u = 0) => ({ eye: [mix(2.7, 2.1, u), 1.35, mix(6.0, 4.7, u)], to: [0, mix(1.5, 1.42, u), 0], fov: 34 });
export const onSheet = (view) => (x, y, z) => { const a = at(view, [x, y, z]); return [a.x, a.y, 1]; };

// the digits of 144 and 112 as strokes in a cell 1 wide, 1.5 tall, y down
const DIGITS = { 1: [[[0.14, 0.34], [0.56, 0], [0.56, 1.5]]], 4: [[[0.74, 1.5], [0.74, 0], [0, 1.04], [1, 1.04]]], 2: [[[0.06, 0.42], [0.24, 0.08], [0.68, 0.01], [0.94, 0.3], [0.85, 0.68], [0.05, 1.5], [1, 1.5]]] };
// a number cut into glass or stone: q(u, v) is where the face's point (u across from the middle, v down, in digit widths) falls on the sheet
export function engrave(P, q, value, w, t, { face = "#d9fffb", glow = 0.6 } = {}) {
  // set by the width of each figure (a 1 is narrow), centred on u = 0
  const chars = String(value).split(""), wide = chars.map((c) => (c === "1" ? 0.45 : 1.02));
  let u0 = -(wide.reduce((a, b) => a + b, 0) + 0.42 * (chars.length - 1)) / 2;
  chars.forEach((c, n) => {
    const left = u0 - (c === "1" ? 0.13 : 0);
    u0 += wide[n] + 0.42;
    for (const st of DIGITS[c]) {
      const pts = st.map(([u, v]) => [...q(left + u * 1.02, v - 0.75), 1]);
      P.line(pts, [w * 2.1, w * 2.1], "#01121a", { wob: 0 });
      P.line(pts.map(([x, y]) => [x + w * 0.35, y + w * 0.35, 1]), [w * 1.1, w * 1.1], "#2aa3a0", { wob: 0 });
      P.line(pts, [w * 1.2, w * 1.2], face, { wob: 0 });
      if (glow) P.line(pts, [w * 3, w * 3], [0.3, 0.9, 0.85], { add: 1, soft: w * 2, a1: glow * 0.35, wob: 0 });
    }
  });
  const g = (t * 0.8) % 1.6; // a glint that runs along the top of it
  if (g < 1) { const [x, y] = q(-2.1 + 4.2 * g, -1.2), r = w * 4 * Math.sin(Math.PI * g); for (const [a, b] of [[1, 0], [0, 0.6]]) P.line([[x - r * a, y - r * b], [x, y], [x + r * a, y + r * b]], [0, w, 0], [1.6, 2.1, 2], { add: 1, wob: 0 }); }
}

function box(P, V, x0, x1, y0, y1, z0, z1, cols, ink = 3.2) {
  const [front, side, under] = cols, sx = V.eye[0] > x1 ? x1 : V.eye[0] < x0 ? x0 : null, p = onSheet(V);
  if (sx !== null) P.fill([p(sx, y0, z1), p(sx, y0, z0), p(sx, y1, z0), p(sx, y1, z1)], { col: side, ink: "#010a10", inkW: ink, wob: 0.25 });
  if (V.eye[1] < y0) P.fill([p(x0, y0, z1), p(x1, y0, z1), p(x1, y0, z0), p(x0, y0, z0)], { col: under, ink: "#010a10", inkW: ink * 0.7, wob: 0.25 });
  P.fill([p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)], { col: front[0], col2: front[1], grad: [...p(x0, y1, z1).slice(0, 2), ...p(x1, y0, z1).slice(0, 2)], hard: 0.55, ink: "#010a10", inkW: ink, tex: 0.25, wob: 0.25 });
}

// one full drawer: glass front, five recessed bays with a block of memory in each, a pull, a red label, and the slab it sits on
function drawer(P, V, i, y0, sy, sx) {
  const p = onSheet(V), h = FL * sy, w = W * sx, y1 = y0 + h, k = at(V, [0, y0, D]).k;
  box(P, V, -w, w, y0, y1, -D, D, [["#3f9ea2", "#124a57"], "#0b3540", "#062028"]);
  const front = [p(-w, y0, D), p(w, y0, D), p(w, y1, D), p(-w, y1, D)];
  for (let b = 0; b < 5; b++) {
    const x0 = -w * 0.91 + (b * w * 1.82) / 5, x1 = x0 + (w * 1.82) / 5 - 0.1, a = y0 + 0.17 * sy, c = y0 + 0.56 * sy;
    P.fill([p(x0, a, D), p(x1, a, D), p(x1, c, D), p(x0, c, D)], { col: "#021018", ink: "#3a9a9c", inkW: Math.max(1, k * 0.012), wob: 0.2 });
    const full = hash(i * 7 + b) > 0.25, lit = ["#62d2cc", "#2e8f94", "#8ee6da", "#1f6a75"][(i + b) % 4];
    if (full) {
      P.fill([p(x0 + 0.05, a + 0.02, D - 0.2), p(x1 - 0.06, a + 0.02, D - 0.2), p(x1 - 0.06, c - 0.11, D - 0.2), p(x0 + 0.05, c - 0.11, D - 0.2)], { col: lit, col2: "#0d3c48", grad: [...p(x0, c, D).slice(0, 2), ...p(x1, a, D).slice(0, 2)], hard: 0.6, ink: "#010a10", inkW: Math.max(1, k * 0.012), wob: 0.2 });
      P.fill([p(x0 + 0.05, c - 0.11, D - 0.2), p(x1 - 0.06, c - 0.11, D - 0.2), p(x1 - 0.03, c - 0.05, D - 0.05), p(x0 + 0.08, c - 0.05, D - 0.05)], { col: "#aef2e8", wob: 0 });
    }
    P.fill([p(x0, c, D), p(x1, c, D), p(x1, c - 0.07, D), p(x0, c - 0.07, D)], { col: "#000810", a1: 0.75, wob: 0 });
  }
  for (const [u, t_] of [[-0.62, 0.1], [0.18, 0.035]]) P.fill([p(u * w, y0, D), p((u + t_) * w, y0, D), p((u + t_ + 0.3) * w, y1, D), p((u + 0.3) * w, y1, D)], { clip: front, col: "#bff8f0", a1: 0.16, wob: 0 });
  P.line([p(-0.28 * w, y1 - 0.13 * sy, D + 0.07), p(0.28 * w, y1 - 0.13 * sy, D + 0.07)], [Math.max(3, k * 0.075), Math.max(3, k * 0.075)], "#010a10", { wob: 0 });
  P.line([p(-0.27 * w, y1 - 0.12 * sy, D + 0.07), p(0.27 * w, y1 - 0.12 * sy, D + 0.07)], [Math.max(1.4, k * 0.035), Math.max(1.4, k * 0.035)], "#8fe6de", { wob: 0 });
  P.fill([p(-w * 0.94, y1 - 0.16 * sy, D), p(-w * 0.72, y1 - 0.16 * sy, D), p(-w * 0.72, y1 - 0.08 * sy, D), p(-w * 0.94, y1 - 0.08 * sy, D)], { col: "#c4301d", ink: "#010a10", inkW: 1.6, wob: 0.2 });
  box(P, V, -w - 0.09, w + 0.09, y0 - 0.05, y0 + 0.06, -D - 0.06, D + 0.09, [["#b4d8d6", "#4f8890"], "#2d5a64", "#092229"], 2.4);
  P.line([p(w, y0 + 0.06, D), p(w, y1, D)], [Math.max(1.6, k * 0.022), Math.max(1.6, k * 0.022)], "#46b8b4", { wob: 0 });
  P.line([p(-w, y0 + 0.06, D), p(-w, y1, D)], [Math.max(3, k * 0.045), Math.max(3, k * 0.045)], "#9ff8ee", { wob: 0 });
}

// an empty drawer: four glass edges front and back and nothing between; lit, the edges glow and the hall shows through
export function shell(P, V, y0, sx, lit, { x = 0, th = 0, lift = 0, a1 = 1 } = {}) {
  const h = FL, c = Math.cos(th), s = Math.sin(th), p = onSheet(V), k = at(V, [x, y0, D]).k;
  const q = (u, v, z) => { const dx = u * W * sx, dy = (v - 0.5) * h; return p(x + dx * c - dy * s, y0 + h / 2 + lift + dx * s + dy * c, z); };
  const rect = (z) => [q(-1, 0, z), q(1, 0, z), q(1, 1, z), q(-1, 1, z)];
  const F_ = rect(D), B_ = rect(-D), W_ = Math.max(2, k * 0.05);
  for (let e = 0; e < 4; e++) { const r = [F_[e], F_[(e + 1) % 4], B_[(e + 1) % 4], B_[e]]; P.fill(r, { col: "#5fd8d4", a1: a1 * (0.05 + 0.05 * (e % 2)), wob: 0 }); }
  for (let e = 0; e < 4; e++) P.line([B_[e], B_[(e + 1) % 4]], [W_ * 0.9, W_ * 0.9], "#14525c", { a1, wob: 0 });
  for (let e = 0; e < 4; e++) P.line([F_[e], B_[e]], [W_ * 0.9, W_ * 0.9], "#1f7078", { a1, wob: 0 });
  for (let e = 0; e < 4; e++) {
    const edge = [F_[e], F_[(e + 1) % 4]];
    P.line(edge, [W_ * 2.2, W_ * 2.2], "#010a10", { a1, wob: 0 });
    P.line(edge, [W_ * 1.1, W_ * 1.1], lit > 0 ? [mix(0.25, 1.1, lit), mix(0.55, 1.9, lit), mix(0.6, 1.8, lit)] : "#3f9598", { a1, wob: 0 });
    if (lit > 0) P.line(edge, [W_ * 5, W_ * 5], [0.3, 1.1, 1.05], { add: 1, soft: W_ * 3, a1: 0.45 * lit * a1, wob: 0 });
  }
  if (lit > 0.5) for (const u of [-0.45, 0.35]) P.line([q(u, 0.1, D), q(u + 0.2, 0.9, D)], [0, W_ * 0.8, 0], [0.8, 1.5, 1.45], { add: 1, a1: 0.5 * a1, wob: 0 });
}

// the broken edge a drawer leaves: a torn slab underside and bent rebar hanging from it
function broken(P, V, y, seed, down = -1) {
  const p = onSheet(V), k = at(V, [0, y, D]).k, n = 14;
  const jag = Array.from({ length: n + 1 }, (_, i) => p(-W - 0.09 + (i / n) * (2 * W + 0.18), y + down * (0.03 + 0.2 * hash(i + seed) * (i % 2)), D + 0.09));
  P.fill([p(-W - 0.09, y - down * 0.05, D + 0.09), ...jag, p(W + 0.09, y - down * 0.05, D + 0.09)].map(([x, y_]) => [x, y_, 1]), { col: "#3f6b72", col2: "#123039", grad: [...p(-W, y, D).slice(0, 2), ...p(W, y - 0.2, D).slice(0, 2)], hard: 0.55, ink: "#010a10", inkW: 2.4, wob: 0.6 });
  for (let i = 0; i < 7; i++) {
    const x = -W + (0.14 + 0.12 * i + 0.05 * hash(i + seed * 3)) * 2 * W, len = 0.14 + 0.24 * hash(i + seed * 5), bend = (hash(i + seed) - 0.5) * 0.24;
    P.line([p(x, y, D), p(x + bend * 0.2, y + down * len * 0.6, D + 0.05), p(x + bend, y + down * len, D + 0.1)], [Math.max(2, k * 0.035), Math.max(1.4, k * 0.022)], "#c4603a", { wob: 0.4 });
  }
}

function plinth(P, V, count, t, lit) {
  const p = onSheet(V), k = at(V, [0, PL / 2, 0.75]).k;
  box(P, V, -W - 0.3, W + 0.3, 0, PL, -D - 0.2, 0.75, [["#2a545c", "#0f2a34"], "#0c2a35", "#04121a"]);
  box(P, V, -W - 0.4, W + 0.4, PL - 0.13, PL, -D - 0.3, 0.86, [["#7aa6aa", "#35646c"], "#1d444e", "#082028"], 2.4);
  if (lit > 0) P.line([p(-W, PL, 0.86), p(W, PL, 0.86)], [k * 0.08, k * 0.08], [0.6, 1.6, 1.5], { add: 1, soft: k * 0.08, a1: lit * 0.7, wob: 0 });
  engrave(P, (u, v) => p(u * 0.36, PL / 2 - 0.07 - v * 0.36, 0.76), count, Math.max(2.4, k * 0.036), t);
}

// o: lit 0..1 the slot; out 0..1 its two shells leaving; drop 0..1 the rest falls into their place; squash -1..1; count
export function tower(F, t, { view: V = towerView(), lit = 0, out = 0, drop = 0, squash = 0, count = 144, stretch = 0 } = {}) {
  F.cels((P) => {
  const sy = (1 - 0.09 * squash) * (1 + 0.1 * stretch), sx = (1 + 0.06 * squash) * (1 - 0.04 * stretch);
  const rest = PL + 2 * FL * (1 - drop);
  if (out < 1) for (const i of [0, 1]) {
    const s = i ? 1 : -1;
    shell(P, V, PL + i * FL, 1, lit, { x: s * out * out * 9, th: s * out * 1.6, lift: out * (i ? 1.6 : -0.1), a1: 1 - 0.4 * out });
    if (out > 0.05) for (let j = 0; j < 5; j++) { const y = PL + i * FL + 0.1 + 0.13 * j, p = onSheet(V); P.line([p(s * (out * out * 9 - 1.4), y + out * (i ? 1.6 : -0.1), D), p(s * 0.3, y, D)], [Math.max(2, 16 * (1 - out)), 0], j % 2 ? "#bff8f0" : "#4aa8ac", { a1: 0.9 * (1 - out * 0.6), wob: 0 }); }
  }
  plinth(P, V, count, t, lit * (1 - drop));
  if (out > 0.3 && drop < 1) broken(P, V, PL, 5, 1);
  for (let i = 2; i < 9; i++) drawer(P, V, i, rest + (i - 2) * FL * sy, sy, sx);
  if (out > 0.3 && drop < 0.6) broken(P, V, rest - 0.05, 2);
  });
}
