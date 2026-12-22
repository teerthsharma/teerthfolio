// The places of Hallvard's film: the fjord at dawn, the water under it and the war paper (shaders), then the longship,
// the skerry and the beacons (painted).
import { hash, outBack, ramp, twos } from "../fx.js";
import { mix } from "../painter.js";

const INK = "#1a1128";
// loop bounds the compiler cannot see through: unrolled, these shaders took a minute to build
const WASH = `int Z() { return int(min(uCam.z, 0.)); }
float fb(vec2 p, int n) { float s = 0., a = .5; for (int i = 0; i < n + Z(); i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
float crag(vec2 p) { float s = 0., a = .5, w = 1.; for (int i = 0; i < 4 + Z(); i++) { float n = 1. - abs(noise(p) * 2. - 1.); n *= n; s += a * n * w; w = clamp(n * 1.8, 0., 1.); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 5.7; a *= .5; } return s; }
float wash(vec2 p, float s) { return fb(p * .006 + s + 1.4 * vec2(fb(p * .012 + s, 5), fb(p * .012 - s, 5)), 9); }`;

// uB: horizon y, sun x, reveal radius from the pup (negative: everywhere), night 0..1. uK: how still the water is
export const FJORD = WASH + `
float height(float x, float f, float sx) {
  float env = smoothstep(10. + 95. * f, 300. + 135. * f, abs(x - sx + 50. * sin(f * 2.3)));
  float q = x + f * 431.;
  return (f < .5 ? 30. : 4.) + (58. + 74. * f) * env * (.3 + 1.1 * crag(vec2(q * .0036 + f * 3.1, f * 1.7))) + 7. * noise(vec2(q * .06, f));
}
vec3 land(vec2 p, float h, float sx, float night) {
  float y = clamp(p.y / h, 0., 1.);
  vec3 c = mix(mix(vec3(.31, .31, .53), vec3(.055, .05, .19), night), mix(vec3(.94, .66, .50), vec3(.30, .19, .42), night), smoothstep(.08, .68, y));
  c = mix(c, mix(vec3(1., .88, .52), vec3(.96, .55, .28), night), smoothstep(.62, 1., y));
  vec2 sun = p - vec2(sx, h - 62.); float d = length(sun);
  c += vec3(.55, .36, .07) * exp(-d / 170.) * (1. - .75 * night) + vec3(.5, .46, .3) * smoothstep(50., 46., d) * (1. - night);
  c += vec3(.24, .16, .02) * smoothstep(.46, .82, noise(vec2(atan(sun.y, sun.x) * 15., uT * .3))) * exp(-d / 430.) * (1. - night);
  vec2 q = p * vec2(.42, 1.9) + vec2(uT * 7., 0.);
  float w = wash(q, 3.), cl = smoothstep(.5, .57, w) * smoothstep(1.02, .45, y);
  c = mix(c, mix(vec3(.56, .41, .62), vec3(.14, .11, .30), night), cl * .8);
  c += mix(vec3(.55, .32, .04), vec3(.25, .09, .05), night) * clamp(cl - smoothstep(.5, .57, wash(q + vec2(0., 22.), 3.)) * smoothstep(1.02, .45, y), 0., 1.);
  c -= .09 * smoothstep(.016, 0., abs(w - .505)) * smoothstep(1., .3, y);
  for (int i = 0; i < 4 + Z(); i++) {
    float f = float(i), ht = height(p.x, f, sx), top = h - ht, dep = p.y - top;
    if (dep < -3. || p.y > h) continue;
    vec3 base = mix(mix(vec3(.66, .50, .66), vec3(.13, .085, .23), f / 3.), mix(vec3(.23, .17, .40), vec3(.04, .028, .11), f / 3.), night);
    vec3 lit = mix(mix(vec3(1., .76, .46), vec3(.62, .34, .27), f / 3.), vec3(.55, .28, .33), night);
    float dir = p.x < sx ? 1. : -1., slope = height(p.x + 7. * dir, f, sx) - ht;
    float facet = smoothstep(.54, .57, noise(vec2((p.x + dep * dir * .75) * .034 + f * 9., dep * .006)) + .14 * (noise(p * .07) - .5));
    vec3 m = base * (.9 + .25 * wash(p * vec2(2., 1.), f * 7.));
    m = mix(m, lit, facet * smoothstep(95. + 30. * f, 0., dep) * (slope < 1.5 ? .85 : .3));
    m = mix(m, lit * 1.1, smoothstep(8., 2., dep) * step(slope, 0.));
    if (i < 3) m = mix(m, mix(vec3(1., .93, .86), vec3(.5, .42, .66), night), step(dep + 34. * fb(p * vec2(.05, .025), 5) + 14. * facet, 40.) * step(74. + 26. * f, ht) * .9);
    m = mix(m, mix(vec3(1., .80, .52), vec3(.56, .30, .40), night), smoothstep(h - 74., h, p.y) * max(0., .85 - .3 * f));
    if (i > 1) { // spruce along the feet
      float cell = floor(p.x / 9. + f * 5.), fr = abs(fract(p.x / 9. + f * 5.) - .5) * 2.;
      float tree = (9. + 24. * hash(vec2(cell, f))) * smoothstep(20., 80., ht) * (.35 + .65 * noise(vec2(p.x * .012, f)));
      m = mix(m, base * .48, step(h - tree * (1. - fr * .9), p.y));
    }
    float line = smoothstep(2.6, .4, abs(dep - 1.2)) * (.35 + .9 * noise(vec2(p.x * .05, f)));
    m = mix(m, vec3(.10, .06, .17), clamp(line, 0., 1.) * (.45 + .18 * f));
    c = mix(c, m, smoothstep(-1.2, .4, dep));
  }
  return c;
}
void main() {
  vec2 p = sheet(); float h = uB.x, sx = uB.y, night = uB.w, calm = uK;
  // one call of land(): below the water line it is asked for the mirrored, broken point
  float d = p.y - h, z = d / 300., chop = 1. - calm;
  vec2 at = p;
  if (d > 0.) {
    at.x += (noise(vec2(p.x * .018 / (z + .3), d * .14 - uT * 1.5)) - .5) * chop * (8. + d * .3) + (noise(vec2(p.x * .006, d * .2 - uT * .35)) - .5) * (3. - 2.6 * calm);
    at.y = h - d * 1.04 + (noise(vec2(p.x * .025, d * .09 - uT)) - .5) * chop * d * .3;
  }
  vec3 c = land(at, h, sx, night);
  if (d > 0.) {
    c *= mix(vec3(.74, .68, .80), vec3(.86, .80, .86), calm);
    c = mix(c, mix(vec3(.13, .09, .27), vec3(.03, .02, .09), night), clamp(z * (.8 - .45 * calm), 0., .85));
    float g = smoothstep(.62, .8, noise(vec2(p.x * .022 / (z + .2), p.y * .26 - uT * 1.3 * chop))) * exp(-abs(p.x - sx) / (36. + 190. * z));
    c = mix(c, mix(vec3(1., .9, .58), vec3(.95, .55, .3), night), g * (1. - .7 * calm));
    float st = smoothstep(.70, .76, noise(vec2(p.x * .009 + 7., p.y * .33)));
    c = mix(c, vec3(1., .86, .62) * (1. - .55 * night), st * .22 * smoothstep(1.2, 0., z));
    c -= .07 * smoothstep(.68, .76, noise(vec2(p.x * .014, p.y * .28 + 3.))) * (.4 + .6 * chop);
    c = mix(c, vec3(.11, .07, .16), smoothstep(3.5, 0., d) * .7);
  }
  c *= .93 + .12 * fb(p * .45, 5) + .07 * (wash(p, 11.) - .5);
  float a = 1.;
  if (uB.z >= 0.) { // wet watercolour bleeding outward from the pup: a dark dried edge inside a pale bloom
    float r = length((p - vec2(633, 590)) * vec2(1, 1.15)) + 190. * (fb(p * .011, 9) - .5) + 36. * (fb(p * .06, 5) - .5);
    float inside = 1. - smoothstep(uB.z - 3., uB.z + 3., r);
    c = mix(c, c * vec3(.62, .34, .40), smoothstep(34., 0., uB.z - r) * inside);
    a = (1. - smoothstep(uB.z + 34., uB.z + 40., r)) * step(.5, uB.z);
    c = mix(vec3(1., .91, .70), c, inside);
    a *= mix(.82, 1., inside);
  }
  o = vec4(c * a, a);
}`;

