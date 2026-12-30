// 7. A face and a cup: he drinks. A star of stone, wider than the picture, comes down behind him and he does not look. The biggest hit.
// Light: the sun on the sea, then the star's hot underside, then gold. Moves: cup, shadow, fall, ring of squares, hair, one drop.
import * as H from "./stone-god-seal.js";
import { wave } from "./stone-god-seal-enemy.js";
import { LOOK, sky, oval, rise } from "./stone-god-seal-kit.js";
import { sea, blur } from "./stone-god-seal-shot2.js";
import { keep } from "./hero-kit.js";
import { hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { glsl } from "../gl.js";

export const CUT = 0.5, IMPACT = 1.0;
const HX = 860, HY = 452, R = 660; // where it lands, and how big it is

// uB: centre x, y, radius, heat. A faceted sphere with three engraved gold belts, its underside burning
const STAR = glsl`
void main() {
  vec2 p = sheet(), q = (p - uB.xy) / uB.z; float d = length(q), a = atan(q.y, q.x), px = 1.4 / (uB.z * uCam.z);
  float R = 1. + .05 * (noise(vec2(a * 17., 2.)) - .5) + .022 * (noise(vec2(a * 61., 5.)) - .5);
  float inside = smoothstep(R + px, R - px, d), under = smoothstep(.2, 1., q.y / max(d, .001));
  vec3 halo = vec3(1.5, .66, .08) * exp(-max(0., d - R) * 22.) * (.08 + .92 * under) * uB.w, c = vec3(0);
  if (inside > 0.) {
    vec2 n = q / max(R, d); float z = sqrt(max(0., 1. - dot(n, n))), ct = cos(.62), st = sin(.62);
    vec3 N = vec3(n, z), m = vec3(N.x, ct * N.y - st * N.z, st * N.y + ct * N.z);
    vec2 uv = vec2(atan(m.x, m.z), asin(clamp(m.y, -1., 1.)));
    vec2 g = uv * vec2(8., 10.) + .7 * vec2(noise(uv * 9.), noise(uv * 9. + 4.)), i = floor(g), f = fract(g);
    float d1 = 9., d2 = 9.; vec2 to = vec2(0); float id = 0.;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 o2 = vec2(x, y), h = hash2(i + o2), r = o2 + h - f; float l = length(r);
      if (l < d1) { d2 = d1; d1 = l; to = r; id = h.x; } else if (l < d2) d2 = l;
    }
    float seam = d2 - d1, lit = dot(N, normalize(vec3(.8, -.3, .42))) + .22 * (id - .5) + .18 * dot(normalize(to + .001), vec2(-.8, .5)) * step(.25, d1);
    c = lit > .5 ? vec3(.36, .25, .15) : lit > .16 ? vec3(.15, .125, .13) : lit > -.18 ? vec3(.062, .066, .092) : vec3(.025, .03, .052);
    c *= .86 + .28 * step(.5, fbm(uv * 26.));
    c = mix(c, vec3(.008, .008, .014), smoothstep(.07, .035, seam));
    c += vec3(2.2, 1.05, .16) * smoothstep(.055, .015, seam) * smoothstep(.7, .98, N.y) * uB.w;
    for (int k = 0; k < 3; k++) {
      float lat = k == 0 ? .06 : k == 1 ? .42 : .8, w = k == 1 ? .1 : .05, v = (uv.y - lat) / w;
      if (abs(v) < 1.3) {
        float cell = fract(uv.x * (k == 1 ? 7. : 13.)) - .5, gem = abs(cell) * 3.2 + abs(v) * 1.15;
        vec3 gold = lit > .3 ? vec3(1.35, .86, .22) : lit > -.1 ? vec3(.68, .37, .06) : vec3(.3, .15, .03);
        vec3 belt = mix(gold, gold * .34, step(abs(abs(v) - .62), .1));
        belt = mix(belt, vec3(.03, .015, .006), step(gem, .92));
        belt = mix(belt, vec3(2.5, 1.55, .36) * (.45 + .55 * uB.w), step(gem, .62));
        belt = mix(belt, vec3(2.3, 1.6, .55), step(.78, -v) * step(-v, .94) * step(-.1, lit));
        belt = mix(belt, vec3(.02, .01, .005), step(1.04, abs(v)));
        c = belt;
      }
    }
    c += vec3(1.4, .42, .02) * pow(smoothstep(.84, 1., N.y), 2.) * uB.w * (.6 + .5 * fbm(uv * 9. - uT * 2.));
    c += vec3(2.2, 1.4, .45) * smoothstep(.93, .97, d / R) * smoothstep(-.2, .8, n.x + .55 * n.y);
    c = mix(c, vec3(.015, .008, .006), smoothstep(R - 7. * px, R - 4. * px, d));
  }
  o = vec4(c * inside + halo * (1. - inside), inside);
}`;

// a layer with everything inside the ring taken out of it. uB: centre, radius
const HOLE = glsl`
uniform sampler2D uTex;
void main() { vec2 p = sheet() - uB.xy; o = texture(uTex, vUv) * smoothstep(uB.z - 2., uB.z + 2., length(p / vec2(1., .86))); }`;
// a billow: a flat-bottomed cloud of round lobes
const billow = (x, y, rx, ry, seed, n = 56) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * 6.2832, k = 0.78 + 0.3 * Math.abs(Math.sin(a * 3.5 + seed)) + 0.1 * Math.abs(Math.sin(a * 8 + seed * 3));
  return [x + rx * k * Math.cos(a), y + Math.min(ry * 0.3, ry * k * Math.sin(a))];
});
const square = (x, y, s, a) => [0, 1, 2, 3].map((j) => [x + s * Math.cos(a + j * 1.5708), y + s * Math.sin(a + j * 1.5708), 1]);

