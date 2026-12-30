// Something stands up out of the sea in front of the town, its back to us, the water coming off it, and the lights come on down its
// spine. Then its eye, very close, with the thing in the sky inside it.
import { back, bust } from "./unit-seal.js";
import { LOOK, oval, sea } from "./unit-seal-kit.js";
import { turn } from "./seal-head.js";
import { glsl } from "../gl.js";
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const LINE = 648;
// uK: lamps lit, uB.x: how hard it is breaking, uB.y: how far up he is, uB.z: the crown of white water as he breaks through
const WATER = glsl`
void main() {
  vec2 p = sheet();
  float near = exp(-pow((p.x - 640.) / 390., 4.));
  float top = ${LINE}. - 30. * uB.y * exp(-pow((abs(p.x - 640.) - 300.) / 110., 2.)) * (.4 + uB.x)
    + 9. * (noise(vec2(p.x * .022, uT * 2.2)) - .5) + 16. * uB.x * (noise(vec2(p.x * .06, uT * 6.)) - .5);
  float y = p.y - top;
  float side = exp(-pow((abs(p.x - 640.) - 300.) / 130., 2.));
  float tall = 250. * uB.z * side * pow(noise(vec2(p.x * .03, uT * 1.3)), 1.6) * (.6 + .8 * noise(vec2(p.x * .11, 3.)));
  float torn = fbm(vec2(p.x * .05 + 3. * noise(p * .03), p.y * .022 + uT * 5.));
  float wall = smoothstep(.3, .72, torn + .5 * (1. - clamp(-y / max(tall, 1.), 0., 1.)) - .28) * smoothstep(tall, tall * .35, -y) * step(y, 0.) * step(1., tall);
  if (y < -46. && wall <= 0.) { o = vec4(0); return; }
  float a = smoothstep(-1.2, 1.2, y);
  vec3 c = mix(vec3(.13, .008, .025), vec3(.014, .0, .008), smoothstep(0., 90., y));
  float rip = noise(vec2(p.x * .014 + uT * .3, pow(max(y, 0.), .65) * 2.4 - uT * 2.));
  c += vec3(.55, .07, .08) * smoothstep(.68, .84, rip) * exp(-y / 60.);
  c *= 1. - .6 * near * smoothstep(60., 0., y) * uB.y;
  float wob = 16. * (noise(vec2(y * .09 - uT * 3., 2.)) - .5);
  float lamp = exp(-pow((p.x - 640. + wob * (1. + y / 40.)) / (16. + y * .35), 2.)) * step(.45, noise(vec2(p.x * .03, y * .28 - uT * 2.))) ;
  c += vec3(.55, 1.2, .1) * lamp * uK * exp(-y / 110.);
  float foam = fbm(vec2(p.x * .035, y * .09 - uT * 3.5));
  float collar = near * smoothstep(26., 0., y) * smoothstep(.62 - .22 * uB.x, .72, foam) * uB.y;
  c = mix(c, vec3(.95, .55, .62), collar);
  c += vec3(.75, .3, .34) * smoothstep(2.6, .4, abs(y - 1.5)) * (.35 + .65 * near);
  float spray = smoothstep(-46., 0., y) * step(y, 0.) * near * uB.x * smoothstep(.52, .8, fbm(vec2(p.x * .045, p.y * .05 + uT * 4.)));
  vec3 froth = mix(vec3(.42, .08, .17), vec3(.95, .72, .84), smoothstep(.45, .75, torn));
  float w = max(wall * .85, spray * .8);
  o = vec4(mix(c * a, froth, w), max(a, w));
}`;

// the edges the water pours from, in the back's own space
const EDGES = [[356, 300, 376, 196], [376, 196, 446, 232], [446, 232, 500, 350], [390, 494, 318, 590], [318, 590, 300, 660], [430, 448, 520, 446], [300, 500, 430, 448], [300, 500, 262, 608], [524, 270, 552, 262], [552, 262, 640, 214]];