// under the fjord. uB.x: the surface
export const DEEP = WASH + `
void main() {
  vec2 p = sheet();
  float surf = uB.x + 9. * sin(p.x * .021 + uT * 3.) * uK + 10. * (noise(vec2(p.x * .03, uT * 1.6)) - .5), d = p.y - surf;
  vec3 c;
  if (d < 0.) {
    c = mix(vec3(1., .87, .52), vec3(.42, .33, .60), smoothstep(0., -250., d));
    c = mix(c, vec3(.30, .19, .38), smoothstep(.52, .56, wash(p * vec2(.6, 1.5), 8.) - d / 900.) * smoothstep(-90., -10., d));
  } else {
    c = mix(vec3(.82, .55, .27), vec3(.20, .12, .36), smoothstep(0., 170., d));
    c = mix(c, vec3(.030, .020, .095), smoothstep(170., 560., d));
    float u = (p.x - 640.) / (1. + d / 420.);
    float sh = noise(vec2(u * .022 + uT * .18, 1.)) * .6 + noise(vec2(u * .061 - uT * .25, 4.)) * .4;
    c += vec3(1., .70, .28) * smoothstep(.52, .8, sh) * exp(-d / 290.) * .65;
    float cau = crag(vec2(p.x * .017 + uT * .22, d * .055 - uT * .15));
    c += vec3(1., .80, .40) * smoothstep(.58, .9, cau) * exp(-d / 75.) * .7;
    c = mix(c, c * .62, smoothstep(.46, .6, wash(p * vec2(1.3, .7) + vec2(0., uT * 14.), 2.)) * .7);
    vec2 m = p / 23. + vec2(sin(uT * .5) * .3, uT * .35), cell = floor(m);
    if (hash(cell) > .93) c += vec3(.9, .7, .45) * smoothstep(.16, .02, length(fract(m) - .3 - .4 * hash2(cell))) * exp(-d / 400.);
  }
  c = mix(c, vec3(1., .94, .70), smoothstep(6., 0., abs(d)));
  c *= .93 + .12 * fb(p * .45, 5);
  o = vec4(c, 1);
}`;

