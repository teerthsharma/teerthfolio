// tensorflow/tensorflow #128930, a kaiju film. The pup on the ice becomes the Tide Colossus, rises beside the rig, is outranked
// by a bad copy of itself made of padding, and erases it. Then the real boxes re-sort, and the pup is back on its spot.
import * as Z from "../cast/tide-colossus.js";
import { anchors, figure, fins, foam, morph, mouthFront, surfacing } from "../cast/tide-colossus-body.js";
import { ghost } from "../cast/tide-colossus-ghost.js";
import { barge, crate, heli, rig, splash } from "../cast/tide-colossus-set.js";
import { flip, SKULL, turn } from "../cast/seal-head.js";
import { act, burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

export const dur = 20.4;
export const fps = 24;
const PUP = [581, 593]; // where the pup rests on the plates, sheet px
const HITS = [[1.55, 9], [2.0, 4], [5.0, 9], [5.62, 16, 0.4], [7.0, 34, 0.34], [8.0, 16, 0.3], [8.55, 18, 0.25], [9.45, 6], [13.3, 24, 0.3], [13.66, 40, 0.45], [13.95, 16, 0.4], [14.4, 22, 0.3], [14.7, 22, 0.3], [15.0, 20, 0.3], [15.15, 30, 0.45], [16.7, 9], [17.25, 14]];

// ---- painted air: a night sky, the sea (twice: behind the cels, and over their waterline), the beam, rain
const TURN = /* glsl */ `
vec2 rolled() { vec2 c = uCam.xy + vec2(640, 360), d = sheet() - c; float k = cos(uA.a), s = sin(uA.a); return c + vec2(k * d.x + s * d.y, k * d.y - s * d.x); }`;
// uB: moon x, moon y, horizon, searchlight strength
const SKY = TURN + /* glsl */ `
void main() {
  vec2 p = rolled(); float hz = uB.z, y = clamp(p.y / hz, -.3, 1.);
  vec3 c = mix(vec3(.004, .005, .026), vec3(.05, .085, .29), pow(max(y, 0.), 1.7));
  float md = length(p - uB.xy);
  c += vec3(.10, .2, .55) * exp(-md / 190.) * uK;
  c = mix(c, vec3(.75, .86, 1.15), smoothstep(46., 43., md) * step(.001, uK));
  c = mix(c, vec3(.5, .62, .95), smoothstep(46., 43., md) * smoothstep(.45, .6, fbm(p * .045)));
  vec2 st = floor(p / 9.); c += vec3(.5, .6, .9) * step(.988, hash(st)) * smoothstep(2.6, 0., length(p - (st + .5) * 9.)) * (.4 + .6 * sin(uT * 3. + 40. * hash(st + 3.)));
  for (int i = 0; i < 2; i++) {
    float f = float(i);
    vec2 q = p * vec2(.0022 + .0012 * f, .0062 + .002 * f) + vec2(uT * (.035 + .03 * f) + f * 7., f * 3.);
    vec2 w = vec2(fbm(q * 1.7), fbm(q * 1.7 + 5.));
    float n = fbm9(q + 1.5 * w), body = smoothstep(.50, .53, n), lip = body * (1. - smoothstep(.54, .60, fbm9(q + 1.5 * w + vec2(0., .11))));
    vec3 dark = mix(vec3(.012, .016, .062), vec3(.035, .055, .19), y) * (1. + .5 * smoothstep(.62, .56, n));
    c = mix(c, dark, body * (.9 - .25 * f) * smoothstep(1.02, .72, y));
    c += vec3(.14, .3, .72) * lip * (.3 + 1.3 * exp(-md / 320.) * uK) * smoothstep(1., .7, y);
  }
  c += vec3(.06, .13, .36) * exp(-abs(p.y - hz) / 46.);
  float beam = 0.;
  for (int i = 0; i < 3; i++) {
    float f = float(i); vec2 o = vec2(i == 0 ? 60. : i == 1 ? 1230. : 940., hz + 30.);
    float a = (i == 0 ? .5 : i == 1 ? -.45 : .12) + .22 * sin(uT * (.7 + .2 * f) + f * 2.);
    vec2 d = vec2(sin(a), -cos(a)), r = p - o; float al = dot(r, d), ac = abs(dot(r, vec2(-d.y, d.x)));
    beam += smoothstep(8. + al * .065, 0., ac) * step(0., al) * exp(-al / 520.);
  }
  c += vec3(.3, .46, .85) * beam * .34 * uB.w;
  c *= .93 + .14 * fbm(p * vec2(.3, .07));
  o = vec4(c, 1);
}`;
// uB: reflection x, sonar age (negative: none), horizon, front waterline (0: the whole sea)
const SEA = TURN + /* glsl */ `
void main() {
  vec2 p = rolled(); float hz = uB.z, front = uB.w;
  float wave = 4. * sin(p.x * .034 + uT * 2.4) + 16. * (noise(vec2(p.x * .018 - uT * .8, uT * .6)) - .5);
  float edge = front > 0. ? front + wave : hz;
  float a = smoothstep(edge - 1.5, edge + 1.5, p.y); if (a <= 0.) discard;
  if (front > 0.) a *= mix(.66, 1., smoothstep(0., 80., p.y - edge));
  float d0 = max(p.y - hz, 0.), bend = 0., crest = 0., trough = 0.;
  if (uB.y > 0.) {
    vec2 r = (p - vec2(uB.x, hz + 150.)) * vec2(1., 3.6); float ang = atan(r.y, r.x), d = length(r);
    for (int i = 0; i < 4; i++) {
      float R = (uB.y - float(i) * .34) * 520.; if (R < 1.) continue;
      float x = d - R + 34. * (noise(vec2(ang * 4. + float(i) * 9., uT * 2.)) - .5), fade = exp(-R / 700.);
      float on = smoothstep(.40, .56, noise(vec2(ang * 6.5 + float(i) * 17., R * .006)));
      bend += sin(x * .075) * exp(-abs(x) / 44.) * fade;
      crest += smoothstep(3. + 15. * on, 0., abs(x)) * on * fade; trough += smoothstep(22., 6., abs(x + 30.)) * fade;
    }
    p.y += 13. * bend; p.x += 24. * bend;
  }
  float z = 90. / (d0 + 9.); vec2 w = vec2((p.x - 640.) * z, z * 260.);
  float swell = fbm(vec2(w.x * .011 + uT * .08, w.y * .045 - uT * .4));
  float g = ridge(vec2(w.x * .013, w.y * .075 - uT * .35) + .5 * swell);
  vec3 c = mix(vec3(.003, .006, .026), vec3(.016, .032, .115), smoothstep(.49, .52, swell));
  c = mix(c, vec3(.03, .06, .2), step(.63, g) * smoothstep(0., 60., d0));
  float col = exp(-abs(p.x - uB.x + 70. * (swell - .5)) / (46. + d0 * .55));
  c += vec3(.22, .46, 1.) * step(.74, g) * (.1 + 1.25 * col * uK) * smoothstep(0., 24., d0);
  float glint = step(.8, noise(vec2(w.x * .09, w.y * .5 - uT * 3.)));
  c += vec3(.6, .8, 1.3) * glint * col * uK * .7 * smoothstep(3., 30., d0);
  c += vec3(.07, .14, .4) * exp(-d0 / 16.);
  if (front > 0.) c += vec3(.5, .68, 1.) * smoothstep(5., 1., abs(p.y - edge - 3.)) * smoothstep(.42, .62, noise(vec2(p.x * .045, uT * 3.)));
  if (uB.y > 0.) {
    c *= 1. - .6 * min(trough, 1.);
    c = mix(c, vec3(.34, .72, 1.25), min(crest, 1.) * smoothstep(.34, .52, noise(vec2(p.x * .06, p.y * .3))));
    c += vec3(.04, .16, .5) * exp(-length((p - vec2(uB.x, hz + 150.)) * vec2(1., 3.6)) / 150.) * min(uB.y, 1.) * (.8 + .2 * sin(uT * 9.));
  }
  o = vec4(c * a, a);
}`;
// uB: muzzle x, muzzle y, angle, half width; uA.a: how far the head has got. A hard-edged column: white core, cyan body, a deep blue lip, rings running down it
const BEAM = /* glsl */ `
void main() {
  vec2 p = sheet(), r = p - uB.xy, d = vec2(cos(uB.z), sin(uB.z));
  float al = dot(r, d), ac = dot(r, vec2(-d.y, d.x));
  float W = max(uB.w, 1.), w = W * (.23 + .77 * smoothstep(0., 340., al)) * (1. + .06 * sin(al * .045 - uT * 70.));
  float n = fbm(vec2(al * .009 - uT * 13., ac * .018)) - .5, n2 = fbm(vec2(al * .028 - uT * 24., ac * .04 + 9.)) - .5;
  float q = abs(ac + n * w * .3) / max(w, 1.), L = uA.a;
  float on = smoothstep(-6., 8., al) * (1. - smoothstep(L - 10., L + 10., al + 60. * q * q));
  float body = on * smoothstep(1.02, .99, q + n2 * .34), core = on * smoothstep(.56, .53, q + n2 * .2);
  vec3 c = mix(vec3(.2, .72, 1.15), vec3(.04, .2, .82), smoothstep(.76, .78, q + n2 * .34));
  c = mix(c, vec3(.08, .4, 1.05), step(.66, ridge(vec2(al * .005 - uT * 9., ac * .026))) * step(q, .78));
  c = mix(c, vec3(1.25, 1.32, 1.4), core);
  c = mix(c, vec3(.01, .02, .22), body * smoothstep(.91, .93, q + n2 * .34));
  // shock rings: each bows forward over the column and stands out past its edge
  float s = abs(mod(al - 96. * q * q - uT * 950., 250.) - 125.);
  float ring = on * smoothstep(90., 170., al) * (1. - smoothstep(30. - 13. * q, 33. - 13. * q, s)) * step(q, 1.55);
  c = mix(c, mix(vec3(.02, .1, .55), vec3(.4, .95, 1.3), smoothstep(.95, 1.05, q)), ring * step(.56, q));
  float cov = max(body, ring);
  float spot = 1. - smoothstep(W * .1, W * .2, length(r) + n2 * 9.);
  c = mix(c, vec3(1.6, 1.7, 1.8), spot); cov = max(cov, spot);
  if (L < 1500.) { // the head of it, a ball ahead of the column
    float h = (length(p - uB.xy - d * (L - w * .7)) + n2 * 40.) / max(w * 1.16, 1.);
    float ball = smoothstep(1.02, .98, h);
    c = mix(c, mix(vec3(1.3, 1.36, 1.45), vec3(.2, .75, 1.2), smoothstep(.66, .7, h)), ball); cov = max(cov, ball);
  }
  vec3 glow = vec3(.08, .3, 1.) * on * smoothstep(0., W * 2., al) * exp(-max(abs(ac) - w, 0.) / (W * .55)) * .26;
  float arc = on * step(.88, ridge(vec2(al * .012 - uT * 17., ac * .016 + floor(uT * 24.)))) * smoothstep(1.9, 1.05, q) * step(.95, q);
  glow += vec3(.4, .8, 1.4) * arc;
  o = vec4(c * cov + glow * (1. - cov), cov) * uK;
}`;
// the beam's light on cloud, sea, rig and hide: added over them, under the column itself
const LIT = /* glsl */ `
void main() {
  vec2 p = sheet(), r = p - uB.xy, d = vec2(cos(uB.z), sin(uB.z));
  float al = clamp(dot(r, d), 0., uA.a), off = max(length(r - d * al) - uB.w, 0.);
  float cloud = .5 + 1.1 * smoothstep(.42, .68, fbm9(p * vec2(.004, .011) + 3.));
  vec3 c = vec3(.03, .17, .55) * exp(-off / 190.) * cloud + vec3(.12, .38, .7) * exp(-off / 38.) * .6 + vec3(.2, .4, .7) * exp(-length(r) / 170.);
  c += vec3(.25, .7, 1.2) * step(.66, noise(vec2(p.x * .022 - uT * 9., p.y * .22))) * smoothstep(560., 640., p.y) * exp(-off / 260.);
  o = vec4(c * uK, 0);
}`;
const RAIN = /* glsl */ `
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int L = 0; L < 3; L++) {
    float f = float(L); vec2 size = vec2(30. + 16. * f, 170. + 90. * f);
    vec2 q = p + vec2(p.y * .24, -uT * (1100. + 420. * f)) + f * 91.;
    vec2 i = floor(q / size), r = q / size - i; float h = hash(i + f * 13.);
    c += vec3(.34, .48, .85) * step(.66, h) * smoothstep(1.1 + .4 * f, 0., abs(r.x - .2 - .6 * hash(i + 2.)) * size.x) * smoothstep(0., .25, r.y) * smoothstep(.7, .45, r.y) * (.3 + .16 * f);
  }
  o = vec4(c * uK, 0);
}`;

const sky = (F, t, cam, { hz = 430, moon = [1010, 120], m = 1, search = 1, roll = 0 } = {}) => F.sky("TC_SKY", { t, aa: roll, b: [moon[0], moon[1], hz, search], k: m, ...cam, zoom: cam.zoom ?? 1 });
const sea = (F, t, cam, { hz = 430, front = 0, glow = 640, ping = -1, k = 1, roll = 0 } = {}) => F.sky("TC_SEA", { t, aa: roll, b: [glow, ping, hz, front], k, blend: "over", ...cam });
const rain = (F, t, k = 1) => F.sky("TC_RAIN", { t, k, blend: "add" });
const view = (cam) => ({ x: 640, y: 360, zoom: 1, roll: 0, ...cam });
// the sky and far sea take the camera's aim but less of its zoom, so depth parts
const far = (cam, k = 0.5) => ({ x: cam.x, y: cam.y, zoom: 1 + (cam.zoom - 1) * k });
const NIGHT = { bloom: 0.85, tint: [0.95, 0.98, 1.05], vig: 0.5 };

// drops of spray thrown up and falling back
function spray(P, age, x, y, n, vx, vy, seed, size = 7) {
  if (age < 0) return;
  for (let i = 0; i < n; i++) {
    const a = age - 0.12 * hash(i + seed), u = hash(i + seed + 1) * 2 - 1; if (a < 0 || a > 1.6) continue;
    const up = vy * (0.35 + 0.65 * hash(i + seed + 2)), X = x + u * vx * (0.25 + outCubic(a / 1.4)), Y = y - up * a + up * 0.72 * a * a, r = size * (0.25 + hash(i + seed + 3) ** 2) * (1 - a / 1.7), dy = -up + up * 1.44 * a, dx = u * vx * 0.5;
    const L = Math.hypot(dx, dy) || 1;
    P.line([[X - (dx / L) * r * 3.4, Y - (dy / L) * r * 3.4], [X, Y], [X + (dx / L) * r, Y + (dy / L) * r]], [0, r * 1.5, 0.5], i % 3 ? "#bcd4ff" : "#f4f8ff", { wob: 0 });
  }
}
// a ring of force as torn, tapered speed arcs
function arcs(P, x, y, R, squash, w, col, a1, seed) {
  if (a1 <= 0.01 || R < 12) return;
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.6 * hash(i + seed)) / 9) * 6.283, L = 0.25 + 0.4 * hash(i + seed + 3), r = R * (0.88 + 0.24 * hash(i + seed + 5));
    P.line([0, 0.33, 0.66, 1].map((u) => [x + r * Math.cos(a + L * u), y + r * squash * Math.sin(a + L * u)]), [0, w * (0.5 + hash(i + seed + 7)), w * 0.5, 0], col, { a1, wob: 2 });
  }
}
// the voice: thick torn arcs either side of the jaws, bent out of true as they grow; none under them to cross the chest
function roarRing(P, x, y, R, w, a1, seed) {
  if (a1 <= 0.01) return;
  for (const [a, b] of [[-0.8, 0.62], [2.52, 3.94]]) {
    const q = Array.from({ length: 13 }, (_, i) => { const u = a + ((b - a) * i) / 12, r = R * (1 + 0.035 * Math.sin(i * 0.55 + seed) + 0.015 * (hash(i + seed) - 0.5)); return [x + r * Math.cos(u), y + r * Math.sin(u)]; });
    P.line(q, [0, w * 0.7, w, w * 0.5, 0], "#3f7ae8", { a1: a1 * 0.9, wob: 1.2 });
    P.line(q, [0, w * 0.35, w * 0.55, w * 0.25, 0], "#f2f9ff", { a1, wob: 1.2 });
  }
}
// a flash with a torn, spiked edge
function star(P, x, y, rx, ry, a1) {
  const q = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 6.283, k = i % 2 ? 0.6 + 0.2 * hash(i + 3) : 1 + 0.55 * hash(i); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, 1]; });
  P.fill(q, { col: [2.2, 2.7, 3.2], add: 1, soft: 5, a1, wob: 0 });
}

