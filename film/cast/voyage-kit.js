// Shared by the crossing's shots: the looks, the places (whirlpool, open sea, edge, deep, roots, soap skin), what flies, and the thing below.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { glsl } from "../gl.js";
import { loadKit, oval } from "./hero-kit.js";
import * as S from "./straw-seal-set.js";
import { INK } from "./straw-seal.js";

export const PUP = [646, 452]; // where the pup sits in both sets of plates
export const CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
export const LOOK = { bloom: 0.36, knee: 1.02, vig: 0.24, grain: 0.022, fringe: 0.002, bars: 0.085, sat: 1.06 };

// a drawing placed, turned and scaled with its ink scaled to match; (px, py) is the point of the drawing put at (x, y)
export function at(P, { x = 640, y = 360, s = 1, ang = 0, sx = 1, sy = 1 }, draw, px = 640, py = 360) {
  const c = Math.cos(ang), n = Math.sin(ang), fill = P.fill;
  P.fill = (q, o = {}) => fill.call(P, q, { ...o, inkW: (o.inkW ?? 0) * Math.max(0.55, s), rimW: (o.rimW ?? 4) * s, shadeW: (o.shadeW ?? 10) * s, soft: (o.soft ?? 0) * s });
  try { P.with((qx, qy) => { const u = (qx - px) * s * sx, v = (qy - py) * s * sy; return [x + u * c - v * n, y + u * n + v * c, s]; }, draw); } finally { P.fill = fill; }
}

