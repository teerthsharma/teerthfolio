// MIRAGE, the folder of rooms. The island is a sheet of paper: it folds, turns over, and the pup is on the other side. The attacker
// cuts the white hall in two and has cut a painted screen; the fan opens on the room that was there; the stack's hidden gap folds
// out, 144 down to 112; the picture creases shut with him inside it.
import * as M from "../cast/mirage.js";
import * as Foe from "../cast/mirage-foe.js";
import { flakes, oddRoom, room, stack } from "../cast/mirage-room.js";
import { below, change, inverted, overhead, paperDoll, parcel, petals, platePup, pupWakes, snap, STAGES } from "../cast/mirage-sets.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, slash, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

export const dur = 17.5;
export const fps = 24;
const PUP = [637, 590]; // the pup in the plates
const HOME = 16.7;
const BURSTS = [9.45, 9.7, 9.95]; // the rooms slam open with her fan
const HITS = [[2.12, 10], [6.72, 34, 0.22], [8.55, 9], [9.46, 10], [9.71, 14], [9.96, 20], [12.25, 18, 0.14], [12.62, 30, 0.2], [14.3, 26, 0.18], [14.46, 30, 0.14]];
const VM = "#e83b1c";

// ---- the paper: full-frame passes -------------------------------------------------------------------------------------------------
const FRAME = `
vec2 px() { return vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720); }
vec2 st(vec2 p) { return vec2(p.x / 1280., 1. - p.y / 720.); }
bool inside(vec2 p) { return p.x >= 0. && p.x <= 1280. && p.y >= 0. && p.y <= 720.; }
`;

// the white hall without edges: black sky, polished floor. uB: horizon, its tilt
const HALL = `
void main() {
  vec2 p = sheet(); float y = p.y - uB.x - (p.x - 640.) * uB.y;
  vec3 sky = vec3(.008, .007, .012) + vec3(.09, .09, .11) * smoothstep(-210., 0., y) * (.6 + .4 * fbm(p * vec2(.004, .03)));
  sky += .02 * fbm(p * .3) + vec3(.7, .7, .74) * exp(min(y, 0.) / 13.);
  float z = 120. / (max(y, 0.) + 5.), x = (p.x - 640.) * z;
  float line = (smoothstep(.035, 0., abs(fract(x / 62.) - .5) - .47) + smoothstep(.06, 0., abs(fract(z * 2.2) - .5) - .45)) * smoothstep(110., 260., y);
  vec3 fl = mix(vec3(1.12, 1.1, 1.09), vec3(.47, .46, .54), pow(smoothstep(4., 260., y), .65)) - .11 * line;
  fl *= .95 + .1 * fbm(p * vec2(.012, .11));
  o = vec4(mix(sky, fl, smoothstep(-1., 1., y)), 1);
}`;

const COPY = `#version 300 es
precision highp float; uniform sampler2D uTex; in vec2 vUv; out vec4 o; void main() { o = texture(uTex, vUv); }`;

// the island as one sheet. uB: fold of the sides 0..1, turn 0..pi, half width of the standing strip, plate zoom. uTex the back face
const CARD = FRAME + `
uniform sampler2D uTex, uPlate;
void main() {
  vec2 p = px(); float k = uB.x, th = uB.y, hw = uB.z, cx = ${PUP[0]}.; float c = cos(th), w = hw * abs(c);
  float d = p.x - cx, s = sign(d), ad = abs(d);
  if (th > 0.) w = max(w, 14.); // edge-on stays a clean sliver, not a gap
  float tall = 1. + .16 * sin(th) * s * min(ad / max(w, 1.), 1.);
  float y = 360. + (p.y - 360.) * tall;
  vec3 col; float a = 1.;
  if (ad < w) {
    vec2 q = vec2(cx + d / max(abs(c), .02), y);
    if (c > 0.) { q.y += uK * 9. * smoothstep(62., 16., length((q - vec2(641, 612)) * vec2(1, 1.2))); vec2 r = (q - vec2(${PUP[0]}., ${PUP[1]}.)) / uB.w + vec2(${PUP[0]}., ${PUP[1]}.); col = texture(uPlate, st(clamp(r, vec2(0), vec2(1280, 720)))).rgb; }
    else { if (!inside(q)) a = 0.; col = texture(uTex, st(q)).rgb; }
    col *= 1. - (c > 0. ? .3 : .5) * sin(th) * (.4 + .6 * ad / max(w, 1.));
    if (y < 0. || y > 720.) a = 0.;
  } else {
    float e = (1. - k) * 1100.;
    if (th > 0. || ad > w + e || k >= .999) { o = vec4(0); return; }
    float src = hw + (ad - w) / max(1. - k, .001);
    float n = (src - hw) / 130., face = mod(floor(n), 2.), tri = abs(fract(n * .5) * 2. - 1.);
    float yy = 360. + (p.y - 360.) * (1. + .42 * k * (tri - .25));
    vec2 q = vec2(cx + s * src, yy);
    if (!inside(q)) { o = vec4(0); return; }
    vec2 r = (q - vec2(${PUP[0]}., ${PUP[1]}.)) / uB.w + vec2(${PUP[0]}., ${PUP[1]}.);
    col = texture(uPlate, st(r)).rgb * (1. - k * (face > .5 ? .62 : .08)) + k * .12 * (1. - face);
    float crease = smoothstep(.04, 0., abs(fract(n + .5) - .5)); col = mix(col, vec3(1), crease * k);
  }
  float edge = smoothstep(7., 4., abs(ad - w)) * smoothstep(0., .3, max(k, th)) * step(w, 690.);
  col = mix(col, uA.rgb, edge); a = max(a, edge);
  o = vec4(col * a, a);
}`;

// the framed screen, cut. uB: the upper half's slide px, its tip onto the floor 0..1, the lower half's fall 0..1. uTex its painting
const CUT = FRAME + `
uniform sampler2D uTex;
const vec2 c0 = vec2(640, 360), dir = vec2(.913, -.408), n = vec2(.408, .913);
const float X0 = 386., X1 = 894., Y0 = 62., Y1 = 668.;
void main() {
  vec2 p = px();
  for (float side = -1.; side < 2.; side += 2.) { // the lower half first, the upper over it
    float up = step(side, 0.);
    float flat_ = up > .5 ? uB.y : uB.z, sq = mix(1., .07, flat_), floorY = up > .5 ? 686. : Y1 + 20.;
    vec2 q = vec2(640. + (p.x - 640.) / (1. + .16 * flat_), floorY + (p.y - floorY) / sq);
    if (up > .5) { // slides down the cut and leans away
      float s = uB.x, a = -.34 * smoothstep(20., 190., s); vec2 pivot = vec2(X0, 473.), at = pivot - dir * s * vec2(1, .8);
      vec2 d = q - at; q = pivot + mat2(cos(a), -sin(a), sin(a), cos(a)) * d;
    }
    float torn = 7. * (noise(vec2(dot(q, dir) * .09, 3.)) - .5) + 16. * (noise(vec2(dot(q, dir) * .018, 9.)) - .5);
    float h = dot(q - c0, n) * side + torn;
    float foot = up < .5 ? step(min(abs(q.x - X0 - 40.), abs(q.x - X1 + 40.)), 22.) * step(Y1, q.y) * step(q.y, Y1 + 30.) : 0.;
    bool in_ = q.x > X0 && q.x < X1 && q.y > Y0 && q.y < Y1;
    if (h < 0. || !(in_ || foot > .5)) continue;
    vec3 col = texture(uTex, st(q)).rgb * (.95 + .1 * fbm(q * vec2(.05, .11)));
    float e = min(min(q.x - X0, X1 - q.x), min(q.y - Y0, Y1 - q.y));
    float bar = max(step(e, 24.), foot);
    col = mix(col, vec3(.035, .028, .045), bar);
    col = mix(col, vec3(.8, .79, .83), smoothstep(2.6, .6, abs(e - 7.)) + smoothstep(2.6, .6, abs(e - 25.)));
    col = mix(col, vec3(.98, .97, .95), step(h, 12.));
    col = mix(col, uA.rgb, step(h, 6.) * step(2., h));
    col *= mix(1., .62, flat_);
    o = vec4(col, 1); return;
  }
  o = vec4(0);
}`;
// the whole picture creasing shut like a folded sheet. uB: closed 0..1, crease lines 0..1
const LEAVES = FRAME + `
uniform sampler2D uTex;
vec2 nrm(vec2 a, vec2 b) { vec2 d = normalize(b - a); return vec2(-d.y, d.x); }
float ln(vec2 p, vec2 a, vec2 b) { return dot(p - a, nrm(a, b)); }
float band(float d) { return sign(d) * smoothstep(54., 0., abs(d)); }
float hair(float d) { return smoothstep(2.2, .6, abs(d - 1.4)) - smoothstep(2.4, .8, abs(d + 1.6)); }
void main() {
  vec2 p = px(); float k = uB.x, cr = uB.y;
  float side = p.x < 640. ? -1. : 1.; float x = side < 0. ? p.x : 1280. - p.x;
  float edge = 640. * k + (p.y - 360.) * .2 * sin(3.14159 * min(k, 1.));
  bool leaf = k <= 0. || x < edge || k >= 1.;
  if (!leaf) { float sh = smoothstep(46., 0., x - edge) * .45 * step(.001, k); o = vec4(0, 0, 0, sh); return; }
  float u = k <= 0. ? x : x / max(edge, 1.) * 640.;
  float depth = k * clamp(u / 640., 0., 1.);
  float y = 360. + (p.y - 360.) * (1. + .55 * depth);
  vec2 q = vec2(side < 0. ? u : 1280. - u, y);
  vec2 A0 = vec2(0, 300), A1 = vec2(470, 720), B0 = vec2(1280, 250), B1 = vec2(800, 720), C0 = vec2(470, 0), C1 = vec2(560, 720), D0 = vec2(0, 96), D1 = vec2(1280, 176);
  float a = ln(q, A0, A1), b = ln(q, B0, B1), c = ln(q, C0, C1), d = ln(q, D0, D1);
  // no fold runs through a face
  float free = min(smoothstep(105., 170., length(q - vec2(250, 266))), smoothstep(105., 170., length(q - vec2(950, 340))));
  float f = cr * free;
  // each side of a fold is shifted its own way, so every line that crosses it breaks
  vec2 shift = nrm(A0, A1) * sign(a) + nrm(B0, B1) * sign(b) + nrm(C0, C1) * sign(c) + nrm(D0, D1) * sign(d);
  vec2 s = q + 9. * f * shift;
  vec3 col = inside(q) ? texture(uTex, st(clamp(s, vec2(1), vec2(1279, 719)))).rgb : vec3(.01);
  if (inside(q) && cr > 0.) {
    float odd = mod(step(0., a) + step(0., b) + step(0., c) + step(0., d), 2.);
    col *= 1. + f * (odd > .5 ? -.14 : .08);
    float l = band(a) - band(b) + band(c) + band(d);
    col = mix(col, l > 0. ? vec3(1) : vec3(0), f * min(abs(l), 1.) * .12);
    col += f * .32 * (hair(a) + hair(b) + hair(c) + hair(d));
    col = mix(col, col * (.82 + .34 * fbm(q * .22)) + .055, cr); // the picture was a printed sheet all along
  }
  col *= 1. - k * (side < 0. ? .1 : .5) - .3 * depth * k;
  if (k > .001 && k < 1.) { col = mix(col, vec3(1), smoothstep(8., 5., edge - x)); col = mix(col, uA.rgb, smoothstep(5., 3., edge - x)); }
  if (k >= 1.) { float m = abs(p.x - 640.); col = mix(col, uA.rgb, smoothstep(6., 2., m)); col = mix(col, vec3(1), smoothstep(2., 0., m)); }
  o = vec4(col, 1);
}`;

