// HOARD, the keeper of every key: the pup on its fountain becomes a king in a desert observatory who is not impressed, lifts one finger,
// and the whole sky is a cabinet of golden drawers. Eleven keys find eleven locks, the last key turns, the sky opens onto dawn, and the pup is back.
import * as A from "../cast/hoard-aura.js";
import * as H from "../cast/hoard.js";
import * as S from "../cast/hoard-stage.js";
import { at } from "../space.js";
import { drawer, ell, GEM, glint, GOLD, greatKey, key, limb, lock, sharp } from "../cast/hoard-keys.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

export const dur = 18.5;
export const fps = 24;
const PUP = [643, 478]; // the pup's middle in the plates
const SNAP = 5.35, UNLOCK = 14.0;
const LOCKS_AT = [10.32, 10.5, 10.66, 10.8, 10.92, 11.03, 11.13, 11.22, 11.3, 11.38, 11.66]; // the eleventh waits a beat
const HITS = [[2.0, 12], [SNAP, 28, 0.2], [8.67, 18, 0.2], [9.08, 10], ...LOCKS_AT.slice(0, 10).map((t) => [t, 5, 0.07]), [LOCKS_AT[10], 24, 0.2], [13.5, 6], [13.75, 9], [UNLOCK, 34, 0.3]];
const INK = "#04100a";

// ---- how he is held in every hero shot: the world darkens behind him, a black contour and one hard lit edge hold him off it, and the
// light is gone out of him but for his eyes. The camera's shake stops at him: the world shakes, he does not
const still = (cam) => ({ ...cam, sx: 0, sy: 0 });
const dim = (P, a1, col = "#010706") => { if (a1 > 0) P.fill(rect(-600, -600, 2480, 1920), { col, a1, wob: 0 }); };
function king(F, o, cam, { draw = A.figure, mul = A.NIGHT, pale = A.PALE, light = "#ffd27a", dx = 9, dy = -4, contour = 12, eyes = 0 } = {}) {
  F.cels((P) => {
    const n = P.queue.length;
    draw(H.tinted(P, () => "#010604"), o);
    for (const q of P.queue.slice(n)) q.inkW = contour;
    P.with((u, w) => [u + dx, w + dy], () => draw(solid(P, light), o));
  }, still(cam));
  F.cels((P) => { draw(mul ? A.lowkey(P, mul, pale) : P, o); if (eyes > 0) A.eyeGlow(P, o, eyes); }, still(cam));
}
// the world put out behind him, and the great disc he stands against
const backlit = (F, cam, x, y, r, a1 = 1, night = 0.45) => F.cels((P) => { dim(P, night * a1); A.moon(P, x, y, r, a1); }, cam);
// a set piece reduced to a dark shape with its lamps still lit
const unlit = (P) => A.lowkey(P, [0.34, 0.42, 0.45]);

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
    float d = length(p - uB.xy), wave = uB.z - d / 850. - mix(.3 * hash(id), .07 * mod(id.y, 2.), uA.g);
    float there = step(.2 - .16 * uA.g, hash(id + 11.)), used = step(.68 - .5 * uA.g, hash(id + 5.));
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
    c += vec3(1.6, 1.4, .7) * uA.g * app * used * exp(-pow((wave - .2) * 11., 2.)) * exp(-abs(f.x) * 34.) * smoothstep(.5, .1, abs(f.y + .1)); // the blade as it comes out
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
  S.load(F);
  await F.loadPlates("pr-polychrom-79");
}

const sky = (F, t, o = {}, cam = {}) => F.sky("HSKY", { t, a: o.army ? "#00ff00" : "#000000", aa: o.cab ?? 1, b: [o.x ?? 640, o.y ?? 250, o.age ?? -1, o.door ?? 0], ...cam });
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
function leaves(P, g, cx = 640) {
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
    // the thickness of the free edge
    const t = 6 + 52 * Math.sin(th), [ax, ay] = at(1, 0), [bx, by] = at(1, 1), ex = fx - m * t;
    if (g > 0.01) {
      P.fill(sharp([[ax, ay], [ex, ay + t * 0.45], [ex, by - t * 0.45], [bx, by]]), { col: GOLD.dark, col2: "#241503", grad: [ax, 0, ex, 0], hard: 0.7, ink: INK, inkW: 3.4 });
      for (let k = 1; k < 7; k++) { const y = mix(ay, by, k / 7); P.line([[fx, y], [ex, y + (k - 3.5) * -t * 0.12]], [3, 3], INK); }
      P.line([[ex, ay + t * 0.45], [ex, by - t * 0.45]], [7, 7], [2.2, 1.6, 0.6], { wob: 0 });
    }
  }
}
// the gold that finds the pup when the light goes out of the world
function pool(P, a1) {
  if (a1 <= 0) return;
  P.fill(ell(PUP[0], PUP[1] + 40, 150, 56), { col: [0.75, 0.55, 0.14], add: 1, soft: 34, a1, wob: 0 });
  P.fill(ell(PUP[0], PUP[1], 70, 66), { col: [0.42, 0.33, 0.1], add: 1, soft: 56, a1, wob: 0 });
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
const LAP = [420, 640, 2.3, 1];
// the raised finger, turned by w (radians) at the wrist, and how far up it has come (r)
const raised = (w = 0, r = 1) => { const h = A.lerpHand(LAP, A.HAND, r); return [h[0], h[1], h[2] + w, h[3]]; };
// where its tip is on the sheet, for a figure drawn with o
const tipAt = (o) => A.place(o)(...A.tip(o.hand));
// the finger working: a thin bright turn of the air round its tip
function whorl(P, x, y, r, a, a1) {
  if (a1 <= 0) return;
  for (const k of [0, Math.PI]) P.line(Array.from({ length: 9 }, (_, i) => { const b = a + k + i * 0.26; return [x + r * Math.cos(b), y + r * 0.5 * Math.sin(b)]; }), [0, 3.4, 4.6, 0], [2.4, 1.9, 0.7], { add: 0.8, soft: 1.5, a1, wob: 0 });
}
// every key he keeps, drawn like swords and held in ranks in the air on both sides of him. g: seconds since they were called
function army(Q, g, cx, cy, t, flip = -1) {
  if (g <= 0) return;
  const ranks = [A.lowkey(Q, [0.8, 0.52, 0.34]), A.lowkey(Q, [0.6, 0.3, 0.24]), A.lowkey(Q, [0.52, 0.2, 0.2])];
  for (let r = 2; r >= 0; r--) for (let i = 0; i < 9; i++) for (const m of [-1, 1]) {
    const up = outBack(ramp(0.05 * r + 0.018 * i, 0.05 * r + 0.018 * i + 0.16, g));
    if (up <= 0) continue;
    const len = 150 - 38 * r, x = cx + m * (250 - 44 * r + i * (104 - 24 * r)), y = cy - 40 - 112 * r + i * (7 - 2 * r) + 46 * (1 - up) + 3 * Math.sin(t * 1.3 + i + r);
    if (x < -80 || x > 1360) continue;
    const v = smooth(0, 0.2, flip - 0.00045 * Math.abs(x - cx)), ang = Math.PI * v * m, l = len * Math.min(1, up);
    key(ranks[r], { x: x + Math.sin(ang) * l * 0.5, y: y + (1 - Math.cos(ang)) * l * 0.5, len: l, ang, flat: 1 - 0.5 * Math.sin(Math.PI * v), kind: [3, 1, 0][r], ink: 1.8 - 0.4 * r });
  }
}

// the same keys seen with him from the front: three arcs of them behind him, every one drawn out from him like a blade
function crown(Q, g, cx, cy, t) {
  if (g <= 0) return;
  for (const [r, R, len, step, mul] of [[1, 372, 112, 0.17, [0.24, 0.09, 0.1]], [2, 520, 160, 0.155, [0.36, 0.16, 0.12]]]) {
    const P = A.lowkey(Q, mul), n = Math.floor(3.5 / step);
    for (let i = 0; i <= n; i++) {
      const th = -Math.PI / 2 + (i - n / 2) * step, t0 = 0.04 * r + 0.011 * Math.abs(i - n / 2), up = outBack(ramp(t0, t0 + 0.14, g));
      if (up <= 0) continue;
      const d = R * (0.72 + 0.28 * up) + 4 * Math.sin(t * 1.3 + i + r);
      key(P, { x: cx + d * Math.cos(th), y: cy + d * Math.sin(th), len: len * Math.min(1, up), ang: th - Math.PI / 2, kind: r === 2 ? 3 : 1, ink: 1.4 + 0.3 * r });
    }
  }
}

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
    const o = { t: twos(t), ...at, arm: "finger", hand: raised(0.5), pitch: 1, roll: -0.06, wind: 2 };
    P.with((u, v) => [u, v - 9], () => A.figure(solid(P, "#ffe6a0", 8), o));
    A.figure(solid(P, INK), o);
    const k = o.h / A.FIGURE.h;
    for (const m of [-1, 1]) {
      const q = (x, y) => [...A.onHead(o, 640 + m * x, y).slice(0, 2), 1];
      P.fill([q(150, 196), q(84, 224), q(24, 248), q(72, 252), q(118, 232)], { col: "#fff4d0", wob: 0 });
      P.fill(ell(...q(72, 238).slice(0, 2), 5 * k, 13 * k, 0, 12), { col: INK, wob: 0 });
    }
  }, still(cam));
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

