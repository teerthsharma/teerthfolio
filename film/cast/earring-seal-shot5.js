// Shot 5, inside it: the Transparent World. The last frame stops and drains, the demon turns to a body of glass, and only its shape is left:
// three loops and one S of a thread, a bright point running ahead on it. Light: the loops alone.
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { keep, oval } from "./hero-kit.js";
import { body } from "./earring-seal-enemy.js";
import { offscreen, shot4 } from "./earring-seal-shot4.js";
import { POST } from "./earring-seal-kit.js";

const HELD = 1.4;
const HEART = [640, 548];
const STOP = { x: 640, y: 352, zoom: 1.87 };

// uTex: the body in white, its parts divided by black. The blur of it is the glass's thickness, the blur's slope its surface.
const GLASS = glsl`
uniform sampler2D uTex, uFrozen;
float M(vec2 p) { return texture(uTex, vec2(p.x / 1280., 1. - p.y / 720.)).r; }
vec3 back(vec2 p) {
  vec3 c = mix(vec3(.004, .008, .022), vec3(.012, .045, .085), exp(-length((p - uA.xy) * vec2(.8, 1.)) / 430.));
  float x = p.x - (p.y - 360.) * (p.x - 640.) * .00018;
  float trunk = smoothstep(.62, .66, noise(vec2(x * .022, 3.))) * (.5 + .5 * noise(vec2(x * .09, p.y * .006)));
  c += vec3(.012, .05, .085) * trunk * smoothstep(760., 200., p.y);
  return c + vec3(.0, .012, .022) * fbm(p * .006 + 7.);
}
void main() {
  vec2 p = sheet(); float m = M(p), R = 30. * uB.x;
  float c = 0., c2 = 0.; vec2 g = vec2(0), g2 = vec2(0);
  for (int i = 0; i < 56; i++) { float f = (float(i) + .5) / 56., a = float(i) * 2.39996; vec2 d = vec2(cos(a), sin(a)) * sqrt(f); float v = M(p + d * R); c += v; g += v * d; }
  for (int i = 0; i < 24; i++) { float f = (float(i) + .5) / 24., a = float(i) * 2.39996; vec2 d = vec2(cos(a), sin(a)) * sqrt(f); float v = M(p + d * R * .3); c2 += v; g2 += v * d; }
  c /= 56.; c2 /= 24.; g *= 2. / 56.; g2 *= 2. / 24.;
  vec2 out2 = -(g * 2.6 + g2 * 1.5);
  vec3 n = normalize(vec3(out2, .34 + .3 * c));
  vec2 toH = uA.xy - p; float far = length(toH);
  vec3 L = normalize(vec3(toH, 190.));
  vec3 col = back(p);
  float fres = pow(1. - n.z, 1.5);
  vec3 glass = back(p + n.xy * 75.) * vec3(.7, 1.25, 1.55) + vec3(.006, .032, .06);
  glass += vec3(.015, .11, .17) * exp(-far / (230. * uB.x)) * (.4 + .6 * c);
  glass += fres * mix(vec3(.05, .22, .4), vec3(.3, .75, .95), smoothstep(.2, -.8, n.y));
  float lit = max(dot(n, L), 0.) * (1. - n.z * n.z);
  glass += vec3(1., .66, .22) * pow(lit, 2.2) * 1.5 * exp(-far / (300. * uB.x)) * uB.y;
  glass += vec3(.85, .95, 1.) * pow(max(dot(n, normalize(vec3(-.55, -.7, .46))), 0.), 24.) * .75;
  glass += vec3(.05, .2, .3) * smoothstep(.9, 1., sin(c2 * 17. + fbm(p * .012) * 5.)) * (1. - c2);
  col = mix(col, glass, m);
  col = mix(col, vec3(.004, .02, .04), (1. - m) * smoothstep(.45, .7, c2));
  col += vec3(.02, .1, .17) * (1. - m) * smoothstep(0., .5, c) * (1. - smoothstep(.4, .7, c2));
  col *= 1. - .45 * smoothstep(520., 660., p.y);
  float D = length(p - uA.xy), edge = uA.z;
  if (D > edge) {
    vec3 f = texture(uFrozen, vec2(p.x / 1280., 1. - p.y / 720.)).rgb; float l = dot(f, vec3(.3, .59, .11));
    col = mix(f, vec3(l) * vec3(.82, .9, 1.02), uB.z);
  }
  float ring = exp(-pow((D - edge) / 7., 2.)) + .35 * exp(-pow((D - edge) / 34., 2.));
  o = vec4(col + vec3(.5, .9, 1.2) * ring * step(1., edge), 1);
}`;

