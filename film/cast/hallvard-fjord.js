// The places of Hallvard's film: the fjord at dawn, the water under it and the war paper (shaders), then the longship,
// the skerry and the beacons (painted).
import { clamp, hash, outBack, ramp, twos } from "../fx.js";
import { mix } from "../painter.js";

const INK = "#1a1128";
// loop bounds the compiler cannot see through: unrolled, these shaders took a minute to build
const WASH = `int Z() { return int(min(uCam.z, 0.)); }
float fb(vec2 p, int n) { float s = 0., a = .5; for (int i = 0; i < n + Z(); i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
float crag(vec2 p) { float s = 0., a = .5, w = 1.; for (int i = 0; i < 4 + Z(); i++) { float n = 1. - abs(noise(p) * 2. - 1.); n *= n; s += a * n * w; w = clamp(n * 1.8, 0., 1.); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 5.7; a *= .5; } return s; }
float wash(vec2 p, float s) { return fb(p * .006 + s + 1.4 * vec2(fb(p * .012 + s, 5), fb(p * .012 - s, 5)), 9); }`;

// uB: horizon y, sun x, reveal radius from the pup (negative: everywhere), night 0..1. uK: how still the water is
export const FJORD = WASH + `
float gRef = 0.;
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
  c += vec3(.55, .36, .07) * exp(-d / 170.) * (1. - .75 * night) ;
  c += vec3(.24, .16, .02) * smoothstep(.46, .82, noise(vec2(atan(sun.y, sun.x) * 15., uT * .3))) * exp(-d / 430.) * (1. - night);
  vec2 q = p * vec2(.42, 1.9) + vec2(uT * 7., 0.);
  float w = wash(q, 3.), cl = smoothstep(.5, .57, w) * smoothstep(1.02, .45, y);
  c = mix(c, mix(vec3(.56, .41, .62), vec3(.14, .11, .30), night), cl * .8);
  c += mix(vec3(.55, .32, .04), vec3(.25, .09, .05), night) * clamp(cl - smoothstep(.5, .57, wash(q + vec2(0., 22.), 3.)) * smoothstep(1.02, .45, y), 0., 1.);
  c -= .09 * smoothstep(.016, 0., abs(w - .505)) * smoothstep(1., .3, y);
  c = mix(c, mix(vec3(1., .96, .74), vec3(1., .74, .38), night), smoothstep(50., 46., d) * (1. - gRef));
  for (int i = 0; i < 4 + Z(); i++) {
    float f = float(i), ht = height(p.x, f, sx), top = h - ht, dep = p.y - top;
    if (dep < -3. || p.y > h) continue;
    vec3 base = mix(mix(vec3(.66, .50, .66), vec3(.13, .085, .23), f / 3.), mix(vec3(.23, .17, .40), vec3(.04, .028, .11), f / 3.), night);
    vec3 lit = mix(mix(vec3(1., .76, .46), vec3(.62, .34, .27), f / 3.), vec3(.55, .28, .33), night);
    float dir = p.x < sx ? 1. : -1., slope = height(p.x + 26. * dir, f, sx) - ht;
    float facet = smoothstep(.54, .57, noise(vec2((p.x + dep * dir * 1.7) * .019 + f * 9., dep * .016)) + .14 * (noise(p * .07) - .5));
    vec3 m = base * (.9 + .25 * wash(p * vec2(2., 1.), f * 7.));
    m = mix(m, lit, facet * smoothstep(95. + 30. * f, 0., dep) * mix(.8, .35, smoothstep(-14., 20., slope)));
    m = mix(m, lit * 1.1, smoothstep(8., 2., dep) * smoothstep(8., -8., slope));
    if (i < 3) m = mix(m, mix(vec3(1., .93, .86), vec3(.5, .42, .66), night), step(dep + 34. * fb(p * vec2(.05, .025), 5) + 14. * facet, 40.) * step(74. + 26. * f, ht) * .9);
    m = mix(m, mix(vec3(1., .80, .52), vec3(.56, .30, .40), night), smoothstep(h - 74., h, p.y) * max(0., .85 - .3 * f));
    if (i > 1) { // spruce along the feet
      float u = p.x / 11. + f * 5. + 2.3 * noise(vec2(p.x * .047, f * 3.));
      float cell = floor(u), fr = abs(fract(u) - .5) * 2., tall = hash(vec2(cell, f));
      float tree = (3. + 42. * tall * tall) * step(.18, hash(vec2(cell, f + 7.))) * smoothstep(20., 80., ht) * (.35 + .65 * noise(vec2(p.x * .012, f)));
      m = mix(m, base * .48, step(h - tree * (1. - fr * .9), p.y));
    }
    float press = noise(vec2(p.x * .017, f * 9. + 2.)), wd = .5 + 6. * press * press;
    float line = smoothstep(wd + .8, wd * .4, abs(dep - wd * .6)) * (.55 + .7 * noise(vec2(p.x * .05, f)));
    m = mix(m, vec3(.10, .06, .17), clamp(line, 0., 1.) * (.45 + .18 * f) * smoothstep(14., 64., ht));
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
  gRef = step(0., d);
  vec3 c = land(at, h, sx, night);
  if (d > 0.) {
    c *= mix(vec3(.74, .68, .80), vec3(.86, .80, .86), calm);
    c = mix(c, mix(vec3(.13, .09, .27), vec3(.03, .02, .09), night), clamp(z * (.8 - .45 * calm), 0., .85));
    float g = smoothstep(.62, .8, noise(vec2(p.x * .022 / (z + .2), p.y * .26 - uT * 1.3 * chop))) * exp(-abs(p.x - sx) / (36. + 190. * z));
    c = mix(c, mix(vec3(1., .9, .58), vec3(.95, .55, .3), night), g * (1. - .7 * calm));
    float st = smoothstep(.70, .76, noise(vec2(p.x * .009 + 7., p.y * .33)));
    c = mix(c, vec3(1., .86, .62) * (1. - .55 * night), st * .22 * smoothstep(1.2, 0., z));
    c -= .07 * smoothstep(.68, .76, noise(vec2(p.x * .014, p.y * .28 + 3.))) * (.4 + .6 * chop);
    c = mix(c, vec3(.11, .07, .16), smoothstep(2.5, 0., d) * .4);
    float strip = smoothstep(.44, .72, noise(vec2(p.x * .013 + 3., d * .17 - uT * 1.1))) * exp(-abs(p.x - sx + 22. * (noise(vec2(d * .09, uT * .8)) - .5)) / (30. + d * .25)) * exp(-abs(d - 58.) / 70.);
    c += mix(vec3(.62, .44, .14), vec3(.4, .18, .06), night) * strip;
  }
  c *= .93 + .12 * fb(p * .45, 5) + .07 * (wash(p, 11.) - .5);
  // watercolour: pigment pools with a dried dark edge, blooms lift it, the paper's tooth shows through
  float pool = wash(p * vec2(.9, 1.4), 17.), lift = wash(p * vec2(.8, 1.1), 29.);
  // the lights of the picture stay clean paper
  float wet = 1. - smoothstep(.72, .93, dot(c, vec3(.3, .59, .11)));
  c *= 1. - wet * (.09 * smoothstep(.05, .0, abs(pool - .47)) + .05 * smoothstep(.04, .0, abs(pool - .57)) + .09 * smoothstep(.45, .66, pool));
  c = mix(c, vec3(.97, .88, .78) * (1. - .5 * night), smoothstep(.54, .76, lift) * .13 * wet);
  c *= 1. + wet * (.2 * fb(p * vec2(.09, .14), 4) * (.7 + .6 * noise(p * .9)) - .1);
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
  const { t = 0, col, sail = true, rim = "#ffd27a", dir = 1, afloat } = o, c = (v) => col ?? v, wl = y + 16 * k;
  if (afloat) { // its own image, thin and broken, under the keel
    const f = P.fill, l = P.line;
    P.fill = (q, p) => f.call(P, q, { ...p, a1: 0.42 * (p.a1 ?? 1), inkW: 0 }); P.line = (q, w, v, p = {}) => l.call(P, q, w, v, { ...p, a1: 0.3 });
    try { P.with((px, py) => [px + 7 * k * Math.sin(py * 0.9 / k * 0.2 + t * 3), 2 * wl - py], () => longship(P, x, y, k, { ...o, afloat: false })); } finally { P.fill = f; P.line = l; }
  }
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
  if (afloat) {
    for (const [dy, half, w, col2, a1] of [[0, 330, 26, "#171030", 0.95], [-6, 390, 7, "#ffd9a0", 0.85], [22, 250, 7, "#ffd9a0", 0.55]]) P.line([[x - half * k, wl + dy * k], [x, wl + (dy + 4) * k], [x + half * k, wl + dy * k]], [0, Math.max(1.6, w * k), 0], col2, { a1, wob: 1 });
    P.line([[x - dir * 260 * k, wl], [x - dir * 520 * k, wl + 8 * k], [x - dir * 780 * k, wl + 14 * k]], [Math.max(1.4, 9 * k), Math.max(1, 5 * k), 0], "#ffd9a0", { a1: 0.6 });
  }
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

// a standing rock: a lit top plane at y, three faces down to the water at y + h
export function standing(P, x, y, w, h, o = {}) {
  const p = (u, v, c) => [x + u * w, y + v, c ?? 1], I = { ink: INK, inkW: 3.2, tex: 0.6, wob: 2.4 };
  const lip = [p(-0.52, 2), p(-0.22, 20), p(0.3, 17), p(0.55, 3)];
  P.fill([lip[0], lip[1], p(-0.25, h), p(-0.64, h), p(-0.6, h * 0.55)], { ...I, col: "#35234a", col2: "#160d28", grad: [x, y, x, y + h], hard: 0.5 });
  P.fill([lip[1], lip[2], p(0.34, h * 0.6), p(0.38, h), p(-0.25, h)], { ...I, col: "#4a3058", col2: "#241636", grad: [x, y + 16, x, y + h], hard: 0.55 });
  P.fill([lip[2], lip[3], p(0.58, h * 0.45), p(0.68, h), p(0.38, h), p(0.34, h * 0.6)], { ...I, col: "#b9736a", col2: "#5c344c", grad: [x + w * 0.3, y, x + w * 0.66, y + h], hard: 0.45, rim: "#ffd27a", rimW: 8, rimDir: [1, -0.3] });
  P.fill([p(-0.52, 2), p(-0.34, -13), p(-0.02, -17), p(0.3, -14), p(0.55, 3), p(0.3, 17), p(-0.22, 20)], { ...I, col: "#8c6282", col2: "#54385e", grad: [x + w * 0.5, y - 14, x - w * 0.4, y + 16], hard: 0.55, rim: "#ffdc96", rimW: 8, rimDir: [0.2, -1] });
  if (o.bare) return;
  for (const [a, b, c] of [[[-0.42, 16], [-0.38, h * 0.5], [-0.45, h * 0.86]], [[-0.04, 24], [0.02, h * 0.45], [-0.02, h * 0.62]], [[0.16, 20], [0.12, h * 0.56], [0.2, h * 0.9]], [[0.46, 14], [0.48, h * 0.5], [0.45, h * 0.72]], [[-0.2, -6], [-0.05, 3], [0.12, 0]]]) P.line([p(...a), p(...b), p(...c)], [0, 4.5, 0], INK);
  P.line([p(-0.72, h), p(-0.2, h + 5), p(0.3, h + 2), p(0.76, h)], [0, 9, 9, 0], "#120b24");
  P.line([p(-0.66, h - 4), p(-0.25, h - 1), p(0.1, h - 5)], [0, 4, 0], "#e8d4e8", { a1: 0.85 });
  P.line([p(0.28, h - 4), p(0.5, h - 2), p(0.74, h - 3)], [0, 4.5, 0], "#ffe6b0");
}

// one beacon on its own headland; s = 1 is a near one. age < 0: not yet lit
export function beacon(P, x, y, s, age, t, i, surge = 0) {
  // far fires keep a size that reads; all of them answer together with surge
  const lit = age >= 0, f = Math.floor(t * 12) + i * 7, fs = Math.max(s, 0.46), up = lit ? outBack(ramp(0, 0.22, age)) * (1 + surge * (0.55 + 0.9 * s)) : 0;
  const rock = [
    [[-78, 16], [-52, -4], [-30, -8], [-18, -22], [20, -24], [34, -8], [58, -2], [82, 16, 1], [-78, 16, 1]],
    [[-46, 18], [-34, -12], [-24, -26, 1], [6, -22], [24, -30, 1], [34, -6], [48, 18, 1], [-46, 18, 1]],
    [[-108, 14], [-70, 2], [-30, -20], [10, -22], [40, -4], [76, -12, 1], [92, 2], [114, 14, 1], [-108, 14, 1]],
  ][i % 3].map(([u, v, c]) => [x + u * s, y + v * s, c]);
  if (lit) { // the light on the water, broken by the last movement of it
    for (let k = 0; k < 9; k++) { const Y = y + (22 + k * 12) * s, w = (34 - k * 2.6) * s * Math.min(1, age * 4), j = 6 * s * (hash(f + k) - 0.5); P.line([[x - w + j, Y], [x + j, Y], [x + w + j, Y]], [0, Math.max(1.4, (5.4 - k * 0.4) * s), 0], k < 3 ? "#ffd98a" : "#ff9a3c", { a1: 0.9 - k * 0.07, wob: 0 }); }
    const hot = Math.exp(-age * 7) + surge;
    P.fill(ring(x, y - 46 * s, 96 * fs, 74 * fs), { col: [1, 0.46, 0.1], add: 1, a1: clamp(0.36 + 0.4 * hot), soft: 70 * fs + 6, wob: 0 });
    // a column of light over it and its long streak in the water
    const tall = (60 + 90 * s) * ramp(0, 0.3, age) * (1 + 0.7 * surge);
    P.line([[x, y - 40 * s], [x, y - 40 * s - tall * 0.5], [x, y - 40 * s - tall]], [24 * fs, 12 * fs, 0], [1.5, 0.85, 0.3], { add: 0.8, a1: clamp(0.18 + 0.55 * hot), soft: 9 * fs, wob: 0 });
    P.line([[x, y + 20 * s], [x + 3 * (hash(f) - 0.5), y + (60 + 140 * s) * (1 + 0.4 * surge)]], [13 * fs, 0], [1.3, 0.7, 0.22], { add: 0.6, a1: clamp(0.45 + 0.4 * hot), soft: 5 * fs, wob: 3 });
  }
  P.fill(rock, { col: "#171028", ink: "#0c0718", inkW: 2.4 * s + 0.6, rim: lit ? "#ffae4a" : "#6a4c7c", rimW: 6 * s + 1, rimDir: [0, -1], wob: s * 1.5 });
  // the pyre: crossed logs on a stone footing
  for (const [a, b] of [[-20, 8], [-10, -4], [2, 16], [14, -10], [22, -6]]) P.line([[x + a * s, y - 20 * s], [x + b * s, y - 58 * s]], [6 * s + 0.8, 3 * s + 0.6], "#0f0918");
  P.line([[x - 22 * s, y - 34 * s], [x + 22 * s, y - 36 * s]], [4 * s + 0.6, 4 * s + 0.6], "#0f0918");
  if (!lit) return;
  for (const [w, h, col, a] of [[30, 92, [1.25, 0.34, 0.06], 1], [20, 66, [1.7, 0.85, 0.16], 1], [10, 38, [2.2, 1.9, 1], 1]]) {
    const sway = (hash(f + w) - 0.5) * 16, H = h * up * (0.85 + 0.3 * hash(f + h));
    P.fill([[-w, -30], [-w * 1.06, -30 - H * 0.28], [-w * 0.4 + sway * 0.3, -30 - H * 0.56], [-w * 0.72 + sway * 0.4, -30 - H * 0.8, 1], [-w * 0.14 + sway * 0.6, -30 - H * 0.62], [sway, -30 - H, 1], [w * 0.34 + sway * 0.5, -30 - H * 0.6], [w * 0.82 + sway * 0.4, -30 - H * 0.74, 1], [w * 0.9, -30 - H * 0.3], [w, -30], [0, -20]].map(([u, v, c]) => [x + u * fs, y - 30 * s + (v + 30) * fs, c]), { col, a1: a, wob: 2 * fs });
  }
  // sparks and a leaning column of smoke
  for (let k = 0; k < 6; k++) { const u = (age * 0.9 + hash(i * 9 + k)) % 1; P.fill(ring(x + (-30 * u + 26 * (hash(k + i) - 0.5)) * s, y - (60 + 130 * u) * s, (3.4 - 2.4 * u) * s + 0.5, (3.4 - 2.4 * u) * s + 0.5, 6), { col: [2.2, 1.1, 0.3], add: 0.5, wob: 0 }); }
  // the answering roar: embers thrown up by the size of the fire, smoke leaning over
  const g = ramp(0.1, 1.2, age), thrown = Math.round((6 + 16 * s) * Math.min(1, surge * 1.6 + Math.exp(-age * 4)));
  for (let k = 0; k < thrown; k++) {
    const u = (age * (1.1 + hash(k + i)) + hash(i * 5 + k * 3)) % 1, X = x + (hash(k * 7 + i) - 0.5) * (50 + 190 * u) * fs - 30 * u * s, Y = y - (50 + (150 + 260 * hash(k + 2)) * u * (0.5 + surge)) * fs;
    P.line([[X, Y], [X + 2 * fs, Y + (9 + 12 * hash(k)) * fs]], [(5.4 - 3.6 * u) * fs + 0.6, 0], k % 3 ? [2.2, 1.0, 0.25] : [2.4, 1.9, 0.8], { add: 0.4, wob: 0 });
  }
  const curl = (u) => 9 * Math.sin(u * 5 - t * 2 + i) * s;
  if (g > 0) P.line([0, 0.35, 0.7, 1].map((u) => [x - 22 * u * u * g * s + curl(u), y - (100 + 130 * u * g) * s]), [6 * s, (20 + 12 * surge) * s, (30 + 18 * surge) * s, 6 * s], "#3a2a58", { a1: 0.26, soft: 12 * s + 2 });
}

// white water thrown up: unequal curling tongues leaning away from the middle, on a low dark swell
export function spray(P, x, y, w, h, t, seed, a1 = 1, rate = 12) {
  if (h < 2 || a1 <= 0.01) return;
  const f = Math.floor(twos(t, rate) * rate) + seed * 3, lean = x < 640 ? -1 : 1, q = [[x - w * 0.6, y + h * 0.04, 1]];
  for (let i = 0; i < 4; i++) {
    const u = (i + 0.5 + 0.5 * (hash(seed + i * 7) - 0.5)) / 4, X = x + (u - 0.5) * w, H = h * Math.sin(u * 3.14) * (0.25 + 1.0 * hash(f + i * 5) ** 2), L = lean * H * 0.45;
    q.push([X - w * 0.1, y - H * 0.16], [X + L * 0.2, y - H * 0.7], [X + L * 0.75, y - H], [X + L, y - H * 0.74, 1], [X + L * 0.4, y - H * 0.62], [X + w * 0.07, y - H * 0.18]);
  }
  q.push([x + w * 0.6, y + h * 0.04, 1], [x + w * 0.2, y + h * 0.13], [x - w * 0.25, y + h * 0.1]);
  P.line([[x - w * 0.75, y + h * 0.1], [x, y + h * 0.2], [x + w * 0.75, y + h * 0.1]], [0, h * 0.09 + 2, 0], "#24163c", { a1: a1 * 0.6 });
  P.fill(q, { col: "#f3dfd2", col2: "#77609a", grad: [x, y - h * 0.55, x, y + h * 0.1], hard: 0.55, jag: 16, a1, ink: "#33204a", inkA: a1, inkW: 2.2, wob: 2.4 });
  for (let i = 0; i < 7; i++) { const X = x + (hash(f + i + 40) - 0.5) * w * 1.6 + lean * h * 0.3, Y = y - h * (0.3 + hash(f + i + 60)), r = 1 + 3.6 * hash(i + seed) ** 2; P.fill(ring(X, Y, r, r * mix(1, 1.7, hash(i)), 6), { col: "#fff1cf", a1, wob: 0 }); }
}

const WATER = { ink: "#130b30", rim: "#ffdc96", tex: 0.35, wob: 3 };
// a hooked claw of foam, pointing along a
function foam(P, x, y, a, s) {
  if (s < 0.07) return;
  const c = Math.cos(a) * s, n = Math.sin(a) * s, p = ([u, v, k]) => [x + u * c - v * n, y + u * n + v * c, k];
  P.fill([[-26, 16], [-14, -12], [12, -24], [40, -16], [56, 4], [50, 30, 1], [40, 12], [22, 4], [14, 14], [24, 28, 1], [2, 22]].map(p), { col: "#fdf0dc", col2: "#b4a0d4", grad: [x, y - 22 * s, x, y + 26 * s], hard: 0.6, ink: "#2a1a52", inkW: 1.2 + 2 * Math.min(1, s), wob: 1.4 });
}
const drops = (P, x, y, R, n, seed, s) => { for (let j = 0; j < n; j++) { const r = (2 + 9 * hash(seed + j) ** 2) * s; P.fill(ring(x + (hash(seed + j * 3) - 0.5) * R, y + (hash(seed + j * 7) - 0.7) * R * 0.7, r, r * 1.25, 6), { col: "#fff1cf", wob: 0 }); } };

// one wall of the parted water, from (x0, y0) far off to (x1, y1) near: breakers rolling away from the road, smaller with distance
export function wall(P, x0, y0, x1, y1, side, h, t, run = 0) {
  if (h < 4) return;
  const N = 7, at = (u) => [mix(x0, x1, u * u * 0.45 + u * 0.55), mix(y0, y1, u * u * 0.45 + u * 0.55)];
  for (let n = 0; n < N; n++) {
    // i names the wave, z is where it has run to
    const i = n - Math.floor(run), z = n + (run - Math.floor(run)), uc = (z + 0.3) / N, roll = twos(t, 24) * 13 - i * 1.9, H = h * (0.06 + 0.94 * uc ** 1.3) * (0.4 + 1.0 * hash(i * 3 + side * 9) + 0.14 * Math.sin(roll));
    const A = at((z - 0.4) / N), B = at((z + 1.2) / N), [mx, my] = at(uc), p = (u, v, c) => [mx + side * u * H, my - v * H, c];
    // the left wall runs long and low with a flat lip, the right one stands up and hooks over
    const long = side < 0, lip = long ? [p(-0.3, 0.42), p(-0.02, 0.7), p(0.4, 0.84), p(0.9, 0.82), p(1.24, 0.6, 1), p(0.86, 0.62), p(0.5, 0.5)] : [p(-0.06, 0.55), p(0.1, 1.0), p(0.44, 1.2), p(0.82, 1.06), p(0.96, 0.66, 1), p(0.7, 0.8), p(0.44, 0.62)];
    const q = [[A[0] - side * H * 0.1, A[1] + 8, 1], p(-0.06, 0.3), ...lip, [B[0] + side * H * 0.34, B[1] - H * 0.28], [B[0] + side * H * 0.6, B[1] + H * 0.12 + 20, 1], [B[0] - side * H * 0.04, B[1] + 12, 1]];
    P.fill(q, { ...WATER, col: "#8a6cb8", col2: "#1c1250", grad: [mx, my - H * 0.75, mx, my - H * 0.15], hard: 0.35, jag: 34, inkW: 2.5 + 4 * uc, rimW: 5 + 13 * uc, rimDir: [-side * 0.5, -0.85] });
    // water running up the face and over into the lip
    for (let k = 0; k < 5; k++) {
      if (hash(i * 5 + k + side) < 0.24) continue;
      const v = k / 4 + 0.16 * (hash(i * 7 + k) - 0.5), F = [mix(A[0], B[0], 0.12 + 0.75 * v), mix(A[1], B[1], 0.12 + 0.75 * v)];
      P.line([[F[0] + side * H * 0.1 * v, F[1]], p(0.02 + 0.22 * v, 0.5 - 0.12 * v), p(0.26 + 0.24 * v, 0.88 - 0.14 * v), p(0.68, 0.84 - 0.1 * v)], [0, (3 + H * 0.035) * (k % 2 ? 0.6 : 1), H * 0.018, 0], k % 2 ? "#cdb8f0" : "#24186a", { clip: q });
    }
    P.line(long ? [p(-0.2, 0.4), p(0.05, 0.66), p(0.45, 0.78), p(0.95, 0.74)] : [p(0.0, 0.62), p(0.16, 0.96), p(0.46, 1.13), p(0.8, 0.98)], [0, H * 0.1, H * 0.11, 0], "#ffd39a", { clip: q, a1: 0.9 });
    // the trough at its foot
    P.line([[A[0], A[1] + 6], [mx, my + 10], [B[0], B[1] + 18]], [0, H * 0.15 + 3, 0], "#0d0730");
    P.line([[A[0], A[1] - 4], [mx + side * H * 0.04, my - H * 0.02], [B[0], B[1]]], [0, H * 0.04 + 1.5, 0], "#e6d6f4", { a1: 0.9 });
    // the crest breaks: claws along the lip, biggest at the fall
    for (const [u, v, an, s] of long ? [[0.4, 0.84, 0.1, 0.6], [0.92, 0.82, 0.5, 0.9], [1.2, 0.62, 1.5, 1]] : [[0.3, 1.16, -0.3, 0.8], [0.66, 1.16, 0.4, 1.2], [0.94, 0.82, 1.4, 1.1]]) { const [fx, fy] = p(u, v); foam(P, fx, fy, side > 0 ? an : Math.PI - an, (s * H) / 270 * (1 + 0.2 * Math.sin(roll + u * 9))); }
    drops(P, mx + side * H * 0.8, my - H * 0.9, H * 0.9, 9, i * 11 + Math.floor(t * 12), 0.35 + uc);
  }
}

// the army's wave as one standing breaker coming from the right, its lip at (x, y)
export function crest(P, x, y, t) {
  const p = (u, v, c) => [x + u, y + v, c];
  const q = [p(0, 24, 1), p(44, -96), p(170, -200), p(360, -250), p(560, -200), p(760, -250), p(1000, -330, 1), p(1000, 700, 1), p(60, 700, 1), p(250, 300), p(240, 130), p(170, 40), p(96, 44), p(78, 110, 1), p(42, 52)];
  P.fill(q, { ...WATER, col: "#8a6cb8", col2: "#160f44", grad: [x + 300, y - 180, x + 300, y + 260], hard: 0.35, jag: 40, inkW: 7, rimW: 18, rimDir: [-0.55, -0.83] });
  for (let k = 0; k < 8; k++) P.line([p(150 + k * 110, 420), p(96 + k * 74, 130 - k * 14), p(120 + k * 70, -90 - k * 22), p(330 + k * 90, -190 - k * 10)], [0, 22 - k, 12, 0], k % 2 ? "#cdb8f0" : "#24186a", { clip: q });
  P.line([p(24, -30), p(90, -130), p(230, -206), p(420, -222)], [0, 30, 26, 0], "#ffd39a", { clip: q, a1: 0.9 });
  const roll = twos(t, 24) * 14;
  [[6, 10, 1.9, 1], [22, -50, 2.5, 1.35], [72, -122, 3.6, 1.5], [176, -198, 3.9, 1.35], [300, -238, 4.2, 1.15], [440, -234, 4.5, 1], [620, -214, 4.2, 1.2], [800, -260, 4.1, 1.3]].forEach(([u, v, an, s], i) => foam(P, x + u, y + v, an + 0.12 * Math.sin(roll + i), s * 1.5));
  drops(P, x + 120, y - 160, 380, 26, 5 + Math.floor(t * 24), 1.3);
}

// the blow where the water breaks on the flipper: a hard star in three values, its long points thrown away from him
export function smash(P, x, y, R, t) {
  if (R < 4) return;
  const f = Math.floor(t * 24);
  const star = (k, n, seed) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 6.283 + 0.1 * (hash(f + i + seed) - 0.5), far = 1.2 + 1.0 * hash(f + i * 3 + seed) + 0.9 * Math.max(0, Math.cos(a + 0.5)), r = R * k * (i % 2 ? 0.74 : far); return [x + Math.cos(a) * r, y + Math.sin(a) * r, 1]; });
  P.fill(ring(x, y, R * 1.5, R * 1.5, 18), { col: [1.3, 1.15, 0.85], add: 0.5, a1: 0.5, soft: R * 0.7, wob: 0 });
  P.fill(star(1, 11, 0), { col: "#8a6cb8", ink: "#1a0f3a", inkW: 6, wob: 2 });
  P.fill(star(0.66, 11, 0), { col: "#e4d2f0", ink: "#4a3080", inkW: 3, wob: 2 });
  P.fill(star(0.34, 8, 5), { col: "#fffaf0", wob: 1 });
  drops(P, x + R * 0.4, y, R * 3.4, 14, 61 + f, 1.2);
}

// one half of the burst: a sheet of water thrown from the flipper along a curve, widening, foam on its upper edge
export function sheet(P, from, ctrl, end, w, grow, t, seed) {
  const N = 9, at = (u) => [0, 1].map((k) => (1 - u) ** 2 * from[k] + 2 * u * (1 - u) * ctrl[k] + u * u * end[k]);
  const up = [], down = [], edge = [];
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * grow, [x, y] = at(u), [x2, y2] = at(u + 0.02), L = Math.hypot(x2 - x, y2 - y) || 1, nx = (y2 - y) / L, ny = -(x2 - x) / L;
    const r = (14 + w * (i / N) ** 0.8 * grow) * (0.75 + 0.5 * hash(seed + i + Math.floor(t * 12) * 7));
    // a swollen lobe then a torn notch, never a straight edge
    const lobe = 0.75 + 0.75 * hash(seed + i * 5 + 1), tx = (x2 - x) / L, ty = (y2 - y) / L, step = r * 0.34;
    up.push([x + nx * r * 0.55 * lobe - tx * step, y + ny * r * 0.55 * lobe - ty * step], [x + nx * r * 0.36 + tx * step, y + ny * r * 0.36 + ty * step]);
    down.push([x - nx * r * 0.45 * lobe - tx * step, y - ny * r * 0.45 * lobe - ty * step], [x - nx * r * 0.3 + tx * step, y - ny * r * 0.3 + ty * step]);
    edge.push([x + nx * r * 0.55, y + ny * r * 0.55, Math.atan2(ny, nx) + 0.9, r]);
  }
  const q = [[...from, 1], ...up.slice(1), ...down.slice(1).reverse()];
  // torn fingers of water leaving both edges, behind the body
  for (let i = 3; i <= N; i += 2) for (const [e, side] of [[up[2 * i], 1], [down[2 * i], -1]]) {
    const [x, y, a, r] = edge[i], v = hash(seed * 3 + i + side), an = a - 0.9 + side * 0.0 - (side > 0 ? 0.55 : 2.9 - 0.55), L = r * (0.5 + 1.3 * v);
    const finger = [[e[0] - (x - e[0]) * 0.1, e[1] - (y - e[1]) * 0.1], [e[0] + Math.cos(an) * L * 0.6, e[1] + Math.sin(an) * L * 0.6], [e[0] + Math.cos(an + 0.35) * L, e[1] + Math.sin(an + 0.35) * L]];
    P.line(finger, [r * 0.3 + 8, r * 0.16 + 6, 0], "#1a0f3a", { wob: 4 });
    P.line(finger, [r * 0.3, r * 0.16, 0], v > 0.5 ? "#c9b0e4" : "#7a60b4", { wob: 4 });
    P.line(finger.map(([X, Y]) => [X, Y - r * 0.05]), [r * 0.08, r * 0.05, 0], "#fff1cf", { wob: 4 });
  }
  P.fill(q, { ...WATER, col: "#c9b0e4", col2: "#2c1c6a", grad: [from[0], from[1], ...at(grow)], hard: 0.45, jag: 70, inkW: 4.5, rimW: 16, rimDir: [-0.4, -0.9] });
  for (const k of [-0.3, -0.12, 0.08, 0.26]) P.line([0.08, 0.4, 0.7, 1].map((u) => { const [x, y] = at(u * grow); return [x + k * w * u * 0.6, y + k * w * u]; }), [0, 13 * grow, 8 * grow, 0], k < 0 ? "#e4d2f0" : "#1a1054", { clip: q });
  for (let i = 3; i <= N; i += 2) { const [x, y, a, r] = edge[i]; foam(P, x, y, a + 0.5 * (hash(seed + i + Math.floor(t * 12)) - 0.5), (r / 150) * (0.8 + 1.1 * hash(seed + i))); drops(P, x, y - r * 0.8, r * 1.4, 2, seed + i * 13 + Math.floor(t * 24), 1); }
  const [ex, ey] = at(grow);
  drops(P, ex, ey, w * 1.5, 9, seed + Math.floor(t * 24), 1.4);
}
