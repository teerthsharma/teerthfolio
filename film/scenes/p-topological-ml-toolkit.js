// Antipode, the turner of directions. The port is thrown at the pup; every vector is turned about; the whole wind is wound into
// one torus and let go. Then the pup is back on its dock.
import * as A from "../cast/antipode.js";
import { change } from "../cast/antipode-change.js";
import { container, crane } from "../cast/antipode-port.js";
import { flying, hull, jib, lit, quay, stacks, swarm } from "../cast/antipode-shot.js";
import { BONE, ORANGE, ellipse } from "../cast/antipode-wind.js";
import { T0, loadStorm } from "../cast/antipode-space.js";
import { DUSK, aura, backArm, canyon, figureBack, grade, him, loadCanyon, pressure, quarter, sideFigure, sidePoint, sideTip, sitting, storm, swapHead } from "../cast/antipode-stage.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { strike } from "../strike.js";

export const dur = 18;
export const fps = 24;
const PUP = [634, 556]; // the pup in the plates
const INK = "#0b0708";
const IN = Math.PI - 0.6, OUT = 0.6; // rain comes the way the boxes come, until the turn at 8.125 sends both back
const HITS = [[3.5, 14], [6.79, 32, 0.2], [8.125, 26], [11.645, 13, 0.11], [13.125, 34, 0.13], [13.875, 46, 0.34]];
const STRIKES = [
  { t: 6.79, x: 800, y: 236, k: 0.8, col: "#ffd9a0", flat: 0 },
  { t: 8.125, x: 616, y: 408, k: 1.1, col: "#ffd9a0", flat: 0 },
  { t: 13.875, x: 640, y: 215, k: 1.3, col: "#ffb04a", flat: 0 },
];
const frames = (t, at, n) => t >= at - 0.001 && t < at + n / 24 - 0.001;

// ---- painted air -------------------------------------------------------------------------------------------------------------
// uB: swirl centre, swirl strength, horizon. uA.rgb the sodium glow; uA.a opens the sky; uK lightning
const BACK = `
void main() {
  vec2 p = sheet(), c = uB.xy; float hz = uB.w;
  vec2 d = p - c; float r = length(d), an = uB.z * exp(-r / 460.) + uB.z * .12;
  vec2 q = c + mat2(cos(an), sin(an), -sin(an), cos(an)) * d;
  vec2 s = q * vec2(.0024, .0052);
  float w = fbm(s * 1.4 + vec2(uT * .22, 0)), cl = fbm9(s * 1.7 + 1.6 * vec2(w, fbm(s * 1.4 + 9.)) + vec2(uT * .3, 0));
  float low = smoothstep(-140., hz, p.y);
  vec3 col = vec3(.008, .005, .008);
  col = mix(col, uA.rgb * .12, smoothstep(.44, .56, cl));
  col = mix(col, uA.rgb * .36, smoothstep(.6, .74, cl) * (.3 + .7 * low));
  col += uA.rgb * .5 * smoothstep(.06, 0., abs(cl - .6)) * low * low;
  col += uA.rgb * .24 * exp(-abs(p.y - hz) / 70.);
  col += vec3(.9, .82, .7) * uK * smoothstep(.55, .9, cl) * .8;
  // the sky torn open: bone light from the centre
  float open = uA.a * smoothstep(1., 0., r / (80. + 900. * uA.a) - .45 * fbm(vec2(atan(d.y, d.x) * 4., r * .004)));
  col = mix(col, vec3(1.06, .86, .56) * (.3 + .85 * cl * cl), clamp(open, 0., 1.));
  float ray = smoothstep(.55, .85, noise(vec2(atan(d.y, d.x) * 9. + 2.6 * fbm(q * .006), r * .006))) * uA.a * exp(-r / 520.);
  col += vec3(1., .78, .45) * ray * .4 * smoothstep(.42, .64, fbm(q * .011 + 5.)) * smoothstep(70., 300., r);
  if (p.y > hz) {
    float y = p.y - hz, z = 120. / (y + 8.); vec2 g = vec2((p.x - 640.) * z, z * 190.);
    col = mix(vec3(.06, .026, .014), vec3(.01, .006, .01), smoothstep(0., 170., y));
    float wet = smoothstep(.42, .72, fbm(vec2(g.x * .006, g.y * .012)));
    float rip = noise(vec2(p.x * .03, p.y * .42 - uT * 3.));
    for (int i = 0; i < 6; i++) { float fx = 70. + 228. * float(i) + 40. * hash(vec2(float(i), 2.)); col += uA.rgb * wet * exp(-abs(p.x - fx + 26. * (rip - .5)) / (14. + y * .12)) * (.18 + .5 * rip) * smoothstep(240., 0., y); }
    float lane = smoothstep(9., 4., abs(abs(g.x) - 170.)) + smoothstep(9., 4., abs(abs(g.x) - 420.));
    col += uA.rgb * .3 * lane * smoothstep(4., 40., y) * step(.35, fract(g.y * .006));
    col += vec3(1.1, 1., .85) * uA.a * wet * .25;
  }
  col *= .9 + .2 * fbm(p * vec2(.4, .16));
  o = vec4(max(col, 0.), 1);
}`;
// uB: slant in radians, centre and radius of held air; uK the moment it was held. uA.a amount
const RAIN = `
void main() {
  vec2 p = sheet(); float c = cos(uB.x), s = sin(uB.x); vec2 q = mat2(c, -s, s, c) * p; vec3 col = vec3(0);
  float held = step(distance(p + (fbm(p * .02) - .5) * 90., uB.yz), uB.w), T = mix(uT, uK, held);
  for (int i = 0; i < 3; i++) {
    float f = float(i), k = 1. + f * .9;
    vec2 g = vec2(q.x - T * (2300. - 500. * f), q.y) / vec2(150. * k, 9. * k);
    vec2 id = floor(g); vec2 u = fract(g) - .5; float h = hash(id + f * 17.);
    if (h < .2) col += mix(uA.rgb, vec3(1., .92, .8), max(h * 3., held)) * (1. + held) * smoothstep(mix(.5, .08, held), 0., abs(u.x)) * smoothstep(mix(.16, .34, held), .02, abs(u.y)) * (.5 - .12 * f);
  }
  o = vec4(col * uA.a, 0);
}`;
// the dock; e paints the pup out with the clean column of deck beside it, so the hero never stands on a second seal
const DOCK = `
uniform sampler2D uTex;
vec3 dock(vec2 s, float e) {
  vec2 q = abs(s - vec2(636, 546)) / vec2(80, 86);
  float m = e * smoothstep(1.04, .94, pow(pow(q.x, 4.) + pow(q.y, 4.), .25));
  vec2 uv = s / vec2(1280, 720), side = vec2(555. / 1280., uv.y);
  uv = 1. - abs(mod(uv, 2.) - 1.); uv.y = 1. - uv.y; side.y = 1. - side.y;
  return mix(texture(uTex, uv).rgb, texture(uTex, side).rgb, m);
}`;
const BARE = DOCK + `
void main() { o = vec4(dock(sheet(), uA.a), 1); }`;
// the live world winding up round the pup, night coming in with it. uB: pivot, twist, night
const TURN = DOCK + `
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d);
  float an = uB.z * smoothstep(70., 460., r);
  vec3 c = dock(uB.xy + mat2(cos(an), sin(an), -sin(an), cos(an)) * d, uA.a); float l = dot(c, vec3(.3, .59, .11));
  vec3 n = mix(vec3(.014, .008, .012), vec3(.55, .2, .03), smoothstep(.5, .9, l));
  n += vec3(.9, .8, .65) * smoothstep(.9, .99, l) * .35;
  float k = uB.w * smoothstep(58., 118., r + 36. * (fbm(p * .02 + uT) - .5));
  c = mix(c, n, k);
  c = mix(c, vec3(.09, .03, .015), smoothstep(.04, .16, min(c.r, c.b) - c.g) * uB.w);
  c += vec3(1., .42, .05) * uB.w * exp(-abs(r - 100.) / 30.) * .3;
  o = vec4(c * uK, uK);
}`;

