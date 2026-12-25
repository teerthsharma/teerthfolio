// Cast sheet for seal Aizen: seconds 0 to 3 are the bound look, 4 to 7 the white coat. Portrait, hands, eyes, the chair seen whole.
import { mix } from "../painter.js";
import * as A from "../cast/mirror-lord-seal.js";
import { hash } from "../fx.js";
import { glsl } from "../gl.js";

export const dur = 8;
export const fps = 24;

// white fire with violet edges, climbing; uB.x how far it leaves the middle dark, uB.y the floor line
const FIRE = glsl`
void main() {
  vec2 p = sheet(), q = p * vec2(.0052, .0023) + vec2(0, uT * .9);
  vec2 bend = vec2(fbm(q * 1.4 + 3.), fbm(q * 1.4 + vec2(9., uT * .3))) - .5;
  float f = fbm(q + bend * 1.6), hole = smoothstep(uB.x, uB.x * .35, abs(p.x - 640.));
  f = f + .07 * smoothstep(200., 760., p.y) - .26 * hole;
  vec3 c = mix(vec3(.022, .012, .045), vec3(.11, .05, .2), smoothstep(.3, .44, f));
  c = mix(c, vec3(.36, .18, .62), smoothstep(.485, .495, f));
  c = mix(c, vec3(.72, .52, 1.05), smoothstep(.535, .545, f));
  c = mix(c, vec3(1.1, .94, 1.42), smoothstep(.632, .64, f + .09 * (fbm(vec2(p.x * .03 + bend.x * 8., p.y * .005 + uT * 2.)) - .5)));
  if (p.y > uB.y) { float d = p.y - uB.y; c = mix(c * .35, vec3(.02, .012, .04), smoothstep(0., 260., d)) + vec3(.3, .16, .5) * exp(-d / 26.); }
  c *= .86 + .28 * fbm(p * vec2(.3, .05));
  o = vec4(c, 1);
}`;
// a black sky with a thin moon over pale dunes; uB: moon x, moon y, moon radius, horizon
const NIGHT = glsl`
void main() {
  vec2 p = sheet(), m = p - uB.xy;
  vec3 c = mix(vec3(.012, .014, .035), vec3(.05, .06, .13), smoothstep(-200., uB.w, p.y));
  c += vec3(.8, .85, 1.) * step(.9975, hash(floor(p / 3.))) * .5;
  float a = length(m), b = length(m - uB.z * vec2(.42, -.16));
  float moon = smoothstep(uB.z + 1.5, uB.z - 1.5, a) * smoothstep(uB.z * .93 - 1.5, uB.z * .93 + 1.5, b);
  c += vec3(.16, .2, .36) * exp(-a / (uB.z * 1.6)); c = mix(c, vec3(1.35, 1.4, 1.6), moon);
  for (int i = 0; i < 4; i++) {
    float k = float(i), h = uB.w + 34. * k * k + 10. * k + (18. + 16. * k) * sin(p.x * (.006 - .001 * k) + k * 2.4) + 9. * sin(p.x * .017 + k);
    float in_ = smoothstep(-1.5, 1.5, p.y - h), lee = smoothstep(-.1, .1, sin(p.x * (.006 - .001 * k) + k * 2.4 + 1.2) + (p.y - h) * .012);
    vec3 s = mix(vec3(.66, .68, .82), vec3(.2, .21, .36), lee) * (.62 + .13 * k);
    c = mix(c, s * (.92 + .16 * noise(p * vec2(.02, .16))), in_);
  }
  o = vec4(c, 1);
}`;
export const load = async (F) => { F.shader("ML_FIRE", FIRE); F.shader("ML_NIGHT", NIGHT); };
const LOOK = { bloom: 0.5, knee: 0.95, vig: 0.55, grain: 0.04, fringe: 0.006, bars: 0.085 };