// war paper. uA: the wash's pigment; uB: its centre, its radius, a seed
export const PAPER = WASH + `
void main() {
  vec2 p = sheet();
  vec3 c = vec3(.91, .83, .67) * (.9 + .15 * fb(p * vec2(.35, .55), 5) + .08 * fb(p * .018, 5));
  float n = fb(p * .0062 + uB.w + 1.3 * vec2(fb(p * .013 + uB.w, 5), fb(p * .013 - uB.w, 5)), 9);
  float r = length((p - uB.xy) * vec2(.72, 1.15)) + 620. * (n - .5);
  float m = smoothstep(uB.z + 5., uB.z - 5., r);
  c = mix(c, uA.rgb * (.72 + .55 * fb(p * .014 + 3., 5)), m * (.8 + .2 * n));
  c = mix(c, uA.rgb * .42, smoothstep(uB.z - 46., uB.z, r) * m * .8);
  float r2 = length((p - uB.xy) * vec2(.9, 1.3)) + 700. * (wash(p, uB.w + 9.) - .5);
  c = mix(c, uA.rgb * .55, smoothstep(uB.z * .5 + 4., uB.z * .5 - 4., r2) * .75);
  float low = smoothstep(.50, .53, wash(p * vec2(.55, 1.5), uB.w + 5.) + (p.y - 640.) / 520.);
  c = mix(c, vec3(.12, .075, .13), low * .94);
  vec2 cell = floor(p / 37.);
  if (hash(cell + uB.w) > .9) { vec2 at = (cell + .2 + .6 * hash2(cell)) * 37.; float R = 1.2 + 8. * pow(hash(cell + 4.), 3.); c = mix(c, vec3(.11, .06, .11), smoothstep(R, R - 1., length((p - at) * vec2(1., .8)))); }
  c *= .95 + .1 * fb(p * .8, 5);
  o = vec4(c, 1);
}`;

