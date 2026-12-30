// 1, one huge place: a first drop turns the floor to black glass, the street is in it before it rises; the change. Light: teal from below.
import { city, glass, LOOK, rain } from "./enforcer-seal-kit.js";
import { bust, oval, TEAL, verdict } from "./enforcer-seal.js";
import { STREET } from "./enforcer-seal-shot9.js";
import { even, PUPS } from "./enforcer-seal-shot10.js";
import { flat, lens } from "./hero-kit.js";
import { hash } from "./seal-head.js";
import { burst, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const HITS = [[2.35, 16]];
const PUP = [645, 525], DROP = [604, 590], HIT = 0.52, H = 392;
const WIDE = { x: 645, y: 395, zoom: 1.06 };

// shot 9's street, laid over the plate: the floor from uA.x outward from the drop, the air above the horizon down to the line uA.y.
// The pup is cut out of the plate and stays on top of it, lit from below, with its image in the glass.
const BLACK = STREET.replace("vec2 p = sheet(), q = p - vec2(640, 262);", "vec2 p = sheet(), q = p - vec2(645., 392.);")
  .replace("void main() {", `uniform sampler2D uTex;
vec3 plate(vec2 p) { vec2 u = p / vec2(1280, 720); u.y = 1. - u.y; return texture(uTex, u).rgb; }
float pupSd(vec2 p) {
  vec2 v[${PUPS.length}] = vec2[](${PUPS.map(([x, y]) => `vec2(${x}.,${y}.)`).join(",")});
  float d = 1e9, s = 1.;
  for (int i = 0, j = ${PUPS.length - 1}; i < ${PUPS.length}; j = i, i++) {
    vec2 e = v[j] - v[i], w = p - v[i], b = w - e * clamp(dot(w, e) / dot(e, e), 0., 1.);
    d = min(d, dot(b, b));
    bvec3 k = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x);
    if (all(k) || all(not(k))) s = -s;
  }
  return s * sqrt(d);
}
void main() {`)
  .replace("o = vec4(c, 1);", `
  float wob = 26. * (noise(p * .025 + uT) - .5), d = length((p - vec2(604., 590.)) * vec2(1., 2.1)) + wob;
  float floor_ = step(392., p.y) * smoothstep(uA.x, uA.x - 46., d);
  float air = step(p.y, 392.) * smoothstep(uA.y - 3., uA.y + 3., p.y + wob);
  float a = max(floor_, air);
  if (p.y > 392.) { c *= .8; c = mix(c, plate(p) * vec3(.12, .42, .5), .22); }
  float edge = exp(-abs(d - uA.x) / 7.) * step(392., p.y) * step(1., uA.x) * smoothstep(1100., 500., uA.x);
  float seam = exp(-abs(p.y + wob - uA.y) / 6.) * step(p.y, 392.) * step(uA.y, 386.);
  vec2 m = vec2(p.x + 5. * sin(p.y * .16 - uT * 9.), 2. * 578. - p.y);
  float img = smoothstep(2., -2., pupSd(m)) * step(578., p.y) * floor_;
  c = mix(c, plate(m) * vec3(.3, .8, .85), img * .55 * smoothstep(690., 580., p.y));
  float sd = pupSd(p), pup = smoothstep(1.6, -.2, sd) * step(.5, uA.z);
  vec3 body = plate(p) * mix(vec3(1), vec3(.6, .84, .92), uA.z - .5);
  body += vec3(.05, .42, .4) * smoothstep(515., 575., p.y) * (uA.z - .5) + vec3(.2, .9, .85) * smoothstep(-7., -1., sd) * smoothstep(500., 560., p.y) * (uA.z - .5);
  c += vec3(.3, 1., .9) * edge * .9;
  float al = max(a, max(edge * .8, seam));
  c += vec3(.4, 1.1, 1.) * seam;
  c = mix(c, body, pup); al = max(al, pup);
  o = vec4(c * al, al);`);

// him as one outline, for the black water to grow into
const BUST = [[640, 44], [690, 74], [724, 30], [736, 92], [808, 76], [786, 140], [852, 154], [804, 198], [848, 256], [796, 270], [826, 350], [774, 334], [776, 392], [824, 436], [914, 466], [1026, 516], [1092, 604], [1124, 800], [900, 800], [640, 800], [380, 800], [156, 800], [190, 610], [252, 516], [360, 462], [486, 424], [540, 378], [462, 356], [498, 296], [430, 292], [486, 236], [432, 190], [508, 176], [490, 98], [562, 112], [588, 48]];
const END = { x: 610, y: 320, zoom: 1.12 };
const screen = ([x, y], c) => [640 + (x - c.x) * c.zoom, 360 + (y - c.y) * c.zoom];
const from = even(PUPS.map((q) => screen(q, WIDE))), to = even(BUST.map((q) => screen(q, END)));

// what hangs in the street, far to near: a blank screen at its end, wires with lamps across it, a lamp post close by
function furniture(P, t, k) {
  const a = smooth(0.2, 1, k), up = 40 * (1 - a), box = (x0, y0, x1, y1) => [[x0, y0 + up, 1], [x1, y0 + up, 1], [x1, y1 + up, 1], [x0, y1 + up, 1]];
  P.fill(oval(645, 352 + up, 190, 90), { col: [0.08, 0.36, 0.34], add: 1, soft: 90, a1: a, wob: 0 });
  P.fill(box(585, 316, 705, 376), { col: "#8fd8d4", col2: "#1d5a64", grad: [645, 316, 645, 376], hard: 0.2, a1: 0.8 * a, ink: "#04141a", inkW: 4 });
  for (let i = 0; i < 5; i++) P.line([[592, 326 + 11 * i + up], [698, 326 + 11 * i + up]], [1.2, 1.2], "#0d3038", { a1: 0.6 * a, wob: 0 });
  for (const [x0, y0, x1, y1, n] of [[330, 190, 960, 224, 7], [430, 262, 860, 250, 5], [240, 96, 1050, 70, 8]]) {
    const at = (u) => [mix(x0, x1, u), mix(y0, y1, u) + 34 * Math.sin(Math.PI * u) + up + 2 * Math.sin(t * 3 + u * 9)];
    P.line([at(0), at(0.25), at(0.5), at(0.75), at(1)], Array(3).fill(2.4), "#01080c", { a1: a, wob: 0 });
    for (let i = 1; i < n; i++) { const [x, y] = at(i / n), warm = (i + n) % 6 === 0; P.fill(oval(x, y + 9, 3.6, 7), { col: warm ? [1.3, 0.7, 0.25] : [0.3, 1.2, 1.1], a1: a, wob: 0 }); P.fill(oval(x, y + 9, 16, 18), { col: warm ? [0.4, 0.2, 0.05] : [0.04, 0.3, 0.3], add: 1, soft: 14, a1: a, wob: 0 }); }
  }
  P.fill(box(372, 250, 384, 640), { col: "#02090d", a1: a, wob: 0 });
  P.line([[378, 256 + up], [392, 232 + up], [430, 228 + up]], [12, 9, 6], "#02090d", { a1: a, wob: 0 });
  P.fill(oval(432, 240 + up, 14, 9), { col: [0.7, 1.7, 1.55], a1: a, wob: 0 });
  P.fill(oval(432, 258 + up, 60, 70), { col: [0.06, 0.4, 0.38], add: 1, soft: 55, a1: a, wob: 0 });
  P.line([[384, 262 + up], [384, 620 + up]], [2.4, 2.4], "#2f9fa8", { a1: 0.8 * a, wob: 0 });
}

export function shot1(F, t) {
  if (!F.air.US1_BLACK) F.shader("US1_BLACK", BLACK);
  const push = smooth(0.22, 1.05, t), out = smooth(1.3, 1.9, t), close = lens(PUP, push, 1.9), cam = { x: mix(close.x, WIDE.x, out), y: mix(close.y, WIDE.y, out), zoom: mix(close.zoom, WIDE.zoom, out) };
  const R = t < HIT ? 0 : 330 * outCubic(ramp(HIT, HIT + 0.5, t)) + 1000 * smooth(1.05, 1.6, t), rise = smooth(1.28, 1.86, t), solid = t >= 2.35;
  if (!solid) {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    if (R > 0) F.sky("US1_BLACK", { t, tex: F.plate(t), a: [R, rise > 0 ? mix(H + 8, -130, rise) : 900, 0.5 + 0.55 * smooth(HIT, 1.1, t)], b: [(t - 1.3) * 0.5, 0.15 * rise, 0, 0], blend: "over", ...cam });
    if (rise > 0) F.cels((P) => furniture(P, t, rise), cam);
    if (t > HIT) glass(F, t, { line: 578, k: 0.6 * smooth(HIT + 0.1, 1.1, t) * (1 - 0.5 * out), cam });
    // the first drop, and what it does to the glass
    if (t < HIT + 0.75) F.cels((P) => {
      const fall = inCubic(ramp(0.2, HIT, t)), a = t - HIT;
      if (a < 0 && t > 0.2) {
        const y = mix(150, DROP[1], fall), L = 20 + 90 * fall;
        P.line([[DROP[0], y - L - 24], [DROP[0], y]], [0, 4], "#cffcfa", { a1: 0.8, wob: 0 });
        P.fill([[DROP[0], y - 30, 1], [DROP[0] + 9, y - 4], [DROP[0], y + 7], [DROP[0] - 9, y - 4]], { col: "#f0fffd", col2: "#4f9ca6", grad: [DROP[0] - 8, y - 8, DROP[0] + 8, y + 6], hard: 0.5, ink: "#06141a", inkW: 2 });
      } else if (a >= 0) {
        for (let i = 0; i < 4; i++) { const u = ramp(i * 0.09, 0.45 + i * 0.1, a), r = 12 + 190 * outCubic(u); if (u > 0 && u < 1) P.line([...oval(DROP[0], DROP[1], r, r * 0.34, 36), [DROP[0] + r, DROP[1]]], Array(3).fill(5 * (1 - u)), i % 2 ? TEAL : "#f0fffd", { a1: 1 - u * 0.8, wob: 0 }); }
        for (let i = 0; i < 12; i++) { const q = -3.14 * (i + 0.5) / 12, v = 40 + 60 * hash(i + 3), x = DROP[0] + Math.cos(q) * v * a * 2.6, y = DROP[1] + Math.sin(q) * v * a * 3.4 + 330 * a * a, r = 4.5 * (1 - ramp(0.1, 0.45, a)); if (r > 0.3 && y < DROP[1] + 6) P.fill(oval(x, y, r * 0.7, r), { col: "#e6fffc", wob: 0 }); }
      }
    }, cam);
  } else city(F, t, {});
  // the change: rings close on the pup, it sinks, and comes up out of the glass as black water in his shape
  if (t > 1.62 && t < 2.35) F.cels((P) => {
    const u = ramp(1.62, 1.98, t), c = screen([647, 560], cam);
    for (let i = 0; i < 3; i++) { const v = ramp(i * 0.16, 0.6 + i * 0.2, u); if (v > 0 && v < 1) verdict(P, { x: c[0], y: c[1], rx: mix(520 - 90 * i, 40, inCubic(v)), ry: mix(520 - 90 * i, 40, inCubic(v)) * 0.3, t: t * (i % 2 ? 5 : -5), w: 3.5 }); }
  });
  if (t > 1.82) F.cels((P) => {
    const squash = Math.sin(Math.PI * ramp(1.82, 1.98, t)), g = outBack(ramp(1.95, 2.3, t));
    const base = screen([647, 575], WIDE);
    const pts = from.map(([x, y], i) => [mix(x, to[i][0], g), mix(base[1] + (y - base[1]) * (1 - 0.4 * squash), to[i][1], g)]);
    if (solid) P.with((x, y) => { const s = 1 + 0.09 * Math.exp(-(t - 2.35) * 9) * Math.cos((t - 2.35) * 30); return [...screen([640 + (x - 640) * s, 800 + (y - 800) * s], END), END.zoom * s]; }, () => bust(P, { t, prop: false, open: smooth(2.55, 2.72, t) }));
    else if (t > 1.97) {
      const k = mix(0.5, 1, outBack(ramp(1.97, 2.3, t)));
      for (const [dx, dy, col] of [[-9, -6, [0.55, 1.45, 1.3]], [5, -2, [0.12, 0.5, 0.48]], [0, 0, [0.008, 0.055, 0.075]]])
        P.with((x, y) => { const [a, b] = screen([640 + (x - 640) * k, 800 + (y - 800) * k], END); return [a + dx, b + dy, END.zoom * k]; }, () => bust(flat(P, col), { t, prop: false, open: 0 }));
    }
    else {
      P.fill(pts, { col: [0.15, 0.85, 0.75], a1: 0.5 * ramp(1.82, 1.9, t), soft: 34, add: 0.7, wob: 0 });
      const night = smooth(1.86, 1.96, t);
      P.fill(pts, { col: [mix(0.72, 0.008, night), mix(1.18, 0.055, night), mix(1.12, 0.075, night)], a1: ramp(1.82, 1.9, t), ink: [0.6, 1.5, 1.35], inkW: 5, wob: 0 });
    }
    // drawn into the light before the colour: the lapels, the tie, and the one eye that is not under the hair
    const d = ramp(2.04, 2.3, t);
    if (d > 0 && !solid) {
      const line = (q, w) => P.line(q.map((v) => [...screen(v, END), v[2] ?? 0]), w, [0.3, 1.0, 0.92], { a1: d, wob: 0 });
      for (const q of [[[546, 372], [540, 440], [574, 540], [640, 724]], [[734, 372], [748, 446], [724, 560], [662, 730]]]) line(q, [0, 9, 7, 2]);
      for (const q of [[[596, 430], [672, 528]], [[700, 424], [692, 528]], [[660, 570], [710, 760]]]) line(q, [3, 12, 3]);
      line([[528, 194], [576, 210], [620, 208]], [3, 20, 3]);
      line([[518, 172], [570, 172], [628, 187]], [4, 12, 2]);
      const [x, y] = screen([576, 207], END);
      verdict(P, { x, y, rx: mix(260, 84, outCubic(d)), t: t * 6, w: 5 });
      P.fill(oval(x, y, 13, 9), { col: [2.2, 2.6, 2.5], a1: d, wob: 0 });
    }
  });
  // one torn sheet of water, low on the left and tall on the right, thrown past the lens to the right
  const c = t - 1.9;
  if (c > 0 && c < 0.3) F.cels((P) => {
    const [bx, by] = screen([647, 575], WIDE), k = 1 + 8 * c, g = outCubic(ramp(0, 0.12, c)), fade = 1 - ramp(0.19, 0.3, c);
    P.with((x, y) => [bx + (x - bx) * k + 500 * c + 4200 * c * c, by + (y - by) * k + 260 * c, k], () => {
      const at = (dx, h) => [bx + dx + h * g * 0.55, by - h * g];
      const sheet = (q) => { P.fill(q, { col: "#63c6c2", col2: "#062a33", grad: [bx, by - 170, bx + 60, by + 20], hard: 0.35, ink: "#d8fff8", inkW: 2, a1: 0.82 * fade, wob: 2 }); };
      sheet([at(-104, 0), at(-92, 26), [...at(-74, 62)], at(-60, 24), [...at(-44, 40)], at(-30, 10), at(-6, 0)]);
      sheet([at(6, 0), [...at(4, 96)], at(26, 54), [...at(52, 176)], at(70, 82), at(82, 108), [...at(128, 268)], at(132, 140), [...at(150, 118)], at(170, 130), [...at(226, 196)], at(214, 78), [...at(268, 108)], at(236, 24), at(150, 34), at(96, -8), at(46, 14)]);
      for (const [dx, h0, h1] of [[14, 24, 78], [56, 50, 150], [118, 60, 232], [208, 40, 170]]) P.line([at(dx, h0), at(dx + 6, (h0 + h1) / 2), at(dx - 2, h1)], [0, 5, 0], "#f4fffd", { a1: fade, wob: 0 });
      for (const [dx, h, r] of [[-80, 92, 5], [8, 134, 7], [58, 214, 9], [96, 176, 4], [146, 312, 11], [188, 280, 6], [256, 222, 8], [300, 132, 5], [318, 74, 9], [-20, 58, 3]]) {
        const [x, y] = at(dx, h + 60 * c);
        P.fill([[x - r, y + r * 0.5], [x - r * 0.2, y - r * 0.9], [x + r * 1.7, y - r * 2.1, 1], [x + r * 0.9, y + r * 0.2]], { col: "#e6fffc", col2: "#3f8f9a", grad: [x - r, y - r, x + r, y + r], hard: 0.5, a1: fade, wob: 0 });
      }
    });
  });
  if (solid) F.cels((P) => {
    const a = t - 2.35, r = 430 + 900 * outCubic(a * 2.6);
    P.fill(oval(640, 800, 640, 250), { col: [0.03, 0.34, 0.32], add: 1, soft: 240, wob: 0 });
    if (a < 0.4) for (const k of [1, 0.78]) verdict(P, { x: 640, y: 330, rx: r * k, ry: r * k * 0.8, t, w: 6 * (1 - a / 0.4) + 0.5 });
    burst(P, a, 640, 330, 34, 900, "#bffff6", 3);
  });
  if (t > HIT) F.cels((P) => rain(P, t, Math.round(80 * ramp(HIT, 1.35, t)), 0.45));
  const k = smooth(0.4, 1.4, t);
  return t < 0.25 ? { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 } : { ...LOOK, bloom: 0.5 * k, vig: 0.45 * k, grain: 0.028 * k, sat: 1 + 0.08 * k, knee: 1.05 - 0.1 * k, bars: LOOK.bars * ramp(1.4, 1.9, t), flash: t >= 2.35 ? 0.55 * Math.exp(-(t - 2.35) * 12) : 0, flashC: [0.75, 1, 0.97] };
}
