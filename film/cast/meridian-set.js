// Meridian's dam at midnight: the painted night, the towers and their four cables, the pier he walks, hanging water,
// and the view of him the front-on rig cannot give: from behind.
import { hash, outCubic } from "../fx.js";
import { mix } from "../painter.js";
import { INK, SILVER, chain, hand, tube } from "./meridian-hands.js";
import { GREEN, RIM, collar, neck, sleeve } from "./meridian-coat.js";
import { both, flip } from "./seal-head.js";
import { HAIR } from "./meridian.js";

// uB: moon x, y, radius, crest of the wall. uT is the water's own clock, so it stops when he stops it.
// uK: radius of the stopped moment about uA.xy; inside it the night is its own negative. uA.z tilts the world.
export const DAM = `
float falls(vec2 p, float cr, float k) {
  float d = max(p.y - cr, 0.), warp = 6. * fbm(vec2(p.x * .03, d * .012 - uT * .8));
  float fall = fbm(vec2((p.x + warp * 3.) * .06, d * .0055 - uT * 2.6 - sqrt(d) * .05));
  return mix(fall, fbm(vec2((p.x + warp * 5.) * .22, d * .014 - uT * 5.5)), k);
}
void main() {
  vec2 s = sheet(), p = s - vec2(640, 360);
  p = mat2(cos(uA.z), sin(uA.z), -sin(uA.z), cos(uA.z)) * p + vec2(640, 360);
  float r0 = length(s - uA.xy), cr = uB.w, stop = step(r0, uK);
  vec3 c = mix(vec3(.004, .022, .022), vec3(.035, .2, .135), smoothstep(-80., cr, p.y));
  float cl = fbm9(p * vec2(.0026, .011) + vec2(uT * .02, 0.) + fbm(p * .006));
  c = mix(c, vec3(.008, .055, .045), smoothstep(.5, .56, cl));
  c += vec3(.1, .27, .2) * smoothstep(.555, .565, cl) * smoothstep(.6, .57, cl);
  vec2 st = floor(p / 23.), h = hash2(st);
  if (h.x > .8) c += vec3(.7, .95, .85) * smoothstep(1.8, .4, length(p - (st + h) * 23.)) * smoothstep(cr - 60., cr - 260., p.y);
  vec2 m = p - uB.xy; float r = length(m), a = atan(m.x, -m.y), R = uB.z;
  c += vec3(.12, .3, .21) * exp(-max(0., r - R) / 80.) + vec3(.05, .13, .09) * step(r, R * 1.22) + vec3(.16, .32, .24) * smoothstep(2.5, 0., abs(r - R * 1.22));
  float disc = smoothstep(R, R - 2., r);
  vec3 face = mix(vec3(.6, .76, .68), vec3(.9, .96, .9), smoothstep(.47, .5, fbm(m * .016 + 3.)));
  face *= 1. - .14 * smoothstep(R * .55, R, dot(m, vec2(.55, .83)) + 14. * fbm(m * .03));
  float tick = step(abs(fract(a / 6.2832 * 12. + .5) - .5) * r, 3.6 * R / 190.) * step(R * .76, r) * step(r, R * .93);
  tick = max(tick, step(abs(fract(a / 6.2832 * 60. + .5) - .5) * r, 1.2) * step(R * .89, r) * step(r, R * .93));
  float hand = step(abs(m.x), 5. * R / 190. * (1. + m.y / R)) * step(-R * .72, m.y) * step(m.y, R * .1);
  c = mix(c, mix(face, vec3(.04, .17, .12), max(tick, max(hand, step(r, R * .05)))), disc);
  for (int i = 0; i < 2; i++) {
    float f = float(i), y = cr - 130. + 74. * f + 150. * (fbm(vec2(p.x * .0042 + f * 7., f)) - .5) - 90. * f * smoothstep(300., 640., abs(p.x - 640.));
    float k = step(y, p.y);
    c = mix(c, vec3(.014, .09, .07) * (1. - .55 * f), k);
    c += vec3(.1, .3, .22) * k * smoothstep(5., 0., p.y - y) * (1. - .4 * f);
    float fir = step(y - 26. * abs(fract(p.x / 17.) - .5) * 2. * step(.35, hash(vec2(floor(p.x / 17.), f))), p.y) * f;
    c = mix(c, vec3(.004, .035, .03), fir * step(p.y, y + 2.));
  }
  if (p.y > cr) {
    float d = p.y - cr, bay = p.x / 236. + .5, u = fract(bay) - .5, warp = 6. * fbm(vec2(p.x * .03, d * .012 - uT * .8));
    float fall = fbm(vec2((p.x + warp * 3.) * .06, d * .0055 - uT * 2.6 - sqrt(d) * .05));
    float thin = fbm(vec2((p.x + warp * 5.) * .22, d * .014 - uT * 5.5));
    vec3 w = mix(vec3(.006, .055, .042), vec3(.05, .24, .17), step(.47, fall));
    w = mix(w, vec3(.3, .62, .48), step(.56, fall * .7 + thin * .3));
    w = mix(w, vec3(.83, .97, .9), step(.62, fall * .55 + thin * .45));
    float lip = smoothstep(34., 0., d - 6. * noise(vec2(p.x * .05, uT * 3.)));
    w = mix(w, vec3(.78, .95, .86), lip * step(.35, noise(vec2(p.x * .09, d * .2 - uT * 9.))));
    float pier = step(.37, abs(u));
    vec3 stone = vec3(.01, .045, .036) * (.7 + .7 * fbm(p * .03));
    stone = mix(stone, vec3(.1, .26, .19), step(abs(u + .385), .012) + .5 * step(abs(fract(d / 34.) - .5), .04));
    stone = mix(stone, vec3(.002, .012, .012), step(.37, u));
    float arch = step(length(vec2((abs(u) - .5) * 236., (d - 46.) * 1.1)), 13.) + step(abs((abs(u) - .5) * 236.), 13.) * step(46., d) * step(d, 70.);
    stone = mix(stone, vec3(.75, .95, .7), min(arch, 1.) * step(.45, hash(vec2(floor(bay + .5), 2.))));
    c = mix(w, stone, pier);
    c = mix(c, vec3(.3, .55, .44), smoothstep(3., 0., abs(d - 1.)));
    float foam = fbm9(p * vec2(.011, .022) + vec2(uT * .7, -uT * .4));
    float base = smoothstep(150., 250., d + 90. * (foam - .5));
    c = mix(c, mix(vec3(.02, .13, .1), vec3(.45, .75, .62), step(.52, foam)), base);
    c = mix(c, vec3(.86, .98, .92), step(.64, foam) * base);
    c *= 1. - .65 * smoothstep(250., 470., d);
  }
  if (stop > 0.) {
    float l = dot(c, vec3(.3, .59, .11));
    c = mix(vec3(.8, .91, .84), vec3(.008, .12, .085), smoothstep(.02, .6, l));
    c = mix(c, vec3(.55, .76, .66), .5 * smoothstep(.45, .75, fbm(p * .004)) * step(p.y, cr));
  }
  // stopped, each fall stands as blown glass: one sheet from crest to foot, the wall's courses bent through it
  if (stop > 0. && p.y > cr - 14.) {
    float bay = floor(p.x / 236. + .5), d = p.y - cr, u = fract(p.x / 236. + .5) - .5;
    float h1 = hash(vec2(bay, 7.)), h2 = hash(vec2(bay, 19.));
    if (abs(u) < .37 && d > 0.) {
      vec3 wall = mix(vec3(.74, .86, .79), vec3(.45, .63, .55), smoothstep(40., 250., d));
      c = mix(wall, vec3(.24, .45, .37), step(abs(fract(d / 34.) - .5), .045));
      c = mix(c, vec3(.2, .44, .35), step(226. + 5. * sin(p.x * .05), d));
      c = mix(c, vec3(.9, .98, .94), step(abs(d - 244. - 12. * h1), 2.) * step(.55, noise(vec2(p.x * .03, bay))));
    }
    float x = p.x - bay * 236. - 18. * (h1 - .5) - 6. * sin(d * .017 + h2 * 6.);
    float w = 44. + 30. * h2 + 24. * smoothstep(0., 220., d) + 13. * (fbm(vec2(d * .03, bay * 3. + step(0., x) * 11.)) - .5) + 9. * smoothstep(12., 0., d);
    float top = -12. * (1. - x * x / (w * w)), foot = 192. + 34. * h1 + 16. * abs(sin(x * .07 + h2 * 5.));
    float e = max(max(abs(x) - w, d - foot), top - d);
    if (e < 0.) {
      float a = x / w, course = step(abs(fract((d + 15. + 13. * cos(a * 1.7)) / 34.) - .5), .05);
      vec3 g = mix(vec3(.4, .72, .58), vec3(.14, .5, .37), smoothstep(.2, .62, abs(a)));
      g = mix(g, vec3(.04, .3, .21), smoothstep(.66, .72, abs(a + .06)));
      g = mix(g, vec3(.07, .34, .25), course * .42);
      float s = x + 3. * sin(d * .03 + h1 * 9.);
      float glint = smoothstep(6., 4.5, abs(s + w * .58)) * step(12., d) * step(d, foot - 24.);
      glint = max(glint, smoothstep(2.4, 1.2, abs(s + w * .38)) * step(30., d) * step(d, 100. + 70. * h2));
      glint = max(glint, smoothstep(2.4, 1.2, abs(s - w * .66)) * step(20., d) * step(d, foot - 40.));
      g = mix(g, vec3(.98, 1., .99), glint);
      g = mix(g, vec3(.95, 1., .97), step(d, top + 9.));
      g = mix(g, vec3(.03, .22, .15), step(abs(d - top - 11.), 1.6));
      c = mix(g, vec3(.01, .14, .1), smoothstep(-4.5, -3., e));
    }
    // the splash at its foot, caught as a ring of round heads
    for (int i = -2; i <= 2; i++) {
      float f = float(i), j = hash(vec2(bay + f * 7., 3.)), r = 8. + 11. * j;
      vec2 q = p - vec2(bay * 236. + f * 36. + 10. * j, cr + foot - 2. - 10. * hash(vec2(f, bay)));
      float l = length(q * vec2(1., 1.15)) - r;
      if (l < 0.) c = l > -3.2 ? vec3(.01, .16, .11) : mix(vec3(.96, 1., .98), vec3(.42, .7, .57), step(4., dot(q, vec2(.5, .86))));
    }
  }

  if (uK > 0. && uK < 1500.) {
    float e = r0 - uK;
    c = mix(c, vec3(.01, .08, .06), smoothstep(6., 3., abs(abs(e) - 36.)));
    c = mix(c, vec3(1.3, 1.55, 1.4), clamp(smoothstep(34., 30., abs(e)) + smoothstep(7., 3., abs(e + 70.)), 0., 1.));
    c = mix(c, vec3(.2, .75, .5), smoothstep(10., 7., abs(e - 16.)));
  }
  o = vec4(c, 1);
}`;