const ring = (x, y, rx, ry, n = 12) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// a longship, waterline at (x, y), 560 px long at k = 1, dragon head to the right. col: a flat ink silhouette
export function longship(P, x, y, k, o = {}) {
  const { t = 0, col, sail = true, rim = "#ffd27a", dir = 1 } = o, c = (v) => col ?? v;
  P.with((px, py) => [x + dir * px * k, y + py * k, k], () => {
    const S = { ink: INK, inkW: 3 * Math.min(1, k + 0.35), wob: 1, rim: col ? undefined : rim, rimW: 6 * k, rimDir: [dir * 0.6, -0.8], tex: col ? 0 : 0.4 };
    // mast, yard, the bellied sail
    P.line([[0, -20], [4, -380]], [13 * k, 7 * k], c("#3a2418"));
    if (sail) {
      const b = 16 * Math.sin(t * 2.6), q = [[-150, -346, 1], [0, -356], [150, -344, 1], [178 + b, -240], [160 + b * 0.6, -112, 1], [60, -128 - b * 0.3], [-40, -112], [-132, -122, 1], [-118 + b, -238]];
      P.fill(q, { ...S, col: c("#efd9a8"), col2: c("#b98a62"), grad: [60, -240, -130, -180], hard: 0.5, jag: 26 * k });
      if (!col) for (let i = 0; i < 4; i++) { const u = -118 + i * 76; P.fill([[u, -372], [u + 34, -372], [u + 62 + b, -236], [u + 46, -96], [u + 8, -96], [u + 26 + b, -236]], { clip: q, col: "#9a2f2c", col2: "#5c1b28", grad: [u, -350, u, -100], hard: 0.3, a1: 0.92, tex: 0.5 }); }
      if (!col) P.fill([[-170, -380], [-70, -380], [-100, -240], [-60, -90], [-170, -90]], { clip: q, col: "#3c1c48", a1: 0.42 });
      P.line([[-166, -348], [168, -346]], [9 * k, 9 * k], c("#3a2418"));
      for (const [a, z] of [[[4, -378], [-268, -104]], [[4, -378], [272, -130]], [[160, -112], [110, -40]], [[-132, -122], [-90, -40]]]) P.line([a, z], [2 * k, 2 * k], INK, { a1: 0.8 });
    }
    // oars
    for (let i = 0; i < 9; i++) { const ox = -170 + i * 42, sw = 10 * Math.sin(t * 2 + i * 0.3); P.line([[ox, -16], [ox - 30 + sw, 46]], [5 * k, 5 * k], c("#4a2d1c")); }
    // hull: stern curl, the long sheer, the neck of the beast
    const hull = [[-300, -150, 1], [-278, -156], [-258, -104], [-214, -52], [-100, -38], [60, -36], [190, -48], [244, -84], [262, -150], [258, -206], [282, -240], [318, -238], [352, -216, 1], [318, -212], [350, -188, 1], [306, -188], [292, -168], [298, -100], [270, -30], [200, 22], [40, 40], [-140, 34], [-236, 2], [-286, -60], [-290, -118]];
    P.fill(hull, { ...S, col: c("#5a3120"), col2: c("#2a1420"), grad: [0, -60, 0, 40], hard: 0.4 });
    for (let i = 0; i < 4; i++) P.line([[-270 + i * 18, -62 + i * 24], [-60, -28 + i * 19], [140, -30 + i * 18], [276 - i * 24, -84 + i * 28]], [0, 3.4 * k, 3.4 * k, 0], col ? INK : i % 2 ? "#c98a4a" : INK, { clip: hull });
    // the beast's eye, mane and the stern's curl
    P.fill(ring(296, -216, 9, 7, 8), { col: c("#ffd27a"), ink: INK, inkW: 2 * k });
    for (let i = 0; i < 4; i++) P.fill([[264 - i * 4, -222 + i * 30, 1], [228 - i * 6, -224 + i * 34], [260 - i * 3, -200 + i * 30, 1]], { ...S, col: c("#8a5a2a") });
    P.line([[-292, -146], [-306, -188], [-280, -208], [-262, -188], [-276, -174]], [12 * k, 9 * k, 4 * k, 0], c("#5a3120"));
    // shields hung along the side
    for (let i = 0; i < 9; i++) {
      const sx = -188 + i * 46, sy = -34 - 4 * Math.sin((i / 8) * 3.14) * -1;
      P.fill(ring(sx, sy, 24, 24), { ...S, col: c(["#9a2f2c", "#d9a94a", "#46305c"][i % 3]), shade: col ? undefined : "#2a1024", shadeW: 12 * k });
      P.fill(ring(sx, sy, 7, 7, 8), { col: c("#e9c06a"), ink: INK, inkW: 1.6 * k });
    }
  });
}

