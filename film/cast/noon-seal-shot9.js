// Shot 9, the sun on the open flipper: a spark that lights only what it is turned to, then larger than he is, every shelf lit to the horizon.
// Light: the small sun, then the great one. Moving: the beam sweeping, the graph of pages waking, the swell, the held blaze, the nails closing.
import { flat } from "./hero-kit.js";
import { inCubic, outBack, outCubic, ramp, smooth, hash } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { fillAll, leaf, lib, LOOK } from "./noon-seal-kit.js";
import { AXE, axe, BLADE, INK, LAMP, ring, sun } from "./noon-seal.js";
import { backlit, cup, embers, eyeAt, flipper, giant, heat, sunfire } from "./noon-seal-shot8.js";

// one aisle with no top, running to the horizon uB.x; uB.y how far down it the light has run
const HALL = glsl`
void main() {
  vec2 p = sheet(), d = (p - vec2(640., uB.x)) / 620.;
  float zw = 1.5 / max(abs(d.x), 1e-4), zf = d.y > 0. ? .6 / d.y : 1e4, z = min(zw, zf);
  vec3 c;
  if (zw < zf) {
    float y = d.y * zw, row = floor(y * 5.), bk = floor(zw * 17. + hash(vec2(row, 3.)) * 9.), side = step(0., d.x);
    vec2 id = vec2(bk, row + side * 41.);
    float fy = fract(y * 5.), fz = fract(zw * 17. + hash(vec2(row, 3.)) * 9.);
    float spine = step(.16, fy) * step(fy, .55 + .4 * hash(id)) * step(.1, fz);
    float h = hash(id + 7.);
    vec3 tint = h < .34 ? vec3(.5, .1, .16) : h < .6 ? vec3(.08, .24, .34) : h < .82 ? vec3(.2, .13, .4) : vec3(.55, .3, .1);
    c = mix(vec3(.05, .02, .05), tint, spine);
    c += vec3(.45, .3, .08) * spine * step(.62, hash(id + 2.)) * step(abs(fy - .42), .03);
    c = mix(c, vec3(.2, .09, .08), step(fy, .14));
    c = mix(c, vec3(.11, .045, .06), step(abs(fract(zw * .9) - .5), .045));
  } else {
    float x = d.x * zf;
    c = mix(vec3(.16, .07, .07), vec3(.27, .13, .09), step(.5, fract((floor(x * 3.) + floor(zf * 3.)) * .5)));
    c = mix(c, vec3(.07, .03, .05), step(.95, fract(x * 3.)) + step(.95, fract(zf * 3.)));
  }
  float lit = smoothstep(uB.y + 1.5, uB.y - 1.5, z), front = exp(-abs(z - uB.y) * 1.3) * step(uB.y, 22.);
  c *= .22 + lit * (1.1 + 1.9 * exp(-z * .35));
  c = mix(c, c * vec3(1.35, .92, .55) + vec3(.07, .03, 0.), lit);
  c += vec3(.9, .55, .14) * front * (.4 + 2. * c.r);
  c = mix(c, vec3(1.2, .72, .22), lit * (1. - exp(-max(z - 2., 0.) * .09)));
  float far = exp(-length(d * vec2(1.6, 3.)) * 5.);
  c += vec3(1.3, .9, .35) * far * uB.w;
  o = vec4(c, 1);
}`;
const ready = (F) => { if (!F.air.NS_HALL) F.shader("NS_HALL", HALL); };