// the body as a mask: its large forms only, so that the glass has few lines in it
function cast(P) {
  const D = Object.create(P);
  D.fill = (q, f = {}) => {
    if (f.add || f.clip || f.soft) return;
    const xs = q.map((v) => v[0]), ys = q.map((v) => v[1]);
    if (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) < 74) return;
    P.fill(q, { col: "#ffffff", ink: "#000000", inkW: 9, inkV: 0.1, wob: 0.3 });
  };
  D.line = () => {};
  body(D, HELD);
}

function ring3(r, lean, turn, phase, roll, [hx, hy] = HEART) {
  const pts = [], w = [];
  for (let i = 0; i <= 56; i++) {
    const a = (i / 56) * 6.2832, k = 1 + 0.12 * Math.sin(3 * a + phase) + 0.055 * Math.sin(5 * a - phase * 1.7);
    const x = r * k * Math.cos(a), y0 = r * k * Math.sin(a), y = y0 * Math.cos(lean), z0 = y0 * Math.sin(lean), x1 = x * Math.cos(turn) + z0 * Math.sin(turn), z = z0 * Math.cos(turn) - x * Math.sin(turn);
    const f = 800 / (800 - z), X = x1 * f, Y = y * f;
    pts.push([hx + X * Math.cos(roll) - Y * Math.sin(roll), hy + X * Math.sin(roll) + Y * Math.cos(roll)]);
    w.push(Math.max(0.25, 1 + (z / r) * 0.75));
  }
  return { pts, w };
}
function glow(P, q, w, col, k = 1, core = [2.1, 2.3, 2.4], thin = 0.3) {
  const W = w.map((v) => v * k);
  P.line(q, W.map((v) => v * 6), col, { add: 1, soft: 24, a1: 0.11, wob: 0 });
  P.line(q, W, col, { wob: 0 });
  P.line(q, W.map((v) => v * thin), core, { wob: 0 });
}
const S = (u) => { const x = mix(120, 1160, u), s = 1 / (1 + Math.exp(-(u - 0.5) * 11.5)); return [x, 735 - 372 * s + 9 * Math.sin(u * 15)]; };
const along = (a, b, n = 40) => Array.from({ length: n }, (_, i) => S(mix(a, b, i / (n - 1))));
function loops(P, t, seed) {
  const born = (i) => outCubic(ramp(0.48 + 0.15 * i, 0.92 + 0.13 * i, t));
  // it opens as a bright knot in the chest while the glass is still spreading, and the first loop pays out of it
  const knot = smooth(0.27, 0.34, t) * (1 - smooth(0.6, 0.95, t));
  if (knot > 0) {
    const beat = 1 + 0.15 * Math.sin(t * 22);
    P.fill(oval(seed[0], seed[1], 120 * beat), { col: [0.12, 0.42, 0.75], add: 1, soft: 110, a1: knot, wob: 0 });
    for (const [r, lean, ph, roll, col] of [[50, 1.25, 1.2, -0.5, "#22ccff"], [44, 0.3, 3.1, 0.9, "#a070ff"], [36, 1.05, 5.0, 2.3, "#4a86ff"], [28, 0.5, 2.0, 4.1, "#22ccff"], [21, 1.35, 4.2, 1.5, "#a070ff"]]) { const q = ring3(r * beat, lean, 1.3 * Math.sin(2.6 * t + ph), ph + 3 * t, roll + t, seed); glow(P, q.pts, q.w.map((v) => v * 4.2), col, knot); }
    P.fill(oval(seed[0], seed[1], 17 * beat), { col: [2.4, 2.6, 2.7], a1: knot, wob: 0 });
    for (const [rx, ry] of [[84, 2.4], [2.4, 52]]) P.fill([[seed[0] - rx * beat, seed[1], 1], [seed[0], seed[1] - ry, 1], [seed[0] + rx * beat, seed[1], 1], [seed[0], seed[1] + ry, 1]], { col: [1.4, 1.9, 2.2], add: 1, a1: knot, wob: 0 });
  }
  [[318, 0.95, 0.42 * Math.sin(1.3 * t), 1.2, -0.12, 9.5, "#22ccff"], [208, 0.8, -0.5 * Math.sin(1.6 * t + 1), 3.1, 0.2, 8.5, "#4a86ff"], [112, 0.6, 0.6 * Math.sin(2.1 * t + 2), 5.0, -0.3, 7.5, "#a070ff"]].forEach(([r, lean, turn, ph, roll, w, col], i) => {
    const on = born(i); if (on <= 0) return;
    const g = i ? 1 : on, q = ring3(r * mix(i ? 0.3 : 0.14, 1, on), lean, turn, ph + t * 0.8, roll, [mix(seed[0], HEART[0], g), mix(seed[1], HEART[1], g)]);
    glow(P, q.pts, q.w.map((v) => v * w), col, on);
  });
}
function thread(P, t) {
  const u = mix(0.02, 0.865, smooth(0.72, 2.45, t)); // it ends where shot 6's pen takes it up
  if (t < 0.72) return;
  const n = 48, pts = along(0, u, n);
  glow(P, pts, pts.map((_, i) => 3 + 15 * (i / (n - 1)) ** 1.4), "#ff9c14", 1, [2.5, 1.85, 0.6], 0.55);
  for (let i = 1; i < 30; i++) {
    const v = u + i * 0.028; if (v > 1.04) break;
    const [x, y] = S(v), r = 8 * (1 - i / 34), a = 0.75 * (1 - i / 32) * (0.75 + 0.25 * Math.sin(t * 9 - i * 0.8));
    P.fill(oval(x, y, r, r, 8), { col: "#ffe2a0", a1: a, wob: 0 });
  }
  const [x, y] = S(u), beat = 1 + 0.18 * Math.sin(t * 14);
  P.fill(oval(x, y, 70 * beat), { col: [0.55, 0.34, 0.08], add: 1, soft: 66, wob: 0 });
  P.fill(oval(x, y, 15), { col: [2.7, 2.35, 1.5], wob: 0 });
  for (const [rx, ry] of [[110, 2.6], [2.6, 62]]) P.fill([[x - rx * beat, y, 1], [x, y - ry, 1], [x + rx * beat, y, 1], [x, y + ry, 1]], { col: [1.9, 1.7, 1.1], add: 1, wob: 0 });
}
function flakes(F, cam, depth, n, seed, r0, soft, a1) {
  F.cels((P) => { for (let i = 0; i < n; i++) { const x = -300 + 1880 * hash(i + seed), y = -200 + 1200 * hash(i + seed + 1), r = r0 * (0.5 + hash(i + seed + 2) ** 2); P.fill(oval(x, y, r, r, 8), { col: "#cfe6ff", a1: a1 * (0.5 + 0.5 * hash(i + seed + 3)), soft: soft * r, wob: 0 }); } }, { x: mix(640, cam.x, depth), y: mix(360, cam.y, depth), zoom: cam.zoom ** depth });
}