// the drawers stand in ranks behind him and come out a whole rank at a time, low to high, each with its blade of light
const DRAWERS = [0, 1, 2, 3].flatMap((r) => Array.from({ length: 6 + r }, (_, i) => { const sp = 196 + 6 * r, x = 860 + (i - (5 + r) / 2) * sp; return [x, 372 - 96 * r + Math.abs(x - 860) * 0.07, 44 + 16 * r, r]; }));
const drawers = (P, t) => DRAWERS.forEach(([x, y, w, r]) => {
  const t0 = 6.22 + 0.17 * r, age = t - t0;
  drawer(P, { x, y, w, open: outBack(ramp(t0, t0 + 0.14, t)), kind: r });
  if (age > 0 && age < 0.3) P.line([[x, y + w * 0.3], [x, y - w * 0.8 - w * 2.2 * outCubic(age / 0.12)]], [w * 0.14, 0], [2.6, 2.2, 1.1], { add: 0.8, soft: 2, a1: 1 - age / 0.3, wob: 0 });
});
// ---- the sky unlocks (12.5 .. 15.2). [time, x, y, height] on the sheet: he does not move his feet; only the world swings
const STAND = [[12.5, 332, 384, 576], [14.0, 336, 382, 576]];
const AWE = [[14.083, 355, 462, 500], [14.22, 362, 452, 515], [14.45, 425, 446, 532], [14.62, 628, 442, 560], [14.76, 632, 434, 594], [14.92, 632, 436, 660], [15.2, 628, 446, 712]];

// the keys the wave shakes loose: from the drawer it has just reached to a place round the lens, all gone before the sky parts
function flight(t, v) {
  const out = [];
  for (let i = 0; i < 30; i++) {
    const born = UNLOCK + 0.08 + 0.2 * hash(i + 200), u = (t - born) / (0.2 + 0.14 * hash(i + 201));
    if (u <= 0 || u >= 1) continue;
    const al = S.wave(born), be = (hash(i + 202) - 0.5) * 4.6, d = [Math.sin(al) * Math.sin(be), Math.cos(al) * S.KD[1] + Math.sin(al) * Math.cos(be) * -S.KD[2], Math.cos(al) * S.KD[2] + Math.sin(al) * Math.cos(be) * S.KD[1]];
    const from = d.map((c) => c * (S.R - 6)), to = [v.eye[0] + 14 * (hash(i + 203) - 0.5), v.eye[1] + 10 * (hash(i + 204) - 0.3), v.eye[2] - 3];
    const pos = (w) => from.map((c, j) => mix(c, to[j], w ** 1.6)), a = at(v, pos(u)), b = at(v, pos(Math.max(0, u - 0.12)));
    if (a.z < 4) continue;
    const len = Math.min(190, a.k * (1.1 + 0.8 * hash(i + 205)));
    out.push({ i, x: a.x, y: a.y, x0: b.x, y0: b.y, len, ang: Math.atan2(a.y - b.y, a.x - b.x) - Math.PI / 2 });
  }
  return out;
}

// one flat colour, no inner lines, no light effects: a silhouette of whatever is drawn through it. edge > 0 also rings it
const solid = (P, col, edge = 0) => {
  const keep = (o) => !o.add && (o.a1 ?? 1) > 0.6 && !o.soft;
  return {
    fill: (p, o = {}) => { if (keep(o)) P.fill(p, { col, ink: col, inkW: edge, wob: 0, step: o.step, z: o.z, clip: o.clip, cut: edge ? undefined : o.cut }); },
    line: (p, w, c, o = {}) => { if (keep(o)) P.line(p, (Array.isArray(w) ? w : [0, w, 0]).map((v) => v + (v ? edge : 0)), col, { wob: 0, step: o.step, z: o.z, clip: o.clip }); },
    with: (fn, draw) => P.with(fn, draw),
  };
};