const sky = (F, t, { cam = {}, c = [640, 200], swirl = 0, hz = 560, open = 0, flash = 0, glow = "#ff7a14" } = {}) => F.sky("BACK", { t, a: glow, aa: open, b: [c[0], c[1], swirl, hz], k: flash, ...cam });
const rain = (F, t, k = 1, slant = IN, [x, y, r, at] = [0, 0, 0, 0]) => F.sky("RAIN", { t, a: "#c4bcae", aa: k, b: [slant, x, y, r], k: at, blend: "add" });
const port = (F, t, cam, o = {}, q = {}) => { sky(F, t, { cam, glow: "#8b8684", ...o }); F.cels((P) => quay(P, { t, ...q }), cam); };
const lightning = (t, at) => (t >= at && t < at + 0.3 ? Math.exp(-(t - at) * 14) : 0);

// an impact card: one flat colour and the other bursting out of a point
// the air darkened behind him, so the figure does not flatten into the orange field
const shade = (P, x, y, rx, ry, a = 0.6) => P.fill(ellipse(x, y, rx, ry, 24), { col: "#0a0507", a1: a, soft: 150, wob: 0 });
const card = (P, one, two, x, y) => {
  P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: one });
  for (let i = 0; i < 40; i++) { const an = (i / 40) * 6.283 + 0.1 * hash(i), r = 150 + 130 * hash(i + 4); P.fill([[x + r * Math.cos(an), y + r * Math.sin(an), 1], [x + 1100 * Math.cos(an - 0.05 * hash(i + 8)), y + 1100 * Math.sin(an - 0.05 * hash(i + 8)), 1], [x + 1100 * Math.cos(an + 0.05 * hash(i + 9)), y + 1100 * Math.sin(an + 0.05 * hash(i + 9)), 1]], { col: two, wob: 0 }); }
};
const ring = (P, x, y, age, r, col, squash = 0.4, w = 14, r0 = 0) => { if (age < 0 || age > 0.7) return; const R = r0 + r * outCubic(age / 0.7), k = 1 - age / 0.7, q = ellipse(x, y, R, R * squash, 40); P.line([...q, q[0], q[1]], w * k, col, { a1: k, wob: 1.5 }); };
// the cone of air a flung box leaves: from its rear face (x, y, h half high) flaring back toward the touch (x0, y0, H), torn at the mouth
const wake = (P, x, y, h, x0, y0, H, t) => {
  const mouth = Array.from({ length: 13 }, (_, i) => { const v = i / 6 - 1, b = i % 2 ? 70 + 50 * hash(i + Math.floor(t * 24)) : 0; return [x0 + 70 * v * v + b, y0 + v * H, 1]; });
  P.fill([[x, y - h, 1], ...mouth, [x, y + h, 1]], { col: "#f4ecdc", col2: "#ffb46a", grad: [x0, y0, x, y], a1: 0.82, ink: INK, inkW: 6, wob: 1.5 });
  for (let i = 0; i < 9; i++) { const v = (i - 4) / 4.6; P.line([[x, y + v * h], [mix(x, x0, 0.9), y + mix(v * h, y0 - y + v * H, 0.9)]], [2, i % 2 ? 22 : 13], i % 2 ? ORANGE : INK, { a1: 0.85, wob: 0 }); }
  const q = ellipse(mix(x, x0, 0.45), mix(y, y0, 0.45), mix(h, H, 0.45) * 0.22, mix(h, H, 0.45) * 1.25, 30);
  for (const [w, col] of [[20, INK], [11, BONE]]) P.line([...q, q[0], q[1]], w, col, { wob: 0 });
};
const rimLight = "#ff8a1f";
// the light he stands against
const lamp = (P, x, y, rx, ry, a1) => P.fill(ellipse(x, y, rx, ry, 28), { col: [1.1, 0.5, 0.07], add: 1, a1, soft: 190, wob: 0 });

