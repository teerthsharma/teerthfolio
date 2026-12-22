// HOARD, the keeper of every key: the pup on its fountain becomes a bored keeper in a desert observatory, snaps once, and the whole
// sky is a cabinet of golden drawers. Eleven keys find eleven locks, the last key turns, the sky opens onto dawn, and the pup is back.
import * as H from "../cast/hoard.js";
import { drawer, ell, GEM, glint, GOLD, greatKey, key, limb, lock, sharp } from "../cast/hoard-keys.js";
import { CONTACT, hand } from "../cast/hoard-hands.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

export const dur = 18.5;
export const fps = 24;
const PUP = [643, 478]; // the pup's middle in the plates
const SNAP = 5.35, UNLOCK = 14.0;
const LOCKS_AT = [10.32, 10.5, 10.66, 10.8, 10.92, 11.03, 11.13, 11.22, 11.3, 11.38, 11.66]; // the eleventh waits a beat
const HITS = [[2.0, 12], [SNAP, 28, 0.2], [8.67, 18, 0.2], [9.08, 10], ...LOCKS_AT.slice(0, 10).map((t) => [t, 5, 0.07]), [LOCKS_AT[10], 24, 0.2], [13.5, 6], [13.75, 9], [UNLOCK, 34, 0.3]];
const INK = "#04100a";

// ---- the sky: night, the vault of drawers, and the door of dawn. uB: where the snap was, seconds since it (< 0 none), door 0..1
const SKY_BODY = `
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
void main() {
  vec2 p = sheet();
  float h = clamp(p.y / 620., 0., 1.);
  vec3 c = mix(vec3(.002, .007, .008), vec3(.008, .1, .064), h * h);
  vec2 r = mat2(.9, -.44, .44, .9) * (p - vec2(640, 190));
  float n = fbm9(r * vec2(.004, .011) + vec2(uT * .012, 0.)), band = exp(-r.y * r.y / 15000.);
  c += vec3(.015, .2, .12) * band * smoothstep(.4, .75, n) + vec3(.22, .17, .06) * band * band * smoothstep(.58, .8, fbm(r * .018));
  c += vec3(.03, .2, .1) * exp(-abs(p.y - 590.) / 70.) + vec3(.02, .09, .05) * smoothstep(.55, .8, fbm9(p * vec2(.003, .012) + 4.)) * h;
  for (int i = 0; i < 3; i++) {
    float s = 19. + 29. * float(i); vec2 g = floor(p / s), o = hash2(g + float(i) * 19.), q = (p / s - g - .2 - .6 * o) * s;
    if (hash(g + 3.) < .3) c += vec3(1.4, 1.15, .6) * smoothstep(1.1 + float(i) * .55, .2, length(q)) * (.45 + .55 * sin(uT * (2. + 3. * o.x) + 6. * o.y));
  }
  if (uB.z > 0. && uA.a > 0.) {
    vec2 q = p - vec2(640, 940); float R = length(q);
    vec2 g = vec2(atan(q.x, -q.y) * 11., log(R) * 9.);
    g.x += mod(floor(g.y), 2.) * .5;
    vec2 id = floor(g), f = fract(g) - .5;
    float d = length(p - uB.xy), wave = uB.z - d / 850. - .3 * hash(id);
    float there = step(.2, hash(id + 11.)), used = step(.68, hash(id + 5.));
    float fade = smoothstep(600., 380., p.y) * mix(.55, 1., smoothstep(120., 620., abs(p.x - 640.) + max(0., 200. - p.y)));
    float app = smoothstep(0., .08, wave) * uA.a * fade * there, open = smoothstep(0., .3, wave - .12) * used;
    float aa = 11. / R;
    float hole = box(f, vec2(.31, .23));
    float rail = abs(abs(f.y) - .5) - .025;                                          // the cabinet's shelves, gilt on the edge
    c = mix(c, vec3(.004, .024, .015), uA.a * fade * smoothstep(0., .08, wave) * smoothstep(aa, -aa, rail - .04));
    c = mix(c, vec3(.2, .13, .025), uA.a * fade * smoothstep(0., .08, wave) * smoothstep(aa, -aa, rail));
    c += vec3(1.3, 1., .4) * exp(-abs(wave) * 16.) * app * .5;                       // the wave itself
    c = mix(c, vec3(.34, .22, .045), app * smoothstep(aa, -aa, abs(hole - .04) - .014));
    c = mix(c, vec3(.001, .01, .006) + vec3(.4, .24, .03) * open * smoothstep(.2, -.3, f.y), app * smoothstep(aa, -aa, hole));
    float bow = min(abs(length(f - vec2(0., .1 - .34 * open)) - .085) - .034, box(f - vec2(0., .25 - .34 * open), vec2(.025, .08)));
    c = mix(c, vec3(1.5, 1.12, .34), app * step(.02, open) * smoothstep(aa, -aa, bow));
    vec2 fr = (f - vec2(0., .15 * open)) / (1. + .22 * open);
    float front = box(fr, vec2(.29, .2));
    c = mix(c, vec3(.002, .008, .004), app * smoothstep(aa, -aa, front - .03));
    bool top = fr.y + fr.x * .25 < -.02;
    vec3 wood = top ? vec3(.012, .085, .052) : vec3(.005, .042, .028);
    wood = mix(wood, top ? vec3(.62, .41, .08) : vec3(.3, .17, .025), open);
    wood = mix(wood, vec3(.55, .38, .08) + open * .5, smoothstep(aa, -aa, abs(box(fr, vec2(.23, .14))) - .008));
    wood = mix(wood, vec3(1., .75, .25), smoothstep(aa, -aa, length(fr) - .045));
    c = mix(c, wood * (.75 + .45 * hash(id + 7.)), app * smoothstep(aa, -aa, front));
    vec2 v = f - vec2(.08, .02 - .34 * open);
    float tw = max(0., sin(uT * 5. + 40. * hash(id + 2.)));
    c += vec3(2., 1.7, .8) * app * open * tw * tw * tw * (exp(-abs(v.x) * 60. - abs(v.y) * 9.) + exp(-abs(v.y) * 60. - abs(v.x) * 9.));
  }
  if (uB.w > 0.) {
    float x = abs(p.x - 640.) - 430.;
    vec3 dawn = mix(vec3(.16, .05, .16), vec3(.72, .17, .12), smoothstep(40., 330., p.y));
    dawn = mix(dawn, vec3(1., .55, .12), smoothstep(280., 480., p.y));
    dawn = mix(dawn, vec3(1., .86, .45), smoothstep(470., 590., p.y));
    vec2 s = p - vec2(640, 540); float a = atan(s.y, s.x), L = length(s);
    dawn += vec3(.3, .18, .04) * smoothstep(.25, .9, sin(a * 22. + uT * .25) * .5 + sin(a * 9. - uT * .4) * .5) * exp(-L / 620.);
    float cl = fbm9(vec2(p.x * .0035 - uT * .02, p.y * .017));
    dawn = mix(dawn, mix(vec3(.3, .06, .14), vec3(.8, .22, .14), smoothstep(150., 450., p.y)), smoothstep(.55, .57, cl) * step(p.y, 500.));
    dawn += vec3(1.3, .7, .2) * (smoothstep(.55, .57, cl) - smoothstep(.55, .57, fbm9(vec2(p.x * .0035 - uT * .02, (p.y + 9.) * .017)))) * step(p.y, 500.) * .5;
    dawn = mix(dawn, vec3(1.9, 1.55, .85), smoothstep(74., 70., L)) + vec3(.8, .45, .1) * exp(-L / 130.);
    if (uB.w >= 1. || (x < 0. && p.y < 602.)) c = dawn;
    else if (p.y < 602.) {
      c = mix(c, vec3(.55, .36, .06), smoothstep(30., 28., x)); c = mix(c, vec3(.02, .03, .02), smoothstep(8., 6., x));
    }
    else c += vec3(.5, .3, .08) * exp(-(p.y - 602.) / 90.) * step(x, 0.);
  }
  o = vec4(c, 1);
}`;

// speed: gold rain of far keys, uK its strength
const RAIN_BODY = `
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int L = 0; L < 3; L++) {
    float s = 38. + 30. * float(L), lean = .22;
    vec2 q = vec2(p.x + p.y * lean, p.y); float col = floor(q.x / s), o = hash(vec2(col, float(L) * 7.));
    float y = fract((q.y - uT * (1500. + 500. * float(L)) * (.7 + .6 * o)) / 700. + o * 13.);
    float x = abs(fract(q.x / s) - .5) * s;
    float streak = smoothstep(.4, 1., y) * step(.45, hash(vec2(col, 3. + float(L))));
    c += vec3(1.3, .95, .3) * streak * exp(-x * x / (1.2 + float(L))) + vec3(2.4, 2., 1.) * smoothstep(.965, .985, y) * step(.45, hash(vec2(col, 3. + float(L)))) * exp(-x * x / (6. + 3. * float(L)));
  }
  o = vec4(c * uK, 0);
}`;

export async function load(F) {
  F.shader("HSKY", SKY_BODY);
  F.shader("HRAIN", RAIN_BODY);
  await F.loadPlates("pr-polychrom-79");
}

const sky = (F, t, o = {}, cam = {}) => F.sky("HSKY", { t, aa: o.cab ?? 1, b: [o.x ?? 640, o.y ?? 250, o.age ?? -1, o.door ?? 0], ...cam });
const rain = (F, t, k = 1, cam = {}) => F.sky("HRAIN", { t, k, blend: "add", ...cam });

