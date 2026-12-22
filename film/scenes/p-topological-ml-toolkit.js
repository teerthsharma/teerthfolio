// Antipode, the turner of directions. The port is thrown at the pup; every vector is turned about; the whole wind is wound into
// one torus and let go. Then the pup is back on its dock.
import * as A from "../cast/antipode.js";
import { container } from "../cast/antipode-port.js";
import { back, flying, lit, quay, stacks, swarm } from "../cast/antipode-shot.js";
import { BONE, ORANGE, ellipse } from "../cast/antipode-wind.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 18;
export const fps = 24;
const PUP = [634, 556]; // the pup in the plates
const INK = "#0b0708";
const HITS = [[3.5, 14], [6.79, 32, 0.2], [8.125, 26], [13.875, 46, 0.34]];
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
  float ray = smoothstep(.55, .85, noise(vec2(atan(d.y, d.x) * 22., 3.))) * uA.a * exp(-r / 520.);
  col += vec3(1., .78, .45) * ray * .5;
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
// uB.x slant in radians; uA.a amount. uT frozen holds every drop in the air
const RAIN = `
void main() {
  vec2 p = sheet(); float c = cos(uB.x), s = sin(uB.x); vec2 q = mat2(c, -s, s, c) * p; vec3 col = vec3(0);
  for (int i = 0; i < 3; i++) {
    float f = float(i), k = 1. + f * .9;
    vec2 g = vec2(q.x - uT * (2300. - 500. * f), q.y) / vec2(150. * k, 9. * k);
    vec2 id = floor(g); vec2 u = fract(g) - .5; float h = hash(id + f * 17.);
    if (h < .2) col += mix(uA.rgb, vec3(1., .92, .8), h * 3.) * smoothstep(.5, .0, abs(u.x)) * smoothstep(.16, .02, abs(u.y)) * (.5 - .12 * f);
  }
  o = vec4(col * uA.a, 0);
}`;
// the live world winding up round the pup, night coming in with it. uB: pivot, twist, night
const TURN = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d);
  float an = uB.z * smoothstep(70., 460., r);
  vec2 uv = (uB.xy + mat2(cos(an), sin(an), -sin(an), cos(an)) * d) / vec2(1280, 720);
  uv = 1. - abs(mod(uv, 2.) - 1.); uv.y = 1. - uv.y;
  vec3 c = texture(uTex, uv).rgb; float l = dot(c, vec3(.3, .59, .11));
  vec3 n = mix(vec3(.014, .008, .012), vec3(.55, .2, .03), smoothstep(.5, .9, l));
  n += vec3(.9, .8, .65) * smoothstep(.9, .99, l) * .35;
  float k = uB.w * smoothstep(58., 118., r + 36. * (fbm(p * .02 + uT) - .5));
  c = mix(c, n, k);
  c += vec3(1., .42, .05) * uB.w * exp(-abs(r - 100.) / 30.) * .3;
  o = vec4(c, 1);
}`;

const sky = (F, t, { cam = {}, c = [640, 200], swirl = 0, hz = 560, open = 0, flash = 0, glow = "#ff7a14" } = {}) => F.sky("BACK", { t, a: glow, aa: open, b: [c[0], c[1], swirl, hz], k: flash, ...cam });
const rain = (F, t, k = 1, slant = 0.5, cam = {}) => F.sky("RAIN", { t, a: "#ff9a3c", aa: k, b: [slant, 0, 0, 0], blend: "add", ...cam });
const port = (F, t, cam, o = {}, q = {}) => { sky(F, t, { cam, ...o }); F.cels((P) => quay(P, { t, ...q }), cam); };
const lightning = (t, at) => (t >= at && t < at + 0.3 ? Math.exp(-(t - at) * 14) : 0);

// a figure or a shape carried between the pup's place and its full size
const carry = (from, to, k, s) => (x, y) => [mix(from[0], to[0], k) + (x - to[0]) * s, mix(from[1], to[1], k) + (y - to[1]) * s, s];
const pupShape = (P, col, a, s = 1) => { for (const [x, y, rx, ry] of [[634, 548, 50, 45], [654, 570, 48, 34]]) P.fill(ellipse(x, y, rx * s, ry * s, 16), { col, a1: a, soft: 9, wob: 2 }); };
const vector = (P, x0, y0, x1, y1, w, col) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); A.arrow(P, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, ang: a, len: L, w, col }); };
const ring = (P, x, y, age, r, col, squash = 0.4, w = 14) => { if (age < 0 || age > 0.7) return; const R = r * outCubic(age / 0.7), k = 1 - age / 0.7, q = ellipse(x, y, R, R * squash, 40); P.line([...q, q[0], q[1]], w * k, col, { a1: k, wob: 1.5 }); };
const rimLight = "#ff8a1f";

// ---- the shots, in order: [start, draw] --------------------------------------------------------------------------------------
const SHOTS = [
  // the live dock. The pup rests; then the world starts to turn round it
  [0, (F, t) => {
    const k = smooth(0.85, 1.7, t), z = mix(1, 2.15, inCubic(ramp(0.75, 1.75, t)) * 0.7 + 0.3 * k);
    const cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 44, k), zoom: z, roll: -0.09 * k };
    F.sky("TURN", { t, tex: F.plate(t), b: [PUP[0], PUP[1], 2.3 * inCubic(ramp(0.8, 1.9, t)), k], x: cam.x, y: cam.y, zoom: z });
    if (t > 0.8) {
      F.cels((P) => swarm(P, { x: PUP[0], y: PUP[1], t, n: 22, r0: 560, r1: 90, spin: 1, a1: smooth(0.85, 1.25, t), size: 0.75, flip: t >= 1.5 ? Math.PI : 0 }), cam);
      rain(F, t, 0.7 * k, 0.5, { zoom: 1 });
    }
    return { bloom: 0.9 * k, vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: mix(1.05, 0.72, k), bars: 0.08 * k };
  }],
  // the change: light climbs out of the pup and stands up
  [1.7, (F, t) => {
    const a = t - 1.7, g = smooth(0.05, 0.8, a), s = mix(0.17, 1, outBack(ramp(0.05, 0.85, a)));
    const cam = { x: mix(PUP[0], 640, g), y: mix(PUP[1] - 44, 372, g), zoom: mix(2.15, 1.06, g), roll: mix(-0.09, 0, g) };
    F.sky("TURN", { t, tex: F.plate(t), b: [PUP[0], PUP[1], 2.3 + a * 1.4, 1], x: cam.x, y: cam.y, zoom: cam.zoom });
    F.cels((P) => {
      P.fill([[PUP[0] - 50 - 60 * g, PUP[1] + 40, 1], [PUP[0] - 130 * g - 20, -80], [PUP[0] + 130 * g + 20, -80], [PUP[0] + 50 + 60 * g, PUP[1] + 40, 1]], { col: [1.2, 0.5, 0.06], add: 1, a1: 0.42 * smooth(0, 0.3, a), soft: 46, wob: 3 });
      swarm(P, { x: PUP[0], y: PUP[1] - 150 * g, t: t * 1.4, n: 20, r0: 420, r1: 100, pull: 0.7, spin: -1, flip: Math.PI, size: 0.9 });
      const body = (Q) => A.figure(Q, { x: 640, y: 700, h: 520, pose: "rest", t: twos(t), expr: "calm", rim: null });
      P.with(carry([PUP[0], PUP[1] - 6], [640, 440], g, s), () => { body(lit(P, ORANGE, 1, 9 / s)); body(lit(P, "#1c0905", 1, 2.6 / s, [2.4, 1.6, 0.6])); });
      pupShape(P, [1.3, 0.85, 0.35], smooth(0, 0.16, a) * (1 - smooth(0.2, 0.5, a)), 1 + 0.4 * ramp(0, 0.5, a));
      burst(P, a - 0.16, PUP[0], PUP[1], 22, 380, BONE, 3);
      ring(P, PUP[0], PUP[1] + 36, a - 0.12, 420, [2.2, 1.3, 0.4]);
    }, cam);
    rain(F, t, 0.8, 0.55);
    return { bloom: 0.95, bars: 0.08 };
  }],
  // the light burns off him in the port; the hair goes back in one stroke
  [2.625, (F, t) => {
    const a = t - 2.625, cam = { x: 648, y: mix(318, 290, outCubic(a / 0.7)), zoom: mix(1.12, 1.3, outCubic(a / 0.7)), roll: 0.03 };
    port(F, t, { ...cam, zoom: 1.15 }, { hz: 540, c: [640, 250], swirl: 0.5 });
    const d = twos(t), o = { t: d, expr: "calm", open: 0.02, wind: 0.4 + 3.2 * Math.exp(-a * 3), pitch: mix(0.16, 0.05, outCubic(a / 0.6)), hands: false };
    // the comb: the whole head sweeps from blown forward to thrown back
    const comb = (x, y) => [x + 70 * (1 - outBack(ramp(2.7, 3.15, d))) * Math.max(0, (260 - y) / 240) * -1, y];
    F.cels((P) => { P.with(comb, () => A.bust(P, o)); const k = 1 - smooth(0.02, 0.42, a); if (k > 0) A.bust(lit(P, "#1c0905", k, 4, [2.4, 1.6, 0.6]), o); burst(P, a, 640, 420, 34, 620, ORANGE, 11); }, cam);
    rain(F, t, 1, 0.55);
    return { bloom: 1.15, bars: 0.1 };
  }],
  // the eyes. Shut; then orange
  [3.25, (F, t) => {
    const a = t - 3.25, d = twos(t, 24), o = outBack(ramp(3.5, 3.66, d));
    const cam = { x: 640, y: 204, zoom: mix(3.15, 3.55, outCubic(a / 0.9)), roll: -0.05 };
    sky(F, t, { cam: { ...cam, zoom: 1.6 }, c: [640, 205], swirl: 0.3, hz: 900 });
    F.cels((P) => A.head(P, { t: twos(t), expr: t < 3.5 ? "calm" : "power", open: Math.max(0.02, o), glow: t < 3.5 ? 1 : 1.7 + 1.4 * Math.exp(-(t - 3.5) * 6), grin: 0.5, wind: 1.4 + 1.4 * smooth(3.5, 3.7, t), brow: t < 3.5 ? -2 : 7 }), cam);
    if (t >= 3.5) F.sky("SPEED", { t, a: "#ffb060", aa: 0.7 * (1 - ramp(3.6, 4.1, t)), b: [640, 360, 0.5, 0], blend: "over" });
    rain(F, t, 0.55, 0.5);
    return { bars: 0.14, bloom: 1.2, neg: frames(t, 3.5, 2) ? 1 : 0, flash: frames(t, 3.5 + 2 / 24, 1) ? 0.75 : 0, flashC: [1, 0.86, 0.6], zoomBlur: t >= 3.5 ? 0.1 * Math.exp(-(t - 3.5) * 10) : 0, fade: 1 - smooth(3.25, 3.34, t) };
  }],
  // looking up at him: boots first, then the grin, the port leaning behind
  [4.125, (F, t) => {
    const a = t - 4.125, u = smooth(0, 1.25, a), bg = { x: 640, y: mix(420, 318, u), zoom: 1.1, roll: -0.09 };
    port(F, t, bg, { hz: 570, c: [700, 120], swirl: 0.8, flash: lightning(t, 4.45) }, { lean: 0.05 });
    const cam = { x: mix(590, 640, u), y: mix(560, 372, u), zoom: mix(1.9, 1.1, u), roll: mix(0.09, 0.035, u) };
    F.cels((P) => {
      // low eye: what is near the ground is large, the head small and far
      P.with((x, y) => { const v = (704 - y) / 500, k = 1.3 - 0.42 * v; return [604 + (x - 604) * k, 704 - (704 - y) * (1.1 - 0.06 * v), k]; }, () => A.figure(P, { x: 604, y: 704, h: 560, pose: "rest", t: twos(t), expr: "power", wind: 1.8, yaw: -0.36, pitch: -0.12 }));
      swarm(P, { x: 640, y: 520, t, n: 14, r0: 800, r1: 260, pull: 0.3, spin: -1, flip: Math.PI, size: 1.2 });
      ring(P, 604, 706, a - 0.05, 620, [1.8, 0.9, 0.2], 0.16, 20);
    }, cam);
    rain(F, t, 1.1, 0.6);
    return { bars: 0.07, bloom: 1.05 };
  }],
  // over his shoulder: the storm picks up a box and throws it
  [5.7, (F, t) => {
    const a = t - 5.7, stop = 6.79, k = inCubic(ramp(5.75, stop, t)), still = t >= stop;
    const cam = { x: 640 + 20 * a, y: 350, zoom: mix(1.0, 1.07, ramp(5.7, 7, t)), roll: -0.06 };
    port(F, t, { ...cam, zoom: 1.12 }, { hz: 520, c: [900, 140], swirl: 0.7 + a, flash: lightning(t, 5.9) }, { lean: -0.08 * ramp(5.7, 6.8, t) });
    const X = mix(930, 1000, k), Y = mix(150, 330, k), W = mix(150, 600, k), ang = still ? -0.17 : -0.17 - 0.7 * (1 - k);
    F.cels((P) => {
      flying(P, { x: 880, y: 210, t: still ? stop : t, n: 5, r: 400, size: 0.9 });
      for (let i = 0; i < 9 && !still; i++) P.line([[X + (hash(i) - 0.3) * W, Y + (hash(i + 5) - 0.5) * W * 0.5], [X + 320 + 300 * hash(i + 9), Y - 190 - 160 * hash(i + 11)]], [6, 0], i % 2 ? BONE : ORANGE, { a1: 0.7, wob: 0 });
      container(P, { x: X, y: Y, w: W, ang, back: true });
      // its vector, drawn the moment it stops
      if (still) vector(P, X - 40, Y - 215, X - 40 - 380 * outBack(ramp(stop, stop + 0.14, t)), Y - 170, 15, ORANGE);
      ring(P, 736, 366, t - stop, 620, [2.4, 1.7, 0.9], 1, 18);
      burst(P, t - stop, 736, 366, 30, 500, BONE, 21);
    }, cam);
    F.cels((P) => { back(P, { t: twos(t), y: -34 + 6 * Math.sin(t * 2.2) }); A.hand(P, { x: 726, y: 412 + 6 * Math.sin(t * 2.2), ang: 1.12, s: 0.86, kind: "two", rim: rimLight }); }, cam);
    rain(F, still ? stop : t, 1.2, 2.4);
    return { bars: 0.09, neg: frames(t, stop, 2) ? 1 : 0, flash: frames(t, stop + 2 / 24, 1) ? 0.6 : 0, zoomBlur: t >= stop ? 0.11 * Math.exp(-(t - stop) * 11) : 0.05 * k, zoomAt: [0.6, 0.45] };
  }],
  // two fingers, a hand's breadth of air, and the vector goes round
  [7.0, (F, t) => {
    const a = t - 7.0, go = 8.125, turnK = smooth(7.45, 8.0, t), out = inCubic(ramp(go, go + 0.24, t));
    const cam = { x: 660 + 24 * a, y: 360, zoom: mix(1.0, 1.09, ramp(7, 8.3, t)), roll: 0.07 - 0.05 * turnK };
    sky(F, t, { cam: { ...cam, zoom: 1.7 }, c: [560, 300], swirl: 1.2 + a * 0.4, hz: 660 });
    F.cels((P) => stacks(P, { y: 700, x0: -200, x1: 1500, w: 190, h: 70, seed: 77, haze: 0.28, max: 4 }), { ...cam, zoom: 1 + (cam.zoom - 1) * 0.3 });
    F.cels((P) => {
      container(P, { x: 1230 + 900 * out, y: 400 - 60 * out, w: 900, ang: -0.04 - 0.12 * out, back: t < go });
      // the vector turns about its own middle: same length, other way
      const ang = Math.PI + Math.PI * turnK, cx = 690, cy = 172;
      if (turnK > 0 && t < go + 0.3) A.uturn(P, { x: cx, y: cy, r: 196, from: 0, sweep: Math.max(0.05, 4.9 * turnK), w: 9, col: BONE, a1: 1 - smooth(go, go + 0.3, t) });
      const L = 330 * outBack(ramp(7.02, 7.22, t));
      A.arrow(P, { x: cx + 520 * out, y: cy, ang, len: Math.max(30, L), w: 24 });
      // the sleeve, then the hand
      const wx = 118 + 14 * outCubic(ramp(7.45, 7.9, t)), wy = 458;
      const arm = [[-200, 420, 1], [wx - 30, wy - 66], [wx + 6, wy + 66], [-200, 720, 1]];
      P.fill(arm, { col: "#eee6d2", col2: "#ab9a88", grad: [0, 440, 40, 640], hard: 0.8, ink: INK, inkW: 7, rim: rimLight, rimW: 14, rimDir: [0.2, -0.98], tex: 0.25 });
      P.line([[-200, 560], [wx - 4, wy + 6]], [76, 46], INK, { clip: arm });
      A.hand(P, { x: wx, y: wy, ang: Math.PI / 2 - 0.16 * turnK, s: 2.05, kind: "two", rim: rimLight });
      // the air held between the tips and the steel
      for (let i = 0; i < 4; i++) { const R = 34 + 30 * i + 6 * Math.sin(t * 17 + i); P.line(Array.from({ length: 9 }, (_, j) => [606 - R * 0.34 * Math.cos((j - 4) * 0.34), 408 + R * 1.5 * Math.sin((j - 4) * 0.34)]), [0, 8 - i, 0], i % 2 ? ORANGE : BONE, { a1: (0.9 - 0.2 * i) * (1 - out), wob: 0 }); }
      ring(P, 640, 408, t - go, 760, [2.4, 1.8, 1], 1, 22);
      burst(P, t - go, 640, 408, 36, 660, ORANGE, 31);
    }, cam);
    if (t >= go) F.sky("SPEED", { t, a: "#ffd9a0", aa: 0.7, b: [620, 400, 0.4, 0], blend: "over" });
    rain(F, t < go ? 7.0 + a * 0.08 : t, 1, t < go ? 2.4 : 0.6);
    return { bars: 0.11, bloom: 1.05, neg: frames(t, go, 2) ? 1 : 0, zoomBlur: t >= go ? 0.13 * Math.exp(-(t - go) * 9) : 0, zoomAt: [0.5, 0.45] };
  }],
  // the proof: one box, drawn twice. Where it was, coming in; where it is, going back. The same steel.
  [8.375, (F, t) => {
    const a = t - 8.375, d = twos(t), cam = { x: 640 + 30 * ramp(8.375, 10.25, t), y: 352, zoom: mix(1.1, 1.02, outCubic(a / 1.8)), roll: -0.025 };
    port(F, t, { ...cam, zoom: 1.08 }, { hz: 540, c: [300, 180], swirl: 1.4 }, { near: false });
    const fly = outCubic(a / 2.1), X = mix(800, 1085, fly), Y = mix(318, 262, fly);
    F.cels((P) => {
      stacks(P, { y: 704, x0: 80, x1: 420, w: 150, h: 34, seed: 8, haze: 0.8, max: 1 });
      // the drawing of where it was: an outline of the same box with its arrow still coming
      container(lit(P, BONE, 0.2), { x: 690, y: 340, w: 330, ang: -0.1, back: true });
      const c = Math.cos(-0.1), s = Math.sin(-0.1), at = (u, v) => [690 + (u * c - v * s) * 0.825, 340 + (u * s + v * c) * 0.825, 1];
      const edge = [at(-200, -80), at(-156, -120), at(244, -120), at(244, 46), at(200, 90), at(-200, 90), at(-200, -80)];
      for (let i = 0; i < edge.length - 1; i++) P.line([edge[i], edge[i + 1]], [3.4, 3.4], BONE, { wob: 0 });
      P.line([at(-200, -80), at(200, -80), at(200, 90)], [2.4, 2.4, 2.4], BONE, { wob: 0 });
      vector(P, 850, 462, 560, 491, 12, BONE);
      for (let i = 0; i < 7; i++) { const y = -70 + i * 25; P.line([at(215, y), [X - 180, Y - 318 + 340 + y * 0.8]], [0, 4], i % 2 ? BONE : ORANGE, { a1: 0.55, wob: 0 }); }
      container(P, { x: X, y: Y, w: 330, ang: -0.1 });
      vector(P, X - 130, Y + 122, X + 160, Y + 93, 12, ORANGE);
      A.figure(P, { x: 262, y: 670, h: 520, pose: "gather", t: d, expr: "power", wind: 1.5, yaw: 0.34, roll: -0.04 });
      const [hx, hy] = A.handAt("gather", { x: 262, y: 670, h: 520 });
      A.uturn(P, { x: hx + 6, y: hy - 6, r: 44, from: 2.4 + t * 2, w: 7 });
    }, cam);
    rain(F, t, 0.9, 0.6);
    return { bars: 0.08, bloom: 1.05 };
  }],
  // now all of it. Every wind turns toward him
  [10.25, (F, t) => {
    const a = t - 10.25, cam = { x: 668 - 30 * a, y: 270, zoom: mix(1.36, 1.56, outCubic(a / 0.85)), roll: 0.11 };
    sky(F, t, { cam: { ...cam, zoom: 1.25 }, c: [640, -60], swirl: 1.8 + a, hz: 620 });
    F.cels((P) => { quay(P, { t, lean: 0.1, near: false }); swarm(P, { x: 640, y: 250, t: t * 1.5, n: 18, r0: 900, r1: 200, pull: 0.6, size: 1.3 }); }, { ...cam, zoom: 1.1 });
    F.sky("SPEED", { t, a: "#ff9a30", aa: 0.55, b: [640, 250, 0.55, 0], blend: "over" });
    F.cels((P) => A.bust(P, { t: twos(t), expr: "shout", yaw: 0.34, pitch: -0.14, roll: -0.12, wind: 2.8, hands: false }), cam);
    F.cels((P) => swarm(P, { x: 640, y: 330, t: t * 1.7, n: 6, r0: 760, r1: 420, pull: 0.8, size: 1.7, seed: 70 }), cam);
    return { bloom: 1.15, bars: 0.1, zoomBlur: 0.025, zoomAt: [0.5, 0.55] };
  }],
  // the wide: the port in the air, the seal small under one ring of wind
  [11.125, (F, t) => {
    const a = t - 11.125, c = smooth(11.2, 13.0, t), hold = Math.min(t, 13.0), cam = { x: 640, y: mix(400, 352, outCubic(a / 1.9)), zoom: mix(1.3, 1.0, outCubic(a / 1.9)), roll: mix(-0.04, 0, a / 2) };
    port(F, hold, cam, { hz: 560, c: [640, 205], swirl: 1.2 + 1.6 * c });
    F.cels((P) => {
      A.gale(P, { x: 640, y: 215, r: mix(90, 268, outCubic(c)), t: hold, charge: 0.25 + 0.75 * c, roll: -0.07 });
      swarm(P, { x: 640, y: 225, t: hold, n: 46, r0: 900, r1: 150, pull: 0.5, squash: 0.5, size: 0.8 });
      flying(P, { x: 640, y: 250, t: hold, n: 9, r: mix(620, 470, c), squash: 0.42, size: 0.85 });
      container(P, { x: 640, y: 672, w: 300, ang: 0, col: "#8c8273", dark: "#3c3430", lit: "#c9bca8", mark: "#b9481a" });
      A.figure(P, { x: 640, y: 636, h: 190, pose: "gather", t: twos(hold), expr: "power", wind: 2 });
      const [hx, hy] = A.handAt("gather", { x: 640, y: 636, h: 190 });
      for (let i = 0; i < 3; i++) P.line([[hx, hy], [mix(hx, 640, 0.5) + 26 * Math.sin(hold * 13 + i * 2), mix(hy, 320, 0.5)], [640 + (i - 1) * 40, 300]], [3, 7, 0], i ? ORANGE : [2.4, 2.1, 1.5], { a1: c, add: 0.6, wob: 0 });
    }, cam);
    rain(F, hold, 0.9 * (1 - 0.3 * c), 0.6);
    return { bloom: 1.1 + 0.3 * c };
  }],
  // one held breath: nothing in the air moves but his mouth
  [13.25, (F, t) => {
    const a = t - 13.25, cam = { x: 648, y: 236, zoom: mix(2.02, 2.12, a / 0.6), roll: 0.02 };
    sky(F, 13.0, { cam: { ...cam, zoom: 1.3 }, c: [640, -30], swirl: 2.8, hz: 700 });
    F.cels((P) => { A.gale(P, { x: 640, y: 40, r: 250, t: 13.0, charge: 1, roll: -0.07 }); swarm(P, { x: 640, y: 240, t: 13.0, n: 16, r0: 620, r1: 300, size: 1, squash: 0.6 }); }, { ...cam, zoom: 1.25 });
    rain(F, 13.0, 1.2, 0.6);
    F.cels((P) => A.bust(P, { t: 13.25, expr: "calm", grin: mix(0.2, 1, smooth(13.45, 13.7, twos(t))), open: 1 - 0.3 * smooth(13.3, 13.5, t), brow: 2, wind: 0.15, yaw: -0.14, pitch: 0.04, hands: false }), cam);
    return { bars: 0.14, bloom: 1.1, sat: 0.92 };
  }],
  // let go
  [13.875, (F, t) => {
    const a = t - 13.875, k = outCubic(a / 1.5), cam = { x: 640, y: mix(330, 356, k), zoom: mix(1.14, 1.0, outCubic(a / 0.5)) };
    if (frames(t, 13.875, 3)) {
      const white = !frames(t, 13.875 + 2 / 24, 1), one = white ? "#f4ecdc" : INK, two = white ? INK : "#ff7a14";
      F.cels((P) => {
        P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: one });
        for (let i = 0; i < 40; i++) { const an = (i / 40) * 6.283 + 0.1 * hash(i), r = 150 + 130 * hash(i + 4), x = 640, y = 300; P.fill([[x + r * Math.cos(an), y + r * Math.sin(an), 1], [x + 1100 * Math.cos(an - 0.05 * hash(i + 8)), y + 1100 * Math.sin(an - 0.05 * hash(i + 8)), 1], [x + 1100 * Math.cos(an + 0.05 * hash(i + 9)), y + 1100 * Math.sin(an + 0.05 * hash(i + 9)), 1]], { col: two, wob: 0 }); }
        A.figure(lit(P, two, 1, 4), { x: 640, y: 690, h: 520, pose: "turn", t: 13.875, expr: "power", rim: null });
      });
      return { grain: 0.06, bloom: 0 };
    }
    sky(F, t, { cam, c: [640, 220], swirl: -2.2 * (1 - k), hz: 560, open: k });
    F.cels((P) => quay(P, { t, lean: 0.14 * Math.exp(-a * 1.5) * Math.cos(a * 9) }), cam);
    F.cels((P) => {
      A.gale(P, { x: 640, y: 215, r: 268 + 900 * outCubic(a / 0.7), t, charge: 1 - smooth(0.1, 0.7, a), roll: -0.07 });
      for (let i = 0; i < 3; i++) ring(P, 640, 215, a - 0.13 * i, 1100 - 160 * i, i % 2 ? ORANGE : [2.6, 2.3, 1.7], 0.6, 34 - 8 * i);
      for (let i = 0; i < 44; i++) { const an = (i / 44) * 6.283 + hash(i) * 0.14, R = 90 + (520 + 420 * hash(i + 6)) * outCubic(a * 0.75), L = (80 + 90 * hash(i + 2)) * (1 - ramp(0.6, 1.5, a)); if (L > 8) A.arrow(P, { x: 640 + R * Math.cos(an), y: 215 + R * 0.7 * Math.sin(an), ang: an, len: L, w: L * 0.09, col: i % 3 ? ORANGE : BONE }); }
      flying(P, { x: 640, y: 250, t: 13.0 - a, n: 9, r: 470, squash: 0.42, size: 0.85, out: 1.3 * outCubic(a / 1.2), back: true });
      container(P, { x: 640, y: 672, w: 300, ang: 0, col: "#8c8273", dark: "#3c3430", lit: "#c9bca8", mark: "#b9481a" });
      A.figure(P, { x: 640, y: 636, h: 210, pose: "turn", t: twos(t), expr: "shout", wind: 3.4 * Math.exp(-a) + 0.4 });
      burst(P, a - 0.13, 640, 215, 46, 900, BONE, 50);
    }, cam);
    rain(F, t, 1.2 * (1 - smooth(0.4, 1.2, a)), 2.3);
    return { flash: frames(t, 14.0, 1) ? 0.9 : 0, flashC: [1, 0.93, 0.8], bloom: 1.5 - 0.4 * k, zoomBlur: 0.16 * Math.exp(-(a - 0.125) * 6), zoomAt: [0.5, 0.7], fade: 0 };
  }],
  // after: the sky open, the wind spent, its last arrows falling round him
  [14.75, (F, t) => {
    const a = t - 14.75, cam = { x: 640 - 18 * a, y: mix(318, 300, a / 0.75), zoom: mix(1.14, 1.22, a / 0.75), roll: -0.05 };
    port(F, t, { ...cam, zoom: 1.08 }, { c: [350, 90], hz: 580, open: 0.72 - 0.1 * a }, { near: false });
    F.cels((P) => {
      for (let i = 0; i < 16; i++) { const x = 40 + 1200 * hash(i + 2), y = -60 + 700 * hash(i + 12) + 90 * a * (0.5 + hash(i + 5)); A.arrow(P, { x: x + 10 * Math.sin(t * 2 + i), y, ang: Math.PI / 2 + 0.5 * Math.sin(t * 1.7 + i), len: 34 + 40 * hash(i + 7), w: 4 + 3 * hash(i), col: i % 3 ? ORANGE : BONE, a1: 0.85, glow: 0.4 }); }
    }, cam);
    F.cels((P) => A.bust(P, { t: twos(t), expr: "calm", yaw: 0.36, pitch: -0.05, roll: -0.05, grin: 0.5, open: 0.7 - 0.45 * smooth(15.1, 15.35, t), wind: mix(2, 0.5, outCubic(a / 0.7)), hands: false }), cam);
    return { bloom: 1.05, bars: 0.09, fade: 0 };
  }],
  // daylight. He stands where the pup stood, turns once more, and is the pup
  [15.5, (F, t) => {
    const a = t - 15.5, z = mix(1.75, 1, smooth(0.95, 1.65, a)), cam = { x: mix(PUP[0], 640, smooth(0.95, 1.65, a)), y: mix(PUP[1] - 110, 360, smooth(0.95, 1.65, a)), zoom: z };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    const g = smooth(0.62, 1.2, a), glow = smooth(0.5, 0.74, a), gone = smooth(1.14, 1.42, a), s = mix(1, 0.17, inCubic(ramp(0.62, 1.2, a)));
    F.cels((P) => {
      const body = (Q, rim) => A.figure(Q, { x: 640, y: 610, h: 330, pose: a < 0.36 ? "gather" : "turn", t: twos(t), expr: "calm", wind: 1.6 * (1 - ramp(0, 0.6, a)) + 0.3, rim });
      if (gone < 1) P.with(carry([PUP[0], PUP[1] - 4], [640, 450], g, s), () => {
        if (glow > 0) body(lit(P, ORANGE, glow * (1 - gone), 7 / s), null);
        if (glow < 1) body(P, rimLight);
        if (glow > 0) body(lit(P, [1.5, 1.2, 0.75], glow * (1 - gone), 2.6 / s, ORANGE), null);
      });
      pupShape(P, [1.7, 1.5, 1.15], smooth(0.95, 1.2, a) * (1 - gone), 1.05 + 0.5 * gone);
      swarm(P, { x: PUP[0], y: PUP[1] - 60 * (1 - g), t: -t * 1.3, n: 16, r0: 330, r1: 70, pull: 0.6, spin: -1, size: 0.7, a1: smooth(0.3, 0.6, a) * (1 - smooth(1.05, 1.4, a)) });
      ring(P, PUP[0], PUP[1] + 40, a - 1.18, 300, [2.2, 1.5, 0.6]);
      burst(P, a - 1.18, PUP[0], PUP[1], 16, 280, ORANGE, 90);
    }, cam);
    const k = 1 - smooth(0.9, 1.6, a);
    return { flash: 0.95 * (1 - smooth(0, 0.34, a)), flashC: [1, 0.95, 0.85], bloom: 0.9 * k, vig: 0, grain: 0.03 * k, fringe: 0, sat: 1, knee: 1.05 };
  }],
  // the world, untouched
  [17.2, (F, t) => {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
  }],
];

export const load = async (F) => {
  F.shader("BACK", BACK); F.shader("RAIN", RAIN); F.shader("TURN", TURN);
  await F.loadPlates("p-topological-ml-toolkit");
};
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.5 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