function pour(P, t, flow, map) {
  if (flow <= 0) return;
  const all = [...EDGES, ...EDGES.map(([a, b, c, d]) => [1280 - a, b, 1280 - c, d])];
  all.forEach(([ax, ay, bx, by], e) => {
    const side = (ax + bx) / 2 < 640 ? -1 : 1, from = (u) => map(mix(ax, bx, u), mix(ay, by, u));
    const a = from(0), b = from(1), drop = (60 + 80 * hash(e)) * flow;
    P.fill([[a[0], a[1], 1], [b[0], b[1], 1], [b[0] + side * 14, b[1] + drop], [(a[0] + b[0]) / 2 + side * 8, (a[1] + b[1]) / 2 + drop * 0.55], [a[0] + side * 10, a[1] + drop * 0.8]], { col: "#8a6ac8", col2: "#c83848", grad: [a[0], a[1], a[0], a[1] + drop], a1: 0.2 * flow, soft: 7, wob: 5 });
    for (let i = 0; i < 9; i++) {
      const h = e * 17 + i, ph = (t * (1.1 + 0.8 * hash(h)) + hash(h + 5)) % 1;
      if (hash(h + 9) > 0.25 + 0.75 * flow) continue;
      const [x0, y0] = from((i + hash(h + 2)) / 9), at = (s) => [x0 + side * 46 * s * hash(h + 3), y0 + 330 * s * s + 30 * s];
      const s0 = Math.max(0, ph - 0.22), m = at((s0 + ph) / 2);
      P.line([at(s0), m, at(ph)], [0, 2.4 + 2 * hash(h + 7), 0.6], i % 3 ? "#d890b8" : "#f4e4ff", { a1: (1 - ph * 0.7) * Math.min(1, flow * 1.3), wob: 0 });
    }
  });
}

const flipX = (q) => q.map(([x, y, c]) => [1280 - x, y, c]);
function plates(P) {
  for (const m of [(q) => q, flipX]) {
    P.fill(m([[378, 214, 1], [438, 242, 1], [466, 298, 1], [392, 268, 1]]), { col: "#8fd62a", col2: "#24560c", grad: [400, 215, 450, 300], hard: 0.6, ink: "#05030e", inkW: 4 });
    P.fill(m([[396, 300, 1], [470, 322, 1], [540, 462, 1], [492, 452, 1]]), { col: "#3a1c7c", col2: "#170a38", grad: [420, 300, 520, 450], hard: 0.6, ink: "#05030e", inkW: 3 });
    P.fill(m([[402, 500, 1], [520, 462, 1], [536, 496, 1], [430, 540, 1], [344, 606, 1], [356, 556]]), { col: "#35196e", col2: "#130830", grad: [380, 500, 480, 560], hard: 0.6, ink: "#05030e", inkW: 3 });
    P.line(m([[322, 596], [392, 502], [516, 452]]), [2, 6, 3], "#6cae1e");
    P.line(m([[380, 588], [450, 556], [530, 534]]), [1, 5, 1], "#05030e");
    for (let i = 0; i < 3; i++) P.line(m([[420 + 30 * i, 640 - 8 * i], [480 + 30 * i, 612 - 6 * i]]), [0, 5, 0], "#4a2a92");
    P.line(m([[360, 200], [376, 197], [444, 232]]), [1, 3.4, 1], "#e8e0ff", { a1: 0.9 });
    P.line(m([[396, 488], [436, 454], [520, 447]]), [0, 3, 0], "#e8e0ff", { a1: 0.7 });
    P.line(m([[554, 262], [590, 228], [636, 215]]), [0, 3, 0], "#e8e0ff", { a1: 0.8 });
  }
  for (let i = 0; i < 6; i++) { const y = 462 + 46 * i, w = 30 + 5 * i; P.line([[640 - w, y - 14], [640 - w * 0.45, y + 12], [640, y + 20], [640 + w * 0.45, y + 12], [640 + w, y - 14]], [0, 5, 6, 5, 0], "#4a2a92"); }
}