// ---- the observatory and the desert, in layers; k 0 night .. 1 dawn
const rect = (x, y, w, h) => sharp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
function dunes(P, k, front = true) {
  const rim = mixc("#b98a2c", "#ffd878", k);
  const d = (pts, a, b, y0, y1, o = {}) => P.fill(pts, { col: mixc(a[0], b[0], k), col2: mixc(a[1], b[1], k), grad: [0, y0, 0, y1], ink: INK, inkW: 2.4, rim, rimW: 4, rimDir: [-0.3, -0.95], tex: 0.35, ...o });
  d([[-200, 590], [60, 548], [220, 574], [420, 528, 1], [520, 560], [700, 584], [900, 538], [1060, 566, 1], [1240, 532], [1500, 580], [1500, 900, 1], [-200, 900, 1]], ["#0a3626", "#04160f"], ["#8a3a3a", "#3c1426"], 540, 700);
  if (!front) return;
  const mid = [[-200, 630], [120, 604], [340, 650], [560, 634, 1], [800, 668], [1080, 612, 1], [1260, 628], [1500, 610], [1500, 900, 1], [-200, 900, 1]];
  d(mid, ["#07271b", "#020b07"], ["#5c2230", "#230a1a"], 610, 760);
  for (let i = 0; i < 16; i++) { const x = -60 + 90 * i + 40 * hash(i), y = 660 + 70 * hash(i + 3); P.line([[x, y], [x + 60, y - 9], [x + 130 + 50 * hash(i + 5), y + 4]], [0, 2.2, 0], mixc("#123f2c", "#8a3f3c", k), { clip: mid }); }
}
function arch(P, x, y, w, h, col, o = {}) {
  P.fill([[x - w, y, 1], [x - w, y - h + w], [x, y - h - w * 0.35, 1], [x + w, y - h + w], [x + w, y, 1]], { col, ink: INK, inkW: 2, ...o });
}
// the observatory: a stair tower, a drum of lamplit arches, a ribbed dome with its slit and the great glass looking out
function observatory(P, { x, y, s = 1, k = 0, t = 0 }) {
  const stone = mixc("#0e3a2a", "#8e4440", k), deep = mixc("#051b13", "#3d1726", k), rim = mixc("#d3a23a", "#ffe09a", k), lamp = [1.5, 1.05, 0.32];
  P.with((u, v) => [x + u * s, y + v * s, s], () => {
    const w = (pts, o = {}) => P.fill(pts, { col: stone, col2: deep, grad: [-70, 0, 120, 0], hard: 0.92, ink: INK, inkW: 3, rim, rimW: 6, rimDir: [-0.9, -0.3], tex: 0.45, ...o });
    // the tower
    w(rect(-262, -250, 62, 258), { grad: [-245, 0, -215, 0] });
    w([[-272, -250, 1], [-268, -268], [-231, -316, 1], [-194, -268], [-190, -250, 1]], { col: GOLD.dark, col2: GOLD.deep });
    P.line([[-231, -316], [-231, -346]], [5, 2], GOLD.base); glint(P, -231, -350, 12, 0.8);
    for (const v of [-250, -168, -90]) w(rect(-270, v, 78, 12));
    for (const v of [-190, -112, -30]) arch(P, -231, v, 10, 30, lamp);
    // the drum
    w(rect(-160, -128, 320, 136));
    for (let i = 0; i < 6; i++) { const u = -132 + i * 53; arch(P, u, -20, 17, 66, "#04130c", { rim, rimW: 3 }); arch(P, u, -24, 11, 54, i === 3 ? "#06180f" : lamp); P.line([[u, -82], [u, -26]], [2.4, 2.4], INK); P.line([[u - 11, -52], [u + 11, -52]], [2.4, 2.4], INK); }
    w(rect(-176, -146, 352, 22)); w(rect(-182, 0, 364, 16));
    P.line([[-172, -135], [0, -135], [172, -135]], [4, 4, 4], GOLD.base);
    for (let i = 0; i < 24; i++) P.fill(rect(-166 + i * 14, -123, 6, 8), { col: deep });
    // the dome
    const dome = [[-138, -146, 1], [-136, -190], [-108, -250], [-56, -290], [0, -302], [56, -290], [108, -250], [136, -190], [138, -146, 1]];
    w(dome, { col: mixc("#14553b", "#b45a48", k), grad: [-90, -250, 130, -180], rimW: 10 });
    for (const u of [-100, -55, 55, 100]) P.line([[u * 1.34, -148], [u * 1.05, -232], [u * 0.25, -298]], [3.4, 2.6, 0], GOLD.dark, { clip: dome });
    P.fill([[4, -146, 1], [10, -232], [30, -296], [66, -300], [52, -232], [50, -146, 1]], { clip: dome, col: "#020a06", ink: GOLD.base, inkW: 4 });
    const lean = 2 * Math.sin(t * 0.7);
    for (const [a, b, r, col] of [[0, 1, 30, GOLD.dark], [0.62, 0.86, 40, GOLD.base], [0.95, 1.06, 46, GOLD.dark]]) {
      const at = (u) => [28 + 142 * u, -214 - (132 + lean) * u];
      P.fill(limb([[...at(a), r], [...at((a + b) / 2), r], [...at(b), r]]), { col, col2: GOLD.deep, grad: [28, -214, 70, -180], ink: INK, inkW: 2.6, rim, rimW: 5, rimDir: [-0.6, -0.8] });
    }
    P.fill(ell(176, -352, 13, 22, 0.82), { col: [0.6, 1.8, 1.1], ink: INK, inkW: 3 });
    P.line([[0, -302], [0, -332]], [7, 3], GOLD.base); P.fill(ell(0, -338, 9, 9), { col: GOLD.lit, ink: INK, inkW: 2 });
    // the steps
    for (let i = 0; i < 4; i++) w(rect(-196 - 26 * i, 16 + 14 * i, 392 + 52 * i, 14), { grad: [-200, 0, 220, 0], rimW: 4 });
  });
}

// the brass armillary that stands by the keeper's seat: rings turning inside rings, on a stepped foot
function armillary(P, { x, y, s = 1, t = 0 }) {
  P.with((u, v) => [x + u * s, y + v * s, s], () => {
    const o = { ink: INK, inkW: 3, rim: "#ffe09a", rimW: 5, rimDir: [-0.8, -0.6], col: GOLD.dark, col2: GOLD.deep };
    for (const [w, v, h] of [[120, 250, 30], [84, 222, 30], [22, 150, 74], [52, 136, 16]]) P.fill(rect(-w / 2, v, w, h), { ...o, grad: [-w / 3, v, w / 2, v], hard: 0.9 });
    for (const [rx, ry, a, w] of [[150, 150, 0, 15], [150, 52, -0.45 + 0.1 * Math.sin(t), 11], [62, 148, 0.4 + 0.25 * Math.sin(t * 0.7), 10], [118, 112, 1.1, 7]]) {
      const c = ell(0, -14, rx, ry, a, 48), q = [...c, c[0]];
      P.line(q, [w + 6, w + 6], INK); P.line(q, [w, w], GOLD.dark); P.line(q.slice(24, 44), [0, w * 0.45, 0], GOLD.lit);
    }
    P.line([[-70, 130], [70, -158]], [9, 9], INK); P.line([[-70, 130], [70, -158]], [5, 5], GOLD.base);
    P.fill(ell(0, -14, 30, 30, 0, 24), { col: GEM.base, col2: GEM.dark, grad: [-8, -22, 14, 8], hard: 0.6, ink: INK, inkW: 3 });
    glint(P, -10, -26, 16, 0.9);
  });
}

// ---- a flipper's track on 24s: keys [time, x, y, ang] in the head's coordinates
function track(keys, t) {
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], u = a === b ? 0 : smooth(a[0], b[0], t);
  return [mix(a[1], b[1], u), mix(a[2], b[2], u), mix(a[3], b[3], u), 1];
}
const swing = (keys, t) => { const d = twos(t, 24); return { arm: "free", hand: track(keys, d) }; };
// dust and a ring running out along the sand from where something heavy lands
function quake(P, age, x, y, r) {
  if (age < 0 || age > 0.6) return;
  const u = outCubic(age / 0.6), fade = 1 - age / 0.6;
  for (const k of [1, 0.66]) P.line(ell(x, y, r * u * k, r * u * k * 0.17, 0, 40).slice(1, 20), Array.from({ length: 19 }, (_, i) => 16 * fade * Math.sin((Math.PI * i) / 18)), [1.6, 1.25, 0.5], { wob: 0.5 });
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, h = hash(i + r), X = x + r * u * Math.cos(a) * (0.8 + 0.3 * h), Y = y + r * u * 0.17 * Math.sin(a) - 50 * h * u; P.fill(ell(X, Y, (16 + 30 * h) * (0.4 + u), (10 + 16 * h) * (0.4 + u), 0, 10), { col: "#c9a860", a1: 0.5 * fade, soft: 6, wob: 0 }); }
}

// ---- the pup as gold: its own outline, flippers and sleeping face, swelling (s) about where it lies -----------------------------
function pupGold(P, s, a1, folds = 0) {
  if (a1 <= 0) return;
  P.with((x, y) => [PUP[0] + (x - 645) * s, PUP[1] + (y - 478) * s, s], () => {
    const ink = "#3c1f03", line = (p, w) => P.line(p, [0, w, 0], ink, { a1, wob: 0.3 });
    P.fill(H.PUPSIL, { col: [1.25, 0.95, 0.34], col2: [0.66, 0.38, 0.07], grad: [630, 430, 670, 530], hard: 0.7, ink, inkW: 3, shade: [0.42, 0.22, 0.03], shadeW: 16, rim: [1.7, 1.45, 0.75], rimW: 5, rimDir: [-0.6, -0.8], a1, wob: 0.4 });
    line([[626, 464], [633, 469], [640, 464]], 3.4); line([[655, 464], [662, 469], [669, 464]], 3.4);
    line([[638, 479], [643, 485], [648, 480], [653, 485], [658, 479]], 2.8);
    P.fill(ell(648, 475, 4, 3), { col: ink, a1, wob: 0 });
    line([[612, 484], [622, 500], [640, 508]], 3); line([[680, 494], [668, 502], [658, 510]], 3);
    for (const [i, q] of [[[612, 456], [640, 446], [682, 456]], [[616, 446], [650, 432], [678, 444]], [[624, 454], [652, 428], [668, 430]], [[646, 440], [644, 416], [660, 400]]].entries()) {
      const u = Math.min(1, folds * 4 - i);
      if (u > 0) line([q[0], [mix(q[0][0], q[1][0], u), mix(q[0][1], q[1][1], u)], [mix(q[0][0], q[2][0], u), mix(q[0][1], q[2][1], u)]], 5);
    }
  });
}
// a shock: four broken brush strokes, ragged and tapered, gone in three frames
function shock(P, age, x, y, r, { ry = r, w = 12, seed = 0 } = {}) {
  if (age < 0 || age >= 0.124) return;
  const u = age / 0.124, k = 0.55 + 0.45 * outCubic(u);
  for (let i = 0; i < 4; i++) {
    const a0 = seed + i * 1.57 + 0.9 * hash(i + seed), span = (0.3 + 0.35 * hash(i + seed + 5)) * (1 - 0.5 * u), out = k * (0.86 + 0.28 * hash(i * 3 + seed));
    const at = (j, grow) => [x + r * (out + grow) * Math.cos(a0 + (span * j) / 4), y + ry * (out + grow) * Math.sin(a0 + (span * j) / 4)];
    P.line([0, 1, 2, 3, 4].map((j) => at(j, 0.012 * j)), [0, w * 0.6 * (1 - u), w * 1.6 * (1 - u), w * 0.8 * (1 - u), 0], [2.4, 1.9, 0.7], { wob: 0.6 });
    P.line([1, 2, 3].map((j) => at(j, 0.07)), [0, w * 0.45 * (1 - u), 0], [2.4, 1.9, 0.7], { wob: 0.6 });
  }
}
// what HOARD casts on the sand it does not sit on
const shadow = (P, x, y, w) => P.fill(ell(x, y, w, w * 0.16, 0, 24), { col: "#000302", a1: 0.7, soft: 10, wob: 0 });
// a ring of keys wheeling round a point; back says which half to draw
function wheel(P, t, x, y, rx, ry, n, len, back, glow = 0.8) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + t * 4.4, d = Math.sin(a);
    if ((d < 0) !== back) continue;
    key(P, { x: x + rx * Math.cos(a), y: y + ry * d, len: len * (1 + 0.3 * d), ang: 0.35 * Math.cos(a), kind: i, glow, flat: 0.45 + 0.55 * Math.abs(Math.sin(a * 2 + i)) });
  }
}
// a few motes of gold rising
function motes(P, t, n = 40, k = 1) {
  for (let i = 0; i < n; i++) {
    const x = 1280 * hash(i + 1) + 14 * Math.sin(t * 2 + i), y = 740 - ((t * (30 + 80 * hash(i + 2)) + 800 * hash(i + 3)) % 780), r = (1.4 + 3 * hash(i + 4) ** 2) * k;
    P.fill(ell(x, y, r, r * 1.5, 0.3, 8), { col: [2, 1.55, 0.5], a1: 0.85, wob: 0 });
  }
}