// the pages as points of a graph, hung in depth and joined to their two nearest
const NODES = Array.from({ length: 58 }, (_, i) => { const z = 1 + 3.2 * ((i * 0.618034) % 1); return [(hash(i + 301) - 0.5) * 2600, -520 + 820 * hash(i + 302), z]; });
const EDGES = NODES.flatMap((p, i) => NODES.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] - q[2]) * 400), j]).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 2).map(([, j]) => [i, j]));
function graph(P, t, [ox, oy], lit, { size = 1, clear = () => false } = {}) {
  const at = NODES.map(([x, y, z]) => [ox + x / z, oy + y / z, 1 / z]);
  for (const [i, j] of EDGES) {
    const k = Math.min(lit(at[i]), lit(at[j])), w = 2.5 + 3.5 * Math.min(at[i][2], at[j][2]), q = [at[i].slice(0, 2), at[j].slice(0, 2)];
    if (clear(at[i]) || clear(at[j])) continue;
    if (k > 0.05) P.line(q, [w * 3 * k, w * 3 * k], [0.45, 0.27, 0.05], { add: 1, soft: 9 });
    P.line(q, [w, w], k > 0.05 ? [0.5 + 2 * k, 0.45 + 1.35 * k, 0.6 - 0.25 * k] : "#4a4894");
  }
  at.map((p, i) => [p, i]).filter(([p]) => !clear(p)).sort((a, b) => a[0][2] - b[0][2]).forEach(([[x, y, s], i]) => {
    const k = lit([x, y]);
    leaf(P, x, y, (30 + 80 * s) * size * (1 + 0.25 * k), 0.4 * Math.sin(i * 3 + t * 2), 0.1 + 0.9 * k, { tilt: 0.85 });
    P.fill(ring(x, y, (5 + 7 * s + 3 * k) * size, (5 + 7 * s + 3 * k) * size, 12), { col: k > 0.05 ? [2.6, 1.9, 0.8] : "#948fe0", ink: INK, inkW: 3 });
  });
}

function glint(P, x, y, r, col = [3, 2.6, 1.6]) { P.fill([[x - r, y], [x - r * 0.07, y - r * 0.07], [x, y - r], [x + r * 0.07, y - r * 0.07], [x + r, y], [x + r * 0.07, y + r * 0.07], [x, y + r], [x - r * 0.07, y + r * 0.07]].map((p) => [...p, 1]), { col, wob: 0 }); }

const SUNAT = [610, 368], WRIST = [800, 600], HZ = 500;

function palmShot(F, t) {
  const turn = mix(-3.0, -0.12, smooth(0.07, 0.56, t));
  const cam = { x: 640, y: mix(392, 376, t / 0.56), zoom: mix(1.14, 1.02, outCubic(ramp(0, 0.56, t))) };
  const lit = ([x, y]) => ramp(0.08, 0.14, t) * Math.max(0, 1 - Math.abs(Math.atan2(y - SUNAT[1], x - SUNAT[0]) - turn) / 0.5);
  lib(F, t, { light: [SUNAT[0] + 300 * Math.cos(turn), SUNAT[1] + 300 * Math.sin(turn)], k: 0.4, cam });
  F.cels((P) => {
    fillAll(P, "#07041c", 0.55);
    for (const [w, a] of [[0.34, 0.5], [0.16, 1]]) P.fill([[...SUNAT, 1], [SUNAT[0] + 1200 * Math.cos(turn - w), SUNAT[1] + 1200 * Math.sin(turn - w), 1], [SUNAT[0] + 1200 * Math.cos(turn + w), SUNAT[1] + 1200 * Math.sin(turn + w), 1]], { col: [0.3, 0.19, 0.05], add: 1, soft: 40, a1: a * ramp(0.06, 0.16, t), wob: 0 });
    graph(P, t, [640, 330], lit, { size: 0.7 });
  }, cam);
  const born = outBack(ramp(0.02, 0.2, t)), dip = 16 * Math.exp(-Math.max(0, t - 0.06) * 10) * Math.sin(t * 34);
  F.cels((P) => {
    P.light = [0.1, -0.99];
    flipper(P, WRIST[0], WRIST[1] + dip, 1.12, { shut: 0.26, lit: 0.35 + 0.65 * born });
    P.fill(ring(SUNAT[0], 540 + dip, 210, 40), { col: [0.6, 0.36, 0.08], add: 1, soft: 40, a1: born, wob: 0 });
    for (let i = 0; i < 3; i++) { const r = 60 + 420 * ramp(0.05 + 0.04 * i, 0.3 + 0.04 * i, t), a = 1 - ramp(0.08 + 0.04 * i, 0.3 + 0.04 * i, t); if (a > 0 && t > 0.05 + 0.04 * i) { const q = ring(...SUNAT, r, r * 0.9, 36); P.line([...q, q[0]], [9 * a, 9 * a], [2.4, 1.6, 0.5]); } }
    sun(P, SUNAT[0], SUNAT[1], (0.14 + 1.0 * born) * (1 + 0.05 * Math.sin(t * 30)), t * 1.6);
    const k = Math.sin(Math.PI * ramp(0.0, 0.2, t));
    if (k > 0) glint(P, ...SUNAT, 340 * k);
    embers(P, t + 1, 26, 71);
  }, cam);
  return { ...LOOK, bloom: 0.55, knee: 0.95, vig: 0.52 };
}