// the impact card: two inks and nothing else. Rays out of the lock, the key, and his eyes
function sigil(F, t, card) {
  const gold = "#ffd96a", dark = "#04100a", bg = card === 1 ? gold : dark, fg = card === 1 ? dark : gold;
  const v = S.view(14.0), hole = at(v, S.HOLE), bow = at(v, S.BOW), r = hole.k * 5.1, hx = hole.x, hy = hole.y;
  F.cels((P) => {
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: bg, wob: 0 });
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * 6.283 + 0.1 * hash(i + 3), w = 0.02 + 0.05 * hash(i + 7), far = (q) => [hx + 1600 * Math.cos(q), hy + 1600 * Math.sin(q), 1];
      P.fill([[hx + r * 1.3 * Math.cos(a), hy + r * 1.3 * Math.sin(a), 1], far(a - w), far(a + w)], { col: fg, wob: 0, step: 60 });
    }
    for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; P.line([[hx + r * Math.cos(a), hy + r * Math.sin(a)], [hx + r * 1.17 * Math.cos(a), hy + r * 1.17 * Math.sin(a)]], [r * 0.16, r * 0.16], fg, { wob: 0 }); }
    P.fill(ell(hx, hy, r * 1.04, r * 1.04, 0, 48), { col: fg, wob: 0 });
    P.fill(ell(hx, hy, r * 0.78, r * 0.78, 0, 40), { col: bg, wob: 0 });
    P.fill(ell(hx, hy, r * 0.68, r * 0.68, 0, 40), { col: fg, wob: 0 });
    const dx = hx - bow.x, dy = hy - bow.y, key_ = { x: bow.x, y: bow.y, h: Math.hypot(dx, dy) * 1.05, ang: Math.atan2(-dx, dy), spin: 0, glow: 0 };
    greatKey(solid(P, bg, 16), key_);
    greatKey(solid(P, fg), key_);
  });
  F.cels((P) => {
    P.fill(ell(350, 330, 370, 190, 0, 40), { col: bg, wob: 0 });
    A.gaze(P, 350, 320, 1.15, fg, bg);
  }, still());
}

// the dial she sits over: it turns with every click of the key. near says which half to draw
function dial(P, x, y, r, turn, near, col, a1) {
  if (a1 <= 0) return;
  const pt = (a, k) => [x + r * k * Math.cos(a), y + r * k * 0.17 * Math.sin(a)];
  const arc = (k, w) => P.line(Array.from({ length: 25 }, (_, i) => pt((near ? 0 : Math.PI) + (Math.PI * i) / 24, k)), [w, w], col, { a1, wob: 0 });
  arc(1, 4.5); arc(0.78, 2.2);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283 + turn; if (Math.sin(a) > 0 === near) P.line([pt(a, 0.8), pt(a, i % 4 ? 0.9 : 0.99)], [i % 4 ? 2.4 : 5, 1], col, { a1, wob: 0 }); }
}