// ---- a drawer close to the lens: the same drawer with its inlay, brackets and keyhole on the front
function rich(P, o) {
  const w = o.w;
  drawer(P, o, (q, at) => {
    q([[-39, -24], [39, -24], [39, 22], [-39, 22]], { col: "#0c5236", col2: "#052a1c", grad: [...at(-20, -10), ...at(20, 16)], hard: 0.9, inkW: w / 130, rim: "#35c386", rimW: w / 70, rimDir: [-0.5, -0.86] });
    for (const m of [-1, 1]) {
      for (const n of [-1, 1]) q([[m * 46, n * 28], [m * 27, n * 28], [m * 31, n * 23], [m * 39, n * 23], [m * 39, n * 15], [m * 44, n * 10]], { col: GOLD.lit, inkW: w / 200 });
      P.line([[m * 8, 0], [m * 18, -10], [m * 29, -9], [m * 31, -1], [m * 25, 3], [m * 21, -2]].map(([u, v]) => at(u, v)), [1.2, 0.9, 0], GOLD.base);
      P.line([[m * 8, 2], [m * 17, 11], [m * 29, 10], [m * 30, 5]].map(([u, v]) => at(u, v)), [1.1, 0.8, 0], GOLD.base);
    }
    P.fill(ell(...at(0, 0), 11, 14), { col: GOLD.base, col2: GOLD.deep, grad: [...at(-4, -6), ...at(5, 9)], hard: 0.8, ink: INK, inkW: w / 150, rim: GOLD.hi, rimW: w / 90, rimDir: [-0.6, -0.8] });
    q([[-2.5, -1], [-4, 9], [4, 9], [2.5, -1]], { col: INK, inkW: 0, wob: 0 });
    P.fill(ell(...at(0, -3.5), 4.4, 4.4), { col: INK, wob: 0 });
  });
}

// ---- the volley: one cone of keys out of HOARD's flipper, down and to the right. The further along, the nearer the lens;
// above the cone the sky is left empty
const SRC = [452, 312];
function volley(P, a) {
  const path = (i, speed, lo, hi) => {
    const u = (hash(i) + a * speed * (0.85 + 0.3 * hash(i + 5))) % 1, an = mix(lo, hi, hash(i + 11)), d = 30 + 1100 * u ** 1.15;
    return { u, x: SRC[0] + d * Math.cos(an), y: SRC[1] + d * Math.sin(an), ang: an - Math.PI / 2, ux: Math.cos(an), uy: Math.sin(an) };
  };
  P.fill([[...SRC, 1], [1500, 300], [1500, 900]], { col: [0.5, 0.34, 0.07], add: 1, soft: 90, a1: 0.45, wob: 0 });
  // far: small flat shapes, dark
  for (let i = 0; i < 150; i++) {
    const p = path(i, 1.1, 0.03, 0.62), l = 6 + 20 * p.u, at = (u, v) => [p.x + p.ux * u - p.uy * v, p.y + p.uy * u + p.ux * v, 1], col = i % 3 ? "#5c4415" : "#806020", k = l / 18;
    P.fill([at(-3 * k, -2 * k), at(l, -2 * k), at(l, 9 * k), at(l - 4 * k, 9 * k), at(l - 4 * k, 3 * k), at(l - 7 * k, 3 * k), at(l - 7 * k, 7 * k), at(l - 11 * k, 7 * k), at(l - 11 * k, 2 * k), at(-3 * k, 2 * k)], { col, wob: 0, step: 40 });
    P.fill(ell(p.x - p.ux * 8 * k, p.y - p.uy * 8 * k, 7 * k, 7 * k, 0, 8), { col, cut: ell(p.x - p.ux * 8 * k, p.y - p.uy * 8 * k, 3 * k, 3 * k, 0, 6), wob: 0, step: 40 });
  }
  for (let i = 0; i < 46; i++) { const p = path(i + 300, 1.5, 0.06, 0.6); key(P, { x: p.x, y: p.y, len: 26 + 100 * p.u, ang: p.ang, kind: i, ink: 1.6 }); }
  for (let i = 0; i < 16; i++) {
    const h = hash(i + 71), g = (a * 2.6 + h) % 1, x = 700 + 560 * hash(i + 72), y = 604 + 40 * hash(i + 73);
    burst(P, g * 0.6, x, y, 5, 90, [2.2, 1.7, 0.6], i * 13);
    if (g < 0.35) glint(P, x, y, 22 * (1 - g / 0.35) + 4, 1);
  }
  // near: a handful, huge, trailing
  for (let i = 0; i < 7; i++) {
    const p = path(i + 500, 1.3, 0.2, 0.52), len = 90 + 330 * p.u ** 1.2;
    P.line([[p.x - p.ux * len * 2, p.y - p.uy * len * 2], [p.x, p.y]], [0, len * 0.09], [1.3, 0.95, 0.3], { add: 0.7, soft: 14, a1: 0.28, wob: 0 });
    key(P, { x: p.x, y: p.y, len, ang: p.ang, kind: i, glow: 0.25 });
  }
  glint(P, ...SRC, 46, 1.2);
}

// the sky's own cabinet, laid on the same arcs as the dome in SKY_BODY so the leaves are the drawers that were already there:
// larger the higher they hang, with a star wherever one is missing. Only what falls between x0 and x1
function cabinet(P, x0, x1) {
  const at = (gx, gy) => { const a = gx / 11, R = Math.exp(gy / 9); return [Math.min(x1, Math.max(x0, 640 + R * Math.sin(a))), 940 - R * Math.cos(a), 1]; };
  for (let iy = 52; iy <= 65; iy++) {
    const off = (iy % 2) * 0.5;
    P.line(Array.from({ length: 29 }, (_, i) => at(i - 14, iy).slice(0, 2)), Array(29).fill(2.6), "#5a3c0c", { wob: 0, step: 24 });
    for (let ix = -14; ix <= 14; ix++) {
      const u = ix + 0.5 - off, v = iy + 0.5, [mx, my] = at(u, v), R = Math.exp(v / 9);
      if (mx <= x0 || mx >= x1 || my < Y0 - 40 || my > Y1 - 10) continue;
      const h = hash(ix * 37 + iy * 11);
      if (h < 0.18) { P.fill(ell(mx, my, 1.6 + 14 * h, 1.6 + 14 * h, 0, 8), { col: [1.4, 1.15, 0.6], wob: 0 }); continue; }
      const q = (w, d, dy, o) => P.fill([at(u - w, v + d + dy), at(u, v + d + dy), at(u + w, v + d + dy), at(u + w, v - d + dy), at(u, v - d + dy), at(u - w, v - d + dy)], { ink: INK, inkW: 2, wob: 0, step: 24, ...o });
      const used = h > 0.72;
      q(0.35, 0.3, -0.03, { col: "#021009" });
      q(0.3, 0.23, 0.04, { col: used ? GOLD.base : "#105c3c", col2: used ? GOLD.deep : "#052c1c", grad: [0, my - 0.03 * R, 0, my + 0.03 * R], hard: 0.85, ink: used ? INK : "#9a7420", rim: GOLD.lit, rimW: 2.4, rimDir: [-0.5, -0.86] });
      const k = R * 0.008;
      P.fill(ell(mx, my, k, k, 0, 9), { col: used ? INK : GOLD.base, ink: INK, inkW: 1.4, wob: 0 });
    }
  }
}

// ---- the door the sky is: the whole cabinet in two leaves, hinged off both edges of the frame, meeting at cx. g 0 shut .. 1
// swung away into the dawn. Everything on a leaf is drawn flat and shut, then carried round with it
const HINGE = [-200, 1500], Y0 = -290, Y1 = 615, SWING = 1.05; // wider and taller than the widest lens on them
function leaves(P, g, cx = 640, boss = null) {
  const th = g * SWING, far = Math.sin(th) / Math.sin(SWING);
  for (const [i, hx] of HINGE.entries()) {
    const m = i ? 1 : -1, W = Math.abs(cx - hx), fx = hx - m * W * Math.cos(th), top = mix(Y0, 30, far), low = mix(Y1, 505, far);
    // u from hinge to free edge, v from top to bottom
    const at = (u, v) => [mix(hx, fx, u), mix(mix(Y0, top, u), mix(Y1, low, u), v)];
    const onLeaf = (x, y) => at(Math.abs(x - hx) / W, (y - Y0) / (Y1 - Y0));
    P.with(onLeaf, () => {
      const box = (x0, x1, y0, y1) => sharp([[hx - m * x0, y0], [hx - m * x1, y0], [hx - m * x1, y1], [hx - m * x0, y1]]);
      P.fill(box(0, W, Y0, Y1), { col: "#020d08", col2: "#0a3524", grad: [0, 0, 0, Y1], hard: 0.1, ink: INK, inkW: 4, tex: 0.3 });
      cabinet(P, i ? cx : hx, i ? hx : cx);
      P.fill(box(W - 16, W, Y0, Y1), { col: GOLD.base, col2: GOLD.deep, grad: [cx - 16, 0, cx + 16, 0], ink: INK, inkW: 2.6 });
      // the leaf turns from the dawn as it swings
      if (g > 0) P.fill(box(0, W, Y0, Y1), { col: "#010a06", a1: 0.4 * Math.sin(th), wob: 0 });
    });
    // half of the great keyhole plate rides each leaf
    if (boss !== null) P.with((x, y) => onLeaf(m < 0 ? Math.min(x, cx) : Math.max(x, cx), y), () => plate(P, boss, 1));
    // the thickness of the free edge
    const t = 6 + 52 * Math.sin(th), [ax, ay] = at(1, 0), [bx, by] = at(1, 1), ex = fx - m * t;
    if (g > 0.01) {
      P.fill(sharp([[ax, ay], [ex, ay + t * 0.45], [ex, by - t * 0.45], [bx, by]]), { col: GOLD.dark, col2: "#241503", grad: [ax, 0, ex, 0], hard: 0.7, ink: INK, inkW: 3.4 });
      for (let k = 1; k < 7; k++) { const y = mix(ay, by, k / 7); P.line([[fx, y], [ex, y + (k - 3.5) * -t * 0.12]], [3, 3], INK); }
      P.line([[ex, ay + t * 0.45], [ex, by - t * 0.45]], [7, 7], [2.2, 1.6, 0.6], { wob: 0 });
    }
  }
}
// dawn thrown across the sand from between the two free edges: a broad soft wedge and a hard one inside it
function spill(P, g, cx) {
  const c = Math.cos(g * SWING), l = HINGE[0] + (cx - HINGE[0]) * c - 8, r = HINGE[1] - (HINGE[1] - cx) * c + 8, k = Math.min(1, g * 2.5);
  const wedge = (grow, o) => P.fill(sharp([[l, 592], [r, 592], [r + grow, 860], [l - grow, 860]]), { col: [0.95, 0.55, 0.16], add: 1, wob: 0, ...o });
  wedge(520, { soft: 30, a1: 0.45 * k });
  wedge(230, { soft: 3, a1: 0.4 * k });
}