// cup at the muzzle, one drop that jumps from the tea at the blow and drops back in
function drink(P, t, x, y, age) {
  H.cup(P, { x, y, s: 1.05, t });
  const top = y - 40, j = Math.sin(Math.PI * ramp(0.02, 0.56, age));
  if (age > 0.02 && age < 0.56) { const v = top - 62 * j, s = 10; P.fill([[x + 4, v - s * 1.9, 1], [x + 4 + s, v + s * 0.2], [x + 4, v + s], [x + 4 - s, v + s * 0.2]], { col: "#ffc23c", col2: "#c46a10", grad: [x - s, v - s, x + s, v + s], ink: "#3a1604", inkW: 3, wob: 0 }); }
  for (const d of [0.56, 0.66]) { const u = ramp(d, d + 0.3, age); if (u > 0 && u < 1) { const q = oval(x + 4, top + 1, 8 + 46 * u, 2 + 7 * u, 24); P.line(q.concat([q[0]]), Array(25).fill(3.4 * (1 - u)), "#fff0c0", { wob: 0 }); } }
}
function sip(F, t) {
  const up = smooth(0, 0.32, t), pose = { pitch: -0.05 - 0.05 * up, open: 0.0, roll: -0.02 * up };
  const shade = smooth(0.2, CUT, t), cam = { x: 660, y: 290, zoom: 2.0 + 0.14 * t };
  sky(F, t, { sun: [985, 80], storm: 0.15 + 0.6 * shade, zoom: 1.5 });
  blur(F, keep(F), 4);
  F.cels((P) => { H.portrait(P, { t, ...pose }); H.cup(P, { x: mix(790, 690, up), y: mix(520, 372, up), s: 1.05, t }); }, cam);
  // the shadow of it runs down over him before it is seen; what is left is its own heat from above
  F.cels((P) => {
    const y = mix(-260, 820, shade);
    P.fill([[-200, -300, 1], [1480, -300, 1], [1480, y - 180, 1], [-200, y + 60, 1]], { col: "#05040c", a1: 0.62, soft: 34, wob: 0 });
    P.line([[-200, y + 60], [1480, y - 180]], [26, 26], [1.0, 0.42, 0.04], { add: 1, soft: 24, a1: shade, wob: 0 });
  });
  return { ...LOOK, bloom: 0.5, vig: 0.5 };
}
export function shot7(F, t) {
  if (t < CUT) return sip(F, t);
  if (!F.air.SG7_STAR) { F.shader("SG7_STAR", STAR); F.shader("SG7_HOLE", HOLE); }
  F.sg2 ??= F.g.target(F.paint.w, F.paint.h);
  const u = ramp(CUT, IMPACT, t), drop = 0.35 * u + 0.65 * inCubic(u), age = t - IMPACT, hit = age >= 0;
  const bounce = hit ? 12 * Math.exp(-age * 7) * Math.cos(age * 46) : 0, bottom = mix(176, HY, drop) + bounce;
  const push = hit ? 0.035 * Math.exp(-age * 5) + 0.035 * age : 0, cam = { x: 640 + 90 * push, y: 360, zoom: 1.005 + 0.02 * u + push };
  const ring = hit ? 70 + 1110 * ramp(0.01, 0.8, age) ** 0.68 : 0;
  sky(F, t, { sun: [HX + 190, 372], storm: hit ? 0.55 * (1 - smooth(0, 0.3, age)) : 0.55, y: 372, zoom: 1.05 });
  F.sky("SG7_STAR", { t, b: [HX, bottom - R, R, 0.5 + 0.4 * u + (hit ? 0.35 * Math.exp(-age * 3) - 0.3 * rise(0, 0.5, age) : 0)], blend: "alpha", ...cam });
  if (ring < 1180) {
    const main = F.paint; F.g.clear(F.sg2); F.paint = F.sg2;
    F.cels((P) => { P.with((x, y) => [HX - 690 + x * 0.64, HY + 58 + (y - 720) * 0.66, 0.66], () => wave(P, { t: 0.95, stone: 1 })); }, cam);
    F.paint = main; F.sky("SG7_HOLE", { t, tex: F.sg2, b: [HX, HY, hit ? ring : -10, 0], blend: "alpha", ...cam });
  }
  sea(F, t, { yh: HY + bounce * 0.6, camH: 1.5, r: 2.2 + 14 * ramp(0, 0.5, age), x: 0.9, z: 7, sun: HX + 190, gold: 0.5, pulse: age * 16, amp: hit ? 1.6 * Math.exp(-age * 2.4) : 0 });
  // the shadow it lays on the water
  F.cels((P) => { P.fill(oval(HX, HY + 90, mix(260, 760, drop), mix(34, 92, drop), 40), { col: "#02030a", a1: 0.75 * (1 - rise(IMPACT - 0.04, IMPACT + 0.2, t)), soft: 50, wob: 0 }); }, cam);
  F.cels((P) => {
    // the air it tears: clouds dragged up past its flanks, streaks behind it
    const fall = hit ? Math.exp(-age * 3) : 1;
    for (let i = 0; i < 10; i++) {
      const k = i % 2 ? 1 : -1, n = Math.floor(i / 2), x = HX + k * (330 + 74 * n + 50 * hash(i)), y = bottom - 150 - 34 * n - 40 * hash(i + 3) * fall, rx = 62 + 50 * hash(i + 7);
      for (let j = 2; j >= 0; j--) P.fill(billow(x + k * j * 46, y - j * 58 * fall, rx * (1 - 0.24 * j), rx * (0.62 - 0.1 * j), i + j * 2, 40), { col: "#4a8a86", col2: "#113c46", grad: [x, y + 30, x, y - 50 - j * 58], hard: 0.65, ink: "#08222a", inkW: 3, rim: "#ffb648", rimW: 9, rimDir: [-k * 0.6, 0.8] });
    }
    if (!hit) for (let i = 0; i < 30; i++) { const x = 60 + 1180 * hash(i + 2), top = bottom - 460 - 240 * hash(i); P.line([[x, top], [x, top + 140 + 220 * hash(i + 7)]], [0, 5], [2.3, 1.55, 0.55], { a1: 0.65 }); }
  }, cam);
  // the stone wave still stands between; the ring passes and it is not there
  if (hit) F.cels((P) => {
    const k = outCubic(ramp(0, 0.8, age));
    P.fill(oval(HX, HY, 980 * outCubic(ramp(0, 0.3, age)), 190), { col: [1.3, 0.8, 0.2], add: 1, soft: 160, a1: Math.exp(-age * 3.4), wob: 0 });
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1, n = Math.floor(i / 2), x = HX + side * (50 + 96 * n) * (0.35 + 0.8 * k), rx = (30 + 56 * hash(i + 4)) * (0.45 + 0.75 * k), ry = rx * (0.85 - 0.06 * n), y = HY + 8 + 9 * (n % 3);
      const q = billow(x, y, rx, ry, i * 2.3);
      P.fill(q, { col: "#d8923a", col2: "#2c2624", grad: [x + rx * 0.3, y - ry, x - rx * 0.1, y + ry * 0.2], hard: 0.7, ink: "#24140a", inkW: 3.4, rim: "#ffe7a0", rimW: 8, rimDir: [0, -1], a1: 1 - 0.55 * ramp(0.35, 1.0, age) });
    }
    for (let i = 0; i < 26; i++) { const a = -3.14 * hash(i + 31), v = 300 + 760 * hash(i + 2), x = HX + Math.cos(a) * v * k * 1.3, y = HY + Math.sin(a) * v * k * 0.75 + 420 * age * age, s = 7 + 17 * hash(i + 5) ** 2; P.fill(square(x, y, s, i + age * 7 * (hash(i) - 0.5)), { col: "#2a2630", col2: "#0c0a12", grad: [x, y - s, x, y + s], ink: "#0a0810", inkW: 2, rim: "#ffc050", rimW: 5, rimDir: [0.6, -0.8], wob: 0 }); }
    // the one ring of gold squares
    if (ring < 1180) for (let i = 0; i < 46; i++) {
      const a = (i / 46) * 6.2832, x = HX + ring * Math.cos(a), y = HY + ring * 0.86 * Math.sin(a), s = (16 + ring / 26) * (1 - 0.55 * ramp(700, 1180, ring));
      P.fill(square(x, y, s, a + 0.7854), { col: [2.7, 1.8, 0.45], cut: square(x, y, s * 0.5, a + 0.7854), wob: 0 });
      P.fill(square(HX + ring * 0.86 * Math.cos(a + 0.07), HY + ring * 0.74 * Math.sin(a + 0.07), s * 0.32, a), { col: [2.4, 1.5, 0.35], wob: 0 });
    }
  }, cam);
  blur(F, keep(F), hit ? 3.2 : 4);
  // him, near and sharp, at his tea. The blow takes his hair and nothing else
  const blow = hit ? outBack(ramp(0.02, 0.14, age)) * (0.45 + 0.55 * Math.exp(-age * 2.2)) : 0;
  const s = 1.1 + 0.05 * (t - CUT), jolt = hit ? 7 * Math.exp(-age * 9) * Math.sin(age * 55) : 0;
  F.cels((P) => {
    P.with((x, y) => [330 + (x - 640) * s + jolt, 500 + (y - 300) * s, s], () => {
      H.portrait(P, { t, open: 0, pitch: -0.09, roll: -0.02 - 0.016 * blow, wind: -blow, a: [150, 610], b: [1170, 340] });
      drink(P, t, 692, 374, age);
    });
  }, cam);
  F.cels((P) => {
    const lean = hit ? outCubic(ramp(0, 0.5, age)) : 0;
    for (let i = 0; i < 8; i++) { const x = (1380 * hash(i + 61) - 900 * lean * (0.4 + hash(i)) + 2760) % 1380 - 50, y = 90 + 520 * hash(i + 63) + 30 * t; H.leaf(P, x, y, 0.8 + 1.4 * hash(i + 9), i + t * (1 + 7 * lean)); if (hit && age < 0.3) P.line([[x + 20, y], [x + 140 * (1 - age / 0.3) + 20, y - 8]], [3, 0], [2.6, 1.9, 0.7], { a1: 0.8 }); }
  }, cam);
  return { ...LOOK, bloom: 0.42 + 0.3 * Math.exp(-Math.max(0, age) * 5) * (hit ? 1 : 0), knee: 1.02, vig: 0.5, flash: 0.3 * (1 - ramp(CUT, CUT + 0.1, t)), flashC: [1, 0.82, 0.45] };
}