// the rock he stands on: top at y, wet and lit along the dawn side
export function skerry(P, x, y, w, h, o = {}) {
  const { rim = "#ffd27a", seed = 0 } = o, r = (i) => hash(seed + i);
  const top = [[-0.5, 0.75], [-0.42, 0.34], [-0.3, 0.2], [-0.16, 0.03], [0.02, 0.06], [0.14, -0.01], [0.27, 0.16], [0.38, 0.22], [0.5, 0.7]].map(([u, v], i) => [x + u * w, y + v * h + 8 * (r(i) - 0.5), i % 2]);
  const q = [...top, [x + 0.56 * w, y + h], [x - 0.56 * w, y + h]];
  P.fill(q, { col: "#36264a", col2: "#140c22", grad: [x, y, x, y + h], hard: 0.35, jag: 30, ink: INK, inkW: 3.4, rim, rimW: 9, rimDir: [0.5, -0.87], tex: 0.7, wob: 4 });
  for (let i = 0; i < 14; i++) {
    const u = r(i + 9) - 0.5, X = x + u * w * 0.86, Y = y + h * (0.16 + 0.5 * r(i + 19) + u * u);
    P.fill([[X, Y, 1], [X + w * 0.09 * r(i + 2), Y + h * 0.05], [X + w * 0.05, Y + h * 0.24, 1], [X - w * 0.02, Y + h * 0.12]], { clip: q, col: i % 3 ? "#1c1030" : "#8a5a58", a1: i % 3 ? 0.8 : 0.6 });
    P.line([[X, Y], [X + w * 0.02, Y + h * 0.14], [X - w * 0.01, Y + h * 0.3]], [0, 2.6, 0], INK, { clip: q });
  }
}