// the gold that finds the pup when the light goes out of the world
function pool(P, a1) {
  if (a1 <= 0) return;
  P.fill(ell(PUP[0], PUP[1] + 40, 150, 56), { col: [0.75, 0.55, 0.14], add: 1, soft: 34, a1, wob: 0 });
  P.fill(ell(PUP[0], PUP[1], 70, 66), { col: [0.42, 0.33, 0.1], add: 1, soft: 56, a1, wob: 0 });
}

// ---- the sky's keyhole: a great gilt plate the bit goes into. spin turns its toothed ring a notch with every click
const KEYWAY = [[770, 434], [838, 446], [884, 492], [896, 560], [900, 628, 1], [722, 628, 1], [730, 560], [702, 506], [712, 462]];
const wheelOf = (y, r0, r1, n, a) => Array.from({ length: n * 4 }, (_, i) => { const b = (i / (n * 4)) * 6.283 + a, r = i % 4 < 2 ? r1 : r0; return [770 + r * Math.cos(b), y + r * Math.sin(b), 1]; });
function keyhole(P, y, spin, seam) {
  P.fill(ell(770, y, 230, 230), { col: [0.9, 0.62, 0.16], add: 1, soft: 90, a1: 0.35 + 0.4 * seam, wob: 0 });
  P.fill(wheelOf(y, 172, 196, 20, spin * 0.5), { col: GOLD.dark, col2: GOLD.deep, grad: [640, y - 150, 900, y + 150], ink: INK, inkW: 4, rim: GOLD.lit, rimW: 6, rimDir: [-0.7, -0.7] });
  P.fill(ell(770, y, 165, 165, 0, 48), { col: GOLD.base, col2: GOLD.dark, grad: [700, y - 90, 860, y + 120], hard: 0.85, ink: INK, inkW: 4, rim: GOLD.hi, rimW: 8, rimDir: [-0.6, -0.8] });
  P.fill(ell(770, y, 138, 138, 0, 48), { col: "#0e5c3d", col2: "#04291a", grad: [720, y - 90, 840, y + 100], hard: 0.8, ink: INK, inkW: 4 });
  for (let i = 0; i < 12; i++) { const b = (i / 12) * 6.283 + spin * 0.5; P.fill(ell(770 + 151 * Math.cos(b), y + 151 * Math.sin(b), 7, 7, 0, 8), { col: GEM.base, ink: INK, inkW: 2, wob: 0 }); }
  P.fill(KEYWAY, { col: "#010503", ink: GOLD.lit, inkW: 6 });
  P.line([[718, 468], [774, 442], [836, 454]], [0, 6, 0], [2.2, 1.8, 0.8], { wob: 0 });
}
// the plate as big as the key that goes into it, standing in the sand
const PLATE_K = 1.5, BOSS = [770, 503];
const big = (P, draw) => P.with((x, y) => [770 + (x - 770) * PLATE_K, 628 + (y - 628) * PLATE_K, PLATE_K], draw);
const plate = (P, spin, seam) => big(P, () => keyhole(P, 545, spin, seam));
// the plate's foot, drawn over the key so its tip is inside: the ring and face again below the keyway, and the slot's shadow
function lip(P, y) {
  const cap = (r) => { const a0 = Math.asin((628 - y) / r); return Array.from({ length: 17 }, (_, i) => { const a = a0 + ((Math.PI - 2 * a0) * i) / 16; return [770 + r * Math.cos(a), y + r * Math.sin(a), i % 16 ? 0 : 1]; }); };
  P.fill(cap(165), { col: GOLD.base, col2: GOLD.dark, grad: [700, y - 90, 860, y + 120], hard: 0.85, ink: INK, inkW: 4, rim: GOLD.hi, rimW: 8, rimDir: [-0.6, -0.8] });
  P.fill(cap(138), { col: "#0e5c3d", col2: "#04291a", grad: [720, y - 90, 840, y + 100], hard: 0.8, ink: INK, inkW: 4 });
}
// ---- the eleven locks on one arc of the sand, filled from the far ends inward; the eleventh is the near one in the middle
const BED = [0, 10, 1, 9, 2, 8, 3, 7, 4, 6, 5].map((j) => { const u = (j - 5) / 5; return [640 + (j - 5) * 114, 618 - 268 * u * u, 124 - 40 * u * u, j < 5 ? -1 : 1]; });
const AIM = 0.6; // the lean of a seated key: its bow stands clear of the shackle
function spot(i) {
  const [x, y, s, side] = BED[i];
  return { x, y, s, side, hole: [x, y + s * 0.14] };
}
// where key i is at time t: falling to the keyhole, sliding in up to sink, then a quarter turn
function seat(i, t) {
  const { x, y, s, side, hole } = spot(i), age = t - LOCKS_AT[i], fall = ramp(-0.22, 0, age), len = s * 1.65, sink = mix(103, 46, outCubic(ramp(0, 0.09, age)));
  const dir = [-side * Math.sin(AIM), Math.cos(AIM)], rest = [hole[0] - dir[0] * len * (sink / 100), hole[1] - dir[1] * len * (sink / 100)];
  const u = inCubic(fall), from = [i === 10 ? 660 : x + 160 * Math.sin(i * 2.1) + 80, -180], at = [mix(from[0], rest[0], u), mix(from[1], rest[1], u)];
  return { x, y, s, age, fall, len, sink, from, at, ang: mix(-Math.atan2(rest[0] - from[0], rest[1] - from[1]), side * AIM, smooth(0.5, 1, fall)), turn: outCubic(ramp(0.1, 0.22, age)) };
}
function ring(P, t) {
  for (let i = 0; i < 11; i++) {
    const { x, y, s, age, fall, len, sink, from, at, ang, turn } = seat(i, t), lit = age > 0, open = outBack(ramp(0.08, 0.24, age));
    P.fill(ell(x, y + s * 0.55, s * 0.62, s * 0.13), { col: "#000302", a1: 0.85, soft: 6 });
    if (lit) P.fill(ell(x, y + s * 0.55, s * 0.7, s * 0.17), { col: [0.35, 0.26, 0.06], add: 1, soft: 10, a1: 0.6, wob: 0 });
    if (lit) P.line([[x, y + s * 0.3], [x, y - 300], [x, -40]], [s * 0.5, s * 0.26, s * 0.1], [1.5, 1.1, 0.35], { add: 1, soft: s * 0.25, a1: 0.26 * Math.exp(-age * 2.6) + 0.03, wob: 0 });
    lock(P, { x, y, s, open, glow: lit ? 0.8 : 0.1 });
    if (lit) P.fill(ell(x, y + s * 0.15, s * 0.1, s * 0.15), { col: "#030a06", ink: GOLD.lit, inkW: 2.4, wob: 0 });
    if (fall > 0) {
      if (age < 0) P.line([from, at], [0, s * 0.16], [2.2, 1.7, 0.6], { add: 0.6, soft: 5, wob: 0 });
      key(P, { x: at[0], y: at[1], len, ang, sink: age > 0 ? sink : 103, kind: i, glow: age < 0 ? 1.1 : 0.35, flat: 1 - 0.45 * turn, ink: 2.6 });
    }
    shock(P, age, x, y + 6, s * 1.15, { ry: s * 0.6, w: 10, seed: i });
    if (lit && age < 0.3) glint(P, x, y + 8, s * 0.55 * (1 - age / 0.3) + 4, 1.2);
    burst(P, age, x, y, i === 10 ? 40 : 10, i === 10 ? 560 : 220, [2.2, 1.7, 0.6], i * 17);
  }
}
// a flipper for each side of the arc, a fling for every lock; then both go up, and come down on the eleventh
const COCKED = [400, 500, -0.35]; // out and below the cheek: a flipper never crosses the eyes
const [JABS_L, JABS_R] = [-1, 1].map((side) => [
  [10.2, 430, 520, -0.6],
  ...LOCKS_AT.slice(0, 10).filter((_, i) => BED[i][3] === side).flatMap((v) => [[v - 0.1, ...COCKED], [v, 160, 570, -2.1], [v + 0.05, 200, 610, -2.2]]),
  [11.42, 250, 640, -2.0], [11.47, 200, 440, -1.0], [11.55, 230, 150, -0.3], [11.6, 210, 110, -0.45], [11.67, 420, 660, -2.6], [11.78, 400, 690, -2.7], [12.15, 280, 600, -2.0], [12.5, 270, 590, -1.9],
]);
const LOCK_ACT = { snap: 5, keys: [[10.2, 0, 0, 0], ...LOCKS_AT.slice(0, 10).map((v, i) => [v - 0.05, 0.085 * BED[i][3], 0.03, 0.025 * BED[i][3]]), [11.4, 0, 0.1, 0], [11.52, 0, -0.07, 0], [11.64, 0, 0.13, 0], [11.95, -0.05, 0.02, -0.02]] };
// the one smear drawing of a throw: just before its lock turns
const throwing = (side, keys, t) => {
  const d = twos(t, 24), hit = LOCKS_AT.slice(0, 10).some((v, i) => BED[i][3] === side && d <= v - 0.05 && d > v - 0.05 - 1 / 24);
  return hit ? { from: COCKED, hand: COCKED.map((v, i) => mix(v, [160, 570, -2.1][i], 0.6)) } : { hand: swing(keys, t).hand };
};
const conduct = (t) => { const r = throwing(1, JABS_R, t); return { arm: "free", ...throwing(-1, JABS_L, t), hand2: r.hand, from2: r.from, act: LOCK_ACT }; };

// the impact frame: everything a solid black shape of its own on gold
function bare(F, t, at, cam) {
  F.cels((P) => {
    P.fill(rect(-100, -100, 1480, 920), { col: INK, wob: 0 });
    // cracks run out of the eleventh lock, each forking once
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283 + 0.35 * hash(i), at = (r, j) => { const b = a + 0.22 * (hash(i * 7 + j) - 0.5); return [640 + r * Math.cos(b), 618 + r * Math.sin(b), 1]; };
      P.line([at(60, 0), at(210, 1), at(380, 2), at(620, 3), at(1000, 4)], [26, 17, 11, 6, 0], "#fff4d0", { wob: 0 });
      P.line([at(380, 2), at(470, 5), at(640, 6)], [9, 5, 0], "#fff4d0", { wob: 0 });
    }
  }, cam);
  F.cels((P) => {
    H.figure(H.tinted(P, () => "#ffe6a0"), { t: twos(t), ...at, seat: true, expression: "power", ...conduct(t), dy: -34, roll: 0.1, wind: 1.6 });
    const f = H.place({ ...at, y: at.y + Math.sin(twos(t) * 1.3) * 16 * (at.h / H.FIGURE.h) }), k = at.h / H.FIGURE.h;
    for (const [u, v] of [[580, 201], [727, 216]]) P.fill(ell(...f(u, v).slice(0, 2), 40 * k, 15 * k, 0.1), { col: INK, wob: 0 });
  }, cam);
  F.cels((P) => {
    const gold = "#ffe6a0", solid = { col: gold, wob: 0 };
    for (let i = 0; i < 11; i++) {
      const { x, y, s, len, sink, ang, turn, at: k } = seat(i, t), u = s / 100;
      P.line([[x - 21 * u, y + 4 * u], [x - 22 * u, y - 40 * u], [x, y - 56 * u], [x + 22 * u, y - 40 * u], [x + 21 * u, y - 8 * u]], [12 * u, 12 * u], gold);
      P.fill(sharp([[x - 38 * u, y - 10 * u], [x + 38 * u, y - 10 * u], [x + 36 * u, y + 30 * u], [x, y + 56 * u], [x - 36 * u, y + 30 * u]]), solid);
      const n = [-Math.sin(ang), Math.cos(ang)], tip = [k[0] + n[0] * len * (sink / 100), k[1] + n[1] * len * (sink / 100)], bow = ell(k[0], k[1], len * 0.19 * (1 - 0.45 * turn), len * 0.19, ang);
      P.line([k, tip], [len * 0.1, len * 0.1], gold);
      P.fill(bow, { col: gold, cut: ell(k[0], k[1], len * 0.08 * (1 - 0.45 * turn), len * 0.08, ang), wob: 0 });
      P.fill(ell(x, y + s * 0.14, s * 0.09, s * 0.12), { col: INK, wob: 0 });
    }
  }, cam);
}

