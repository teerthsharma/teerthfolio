// The world behind him: night above the clouds; one still candle flame taller than a tower, built in flat layers with drawn
// edges; and in front of it one broken stone ring in unequal masses, dimmer and softer than the man.
import { glsl } from "../gl.js";
import { hash } from "./seal-head.js";

// the island's own frame, its pup painted out with the sand beside it (uK 1) while the drawn one stands in its place
export const SF_PLATE = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet();
  p.x -= 156. * uK * smoothstep(1.08, .86, length((p - vec2(658., 610.)) / vec2(98., 82.)));
  vec2 uv = p / vec2(1280, 720); uv.y = 1. - uv.y;
  o = vec4(texture(uTex, uv).rgb, 1);
}`;

// round foot, full belly, sides drawn in to a long thin point; nothing in it flickers
const FLAME = glsl`
float flame(vec2 p, float cx, float yb, float yt, float W, float lean) {
  float h = (yb - p.y) / (yb - yt), hc = clamp(h, 0., 1.), x = abs(p.x - cx - lean * hc * hc * hc);
  if (h < 0.) return length(vec2(x, p.y - yb));
  if (h > 1.) return length(vec2(x, p.y - yt));
  float w;
  if (h < .3) { float u = (.3 - h) / .3; w = W * sqrt(max(0., 1. - .7 * u * u)); }
  else { float u = (h - .3) / .7; w = W * pow(.5 + .5 * cos(3.14159 * u), .78); }
  return (x - w) * .9;
}`;

export const SKY = FLAME + glsl`
float fill(float d) { return smoothstep(1.1, -1.1, d); }
// one layer: flat colour, a hard shade down its far side, a drawn edge heavy at the foot and fine at the point
vec3 layer(vec3 col, vec2 p, float cx, float yb, float yt, float W, float lean, vec3 body, vec3 shade, vec3 edge) {
  float d = flame(p, cx, yb, yt, W, lean), h = clamp((yb - p.y) / (yb - yt), 0., 1.);
  float inner = flame(p, cx + W * .09, yb - W * .03, yt + (yb - yt) * .1, W * .92, lean * .96);
  col = mix(col, body, fill(d));
  col = mix(col, shade, fill(d) * (1. - fill(inner)) * step(p.x, cx + lean * h * h * h));
  float w = mix(3.6, .9, h) * (p.x < cx + lean * h * h * h ? 1.25 : .8);
  return mix(col, edge, smoothstep(w + .8, w - .8, abs(d)));
}
void main() {
  vec2 p = sheet();
  vec3 col = mix(vec3(.005, .003, .02), vec3(.018, .014, .066), smoothstep(-40., 480., p.y));
  col = mix(col, vec3(.035, .048, .135), smoothstep(440., 660., p.y));
  vec2 q = p * vec2(.0026, .0058);
  float n = fbm9(q + 2.2 * vec2(fbm9(q * 1.6 + 2.), fbm9(q * 1.6 + 9.)));
  col = mix(col, vec3(.045, .038, .125), step(.6, n) * .6);
  vec2 cell = floor(p / 19.); float h = hash(cell + 9.);
  if (h > .94) { vec2 r = (p / 19. - cell - .5 - (hash2(cell) - .5) * .7) * 19.; col += vec3(.45, .52, .9) * smoothstep(1.6, .3, length(r)) * (h - .94) * 9. * smoothstep(520., 80., p.y); }

  // one tower of a flame, its point bent out past his hair: indigo, violet inside it, then the turquoise heart toward the lit side of him
  col += vec3(.1, .05, .5) * exp(-max(flame(p, 668., 760., 18., 470., -262.), 0.) / 72.) * 1.15;
  col = layer(col, p, 668., 760., 18., 470., -262., vec3(.23, .1, .66), vec3(.12, .05, .42), vec3(.7, .56, 1.));
  col = layer(col, p, 690., 724., 92., 364., -204., vec3(.11, .09, .52), vec3(.07, .048, .39), vec3(.38, .52, .98));
  col = layer(col, p, 724., 688., 176., 262., -120., vec3(.04, .39, .58), vec3(.035, .2, .48), vec3(.55, .98, .95));
  col = layer(col, p, 736., 668., 330., 144., -46., vec3(.36, .84, .8), vec3(.1, .58, .7), vec3(.88, 1., .97));
  col += vec3(.2, .62, .72) * exp(-max(flame(p, 724., 688., 176., 262., -120.), 0.) / 80.) * .1;
  col *= .96 + .08 * fbm(p * vec2(.09, .012));
  o = vec4(col, 1);
}`;

export const CLOUDS = glsl`
float heap(vec2 p, float base, float step_, float rad, float seed) {
  float h = 0., i0 = floor(p.x / step_);
  for (float i = i0 - 2.; i <= i0 + 2.; i++) {
    float a = hash(vec2(i, seed)), b = hash(vec2(seed, i)), r = rad * (.6 + .8 * a), dx = p.x - (i + .5 + (b - .5) * .8) * step_;
    h = max(h, sqrt(max(0., r * r - dx * dx * .5)) * (.55 + .5 * b));
  }
  return base - h;
}
void main() {
  vec2 p = sheet(); vec4 acc = vec4(0);
  vec2 w = p + 20. * (vec2(fbm9(p * .016), fbm9(p * .016 + 7.)) - .5);
  for (int L = 0; L < 4; L++) {
    float f = float(L), dip = 60. * exp(-pow((p.x - 600.) / 390., 2.));
    float top = heap(w, 520. + 56. * f + dip, 130. + 44. * f, 66. + 22. * f, 3. + f * 11.);
    float in_ = w.y - top, a = smoothstep(-1.4, 1.4, in_);
    float lit = exp(-abs(p.x - 700.) / 420.);
    vec3 shade = mix(vec3(.05, .048, .16), vec3(.01, .008, .036), f / 3.);
    vec3 crown = mix(vec3(.13, .11, .36), vec3(.12, .42, .54), lit * lit) * (1. - .2 * f);
    float t = in_ + 14. * (fbm9(p * .025 + f * 4.) - .5);
    vec3 c = mix(shade, shade * .55, step(56., t));
    c = mix(c, mix(shade, crown, .45), smoothstep(27., 25., t));
    c = mix(c, crown, smoothstep(9., 7., t));
    acc = vec4(mix(acc.rgb, c, a), max(acc.a, a * (.92 + .025 * f)));
  }
  o = vec4(acc.rgb * acc.a, acc.a);
}`;

// ---- the ring --------------------------------------------------------------------------------------------------------------------
const C = [628, 268];

// a block torn out of it: faceted, one face lit from the flame
function stone(P, x, y, s, seed, o = {}) {
  const q = Array.from({ length: 6 }, (_, i) => { const t = i * 1.047 + seed, k = s * (0.6 + 0.7 * hash(seed + i)); return [x + k * Math.cos(t), y + k * Math.sin(t) * 0.82, 1]; });
  const m = [x + (C[0] - x) * 0.0005 * s, y - s * 0.1, 1];
  P.fill(q, { col: "#131033", ink: "#04020c", inkW: 2.4, inkA: 0.8, inkV: 1.6, rim: "#3f8ea6", rimW: s * 0.18, rimDir: [x < C[0] ? 0.9 : -0.9, 0.4], soft: 1.3, ...o });
  P.fill([q[0], q[1], q[2], m], { col: "#262158", a1: 0.9, clip: q, soft: o.soft ?? 1.3 });
  P.fill([q[3], q[4], q[5], m], { col: "#070418", a1: 0.85, clip: q, soft: o.soft ?? 1.3 });
}

const dot = (x, y, rx, ry, a) => Array.from({ length: 8 }, (_, i) => { const t = i * 0.785, u = rx * Math.cos(t), v = ry * Math.sin(t); return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; });

// sparks climbing on the heat
export function sparks(P) {
  for (let i = 0; i < 30; i++) {
    const a = hash(i), b = hash(i + 60), c = hash(i + 120), x = 250 + 800 * a, y = 40 + 520 * b, r = 0.7 + 1.5 * c, lean = (x - 660) * -0.0004;
    P.fill(dot(x, y, r, r * (3 + 4 * c), lean), { col: [0.4, 1.35, 1.25], add: 1, soft: 0.8, a1: 0.65, wob: 0 });
  }
}

// close to the lens and out of focus: two dark blocks in the corners and a few embers
export function near(P) {
  stone(P, 34, 674, 104, 51, { soft: 13, col: "#0a0720", inkW: 0, rimW: 16 });
  stone(P, 1256, 60, 64, 53, { soft: 11, col: "#0a0720", inkW: 0, rimW: 11 });
  for (const [x, y, r] of [[132, 330, 6], [268, 612, 4], [1196, 330, 7]]) {
    P.fill(dot(x, y, r, r * 2.6, 0.16), { col: [0.35, 1.25, 1.2], add: 1, soft: r * 0.9, a1: 0.45, wob: 0 });
    P.fill(dot(x, y, r * 3.4, r * 5, 0.16), { col: [0.35, 1.25, 1.2], add: 1, soft: r * 3.4, a1: 0.09, wob: 0 });
  }
}

// ---- the signature: the whole tower of it, seen from its foot. Upright, symmetrical, not a flicker in it --------------------------
const PILLAR = glsl`
float pillar(vec2 p, float yb, float yt, float W) {
  float h = (yb - p.y) / (yb - yt), x = abs(p.x - 652.);
  if (h < 0.) return length(vec2(x, p.y - yb));
  if (h > 1.) return length(vec2(x, p.y - yt));
  float u = (h - .28) / .72;
  float w = h < .28 ? W * sqrt(max(0., 1. - .6 * pow((.28 - h) / .28, 2.))) : W * pow(max(0., 1. - u * u), 1.02) * (1. - .26 * smoothstep(.5, .9, u));
  return (x - w) * .92;
}`;

export const TOWER = PILLAR + glsl`
float fill(float d, float s) { return smoothstep(s, -s, d); }
// one mantle of it: deeper toward its middle, burning brightest just inside its own skin, the skin a fine clean line
vec3 layer(vec3 col, vec2 p, float yb, float yt, float W, vec3 body, vec3 skin, float s, float line) {
  float d = pillar(p, yb, yt, W), h = clamp((yb - p.y) / (yb - yt), 0., 1.), in_ = fill(d, s);
  vec3 c = mix(body, skin, exp(min(d, 0.) / 26.) * .42 + exp(min(d, 0.) / 7.) * .24);
  c *= 1. - .2 * smoothstep(.55, 1., h);
  col = mix(col, c, in_);
  return mix(col, skin, smoothstep(2.6, .2, abs(d)) * line * (1. - .15 * h));
}
void main() {
  vec2 p = sheet();
  vec3 col = mix(vec3(.005, .003, .02), vec3(.02, .015, .07), smoothstep(-40., 560., p.y));
  vec2 q = p * vec2(.0026, .0058);
  float n = fbm9(q + 2.2 * vec2(fbm9(q * 1.6 + 2.), fbm9(q * 1.6 + 9.)));
  col = mix(col, vec3(.045, .038, .125), step(.6, n) * .6);
  vec2 cell = floor(p / 19.); float h = hash(cell + 9.);
  if (h > .94) { vec2 r = (p / 19. - cell - .5 - (hash2(cell) - .5) * .7) * 19.; col += vec3(.45, .52, .9) * smoothstep(1.6, .3, length(r)) * (h - .94) * 9. * smoothstep(560., 80., p.y); }
  float out_ = max(pillar(p, 940., 6., 440.), 0.);
  col += vec3(.1, .05, .55) * exp(-out_ / 90.) * 1.2 + vec3(.16, .1, .5) * exp(-out_ / 14.) * .7;
  col = layer(col, p, 940., 6., 440., vec3(.13, .055, .48), vec3(.6, .46, 1.), 1.4, .95);
  col = layer(col, p, 900., 70., 340., vec3(.075, .08, .45), vec3(.28, .42, 1.), 9., .25);
  col = layer(col, p, 866., 214., 292., vec3(.02, .3, .55), vec3(.38, .92, .95), 1.4, .9);
  col = layer(col, p, 826., 322., 208., vec3(.14, .66, .7), vec3(.8, 1., .97), 6., .3);
  col = layer(col, p, 794., 440., 122., vec3(.4, .84, .82), vec3(.8, 1., .97), 14., 0.);
  // the point of it burns by itself, high above him
  vec2 tip = p - vec2(652., 74.);
  col += vec3(.5, .42, 1.3) * exp(-pow(tip.x / (2. + 9. * smoothstep(-66., 60., tip.y)), 2.)) * smoothstep(-74., -20., tip.y) * smoothstep(70., 0., tip.y) * .75;
  // long smooth drawing strokes running up it, too even to flicker
  float inside = fill(pillar(p, 940., 6., 440.), 2.);
  float u = (p.x - 652.) / max(1., 440. * (1. - pow(clamp((700. - p.y) / 694., 0., 1.), 2.)));
  col *= 1. + inside * .11 * (fbm(vec2(u * 26., p.y * .0032)) - .5) * 2.;
  col *= .97 + .06 * fbm(p * vec2(.6, .22));
  o = vec4(col, 1);
}`;

// he stands in it: a sheet of it passes in front of his legs
export const WRAP = PILLAR + glsl`
void main() {
  vec2 p = sheet();
  float d = pillar(p, 850., 408., 262.);
  float rise = smoothstep(430., 720., p.y);
  vec3 c = vec3(.04, .4, .5) * smoothstep(12., -12., d) * .1 * rise + vec3(.35, .85, .9) * (exp(-abs(d) / 9.) * .12 + smoothstep(2., .2, abs(d)) * .12) * rise;
  c += vec3(.08, .55, .6) * smoothstep(560., 740., p.y) * exp(-pow((p.x - 652.) / 420., 2.)) * .18;
  o = vec4(c, 0);
}`;

// ---- the portrait's place: the broken ring as standing masonry, the flame's one tower inside it, dark behind his head ------------------
export const HERO = glsl`
float fill(float d) { return smoothstep(1.3, -1.3, d); }
// a fuller candle than the tower's: convex nearly to the point, so its sides show either side of him
float tall(vec2 p, float cx, float yb, float yt, float W) {
  float h = (yb - p.y) / (yb - yt), x = abs(p.x - cx);
  if (h < 0.) return length(vec2(x, p.y - yb));
  if (h > 1.) return length(vec2(x, p.y - yt));
  float w = h < .3 ? W * sqrt(max(0., 1. - .7 * pow((.3 - h) / .3, 2.))) : W * (1. - pow((h - .3) / .7, 2.2));
  return (x - w) * .9;
}
void main() {
  vec2 p = sheet();
  vec3 col = mix(vec3(.008, .006, .026), vec3(.028, .024, .082), smoothstep(-40., 620., p.y));
  // night cloud in two hard tones, dragged sideways
  vec2 q = p * vec2(.0024, .0078);
  float n = fbm9(q + 1.8 * vec2(fbm(q * 2. + 3.), fbm(q * 2. + 9.)));
  col = mix(col, vec3(.050, .040, .128), smoothstep(.500, .508, n) * .75);
  col = mix(col, vec3(.085, .064, .196), smoothstep(.582, .590, n) * .6);
  vec2 cell = floor(p / 17.); float h = hash(cell + 9.);
  if (h > .93) { vec2 r = (p / 17. - cell - .5 - (hash2(cell) - .5) * .7) * 17.; col += vec3(.45, .52, .9) * smoothstep(1.7, .3, length(r)) * (h - .93) * 9. * smoothstep(520., 60., p.y) * step(n, .5); }
  // the flame: smooth, upright, not a flicker in it
  float d = tall(p, 724., 1100., -140., 396.);
  col += vec3(.10, .05, .46) * exp(-max(d, 0.) / 46.) * .9;
  col = mix(col, mix(vec3(.105, .050, .355), vec3(.175, .095, .560), smoothstep(80., 620., p.y)), fill(d));
  col = mix(col, vec3(.36, .24, .92), fill(d) * smoothstep(-58., 0., d) * .85);
  col = mix(col, vec3(.62, .50, 1.), smoothstep(3.4, 1.2, abs(d)) * .8);
  col = mix(col, vec3(.046, .024, .175), fill(tall(p, 722., 1040., 10., 278.)));
  float d3 = tall(p, 724., 980., 230., 345.), d4 = tall(p, 724., 940., 360., 276.);
  col = mix(col, vec3(.035, .17, .43), fill(d3));
  col = mix(col, vec3(.06, .36, .52), fill(d4));
  col = mix(col, vec3(.45, .92, .92), smoothstep(3., 1., abs(d4)) * .5);
  col *= .93 + .14 * fbm(p * vec2(.11, .016));
  o = vec4(col, 1);
}`;

// one dressed block of the ring, between two angles: dim, its inner face lit by the flame, a crack and a chip or two
function ashlar(P, at, a0, a1, seed) {
  const h = hash(seed), ro = 468 + 30 * (h - 0.5), ri = 372 + 12 * (hash(seed + 3) - 0.5), m = (a0 + a1) / 2, C = (a, r) => [...at(a, r).slice(0, 2), 1];
  const q = [C(a0, ro), at(m - 3, ro + 3), C(m + 2, ro - 12 * hash(seed + 5)), at(m + 4, ro), C(a1, ro - 2), C(a1 - 0.6, ri), at(m, ri - 2), C(a0 + 0.6, ri)];
  P.fill(q, { col: h > 0.5 ? "#2c2755" : "#231e47", ink: "#05030f", inkW: 6, inkV: 1.2, tex: 0.75, wob: 1.4 });
  const c = { clip: q };
  P.fill([C(a0 - 2, ri + 26), at(m, ri + 22), C(a1 + 2, ri + 26), C(a1, ri - 8), C(a0, ri - 8)], { ...c, col: "#21425f", tex: 0.6 });
  P.fill([C(a0, ro + 8), C(a1, ro + 8), C(a1, ro - 16), at(m, ro - 24), C(a0, ro - 14)], { ...c, col: "#47407a", a1: 0.8, tex: 0.6 });
  P.fill([C(a0, ro), C(a0 + 4 + 6 * h, ro - 30), C(a0 + 2, ri), C(a0 - 1, ri)], { ...c, col: "#0e0a24", a1: 0.85 });
  P.line([C(a0, ri + 27), at(m, ri + 23), C(a1, ri + 27)], [3, 3], "#05030f", c);
  P.line([C(a0 + 1, ri + 3), at(m, ri + 1), C(a1 - 1, ri + 3)], [1, 2.4, 1], "#5ba3b8", { a1: 0.55 });
  P.line([C(m + 3 * h, ro), C(m - 2, ro - 34), C(m + 3, ro - 50), C(m - 4 * h, ri + 34)], [4, 2.4, 1.6, 0], "#05030f", c);
  for (let k = 0; k < 5; k++) { const a = a0 + (a1 - a0) * hash(seed + k + 11), r = ri + 30 + (ro - ri - 40) * hash(seed + k + 31); P.line([C(a, r), C(a + 2, r + 7)], [3.4, 0], "#05030f", { ...c, a1: 0.7 }); }
}

export function arch(P) {
  const at = (a, r) => [744 + r * Math.cos((a * Math.PI) / 180), 372 - r * Math.sin((a * Math.PI) / 180), 0];
  [[-40, -19], [-18, 4], [5, 24], [25, 45], [76, 95], [96, 116], [117, 133], [134, 156], [157, 178], [179, 201], [202, 224]].forEach(([a0, a1], i) => ashlar(P, at, a0, a1, i * 7 + 3));
  // what has fallen out of the break, hanging in the air
  for (const [x, y, s, seed] of [[1032, 34, 40, 33], [1092, 92, 17, 35], [972, -2, 12, 36], [1122, 40, 8, 34], [196, 126, 30, 31], [150, 190, 11, 41]]) stone(P, x, y, s, seed, { col: "#1c1842", inkW: 3.4 });
}

// the portrait's masonry, the same ring seen from below: its widest break left open for the point of the flame
export function crown(P) {
  // each block: from, to, how far it has slipped out, and its own twist
  const set = (dx, dy, turn) => (a, r) => { const t = ((a + turn) * Math.PI) / 180; return [652 + dx + r * 1.24 * Math.cos(t), 318 + dy - r * 0.66 * Math.sin(t), 0]; };
  [[-36, -19], [-17, -3], [-1, 25], [27, 40, 26, -18, 3], [46, 58, 64, -34, -9], [119, 130], [132, 158], [160, 168, -30, 6, 2], [183, 196, -6, 26, -4], [198, 221]].forEach(([a0, a1, dx = 0, dy = 0, t = 0], i) => ashlar(P, set(dx, dy, t), a0, a1, i * 7 + 5));
  const at = set(0, 0, 0);
  for (const [a, r, s, seed] of [[70, 452, 30, 33], [80, 500, 11, 34], [101, 446, 15, 35], [174, 430, 34, 36], [178, 500, 13, 39], [-48, 436, 24, 31], [226, 446, 17, 40]]) stone(P, ...at(a, r).slice(0, 2), s, seed, { col: "#1c1842", inkW: 3 });
}

// sparks rising at three depths: fine dust far off, drawn streaks by the ring, soft coals against the lens
export function motes(P, depth) {
  if (depth === 0) for (let i = 0; i < 110; i++) {
    const x = 1280 * hash(i + 200), y = 620 * hash(i + 300), r = 0.6 + 1.1 * hash(i + 400);
    P.fill(dot(x, y, r, r * 1.3, 0), { col: i % 4 ? [0.3, 0.45, 0.95] : [0.5, 1.1, 1.1], add: 1, a1: 0.55, wob: 0 });
  }
  if (depth === 1) for (let i = 0; i < 46; i++) {
    const a = hash(i + 500), b = hash(i + 600), c = hash(i + 700), x = 40 + 1200 * a, y = 30 + 640 * b, L = 9 + 20 * c * c, lean = (x - 740) * -0.012;
    if (Math.abs(x - 720) < 190 && y < 470) continue;
    const r = 2.2 + 3.8 * c, t = 6.28 * hash(i + 800), e = (k, q) => [x + r * q * Math.cos(t + k), y + r * q * Math.sin(t + k), 1];
    P.fill([e(0, 1.9), e(1.7, 0.7), e(3.3, 1), e(4.6, 0.55)], { col: i % 3 ? [0.45, 1.35, 1.3] : [0.9, 0.7, 1.9], add: 1, a1: 0.9, wob: 0 });
    P.line([[x + lean, y + L], [x, y]], [0, r * 0.45], [0.2, 0.6, 0.8], { add: 1, a1: 0.45, wob: 0 });
    P.fill(dot(x, y, 7 + 6 * c, 9 + 8 * c, 0), { col: [0.15, 0.55, 0.7], add: 1, soft: 9, a1: 0.22, wob: 0 });
  }
  if (depth === 2) for (const [x, y, r] of [[64, 214, 9], [138, 80, 5], [1214, 262, 10], [1150, 120, 6], [470, 668, 7], [34, 470, 6]]) {
    P.fill(dot(x, y, r, r * 1.9, 0.2), { col: [0.35, 1.2, 1.2], add: 1, soft: r * 0.9, a1: 0.55, wob: 0 });
    P.fill(dot(x, y, r * 3, r * 4, 0.2), { col: [0.3, 0.8, 1.1], add: 1, soft: r * 3, a1: 0.12, wob: 0 });
  }
}