// a key that comes past the lens, g seconds after the flick
function lensKey(P, g, i, sx = 560, sy = 440) {
  const v = inCubic(ramp(0.02 + 0.07 * i, 0.46 + 0.07 * i, g));
  if (v <= 0 || v >= 1) return;
  const x = mix(sx, [-200, 260, 1500][i], v), y = mix(sy, [560, 860, 640][i], v), len = 70 + 460 * v;
  P.line([[mix(sx, x, 0.45), mix(sy, y, 0.45)], [x, y]], [0, len * 0.11], [1.3, 0.95, 0.3], { add: 0.7, soft: 14, a1: 0.35, wob: 0 });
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
        else A.figure(H.tinted(P, H.gilded()), { t: twos(t), ...at, arm: "lap", pitch: k, lid: 1, smirk: 0.2, wind: 1.5 });
      }, cam);
      F.cels((P) => {
        wheel(P, t, PUP[0], PUP[1] - 40 * e, mix(130, 270, e), mix(46, 90, e), 11, 60, false);
        if (t >= 1.38) glint(P, at.x - 20, at.y - 40, 90 * (1 - ramp(1.38, 1.52, t)), 1.2);
      }, cam);
      return { bloom: 0.55 };
    }
    // he is there, and does nothing: the keys fly, the ground splits, the stones leave it. Then the eyes open
    const a = t - 2.0, cam = { x: 640, y: mix(300, 360, outCubic(a / 0.9)), zoom: mix(1.3, 1.02, outCubic(a / 0.9)) }, at = { x: 640, y: 356, h: 640 };
    const d = twos(t), m = 1 - smooth(0.04, 0.3, twos(a, 24)), wake = outCubic(ramp(2.4, 2.56, twos(t, 24)));
    sky(F, t, {}, { ...cam, zoom: 1 + (cam.zoom - 1) * 0.4 });
    F.cels((P) => {
      const night = smooth(0, 0.35, a);
      dim(P, 0.45 * night); A.moon(P, 640, 310 - 30 * night, 318, night);
      observatory(night > 0.5 ? unlit(P) : P, { x: 1050, y: 570, s: 0.8, t }); dunes(P, 0);
      for (let i = 0; i < 11; i++) { const g = outCubic(a / 0.8), an = (i / 11) * 6.283 + 0.3; key(P, { x: 640 + Math.cos(an) * (330 + 620 * g), y: 340 + Math.sin(an) * (260 + 330 * g), len: 90, ang: an - 1.57 + a * 3, kind: i, glow: 1 }); }
    }, cam);
    F.cels((P) => { A.cracks(P, 640, 612, 520, outCubic(a / 0.3)); A.stones(P, t, 640, 660, 440, 600, { k: 1.2 }); A.tongues(P, t, 640, 640, 270, 600, { a1: 0.55 * smooth(2.4, 2.7, t) }); motes(P, t * 0.4, 26); }, cam);
    const o = { t: d, ...at, arm: "lap", pitch: 1, lid: mix(1, 0.52, wake), smirk: 0.3 + 0.55 * smooth(2.62, 2.76, d), knit: 0.4, roll: -0.08 * smooth(2.5, 2.85, d), wind: 1.2 + 1.6 * Math.exp(-a * 3) };
    king(F, o, cam, { draw: (P, q) => A.figure(m > 0 ? H.tinted(P, H.gilded(m)) : P, q), mul: A.NIGHT.map((v) => mix(1, v, smooth(0.04, 0.45, a))), eyes: smooth(2.4, 2.5, t) * (1 - 0.65 * smooth(2.6, 2.9, t)) });
    F.cels((P) => {
      A.stones(P, t, 640, 660, 440, 600, { k: 1.2, front: true });
      burst(P, a, 640, 340, 60, 760, [2.4, 1.9, 0.7], 5);
    }, cam);
    return { bloom: a < 0.1 ? 0.45 : 0.85, flash: a < 0.03 ? 0.25 : 0, flashC: [1, 0.93, 0.7], vig: 0.55 };
  }],
  // on his throne of air, chin on the back of a flipper, looking down at us. Only his eyes come to us, and late
  [2.9, (F, t) => {
    const u = smooth(2.9, 4.6, t), d = twos(t), cam = { x: mix(548, 618, u), y: mix(346, 284, u), zoom: mix(0.84, 1.18, u), roll: mix(0.055, 0.01, u) }, bg = { x: 640, y: mix(355, 320, u), zoom: mix(1.04, 1.26, u), roll: cam.roll };
    const come = smooth(3.7, 4.0, d), grin = smooth(4.1, 4.3, d);
    sky(F, t, {}, bg);
    backlit(F, bg, 700, 290, 305);
    F.cels((P) => { const q = unlit(P); observatory(q, { x: 250, y: 590, s: 1.05, t }); armillary(q, { x: 1150, y: 430, s: 1.05, t: t * 1.6 }); dunes(P, 0); }, bg);
    F.cels((P) => { A.stones(P, t, 640, 800, 520, 760, { k: 1.1 }); A.tongues(P, t, 640, 760, 340, 720, { a1: 0.3 }); }, cam);
    king(F, { t: d, arm: "throne", pitch: 1, lid: mix(0.72, 0.56, come), look: [-11 * (1 - come), 3 * (1 - come)], smirk: 0.35 + 0.55 * grin, knit: 0.3, roll: -0.19 + 0.04 * smooth(3.7, 4.2, d), dy: 6, wind: 1.6 }, cam, { draw: A.bust, contour: 14, dx: 12 });
    F.cels((P) => { A.stones(P, t, 640, 800, 520, 760, { k: 1.1, front: true }); motes(P, t * 0.4, 30); }, cam);
    return { bars: 0.05 + 0.05 * u, bloom: 0.55, vig: 0.6 };
  }],
  // a held breath: nothing of him moves but one finger, that comes up slowly beside his face. It tips over: that is the blow
  [4.5, (F, t) => {
    const a = t - SNAP, snapped = a >= 0, neg = a >= 0.04 && a < 0.12, push = smooth(4.5, SNAP - 0.1, t);
    const cam = { x: 668 - 20 * push, y: 344 - 24 * push, zoom: snapped ? mix(1.12, 1.18, outCubic(a * 2)) : 1.26 + 0.14 * push, roll: snapped ? 0.035 : -0.06 };
    const d = twos(t, 24), up = smooth(4.62, 5.14, d), woke = smooth(SNAP, SNAP + 0.06, t);
    const o = { t: twos(t), arm: "finger", hand: raised(0.45 * woke - 0.1, up), pitch: 1, lid: mix(mix(0.9, 0.62, smooth(4.95, 5.25, d)), 0.4, woke), smirk: 0.35 + 0.6 * woke, knit: 0.3 + 0.6 * woke, roll: -0.08, wind: snapped ? 2.4 : 0.6, glow: 1 + 0.4 * woke };
    const AT = [790, 340], near = (P, q) => P.with((u, v) => [AT[0] + u - 640, AT[1] + v - 250, 1], () => A.bust(P, q));
    const [tx, ty] = A.tip(o.hand).map((v, i) => AT[i] + v - [640, 250][i]);
    sky(F, t, snapped ? { x: tx, y: ty, age: a * 1.6 } : {}, { x: 640, y: 300, zoom: 1.6 });
    if (!neg) {
      backlit(F, cam, 800, 292, 318, 1, 0.55);
      F.cels((P) => { A.stones(P, t, 790, 760, 470, 700, { k: 1.1 }); A.tongues(P, t, 790, 700, 300, 660, { a1: 0.3 + 0.3 * woke }); }, cam);
      king(F, o, cam, { draw: near, contour: 11 });
    } else {
      // the blow, in two drawings: him and the finger as one black shape, the eyes left open in it, the rays
      F.cels((P) => {
        near(solid(P, "#ffffff", 6), o);
        for (const m of [-1, 1]) {
          const q = (x, y) => [AT[0] + m * x, AT[1] + y - 250, 1];
          P.fill([q(146, 204), q(84, 224), q(26, 250), q(74, 254), q(116, 236)], { col: "#000000", wob: 0 });
        }
        for (let i = 0; i < 44; i++) { const b = (i / 44) * 6.283 + hash(i) * 0.1, r0 = 460 + 180 * hash(i + 9), w = 0.006 + 0.022 * hash(i + 4), at = (r, c) => [tx + r * Math.cos(c), ty + r * Math.sin(c)]; P.fill(sharp([at(r0, b), at(1700, b - w), at(1700, b + w)]), { col: "#ffffff", wob: 0 }); }
      }, cam);
    }
    if (!neg) F.cels((P) => {
      motes(P, snapped ? t : SNAP - 0.5 + (t - SNAP) * 0.15, 26, 1.6);
      const g = smooth(4.95, SNAP - 0.04, t);
      if (!snapped) { if (g > 0) glint(P, tx, ty - 4, 8 + 34 * g * g, g); return; }
      for (let i = 0; i < 3; i++) shock(P, a - i * 0.04, tx, ty, 260 + 270 * i, { w: 24 - 6 * i, seed: i * 3 });
      burst(P, a, tx, ty, 50, 800, [2.4, 1.9, 0.7], 9);
      whorl(P, tx, ty, 46, t * 9, 1 - ramp(0.15, 0.55, a));
      glint(P, tx, ty, 14 + 50 * Math.exp(-a * 9), 1);
    }, cam);
    if (snapped && !neg) F.sky("SPEED", { t, a: "#ffe9a8", aa: 0.9 * (1 - ramp(0.2, 0.6, a)), b: [tx, ty, 0.35, 0], blend: "over" });
    return { flash: snapped && a < 0.04 ? 0.07 : 0, flashC: [1, 0.95, 0.75], neg: neg ? 1 : 0, bars: snapped ? 0.04 : 0.12, bloom: neg ? 0.2 : 0.6, zoomBlur: snapped && !neg ? 0.012 * Math.exp(-a * 9) : 0, zoomAt: [0.33, 0.62], vig: 0.6 };
  }],
  // the wide: the whole sky is a cabinet, drawn open rank on rank behind him. He does not move; one finger comes up, and turns
  [6.0, (F, t) => {
    const a = t - SNAP, u = ramp(6, 7.2, t), cam = { x: 640, y: mix(420, 340, smooth(6, 7.2, t)), zoom: mix(1.3, 1.02, outCubic(u)), roll: mix(-0.02, 0.01, u) };
    const d = twos(t, 24), turn = smooth(6.8, 7.15, d);
    const o = { t: twos(t), x: 836, y: 400, h: 668, arm: "finger", hand: raised(mix(0.35, 0, smooth(6.0, 6.4, d)) + 0.3 * turn), pitch: 1, lid: 0.54, smirk: 0.5 + 0.4 * smooth(6.8, 7.0, d), knit: 0.4, roll: -0.08, wind: 2.2 };
    const [tx, ty] = tipAt(o);
    sky(F, t, { x: 900, y: 360, age: a * 0.95 - 0.25, army: true }, cam);
    F.cels((P) => drawers(P, t), cam);
    backlit(F, cam, 812, 316, 238, 1, 0.24);
    F.cels((P) => { observatory(unlit(P), { x: 250, y: 600, s: 0.72, t }); dunes(P, 0); }, cam);
    F.cels((P) => { shadow(P, 870, 660, 180); A.cracks(P, 870, 662, 360, 0.8); A.stones(P, t, 850, 660, 320, 540); A.tongues(P, t, 842, 650, 230, 610, { a1: 0.5 }); motes(P, t * 0.4, 30); }, cam);
    king(F, o, cam, { contour: 13 });
    F.cels((P) => { A.stones(P, t, 850, 660, 320, 540, { front: true }); whorl(P, tx, ty, 38, t * 9, turn); glint(P, tx, ty, 16, 0.9); }, cam);
    return { bloom: 0.7, vig: 0.6 };
  }],
  // low and close: the finger turns over, once, and the first keys leave past the lens. Nothing else of him moves
  [7.2, (F, t) => {
    const a = t - SNAP, u = ramp(7.2, 8.2, t), d = twos(t, 24), cam = { x: 640 - 20 * u, y: 360 - 16 * u, zoom: 1.02 + 0.07 * u, roll: -0.07 };
    const g = t - 7.6, go = smooth(7.56, 7.66, d);
    const o = { t: twos(t), x: 962, y: 446, h: 900, arm: "finger", hand: raised(0.3 - 0.7 * go), pitch: 1, lid: mix(0.62, 0.44, go), smirk: 0.5 + 0.45 * go, knit: 0.4 + 0.4 * go, roll: -0.06, wind: 2 + go, glow: 1 + 0.3 * go };
    const [tx, ty] = tipAt(o);
    sky(F, t, { x: 900, y: 360, age: a * 0.95 - 0.25, army: true }, { x: 640, y: 290, zoom: 1.35 + 0.1 * u, roll: -0.07 });
    F.cels((P) => drawers(P, t), cam);
    backlit(F, cam, 918, 372, 372, 1, 0.34);
    F.cels((P) => { observatory(unlit(P), { x: 180, y: 720, s: 0.95, t }); dunes(P, 0, false); }, cam);
    if (g > 0) F.cels((P) => lensKey(P, g, 2, tx, ty), cam);
    F.cels((P) => { motes(P, t * 0.4, 30, 1.4); A.stones(P, t, 884, 720, 330, 640, { k: 1.4 }); A.tongues(P, t, 884, 690, 250, 660, { a1: 0.45 + 0.25 * go }); }, cam);
    king(F, o, cam, { contour: 14, dx: 11 });
    // the turn of one finger sends a ring and a first line of keys out to the drawers, three of them over the lens
    F.cels((P) => {
      glint(P, tx, ty, 18 + 28 * Math.max(0, 1 - Math.abs(g) / 0.2), 1);
      whorl(P, tx, ty, 40, t * 9, 1 - smooth(7.9, 8.1, t));
      A.stones(P, t, 884, 720, 330, 640, { k: 1.4, front: true });
      if (g <= 0) return;
      shock(P, g, tx, ty, 210, { w: 14 });
      burst(P, g, tx, ty, 26, 520, [2.4, 1.9, 0.7], 21);
      for (let i = 0; i < 14; i++) { const v = outCubic((g - i * 0.016) * 2.4); if (v > 0) key(P, { x: mix(tx, 40 + 62 * i, v), y: mix(ty, 60 + 80 * hash(i), v) - 90 * Math.sin(v * 3.14), len: 46, ang: 1.6 + 2 * v + i, kind: i, glow: 0.8 }); }
      for (let i = 0; i < 2; i++) lensKey(P, g, i, tx, ty);
    }, cam);
    return { bloom: 0.75, bars: 0.05, vig: 0.6 };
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
    backlit(F, cam, 212, 300, 196, 1, 0.1);
    F.cels((P) => { observatory(P, { x: 1110, y: 590, s: 0.5, t }); dunes(P, 0); shadow(P, 245, 618, 110); }, cam);
    F.cels((P) => volley(P, a + 0.35), cam);
    // one finger dropped a little, and they are all loosed. He does not watch them go
    const d = twos(t, 24), go = smooth(8.72, 8.84, d);
    const o = { t: twos(t), x: 215, y: 385, h: 470, mirror: true, arm: "finger", hand: raised(0.45 * (1 - go)), pitch: 1, lid: 0.52, smirk: 0.8, knit: 0.5, roll: 0.07, wind: 3 };
    F.cels((P) => { A.stones(P, t, 215, 640, 210, 420); A.tongues(P, t, 215, 610, 160, 440, { a1: 0.45 }); }, cam);
    king(F, o, cam, { dx: 10 });
    F.cels((P) => { const [tx, ty] = tipAt(o); glint(P, tx, ty, 16 + 30 * Math.exp(-Math.max(0, t - 8.8) * 9), 1); A.stones(P, t, 215, 640, 210, 420, { front: true }); }, cam);
    return { bloom: 1.0, bars: 0.07, flash: a < 0.03 ? 0.5 : 0, flashC: [1, 0.9, 0.6], zoomBlur: 0.03 * Math.exp(-a * 12), zoomAt: [0.35, 0.45], vig: 0.55 };
  }],
  // the eyes, lit in the shade of the turban, never all the way open. The keys go past them
  [9.3, (F, t) => {
    const a = t - 9.3, cam = { x: 640, y: 266 - 4 * a, zoom: mix(2.12, 2.4, outCubic(a / 0.9)), roll: 0.07 };
    const wake = outCubic(ramp(9.42, 9.62, twos(t, 24)));
    sky(F, t, { age: 6 }, { x: 640, y: 250, zoom: 1.5 });
    F.cels((P) => {
      for (let i = 0; i < 12; i++) { const x0 = i % 2 ? 330 + 110 * hash(i) : 850 + 110 * hash(i), y = ((a * (1400 + 700 * hash(i)) + 900 * hash(i + 3)) % 1000) - 200, x = x0 - y * 0.05; P.line([[x + 12, y - 220], [x, y]], [0, 16], [1.5, 1.1, 0.35], { add: 0.7, soft: 16, a1: 0.6, wob: 0 }); key(P, { x, y, len: 110 + 70 * hash(i + 6), ang: 0.1, kind: i, glow: 0.7 }); }
      dim(P, 0.5); A.halo(P, 640, 250, 260, [0.12, 0.62, 0.32], 0.7);
    }, cam);
    F.cels((P) => { const o = { t: twos(t), pitch: 0.8, lid: mix(0.9, 0.47, wake), smirk: 0.8, knit: 0.5 + 0.5 * wake, glow: 1.15 + 0.5 * smooth(9.55, 9.8, t), wind: 2.6 }; A.head(A.lowkey(P, A.NIGHT), o); }, still(cam));
    F.cels((P) => {
      const k = smooth(9.5, 9.64, t) * (1 - 0.5 * smooth(9.8, 10.2, t));
      for (const m of [-1, 1]) { const x = 640 + m * 72; P.line([[x - 68, 229], [x, 232], [x + 68, 229]], [0, 2, 0], [0.8, 2.3, 1.2], { add: 1, soft: 2, a1: 0.7 * k, wob: 0 }); }
    }, still(cam));
    rain(F, t, 0.1);
    return { bars: 0.14, bloom: 1.15, vig: 0.65 };
  }],
  // eleven locks in the dark, eleven keys
  [10.2, (F, t) => {
    const last = LOCKS_AT[10], a = t - last, after = a >= 0.075;
    const cam = { x: 640, y: mix(318, 350, smooth(10.2, 11.4, t)), zoom: mix(0.96, 1.1, smooth(10.2, 11.45, t)), roll: -0.035 };
    const shut = LOCKS_AT.filter((v) => v <= t).length / 11;
    const at = { x: 660, y: 262, h: 628 }, d = twos(t, 24);
    if (a >= 0.035 && !after) {
      bare(F, t, at, cam);
      return { bloom: 0.15, grain: 0.05 };
    }
    // the eleventh waits a beat: a held breath close under him, the last key standing on one finger
    if (t >= 11.4 && t < 11.56) {
      const g = ramp(11.4, 11.56, t), close = { x: 640, y: mix(325, 305, g), zoom: 1.0 + 0.1 * g, roll: 0.05 };
      const o = { t: twos(t), x: 700, y: 448, h: 570, arm: "finger", hand: raised(0), pitch: 1, lid: mix(0.8, 0.42, smooth(11.46, 11.54, d)), smirk: 0.45, knit: 0.9, roll: -0.05, wind: 1 };
      const [tx, ty] = tipAt(o);
      sky(F, t, { age: 7, cab: 0.5 }, { x: 640, y: 260, zoom: 1.6, roll: 0.05 });
      backlit(F, close, 690, 340, 300, 1, 0.45);
      F.cels((P) => { for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.283 + 0.2, r = mix(760, 420, outCubic(g)); P.line([[640 + 1.5 * r * Math.cos(an), 300 + r * Math.sin(an)], [640 + 0.9 * r * Math.cos(an), 300 + 0.6 * r * Math.sin(an)]], [0, 9], [1.6, 1.25, 0.45], { wob: 0 }); } }, close);
      F.cels((P) => A.stones(P, t, 700, 700, 340, 620, { k: 1.3 }), close);
      king(F, o, close, { eyes: smooth(11.48, 11.55, t), contour: 14, dx: 11 });
      F.cels((P) => { glint(P, tx, ty - 6, 18 + 34 * g, 1); key(P, { x: tx + 1.5 * Math.sin(t * 60) * g, y: ty - 128, len: 112, kind: 1, glow: 1.2, flat: 0.8 + 0.2 * Math.cos(g * 5) }); whorl(P, tx, ty - 8, 46, t * 16, 0.9); }, close);
      return { bloom: 0.8, bars: 0.12, vig: 0.65 };
    }
    // when the last has shut he has already looked away: closer, lower, his head turned, while the chain is still ringing
    const w = smooth(last + 0.075, 12.5, t), face = after ? { x: 660, y: mix(320, 296, w), zoom: mix(1.1, 1.24, w), roll: 0.045 } : cam;
    const gone = d >= 11.98, n = LOCKS_AT.filter((v) => v - 0.04 <= d).length - 1, seen = n < 0 ? 0 : BED[n][3];
    const o = !after && t < 11.4
      // chin on his flipper: only his eyes go to each lock as it shuts
      ? { t: twos(t), ...at, arm: "throne", pitch: 1, lid: n === 9 ? 0.5 : 0.62, look: [12 * seen, 6], smirk: 0.4 + 0.02 * n, knit: 0.35, roll: -0.17, wind: 1.6 }
      : { t: twos(t), ...at, arm: after ? "lap" : "finger", hand: raised(0.6), pitch: 1, lid: gone ? 0.66 : 0.44, smirk: 0.95, knit: after ? 0.45 : 0.7, roll: gone ? 0.06 : -0.07, turned: gone ? 1 : 0, wind: gone ? 2.6 : 1.6, glow: 1.3 };
    sky(F, t, { age: 7, cab: 0.3 }, { x: 640, y: 300, zoom: after ? 1.25 + 0.1 * w : 1.1 });
    backlit(F, face, 652, 228, 196 + 108 * shut, 0.3 + 0.7 * shut, 0.3);
    F.cels((P) => {
      const sand = (pts, col, col2, y0, rim) => P.fill(pts, { col, col2, grad: [640, y0, 640, y0 + 260], ink: INK, inkW: 2.4, rim, rimW: 5, rimDir: [0, -1], tex: 0.4 });
      sand([[-200, 486], [130, 462], [420, 500, 1], [690, 516], [960, 470, 1], [1180, 456], [1500, 490], [1500, 900, 1], [-200, 900, 1]], "#10523a", "#041b12", 456, "#e8c468");
      sand([[-200, 640], [250, 668], [520, 690, 1], [860, 660], [1140, 636, 1], [1500, 668], [1500, 900, 1], [-200, 900, 1]], "#052216", "#010705", 640, "#8a6a24");
    }, cam);
    F.cels((P) => { shadow(P, 668, 570, 170); A.stones(P, t, 662, 580, 310, 520, { k: 0.9 }); A.tongues(P, t, 662, 560, 220, 560, { a1: 0.45 }); }, face);
    king(F, o, face, { dy: -5 });
    F.cels((P) => {
      if (t >= 11.56 && !after) { const [tx, ty] = tipAt(o); glint(P, tx, ty, 30, 1); }
      A.stones(P, t, 662, 580, 310, 520, { k: 0.9, front: true });
    }, face);
    F.cels((P) => { ring(P, t); quake(P, a, 640, 640, 760); }, cam);
    return { bloom: 0.75, flash: a >= 0 && a < 0.035 ? 0.35 : 0, flashC: [1, 0.94, 0.72], vig: 0.6 };
  }],
  // the sky unlocks, in one move through real space: the tower key is shot up into the sky's keyhole, a ring of drawers for each
  // click, then it goes home and the wave takes the whole vault overhead; the sky parts along its seam and the dawn comes in.
  // His feet never move. One finger turns, without his looking, and the great key turns
  [12.5, (F, t) => {
    const card = t >= UNLOCK - 1e-6 && t < UNLOCK + 2 / 24 - 1e-4 ? (t < UNLOCK + 1 / 24 - 1e-4 ? 1 : 2) : 0;
    const d = twos(t, 24), after = t >= UNLOCK + 2 / 24 - 1e-4;
    const [x, y, h] = [1, 2, 3].map((j) => S.spline(after ? AWE : STAND, t, j));
    F.jolt = shake(t, [...HITS, [S.SEAT, 16, 0.12], [14.625, 16, 0.14]]);
    const [c1, c2, c3] = S.turns(t), [k1, k2, k3] = S.turns(d), seated = smooth(S.SEAT - 0.04, S.SEAT + 0.08, d);
    if (card) {
      sigil(F, t, card);
      return { bloom: 0.15, grain: 0.06, vig: 0, fringe: 0, bars: 0.05 };
    }
    const v = S.view(t), day = S.dawn(t), hole = at(v, S.HOLE);
    S.paint(F, t, v);
    const her = { t: twos(t), x, y, h, mirror: true, arm: "finger", pitch: 1, rim: day > 0.5 ? "#ff9a4a" : "#ffe08a", ...(after
      // the blow is a flick of two drawings; then nothing of him moves while the sky comes apart behind him
      ? { hand: raised(0.75 - 1.05 * smooth(14.55, 14.62, d)), lid: mix(0.46, 0.4, smooth(14.6, 14.75, d)), smirk: 0.95, knit: 0.8, roll: -0.08, wind: 3.4, glow: 1.2 + 0.4 * day }
      : { hand: raised(-0.3 + 0.35 * (k1 + k2 + k3), smooth(12.56, 12.88, d)), lid: mix(0.68, 0.48, seated), smirk: 0.45 + 0.4 * k3, knit: 0.35 + 0.4 * k3, roll: -0.09, wind: 1.6 + 1.6 * seated, glow: 1 + 0.3 * seated }) };
    const [tx, ty] = tipAt(her), feet = y + h * 0.44;
    const roll = { x: 640, y: 360, roll: v.roll * 0.35 };
    const flock = after ? flight(t, v) : [];
    // behind him: the key's trail, the blade of light on the seam, the far keys
    F.cels((P) => {
      if (t > 12.8 && t < S.SEAT + 0.05) {
        const q = [0, 0.04, 0.08, 0.13].map((back) => at(v, S.keyPose(t - back).bow)), w = Math.min(120, q[0].k * 1.6);
        // one glow down the path and two brush lines beside it, across the way it flies
        const ex = q[0].x - q[2].x, ey = q[0].y - q[2].y, el = Math.hypot(ex, ey) || 1, fast = Math.min(1, el / 120);
        for (const [off, k, a1] of [[0, 1, 0.45], [-2.6, 0.16, 0.9], [2.6, 0.16, 0.9]]) P.line(q.map((p) => [p.x - (ey / el) * off * p.k, p.y + (ex / el) * off * p.k]), [w * k, w * k * 0.6, w * k * 0.25, 0], [1.6, 1.15, 0.35], { add: 0.8, soft: off ? 3 : 18, a1: a1 * fast, wob: 0 });
      }
      const zip = outCubic(ramp(14.45, 14.6, t)), fade = 1 - smooth(14.66, 14.82, t);
      if (zip > 0 && fade > 0) {
        const pts = Array.from({ length: 21 }, (_, i) => { const a = S.E + (i / 20 - 0.5) * 4.2 * zip; return at(v, [0, (S.R - 1.2) * Math.sin(a), -(S.R - 1.2) * Math.cos(a)]); }).filter((p) => p.z > 2).map((p) => [p.x, p.y]);
        if (pts.length > 2) {
          P.line(pts, [20, 90 * fade, 20], [1.6, 0.8, 0.2], { add: 1, soft: 44, a1: 0.7 * fade, wob: 0 });
          P.line(pts, [3, 18 * fade, 3], [3, 2.5, 1.5], { wob: 0 });
        }
      }
      flock.filter((q) => q.i % 3).forEach((q) => key(P, { x: q.x, y: q.y, len: q.len * 0.8, ang: q.ang, kind: q.i, glow: 0.4 }));
      // the dawn stands behind him as his disc, and every key is a dark blade against it
      if (t >= 14.64) A.moon(P, x + 6, y - h * 0.17, h * 0.4 * outBack(ramp(14.64, 14.86, t)), 1, ["#ffd58a", "#f08a34"]);
      crown(P, t - 14.64, x, y - h * 0.08, t);
    });
    // the world goes dim round him, and the ground lets its stones go
    const sun = day > 0.5, light = sun ? "#ffe6b0" : "#ffe08a", metal = sun ? "#ffd070" : "#d29c2e";
    F.cels((P) => {
      if (day < 1) P.fill(ell(x, y - h * 0.1, h * 0.52, h * 0.62), { col: "#050302", a1: 0.62 * (1 - day), soft: h * 0.26, wob: 0 });
      if (!sun) A.halo(P, x + 8, y - h * 0.16, h * 0.34, [0.6, 0.42, 0.12], 0.5 * seated);
      A.stones(P, t, x, feet, h * 0.52, h * 0.8, { rim: light });
      A.tongues(P, t, x, feet, h * 0.36, h * 0.92, { a1: 0.3 + 0.3 * seated, col: sun ? [1.5, 0.55, 0.16] : [1.0, 0.72, 0.22] });
    }, roll);
    // held out of the gold behind: a heavy dark contour, then one lit edge on the side the light is on
    const to = sun ? at(v, [0, 4.9, -35]) : hole, lx = sun ? 1 : to.x - x, ly = sun ? -0.5 : to.y - y, ll = Math.hypot(lx, ly) || 1, lit = t > S.SEAT - 0.02 ? 1 : 0.6;
    const turn = c1 + c2 + c3 + t * 0.5;
    F.cels((P) => {
      dial(P, x, y + h * 0.43, h * 0.4, turn, false, metal, 0.9);
      const n = P.queue.length;
      A.figure(H.tinted(P, () => "#010604"), her);
      for (const q of P.queue.slice(n)) q.inkW = 12;
      P.with((u, w) => [u + (11 * lit * lx) / ll, w + (11 * lit * ly) / ll], () => A.figure(solid(P, light), her));
    }, still(roll));
    F.cels((P) => {
      const tone = (from, to) => from.map((v, i) => mix(v, to[i], day));
      A.figure(A.lowkey(P, tone(A.NIGHT, A.DUSK), tone(A.PALE, A.DUSK_PALE)), her);
      A.eyeGlow(P, her, smooth(S.SEAT, S.SEAT + 0.1, t) * (1 - 0.3 * smooth(14.9, 15.1, t)) * (after ? 1 : 0.7));
      dial(P, x, y + h * 0.43, h * 0.4, turn, true, metal, 0.9);
    }, still(roll));
    F.cels((P) => {
      const root = at(v, [10.6, 0, -8.6]);
      quake(P, t - 12.46, root.x, root.y, 330);
      for (let i = 0; i < 60; i++) {
        const g = (t - 12.46 - 0.08 * hash(i + 61)) / (0.3 + 0.25 * hash(i + 5));
        if (g <= 0 || g >= 1) continue;
        const vx = 520 * (hash(i) - 0.5), up = 90 + 260 * hash(i + 17), r = 2.5 + 7 * hash(i + 23) * (1 - g);
        P.fill(ell(root.x + vx * g, root.y - up * 4 * g * (1 - g), r, r * 0.8, 0, 8), { col: i % 3 ? "#d0ab55" : "#7d6428", ink: "#04100a", inkW: 1.4, wob: 0.4 });
      }
      burst(P, t - S.SEAT, hole.x, hole.y, 40, 620, [2.4, 1.9, 0.7], 5); shock(P, t - S.SEAT, hole.x, hole.y, 260, { w: 24, seed: 3 });
      for (const [t0, r] of [[13.5, 190], [13.75, 250]]) { shock(P, t - t0, hole.x, hole.y, r, { w: 18, seed: t0 * 7 }); burst(P, t - t0, hole.x, hole.y, 24, r * 2.2, [2.4, 1.9, 0.7], t0 * 7); }
      if (t >= S.SEAT) glint(P, hole.x, hole.y, 90 * Math.max(0, 1 - (t - S.SEAT) / 0.2) + 1, 1);
      burst(P, t - UNLOCK - 2 / 24, hole.x, hole.y, 46, 900, [2.4, 1.9, 0.7], 3);
      // the finger and the key turn together
      const clicks = [13.5, 13.75, 13.92].reduce((k, c) => Math.max(k, t >= c ? 1 - (t - c) / 0.2 : 0), 0);
      whorl(P, tx, ty, h * 0.075, t * 9, after ? 1 - smooth(14.62, 14.8, t) : Math.max(clicks, 0.6 * smooth(12.86, 13.0, t)));
      glint(P, tx, ty, 12 + 30 * clicks + 40 * Math.max(0, 1 - Math.abs(t - 14.6) / 0.12), smooth(12.8, 12.9, t));
      flock.filter((q) => !(q.i % 3) && Math.hypot(q.x - x, q.y - (y - h * 0.12)) > h * 0.45).forEach((q) => { // none across his face
        P.line([[q.x0, q.y0], [q.x, q.y]], [0, q.len * 0.13], [1.5, 1.05, 0.3], { add: 0.7, soft: 12, a1: 0.45, wob: 0 });
        key(P, { x: q.x, y: q.y, len: q.len, ang: q.ang, kind: q.i, glow: 0.5 });
      });
      A.stones(P, t, x, feet, h * 0.52, h * 0.8, { rim: light, front: true });
      motes(P, t * 0.5, after ? 40 : 24, after ? 1.3 : 1);
    });
    const a = t - UNLOCK - 2 / 24, s = t - S.SEAT, torn = t - 14.625;
    return { bloom: mix(0.8, 0.55, day), knee: 0.8, bars: 0.05, vig: mix(0.55, 0.68, day), flash: s >= 0 && s < 1 / 24 ? 0.14 : torn >= 0 && torn < 0.08 ? 0.16 * (1 - torn / 0.08) : 0, flashC: [1, 0.9, 0.62], zoomBlur: torn >= 0 ? 0.022 * Math.exp(-torn * 14) : a >= 0 ? 0.045 * Math.exp(-a * 11) : s >= 0 ? 0.035 * Math.exp(-s * 14) : 0, zoomAt: [hole.x / 1280, 1 - hole.y / 720], tint: [1 + 0.05 * day, 1, 1 - 0.05 * day] };
  }],
  // dawn: he has already turned his back on it. Late, and only as far as he must, he looks over his shoulder
  [15.2, (F, t) => {
    const u = ramp(15.2, 16.4, t), d = twos(t), cam = { x: 772 - 46 * u, y: 262 - 28 * u, zoom: 1.0 + 0.17 * u, roll: -0.075 }, bg = { x: 640, y: 320, zoom: 1.08 + 0.08 * u, roll: -0.075 };
    const d24 = twos(t, 24), round = d24 >= 15.71 - 1e-4, smear = d24 >= 15.66 - 1e-4 && d24 < 15.75;
    sky(F, t, { age: 10, door: 1 }, bg);
    F.cels((P) => { leaves(P, 1); }, bg);
    F.cels((P) => { P.with((x, y) => [x, y + 70], () => { observatory(P, { x: 1000, y: 590, s: 0.5, k: 1, t }); dunes(P, 1); }); motes(P, t * 0.5, 44, 1.3); }, bg);
    const turn = 0.55 * smooth(15.27, 15.42, d24), o = { t: d, wind: 1.8, rim: "#ffb04a", turn }, mid = 716;
    const man = (P, q) => P.with((x, y) => [mid + (x - 640) * 0.73 * (smear ? 0.88 : 1), 246 + (y - 260) * 0.73, 0.73], () => {
      A.back(P, q);
      if (round) A.head(P, { ...q, turned: 1, pitch: 0.7, lid: mix(0.66, 0.46, smooth(15.82, 16.05, d24)), smirk: 0.95, knit: 0.6, roll: 0.05, glow: 1.3 });
      else A.nape(P, q);
    });
    F.cels((P) => army(P, 1, mid, 370, t, d24 - 15.36), cam);
    F.cels((P) => { A.tongues(P, t, mid, 640, 260, 640, { a1: 0.4, col: [1.6, 0.6, 0.16] }); A.stones(P, t, mid, 700, 420, 620, { k: 1.2, rim: "#ffb04a" }); }, cam);
    king(F, o, cam, { draw: man, mul: A.DUSK, pale: A.DUSK_PALE, light: "#ffc060", dx: 8, dy: -9, contour: 14 });
    F.cels((P) => {
      const [u, v] = A.backTip(turn), x = mid + (u - 640) * 0.73, y = 246 + (v - 260) * 0.73;
      whorl(P, x, y, 34, t * 9, smooth(15.26, 15.36, t) * (1 - smooth(15.66, 15.86, t)));
      glint(P, x, y, 12 + 34 * Math.max(0, 1 - Math.abs(t - 15.4) / 0.14), 1);
      A.stones(P, t, mid, 700, 420, 620, { k: 1.2, rim: "#ffb04a", front: true });
    }, cam);
    return { bars: 0.05, bloom: 0.9, tint: [1.06, 1, 0.94], vig: 0.6 };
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
      if (a < 0.74) A.figure(melt > 0 ? H.tinted(P, H.gilded(melt)) : P, { t: twos(t), ...at, arm: "lap", pitch: 1 - smooth(0.2, 0.7, d), rim: "#ffe08a", lid: a < 0.45 ? 0.56 : 1, smirk: 0.7, wind: 2, act: { snap: 5, keys: [[16.4, 0, 0, 0], [16.5, -0.08, -0.04, 0], [16.75, 0.05, 0.09, 0]] } });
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