// one beacon on its own headland; s = 1 is a near one. age < 0: not yet lit
export function beacon(P, x, y, s, age, t, i) {
  const lit = age >= 0, f = Math.floor(t * 12) + i * 7, up = lit ? outBack(ramp(0, 0.22, age)) : 0;
  const rock = [[-78, 16], [-52, -4], [-30, -8], [-18, -22], [20, -24], [34, -8], [58, -2], [82, 16, 1], [-78, 16, 1]].map(([u, v, c]) => [x + u * s, y + v * s, c]);
  if (lit) { // the light on the water, broken by the last movement of it
    for (let k = 0; k < 9; k++) { const Y = y + (22 + k * 12) * s, w = (34 - k * 2.6) * s * Math.min(1, age * 4), j = 6 * s * (hash(f + k) - 0.5); P.line([[x - w + j, Y], [x + j, Y], [x + w + j, Y]], [0, Math.max(1.4, (5.4 - k * 0.4) * s), 0], k < 3 ? "#ffd98a" : "#ff9a3c", { a1: 0.9 - k * 0.07, wob: 0 }); }
    P.fill(ring(x, y - 46 * s, 96 * s, 74 * s), { col: [1, 0.46, 0.1], add: 1, a1: 0.36 * up + 0.5 * Math.exp(-age * 7), soft: 70 * s + 6, wob: 0 });
  }
  P.fill(rock, { col: "#171028", ink: "#0c0718", inkW: 2.4 * s + 0.6, rim: lit ? "#ffae4a" : "#6a4c7c", rimW: 6 * s + 1, rimDir: [0, -1], wob: s * 1.5 });
  // the pyre: crossed logs on a stone footing
  for (const [a, b] of [[-20, 8], [-10, -4], [2, 16], [14, -10], [22, -6]]) P.line([[x + a * s, y - 20 * s], [x + b * s, y - 58 * s]], [6 * s + 0.8, 3 * s + 0.6], "#0f0918");
  P.line([[x - 22 * s, y - 34 * s], [x + 22 * s, y - 36 * s]], [4 * s + 0.6, 4 * s + 0.6], "#0f0918");
  if (!lit) return;
  for (const [w, h, col, a] of [[30, 92, [1.25, 0.34, 0.06], 1], [20, 66, [1.7, 0.85, 0.16], 1], [10, 38, [2.2, 1.9, 1], 1]]) {
    const sway = (hash(f + w) - 0.5) * 16, H = h * up * (0.85 + 0.3 * hash(f + h));
    P.fill([[-w, -30], [-w * 1.06, -30 - H * 0.28], [-w * 0.4 + sway * 0.3, -30 - H * 0.56], [-w * 0.72 + sway * 0.4, -30 - H * 0.8, 1], [-w * 0.14 + sway * 0.6, -30 - H * 0.62], [sway, -30 - H, 1], [w * 0.34 + sway * 0.5, -30 - H * 0.6], [w * 0.82 + sway * 0.4, -30 - H * 0.74, 1], [w * 0.9, -30 - H * 0.3], [w, -30], [0, -20]].map(([u, v, c]) => [x + u * s, y + v * s, c]), { col, a1: a, wob: 2 * s });
  }
  // sparks and a leaning column of smoke
  for (let k = 0; k < 6; k++) { const u = (age * 0.9 + hash(i * 9 + k)) % 1; P.fill(ring(x + (-30 * u + 26 * (hash(k + i) - 0.5)) * s, y - (60 + 130 * u) * s, (3.4 - 2.4 * u) * s + 0.5, (3.4 - 2.4 * u) * s + 0.5, 6), { col: [2.2, 1.1, 0.3], add: 0.5, wob: 0 }); }
  const g = ramp(0.1, 1.2, age);
  if (g > 0) P.line([[x, y - 100 * s], [x - 16 * s * g, y - (100 + 60 * g) * s], [x - 54 * s * g, y - (100 + 120 * g) * s], [x - 120 * s * g, y - (100 + 150 * g) * s]], [8 * s, 24 * s, 34 * s, 10 * s], "#2a1a40", { a1: 0.55, soft: 9 * s + 1 });
}

// white water thrown up: a fan of pointed tongues from (x, y)
export function spray(P, x, y, w, h, t, seed, a1 = 1) {
  if (h < 2 || a1 <= 0.01) return;
  const f = Math.floor(twos(t) * 12) + seed * 3, q = [[x - w / 2, y, 1]];
  for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, X = x + (u - 0.5) * w, H = h * Math.sin(u * 3.14) * (0.6 + 0.8 * hash(f + i * 5)); q.push([X - w * 0.07, y - H * 0.45], [X + (u - 0.5) * w * 0.3, y - H, 1], [X + w * 0.05, y - H * 0.35]); }
  q.push([x + w / 2, y, 1], [x, y + h * 0.12]);
  P.fill(q, { col: "#fff1cf", col2: "#c9a0b4", grad: [x, y - h * 0.7, x, y], hard: 0.6, jag: 14, a1, ink: "#4a2c50", inkA: a1, inkW: 2 });
  for (let i = 0; i < 6; i++) { const X = x + (hash(f + i + 40) - 0.5) * w * 1.5, Y = y - h * (0.6 + 0.8 * hash(f + i + 60)), r = 1.6 + 3.4 * hash(i + seed); P.fill(ring(X, Y, r, r * mix(1, 1.6, hash(i)), 6), { col: "#fff1cf", a1, wob: 0 }); }
}