function rise(F, t) {
  const up = outCubic(ramp(-0.05, 0.72, t)), flow = 1 - 0.75 * smooth(0.45, 0.95, t), n = Math.floor(ramp(0.3, 0.9, t) * 6.99);
  const sink = 520 * (1 - up), map = (x, y) => [640 + (x - 640) * 1.02, y * 0.98 - 22 + sink];
  const cam = { x: 640, y: 360 + 8 * (1 - up), zoom: 1.015 + 0.035 * ramp(0, 0.95, t) };
  sea(F, t, { hz: 500, cam });
  F.cels((P) => {
    for (const m of [-1, 1]) P.fill([[640 + m * 430, LINE + 20], [640 + m * 330, LINE - 60 * flow * up], [640 + m * 250, LINE - 150 * flow * up, 1], [640 + m * 190, LINE - 40 * flow], [640, LINE + 20]], { col: "#5a1030", col2: "#150414", grad: [640, LINE - 130, 640, LINE], a1: 0.75 * flow * up, soft: 9, wob: 16 });
    P.with(map, () => { back(P, { t, n }); plates(P); });
    pour(P, t, flow * smooth(0, 0.12, t), map);
  }, cam);
  F.sky("U5_WATER", { t, k: n / 6, b: [flow, up, smooth(0.02, 0.18, t) * (1 - smooth(0.3, 0.75, t)), 0], blend: "over", ...cam });
  F.cels((P) => {
    for (let i = 0; i < 130; i++) {
      const side = i % 2 ? 1 : -1, born = 0.02 + 0.5 * hash(i + 4) ** 1.5, a = t - born;
      if (a < 0) continue;
      const vx = side * (30 + 260 * hash(i + 7)), vy = -(190 + 520 * hash(i + 11) ** 2), x = 640 + side * (200 + 190 * hash(i)) + vx * a, y = LINE + vy * a + 900 * a * a;
      if (y > LINE + 8) continue;
      const r = 1.2 + 3.6 * hash(i + 13) ** 3;
      P.line([[x - vx * 0.03, y - (vy + 1800 * a) * 0.03], [x, y]], [0, r * 1.5], i % 4 ? "#e8b0c8" : "#ffffff", { a1: 0.85, wob: 0 });
    }
    for (let i = 0; i < 3; i++) { const k = ramp(0.1 + 0.2 * i, 0.9 + 0.2 * i, t); if (k <= 0) continue; const rx = 360 + 420 * k, ry = 16 + 46 * k; P.line(Array.from({ length: 25 }, (_, j) => { const a = (j / 24) * Math.PI; return [640 + rx * Math.cos(a), LINE + ry * Math.sin(a)]; }), [0, 3.4 - i, 0], "#e8584a", { a1: 0.8 * (1 - k), wob: 0 }); }
  }, cam);
  return { ...LOOK, bloom: 0.62, vig: 0.42 };
}

