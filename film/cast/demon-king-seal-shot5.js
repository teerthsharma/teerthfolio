// 5, face then one huge place. He looks up and both eyes burn (light: the eyes); circles open through the shut walls; four frames of
// nothing; then every wall is cracks, the cracks are light, and the burning pieces part onto night and red. He does not move at all.
import { inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { flat, keep, oval } from "./hero-kit.js";
import { hash } from "./seal-head.js";
import * as E from "./demon-king-seal-enemy.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";
import { GAP, wayOut } from "./demon-king-seal-shot4.js";

export const DUR = 2.6;
export const PLACE = 0.75, HIT = 1.4; // seconds into the shot
const VP = [640, 318], EYES = [[568, 200], [690, 192]];

// the walls as a tiling of broken pieces over the picture. uB: x, y of the look, how far the cracks have run, how far the pieces have parted
const SHATTER = glsl`
uniform sampler2D uTex;
vec3 cell(vec2 q) { // distance to the nearest edge of a jittered tiling, and the tile's own number
  vec2 n = floor(q), f = fract(q), mg = vec2(0), mr = vec2(0); float md = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = g + hash2(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  float e = 8.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = mg + vec2(x, y), r = g + hash2(n + g) - f; if (dot(mr - r, mr - r) > 1e-4) e = min(e, dot(.5 * (mr + r), normalize(r - mr))); }
  return vec3(e, hash2(n + mg + 7.));
}
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), size = 62. + r * .2;
  vec2 q = d / size + .12 * (vec2(noise(p * .03), noise(p * .03 + 9.)) - .5);
  vec3 a = cell(q), b = cell(q * 2.7 + 31.);
  float run = uB.z * 1100., on = smoothstep(run, run - 90., r + 70. * noise(p * .02)), part = uB.w;
  vec2 fall = (a.yz - .5) * 90. * part + vec2(0, 110. * part * part * (a.y + .2)) + normalize(d + .01) * 110. * part * part;
  vec2 uv = (p - fall * on) / vec2(1280, 720); uv.y = 1. - uv.y; vec3 c = texture(uTex, uv).rgb * (1. + .7 * on * (a.z - .5));
  float e = a.x * size, e2 = b.x * size / 2.7;
  float eat = noise(p * .022 + a.yz * 40.) * .85 + noise(p * .09) * .15;          // ragged: the fire bites into each piece
  float w = 2. + part * part * (26. + 30. * eat) * (1. + 1.6 * exp(-r / 230.)), ew = max(e - w, 0.);
  // behind: night above, the red cloud, and very far the warm window
  float n = fbm(p * .006 - vec2(0, uT * .3) + fbm(p * .01));
  vec3 behind = mix(vec3(.03, .006, .07), vec3(.14, .02, .2), n);
  behind = mix(behind, mix(vec3(.3, .012, .06), vec3(.95, .1, .12), smoothstep(.45, .72, n)), smoothstep(.34, .66, n + .18 * smoothstep(600., 200., p.y)));
  behind += vec3(.9, .35, .2) * exp(-r / 120.) * .55 + vec3(.3, .05, .35) * exp(-r / 420.);
  vec2 wq = d - vec2(0, -4); float arch = max(max(abs(wq.x) - 14., wq.y - 22.), min(-wq.y - 6., length(wq + vec2(0, 6)) - 14.));
  behind = mix(behind, vec3(2.6, 1.8, .8) - vec3(.6, .7, .45) * smoothstep(-20., 22., wq.y), smoothstep(1.2, -1.2, arch) * step(1.4, abs(wq.x)));
  behind += vec3(.8, .35, .06) * exp(-max(arch, 0.) / 14.);
  float gap = smoothstep(w + 1.5, w - 1.5, e);
  float young = 1. - smoothstep(.0, .5, part);
  float lit = exp(-ew / 2.4) * 1.3 * (e < w - 1.5 ? exp((e - w + 1.5) / 3.) : 1.) + .16 * exp(-ew / 11.) + exp(-e2 / 1.1) * .55 * young * smoothstep(420., 0., r - 200.);
  float rays = pow(noise(vec2(atan(d.y, d.x) * 14., uT * 3.)), 5.) * smoothstep(60., 420., r);
  // the rim of every piece chars, then burns
  float live = on * (1. - gap);
  c *= 1. - .85 * live * part * exp(-ew / (10. + 16. * eat));
  c *= 1. - .35 * on * young * (1. - gap);
  c = mix(c, vec3(.022, .006, .06) + c * .16 + vec3(.11, .06, .26) * smoothstep(.1, .06, abs(fract((p.x + p.y * .6) * .006 + a.z * 3.) - .5)), smoothstep(.05, .45, part) * on * .9);
  c = mix(c, behind, gap * on);
  float flick = .6 + .8 * noise(p * .06 + vec2(0, uT * 9.));
  vec3 fire = (vec3(3., 2.1, 1.7) * exp(-ew / 2.2) + vec3(1.1, .18, .34) * exp(-ew / 5.) + vec3(.2, .03, .34) * exp(-ew / 16.)) * flick * live * smoothstep(.02, .3, part);
  c += fire;
  c += (vec3(1.3, .85, 2.5) * lit * (e < w ? young : 1.) * mix(1., .1, smoothstep(.1, .5, part)) + vec3(.7, .35, 1.8) * rays * young) * on;
  // sparks lifting off the edges into the openings
  vec2 sq = vec2(p.x + 14. * sin(p.y * .03 + uT * 4.), p.y + uT * 120.) / 9.; float spark = step(.93, hash(floor(sq))) * smoothstep(.38, .12, length(fract(sq) - .5));
  c += vec3(3., 1.5, .9) * spark * gap * on * part * exp(-(w - e) / 18.);
  c += vec3(2.2, 1.9, 3.) * exp(-r * r / 3000.) * young * on;
  o = vec4(c, 1);
}`;
const shatter = (F, t, x, y, run, part) => {
  if (!F.air.DK5_SHATTER) F.shader("DK5_SHATTER", SHATTER);
  F.sky("DK5_SHATTER", { t, tex: keep(F), b: [x, y, run, part] });
};

// a four-point glint as an eye catches, slanted so that the pair never reads as a frame across the face
function glint(P, [x, y], age) {
  if (age < 0) return;
  const k = Math.exp(-age * 7), len = 20 + 60 * outCubic(age * 5);
  for (const [dx, dy, w] of [[len, -len * 0.55, 7], [len * 0.3, len * 0.8, 4]]) P.line([[x - dx, y - dy], [x, y], [x + dx, y + dy]], [0, 1 + w * k, 0], [2.6, 2.3, 3.2], { add: 1, soft: 1.5, a1: 0.3 + 0.7 * k, wob: 0 });
}
function face(F, t) {
  const up = smooth(0.1, 0.5, t), k = smooth(0, PLACE, t), seen = smooth(0.28, 0.42, t), age = t - 0.42;
  E.walls(F, 5.6 + t, { vp: [640, 330], shut: 1, gap: GAP + 300, circles: 0.09 + 0.12 * seen });
  const tilt = smooth(0.16, 0.38, t), cam = { x: mix(664, 640, tilt), y: mix(362, mix(276, 256, up), tilt), zoom: mix(3.05, mix(2.3, 2.65, k), tilt) + 0.07 * Math.exp(-Math.max(0, age) * 10) * ramp(0, 0.04, age), roll: -0.03 }; // the mouth stays above the spoken line
  F.cels((P) => H.flakes(P, 5.6 + t * 2), { x: 640, y: 360, zoom: 1.2 });
  F.cels((P) => H.bust(P, { t: twos(t), smile: 0.05 + 1.05 * outBack(ramp(0.06, 0.22, t)), lift: 0.1 + 0.45 * outBack(ramp(0.4, 0.75, t)), pitch: mix(0.14, -0.1, up), roll: -0.02, yaw: 0, open: t < 0.3 ? mix(0.75, 0.4, ramp(0.12, 0.28, t)) : mix(0.4, 1, outBack(ramp(0.3, 0.45, t))), glow: 0.55 + 1.05 * seen }), cam);
  // before the eyes open he is nearly in the dark; then they are the lamp
  F.cels((P) => {
    if (seen < 1) P.fill([[0, 0, 1], [1280, 0, 1], [1280, 720, 1], [0, 720, 1]], { col: "#04010c", a1: 0.36 * (1 - seen), wob: 0 });
    for (const [x, y] of EYES) P.fill(oval(x, y, 40, 30), { col: [0.22 * seen, 0.04 * seen, 0.5 * seen], add: 1, soft: 46, a1: 0.7, wob: 0 });
  }, cam);
  F.cels((P) => { for (const [x, y] of EYES) glint(P, [x + 9, y + 2], age); }, cam);
  F.cels((P) => H.flakes(P, 5.6 + t * 6, true));
  return { ...K.LOOK, bloom: 0.8, flash: 0.22 * Math.max(0, 1 - Math.abs(age) * 14) };
}
// him from behind, black against what he does: hair in big points, the collar, a rim of light from what is ahead of him
const NAPE = [[[560, 110], [446, 210], [540, 196]], [[548, 180], [450, 318], [566, 252]], [[582, 230], [532, 372], [628, 262]], [[616, 80], [520, 22], [586, 140]], [[664, 78], [764, 34], [704, 142]], [[720, 112], [836, 196], [740, 198]], [[732, 180], [826, 312], [714, 252]], [[698, 228], [744, 366], [652, 264]], [[668, 236], [644, 334], [604, 250]], [[540, 120], [436, 130], [520, 190]], [[742, 118], [842, 118], [756, 188]]];
function watcher(P, t, lit, red) {
  const rim = [mix(mix(0.6, 1.5, lit), 2.3, red), mix(mix(0.35, 0.95, lit), 0.55, red), mix(mix(1.35, 2.9, lit), 1.3, red)], thin = [rim[0] * 0.42, rim[1] * 0.4, rim[2] * 0.5];
  const draw = (D) => () => {
    H.bust(D, { t: 1, shut: true, roll: 0, lift: 0.2 + 0.5 * smooth(HIT, HIT + 0.3, t) });
    for (const q of NAPE) D.fill(q.map(([x, y]) => [x, y, 1]), { col: "#000000", z: 30 });
  };
  const at = (dx, dy, f) => K.scaled(P, [640 + dx, 548 + dy], 0.7, [640, 250], f);
  P.fill(oval(640, 560, 300, 190, 32), { col: [rim[0] * 0.3, rim[1] * 0.2, rim[2] * 0.3], add: 1, soft: 120, a1: 0.7, wob: 0 });
  for (const [dx, dy] of [[0, -6], [-2.5, -2], [2.5, -2]]) at(dx, dy, draw(flat(P, rim)));
  at(0, 0, draw(flat(P, "#05020c")));
  at(0, 0, () => {
    const L = (q, w, col = thin, o = {}) => P.line(q, w, col, { wob: 0, ...o });
    for (const m of [(x) => x, (x) => 1280 - x]) {
      const s = (q) => q.map(([x, y]) => [m(x), y]);
      // the stand-up collar from behind: two tall points and the gold along them
      P.fill(s([[640, 340], [560, 318], [450, 196, 1], [478, 326], [530, 420], [640, 450]]), { z: 40, col: "#0d0722", col2: "#22114e", grad: [640, 450, 470, 220], hard: 0.5, wob: 0 });
      L(s([[640, 340], [560, 318], [450, 196]]), [2, 9, 3], rim, { z: 41 });
      L(s([[450, 196], [478, 326], [530, 420], [626, 450]]), [2, 6, 6, 2], thin, { z: 41 });
      L(s([[470, 240], [494, 326], [542, 408]]), [0, 5, 0], [1.4, 0.8, 0.16], { z: 41 });
      L(s([[520, 448], [430, 452], [330, 496], [262, 562]]), [0, 8, 6, 0]);
      L(s([[560, 506], [500, 594], [474, 720]]), [0, 7, 3], [0.3, 0.14, 0.75]);
    }
    for (const [i, q] of NAPE.entries()) if (i !== 3) L([q[0], [(q[0][0] + q[1][0]) / 2 + 6, (q[0][1] + q[1][1]) / 2 - 6], q[1]], [0, 6, 0], i % 2 ? thin : [0.3, 0.16, 0.8], { z: 31 });
    L([[640, 450], [634, 564], [644, 720]], [3, 9, 5], [0.3, 0.14, 0.75], { z: 41 });
  });
}
// burning pieces of the walls coming on past him
function pieces(P, a) {
  for (let i = 0; i < 18; i++) {
    const an = 6.2832 * hash(i + 41), u = a * (0.9 + hash(i + 42)) - 0.25 * hash(i + 43);
    if (u <= 0) continue;
    const d = 90 + 620 * u ** 1.5, x = 640 + Math.cos(an) * d * 1.25, y = 318 + Math.sin(an) * d * 0.75 + 140 * u * u, s = 5 + u * u * (30 + 70 * hash(i + 44)), th = an + u * 5 * (hash(i + 45) - 0.5);
    const q = [[0, 1.5], [1.3, 0.55], [2.5, 0.9], [3.6, 0.5], [4.9, 1]].map(([b, r]) => [x + s * r * Math.cos(th + b), y + s * r * Math.sin(th + b), 1]);
    P.fill(q, { col: "#070312", col2: "#23104c", grad: [x - s, y - s, x + s, y + s], hard: 0.6, wob: 0 });
    P.line([q[3], q[4], q[0], q[1]], [0, s * 0.22, s * 0.18, 0], [2.8, 1.1, 0.9], { add: 0.4, wob: 3 });
    P.line([q[4], q[0]], [0, s * 0.07, 0], [3, 2.6, 2.6], { wob: 2 });
    for (let j = 0; j < 5; j++) { const v = hash(i * 9 + j), ex = x - Math.cos(an) * s * (1 + 2 * v) + 16 * Math.sin(j * 2.2 + u * 9), ey = y - Math.sin(an) * s * v - 60 * v * u; P.fill(oval(ex, ey, 2 + 3 * (1 - v), 3 + 4 * (1 - v), 6), { col: [3, 1.3 + v, 0.8 + 2 * v], wob: 0 }); }
  }
}
function walls(F, t) {
  const still = Math.min(t, 1.25), z = 1 + 0.07 * smooth(PLACE, 1.25, still) + 0.035 * outCubic(ramp(HIT, HIT + 0.15, t)) + 0.05 * inCubic(ramp(HIT, DUR, t));
  const cam = { x: 640, y: 360, zoom: z }, open = smooth(PLACE, 1.2, still);
  E.walls(F, 6 + still, { vp: VP, shut: 1, gap: GAP, circles: 0.09 + 0.4 * open }, cam);
  F.cels((P) => {
    wayOut(P, VP, 0.35, 1);
    [[560, 0.78], [420, 0.87], [305, 0.96], [215, 1.05], [140, 1.14]].forEach(([r, t0], i) => K.circle(P, VP[0], VP[1], r, (i % 2 ? -1 : 1) * still * 0.4, ramp(t0, t0 + 0.14, t)));
  }, cam);
  if (t >= HIT) shatter(F, t, VP[0], VP[1] - 8, 0.25 + 0.95 * ramp(HIT, HIT + 0.22, t), smooth(HIT + 0.3, DUR + 0.08, t));
  F.cels((P) => watcher(P, t, smooth(HIT, HIT + 0.08, t), smooth(HIT + 0.55, DUR - 0.1, t)), cam);
  if (t > HIT + 0.3) F.cels((P) => { pieces(P, t - HIT - 0.3); H.flakes(P, 2 + (t - HIT) * 9, true); });
  return { ...K.LOOK, bloom: t >= HIT ? 0.45 : 0.75, knee: t >= HIT ? 1.15 : 0.9, vig: 0.4 };
}
export const shot5 = (F, t) => (t < PLACE ? face(F, t) : walls(F, t));