// a standing panel with her in it. uB: centre x, mirrored -1 or 1. uTex her bust, drawn at 0.85 about (800, 400)
const PANEL = FRAME + `
uniform sampler2D uTex;
void main() {
  vec2 p = px(), d = p - vec2(uB.x, 372); float m = uB.y, hw = 190.;
  float hh = mix(300., 252., clamp((d.x * m + hw) / (2. * hw), 0., 1.)); // the outer edge stands nearer
  float e = min(hw - abs(d.x), hh - abs(d.y));
  if (e < -16.) { o = vec4(0); return; }
  if (e < 0.) { float a = .4 * (1. + e / 16.); o = vec4(0, 0, 0, a); return; }
  vec2 l = vec2(840. + d.x * m / .7, 375. + d.y / .72);
  vec3 col = texture(uTex, st((l - vec2(800, 400)) * .85 + vec2(640, 360))).rgb;
  col = mix(col, uA.rgb, step(e, 15.)); col = mix(col, vec3(.035, .028, .045), step(e, 10.));
  o = vec4(col, 1);
}`;

// inside the fold: warm white paper, the room printed faint on both walls, deep ink in the valley. uTex the room's picture
const INSIDE = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(); vec2 d = p - vec2(640, 300);
  float x = abs(d.x), depth = x / 640.;
  vec2 q = vec2(640. - x * .95, clamp(360. + d.y / (.62 + .6 * depth), 0., 720.));
  float lum = dot(texture(uTex, vec2(q.x / 1280., 1. - q.y / 720.)).rgb, vec3(.3, .59, .11));
  vec3 col = vec3(.5, .48, .5) * (.9 + .1 * smoothstep(.0, .75, lum));
  col *= d.x > 0. ? .8 : 1.;
  col *= .86 + .14 * fbm(p * .045) + .13 * fbm(p * .4);
  col += .09 * smoothstep(.68, .86, fbm(p * vec2(.07, .42) + 7.)) - .07 * smoothstep(.7, .88, fbm(p * vec2(.4, .08) + 31.));
  float slot = x + 10. * (fbm(p * .02) - .5);
  col = mix(col, vec3(.035, .028, .055), step(slot, 214.));
  col = mix(col, vec3(.96, .94, .91) * (.9 + .1 * fbm(p * .3)), step(slot, 190.));
  o = vec4(col, 1);
}`;

const DARK = `
void main() { // black lacquer behind everything, a pale bloom where the light stands
  vec2 p = sheet(); float r = length((p - uB.xy) * vec2(1., 1.5));
  vec3 col = vec3(.008, .007, .012) + uA.rgb * uK * smoothstep(620., 40., r);
  col += .02 * fbm(p * vec2(.5, .08)) + .015 * smoothstep(.02, 0., abs(fract((p.x + p.y * .6) / 380.) - .5));
  o = vec4(col, 1);
}`;

export async function load(F) {
  await F.loadPlates("pr-xnnpack-10801");
  F.shader("HALL", HALL); F.shader("CARD", CARD); F.shader("CUT", CUT); F.shader("LEAVES", LEAVES); F.shader("INSIDE", INSIDE); F.shader("DARK", DARK); F.shader("PANEL", PANEL);
  F.air.COPY = F.g.pass(COPY);
  F.hold = F.g.target(F.paint.w, F.paint.h);
  F.pup = F.g.target(F.paint.w, F.paint.h);
  F.pup2 = F.g.target(F.paint.w, F.paint.h);
}
const keep = (F) => F.g.draw(F.air.COPY, F.hold, { uTex: F.paint });

// ---- shared pieces ----------------------------------------------------------------------------------------------------------------
const hall = (F, t, horizon, cam = {}, tilt = 0) => F.sky("HALL", { t, a: "#000000", b: [horizon, tilt, 0, 0], ...cam });
const dark = (F, t, at, k, cam = {}) => F.sky("DARK", { t, a: "#6a6872", b: [...at, 0, 0], k, ...cam });
const box = (P, x, y, w, h, o) => P.fill([[x - w, y - h, 1], [x + w, y - h, 1], [x + w, y, 1], [x - w, y, 1]], { wob: 0.3, step: 60, ...o });

// screens standing far out, paler with distance and doubled in the polished floor, so the hall has a size
function farScreens(P, horizon, t) {
  for (const [x, dy, s, haze, kind] of [[782, 7, 0.1, 0.62, 2], [384, 17, 0.19, 0.45, 1], [935, 34, 0.31, 0.22, 0]]) {
    const y = horizon + dy, foot = y + 22 * s;
    for (let i = 0; i < 2; i++) {
      const a = x + (i - 1) * 150 * s, b = a + 150 * s, ya = y + (i % 2 ? 22 : -6) * s, yb = y + (i % 2 ? -6 : 22) * s;
      P.fill([[a, ya, 1], [b, yb, 1], [b, 2 * foot - yb + 190 * s, 1], [a, 2 * foot - ya + 190 * s, 1]], { col: "#3c3947", a1: 0.2 * (1 - haze * 0.6), soft: 9 * s, wob: 0 });
    }
    byobu(P, x, y, s, haze, kind);
  }
  for (let i = 0; i < 18; i++) { const x = hash(i + 90) * 1280, y = 40 + hash(i + 140) * (horizon - 90), r = 1.5 + 3 * hash(i + 160) ** 3, dy = 5 * Math.sin(t * 0.8 + i); P.fill([[x - r, y + dy], [x, y - r * 1.4 + dy], [x + r, y + dy], [x, y + r * 1.4 + dy]], { col: "#c9c6d2", a1: 0.35 + 0.4 * hash(i), wob: 0 }); }
}
// folding screens standing on the floor; haze 0..1 fades one into the far light
// kind 0: a brush ridge on four leaves; 1: bamboo on two; 2: one great brush circle and its seal on three
function byobu(P, x, y, s, haze = 0, kind = 0) {
  const c = (col) => mixc(col, "#d9d7de", haze), n = [4, 2, 3][kind], wl = [92, 118, 104][kind];
  P.fill([[x - 190 * s, y + 6 * s], [x + 190 * s, y - 4 * s], [x + 310 * s, y + 36 * s], [x - 40 * s, y + 46 * s]], { col: c("#15121c"), a1: 0.28, soft: 12 * s, wob: 0 });
  for (let i = 0; i < n; i++) {
    const a = x + (i - n / 2) * wl * s, b = a + wl * s, ya = y + (i % 2 ? 22 : -6) * s, yb = y + (i % 2 ? -6 : 22) * s, tall = [330, 380, 290][kind] * s;
    const leaf = [[a, ya - tall, 1], [b, yb - tall, 1], [b, yb, 1], [a, ya, 1]];
    P.fill(leaf, { col: c(i % 2 ? "#8f8b99" : "#eeecf1"), col2: c(i % 2 ? "#4c4857" : "#a9a5b3"), grad: [a, ya - tall, b, yb], hard: 0.6, jag: 8 * s, ink: c("#08070b"), inkW: 6 * Math.max(0.4, s), tex: 0.25, wob: 0.3 });
    const at = (u, v) => [a + (b - a) * u, ya + (yb - ya) * u - tall * v];
    const brush = (q, w) => P.line(q.map(([u, v]) => at(u, v)), w.map((v) => v * s), c("#0d0b13"), { clip: leaf, wob: 0.8 * Math.min(1, s * 2) });
    if (kind === 0) {
      const h = (u) => 0.16 + 0.34 * Math.abs(Math.sin(u * 2.3 + 0.7)) * (1 - 0.5 * u);
      brush([[0, h(i / 4)], [0.5, h((i + 0.5) / 4) + 0.07], [1, h((i + 1) / 4)]], [10, 16, 10]);
      brush([[0, h(i / 4) - 0.09], [0.6, h((i + 0.6) / 4) - 0.06], [1, h((i + 1) / 4) - 0.1]], [2, 7, 2]);
    } else if (kind === 1) {
      for (const [u, top, lean] of i ? [[0.62, 0.9, 0.1]] : [[0.3, 0.84, -0.08], [0.68, 0.62, 0.06]]) {
        brush([[u, 0.02], [u + lean * 0.4, top * 0.5], [u + lean, top]], [15, 13, 8]);
        for (let k = 1; k < 4; k++) {
          const v = top * k / 4, U = u + lean * k / 4, d = k % 2 ? 1 : -1;
          brush([[U - 0.09, v], [U + 0.09, v + 0.008]], [5, 5]);
          brush([[U, v + 0.05], [U + d * 0.22, v + 0.13], [U + d * 0.4, v + 0.1]], [2, 14, 0]);
        }
      }
    } else {
      const R = 112 * s, ring = Array.from({ length: 15 }, (_, k) => { const th = -1.9 + k * 0.41; return [x - 10 * s + R * Math.cos(th), y - tall * 0.55 + R * Math.sin(th)]; });
      P.line(ring, ring.map((_, k) => (30 - 1.7 * k) * s), c("#0d0b13"), { clip: leaf, wob: s });
      if (i === 2) P.fill([[a + wl * 0.5 * s, y - tall * 0.24], [a + wl * 0.78 * s, y - tall * 0.24], [a + wl * 0.78 * s, y - tall * 0.14], [a + wl * 0.5 * s, y - tall * 0.14]].map(([u, v]) => [u, v, 1]), { col: c(VM), wob: 0.3 });
    }
    P.line([[a, ya - tall + 14 * s, 1], [b, yb - tall + 14 * s, 1]], [6 * s, 6 * s], c("#08070b"), { wob: 0.3 });
  }
}
const shadow = (P, x, y, rx) => P.fill([[x - rx, y], [x, y - rx * 0.13], [x + rx * 1.5, y], [x + rx * 0.4, y + rx * 0.19]], { col: "#15121c", a1: 0.5, soft: rx * 0.1, wob: 0 });
// her likeness upside down in the polished floor
function mirrored(P, o, a = 0.16) {
  P.with((x, y) => [x, 2 * o.y - y], () => M.figure({ fill: (q, s = {}) => P.fill(q, { ...s, a1: (s.a1 ?? 1) * a, rimA: 0, add: 0 }), line: (q, w, c, s = {}) => P.line(q, w, c, { ...s, a1: (s.a1 ?? 1) * a }), with: (f, d) => P.with(f, d) }, o));
}

// the shot that sits on the back of the sheet: her, full height, standing on the pup's own spot
function arrival(F, t, o = {}) {
  const cam = o.cam ?? {};
  hall(F, t, 452, cam);
  F.cels((P) => {
    farScreens(P, 452, t);
    // ink washed into the polish
    for (let i = 0; i < 9; i++) { const y = 480 + 27 * i + 14 * hash(i), x = 1400 * hash(i + 31) - 60, l = 150 + 260 * hash(i + 7); P.line([[x - l, y], [x, y + 5 * hash(i + 2)], [x + l, y - 3]], [0, 7 + i, 0], "#3c3947", { a1: 0.32, soft: 5, wob: 1.5 }); }
    byobu(P, 260, 540, 0.62, 0.2, 0);
    byobu(P, 1262, 700, 0.95, 0, 0);
    byobu(P, 40, 690, 1.12, 0, 1); // one near enough to tower
    byobu(P, 1130, 520, 0.46, 0, 2);
    if (o.form) return morph(P, o.form, o.age);
    if (o.her !== false) herself(P, t, o);
  }, cam);
}
// on her way back: the leaves wrap her, burst, and the pup drops out of them
function morph(P, n, age) {
  shadow(P, PUP[0], 700, n < 2 ? 110 : 70);
  if (n === 1) return snap(P, age, () => parcel(P, 128, 540, 2));
  if (n === 2) { petals(P, 0.35); return P.with((x, y) => [x, y - 66], () => platePup(P)); }
  if (n === 3) return P.with((x, y) => [637 + (x - 637) * 1.18, 696 + (y - 696) * 0.82], () => platePup(P));
  platePup(P);
}
function herself(P, t, o) {
    shadow(P, PUP[0], 660, 120);
    const d = twos(t), q = { t: d, x: PUP[0], y: 660, h: 600, wind: o.wind ?? 1.2, stream: o.stream ?? -0.1, shut: o.shut ?? 0, lift: o.lift ?? 0, yaw: o.yaw, roll: o.roll };
    const bend = o.keys && act(t, { x: PUP[0], foot: 660, top: 40, keys: o.keys, snap: 3 });
    mirrored(P, q);
    if (bend) P.with(bend, () => M.figure(P, q));
    else M.figure(P, q);
}

// what is painted on the screen: her, on white paper, where the real one stands behind it
const HER = { x: 640, y: 634, h: 540, wind: 0.5 };
function screenPicture(F, t) {
  F.cels((P) => {
    box(P, 640, 760, 700, 800, { col: "#f6f4f2", col2: "#bfbbc6", grad: [640, 0, 640, 720], tex: 0.3 });
    P.fill(Array.from({ length: 20 }, (_, i) => [770 + 74 * Math.cos(i * 0.31416), 180 + 74 * Math.sin(i * 0.31416)]), { col: VM, wob: 0.6 });
    for (const [q, w] of [[[[390, 500], [470, 420], [540, 505], [620, 560]], 22], [[[650, 560], [760, 470], [830, 430], [900, 500]], 16], [[[390, 590], [560, 620], [720, 600], [900, 612]], 7]]) P.line(q, [2, w, w * 0.6, 1], "#211e29", { wob: 2 });
    M.figure(P, { ...HER, t: twos(t) });
  });
}

// the true room with the stack in it, as the fold finds it
function roomPicture(F, t, { dz = 0, vx = 640, vy = 290, at = -10, cam = {} } = {}) {
  dark(F, t, [vx, vy], 0.5, cam);
  F.cels((P) => room(P, { t, dz, vx, vy, at }), cam);
}

// the two walls of the sheet, each reaching w px in from its side: opaque paper with grain, an ink edge, a shadow ahead of it
function walls(P, w, tilt = 90) {
  for (const [s, col, shade, deep] of [[-1, "#f5f3f7", "#c4c1cc", "#9d99a8"], [1, "#77737f", "#4d4956", "#35323d"]]) {
    const x = (d) => 640 + s * (700 - d);
    for (const [o, a] of [[62, 0.22], [34, 0.3], [14, 0.45]]) P.fill([[x(w + tilt), -260, 1], [x(w + tilt + o), -260, 1], [x(w - tilt + o), 980, 1], [x(w - tilt), 980, 1]], { col: "#08070b", a1: a, wob: 0.3 });
    const leaf = [[x(-300), -260, 1], [x(w + tilt), -260, 1], [x(w - tilt), 980, 1], [x(-300), 980, 1]];
    P.fill(leaf, { col, ink: "#08070b", inkW: 8, wob: 0.3, tex: 0.45 });
    P.fill([[x(w - 130), -260, 1], [x(w + tilt), -260, 1], [x(w - tilt), 980, 1], [x(w - 100 - tilt), 980, 1]], { col: shade, ink: "#08070b", inkW: 3, wob: 0.3, tex: 0.45 });
    // two creases across the leaf, then the fibres
    for (const [y0, y1] of [[120, 300], [560, 430]]) P.line([[x(-300), y0, 1], [x(w - 130), y1, 1]], [3, 3], deep, { clip: leaf, wob: 0.3 });
    for (let i = 0; i < 70; i++) {
      const X = x(w - 40 - 360 * hash(i + 9 * s + 20)), Y = 760 * hash(i + 77) - 20, th = 1.2 + 1.4 * hash(i + 3), l = 9 + 20 * hash(i + 5);
      P.line([[X, Y], [X + l * Math.cos(th), Y + l * Math.sin(th)]], [1.6, 0], i % 3 ? deep : "#ffffff", { clip: leaf, wob: 0.2 });
    }
    P.line([[x(w + tilt), -260, 1], [x(w - tilt), 980, 1]], [11, 11], VM, { wob: 0.3 });
  }
}

// him from behind, filling the near corner; lift raises the blade arm
function back(P, t, lift) {
  const w = (i) => 7 * Math.sin(t * 5 + i), ink = "#050408", edge = "#f4f2f8";
  const o = { col: "#100d17", ink, inkW: 6, rim: edge, rimW: 11, rimDir: [0.9, -0.45], tex: 0.25, wob: 0.6 };
  const hy = 432 - 12 * lift, grip = [520, 600 - 190 * lift], elbow = [500, 690 - 60 * lift];
  Foe.blade(P, { x: grip[0], y: grip[1], a: mix(-0.25, -1.0, lift), len: 540, k: 1.7 });
  // the trunk: huge sloped shoulders, a torn hem
  P.fill([[222, hy + 70], [150, hy + 112], [62, hy + 160], [20, hy + 260], [44, 800, 1], [470, 800, 1], [468, hy + 290], [456, hy + 176], [388, hy + 118], [318, hy + 72]], o);
  for (const q of [[[262, hy + 130], [250, 640], [262, 800]], [[140, hy + 190], [176, 640], [160, 800]], [[392, hy + 200], [356, 660], [380, 800]]]) P.line(q, [0, 7, 0], "#4a4656");
  P.fill([[76, hy + 170], [150, hy + 130], [128, hy + 260], [70, hy + 300]], { col: "#27232f", wob: 2 });
  P.line([[206, hy + 84], [268, hy + 126], [334, hy + 82]], [16, 18, 16], ink);
  P.line([[206, hy + 84], [268, hy + 126], [334, hy + 82]], [9, 11, 9], "#e9e6ee");
  P.line([[50, 706], [250, 722], [468, 700]], [30, 34, 30], "#d9d6de");
  P.line([[50, 706], [250, 722], [468, 700]], [3, 3], ink);
  // the sword arm: sleeve, wrapped forearm, fist
  P.line([[410, hy + 180], elbow], [118, 86], ink);
  P.line([[410, hy + 180], elbow], [106, 74], "#1b1724");
  P.line([elbow, grip], [66, 48], ink);
  P.line([elbow, grip], [55, 38], "#d5d2da");
  for (let i = 1; i < 6; i++) { const u = i / 6, x = mix(elbow[0], grip[0], u), y = mix(elbow[1], grip[1], u); P.line([[x - 28, y - 4], [x + 28, y + 10]], [3.4, 3.4], ink); }
  M.fanHand(P, { x: grip[0], y: grip[1], k: 1.5, a: 0.5, skin: Foe.HAND });
  // neck, skull, a bristling crop
  P.fill([[222, hy + 30], [320, hy + 28], [330, hy + 92], [272, hy + 110], [214, hy + 92]], { col: "#57535f", ink, inkW: 5, shade: "#2d2a36", shadeW: 26 });
  const hair = [[196, hy + 44], [168, hy + 6], [178, hy - 6, 1], [160, hy - 40], [188, hy - 42, 1], [184, hy - 82], [216, hy - 72, 1], [228, hy - 116], [252, hy - 84, 1], [284, hy - 120], [298, hy - 82, 1], [340, hy - 100], [338, hy - 62, 1], [374, hy - 56], [356, hy - 30, 1], [382, hy - 2], [360, hy + 6, 1], [346, hy + 46], [306, hy + 66, 1], [272, hy + 50, 1], [236, hy + 68, 1]];
  P.fill(hair, { ...o, col: "#0b0911", rim: edge, rimW: 10 });
  for (let i = 0; i < 11; i++) { const a = -2.7 + i * 0.44; P.line([[270 + 30 * Math.cos(a), hy - 12 + 30 * Math.sin(a)], [270 + 84 * Math.cos(a + 0.12), hy - 16 + 76 * Math.sin(a + 0.12)]], [0, 4, 0], "#423e4e", { clip: hair }); }
  // the headband, its knot and tails
  P.line([[166, hy - 14], [270, hy + 8], [378, hy - 16]], [34, 38, 34], ink);
  P.line([[166, hy - 14], [270, hy + 8], [378, hy - 16]], [24, 28, 24], "#f2f0f5");
  for (const [j, q] of [[[176, hy - 8], [106, hy + 4], [30, hy - 30 + w(0)]], [[180, hy + 2], [128, hy + 60], [62, hy + 104 + w(2)]]].entries()) { P.line(q, [26, 20, 6], ink); P.line(q, [17, 12, 2], j ? "#c9c6d0" : "#f2f0f5"); }
  P.fill([[158, hy - 30], [196, hy - 24], [192, hy + 14], [160, hy + 8]], { col: "#f2f0f5", ink, inkW: 5 });
}

// ---- acting -----------------------------------------------------------------------------------------------------------------------
// the last key at or before d: [time, value, ...]
const keyAt = (d, keys) => keys.reduce((v, k) => (d >= k[0] - 1e-6 ? k : v), keys[0]);
const blink = (d, ...at) => (at.some((b) => d >= b - 1e-6 && d < b + 0.083) ? 1 : 0);
// the one smear drawing of a swing: a crescent from angle a0 to a1 about (x, y), thick where the edge has got to
function smear(P, x, y, r0, r1, a0, a1, thin = false) {
  const at = (u, r) => { const a = a0 + (a1 - a0) * u; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }, us = Array.from({ length: 13 }, (_, i) => i / 12);
  const inner = us.map((u) => at(u, r1 - (r1 - r0) * (thin ? 0.4 : 1) * u ** 0.6)).reverse();
  if (thin) { // air, not paper: the fan reads through it
    P.fill([...us.map((u) => at(u, r1)), ...inner], { col: "#f4f2f8", a1: 0.36, wob: 0.6 });
    for (const [k, w] of [[1, 5], [0.8, 3]]) P.line(us.slice(2).map((u) => at(u, r0 + (r1 - r0) * k)), us.slice(2).map((u) => w * u), "#f4f2f8", { a1: 0.85, wob: 0.4 });
    P.line(us.map((u) => at(u, r1 + 14)), us.map((u) => 5 * u), VM, { wob: 0.4 });
    return;
  }
  P.fill([...us.map((u) => at(u, r1)), ...inner], { col: "#f4f2f8", a1: 0.92, ink: "#0b090f", inkW: 4, wob: 0.6 });
  for (const k of [0.82, 0.62]) P.line(us.slice(3).map((u) => at(u, r0 + (r1 - r0) * k)), us.slice(3).map((u) => 1 + 7 * u), "#0b090f", { wob: 0.4 });
  P.line(us.map((u) => at(u, r1 + 14)), us.map((u) => 10 * u), VM, { wob: 0.4 });
}
// her fan arm's shoulder and tip on the sheet, for a full figure at (x, y), h tall
// from where the fan was to the trailing edge of where it is: 0.6 is its half width seen from the shoulder
const fanSmear = (P, x, y, h, s0, s1) => { const k = h / 690, e = -0.68 - 0.6 * Math.sign(s1 - s0); smear(P, x + 55 * k, y - 475 * k, 170 * k, 372 * k, e + s0, e + s1, true); };
// the house itself: tall papered frames standing across the room, clapped flat one after another by the sweep
function house(P, t) {
  for (let i = 0; i < 8; i++) {
    const x = 70 + i * 168, f = inCubic(ramp(11.98 + i * 0.028, 12.16 + i * 0.028, t)), top = mix(70 + 34 * (i % 2), 640, f), lean = 190 * f, w = 58 + 30 * f;
    const leaf = [[x - w + lean, top, 1], [x + w + lean, top + 14, 1], [x + w, 668, 1], [x - w, 654, 1]];
    P.fill(leaf, { col: i % 2 ? "#4b4754" : "#6d6976", ink: "#08070b", inkW: 6, wob: 0.3 });
    for (const u of [0.25, 0.5, 0.75]) P.line([[x - w + 2 * w * u + lean, top + 14 * u, 1], [x - w + 2 * w * u, 654 + 14 * u, 1]], [3, 3], "#17151d", { wob: 0.3 });
    for (const v of [0.2, 0.4, 0.6, 0.8]) P.line([[x - w + lean * (1 - v), mix(top, 654, v), 1], [x + w + lean * (1 - v), mix(top + 14, 668, v), 1]], [3, 3], "#17151d", { wob: 0.3 });
    P.line([leaf[0], leaf[1]], [9, 9], "#f4f2f6", { wob: 0.3 });
    const since = t - (12.16 + i * 0.028);
    if (since >= 0 && since < 0.3) burst(P, since, x + 60, 664, 8, 260, "#e9e7ee", 90 + i);
  }
}

// ---- the shots, in order: [start, draw] -------------------------------------------------------------------------------------------
const card = (F, k, th, hw, zoom, plate = F.plateNow, lift = 0) => F.g.draw(F.air.CARD, F.paint, { uTex: F.hold, uPlate: plate, uK: lift, uB: [k, th, hw, zoom], uA: [0.91, 0.23, 0.11, 1] }, "over");

const SHOTS = [
  // the pup on its snow
  [0, (F, t) => {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  }],
  // the island is paper: its sides pleat away, the strip that holds the pup turns over, she is on the back
  [0.9, (F, t) => {
    const k = smooth(0.9, 1.5, t), th = Math.PI * smooth(1.62, 2.2, t), grow = smooth(1.75, 2.2, t), zoom = 1 + 0.12 * smooth(0.9, 1.6, t);
    F.begin();
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    if (t < STAGES[6]) F.cels((P) => pupWakes(P, t));
    F.g.draw(F.air.COPY, F.pup, { uTex: F.paint });
    F.begin();
    const back = { wind: 2, stream: -0.35 * (1 - grow) };
    arrival(F, t, { her: false });
    keep(F);
    F.begin();
    hall(F, t, 452);
    F.cels((P) => farScreens(P, 452, t));
    card(F, k, th, mix(190, 700, grow), zoom, t < 0.96 ? F.plate(t) : F.pup, smooth(0.96, 1.14, t));
    // she is drawn over the sheet, not on it, so the turn never takes her edge-on
    if (t >= STAGES[6]) F.cels((P) => {
      if (t < 1.875) return snap(P, t - STAGES[6], () => P.with((x, y) => [PUP[0] + (x - PUP[0]) * zoom, PUP[1] + (y - PUP[1]) * zoom], () => change(P, twos(t), 4)));
      herself(P, t, back);
    });
    F.cels((P) => { flakes(P, t - 1.85, PUP[0], 420, 46, 900, 5, 190); });
    return { bloom: 0.35, grain: 0.03 * k, vig: 0.3 * k, fringe: 0.012 * k, sat: 1 };
  }],
  // she stands. The hair comes down last
  [2.2, (F, t) => {
    const a = t - 2.2, u = outCubic(a / 1.1), cam = { x: mix(640, 770, u), y: mix(360, 318, u), zoom: mix(1, 1.3, u), roll: -0.07 * u };
    const d = twos(t) - 2.2, turned = smooth(0.42, 0.6, d);
    const keys = [[2.2, 0, 0.09, 0], [2.42, -0.07, -0.01, 0.03], [2.7, 0.08, 0.05, -0.04], [2.96, -0.05, 0, 0.03], [3.16, 0.02, 0.03, 0]];
    arrival(F, t, { keys, cam, wind: mix(2, 0.8, u), stream: -0.55 * Math.exp(-a * 3.2) * Math.cos(a * 6), shut: Math.max(1 - smooth(0.7, 1.0, a), blink(d, 0.83)), lift: smooth(0.5, 0.74, d), yaw: mix(-0.34, 0.1, turned), roll: mix(-0.1, 0.04, turned) });
    F.cels((P) => flakes(P, a + 0.35, PUP[0], 420, 46, 900, 5, 190), cam);
    return { bloom: 0.4, vig: 0.35 };
  }],
  // the eyes, very close: heavy, then open
  [3.35, (F, t) => {
    const d = twos(t), a = t - 3.35, cam = { x: 652, y: 212, zoom: mix(3.5, 3.9, outCubic(a / 1.2)), roll: 0.09 };
    dark(F, t, [860, 180], 0.55);
    const chin = smooth(4.08, 4.33, d), blink = d >= 4.375 && d < 4.45 ? 1 : 0;
    F.cels((P) => P.with(act(t, { x: 640, foot: 640, top: 60, keys: [[3.35, 0, 0, 0], [3.7, -0.03, 0.02, 0], [4.12, 0.05, -0.015, 0]], snap: 3, breath: 0.5 }), () => M.head(P, { t: d * 1.8, yaw: mix(0.36, 0.2, smooth(3.4, 4.5, d)), pitch: mix(-0.07, 0.11, chin), roll: mix(-0.04, 0.05, chin), shut: Math.max(blink, 1 - smooth(3.7, 3.95, d)), look: [mix(-0.6, 0.1, smooth(4.0, 4.2, d)), 0], rim: "#ffffff", wind: mix(1.6, 4, chin), glow: 0.3 * smooth(4.15, 4.4, t) })), cam);
    // loose strands cross the lens as the air gets up
    F.cels((P) => { for (let i = 0; i < 4; i++) { const u = a * (0.5 + 0.16 * i), x = 960 - 620 * u + 190 * i, y = 90 + 74 * i + 26 * Math.sin(a * 4 + i); P.line([[x + 260, y - 46], [x + 90, y + 12 * Math.sin(a * 6 + i)], [x - 120, y + 34]], [0, 7 - i, 0], "#0d0b12", { wob: 0.3 }); } });
    return { bars: 0.12, bloom: 0.5, vig: 0.5 };
  }],
  // behind his shoulder: the hall, enormous, and her small in it. He raises the blade
  [4.55, (F, t) => {
    const d = twos(t), a = t - 4.55, lift = smooth(4.9, 5.6, d), cam = { x: mix(640, 668, a / 1.5), y: 350, zoom: mix(1.0, 1.09, a / 1.5), roll: -0.07 };
    hall(F, t, 330, cam);
    F.cels((P) => {
      farScreens(P, 330, t);
      byobu(P, 1180, 520, 0.6);
      byobu(P, 640, 392, 0.2);
      shadow(P, 880, 486, 52);
      mirrored(P, { t: d, x: 880, y: 484, h: 190, wind: 0.8 }, 0.22);
      P.with(act(t, { x: 880, foot: 484, top: 294, keys: [[4.55, 0, 0, 0], [5.3, -0.07, 0.03, 0.02], [5.65, 0.05, 0, -0.02]], snap: 3 }), () => M.figure(P, { t: d, x: 880, y: 484, h: 190, wind: 0.8, shut: blink(d, 5.0), yaw: d < 5.33 ? 0.2 : -0.2 }));
      // his shadow reaches for her
      P.fill([[230, 760, 1], [520, 760, 1], [830, 500, 1], [800, 494, 1]], { col: "#14111b", a1: 0.5, soft: 8 });
      // he sinks as the blade goes up, then settles his weight behind it
      P.with(act(t, { x: 270, foot: 800, top: 300, keys: [[4.55, 0, 0, 0], [4.85, -0.05, 0.08, 0], [5.3, -0.1, -0.02, 0], [5.7, 0.06, 0.06, 0]], snap: 3 }), () => back(P, t, lift));
    }, cam);
    return { bars: 0.08, vig: 0.4 };
  }],
  // the charge
  [6.0, (F, t) => {
    const d = twos(t, 12), a = t - 6.0, run = inCubic(a / 0.72), cam = { x: 640, y: 360, zoom: 1.08 + 0.2 * run, roll: 0.16 };
    hall(F, t, 500, cam, -0.06);
    F.sky("SPEED", { t, a: "#0b090f", aa: 0.85, b: [mix(820, 540, run), 330, 0.28, 0], blend: "over" });
    const [pose, x, y, lean] = d < 6.16 ? ["crouch", 986, 726, -0.04] : d < 6.33 ? ["push", 916, 718, 0.1] : d < 6.41 ? ["windup", 876, 724, 0.02] : d < 6.5 ? ["windup", 862, 728, -0.1] : d < 6.66 ? ["cut", 790, 734, 0.3] : ["cut", 740, 752, 0.44];
    const keys = [[6.0, 0, 0.05, 0], [6.08, 0.05, 0.1, 0], [6.17, -0.08, 0, 0], [6.33, 0.09, 0.02, 0], [6.58, -0.14, 0.07, 0]];
    F.cels((P) => {
      farScreens(P, 500, t);
      byobu(P, 230, 560, 0.55);
      shadow(P, x - 100, 735, 260);
      // tight under the planted foot
      P.fill([[x - 330, 728], [x - 260, 712], [x - 150, 724], [x - 240, 742]], { col: "#08070b", a1: 0.7, soft: 5, wob: 0 });
      if (pose !== "crouch") for (let i = 0; i < 6; i++) { const u = hash(i + 61); P.fill([[x + 200 + 60 * i, 730 - 30 * u], [x + 250 + 66 * i, 706 - 46 * u], [x + 290 + 70 * i, 736]], { col: "#c9c6d2", a1: 0.8 - 0.1 * i, ink: "#0b090f", inkW: 2 }); }
      const h = 600 + 150 * run, k = h / 640;
      if (d >= 6.49 && d < 6.55) smear(P, x - 30 * k, y - 360 * k, 250 * k, 590 * k, -0.2, -3.55);
      P.with(act(t, { x, foot: y, top: y - h, keys, snap: 5 }), () => P.with((px, py) => [px - (y - 60 - py) * lean, py], () => Foe.foe(P, { t: d, pose, x, y, h, bold: true, mood: "roar", wind: 3, yaw: d < 6.33 ? -0.3 : d < 6.5 ? 0.05 : -0.45 })));
    }, cam);
    return { zoomBlur: 0.05 * run, bloom: 0.35, vig: 0.3 };
  }],
  // the cut. It goes through the hall, and the hall is a painted screen
  [6.72, (F, t) => {
    const a = t - 6.72, ang = -0.42;
    if (a < 0.125) { // two-tone impact, three drawings
      const flip = a >= 0.042 && a < 0.084, paper = flip ? "#07060a" : "#f7f5f8", ink = flip ? "#f7f5f8" : "#07060a";
      F.cels((P) => {
        box(P, 640, 780, 720, 840, { col: paper });
        for (let i = 0; i < 46; i++) { const th = hash(i) * 6.283, r = 180 + 220 * hash(i + 9); P.line([[640 + Math.cos(th) * r, 350 + Math.sin(th) * r * 0.6], [640 + Math.cos(th) * 900, 350 + Math.sin(th) * 620]], [0, 3 + 20 * hash(i + 4)], ink, { wob: 0 }); }
        for (const s of Foe.foeSilhouette("cut")) P.fill(s.map(([x, y, c]) => [360 + (x - 640), 740 + (y - 706), c]), { col: ink, wob: 2 });
        P.line([[-60, 660], [640, 350], [1340, 40]], [0, 64, 0], ink);
        P.line([[-60, 660], [640, 350], [1340, 40]], [0, 14, 0], VM);
      });
      return { bloom: 0, vig: 0, grain: 0.05, fringe: 0.02 };
    }
    const slide = 22 * smooth(6.9, 7.05, t) + 190 * inCubic(ramp(7.05, 7.5, t)), tip = inCubic(ramp(7.3, 7.56, t)), drop = inCubic(ramp(7.46, 7.72, t));
    screenPicture(F, t);
    keep(F);
    F.begin();
    // the white hall as it was, and her standing whole in it, behind where the screen stood
    const cam = { x: 640, y: 360 - 6 * smooth(7.55, 8.35, t), zoom: 1.0 + 0.15 * smooth(7.55, 8.35, t) };
    hall(F, t, 430, cam);
    F.cels((P) => {
      farScreens(P, 430, t);
      byobu(P, 150, 580, 0.66, 0, 2);
      byobu(P, 1140, 560, 0.72, 0, 1);
      shadow(P, 640, 636, 120);
      const d = twos(t), moved = d >= 7.66;
      P.with(act(t, { x: 640, foot: 634, top: 94, keys: [[6.72, 0, 0, 0], [7.55, 0.01, 0.045, 0], [7.8, -0.07, -0.01, 0.03], [8.1, -0.03, 0.01, 0.01]], snap: 3 }), () => M.figure(P, { ...HER, t: d, rim: "#ffffff", yaw: moved ? -0.28 : 0, roll: moved ? 0.09 : 0, shut: Math.max(blink(d, 7.58, 8.16), moved && d < 7.75 ? 0.5 : 0) }));
      // the screen's own shadow on the floor
      P.fill([[360, 686], [900, 676], [1060, 718], [470, 732]], { col: "#15121c", a1: 0.4 * (1 - drop), soft: 14, wob: 0 });
    }, cam);
    F.g.draw(F.air.CUT, F.paint, { uTex: F.hold, uB: [slide, tip, drop, 0], uA: [0.91, 0.23, 0.11, 1] }, "over");
    F.cels((P) => {
      slash(P, a - 0.1, 640, 360, ang, 1500, 12, [2.2, 2.2, 2.4]);
      flakes(P, a - 0.14, 640, 360, 30, 900, 21);
      flakes(P, t - 7.55, 380, 672, 14, 600, 41, 60);
      flakes(P, t - 7.72, 640, 690, 18, 700, 43, 180);
    });
    // he has followed through, down in the near corner, clear of her
    const settle = outCubic((t - 6.84) / 0.9);
    // still driving through the stroke, then he hears her and comes up short
    const keys = [[6.72, -0.14, 0.09, 0], [6.9, -0.08, 0.05, 0], [7.4, -0.03, 0.01, 0], [7.75, 0.09, -0.02, 0], [8.05, 0.06, 0.04, 0]];
    F.cels((P) => P.with((x, y) => [x * 0.9 - 140 - 40 * (1 - settle), y * 0.9 + 214 - 30 * (1 - settle) + 4 * Math.sin(twos(t) * 3)], () => P.with(act(t, { x: 270, foot: 800, top: 300, keys, snap: 3 }), () => back(P, twos(t), -0.1 - 0.2 * settle))));
    return { bloom: 0.45, vig: 0.35 };
  }],
  // the hand, the fan: it opens with one snap
  [8.35, (F, t) => {
    const d = twos(t, 24), a = t - 8.35, open = 0.02 + 0.98 * outBack(ramp(8.5, 8.68, d)), near = 1 - smooth(8.46, 8.64, t), cam = { x: 640 + 14 * a, y: 360 + 85 * near, zoom: 1.02 + 0.05 * a + 0.5 * near, roll: -0.12 };
    dark(F, t, [640, 260], 0.35 + 0.35 * near);
    F.cels((P) => {
      // one vermilion disc behind it all
      const r = 300 + 20 * outCubic((t - 8.55) * 3), disc = Array.from({ length: 20 }, (_, i) => [760 + r * Math.cos(i * 0.31416), 300 + r * Math.sin(i * 0.31416)]);
      if (t >= 8.55) P.fill(disc, { col: VM, wob: 0.4 });
      for (let i = 0; i < 9; i++) P.line([[-80, 120 + i * 80], [1360, 40 + i * 84]], [1.2, 1.2], "#2a2733", { a1: t >= 8.55 ? 0 : 0.8 });
      // the sleeve, white over its lining, coming in from the lower left
      const sleeve = [[450, 490, 1], [630, 617, 1], [720, 900, 1], [40, 900, 1], [200, 610]];
      P.fill(sleeve, { col: "#f4f2ee", ink: "#0b090f", inkW: 6, shade: "#a3a1ae", shadeW: 60, tex: 0.18, rim: "#ffffff", rimW: 8 });
      P.fill([[440, 481, 1], [640, 619, 1], [616, 661, 1], [516, 609], [420, 515, 1]], { col: VM, col2: "#a51f10", grad: [550, 545, 500, 605], ink: "#0b090f", inkW: 5 });
      for (const q of [[[530, 605], [450, 695], [330, 795]], [[580, 645], [570, 735], [590, 825]], [[460, 585], [350, 645], [200, 775]]]) P.line(q, [0, 10, 6], "#0b090f");
      const k = 1 + 0.05 * Math.exp(-Math.max(0, t - 8.68) * 8) * Math.sin((t - 8.68) * 40);
      const [, dir] = keyAt(d, [[8.35, -2.2], [8.41, -2.55], [8.458, -2.86], [8.54, -1.08], [8.625, -1.3], [8.708, -1.66], [8.79, -1.56], [8.875, -1.5]]);
      if (d >= 8.53 && d < 8.6) smear(P, 618, 452, 190, 400, -2.86, -1.9, true);
      M.fan(P, { x: 618, y: 452, r: mix(262, 370, smooth(8.46, 8.6, t)) * k, dir, open, glow: smooth(8.7, 9.0, t), thick: 2.2 });
      // the butt of the sticks comes out below the fist, with her white cord
      const butt = (r) => [618 - Math.cos(dir) * r, 452 - Math.sin(dir) * r], cord = [butt(176), [butt(176)[0] + 16, butt(176)[1] + 44], [butt(176)[0] - 4 + 8 * Math.sin(t * 6), butt(176)[1] + 96]];
      P.line(cord, [9, 7, 5], "#0b090f"); P.line(cord, [5, 4, 2], "#f6f4f0");
      P.line([butt(40), butt(178)], [34, 28], "#f2f0ee"); P.line([butt(40), butt(172)], [25, 20], "#100e15");
      M.fanHand(P, { x: 618, y: 452, k: 2.3, a: 0.35 + 0.34 * (dir + 1.8), bend: -0.3 });
      for (let i = 0; i < 26; i++) { const x = (hash(i + 3) * 1280 + 30 * a) % 1280, y = 100 + 520 * hash(i + 9) + 40 * a * hash(i), r = 3 + 7 * hash(i + 5); P.fill([[x - r, y, 1], [x, y - r * 0.6, 1], [x + r, y + r * 0.2, 1], [x, y + r * 0.7, 1]], { col: "#e9e7ee", a1: 0.7, wob: 0 }); }
      burst(P, t - 8.6, 660, 220, 26, 520, "#f4f2f8", 11);
    }, cam);
    if (t > 8.55 && t < 9.0) F.sky("SPEED", { t, a: "#ffffff", aa: 0.7 * (1 - ramp(8.7, 9.0, t)), b: [620, 500, 0.5, 0], blend: "over" });
    return { bars: 0.1, bloom: 0.6, vig: 0.4 };
  }],
  // the room that was there all along: it slams open in three bursts, each on a sweep of her fan
  [9.4, (F, t) => {
    const a = t - 9.4, u = outCubic(a / 0.8), d = twos(t), gone = BURSTS.filter((b) => t >= b).length, vx = [640, 520, 690, 450][gone], vy = mix(330, 236, u) + [0, 0, 36, -10][gone];
    const n = BURSTS.filter((b) => d >= b - 0.02).length, through = BURSTS.reduce((s, b) => s + outCubic(ramp(b, b + 0.16, t)), 0) / 3;
    const punch = BURSTS.reduce((s, b) => s + (t >= b ? 0.06 * Math.exp(-(t - b) * 14) : 0), 0);
    const cam = { x: 640, y: 360, zoom: mix(1.1, 1.0, u) + punch + 0.1 * through, roll: mix(0.07, -0.03, through) };
    // it begins as the white hall; the room stands up out of it
    if (a < 0.3) hall(F, t, vy + 30, cam);
    else dark(F, t, [vx, vy], 0.5, cam);
    F.cels((P) => {
      room(P, { t, vx, vy, dz: 1.25 * through, at: 9.42, bursts: BURSTS });
      // a room hinges in from the side, the ceiling, then the floor, each far larger than she is
      for (const [i, [x, y, s, turned, from]] of [[20, 250, 170, 1.3, [-420, 0]], [760, -40, 165, 3.34, [0, -400]], [1270, 660, 215, -1.0, [260, 380]]].entries()) {
        const g = outBack(ramp(BURSTS[i] - 0.02, BURSTS[i] + 0.17, t));
        if (g > 0.02) oddRoom(P, x + from[0] * (1 - g), y + from[1] * (1 - g), s, turned + 0.7 * (1 - g), Math.min(1.06, g), i === 2 ? 0 : 1);
      }
      for (const [i, b] of BURSTS.entries()) if (t >= b && t < b + 0.2) {
        const g = 1 - (t - b) / 0.2;
        P.fill(Array.from({ length: 16 }, (_, j) => [vx + 330 * Math.cos(j * 0.3927), vy + 260 * Math.sin(j * 0.3927)]), { col: [0.85, 0.13, 0.04], add: 1, soft: 170, a1: 0.65 * g, wob: 0 });
        burst(P, t - b, vx, vy, 30, 700 + 120 * i, VM, 31 + i);
      }
      // wind back, cut, carry through: down, up, then the big one
      const sw = keyAt(d, [[9.4, -0.6], [9.5, 0.5, -0.6], [9.583, 0.3], [9.667, 0.62], [9.75, -0.6, 0.62], [9.833, -0.42], [9.917, -0.85], [10.0, 0.62, -0.85], [10.083, 0.72], [10.167, 0.46]]);
      const q = { swing: sw[1], shut: blink(d, 9.6, 10.17), t: d, x: 850, y: 708, h: 490, pose: "power", mood: "power", glow: 0.8, wind: 1.6 + 0.5 * n, stream: [-0.15, -0.5, -0.3, -0.75][n], wrist: [1.15, 0.6, 0.1, -0.42][n], open: [0.18, 0.55, 0.82, 1][n], yaw: [0.3, -0.1, -0.25, -0.35][n], roll: [0.05, -0.02, 0.02, -0.08][n] };
      shadow(P, 850, 710, 116);
      shadow(P, 210, 700, 100);
      const keys = [[9.4, -0.07, 0.06, 0.02], [9.5, 0.09, 0, -0.03], [9.667, 0.04, 0.08, 0], [9.75, -0.08, -0.01, 0.03], [9.917, -0.11, 0.07, 0.04], [10.0, 0.13, 0.04, -0.05]];
      P.with(act(t, { x: 850, foot: 708, top: 218, keys, snap: 5 }), () => M.figure(P, q));
      if (sw[2] !== undefined) fanSmear(P, 850, 708, 490, sw[2], sw[1]);
      // the blade slips from him as the last doors go
      const slip = inCubic(ramp(9.86, 10.1, d));
      // ready, then he flinches low, staggers back, and the blade drops
      const [pose, beat, x, yaw, pitch, roll, sword] = [
        ["ready", "stare", 250, 0.3, 0, 0.02],
        ["crouch", "brace", 236, 0.55, 0.05, 0.14, { x: 752, y: 500, a: -1.3, len: 360 }],
        ["push", "stare", 205, 0.3, -0.24, -0.2, { x: 650, y: 450, a: -1.0, len: 360 }],
        ["daze", "shut", 184, -0.45, 0.14, -0.1, { x: mix(756, 800, slip), y: mix(498, 686, slip), a: mix(1.02, 0.06, slip), len: 360 }],
      ][n];
      // each door that slams knocks him back
      P.with(act(t, { x, foot: 696, top: 276, keys: [[9.4, 0, 0, 0], [9.5, -0.11, 0.07, 0], [9.66, -0.02, 0.01, 0], [9.75, -0.17, 0.03, 0], [9.91, -0.07, 0, 0], [10.0, -0.18, 0.1, 0]], snap: 5 }), () => Foe.foe(P, { t: d, pose, beat, mood: "stunned", x, y: 696, h: 420, yaw, pitch, roll, look: [n === 2 ? 1 : 0.4, n === 2 ? -0.8 : 0], sword }));
    }, cam);
    // the door she takes us through: its frame rushes past the lens
    F.cels((P) => {
      for (const b of BURSTS) {
        const g = ramp(b, b + 0.17, t);
        if (g <= 0 || g >= 1) continue;
        const w = mix(430, 900, inCubic(g)), h = w * 0.78, q = [[vx - w, vy - h], [vx + w, vy - h], [vx + w, vy + h], [vx - w, vy + h], [vx - w, vy - h]].map(([x, y]) => [x, y, 1]);
        P.line(q, q.map(() => 14 + 90 * g), "#08070b", { step: 60 });
        P.line(q.map(([x, y]) => [vx + (x - vx) * 0.9, vy + (y - vy) * 0.9, 1]), q.map(() => 4 + 10 * g), VM, { step: 60 });
      }
    }, cam);
    return { bloom: 0.6, vig: 0.45 };
  }],
  // from the floor: she stands over it and the rooms fold in above her
  [10.25, (F, t) => {
    const d = twos(t), a = t - 10.25, cam = { x: 640, y: 360 - 22 * a, zoom: 1.02 + 0.12 * a, roll: -0.09 + 0.05 * a };
    dark(F, t, [800, 150], 0.9, cam);
    F.cels((P) => {
      overhead(P, t, a);
      const sw = [keyAt(d, [[10.25, 0.3], [10.333, 0.06], [10.417, -0.26], [10.583, -0.1], [10.667, 0.06]])[1]];
      const bend = act(t, { x: 520, foot: 1150, top: 140, keys: [[10.25, 0.02, 0.01, 0], [10.42, -0.02, 0.015, 0], [10.67, 0.025, 0, -0.01]], snap: 3, coil: 0.08 });
      P.with((x, y) => [640 + (x - 640) * (1 + (y - 360) * 0.00072), y], () => {
        P.with(bend, () => M.figure(P, { t: d, x: 520, y: 1150, h: 1010, pose: "power", mood: "power", glow: 0.7, wind: 2, stream: -0.6, pitch: -0.1, yaw: d < 10.5 ? 0.3 : 0.14, swing: sw[0], rim: "#ffffff" }));
      });
      flakes(P, a + 0.25, 700, 120, 30, 700, 71, 60);
    }, cam);
    return { bloom: 0.55, vig: 0.45 };
  }],
  // from the ceiling: he steps back and looks for a way out among the doors
  [10.78, (F, t) => {
    const d = twos(t), a = t - 10.78, cam = { x: 640, y: 372, zoom: 1.0 + 0.3 * smooth(0, 0.55, a), roll: 0.1 + 0.16 * a };
    const step = smooth(10.9, 11.08, d), yaw = d < 10.9 ? -0.7 : d < 11.08 ? 0.7 : -0.1, x = 690 - 110 * step, y = 476 + 34 * step;
    const pose = d < 10.9 ? "daze" : d < 11.08 ? "push" : "crouch";
    dark(F, t, [640, 420], 0.4, cam);
    F.cels((P) => {
      below(P, t, a);
      P.fill([[x - 40, y], [x + 40, y - 8], [x + 190, y + 100], [x + 110, y + 118]], { col: "#15121c", a1: 0.6, soft: 6, wob: 0 });
      const bend = act(t, { x, foot: y + 24, top: y - 296, keys: [[10.78, 0.06, 0.02, 0], [10.9, -0.14, 0.05, 0], [11.08, 0.13, 0.09, 0], [11.22, 0.03, 0.06, 0]], snap: 5 });
      P.with((px, py) => [px, y + (py - y) * 0.82], () => P.with(bend, () => Foe.foe(P, { t: d, pose, beat: d < 11.08 ? "stare" : "brace", mood: "stunned", mirror: d >= 11.08, x, y: y + 24, h: 320, yaw, pitch: -0.22, look: [Math.sign(yaw), -0.8] })));
    }, cam);
    return { bloom: 0.45, vig: 0.55 };
  }],
  // the stack. Two boxes are empty; the doors swing, the gap folds out, the rest drops
  [11.3, (F, t) => {
    const d = twos(t), a = t - 11.3, open = smooth(11.55, 11.95, d), fold = ramp(11.98, 12.42, t), fell = Math.floor((t - 12.458) * 24 + 0.01) + 1, drop = fell < 1 ? 0 : Math.min(1, fell / 4) ** 1.5, landed = t - 12.625, bounce = Math.exp(-Math.max(0, landed) * 9) * Math.sin(Math.max(0, landed) * 34);
    const hit = smooth(12.0, 12.25, t), cam = { x: 640 + 30 * smooth(0, 1.9, a) + 30 * hit, y: 368, zoom: mix(1.0, 1.04, a / 1.9) + 0.05 * hit, roll: -0.06 };
    const sw = keyAt(d, [[11.3, 0.1], [11.417, 0.35], [11.583, -0.35], [11.667, -0.7], [11.75, -0.92], [11.917, -1.0], [12.0, 0.75, -1.0], [12.083, 0.9], [12.167, 0.72], [12.33, 0.55], [12.667, 0.3], [12.917, 0.16]]);
    const her = { swing: sw[1], shut: blink(d, 11.42, 12.67), t: d, x: 300, y: 700, h: 520, pose: "power", mood: "power", wind: 1.4, stream: -0.6 - 0.3 * Math.min(1, fold * 3), yaw: d < 11.66 ? 0.35 : d < 12 ? 0.05 : 0.4, roll: d >= 12.667 ? 0.09 : 0 };
    const keys = [[11.3, 0, 0, 0], [11.58, -0.07, 0.04, 0.03], [11.75, -0.12, 0.09, 0.04], [12.0, 0.17, 0.05, -0.05], [12.42, 0.04, 0, 0], [12.9, -0.02, 0.01, 0]];
    const herself = (P, o) => P.with(act(t, { x: 300, foot: 700, top: 180, keys, snap: 5 }), () => M.figure(P, { ...her, ...o }));
    const boxes = (P) => stack(P, { t, x: 810, y: 660 + 14 * bounce, open, fold, drop, glow: open, count: landed < 0 ? 144 : 112 });
    // him, on the far side of it: looking up at the gap, then off his feet
    const him = (P) => {
      const thrown = outCubic(ramp(12.0, 12.45, t)), x = 1085 + 75 * thrown, y = 694 - 70 * Math.sin(Math.PI * ramp(12.05, 12.45, t));
      const pose = d < 12 ? "ready" : d < 12.42 ? "air" : "crouch";
      shadow(P, x, 696, 80);
      P.with(act(t, { x, foot: y, top: y - 310, keys: [[11.3, 0, 0, 0], [11.75, -0.04, 0.06, 0], [12.0, 0.18, 0, 0], [12.45, 0.09, 0.1, 0], [12.9, 0.02, 0.05, 0]], snap: 4 }), () => Foe.foe(P, { t: d, pose, mood: "stunned", beat: d < 12 ? "stare" : d < 12.67 ? "shut" : "brace", x, y, h: 330, yaw: d < 12 ? -0.2 : -0.45, roll: d < 12 ? 0 : d < 12.42 ? 0.25 : 0.05 }));
    };
    // the air cut by the sweep, running out across the room
    const wave = (P) => {
      const u = ramp(11.97, 12.14, t);
      if (u <= 0 || u >= 1) return;
      const r = 290 + 70 * outCubic(u), arc = (a) => [341 + r * Math.cos(a), 342 + r * Math.sin(a)], as = Array.from({ length: 17 }, (_, i) => -1.2 + i * 0.15), w = (i) => Math.sin((Math.PI * i) / 16) * (1 - u);
      P.fill([...as.map(arc), ...as.map((a, i) => { const [x, y] = arc(a); return [x - 44 * w(i), y]; }).reverse()], { col: "#f4f2f8", a1: 0.35, wob: 0.5 });
      P.line(as.map(arc), as.map((_, i) => 1 + 9 * w(i)), VM, { wob: 0.4 });
    };
    if (t >= 12.25 && t < 12.333) { // the impact: the house and the stack go to paper and ink, she stays as drawn
      F.cels((P) => {
        box(P, 640, 900, 900, 1100, { col: "#f7f5f8" });
        for (let i = 0; i < 60; i++) { const th = hash(i) * 6.283, r = 300 + 170 * hash(i + 9); P.line([[810 + Math.cos(th) * r, 420 + Math.sin(th) * r * 0.7], [810 + Math.cos(th) * 1100, 420 + Math.sin(th) * 780]], [0, 3 + 18 * hash(i + 4)], "#08070b", { wob: 0 }); }
      });
      F.cels((P) => { house(inverted(P), t); boxes(inverted(P)); him(inverted(P)); herself(P, { glow: 0 }); }, cam);
      return { bloom: 0, vig: 0, grain: 0.05 };
    }
    roomPicture(F, t, { vx: 420, vy: 520, dz: 0.2, cam: { ...cam, roll: -0.03 } });
    F.cels((P) => { box(P, 640, 900, 900, 1100, { col: "#0b0910", a1: 0.5 }); }, cam);
    F.cels((P) => {
      // speed lines on the stack's side only, under everything that stands there
      if (landed >= 0 && landed < 0.25) for (let i = 0; i < 38; i++) { const th = -1.25 + 2.5 * hash(i + 2), r = 150 + 130 * hash(i + 8); P.line([[810 + Math.cos(th) * r, 494 + Math.sin(th) * r * 0.8], [810 + Math.cos(th) * 900, 494 + Math.sin(th) * 720]], [0, 2 + 11 * hash(i + 4)], "#f4f2f8", { a1: 0.8 * (1 - landed / 0.25), wob: 0 }); }
      house(P, t);
      shadow(P, 300, 700, 140);
      herself(P, { glow: 0.5 + 0.8 * open });
      if (sw[2] !== undefined) fanSmear(P, 300, 700, 520, sw[2], sw[1]);
      boxes(P);
      him(P);
      wave(P);
      // the falling drawers' corners, smeared back up to where they were
      if (drop > 0 && drop < 1) for (const [i, x] of [704, 730, 902, 934, 962].entries()) { const y = 96 + 170 * drop + (i % 2) * 40; P.line([[x, 10 + 26 * hash(i)], [x, y - 40], [x, y + 50]], [0, 7, 0], "#f4f2f8"); }
      // dust squeezed out along the joint: flat torn puffs, low and wide
      if (landed >= 0 && landed < 0.34) for (const s of [-1, 1]) {
        const g = outCubic(landed / 0.3), k = 1 - landed / 0.4;
        // the left puff at the joint, the right one on the floor, under the count
        const at = (pts) => pts.map(([u, v]) => [810 + s * (104 + u * (0.6 + 0.9 * g)), (s < 0 ? 486 : 660) + v * 1.7 * k, 1]);
        P.fill(at([[0, 8], [26, -17], [44, -5], [86, -30], [100, -7], [156, -16], [134, 2], [182, 8], [116, 11], [78, 6], [40, 17]]), { col: "#f4f2f6", ink: "#0b090f", inkW: 3.4, wob: 0.3 });
        P.fill(at([[6, 8], [42, 3], [86, -9], [104, 3], [134, 2], [182, 8], [116, 11], [78, 6], [40, 17]]), { col: "#b9b6c0", wob: 0.3 });
      }
      flakes(P, landed, 790, 486, 18, 800, 33, 100);
    }, cam);
    return { flash: t >= 12.333 && t < 12.375 ? 0.55 : 0, bloom: 0.55, vig: 0.4 };
  }],
  // the picture creases, then folds, and he is in the fold
  [13.25, (F, t) => {
    const d = twos(t), cr = smooth(13.27, 13.45, t), k = Math.max(t < 13.48 ? 0 : 0.004, 0.3 * smooth(13.6, 13.95, t));
    roomPicture(F, t, { vx: 640, vy: 290 });
    F.cels((P) => { shadow(P, 930, 690, 120); P.with(act(t, { x: 250, foot: 700, top: 200, keys: [[13.25, -0.06, 0.04, 0], [13.45, 0.1, 0.02, -0.03]], snap: 4 }), () => M.figure(P, { t: d, x: 250, y: 700, h: 500, pose: "power", mood: "power", glow: 1, wind: 1.6, swing: d < 13.42 ? -0.45 : 0.4 })); if (t < 13.48) Foe.foe(P, { t: d, pose: "daze", x: 950, y: 700, h: 460, mirror: true, mood: "stunned" }); });
    keep(F);
    // her twice over, and not the same drawing: the fan held out on one side, raised over her muzzle on the other
    for (const [target, o] of [[F.pup, { fan: "side", yaw: 0.3, pitch: 0.05, look: [0.8, 0.1], shut: blink(d, 13.75) }], [F.pup2, { fan: "veil", yaw: 0.36, pitch: -0.08, roll: 0.1, look: [0.9, 0], shut: d < 13.66 ? 0.5 : 0.12 }]]) {
      F.begin();
      F.cels((P) => {
        box(P, 800, 900, 800, 1000, { col: "#d9d6de", col2: "#77737f", grad: [800, 0, 800, 800], tex: 0.3 });
        P.fill(Array.from({ length: 20 }, (_, i) => [900 + 270 * Math.cos(i * 0.31416), 420 + 270 * Math.sin(i * 0.31416)]), { col: VM, wob: 0.6 });
        M.bust(P, { t: d, open: 1, mood: "power", glow: 0.6, wind: 1.4, stream: -0.25, rim: "#ffffff", ...o });
      }, { x: 800, y: 400, zoom: 0.85 });
      F.g.draw(F.air.COPY, target, { uTex: F.paint });
    }
    F.begin();
    F.sky("INSIDE", { t, tex: F.hold });
    const gap = mix(465, 292, smooth(13.42, 13.96, t));
    for (const [m, tex] of [[1, F.pup], [-1, F.pup2]]) F.g.draw(F.air.PANEL, F.paint, { uTex: tex, uB: [640 - m * gap, m, 0, 0], uA: [0.91, 0.23, 0.11, 1] }, "over");
    F.cels((P) => {
      shadow(P, 640, 668, 90);
      P.fill([[566, 668], [640, 657], [714, 668], [640, 679]], { col: "#08070b", a1: 0.75, soft: 3, wob: 0 });
      const h = mix(430, 380, smooth(13.48, 13.95, t)), keys = [[13.25, 0, 0, 0], [13.5, -0.07, 0.07, 0], [13.72, 0.1, 0.03, 0], [13.86, -0.05, 0.08, 0]];
      P.with(act(t, { x: 640, foot: 668, top: 238, keys, snap: 4 }), () => Foe.foe(P, { t: d, pose: d < 13.72 ? "daze" : "lost", beat: d < 13.72 ? "stare" : "brace", mood: "stunned", x: 640, y: 668, h, sword: { x: 764, y: 496, a: 1.45, len: 210 }, yaw: d < 13.72 ? -0.45 : 0.45 }));
    });
    F.g.draw(F.air.LEAVES, F.paint, { uTex: F.hold, uB: [k, cr, 0, 0], uA: [0.91, 0.23, 0.11, 1] }, "over");
    return { bloom: 0.45, vig: 0.4 };
  }],
  // close on him as the walls come in, then shut
  [13.95, (F, t) => {
    const d = twos(t, 12), a = t - 13.95, cam = { x: 640 + 16 * a, y: 310, zoom: mix(1.45, 1.66, a / 0.5), roll: 0.13 };
    const shut = smooth(14.42, 14.56, t), near = mix(150, 330, smooth(13.97, 14.22, t)) + 185 * inCubic(ramp(14.2, 14.3, t)) + 28 * ramp(14.3, 14.42, t) + 128 * shut;
    const beat = d < 14.08 ? "stare" : d < 14.25 ? "brace" : "shut", thin = 1 - 0.14 * smooth(14.26, 14.42, t) - 0.6 * shut;
    const [yaw, pitch, roll, look] = beat === "stare" ? [-0.32, -0.08, 0, [0, -0.3]] : beat === "brace" ? [0.3, 0.02, 0.06, [1, 0]] : [-0.04, 0.2, -0.09, [0, 0]];
    if (t >= 14.44) { // the walls meet: three drawings, black and vermilion
      const i = Math.min(2, Math.floor((t - 14.44) * 24));
      F.cels((P) => {
        box(P, 640, 900, 900, 1100, { col: ["#08070b", VM, "#08070b"][i] });
        const ray = ["#f4f2f8", "#08070b", VM][i];
        for (let j = 0; j < 30; j++) { const y = -40 + 800 * hash(j + 3 * i), s = j % 2 ? 1 : -1, r = 40 + 200 * hash(j + 11); P.line([[605 + s * r, 360 + (y - 360) * 0.4], [605 + s * 760, y]], [0, 4 + 26 * hash(j + 5)], ray, { wob: 0 }); }
        const w = [60, 34, 12][i];
        P.fill([[605, -90, 1], [605 + w * 0.5, 190], [605 + w * 2.2, 300, 1], [605 + w, 370], [605 + w * 1.8, 460, 1], [605 + w * 0.4, 540], [605, 820, 1], [605 - w * 0.5, 520], [605 - w * 2, 420, 1], [605 - w, 360], [605 - w * 1.7, 250, 1], [605 - w * 0.4, 170]], { col: i === 1 ? "#f7f5f8" : VM, ink: i === 1 ? "#08070b" : "#f7f5f8", inkW: 6 });
        P.line([[605, -60], [605, 780]], [w * 0.3, w * 0.3], "#ffffff", { wob: 0 });
      });
      return { bloom: 0.3, vig: 0, grain: 0.05 };
    }
    roomPicture(F, t, { vx: 640, vy: 290 });
    keep(F);
    F.begin();
    F.sky("INSIDE", { t, tex: F.hold, ...cam, zoom: 1.2 });
    const bend = act(t, { x: 640, foot: 720, top: 100, keys: [[13.95, 0, 0, 0], [14.08, -0.07, 0.03, 0], [14.25, 0.05, 0.07, 0]], snap: 5 });
    F.cels((P) => P.with((x, y) => [657 + (x - 657) * thin, y], () => P.with(bend, () => Foe.foeBust(P, { t: d, mood: "stunned", beat, yaw, pitch, roll, rim: "#ffffff", look }))), cam);
    F.cels((P) => walls(P, near, 90 * (1 - shut)), { x: 674, roll: 0.05 * (1 - shut) });
    return { flash: t >= 14.3 && t < 14.34 ? 0.8 : 0, bloom: 0.4, vig: 0.4 };
  }],
  // one crease where the hall was. She shuts the fan and does not look back
  [14.56, (F, t) => {
    const d = twos(t), a = t - 14.56, snap = d >= 15.15, cam = { x: mix(590, 620, a), y: 330, zoom: mix(1.12, 1.2, outCubic(a)), roll: -0.04 };
    hall(F, t, 420, cam);
    F.cels((P) => {
      farScreens(P, 420, t);
      byobu(P, 1130, 560, 0.7);
      const g = outCubic(ramp(14.66, 15.3, t));
      shadow(P, 250, 634, 30 + 56 * g);
      P.fill([[190, 633], [250, 624], [316, 633], [250, 642]], { col: "#08070b", a1: 0.85 * g, soft: 3, wob: 0 });
    }, cam);
    // the line the hall closed to folds up into what is left of him, and that settles
    const f = ramp(14.66, 15.3, t), fy = mix(150, 553, outCubic(f)), fx = 250 + 46 * Math.sin(f * 5) * (1 - f);
    // one last rock after it lands
    const th = 0.55 * Math.sin(f * 7) * (1 - f) + (t > 15.3 ? 0.2 * Math.exp(-(t - 15.3) * 7) * Math.sin((t - 15.3) * 26) : 0);
    F.cels((P) => paperDoll(P, fx, fy, th, 1.3 * outBack(ramp(14.62, 14.74, t))), cam);
    const fold = smooth(14.57, 14.71, t);
    if (fold < 1) F.cels((P) => {
      const to = [640 + (fx - cam.x) * cam.zoom, 360 + (fy - cam.y) * cam.zoom], line = [[mix(605, to[0], fold), mix(-60, to[1] - 10, fold), 1], [mix(605, to[0], fold), mix(780, to[1] + 10, fold), 1]];
      P.line(line, [16, 16], "#ffffff", { wob: 0.2 });
      P.line(line, [9, 9], VM, { wob: 0.2 });
    });
    const bend = act(t, { x: 830, foot: 780, top: 80, keys: [[14.56, 0, 0, 0], [14.9, -0.05, 0.015, 0], [15.15, 0.06, 0.03, 0], [15.38, 0.03, 0, 0]], snap: 4 });
    F.cels((P) => P.with(bend, () => M.bust(P, { t: d, fan: snap ? "chest" : "side", open: 1 - smooth(14.98, 15.14, d), yaw: mix(0.12, 0.5, smooth(14.8, 15.2, d)), shut: Math.max(blink(d, 14.83), 0.45 * smooth(15.2, 15.4, d)), look: [-0.7, 0], wind: 1.3, stream: -0.22, dx: 190, rim: "#ffffff" })), cam);
    return { bloom: 0.45, vig: 0.35 };
  }],
  // the way back: she folds down through the drawings she came by, then the sheet turns and the island unfolds round the pup
  [15.5, (F, t) => {
    const th = Math.PI * (1 - smooth(15.9, 16.38, t)), k = 1 - smooth(16.3, HOME - 0.02, t), grow = 1 - smooth(15.9, 16.24, t);
    const FOLDS = [15.6, 15.7, 15.79, 15.88], n = FOLDS.filter((b) => t >= b - 1e-6).length;
    F.plateNow = F.plate(t);
    arrival(F, t, { wind: 1.4, stream: -0.15, shut: smooth(15.5, 15.6, t), lift: 1, ...(n && { form: n, age: t - FOLDS[n - 1] }) });
    // robe and hair come off her as scraps, thickest over the swap
    if (n) F.cels((P) => { flakes(P, t - FOLDS[0] + 0.04, PUP[0], 380, 26, 900, 61, 50); flakes(P, t - FOLDS[1] + 0.04, PUP[0], 590, 34, 1000, 67, 55); });
    if (t < 15.98) return { bloom: 0.4, vig: 0.3 };
    keep(F);
    F.begin();
    hall(F, t, 452);
    F.cels((P) => farScreens(P, 452, t));
    card(F, k, th, mix(150, 700, grow), 1);
    F.cels((P) => flakes(P, t - 16.14, PUP[0], PUP[1] - 20, 34, 700, 51, 130));
    const c = 1 - smooth(16.3, HOME - 0.04, t);
    return { bloom: 0.35 * c, vig: 0.3 * c, grain: 0.03 * c, fringe: 0.012 * c, sat: 1 };
  }],
  [HOME, (F, t) => {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t >= HOME ? [0, 0] : shake(t, HITS);
  const look = SHOTS[i][1](F, t);
  // lens fringe would add blue and orange to a black, white and vermilion film
  F.end({ t, ...look, ...(t >= 2.2 && t < 15.98 && { fringe: 0 }) });
}