export function shot5(F, t) {
  if (!F.air.ES_GLASS) F.shader("ES_GLASS", GLASS);
  const out = smooth(0.22, 0.82, t), push = smooth(0.95, 2.5, t);
  const cam = { x: 640, y: mix(mix(STOP.y, 440, out), 508, push), zoom: mix(mix(STOP.zoom, 0.94, out), 1.24, push) };
  const heart = [640 + (HEART[0] - cam.x) * cam.zoom, 360 + (HEART[1] - cam.y) * cam.zoom];
  const edge = t < 0.16 ? 0 : 1100 * outCubic(ramp(0.16, 0.56, t)) ** 1.6;
  const mask = offscreen(F, "esGlass", cast, cam);
  let frozen = mask;
  if (edge < 1090) { F.g.clear(F.paint, [0, 0, 0, 1]); shot4(F, HELD); frozen = keep(F); }
  F.g.draw(F.air.ES_GLASS, F.paint, { uTex: mask, uFrozen: frozen, uT: 0, uA: [...heart, edge, 0], uB: [cam.zoom, smooth(0.55, 1.2, t), smooth(0.0, 0.14, t), 0], uCam: [0, 0, 1] });
  flakes(F, cam, 0.55, 90, 3, 2.2, 0.5, 0.55);
  if (t > 0.26) {
    F.cels((P) => { loops(P, t, [HEART[0], Math.min(HEART[1], cam.y + 232 / cam.zoom)]); thread(P, t); }, cam);
    flakes(F, cam, 1.7, 16, 40, 9, 0.9, 0.42);
  }
  return { ...POST, sat: 1.12, bloom: 0.7, knee: 0.9, vig: 0.58, grain: 0.032, flash: t < 0.1 ? 0.3 * (1 - t * 10) : 0, flashC: [0.85, 0.92, 1] };
}