// the night taking a figure: everything sinks to one dark tone but its cold edge
const unlit = (P, u) => {
  const d = (c, k = 0.94) => c && mixc(c, "#070d2c", k * u), coral = Object.values(Z.CORAL);
  return {
    fill: (p, o = {}) => { const k = coral.includes(o.col) ? 0.5 : 0.94; P.fill(p, { ...o, col: d(o.col, k), col2: d(o.col2, k), shade: d(o.shade, k), ink: o.ink && d(o.ink), rim: o.rim && mixc(o.rim, "#4f86e8", u * 0.6), a1: o.add ? (o.a1 ?? 1) * (1 - 0.7 * u) : o.a1 }); },
    line: (p, w, c, o = {}) => P.line(p, w, d(c), o),
    with: (f, draw) => P.with(f, draw),
  };
};
// water flung off the two corners of the lips, on ones: a few thin drops a side, out and falling
function spit(P, age, corners, reach, seed) {
  if (age < 0 || age > 0.4) return;
  corners.forEach(([x, y], c) => {
    for (let i = 0; i < 4; i++) {
      const m = c ? 1 : -1, a = -0.25 + 0.95 * hash(i + seed + c * 9), r = 14 + reach * (0.4 + 0.6 * hash(i + seed + c + 1)) * outCubic(age * 2.5), L = 10 + 20 * hash(i + seed + 2), u = m * Math.cos(a), v = Math.sin(a), X = x + u * r, Y = y + v * r + 280 * age * age;
      P.line([[X - u * L, Y - v * L], [X, Y], [X + u * 4, Y + v * 4]], [0, 4.4 * (1 - age / 0.4), 0.6], i % 2 ? "#cfe0ff" : "#ffffff", { wob: 0 });
    }
  });
}
// a plume of the sea blown up: a thick trunk tearing into tongues at the top, climbing, then slumping back
function plume(P, x, y, H, w, lean, age, t, seed) {
  if (age < 0 || age > 0.8) return;
  const h = H * outCubic(age / 0.26) * (1 - 0.6 * smooth(0.34, 0.8, age)), W = w * (0.6 + 0.8 * outCubic(age / 0.5)), T = Math.floor(t * 12);
  if (h < 30) return;
  const at = (u, v) => [x + W * u + lean * h * v * v + 16 * (hash(Math.floor(u * 9 + v * 17) + T + seed) - 0.5), y - h * v];
  const q = [at(-1.35, 0), at(-0.82, 0.18), at(-0.66, 0.44), at(-0.82, 0.62), [...at(-1.25, 0.8), 1], at(-0.66, 0.74), [...at(-0.72, 0.98), 1], at(-0.3, 0.82), [...at(-0.08, 1.1), 1], at(0.16, 0.85), [...at(0.62, 1.0), 1], at(0.58, 0.74), [...at(1.3, 0.76), 1], at(0.8, 0.6), at(0.68, 0.4), at(0.86, 0.18), at(1.4, 0)];
  P.fill(q, { col: "#5c80d8", col2: "#132066", grad: [x - W, y - h, x + W * 0.6, y], hard: 0.6, jag: 34, ink: "#060817", inkW: 4, wob: 4, tex: 0.5 });
  P.fill([at(-1.35, 0), at(-0.82, 0.18), at(-0.66, 0.44), at(-0.82, 0.62), [...at(-1.25, 0.8), 1], at(-0.66, 0.74), [...at(-0.72, 0.98), 1], at(-0.3, 0.82), [...at(-0.08, 1.1), 1], at(-0.2, 0.7), at(-0.05, 0.45), at(-0.34, 0.22), at(-0.2, 0)], { clip: q, col: "#f4faff", col2: "#8cb4f0", grad: [x, y - h, x, y], wob: 7 });
  for (let i = 0; i < 9; i++) { const u = hash(i + seed) * 1.1 - 0.35, f = (age * (2.2 + hash(i)) + hash(i + seed + 4)) % 1; P.line([at(u, f * 0.55), at(u * 1.05, f * 0.55 + 0.17), at(u * 1.1, f * 0.55 + 0.34)], [0, 8 + 8 * hash(i + 1), 0], i % 3 ? "#cfe0ff" : "#0c1650", { clip: q, a1: 0.9 }); }
  for (let i = 0; i < 20; i++) { const a = age - 0.1 * hash(i + seed), u = hash(i + seed + 5) * 2 - 1; if (a < 0) continue; const X = x + lean * h + u * W * (1 + 2.6 * a), Y = y - h * (0.8 + 0.35 * hash(i + 8)) - 240 * a * hash(i + 2) + 620 * a * a, r = 4 + 7 * hash(i + seed + 4); P.fill([[X - u * r, Y - r * 2.6, 1], [X + r, Y], [X, Y + r], [X - r, Y]], { col: "#e6f0ff", col2: "#7c9ce4", grad: [X - r, Y - r, X + r, Y + r], ink: "#060817", inkW: 1.6, a1: 1 - smooth(0.55, 0.8, age), wob: 0 }); }
}

