// ORSK, the Horizon King. The pup plants itself in a rising wind, the walls of the world blow away, and there is a white-hot
// plain with an army to the horizon. 65 shields are compared one by one; one cut, and the answer was already standing.
import { cutArm, shoulder } from "../cast/orsk-arm.js";
import { banner, bank, burned, host, runner } from "../cast/orsk-host.js";
import { FUR, POSES, bust, cloak, figure, hand, legs, sword, swordArm, swordOutline, torso } from "../cast/orsk-body.js";
import { BIG, BRONZE, CRIMSON, CX, HORNS, INK, MANE, RIM, maneBack, big, bigCam, wide } from "../cast/orsk.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { curve, mix, mixc, rgb } from "../painter.js";
import { DZ, GY, HOST, SHIELD_Y, Z0, crane, fileX } from "../cast/orsk-space.js";
import { at, march, space, stand } from "../space.js";

export const dur = 17.5;
export const fps = 24;
const PUP = [629, 593]; // the pup in the plates
const FEET = 910;
const AMBER = "#ffb02e";
const HITS = [[2.45, 12], [3.0, 30, 0.22], [10.0, 40, 0.3], [12.92, 24, 0.3], [13.9, 8, 1.2], [14.9, 22, 0.3], [15.2, 34, 0.12]];
const HOME = 16.7;

// ---- the air
// the white-hot plain. uB: horizon y, sun x, sun radius, sun height above the horizon
const PLAIN = `
void main() {
  vec2 p = sheet(); float h = uB.x, up = clamp((h - p.y) / 460., 0., 1.);
  vec3 c = mix(vec3(1.22, 1.08, .8), vec3(1., .5, .13), smoothstep(.01, .24, up));
  c = mix(c, vec3(.7, .07, .07), smoothstep(.2, .55, up));
  c = mix(c, vec3(.2, .012, .075), smoothstep(.52, 1., up));
  vec2 s = p - vec2(uB.y, h - uB.w);
  float r = length(s), an = atan(s.y, s.x);
  c += vec3(1., .62, .25) * smoothstep(.55, .75, noise(vec2(an * 9., uT * .6)) * .6 + noise(vec2(an * 23., -uT * .9)) * .4) * exp(-r / 420.) * .3;
  float w = fbm(p * vec2(.004, .012) + vec2(uT * .04, 0.));
  float cl = fbm9(p * vec2(.0017, .0095) + vec2(uT * .07, 0.) + .8 * w);
  float band = smoothstep(.545, .56, cl) * smoothstep(.03, .16, up);
  c = mix(c, mix(vec3(.93, .3, .1), vec3(.26, .012, .09), smoothstep(.15, .62, up)), band);
  float lip = band * smoothstep(.6, .565, cl);
  c = mix(c, mix(vec3(1.35, 1., .55), vec3(1., .34, .12), smoothstep(.1, .7, up)), lip);
  c += vec3(1.35, 1.05, .66) * (smoothstep(uB.z + 2., uB.z - 2., r) + .45 * exp(-max(0., r - uB.z) / (uB.z * 1.1)));
  c += vec3(1., .7, .35) * smoothstep(5., 0., abs(r - uB.z * 1.28)) * .45;
  for (int L = 0; L < 2; L++) { // flat-topped buttes, hazed by the heat
    float f = float(L), x = p.x * (.0075 - .002 * f) + 13. * f;
    float m = smoothstep(.52, .6, noise(vec2(x, f * 7.))) * (38. + 30. * f) + 7. * noise(vec2(x * 7., 3.)) + 5. + 6. * f;
    if (p.y > h - m && p.y <= h + 1.) {
      c = mix(vec3(.93, .42, .2), vec3(.55, .13, .12), f);
      c = mix(c, c * .68, step(.55, noise(vec2(x * 9., 1.))));
      c = mix(c, vec3(1.2, .8, .45), smoothstep(3.5, 0., p.y - (h - m)));
    }
  }
  if (p.y > h) {
    float d = (p.y - h) / max(720. - h, 1.);
    vec2 q = vec2((p.x - 640.) / (p.y - h + 16.), 260. / (p.y - h + 16.));
    float n = fbm(q * vec2(2.4, 1.6));
    c = mix(vec3(1.3, 1.12, .8), vec3(.98, .52, .22), smoothstep(.03, .42, d));
    c = mix(c, vec3(.62, .2, .13), smoothstep(.4, 1.05, d + (n - .5) * .3));
    c = mix(c, c * vec3(.7, .5, .55), smoothstep(.54, .56, fbm(q * vec2(.9, 3.2))) * smoothstep(.05, .4, d));
    float crack = smoothstep(.9, .97, ridge(q * 2.1 + fbm(q * 1.3))) * smoothstep(.02, .2, d);
    c = mix(c, vec3(.3, .05, .09), crack);
    c += vec3(1., .75, .4) * exp(-abs(p.x - uB.y) / (50. + 240. * d)) * smoothstep(.55, .9, noise(vec2(p.x * .02, p.y * .22 - uT * 2.))) * (1. - d) * .5;
  }
  c += vec3(1., .8, .5) * exp(-abs(p.y - h) / 20.) * .4;
  o = vec4(c * uK, 1);
}`;

// rolling dust in three flat tones. uB: centre x, crest y, half width, swell
const DUST = `
void main() {
  vec2 p = sheet(); float sx = 1. - smoothstep(uB.z * .55, uB.z, abs(p.x - uB.x));
  vec2 q = p * .0085 + vec2(uT * .18, uT * .5);
  float top = uB.y + (1. - sx) * 260. + (1. - fbm(vec2(p.x * .011 - uT * .3, uT * .9))) * uB.w - uB.w * .4;
  float n = fbm(q + 1.4 * vec2(fbm(q * 1.7), fbm(q * 1.7 + 5.)));
  float d = (p.y - top) / 120. + (n - .5) * 2.6;
  if (d <= 0.) discard;
  float l = fbm((p + vec2(14., 26.)) * .0085 + vec2(uT * .18, uT * .5) + .8);
  vec3 c = mix(vec3(1., .5, .2), vec3(.52, .13, .12), smoothstep(.49, .52, l + d * .05));
  c = mix(c, vec3(1.35, 1.05, .66), smoothstep(.34, .3, d + (l - .5) * .5));
  c = mix(c, vec3(.3, .05, .1), smoothstep(.62, .64, fbm(q * 2.3 + 9.) + d * .05) * smoothstep(.6, 1.6, d));
  c = mix(c, c * .9 + vec3(.55, .42, .2), uA.r);
  float a = smoothstep(0., .05, d) * uA.a * uK;
  o = vec4(c * a, a);
}`;