function sparks(P, t, col, n = 70) {
  for (let i = 0; i < n; i++) { const u = (hash(i + 2) + t * (0.1 + 0.2 * hash(i + 7))) % 1, x = 1280 * hash(i + 31) + 30 * Math.sin(t * 2 + i), y = 760 - 800 * u, r = 1.5 + 5 * hash(i + 51) ** 3; P.fill([[x - r, y], [x, y - r * 1.6], [x + r, y], [x, y + r * 1.6]], { col, wob: 0, a1: 0.9 }); }
}
// the picture itself giving way: rays from one point, rings of chords between them, a few panes slipped
function broken(P, x, y) {
  const N = 17, ray = (i, r) => { const a = (i % N) / N * 6.283 + 0.24 * hash(i % N) + 0.2 * (hash((i % N) * 5 + r) - 0.5), k = r * (0.8 + 0.45 * hash((i % N) * 7 + Math.round(r))); return [x + k * Math.cos(a), y + k * Math.sin(a), 1]; };
  const R = [0, 60, 150, 300, 560, 1100];
  for (let i = 0; i < N; i++) for (let k = 1; k < R.length - 1; k++) {
    const clear = ([x, y]) => Math.hypot((x - 640) / 130, (y - 235) / 120) > 1;
    const q = [ray(i, R[k]), ray(i + 1, R[k]), ray(i + 1, R[k + 1]), ray(i, R[k + 1])], h = hash(i * 11 + k * 3);
    if (h > 0.6) P.fill(q, { col: h > 0.82 ? "#e6ecff" : "#0a0c1c", a1: h > 0.82 ? 0.13 : 0.3, wob: 0 });
    if (h > 0.66) P.line([q[0], q[1]], [2.2, 2.2], "#f2f5ff", { a1: 0.85, wob: 0 });
    if (!clear(q[0]) || !clear(q[3]) || !clear([(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2])) continue;
    P.line([q[0], q[3]], [mix(7, 3, k / 4) * (0.4 + h), mix(4, 1.2, k / 4) * (0.4 + h)], "#f2f5ff", { wob: 0 }); P.line([[q[0][0] + 3, q[0][1] + 3], [q[3][0] + 3, q[3][1] + 3]], [2.4, 1.2], "#0a0c1c", { a1: 0.7, wob: 0 });
  }
}

const SHOTS = [
  (F, t) => { F.sky("ML_FIRE", { t, b: [520, 2000, 0, 0] }); F.cels((P) => { A.suit(P); A.boundHead(P, { t, pitch: 0.03, dy: 8, open: 0.55 }); }, { x: 640, y: 262, zoom: 1.24 }); F.cels((P) => sparks(P, t, [1.3, 1, 1.7])); return LOOK; },
  (F, t) => {
    F.sky("ML_FIRE", { t, b: [300, 2000, 0, 0], zoom: 1.3 });
    F.cels((P) => { A.suit(P, { snap: 1 }); A.boundHead(P, { t, yaw: 0.3, pitch: -0.08, dx: 6, dy: 4, open: 0.6, wind: 2.4, look: [-3, 1] }); A.shreds(P, t); }, { x: 650, y: 372, zoom: 0.8, roll: 0.04 });
    F.cels((P) => sparks(P, t, [1.3, 1, 1.7], 120)); return { ...LOOK, bloom: 0.65 };
  },
  (F, t) => { F.sky("ML_FIRE", { t, b: [520, 2000, 0, 0], zoom: 1.8 }); F.cels((P) => { A.suit(P); A.boundHead(P, { t, open: 0.6, glow: 2 }); }, { x: 650, y: 204, zoom: 3.1 }); return { ...LOOK, bars: 0.14 }; },
  (F, t) => { F.sky("ML_FIRE", { t, b: [150, 640, 0, 0] }); F.cels((P) => { A.throne(P, "bound"); A.seated(P, "bound", { t, pitch: 0.08, dy: 14, open: 0.5 }); }, { x: 640, y: 500, zoom: 0.55 }); F.cels((P) => sparks(P, t, [1.3, 1, 1.7])); return { ...LOOK, bloom: 0.6 }; },
  (F, t) => { F.sky("ML_NIGHT", { t, b: [1010, 190, 92, 560] }); F.cels((P) => { A.coat(P); A.coatHead(P, { t, pitch: 0.02, dy: 6, open: 0.62, rim: [0.9, 1, 1.3] }); }, { x: 640, y: 262, zoom: 1.24 }); return LOOK; },
  (F, t) => { F.sky("ML_NIGHT", { t, b: [230, 170, 80, 600] }); F.cels((P) => { A.coat(P); A.coatHead(P, { t, yaw: 0.2, roll: 0.13, dx: 26, dy: 10, open: 0.5, look: [-2, 2], rim: [0.9, 1, 1.3] }); A.restingFist(P); }, { x: 680, y: 380, zoom: 0.92 }); return LOOK; },
  (F, t) => { F.sky("ML_NIGHT", { t, b: [1090, 170, 90, 640], zoom: 1.3 }); F.cels((P) => { A.coat(P); A.coatHead(P, { t, open: 0.62, glow: 2 }); }, { x: 640, y: 204, zoom: 3.1 }); return { ...LOOK, bars: 0.14 }; },
  (F, t) => { F.sky("ML_NIGHT", { t, b: [980, 180, 96, 520] }); F.cels((P) => { A.throne(P, "coat"); A.seated(P, "coat", { t, pitch: 0.08, dy: 14, open: 0.55 }); }, { x: 640, y: 540, zoom: 0.46 }); F.cels((P) => broken(P, 372, 300)); return LOOK; },
];
export function draw(F, t) {
  F.jolt = [0, 0];
  F.begin([0.02, 0.015, 0.04, 1]);
  F.end({ t, ...SHOTS[Math.min(7, Math.floor(t))](F, t) });
}