function eye(F, t, a) {
  const slide = outCubic(ramp(0, 0.3, a)), lid = mix(0.3, 0.9, smooth(0.14, 0.4, a)), lamp = mix(0.5, 0.82, smooth(0.16, 0.32, a));
  const o = { t, lid, glow: lamp, yaw: 0.2, pitch: 0.02 };
  const cam = { x: mix(884, 738, slide) - 6 * ramp(0.3, 0.45, a), y: 196, zoom: 6.2 + 0.25 * ramp(0, 0.45, a) };
  sea(F, t, { hz: 900, ring: 0 });
  F.cels((P) => bust(P, o), cam);
  // the same way the head is posed in bust(), so that what is added lands on the eye
  const tr = turn(o), q = (yaw) => (x) => 640 + (x - 640) * (1 - 0.42 * yaw * Math.sign(x - 640));
  const pose = (x, y, z = 14) => { const [u, v] = tr(q(0.11)(x), y, z); return [640 + (u - 640) * 1.1, 392 + (v - 392) * 1.1, 1.1]; };
  F.cels((P) => {
    P.with(pose, () => {
      const open = [[666, 209, 1], [674, 207], [716, 200], [745, 196, 1], [734, 207], [716, 216], [686, 217]];
      const cx = 703, cy = 204, cl = { z: 14, clip: open, wob: 0 };
      for (let i = 0; i < 40; i++) { const g = (i / 40) * 6.2832 + 0.12 * hash(i), r0 = 8.8 + hash(i + 2), r1 = 10.6 + 1.6 * hash(i + 5); P.line([[cx + r0 * Math.cos(g), cy + r0 * Math.sin(g)], [cx + r1 * Math.cos(g), cy + r1 * Math.sin(g)]], [0.55, 0], i % 3 ? [0.12, 0.45, 0.02] : [1.8, 2.5, 0.9], cl); }
      const arc = (r, sq, lift, a0, a1) => Array.from({ length: 11 }, (_, i) => { const g = Math.PI * (a0 + (a1 - a0) * (i / 10)); return [cx + r * Math.cos(g), cy + lift + r * sq * Math.sin(g)]; });
      const wide = mix(3.8, 8.6, outCubic(ramp(0.14, 0.36, a)));
      P.fill(oval(cx, cy + 3.6, wide * 1.08, wide, 24), { ...cl, col: "#031006", soft: 0.5 });
      P.line(arc(10.6, 0.7, 9, 1.1, 1.9), [0, 0.9, 0], [2.6, 2.8, 3.2], cl);
      if (a > 0.18) {
        P.line(arc(7.4, 0.95, 5, -0.12, 1.12), [0, 0.8, 0], [1.9, 0.25, 0.25], cl);
        for (const [v, rr, n, s] of [[2.2, 7.4, 5, 1], [7, 6, 4, 0.75]]) for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) / n) * 2 - 1, x = cx + u * rr, y = cy + v + 2 * (1 - u * u), w = 1.35 * s * (1 - 0.35 * u * u);
          P.fill([[x - w, y, 1], [x, y - w * 0.62], [x + w, y, 1], [x, y + w * 0.62]], { ...cl, col: [2.2, 2.1, 1.9] });
          P.fill(oval(x, y, w * 0.34, w * 0.42, 8), { ...cl, col: [1.6, 0, 0.04] });
        }
      }
      const run = 7 * smooth(0.18, 0.45, a) ** 2;
      P.line([[724, 232], [726, 236 + run]], [0, 1.6], "#c8b8ff", { z: 30, a1: 0.7 });
      P.fill(oval(726, 237 + run, 1.7, 2.4, 10), { z: 30, col: "#e8dcff", ink: "#140a32", inkW: 0.6, wob: 0 });
      for (let i = 0; i < 26; i++) { const x = 630 + 150 * hash(i + 40), y = 150 + 130 * hash(i + 60); if (Math.hypot(x - cx, (y - cy) * 1.8) < 52) continue; const r = 0.4 + 0.9 * hash(i + 3); P.fill(oval(x, y, r, r * 1.3, 8), { z: 30, col: "#d8ccff", a1: 0.55, wob: 0 }); }
      for (let i = 0; i < 4; i++) P.line([[752 + 4 * i, 214 + 9 * i], [766 + 4 * i, 207 + 9 * i]], [0, 1.1, 0], "#a890e8", { z: 30, a1: 0.7 });
    });
    const [x, y] = pose(cx0, 204), f = smooth(0.14, 0.3, a) * (1 - 0.5 * smooth(0.3, 0.45, a));
    P.line([[x - 190, y + 1], [x, y], [x + 190, y - 1]], [0, 2.2, 0], [0.5, 1.1, 0.2], { add: 1, soft: 3, a1: f, wob: 0 });
  }, cam);
  return { ...LOOK, bloom: 0.62, vig: 0.55, zoomBlur: 0.06 * (1 - slide), bars: 0.11 };
}
const cx0 = 703;

export function shot5(F, t) {
  if (!F.air.U5_WATER) F.shader("U5_WATER", WATER);
  return t < 0.95 ? rise(F, t) : eye(F, t, t - 0.95);
}