const quad = (a, b, c, d, o, P) => P.fill([[...a, 1], [...b, 1], [...c, 1], [...d, 1]], o);
const ring = (x, y, rx, ry = rx, k = 16) => Array.from({ length: k }, (_, i) => { const a = (i / k) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
const C = (x, y) => [x, y, 1];

const tones = (neg) => (neg ? { steel: "#eef7f0", edge: "#0a3628", cable: "#072a1f", gloss: "#ffffff", lamp: "#0a3628", rim: "#ffffff" } : { steel: "#082a20", edge: "#62b894", cable: "#aac6ba", gloss: "#f2fff8", lamp: "#f4ffd8", rim: "#8fe0bc" });

// a lattice pylon from the wall up, a wheel at its head
export function tower(P, x, base, top, w, neg) {
  const T = tones(neg), half = (y) => mix(w * 0.34, w, (y - top) / (base - top));
  for (const s of [-1, 1]) {
    const q = [[x + s * half(top), top], [x + s * half(base), base]];
    P.line(q, [w * 0.3, w * 0.46], INK, { wob: 0.4 });
    P.line(q, [w * 0.17, w * 0.28], T.steel, { wob: 0.4 });
    P.line(q.map(([u, v]) => [u - w * 0.07, v]), [w * 0.04, w * 0.07], T.edge, { wob: 0.4 });
  }
  let y = top + 8;
  while (y < base - 6) {
    const next = Math.min(base, y + half(y) * 1.5);
    for (const s of [-1, 1]) P.line([[x + s * half(y), y], [x - s * half(next), next]], [w * 0.11, w * 0.11], T.steel, { wob: 0.3 });
    P.line([[x - half(next), next], [x + half(next), next]], [w * 0.14, w * 0.14], T.steel, { wob: 0.3 });
    P.line([[x - half(next), next - w * 0.07], [x + half(next), next - w * 0.07]], [w * 0.04, w * 0.04], T.edge, { wob: 0.3 });
    y = next;
  }
  quad([x - w * 0.8, top - w * 0.1], [x + w * 0.8, top - w * 0.1], [x + w * 0.6, top + w * 0.3], [x - w * 0.6, top + w * 0.3], { col: T.steel, ink: INK, inkW: 3, rim: T.rim, rimW: 4, rimDir: [0, -1] }, P);
  P.fill(ring(x, top - w * 0.45, w * 0.36), { col: T.steel, ink: INK, inkW: 3, rim: T.rim, rimW: 4 });
  P.fill(ring(x, top - w * 0.45, w * 0.11), { col: INK });
  P.line([[x, top - w * 0.7], [x, top - w * 1.05]], [w * 0.14, w * 0.14], INK);
  P.fill(ring(x, top - w * 1.05, w * 0.13), { col: T.lamp, ink: INK, inkW: 2 });
  if (!neg) P.fill(ring(x, top - w * 1.05, w * 1.1), { col: [0.35, 0.55, 0.35], add: 1, a1: 0.45, soft: w * 0.9, wob: 0 });
}

const hang = (a, b, sag, u, q = 0) => [mix(a[0], b[0], u), mix(a[1], b[1], u) + (sag + q) * 4 * u * (1 - u)];
const span = (a, b, sag, u0, u1, q) => Array.from({ length: 17 }, (_, i) => hang(a, b, sag, mix(u0, u1, i / 16), q));

// twisted steel: a dark sheath, the strand, the lay of the wire across it
const SPARE = { cable: "#d8142a", gloss: "#ff9a86", dark: "#6d0414" };
export function rope(P, pts, w, neg, red) {
  const T = red ? SPARE : tones(neg);
  P.line(pts, [w * 1.9, w * 1.9], INK, { wob: 0.2 });
  P.line(pts, [w, w], T.cable, { wob: 0.2 });
  if (red) P.line(pts.map(([x, y]) => [x + w * 0.1, y + w * 0.3]), [w * 0.42, w * 0.42], T.dark, { wob: 0.2 });
  for (let i = 0; i < pts.length - 1; i++) for (const u of [0.25, 0.75]) {
    const x = mix(pts[i][0], pts[i + 1][0], u), y = mix(pts[i][1], pts[i + 1][1], u);
    P.line([[x - w * 0.5, y + w * 0.45], [x + w * 0.5, y - w * 0.45]], [w * 0.22, w * 0.22], red ? "#3a020b" : INK, { wob: 0 });
  }
  P.line(pts.map(([x, y]) => [x, y - w * 0.28]), [0, w * 0.22, 0], T.gloss, { wob: 0.2 });
}
// the strands sprung apart where it broke
export function fray(P, end, ang, w, col, seed = 0) {
  for (let i = -3; i <= 3; i++) { const h = ang + i * 0.3, L = w * (2.2 + 1.6 * hash(i + seed)); P.line([end, [end[0] + Math.cos(h) * L * 0.6, end[1] + Math.sin(h) * L * 0.6], [end[0] + Math.cos(h + i * 0.2) * L, end[1] + Math.sin(h + i * 0.2) * L]], [w * 0.34, w * 0.22, 0], col, { ink: INK, wob: 0.2 }); }
}

// three cables carry the chain tower to tower; the fourth joins the first to the third, which the chain already does.
// mark: the spare's red warning. bow: px it is pushed aside at `at`. cut: seconds since it snapped (negative: whole).
// lit: how brightly each of the three is counted. fall: seconds since time ran again. twang: the others ringing.
export function cables(P, o) {
  const { heads, w = 8, neg, cut = -1, at = 0.56, fall = 0, twang = 0, sag = [46, 56, 46, 250], only, mark = 0, bow = 0, bowX = 0, lit = [] } = o;
  const [a, b, c, d] = heads, q = twang ? Math.sin(twang * 70) * 16 * Math.exp(-twang * 4) : 0;
  [[a, b, sag[0]], [b, c, sag[1]], [c, d, sag[2]]].forEach(([p0, p1, s], i) => {
    const pts = span(p0, p1, s, 0, 1, q), k = lit[i] ?? 0;
    if (k > 0) { P.line(pts, [w * 9, w * 9], [0.5, 1.2, 0.85], { a1: 0.55 * k, soft: w * 4, add: 1, wob: 0 }); P.line(pts, [w * (2 + 1.6 * k), w * (2 + 1.6 * k)], "#ffffff", { wob: 0 }); }
    rope(P, pts, w * (1 + 0.7 * k), neg);
    if (k > 0.05) P.line(pts, [w * 1.3 * k, w * 1.3 * k], [1.5, 2.2, 1.9], { wob: 0 });
    for (const x of [p0, p1]) P.fill(ring(x[0], x[1], w * (1.15 + 0.8 * k)), { col: tones(neg).steel, ink: INK, inkW: 2.6, rim: tones(neg).rim, rimW: 3 });
  });
  if (only === "three") return;
  const push = (pts) => pts.map(([x, y], i) => { const u = i / (pts.length - 1), k = u < at ? u / at : (1 - u) / (1 - at); return [x + bowX * k ** 1.4, y - bow * k ** 1.4]; });
  if (cut < 0) {
    const pts = push(span(a, c, sag[3], 0, 1, 0));
    if (mark > 0) P.line(pts, [w * 7, w * 7], [1.5, 0.12, 0.2], { a1: 0.6 * mark, soft: w * 3, wob: 0 });
    rope(P, pts, w, neg, mark > 0.3);
    return;
  }
  const k = outCubic(cut / 0.3), drop = fall * fall * 620, m = hang(a, c, sag[3], at);
  m[0] += bowX; m[1] -= bow;
  for (const [root, u0, dir] of [[a, 0, -1], [c, 1, 1]]) {
    const rest = [root[0] - dir * 50, root[1] + (dir < 0 ? 330 : 270)];
    const end = [mix(m[0], rest[0], k) + dir * 120 * Math.sin(k * 3.14), mix(m[1], rest[1], k) - 170 * Math.sin(k * 3.14) + drop];
    const mid = hang(a, c, sag[3], mix(u0, at, 0.5));
    const q1 = [mix(mid[0], (root[0] + end[0]) / 2 + dir * 110 * Math.sin(k * 5), k), mix(mid[1] - bow * 0.5, (root[1] + end[1]) / 2 + 30, k) + drop * 0.5];
    const pts = Array.from({ length: 17 }, (_, i) => { const u = i / 16, v = 1 - u; return [v * v * root[0] + 2 * u * v * q1[0] + u * u * end[0], v * v * (root[1] + drop * 0.7) + 2 * u * v * q1[1] + u * u * end[1]]; });
    // the smear of the whip
    if (cut < 0.22) for (const [dy, o2] of [[60, 0.55], [130, 0.3]]) P.line([m, [(m[0] + end[0]) / 2 + dir * 40, (m[1] + end[1]) / 2 - dy], end], [0, w * 2.4, 0], "#e01a30", { a1: o2 * (1 - cut / 0.22), wob: 0 });
    rope(P, pts, w, neg, mark > 0);
    const [px, py] = pts[15];
    fray(P, end, Math.atan2(end[1] - py, end[0] - px), w, mark > 0 ? "#d8142a" : tones(neg).cable, u0 * 9);
  }
}

// the wall's crown: a heavy parapet with iron brackets, the whole width
export function parapet(P, cr, neg) {
  const T = tones(neg), top = neg ? "#f4fbf4" : "#0d3a2c";
  for (let x = -100; x < 1380; x += 46) { P.line([[x, cr - 26], [x, cr + 2]], [8, 8], INK); P.line([[x, cr - 26], [x, cr + 2]], [3.4, 3.4], T.steel); }
  quad([-120, cr - 34], [1400, cr - 34], [1400, cr - 24], [-120, cr - 24], { col: top, ink: INK, inkW: 3, rim: T.rim, rimW: 3, rimDir: [0, -1] }, P);
}

// the pier he walks, running from the wall toward the lens. depth(k): 0 at the wall, 1 at the frame's foot
export const deck = (cr, k) => ({ y: mix(cr + 4, 730, k), half: mix(34, 400, k) });
export function pier(P, cr, neg) {
  const T = tones(neg), A = deck(cr, 0), B = deck(cr, 1.15);
  quad([640 - A.half, A.y], [640 + A.half, A.y], [640 + B.half, B.y], [640 - B.half, B.y], { col: neg ? "#cfe6d8" : "#0a2a20", col2: neg ? "#f0f9f0" : "#154a38", grad: [640, cr, 640, 720], hard: 0.2, tex: 0.5, ink: INK, inkW: 4 }, P);
  for (let i = 1; i < 17; i++) { const d = deck(cr, (i / 16) ** 1.7 * 1.1); P.line([[640 - d.half, d.y], [640 + d.half, d.y]], [1 + i * 0.22, 1 + i * 0.22], neg ? "#2a6a52" : "#03110c"); P.line([[640 - d.half, d.y + 2 + i * 0.3], [640 + d.half, d.y + 2 + i * 0.3]], [1, 1], neg ? "#ffffff" : "#2f7a5c", { a1: 0.6 }); }
  // the moon lies along the wet boards
  for (let i = 0; i < 22; i++) { const d = deck(cr, hash(i + 4) ** 1.4), x = 640 + (hash(i + 30) - 0.5) * d.half * 1.1, L = 10 + d.half * 0.22 * hash(i + 60); P.line([[x - L, d.y + 4], [x + L, d.y + 4]], [0, 1.5 + d.half * 0.012, 0], neg ? "#0d4432" : "#9fe0c4", { a1: 0.75 }); }
  for (const s of [-1, 1]) {
    const posts = [0.02, 0.09, 0.2, 0.36, 0.57, 0.84, 1.14].map((k) => { const d = deck(cr, k), x = 640 + s * (d.half + 4); return [x, d.y, 16 + 150 * k]; });
    posts.forEach(([x, y, h]) => {
      P.line([[x, y], [x, y - h]], [3 + h * 0.09, 2 + h * 0.06], INK);
      P.line([[x - s * h * 0.012, y], [x - s * h * 0.012, y - h]], [1 + h * 0.02, 1 + h * 0.015], T.edge);
      P.fill(ring(x, y - h, 2 + h * 0.06), { col: T.steel, ink: INK, inkW: 2.4, rim: T.rim, rimW: 3 });
    });
    for (const u of [0.92, 0.55]) { const q = posts.map(([x, y, h]) => [x, y - h * u]); P.line(q, [4, 12], INK); P.line(q, [1.6, 5], T.steel); P.line(q.map(([x, y]) => [x, y - 2]), [0.8, 2], T.edge); }
  }
  for (const [s, k] of [[-1, 0.26], [1, 0.46]]) {
    const d = deck(cr, k), x = 640 + s * (d.half + 26), h = 120 + 330 * k;
    P.line([[x, d.y], [x, d.y - h]], [10, 7], INK); P.line([[x, d.y - h], [x - s * 8, d.y - h - 18], [x - s * 30, d.y - h - 14]], [7, 5, 4], INK);
    P.fill(ring(x - s * 30, d.y - h + 2, 9, 12), { col: neg ? "#0a3628" : [1.5, 1.6, 1.15], ink: INK, inkW: 3 });
    if (!neg) P.fill(ring(x - s * 30, d.y - h + 2, 70), { col: [0.3, 0.5, 0.3], add: 1, a1: 0.5, soft: 55, wob: 0 });
  }
}

// one drop of glass, four kinds: a small round one, a pointed tear, a stretched ligament, a heavy wobbling blob
function bead(P, x, y, rx, ry, a, neg, kind = 0, seed = 0) {
  const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u * rx - s * v * ry, y + s * u * rx + c * v * ry];
  const lobe = (i) => (kind === 3 ? 0.86 + 0.3 * hash(seed + (i % 7)) : 1);
  const q = kind === 1
    ? [[...at(0, -1.9), 1], at(0.4, -0.8), at(0.95, 0.15), at(0.7, 0.8), at(0, 1.05), at(-0.7, 0.8), at(-0.95, 0.15), at(-0.4, -0.8)]
    : kind === 2
      ? [at(0, -2.3), at(0.75, -1.5), at(0.24, -0.1), at(0.9, 1.3), at(0, 2), at(-0.9, 1.3), at(-0.24, -0.1), at(-0.75, -1.5)]
      : Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * 6.2832; return at(Math.cos(t) * lobe(i), Math.sin(t) * lobe(i)); });
  const ink = neg ? "#04261b" : "#04201a";
  P.fill(q, { col: neg ? "#3f9478" : "#7fd0ae", col2: neg ? "#e2f4ea" : "#e8fff6", grad: [...at(0.5, 0.9), ...at(-0.3, -0.5)], hard: 0.6, ink, inkW: Math.min(4, 1.1 + Math.min(rx, ry) * 0.13), wob: 0.2 });
  if (rx <= 3.5) return;
  const w = Math.min(rx, ry) * 0.3, W = "#ffffff";
  if (kind === 1) P.line([at(-0.1, -1.3), at(-0.45, -0.3), at(-0.55, 0.45)], [0, w, 0], W, { wob: 0 });
  else if (kind === 2) { P.line([at(-0.4, -1.8), at(-0.2, -1.1)], [0, w, 0], W, { wob: 0 }); P.line([at(-0.55, 0.9), at(-0.45, 1.55)], [0, w * 1.2, 0], W, { wob: 0 }); }
  else if (kind === 3) { P.fill([[...at(-0.6, -0.45), 1], [...at(-0.22, -0.62), 1], [...at(-0.3, -0.06), 1], [...at(-0.64, 0.08), 1]], { col: W, wob: 0 }); P.line([at(0.2, 0.7), at(0.6, 0.35)], [0, w * 0.7, 0], W, { wob: 0 }); }
  else P.fill(Array.from({ length: 8 }, (_, i) => at(-0.35 + 0.24 * Math.cos(i / 1.27), -0.38 + 0.24 * Math.sin(i / 1.27))), { col: W, wob: 0 });
}
// fall: seconds since time ran again. neg: one answer for all, or asked of each drop's place
export function drops(P, o) {
  const { n = 40, seed = 0, box = [0, 0, 1280, 720], r = 8, neg, fall = 0, grow = 1 } = o;
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), k = hash(i + seed + 57), x = mix(box[0], box[2], hash(i + seed + 11)), y = mix(box[1], box[3], hash(i + seed + 23)) + fall * fall * (900 + 1400 * h), R = r * (0.16 + 2.2 * h * h * h) * grow;
    if (R < 0.8 || y > 780) continue;
    const a = (hash(i + seed + 41) - 0.5) * 1.8, ng = typeof neg === "function" ? neg(x, y) : neg;
    const kind = R < r * 0.45 ? 0 : h > 0.86 ? 3 : k > 0.6 ? 2 : 1;
    if (fall > 0) {
      // falling water draws out into tongues of unequal length
      const q = [[x + a * R, y - R * (3 + 9 * k)], [x + a * R * 0.3, y - R * 2], [x, y]];
      P.line(q, [0, R * 0.7 + 3, R * 1.3 + 3], ng ? "#04261b" : "#04201a", { wob: 1 });
      P.line(q, [0, R * 0.45, R], k > 0.5 ? "#dcf6ea" : "#8fdcbc", { wob: 1 });
    } else bead(P, x, y, R * (0.62 + 0.45 * k), R * (0.8 + 0.5 * hash(i + seed + 5)), a, ng, kind, i + seed);
  }
}
// ---- him from behind and a little to one side (bust space), going to the right: one outline for skull, brow, cheek,
// muzzle and chin; the hair follows the skull down into locks at the nape
const REAR = [[636, 96], [582, 106], [538, 138], [512, 184], [504, 238], [510, 296], [528, 344], [548, 384], [556, 432], [692, 436], [702, 392], [736, 372], [760, 350], [780, 338], [804, 324], [810, 300], [794, 280], [780, 266], [784, 236], [778, 200], [780, 172], [748, 126], [694, 100]];
const LOCKS = [[776, 170], [748, 118], [694, 90], [632, 80], [574, 92], [530, 126], [504, 180], [496, 240], [500, 300], [514, 348], [536, 382], C(560, 424), [562, 392], [580, 378], C(602, 404), [602, 368], [624, 352], C(656, 372), [650, 336], [670, 314], C(698, 324), [682, 290], [676, 244], [696, 216], [726, 208], [746, 228], C(756, 270), [756, 218], [772, 200]];
export function back(P, o = {}) {
  const { t = 0 } = o, s = Math.sin(t * 5.2), sw = 5 * Math.sin(t * 5.2 - 1);
  // the legs from behind: one heel planted, the other lifting to show its sole
  for (const side of [-1, 1]) {
    const up = Math.max(0, side * s), hip = [640 + side * 62, 800], knee = [640 + side * (78 - 14 * up), 1050 - 26 * up], ankle = [640 + side * (86 - 16 * up), 1250 - 110 * up];
    if (up < 0.3) P.fill(ring(ankle[0], 1296, 92, 20), { col: "#052016", a1: 0.55, wob: 0 });
    const q = tube([hip, knee, ankle], [118, 78, 54], 0);
    P.fill(q, { col: "#0d231c", ink: INK, inkW: 6, shade: "#040c09", shadeW: 28, tex: 0.25, rim: RIM, rimW: 9, rimDir: [0.95, -0.2] });
    P.line([[hip[0], 850], knee, [ankle[0], ankle[1] - 20]], [0, 7, 4], GREEN.lit, { clip: q });
    const [ax, ay] = ankle;
    P.fill([[ax - 30, ay - 6], [ax + 30, ay - 6], [ax + 36, ay + 30], [ax, ay + 44], [ax - 36, ay + 30]], { col: SILVER.lit, col2: SILVER.mid, grad: [ax - 20, ay, ax + 30, ay + 20], hard: 0.9, ink: INK, inkW: 4.4 });
    P.fill(ring(ax, ay + 42 + 10 * up, 34, 13 + 24 * up), { col: up > 0.3 ? SILVER.dark : "#06100d", ink: INK, inkW: 5 });
  }
  // the shoulders roll with the step
  const roll = 0.035 * s, cr = Math.cos(roll), sr = Math.sin(roll);
  P.with((x, y) => [640 + (x - 640) * cr - (y - 700) * sr, 700 + (x - 640) * sr + (y - 700) * cr, 1], () => {
    const coat = both([[640, 372], [590, 380], [520, 410], [440, 432], [392, 470], [386, 560], [446, 700], [466, 800]]);
    // two tails swing a beat behind the hips
    for (const side of [-1, 1]) {
      const lag = 46 * Math.sin(t * 5.2 - 1.3), q = [[640 + side * 4, 700], [640 + side * 172, 760, 1], [640 + side * 204 + lag, 940], [640 + side * 232 + lag * 1.6, 1090, 1], [640 + side * 118 + lag * 1.4, 1040], [640 + side * 40 + lag, 1060, 1], [640 + side * 14, 860]];
      P.fill(q, { col: GREEN.base, col2: GREEN.dark, grad: [640, 760, 640 + side * 200, 1040], hard: 0.6, jag: 20, ink: INK, inkW: 6, tex: 0.3, rim: RIM, rimW: 12, rimDir: [side * 0.9, -0.3] });
      P.line([[640 + side * 70, 780], [640 + side * 96 + lag, 920], [640 + side * 140 + lag * 1.4, 1030]], [3, 9, 0], GREEN.deep, { clip: q });
    }
    P.fill(coat, { col: GREEN.base, col2: GREEN.deep, grad: [480, 420, 800, 760], hard: 0.6, ink: INK, inkW: 6, tex: 0.3, rim: RIM, rimW: 14, rimDir: [0.85, -0.5] });
    P.fill(coat, { col: GREEN.base, a1: 0, rim: GREEN.hi, rimW: 9, rimDir: [-0.85, -0.4] });
    P.line([[652, 440], [660 + sw, 600], [652, 700]], [3, 7, 4], INK);
    for (const m of [(p) => p, flip]) {
      P.line(m([[470, 448], [520, 560], [532, 690], [540, 790]]), [0, 6, 4, 2], INK, { clip: coat });
      P.line(m([[482, 448], [532, 560], [544, 690], [552, 790]]), [0, 3, 2, 0], GREEN.lit, { clip: coat });
      P.fill(m([C(548, 690), C(600, 684), [598, 706], [550, 712]]), { col: GREEN.satin, ink: INK, inkW: 3 });
      P.fill(m([C(560, 698), [568, 690], [576, 698], [568, 706]]), { col: SILVER.lit, ink: INK, inkW: 2.4 });
    }
    collar(P, { t, rim: RIM, wind: 1.6 });
    P.with((x, y) => [x + 640 - 624, y > 370 ? 370 + (y - 370) * 0.6 : y, 1], () => neck(P));
    const whisk = (x, y, ex, ey) => { const q = [[x, y], [(x + ex) / 2, (y + ey) / 2 - 10], [ex, ey + sw]]; P.line(q, [7, 4.5, 0], INK); P.line(q, [3.2, 2.2, 0], "#eef6f0"); };
    // the head turns a little with each step, about the nape
    const a = 0.035 * s, ca = Math.cos(a), sa = Math.sin(a);
    P.with((x, y) => [600 + (x - 600) * ca - (y - 390) * sa, 390 + (x - 600) * sa + (y - 390) * ca, 1], () => {
      whisk(790, 306, 868, 292); whisk(788, 316, 862, 334); whisk(780, 324, 832, 368);
      P.fill(REAR, { col: "#5a5862", ink: INK, inkW: 5.6, rim: RIM, rimW: 11, rimDir: [0.85, -0.45] });
      P.fill([[742, 80], [760, 150], [756, 240], [724, 292], [712, 344], [736, 372], [800, 362], [900, 330], [900, 80]], { clip: REAR, col: "#8d8a93" });
      // only the rim of the far cheek and muzzle shows past the skull
      P.fill([[786, 288], [804, 286], [812, 304], [802, 322], [784, 326], [776, 306]], { clip: REAR, col: "#dedad6", ink: INK, inkW: 3 });
      P.line([[764, 238], [772, 243], [780, 237]], [1, 5, 1], INK);
      P.line([[754, 204], [768, 194], [780, 198]], [1, 9, 2], HAIR.dark);
      P.fill(LOCKS, { col: HAIR.base, col2: HAIR.dark, grad: [640, 170, 560, 320], hard: 1, jag: 5, ink: INK, inkW: 5, rim: RIM, rimW: 11, rimDir: [0.85, -0.45] });
      // every strand is combed from the crown down into the nape
      [[[756, 132], [690, 92], [590, 100], [522, 180], [512, 290], [556, 416]], [[736, 138], [676, 114], [598, 128], [540, 206], [540, 310], [600, 404]], [[716, 150], [658, 138], [590, 176], [564, 260], [588, 340], [656, 376]], [[702, 168], [648, 172], [610, 224], [612, 292], [648, 328], [700, 322]], [[760, 150], [716, 154], [670, 196], [656, 262], [678, 306]], [[752, 122], [674, 86], [590, 92], [522, 146], [500, 240], [516, 340]]].forEach((q) => {
        P.line(q, [0, 8, 7, 5, 3, 0], HAIR.deep, { clip: LOCKS });
        P.line(q.map(([x, y]) => [x + 8, y + 10]), [0, 3.4, 2.6, 1.6, 0], HAIR.lit, { clip: LOCKS });
      });
      P.line([[730, 116], [654, 94], [578, 116], [530, 184]], [0, 18, 12, 0], HAIR.hi, { clip: LOCKS });
    });
    P.fill([C(648, 424), [584, 392], [530, 340], C(470, 276), [494, 372], [546, 434], [640, 462], [724, 436], [762, 388], C(810, 300), [742, 366], [700, 402]], { col: GREEN.satin, col2: GREEN.dark, grad: [640, 320, 640, 450], hard: 0.6, ink: INK, inkW: 5, rim: RIM, rimW: 6 });
    P.line([[650, 428], [652, 458]], [3, 5], INK);
    P.line([[480, 296], [530, 350], [588, 396], [648, 422], [704, 400], [748, 364], [800, 312]], [1.5, 5, 5, 4, 5, 4, 2], SILVER.lit);
  });
}
// the arms swing against each other, the gloves loose at the ends of them; the chain trails from the white one
export function rearArms(P, t = 0) {
  const s = Math.sin(t * 5.2), trail = 26 * Math.sin(t * 5.2 - 1.4);
  for (const side of [-1, 1]) {
    const k = side * s, wrist = [640 + side * (300 + 16 * k), 774 - 62 * Math.abs(k) - 26 * k];
    if (side > 0) chain(P, [[wrist[0], wrist[1] + 30], [wrist[0] + trail, 900], [800 + trail * 1.5, 920], [720 + trail, 860]], 16);
    sleeve(P, [[640 + side * 200, 458], [640 + side * (290 + 10 * k), 624 - 24 * k], wrist], [132, 106, 78], { rim: RIM });
    hand(P, { x: wrist[0], y: wrist[1], s: 1.15, rot: 3.1416 - side * (0.12 + 0.16 * k), mirror: side, red: side < 0, pose: "relaxed", back: true });
  }
}