// the world shakes; what is drawn in here does not
const steady = (F, draw) => { const j = F.jolt; F.jolt = [0, 0]; draw(); F.jolt = j; };
// the cast's bust with our head on it, under the back light
const bust = (P, o, head, tint = [0.68, 0.6, 0.74]) => A.bust(swapHead(grade(P, tint), { t: o.t, wind: o.wind, ...head }, grade(P, tint.map((v) => v + (1 - v) * 0.45))), { ...o, t: o.t * 0.35, hands: false });

// three of the caught boxes come round past the lens, k 0..1 carrying them out of the frame
function nearBoxes(P, k, t) {
  [[30, 150, 430, -1], [1265, 300, 540, 1], [70, 655, 370, -1]].forEach(([x, y, w, side], i) => {
    const X = x + side * 150 * k, Y = y + (y - 330) * 0.3 * k, W = w * (0.85 + 0.4 * k);
    for (let j = 0; j < 5; j++) { const v = (j - 2) * W * 0.11; P.line([[X - side * W * 0.3, Y + v], [mix(X, 640, 0.55), mix(Y, 300, 0.55) + v * 0.5]], [12, 0], j % 2 ? BONE : ORANGE, { a1: 0.85 * (1 - k * 0.5), wob: 0 }); }
    container(P, { x: X, y: Y, w: W, ang: side * (0.25 + 0.5 * k) + i * 0.3 + 0.06 * Math.sin(t * 9 + i), back: true });
  });
}