// ---- the snapping flipper, very close: sleeve, cuff, hand. 5.2..5.32 the digits squeeze, then one smear, then it has gone off
function closeHand(P, t, neg) {
  const x = 596, y = 446, snapped = t >= SNAP, smearing = t >= 5.29 - 1e-6 && !snapped, press = smooth(4.9, 5.26, t);
  // the sleeve runs from the wrist, under at the elbow and up to her shoulder; the negative card keeps only its stub
  const slv = limb(neg ? [[x + 4, y + 40, 176], [x + 90, y + 190, 190], [x + 200, y + 340, 200]] : [[x + 4, y + 40, 176], [x + 130, y + 104, 146], [x + 270, y + 88, 126], [x + 374, y + 24, 108]]);
  P.fill(slv, { col: "#12704a", col2: "#052e1d", grad: [x - 40, y, x + 240, y + 250], hard: 0.6, jag: 20, ink: INK, inkW: 5, tex: 0.3, shade: "#021a10", shadeW: 40, rim: "#ffcf66", rimW: 11, rimDir: [0.85, -0.52] });
  if (!neg) P.line([[x + 60, y + 96], [x + 170, y + 130], [x + 270, y + 80]], [0, 12, 0], "#021a10", { clip: slv });
  for (let i = 0; i < 3; i++) key(P, { x: x + 84 + 52 * i, y: y + 166 + 6 * i - 8 * i * i, len: 46, ang: 0.3 - 0.3 * i, kind: i, ink: 1.6 });
  hand(P, { pose: snapped ? "snap" : "ready", press, smear: smearing ? 1 : 0, spark: snapped && !neg, x, y, s: 1.22, ang: -0.04 + (snapped ? 0.07 : 0.02 * press * Math.sin(t * 75) - 0.07 * press), glow: neg ? 0 : snapped ? 1.5 : 0.8 });
  const band = [[x - 94, y + 56], [x, y + 44], [x + 108, y + 24]];
  P.line(band, [52, 56, 52], INK); P.line(band, [42, 46, 42], GOLD.base);
  P.line(band.map(([u, v]) => [u - 3, v - 12]), [2, 7, 2], GOLD.hi); P.line(band.map(([u, v]) => [u + 2, v + 13]), [2, 9, 2], GOLD.deep);
  for (const [u, v] of [[-52, 51], [4, 44], [62, 33]]) P.fill(ell(x + u, y + v, 11, 12), { col: GEM.base, col2: GEM.dark, grad: [x + u, y + v - 8, x + u, y + v + 10], ink: INK, inkW: 2.6 });
}

// the lens on the tower key: on the plate as it lands, up to the bow once, then back to hold the whole of it
function keyCam(t) {
  const up = smooth(12.86, 13.12, t), wide = smooth(13.2, 13.44, t), push = smooth(13.5, 13.95, t);
  const at = (p, q, w) => mix(mix(p, q, up), w, wide);
  return { x: at(650, 720, 660), y: at(250, -250, 215), zoom: at(1.05, 0.95, 0.72) + 0.05 * push };
}

const DRAWERS = [[1170, 96, 132], [1010, 250, 74], [1196, 388, 92], [740, 66, 82], [520, 150, 118], [270, 74, 150], [84, 236, 104], [170, 380, 66], [580, 330, 46], [700, 236, 40], [390, 270, 54], [906, 110, 62]];
// the drawers answer the flipper: the low ones first, then on up the sky as it rises
const drawers = (P, t) => DRAWERS.forEach(([x, y, w], i) => { const t0 = 6.2 + 0.75 * (1 - (y - 40) / 350) + 0.12 * Math.abs(x - 900) / 900; drawer(P, { x, y: y + 3 * Math.sin(t * 2 + i), w, open: outBack(ramp(t0, t0 + 0.28, t)) * (0.6 + 0.4 * hash(i + 2)), kind: i }); });
// wrist poses [time, x, y, ang]. SWEEP: out of the snap, across the belly, round and up. FLING: cocked over the shoulder, thrown
const SWEEP = [[6.0, 372, 420, -0.1], [6.14, 610, 600, 1.2], [6.24, 600, 640, 1.1], [6.36, 360, 680, -2.0], [6.46, 170, 520, -1.4], [6.58, 160, 300, -0.8], [6.74, 270, 170, -0.15], [6.95, 330, 180, 0.15], [7.2, 290, 200, -0.1]];
const FLING = [[7.2, 290, 200, -0.1], [7.36, 580, 590, 1.3], [7.5, 650, 600, 1.55], [7.58, 330, 360, -0.3], [7.65, 190, 430, -1.4], [7.74, 180, 600, -2.3], [7.95, 250, 570, -1.8], [8.2, 240, 550, -1.6]];
const THROW = [[8.65, 520, 560, 1.0], [8.76, 650, 590, 1.55], [8.82, 360, 350, -0.3], [8.88, 190, 420, -1.45], [8.96, 180, 500, -1.75], [9.3, 230, 480, -1.4]];

// the master key: hung over the keyhole, then driven home. Whatever is below the mouth of the keyway is inside it
const CUT = 522, keyY = (t) => (t < 13.24 ? mix(-1500, -430, outCubic(ramp(12.5, 12.86, t))) : mix(-430, -30, inCubic(ramp(13.24, 13.38, t))));
const sunk = (P, o, draw = greatKey) => P.with((x, y) => [x, Math.min(y, CUT)], () => draw(P, { x: 770, h: 720, ...o }));
const mouth = (P) => { const arc = ell(770, CUT, 74, 17, 0, 40).slice(0, 21); P.line(arc, [13, 13], "#04100a"); P.line(arc, [7, 7], GOLD.lit, { wob: 0 }); };
const TURN = [[12.5, 520, 520, -0.6], [12.9, 290, 370, -0.7], [13.1, 320, 350, -0.6], [13.23, 620, 560, 1.2], [13.3, 420, 330, -0.2], [13.37, 200, 450, -1.55], [13.45, 420, 400, -0.4], [13.53, 240, 610, -2.3], [13.68, 430, 340, -0.1], [13.77, 220, 640, -2.5], [14.0, 250, 620, -2.4]];

const BLOWN = [[14.08, 250, 620, -2.4], [14.18, 470, 300, 0.1], [14.4, 450, 320, 0.2], [14.72, 250, 420, -1.0], [15.2, 280, 520, -1.7]];