function hallShot(F, t) {
  ready(F);
  const u = t - 0.56, grow = outBack(ramp(0, 0.3, u)), run = 1 + 26 * inCubic(ramp(0.02, 0.36, u)), push = smooth(0, 0.46, u);
  const cam = { x: 640, y: mix(372, 356, push), zoom: mix(1.1, 1.02, outCubic(ramp(0, 0.2, u))) + 0.045 * push };
  // from a spark over the palm to wider than his head and shoulders, its lower edge just above the digits
  const R = mix(12, 216, grow), C = [380, 286 - R];
  F.sky("NS_HALL", { t, b: [HZ, run, 0, 0.3 + 0.7 * grow], ...cam });
  sunfire(F, t, C[0], C[1], R, cam);
  heat(F, t, C[0], C[1], grow, cam);
  F.cels((P) => {
    graph(P, t, [640, HZ - 130], ([x, y]) => ramp(Math.hypot(x - C[0], y - C[1]) - 60, Math.hypot(x - C[0], y - C[1]) + 60, 900 * ramp(0.04, 0.3, u)), { size: 0.55, clear: ([x, y]) => Math.hypot(x - C[0], y - C[1]) < R * 1.12 || (y > 380 && x > 250 && x < 1150) });
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832 + t * 0.35, w = 0.012 + 0.018 * hash(i + 3); P.fill([[C[0] + R * Math.cos(a), C[1] + R * Math.sin(a), 1], [C[0] + 1500 * Math.cos(a - w), C[1] + 1500 * Math.sin(a - w), 1], [C[0] + 1500 * Math.cos(a + w), C[1] + 1500 * Math.sin(a + w), 1]], { col: [0.3, 0.19, 0.05], add: 1, a1: grow * (0.4 + 0.6 * hash(i)), soft: 7, wob: 0 }); }
  }, cam);
  const K = 0.6, stand = (x, y) => [790 + (x - 640) * K, 752 + (y - 800) * K, K];
  F.cels((P) => {
    // his shadow runs down the floor at us
    P.fill([[610, 700], [950, 700], [1180, 830, 1], [380, 830, 1]], { col: "#14041a", a1: 0.62, soft: 16 });
    // shoulder to wrist left of the outline of his head, then the palm turned up, digits spread
    const ARM = [[640, 760], [430, 640], [384, 520], [404, 392], [500, 372], [530, 480], [610, 560], [800, 640], [800, 800]];
    for (const [dx, dy] of [[-7, -5], [7, -5], [0, -9]]) { const gold = flat(P, "#ffc23c", { a1: 1 }); gold.fill(ARM.map(([x, y]) => [x + dx, y + dy])); cup(gold, 372 + dx, 362 + dy, 1, {}); }
    const dark = { col: "#5a2c4a", col2: "#1a0a1a", grad: [330, 320, 470, 640], hard: 0.6, ink: INK, inkW: 6, rim: "#ffd468", rimW: 12, rimDir: [0, -1] };
    P.fill(ARM, dark);
    cup(P, 372, 362, 1, { o: { ...dark, grad: [-40, -40, 100, 280] } });
    P.fill(ring(372, 362, 110, 24), { col: [0.9, 0.55, 0.12], add: 1, soft: 22, a1: grow, wob: 0 });
  }, cam);
  for (const [dx, dy] of [[-10, -2], [10, -2], [0, -11]]) F.cels((P) => {
    const rim = flat(P, "#ffb22e", { a1: 1, wob: 0 }); rim.line = () => {};
    P.with(stand, () => P.with((x, y) => [x + dx, y + dy, 1], () => giant(rim, { t, shut: true })));
  }, cam);
  F.cels((P) => {
    P.with(stand, () => {
      giant(backlit(P, [0.5, 0.29, 0.33]), { t, open: 0.5 });
      for (const x of [576, 704]) {
        const [ex, ey] = eyeAt(x);
        P.fill([[ex - 24, ey - 2, 1], [ex, ey - 8], [ex + 24, ey - 2, 1], [ex, ey + 6]], { col: [3, 2, 0.45], wob: 0 });
        P.fill(ring(ex, ey, 56, 30), { col: [0.5, 0.28, 0.03], add: 1, soft: 28, wob: 0 });
      }
    });
    const held = (x, y) => [1090 + (x - 1085) * 0.62, 520 + (y - 420) * 0.62, 0.62], lamp = held(...LAMP);
    P.with(held, () => {
      axe(flat(P, "#1c0a20", { a1: 1 }), { t });
      // one gold edge round the whole crescent and down the haft, so the dark shape reads as an axe
      P.with(AXE, () => { for (const q of [BLADE.slice(0, 9), [[1006, 100], [950, 440], [884, 846]]]) P.line(q, [20, 20], "#ffc860"); });
      P.fill(ring(...LAMP, 40), { col: [2.4, 1.7, 0.6], wob: 0 });
    });
    glint(P, lamp[0], lamp[1], 30 + 7 * Math.sin(t * 20));
    embers(P, t + 0.5, 70, 9);
  }, cam);
  F.cels((P) => embers(P, t * 2, 8, 612), { zoom: 2.3 });
  return { ...LOOK, bloom: 0.5, knee: 1.0, vig: 0.42, flash: 0.55 * (1 - ramp(0, 0.1, u)), flashC: [1, 0.9, 0.6] };
}