// an impact frame, drawn: the animal one solid black shape on white, only its eyes and open mouth left white
const MOUTH = ["#3a0c2a", "#4a1032", "#8c3a62"];
const blackout = (P) => ({
  fill: (p, o = {}) => { if (MOUTH.includes(o.col)) P.fill(p, { col: "#ffffff", wob: 0 }); else if (!o.add && !o.clip && !o.soft && (o.a1 ?? 1) > 0.5) P.fill(p, { col: "#000000", wob: 0 }); },
  line: () => {},
  with: (f, draw) => P.with(f, draw),
});
function impact(F, cam, pose, body, t, extra) {
  F.cels((P) => {
    P.fill([[-900, -700, 1], [2200, -700, 1], [2200, 1400, 1], [-900, 1400, 1]], { col: "#ffffff", wob: 0 });
    for (let i = 0; i < 22; i++) { const g = i * 0.2856 + 0.2 * hash(i), c = Math.cos(g), n = Math.sin(g), R = 560 + 130 * hash(i + 4); P.line([[640 + c * 1100, 360 + n * 760], [640 + c * R, 360 + n * R * 0.62]], [12 + 22 * hash(i + 8), 0], "#000000", { wob: 0 }); }
    extra?.(P);
    P.with(pose, () => figure(blackout(P), { t: twos(t), ...body, foam: 0, wet: 0, sheet: 0 }));
    const eyes = anchors(body).eyes.map(([x, y]) => pose(x, y)), L = 30 * body.s;
    eyes.forEach(([x, y], i) => { const m = eyes.length > 1 && i ? -1 : 1; P.fill([[x - m * L * 1.2, y - L * 0.6, 1], [x + m * L * 0.2, y - L * 0.1], [x + m * L, y + L * 0.4, 1], [x - m * L * 0.1, y + L * 0.45]], { col: "#ffffff", wob: 0 }); });
  }, cam);
  return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05, bars: 0.07 };
}
// the sea comes through as the wipe: one breaking wave running across in five frames, its foam lip curled over the front
function surge(F, t) {
  const u = (t - 1.7) / 0.22;
  if (u < 0 || u > 1) return;
  const x = mix(-60, 2720, u), T = Math.floor(t * 24);
  F.cels((P) => {
    const at = (dx, y, c = 0) => [x + dx, y, c];
    const lip = [at(-760, 380), at(-520, 236), at(-300, 176), at(-110, 184), at(40, 250), at(110, 350), at(122, 440, 1)];
    const q = [at(-1500, 760, 1), at(-1220, 620), at(-960, 500), ...lip, at(40, 362), at(-70, 326), at(-170, 368), at(-210, 470), at(-140, 600), at(30, 700), at(170, 760, 1)];
    P.fill(q, { col: "#3c62c4", col2: "#0b1448", grad: [x - 100, 200, x - 700, 760], hard: 0.6, jag: 30, ink: "#060817", inkW: 6, wob: 3, tex: 0.5 });
    // the face of the water drawn up into the curl
    for (let i = 0; i < 6; i++) { const k = i * 62; P.line([at(-1250 + k * 2.4, 760), at(-760 + k * 1.6, 500 + k * 0.2), at(-420 + k, 290 + k * 0.5), at(-180 + k * 0.5, 240 + k * 0.6), at(-20 + k * 0.2, 290 + k)], [0, 16 - i, 10, 0], i % 2 ? "#0c1650" : "#8cb4f0", { clip: q, a1: 0.9, wob: 2 }); }
    // the foam lip, thick at the curl, its claws hooking over
    P.line(lip, [0, 16, 34, 44, 38, 20, 0], "#f4faff", { wob: 6 });
    for (let i = 1; i < lip.length; i++) for (let j = 0; j < 2; j++) {
      const [X, Y] = [mix(lip[i - 1][0], lip[i][0], j / 2), mix(lip[i - 1][1], lip[i][1], j / 2)], r = 20 + 34 * hash(i * 2 + j) + 8 * hash(i + j + T);
      P.fill([[X - r, Y + 4], [X - r * 0.2, Y - r * 0.8], [X + r * 0.9, Y - r * 0.6], [X + r * 1.5, Y + r * 0.5, 1], [X + r * 0.6, Y - r * 0.05], [X + r * 0.2, Y + r * 0.5]], { col: "#f4faff", col2: "#8cb4f0", grad: [X, Y - r, X, Y + r], ink: "#060817", inkW: 2.6, wob: 2 });
    }
    // spray thrown off the lip, and the churn under it
    for (let i = 0; i < 46; i++) { const h = hash(i + 7), r = 3 + 12 * hash(i + 2) ** 2, X = x - 420 + 800 * hash(i + 3) + 18 * hash(i + T), Y = 90 + 250 * h * h + 0.0009 * (X - x + 150) ** 2; P.fill([[X - r * 3, Y + r * 0.8, 1], [X, Y - r], [X + r, Y], [X, Y + r]], { col: "#e6f0ff", col2: "#7c9ce4", grad: [X - r, Y - r, X + r, Y + r], ink: "#060817", inkW: 1.8, wob: 0 }); }
    foam(P, { x: x - 40, y: 690, w: 260, t, n: 9, seed: 88 });
  }, view({}));
}
// the colossus whole, on twos
const giant = (P, t, o) => figure(P, { t: twos(t), foam: 1, ...o });

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup at rest on the island. Night falls on everything but it; it grows into the colossus part by part, then dives
  [0, (F, t) => {
    const turn = smooth(0.75, 1.15, t), k = smooth(0.75, 1.45, t), cam = view({ x: mix(640, PUP[0] + 20, k), y: mix(360, PUP[1] - 176, k), zoom: mix(1, 1.22, k) });
    F.sky("PLATE", { t, tex: F.plate(t), a: "#141c74", aa: 0.98 * turn, b: [PUP[0], PUP[1] - 20, 0, 0], ...cam });
    const d = twos(t, 24), grown = ramp(0.84, 1.45, d), under = smooth(1.5, 1.77, d), water = PUP[1] + 16;
    const change = t >= 0.84 && t < 0.925;
    F.cels((P) => {
      if (t >= 0.84) {
        P.fill(Z.circle(PUP[0], PUP[1] + 8, 60 + 210 * grown, 9 + 21 * grown), { col: "#040824", a1: 0.7, soft: 14, wob: 0 });
        // it sinks through its own waterline, the head last but for the antlers and the crest tips
        if (under < 1) {
          const night = smooth(0.95, 1.14, d), my = PUP[1] + 8 + 460 * under, size = mix(0.14, 0.6, smooth(0, 0.68, grown)), mx = PUP[0] - 160 * size * (1 - smooth(0, 0.68, grown));
          P.with((x, y) => [x, under > 0 ? Math.min(y, water) : y, 1], () => P.with(act(t, { x: mx, foot: my, top: my - 620 * size - 20, keys: [[0, 0, 0, 0], [1.08, -0.05, 0.05, 0], [1.33, 0.07, -0.04, 0.02], [1.5, 0.12, 0.08, 0]], snap: 4 }), () => {
            morph(unlit(P, night), { x: PUP[0], y: my, s: 0.6, k: grown, t: d });
            if (night > 0.3) {
              const A = anchors({ x: mx, y: my, s: size, headK: mix(1.5, 0.76, smooth(0.2, 0.68, grown)), expression: "calm" });
              // the light behind catches the skull and both whisker pads, so the antlers have a head to grow from
              const edge = (q, z, w) => P.line(q.map(([x, y]) => A.at(x, y, z)), [0, w, w, w, 0], "#6fa8f8", { a1: night, wob: 0 });
              edge([...SKULL.filter(([x, y]) => x <= 640 && y < 350).reverse(), ...SKULL.filter(([x, y]) => x > 640 && y < 350).reverse()], 0, 6 * size + 1);
              for (const q of [Z.PAD, flip(Z.PAD)]) edge(q.slice(0, 9), 28, 4 * size + 1);
              edge(Z.NOSE.slice(1, 7), 40, 3 * size + 1); edge(Z.NOSE.slice(7), 40, 3 * size + 1);
              for (const [ex, ey] of A.eyes) {
                P.fill(Z.circle(ex, ey, 20 * size), { col: [0.3, 0.9, 2], add: 1, soft: 16 * size, a1: 0.5 * night, wob: 0 });
                P.fill(Z.circle(ex, ey, 10 * size + 1, 4 * size + 1), { col: [2.2, 2.8, 3.4], a1: night, wob: 0 });
              }
            }
          }));
        }
        foam(P, { x: PUP[0], y: PUP[1] + 12, w: 50 + 260 * grown, t, a: ramp(0.9, 1.1, t), n: 11, seed: 12 });
      }
      spray(P, t - 1.3, PUP[0] - 150, PUP[1], 26, 220, 330, 501, 8); spray(P, t - 1.38, PUP[0] + 160, PUP[1], 26, 220, 300, 541, 8);
      // the sea closes over it
      for (let i = 0; i < 3; i++) { const a = t - 1.55 - 0.08 * i; if (a > 0) arcs(P, PUP[0], PUP[1] + 30, 520 * outCubic(a * 2.2), 0.2, 9 - i * 2, "#dce8ff", 0.8 * (1 - ramp(0, 0.4, a)), i * 7); }
      if (change) star(P, PUP[0] - 14, PUP[1] - 28, 96, 72, t < 0.884 ? 1 : 0.3);
    }, cam);
    const k2 = ramp(0.78, 1.2, t);
    return { bloom: 0.85 * k2, vig: 0.5 * k2, grain: 0.03 * k2, fringe: 0.012 * k2, sat: 1, bars: 0.09 * smooth(0.85, 1.25, t), knee: k2 > 0 ? 0.72 : 1.05, flash: change && t < 0.884 ? 0.22 : 0, flashC: [0.86, 0.96, 1] };
  }],
  // sonar: the rig alone on a night sea, pinging. The water beside it starts to swell
  [1.8, (F, t) => {
    const a = t - 1.8, u = smooth(1.8, 3.1, t), cam = view({ x: mix(660, 580, u), y: mix(352, 392, u), zoom: mix(1.02, 1.17, u) }), hz = 400;
    sky(F, t, far(cam, 0.35), { hz, moon: [1050, 108], search: 0.6 });
    sea(F, t, far(cam, 0.35), { hz, glow: 1000, k: 0.8 });
    sea(F, t, cam, { hz, glow: 430, ping: a + 0.12, k: 0.2 });
    F.cels((P) => {
      rig(P, { x: 892, y: 532, s: 0.6, t });
      // the rig's lights lie in the water, and break when a ring goes under them
      const hit = Math.exp(-Math.abs((a + 0.12) * 520 - 470) / 90) + 0.6 * Math.exp(-Math.abs((a - 0.22) * 520 - 470) / 90);
      for (let i = 0; i < 44; i++) {
        const u = hash(i + 7), Y = 548 + 120 * u, X = 892 + (hash(i + 19) - 0.5) * 230 + Math.sin(Y * 0.2 + t * 5) * (3 + 22 * hit), L = 4 + 18 * hash(i + 31) * (1 - 0.5 * u);
        P.line([[X - L, Y], [X + L, Y + 7 * hit * Math.sin(i + t * 9)]], [0, 3.4 - 2 * u, 0], i % 7 === 0 ? "#ff9a40" : i % 5 === 0 ? "#ffd590" : "#141a3c", { a1: 0.8 - 0.55 * u, wob: 0 });
      }
      rig(P, { x: 892, y: 532, s: 0.6, t });
      const h = 185 * smooth(0.4, 1.3, a);
      if (h > 4) {
        const top = (x) => 578 - h * Math.max(0, 1 - ((x - 440) / 340) ** 2) ** 1.3;
        // its reflection, shaken to pieces
        for (let i = 0; i < 26; i++) { const v = i / 25, Y = 592 + 110 * v, L = 300 * (1 - v * 0.7) * (0.3 + 0.7 * hash(i + 4)), X = 440 + 70 * (hash(i + 9) - 0.5) + 26 * Math.sin(t * 7 + i * 1.3) * (h / 185); P.line([[X - L, Y], [X, Y + 5 * Math.sin(t * 9 + i)], [X + L, Y]], [0, (9 - 6 * v) * (h / 185), 0], i % 3 ? "#05092a" : "#5f7ad0", { a1: 0.85 - 0.5 * v }); }
        splash(P, a - 0.75, 120, 582, 80, 140, 31); splash(P, a - 0.82, 760, 582, 80, 120, 47);
        const ridge = Array.from({ length: 17 }, (_, i) => { const x = 100 + 42.5 * i; return [x, top(x) + (i % 16 ? 7 * Math.sin(x * 0.07 + t * 7) : 0)]; });
        const q = [...ridge, [620, 590], [440, 598], [260, 590]];
        P.fill(q, { col: "#2b4aa8", col2: "#08103a", grad: [440, 578 - h, 440, 590], hard: 0.55, jag: 26, wob: 3, tex: 0.5 });
        P.line(ridge, [0, 4, 6, 4, 0], "#a9c2f4", { wob: 3 });
        // the sea sheeting off it in curves that follow the dome down
        for (let i = 0; i < 16; i++) { const m = i % 2 ? 1 : -1, f = (t * (0.7 + 0.5 * hash(i)) + hash(i + 3)) % 1, u0 = hash(i + 80) * 0.45, at = (v) => { const u = m * (u0 + v * (0.3 + 0.6 * hash(i + 5))), x = 440 + u * 330; return [x, top(x) + 10 + h * 0.75 * v * v]; }; P.line([at(f * 0.6), at(f * 0.6 + 0.15), at(f * 0.6 + 0.3), at(f * 0.6 + 0.42)], [0, 9 * (1 - f) + 2, 5, 0], i % 3 ? "#7f9ce8" : "#e8f1ff", { clip: q, a1: 0.95 }); }
        for (const [u, n] of [[-1, 0], [1, 1]]) spray(P, t - 2.5 - 0.2 * n, 440 + u * 250, top(440 + u * 250) + 16, 26, 170, 230, 131 + n * 40, 9);
        foam(P, { x: 440, y: 584, w: 350, t, a: smooth(0.5, 1.0, a), n: 17 });
        foam(P, { x: 450, y: 594, w: 200, t: t + 0.4, a: smooth(0.6, 1.1, a), n: 7, seed: 33 });
      }
    }, cam);
    rain(F, t, 0.8);
    return { ...NIGHT, bars: 0.09 };
  }],
  // the crest cuts the surface, running at the rig
  [3.1, (F, t) => {
    const u = ramp(3.1, 4.3, t), cam = view({ x: mix(590, 690, u), y: 420, zoom: mix(1.2, 1.3, u), roll: -0.075 }), hz = 372;
    sky(F, t, far(cam, 0.3), { hz, moon: [330, 130], roll: cam.roll, search: 0.8 });
    sea(F, t, far(cam, 0.3), { hz, glow: 330, roll: cam.roll });
    const x = mix(350, 640, u * u * 0.35 + u * 0.65);
    F.cels((P) => rig(P, { x: 1090, y: 434, s: 0.4, t }), cam);
    F.cels((P) => {
      fins(P, { x, y: 562, s: 1.04, rise: outCubic(ramp(3.1, 3.85, twos(t))), t: twos(t) });
      spray(P, t - 3.25, x + 90, 540, 34, 190, 230, 11);
      spray(P, t - 3.75, x - 60, 540, 26, 210, 190, 61);
    }, cam);
    rain(F, t, 0.9);
    return { ...NIGHT, bars: 0.1, zoomBlur: 0.06 * (1 - ramp(3.1, 3.4, t)) };
  }],
  // beside the rig, a hill comes up. It has an eye
  [4.3, (F, t) => {
    const d4 = twos(t), blink = t > 5.29 && t < 5.38, open = blink ? 0 : outBack(ramp(4.86, 5.1, d4)), u = outCubic(ramp(4.3, 5.6, t)), snap = smooth(4.95, 5.12, t);
    const cam = view({ x: mix(640, 720, u), y: mix(372, 428, u), zoom: mix(1.0, 1.09, u) + 0.05 * snap, roll: 0.035 }), hz = 430;
    const rise = 76 * (1 - outCubic(ramp(4.3, 4.85, t)));
    sky(F, t, far(cam, 0.4), { hz, moon: [1070, 100], roll: cam.roll, search: 0.5 });
    sea(F, t, far(cam, 0.4), { hz, glow: 800, roll: cam.roll });
    // the pupil snaps across to the rig
    F.cels((P) => P.with(act(t, { x: 690, foot: 700 + rise, top: 260 + rise, keys: [[0, 0, 0, 0], [4.34, 0.02, 0.05, 0], [4.86, 0.0, -0.04, 0], [5.12, 0.04, 0.05, 0.02], [5.42, -0.09, -0.02, -0.03]], snap: 3.5 }), () => surfacing(P, { x: 690, y: 646 + rise, s: 1.22, open, look: t > 5.42 ? [-8, 2] : [2, 0], t: d4 })), cam);
    sea(F, t, cam, { hz, front: 626, glow: 880, k: 0.3 + 0.9 * snap, roll: cam.roll });
    F.cels((P) => {
      rig(P, { x: 236, y: 646, s: 0.72, t });
      foam(P, { x: 236, y: 650, w: 170, t, n: 7, seed: 40 });
      foam(P, { x: 730, y: 640, w: 330, t, n: 12, seed: 17 });
      heli(P, { x: 1110 - 40 * u, y: 150 + 8 * Math.sin(t * 3), s: 0.66, t, flip: -1, aim: [mix(1060, 830, smooth(4.4, 4.9, t)), mix(580, 476, smooth(4.4, 4.9, t))], beam: 0.8 });
      if (t > 4.95 && !blink) P.fill(Z.circle(800, 420 + rise, 170, 48), { col: [0.3, 0.7, 1.6], add: 1, soft: 90, a1: 0.5 * snap * (1 - 0.6 * ramp(5.1, 5.5, t)), wob: 0 });
    }, cam);
    rain(F, t);
    return { ...NIGHT, bars: 0.11 };
  }],
  // the rise, the breath in, and the roar
  [5.6, (F, t) => {
    const a = t - 5.6, up = outBack(ramp(5.6, 6.6, twos(t))), d = twos(t, 24);
    const inhale = smooth(6.4, 6.8, d), roar = outBack(ramp(6.9, 7.08, d));
    // after the snap the head is thrown side to side, a new drawing every twelfth, dying away
    const wag = t > 7.16 ? (Math.floor((t - 7.16) * 12) % 2 ? 1 : -1) * Math.exp(-(t - 7.16) * 1.5) : 0;
    const cam = view({ x: 648, y: mix(430, 322, smooth(5.6, 6.25, t)) - 42 * smooth(6.88, 7.1, t), zoom: mix(1.18, 0.91, outCubic(ramp(5.6, 6.5, t))) + 0.05 * inhale * (1 - roar) + 0.02 * roar * (1 - ramp(7.2, 8, t)), roll: mix(-0.04, 0, Math.min(1, up)) }), hz = 470;
    // it comes up with the neck bent, draws the sea's air in with its jaws shut, and throws the head back
    const made = (inh, r, w) => ({ pose: "rear", x: 628, y: mix(990, 700, up), s: 0.86, expression: "power", grin: mix(mix(0.1 + 0.45 * up, 0.0, inh), 1.95, r) - 0.3 * Math.max(0, w), roll: mix(mix(0.2 * (1 - up) + 0.03, 0.34, inh), -0.5, r) + 0.13 * w, yaw: 0.34 + 0.32 * w, roar: r - 0.3 * inh * (1 - Math.min(1, r)), brow: -4 - 3 * inh, open: mix(1 - 0.55 * inh, 0.82, Math.min(1, r)), eyes: 1.5 - 0.6 * inh + 1.1 * r, charge: 0.12, power: 0.55 * inh * (1 - 0.6 * r) + 0.25 * r, wet: 1, sheet: 1 - 0.65 * ramp(6.6, 7.8, t), breath: 7 + 20 * inh * (1 - Math.min(1, r)), swing: 12 + (t > 7 ? 46 * Math.exp(-(t - 7) * 1.8) : 0) });
    const body = made(inhale, roar, wag);
    const pose = act(t, { x: body.x, foot: body.y, top: body.y - 575, keys: [[0, 0, 0, 0], [5.7, 0.05, 0.03, 0.02], [6.4, -0.11, 0.09, -0.04], [6.95, 0.08, -0.05, 0.04], [7.5, 0.02, 0.01, 0]], snap: 3.2 });
    if (t >= 7.0 && t < 7.08) return impact(F, cam, pose, body, t);
    sky(F, t, far(cam, 0.3), { hz, moon: [1140, 92], roll: cam.roll, search: 1.2 });
    sea(F, t, far(cam, 0.3), { hz, glow: 700, roll: cam.roll });
    F.cels((P) => {
      splash(P, a - 0.02, 370, 660, 150, 330, 3);
      splash(P, a - 0.2, 1040, 660, 110, 230, 23);
      // the one drawing at the fastest point of the throw: the head stretched long between shut and wide
      const smear = d >= 6.9 && d < 7.0;
      if (smear) { const [mx, my] = anchors(made(0.4, 0.5, 0)).mouth; P.with(pose, () => P.with((x, y) => (y < my ? [mx + (x - mx) * (1 - 0.18 * clamp((my - y) / 160)) - (my - y) * 0.22, my - (my - y) * 1.42, 1] : [x, y, 1]), () => giant(P, t, made(0.4, 0.5, 0)))); }
      else P.with(pose, () => giant(P, t, body));
      // the air going in
      if (inhale > 0.2 && t < 6.92) { const [mx, my] = pose(...anchors(body).mouth); for (let i = 0; i < 16; i++) { const g = i * 0.41 + 0.3, f = (t * 3.2 + hash(i)) % 1, R = 250 * (1 - f) + 30; P.line([1.35, 1.12, 1].map((m) => [mx + Math.cos(g) * R * m, my + Math.sin(g) * R * 0.8 * m]), [0, 6 * f + 1, 0], "#bcd4ff", { a1: inhale * (0.3 + 0.6 * f), wob: 0 }); } }
      // the path the snout swung through
      if (smear) { const p = pose(...anchors(made(1, 0, 0)).mouth); for (const [o, w] of [[-150, 13], [-95, 8], [130, 10]]) P.line([[p[0] + o, p[1] + 20], [p[0] + o * 1.25, p[1] - 90], [p[0] + o * 0.7, p[1] - 210]], [0, w, 0], "#dce8ff", { a1: 0.9, wob: 0 }); }
    }, cam);
    sea(F, t, cam, { hz, front: 668, glow: 700, k: 0.7, roll: cam.roll });
    F.cels((P) => {
      foam(P, { x: 660, y: 678, w: 480, t, a: up, n: 18, seed: 7 });
      spray(P, a - 0.1, 500, 660, 60, 420, 520, 101, 9);
      spray(P, a - 0.35, 880, 660, 50, 380, 460, 201, 8);
      splash(P, t - 7.06, 330, 668, 120, 210, 71); splash(P, t - 7.12, 990, 668, 130, 240, 83);
      rig(P, { x: 190, y: 672 + 5 * Math.sin(t * 3.3) + (t > 7 ? 16 * Math.exp(-(t - 7) * 3) * Math.sin((t - 7) * 22) : 0), s: 0.42, t });
      const m = anchors(body).chest, orbit = (t - 5.6) * 0.5, blown = t > 7.05 ? 90 * outCubic(ramp(7.05, 7.35, t)) : 0;
      heli(P, { x: 250 + 150 * orbit - blown, y: 170 - 26 * orbit + 6 * Math.sin(t * 4) - blown * 0.4, s: 0.6, t, aim: [m[0] - 420 + 40 * Math.sin(t * 2), 620] });
      heli(P, { x: 1180 - 90 * orbit + blown, y: 270 + 12 * Math.sin(t * 3 + 2) - blown * 0.3, s: 0.46, t, flip: -1, aim: [m[0] + 390, 600 + 30 * Math.sin(t * 2.6)] });
      // the force of it, on ones
      if (t > 7.0) { const [mx, my] = pose(...anchors(body).mouth), g = t - 7.0; for (let i = 0; i < 3; i++) { const e = g - i * 0.15; if (e > 0) roarRing(P, mx, my, 310 + 440 * outCubic(e * 1.3), 46 - 30 * ramp(0, 0.6, e) - i * 6, 1 - ramp(0.3, 0.75, e), i * 5 + Math.floor(t * 12)); } const lips = [566, 714].map((x) => pose(...anchors(body).at(x, 286, 24))); spit(P, t - 7.1, lips, 150, 9); spit(P, t - 7.45, lips, 110, 57); }
    }, cam);
    rain(F, t, 1.1);
    if (t > 7.0 && t < 7.8) F.sky("SPEED", { t, a: "#cfe6ff", aa: 0.45 * (1 - ramp(7.4, 7.8, t)), b: [700, 230, 0.66, 0], blend: "over" });
    return { ...NIGHT, bars: 0.07 };
  }],
  // the roar, close: the head whips side to side and the jaws snap shut on it
  [8.0, (F, t) => {
    const u = outCubic(ramp(8.0, 8.55, t)), cam = view({ x: mix(668, 652, u), y: mix(248, 262, u), zoom: mix(1.24, 1.1, u), roll: -0.1 }), d = twos(t);
    // one drawing a twelfth: [yaw, roll, pitch, grin, eyes open, dx, dy]
    const K = [[0.3, -0.26, -0.2, 1.95, 0.82, 0, -14], [0.72, -0.02, -0.04, 1.7, 0.55, 22, 8], [-0.06, -0.38, -0.12, 1.95, 0.82, -28, -4], [0.62, -0.06, 0.04, 1.5, 0.6, 18, 14], [0.04, -0.3, -0.14, 1.9, 0.82, -18, -8], [0.46, -0.12, 0.02, 1.25, 0.7, 10, 8], [0.34, -0.14, -0.02, 0.6, 0.9, 0, 0]];
    const i = Math.min(K.length - 1, Math.max(0, Math.floor((t - 8) * 12 + 1e-6))), [yaw, roll, pitch, grin, open, dx, dy] = K[i];
    sky(F, t, far(cam, 0.35), { hz: 520, moon: [860, 170], roll: cam.roll, search: 1.3 });
    F.cels((P) => {
      const [mx, my] = turn({ yaw, roll, pitch, dx, dy })(640, 296 + 16 * grin, 24);
      for (let k = 0; k < 3; k++) { const e = t - 8.0 - 0.15 * k; if (e >= 0) roarRing(P, mx, my, 270 + 430 * outCubic(e * 1.6), 30 - k * 6, 1 - ramp(0.3, 0.55, e), k * 5 + Math.floor(t * 12)); }
      P.with(act(t, { x: 640, foot: 800, top: 80, keys: [[0, 0, 0, 0], [8.0, 0.05, -0.03, 0], [8.22, -0.03, 0.02, 0], [8.45, 0.0, 0.06, 0]], snap: 4 }), () => Z.bust(P, { t: d, expression: "shout", charge: 0.15, power: 0.4, yaw, pitch, roll, grin, open, dx, dy, hands: true, wind: 5 }));
    }, cam);
    F.cels((P) => { spray(P, t - 7.95, 170, 640, 34, 150, 340, 301, 11); spray(P, t - 8.15, 1130, 650, 34, 150, 360, 341, 11); });
    F.sky("SPEED", { t, a: "#e2f0ff", aa: 0.45 * (1 - 0.6 * u), b: [690, 300, 0.62, 0], blend: "over" });
    rain(F, t, 1.3);
    return { ...NIGHT, bars: 0.11, zoomBlur: 0.012 + 0.05 * Math.exp(-(t - 8) * 12), zoomAt: [0.52, 0.55], fringe: 0.016 };
  }],
  // from the waterline: the rig in front reaches its chest, and the rest of it goes on out of the frame
  [8.55, (F, t) => {
    const u = outCubic(ramp(8.55, 9.1, t)), cam = view({ x: 640, y: mix(372, 346, u), zoom: mix(1.04, 1.0, u), roll: 0.05 }), hz = 560;
    // still in the roar, and settling out of it
    const roar = 1 - smooth(8.6, 9.08, twos(t, 24)), body = { x: 700, y: 786, s: 1.2, expression: "shout", charge: 0.1, power: 0.35, yaw: 0.3, roll: mix(-0.04, -0.46, roar), roar, eyes: 2, wet: 1, breath: 8, swing: 12 + 26 * roar };
    sky(F, t, far(cam, 0.3), { hz, moon: [170, 110], roll: cam.roll, search: 1.4 });
    sea(F, t, far(cam, 0.3), { hz, glow: 500, roll: cam.roll });
    F.cels((P) => P.with(act(t, { x: body.x, foot: body.y, top: body.y - 800, keys: [[0, 0, 0, 0], [8.58, 0.06, 0.04, 0.02], [8.95, -0.03, -0.02, -0.02]], snap: 3 }), () => giant(P, t, body)), cam);
    sea(F, t, cam, { hz, front: 640, glow: 520, k: 0.6, roll: cam.roll });
    F.cels((P) => {
      foam(P, { x: 800, y: 650, w: 720, t, n: 20, seed: 21 });
      rig(P, { x: 420, y: 672, s: 0.64, t, rim: "#cfe4ff" });
      foam(P, { x: 420, y: 676, w: 190, t, n: 8, seed: 44 });
      spray(P, t - 8.5, 700, 650, 40, 420, 420, 431, 10);
      heli(P, { x: 190 + 90 * u, y: 170, s: 0.5, t, aim: [640, 260] });
    }, cam);
    rain(F, t, 1.3);
    return { ...NIGHT, bars: 0.07, zoomBlur: 0.06 * Math.exp(-(t - 8.55) * 9), zoomAt: [0.6, 0.4] };
  }],
  // the bad copy, ranked above the real one: a shadow of padding towering over it from a stack of its own stuffing
  [9.1, (F, t) => {
    const lift = smooth(9.3, 9.8, t), cam = view({ x: mix(430, 640, lift), y: mix(480, 356, lift), zoom: mix(1.4, 1.0, lift) }), hz = 452;
    const flick = t < 9.45 ? 1 : t < 9.8 && Math.floor(t * 12) % 3 === 0 ? 0.6 : 1, gy = 548 - 22 * smooth(9.45, 10.6, t), d = twos(t);
    // waist deep, it has to look up: then the lips come back off the teeth
    const snarl = smooth(9.95, 10.12, d);
    const body = { x: 292, y: 736, s: 0.64, expression: "calm", open: 0.95 - 0.3 * snarl, look: [4, -5], roll: -0.12 - 0.16 * smooth(9.4, 9.7, d) + 0.2 * snarl, grin: 0.05 + 0.8 * snarl, brow: 1 - 7 * snarl, eyes: 0.9 + 0.8 * snarl, charge: 0, breath: 9, swing: 14 + 16 * snarl, wet: 1 };
    sky(F, t, far(cam, 0.3), { hz, moon: [110, 120], search: 0.8 });
    sea(F, t, far(cam, 0.3), { hz, glow: 380, k: 0.6 });
    F.cels((P) => {
      rig(P, { x: 620, y: 476, s: 0.22, t });
      P.fill(Z.circle(940, 250, 420, 360, 24), { col: [0.16, 0.05, 0.42], add: 1, soft: 220, a1: 0.8, wob: 0 });
      for (const [w, y] of [[400, 700], [330, 624]]) crate(P, 962, y, w, 76, { ghost: true, t, seed: y });
      P.with(act(t, { x: 938, foot: gy, top: gy - 520, keys: [[0, 0, 0, 0], [9.5, 0.02, 0.03, 0], [9.9, -0.07, -0.03, 0]], breath: 0 }), () => ghost(P, { t, x: 938, y: gy, s: 0.65, alpha: flick }));
    }, cam);
    F.cels((P) => P.with(act(t, { x: body.x, foot: body.y, top: body.y - 470, keys: [[0, 0, 0, 0], [9.45, -0.06, 0.05, -0.02], [9.75, -0.02, -0.02, 0], [10.05, 0.1, 0.04, 0.03], [10.4, 0.07, 0.06, 0.01]], snap: 3.5 }), () => giant(P, t, body)), cam);
    sea(F, t, cam, { hz, front: 626, glow: 380, k: 0.4 });
    F.cels((P) => {
      foam(P, { x: 320, y: 632, w: 340, t, n: 13, seed: 3 });
      foam(P, { x: 962, y: 696, w: 260, t, n: 7, seed: 27 });
      // the rig stands in front of its tail, and a searchlight finds it
      rig(P, { x: 74, y: 694, s: 0.4, t, rim: "#cfe4ff" });
      foam(P, { x: 74, y: 698, w: 120, t, n: 6, seed: 44 });
      heli(P, { x: 640 - 60 * ramp(9.1, 10.6, t), y: 126 + 8 * Math.sin(t * 3), s: 0.44, t, flip: -1, aim: [420, 420] });
    }, cam);
    rain(F, t, 0.9);
    return { ...NIGHT, bars: 0.07, fringe: t >= 9.45 && t < 9.62 ? 0.07 : 0.014, sat: 1.05 };
  }],
  // it charges: the whole crest in frame, near-black, waking blade after blade from the tail to the neck
  [10.6, (F, t) => {
    const d = twos(t, 24), charge = clamp((d - 10.78) / 1.22), power = smooth(11.55, 12.15, d);
    // side on, the whole row from fluke to nape against the sky; the head comes down as the last blade wakes
    const body = { pose: "profile", x: 660, y: 738, s: 0.94, expression: "power", grin: mix(0.05, 0.95, smooth(11.95, 12.12, d)), charge, power, dim: true, roll: mix(mix(-0.08, 0.2, smooth(10.95, 11.55, d)), -0.16, smooth(11.9, 12.1, d)), breath: 9, swing: 30, roar: 0.34 * smooth(10.9, 12.2, d) };
    const pose = act(t, { x: body.x, foot: body.y, top: body.y - 560, keys: [[0, 0, 0, 0], [10.85, -0.03, 0.03, 0], [11.4, -0.07, 0.09, -0.03], [11.98, 0.08, -0.05, 0.03]], snap: 3 });
    const path = anchors(body).crest.map(([x, y]) => pose(x, y)), pan = smooth(10.7, 12.1, t);
    const cam = view({ x: mix(600, 660, pan), y: mix(366, 354, pan), zoom: mix(1.06, 1.02, pan), roll: mix(-0.035, -0.005, pan) }), hz = 520;
    sky(F, t, far(cam, 0.25), { hz, moon: [1190, 110], roll: cam.roll, m: 0.45, search: 0.2 });
    sea(F, t, far(cam, 0.25), { hz, glow: 420, k: 0.5 + charge, roll: cam.roll });
    F.cels((P) => {
      // back light, so that a black blade still has a shape
      P.fill(Z.circle(450, 350, 370, 290, 20), { col: [0.05, 0.13, 0.46], add: 1, soft: 200, a1: 0.9, wob: 0 });
      P.with(pose, () => giant(P, t, body));
    }, cam);
    sea(F, t, cam, { hz: 545, front: 596, glow: 420, k: 0.6 + charge, roll: cam.roll });
    F.cels((P) => {
      foam(P, { x: 640, y: 602, w: 500, t, n: 18, seed: 7 });
      heli(P, { x: 170 + 60 * pan, y: 140 + 8 * Math.sin(t * 3), s: 0.5, t, aim: [380, 440], beam: 0.6 });
      // each blade that wakes throws a small flare
      path.forEach(([x, y], j) => { const age = t - (10.78 + (1.22 * j) / 10); if (age < 0 || age > 0.25) return; const k = 1 - age / 0.25, R = 16 + 46 * outCubic(age * 4); P.fill(Z.circle(x, y, R), { col: [0.5, 1.2, 1.5], add: 1, soft: R, a1: 0.24 * k, wob: 0 }); P.line([[x - R * 1.5, y], [x, y], [x + R * 1.5, y]], [0, 4 * k, 0], [1.4, 2.2, 2.4], { wob: 0 }); P.line([[x, y - R], [x, y], [x, y + R]], [0, 3 * k, 0], [1.4, 2.2, 2.4], { wob: 0 }); });
      for (let j = 0; j < 70; j++) { const f = (hash(j) + t * (0.3 + 0.5 * hash(j + 1))) % 1, X = 80 + 900 * hash(j + 2), Y = 660 - 520 * f * charge; if (hash(j + 3) < charge) P.fill(Z.circle(X, Y, 2 + 2 * hash(j + 4), 4 + 6 * hash(j + 4), 6), { col: [0.6, 1.6, 2], a1: 1 - f, wob: 0 }); }
    }, cam);
    return { bloom: 0.8 + 0.2 * charge, tint: [0.92, 0.97, 1.08], vig: 0.55, bars: 0.08 };
  }],
  // the held beat: the stare, the chin tucked for the breath, the jaws opening on what is in its throat
  [12.3, (F, t) => {
    const u = ramp(12.3, 13.2, t), d = twos(t, 24), tuck = smooth(12.68, 12.9, d), gape = smooth(13.0, 13.15, d), flare = smooth(12.95, 13.12, t);
    const cam = view({ x: 662, y: mix(208, 270, gape), zoom: mix(mix(3.35, 3.6, u), 2.35, gape), roll: 0.05 - 0.09 * gape });
    sky(F, t, { x: cam.x, y: cam.y, zoom: 1.4 }, { hz: 560, m: 0.2, search: 0 });
    F.cels((P) => {
      P.with(act(t, { x: 640, foot: 620, top: 100, keys: [[0, 0, 0, 0], [12.35, 0.025, 0.0, 0], [12.72, -0.03, 0.055, 0], [13.05, 0.01, -0.05, 0]], snap: 4, wind: 0 }), () => Z.bust(P, { t: twos(t), expression: "power", grin: 0.02 + 1.9 * gape, charge: 1, power: 1, yaw: 0.26 - 0.12 * tuck + 0.1 * gape, pitch: 0.12 * tuck - 0.26 * gape, roll: -0.05 * tuck, dy: 14 * tuck - 26 * gape, crestLit: 0.005, open: 0.55 - 0.2 * tuck + 0.7 * flare, eyes: 0.9 + 1.6 * flare, brow: -5 - 3 * tuck }));
      // light drawn in to the mouth
      if (tuck > 0.3) for (let i = 0; i < 26; i++) { const g = i * 0.67, f = (t * 4 + hash(i)) % 1, R = 190 * (1 - f) + 24; P.line([1.4, 1.15, 1].map((m) => [660 + Math.cos(g) * R * m, 318 - 20 * gape + Math.sin(g) * R * 0.7 * m]), [0, 3 * f + 0.5, 0], [0.9, 1.9, 2.6], { a1: tuck * (0.25 + 0.7 * f), wob: 0 }); }
    }, cam);
    return { bloom: 0.9 + flare * 0.9, sat: 0.8 + 0.3 * flare, tint: [0.9, 0.95, 1.08], vig: 0.66, bars: 0.14, grain: 0.04 };
  }],
  // the beam: its own shot between two clean cuts. It reaches the copy, cuts it in half, then sweeps sky and sea
  [13.2, (F, t) => {
    const a = t - 13.2, d = twos(t);
    const kick = outCubic(ramp(0.14, 0.26, a)) * (1 - 0.5 * ramp(0.4, 1.6, a)) * (1 + 0.12 * Math.sin(t * 47));
    const at0 = (roll) => ({ pose: "brace", x: 210 - 34 * kick, y: 712 + 10 * kick, s: 0.68, headK: 0.96, expression: "shout", gape: true, charge: 1, power: 1, roll, brow: -8, eyes: 2.4, wind: 3, rim: [0.9, 1.5, 2], breath: 4, swing: 24 });
    const gx = 950, gy = 392, m0 = anchors(at0(-0.28)).mouth, aim = Math.atan2(gy - m0[1], gx - m0[0]);
    // level through the copy, up into the cloud, then down into the sea
    const lift = smooth(1.22, 1.55, a), drop = smooth(1.55, 2.2, a), ang = aim - 0.38 * lift + 1.0 * drop + 0.012 * Math.sin(t * 31);
    // two drawings reared right back before anything leaves it
    const wound = a < 0.1, body = at0(wound ? aim - 0.62 : ang);
    const pose = act(t, { x: body.x, foot: 712, top: 300, keys: [[0, 0, 0, 0], [13.2, -0.11, 0.0, -0.04], [13.32, 0.09, 0.1, 0.02], [13.8, 0.03, 0.05, 0], [14.42, -0.07, 0.0, -0.03], [14.78, 0.1, 0.09, 0.03], [15.55, -0.02, 0.02, 0]], snap: 4 });
    const [mx, my] = pose(...anchors(body).mouth);
    const len = wound ? 0 : a < 0.42 ? 110 * outCubic(ramp(0.1, 0.18, a)) + 180 * ramp(0.18, 0.42, a) : mix(290, 2200, ramp(0.42, 0.62, a));
    const fade = 1 - ramp(2.36, 2.58, a), W = (94 + 38 * outBack(ramp(0.46, 0.66, a))) * outBack(ramp(0.1, 0.24, a)) * (0.25 + 0.75 * fade);
    const cam = view({ x: 640 - 20 * kick, y: mix(360, 390, drop), zoom: mix(1.12, 1.0, outCubic(a / 0.4)), roll: mix(-0.035, 0.012, drop) }), hz = 470;
    const low = Math.sin(ang), hit = low > 0.05 ? mx + ((612 - my) / low) * Math.cos(ang) : 0;
    if ((a >= 0.1 && a < 0.16) || (a >= 0.46 && a < 0.5)) return impact(F, cam, pose, body, t, (P) => {
      const c = Math.cos(ang), n = Math.sin(ang), at = (l, o) => [mx + c * l - n * o, my + n * l + c * o];
      for (const m of [-1, 1]) P.line([at(10, m * 10), at(len * 0.4, m * W * 0.6), at(len, m * W * 0.75)], [4, 22, 8], "#000000", { wob: 3 });
      if (a > 0.4) P.fill(Array.from({ length: 28 }, (_, i) => { const g = (i / 28) * 6.283, R = i % 2 ? 70 : 170 + 130 * hash(i); return [gx - 130 + Math.cos(g) * R, gy + Math.sin(g) * R, 1]; }), { col: "#000000", wob: 0 });
    });
    sky(F, t, far(cam, 0.3), { hz, moon: [120, 110], roll: cam.roll, search: 0.4 });
    sea(F, t, far(cam, 0.3), { hz, glow: hit || 900, k: 2.4, roll: cam.roll });
    // the copy: whole while the head of the beam comes at it, then two halves thrown apart along the cut
    const cutY = (x) => gy + (x - gx) * Math.tan(aim), part = outBack(ramp(0.48, 0.92, a));
    F.cels((P) => {
      // it flinches from what is coming
      const copy = (erase) => P.with(act(t, { x: 984, foot: 578, top: 260, keys: [[0, 0, 0, 0], [13.34, 0.09, 0.04, 0.02]], breath: 0, snap: 4 }), () => ghost(P, { t, x: 984, y: 578, s: 0.51, erase, alpha: 1.25 }));
      if (a < 0.48) return copy(0);
      for (const [m, sep, erase] of [[-1, 138, ramp(1.22, 1.62, a)], [1, 76, ramp(1.62, 2.12, a)]]) {
        if (erase >= 1) continue;
        const tilt = m * 0.07 * part, c = Math.cos(tilt), sn = Math.sin(tilt);
        P.with((x, y) => { const Y = m < 0 ? Math.min(y, cutY(x)) : Math.max(y, cutY(x)), u = x - gx, v = Y - gy; return [gx + u * c - v * sn + 22 * part, gy + u * sn + v * c + m * sep * part, 1]; }, () => copy(erase));
        P.line([0, 1, 2, 3, 4, 5, 6].map((i) => { const x = gx - 250 + 85 * i, u = x - gx, v = cutY(x) - gy; return [gx + u * c - v * sn + 22 * part, gy + u * sn + v * c + m * sep * part, 1]; }), [0, 8, 10, 8, 10, 8, 0], [2.6, 2.4, 3], { a1: 1 - erase, wob: 4 });
      }
    }, cam);
    if (!wound) F.sky("TC_LIT", { t, aa: len, b: [mx, my, ang, W], k: fade * ramp(0.1, 0.18, a), blend: "add", ...cam });
    // where it goes into the sea, far behind the animal: one blow of water, the tall heart of it in the middle
    if (hit && hit < 1400) F.cels((P) => {
      const s0 = a - 1.82, h = Math.max(hit, 960);
      plume(P, h - 30, 668, 370, 62, -0.3, s0, t, 91); plume(P, h + 230, 668, 420, 70, 0.3, s0 - 0.08, t, 97);
      plume(P, h + 90, 668, 590, 100, 0.06, s0 - 0.03, t, 93);
      splash(P, s0, h - 70, 672, 140, 210, 95, -1); splash(P, s0 - 0.05, h + 250, 672, 150, 230, 99, 1);
    }, cam);
    F.cels((P) => P.with(pose, () => giant(P, t, body)), cam);
    sea(F, t, cam, { hz, front: 668, glow: mx + 200, k: 2.2, roll: cam.roll });
    F.cels((P) => {
      foam(P, { x: body.x + 60, y: 674, w: 380, t, n: 14, seed: 5 });
      rig(P, { x: 66, y: 694, s: 0.32, t, rim: "#e4f4ff" });
      rig(P, { x: 1168, y: 664, s: 0.34, t, rim: "#f4fbff" });
      foam(P, { x: 1168, y: 668, w: 120, t, n: 6, seed: 44 });
    }, cam);
    if (!wound) F.sky("TC_BEAM", { t, aa: len, b: [mx, my, ang, W], k: fade, blend: "over", ...cam });
    // its own lower jaw, over the root
    if (fade > 0.3) F.cels((P) => P.with(pose, () => mouthFront(P, { ...body, t: d })), cam);
    // the light balling up between its teeth
    if (wound) F.cels((P) => { const k = 0.4 + 6 * a; P.fill(Z.circle(mx, my, 80 * k), { col: [0.3, 0.9, 2], add: 1, soft: 70 * k, a1: 0.9, wob: 0 }); P.fill(Z.circle(mx, my, 30 * k), { col: [2.4, 2.9, 3.4], wob: 1 }); for (let i = 0; i < 18; i++) { const g = i * 0.71, R = 200 - 1200 * a + 40 * hash(i); P.line([1.5, 1.2, 1].map((m) => [mx + Math.cos(g) * R * m, my + Math.sin(g) * R * m]), [0, 5, 0], [1, 2.2, 3], { wob: 0 }); } }, cam);
    F.cels((P) => { // the copy comes apart in flying boxes, thrown along the beam and clear of it
      for (let i = 0; i < 110; i++) { const t0 = 0.5 + 1.5 * hash(i + 4) ** 1.3, age = a - t0; if (age < 0 || age > 0.7) continue; const m = i % 3 ? -1 : 1, X = gx - 230 + 420 * hash(i + 8) + 520 * age * (0.4 + hash(i + 6)), Y = cutY(X) + m * (W * 1.06 + 22 + 150 * hash(i + 2) + 260 * age * hash(i + 9)), r = 19 * (1 - age / 0.7); if (a > 1.3 && m < 0 !== a < 1.7) continue; P.fill([[X, Y, 1], [X + r, Y - r * 0.3, 1], [X + r * 1.2, Y + r * 0.8, 1], [X, Y + r, 1]], { col: i % 4 ? "#d27cff" : [2.4, 2.2, 2.6], ink: "#f0d8ff", inkW: 1.5, wob: 0 }); }
      // where it strikes: the flare on the copy
      const s0 = a - 0.46; if (s0 > 0 && s0 < 0.5) burst(P, s0, gx - 160, cutY(gx - 160), 22, 330, "#f6eaff", 17);
    }, cam);
    rain(F, t, 0.8);
    return { ...NIGHT, bloom: 0.62, knee: 0.95, bars: 0.07, flash: (a >= 0.5 && a < 0.55) ? 0.8 : 0, flashC: [0.86, 0.96, 1], zoomBlur: a >= 0.55 ? 0.1 * Math.exp(-(a - 0.55) * 8) : 0, zoomAt: [0.6, 0.5], fringe: 0.02 };
  }],
  // the proof: the padding is gone; the colossus slaps the deck, and the real cargo leaps and comes down in order of score
  [15.8, (F, T) => {
    const t = T - 1, u = outCubic(ramp(14.8, 17.0, t)), cam = view({ x: mix(646, 668, u), y: mix(366, 354, u), zoom: mix(1.0, 1.07, u) }), hz = 400;
    const H = 116, base = 584, X = 884, W = 282, lane = 262, sea0 = 634, slot = (k) => base - k * H, d = twos(t, 24);
    const s = t - 16.24, air = ramp(15.7, 16.24, d);
    // the deck bucks under the blow and again under the landing
    const rock = (at, k) => (t > at ? k * Math.exp(-(t - at) * 5) * Math.sin((t - at) * 17) : 0);
    const tip = rock(15.7, 0.07) + rock(16.24, -0.035), dip = (s > 0 ? 24 * Math.exp(-s * 5) * Math.cos(s * 17) : 0) + 4 * Math.sin(t * 2.3);
    const deck = (x, y) => { const c = Math.cos(tip), n = Math.sin(tip), dx = x - X, dy = y - (base + 40); return [X + dx * c - dy * n, base + 40 + dx * n + dy * c + dip, 1]; };
    // the flipper: [wrist x, wrist y, angle], under the sea, cocked overhead, and down
    const REST = [430, 830, 0.5], COCK = [452, 318, -0.5], HIT = [560, 530, 1.96];
    const to = (p, q, k) => p.map((v, i) => mix(v, q[i], k));
    const hand = d < 15.625 ? to(REST, COCK, outBack(ramp(15.18, 15.55, d))) : d < 15.7 ? to(COCK, HIT, 0.62) : to(HIT, REST, smooth(16.02, 16.45, d));
    sky(F, t, far(cam, 0.35), { hz, moon: [1180, 90], search: 0.5 });
    sea(F, t, far(cam, 0.35), { hz, glow: 560, k: 0.9 });
    const gaze = act(t, { x: 214, foot: 760, top: 130, keys: [[0, 0, 0, 0], [15.2, -0.05, 0.05, -0.02], [15.55, -0.09, -0.02, -0.03], [15.72, 0.13, 0.07, 0.04], [16.02, 0.05, 0.02, 0], [16.3, 0.08, 0.07, 0.02], [16.6, 0.02, 0.0, 0]], snap: 4, wind: 0.4 });
    F.cels((P) => {
      rig(P, { x: 556, y: 432, s: 0.2, t });
      const watch = smooth(15.72, 15.9, d), nod = smooth(16.28, 16.4, d);
      P.with(gaze, () => P.with((x, y) => [214 + (x - 640) * 0.7, 712 + (y - 760) * 0.78, 0.74], () => Z.bust(P, { t: twos(t), expression: "calm", open: mix(0.62, 0.95, smooth(15.2, 15.5, t)), grin: 0.06 + 1.3 * smooth(15.58, 15.7, d) * (1 - smooth(15.85, 16.05, d)) + 0.3 * nod, brow: -5 * smooth(15.2, 15.5, d) * (1 - nod), yaw: 0.42 + 0.14 * watch, pitch: 0.12 - 0.14 * smooth(15.3, 15.55, d) * (1 - watch) + 0.12 * nod, roll: -0.12 * smooth(15.2, 15.55, d) * (1 - watch), look: [5 + 2 * watch, 4 - 7 * Math.sin(Math.PI * air)], charge: 1 - 0.85 * u, power: 1 - u, eyes: 1.1 + 0.5 * nod })));
    }, cam);
    sea(F, t, cam, { hz: 520, front: sea0, glow: X, k: 0.8 });
    // [lamps, from level, to level, lane, how high it is thrown]
    const LOAD = [[3, 0, 1, 0, 70], [4, 1, 2, 1, 130], [2, 2, 0, -1, 40]];
    F.cels((P) => {
      P.with(deck, () => barge(P, X, base, W + 40));
      for (const [lamps, from, to_, side, high] of LOAD) {
        const arc = 4 * air * (1 - air), x = X + side * lane * Math.sin(Math.PI * air), y = mix(slot(from), slot(to_), air * air) - high * arc;
        const spin = (side || 0.3) * 0.2 * Math.sin(2 * Math.PI * air) + (side || 0.4) * 0.07 * arc;
        const squash = s > 0 ? 0.13 * Math.exp(-s * 9) * Math.cos(s * 26) * (1 + 0.5 * (2 - to_)) : 0, cy = y - (H - 6) / 2, c = Math.cos(spin), n = Math.sin(spin);
        const box = () => P.with((px, py) => [x + (px - x) * c - (py - cy) * n, cy + (px - x) * n + (py - cy) * c, 1], () => crate(P, x, y, W * (1 + squash), (H - 6) * (1 - squash), { lamps, t, lit: 0.45 + 0.55 * smooth(16.25, 16.5, t) + (lamps === 4 ? 0.6 * smooth(16.25, 16.4, t) : 0) }));
        if (air <= 0 || air >= 1) P.with(deck, box); else {
          // the trail it drags through the rain
          for (const off of [-0.34, 0, 0.34]) P.line([[x + off * W, y + 6], [x + off * W - side * 40 * (1 - 2 * air), y + (air < 0.5 ? 90 : -190) * arc + 14]], [7, 0], "#a9c2f4", { a1: 0.6, wob: 0 });
          box();
        }
      }
      // lashings: taut while it sits, snapped by the blow, their ends whipping
      const w = t - 15.7;
      for (const m of [-1, 1]) {
        if (w < 0) P.with(deck, () => Z.chain(P, [[X + m * (W / 2 + 62), base], [X + m * (W / 2 + 4), slot(2) + 10], [X + m * (W / 2 - 40), slot(3) + 6]], 9));
        else if (w < 0.55) { const fly = outCubic(w * 2.2); Z.chain(P, [[X + m * (W / 2 + 62), base + 4], [X + m * (W / 2 + 90 + 110 * fly), base - 130 * fly + 400 * w * w], [X + m * (W / 2 + 70 + 220 * fly), base - 90 * fly + 620 * w * w]], 9); }
      }
      P.with(deck, () => foam(P, { x: X, y: base + 52, w: W * 0.8, t, n: 9, seed: 55 }));
      splash(P, t - 15.7, 668, 650, 90, 240, 111, -1);
      if (s > 0) {
        splash(P, s, X - W / 2 - 60, 660, 120, 250, 121, -1); splash(P, s - 0.04, X + W / 2 + 70, 660, 120, 270, 131, 1);
        burst(P, s, X, slot(2) - H, 24, 300, "#dff0ff", 9);
        // water knocked out from under each landing
        for (let k = 0; k < 3; k++) for (const m of [-1, 1]) spray(P, s, X + m * (W / 2), slot(k) - 4, 7, 90, 150, 600 + k * 20 + m, 6);
        P.fill(Z.circle(X, slot(2) - H / 2, 250, 90), { col: [0.4, 0.9, 1.8], add: 1, soft: 100, a1: 0.5 * (1 - ramp(0, 0.6, s)), wob: 0 });
      }
    }, cam);
    // the swing, in front of everything
    F.cels((P) => {
      const [hx, hy, a] = hand;
      if (d >= 15.625 && d < 15.79) {
        const at = (k, r) => { const [x, y, g] = to(COCK, HIT, k); return [x + Math.sin(g) * r, y - Math.cos(g) * r]; };
        for (const [r, wd, col, a1] of [[150, 96, "#27325c", 0.75], [185, 30, "#9fd8ff", 0.9], [95, 22, "#4a5c94", 0.9]]) P.line([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => at(k * (d < 15.7 ? 0.62 : 1), r)), [0, wd * 0.5, wd, wd * 0.6], col, { a1: d < 15.7 ? a1 : a1 * 0.5, wob: 1 });
      }
      if (hy < 780) {
        const arm = Z.limb([[250, 800, 78], [mix(300, hx, 0.45) - 30, mix(760, hy, 0.55) + 30, 58], [hx, hy, 40]]);
        P.fill(arm, { col: Z.HIDE.base, col2: Z.HIDE.deep, grad: [hx, hy, 260, 780], ink: Z.INK, inkW: 4, shade: Z.HIDE.deep, shadeW: 24, rim: Z.RIM, rimW: 8, rimDir: [-0.3, -0.95], tex: 0.45 });
        Z.flipper(P, hx, hy, a, 1.0);
      }
      const p = t - 15.7;
      if (p >= 0 && p < 0.4) { burst(P, p, 735, 586, 20, 330, "#eef6ff", 201); arcs(P, 735, 590, 50 + 220 * outCubic(p * 2.6), 0.34, 13, "#f0f8ff", 1 - p / 0.4, 33); }
      spray(P, t - 15.22, 460, 650, 26, 140, 330, 801, 8); spray(P, p, 700, 630, 34, 200, 360, 841, 9);
    }, cam);
    rain(F, t, 0.5);
    return { ...NIGHT, bars: 0.07, flash: 0.6 * ramp(16.9, 17.0, t), flashC: [0.86, 0.96, 1] };
  }],
  // daylight. The colossus lies in the shallows over the pup's spot, then gives its parts back one by one and is the pup again
  [18.0, (F, T) => {
    const t = T - 1, a = t - 17.0, k = smooth(0.0, 1.25, a), cam = view({ x: mix(600, 640, k), y: mix(440, 360, k), zoom: mix(1.28, 1, k) });
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    const d = twos(t, 24), left = 1 - ramp(17.34, 18.06, d), shrink = smooth(17.45, 18.1, d), s = mix(0.6, 0.36, shrink), x = PUP[0], y = mix(622, PUP[1] + 8, shrink);
    const change = t >= 18.083 && t < 18.167;
    if (a < 1.45) F.cels((P) => {
      if (t < 18.125) {
        // a pool of the island's own water, torn at the edge, draining off faster on some sides than others
        const w = mix(560, 90, shrink) * smooth(0, 0.3, left);
        const pool = (kx, ky, dy) => Array.from({ length: 30 }, (_, i) => { const g = (i / 30) * 6.283, m = (1 + 0.16 * Math.sin(3 * g + 1.3) + 0.1 * Math.sin(7 * g + 0.4) + 0.07 * (hash(i + 5) - 0.5)) * (1 - shrink * 0.85 * Math.max(0, Math.sin(2 * g + 0.7))); return [x + Math.cos(g) * w * kx * m, y + dy + Math.sin(g) * w * ky * m]; });
        if (w > 24) {
          P.fill(pool(1.1, 0.14, 8), { col: "#8fe0ee", a1: 0.55, soft: 12, wob: 6 });
          P.fill(pool(0.94, 0.11, 6), { col: "#2fa6cc", col2: "#6fd0e4", grad: [x, y - w * 0.1, x, y + w * 0.14], a1: 0.9, soft: 4, wob: 8 });
          // its reflection, broken by the ripples, and the sun on the water
          for (let i = 0; i < 16; i++) { const v = i / 15, Y = y + 6 + w * 0.11 * v, X = x + (hash(i + 2) - 0.45) * w * 0.7, L = w * 0.3 * (1 - v * 0.6) * (0.4 + hash(i + 8)); P.line([[X - L, Y], [X + 7 * Math.sin(t * 6 + i), Y + 2], [X + L, Y]], [0, 6 * s * (1 - v * 0.5) + 1, 0], i % 4 ? "#1a5c8c" : "#f4ffff", { a1: 0.85 - 0.4 * v }); }
        }
        // its own shadow on the water
        P.fill(Z.circle(x + 40 * s, y + 14, 470 * s * (0.25 + 0.75 * left), 36 * s + 4, 24), { col: "#0d3f66", a1: 0.6, soft: 14, wob: 0 });
        // it shakes the water off, and each shake leaves it smaller
        P.with(act(t, { x, foot: y, top: y - 640 * s, keys: [[0, 0, 0, 0], [17.08, -0.09, 0.06, -0.03], [17.3, 0.1, -0.02, 0.03], [17.52, -0.08, 0.08, -0.02], [17.76, 0.07, 0.03, 0], [17.98, 0, 0.09, 0]], snap: 4 }), () => morph(P, { x, y, s, k: left, t: d, day: 1, rim: "#f4feff" }));
        if (w > 110) foam(P, { x, y: y + 2, w: w * 0.62, t, n: 12, seed: 63, a: 0.85, day: true });
        if (left > 0.8) foam(P, { x: x - 510 * s, y: y + 6, w: 90 * s, t, n: 5, seed: 71, day: true });
      }
      // the sea it brought falls off it
      for (let i = 0; i < 60; i++) { const h = hash(i), age = a - 0.3 - 0.5 * h; if (age < 0 || age > 0.6) continue; const s0 = mix(0.6, 0.1, inCubic(ramp(0.5, 1.12, 0.3 + 0.5 * h))), X = x + (hash(i + 3) * 2 - 1) * 460 * s0, Y = y - hash(i + 4) * 400 * s0 + 620 * age * age, r = 3 + 4 * hash(i + 6); P.line([[X, Y - r * 3], [X, Y], [X, Y + r]], [0, r * 1.4, 0.5], i % 3 ? "#3aa8e0" : "#ffffff", { a1: 1 - age / 0.6, wob: 0 }); }
      if (change) star(P, PUP[0] - 8, PUP[1] - 28, 56, 44, t < 18.125 ? 1 : 0.6);
      // and lands in a ring round the pup
      const p = t - 18.125;
      if (p >= 0 && p < 0.34) { arcs(P, PUP[0], PUP[1], 30 + 130 * outCubic(p * 3), 0.3, 11, "#ffffff", 1 - p / 0.34, 5); burst(P, p, PUP[0], PUP[1] - 30, 18, 170, "#bfeaff", 71); }
    }, cam);
    const out = 1 - smooth(0.1, 1.3, a);
    return { flash: change ? 0.3 : 0.6 * (1 - smooth(0, 0.3, a)), flashC: [0.86, 0.96, 1], bloom: 0.8 * out, vig: 0.35 * out, grain: 0.025 * out, fringe: 0.01 * out, sat: 1, knee: mix(1.05, 0.8, out) };
  }],
];

export function load(F) {
  F.shader("TC_SKY", SKY); F.shader("TC_SEA", SEA); F.shader("TC_BEAM", BEAM); F.shader("TC_LIT", LIT); F.shader("TC_RAIN", RAIN);
  return F.loadPlates("pr-tensorflow-128930");
}
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 18.9 ? [0, 0] : shake(t, HITS);
  const look = SHOTS[i][1](F, t);
  surge(F, t);
  F.end({ t, ...look });
}