// ---- the shots, in order: [start, draw] --------------------------------------------------------------------------------------
const SHOTS = [
  // the live dock. The pup rests; then the world starts to turn round it
  [0, (F, t) => {
    const k = smooth(0.85, 1.7, t), z = mix(1, 2.15, inCubic(ramp(0.75, 1.75, t)) * 0.7 + 0.3 * k);
    const cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 44, k), zoom: z, roll: -0.09 * k };
    if (t > 1.3) sky(F, t, { cam, c: PUP, swirl: 1.4, hz: 660 });
    F.sky("TURN", { t, tex: F.plate(t), aa: 0, b: [PUP[0], PUP[1], 1.4 * inCubic(ramp(0.8, 1.9, t)), k], k: 1 - 0.45 * smooth(1.3, 1.7, t), x: cam.x, y: cam.y, zoom: z, blend: "over" });
    if (t > 0.8) {
      F.cels((P) => swarm(P, { x: PUP[0], y: PUP[1], t, n: 22, r0: 560, r1: 90, spin: 1, a1: smooth(0.85, 1.25, t), size: 0.75, flip: t >= 1.5 ? Math.PI : 0 }), cam);
      rain(F, t, 0.7 * k);
    }
    return { bloom: 0.9 * k, vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: mix(1.05, 0.72, k), bars: 0.08 * k };
  }],
  // the change: the pup lights up and its own outline is drawn out into the figure
  [1.7, (F, t) => {
    const a = t - 1.7, g = smooth(0.08, 0.6, a), to = { x: 640, y: 638, h: 610 };
    const o = outCubic(g), cam = { x: mix(PUP[0], 640, o), y: mix(PUP[1] - 44, 372, o), zoom: mix(2.15, 1.06, o), roll: mix(-0.09, 0, o) };
    sky(F, t, { cam, c: PUP, swirl: 1.4 + a, hz: 660 });
    F.sky("TURN", { t, tex: F.plate(t), aa: 1, b: [PUP[0], PUP[1], 1.4 * inCubic(ramp(0.8, 1.9, t)), 1], k: 0.55 * (1 - smooth(0, 0.45, a)), x: cam.x, y: cam.y, zoom: cam.zoom, blend: "over" });
    F.cels((P) => {
      P.fill([[PUP[0] - 50 - 60 * g, PUP[1] + 40, 1], [PUP[0] - 130 * g - 20, -80], [PUP[0] + 130 * g + 20, -80], [PUP[0] + 50 + 60 * g, PUP[1] + 40, 1]], { col: [1.2, 0.5, 0.06], add: 1, a1: 0.42 * smooth(0, 0.3, a), soft: 46, wob: 3 });
      swarm(P, { x: PUP[0], y: PUP[1] - 150 * g, t: t * 1.4, n: 20, r0: 420, r1: 100, pull: 0.7, spin: -1, flip: Math.PI, size: 0.9 });
      if (a < 0.62) change(P, { ...to, g, gold: smooth(0.5, 0.62, a) });
      else {
        const body = (Q, rim, tint) => him(Q, { ...to, t: twos(t), rim, tint, pitch: 0.1 * smooth(0.62, 0.9, a), head: { open: 0.55 * smooth(0.66, 0.8, a), grin: 0.4 } });
        body(P, rimLight, [0.78, 0.7, 0.8]);
        const k = 1 - smooth(0.62, 0.86, a);
        if (k > 0) body(lit(P, [2.2, 1.5, 0.55], k), null, [1, 1, 1]);
      }
      burst(P, a - 0.16, PUP[0], PUP[1], 22, 380, BONE, 3);
      ring(P, PUP[0], PUP[1] + 36, a - 0.12, 420, [2.2, 1.3, 0.4]);
    }, cam);
    rain(F, t, 0.8);
    return { bloom: 0.95, bars: 0.08 };
  }],
  // the light burns off him in the port; the hair goes back in one stroke
  [2.625, (F, t) => {
    const a = t - 2.625, cam = { x: 648, y: mix(236, 228, outCubic(a / 0.7)), zoom: mix(1.03, 1.13, outCubic(a / 0.7)), roll: 0.03 };
    port(F, t, { ...cam, zoom: 1.15 }, { hz: 540, c: [640, 250], swirl: 0.5 });
    const d = twos(t, 24), comb = 1 - smooth(2.72, 3.14, d), pitch = mix(0.18, 0.08, outCubic(a / 0.6));
    rain(F, t, 1);
    F.cels((P) => { lamp(P, 690, 230, 320, 300, 0.5); burst(P, a, 640, 420, 34, 620, ORANGE, 11); }, cam);
    steady(F, () => F.cels((P) => bust(P, { t: twos(t), pitch, wind: 0.6 + 2.4 * Math.exp(-a * 3) }, { comb, open: 0, grin: 0.3 }), cam));
    F.cels((P) => pressure(P, { x: 640, y: 760, r: 520, t, k: smooth(0, 0.5, a), crack: 0, seed: 40 }), cam);
    rain(F, t, 0.18);
    return { bloom: 1.15, bars: 0.1 };
  }],
  // the eyes. Shut; then orange
  [3.25, (F, t) => {
    const a = t - 3.25, d = twos(t, 24), o = outBack(ramp(3.46, 3.58, d));
    const cam = { x: 662, y: 236, zoom: mix(1.5, 1.8, outCubic(a / 0.9)), roll: -0.07 };
    sky(F, t, { cam: { ...cam, zoom: 1.6 }, c: [660, 205], swirl: 0.3, hz: 900, glow: "#c2400a" });
    F.cels((P) => lamp(P, 700, 220, 330, 300, 0.36), cam);
    steady(F, () => F.cels((P) => bust(P, { t: twos(t), wind: 1.2, pitch: 0.12 }, { open: 0.62 * o, grin: smooth(3.8, 4.02, d), glow: t < 3.5 ? 1 : 1.25 + 0.9 * Math.exp(-(t - 3.5) * 5) }, [0.66, 0.56, 0.72]), cam));
    F.cels((P) => pressure(P, { x: 640, y: 720, r: 520, t, k: 1, crack: 0, seed: 40 }), cam);
    if (t >= 3.5) F.sky("SPEED", { t, a: "#ff7a14", aa: 0.3 * (1 - ramp(3.56, 3.86, t)), b: [700, 300, 0.7, 0], blend: "over" });
    rain(F, t, 0.45);
    return { bars: 0.09, bloom: 1.15, vig: 0.66, flash: frames(t, 3.5, 1) ? 0.5 : 0, flashC: [1, 0.5, 0.16], zoomBlur: t >= 3.5 ? 0.06 * Math.exp(-(t - 3.5) * 10) : 0, zoomAt: [0.54, 0.58], fade: 0.6 * (1 - smooth(3.25, 3.34, t)) };
  }],
  // looking up at him: boots first, his eyes elsewhere; the head comes round late and finds the lens
  [4.125, (F, t) => {
    const a = t - 4.125, u = outCubic(ramp(0, 0.72, a)), d = twos(t, 24), bg = { x: 640, y: mix(440, 312, u), zoom: 1.12, roll: -0.09 };
    port(F, t, bg, { hz: 570, c: [660, 200], swirl: 0.8, flash: lightning(t, 4.45) }, { lean: 0.05 });
    // the lens starts at his boots and climbs to his face
    const cam = { x: mix(604, 610, u), y: mix(450, 364, u) - 8 * ramp(5.0, 5.7, t), zoom: mix(1.52, 1.38, u) + 0.09 * ramp(4.85, 5.7, t), roll: mix(0.08, 0.03, u) };
    rain(F, t, 0.8);
    F.cels((P) => {
      // the lamp of the port behind him, so that he is a dark shape with one edge lit
      P.fill(ellipse(604, 330, 250, 420, 24), { col: [1, 0.45, 0.05], add: 1, a1: 0.42, soft: 210, wob: 0 });
      P.fill(ellipse(604, 210, 120, 150, 24), { col: [1.3, 0.75, 0.2], add: 1, a1: 0.3, soft: 120, wob: 0 });
      swarm(P, { x: 604, y: 470, t: t * 0.35, n: 14, r0: 800, r1: 300, pull: 0.3, spin: -1, flip: Math.PI, size: 1.2 });
      P.fill(ellipse(604, 664, 250, 24, 24), { col: "#050308", a1: 0.8, soft: 16, wob: 0 });
      pressure(P, { x: 604, y: 664, r: 340, t, k: smooth(4.3, 4.9, t), crack: smooth(4.7, 4.95, t), seed: 9 });
    }, cam);
    steady(F, () => F.cels((P) => {
      // low eye: what is near the ground is large, the head small and far
      P.with((x, y) => { const v = (660 - y) / 500, k = 1.25 - 0.36 * v; return [604 + (x - 604) * k, 660 - (660 - y) * (1.08 - 0.05 * v), k]; }, () => {
        const turn = smooth(4.88, 5.3, d), lit2 = smooth(5.12, 5.22, d);
        aura(P, { x: 604, y: 664, h: 540, t, k: smooth(4.3, 4.8, t), seed: 4 });
        quarter(P, { x: 604, y: 660, h: 540, t: twos(t), wind: 1.5, yaw: mix(0.66, -0.08, turn), pitch: mix(-0.04, 0.13, turn), roll: -0.04 * turn, face: { open: mix(0.34, 0.66, lit2), grin: smooth(5.4, 5.6, d), glow: 1 + 0.6 * lit2 } });
      });
    }, cam));
    F.cels((P) => ring(P, 604, 662, t - 4.92, 620, [1.8, 0.9, 0.2], 0.16, 8, 260), cam);
    rain(F, t, 0.15);
    return { bars: 0.07, bloom: 1.05, vig: 0.62 };
  }],
  // behind him: the storm picks up a box and throws it at his back
  [5.7, (F, t) => {
    const a = t - 5.7, stop = 6.79, k = 0.5 * outCubic(ramp(5.7, 6.15, t)) + 0.5 * inCubic(ramp(6.15, stop, t)), still = t >= stop, T = still ? stop : t;
    const cam = { x: 648 + 12 * a, y: 356, zoom: mix(1.0, 1.04, ramp(5.7, 7, t)), roll: -0.06 };
    sky(F, T, { cam: { ...cam, zoom: 1.12 }, c: [900, 140], swirl: 0.7 + T - 5.7, hz: 520, glow: "#8b8684", flash: lightning(t, 5.9) });
    F.cels((P) => hull(P, T), { ...cam, zoom: 1.04 });
    // the thrown one: in from off the top right at one speed, then nothing
    const come = ramp(6.2, stop, t), e = still ? Math.exp(-(t - stop) * 13) * Math.cos((t - stop) * 34) : 0;
    const X = mix(1760, 1086, come) + 30 * e, Y = mix(-170, 238, come), W = 390, ang = -0.14;
    F.cels((P) => {
      flying(P, { x: 760, y: 90, t: T, n: 4, r: 500, size: 0.8 });
      // two more boxes, one far to near from the left, one from below right
      for (const [x0, y0, w0, x1, y1, w1, a1, seed] of [[560, 50, 36, 640, 130, 170, 0.34, 3], [1360, 700, 60, 1150, 590, 290, -0.3, 8]]) {
        const bx = mix(x0, x1, k), by = mix(y0, y1, k), bw = mix(w0, w1, k), dx = (x0 - x1) * 1.6, dy = (y0 - y1) * 1.6 - 60;
        for (let i = 0; i < 7 && !still; i++) { const ox = (hash(i + seed) - 0.5) * bw, oy = (hash(i + seed + 5) - 0.5) * bw * 0.5; P.line([[bx + ox, by + oy], [bx + ox + dx, by + oy + dy]], [7, 0], i % 2 ? BONE : ORANGE, { a1: 0.75, wob: 0 }); }
        container(P, { x: bx, y: by, w: bw, ang: a1 + (still ? 0 : (1 - k) * 1.2), back: true });
      }
      // the jib falls toward him from above and stops dead
      const swing = still ? 1 : ramp(5.75, stop, t) ** 1.6, ja = mix(3.45, 2.95, swing), px = 1280, py = -40;
      if (!still) for (let i = 0; i < 4; i++) P.line(Array.from({ length: 5 }, (_, j) => { const u = ja + 0.06 + j * 0.07 * swing, R = 300 + 80 * i; return [px + R * Math.cos(u), py + R * Math.sin(u)]; }), [8, 5, 0], i % 2 ? BONE : ORANGE, { a1: 0.85, wob: 0 });
      jib(P, px, py, ja, 560);
      if (come > 0 && !still) for (let i = 0; i < 10; i++) { const ox = (hash(i) - 0.3) * W * 0.8, oy = (hash(i + 5) - 0.5) * W * 0.5; P.line([[X + ox, Y + oy], [X + ox + 520 + 300 * hash(i + 9), Y + oy - 320 - 180 * hash(i + 9)]], [12, 0], i % 2 ? BONE : ORANGE, { a1: 0.8, wob: 0 }); }
      // squashed against the air it stops in, then sprung back
      const face = X - W / 2;
      P.with((p, q) => [face + (p - face) * (1 - 0.26 * e), Y + (q - Y) * (1 + 0.2 * e)], () => container(P, { x: X, y: Y, w: W, ang, back: true }));
      // the gap itself: pressed rings of air between the tips and the steel
      if (still) for (let i = 0; i < 3; i++) { const R = 46 + 22 * i + 4 * Math.sin(t * 40 + i); P.line(Array.from({ length: 9 }, (_, j) => [846 - 10 * i - R * 0.3 * Math.cos((j - 4) * 0.34), 218 + R * 1.3 * Math.sin((j - 4) * 0.34) + R * 0.2]), [0, 9 - 2 * i, 0], i % 2 ? ORANGE : BONE, { wob: 0 }); }
      ring(P, 846, 226, t - stop, 620, [2.4, 1.7, 0.9], 1, 18);
      burst(P, t - stop, 846, 226, 30, 500, BONE, 21);
    }, cam);
    rain(F, t, 1.2, IN, still ? [880, 340, 3000, stop] : undefined);
    const bob = 6 * Math.sin(T * 2.2);
    steady(F, () => F.cels((P) => {
      lamp(P, 440, 300, 300, 370, 0.48);
      P.fill(ellipse(440, 668, 210, 22, 24), { col: "#050308", a1: 0.8, soft: 14, wob: 0 });
      // the head comes round late; then the one arm, not far, and the steel stops at the finger
      const d = twos(t, 24), turned = smooth(6.46, 6.86, d), up = smooth(6.26, 6.66, d);
      figureBack(grade(P, DUSK), { x: 440, y: 668 + bob * 0.3, h: 720, pose: backArm(up), t: twos(T) * 0.45, wind: 1.5, glance: 0.02 + 0.66 * turned, face: { open: mix(0.46, 0.68, turned), grin: 0.7 * turned, glow: 1.3 + 0.4 * turned }, skin: grade(P, [0.8, 0.72, 0.82]) });
    }, cam));
    // one box goes right across the lens before the hand comes up to meet the rest
    const u = ramp(5.74, 6.28, t);
    if (u > 0 && u < 1) F.cels((P) => {
      const X = mix(1680, -420, u), Y = mix(80, 30, u);
      for (let i = 0; i < 9; i++) { const y = Y - 170 + 42 * i; P.line([[X + 200, y], [X + 700 + 200 * hash(i), y - 30]], [16, 0], i % 2 ? BONE : ORANGE, { a1: 0.6, wob: 0 }); }
      container(P, { x: X, y: Y, w: 560, ang: 0.3 - 0.7 * u, back: true });
    }, cam);
    rain(F, t, 0.22, IN, still ? [880, 340, 3000, stop] : undefined);
    return { bars: 0.09, flash: frames(t, stop, 1) ? 0.14 : 0, zoomBlur: t >= stop ? 0.05 * Math.exp(-(t - stop) * 11) : 0.022 * k, zoomAt: [0.66, 0.42] };
  }],
  // two fingers, a hand's breadth of air, and the vector goes round
  [7.0, (F, t) => {
    const a = t - 7.0, go = 8.125, out = outCubic(ramp(go + 1 / 24, go + 0.37, t)), kick = outCubic(ramp(go + 1 / 24, go + 0.22, t));
    // the box keeps leaning on the two fingers, shuddering, until it is sent back
    const creep = ramp(7.0, go, t), shud = t < go ? creep * Math.sin(t * 77) : 0;
    const cam = { x: 660 + 24 * a - 64 * kick, y: 360, zoom: mix(1.0, 1.09, ramp(7, 8.3, t)), roll: 0.07 - 0.05 * smooth(7.45, 8.0, t) };
    sky(F, t, { cam: { ...cam, zoom: 1.7 }, c: [560, 300], swirl: 1.2 + a * 0.4, hz: 660 });
    F.cels((P) => stacks(P, { y: 700, x0: -200, x1: 1500, w: 190, h: 70, seed: 77, haze: 0.28, max: 4 }), { ...cam, zoom: 1 + (cam.zoom - 1) * 0.3 });
    // the far port he sends it back to
    F.cels((P) => { for (let i = 0; i < 5; i++) crane(P, { x: 720 + 150 * i, y: 556, h: 110 + 50 * hash(i + 3), lean: 0.03 * Math.sin(t * 3 + i), col: "#1d2230", rim: "#ff8a1f", boom: i % 2 ? 1 : -1 }); stacks(P, { y: 560, x0: 640, x1: 1480, w: 46, h: 13, seed: 12, haze: 0.8, max: 4 }); }, cam);
    // the whole port's cargo comes at him, and at the flick the whole of it goes back the way it came
    const wave = (P) => {
      for (const [x0, y0, w, v] of [[900, 170, 120, 1], [1150, 128, 80, 0.7], [520, 130, 66, 0.55], [1190, 610, 170, 1.3], [760, 590, 92, 0.8], [330, 200, 90, 0.75]]) {
        const s = t < go ? -150 * v * (Math.min(t, go) - 7.6) : 900 * v * (t - go) - 150 * v * (go - 7.6), x = x0 + s, d = t < go ? 1 : -1;
        for (let j = 0; j < 3; j++) P.line([[x + d * w * 0.5, y0 + (j - 1) * w * 0.16], [x + d * w * (t < go ? 1.5 : 3.2), y0 + (j - 1) * w * 0.2]], [w * 0.05, 0], j % 2 ? BONE : ORANGE, { a1: 0.75, wob: 0 });
        container(P, { x, y: y0, w, ang: (t < go ? -0.12 : 0.16) * v + 0.05 * Math.sin(t * 9 + w), back: t < go });
      }
    };
    // he stands side on and does not look up: lids half down, the arm out, one finger laid against the air before the steel
    const d = twos(t, 24), load = smooth(7.84, 8.04, d), flick = outBack(ramp(go, go + 0.14, d)), sent = smooth(go, go + 0.16, d);
    const who = { x: 334 - 14 * smooth(7.0, 7.45, t) + 0.6 * shud, y: 1087 + 0.6 * shud, h: 1180 };
    const arm = { spine: [[610, 540], [716, 660], [812, 480]], ang: t < go ? 1.4 + 0.12 * load : 1.4 - 0.22 * flick, s: 1.05 };
    const man = { ...who, t: twos(t), wind: 1.3, arm, face: { open: mix(0.4, 0.72, sent), grin: 0.25 + 0.7 * sent, glow: 1.2 + 0.5 * sent } };
    if (frames(t, go, 2)) {
      F.cels((P) => {
        card(P, "#f4ecdc", INK, 616, 408);
        const whole = { ...who, x: who.x + 90, h: who.h * 0.9 };
        sideFigure(lit(P, INK, 1, 5), { ...man, ...whole });
        P.fill([[706, 176], [740, 182], [766, 196], [782, 214], [752, 226], [722, 206]].map(([X, Y]) => [...sidePoint(X, Y, whole), 1]), { col: "#f4ecdc", wob: 0 });
        container(P, { x: 1070, y: 408, w: 660, ang: -0.16, col: INK, dark: INK, lit: INK, mark: "#f4ecdc", rim: INK });
      }, cam);
      return { grain: 0.06, bloom: 0, bars: 0.06 };
    }
    F.cels((P) => {
      wave(P);
      if (t >= go) wake(P, mix(mix(1230, 1184, creep), 1052, out) - mix(900, 230, out) * 0.46, mix(404, 452, out), mix(900, 230, out) * 0.24, 600, 404, 215, t);
      const bx = mix(mix(1230, 1184, creep) + 6 * shud, 1052, out), by = mix(400 + 4 * shud, 452, out), bw = mix(900, 230, out);
      if (t >= go) for (let i = 0; i < 9; i++) { const v = (hash(i + 4) - 0.5) * bw * 0.5; P.line([[bx - bw * 0.4, by + v], [mix(bx, 560, 0.35 + 0.5 * out), mix(by, 380, out) + v * 2.4]], [10 * (1 - out) + 4, 0], i % 2 ? BONE : ORANGE, { a1: 0.85, wob: 0 }); }
      container(P, { x: bx, y: by, w: bw, ang: -0.04 + 0.012 * shud - 0.3 * out, back: t < go });
      lamp(P, who.x + 20, 250, 280, 310, 0.34);
      steady(F, () => sideFigure(P, { ...man, tint: [0.72, 0.62, 0.76] }));
      // the air held between the tip and the steel
      const tip = sideTip(arm, who);
      for (let i = 0; i < 4; i++) { const R = 30 + 30 * i + 5 * Math.sin(t * 17 + i); P.line(Array.from({ length: 9 }, (_, j) => [tip[0] + 74 - R * 0.34 * Math.cos((j - 4) * 0.34), tip[1] + 12 + R * 1.5 * Math.sin((j - 4) * 0.34)]), [0, 8 - i, 0], i % 2 ? ORANGE : BONE, { a1: (0.9 - 0.2 * i) * (1 - out), wob: 0 }); }
      P.fill(ellipse(tip[0] + 46, tip[1] + 6, 6, 44, 14), { col: [2.2, 1.1, 0.2], add: 1, a1: 0.65 * (1 - out), soft: 18, wob: 0 });
      ring(P, 640, 408, t - go, 760, [2.4, 1.8, 1], 1, 22);
      burst(P, t - go, 640, 408, 36, 660, ORANGE, 31);
    }, cam);
    if (t >= go) F.sky("SPEED", { t, a: "#ffd9a0", aa: 0.7, b: [620, 400, 0.4, 0], blend: "over" });
    rain(F, t, 1, t < go ? IN : OUT, t < go ? [606, 408, 270, 6.79] : undefined);
    return { bars: 0.06, bloom: 1.05, zoomBlur: t >= go ? 0.13 * Math.exp(-(t - go) * 9) : 0, zoomAt: [0.5, 0.45] };
  }],
  // one move down the canyon: after the box, his stride past the lens, every arrow turned about, and round him to the storm (cast/antipode-stage.js)
  [8.5, canyon],
  // the reversed storm, one move on his face: thrown back as it swells behind him, in again for the breath, the blow (cast/antipode-space.js)
  [T0, (F, t) => {
    const look = storm(F, t), after = t - 13.125;
    if (after >= 1 / 24 - 0.001) F.cels((P) => nearBoxes(P, outCubic(after / 0.75), t));
    return look;
  }],
  // let go
  [13.875, (F, t) => {
    const a = t - 13.875, k = outCubic(a / 1.5), cam = { x: 640, y: mix(330, 356, k), zoom: mix(1.14, 1.0, outCubic(a / 0.5)) };
    if (frames(t, 13.875, 3)) {
      const white = !frames(t, 13.875 + 2 / 24, 1), one = white ? "#f4ecdc" : INK, two = white ? INK : "#ff7a14";
      F.cels((P) => {
        card(P, one, two, 640, 300);
        sitting(lit(P, two, 1, 4), { x: 640, y: 560, h: 660, t: 13.875, wind: 0.6 });
        container(lit(P, two, 1, 3), { x: 640, y: 668, w: 520, ang: 0 });
      });
      return { grain: 0.06, bloom: 0 };
    }
    sky(F, t, { cam, c: [640, 220], swirl: -2.2 * (1 - k), hz: 560, open: k });
    const over = 0.34 * smooth(0.22, 0.45, a) * (1 - 0.6 * smooth(0.8, 1.5, a)), thrown = inCubic(ramp(0.12, 0.95, a));
    F.cels((P) => quay(P, { t, lean: over + 0.05 * Math.exp(-a * 1.5) * Math.cos(a * 9) }), cam);
    F.cels((P) => {
      A.gale(P, { x: 640, y: 215 + 170 * thrown, r: 740 + 1100 * thrown, t, charge: 1 - smooth(0.82, 0.98, a), tilt: 0.92 - 0.3 * thrown, roll: -0.07, halo: 0.5 * (1 - smooth(0.2, 0.5, a)) });
      for (let i = 0; i < 44; i++) { const an = (i / 44) * 6.283 + hash(i) * 0.14, R = 90 + (520 + 420 * hash(i + 6)) * outCubic(a * 0.75), L = (80 + 90 * hash(i + 2)) * (1 - ramp(0.6, 1.5, a)); if (L > 8) A.arrow(P, { x: 640 + R * Math.cos(an), y: 215 + R * 0.7 * Math.sin(an), ang: an, len: L, w: L * 0.09, col: i % 3 ? ORANGE : BONE }); }
      flying(P, { x: 640, y: 250, t: 13.0 - a, n: 9, r: 470, squash: 0.42, size: 0.85, out: 1.3 * outCubic(a / 1.2), back: true });
      // the port is blown back along the rings: two jibs torn outward, near boxes flung past the lens
      const o = outCubic(a / 1.1);
      jib(P, 250 - 210 * o, 560, -1.35 - 1.15 * o, 360);
      jib(P, 1030 + 210 * o, 560, -1.8 + 1.15 * o, 360);
      for (let i = 0; i < 5; i++) {
        const an = [3.5, 5.9, 2.75, 0.35, 4.3][i], R = 170 + (330 + 90 * i) * o, X = 640 + R * 1.25 * Math.cos(an), Y = 300 + R * 0.75 * Math.sin(an), w = 70 + 250 * o * (0.6 + 0.6 * hash(i + 3));
        for (let j = 0; j < 4; j++) P.line([[X + (j - 1.5) * w * 0.12, Y], [mix(X, 640, 0.45) + (j - 1.5) * 20, mix(Y, 300, 0.45)]], [9, 0], j % 2 ? BONE : ORANGE, { a1: 0.8 * (1 - o * 0.6), wob: 0 });
        container(P, { x: X, y: Y, w, ang: an + a * (i % 2 ? 2.4 : -2), back: true });
      }
      P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: "#0a0507", a1: 0.52 * smooth(0.12, 0.6, a), wob: 0 });
      shade(P, 640, 440, 310, 340, 0.72);
      // the one box that does not fly: it hangs where he put it
      container(P, { x: 640, y: 668 + 5 * Math.sin(t * 3), w: 520, ang: 0, col: "#8c8273", dark: "#3c3430", lit: "#c9bca8", mark: "#574a42" });
      burst(P, a - 0.13, 640, 215, 46, 900, BONE, 50);
    }, cam);
    // it is coming apart behind him and he is not looking: head down and aside, eyes shut, then the one opens
    const d = twos(t, 24), up = smooth(14.42, 14.56, d), grow = 1 + 0.06 * smooth(14.0, 14.75, t);
    steady(F, () => F.cels((P) => {
      const y = 560 + 5 * Math.sin(t * 3);
      aura(P, { x: 640, y: y + 40, h: 540 * grow, t, seed: 11 });
      sitting(P, { x: 640, y, h: 660 * grow, t: twos(t), tint: [0.6, 0.51, 0.66], wind: 2.6 * Math.exp(-a) + 1, yaw: mix(-0.38, -0.08, up), pitch: mix(0.2, 0.08, up), roll: mix(-0.06, 0.08, up), face: { open: 0.66 * up, grin: 0.7, glow: 1 + 0.6 * up } });
    }, cam));
    F.cels((P) => nearBoxes(P, outCubic(a / 0.875), t));
    rain(F, t, 1.2 * (1 - smooth(0.4, 1.2, a)), OUT);
    return { flash: frames(t, 14.0, 1) ? 0.25 : 0, flashC: [1, 0.93, 0.8], bloom: 1.05 - 0.15 * k, zoomBlur: 0.055 * Math.exp(-(a - 0.125) * 6), zoomAt: [0.5, 0.3], fade: 0 };
  }],
  // after: the sky open, the wind spent, its last arrows falling round him
  [14.75, (F, t) => {
    const a = t - 14.75, cam = { x: 620 - 18 * a, y: mix(372, 352, a / 0.75), zoom: mix(1.1, 1.18, a / 0.75), roll: -0.05 };
    port(F, t, { ...cam, zoom: 1.08 }, { c: [350, 90], hz: 580, open: 0.72 - 0.1 * a }, { near: false });
    F.cels((P) => {
      for (let i = 0; i < 16; i++) { const x = 40 + 1200 * hash(i + 2), y = -60 + 700 * hash(i + 12) + 90 * a * (0.5 + hash(i + 5)); A.arrow(P, { x: x + 10 * Math.sin(t * 2 + i), y, ang: Math.PI / 2 + 0.5 * Math.sin(t * 1.7 + i), len: 34 + 40 * hash(i + 7), w: 4 + 3 * hash(i), col: i % 3 ? ORANGE : BONE, a1: 0.85, glow: 0.4 }); }
    }, cam);
    F.cels((P) => {
      jib(P, 40 - 30 * a, 520, -1.9 - 0.3 * a, 330);
      // box on box, square, every arrow the same way, one after another
      [[190, 640, 14.62], [1040, 640, 14.74], [190, 542, 14.86], [1040, 542, 14.98], [190, 444, 15.1], [1040, 444, 15.22], [1275, 640, 15.3]].forEach(([x, y, at]) => {
        const fall = ramp(at, at + 0.2, t);
        if (t < at) return;
        container(P, { x, y: y - 560 * (1 - fall * fall), w: 232, ang: 0 });
        ring(P, x, y + 50, t - at - 0.2, 190, "#f0dfc0", 0.14, 9, 110);
      });
      shade(P, 560, 450, 260, 300, 0.5);
    }, cam);
    const d = twos(t, 24), h = 600 - 44 * ramp(14.75, 15.5, t), p = smooth(14.86, 15.46, t), near = { x: mix(640, 566, p), y: mix(360, 322, p), zoom: mix(1, 1.42, p) };
    F.cels((P) => { aura(P, { x: 560, y: 672, h: h * 0.9, t, k: 0.85, seed: 11 }); P.fill(ellipse(560, 660, 190, 22, 24), { col: "#050308", a1: 0.75, soft: 14, wob: 0 }); pressure(P, { x: 560, y: 668, r: 320, t, k: 0.8, crack: 0, seed: 33 }); }, near);
    steady(F, () => F.cels((P) => figureBack(grade(P, [0.6, 0.53, 0.68]), { x: 560, y: 668, h, pose: "stroll", t: twos(t) * 0.45, wind: mix(1.8, 1, a / 0.75), turned: 1, stride: Math.floor(d * 2.2) % 2 ? 1 : -1, glance: 0.02 + 0.74 * smooth(14.98, 15.22, d), face: { open: mix(0.44, 0.7, smooth(15.1, 15.22, d)), grin: smooth(15.26, 15.4, d), glow: 1.5 } }), near));
    return { bloom: 1.05, bars: 0.09, vig: 0.55, fade: 0 };
  }],
  // daylight. He stands where the pup stood, turns once more, and is the pup
  [15.5, (F, t) => {
    const a = t - 15.5, z = mix(1.6, 1, smooth(0.95, 1.65, a)), cam = { x: mix(PUP[0], 640, smooth(0.95, 1.65, a)), y: mix(PUP[1] - 30, 360, smooth(0.95, 1.65, a)), zoom: z };
    F.sky("BARE", { t, tex: F.plate(t), aa: 1 - smooth(1.04, 1.14, a), ...cam });
    const g = smooth(0.56, 0.92, a), shed = smooth(1.08, 1.3, a), to = { x: PUP[0], y: 626, h: 330 };
    F.cels((P) => {
      const body = (Q, rim) => him(Q, { ...to, pose: a < 0.52 ? "still" : "rest", t: twos(t), tint: rim ? [0.86, 0.8, 0.86] : [1, 1, 1], wind: 1.6 * (1 - ramp(0, 0.6, a)) + 0.3, rim, pitch: 0.08, head: { open: 0.6, grin: 0.6 } });
      P.fill(ellipse(PUP[0], 626, 110, 16, 24), { col: "#8a55c8", a1: 0.45 * (1 - smooth(0.5, 0.75, a)), soft: 14, wob: 0 });
      // the light takes him, then the one outline draws in to the pup's
      if (a < 0.56) { body(P, rimLight); const k = smooth(0.42, 0.56, a); if (k > 0) body(lit(P, [2.2, 1.5, 0.55], k), null); }
      else if (shed < 1) change(P, { ...to, g: 1 - g, gold: 1 - smooth(0.6, 0.72, a) * (1 - smooth(0.82, 0.92, a)), a: 1 - shed });
      swarm(P, { x: PUP[0], y: PUP[1] - 60 * (1 - g), t: -t * 1.3, n: 16, r0: 330, r1: 70, pull: 0.6, spin: -1, size: 0.7, a1: smooth(0.3, 0.6, a) * (1 - smooth(1.05, 1.4, a)) });
      ring(P, PUP[0], PUP[1] + 40, (a - 1.08) * 1.5, 300, [2.2, 1.5, 0.6]);
      burst(P, (a - 1.08) * 1.8, PUP[0], PUP[1], 16, 280, ORANGE, 90);
    }, cam);
    const k = 1 - smooth(0.9, 1.6, a);
    return { flash: a < 1 / 24 - 0.001 ? 0.95 : a < 2 / 24 - 0.001 ? 0.7 : 0.2 * (1 - smooth(1 / 24, 0.34, a)), flashC: [1, 0.95, 0.85], bloom: 0.9 * k, vig: 0, grain: 0.03 * k, fringe: 0, sat: 1, knee: 1.05 };
  }],
  // the world, untouched
  [17.2, (F, t) => {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
  }],
];

export const load = async (F) => {
  F.shader("BACK", BACK); F.shader("RAIN", RAIN); F.shader("TURN", TURN); F.shader("BARE", BARE);
  loadStorm(F);
  loadCanyon(F);
  await F.loadPlates("p-topological-ml-toolkit");
};
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.5 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t), ...strike(F, t, STRIKES) });
}