// the walls of the world: the plate cracks white, then eighty splinters are taken by the wind, nearest the pup first. uB: pup x, pup y, age
const BLOW = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), sz = vec2(160., 144.); vec3 col = vec3(0); float a = 0.;
  for (int i = 0; i < 80; i++) {
    int n = i / 2; vec2 id = vec2(n % 8, n / 8), cell = (id + .5) * sz;
    float half_ = i % 2 == 0 ? -1. : 1., sg = hash(id + 11.) > .5 ? 1. : -1.;
    vec2 c = cell + vec2(sg, 1.) * half_ * sz / 6., out_ = c - uB.xy;
    float go = length(out_) / 1500. + .14 * hash(id + half_), e = max(0., uB.z - go);
    vec2 off = (normalize(out_) + vec2(.6, -.4)) * e * e * 2400.;
    float an = e * e * (hash(id + 3. + half_) - .5) * 22., s = 1. + e * 1.6 * hash(id + 7. - half_);
    vec2 q = mat2(cos(an), -sin(an), sin(an), cos(an)) * (p - c - off) / s;
    vec2 j = q + c, l = j - cell + 26. * vec2(noise(j * .024) - .5, noise(j * .024 + 4.) - .5);
    vec2 h = abs(l) - sz * .5 - .8;
    float side = (l.x * sg / sz.x + l.y / sz.y) * half_, d = max(max(h.x, h.y), -side * 105.);
    if (d > 0.) continue;
    vec2 uv = j / vec2(1280, 720); uv.y = 1. - uv.y;
    vec3 t = texture(uTex, uv).rgb;
    float lum = dot(t, vec3(.3, .59, .11)), crack = smoothstep(go * .5, go * .5 + .08, uB.z);
    if (e > 0.) {
      t = mix(t, mix(vec3(.3, .02, .08), vec3(1.15, .42, .1), smoothstep(.25, .75, lum)), min(1., e * 3.2));
      t = mix(t, vec3(2., 1.5, .75), smoothstep(-9., -5., d));
      t = mix(t, vec3(.14, .01, .05), smoothstep(-4., -2., d));
    } else t = mix(t, vec3(2.2, 1.7, .9), smoothstep(-5. * crack, -1., d) * crack);
    t = mix(t, vec3(1.5, 1.05, .45), smoothstep(1.25, .8, length((j - vec2(642, 612)) / vec2(120, 105))));
    col = t; a = 1.;
  }
  o = vec4(col, a);
}`;

// the pup cut out of its plate. uB: where its middle goes, its size, how far it has turned to gold. uA.r: solid flash
const PUPCUT = `
uniform sampler2D uTex;
float blob(vec2 q, vec2 c, vec2 r) { return length((q - c) / r); }
void main() {
  vec2 q = vec2(629, 605) + (sheet() - uB.xy) / uB.z;
  float d = min(min(blob(q, vec2(629, 595), vec2(77, 70)), blob(q, vec2(690, 620), vec2(38, 58))), min(blob(q, vec2(548, 628), vec2(30, 13)), blob(q, vec2(704, 668), vec2(32, 19))));
  if (d > 1.03) discard;
  vec2 uv = q / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 t = texture(uTex, uv).rgb;
  float l = dot(t, vec3(.3, .59, .11));
  vec3 g = mix(vec3(.35, .05, .02), vec3(1.25, .55, .08), smoothstep(.12, .45, l));
  g = mix(g, vec3(1.75, 1.3, .55), smoothstep(.62, .68, l));
  t = mix(t, g, uB.w);
  t = mix(t, mix(vec3(.75, .16, .01), vec3(2.2, 1.9, 1.1), smoothstep(.22, .5, l)), uA.r); // a hot core that keeps the closed eyes
  t = mix(t, vec3(.4, .07, .02), smoothstep(.93, .97, d) * uB.w);
  float a = smoothstep(1.03, .99, d) * uA.a;
  o = vec4(t * a, a);
}`;

// ---- drawing helpers
// draw, then scale every ink, rim, shade and softness by f (the pen of a small figure is thinner)
function inked(P, f, draw) {
  const n = P.queue.length;
  draw();
  for (const d of P.queue.slice(n)) { d.inkW = (d.inkW ?? 0) * f; d.rimW = (d.rimW ?? 4) * f; d.shadeW = (d.shadeW ?? 10) * f; d.soft = (d.soft ?? 0) * f; d.wob = (d.wob ?? 0.8) * f; }
}
// everything `draw` queues, in one flat colour
function flat(P, col, draw, line = col) {
  const n = P.queue.length;
  draw();
  for (const d of P.queue.slice(n)) { d.col = col; d.ink = line; d.col2 = d.shade = d.rim = undefined; d.add = 0; d.soft = 0; d.a1 = 1; }
}
const rect = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
const oval = (x, y, rx, ry, n = 14, a0 = 0, a1 = 6.283) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / (a1 - a0 < 6 ? n - 1 : n)) * (a1 - a0); return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
const lerpPt = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
// a pose between two poses, registered so torso() and figure() can take it by name
function pose(a, b, k) {
  const A = POSES[a], B = POSES[b];
  POSES.film = { l: A.l.map((p, i) => lerpPt(p, B.l[i], k)), r: A.r.map((p, i) => lerpPt(p, B.r[i], k)), blade: mix(A.blade, B.blade, k), k: mix(A.k, B.k, k) };
  return "film";
}
POSES.word = { l: [[388, 488], [236, 556], [150, 474]], r: [[900, 488], [1112, 508], [1306, 520]], blade: 1.38, k: 1.15 }; // the word: both arms flung wide
POSES.drawn = { l: [[388, 488], [280, 590], [350, 660]], r: [[900, 488], [650, 850], [430, 535]], blade: 1.45, k: 1 };
POSES.salute = { l: [[388, 488], [262, 590], [350, 668]], r: [[898, 480], [1150, 400], [1230, 170]], blade: 0.32, k: 1.1 };
POSES.lift = { l: [[388, 488], [268, 560], [330, 610]], r: [[900, 488], [1100, 520], [1030, 400]], blade: -0.15, k: 0.95 };
POSES.heave = { l: [[388, 488], [250, 530], [300, 500]], r: [[900, 488], [1088, 404], [976, 272]], blade: 1.0, k: 0.96 };
// a tapered crescent: the path of a blade about c, from angle a0 (the tail) to a1 (the edge)
function crescent(P, c, r, a0, a1, w, a = 1) {
  const u = Array.from({ length: 12 }, (_, i) => i / 11);
  const at = (v, rr) => [c[0] + rr * Math.cos(mix(a0, a1, v)), c[1] + rr * Math.sin(mix(a0, a1, v))];
  for (const [k, col] of [[1, "#c8140c"], [0.72, [2.3, 1.2, 0.35]], [0.42, [2.9, 2.75, 2.3]]]) P.fill([...u.map((v) => at(v, r)), [...at(1.04, r - w * k * 0.45), 1], ...[...u].reverse().map((v) => at(v, r - w * k * v ** 1.5))], { col, a1: a, wob: 0 });
}
// the near sword arm, drawing by drawing: [time, elbow x, y, fist x, y, blade]
function armAt(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const [a, b] = [keys[i], keys[i + 1]], k = smooth(a[0], b[0], t), v = a.map((q, j) => mix(q, b[j], k));
  return { E: [v[1], v[2]], H: [v[3], v[4]], blade: v[5] };
}
const FOLLOW = [[10.08, 770, 590, 590, 462, -1.5], [10.17, 770, 590, 584, 470, -1.56], [10.25, 798, 634, 616, 526, -1.68], [10.42, 800, 636, 622, 534, -1.74], [10.75, 794, 636, 650, 506, -1.3], [11.2, 800, 636, 668, 478, -0.9]];

// scraps of crimson and gold leaf on the wind
function motes(P, t, n, seed, speed = 900, k = 1) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), v = speed * (0.4 + hash(i + seed + 7));
    const x = ((hash(i + seed + 3) * 1600 + v * t) % 1600) - 160, y = 720 * hash(i + seed + 11) + 30 * Math.sin(t * 3 + i) - ((v * t * 0.08) % 90);
    const r = k * (3 + 12 * h * h), th = t * 9 * (h - 0.5) + i;
    P.line([[x - r * 4, y + r * 0.5], [x, y]], [0, r * 0.45], h > 0.6 ? "#ffe2a0" : CRIMSON.deep, { a1: 0.7, wob: 0 });
    P.fill([[x + r * Math.cos(th), y + r * Math.sin(th) * 0.6, 1], [x + r * 0.5 * Math.cos(th + 2), y + r * 0.5 * Math.sin(th + 2), 1], [x + r * Math.cos(th + 3.3), y + r * 0.7 * Math.sin(th + 3.3), 1], [x + r * 0.4 * Math.cos(th - 1.4), y + r * 0.4 * Math.sin(th - 1.4), 1]], { col: h > 0.6 ? [1.6, 1.15, 0.5] : h > 0.3 ? CRIMSON.base : "#5a0c1c", wob: 0 });
  }
}

// the king from behind: his cloak, mane and horns against the light, mirrored
function king(P, t, x, y, k) {
  // one value a drawing from 5.583: dip, dip, swing, swing, smear, overshoot, settle
  const i = Math.floor((t - 5.583) * 12 + 0.01), up = i < 0 ? 0 : [-0.1, -0.18, 0.22, 0.48, 0.8, 1.14, 1.04][i] ?? 1;
  const held = i < 0 ? "rest" : pose("rest", "salute", up);
  const m = (px, py) => [x - (px - 640) * k, y + (py - FEET) * k, k], o = { t, wind: 1.6 + 1.6 * up, rim: "#ffdc92" };
  inked(P, Math.min(1, Math.max(0.35, k ** 0.6)), () => P.with(m, () => {
    legs(P, o);
    torso(P, { ...o, pose: held });
    cloak(P, o);
    if (i >= 0) { // the raised arm lies over the cloak, its shoulder under the mane
      if (i === 4) crescent(P, [898, 480], 560, 0.9, -0.8, 190);
      swordArm(P, { ...o, pose: held, glow: 0.6 });
    }
    maneBack(P, o);
    P.with(big, () => P.with(wide, () => {
    for (const h of HORNS) P.fill(h, { col: "#d3a064", col2: "#6a3420", grad: [640, 80, 640, 300], hard: 0.7, ink: INK, inkW: 5, rim: RIM, rimW: 9 });
    P.fill([[512, 160], [552, 108], [640, 86], [728, 108], [768, 160], [800, 250], [900, 300, 1], [810, 330], [880, 450, 1], [760, 400], [736, 500, 1], [690, 410], [646, 540, 1], [606, 420], [540, 510, 1], [530, 390], [408, 468, 1], [474, 340], [396, 318, 1], [490, 260]], { col: MANE.dark, col2: MANE.deep, grad: [640, 100, 640, 440], hard: 0.6, ink: INK, inkW: 5, rim: "#ffdc92", rimW: 10, rimDir: [-0.2, -1] });
    for (const [a, b, c] of [[[590, 110], [556, 250], [520, 420]], [[640, 100], [640, 270], [620, 420]], [[690, 110], [724, 250], [770, 410]]]) { P.line([a, b, c], [0, 18, 0], MANE.mid); P.line([a, [b[0] - 14, b[1]], c], [0, 6, 0], MANE.hi); }
    }));
  }));
}
// ---- the column: 65 shields from the near left to the far right, and the one that already held the answer
const N = 65, VP = [1300, 238], ANSWER = 4, CUT = 10.0, CHORD = -0.12;
const spot = (i) => { const k = 1 / (1 + 0.14 * i); return [VP[0] + (105 - VP[0]) * k, VP[1] + (560 - VP[1]) * k, 134 * k, k]; };
// one shield, whole (part 0), or its top (1) or bottom (-1) half; m moves a half that has been cut away
function shield(P, i, { part = 0, lit = 0, m = null, blaze = 0, dim = 0 } = {}) {
  const [x, y, r, k] = spot(i), answer = i === ANSWER, haze = Math.min(0.8, Math.max(0, 0.55 - k) * 1.4);
  const c = (near) => mixc(mixc(near, "#ffa258", haze), "#3a0a18", dim);
  const th = (s) => Math.asin(Math.max(-1, Math.min(1, CHORD / s)));
  const disc = (s, dx = 0) => {
    const q = part === 0 ? oval(x + dx, y, r * 0.74 * s, r * s, 20) : part > 0 ? oval(x + dx, y, r * 0.74 * s, r * s, 14, Math.PI - th(s), 2 * Math.PI + th(s)) : oval(x + dx, y, r * 0.74 * s, r * s, 14, th(s), Math.PI - th(s));
    return part ? q.map((p, j) => (j === 0 || j === q.length - 1 ? [...p, 1] : p)) : q;
  };
  const draw = () => {
    const ink = { ink: c(INK), inkW: Math.max(0.6, 4.6 * k), wob: 0.3 };
    P.fill(disc(1, 13 * k), { ...ink, col: c(BRONZE.deep) });
    P.fill(disc(1), { ...ink, col: c(BRONZE.base), col2: c(BRONZE.lit), grad: [x + r * 0.2, y + r * 0.4, x - r * 0.5, y - r * 0.7], hard: 0.94, jag: 7 * k, shade: c(BRONZE.dark), shadeW: 20 * k, rim: c(lit ? "#fff6d0" : "#ffb860"), rimW: (lit ? 14 : 7) * k, rimDir: [-0.6, -0.8] });
    P.fill(disc(0.74), { ...ink, col: c(lit ? CRIMSON.lit : CRIMSON.base), col2: c(lit ? CRIMSON.base : CRIMSON.dark), grad: [x - r * 0.4, y - r * 0.4, x + r * 0.4, y + r * 0.5], hard: 0.95 });
    if (answer) {
      const rays = [];
      for (let j = 0; j <= 14; j++) { const a = Math.PI + (j / 14) * Math.PI, R = r * (j % 2 ? 0.36 : 0.66); rays.push([x + R * 0.8 * Math.cos(a), y + r * 0.16 + R * Math.sin(a), 1]); }
      P.fill(rays, { ...ink, col: blaze ? [1.9, 1.5, 0.8] : c("#ffd14a"), col2: blaze ? [2.4, 2.2, 1.7] : c("#ff9a20"), grad: [x, y - r * 0.5, x, y + r * 0.2], hard: 0.6 });
      P.fill([...oval(x, y + r * 0.2, r * 0.27, r * 0.3, 10, Math.PI, 2 * Math.PI)].map(([u, v], j) => (j % 9 ? [u, v] : [u, v, 1])), { col: c("#ffb02e"), ink: c(INK), inkW: 4 * k, wob: 0 });
      P.line([[x - r * 0.5, y + r * 0.26], [x + r * 0.5, y + r * 0.26]], [r * 0.09, r * 0.09], blaze ? [2.2, 1.9, 1.2] : c("#ffd14a"), { clip: disc(0.74) });
    } else if (part >= 0) {
      P.fill(disc(0.3).map(([u, v, h]) => [u, Math.min(v, y - r * 0.02), h]), { ...ink, col: c(lit ? "#fff0c0" : BRONZE.lit), col2: c(BRONZE.base), grad: [x - r * 0.2, y - r * 0.3, x + r * 0.2, y], hard: 0.7 });
    }
    if (part) { // the metal's thickness on the cut face: a pale bevel over a dark core
      const Y = y + CHORD * r, w = r * 0.735, d = part * 15 * k;
      P.fill([[x - w, Y, 1], [x + w, Y, 1], [x + w + 13 * k, Y - d * 0.5, 1], [x + w - 5 * k, Y - d, 1], [x - w + 7 * k, Y - d, 1]], { col: c("#fff2cc"), col2: c("#e8a13c"), grad: [x, Y - d * 0.2, x, Y - d], hard: 0.5, ink: c(INK), inkW: Math.max(0.6, 3.2 * k), wob: 0 });
      P.line([[x - w * 0.8, Y - d * 0.55], [x + w * 0.8, Y - d * 0.55]], [0, 3 * k, 0], c(BRONZE.deep), { wob: 0 });
    }
    if (part <= 0) for (const s of [-1, 1]) P.line([[x + s * r * 0.12, y + r * 0.2], [x + s * r * 0.3, y + r * 0.66]], [r * 0.07, 0], c(BRONZE.lit), { wob: 0 });
    if (k > 0.2) for (let j = 0; j < 12; j++) { const a = (j / 12) * 6.283 + 0.26; if (part === 0 || part * (Math.sin(a) - CHORD) < -0.12) P.fill(oval(x + r * 0.64 * Math.cos(a), y + r * 0.87 * Math.sin(a), 5.5 * k, 6.5 * k, 6), { col: c("#ffe2a0"), ink: c(INK), inkW: 1.6 * k, wob: 0 }); }
  };
  if (m) P.with(m, draw); else draw();
}
// the spear and its long shadow behind a shield
function post(P, i, t, cut) {
  const [x, y, r, k] = spot(i), top = cut ? y + CHORD * r : y - r * 1.9;
  P.fill([[x - r * 0.6, y + r, 1], [x + r * 0.6, y + r, 1], [x - r * 1.5, y + r * 1.34, 1], [x - r * 2.4, y + r * 1.26, 1]], { col: "#6a1620", a1: 0.55, wob: 0 });
  P.line([[x + r * 0.2, y + r], [x + r * 0.2, top]], [7 * k + 0.6, 6 * k + 0.6], "#2a0a12", { wob: 0 });
  if (!cut) {
    P.fill([[x + r * 0.2 - 12 * k, top, 1], [x + r * 0.2, top - 52 * k, 1], [x + r * 0.2 + 12 * k, top, 1]], { col: "#ffd47a", ink: INK, inkW: 2 * k, wob: 0 });
    const s = Math.sin(t * 6 + i) * 9 * k;
    P.fill([[x + r * 0.2, top + 8 * k, 1], [x + r * 0.2 + 76 * k, top + 20 * k + s, 1], [x + r * 0.2 + 40 * k, top + 28 * k], [x + r * 0.2 + 66 * k, top + 52 * k - s, 1], [x + r * 0.2, top + 42 * k, 1]], { col: CRIMSON.base, ink: INK, inkW: 2 * k, wob: 0 });
  }
}
// the whole column at time t; `now` is how many shields have been compared
function column(P, t, now) {
  for (let i = N - 1; i >= 0; i--) {
    const [x, y, r, k] = spot(i), age = t - CUT - 0.06 * Math.min(i, 10) - 0.003 * Math.max(0, i - 10), cut = age > 0 && i !== ANSWER;
    post(P, i, t, cut);
    if (!cut) {
      const lift = t < CUT && i <= now && i > now - 3 ? r * 0.34 * (1 - (now - i) / 3) : 0;
      shield(P, i, { lit: lift ? 1 : 0, blaze: i === ANSWER && t > CUT + 0.3 ? 1 : 0, m: lift ? (px, py) => [px, py - lift] : null });
      continue;
    }
    const w = r * 0.74 * 0.99, base = [x, y + r], lean = (hash(i + 11) - 0.5) * 1.1 * smooth(0.05, 0.5, age), dull = 0.45 * smooth(0.1, 0.8, age);
    shield(P, i, { part: -1, dim: dull, m: (px, py) => { const u = px - base[0], v = py - base[1]; return [base[0] + u * Math.cos(lean) - v * Math.sin(lean), base[1] + u * Math.sin(lean) + v * Math.cos(lean)]; } });
    if (age < 0.25) { // the bright flare of the fresh cut, gone in six frames
      const Y = y + CHORD * r;
      P.fill([[x - w, Y, 1], [x, Y - 5 * k], [x + w, Y - 3 * k, 1], [x, Y + 4 * k]], { col: [2.0, 1.35, 0.6], ink: INK, inkW: 1.6 * k, wob: 0 });
    }
    // the top half slides along the cut, tips over and drops, each in its own time, and comes to lie flat on the sand
    const dl = Math.hypot(VP[0] - x, VP[1] - y), ux = (VP[0] - x) / dl, uy = (VP[1] - y) / dl;
    const slide = 110 * k * outCubic(age * 2.6), a = Math.max(0, age - 0.12 - 0.008 * i - 0.55 * hash(i + 14)), fall = (1400 * a * a - (240 + 420 * hash(i + 8)) * a) * k;
    const cx = x, cy = y - r * 0.55, floor = y + r * (0.92 + 0.55 * hash(i + 21)) - cy, drop = Math.min(uy * slide + fall, floor), flat_ = smooth(floor - r * 0.9, floor, drop);
    const th = mix((hash(i + 3) - 0.3) * (1.1 * smooth(0, 0.3, age) + 5 * a), (hash(i + 3) - 0.5) * 0.5, flat_), tall = 1 - 0.58 * flat_;
    const m = (px, py) => { const u = px - cx, v = (py - cy) * tall; return [cx + u * Math.cos(th) - v * Math.sin(th) + ux * slide + (hash(i + 5) - 0.6) * 260 * k * Math.min(a, 0.45), cy + u * Math.sin(th) + v * Math.cos(th) + drop]; };
    shield(P, i, { part: 1, m, dim: dull * 0.7 });
    if (age < 0.2) P.line([[x - r * 0.74, y + CHORD * r], [x + r * 0.74, y + CHORD * r]], [0, 10 * k * (1 - age * 5), 0], [2.6, 2.1, 1.2], { wob: 0 });
  }
}
// ---- the crane over the host: out of his face, down under him, then up until the whole plain is his emblem; on the hit
// every rank raises its shields, outward from him
const HIT = 9 - 1 / 24, TALL = 4.2;
const star = (P, X, Y, R, col) => P.fill([[X - R, Y, 1], [X - R * 0.12, Y - R * 0.12, 1], [X, Y - R, 1], [X + R * 0.12, Y - R * 0.12, 1], [X + R, Y, 1], [X + R * 0.12, Y + R * 0.12, 1], [X, Y + R, 1], [X - R * 0.12, Y + R * 0.12, 1]], { col, wob: 0 });
// the comparisons: the shields light one after another into the sun, a pillar of light standing on each as it is weighed
function weighed(P, v, now) {
  const head = Math.floor(now);
  if (head < 1 || head >= N - 1) return;
  for (let i = Math.max(0, head - 7); i <= head; i++) {
    const age = (now - i) / 8, z = Z0 + DZ * i, q = at(v, [fileX(z), SHIELD_Y, z]), up = at(v, [fileX(z), SHIELD_Y + 1.2 + 4.5 * (1 - age) ** 2, z]);
    if (q.z < 1) continue;
    const w = Math.max(3, q.k * 0.9) * (1 - age), pts = [[q.x, q.y], [up.x, up.y]];
    P.line(pts, [w * 0.7, 0], [2.0, 1.4, 0.55], { add: 1, soft: w * 0.4 + 2, a1: 0.55 * (1 - age), wob: 0 });
    star(P, q.x, q.y, (5 + q.k * 1.25) * (1 - age), [2.4, 1.9, 0.9]);
  }
  const z = Z0 + DZ * head, q = at(v, [fileX(z), SHIELD_Y, z]);
  if (q.z > 1) star(P, q.x, q.y, 18 + q.k * 1.4 * (1 - (now - head)), [2.6, 2.2, 1.3]);
}
// the king in it: the sword comes up as the spark runs, goes back while everything waits, and comes down to give the word
function lord(P, t) {
  const d = t >= HIT - 1e-6 ? twos(t, 24) : twos(t), after = t - HIT;
  const draw = outBack(ramp(6.42, 6.8, d)), high = outBack(ramp(7.12, 7.5, d)), coil = smooth(8.5, 8.85, d), down = outBack(ramp(HIT, HIT + 0.17, d)), home = smooth(9.25, 9.46, d);
  const held = after >= -1e-6 ? (home > 0 ? pose("word", "drawn", home) : pose("salute", "word", down)) : coil > 0 ? pose("raise", "salute", coil) : high > 0 ? pose("rally", "raise", high) : pose("rest", "rally", draw);
  const body = act(t, { x: 640, foot: 910, top: 90, snap: 3.5, keys: [[0, 0, 0, 0], [6.3, 0, 0.05, 0], [6.46, -0.04, -0.02, -0.02], [7.15, 0.05, 0.05, 0.03], [7.42, -0.03, -0.02, -0.01], [8.5, 0.06, 0.07, -0.04], [HIT, -0.11, 0.05, 0.06], [9.2, -0.02, 0, 0]] });
  P.with(body, () => {
    if (after >= -1e-6 && after < 4 / 24) crescent(P, [900, 500], 640, -2.1, 0.12, 210); // the blade's way down and out
    figure(P, { t: d, pose: held, x: 640, y: 910, k: 1, rim: "#ffdc92", open: t < 6.08 - 1e-6 ? 0.1 : undefined, expression: d < 6.08 - 1e-6 ? "calm" : after >= 0 && d < 9.2 ? "shout" : "power", jaw: 0.6, wind: after >= 0 ? mix(5, 1.6, home) : 1.6 + 1.2 * high, glow: 1 + 1.6 * Math.exp(-Math.max(0, t - 6.1) * 4) + 0.8 * high, pitch: after >= 0 ? -0.08 : mix(0.02, -0.07, high), yaw: -0.08 });
    const E = 210 * Math.sin(Math.PI * ramp(6.07, 6.36, t)); // the eyes catch light as they open
    if (E > 3) star(P, 724, 150, E, [3, 2.6, 1.4]);
    const R = 190 * Math.sin(Math.PI * ramp(8.62, 8.958, t)); // the sun finds the edge while everything waits
    if (R > 3) { const p = POSES[held], tip = swordOutline(p.r[2], p.blade, p.k).f(430, 66); star(P, tip[0], tip[1], R, [3, 2.8, 2.2]); }
  });
}
// two drawings on the hit: his black shape before the red sun, then the same in negative, only the eyes alight
function struck(F, n) {
  const [paper, ink] = n === 1 ? ["#fff3d8", "#14030c"] : ["#14030c", "#fff3d8"], cam = { x: 640, y: 360, zoom: n === 1 ? 1 : 1.08, roll: -0.07 };
  const X = 560, Y = 668, K = 0.5, on = (x, y) => [X + (x - 640) * K, Y + (y - 910) * K, K];
  F.cels((P) => {
    P.fill(rect(-200, -200, 1500, 900), { col: paper });
    for (let i = 0; i < 36; i++) {
      const an = (i / 36) * 6.283 + 0.09 * hash(i), w = 0.012 + 0.04 * hash(i + 9), R = 370 + 150 * hash(i + 3);
      const to = (a, r) => [X + r * Math.cos(a), 320 + r * Math.sin(a), 1];
      P.fill([to(an, R), to(an - w, 1300), to(an + w, 1300)], { col: ink, wob: 0 });
    }
    P.fill(oval(X, 320, 270, 270, 48), { col: "#e0180c", wob: 0 });
    P.with(on, () => crescent(P, [890, 500], 800, 0.5, -1.9, 250));
  }, cam);
  F.cels((P) => flat(P, ink, () => figure(P, { t: HIT, pose: "raise", expression: "shout", jaw: 0.8, x: X, y: Y, k: K, wind: 3 })), cam);
  F.cels((P) => P.with(on, () => {
    for (const m of [(x) => x, (x) => 1280 - x]) P.fill([[m(520), 126, 1], [m(566), 138], [m(602), 170, 1], [m(562), 176], [m(532), 160]], { col: [2.8, 2.0, 0.5], ink: "#7a1a06", inkW: 4, wob: 0 });
  }), cam);
  return { bloom: 0.2, grain: 0.04, vig: 0.15, bars: 0.07 };
}

// everything `draw` queues, recast in three tones of gold; the ink turns a deep red-brown
const GOLD = [[0, [0.42, 0.06, 0.02]], [0.1, [0.62, 0.13, 0.02]], [0.3, [1.15, 0.45, 0.05]], [0.55, [1.6, 1.0, 0.24]], [0.85, [1.85, 1.6, 0.95]], [9, [2.3, 2.1, 1.5]]];
function gold(c) {
  const v = rgb(c), l = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2];
  let i = 1;
  while (l > GOLD[i][0]) i++;
  const [a, b] = [GOLD[i - 1], GOLD[i]];
  return mixc(a[1], b[1], (l - a[0]) / (b[0] - a[0]));
}
function gilded(P, draw) {
  const n = P.queue.length;
  draw();
  for (const d of P.queue.slice(n)) {
    for (const key of ["col", "col2", "shade"]) if (d[key]) d[key] = gold(d[key]);
    d.ink = "#5a1004";
    if (d.rim) d.rim = [2.3, 2.0, 1.3];
  }
}
// the pup's spot holds the king: the same figure in the same pose, made of light. peel 0..1: the gold falls away from
// him head first and leaves his own colours (the gold still on him is then goldBelow's, on a sheet of its own)
const formOf = (P, t, x, y, k) => () => figure(P, { t, pose: "rest", expression: "calm", x, y, k, wind: 2.2 });
function lightForm(P, t, x, y, k, peel = 0) {
  P.fill([[x - 340 * k, y - 6], [x - 280 * k, y - 520 * k], [x - 80 * k, y - 1100 * k], [x + 80 * k, y - 1100 * k], [x + 280 * k, y - 520 * k], [x + 340 * k, y - 6]], { col: [1.7, 1.15, 0.45], add: 0.7, soft: 90 * k + 24, a1: 0.6 - 0.35 * peel, wob: 0 });
  if (peel <= 0) gilded(P, formOf(P, t, x, y, k));
  else formOf(P, t, x, y, k)();
}
function goldBelow(P, t, x, y, k, peel) {
  const Y = y - 930 * k + 950 * k * peel, n = P.queue.length;
  gilded(P, formOf(P, t, x, y, k));
  const above = P.put(curve(rect(-200, -200, 1500, Y), true)).r;
  for (const d of P.queue.slice(n)) d.cut ??= above;
  P.line([[x - 330 * k, Y], [x, Y + 6], [x + 330 * k, Y]], [0, 9, 0], [2.6, 2.1, 1.1], { wob: 2 });
}
// side: -1 the arc behind a figure standing at the centre, 1 the arc in front of him, 0 the whole ring
function ring(P, x, y, rx, w, col, a1, side = 0) {
  const pts = side ? oval(x, y, rx, rx * 0.24, 16, side > 0 ? 0 : Math.PI, side > 0 ? Math.PI : 2 * Math.PI) : [...oval(x, y, rx, rx * 0.24, 26), [x + rx, y]];
  P.line(pts, [w, w], col, { a1, wob: 0 });
}
// dark crimson cloud streaks: the value that keeps the armour off the white horizon. s: size
function cloud(P, y, s, t, a1 = 1) {
  [[640, y + 12, 520, 46], [210, y - 30, 300, 24], [1100, y - 8, 330, 30], [420, y - 70, 170, 13]].forEach(([cx, cy, w, h], n) => {
    const x = cx + 16 * Math.sin(t * 0.8 + n * 2), top = [], under = [];
    for (let i = 1; i < 6; i++) {
      const u = i / 6, env = Math.sin(Math.PI * u), R = h * s * env * (0.6 + 0.8 * hash(n * 9 + i));
      top.push([x - w + 2 * w * (u - 0.07), cy - R * 0.6], [x - w + 2 * w * u, cy - R], [x - w + 2 * w * (u + 0.08), cy - R * 0.35, 1]);
      under.unshift([x - w + 2 * w * u, cy + h * s * env * (0.25 + 0.3 * hash(n * 5 + i))]);
    }
    P.fill([[x - w * 1.12, cy, 1], ...top, [x + w * 1.12, cy + 4, 1], ...under], { col: "#8a1426", col2: "#46061c", grad: [x, cy - h, x, cy + h * 0.5], hard: 0.55, rim: "#ffb050", rimW: 7, rimDir: [0, 1], a1, wob: 1.5 });
  });
}

// ---- the shots, in order: [start, draw]
const sky = (F, t, hz, cam = {}, { sun = 640, r = 90, lift = 90, k = 1 } = {}) => F.sky("PLAIN", { t, b: [hz, sun, r, lift], k, ...cam });
const dust = (F, t, x, y, w, swell, k = 1, cam = {}, lit = 0) => F.sky("DUST", { t, a: [Math.round(lit * 255), 0, 0].reduce((h, v) => h + v.toString(16).padStart(2, "0"), "#"), b: [x, y, w, swell], k, blend: "over", ...cam });
const LOOK = { bloom: 0.55, knee: 0.97, vig: 0.34, sat: 1.12, grain: 0.035 };
const CLEAN = { bloom: 0, knee: 1.05, vig: 0, grain: 0, fringe: 0, sat: 1 };

const SHOTS = [
  // the pup on its island; the wind rises, the ground answers
  [0, (F, t) => {
    const k = smooth(0.1, 1.15, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 70, k), zoom: mix(1, 1.75, k) };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    if (t > 0.5) for (const [x, s] of [[-40, 0], [1320, 7]]) dust(F, t * 2 + s, x, mix(900, 470, outCubic(ramp(0.5, 1.15, t))), 520, 150, 0.92);
    F.cels((P) => {
      for (let i = 0; i < 3; i++) { const a = t - 0.45 - i * 0.22; if (a > 0 && a < 0.6) ring(P, PUP[0], PUP[1] + 56, 70 + 260 * outCubic(a / 0.6), 6 * (1 - a / 0.6), [2.2, 1.4, 0.4], 1 - a / 0.6); }
      if (t > 0.3) motes(P, t, Math.round(60 * ramp(0.3, 1.1, t)), 5, 1100);
    }, cam);
    if (t > 0.55) F.sky("SPEED", { t, a: "#ffe2b0", aa: 0.5 * ramp(0.55, 1.1, t), b: [PUP[0], PUP[1], 0.45, 0], blend: "over" });
    return t < 0.15 ? CLEAN : { ...LOOK, vig: 0.62 * k, grain: 0.03 * k, bloom: 0.5 * k, knee: 1, tint: [1, 1 - 0.2 * k, 1 - 0.34 * k], sat: 1 + 0.15 * k };
  }],
  // the walls of the world blow away, and the pup stands up as a king of light
  [1.1, (F, t) => {
    const a = t - 1.1, k = smooth(0, 0.9, a), cam = { x: mix(PUP[0], 640, k), y: mix(PUP[1] - 70, 360, k), zoom: mix(1.75, 1.0, outCubic(k)) };
    sky(F, t, 470, cam, { sun: 640, r: 130, lift: 120 });
    F.sky("BLOW", { t, tex: F.plate(t), b: [PUP[0], PUP[1], Math.max(0, a - 0.12) * 0.95, 0], blend: "over", ...cam });
    if (a < 0.35) for (const [x, s] of [[-40, 0], [1320, 7]]) dust(F, t * 2 + s, x, 470 + 1300 * a, 520, 150, 0.92 * (1 - a / 0.35), cam);
    // the king of light starts where the pup lay, as wide as it and on its baseline, then grows
    const d = twos(t), grow = outBack(ramp(1.64, 2.3, d)), x = PUP[0], y = mix(PUP[1] + 104, PUP[1] + 52, grow), s = mix(0.28, 0.56, grow);
    const hit = t - 2.45;
    const rings = (P, side) => { for (let i = 0; i < 2; i++) { const b = hit - i * 0.09; if (b > 0 && b < 0.4) ring(P, x, y, 90 + 1500 * outCubic(b / 0.4), 16 * (1 - b / 0.4), [2.4, 1.8, 0.8], 1 - b / 0.4, side); } };
    F.cels((P) => {
      if (hit >= 0) { cloud(P, 418, 0.95, t, ramp(2.5, 2.62, t)); rings(P, -1); }
    }, cam);
    // the pup, whole, above the breaking wall: it swells and turns to gold where it lies
    const flare = t >= 1.55 - 1e-6 && t < 1.55 + 2 / 24 - 1e-6;
    if (flare) F.cels((P) => {
      const n = t < 1.55 + 1 / 24 - 1e-6 ? 0 : 1, s2 = [0.36, 0.46][n];
      P.fill(oval(x, PUP[1] + 4, 170, 140, 20), { col: [1.8, 1.2, 0.45], add: 1, soft: 80, a1: 0.7, wob: 0 });
      for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283 + hash(i + n), L = 170 + 110 * hash(i + 9); P.line([[x + 100 * Math.cos(a), PUP[1] + 88 * Math.sin(a)], [x + L * Math.cos(a), PUP[1] + L * 0.85 * Math.sin(a)]], [12, 0], [2.3, 1.8, 0.8], { wob: 0 }); }
      for (const horn of HORNS) P.fill(horn.map(([u, v, h]) => [x + (u - 640) * s2, PUP[1] - 20 + (v - 230) * s2, h]), { col: [1.9, 1.3, 0.5], ink: "#7a1a06", inkW: 3 });
      for (let i = -3; i <= 3; i++) { const u = x + i * 22, v = PUP[1] - 52 + i * i * 5; P.fill([[u - 16, v, 1], [u + i * 20 * s2 * 2, v - (90 - 8 * Math.abs(i)) * s2 * 1.6, 1], [u + 16, v, 1]], { col: [1.9, 1.3, 0.5], ink: "#7a1a06", inkW: 3 }); }
    }, cam);
    if (t < 1.55 + 2 / 24 - 1e-6) {
      const g = smooth(1.2, 1.5, t);
      F.cels((P) => P.fill(oval(x, PUP[1] + 8, 130 + 60 * g, 110 + 70 * g, 20), { col: [1.6, 1.05, 0.4], add: 1, soft: 70, a1: 0.55 * g, wob: 0 }), cam);
      F.sky("PUPCUT", { t, tex: F.plate(t), a: t >= 1.5 ? "#ff0000" : "#000000", b: [PUP[0], PUP[1] + 2 - 14 * g, 1 + 0.16 * g + 0.012 * Math.sin(t * 40) * g, ramp(1.15, 1.45, t)], blend: "over", ...cam });
    }
    F.cels((P) => {
      if (flare) return;
      if (t >= 1.55 && hit < 0) lightForm(P, d, x, y, s, ramp(1.74, 2.1, d));
      else if (hit >= 0 && hit < 3 / 24) flat(P, hit < 1 / 24 ? "#7a1a06" : "#fff1c8", () => figure(P, { t: d, expression: "calm", pose: "rest", x, y, k: 0.58, wind: 2.2 }));
      else if (hit >= 0) {
        P.fill(oval(x, y + 4, 150, 20, 20), { col: "#5a0a18", a1: 0.7, soft: 8, wob: 0 });
        P.with(act(t, { x, foot: y, top: y - 520, snap: 4, keys: [[0, 0, 0, 0], [2.5, 0, 0.1, 0], [2.64, -0.045, -0.03, -0.03]] }), () => figure(P, { t: d, expression: "calm", pose: "rest", x, y, k: 0.58, wind: 2.2, glow: 1.6 }));
      }
      rings(P, 1);
      burst(P, hit, x, y - 260, 46, 800, "#ffe2a0", 17);
      motes(P, t, 56, 5, 1400);
    }, cam);
    const peel = ramp(1.74, 2.1, d);
    if (peel > 0 && peel < 1) F.cels((P) => goldBelow(P, d, x, y, s, peel), cam);
    if (t >= 2.45) dust(F, t, x, 712, 760, 60, ramp(2.45, 2.62, t), cam);
    F.sky("SPEED", { t, a: "#fff1c8", aa: 0.6 * ramp(1.2, 1.6, t) * (1 - ramp(2.5, 2.75, t)), b: [x, y - 160, 0.4, 0], blend: "over" });
    const warm = 1 - ramp(0, 0.5, a);
    return { ...LOOK, vig: mix(0.34, 0.62, warm), tint: [1, 1 - 0.2 * warm, 1 - 0.34 * warm], flash: t >= 2.45 && t < 2.49 ? 0.7 : 0, flashC: [1, 0.93, 0.76], zoomBlur: 0.1 * Math.exp(-Math.max(0, t - 2.45) * 9) * (t >= 2.45), bars: 0.07 * k };
  }],
  // he plants his feet
  [2.75, (F, t) => {
    const hit = 3.0, a = t - hit, d = twos(t, 24), drop = -130 * (1 - ramp(2.75, hit, d) ** 2), squash = 26 * Math.exp(-Math.max(0, a) * 9) * (a >= 0);
    const cam = { x: 643, y: 800 + 8 * outCubic(a), zoom: 1.82 + 0.12 * outCubic(a / 1.2), roll: -0.07 };
    const weigh = act(t, { x: 640, foot: FEET, top: 200, snap: 3.5, keys: [[0, 0, 0, 0], [3.0, 0, 0.09, 0], [3.3, -0.07, -0.01, -0.04], [3.66, 0.05, 0.035, 0.03]] });
    const planted = (P) => P.with((x, y) => [x, y + drop + squash * Math.max(0, (FEET - y) / 300)], () => P.with(weigh, () => {
      cloak(P, { t: d, wind: 1.8 });
      maneBack(P, { t: d, wind: 1.8 });
      legs(P, { t: d, wind: 2, rim: "#ffdc92" });
      torso(P, { t: d, wind: 2, pose: "rest", rim: "#ffdc92" });
    }));
    if (a >= -1e-6 && a < 2 / 24 - 1e-6) { // two drawings: ink on white heat
      F.cels((P) => {
        P.fill(rect(-200, -200, 1500, 900), { col: a < 1 / 24 ? "#fff3d8" : "#1a0410" });
        for (let i = 0; i < 26; i++) { const an = (i / 26) * 6.283 + hash(i), L = 300 + 700 * hash(i + 3); P.line([[640 + 260 * Math.cos(an), 900 + 40 * Math.sin(an)], [640 + L * Math.cos(an), 900 + L * 0.5 * Math.sin(an)]], [26 * hash(i + 9) + 4, 0], a < 1 / 24 ? "#1a0410" : i % 2 ? "#ff3a20" : "#fff3d8", { wob: 0 }); }
      }, cam);
      F.cels((P) => flat(P, a < 1 / 24 ? "#1a0410" : "#fff3d8", () => planted(P), a < 1 / 24 ? "#fff3d8" : "#1a0410"), cam);
      return { bloom: 0, grain: 0.06, vig: 0.2 };
    }
    sky(F, t, 440, {}, { sun: 290, r: 120, lift: 66 });
    F.cels((P) => {
      cloud(P, 250, 0.8, t);
    });
    F.cels((P) => {
      if (a < 0) return;
      // the ground splits from the edge of each sole
      const g = outCubic(a * 5);
      for (let i = 0; i < 18; i++) {
        const side = i % 2 ? 1 : -1, j2 = Math.floor(i / 2);
        let x = 640 + side * (44 + 25 * j2), y = FEET + 6;
        const an = Math.PI * (side < 0 ? 0.6 + 0.045 * j2 : 0.4 - 0.045 * j2), pts = [[x, y, 1]];
        for (let j = 0; j < 5; j++) { x += 52 * g * Math.cos(an + (hash(i * 7 + j) - 0.5) * 2); y += 24 * g * Math.abs(Math.sin(an + (hash(i * 7 + j) - 0.5) * 1.3)); pts.push([x, y, 1]); }
        P.line(pts, [13, 7, 0], "#3a0614", { wob: 0 });
        P.line(pts.map(([u, v]) => [u, v + 3, 1]), [5, 2.5, 0], [1.8, 1.2, 0.5], { wob: 0 });
      }
    }, cam);
    F.cels(planted, cam);
    if (a >= 0) dust(F, t, 640, mix(800, 728, outCubic(a * 3)), 900, 60, 0.95);
    if (a >= 0) dust(F, t + 4, 20, 700 - 80 * outCubic(a * 2), 330, 80);
    if (a >= 0) dust(F, t + 9, 1270, 690 - 80 * outCubic(a * 2), 330, 80);
    F.cels((P) => {
      burst(P, a, 470, 650, 26, 520, "#5a1220", 31);
      burst(P, a, 830, 640, 26, 560, "#ffe2a0", 57);
      motes(P, t, 30, 9, 900);
    });
    return { ...LOOK, zoomBlur: a >= 0 ? 0.08 * Math.exp(-a * 10) : 0.05, zoomAt: [0.5, 0.15], bars: 0.07 };
  }],
  // the eyes open
  [4.0, (F, t) => {
    const d = twos(t), open = outBack(ramp(4.3, 4.55, d)), cam = { x: 640 + 8 * (t - 4), y: 214, zoom: mix(2.95, 3.3, outCubic((t - 4) / 1.1)), roll: -0.05 };
    sky(F, t, 640, { zoom: 1.5 }, { sun: 200, r: 150, lift: 180 });
    const rise = outBack(ramp(4.38, 4.66, d)), turned_ = smooth(4.78, 4.98, d);
    F.cels((P) => P.with(act(t, { x: 640, foot: 900, top: 60, snap: 4, keys: [[0, 0, 0, 0], [4.3, 0, 0.012, 0], [4.55, 0.015, -0.012, 0], [4.85, -0.02, 0, 0]] }), () => bust(P, { t: d, wind: 2.2 + 1.2 * rise, expression: t < 4.55 ? "calm" : "power", open: Math.max(0.03, open), pitch: mix(0.13, -0.05, rise), dy: mix(14, -4, rise), roll: mix(0.035, -0.03, rise), yaw: 0.14 * turned_, look: [7 * turned_, 0], glow: 0.8 + 1.4 * smooth(4.35, 4.6, t) + 1.2 * Math.exp(-Math.max(0, t - 4.55) * 6) * (t > 4.55), pose: "rest", arms: false })), bigCam(cam));
    F.cels((P) => motes(P, t, 26, 21, 1300, 1.6));
    if (t > 4.55) F.sky("SPEED", { t, a: "#3a0614", aa: 0.6, b: [640, 340, 0.62, 0], blend: "over" });
    return { ...LOOK, bars: 0.13, bloom: 0.7 };
  }],
  // the plain, and the host to the horizon; he stands small before it, seen from behind
  [5.1, (F, t) => {
    const u = outCubic(ramp(5.1, 6.9, t)), d = twos(t), cam = { x: 640, y: mix(420, 360, u), zoom: mix(1.3, 1.0, u) };
    sky(F, t, 262, cam, { sun: 760, r: 100, lift: 74 });
    F.cels((P) => {
      host(P, t, { hz: 262, floor: 520, unit: 0.62, near: 1.45, hail: 5.98 });
      bank(P, { y: 662, r: 40, seed: 3, t: t * 0.3, col: "#a83a26", shade: "#6a1a22", lip: "#ffd88a" });
    }, cam);
    F.cels((P) => {
      // the ledge: a lit top, a turned face and a dark foot
      P.fill([[-140, 608, 1], [60, 588, 1], [250, 592], [470, 586, 1], [545, 604, 1], [640, 668, 1], [830, 700, 1], [1040, 790, 1], [-140, 800, 1]], { col: "#56121c", col2: "#2c0814", grad: [300, 590, 300, 760], hard: 0.5, ink: INK, inkW: 4.5, rim: "#ffcc7a", rimW: 7, rimDir: [0.2, -1], tex: 0.6 });
      P.fill([[-140, 608, 1], [60, 588, 1], [250, 592], [470, 586, 1], [545, 604, 1], [500, 622, 1], [300, 614], [180, 626, 1], [-140, 640, 1]], { col: "#b4402a", col2: "#e8844a", grad: [200, 634, 240, 590], hard: 0.6, ink: INK, inkW: 3.4 });
      P.fill([[500, 622, 1], [545, 604, 1], [640, 668, 1], [830, 700, 1], [1040, 790, 1], [760, 790, 1], [640, 716, 1], [560, 690, 1]], { col: "#801e22", ink: INK, inkW: 3.4 });
      P.fill([[180, 626, 1], [300, 614, 1], [330, 690, 1], [250, 800, 1], [130, 800, 1], [214, 690, 1]], { col: "#1e0510", wob: 1 });
      P.line([[-140, 607], [60, 588], [250, 592], [470, 586], [545, 604]], [4, 5, 4], "#ffd88a", { wob: 0.6 });
      for (const run of [[[300, 614], [336, 652], [326, 700]], [[640, 668], [622, 712], [656, 760]], [[90, 634], [120, 668], [96, 720]]]) P.line(run, [5, 3, 0], INK);
      P.fill(oval(408, 599, 120, 10, 16), { col: "#3a0a12", a1: 0.75, soft: 4, wob: 0 });
      P.with(act(t, { x: 408, foot: 598, top: 200, snap: 3, keys: [[0, 0, 0, 0], [5.14, -0.035, 0.035, -0.01], [5.55, 0.05, 0.07, 0.02], [5.86, -0.07, -0.03, -0.03], [6.45, -0.03, 0.01, -0.01]] }), () => king(P, d, 408, 598, 0.45));
    }, cam);
    F.cels((P) => motes(P, t, 36, 33, 700));
    return { ...LOOK, bars: 0.05, flash: t < 5.14 ? 0.5 : 0, flashC: [1, 0.93, 0.76] };
  }],
  // the crane: out of his face, under him, up until the plain is his emblem; the 65 are weighed on the way
  [6.0, (F, t) => {
    const a = t - HIT, age = Math.max(0, a - 1 / 24), impact = a >= -2e-3 && a < 2 / 24 - 2e-3 ? (a < 1 / 24 - 2e-3 ? 1 : 2) : 0;
    F.jolt = shake(t, [[HIT + 2 / 24, 30, 0.14]]);
    if (impact) return struck(F, impact);
    const v = crane(t, HIT), wave = a < 2 / 24 - 2e-3 ? 0 : 5 + 100 * age + 480 * age * age, now = (N - 1) * ramp(7.15, 8.8, t) ** 1.7;
    const word = a < 0 ? 0 : outCubic(ramp(0.04, 0.3, a)); // the sun answers him
    const set = { t, a: [0, now, wave, age], c: [mix(0.36, 0.098, smooth(6.2, 7.4, t)) + 0.035 * word + 0.15 * smooth(8.15, 8.8, t) * (a < 0), 10, word, 0], ink: 1.8 };
    march(F, "ORSK_HOST", v, set);
    // he grows as the lens climbs, so the field never swallows him
    const hero = mix(a < 0 ? mix(mix(1, 1.5, smooth(7.2, 8.0, t)), 1, smooth(8.12, 8.74, t)) : 2.25, 1, smooth(9.28, 9.46, t));
    const s = stand(F, v, [0, 0, 0], { ax: 640, foot: 910, px: 900, m: TALL * hero });
    const pitch = Math.atan2(v.eye[1] - 2, Math.hypot(v.eye[0], v.eye[2])), squash = mix(1, Math.cos(pitch), 0.5);
    const feet = at(v, [0, 0, 0]), mid = at(v, [0, 2.3 * hero, 0]);
    F.cels((P) => {
      weighed(P, v, now);
      const g = smooth(6.6, 7.8, t) * (1 - smooth(8.2, 8.55, t)), r = mid.k * hero;
      if (g > 0 && a < 0) P.fill(oval(mid.x, mid.y, r * 1.8, r * 2.3, 24), { col: [1.7, 0.95, 0.3], add: 1, soft: r * 1.4, a1: 0.5 * g, wob: 0 });
      if (a >= 0 && a < 0.42) { // and a column of light goes up from his rock
        const f = 1 - smooth(0.12, 0.42, a), W = feet.k * hero * 2.9 * (0.35 + 0.65 * f), line = [[feet.x, mid.y], [feet.x, -80]];
        P.line(line, [W * 1.5, W], [1.8, 0.9, 0.25], { add: 1, soft: W * 0.45, a1: 0.8 * f, wob: 0 });
        P.line(line, [W * 0.7, W * 0.4], [2.5, 1.9, 0.8], { soft: W * 0.12, a1: f, wob: 0 });
        P.line(line, [W * 0.28, W * 0.1], [3, 2.8, 2.2], { a1: f, wob: 0 });
      }
      P.fill(oval(feet.x, feet.y + 2, feet.k * hero * 1.5, feet.k * hero * 0.24, 20), { col: "#12030c", a1: 0.75, soft: feet.k * 0.2, wob: 0 });
    });
    const his = (P) => inked(P, Math.max(1, 0.45 / s.zoom), () => P.with((x, y) => [x, 910 + (y - 910) * squash], () => lord(P, t)));
    const contour = (8 / Math.max(s.zoom, 0.2)) * smooth(0.6, 0.35, s.zoom); // grows as he recedes, so it never pops
    if (contour > 0.5) F.cels((P) => { // far off, a heavy contour holds him out of the busy field
      const n = P.queue.length;
      flat(P, "#1a0410", () => his(P));
      for (const d of P.queue.slice(n)) d.inkW = contour;
    }, s);
    F.cels(his, s);
    march(F, "ORSK_HOST", v, { ...set, a: [1, now, wave, age], far: s.z });
    F.cels((P) => {
      if (a > 0) burst(P, age, mid.x, mid.y, 34, 1000, "#ffe2a0", 23);
      motes(P, a < 0 ? Math.min(t, 8.6) + 0.12 * Math.max(0, t - 8.6) : t, 18, 29, a < 0 ? 420 : 1500, 1.1);
    });
    if (a > 2 / 24) F.sky("SPEED", { t, a: "#ffe2a0", aa: 0.3 * (1 - ramp(0.15, 0.45, a)) + 0.5 * Math.sin(Math.PI * ramp(9.32, 9.52, t)), b: [feet.x, mix(feet.y, mid.y, 0.7), 0.5, 0], blend: "over" });
    return { ...LOOK, grain: 0.022, bars: 0.07 + 0.06 * smooth(9.3, 9.48, t), vig: 0.34 + 0.22 * smooth(8.5, 8.9, t) * (a < 0) + 0.15 * smooth(9.3, 9.5, t), zoomBlur: a >= 0 ? 0.018 * Math.exp(-age * 9) + 0.05 * Math.sin(Math.PI * ramp(9.33, 9.52, t)) : 0, zoomAt: [0.5, 0.45] };
  }],
  // the blade drawn back, then heaved up over the shoulder; everything holds its breath
  [9.5, (F, t) => {
    const d = twos(Math.min(t, 9.45)), k = outCubic(ramp(9.0, 9.3, d)), e = ramp(9.42, 9.62, t);
    const cam = { x: mix(664, 650, ramp(9, 9.85, t)), y: mix(378, 312, outCubic(e)), zoom: mix(mix(1.22, 1.32, ramp(9, 9.45, t)), 0.97, outCubic(e)), roll: -0.1 };
    const high = t >= 9.5 - 1e-6, lifting = t >= 9.42 - 1e-6 && !high, over = high ? outBack(ramp(9.5, 9.72, twos(t, 24))) : 0;
    const shake_ = high ? 0.012 * Math.sin(t * 60) * ramp(9.6, 9.83, t) : 0;
    const lean = act(t, { x: 640, foot: 900, top: 100, snap: 4, keys: [[0, 0, 0, 0], [9.12, -0.06, 0.06, 0], [9.5, 0.09, -0.02, 0], [9.72, 0.12, 0.02, 0]] });
    sky(F, t, 560, { zoom: 1.3 }, { sun: 330, r: 130, lift: 190, k: mix(1, 0.62, smooth(9.3, 9.6, t)) });
    const held = high ? pose("lift", "heave", over) : lifting ? "lift" : pose("rest", "drawn", k);
    F.cels((P) => P.with(lean, () => bust(P, { t: twos(t), expression: "power", pose: held, arms: high || lifting, wind: high ? 2.6 : mix(2, 0.8, k), glow: 1.2 + smooth(9.4, 9.8, t), yaw: high ? 0.12 : -0.14 * k, pitch: high ? -0.06 : 0.09 * k, roll: (high ? -0.07 : 0.05 * k) + shake_ })), bigCam(cam));
    if (!high && !lifting) F.cels((P) => P.with(lean, () => {
      const p = POSES.film, [, E, H] = p.r; // the elbow is under the frame, so the forearm comes up out of it
      P.line([E, H], [130, 100], INK, { wob: 0 });
      P.line([E, H], [116, 86], FUR.lit, { wob: 0 });
      P.line([[E[0] + 14, E[1] - 6], [H[0] + 20, H[1] + 10]], [40, 30], FUR.dark, { wob: 0 });
      P.line([lerpPt(E, H, 0.12), lerpPt(E, H, 0.74)], [150, 116], INK, { wob: 0 });
      P.line([lerpPt(E, H, 0.14), lerpPt(E, H, 0.72)], [136, 102], BRONZE.base, { wob: 0 });
      P.line([lerpPt(E, H, 0.2), lerpPt(E, H, 0.66)], [34, 26], BRONZE.lit, { wob: 0 });
      for (const u of [0.22, 0.62]) P.line([lerpPt(E, H, u), lerpPt(E, H, u + 0.05)], [142 - 40 * u, 142 - 40 * u], CRIMSON.base, { wob: 0 });
      P.fill(oval(H[0], H[1], 150, 100, 16), { col: "#1a0410", a1: 0.55, soft: 26, wob: 0 });
      sword(P, H, p.blade, { t: d, glow: 0.5 + smooth(9.4, 9.8, t), wind: 0.6 });
      hand(P, H, p.blade, E, { k: 1.4 });
    }), cam);
    F.cels((P) => { // one glint runs up the raised edge
      const g = ramp(9.58, 9.83, t), R = 74 * Math.sin(Math.PI * g);
      if (R < 3) return;
      const h = POSES.heave, u = 90 + 380 * g, [hx, hy] = h.r[2];
      const x = CX + (hx + Math.sin(h.blade) * u - CX) / BIG, y = 400 + (hy - Math.cos(h.blade) * u - 400) / BIG;
      P.with(lean, () => P.fill([[x - R, y, 1], [x - R * 0.12, y - R * 0.12, 1], [x, y - R, 1], [x + R * 0.12, y - R * 0.12, 1], [x + R, y, 1], [x + R * 0.12, y + R * 0.12, 1], [x, y + R, 1], [x - R * 0.12, y + R * 0.12, 1]], { col: [3, 2.8, 2.2], wob: 0 }));
    }, cam);
    return { ...LOOK, bars: 0.13, vig: 0.34 + 0.3 * smooth(9.3, 9.7, t), sat: 1.12 };
  }],
  // the arm and the curved blade come across the lens: the arc they draw is the cut
  [9.8333, (F, t) => {
    const n = Math.floor((t - 9.8333) * 24 + 1e-6), th = [0.72, 1.18, 1.75, 2.32][Math.min(3, n)];
    const cam = { x: 690, y: 352, zoom: 1.0, roll: -0.025 }, R = 640, C = [700, -20];
    const at = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
    sky(F, t, VP[1], cam, { sun: VP[0], r: 82, lift: 34, k: 0.55 });
    F.cels((P) => { host(P, t, { hz: VP[1], floor: 62, unit: 0.07, near: 1.3, mist: 0.78 }); column(P, t, N); P.fill(rect(-200, -200, 1500, 900), { col: "#3a0414", a1: 0.3, wob: 0 }); }, cam);
    F.cels((P) => {
      // the crescent smear behind the edge, tapered to nothing at its tail
      const tail = Math.max(0.15, th - [0.5, 0.8, 1.15, 1.6][Math.min(3, n)]), arc = (r0, w, col, o) => {
        const u = Array.from({ length: 12 }, (_, i) => i / 11);
        P.fill([...u.map((v) => at(mix(tail, th, v), r0)), [...at(th + 0.07, r0 - w * 0.4), 1], ...[...u].reverse().map((v) => at(mix(tail, th, v), r0 - w * v ** 1.6))], { col, wob: 0, ...o });
      };
      arc(R + 18, 390, "#c8140c");
      arc(R, 300, [2.3, 1.2, 0.35]);
      arc(R - 20, 180, [2.9, 2.75, 2.3]);
      if (n === 3) { const [x, y] = spot(0), p = [x, y + CHORD * spot(0)[2]]; P.line([[p[0] - 120, p[1] + 32], p, [VP[0], VP[1]]], [20, 34, 2], [3, 2.8, 2.3], { wob: 0 }); }
      cutArm(P, t, at(th, 250), th + Math.PI / 2);
    });
    F.sky("SPEED", { t, a: "#fff1c8", aa: 0.35 + 0.2 * n, b: [700, 300, 0.45, 0], blend: "over" });
    return { ...LOOK, bars: 0.08, vig: 0.45, zoomBlur: 0.012 * n, zoomAt: [0.5, 0.2] };
  }],
  // one cut
  [10.0, (F, t) => {
    const a = t - CUT, cam = { x: 690 - 20 * a, y: 352, zoom: 1.0 + 0.05 * outCubic(a) + 0.12 * Math.exp(-Math.max(0, a) * 7) * (a >= 0), roll: -0.025 };
    const line = (u) => { const [x, y, r] = spot(0), p = [x, y + CHORD * r]; return [VP[0] + (p[0] - VP[0]) * u, VP[1] + (p[1] - VP[1]) * u]; };
    if (a >= -1e-6 && a < 2 / 24 - 1e-6) { // two drawings: the column in silhouette, the cut through it
      const first = a < 1 / 24 - 1e-6, [paper, body, edge] = first ? ["#fff3d8", "#2a0410", "#e0180c"] : ["#1a0410", "#c81810", "#fff3d8"];
      F.cels((P) => {
        P.fill(rect(-200, -200, 1500, 900), { col: paper });
        for (let i = 0; i < 30; i++) { const v = hash(i + 4), [x, y] = line(0.15 + 1.6 * hash(i)); const an = (hash(i + 9) - 0.5) * 0.5 + (i % 2 ? 0.34 : 3.48); P.line([[x, y], [x + 900 * v * Math.cos(an), y + 900 * v * Math.sin(an) + (hash(i + 2) - 0.5) * 300]], [14 * hash(i + 7) + 2, 0], body, { wob: 0 }); }
      }, cam);
      F.cels((P) => flat(P, body, () => column(P, t, N)), cam);
      F.cels((P) => { const q = [line(1.8), line(1.0), line(0.5), line(0.02)]; P.line(q, [0, 120, 60, 0], edge, { wob: 0 }); P.line(q, [0, 54, 26, 0], first ? "#fff3d8" : "#ffc14a", { wob: 0 }); }, cam);
      return { bloom: 0, grain: 0.06, vig: 0.2, bars: 0.08 };
    }
    sky(F, t, VP[1], cam, { sun: VP[0], r: 82, lift: 34 });
    F.cels((P) => { host(P, t, { hz: VP[1], floor: 62, unit: 0.07, near: 1.3, mist: 0.78 }); column(P, t, N); }, cam);
    F.cels((P) => {
      if (a >= -0.06 && a < 0.5) {
        const g = outCubic(ramp(-0.06, 0.05, a)), f = 1 - smooth(0.12, 0.5, a);
        const q = [line(1.7), line(1.7 - 0.9 * g), line(1.7 - 1.45 * g), line(1.7 - 1.7 * g)];
        P.line(q, [0, 110 * f, 70 * f, 0], [2.4, 0.9, 0.2], { add: 1, soft: 40, a1: 0.55 * f, wob: 0 });
        P.line(q, [0, 40 * f, 24 * f, 0], [2.6, 1.3, 0.35], { wob: 0 });
        P.line(q, [0, 22 * f, 13 * f, 0], [3, 2.8, 2.3], { wob: 0 });
      }
      burst(P, a, 250, 520, 34, 760, "#fff0c0", 71);
      burst(P, a - 0.05, 640, 390, 30, 520, "#ffd070", 83);
    }, cam);
    // contact, the swing carried down past the knee, then the blade brought back
    const d = Math.max(10.083, twos(t));
    const swung = act(t, { x: 1090, foot: 820, top: 220, snap: 4, keys: [[0, 0, 0, 0], [10.08, -0.11, 0.02, 0], [10.25, -0.09, 0.022, -0.02], [10.75, 0.03, -0.01, 0.01]] });
    F.cels((P) => P.with(swung, () => {
      if (t < 10.25 - 1e-6) crescent(P, [936, 590], 890, -1.95, -2.98, 220);
      else if (t < 10.42 - 1e-6) crescent(P, [936, 590], 800, -2.7, -3.45, 150, 0.85);
      shoulder(P, d, { follow: true, age: Math.max(0, d - CUT - 0.08), arm: armAt(FOLLOW, d), nod: 10 * smooth(10.17, 10.33, d) - 14 * smooth(10.6, 10.9, d) });
    }));
    // what the cut throws up: splinters off each near shield as it parts
    F.cels((P) => { for (let i = 0; i < 8; i++) { if (i === ANSWER) continue; const [x, y, r] = spot(i); burst(P, a - 0.06 * i, x, y + CHORD * r, 12, r * 3.4, i % 2 ? "#ffe2a0" : "#ffffff", 200 + i); } }, cam);
    F.cels((P) => motes(P, t, 30, 47, a < 0 ? 100 : 900));
    if (a >= 0) F.sky("SPEED", { t, a: "#fff1c8", aa: 0.8 * (1 - ramp(0.1, 0.5, a)), b: [250, 500, 0.35, 0], blend: "over" });
    return { ...LOOK, bars: 0.08, flash: a >= 2 / 24 - 1e-6 && a < 3 / 24 - 1e-6 ? 0.6 : 0, flashC: [1, 0.92, 0.7], zoomBlur: a >= 0 ? 0.07 * Math.exp(-a * 8) : 0, zoomAt: [0.2, 0.3] };
  }],
  // the answer, already standing
  [11.2, (F, t) => {
    const u = outCubic(ramp(11.2, 12.3, t)), cam = { x: mix(694, 682, u), y: mix(364, 374, u), zoom: mix(1.45, 1.6, u), roll: 0.02 };
    const K = [762, 534]; // where he stands
    sky(F, t, VP[1], cam, { sun: 900, r: 60, lift: 46 });
    F.cels((P) => { // the host, only as spear points along the horizon
      for (let i = 0; i < 200; i++) { const X = 120 + i * 6.4 + 6 * hash(i + 2), h = 3 + 9 * hash(i) * (0.4 + hash(Math.floor(i / 12) + 40)); P.line([[X, VP[1] + 3], [X + 1, VP[1] - h]], [5, 2], "#b8482c", { wob: 0 }); }
      P.fill(rect(100, VP[1] - 3, 1400, VP[1] + 4), { col: "#c8583a", wob: 0 });
      column(P, t, N);
    }, cam);
    F.cels((P) => {
      // fallen halves flat on the sand beside him
      for (const [j, X, Y, turnBy, size] of [[1, 636, 570, -0.22, 0.42], [2, 900, 544, 0.3, 0.38]]) {
        const [sx, sy, sr] = spot(j), cs = Math.cos(turnBy), sn = Math.sin(turnBy);
        P.fill(oval(X, Y + 6, sr * size, sr * size * 0.2, 14), { col: "#5a1220", a1: 0.7, soft: 3, wob: 0 });
        shield(P, j, { part: 1, m: (px, py) => { const U = (px - sx) * size, V = (py - (sy - sr * 0.55)) * size * 0.5; return [X + U * cs - V * sn, Y + U * sn + V * cs, size]; } });
      }
      // his shadow thrown long from his soles, the warm light the sand gives back, and the hard contact under each foot
      P.fill([[K[0] - 66, K[1], 1], [K[0] + 58, K[1] - 4, 1], [K[0] - 70, K[1] + 40], [K[0] - 270, K[1] + 58, 1], [K[0] - 190, K[1] + 26]], { col: "#6a1824", a1: 0.62, soft: 2, wob: 0 });
      P.fill(oval(K[0], K[1] - 6, 150, 40, 20), { col: [1.3, 0.85, 0.35], add: 1, soft: 34, a1: 0.4, wob: 0 });
      P.fill(oval(K[0], K[1] + 1, 82, 9, 18), { col: "#2a0410", a1: 0.92, soft: 2, wob: 0 });
      const d = twos(t), up = smooth(11.36, 11.6, d), look = smooth(11.62, 11.85, d);
      P.with(act(t, { x: K[0], foot: K[1], top: K[1] - 225, snap: 3.5, keys: [[0, -0.09, 0.09, 0], [11.45, 0.05, -0.03, 0.02], [11.75, -0.07, 0.02, -0.02], [12.05, -0.04, 0, 0]] }), () => figure(P, { t: d, pose: pose("slice", "rest", up), expression: d < 11.62 ? "calm" : "power", yaw: -0.22 * look, pitch: mix(0.12, -0.03, up), x: K[0], y: K[1], k: 0.25, wind: 2.4, glow: 1.4, rim: "#ffdc92" }));
    }, cam);
    F.cels((P) => { // light stands on it
      const [X, Y, r] = spot(ANSWER);
      P.fill([[X - r * 0.5, Y - r * 4, 1], [X + r * 0.5, Y - r * 4, 1], [X + r * 0.95, Y + r * 0.2, 1], [X - r * 0.95, Y + r * 0.2, 1]], { col: [1.5, 1.05, 0.4], add: 1, soft: 46, a1: 0.22 + 0.04 * Math.sin(t * 5), wob: 0 });
      for (let i = 0; i < 22; i++) { const h = hash(i + 90), Y1 = Y + r - ((h * 400 + t * (60 + 90 * hash(i))) % 340), X1 = X + (hash(i + 4) - 0.5) * r * 2.4; P.fill(oval(X1, Y1, 2.2 + 2 * h, 3 + 3 * h, 6), { col: [2.4, 1.9, 0.9], wob: 0 }); }
    }, cam);
    F.cels((P) => motes(P, t, 18, 53, 380, 1.4));
    return { ...LOOK, bars: 0.1, bloom: 0.7 };
  }],
  // the sword goes up
  [12.3, (F, t) => {
    const d = twos(t), k = outBack(ramp(12.38, 12.8, d)), cam = { x: 640, y: mix(392, 356, ramp(12.3, 12.95, t)), zoom: mix(1.1, 1.0, ramp(12.3, 12.95, t)), roll: -0.09 };
    sky(F, t, 600, cam, { sun: 660, r: 190, lift: 200 });
    F.cels((P) => host(P, t, { hz: 596, floor: 100, unit: 0.22, near: 1.3, mist: 0.3 }), cam);
    dust(F, t, 640, 640, 1200, 60, 0.8, cam);
    const gather = smooth(12.32, 12.42, d), swung = d >= 12.5 - 1e-6, held = swung ? pose("rest", "raise", k) : pose("rest", "slice", 0.85 * gather);
    const spring = act(t, { x: 560, foot: 668, top: 200, snap: 4, keys: [[0, 0, 0, 0], [12.36, 0.07, 0.11, 0.02], [12.54, -0.09, -0.05, -0.04], [12.82, -0.03, 0.01, -0.01]] });
    F.cels((P) => { cloud(P, 520, 0.9, t, 0.95); P.with(spring, () => {
      if (t >= 12.5 - 1e-6 && t < 12.667 - 1e-6) crescent(P, [695, 450], 400, 0.55, -0.85, 170); // the blade's way up
      figure(P, { t: d, pose: held, expression: d < 12.62 ? "power" : "shout", jaw: 0.35, pitch: d < 12.5 ? 0.14 : -0.09, roll: d < 12.5 ? 0.05 : -0.04, glow: 1 + k, x: 560, y: 668, k: 0.52, wind: 2 + k, rim: "#ffdc92" });
    }); }, cam);
    dust(F, t + 2, 640, 668, 900, 60, 0.95, cam);
    F.cels((P) => { // the sun catches the tip
      const R = 58 * Math.sin(Math.PI * ramp(12.72, 12.95, t)), x = 942, y = 76;
      if (R > 2) P.fill([[x - R, y, 1], [x - R * 0.12, y - R * 0.12, 1], [x, y - R, 1], [x + R * 0.12, y - R * 0.12, 1], [x + R, y, 1], [x + R * 0.12, y + R * 0.12, 1], [x, y + R, 1], [x - R * 0.12, y + R * 0.12, 1]], { col: [3, 2.8, 2.2], wob: 0 });
    }, cam);
    F.cels((P) => motes(P, t, 44, 61, 1200));
    return { ...LOOK, bars: 0.07 };
  }],
  // and he roars: the breath in, the jaw thrown open past its mark, then it works on twos
  [12.92, (F, t) => {
    const a = t - 12.92, d = twos(t), beat = a < 4 / 24 ? 0 : a < 8 / 24 ? 1 : 2 + (Math.floor((a - 8 / 24) * 12 + 1e-6) % 4);
    // [jaw, pitch, roll, yaw, dy, wind]
    const R = [[0, 0.2, 0.03, 0.02, 30, 0.8], [1.28, -0.2, -0.13, 0.24, -24, 6], [1.02, -0.05, -0.01, 0.34, -2, 3.2], [1.2, -0.14, -0.12, 0.12, -16, 4.8], [0.96, -0.02, -0.03, 0.02, 4, 3], [1.16, -0.12, -0.1, 0.26, -10, 4.4]][beat];
    const [jaw, pitch, roll_, yaw, dy, wind] = R;
    const heave = act(t, { x: 640, foot: 900, top: 60, snap: 5, keys: [[0, 0, 0, 0], [12.96, 0.04, 0.05, 0], [13.09, -0.07, -0.035, 0], [13.34, -0.025, 0.005, 0], [13.58, -0.06, -0.015, 0]] });
    const cam = { x: 668, y: 292, zoom: mix(1.2, 1.08, outCubic(a * 3)) + 0.05 * a, roll: 0.06 };
    sky(F, t, 600, { zoom: 1.2 }, { sun: 300, r: 170, lift: 210 });
    F.sky("SPEED", { t, a: "#fff1c8", aa: beat ? 0.9 : 0.2, b: [640, 320, 0.4, 0], blend: "over" });
    F.cels((P) => { for (let i = 0; i < 3; i++) { const b = a - i * 0.16; if (b > 0 && b < 0.45) ring(P, 645, 330, 120 + 900 * outCubic(b / 0.45), 16 * (1 - b / 0.45), [2.2, 1.8, 1.1], 0.8 * (1 - b / 0.45)); } }, cam);
    F.cels((P) => P.with(heave, () => bust(P, { t: d, expression: beat ? "shout" : "power", jaw, open: beat ? 0.74 : 0.55, yaw, pitch, roll: roll_, dy, pose: beat ? pose("rally", "raise", [0.75, 0.35, 0.6, 0.3, 0.55][beat - 1]) : pose("rally", "rest", 0.5), wind, glow: beat ? 1.8 : 1.2, rim: "#ffdc92" })), bigCam(cam));
    F.cels((P) => motes(P, t, 40, 67, 1700, 1.3), cam);
    return { ...LOOK, bars: 0.1, zoomBlur: a >= 4 / 24 && a < 7 / 24 ? 0.03 : 0, zoomAt: [0.5, 0.4] };
  }],
  // the whole host charges the lens; one man in front of it never stops growing until he is all there is
  [13.85, (F, t) => {
    const a = t - 13.85, k = ramp(13.85, 15.2, t), d = twos(t, 24), step = Math.floor(t * 12 + 1e-6);
    const cam = { x: 640, y: 356 + 6 * Math.sin(d * 30), zoom: 1.04 + 0.08 * inCubic(a / 1.5), roll: 0.02 * Math.sin(a * 3) };
    const grown = (s0, s1) => s0 * (s1 / s0) ** (k ** 1.3);
    // a runner's own body: he pitches into the stride and bounces off it, each on his own beat, about his feet
    const stride = (P, x, y, s, id, draw) => {
      const ph = d * (11 + 4 * hash(id)) + id * 1.7, th = 0.11 * Math.sin(ph * 0.5) + (hash(id + 5) - 0.5) * 0.16, hop = Math.abs(Math.sin(ph)) * 26 * s, sq = 1 + 0.06 * Math.cos(ph * 2);
      const c = Math.cos(th), sn = Math.sin(th);
      P.with((px, py) => { const u = px - x, v = (py - y) * sq; return [x + u * c - v * sn, y + u * sn + v * c - hop]; }, draw);
    };
    const lead = (P) => { const s = grown(0.72, 5.6), X = 640 + 10 * Math.sin(a * 9), Y = 330 + 262 * s; stride(P, X, Y, s, 3, () => runner(P, X, Y, s, 7, step, { kind: 0, up: true, side: 1 })); };
    if (t >= 15.2 - 1e-6 && t < 15.2 + 2 / 24 - 1e-6) { // two frames: the nearest helmet and shield in heavy ink
      F.cels((P) => {
        P.fill(rect(-200, -200, 1500, 900), { col: "#fff4d4" });
        for (let i = 0; i < 40; i++) { const an = (i / 40) * 6.283 + 0.1 * hash(i), L = 470 + 200 * hash(i + 5); P.line([[640 + L * Math.cos(an), 360 + L * 0.62 * Math.sin(an)], [640 + 900 * Math.cos(an), 360 + 560 * Math.sin(an)]], [0, 14 + 40 * hash(i + 9)], i % 3 ? "#1a0410" : "#e8621c", { wob: 0 }); }
        burned(P, () => lead(P), "#1a0410", "#fff4d4", 0.36, "#e8621c");
      }, cam);
      return { bloom: 0, grain: 0.05, vig: 0.15, bars: 0.06 };
    }
    sky(F, t, 250, cam, { sun: 640, r: 150 + 60 * a, lift: 60, k: 1 + 0.15 * a });
    F.cels((P) => {
      bank(P, { y: 250 - 50 * k, r: 34 + 40 * k, seed: 11, t, col: "#d9642e", shade: "#9a3424", bottom: 330 });
      host(P, t, { hz: 250, floor: 340, run: 1, near: 2.3, rush: 0.5 * a, flags: false });
    }, cam);
    F.cels((P) => {
      // their standards, at the sides and above the helmets
      banner(P, 92, 920, 830 + 60 * k, t, 2, 0);
      P.with((x, y) => [2376 - x, y], () => banner(P, 1188, 910, 800 + 60 * k, t, 5, 0));
      // the front runners, spreading past the lens on both sides
      [[-250, 0.6, 3.6, 4, 1], [262, 0.62, 3.8, 9, 2], [-420, 0.5, 2.7, 17, 2], [430, 0.52, 2.9, 23, 0], [-165, 0.45, 2.3, 31, 0], [178, 0.46, 2.4, 37, 1]]
        .map(([X, s0, s1, id, kind]) => ({ X, s: grown(s0, s1), id, kind })).sort((p, q) => p.s - q.s)
        .forEach(({ X, s, id, kind }) => stride(P, 640 + X * s, 250 + 340 * s, s, id, () => runner(P, 640 + X * s, 250 + 340 * s, s, id, step + id, { kind, side: Math.sign(X), up: id % 3 === 1 })));
    }, cam);
    F.cels((P) => { // the dust closes in from both sides and from below, and never opens again
      const x = mix(170, 360, k), y = mix(670, 500, k ** 1.4);
      const haze = { col: "#f29a50", shade: "#d0653a", lip: "#fff4cc", ink: "#b04a22", inkW: 4, t: t * 1.4, bottom: 900 };
      bank(P, { ...haze, x0: -200, x1: x, y, r: mix(44, 76, k), seed: 21 });
      bank(P, { ...haze, x0: 1280 - x, x1: 1470, y: y + 14, r: mix(44, 76, k), seed: 33 });
      lead(P);
      // two break ahead of the leader and go past the lens edges, each at its own speed
      for (const [X, s1, p, id, kind] of [[175, 10, 1.25, 43, 2], [-160, 15, 1.05, 41, 1]]) {
        const s = 0.55 * (s1 / 0.55) ** (k ** p);
        stride(P, 640 + X * s, 300 + 300 * s, s, id, () => runner(P, 640 + X * s, 300 + 300 * s, s, id, step + id, { kind, side: Math.sign(X) }));
      }
      bank(P, { ...haze, y: mix(728, 640, ramp(14.9, 15.2, t)), r: mix(32, 58, k), seed: 47, t: t * 2, col: "#ffb45e", shade: "#e47c40", lip: "#fff8dc" });
      // his sword comes down at the lens: the order to charge
      const f = Math.floor(a * 24 + 1e-6);
      if (f < 3) P.with((x, y) => [1310 + (x - 1310) * 0.6, y * 0.6, 0.6], () => {
        if (f === 1) crescent(P, [960, 400], 560, -1.2, -3.5, 210);
        cutArm(P, t, [[860, 200], [640, 430], [520, 640]][f], [0.37, -0.13, -3.45][f], true);
      });
    }, cam);
    F.cels((P) => motes(P, t, 70, 73, 1900, 1.8));
    F.sky("SPEED", { t, a: "#fff1c8", aa: 0.35 + 0.3 * k, b: [640, 290, 0.5, 0], blend: "over" });
    return { ...LOOK, bars: 0.06, zoomBlur: 0.008 + 0.022 * ramp(14.6, 15.2, t), zoomAt: [0.5, 0.45], bloom: 0.55 };
  }],
  // daylight. The king stands on the pup's spot, burns to light, and is the pup
  [15.35, (F, t) => {
    const a = t - 15.35, k = smooth(0.38, 0.87, a), back = smooth(0.55, 1.3, a), d = twos(t);
    const cam = { x: mix(PUP[0], 640, back), y: mix(PUP[1] - 110, 360, back), zoom: mix(1.6, 1, back) };
    F.sky("PLATE", { t, tex: F.plate(Math.max(0, t - HOME)), aa: 0, ...cam });
    const x = PUP[0], y = PUP[1] + 92, swap = 0.875;
    // two frames of solid light over the pup's whole shape, so the two are never seen through each other
    const solid = a >= swap - 1e-6 && a < swap + 2 / 24 - 1e-6;
    const halo = (P, side) => { const b = a - 0.38; if (b > 0 && b < 0.6) ring(P, x, y - 10, 60 + 330 * outCubic(b / 0.6), 10 * (1 - b / 0.6), [2.3, 1.6, 0.5], 1 - b / 0.6, side); };
    F.cels((P) => {
      if (a < swap) {
        const g = 1 - smooth(0.5, swap, a);
        P.fill(oval(x, PUP[1] + 24, 150 + 40 * g, 98 + 10 * g, 22), { col: [1.5, 0.85, 0.22], a1: 0.7 * g, soft: 60, wob: 0 });
        P.fill(oval(x, PUP[1] + 12, 116, 98, 22), { col: [2.0, 1.55, 0.7], soft: 8, wob: 0 });
      }
      halo(P, -1);
      if (a < 0.38) {
        P.fill(oval(x + 26, y + 3, 190, 30, 22), { col: "#22123c", a1: 0.7, soft: 14, wob: 0 });
        P.fill(oval(x + 4, y + 1, 112, 13, 20), { col: "#120822", a1: 0.92, soft: 3, wob: 0 });
        P.with(act(t, { x, foot: y, top: y - 360, snap: 4, keys: [[0, 0, 0, 0], [15.36, 0, 0.07, 0], [15.52, -0.03, -0.025, -0.02]] }), () => figure(P, { t: d, pose: "rest", expression: "calm", pitch: 0.1 * smooth(0.1, 0.25, a), x, y, k: 0.4, glow: 1, wind: mix(1.6, 0.4, a * 2.6) }));
      }
      else if (a < swap) lightForm(P, d, x, mix(y, PUP[1] + 76, k), mix(0.4, 0.15, k));
      else if (solid) for (const q of [oval(x, PUP[1] + 2, 88, 80), oval(689, 616, 46, 66), oval(548, 628, 36, 18), oval(704, 668, 40, 24)]) P.fill(q, { col: [2.3, 1.9, 1.0], wob: 0 });
      if (a >= 0.38) {
        const b = a - 0.38;
        halo(P, 1);
        for (let i = 0; i < 40; i++) { // his colours leave him as scraps on the wind
          const h = hash(i + 120), v = 160 + 520 * h, an = -2.9 + 2.7 * hash(i + 140), dist = v * outCubic(b * 1.1), X = x + Math.cos(an) * dist + 260 * b * b, Y = y - 150 + Math.sin(an) * dist * 0.8 + 130 * b * b, r = (4 + 13 * hash(i + 160)) * (1 - ramp(0.35, 0.92, b)), th = an + b * 8 * (h - 0.5);
          if (r > 1) P.fill([[X + r * Math.cos(th), Y + r * Math.sin(th), 1], [X + r * 0.5 * Math.cos(th + 1.6), Y + r * 0.5 * Math.sin(th + 1.6), 1], [X - r * Math.cos(th + 0.3), Y - r * Math.sin(th + 0.3), 1], [X + r * 0.4 * Math.cos(th - 1.8), Y + r * 0.4 * Math.sin(th - 1.8), 1]], { col: i % 3 === 0 ? "#ffc14a" : i % 3 === 1 ? CRIMSON.base : MANE.mid, ink: INK, inkW: r > 9 ? 1.2 : 0, wob: 0 });
        }
      }
      // the solid light breaks into sparks off the pup
      burst(P, (a - swap - 2 / 24) * 2.3, x, PUP[1] + 6, 34, 300, "#fff0b0", 131);
    }, cam);
    const clear = 1 - smooth(0.9, 1.3, a);
    return { ...CLEAN, bloom: 0.8 * clear, grain: 0.03 * clear, flash: a < 1 / 24 ? 0.92 : a < 2 / 24 ? 0.6 : a < 3 / 24 ? 0.3 : 0, flashC: [1, 0.95, 0.83], knee: 1.05 };
  }],
  // the world as it was
  [HOME, (F, t) => { F.sky("PLATE", { t, tex: F.plate(t - HOME), aa: 0 }); return CLEAN; }],
];

export const load = async (F) => {
  await F.loadPlates("pr-highway-3244");
  F.shader("PLAIN", PLAIN);
  F.shader("DUST", DUST);
  F.shader("BLOW", BLOW);
  F.shader("PUPCUT", PUPCUT);
  space(F, "ORSK_HOST", HOST);
};
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.3 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