// the dial under his feet: twelve marks and two hands, flat on the ground
export function dial(P, x, y, R, spin, a = 1, col = "#eafff4") {
  if (a <= 0 || R < 4) return;
  const at = (ang, r) => [x + Math.sin(ang) * R * r, y - Math.cos(ang) * R * r * 0.46];
  for (const r of [1, 0.8]) P.line(Array.from({ length: 41 }, (_, i) => at((i / 40) * 6.2832, r)), [r === 1 ? 7 : 3, r === 1 ? 7 : 3], col, { a1: a, ink: INK });
  for (let i = 0; i < 12; i++) P.line([at((i / 12) * 6.2832, 0.82), at((i / 12) * 6.2832, 0.97)], i % 3 ? [2.4, 5] : [4, 10], col, { a1: a });
  P.line([at(0, 0), at(spin, 0.5)], [13, 0], col, { a1: a });
  P.line([at(0, 0), at(spin * 12, 0.74)], [9, 0], col, { a1: a });
  P.fill(ring(x, y, R * 0.06, R * 0.03), { col, a1: a });
}

// daylight held inside the dial: the plate outside it falls into the green of midnight, two tones and a hard edge
export const HOUR = `
uniform sampler2D uTex;
vec3 plate(vec2 p) { return texture(uTex, vec2(p.x / 1280., 1. - p.y / 720.)).rgb; }
void main() {
  vec2 p = sheet();
  vec3 c = plate(p);
  // uB.w: the pup is out of the plate; its box is filled from the clear floor above and below
  vec2 h = smoothstep(vec2(564., 476.), vec2(580., 490.), p) * smoothstep(vec2(738., 648.), vec2(722., 632.), p);
  c = mix(c, mix(plate(vec2(p.x, 474.)), plate(vec2(p.x, 650.)), clamp((p.y - 474.) / 176., 0., 1.)), h.x * h.y * uB.w);
  float l = 0.;
  for (int i = 0; i < 12; i++) { float a = float(i) * .5236, r = mod(float(i), 2.) < 1. ? 6. : 13.; l += dot(plate(p + r * vec2(cos(a), sin(a))), vec3(.3, .59, .11)) / 12.; }
  vec3 n = mix(vec3(.004, .035, .03), vec3(.03, .17, .12), smoothstep(.45, .78, l));
  n = mix(n, vec3(.2, .5, .37), smoothstep(.81, .9, l));
  n *= .85 + .3 * fbm(p * .006 + vec2(uT * .3, 0.));
  vec2 d = (p - uB.xy) * vec2(1., 2.17); float r = length(d), in_ = smoothstep(uB.z + 2., uB.z - 2., r);
  vec3 k = mix(c, n, clamp(uK * (1. - in_), 0., 1.));
  k += vec3(.5, 1., .75) * exp(-max(0., r - uB.z) / 60.) * (1. - in_) * .35 * step(1., uB.z) * uK;
  o = vec4(k, 1);
}`;
