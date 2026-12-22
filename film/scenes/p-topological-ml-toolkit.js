// Antipode, the turner of directions. The port is thrown at the pup; every vector is turned about; the whole wind is wound into
// one torus and let go. Then the pup is back on its dock.
import * as A from "../cast/antipode.js";
import { change } from "../cast/antipode-change.js";
import { container, crane } from "../cast/antipode-port.js";
import { back, flying, hull, jib, lit, quay, stacks, swarm, under } from "../cast/antipode-shot.js";
import { BONE, ORANGE, ellipse } from "../cast/antipode-wind.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 18;
export const fps = 24;
const PUP = [634, 556]; // the pup in the plates
const INK = "#0b0708";
const IN = Math.PI - 0.6, OUT = 0.6; // rain comes the way the boxes come, until the turn at 8.125 sends both back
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

// the pose a drawing is in: the last of [time, name] that has begun
const beat = (t, list) => list.reduce((p, [at, name]) => (twos(t, 24) >= at - 0.001 ? name : p), list[0][1]);
const acted = (P, t, o, draw) => P.with(act(t, o), draw);
// an impact card: one flat colour and the other bursting out of a point
// the air darkened behind him, so the figure does not flatten into the orange field
const shade = (P, x, y, rx, ry, a = 0.6) => P.fill(ellipse(x, y, rx, ry, 24), { col: "#0a0507", a1: a, soft: 150, wob: 0 });
const card = (P, one, two, x, y) => {
  P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: one });
  for (let i = 0; i < 40; i++) { const an = (i / 40) * 6.283 + 0.1 * hash(i), r = 150 + 130 * hash(i + 4); P.fill([[x + r * Math.cos(an), y + r * Math.sin(an), 1], [x + 1100 * Math.cos(an - 0.05 * hash(i + 8)), y + 1100 * Math.sin(an - 0.05 * hash(i + 8)), 1], [x + 1100 * Math.cos(an + 0.05 * hash(i + 9)), y + 1100 * Math.sin(an + 0.05 * hash(i + 9)), 1]], { col: two, wob: 0 }); }
};
const ring = (P, x, y, age, r, col, squash = 0.4, w = 14, r0 = 0) => { if (age < 0 || age > 0.7) return; const R = r0 + r * outCubic(age / 0.7), k = 1 - age / 0.7, q = ellipse(x, y, R, R * squash, 40); P.line([...q, q[0], q[1]], w * k, col, { a1: k, wob: 1.5 }); };
const rimLight = "#ff8a1f";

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
        const body = (Q, rim) => A.figure(Q, { ...to, pose: "rest", t: twos(t), expr: "calm", rim });
        acted(P, t, { x: 640, foot: 638, top: 28, snap: 4, keys: [[0, 0, 0, 0], [2.36, 0, 0.07, 0], [2.52, -0.04, -0.02, -0.02]] }, () => {
          body(P, rimLight);
          const k = 1 - smooth(0.62, 0.86, a);
          if (k > 0) body(lit(P, [2.2, 1.5, 0.55], k), null);
        });
      }
      burst(P, a - 0.16, PUP[0], PUP[1], 22, 380, BONE, 3);
      ring(P, PUP[0], PUP[1] + 36, a - 0.12, 420, [2.2, 1.3, 0.4]);
    }, cam);
    rain(F, t, 0.8);
    return { bloom: 0.95, bars: 0.08 };
  }],
  // the light burns off him in the port; the hair goes back in one stroke
  [2.625, (F, t) => {
    const a = t - 2.625, cam = { x: 648, y: mix(318, 290, outCubic(a / 0.7)), zoom: mix(1.12, 1.3, outCubic(a / 0.7)), roll: 0.03 };
    port(F, t, { ...cam, zoom: 1.15 }, { hz: 540, c: [640, 250], swirl: 0.5 });
    const d = twos(t, 24), comb = 0.16 * (1 - outBack(ramp(2.72, 3.14, d))), o = { t: twos(t), expr: "calm", open: 0.02, wind: 0.4 + 3.2 * Math.exp(-a * 3), pitch: mix(0.16, 0.05, outCubic(a / 0.6)), hands: false, comb };
    rain(F, t, 1);
    F.cels((P) => { shade(P, 660, 300, 330, 300); acted(P, t, { x: 640, foot: 860, top: 40, snap: 4, keys: [[0, 0, 0.07, 0], [2.7, -0.06, -0.02, 0], [3.0, 0.03, 0.02, 0]] }, () => A.bust(P, o)); burst(P, a, 640, 420, 34, 620, ORANGE, 11); }, cam);
    rain(F, t, 0.18);
    return { bloom: 1.15, bars: 0.1 };
  }],
  // the eyes. Shut; then orange
  [3.25, (F, t) => {
    const a = t - 3.25, d = twos(t, 24), o = outBack(ramp(3.44, 3.58, d));
    const cam = { x: 640, y: 272, zoom: mix(1.62, 1.76, outCubic(a / 0.9)), roll: -0.05 };
    sky(F, t, { cam: { ...cam, zoom: 1.6 }, c: [640, 205], swirl: 0.3, hz: 900 });
    F.cels((P) => acted(P, t, { x: 640, foot: 720, top: 40, snap: 4, keys: [[0, 0, 0.01, 0], [3.3, 0.015, 0.05, 0], [3.5, -0.035, -0.03, 0]] }, () => A.bust(P, { t: twos(t), expr: t < 3.5 ? "calm" : "power", hands: false, open: Math.max(0.02, o), glow: t < 3.5 ? 1 : 1.7 + 1.4 * Math.exp(-(t - 3.5) * 6), grin: 0.5, wind: 1.4 + 1.4 * smooth(3.5, 3.7, t), brow: t < 3.5 ? -2 : 7, pitch: t < 3.5 ? 0.14 : 0 })), cam);
    if (t >= 3.5) F.sky("SPEED", { t, a: "#ffb060", aa: 0.7 * (1 - ramp(3.6, 4.1, t)), b: [640, 360, 0.5, 0], blend: "over" });
    rain(F, t, 0.55);
    return { bars: 0.09, bloom: 1.2, flash: frames(t, 3.5, 1) ? 0.75 : 0, flashC: [1, 0.86, 0.6], zoomBlur: t >= 3.5 ? 0.1 * Math.exp(-(t - 3.5) * 10) : 0, fade: 0.6 * (1 - smooth(3.25, 3.34, t)) };
  }],
  // looking up at him: boots first, then the grin, the port leaning behind
  [4.125, (F, t) => {
    const a = t - 4.125, u = smooth(0, 1.05, a), bg = { x: 640, y: mix(420, 318, u), zoom: 1.1, roll: -0.09 };
    port(F, t, bg, { hz: 570, c: [700, 120], swirl: 0.8, flash: lightning(t, 4.45) }, { lean: 0.05 });
    const cam = { x: mix(612, 672, u), y: mix(388, 400, u), zoom: mix(1.08, 0.98, u) + 0.02 * ramp(4.9, 5.7, t), roll: mix(0.07, 0.03, u) };
    rain(F, t, 1.1);
    F.cels((P) => {
      shade(P, 610, 420, 300, 320, 0.55);
      P.fill(ellipse(600, 300, 250, 330, 24), { col: [1, 0.46, 0.06], add: 1, a1: 0.22, soft: 170, wob: 0 });
      swarm(P, { x: 640, y: 520, t, n: 14, r0: 800, r1: 260, pull: 0.3, spin: -1, flip: Math.PI, size: 1.2 });
      // low eye: what is near the ground is large, the head small and far
      P.with((x, y) => { const v = (660 - y) / 500, k = 1.25 - 0.36 * v; return [604 + (x - 604) * k, 660 - (660 - y) * (1.08 - 0.05 * v), k]; }, () => {
        const pose = beat(t, [[0, "rest"], [4.75, "windup"], [4.96, "gather"]]), at = { x: 604, y: 660, h: 540 };
        acted(P, t, { x: 604, foot: 660, top: 120, snap: 3.5, keys: [[0, 0, 0, 0], [4.3, -0.04, 0.02, 0.01], [4.75, 0.07, 0.09, 0.03], [4.96, -0.07, -0.03, -0.03], [5.4, -0.03, 0, -0.01]] }, () => {
          A.figure(P, { ...at, pose, t: twos(t), expr: t < 4.75 ? "power" : t < 4.96 ? "grit" : "shout", wind: 1.8, yaw: pose === "rest" ? -0.36 : undefined, pitch: -0.12 });
          if (frames(t, 4.92, 2)) A.sweep(P, "windup", "gather", { ...at, bulge: -0.42 });
        });
      });
      ring(P, 604, 662, a - 0.05, 620, [1.8, 0.9, 0.2], 0.16, 8, 260);
    }, cam);
    rain(F, t, 0.2);
    return { bars: 0.07, bloom: 1.05 };
  }],
  // over his shoulder: the storm picks up a box and throws it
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
      if (still) for (let i = 0; i < 3; i++) { const R = 46 + 22 * i + 4 * Math.sin(t * 40 + i); P.line(Array.from({ length: 9 }, (_, j) => [846 - 10 * i - R * 0.3 * Math.cos((j - 4) * 0.34), 292 + R * 1.3 * Math.sin((j - 4) * 0.34) + R * 0.2]), [0, 9 - 2 * i, 0], i % 2 ? ORANGE : BONE, { wob: 0 }); }
      ring(P, 846, 300, t - stop, 620, [2.4, 1.7, 0.9], 1, 18);
      burst(P, t - stop, 846, 300, 30, 500, BONE, 21);
    }, cam);
    rain(F, t, 1.2, IN, still ? [880, 340, 3000, stop] : undefined);
    const bob = 6 * Math.sin(T * 2.2);
    F.cels((P) => acted(P, t, { x: 220, foot: 760, top: 130, snap: 4, keys: [[0, 0, 0, 0], [6.0, -0.05, 0.02, 0], [6.5, -0.08, 0.07, 0], [6.81, 0.07, 0.03, 0.01]] }, () => { back(P, { t: twos(T), x: -90, y: -34 + bob }); A.hand(P, { x: 636, y: 412 + bob, ang: still ? 1.12 : 1.45, s: 0.86, kind: "two", rim: rimLight }); }), cam);
    // one box goes right across the lens before the hand comes up to meet the rest
    const u = ramp(5.74, 6.28, t);
    if (u > 0 && u < 1) F.cels((P) => {
      const X = mix(1680, -420, u), Y = mix(80, 30, u);
      for (let i = 0; i < 9; i++) { const y = Y - 170 + 42 * i; P.line([[X + 200, y], [X + 700 + 200 * hash(i), y - 30]], [16, 0], i % 2 ? BONE : ORANGE, { a1: 0.6, wob: 0 }); }
      container(P, { x: X, y: Y, w: 560, ang: 0.3 - 0.7 * u, back: true });
    }, cam);
    rain(F, t, 0.22, IN, still ? [880, 340, 3000, stop] : undefined);
    return { bars: 0.09, flash: frames(t, stop, 1) ? 0.7 : 0, zoomBlur: t >= stop ? 0.11 * Math.exp(-(t - stop) * 11) : 0.022 * k, zoomAt: [0.66, 0.42] };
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
    if (frames(t, go, 2)) {
      F.cels((P) => {
        card(P, "#f4ecdc", INK, 616, 408);
        const inked = lit(P, INK, 1, 5);
        inked.fill([[-200, 420, 1], [100, 392], [138, 524], [-200, 720, 1]]);
        A.hand(inked, { x: 182, y: 458, ang: Math.PI / 2 - 0.55, s: 1.75, kind: "two" });
        container(P, { x: 1070, y: 408, w: 660, ang: -0.16, col: INK, dark: INK, lit: INK, mark: "#f4ecdc", rim: INK });
      }, cam);
      return { grain: 0.06, bloom: 0, bars: 0.06 };
    }
    F.cels((P) => {
      wave(P);
      const bx = mix(mix(1230, 1184, creep) + 6 * shud, 1052, out), by = mix(400 + 4 * shud, 452, out), bw = mix(900, 230, out);
      if (t >= go) for (let i = 0; i < 9; i++) { const v = (hash(i + 4) - 0.5) * bw * 0.5; P.line([[bx - bw * 0.4, by + v], [mix(bx, 560, 0.35 + 0.5 * out), mix(by, 380, out) + v * 2.4]], [10 * (1 - out) + 4, 0], i % 2 ? BONE : ORANGE, { a1: 0.85, wob: 0 }); }
      container(P, { x: bx, y: by, w: bw, ang: -0.04 + 0.012 * shud - 0.3 * out, back: t < go });
      // the sleeve, then the hand: it meets the steel, draws back low, and whips up through
      const d = twos(t, 24), load = outBack(ramp(7.6, 7.94, d)), thru = ramp(go, go + 0.45, d);
      const wx = 168 - 26 * smooth(7.0, 7.45, t) + 24 * load * (t < go ? 1 : 0) + (t >= go ? 58 - 30 * smooth(0.1, 1, thru) : 0) + 3 * shud, wy = 458 + 3 * shud + (t < go ? -8 * load : -40 + 22 * smooth(0.1, 1, thru));
      const smearing = t < go && d >= go - 2.5 / 24;
      const rot = t >= go ? -0.72 + 0.26 * smooth(0.1, 1, thru) : smearing ? -0.3 : 0.4 * load;
      const arm = [[-200, 420, 1], [wx - 30, wy - 66], [wx + 6, wy + 66], [-200, 720, 1]];
      if (smearing) {
        const at = (u, r) => { const q = mix(0.4, -0.62, u); return [wx + r * Math.cos(q), wy + r * Math.sin(q)]; };
        for (const [r, w, col, a1] of [[350, 90, "#f4ecdc", 0.92], [300, 46, ORANGE, 1], [396, 18, [2.4, 1.6, 0.6], 1], [220, 30, "#f4ecdc", 0.7]]) P.line(Array.from({ length: 9 }, (_, i) => at(i / 8, r)), [0, w * 0.4, w, w * 0.7], col, { a1, wob: 0 });
      }
      P.fill(arm, { col: "#eee6d2", col2: "#ab9a88", grad: [0, 440, 40, 640], hard: 0.8, ink: INK, inkW: 7, rim: rimLight, rimW: 14, rimDir: [0.2, -0.98], tex: 0.25 });
      P.line([[-200, 560], [wx - 4, wy + 6]], [76, 46], INK, { clip: arm });
      A.hand(P, { x: wx, y: wy, ang: Math.PI / 2 + rot, s: 1.75, kind: "two", rim: rimLight });
      // the air held between the tips and the steel
      for (let i = 0; i < 4; i++) { const R = 34 + 30 * i + 6 * Math.sin(t * 17 + i); P.line(Array.from({ length: 9 }, (_, j) => [606 - R * 0.34 * Math.cos((j - 4) * 0.34), 408 + R * 1.5 * Math.sin((j - 4) * 0.34)]), [0, 8 - i, 0], i % 2 ? ORANGE : BONE, { a1: (0.9 - 0.2 * i) * (1 - out) * (1 - load), wob: 0 }); }
      ring(P, 640, 408, t - go, 760, [2.4, 1.8, 1], 1, 22);
      burst(P, t - go, 640, 408, 36, 660, ORANGE, 31);
    }, cam);
    if (t >= go) F.sky("SPEED", { t, a: "#ffd9a0", aa: 0.7, b: [620, 400, 0.4, 0], blend: "over" });
    rain(F, t, 1, t < go ? IN : OUT, t < go ? [606, 408, 270, 6.79] : undefined);
    return { bars: 0.06, bloom: 1.05, zoomBlur: t >= go ? 0.13 * Math.exp(-(t - go) * 9) : 0, zoomAt: [0.5, 0.45] };
  }],
  // the proof: one box, drawn twice. Where it was, coming in; where it is, going back. The same steel.
  [8.5, (F, t) => {
    const a = t - 8.5, d = twos(t), snap = t >= 9.25, push = outBack(ramp(9.25, 9.5, t));
    const cam = { x: 640 + 20 * a + 12 * push, y: 352, zoom: mix(1.1, 1.03, outCubic(a / 0.75)) + 0.1 * push, roll: -0.025 + 0.02 * push };
    sky(F, t, { cam: { ...cam, zoom: 1.08 }, hz: 600, c: [1020, 180], swirl: 1.4, glow: "#8b8684" });
    F.cels((P) => under(P, t), { ...cam, zoom: 1.04 });
    const fly = ramp(8.5, 10.0, t), X = mix(990, 1150, fly), Y = mix(322, 262, fly), W = mix(350, 218, fly);
    rain(F, t, 0.9, OUT);
    F.cels((P) => {
      shade(P, 372, 420, 170, 290);
      // where it was: one dashed outline, its arrow still pointing in; where it is: going out
      const c = Math.cos(-0.1), s0 = Math.sin(-0.1), at = (u, v) => [690 + (u * c - v * s0) * 0.825, 340 + (u * s0 + v * c) * 0.825];
      for (const q of [[[-200, -80], [-156, -120], [244, -120], [244, 46], [200, 90], [-200, 90]], [[120, -20], [-40, -20], [-40, -52], [-130, 6], [-40, 64], [-40, 32], [120, 32]]]) q.forEach(([u, v], i) => {
        const [U, V] = q[(i + 1) % q.length], n = Math.max(1, Math.round(Math.hypot(U - u, V - v) / 46));
        for (let j = 0; j < n; j++) P.line([at(mix(u, U, j / n), mix(v, V, j / n)), at(mix(u, U, (j + 0.6) / n), mix(v, V, (j + 0.6) / n))], [6, 6], BONE, { a1: 1 - 0.55 * fly, wob: 0 });
      });
      // the rest of the cargo pouring back out past the crane
      for (const [x0, y0, w, v, an] of [[560, 150, 90, 1, -0.4], [820, 500, 130, 1.4, 0.25], [760, 130, 60, 0.7, 0.5], [1080, 560, 74, 0.9, -0.2], [460, 560, 110, 1.6, 0.4], [1000, 110, 96, 1.1, 0.15]]) {
        const x = x0 + 300 * v * a, y = y0 - 46 * v * a * (y0 < 340 ? 1 : -0.3);
        for (let j = 0; j < 3; j++) P.line([[x - w * 0.5, y + (j - 1) * w * 0.16], [x - w * (2.4 + j * 0.3), y + (j - 1) * w * 0.3]], [w * 0.05, 0], j % 2 ? BONE : ORANGE, { a1: 0.7, wob: 0 });
        container(P, { x, y, w, ang: an + v * a * 0.5 });
      }
      for (let i = 0; i < 3; i++) { const y = -55 + i * 62; P.line([at(225, y), [X - W * 0.55, Y + 22 + y * 0.8 * (W / 330)]], [0, 8], i % 2 ? BONE : ORANGE, { a1: 0.85, wob: 0 }); }
      container(P, { x: X, y: Y, w: W, ang: -0.1 });
      // shards of what broke, flying home into it
      burst(P, 0.85 * (1 - ramp(8.5, 9.15, t)), X, Y, 26, 420, BONE, 61);
      // drawn back across his chest, swung, carried through
      const pose = beat(t, [[0, "follow"], [8.83, "windup"], [9.2, "cut"], [9.62, "follow"]]), who = { x: 372, y: 620, h: 520 };
      acted(P, t, { x: 372, foot: 620, top: 130, snap: 4, keys: [[0, 0.04, 0.03, 0], [8.83, -0.09, 0.07, -0.03], [9.25, 0.13, 0, 0.04], [9.66, 0.05, 0.03, 0.01]] }, () => {
        A.figure(P, { ...who, pose, t: d, expr: pose === "windup" ? "grit" : snap ? "shout" : "power", wind: snap ? 2.6 : 1.5 });
        if (frames(t, 9.2, 2)) A.sweep(P, "windup", "cut", { ...who, bulge: -0.4 });
      });
      const [hx, hy] = A.handAt("cut", who);
      ring(P, hx, hy, t - 9.25, 72, [2.4, 1.7, 0.9], 1, 10, 16);
      burst(P, t - 9.25, hx, hy, 14, 120, ORANGE, 41);
    }, cam);
    rain(F, t, 0.18, OUT);
    return { bars: 0.08, bloom: 1.05, zoomBlur: snap ? 0.07 * Math.exp(-(t - 9.25) * 12) : 0, zoomAt: [0.36, 0.45] };
  }],
  // now all of it. Every wind turns toward him: seen from low down, three quarters on
  [10.0, (F, t) => {
    const a = t - 10.0, cam = { x: 668 - 30 * a, y: 356, zoom: mix(1.06, 1.18, outCubic(a / 1.1)), roll: 0.11 };
    sky(F, t, { cam: { ...cam, zoom: 1.25 }, c: [900, 60], swirl: 1.8 + a, hz: 660 });
    F.cels((P) => { quay(P, { t, lean: 0.1, near: false }); }, { ...cam, zoom: 1.1 });
    F.sky("SPEED", { t, a: "#ff9a30", aa: 0.55, b: [820, 200, 0.5, 0], blend: "over" });
    F.cels((P) => {
      A.gale(P, { x: 930, y: 118, r: mix(110, 190, a / 1.1), t, charge: 0.4 + 0.5 * smooth(0, 0.8, a), roll: -0.2 });
      swarm(P, { x: 900, y: 150, t: t * 1.5, n: 18, r0: 760, r1: 150, pull: 0.6, size: 1.3 });
      shade(P, 470, 470, 330, 380);
      const pose = beat(t, [[0, "windup"], [10.29, "gather"], [10.79, "heave"]]), who = { x: 430, y: 930, h: 860 };
      acted(P, t, { x: 430, foot: 930, top: 70, snap: 3.5, keys: [[10, 0, 0.05, 0], [10.08, -0.04, 0.09, -0.02], [10.29, 0.07, -0.02, 0.03], [10.6, 0.04, 0.05, 0.01], [10.79, -0.05, -0.04, -0.02]] }, () => {
        A.figure(P, { ...who, pose, t: twos(t), expr: pose === "windup" ? "grit" : "shout", yaw: pose === "windup" ? -0.3 : 0.4, pitch: -0.12, wind: 2.8 });
        if (frames(t, 10.25, 2)) A.sweep(P, "windup", "gather", { ...who, bulge: -0.42, k: 0.8 });
      });
    }, cam);
    F.cels((P) => swarm(P, { x: 640, y: 330, t: t * 1.7, n: 6, r0: 760, r1: 420, pull: 0.8, size: 1.7, seed: 70 }), cam);
    return { bloom: 1.15, bars: 0.08, zoomBlur: 0.025, zoomAt: [0.6, 0.4] };
  }],
  // the wide: the port in the air, the seal small under one ring of wind
  [11.125, (F, t) => {
    const a = t - 11.125, c = smooth(11.2, 13.0, t), hold = t < 13 ? t : 13 + (t - 13) * 0.1, cam = { x: 640, y: mix(400, 370, outCubic(a / 0.875)), zoom: mix(1.3, 1.14, outCubic(a / 0.875)), roll: mix(-0.04, -0.01, a) };
    port(F, hold, cam, { hz: 560, c: [640, 205], swirl: 1.2 + 1.6 * c });
    F.cels((P) => {
      A.gale(P, { x: 790, y: 232, r: mix(90, 272, outCubic(c)), t: hold, charge: 0.25 + 0.75 * c, roll: -0.07 });
      swarm(P, { x: 790, y: 242, t: hold, n: 28, r0: 900, r1: 150, pull: 0.5, squash: 0.5, size: 0.8 });
      flying(P, { x: 780, y: 270, t: hold, n: 9, r: mix(620, 440, c), squash: 0.42, size: 0.85 });
      shade(P, 250, 560, 300, 300, 0.6);
      const up = outBack(ramp(11.5, 11.8, twos(hold, 24))), bob = 5 * Math.sin(hold * 2.2);
      P.with((u, v) => [u * 0.82 - 30, 730 + (v - 760) * 0.82, 0.82], () => acted(P, hold, { x: 240, foot: 790, top: 130, snap: 3, keys: [[11.1, 0.03, 0.06, 0], [11.25, -0.08, 0.08, -0.02], [11.5, 0.08, -0.03, 0.03], [11.8, 0.05, 0.01, 0.01]] }, () => {
        back(P, { t: twos(hold), x: -40, y: bob });
        A.hand(P, { x: 684, y: 378 + bob - 46 * up, ang: mix(1.3, 0.62, up), s: 1.02, kind: "two", rim: rimLight });
      }));
      const hy = 340 + 46 * (1 - up);
      for (let i = 0; i < 3; i++) P.line([[620, hy], [mix(620, 790, 0.5) + 26 * Math.sin(hold * 13 + i * 2), 300], [790 + (i - 1) * 44, 318]], [3, 9, 0], i ? ORANGE : [2.4, 2.1, 1.5], { a1: c, add: 0.6, wob: 0 });
    }, cam);
    rain(F, hold, 0.9 * (1 - 0.3 * c), OUT);
    return { bloom: 1.1 + 0.3 * c };
  }],
  // the wide: the whole port in the air, the seal small on one box under a ring of wind that does not fit the sky
  [12.0, (F, t) => {
    const a = t - 12.0, hold = t < 13 ? t : 13 + (t - 13) * 0.1, g = outCubic(ramp(12.0, 13.0, t));
    const cam = { x: 640, y: 360, zoom: mix(1.1, 1.0, outCubic(a / 1.25)), roll: -0.03 };
    port(F, hold, cam, { hz: 560, c: [820, 170], swirl: 2.2 + g });
    F.cels((P) => {
      A.gale(P, { x: 850, y: 190, r: mix(360, 500, g), t: hold, charge: 1, roll: -0.09 });
      swarm(P, { x: 820, y: 210, t: hold, n: 30, r0: 940, r1: 220, pull: 0.5, squash: 0.55, size: 0.75 });
      flying(P, { x: 800, y: 250, t: hold, n: 11, r: mix(640, 500, g), squash: 0.5, size: 0.8 });
      shade(P, 350, 560, 170, 200, 0.75);
      container(P, { x: 350, y: 672, w: 310, col: "#8c8273", dark: "#3c3430", lit: "#c9bca8", mark: "#b9481a" });
      const pose = beat(hold, [[0, "windup"], [12.4, "thrust"]]), who = { x: 350, y: 646, h: 300 };
      const [hx, hy] = A.handAt("thrust", who);
      if (pose === "thrust") for (let i = 0; i < 3; i++) P.line([[hx, hy], [mix(hx, 700, 0.55) + 30 * Math.sin(hold * 13 + i * 2), hy - 70 + 20 * i], [720 + 40 * i, 190 + 30 * i]], [3, 11, 0], i ? ORANGE : [2.4, 2.1, 1.5], { add: 0.6, wob: 0 });
      acted(P, hold, { x: 350, foot: 646, top: 390, snap: 3.5, keys: [[12, -0.03, 0.06, 0], [12.25, -0.09, 0.1, -0.02], [12.4, 0.09, -0.04, 0.03], [12.8, 0.05, 0.01, 0.01]] }, () => {
        A.figure(P, { ...who, pose, t: twos(hold), expr: pose === "windup" ? "grit" : "shout", wind: 2.6 });
        if (frames(t, 12.375, 2)) A.sweep(P, "windup", "thrust", { ...who, bulge: -0.4 });
      });
    }, cam);
    rain(F, hold, 0.8, OUT);
    return { bloom: 1.2, bars: 0.06 };
  }],
  // one held breath: nothing in the air moves but his mouth
  [13.25, (F, t) => {
    const a = t - 13.25, cam = { x: 648, y: 268, zoom: mix(1.7, 1.8, a / 0.6), roll: 0.02 };
    sky(F, 13.0, { cam: { ...cam, zoom: 1.3 }, c: [640, -30], swirl: 2.8, hz: 700 });
    F.cels((P) => { A.gale(P, { x: 640, y: 40, r: 250, t: 13.0, charge: 1, roll: -0.07 }); swarm(P, { x: 640, y: 240, t: 13.0, n: 16, r0: 620, r1: 300, size: 1, squash: 0.6 }); }, { ...cam, zoom: 1.25 });
    rain(F, 13.0, 1.2, OUT);
    F.cels((P) => acted(P, t, { x: 640, foot: 720, top: 40, snap: 3, keys: [[13.25, 0, 0, 0], [13.33, 0, -0.025, 0], [13.6, 0.025, 0.05, 0]] }, () => A.bust(P, { t: 13.25, expr: "calm", grin: mix(0.2, 1, smooth(13.45, 13.7, twos(t))), open: 1 - 0.3 * smooth(13.3, 13.5, t), brow: 2, wind: 0.15, yaw: -0.14, pitch: 0.04, hands: false })), cam);
    return { bars: 0.14, bloom: 1.1, sat: 0.92 };
  }],
  // let go
  [13.875, (F, t) => {
    const a = t - 13.875, k = outCubic(a / 1.5), cam = { x: 640, y: mix(330, 356, k), zoom: mix(1.14, 1.0, outCubic(a / 0.5)) };
    if (frames(t, 13.875, 3)) {
      const white = !frames(t, 13.875 + 2 / 24, 1), one = white ? "#f4ecdc" : INK, two = white ? INK : "#ff7a14";
      F.cels((P) => {
        card(P, one, two, 640, 300);
        A.figure(lit(P, two, 1, 4), { x: 640, y: 672, h: 500, pose: "thrust", t: 13.875, wind: 0.2, expr: "power", rim: null });
      });
      return { grain: 0.06, bloom: 0 };
    }
    sky(F, t, { cam, c: [640, 220], swirl: -2.2 * (1 - k), hz: 560, open: k });
    const over = 0.34 * smooth(0.22, 0.45, a) * (1 - 0.6 * smooth(0.8, 1.5, a)), thrown = inCubic(ramp(0.12, 0.95, a));
    F.cels((P) => quay(P, { t, lean: over + 0.05 * Math.exp(-a * 1.5) * Math.cos(a * 9) }), cam);
    F.cels((P) => {
      A.gale(P, { x: 640, y: 215 + 170 * thrown, r: 268 + 1500 * thrown, t, charge: 1 - smooth(0.82, 0.98, a), tilt: 0.92 - 0.3 * thrown, roll: -0.07, halo: 1 - smooth(0.2, 0.5, a) });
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
      shade(P, 640, 470, 230, 290, 0.82);
      container(P, { x: 640, y: 704, w: 340, ang: 0, col: "#8c8273", dark: "#3c3430", lit: "#c9bca8", mark: "#b9481a" });
      const pose = beat(t, [[0, "windup"], [14.17, "cut"], [14.5, "follow"]]), who = { x: 640, y: 676, h: 500 };
      acted(P, t, { x: 640, foot: 676, top: 196, snap: 4, keys: [[13.875, -0.05, 0.08, -0.02], [14.17, 0.14, -0.03, 0.04], [14.5, 0.09, 0.07, 0.02]] }, () => {
        A.figure(P, { ...who, pose, t: twos(t), expr: pose === "windup" ? "grit" : "shout", wind: 3.4 * Math.exp(-a) + 0.4 });
        if (frames(t, 14.125, 3)) A.sweep(P, "windup", "cut", { ...who, bulge: -0.45 });
      });
      burst(P, a - 0.13, 640, 215, 46, 900, BONE, 50);
    }, cam);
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
      for (const [x, y, w, an, v] of [[260, 130, 210, -0.5, -1], [1050, 90, 150, 0.7, 1], [1130, 340, 270, 0.3, 1], [150, 350, 130, -1.1, -1], [850, 40, 90, -0.2, 1]]) container(P, { x: x + 40 * v * a, y: y + 260 * a * a + 90 * a, w, ang: an + v * a * 0.9, back: true });
      shade(P, 560, 450, 260, 300, 0.5);
    }, cam);
    F.cels((P) => acted(P, t, { x: 560, foot: 668, top: 130, snap: 2.6, breath: 2.6, keys: [[14.75, -0.04, 0, 0], [14.85, 0.05, 0.09, 0.02], [15.2, 0.015, 0.035, -0.02]] }, () => A.figure(P, { x: 560, y: 668, h: 540, pose: "spent", t: twos(t), expr: "spent", yaw: t < 15.0 ? -0.1 : 0.32, wind: mix(2.4, 0.6, outCubic(a / 0.7)), face: { grin: t < 15.0 ? 0.6 : 0.4, open: t < 15.0 ? 0.75 : 0.7 - 0.45 * smooth(15.1, 15.35, t) } })), cam);
    return { bloom: 1.05, bars: 0.09, fade: 0 };
  }],
  // daylight. He stands where the pup stood, turns once more, and is the pup
  [15.5, (F, t) => {
    const a = t - 15.5, z = mix(1.6, 1, smooth(0.95, 1.65, a)), cam = { x: mix(PUP[0], 640, smooth(0.95, 1.65, a)), y: mix(PUP[1] - 30, 360, smooth(0.95, 1.65, a)), zoom: z };
    F.sky("BARE", { t, tex: F.plate(t), aa: 1 - smooth(1.04, 1.14, a), ...cam });
    const g = smooth(0.56, 0.92, a), shed = smooth(1.08, 1.3, a), to = { x: PUP[0], y: 626, h: 330 };
    F.cels((P) => {
      const body = (Q, rim) => A.figure(Q, { ...to, pose: a < 0.36 ? "gather" : "rest", t: twos(t), expr: "calm", wind: 1.6 * (1 - ramp(0, 0.6, a)) + 0.3, rim });
      P.fill(ellipse(PUP[0], 626, 110, 16, 24), { col: "#8a55c8", a1: 0.45 * (1 - smooth(0.5, 0.75, a)), soft: 14, wob: 0 });
      // the light takes him, then the one outline draws in to the pup's
      if (a < 0.56) acted(P, t, { x: PUP[0], foot: 626, top: 296, snap: 4.5, keys: [[15.5, -0.05, 0, 0], [15.6, 0.04, 0.07, 0.02], [15.86, 0, -0.02, 0]] }, () => { body(P, rimLight); const k = smooth(0.42, 0.56, a); if (k > 0) body(lit(P, [2.2, 1.5, 0.55], k), null); });
      else if (shed < 1) change(P, { ...to, g: 1 - g, gold: 1 - smooth(0.6, 0.72, a) * (1 - smooth(0.82, 0.92, a)), a: 1 - shed });
      swarm(P, { x: PUP[0], y: PUP[1] - 60 * (1 - g), t: -t * 1.3, n: 16, r0: 330, r1: 70, pull: 0.6, spin: -1, size: 0.7, a1: smooth(0.3, 0.6, a) * (1 - smooth(1.05, 1.4, a)) });
      ring(P, PUP[0], PUP[1] + 40, (a - 1.08) * 1.5, 300, [2.2, 1.5, 0.6]);
      burst(P, (a - 1.08) * 1.8, PUP[0], PUP[1], 16, 280, ORANGE, 90);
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
  F.shader("BACK", BACK); F.shader("RAIN", RAIN); F.shader("TURN", TURN); F.shader("BARE", BARE);
  await F.loadPlates("p-topological-ml-toolkit");
};
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.5 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
