// tensorflow/tensorflow #128930, a kaiju film. The pup on the ice becomes the Tide Colossus, rises beside the rig, is outranked
// by a bad copy of itself made of padding, and erases it. Then the real boxes re-sort, and the pup is back on its spot.
import * as Z from "../cast/tide-colossus.js";
import { anchors, figure, fins, foam, surfacing } from "../cast/tide-colossus-body.js";
import { ghost } from "../cast/tide-colossus-ghost.js";
import { barge, crate, heli, lightform, rig } from "../cast/tide-colossus-set.js";
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 19.4;
export const fps = 24;
const PUP = [581, 593]; // where the pup rests on the plates, sheet px
const HITS = [[1.55, 9], [2.0, 4], [5.0, 9], [5.62, 16, 0.4], [7.0, 34, 0.34], [8.0, 16, 0.3], [9.45, 6], [13.2, 38, 0.45], [14.0, 18, 0.25], [15.7, 9], [16.25, 14]];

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
  float d0 = max(p.y - hz, 0.), z = 90. / (d0 + 9.); vec2 w = vec2((p.x - 640.) * z, z * 260.);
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
    vec2 r = (p - vec2(uB.x, hz + 150.)) * vec2(1., 3.6); float d = length(r) + 9. * (swell - .5);
    for (int i = 0; i < 4; i++) { float R = (uB.y - float(i) * .34) * 520.; c += vec3(.3, .75, 1.5) * step(1., R) * smoothstep(11., 2., abs(d - R)) * exp(-R / 620.) * 1.5; }
    c += vec3(.05, .22, .62) * exp(-d / 150.) * min(uB.y, 1.) * (.8 + .2 * sin(uT * 9.));
  }
  o = vec4(c * a, a);
}`;
// uB: muzzle x, muzzle y, angle, half width
const BEAM = /* glsl */ `
void main() {
  vec2 p = sheet(), r = p - uB.xy, d = vec2(cos(uB.z), sin(uB.z));
  float al = dot(r, d), ac = dot(r, vec2(-d.y, d.x));
  float w = uB.w * (.3 + .85 * smoothstep(0., 420., al)) * (1. + .07 * sin(al * .045 - uT * 70.));
  float n = fbm(vec2(al * .011 - uT * 13., ac * .024)) - .5, n2 = fbm(vec2(al * .03 - uT * 24., ac * .05 + 9.)) - .5;
  float on = step(0., al), q = abs(ac + n * w * .55) / w;
  float body = on * smoothstep(1.02, .96, q + n2 * .7), core = on * smoothstep(.5, .46, q + n2 * .25);
  float ball = smoothstep(uB.w * .8, uB.w * .72, length(r) + n2 * 50.);
  float cov = max(body, ball);
  vec3 c = mix(vec3(.12, .42, 1.6), vec3(.55, 1.25, 2.3), smoothstep(.9, .55, q + n * .5));
  c = mix(c, vec3(2.6, 2.8, 3.), max(core, smoothstep(uB.w * .55, uB.w * .45, length(r))));
  c = mix(c, vec3(.03, .06, .3), body * step(.8, ridge(vec2(al * .006 - uT * 9., ac * .02))) * smoothstep(.45, .9, q));
  vec3 glow = vec3(.1, .34, 1.) * (on * exp(-abs(ac) / (uB.w * 1.5)) * .75 + exp(-length(r) / (uB.w * 2.)) * .9);
  float arc = on * step(.86, ridge(vec2(al * .012 - uT * 17., ac * .016 + floor(uT * 24.)))) * smoothstep(2.4, 1., q);
  glow += vec3(.7, 1.3, 2.4) * arc;
  o = vec4(c * cov + glow * (1. - cov), cov) * uK;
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
// a column of water thrown up where something huge breaks the surface
function plume(P, age, x, y, w, h, seed = 0) {
  if (age < 0 || age > 1.7) return;
  const up = outCubic(age / 0.45), fall = 1 - inCubic(ramp(0.5, 1.7, age)), H = h * up * fall;
  if (H < 6) return;
  const q = [[x - w, y + 20, 1]];
  for (let i = 0; i <= 8; i++) { const u = i / 8 * 2 - 1, top = H * (1 - 0.62 * u * u) * (0.65 + 0.5 * hash(i + seed)); q.push([x + u * w * 0.82 - 12, y - top * 0.55], [x + u * w * (0.9 + 0.3 * up), y - top, 1]); }
  q.push([x + w, y + 20, 1]);
  P.fill(q, { col: "#c4d8ff", col2: "#2a3c8c", grad: [x, y - H, x, y], hard: 0.55, jag: 26, a1: 0.93, ink: Z.INK, inkW: 2.4, wob: 5, tex: 0.6 });
  spray(P, age, x, y - H * 0.6, 40, w * 1.4, h * 1.5, seed + 5, 9);
}

// the colossus whole, on twos
const giant = (P, t, o) => figure(P, { t: twos(t), foam: 1, ...o });

// ---- the ranked column. Real boxes carry their score in lamps; the two on top are padding
const COLUMN = [{ ghost: true }, { ghost: true }, { lamps: 2 }, { lamps: 4 }, { lamps: 3 }];
function column(P, t, x, base, w, h, lit = 1) {
  barge(P, x, base, w);
  COLUMN.forEach((c, i) => crate(P, x + (c.ghost ? 14 * Math.sin(twos(t, 8) * 9 + i * 3) : 0), base - (4 - i) * h, w, h - 4, { ...c, t, lit, seed: i * 31 }));
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup at rest on the island. Night falls on everything but it; a shape of light climbs out of it, then dives
  [0, (F, t) => {
    const turn = smooth(0.95, 1.4, t), k = smooth(0.95, 1.7, t), cam = view({ x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 150, k), zoom: mix(1, 1.32, k) });
    F.sky("PLATE", { t, tex: F.plate(t), a: "#141c74", aa: 0.98 * turn, b: [PUP[0], PUP[1] - 20, 0, 0], ...cam });
    const grow = outBack(ramp(1.1, 1.5, twos(t, 24))), dive = inCubic(ramp(1.62, 1.8, t));
    F.cels((P) => {
      if (t > 1.0) P.fill(Z.circle(PUP[0], PUP[1] - 18, 40 + 60 * turn, 28 + 40 * turn), { col: [0.35, 0.8, 1.6], add: 1, soft: 55, a1: 0.75 * ramp(1.0, 1.15, t) * (1 - dive), wob: 0 });
      if (t > 1.1) lightform(P, { x: PUP[0], y: PUP[1] + 8, s: mix(0.06, 0.66, grow), squash: dive, a: ramp(1.1, 1.18, t) });
      for (let i = 0; i < 3; i++) { const a = t - 1.55 - 0.08 * i; if (a > 0) { const R = 520 * outCubic(a * 2.2); P.line(Array.from({ length: 25 }, (_, j) => [PUP[0] + R * Math.cos((j / 24) * 6.283), PUP[1] + 0.26 * R * Math.sin((j / 24) * 6.283)]), [7 - i * 2, 7 - i * 2], [0.8, 1.8, 2.6], { a1: 1 - ramp(0, 0.4, a), wob: 0 }); } }
    }, cam);
    const k2 = ramp(1.0, 1.4, t);
    return { bloom: 0.85 * k2, vig: 0.5 * k2, grain: 0.03 * k2, fringe: 0.012 * k2, sat: 1, bars: 0.09 * smooth(1.1, 1.5, t), knee: k2 > 0 ? 0.72 : 1.05 };
  }],
  // sonar: the rig alone on a night sea, pinging. The water beside it starts to swell
  [1.8, (F, t) => {
    const a = t - 1.8, u = smooth(1.8, 3.1, t), cam = view({ x: mix(660, 580, u), y: mix(352, 392, u), zoom: mix(1.02, 1.17, u) }), hz = 400;
    sky(F, t, far(cam, 0.35), { hz, moon: [1050, 108], search: 0.6 });
    sea(F, t, far(cam, 0.35), { hz, glow: 1000, k: 0.8 });
    sea(F, t, cam, { hz, glow: 430, ping: a + 0.12, k: 0.2 });
    F.cels((P) => {
      rig(P, { x: 892, y: 532, s: 0.6, t });
      const h = 118 * smooth(0.45, 1.3, a);
      if (h > 4) {
        const q = [[180, 566, 1], [262, 556 - h * 0.18], [330, 552 - h * 0.66], [428, 548 - h], [530, 552 - h * 0.7], [602, 558 - h * 0.2], [690, 566, 1], [430, 580]];
        P.fill(q, { col: "#1c2c70", col2: "#060a24", grad: [430, 548 - h, 430, 570], hard: 0.55, jag: 14, ink: Z.INK, inkW: 3, rim: Z.RIM, rimW: 7, rimDir: [-0.2, -1], wob: 2, tex: 0.5 });
        for (const k of [0.3, 0.55, 0.8]) P.line([[220 + 90 * k, 562], [430, 556 - h * k], [660 - 90 * k, 562]], [0, 3.4, 0], "#6f94e8", { clip: q, a1: 0.8 });
        foam(P, { x: 430, y: 566, w: 250, t, a: smooth(0.6, 1.1, a), n: 12 });
      }
    }, cam);
    rain(F, t, 0.8);
    return { ...NIGHT, bars: 0.09, fade: 1 - ramp(1.8, 2.05, t) };
  }],
  // the crest cuts the surface, running at the rig
  [3.1, (F, t) => {
    const u = ramp(3.1, 4.3, t), cam = view({ x: mix(590, 690, u), y: 420, zoom: mix(1.2, 1.3, u), roll: -0.075 }), hz = 372;
    sky(F, t, far(cam, 0.3), { hz, moon: [330, 130], roll: cam.roll, search: 0.8 });
    sea(F, t, far(cam, 0.3), { hz, glow: 330, roll: cam.roll });
    const x = mix(350, 640, u * u * 0.35 + u * 0.65);
    F.cels((P) => rig(P, { x: 1090, y: 434, s: 0.4, t }), cam);
    F.cels((P) => {
      // the wake opens behind it
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y0 = 560 + s * (8 + i * 4); P.line([[x + 250 - i * 90, y0], [x - 130 - i * 60, y0 + s * (26 + i * 17)], [x - 520 - i * 40, y0 + s * (66 + i * 31)]], [0, 9 - i, 0], i % 2 ? "#6f8ad8" : "#dbe8ff", { a1: 0.85 - i * 0.12 }); }
      fins(P, { x, y: 562, s: 1.04, rise: outCubic(ramp(3.1, 3.85, twos(t))), t: twos(t) });
      spray(P, t - 3.25, x + 90, 540, 34, 190, 230, 11);
      spray(P, t - 3.75, x - 60, 540, 26, 210, 190, 61);
    }, cam);
    sea(F, t, cam, { hz, front: 578, glow: x, k: 0.5, roll: cam.roll });
    rain(F, t, 0.9);
    return { ...NIGHT, bars: 0.1, zoomBlur: 0.06 * (1 - ramp(3.1, 3.4, t)) };
  }],
  // beside the rig, a hill comes up. It has an eye
  [4.3, (F, t) => {
    const open = outBack(ramp(4.86, 5.1, twos(t))), u = outCubic(ramp(4.3, 5.6, t)), snap = smooth(4.95, 5.12, t);
    const cam = view({ x: mix(640, 720, u), y: mix(372, 428, u), zoom: mix(1.0, 1.14, u) + 0.07 * snap, roll: 0.035 }), hz = 430;
    const rise = 76 * (1 - outCubic(ramp(4.3, 4.85, t)));
    sky(F, t, far(cam, 0.4), { hz, moon: [1070, 100], roll: cam.roll, search: 0.5 });
    sea(F, t, far(cam, 0.4), { hz, glow: 800, roll: cam.roll });
    F.cels((P) => surfacing(P, { x: 800, y: 616 + rise, s: 0.98, open, t: twos(t) }), cam);
    sea(F, t, cam, { hz, front: 622, glow: 800, k: 0.3 + 0.9 * snap, roll: cam.roll });
    F.cels((P) => {
      rig(P, { x: 236, y: 646, s: 0.72, t });
      foam(P, { x: 236, y: 650, w: 170, t, n: 7, seed: 40 });
      heli(P, { x: 1110 - 40 * u, y: 150 + 8 * Math.sin(t * 3), s: 0.66, t, flip: -1, aim: [mix(940, 822, smooth(4.4, 4.9, t)), mix(560, 490, smooth(4.4, 4.9, t))], beam: 0.8 });
      if (t > 4.95) P.fill(Z.circle(825, 481, 190, 52), { col: [0.3, 0.7, 1.6], add: 1, soft: 90, a1: 0.5 * snap * (1 - 0.6 * ramp(5.1, 5.5, t)), wob: 0 });
    }, cam);
    rain(F, t);
    return { ...NIGHT, bars: 0.11 };
  }],
  // the rise, and the roar
  [5.6, (F, t) => {
    const a = t - 5.6, up = outCubic(ramp(5.6, 6.85, twos(t))), roar = smooth(6.86, 7.08, twos(t, 24));
    const cam = view({ x: 640, y: mix(452, 350, smooth(5.6, 6.9, t)), zoom: mix(1.3, 1.0, outCubic(ramp(5.6, 7.0, t))) + 0.05 * roar * (1 - ramp(7.2, 8, t)), roll: mix(-0.04, 0, up) }), hz = 470;
    const body = { x: 700, y: mix(1180, 668, up), s: 0.92, expression: "power", grin: mix(0.55, 1.85, roar), roll: mix(0.03, -0.2, roar), brow: -4 - 2 * roar, open: mix(1, 0.82, roar), eyes: 1.5 + 0.5 * roar, charge: 0.12, power: 0.25 * roar, wet: 1, foam: up };
    sky(F, t, far(cam, 0.3), { hz, moon: [1140, 92], roll: cam.roll, search: 1.2 });
    sea(F, t, far(cam, 0.3), { hz, glow: 700, roll: cam.roll });
    F.cels((P) => {
      plume(P, a - 0.02, 330, 640, 150, 340, 3);
      plume(P, a - 0.16, 1060, 640, 140, 300, 23);
      giant(P, t, body);
    }, cam);
    sea(F, t, cam, { hz, front: 668, glow: 700, k: 0.7, roll: cam.roll });
    F.cels((P) => {
      foam(P, { x: 690, y: 676, w: 520, t, a: up, n: 18, seed: 7 });
      spray(P, a - 0.1, 520, 660, 60, 420, 520, 101, 9);
      spray(P, a - 0.35, 900, 660, 50, 380, 460, 201, 8);
      rig(P, { x: 176, y: 672 + 5 * Math.sin(t * 3.3), s: 0.42, t });
      const m = anchors(body).chest, orbit = (t - 5.6) * 0.5;
      heli(P, { x: 250 + 150 * orbit, y: 150 - 26 * orbit + 6 * Math.sin(t * 4), s: 0.6, t, aim: [m[0] - 60 + 40 * Math.sin(t * 2), m[1] - 40] });
      heli(P, { x: 1190 - 90 * orbit, y: 250 + 12 * Math.sin(t * 3 + 2), s: 0.46, t, flip: -1, aim: [m[0] + 60, m[1] - 100 + 30 * Math.sin(t * 2.6)] });
      if (t > 7.0) { const [mx, my] = anchors(body).mouth, g = t - 7.0; for (let i = 0; i < 3; i++) { const R = 60 + 640 * outCubic((g - i * 0.13) * 1.2); if (g > i * 0.13) P.line(Array.from({ length: 33 }, (_, j) => [mx + R * Math.cos((j / 32) * 6.283), my + R * 0.82 * Math.sin((j / 32) * 6.283)]), [6, 6], "#d8ecff", { a1: 0.7 * (1 - ramp(0.1, 0.7, g - i * 0.13)), wob: 3 }); } }
    }, cam);
    rain(F, t, 1.1);
    if (t > 7.0 && t < 7.8) F.sky("SPEED", { t, a: "#cfe6ff", aa: 0.55 * (1 - ramp(7.4, 7.8, t)), b: [700, 250, 0.6, 0], blend: "over" });
    return { ...NIGHT, bars: 0.07, neg: t >= 7.0 && t < 7.08 ? 1 : 0, flash: t >= 7.08 && t < 7.12 ? 0.75 : 0, flashC: [0.8, 0.92, 1], zoomBlur: t >= 7.12 ? 0.09 * Math.exp(-(t - 7.12) * 8) : 0, zoomAt: [0.55, 0.65] };
  }],
  // the roar, close: the whole frame shakes with it
  [8.0, (F, t) => {
    const u = outCubic(ramp(8.0, 9.1, t)), cam = view({ x: mix(690, 660, u), y: mix(298, 316, u), zoom: mix(1.72, 1.46, u), roll: -0.13 }), d = twos(t);
    sky(F, t, far(cam, 0.35), { hz: 520, moon: [860, 170], roll: cam.roll, search: 1.3 });
    F.cels((P) => Z.bust(P, { t: d, expression: "shout", charge: 0.15, power: 0.4, yaw: 0.34, pitch: -0.08, roll: -0.16 + 0.025 * Math.sin(d * 34), hands: true, wind: 3 }), cam);
    F.cels((P) => { spray(P, t - 7.95, 420, 620, 34, 320, 380, 301, 11); spray(P, t - 8.15, 940, 640, 34, 300, 420, 341, 11); spray(P, t - 8.45, 640, 700, 26, 620, 300, 381, 9); });
    F.sky("SPEED", { t, a: "#e2f0ff", aa: 0.75, b: [690, 300, 0.56, 0], blend: "over" });
    rain(F, t, 1.3);
    return { ...NIGHT, bars: 0.11, zoomBlur: 0.035 + 0.05 * Math.exp(-(t - 8) * 7), zoomAt: [0.52, 0.55], fringe: 0.022 };
  }],
  // the bad copy, ranked above the real one: padding on top of the sky and on top of the column
  [9.1, (F, t) => {
    const lift = smooth(9.35, 10.15, t), cam = view({ x: mix(430, 640, lift), y: mix(520, 356, lift), zoom: mix(1.5, 1.0, lift) }), hz = 452;
    const flick = t < 9.45 ? 0 : t < 9.85 && Math.floor(t * 12) % 3 === 0 ? 0.35 : 1;
    sky(F, t, far(cam, 0.3), { hz, moon: [110, 120], search: 0.5 });
    sea(F, t, far(cam, 0.3), { hz, glow: 380, k: 0.6 });
    F.cels((P) => {
      rig(P, { x: 190, y: 486, s: 0.27, t });
      ghost(P, { t, x: 752, y: 470 - 24 * smooth(9.45, 10.6, t), s: 0.74, alpha: flick * 1.25 });
      giant(P, t, { x: 418, y: 648, s: 0.56, expression: "calm", open: 0.95, look: [3, -4], roll: -0.12, charge: 0 });
    }, cam);
    sea(F, t, cam, { hz, front: 648, glow: 400, k: 0.4 });
    F.cels((P) => { foam(P, { x: 420, y: 652, w: 310, t, n: 11, seed: 3 }); column(P, t, 1092, 650, 176, 72, 0.6); foam(P, { x: 1096, y: 694, w: 160, t, n: 7, seed: 90 }); }, cam);
    rain(F, t, 0.7);
    return { ...NIGHT, bars: 0.07, fringe: t >= 9.45 && t < 9.62 ? 0.07 : 0.014, sat: 1.05 };
  }],
  // it charges: blade after blade, tail to neck
  [10.6, (F, t) => {
    const d = twos(t, 24), charge = clamp((d - 10.78) / 1.22), power = smooth(11.55, 12.15, d);
    const body = { x: 640, y: 676, s: 1.0, expression: "power", grin: mix(0.1, 0.7, smooth(11.9, 12.2, d)), charge, power, roll: 0.05 * (1 - smooth(11.7, 12.2, d)), foam: 1 };
    const an = anchors(body), path = an.crest, k = smooth(10.7, 12.05, t) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(k));
    const px = mix(path[i][0], path[i + 1][0], k - i), py = mix(path[i][1], path[i + 1][1], k - i), out = smooth(11.85, 12.3, t);
    const cam = view({ x: mix(px + 90, an.mouth[0] - 40, out), y: mix(py + 40, an.mouth[1] + 20, out), zoom: mix(1.9, 1.55, out), roll: mix(-0.11, -0.02, smooth(10.6, 12.3, t)) }), hz = 540;
    sky(F, t, far(cam, 0.25), { hz, moon: [120, 110], roll: cam.roll, m: 0.45, search: 0.2 });
    sea(F, t, far(cam, 0.25), { hz, glow: px, k: 0.5 + 1.2 * charge, roll: cam.roll });
    F.cels((P) => giant(P, t, body), cam);
    sea(F, t, cam, { hz: 560, front: 680, glow: px, k: 0.6 + charge, roll: cam.roll });
    F.cels((P) => {
      // each blade that wakes throws a flare and a ring
      path.forEach(([x, y], j) => { const age = t - (10.78 + (1.22 * j) / 10); if (age < 0 || age > 0.35) return; const R = 24 + 150 * outCubic(age * 3); P.fill(Z.circle(x, y, R * 0.55), { col: [0.6, 1.3, 2.4], add: 1, soft: R * 0.6, a1: 0.7 * (1 - age / 0.35), wob: 0 }); P.line([[x - R * 1.5, y], [x, y], [x + R * 1.5, y]], [0, 7 * (1 - age / 0.35), 0], [1.6, 2.2, 2.8], { wob: 0 }); P.line([[x, y - R], [x, y], [x, y + R]], [0, 4 * (1 - age / 0.35), 0], [1.6, 2.2, 2.8], { wob: 0 }); });
      for (let j = 0; j < 90; j++) { const f = (hash(j) + t * (0.3 + 0.5 * hash(j + 1))) % 1, X = 80 + 900 * hash(j + 2), Y = 700 - 520 * f * charge; if (hash(j + 3) < charge) P.fill(Z.circle(X, Y, 2 + 3 * hash(j + 4), 5 + 7 * hash(j + 4), 6), { col: [0.9, 1.8, 2.6], a1: 1 - f, wob: 0 }); }
    }, cam);
    return { bloom: 1.05 + 0.3 * charge, tint: [0.92, 0.97, 1.08], vig: 0.62, bars: 0.11 };
  }],
  // the held beat. Nothing moves but the eyes
  [12.3, (F, t) => {
    const u = ramp(12.3, 13.2, t), cam = view({ x: 662, y: 208, zoom: mix(3.35, 3.55, u), roll: 0.05 }), flare = smooth(12.95, 13.12, t);
    sky(F, t, { x: cam.x, y: cam.y, zoom: 1.4 }, { hz: 560, m: 0.2, search: 0 });
    F.cels((P) => Z.bust(P, { t: 0.4, expression: "power", grin: 0.02, charge: 1, power: 1, yaw: 0.26, open: 0.55 + 0.45 * flare, eyes: 0.9 + 1.6 * flare, brow: -5 - 2 * flare }), cam);
    return { bloom: 0.9 + flare * 0.9, sat: 0.8 + 0.3 * flare, tint: [0.9, 0.95, 1.08], vig: 0.66, bars: 0.14, grain: 0.04 };
  }],
  // the beam: its own shot between two clean cuts. It sweeps sky to sea and takes the copy with it
  [13.2, (F, t) => {
    const a = t - 13.2, sweep = smooth(13.36, 14.55, t), d = twos(t);
    const body = { x: 344, y: 668, s: 0.66, expression: "shout", charge: 1, power: 1, yaw: 0.4, roll: mix(-0.24, 0.02, smooth(13.36, 14.55, d)), eyes: 2.4, wind: 3, foam: 1 };
    const [mx, my] = anchors(body).mouth, gx = 978, gy = 372, aim = Math.atan2(gy - my, gx - mx), ang = aim + mix(-0.55, 0.62, sweep);
    const cam = view({ x: mix(600, 660, outCubic(a / 1.6)), y: 356, zoom: mix(1.1, 1.0, outCubic(a / 1.2)), roll: -0.04 }), hz = 470;
    const low = Math.sin(ang), hit = low > 0.12 ? mx + ((600 - my) / low) * Math.cos(ang) : 0, fade = 1 - ramp(14.62, 14.8, t);
    sky(F, t, far(cam, 0.3), { hz, moon: [120, 110], roll: cam.roll, search: 0.4 });
    sea(F, t, far(cam, 0.3), { hz, glow: hit || mx + 260, k: 1.6, roll: cam.roll });
    F.cels((P) => {
      rig(P, { x: 1150, y: 500, s: 0.3, t });
      ghost(P, { t, x: 968, y: 544, s: 0.6, erase: ramp(13.66, 14.42, t), alpha: 1.3 });
      giant(P, t, body);
    }, cam);
    sea(F, t, cam, { hz, front: 668, glow: mx, k: 1.4, roll: cam.roll });
    F.cels((P) => { foam(P, { x: 350, y: 672, w: 380, t, n: 14, seed: 5 }); if (hit && hit < 1300) { plume(P, t - 13.95, hit - 40, 610, 90, 260, 77); spray(P, t - 13.95, hit, 600, 50, 260, 420, 401, 9); } }, cam);
    F.sky("TC_BEAM", { t, b: [mx, my, ang, 74 * outBack(ramp(13.2, 13.34, t)) * (0.4 + 0.6 * fade)], k: fade, blend: "over", ...cam });
    F.cels((P) => { // the copy comes apart in flying boxes
      for (let i = 0; i < 80; i++) { const t0 = 13.7 + 0.7 * hash(i + 4), age = t - t0; if (age < 0 || age > 0.8) continue; const X = 680 + 640 * ((t0 - 13.7) / 0.7) + 480 * age * (0.4 + hash(i + 6)), Y = 200 + 330 * hash(i + 8) - 320 * age * (hash(i + 9) - 0.2), r = 16 * (1 - age / 0.8); P.fill([[X, Y, 1], [X + r, Y, 1], [X + r, Y + r, 1], [X, Y + r, 1]], { col: i % 3 ? "#d27cff" : [2.4, 2.2, 2.6], ink: "#f0d8ff", inkW: 1.5, wob: 0 }); }
    }, cam);
    rain(F, t, 0.8);
    return { ...NIGHT, bloom: 1.15, bars: 0.07, neg: t >= 13.2 && t < 13.28 ? 1 : 0, flash: t >= 13.28 && t < 13.33 ? 0.85 : 0, flashC: [0.86, 0.96, 1], zoomBlur: 0.1 * Math.exp(-a * 6) * (t >= 13.33 ? 1 : 0), fringe: 0.02 };
  }],
  // the proof: the padding is gone, the real boxes stand in front, and the column re-sorts itself by score
  [14.8, (F, t) => {
    const u = outCubic(ramp(14.8, 17.0, t)), cam = view({ x: mix(650, 668, u), y: mix(372, 362, u), zoom: mix(1.0, 1.06, u) }), hz = 420;
    const H = 122, base = 652, X = 892, W = 300, slot = (k) => base - k * H;
    sky(F, t, far(cam, 0.35), { hz, moon: [1180, 90], search: 0.5 });
    sea(F, t, far(cam, 0.35), { hz, glow: 560, k: 0.9 });
    F.cels((P) => {
      rig(P, { x: 618, y: 452, s: 0.22, t });
      P.with((x, y) => [330 + (x - 640) * 0.78, 724 + (y - 760) * 0.8, 0.8], () => Z.bust(P, { t: twos(t), expression: "calm", open: mix(0.62, 0.92, smooth(16.1, 16.5, t)), grin: 0.06 + 0.32 * smooth(16.35, 16.7, t), brow: 0, yaw: 0.42, pitch: 0.12, look: [5, 4], charge: 1 - 0.85 * u, power: 1 - u, eyes: 1.1 }));
    }, cam);
    sea(F, t, cam, { hz: 520, front: 668, glow: X, k: 0.8 });
    // real boxes: [lamps, level before the padding went, level while it stands, level after sorting], level 0 = bottom
    const fall = inCubic(ramp(15.05, 15.45, t)), move = smooth(15.72, 16.25, t), lit = 0.55 + 0.45 * smooth(16.25, 16.5, t);
    F.cels((P) => {
      barge(P, X, base, W);
      // the last of the padding lifts off the top of the column
      [4, 3].forEach((k, i) => { const e = ramp(14.95 + 0.16 * i, 15.4 + 0.16 * i, t); if (e < 1) crate(P, X, slot(k), W, H - 6, { ghost: true, erase: e, t, seed: k * 17 }); });
      [[3, 0, 1], [4, 1, 2], [2, 2, 0]].forEach(([lamps, from, to]) => {
        // the three stand above the gap left by two padding boxes that were under them in rank, then drop into it
        const before = from + 0.34 * (1 - fall), bounce = 16 * Math.sin(ramp(15.45, 15.7, t) * 3.14);
        const side = lamps === 4 ? 1 : lamps === 2 ? -1 : 0, arc = Math.sin(move * 3.14);
        crate(P, X + side * arc * (W * 0.72), slot(before + (to - from) * move) - bounce - (lamps === 4 ? 40 * arc : 0), W, H - 6, { lamps, t, lit: lamps === 4 ? lit + 0.5 * smooth(16.25, 16.4, t) : lit });
      });
      foam(P, { x: X, y: base + 44, w: W * 0.72, t, n: 9, seed: 55 });
      const s = t - 16.25;
      if (s > 0) { burst(P, s, X, slot(2) - H / 2, 24, 300, "#dff0ff", 9); P.fill(Z.circle(X, slot(2) - H / 2, 240, 90), { col: [0.4, 0.9, 1.8], add: 1, soft: 90, a1: 0.5 * (1 - ramp(0, 0.6, s)), wob: 0 }); }
      // embers of static still in the air
      for (let i = 0; i < 40; i++) { const f = (hash(i) + t * 0.22) % 1, x = 560 + 700 * hash(i + 2) + 20 * Math.sin(t + i), y = 620 - 560 * f, r = 3 + 5 * hash(i + 5); if (t < 16.4) P.fill([[x, y, 1], [x + r, y, 1], [x + r, y + r, 1], [x, y + r, 1]], { col: "#d27cff", a1: 0.7 * (1 - f) * (1 - ramp(15.2, 16.4, t)), wob: 0 }); }
    }, cam);
    rain(F, t, 0.5);
    return { ...NIGHT, bars: 0.07, flash: 0.6 * ramp(16.9, 17.0, t), flashC: [0.86, 0.96, 1] };
  }],
  // daylight. The colossus stands over the pup's spot, turns to light and folds back into the pup; then the world is the world
  [17.0, (F, t) => {
    const a = t - 17.0, k = smooth(0.0, 1.25, a), cam = view({ x: mix(600, 640, k), y: mix(440, 360, k), zoom: mix(1.28, 1, k) });
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    const d = twos(t, 12), shrink = inCubic(ramp(17.5, 18.12, d)), s = mix(0.6, 0.075, shrink), x = PUP[0], y = mix(628, PUP[1] + 6, shrink), turned = smooth(17.34, 17.52, t), gone = smooth(18.02, 18.16, t);
    if (a < 1.45) F.cels((P) => {
      P.fill(Z.circle(x, y - 6, 320 * s, 34 * s), { col: "#1c5a7a", a1: 0.35 * (1 - turned), soft: 20 * s, wob: 0 });
      if (turned < 1) figure(P, { t: d, x, y, s, expression: "calm", open: 0.7 * (1 - smooth(17.2, 17.4, d)) + 0.05, grin: 0.35, charge: 0 });
      if (turned > 0 && gone < 1) { P.fill(Z.circle(x, y - 300 * s, 440 * s + 50, 330 * s + 36), { col: [0.4, 0.9, 1.7], add: 1, soft: 120 * s + 30, a1: 0.45 * turned * (1 - gone), wob: 0 }); lightform(P, { x, y, s, a: turned * (1 - gone), eyes: 0 }); }
      // the sea it brought falls off it
      for (let i = 0; i < 60; i++) { const h = hash(i), age = a - 0.3 - 0.5 * h; if (age < 0 || age > 0.6) continue; const s0 = mix(0.6, 0.1, inCubic(ramp(0.5, 1.12, 0.3 + 0.5 * h))), X = x + (hash(i + 3) * 2 - 1) * 460 * s0, Y = y - hash(i + 4) * 400 * s0 + 620 * age * age, r = 3 + 4 * hash(i + 6); P.line([[X, Y - r * 3], [X, Y], [X, Y + r]], [0, r * 1.4, 0.5], i % 3 ? "#3aa8e0" : "#ffffff", { a1: 1 - age / 0.6, wob: 0 }); }
      // and lands in a ring round the pup
      const p = t - 18.1;
      if (p > 0 && p < 0.34) { const R = 30 + 130 * outCubic(p * 3); P.line(Array.from({ length: 25 }, (_, j) => [PUP[0] + R * Math.cos((j / 24) * 6.283), PUP[1] + 0.3 * R * Math.sin((j / 24) * 6.283)]), [5, 5], "#ffffff", { a1: 1 - p / 0.34, wob: 0 }); burst(P, p, PUP[0], PUP[1] - 30, 18, 170, "#bfeaff", 71); }
    }, cam);
    const out = 1 - smooth(0.1, 1.3, a);
    return { flash: 0.6 * (1 - smooth(0, 0.3, a)), flashC: [0.86, 0.96, 1], bloom: 0.8 * out, vig: 0.35 * out, grain: 0.025 * out, fringe: 0.01 * out, sat: 1, knee: mix(1.05, 0.8, out) };
  }],
];

export function load(F) {
  F.shader("TC_SKY", SKY); F.shader("TC_SEA", SEA); F.shader("TC_BEAM", BEAM); F.shader("TC_RAIN", RAIN);
  return F.loadPlates("pr-tensorflow-128930");
}
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 17.9 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
