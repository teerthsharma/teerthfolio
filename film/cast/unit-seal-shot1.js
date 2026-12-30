// The pup on the black glass: the stars under it go out one by one, the last opens as a vast eye, and the armour's plates slam shut round the lens.
import { bust } from "./unit-seal.js";
import { SKULL, sealHead } from "./seal-head.js";
import { LOOK, oval, PUP, stars, VOID } from "./unit-seal-kit.js";
import { hush } from "./hero-kit.js";
import { burst, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
export const EYE = [PUP[0], PUP[1] + 128];
// the sixth sits lower left of its place, so no star stands under the last line
export const RING = Array.from({ length: 8 }, (_, i) => { const a = ((i === 5 ? 76 : 145 + 45 * (i + 1)) * Math.PI) / 180; return [PUP[0] + 172 * Math.cos(a), PUP[1] - 8 + 80 * Math.sin(a)]; });

// The eye under the glass. uB: centre, how open, the slit's width. Never drawn over the pup (uA.rg), never seen whole
const EYEGLSL = `
void main() {
  vec2 p = sheet(), d = p - uB.xy, q = d / vec2(430., 98.);
  float open = max(uB.z, .015), base = pow(max(0., 1. - q.x * q.x), .85), lid = base * (q.y < 0. ? open : open * .82);
  float m = (lid - abs(q.y)) * 98.;
  float in_ = smoothstep(-1., 1., m) * step(abs(q.x), 1.);
  float ir = length(d * vec2(1., 1.04)), an = atan(d.y, d.x);
  vec3 c = mix(vec3(.36, .12, .0), vec3(.07, .008, .01), smoothstep(.12, .95, abs(q.x)));
  c += vec3(.22, .0, .0) * smoothstep(.62, .72, fbm(p * vec2(.02, .05))) * smoothstep(.2, .7, abs(q.x));
  float iris = smoothstep(118., 114., ir);
  float fib = fbm(vec2(an * 17., ir * .02)) * .7 + fbm(vec2(an * 47., ir * .06)) * .5;
  vec3 gold = mix(vec3(1.35, .8, .08), vec3(.42, .09, .0), smoothstep(24., 104., ir)) * (.2 + 1.5 * fib * fib);
  gold += vec3(1.3, 1., .4) * smoothstep(7., 2., abs(ir - 56. - 14. * noise(vec2(an * 9., 1.)))) * .5;
  c = mix(c, gold, iris);
  c = mix(c, vec3(.05, .0, .01), smoothstep(9., 2., abs(ir - 114.)));
  float pw = 5. + 26. * uB.w, slit = length(d / vec2(pw, 96.)) - 1.;
  c += vec3(1.3, .65, .08) * exp(-abs(slit) * 7.) * iris * .6;
  c = mix(c, vec3(.004, .0, .006), smoothstep(.03, -.03, slit));
  c += vec3(1.6, 1.5, 1.2) * smoothstep(1.1, .7, length((d - vec2(42, -34)) / vec2(24, 11)));
  c *= 1. - .75 * smoothstep(34., 2., m) * step(d.y, 0.);
  float edge = smoothstep(5., 1.5, abs(m - 1.)) * step(abs(q.x), 1.);
  c = mix(c, vec3(2.4, 1.35, .25), edge * (q.y > 0. ? .8 : .35));
  float ink = smoothstep(9., 5., abs(m + 7.)) * step(abs(q.x), 1.02);
  float crease = smoothstep(3.5, 1., abs(-d.y - (base * open * 98. + 26. * base + 4.))) * base * step(d.y, 0.);
  float glow = exp(-max(-m, 0.) / 30.) * (1. - smoothstep(.85, 1.25, abs(q.x))) * open;
  vec3 col = c * in_ + vec3(.34, .15, .015) * glow * (1. - in_) + vec3(.5, .24, .03) * crease * open;
  float a = max(in_, ink * .9);
  col *= 1. - ink * (1. - in_);
  float pup = smoothstep(.86, 1.12, length((p - uA.rg) / vec2(62., 52.)));
  float sheen = smoothstep(.55, .8, fbm(vec2((p.x + p.y * 1.6) * .006, (p.y - p.x * .1) * .03)));
  col += vec3(.05, .05, .1) * sheen * in_;
  col *= pup; a *= pup;
  // the eye's black also takes the last light round the pup
  float dk = uA.b * (1. - smoothstep(100., 190., length((p - uA.rg) * vec2(1., 1.4)))) * smoothstep(.75, 1.7, length((p - uA.rg) / vec2(58., 50.)));
  col = col * uK; a = a * uK; a += (1. - a) * dk * .85 * (1. - in_);
  o = vec4(col, a);
}`;

// The armour as eight plates, each swung or slid into its place. uP0, uP1: each plate's own clock, 0 away .. 1 home, past 1 the time since
const PLATES = `
uniform sampler2D uTex; uniform vec3 uO; uniform vec4 uP0, uP1; uniform vec2 uJ; uniform float uFold;
bool region(int i, float m, vec2 s) {
  float du = s.x - 640., a = abs(du);
  bool horn = a < 95. && s.y < 96., jaw = a < 150. && s.y >= 300. && s.y < 440., side = du * m >= 0.;
  if (i == 0) return side && a > 215. && s.y < 440.;
  if (i == 1) return side && a > 140. && s.y >= 440.;
  if (i == 2) return side && a <= 215. && s.y < 440. && !horn && !jaw;
  if (i == 3) return horn;
  if (i == 4) return jaw;
  return side && a <= 140. && s.y >= 440.;
}
vec2 from(int i, float m, vec2 q, float e, out float c, out float seam) {
  float k = 1. - pow(1. - e, 3.), away = 1. - k; c = max(sin(k * 1.5708), .035);
  vec2 s = q;
  if (i == 0) { s = vec2(q.x - m * away * 120., 470. + (q.y - 470.) / c); seam = 440. - s.y; }
  else if (i == 1 || i == 2 || i == 5) {
    float H = 640. + m * (i == 1 ? 430. : i == 2 ? 215. : 140.), mid = i == 2 ? 230. : 620.;
    float x = q.x - m * away * (i == 1 ? 130. : i == 2 ? 150. : 190.);
    s = vec2(H + (x - H) / c, mid + (q.y - mid) / (1. + .4 * (1. - c) * clamp(abs(x - H) / (200. * c), 0., 1.)));
    seam = i == 1 ? abs(s.x - 640.) - 140. : abs(s.x - 640.);
  }
  else if (i == 3) { s = vec2(q.x, 130. + (q.y - 130.) / c); seam = 96. - s.y; }
  else { s = vec2(q.x, q.y - away * 210.); seam = s.y - 300.; }
  return s;
}
vec4 tap(vec2 s) {
  vec2 v = (s - vec2(640, 760)) * uO.z + uO.xy + uJ;
  if (v.x < 0. || v.x > 1280. || v.y < 0. || v.y > 720.) return vec4(0);
  return texture(uTex, vec2(v.x / 1280., 1. - v.y / 720.));
}
void main() {
  vec2 scr = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), q = (scr - uJ - uO.xy) / uO.z + vec2(640, 760);
  float clock[8] = float[8](uP0.x, uP0.y, uP0.z, uP0.z, uP0.w, uP1.x, uP1.y, uP1.y);
  int kind[8] = int[8](0, 1, 2, 2, 3, 4, 5, 5);
  vec4 sum = vec4(0); vec3 light = vec3(.75, 1.35, .55);
  for (int n = 0; n < 8; n++) {
    int i = kind[n]; float p = clock[n]; if (p <= 0.) continue;
    float m0 = n == 2 || n == 6 ? -1. : 1.;
    for (int j = 0; j < 2; j++) {
      if (j == 1 && n > 1) break;
      float m = j == 1 ? -1. : m0, c, seam, e = clamp(p, 0., 1.);
      if (p < 1.) {
        vec2 g = from(i, m, q, max(e - .24, .01), c, seam);
        if (region(i, m, g)) { float a = tap(g).a * .34 * smoothstep(.05, .3, e) * (1. - e); sum = vec4(light * .55, 1) * a + sum * (1. - a); }
      }
      vec2 s = from(i, m, q, e, c, seam);
      if (!region(i, m, s)) continue;
      vec4 t = tap(s) * smoothstep(0., .1, e);
      t.rgb *= mix(.28, 1., smoothstep(.2, .95, c));
      if (uFold > 0. && p < 1.) {
        float d = e * 1.5 - fbm(s * .022) * 1.05 - .02, lum = dot(t.rgb, vec3(.3, .55, .15));
        t.rgb = mix(t.rgb, mix(vec3(.04, .2, .06) * t.a, vec3(1.2, 2.1, .85) * t.a, smoothstep(.04, .5, lum)), smoothstep(1., .5, e));
        t.rgb += vec3(2.2, 2.6, 1.1) * t.a * (1. - smoothstep(.0, .09, d));
        t *= smoothstep(-.015, .015, d);
      }
      float hot = (1. - uFold) * (1. - smoothstep(.9, 1., e)) + step(1., p) * exp(-(p - 1.) * 2.6);
      t.rgb += light * t.a * hot * (exp(-max(seam, 0.) / 7.) + .1 * step(1., p) * (1. - uFold)) * (1. - uFold * .6);
      sum = t + sum * (1. - t.a);
    }
  }
  o = sum;
}`;

export function loadArmour(F) {
  if (F.u1) return;
  F.shader("U1_EYE", EYEGLSL); F.shader("U1_PLATES", PLATES);
  F.u1 = F.g.target(F.paint.w, F.paint.h);
}
export function armour(F, cam, [x, y], k, clocks, draw, fold = 0) {
  loadArmour(F);
  const paint = F.paint;
  F.paint = F.u1; F.g.clear(F.paint, [0, 0, 0, 0]);
  F.cels((P) => P.with((u, v) => [x + (u - 640) * k, y + (v - 760) * k, k], () => draw(P)), cam);
  F.paint = paint;
  const z = cam.zoom, uO = [(x - cam.x) * z + 640, (y - cam.y) * z + 360, k * z];
  F.g.draw(F.air.U1_PLATES, F.paint, { uTex: F.u1, uO, uP0: clocks.slice(0, 4), uP1: [...clocks.slice(4), 0, 0].slice(0, 4), uJ: F.jolt, uFold: fold }, "over");
}
export function eye(F, t, cam, open, slit, a = 1, dk = 0) { loadArmour(F); F.sky("U1_EYE", { t, b: [...EYE, open, slit], k: a, a: [PUP[0], PUP[1] - 6, dk], blend: "over", ...cam }); }
export function glint(P, x, y, r, col = [2.2, 2.3, 3], halo = [0.12, 0.16, 0.36]) {
  if (r <= 0.3) return;
  P.fill(oval(x, y, r * 2.2), { col: halo, add: 1, soft: r * 2, wob: 0 });
  const k = r * 0.2;
  P.fill([[x, y - r * 1.9, 1], [x + k, y - k, 1], [x + r * 1.5, y, 1], [x + k, y + k, 1], [x, y + r * 1.9, 1], [x - k, y + k, 1], [x - r * 1.5, y, 1], [x - k, y - k, 1]], { col, wob: 0 });
}

// cut to the face; the armour's plates slam round the lens from inside: left shoulder, right shoulder, jaw clamp, brow
const CUT = 2.32, SNAP = 2.875, HEAD = 2.958, IGNITE = 3.04, FACE = 2.75;
const onFace = (x, y) => [640 + (x - 640) * FACE, 318 + (y - 235) * FACE, FACE];
const PUPFUR = { fur: "#cfc9d4", dark: "#948da2", light: "#e6e1e8", pale: "#f8f3f2" };
const hard = (q) => q.map(([x, y]) => [x, y, 1]);
// shape, where it comes from, when it starts, the edge that catches the green, where its sparks fly
const PLATE = [
  [[[-160, -80], [110, 20], [250, 130], [318, 262], [262, 330], [396, 430], [452, 540], [430, 800], [-160, 800]], [-560, 40], 2.36, [1, 6], [318, 262]],
  [[[1440, -80], [1180, 10], [1052, 96], [952, 250], [1010, 318], [894, 420], [820, 560], [856, 800], [1440, 800]], [560, 40], 2.48, [1, 6], [952, 250]],
  [[[236, 800], [262, 462], [352, 340], [420, 312], [462, 346], [504, 308], [546, 342], [590, 304], [640, 340], [690, 304], [734, 342], [776, 308], [818, 346], [860, 312], [930, 346], [1018, 466], [1046, 800]], [0, 520], 2.6, [2, 14], [640, 340]],
  [[[-160, -200], [1440, -200], [1440, 92], [1100, 128], [880, 144], [760, 160], [640, 206], [520, 160], [400, 144], [180, 128], [-160, 92]], [0, -420], 2.72, [2, 10], [640, 206]],
];
function closeUp(F, t) {
  F.begin([0.012, 0.004, 0.018, 1]);
  for (const [, , t0] of PLATE) { const a = t - t0 - 0.083; if (a >= 0 && a < 0.2) { const k = 8 * Math.exp(-a * 22); F.jolt = [F.jolt[0] + k * Math.sin(t * 190), F.jolt[1] + k * Math.cos(t * 143)]; } }
  const push = 1 + 0.05 * ramp(CUT, SNAP, t), cam = { x: 640, y: 300, zoom: push };
  F.cels((P) => {
    const D = Object.create(P);
    D.fill = (q, o = {}) => P.fill(q, o.inkW ? { ...o, inkW: o.inkW * 2.4 } : o);
    P.fill(oval(640, 800, 760, 300), { col: [0.55, 0.23, 0.02], add: 1, soft: 260, wob: 0 });
    D.line = (...a) => P.line(...a);
    D.with(onFace, () => {
      sealHead(D, { t, grin: 0, four: false, open: 0, brow: -8, pal: PUPFUR });
      D.fill(SKULL, { col: "#0a0414", a1: 0.3, wob: 0 });
      D.fill(oval(640, 70, 250, 130), { col: "#05020c", a1: 0.8, soft: 60, clip: SKULL, wob: 0 });
      for (const [y, a1] of [[420, 0.3], [395, 0.2], [370, 0.12]]) D.fill(oval(640, y + 40, 200, 100), { col: [1, 0.46, 0.04], add: 1, soft: 90, a1, clip: SKULL, wob: 0 });
      for (const m of [-1, 1]) {
        const x = 640 + m * 60;
        D.fill(oval(x, 205, 40, 27), { col: "#a9a1b4", a1: 0.75, soft: 16, wob: 0 });
        D.line([[x - 29, 200], [x - 10, 214], [x + 10, 214], [x + 29, 200]], [2, 5.4, 5.4, 2], "#140c1e", { wob: 0 });
        D.line([[x + m * 27, 203], [x + m * 40, 208]], [4, 0], "#140c1e", { wob: 0 });
        D.fill(oval(x + m * 24, 236, 21, 11), { col: "#d85a58", a1: 0.55, soft: 9, wob: 0 });
      }
      D.line([[510, 268], [522, 340], [566, 378], [640, 392], [714, 378], [758, 340], [770, 268]], [0, 4, 6, 7, 6, 4, 0], [1.7, 0.82, 0.1], { wob: 0 });
    });
    const open = outBack(ramp(2.8, 2.86, t)), [ex, ey] = onFace(701, 199);
    if (open > 0) {
      const w = 96, up = 62 * open, dn = 34 * open, lid = [[ex - w, ey + 8, 1], [ex - w * 0.5, ey - up * 0.8], [ex + w * 0.3, ey - up], [ex + w, ey - up * 0.35 - 8, 1], [ex + w * 0.4, ey + dn], [ex - w * 0.4, ey + dn]];
      P.fill(oval(ex, ey, 190, 90), { col: [0.18, 0.5, 0.04], add: 1, soft: 90, a1: open, wob: 0 });
      P.fill(lid, { col: [1.5, 2.6, 0.45], col2: [0.22, 0.8, 0.02], grad: [ex, ey - up * 0.2, ex, ey + dn + 20], hard: 0.15, ink: "#05020c", inkW: 12, wob: 0 });
      P.fill(oval(ex, ey - 6, 40, 40), { col: [2.6, 3, 1.5], clip: lid, soft: 8, wob: 0 });
      P.fill(oval(ex, ey - 6, 9, 34 * open), { col: "#041000", clip: lid, wob: 0 });
      P.fill(oval(ex + 24, ey - 24 * open, 11, 9), { col: [3, 3, 3], clip: lid, wob: 0 });
      P.line(lid.slice(0, 4).map(([x, y]) => [x, y - 5]), [3, 18, 16, 3], "#05020c", { wob: 0 });
    }
    for (const [q, [dx, dy], t0, [i0, i1], [sx, sy]] of PLATE) {
      const e = ramp(t0, t0 + 0.083, t), away = 1 - e * e * e;
      if (e <= 0) continue;
      const at = q.map(([x, y]) => [x + dx * away, y + dy * away, 1]);
      P.fill(at, { col: "#221446", col2: "#030106", grad: [640, 260, sx + (sx - 640) * 0.9, sy + (sy - 270) * 2.4], hard: 0.35, ink: "#000000", inkW: 10, wob: 0 });
      P.line(at.slice(i0, i1 + 1), Array(i1 + 1 - i0).fill(5.5), [0.55, 1.35, 0.12], { wob: 0 });
      const lit = at.slice(i0, i1 + 1).map(([x, y]) => [x + Math.sign(dx) * 90, y + Math.sign(dy) * 90, 1]);
      P.line(lit, Array(lit.length).fill(12), "#2c1a5c", { a1: 0.6, clip: at, wob: 0 });
      P.line(at.slice(i0, i1 + 1).map(([x, y]) => [x + Math.sign(dx) * 30, y + Math.sign(dy) * 30, 1]), [1.6, 1.6], [0.14, 0.34, 0.05], { wob: 0 });
      const a = t - t0 - 0.083;
      if (a >= 0 && a < 0.16) { burst(P, a, sx, sy, 16, 900, [2.4, 2.8, 0.9], t0 * 100); burst(P, a, sx, sy, 8, 600, [2.6, 1.3, 0.2], t0 * 37); }
    }
  }, cam);
  return { ...LOOK, bloom: 0.55, vig: 0.4 };
}
// the helmet shut: from the chin up and a little below, the horn out of frame, half of it black; then both eyes
function armoured(F, t) {
  F.begin([0.012, 0.004, 0.018, 1]);
  const a = t - IGNITE, lit = a >= 0, flare = lit ? Math.exp(-a * 9) : 0, cam = { x: 640, y: 256, zoom: 1.84 + 0.1 * ramp(HEAD, 3.25, t) };
  if (lit) { const k = 12 * Math.exp(-a * 16); F.jolt = [k * Math.sin(t * 173), k * Math.cos(t * 131)]; }
  F.cels((P) => bust(P, { t, yaw: 0.14, pitch: -0.09, shut: !lit, lid: 0.55, glow: 1.3 + 1.3 * flare }), cam);
  F.cels((P) => {
    P.fill(hard([[-40, -40], [712, -40], [668, 150], [612, 250], [600, 330], [648, 352], [584, 470], [556, 760], [-40, 760]]), { col: "#000000", a1: 0.8, wob: 0 });
    if (!lit) return;
    const z = cam.zoom;
    for (const [u, m] of [[573, -1], [707, 1]]) {
      const x = 640 + (u - 640) * z + 12, y = 360 + (186 - cam.y) * z;
      P.fill(oval(x, y, 74, 30), { col: [0.3, 1.0, 0.08], add: 1, soft: 46, a1: 0.5 + 0.5 * flare, wob: 0 });
      P.line([[x - 54, y - 6 * m], [x, y], [x + 54, y + 6 * m]], [0, 10 + 8 * flare, 0], [1.6, 2.8, 0.9], { add: 1, soft: 3, wob: 0 });
      P.line([[x - 90 - 320 * flare, y], [x, y], [x + 90 + 320 * flare, y]], [0, 4 + 5 * flare, 0], [0.5, 1.6, 0.3], { add: 1, soft: 3, wob: 0 });
    }
  });
  return { ...LOOK, bloom: 0.62, vig: 0.4, flash: lit ? 0.3 * Math.exp(-a * 24) : 0, flashC: [0.75, 1, 0.5] };
}

export function shot1(F, t) {
  loadArmour(F);
  if (t >= HEAD) return armoured(F, t);
  if (t >= SNAP) { F.begin([0, 0, 0, 1]); return CLEAN; }
  if (t >= CUT) return closeUp(F, t);
  const z = smooth(0.15, 1.5, t), tilt = smooth(1.75, 2.2, t);
  const cam = { x: mix(640, PUP[0], z), y: mix(360, PUP[1] - 60, z) + 82 * tilt, zoom: mix(1, 1.9, z) + 0.06 * smooth(1.5, 3, t) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  const dark = smooth(0.55, 1.25, t);
  if (dark > 0) hush(F, t, PUP, VOID, 0.985 * dark, cam);
  stars(F, t, ramp(0.95, 2.05, t), { a: smooth(0.6, 1.05, t) * 0.85, cam });
  const open = 0.06 * smooth(2.04, 2.12, t) + 0.94 * outBack(ramp(2.13, 2.34, t));
  if (t >= 2.04) eye(F, t, cam, open, 1 - 0.85 * outCubic(ramp(2.22, 2.42, t)), 1, smooth(2.08, 2.32, t));
  F.cels((P) => {
    RING.forEach(([x, y], i) => {
      const born = smooth(0.62 + 0.03 * i, 0.92 + 0.03 * i, t), out = 1.14 + 0.1 * i;
      if (i < 7) {
        if (t < out) glint(P, x, y, born * (9 + 1.2 * Math.sin(t * 7 + i)));
        else if (t < out + 0.16) glint(P, x, y, 22 * (1 - (t - out) / 0.16), [3, 1.2, 0.8], [0.4, 0.1, 0.08]);
      } else if (t < 2.14) {
        const fall = inCubic(ramp(1.9, 2.1, t)), X = mix(x, EYE[0], fall), Y = mix(y, EYE[1], fall), k = smooth(1.82, 1.96, t);
        if (fall > 0.05) P.line([[x, y], [mix(x, X, 0.5), mix(y, Y, 0.5) + 10], [X, Y]], [0, 4, 7], [1.6, 1.0, 0.2], { add: 1, soft: 4, wob: 0 });
        glint(P, X, Y, born * (9 + 9 * k), [mix(2.2, 3, k), mix(2.3, 2, k), mix(3, 0.5, k)], [mix(0.12, 0.5, k), mix(0.16, 0.3, k), mix(0.36, 0.02, k)]);
      }
    });
    const up = smooth(2.1, 2.35, t);
    if (up > 0) { P.fill(oval(PUP[0], PUP[1] + 34, 58, 20), { col: [0.55, 0.3, 0.02], add: 1, soft: 22, wob: 0 }); P.line([[PUP[0] - 44, PUP[1] + 12], [PUP[0] - 6, PUP[1] + 37], [PUP[0] + 40, PUP[1] + 14]], [0, 4.5 * up, 0], [2, 1.3, 0.3], { add: 1, soft: 3, wob: 0 }); }
  }, cam);
  const k = smooth(0.1, 1.2, t);
  return t < 0.2 ? CLEAN : { ...LOOK, bloom: 0.55 * k, vig: 0.36 * k, grain: 0.028 * k, bars: 0.06 * smooth(0.5, 1.2, t), knee: 1 };
}