function closeShot(F, t) {
  const u = t - 1.04, shut = smooth(0, 0.16, u);
  const cam = { x: 640, y: 400, zoom: mix(1.16, 1.3, inCubic(ramp(0, 0.16, u))) };
  lib(F, t, { light: SUNAT, k: 1.2, cam });
  sunfire(F, t, SUNAT[0], SUNAT[1], mix(290, 150, inCubic(ramp(0.02, 0.16, u))), cam);
  heat(F, t, SUNAT[0], SUNAT[1], 1, cam);
  F.cels((P) => {
    P.light = [0.1, -0.99];
    flipper(P, 790, 604, 1.2, { shut: 0.26 + shut * 0.66, lit: 1 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 640 + s * (330 + 40 * i - 90 * shut), y = 300 + 90 * i; P.line([[x + s * 110, y - 40], [x, y]], [0, 9], "#fff2c0", { a1: shut }); }
    embers(P, t * 1.6, 40, 5);
  }, cam);
  return { ...LOOK, bloom: 0.45, knee: 1.0, zoomBlur: 0.09 * inCubic(ramp(0.06, 0.16, u)), zoomAt: [0.5, 0.55] };
}

export function shot9(F, t) { return t < 0.56 ? palmShot(F, t) : t < 1.04 ? hallShot(F, t) : closeShot(F, t); }
