// Meridian's dam at midnight: the painted night, the towers and their four cables, the pier he walks, hanging water,
// and the view of him the front-on rig cannot give: from behind.
import { hash, outCubic } from "../fx.js";
import { mix } from "../painter.js";
import { INK, SILVER, chain, hand } from "./meridian-hands.js";
import { GREEN, RIM, neck, sleeve, wings } from "./meridian-coat.js";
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
float masonry(vec2 q) {
  float row = floor(q.y / 30.);
  return max(step(abs(fract(q.y / 30.) - .5), .06), step(abs(fract(q.x / 64. + .5 * mod(row, 2.)) - .5), .022));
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
  // stopped, the same falls stand as blown glass: the wall seen shifted through them, a thin dark contour, long glints
  if (stop > 0. && p.y > cr) {
    float u = fract(p.x / 236. + .5) - .5, d = p.y - cr, au = abs(u);
    float foam = fbm9(p * vec2(.011, .022) + vec2(uT * .7, -uT * .4));
    float water = (1. - step(.37, au)) * (1. - smoothstep(150., 250., d + 90. * (foam - .5)));
    vec2 off = vec2(16. + 30. * sin(u * 8.), -15. + 9. * sin(d * .05));
    vec3 bent = mix(vec3(.62, .83, .73), vec3(.19, .44, .34), masonry(p + off));
    vec3 glass = mix(bent, vec3(.13, .55, .41), .42 + .34 * smoothstep(.16, .37, au));
    float s0 = step(.56, falls(p, cr, .25));
    glass = mix(glass, vec3(.72, .93, .83), s0 * .75);
    float e = max(abs(s0 - step(.56, falls(p + vec2(2.2, 0.), cr, .25))), abs(s0 - step(.56, falls(p + vec2(0., 2.2), cr, .25))));
    glass = mix(glass, vec3(.02, .2, .14), e * .9);
    float x = u * 236. + 5. * sin(d * .021 + floor(p.x / 236. + .5) * 2.);
    float glint = max(smoothstep(5.5, 4., abs(x + 58.)) * step(10., d), smoothstep(2.2, 1., abs(x + 45.)) * step(30., d) * step(d, 190.));
    glint = max(glint, smoothstep(2.6, 1.4, abs(x - 52.)) * step(22., d));
    glass = mix(glass, vec3(.02, .22, .16), smoothstep(3., 1.6, abs(x + 66.)));
    glass = mix(glass, vec3(.98, 1., .99), glint);
    glass = mix(glass, vec3(.95, 1., .97), smoothstep(10., 5., d));
    glass = mix(glass, vec3(.01, .13, .09), smoothstep(.352, .362, au));
    c = mix(c, glass, water);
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
export function rope(P, pts, w, neg) {
  const T = tones(neg);
  P.line(pts, [w * 1.9, w * 1.9], INK, { wob: 0.2 });
  P.line(pts, [w, w], T.cable, { wob: 0.2 });
  for (let i = 0; i < pts.length - 1; i++) for (const u of [0.25, 0.75]) {
    const x = mix(pts[i][0], pts[i + 1][0], u), y = mix(pts[i][1], pts[i + 1][1], u);
    P.line([[x - w * 0.5, y + w * 0.45], [x + w * 0.5, y - w * 0.45]], [w * 0.22, w * 0.22], INK, { wob: 0 });
  }
  P.line(pts.map(([x, y]) => [x, y - w * 0.28]), [0, w * 0.22, 0], T.gloss, { wob: 0.2 });
}

// three cables carry the chain tower to tower; the fourth joins the first to the third, which the chain already does.
// mark: the spare's red warning. bow: px it is pushed aside at `at`. cut: seconds since it snapped (negative: whole).
// lit: how brightly each of the three is counted. fall: seconds since time ran again. twang: the others ringing.
export function cables(P, o) {
  const { heads, w = 8, neg, cut = -1, at = 0.56, fall = 0, twang = 0, sag = [46, 56, 46, 250], only, mark = 0, bow = 0, lit = [] } = o;
  const [a, b, c, d] = heads, q = twang ? Math.sin(twang * 70) * 16 * Math.exp(-twang * 4) : 0;
  [[a, b, sag[0]], [b, c, sag[1]], [c, d, sag[2]]].forEach(([p0, p1, s], i) => {
    const pts = span(p0, p1, s, 0, 1, q), k = lit[i] ?? 0;
    if (k > 0) { P.line(pts, [w * 9, w * 9], [0.5, 1.2, 0.85], { a1: 0.55 * k, soft: w * 4, add: 1, wob: 0 }); P.line(pts, [w * (2 + 1.6 * k), w * (2 + 1.6 * k)], "#ffffff", { wob: 0 }); }
    rope(P, pts, w * (1 + 0.7 * k), neg);
    if (k > 0.05) P.line(pts, [w * 1.3 * k, w * 1.3 * k], [1.5, 2.2, 1.9], { wob: 0 });
    for (const x of [p0, p1]) P.fill(ring(x[0], x[1], w * (1.15 + 0.8 * k)), { col: tones(neg).steel, ink: INK, inkW: 2.6, rim: tones(neg).rim, rimW: 3 });
  });
  if (only === "three") return;
  const push = (pts) => pts.map(([x, y], i) => { const u = i / (pts.length - 1), k = u < at ? u / at : (1 - u) / (1 - at); return [x, y - bow * k ** 1.4]; });
  if (cut < 0) {
    const pts = push(span(a, c, sag[3], 0, 1, 0));
    if (mark > 0) P.line(pts, [w * 7, w * 7], [1.5, 0.12, 0.2], { a1: 0.6 * mark, soft: w * 3, wob: 0 });
    rope(P, pts, w, neg);
    if (mark > 0) P.line(pts, [w * 1.05, w * 1.05], "#e01a30", { a1: Math.min(1, mark), wob: 0 });
    return;
  }
  const k = outCubic(cut / 0.3), drop = fall * fall * 620, m = hang(a, c, sag[3], at);
  m[1] -= bow;
  for (const [root, u0, dir] of [[a, 0, -1], [c, 1, 1]]) {
    const rest = [root[0] - dir * 50, root[1] + (dir < 0 ? 330 : 270)];
    const end = [mix(m[0], rest[0], k) + dir * 120 * Math.sin(k * 3.14), mix(m[1], rest[1], k) - 170 * Math.sin(k * 3.14) + drop];
    const mid = hang(a, c, sag[3], mix(u0, at, 0.5));
    const q1 = [mix(mid[0], (root[0] + end[0]) / 2 + dir * 110 * Math.sin(k * 5), k), mix(mid[1] - bow * 0.5, (root[1] + end[1]) / 2 + 30, k) + drop * 0.5];
    const pts = Array.from({ length: 17 }, (_, i) => { const u = i / 16, v = 1 - u; return [v * v * root[0] + 2 * u * v * q1[0] + u * u * end[0], v * v * (root[1] + drop * 0.7) + 2 * u * v * q1[1] + u * u * end[1]]; });
    // the smear of the whip
    if (cut < 0.22) for (const [dy, o2] of [[60, 0.55], [130, 0.3]]) P.line([m, [(m[0] + end[0]) / 2 + dir * 40, (m[1] + end[1]) / 2 - dy], end], [0, w * 2.4, 0], "#e01a30", { a1: o2 * (1 - cut / 0.22), wob: 0 });
    rope(P, pts, w, neg);
    if (mark > 0) P.line(pts, [w * 1.05, w * 1.05], "#e01a30", { a1: mark, wob: 0 });
    // the frayed end
    const [px, py] = pts[15], ang = Math.atan2(end[1] - py, end[0] - px);
    for (let i = -3; i <= 3; i++) { const h = ang + i * 0.3, L = w * (2.2 + 1.6 * hash(i + u0 * 9)); P.line([end, [end[0] + Math.cos(h) * L * 0.6, end[1] + Math.sin(h) * L * 0.6], [end[0] + Math.cos(h + i * 0.2) * L, end[1] + Math.sin(h + i * 0.2) * L]], [w * 0.3, w * 0.2, 0], tones(neg).cable, { ink: INK, wob: 0.2 }); }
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
// the lip of each fall, caught as it poured: ribbons still joined to the crest, tapering to a point, a drop or two let go
export function lips(P, cr, neg, grow = 1) {
  if (grow <= 0.02) return;
  for (let bay = 0; bay <= 5; bay++) for (let j = 0; j < 3; j++) {
    const h = hash(bay * 7 + j), h2 = hash(bay * 13 + j + 40), x = 236 * bay - 54 + j * 55 + 26 * (h - 0.5), ng = typeof neg === "function" ? neg(x, cr + 60) : neg;
    const W = (13 + 30 * h2 * h2) * grow, L = (36 + 150 * h * h) * grow, s = (hash(bay + j * 5) - 0.5) * 22 * grow;
    const q = [[x - W * 1.15, cr - 3, 1], [x + W * 1.15, cr - 3, 1], [x + W * 0.45, cr + L * 0.24], [x + s + W * 0.2, cr + L * 0.66], [x + s * 0.4, cr + L, 1], [x + s - W * 0.24, cr + L * 0.66], [x - W * 0.46, cr + L * 0.24]];
    P.fill(q, { col: ng ? "#54ab8a" : "#8fdcbc", col2: ng ? "#cdeadc" : "#e8fff6", grad: [x + W, cr + L * 0.5, x - W * 0.6, cr + L * 0.2], hard: 0.7, ink: ng ? "#04261b" : "#04201a", inkW: 2.6, wob: 0.6 });
    P.line([[x - W * 0.55, cr + 2], [x - W * 0.18, cr + L * 0.26], [x + s - 1, cr + L * 0.7]], [0, 2 + W * 0.16, 0], "#ffffff", { clip: q, wob: 0 });
    P.line([[x + W * 0.4, cr + 4], [x + W * 0.16, cr + L * 0.3], [x + s + 2, cr + L * 0.62]], [0, 2.4, 0], ng ? "#0d4f39" : "#2f8266", { clip: q, wob: 0 });
    let v = cr + L + 14 + 20 * h2;
    for (let i = 0; i < (bay + j) % 3; i++) { const r = (3 + 8 * hash(bay * 3 + j + i * 7)) * grow; bead(P, x + s * 0.3 + (i ? 7 : -2), v, r * 0.8, r * 1.15, 0.1 * (h - 0.5), ng, i ? 0 : 1); v += r * 2 + 12 + 30 * h; }
  }
}

// ---- him from behind and a little to one side (bust space), going to the right: one outline for skull, brow, cheek,
// muzzle and chin; the hair follows the skull down into locks at the nape
const REAR = [[636, 96], [582, 106], [538, 138], [512, 184], [504, 238], [510, 296], [528, 344], [548, 384], [556, 432], [692, 436], [708, 396], [748, 384], [786, 370], [820, 352], [848, 338], [862, 316], C(858, 294), [834, 280], [806, 270], [788, 252], [780, 230], [786, 208], [776, 164], [744, 124], [694, 100]];
const LOCKS = [[762, 134], [736, 104], [692, 86], [632, 80], [574, 94], [530, 128], [504, 180], [496, 240], [500, 300], [512, 346], C(524, 372), [530, 362], C(540, 408), [548, 372], C(572, 406), [570, 364], C(594, 376), [584, 340], [588, 300], [606, 264], C(626, 272), [626, 232], [658, 196], C(668, 214), [686, 166], [718, 140]];
export function back(P, o = {}) {
  const { t = 0 } = o, sw = 5 * Math.sin(t * 5.2 - 1);
  wings(P, { t, rim: RIM, part: "up", wind: 1.6 });
  const coat = both([[640, 372], [590, 380], [520, 410], [440, 432], [392, 470], [368, 560], [392, 700], [408, 800], [380, 930]]);
  P.fill(coat, { col: GREEN.base, col2: GREEN.deep, grad: [480, 420, 800, 760], hard: 0.6, ink: INK, inkW: 6, tex: 0.3, rim: RIM, rimW: 14, rimDir: [0.85, -0.5] });
  P.fill(coat, { col: GREEN.base, a1: 0, rim: GREEN.hi, rimW: 9, rimDir: [-0.85, -0.4] });
  P.line([[652, 440], [660 + sw, 600], [652, 700]], [3, 7, 4], INK);
  for (const m of [(p) => p, flip]) {
    P.line(m([[470, 448], [520, 560], [532, 690], [520, 930]]), [0, 6, 4, 2], INK, { clip: coat });
    P.line(m([[482, 448], [532, 560], [544, 690], [532, 930]]), [0, 3, 2, 0], GREEN.lit, { clip: coat });
    P.fill(m([C(548, 690), C(600, 684), [598, 706], [550, 712]]), { col: GREEN.satin, ink: INK, inkW: 3 });
    P.fill(m([C(560, 698), [568, 690], [576, 698], [568, 706]]), { col: SILVER.lit, ink: INK, inkW: 2.4 });
  }
  wings(P, { t, rim: RIM, part: "low", wind: 1.6 });
  P.with((x, y) => [x + 640 - 624, y > 370 ? 370 + (y - 370) * 0.6 : y, 1], () => neck(P));
  const whisk = (x, y, ex, ey) => { const q = [[x, y], [(x + ex) / 2, (y + ey) / 2 - 10], [ex, ey + sw]]; P.line(q, [7, 4.5, 0], INK); P.line(q, [3.2, 2.2, 0], "#eef6f0"); };
  // the head turns a little with each step, about the nape
  const a = 0.035 * Math.sin(t * 5.2), ca = Math.cos(a), sa = Math.sin(a);
  P.with((x, y) => [600 + (x - 600) * ca - (y - 390) * sa, 390 + (x - 600) * sa + (y - 390) * ca, 1], () => {
    // shadow side of the fur, then the one lit plane toward the moon
    P.fill(REAR, { col: "#5a5862", ink: INK, inkW: 5.6, rim: RIM, rimW: 11, rimDir: [0.85, -0.45] });
    P.fill([[700, 80], [760, 140], [762, 214], [724, 262], [716, 316], [744, 356], [800, 362], [900, 330], [900, 80]], { clip: REAR, col: "#8d8a93" });
    const PAD = [[790, 288], [824, 276], [856, 292], [860, 316], [838, 336], [804, 344], [780, 328], [774, 304]];
    P.fill(PAD, { clip: REAR, col: "#dedad6", ink: INK, inkW: 3 });
    P.fill([[834, 272], [854, 272], [868, 284], [860, 298], [842, 294]], { col: "#1c2425", ink: INK, inkW: 3.4, rim: "#a9adbb", rimW: 4 });
    P.line([[854, 318], [828, 332], [800, 328], [788, 316]], [2, 4.6, 3, 0], INK);
    for (const [x, y] of [[808, 298], [820, 308], [804, 314], [834, 312]]) P.fill(ring(x, y, 2.4), { col: INK });
    whisk(818, 306, 908, 288); whisk(814, 316, 900, 338); whisk(804, 322, 866, 374);
    // the cheek's own mass, the lid of the far eye and its brow
    P.line([[762, 248], [738, 286], [738, 326], [766, 358]], [0, 4.4, 3.4, 0], INK);
    P.line([[742, 228], [760, 240], [782, 228]], [1.4, 9, 1], INK);
    for (const [x, y] of [[750, 236], [762, 240], [774, 237]]) P.line([[x, y], [x - 3, y + 10]], [3, 0], INK);
    P.line([[734, 200], [756, 188], [782, 196]], [1, 11, 2], HAIR.dark);
    P.fill(LOCKS, { col: HAIR.base, col2: HAIR.dark, grad: [640, 170, 560, 300], hard: 1, ink: INK, inkW: 5, rim: RIM, rimW: 11, rimDir: [0.85, -0.45] });
    for (const [i, q] of [
      [[752, 130], [690, 94], [590, 100], [522, 180], [512, 280], [534, 376]], [[730, 136], [680, 112], [604, 118], [542, 190], [530, 280], [566, 390]],
      [[712, 144], [660, 130], [600, 148], [560, 214], [550, 290], [574, 370]], [[686, 164], [640, 156], [592, 190], [570, 250], [566, 320], [588, 368]],
      [[640, 186], [606, 210], [586, 260], [580, 310]], [[752, 124], [680, 86], [596, 88], [524, 144], [502, 232], [506, 300]],
    ].entries()) {
      P.line(q, [0, 8, 6, 4, 0], HAIR.deep, { clip: LOCKS });
      if (i < 5) P.line(q.map(([x, y]) => [x + 8, y + 9]), [0, 3.4, 2.4, 0], HAIR.lit, { clip: LOCKS });
    }
    P.line([[718, 110], [646, 96], [580, 118], [534, 176]], [0, 16, 12, 0], HAIR.hi, { clip: LOCKS });
    // the ear: a seal's, a small hole with no flap, clear of the hair
    P.fill(ring(648, 290, 10, 15), { col: "#14131a", ink: INK, inkW: 3 });
    P.line([[662, 272], [668, 292], [658, 310]], [0, 4.4, 0], "#dedad6");
  });

  P.fill([C(648, 414), [584, 378], [540, 326], C(482, 270), [500, 362], [546, 422], [640, 450], [724, 424], [756, 376], C(792, 300), [736, 356], [700, 392]], { col: GREEN.satin, col2: GREEN.dark, grad: [640, 320, 640, 440], hard: 0.6, ink: INK, inkW: 5, rim: RIM, rimW: 6 });
  P.line([[650, 418], [652, 446]], [3, 5], INK);
  P.line([[492, 290], [540, 336], [590, 382], [648, 410], [700, 388], [736, 352], [784, 312]], [1.5, 5, 5, 4, 5, 4, 2], SILVER.lit);
}
// his two hands from behind: the red one, raised to the hanging water on the left; the white one with the chain, on the right
export function rearArms(P, t = 0) {
  const s = Math.sin(t * 5.2), c = Math.cos(t * 5.2);
  sleeve(P, [[476, 442], [346 + 14 * s, 566], [332 + 30 * s, 428 - 26 * c]], [130, 108, 80], { rim: RIM });
  hand(P, { x: 332 + 30 * s, y: 432 - 26 * c, s: 1.2, rot: -0.3 + 0.22 * s, red: true, pose: "open", back: true });
  sleeve(P, [[808, 442], [930, 590], [906 - 24 * s, 512 + 14 * c]], [130, 108, 80], { rim: RIM });
  const sw = 16 * Math.sin(t * 5.2 - 1.4);
  chain(P, [[904 - 24 * s, 470], [930 + sw, 560], [850 + sw * 2, 650], [760 + sw, 640], [700, 700]], 14);
  hand(P, { x: 906 - 24 * s, y: 516 + 14 * c, s: 1.1, rot: 0.34, mirror: -1, pose: "pinch", back: true });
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
  float l = dot(c, vec3(.3, .59, .11));
  vec3 n = mix(vec3(.004, .035, .03), vec3(.03, .17, .12), smoothstep(.5, .72, l));
  n = mix(n, vec3(.2, .5, .37), smoothstep(.84, .86, l));
  n *= .85 + .3 * fbm(p * .006 + vec2(uT * .3, 0.));
  vec2 d = (p - uB.xy) * vec2(1., 2.17); float r = length(d), in_ = smoothstep(uB.z + 2., uB.z - 2., r);
  vec3 k = mix(c, n, clamp(uK * (1. - in_), 0., 1.));
  k += vec3(.5, 1., .75) * exp(-max(0., r - uB.z) / 60.) * (1. - in_) * .35 * step(1., uB.z) * uK;
  o = vec4(k, 1);
}`;
