// Shot 9, its face coming apart: the cut flashes, the halves slip along it, cracks run outward and it breaks into burning pieces
// that rise and go to sparks while the snow falls through. Light: the burning edges.
import { hash, outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { keep, oval } from "./hero-kit.js";
import { body } from "./earring-seal-enemy.js";
import { night, POST, snow } from "./earring-seal-kit.js";

const C = [640, 300], N = [0.3872, 0.922], T = [0.922, -0.3872]; // the cut: a point, its normal (downward), its run
const CELL = 180, COLS = 8, ROWS = 5;
const BITS = Array.from({ length: COLS * ROWS }, (_, k) => {
  const x = -80 + CELL * ((k % COLS) + 0.15 + 0.7 * hash(k + 1)), y = -90 + CELL * (Math.floor(k / COLS) + 0.15 + 0.7 * hash(k + 50));
  const off = Math.abs((x - C[0]) * N[0] + (y - C[1]) * N[1]), l = Math.hypot(x - C[0], y - C[1]) || 1;
  return { x, y, go: 0.25 + off * 0.00072 + 0.07 * hash(k + 7), dx: (x - C[0]) / l, dy: (y - C[1]) / l, spin: (hash(k + 13) - 0.5) * 7, up: 0.6 + hash(k + 19) };
});
const slide = (t) => outBack(ramp(0.1, 0.27, t));
const shear = (t) => -45 * outCubic(ramp(0.1, 0.45, t)); // along the cut: the upper half up it, the lower down it
const flight = (b, s, a, t) => [(T[0] * shear(t) + N[0] * 34 * slide(t)) * s + (b.dx + N[0] * s * 0.7) * (110 * a + 380 * a * a), (T[1] * shear(t) + N[1] * 34 * slide(t)) * s + (b.dy + N[1] * s * 0.7) * (110 * a + 380 * a * a) - 330 * b.up * a * a];
const vec = (b) => `vec4(${b.x.toFixed(1)}, ${b.y.toFixed(1)}, ${b.go.toFixed(3)}, ${b.spin.toFixed(2)})`;
const APART = glsl`
uniform sampler2D uTex;
const int COLS = ${COLS}, ROWS = ${ROWS};
const vec4 B[${COLS * ROWS}] = vec4[](${BITS.map(vec).join(", ")});
const float UP[${COLS * ROWS}] = float[](${BITS.map((b) => b.up.toFixed(2)).join(", ")});
const vec2 C = vec2(${C[0]}., ${C[1]}.), N = vec2(${N}), T = vec2(${T});
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  float t = uT, g1 = clamp((t - .1) / .17, 0., 1.) - 1., gap = 1. + 2.7 * g1 * g1 * g1 + 1.7 * g1 * g1;
  float h1 = 1. - clamp((t - .1) / .35, 0., 1.), shear = -45. * (1. - h1 * h1 * h1);
  vec4 acc = vec4(0);
  for (int i = 0; i < COLS * ROWS; i++) for (int k = 0; k < 2; k++) {
    float s = k == 0 ? -1. : 1., a = max(0., t - B[i].z);
    float size = (1. - .07 * smoothstep(0., .05, a)) * (1. - smoothstep(.22, .6, a));
    if (size <= .01) continue;
    vec2 seed = B[i].xy, dir = normalize(seed - C) + N * s * .7;
    vec2 d = (T * shear + N * 34. * gap) * s + dir * (110. * a + 380. * a * a) - vec2(0, 330. * UP[i] * a * a);
    float th = B[i].w * a, c = cos(th), n = sin(th);
    vec2 r = p - seed - d, q = seed + vec2(c * r.x + n * r.y, -n * r.x + c * r.y) / size;
    if (dot(q - seed, q - seed) > 62000.) continue;
    float off = dot(q - C, N) * s;
    if (off < 0.) continue;
    ivec2 g = ivec2(floor((q + vec2(80, 90)) / ${CELL}.));
    float d1 = 1e9, d2 = 1e9; int who = -1; vec2 s1 = vec2(0), s2 = vec2(0);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      ivec2 h = g + ivec2(x, y); if (h.x < 0 || h.y < 0 || h.x >= COLS || h.y >= ROWS) continue;
      int j = h.y * COLS + h.x; vec2 w = B[j].xy; float l = dot(q - w, q - w);
      if (l < d1) { d2 = d1; s2 = s1; d1 = l; s1 = w; who = j; } else if (l < d2) { d2 = l; s2 = w; }
    }
    if (who != i) continue;
    vec2 uv = vec2(q.x / 1280., 1. - q.y / 720.);
    if (uv.y < 0. || uv.y > 1.) continue;
    uv.x = 1. - abs(1. - abs(uv.x));                  // the shear runs past the picture's sides: fold it back
    vec4 pix = texture(uTex, uv);
    if (pix.a < .02) continue;
    float wob = 5. * (noise(q * .06) - .5) + 2. * (noise(q * .2) - .5);
    float vor = (d2 - d1) / (2. * max(1., distance(s1, s2))) + wob, cut = off + wob * .5;
    float crack = smoothstep(-.12, .02, t - B[i].z), hot = smoothstep(.04, .14, t) * (1. - .5 * smoothstep(.35, .6, a));
    vec3 col = pix.rgb * (1. - .2 * smoothstep(.05, .2, t));
    col += pix.a * vec3(.95, .34, .05) * exp(-cut / 60.) * hot * .8 * (1. - smoothstep(.1, .2, t));
    col = mix(col, vec3(.09, .015, .01) * pix.a, .8 * smoothstep(.08, .42, a));
    float e = min(t > .1 ? cut : 1e3, crack > 0. ? vor / max(crack, .05) : 1e3);
    float w = 3. + 7. * smoothstep(0., .12, a);
    vec3 fire = mix(vec3(2.6, 2.2, 1.2), vec3(1.7, .5, .03), smoothstep(.2 * w, .9 * w, e));
    fire = mix(fire, vec3(.7, .05, .02), smoothstep(w, 1.9 * w, e));
    col = mix(col, fire * pix.a, (1. - smoothstep(1.6 * w, 2.3 * w, e)));
    col = mix(col, mix(vec3(2.5, 2.2, 1.3), vec3(1.9, 1.15, .2), smoothstep(3., 12., cut)) * pix.a, (1. - smoothstep(10., 15., cut)) * step(.1, t));
    acc = vec4(col, pix.a) + acc * (1. - pix.a);
  }
  o = acc;
}`;
export const load = (F) => F.shader("ES_APART", APART);

function sparks(P, t) {
  for (let i = 0; i < 90; i++) {
    const a = t - 0.1 - 0.14 * hash(i + 2); if (a < 0 || a > 0.55) continue;
    const u = (hash(i + 5) - 0.5) * 1300, s = hash(i + 6) < 0.5 ? -1 : 1, v = s * (90 + 520 * hash(i + 9)) * outCubic(a * 1.6);
    const x = C[0] + T[0] * u + N[0] * v, y = C[1] + T[1] * u + N[1] * v - 120 * a, k = (1 - a / 0.55) * (3 + 7 * hash(i + 11));
    P.line([[x, y], [x - N[0] * s * k * 6, y - N[1] * s * k * 6]], [k, 0], i % 3 ? [2.2, 0.85, 0.15] : [2.5, 2, 0.9], { wob: 0 });
  }
  BITS.forEach((b, j) => {
    for (let i = 0; i < 9; i++) {
      const born = b.go + 0.08 + 0.3 * hash(j * 9 + i), a = t - born; if (a < 0) continue;
      const s = i % 2 ? 1 : -1, [dx, dy] = flight(b, s, born - b.go, born), x = b.x + dx + (hash(j + i * 31) - 0.5) * 150 + 40 * Math.sin(a * 9 + i) * a, y = b.y + dy + (hash(j + i * 57) - 0.5) * 150 - (130 + 420 * hash(i + j)) * a;
      if (x < -20 || x > 1300 || y < 20 || y > 720) continue;
      const r = (2 + 8 * hash(j + i * 3) ** 2) * Math.max(0.25, 1 - a * 1.3);
      P.fill([[x - r, y], [x, y - r * 2.6], [x + r, y], [x, y + r * 1.2]], { col: i % 3 ? [2.0, 0.8, 0.15] : [2.4, 1.9, 0.85], wob: 0 });
      if (i === 0) P.fill(oval(x, y, r * 7), { col: [0.34, 0.11, 0.01], add: 1, soft: r * 6, wob: 0 });
    }
  });
}

// thick sparks pouring down out of the cut, across the teeth
function pour(P, t) {
  for (let i = 0; i < 150; i++) {
    const a = t - 0.13 - 0.42 * hash(i + 401); if (a < 0 || a > 0.5) continue;
    const u = 900 * (hash(i + 402) - 0.5), side = hash(i + 403) < 0.5 ? -1 : 1, vx = 130 * (hash(i + 404) - 0.5), vy = 230 + 260 * hash(i + 405), k = (4 + 8 * hash(i + 406) ** 2) * (1 - a / 0.55);
    const at = (b) => [C[0] + T[0] * u + N[0] * side * 34 + vx * b, C[1] + T[1] * u + N[1] * side * 34 + vy * b + 900 * b * b];
    P.line([at(Math.max(0, a - 0.07)), at(Math.max(0, a - 0.035)), at(a)], [0, k * 0.7, k], i % 3 ? [2.3, 1.3, 0.25] : [2.6, 2.3, 1.3], { wob: 0 });
    P.fill(oval(...at(a), k * 0.7, k * 0.7, 8), { col: [2.6, 2.3, 1.3], wob: 0 });
  }
}

export function shot9(F, t) {
  const u = smooth(0, 0.9, t), cam = { x: 640, y: 262, zoom: 1.5 };
  // it is frozen where it was cut: paint it alone, keep it, and break the picture of it
  F.g.clear(F.paint, [0, 0, 0, 0]);
  F.cels((P) => body(P, 1.4), cam);
  const demon = keep(F);
  night(F, t, [250, 150, 170]);
  const open = smooth(0.0, 0.06, t) * (1 - smooth(0.1, 0.2, t)), dark = smooth(0.1, 0.2, t) * (1 - smooth(0.45, 0.8, t));
  F.cels((P) => {
    const along = (k) => [C[0] + T[0] * k, C[1] + T[1] * k];
    P.line([along(-800), along(0), along(800)], [20, 70, 20], [0.45, 0.12, 0.01], { add: 1, soft: 60, a1: open, wob: 0 });
    P.fill(oval(C[0], C[1], 520, 380), { col: [0.5, 0.14, 0.01], add: 1, soft: 300, a1: open, wob: 0 });
    // what shows through the wound: cold dark night, and the snow falling in it
    P.line([along(-800), along(0), along(800)], [130, 150, 130], "#030818", { a1: 0.9 * dark, soft: 36, wob: 0 });
    for (let i = 0; i < 70; i++) { const [x, y] = along(1300 * (hash(i + 301) - 0.5)), r = 2 + 4 * hash(i + 303) ** 2; P.fill(oval(x + 90 * (hash(i + 302) - 0.5), y + 90 * (hash(i + 304) - 0.5) + ((t * (60 + 80 * hash(i))) % 40), r, r, 8), { col: "#dcecff", a1: dark, wob: 0 }); }
  });
  F.sky("ES_APART", { t, tex: demon, blend: "over" });
  F.cels((P) => {
    const cut = 1 - outCubic(ramp(0.06, 0.2, t)), grow = outCubic(ramp(0, 0.06, t)), along = (k, v = 0) => [C[0] + T[0] * k + N[0] * v, C[1] + T[1] * k + N[1] * v];
    if (cut > 0) {
      const q = [along(-780), along(0), along(-780 + 1560 * grow)];
      q[1] = along(-780 + 780 * grow);
      P.line(q, [0, 54 * cut, 0], [1.8, 0.6, 0.06], { add: 1, soft: 30, wob: 0 });
      P.line(q, [0, 22 * cut, 0], [2.6, 2.3, 1.6], { wob: 0 });
    }
    sparks(P, t);
    pour(P, t);
  });
  snow(F, t, { n: 120, near: 10, seed: 23 });
  return { ...POST, bloom: 0.72, vig: 0.5, flash: 0.22 * Math.max(0, 1 - t * 9), flashC: [1, 0.86, 0.6], zoomBlur: 0.035 * Math.max(0, 1 - Math.abs(t - 0.14) * 9) + 0.012 * u };
}