// a key that comes past the lens, g seconds after the flick
function lensKey(P, g, i) {
  const v = inCubic(ramp(0.02 + 0.07 * i, 0.46 + 0.07 * i, g));
  if (v <= 0 || v >= 1) return;
  const x = mix(560, [-200, 260, 1500][i], v), y = mix(440, [560, 860, 640][i], v), len = 70 + 460 * v;
  P.line([[mix(560, x, 0.45), mix(440, y, 0.45)], [x, y]], [0, len * 0.11], [1.3, 0.95, 0.3], { add: 0.7, soft: 14, a1: 0.35, wob: 0 });
  key(P, { x, y, len, ang: [1.9, 0.5, -1.7][i] + v, kind: i + 1, glow: 0.35 });
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup on its fountain; the light leaves the world and keys come to it
  [0, (F, t) => {
    const k = smooth(0.55, 1.2, t), z = mix(1, 1.9, inCubic(ramp(0.3, 1.5, t)) + 0.4 * smooth(0.3, 1.2, t)), m = smooth(0.2, 1.2, t);
    const cam = { x: mix(640, PUP[0], m), y: mix(360, PUP[1] - 30, m), zoom: z };
    F.sky("PLATE", { t, tex: F.plate(t), a: "#10734a", aa: 1.05 * k, b: [PUP[0], PUP[1], 0, 0], ...cam });
    F.cels((P) => { pool(P, smooth(0.6, 1.2, t)); if (t > 0.7) { const g = ramp(0.7, 1.2, t); wheel(P, t, PUP[0], PUP[1] + 10, mix(330, 130, g), mix(100, 46, g), 9, 46 * g + 14, false, g); wheel(P, t, PUP[0], PUP[1] - 20, mix(330, 130, g), -mix(100, 46, g), 5, 30 * g + 10, false, g); } }, cam);
    return { bloom: 0.4 + 0.5 * k, vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, knee: mix(1.05, 0.72, k), sat: 1 };
  }],
  // the change: the pup's light stands up, and it is HOARD, seen under the night
  [1.2, (F, t) => {
    if (t < 2.0) {
      const g = ramp(1.2, 2.0, t), e = inCubic(g) * 0.5 + 0.5 * smooth(1.2, 2.0, t);
      // HOARD in gilt, belly on the pup, growing to its full size: every fold, flipper and whisker inked from the first
      const k = smooth(1.38, 1.96, twos(t, 24)), h = mix(230, 560, k), K = h / H.FIGURE.h, at = { x: mix(PUP[0] + 60 * K, 650, k), y: mix(PUP[1] - 150 * K, 330, k), h };
      const cam = { x: PUP[0], y: mix(PUP[1] - 30, 320, e), zoom: mix(1.9, 1.3, e) };
      F.sky("PLATE", { t, tex: F.plate(t), a: "#0a4630", aa: 1.05, b: [PUP[0], PUP[1], 0, 0], ...cam });
      F.cels((P) => {
        P.line([[PUP[0], 540], [PUP[0], 200], [PUP[0], -200]], [260 * (1 - 0.5 * g), 120, 40], [1.2, 0.95, 0.3], { add: 1, soft: 70, a1: 0.55 * g, wob: 0 });
        pool(P, 1);
        wheel(P, t, PUP[0], PUP[1] - 40 * e, mix(130, 270, e), mix(46, 90, e), 11, 60, true);
      }, cam);
      F.cels((P) => {
        if (t < 1.38) pupGold(P, 1 + 0.9 * ramp(1.2, 1.38, t), smooth(1.2, 1.3, t), ramp(1.23, 1.36, t));
        else H.figure(H.tinted(P, H.gilded()), { t: twos(t), ...at, expression: "calm", arm: "ready", open: 0, wind: 1.5 });
      }, cam);
      F.cels((P) => {
        wheel(P, t, PUP[0], PUP[1] - 40 * e, mix(130, 270, e), mix(46, 90, e), 11, 60, false);
        if (t >= 1.38) glint(P, at.x - 20, at.y - 40, 90 * (1 - ramp(1.38, 1.52, t)), 1.2);
      }, cam);
      return { bloom: 0.55 };
    }
    const a = t - 2.0, cam = { x: 640, y: mix(300, 360, outCubic(a / 0.9)), zoom: mix(1.3, 1.02, outCubic(a / 0.9)) }, at = { x: 640, y: 352, h: 650 };
    sky(F, t, {}, { ...cam, zoom: 1 + (cam.zoom - 1) * 0.4 });
    F.cels((P) => {
      observatory(P, { x: 1050, y: 570, s: 0.8, t }); dunes(P, 0);
      for (let i = 0; i < 11; i++) { const g = outCubic(a / 0.8), an = (i / 11) * 6.283 + 0.3; key(P, { x: 640 + Math.cos(an) * (330 + 620 * g), y: 340 + Math.sin(an) * (260 + 330 * g), len: 90, ang: an - 1.57 + a * 3, kind: i, glow: 1 }); }
    }, cam);
    F.cels((P) => {
      const d = twos(t), m = 1 - smooth(0.04, 0.3, twos(a, 24)), blink = smooth(2.36, 2.44, d) - smooth(2.56, 2.66, d), breath = Math.sin((d - 2.0) * 7);
      motes(P, t, 30);
      H.figure(m > 0 ? H.tinted(P, H.gilded(m)) : P, { t: d, ...at, y: at.y - 7 * breath, expression: "calm", arm: "ready", twist: 1.1 * Math.sin(Math.PI * ramp(2.3, 2.86, d)), open: a < 0.2 ? 0 : 1 - blink, roll: 0.08 * smooth(2.55, 2.8, d), dy: 7 * breath, wind: 1 + 2 * Math.exp(-a * 3), act: { snap: 4, keys: [[2.0, 0, 0.09, 0], [2.14, 0, -0.06, 0], [2.42, -0.08, 0.01, -0.02], [2.66, 0.05, 0.04, 0.02]] } });
    }, cam);
    F.cels((P) => {
      burst(P, a, 640, 340, 60, 760, [2.4, 1.9, 0.7], 5);
    }, cam);
    return { bloom: a < 0.1 ? 0.45 : 0.8, flash: a < 0.03 ? 0.25 : 0, flashC: [1, 0.93, 0.7] };
  }],
  // bored. cheek on flipper: one slow blink, one long sigh
  [2.9, (F, t) => {
    const u = ramp(2.9, 4.5, t), d = twos(t), cam = { x: 540 + 16 * u, y: 330 - 8 * u, zoom: 0.83 + 0.07 * outCubic(u), roll: 0.03 }, bg = { x: 640, y: 340, zoom: 1.12 + 0.04 * u };
    const blink = smooth(3.35, 3.55, d) - smooth(3.7, 3.9, d), sigh = Math.sin(Math.PI * ramp(3.75, 4.45, d));
    sky(F, t, {}, bg);
    F.cels((P) => { observatory(P, { x: 250, y: 590, s: 1.05, t }); dunes(P, 0); }, bg);
    F.cels((P) => { armillary(P, { x: 1130, y: 420, s: 1.05, t }); motes(P, t, 30); }, bg);
    F.cels((P) => H.bust(P, { t: d, expression: "calm", arm: "prop", open: 1 - blink, roll: -0.25 - 0.05 * sigh + 0.09 * smooth(4.15, 4.4, d), dy: 8 + 14 * sigh, look: [-9 * smooth(4.15, 4.3, d), 6 * smooth(4.15, 4.3, d)], wind: 0.8, act: { snap: 3, keys: [[2.9, 0, 0, 0], [3.25, -0.045, 0.03, 0], [3.8, 0.06, -0.045, 0], [4.15, 0.02, 0.055, 0]] } }), cam);
    F.cels((P) => {
      for (let i = 0; i < 3; i++) { const g = ramp(3.85 + i * 0.09, 4.45 + i * 0.05, t); if (g > 0 && g < 1) { const x = 700 + 120 * g + i * 14, y = 350 + 22 * i - 16 * g, r = 10 + 20 * g; P.line([[x - r, y], [x - r * 0.2, y - r * 0.55], [x + r * 0.5, y - r * 0.2], [x + r * 0.3, y + r * 0.2]], [0, 6 * (1 - g), 4 * (1 - g), 0], "#eafff2", { a1: 0.9, wob: 0 }); } }
    }, cam);
    return { bars: 0.05, bloom: 0.85 };
  }],
  // the digits, held. Then the snap
  [4.5, (F, t) => {
    const a = t - SNAP, snapped = a >= 0, neg = a >= 0.04 && a < 0.12, push = smooth(4.5, SNAP - 0.15, t), P0 = [596 + 1.22 * CONTACT[0] - 8, 446 + 1.22 * CONTACT[1] - 4];
    const cam = { x: 668 + 4 * push, y: 340 - 26 * push, zoom: snapped ? mix(0.98, 1.04, outCubic(a * 2)) : 1.06 + 0.14 * push, roll: snapped ? 0.03 : -0.05 };
    sky(F, t, snapped ? { x: 790, y: 220, age: a * 1.6 } : {}, { x: 640, y: 300, zoom: 1.6 });
    // the negative card keeps to the hand alone
    if (!neg) F.cels((P) => { observatory(P, { x: 70, y: 760, s: 1.3, t }); P.fill(rect(-200, -200, 1680, 1120), { col: "#021009", a1: 0.55, wob: 0 }); }, { x: 640, y: 360, zoom: 1.02 + 0.05 * push });
    // it watches its own fingers, leans in with the squeeze, and the eyes open on the snap
    if (!neg) F.cels((P) => P.with((u, v) => [1040 + (u - 640) * 0.66, 300 + (v - 250) * 0.66, 0.66], () => H.bust(P, { t: twos(t), expression: snapped ? "power" : "calm", arm: "none", roll: snapped ? 0.07 : -0.12, look: snapped ? [0, 0] : [-15, 6], open: 1, wind: snapped ? 2.6 : 0.8, act: { snap: 5, keys: [[4.5, 0, 0, 0], [4.85, -0.07, 0.05, 0], [SNAP - 0.02, 0.09, -0.04, 0.02], [5.65, 0.05, 0, 0]] } })), cam);
    F.cels((P) => {
      if (!neg) motes(P, snapped ? t : SNAP - 0.5 + (t - SNAP) * 0.15, 26, 1.6);
      if (snapped && !neg) for (let i = 0; i < 3; i++) shock(P, a - i * 0.04, ...P0, 300 + 260 * i, { w: 24 - 6 * i, seed: i * 3 });
      closeHand(P, twos(t, 24), neg);
      if (t < 5.29 - 1e-6) { const g = smooth(SNAP - 0.5, SNAP - 0.04, t); glint(P, P0[0], P0[1] + 14 * smooth(4.9, 5.24, t), 10 + 30 * g * g, g); }
      if (neg) {
        // light here prints black: rays that stop well short of the hand, and a core left white
        for (let i = 0; i < 40; i++) { const b = (i / 40) * 6.283 + hash(i) * 0.1, r0 = 420 + 160 * hash(i + 9), w = 0.006 + 0.02 * hash(i + 4), at = (r, c) => [P0[0] + r * Math.cos(c), P0[1] + 100 + r * Math.sin(c)]; P.fill(sharp([at(r0, b), at(1500, b - w), at(1500, b + w)]), { col: "#ffffff", wob: 0 }); }
      } else burst(P, a, ...P0, 50, 800, [2.4, 1.9, 0.7], 9);
    }, cam);
    if (snapped && !neg) F.sky("SPEED", { t, a: "#ffe9a8", aa: 0.9 * (1 - ramp(0.2, 0.6, a)), b: [...P0, 0.3, 0], blend: "over" });
    return { flash: snapped && a < 0.04 ? 1 : 0, flashC: [1, 0.95, 0.75], neg: neg ? 1 : 0, bars: snapped ? 0.04 : 0.12, bloom: neg ? 0.2 : 1, zoomBlur: snapped && !neg ? 0.08 * Math.exp(-a * 8) : 0, zoomAt: [0.62, 0.7] };
  }],
  // the wide: the whole sky is a cabinet. The flipper comes up out of the snap, dips across the body and sweeps the sky open
  [6.0, (F, t) => {
    const a = t - SNAP, u = ramp(6, 7.2, t), cam = { x: 640, y: mix(420, 340, smooth(6, 7.2, t)), zoom: mix(1.3, 1.02, outCubic(u)), roll: mix(-0.02, 0.01, u) };
    const d24 = twos(t, 24), chin = smooth(6.5, 6.75, d24);
    sky(F, t, { x: 900, y: 360, age: a * 0.95 - 0.25 }, cam);
    F.cels((P) => drawers(P, t), cam);
    F.cels((P) => { observatory(P, { x: 290, y: 590, s: 0.78, t }); dunes(P, 0); }, cam);
    F.cels((P) => {
      motes(P, t, 40);
      shadow(P, 885, 622, 130);
      H.figure(P, { t: twos(t), x: 865, y: 330, h: 450, seat: true, expression: "calm", ...swing(SWEEP, t), dy: -22 * chin, roll: 0.14 * smooth(6.05, 6.2, d24) - 0.26 * smooth(6.4, 6.7, d24), look: [-10 * chin, -10 * chin], kick: 0.8 * smooth(6.35, 6.6, d24) - 0.5 * smooth(6.8, 7.1, d24), wind: 2.4, act: { snap: 4, keys: [[6.0, 0, 0, 0], [6.1, 0.1, 0.09, 0.04], [6.45, -0.15, -0.05, -0.04], [6.85, -0.08, 0.01, -0.01]] } });
    }, cam);
    return { bloom: 1.05 };
  }],
  // low and close: wound back over the shoulder, and flung. The first keys go past the lens
  [7.2, (F, t) => {
    const a = t - SNAP, u = ramp(7.2, 8.2, t), d = twos(t, 24), cam = { x: 640 - 20 * u, y: 360 - 16 * u, zoom: 1.02 + 0.07 * u, roll: -0.07 };
    const g = t - 7.6, loose = smooth(7.55, 7.66, d);
    sky(F, t, { x: 900, y: 360, age: a * 0.95 - 0.25 }, { x: 640, y: 290, zoom: 1.35 + 0.1 * u, roll: -0.07 });
    F.cels((P) => drawers(P, t), cam);
    F.cels((P) => { observatory(P, { x: 180, y: 720, s: 0.95, t }); dunes(P, 0, false); }, cam);
    if (g > 0) F.cels((P) => lensKey(P, g, 2), cam);
    F.cels((P) => {
      motes(P, t, 30, 1.4);
      H.figure(P, { t: twos(t), x: 880, y: 395, h: 640, seat: true, expression: loose > 0.5 ? "power" : "calm", mood: d > 7.86 ? "cat" : loose > 0.5 ? "power" : "cat", ...swing(FLING, t), roll: 0.13 * smooth(7.22, 7.4, d) - 0.25 * loose + 0.06 * smooth(7.85, 8.1, d), dy: 14 * smooth(7.25, 7.45, d) - 22 * loose, look: [mix(10, -14, loose), 0], kick: -0.6 * smooth(7.25, 7.45, d) + 1.5 * loose - 0.6 * smooth(7.8, 8.1, d), wind: 2 + 2 * loose, act: { snap: 5, keys: [[7.2, -0.03, 0, 0], [7.3, 0.14, 0.08, 0.04], [7.55, -0.17, -0.03, -0.05], [7.9, -0.08, 0.02, -0.01]] } });
    }, cam);
    // the lazy flick sends a shock and a first line of keys out to the drawers, three of them over the lens
    if (g > 0) F.cels((P) => {
      shock(P, g, 600, 450, 250, { w: 15 });
      burst(P, g, 590, 450, 26, 520, [2.4, 1.9, 0.7], 21);
      for (let i = 0; i < 14; i++) { const v = outCubic((g - i * 0.016) * 2.4); if (v > 0) key(P, { x: mix(560, 40 + 66 * i, v), y: mix(440, 60 + 80 * hash(i), v) - 90 * Math.sin(v * 3.14), len: 46, ang: 1.6 + 2 * v + i, kind: i, glow: 0.8 }); }
      for (let i = 0; i < 2; i++) lensKey(P, g, i);
    }, cam);
    return { bloom: 1.05, bars: 0.05 };
  }],
  // under three of them: they slide out over the lens and tip their keys
  [8.2, (F, t) => {
    const a = t - 8.2, cam = { x: 640 + 24 * a, y: 360 - 40 * a, zoom: 1.02 + 0.09 * a, roll: -0.2 + 0.05 * a };
    sky(F, t, { x: 640, y: 300, age: 4 + a }, { x: 640, y: 250, zoom: 1.7 + 0.1 * a, roll: -0.2 });
    const open = (t0) => outBack(ramp(t0, t0 + 0.3, t));
    F.cels((P) => { drawer(P, { x: 1100, y: 170, w: 170, open: open(8.45), kind: 1 }); drawer(P, { x: 150, y: 150, w: 130, open: open(8.55), kind: 2 }); drawer(P, { x: 720, y: 80, w: 100, open: open(8.65), kind: 0 }); });
    F.cels((P) => {
      // the first keys leap out from behind the fronts
      for (let i = 0; i < 9; i++) { const g = t - (8.36 + 0.02 * i); if (g < 0) continue; const [x0, y0] = i % 2 ? [965, 440] : [420, 300]; key(P, { x: x0 + (hash(i) - 0.5) * 320 + 340 * g, y: y0 - 1300 * g + 1500 * g * g, len: 110 + 70 * hash(i + 4), ang: (hash(i + 8) - 0.5) * 1.4 + g * (i % 2 ? 5 : -5), kind: i, glow: 0.8 }); }
    }, cam);
    F.cels((P) => {
      rich(P, { x: 420, y: 330, w: 430, open: open(8.22), kind: 3, glow: 1.1 });
      rich(P, { x: 965, y: 470, w: 300, open: open(8.36), kind: 1, glow: 1.1 });
      motes(P, t, 24, 1.4);
    }, cam);
    return { bloom: 1.05, bars: 0.08 };
  }],
  // the whole sky empties into the dark
  [8.65, (F, t) => {
    const a = t - 8.65, cam = { x: 640 + 20 * a, y: 360 + 14 * a, zoom: 1.1 - 0.08 * outCubic(a / 0.6), roll: -0.07 };
    sky(F, t, { x: 452, y: 312, age: 5 + a, cab: 0.3 }, { x: 640, y: 300, zoom: 1.05 });
    F.cels((P) => { [[60, 70, 130], [300, 30, 90], [500, 20, 62]].forEach(([x, y, w], i) => drawer(P, { x, y, w, open: 1, kind: i })); }, cam);
    F.cels((P) => { observatory(P, { x: 1110, y: 590, s: 0.5, t }); dunes(P, 0); shadow(P, 245, 618, 110); }, cam);
    F.cels((P) => volley(P, a + 0.35), cam);
    // the flick that loosed them: drawn back, then thrown
    const d = twos(t, 24);
    F.cels((P) => H.figure(P, { t: twos(t), x: 205, y: 325, h: 470, mirror: true, seat: true, expression: d < 8.84 ? "calm" : "power", ...swing(THROW, t), roll: mix(0.12, -0.14, smooth(8.76, 8.9, d)), kick: 1.2 * smooth(8.78, 8.9, d) - 0.5 * smooth(9.0, 9.25, d), wind: 3.4, act: { snap: 5, keys: [[8.6, 0, 0, 0], [8.66, 0.14, 0.08, 0.04], [8.82, -0.17, -0.02, -0.05], [9.08, -0.09, 0.02, -0.02]] } }), cam);
    return { bloom: 1.05, bars: 0.07, flash: a < 0.03 ? 0.5 : 0, flashC: [1, 0.9, 0.6], zoomBlur: 0.03 * Math.exp(-a * 12), zoomAt: [0.35, 0.45] };
  }],
  // the eyes. The keys go past them
  [9.3, (F, t) => {
    const a = t - 9.3, cam = { x: 640, y: 230 - 4 * a, zoom: mix(2.48, 2.82, outCubic(a / 0.9)), roll: 0.07 };
    sky(F, t, { age: 6 }, { x: 640, y: 250, zoom: 1.5 });
    F.cels((P) => {
      for (let i = 0; i < 12; i++) { const x0 = i % 2 ? 390 + 110 * hash(i) : 790 + 110 * hash(i), y = ((a * (1400 + 700 * hash(i)) + 900 * hash(i + 3)) % 1000) - 200, x = x0 - y * 0.05; P.line([[x + 12, y - 220], [x, y]], [0, 16], [1.5, 1.1, 0.35], { add: 0.7, soft: 16, a1: 0.6, wob: 0 }); key(P, { x, y, len: 110 + 70 * hash(i + 6), ang: 0.1, kind: i, glow: 0.7 }); }
    }, cam);
    F.cels((P) => H.head(P, { t: twos(t), expression: "power", hoops: false, glow: 1.3 + 1.2 * smooth(9.5, 9.75, t), open: 0.25 + 0.75 * outBack(ramp(9.42, 9.56, twos(t, 24))), wind: 2.6 }), cam);
    rain(F, t, 0.12);
    return { bars: 0.14, bloom: 1.15 };
  }],
  // eleven locks in the dark, eleven keys
  [10.2, (F, t) => {
    const last = LOCKS_AT[10], a = t - last, cam = { x: 640, y: mix(330, 350, smooth(10.2, 11.5, t)) + 16 * outCubic(ramp(last, 12.5, t)), zoom: mix(0.97, 1.01, ramp(10.2, last, t)) + 0.05 * outCubic(ramp(last, 12.5, t)), roll: -0.035 };
    const lift = outBack(ramp(last - 0.04, last + 0.14, twos(t, 24))), at = { x: 660, y: 215, h: 400 };
    // a fling of a flipper for every lock, left and right in turn
    const d = twos(t, 24), n = LOCKS_AT.filter((v) => v - 0.04 <= d).length - 1, jab = n < 0 || n === 10 ? 0 : Math.exp(-Math.max(0, d - LOCKS_AT[n] + 0.04) / 0.09), blink = smooth(12.0, 12.08, d) - smooth(12.17, 12.27, d);
    if (a >= 0.035 && a < 0.075) {
      bare(F, t, at, cam);
      return { bloom: 0.15, grain: 0.05 };
    }
    // the eleventh waits a beat: close under the keeper as both flippers gather it
    if (t >= 11.4 && t < 11.56) {
      const g = ramp(11.4, 11.56, t), close = { x: 640, y: mix(325, 305, g), zoom: 1.0 + 0.1 * g, roll: 0.05 };
      sky(F, t, { age: 7, cab: 0.5 }, { x: 640, y: 260, zoom: 1.6, roll: 0.05 });
      F.cels((P) => { for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.283 + 0.2, r = mix(760, 420, outCubic(g)); P.line([[640 + 1.5 * r * Math.cos(an), 300 + r * Math.sin(an)], [640 + 0.9 * r * Math.cos(an), 300 + 0.6 * r * Math.sin(an)]], [0, 9], [1.6, 1.25, 0.45], { wob: 0 }); } }, close);
      F.cels((P) => {
        H.figure(P, { t: twos(t), x: 650, y: 445, h: 560, seat: true, expression: "power", mood: "cat", open: smooth(11.47, 11.54, d), ...conduct(t), dy: mix(16, -20, smooth(11.45, 11.53, d)), wind: 3.6 });
        const gy = 128 - 20 * g + 4 * Math.sin(t * 60);
        glint(P, 640, gy, 30 + 45 * g, 1);
        key(P, { x: 640, y: gy - 34, len: 122, kind: 1, glow: 1.2 });
      }, close);
      return { bloom: 1.05, bars: 0.12 };
    }
    sky(F, t, { age: 7, cab: 0.3 }, { x: 640, y: 300, zoom: 1.1 });
    F.cels((P) => {
      const sand = (pts, col, col2, y0, rim) => P.fill(pts, { col, col2, grad: [640, y0, 640, y0 + 260], ink: INK, inkW: 2.4, rim, rimW: 5, rimDir: [0, -1], tex: 0.4 });
      sand([[-200, 486], [130, 462], [420, 500, 1], [690, 516], [960, 470, 1], [1180, 456], [1500, 490], [1500, 900, 1], [-200, 900, 1]], "#10523a", "#041b12", 456, "#e8c468");
      sand([[-200, 640], [250, 668], [520, 690, 1], [860, 660], [1140, 636, 1], [1500, 668], [1500, 900, 1], [-200, 900, 1]], "#052216", "#010705", 640, "#8a6a24");
    });
    F.cels((P) => { shadow(P, 668, 470, 120); H.figure(P, { t: twos(t), ...at, seat: true, expression: a > 0 ? "power" : "calm", mood: a > 0.25 ? "cat" : undefined, ...conduct(t), open: 1 - blink, dy: -26 * lift, roll: 0.08 * lift + (n < 0 || n === 10 ? 0 : 0.12 * BED[n][3] * jab), kick: n === 10 ? 1.2 * Math.exp(-Math.max(0, a) * 4) : 0.5 * jab, wind: 1.6 + 2 * jab }); }, cam);
    F.cels((P) => { ring(P, t); quake(P, a, 640, 640, 760); }, cam);
    return { bloom: 1.0, flash: a >= 0 && a < 0.035 ? 0.75 : 0, flashC: [1, 0.94, 0.72] };
  }],
  // the last key, four towers tall, comes down into the keyhole; the lens climbs it once, falls back wide, and it turns
  [12.5, (F, t) => {
    const d = twos(t, 24), jolt = [13.38, 13.5, 13.75].reduce((v, t0) => v + (t >= t0 ? 22 * Math.exp(-(t - t0) / 0.06) * Math.cos((t - t0) * 60) : 0), 0);
    const cam = keyCam(t);
    const c1 = outBack(ramp(13.5, 13.6, d)), c2 = outBack(ramp(13.75, 13.85, d)), spin = 0.35 * (c1 + c2), seam = smooth(13.55, UNLOCK, t);
    sky(F, t, { age: 8, cab: 0.42 }, cam);
    F.cels((P) => { observatory(P, { x: 1400, y: 640, s: 1.35, t }); dunes(P, 0); }, cam);
    F.cels((P) => {
      // a crack of dawn opens upward out of the plate's rim
      if (seam > 0) {
        P.fill([[760, 215], [770 - 95 * seam, -520], [770 + 95 * seam, -520], [780, 215]], { col: [1.2, 0.85, 0.3], add: 1, soft: 36, a1: 0.8 * seam, wob: 0 });
        P.line([[770, 225], [770, -150], [770, -520]], [2, 20 * seam, 46 * seam], [1.8, 1.45, 0.7], { soft: 14, wob: 0 });
      }
      P.with((x, y) => [x, y + jolt], () => {
        plate(P, spin, seam);
        sunk(P, { y: keyY(t), spin, glow: 0.7 + 0.6 * seam });
        big(P, () => lip(P, 545));
        if (t >= 13.36) mouth(P);
      });
      shock(P, t - 13.38, 770, CUT, 250, { ry: 70, w: 18, seed: 4 });
      burst(P, t - 13.38, 770, CUT, 22, 420, [2.4, 1.9, 0.7], 77);
      for (const t0 of [13.38, 13.5, 13.75]) quake(P, t - t0, 770, 636, 520);
      for (const t0 of [13.5, 13.75]) { shock(P, t - t0, ...BOSS, 420, { w: 20, seed: t0 * 7 }); burst(P, t - t0, ...BOSS, 18, 560, [2.4, 1.9, 0.7], t0 * 7); }
    }, cam);
    // HOARD, small, under its own key, and the wrist that drives it
    F.cels((P) => {
      shadow(P, 255, 632, 140);
      const ride = (cam.y - 250) * 0.88 * (1 - smooth(13.2, 13.44, t));
      H.figure(P, { t: twos(t), x: 250, y: 325 + ride, h: 470, mirror: true, seat: true, expression: d < 13.5 ? "calm" : "power", ...swing(TURN, t), roll: 0.12 * smooth(13.15, 13.25, d) - 0.2 * smooth(13.3, 13.38, d) + 0.1 * (c1 - c2), kick: 0.7 * (c1 + c2) - smooth(13.15, 13.3, d), rim: "#ffe08a", wind: 2.2, act: { snap: 5, keys: [[12.5, 0, 0, 0], [12.85, -0.05, 0, 0], [13.2, 0.13, 0.05, 0.04], [13.34, -0.15, 0, -0.04], [13.45, 0.06, -0.02, 0], [13.52, -0.09, 0.08, 0], [13.68, 0.07, -0.02, 0], [13.76, -0.12, 0.1, 0]] } });
      motes(P, t, 34);
    }, cam);
    return { bloom: 1.05, bars: 0.06 };
  }],
  // two frames of nothing but the turn finishing, then the key draws out and the sky swings open
  [14.0, (F, t) => {
    const a = t - UNLOCK;
    if (a < 2 / 24 - 1e-4) {
      const f = a < 1 / 24 - 1e-4 ? 0 : 1, light = f ? "#04100a" : "#fff1c4", dark = f ? "#ffcf55" : "#04100a", spin = 0.7 + 0.435 * (f + 1), cam = keyCam(UNLOCK);
      F.cels((P) => {
        P.fill(rect(-700, -700, 2700, 1900), { col: light });
        for (let i = 0; i < 26; i++) { const an = (i / 26) * 6.283 + hash(i) * 0.2 + f * 0.12, k = 0.02 + 0.05 * hash(i + 3), o = (r, b) => [BOSS[0] + r * Math.cos(b), BOSS[1] + r * Math.sin(b)]; P.fill(sharp([o(330 + 60 * hash(i), an), o(1900, an - k), o(1900, an + k)]), { col: dark, wob: 0 }); }
        const Q = H.tinted(P, () => dark);
        observatory(Q, { x: 1400, y: 640, s: 1.35, t }); dunes(Q, 0);
        big(P, () => {
          P.fill(wheelOf(545, 172, 196, 20, spin * 1.1), { col: dark, ink: light, inkW: 6, wob: 0 });
          P.fill(ell(770, 545, 140, 140, 0, 48), { col: light, wob: 0 });
          P.fill(ell(770, 545, 124, 124, 0, 48), { col: dark, wob: 0 });
          P.with((x, y) => [770 + (x - 770) * Math.cos(spin * 0.4) - (y - 545) * Math.sin(spin * 0.4), 545 + (x - 770) * Math.sin(spin * 0.4) + (y - 545) * Math.cos(spin * 0.4)], () => P.fill(KEYWAY, { col: light, wob: 0 }));
        });
        sunk(P, { y: -30, spin, glow: 0 });
      }, cam);
      F.cels((P) => H.figure(H.tinted(P, () => dark), { t: twos(t), x: 250, y: 325, h: 470, mirror: true, seat: true, expression: "power", ...swing(TURN, UNLOCK), wind: 1.8, act: { snap: 5, keys: [[0, -0.12, 0.1, 0]] } }), cam);
      return { bloom: 0.2, grain: 0.06 };
    }
    const out = smooth(14.1, 14.38, t), g = 0.035 * smooth(14.08, 14.4, t) + 0.965 * smooth(14.4, 15.12, t);
    const w = smooth(14.08, 14.55, t), from = keyCam(UNLOCK), cam = { x: mix(from.x, 640, w), y: mix(from.y, 344, w), zoom: mix(from.zoom, 1, w) };
    sky(F, t, { age: 9, door: 1 }, cam);
    F.cels((P) => { leaves(P, g, 770, 1.57); }, cam);
    F.cels((P) => { observatory(P, { x: 250, y: 610, s: 0.6, k: g, t }); dunes(P, g); spill(P, g, 770); shadow(P, 1060, 628, 100); }, cam);
    F.cels((P) => {
      if (out < 1) sunk(P, { y: -30 - 1460 * inCubic(out), spin: 1.571, glow: 0.9 });
      quake(P, a - 0.08, 770, 640, 900);
      quake(P, a - 0.3, 770, 650, 760);
      burst(P, a - 0.08, ...BOSS, 40, 900, [2.4, 1.9, 0.7], 3);
      shock(P, a - 0.08, ...BOSS, 640, { w: 30, seed: 2 });
      for (let i = 0; i < 16; i++) { const k = a * (0.6 + hash(i)); key(P, { x: BOSS[0] + (hash(i + 2) - 0.5) * 2200 * k, y: 300 + (hash(i + 5) - 0.6) * 900 * k + 300 * k * k, len: 40 + 60 * hash(i + 7), ang: k * 5 + i, kind: i, glow: 0.7 }); }
    }, cam);
    F.cels((P) => {
      const d = twos(t, 24);
      H.figure(P, { t: twos(t), x: 1060, y: 355, h: 430, seat: true, expression: "calm", ...swing(BLOWN, t), open: 1 - smooth(14.1, 14.16, d) + smooth(14.5, 14.66, d), roll: 0.16 * smooth(14.1, 14.2, d) - 0.22 * smooth(14.6, 14.9, d), look: [-13 * smooth(14.6, 14.8, d), -4], kick: 1.3 * smooth(14.08, 14.2, d) - smooth(14.5, 14.9, d), rim: "#ffe08a", wind: 3.4 - 1.6 * smooth(14.7, 15.1, d), act: { snap: 4, keys: [[14.05, -0.1, 0.08, 0], [14.12, 0.17, -0.02, 0.03], [14.55, 0.06, 0.06, 0], [14.9, -0.08, -0.01, -0.02]] } });
      motes(P, t, 50);
    }, cam);
    return { bloom: 1.1, zoomBlur: a < 0.25 ? 0.03 : 0, zoomAt: [0.56, 0.5] };
  }],
  // dawn, from below: the keeper in profile against the open door, twirling every key, and yawning
  [15.2, (F, t) => {
    const u = ramp(15.2, 16.4, t), d = twos(t), cam = { x: 772 - 26 * u, y: 262 - 14 * u, zoom: 1.0 + 0.08 * u, roll: -0.075 }, bg = { x: 640, y: 320, zoom: 1.08 + 0.03 * u, roll: -0.075 };
    const yawn = smooth(15.45, 15.75, d) - smooth(16.1, 16.3, d);
    sky(F, t, { age: 10, door: 1 }, bg);
    F.cels((P) => { leaves(P, 1); }, bg);
    F.cels((P) => { P.with((x, y) => [x, y + 70], () => { observatory(P, { x: 1000, y: 590, s: 0.5, k: 1, t }); dunes(P, 1); }); motes(P, t, 44, 1.3); }, bg);
    F.cels((P) => H.bust(P, { t: d, expression: "calm", side: true, arm: "twirl", yawn, roll: -0.14 * yawn + 0.05 * smooth(16.1, 16.35, d), dy: -12 * yawn, rim: "#ffe08a", glow: 0.9, wind: 1.3, act: { snap: 3, keys: [[15.2, 0, 0, 0], [15.42, 0.02, 0.05, 0], [15.6, -0.08, -0.055, 0], [16.12, 0.03, 0.05, 0]] } }), cam);
    return { bars: 0.05, bloom: 0.9, tint: [1.06, 1, 0.94] };
  }],
  // daylight. The keeper folds into its own light, onto the fountain, and there is the pup
  [16.4, (F, t) => {
    const a = t - 16.4, m = smooth(0.6, 1.25, a), cam = { x: mix(PUP[0], 640, m), y: mix(PUP[1] - 130, 360, m), zoom: mix(1.6, 1, m) };
    F.sky("PLATE", { t, tex: F.plate(Math.max(0, a - 0.5)), aa: 0, ...cam });
    if (a >= 1.3) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
    // the figure's belly sits on the pup, so the plate's own pup never shows through it
    const d = twos(a, 24), h = mix(250, 180, smooth(0.14, 0.72, d)), K = h / H.FIGURE.h, at = { x: PUP[0] + 60 * K, y: PUP[1] - 250 * K, h }, k = smooth(0.3, 1.0, a), melt = smooth(0.12, 0.5, d);
    F.cels((P) => {
      pool(P, 1 - smooth(0.9, 1.0, a));
      if (a < 1.0) wheel(P, t, PUP[0], PUP[1] - 20, mix(270, 100, k), mix(86, 34, k), 9, 50 * (1 - 0.5 * k), true);
    }, cam);
    F.cels((P) => {
      if (a < 0.74) H.figure(melt > 0 ? H.tinted(P, H.gilded(melt)) : P, { t: twos(t), ...at, expression: "calm", arm: "ready", rim: "#ffe08a", open: a < 0.45 ? 1 : 0, wind: 2, act: { snap: 5, keys: [[16.4, 0, 0, 0], [16.5, -0.08, -0.04, 0], [16.75, 0.05, 0.09, 0]] } });
      else if (a < 1.0) pupGold(P, mix(2.1, 1.25, smooth(0.74, 0.98, d)), 1);
    }, cam);
    F.cels((P) => {
      if (a < 1.0) wheel(P, t, PUP[0], PUP[1] - 20, mix(270, 100, k), mix(86, 34, k), 9, 50 * (1 - 0.5 * k), false);
      glint(P, PUP[0], PUP[1] - 10, 110 * (1 - ramp(0.74, 0.9, a)) * (a >= 0.74), 1.2);
      burst(P, a - 1.0, PUP[0], PUP[1], 36, 420, [2.2, 1.7, 0.6], 31);
    }, cam);
    const out = 1 - smooth(0.9, 1.3, a);
    return { flash: a < 0.04 || (a >= 1.0 && a < 1.04) ? 1 : 0, flashC: [1, 0.93, 0.68], bloom: 0.55 * out, vig: 0, grain: 0.03 * out, fringe: 0, sat: 1, knee: mix(1.05, 0.8, out) };
  }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 17 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