// spiral arms of lit water; r in sheet px of the unsquashed pool
const SWIRL = `
vec3 swirl(vec2 d, float t) {
  float r = length(d), a = atan(d.y, d.x), l = log(r + 18.);
  float n = noise(vec2(cos(a), sin(a)) * 3. + vec2(l * 3. - t * 2., t));
  float arm = .5 + .5 * sin(a * 3. + l * 6.5 - t * 6. + 3. * n);
  vec3 c = mix(vec3(.02, .05, .24), vec3(.04, .26, .74), smoothstep(.3, .55, arm));
  c = mix(c, vec3(.12, .58, 1.), smoothstep(.72, .76, arm));
  c = mix(c, vec3(.9, 1.45, 1.7), smoothstep(.93, .96, arm + .08 * n));
  return mix(c, vec3(1.3, 1.8, 2.1), exp(-r / 70.));
}`;
// over the hall's plate. uB: pool centre, how far it has opened, how strong its light from below
const WHIRL = glsl`
uniform sampler2D uTex;
${SWIRL}
float blob(vec2 p, vec2 c, vec2 r) { return (length((p - c) / r) - 1.) * min(r.x, r.y); }
float lum(vec2 u) { return dot(texture(uTex, u).rgb, vec3(.3, .59, .11)); }
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y; vec3 c = texture(uTex, uv).rgb;
  float fall = uB.w * smoothstep(560., 90., length((p - uB.xy) * vec2(1., 1.15)));
  float edge = max(0., lum(uv) - lum(uv - vec2(0., 7. / 720.)));
  c *= mix(vec3(1), mix(vec3(.55, .6, .9), vec3(.6, 1.05, 1.9), fall), uB.w);
  c += vec3(.1, .5, 1.3) * fall * (.07 + 2.6 * edge);
  float pup = min(min(blob(p, vec2(650, 411), vec2(39, 37)), blob(p, vec2(654, 440), vec2(36, 30))), min(blob(p, vec2(608, 438), vec2(28, 9)), blob(p, vec2(676, 460), vec2(14, 19))));
  float folk = min(blob(p, vec2(468, 448), vec2(56, 92)), blob(p, vec2(818, 440), vec2(58, 95)));
  vec2 d = (p - uB.xy) * vec2(1., 2.1); float R = uB.z * 205., a = atan(d.y, d.x);
  float m = smoothstep(R, R - 14., length(d) + 22. * (noise(vec2(a * 9., uT * 4.)) - .5)) * step(.01, uB.z);
  float free = smoothstep(-1., 2.5, min(pup, folk));
  c = mix(c, swirl(d, uT), m * free);
  c += vec3(.3, .9, 1.6) * exp(-abs(length(d) - R) / 14.) * step(.01, uB.z) * free * .8;
  c += vec3(.5, 1., 1.6) * exp(-max(0., pup) / 7.) * step(0., pup) * fall * .5;
  o = vec4(c, 1);
}`;
// the whirlpool filling the frame. uB: centre, how flat it lies, how bright; uA: the dark above it
const VORTEX = glsl`
${SWIRL}
void main() {
  vec2 p = sheet(); vec2 d = (p - uB.xy) * vec2(1., uB.z);
  vec3 c = swirl(d * .72, uT);
  c = mix(c, vec3(.015, .02, .12), smoothstep(380., 1100., length(d)));
  float sky = smoothstep(uB.y - 40., uB.y - 420., p.y);
  c = mix(c, uA.rgb, sky * uA.a);
  float a = atan(p.x - uB.x, uB.y + 90. - p.y);
  c += vec3(.12, .45, 1.) * smoothstep(.55, .8, noise(vec2(a * 11. + uT * .5, uT * .3))) * sky * smoothstep(900., 100., length(p - uB.xy)) * .5;
  o = vec4(c * uB.w, 1);
}`;
// the edge of the world. uB: the lip (x, y); left of its slanting rim is sea and curtain, right of it nothing down to the dark
const EDGE = glsl`
void main() {
  vec2 p = sheet(); float x = p.x - uB.x, y = p.y - uB.y;
  vec3 c = mix(vec3(.05, .09, .42), vec3(.1, .42, .9), smoothstep(-520., -250., y));
  c = mix(c, vec3(.62, .9, 1.), smoothstep(-280., -60., y));
  c = mix(c, vec3(.08, .22, .62), smoothstep(-20., 230., y)); c = mix(c, vec3(.008, .006, .06), smoothstep(200., 560., y));
  float cl = fbm(p * vec2(.006, .012) + vec2(uT * .05, 0.));
  c = mix(c, vec3(1., .98, .94), smoothstep(.66, .67, cl) * (1. - smoothstep(-200., -40., y)));
  float far = fbm(p * vec2(.011, .03) - vec2(uT * .12, uT * .5));
  c = mix(c, c * .6 + vec3(.4, .5, .65), smoothstep(.64, .66, far) * smoothstep(20., 90., y) * (1. - smoothstep(200., 420., y)));
  float rim = y < 0. ? y * 1.3 : y * .16 + 34. * (noise(vec2(y * .02 - uT * 6., 3.)) - .5);
  if (y > -130. && x < rim) {
    vec3 w;
    if (y < 0.) {
      float z = 150. / (y + 138.); float n = noise(vec2(x * z * .014 + uT * 2.5, z * 6.));
      w = mix(vec3(.03, .2, .56), vec3(.2, .7, .95), smoothstep(-130., 0., y));
      w = mix(w, vec3(.95, 1.05, 1.1), smoothstep(.7, .72, n));
    } else {
      float s = noise(vec2((x - y * .16) * .05, y * .005 - uT * 7.)) * .65 + noise(vec2(x * .17, y * .016 - uT * 11.)) * .35;
      w = mix(vec3(.05, .34, .76), vec3(.2, .68, .98), smoothstep(.42, .46, s));
      w = mix(w, vec3(1.15, 1.22, 1.28), smoothstep(.66, .68, s));
      w = mix(w, vec3(.01, .03, .18), smoothstep(40., 500., y));
    }
    c = w;
  }
  if (y > -130.) c = mix(c, vec3(1.3, 1.38, 1.45), smoothstep(14., 5., abs(x - rim)) * (1. - smoothstep(220., 420., y)));
  c = mix(c, vec3(.82, .92, 1.), smoothstep(150., 0., length(vec2(x + y * .1, (y - 330.) * .8))) * smoothstep(.42, .6, fbm(p * .025 - vec2(0., uT * 4.))));
  o = vec4(c, 1);
}`;
// straight down the fall. uB: the vanishing point far below; water on the lower left, open air elsewhere, all of it rushing up past
const FALLS = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x), l = log(r + 30.);
  vec2 ring = vec2(cos(a), sin(a));
  float wall = smoothstep(-.02, .02, dot(ring, vec2(-.75, .66)) + .12 * (noise(vec2(l * 3. - uT * 7., a * 4.)) - .5) + .1);
  float s = noise(vec2(a * 22., l * 1.6 - uT * 8.)) * .65 + noise(vec2(a * 55., l * 3.5 - uT * 14.)) * .35;
  vec3 w = mix(vec3(.04, .28, .7), vec3(.18, .64, .96), smoothstep(.42, .46, s));
  w = mix(w, vec3(1.15, 1.22, 1.28), smoothstep(.66, .68, s));
  vec3 air = mix(vec3(.1, .36, .8), vec3(.5, .8, 1.), smoothstep(500., 900., r));
  air = mix(air, vec3(.95, .97, 1.), smoothstep(.62, .64, fbm(ring * 3. + vec2(l * 2.4 - uT * 4., 0.))) * smoothstep(130., 420., r));
  vec3 c = mix(air, w, wall);
  c = mix(vec3(.006, .004, .045), c, smoothstep(40., 620., r));
  c += vec3(.15, .5, 1.) * smoothstep(.6, .9, noise(vec2(a * 40., l * 1.2 - uT * 6.))) * smoothstep(60., 300., r) * .25;
  o = vec4(c, 1);
}`;
// open water going down. uB.x: depth 0 blue .. 1 indigo
const DEEP = glsl`
void main() {
  vec2 p = sheet(); float k = clamp(p.y / 720., 0., 1.);
  vec3 c = mix(mix(vec3(.08, .42, .82), vec3(.03, .15, .5), k), mix(vec3(.045, .06, .27), vec3(.008, .004, .05), k), uB.x);
  float a = atan(p.x - 300., p.y + 260.);
  c += vec3(.1, .4, .8) * smoothstep(.5, .85, noise(vec2(a * 16. + uT * .4, uT * .25))) * (1. - k) * (1. - .7 * uB.x) * .55;
  c *= .88 + .24 * fbm(p * .004 + vec2(0., uT * .3));
  for (int L = 0; L < 2; L++) {
    float s = 60. + 50. * float(L); vec2 q = p + vec2(0., uT * (60. + 90. * float(L))); vec2 i = floor(q / s), h = hash2(i + float(L) * 17.);
    float d = length((fract(q / s) - .5 - (h - .5) * .7) * s);
    c += vec3(.4, .8, 1.2) * smoothstep(2.6 + float(L), .6, d) * step(.55, h.x) * .7;
  }
  o = vec4(c, 1);
}`;
// the second world from below: roots of green and violet light and stars. uB: the glass surface's y (-500: not yet), how near the roots
const ROOTS = glsl`
void main() {
  vec2 p = sheet(); float S = uB.x;
  vec3 c = mix(vec3(.012, .016, .09), vec3(.01, .06, .12), smoothstep(0., 720., p.y));
  vec2 i = floor(p / 34.), h = hash2(i); float d = length((fract(p / 34.) - .5 - (h - .5) * .7) * 34.);
  c += vec3(1.2, 1.3, 1.6) * smoothstep(2.4, .5, d) * step(.7, h.x) * (.6 + .4 * sin(uT * 9. + h.y * 30.));
  vec2 q = p - vec2(640, 900); float a = atan(q.x, -q.y), r = length(q) / uB.y;
  float w = a * 9. + 2.6 * (fbm(vec2(r * .007, a * 3.)) - .5) + .5 * sin(r * .02 - uT * 3.);
  float root = 1. - abs(noise(vec2(w, r * .004)) - .5) * 2.;
  float fine = 1. - abs(noise(vec2(w * 3.1, r * .011 - uT)) - .5) * 2.;
  vec3 col = mix(vec3(.1, 1.3, .75), vec3(.95, .3, 1.5), smoothstep(.35, .65, noise(vec2(a * 4., 2.))));
  float reach = smoothstep(820., 260., r);
  c += col * (pow(root, 14.) * 1.4 + pow(fine, 22.) * .5 + pow(root, 3.) * .08) * reach;
  c += vec3(.5, .9, 1.3) * exp(-length(q - vec2(0, -180)) / 190.) * .5;
  if (S > -400.) {
    float y = p.y - S - 9. * sin(p.x * .016 + uT * 5.);
    if (y < 0.) {
      float z = 220. / (30. - y); vec2 g = vec2((p.x - 640.) * z * .012, z * 9.), gi = floor(g), gf = fract(g); float near = 9., next = 9.;
      for (int u = -1; u <= 1; u++) for (int v = -1; v <= 1; v++) { vec2 o2 = vec2(u, v); float e = length(o2 + hash2(gi + o2) - gf); if (e < near) { next = near; near = e; } else next = min(next, e); }
      vec3 glass = mix(vec3(.02, .05, .17), vec3(.004, .006, .04), smoothstep(0., -400., y));
      glass += vec3(.1, .75, .8) * smoothstep(.45, .8, fbm(vec2(p.x * .004 + uT * .2, y * .02))) * smoothstep(-420., -40., y) * .45;
      glass += vec3(.35, .8, 1.1) * smoothstep(.07, .02, next - near) * smoothstep(-6., -90., y) * .5;
      glass += vec3(1.2) * step(.985, hash(floor(p / 5.))) * .8;
      c = glass;
    }
    c += vec3(.6, 1.2, 1.5) * exp(-abs(y) / 5.) * 1.2;
  }
  o = vec4(c, 1);
}`;
// a soap skin. uB: centre, radii; uK: how far it has closed from the masthead down; uA.a: age of the one ring, below 0 none
const SOAP = glsl`
void main() {
  vec2 p = sheet(), d = (p - uB.xy) / uB.zw; float r = length(d), a = atan(d.y, d.x);
  float edge = -1.15 + 2.35 * uK + .06 * sin(d.x * 9. + uT * 20.);
  vec3 c = vec3(0); float al = 0.;
  vec3 film = .6 + .55 * cos(6.2832 * (a * .32 + r * 1.3 + .25 * fbm(d * 2.4 + uT * .7)) + vec3(0., 2.1, 4.2));
  if (r < 1. && d.y < edge) {
    float k = pow(r, 6.);
    al = .05 + .5 * k; c = film * al * 1.1;
    float hi = smoothstep(.05, .0, abs(r - .86) - .018) * smoothstep(.55, .2, abs(a + 2.25)) + smoothstep(.07, .03, length(d - vec2(-.34, -.66)));
    c += vec3(1.5) * hi; al = min(1., al + hi);
    float rim = smoothstep(.022, .006, abs(r - .985)); c = mix(c, film * .6 + .75, rim); al = max(al, rim);
  }
  if (uK < .999 && r < 1.02) { float lead = smoothstep(.045, .0, abs(d.y - edge)); c += vec3(1.3, 1.5, 1.7) * lead; al = max(al, lead); }
  if (uA.a >= 0.) { float R = 1. + uA.a * 2.4, w = smoothstep(.04, .0, abs(r - R)) * exp(-uA.a * 5.); c += (film * .5 + .8) * w; al = max(al, w); }
  o = vec4(c, clamp(al, 0., 1.));
}`;

export function load(F) {
  loadKit(F); S.load(F);
  for (const [k, v] of Object.entries({ VY_WHIRL: WHIRL, VY_VORTEX: VORTEX, VY_EDGE: EDGE, VY_FALLS: FALLS, VY_DEEP: DEEP, VY_ROOTS: ROOTS, VY_SOAP: SOAP })) F.shader(k, v);
}
export const vortex = (F, t, { x = 640, y = 520, flat = 2.2, lum = 1, above = "#160c38", dark = 0.85, cam } = {}) => F.sky("VY_VORTEX", { t, a: above, aa: dark, b: [x, y, flat, lum], ...cam });
export const edgeSea = (F, t, lip, cam) => F.sky("VY_EDGE", { t, b: [lip[0], lip[1], 0, 0], ...cam });
export const falls = (F, t, vp, cam) => F.sky("VY_FALLS", { t, b: [vp[0], vp[1], 0, 0], ...cam });
export const deep = (F, t, k, cam) => F.sky("VY_DEEP", { t, b: [k, 0, 0, 0], ...cam });
export const roots = (F, t, surface = -500, near = 1, cam) => F.sky("VY_ROOTS", { t, b: [surface, near, 0, 0], ...cam });
export const soap = (F, t, x, y, rx, ry, { close = 1, ring = -1, cam } = {}) => F.sky("VY_SOAP", { t, a: "#ffffff", aa: ring, b: [x, y, rx, ry], k: close, blend: "over", ...cam });

// everything that streams up past the lens in a fall: drops, or bare streaks
export function updraft(P, t, { n = 60, k = 1, col = "#eaf8ff", seed = 0, drop = true, x0 = -60, w = 1400 } = {}) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), x = x0 + w * hash(i + seed + 3), y = 900 - ((hash(i + seed + 7) + t * (1.6 + 2.2 * h)) % 1) * 1100, L = (60 + 220 * h) * k, r = (2 + 9 * hash(i + seed + 5) ** 3) * k;
    P.line([[x, y + L], [x, y + L * 0.4], [x, y]], [0, r * 0.7, r], col, { a1: 0.75, wob: 0 });
    if (drop && r > 5) P.fill([[x, y - r * 1.6, 1], [x + r, y + r * 0.2], [x, y + r], [x - r, y + r * 0.2]], { col: "#ffffff", col2: "#7fc4ff", grad: [x, y - r, x, y + r], ink: "#123a78", inkW: 2, wob: 0 });
  }
}
export function ropes(P, t, { xs = [110, 250, 1050, 1190], k = 1 } = {}) {
  xs.forEach((x, i) => {
    const q = Array.from({ length: 8 }, (_, j) => { const v = j / 7; return [x + (x - 640) * 0.25 * (1 - v) + 46 * v * Math.sin(t * 17 - v * 9 + i * 2), 860 - 960 * v]; });
    const w = q.map((_, j) => (22 - j * 1.6) * k);
    P.line(q, w.map((v) => v + 8), INK); P.line(q, w, "#e8cb8c"); P.line(q, w.map((v) => v * 0.3), "#a87c44");
  });
}
export function star(P, x, y, r, col = [1.7, 1.6, 1.1]) { P.fill([[x, y - r, 1], [x + r * 0.22, y - r * 0.22, 1], [x + r, y, 1], [x + r * 0.22, y + r * 0.22, 1], [x, y + r, 1], [x - r * 0.22, y + r * 0.22, 1], [x - r, y, 1], [x - r * 0.22, y - r * 0.22, 1]], { col, wob: 0 }); }

// ---- the thing in the deep: a head like a mountain, filling the right of the frame; its one eye at (900, 320). open 0..1
const HIDE = { col: "#17285a", col2: "#060a22" };
export function thing(P, { t = 0, open = 0 } = {}) {
  const mass = [[470, 820], [520, 640], [486, 520], [540, 420], [508, 330], [556, 230], [540, 150, 1], [650, 120], [690, 30, 1], [780, 62], [870, -40, 1], [960, 20], [1100, -70, 1], [1180, 0], [1340, -90], [1400, 820]];
  P.fill(mass, { ...HIDE, grad: [620, 120, 1200, 700], hard: 0.35, ink: "#03040f", inkW: 12, tex: 0.6, jag: 30, rim: "#2f74b8", rimW: 24, rimDir: [-0.8, -0.6] });
  const on = { clip: mass };
  for (let i = 0; i < 7; i++) { const y = 40 + i * 118 + (i > 2 ? 90 : 0); P.line([[500, y + 90], [640, y + 20], [820, y - 30], [1010, y - 36], [1200, y + 6], [1340, y + 80]], [2, 9, 14, 12, 8, 2], "#040718", { ...on, a1: 0.9 }); P.line([[540, y + 82], [660, y + 30], [830, y - 14], [1010, y - 20]], [0, 5, 5, 0], "#2a5a98", { ...on, a1: 0.55 }); }
  for (let i = 0; i < 80; i++) { const x = 520 + 760 * hash(i + 2), y = 760 * hash(i + 40), r = 3 + 15 * hash(i + 9) ** 3; if (Math.hypot((x - 900) / 1.9, y - 320) < 150) continue; P.fill(oval(x, y, r, r * 0.8, 9), { ...on, col: "#3a5c80", col2: "#0c1430", grad: [x - r, y - r, x + r, y + r], hard: 0.6, ink: "#040718", inkW: 3 }); }
  const C = 900, E = 320, up = mix(4, -128, open), dn = mix(12, 96, open);
  const eye = [[C - 236, E + 14, 1], [C - 120, E + up * 0.82], [C + 10, E + up], [C + 140, E + up * 0.76], [C + 238, E - 16, 1], [C + 130, E + dn * 0.8], [C, E + dn], [C - 130, E + dn * 0.72]];
  // the socket: heavy folds that the lids move in
  P.fill([[C - 290, E + 24], [C - 140, E - 176], [C + 40, E - 204], [C + 214, E - 140], [C + 296, E - 26], [C + 180, E + 136], [C, E + 176], [C - 170, E + 122]], { ...on, col: "#0a1436", col2: "#1c336c", grad: [C, E - 200, C, E + 170], hard: 0.4, ink: "#03040f", inkW: 9, rim: "#3e8ccc", rimW: 16, rimDir: [0, 1] });
  if (open > 0.02) {
    const c = { clip: eye, wob: 0 };
    P.fill(eye, { col: "#2a1208", col2: "#8a5a10", grad: [C, E - 120, C, E + 90], hard: 0.3, ink: "#03040f", inkW: 8 });
    P.fill(oval(C, E - 6, 138, 138, 40), { ...c, col: [1.5, 1.05, 0.14], col2: [0.75, 0.2, 0.02], grad: [C, E + 100, C, E - 120], hard: 0.3, ink: "#2a0c02", inkW: 9 });
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832, r = 128 - 40 * hash(i); P.line([[C + 48 * Math.cos(a), E - 6 + 92 * Math.sin(a)], [C + r * Math.cos(a + 0.03), E - 6 + r * Math.sin(a + 0.03)]], [4.5, 0], i % 2 ? "#7a2a04" : "#ffe27a", { ...c, a1: 0.8 }); }
    const w = mix(52, 30, open) + 3 * Math.sin(t * 2);
    P.fill([[C, E - 132, 1], [C + w, E - 6], [C, E + 118, 1], [C - w, E - 6]], { ...c, col: "#05010a" });
    P.fill(oval(C - 66, E - 62, 30, 20, 14), { ...c, col: [2.2, 2, 1.7] });
    P.fill(oval(C + 62, E + 40, 10, 8, 10), { ...c, col: [1.8, 1.5, 1.1] });
    P.fill([[C - 236, E - 130], [C + 240, E - 130], [C + 240, E + up * 0.6], [C, E + up * 0.62], [C - 236, E + up * 0.4]], { clip: eye, col: "#14040c", a1: 0.55, soft: 14 });
    P.fill(oval(C, E, 330, 190, 30), { col: [0.55 * open, 0.3 * open, 0.04 * open], add: 1, soft: 150, a1: 0.8, wob: 0 });
  }
  const lidU = [[C - 262, E + 20], [C - 132, E + up * 0.9 - 14], [C + 10, E + up - 18], [C + 150, E + up * 0.82 - 14], [C + 264, E - 24]];
  P.line(lidU, [3, 22, 28, 20, 3], "#03040f"); P.line(lidU.map(([x, y]) => [x, y - 36 - 8 * open]), [0, 9, 12, 8, 0], "#040718"); P.line(lidU.map(([x, y]) => [x * 1.04 - 36, y - 74 - 16 * open]), [0, 6, 9, 5, 0], "#040718");
  const lidD = [[C - 236, E + 16], [C - 120, E + dn * 0.86 + 12], [C + 10, E + dn + 16], [C + 140, E + dn * 0.76 + 8], [C + 250, E - 14]];
  P.line(lidD, [2, 14, 16, 12, 2], "#03040f"); P.line(lidD.map(([x, y]) => [x, y + 34]), [0, 7, 9, 6, 0], "#040718");
  P.line([[C - 260, E - 150], [C - 90, E - 250], [C + 150, E - 232], [C + 330, E - 110]], [0, 34, 30, 0], "#040718");
  P.line([[C - 250, E - 166], [C - 90, E - 268], [C + 130, E - 252]], [0, 8, 0], "#2f74b8", { a1: 0.8 });
}
