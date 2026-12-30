// Shot 10, the palm shuts: one white breath (one huge place). Light: the burst, then dawn-pale shelves. Moving: the heap blown away.
import { hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { flat } from "./hero-kit.js";
import { mix } from "../painter.js";
import { glsl } from "../gl.js";
import { fist, leaf, lib, motes, rightPage } from "./noon-seal-kit.js";
import { INK, ring } from "./noon-seal.js";
import { cup } from "./noon-seal-shot8.js";

const C = [640, 345], Q = 0.66;
const polar = (r, a) => [C[0] + r * Math.cos(a), C[1] + r * Q * Math.sin(a)];
const front = (t) => 40 + 430 * outCubic(ramp(0.05, 0.24, t)) + 800 * ramp(0.18, 0.86, t) ** 1.4;

// the same shelves as the night library, at dawn, shown only where the front has passed. uB: front radius, dusk, light
const DAWN = glsl`
void main() {
  vec2 p = sheet(); float h = p.y + 1150., u = (p.x - 640.) / h, row = 12500. / h;
  float bay = fract(u * 6.4 + .5), fy = fract(row), k = u * 66.;
  vec2 book = vec2(floor(k), floor(row));
  float bx = fract(k + .35 * (hash(book + 1.) - .5)), tall = .44 + .36 * hash(book), v = fy - .14;
  float spine = step(0., v) * step(v, tall) * step(.1, bx) * step(bx, .94) * step(.12, hash(book + 2.));
  float upright = step(abs(bay - .5), .045), board = step(fy, .14), lip = step(abs(fy - .128), .016);
  float pick = hash(book + 9.);
  vec3 tint = pick < .34 ? vec3(.80, .46, .50) : pick < .6 ? vec3(.38, .64, .70) : pick < .82 ? vec3(.52, .50, .78) : vec3(.94, .72, .42);
  vec3 c = mix(vec3(.44, .36, .52), vec3(.58, .46, .52), smoothstep(0., 1., fy));
  c = mix(c, tint * (.8 + .3 * hash(book + 4.)) * (bx < .36 ? 1.2 : .92), spine);
  c = mix(c, vec3(.30, .20, .36), spine * step(abs(bx - .94), .06));
  c += vec3(.3, .2, .06) * spine * step(.7, hash(book + 3.)) * (step(abs(v - tall * .72), .025) + step(abs(v - tall * .2), .018));
  c = mix(c, vec3(.82, .68, .60), max(board, upright));
  c += vec3(.2, .17, .12) * lip;
  c *= mix(1., .55, step(abs(fy - .97), .05));
  float d = length((p - vec2(640, 330)) * vec2(1., 1.25));
  c = mix(c, vec3(1., .94, .76), exp(-d / 290.) * .9 * uB.z);
  c = mix(c, vec3(.30, .28, .56), smoothstep(330., 820., d) * .55);
  float a = atan(p.y - 330., p.x - 640.);
  c += vec3(1., .8, .45) * smoothstep(.5, .74, fbm(vec2(a * 6., uT * .25))) * exp(-d / 520.) * .26 * uB.z;
  c = mix(c, c * vec3(.30, .26, .52), uB.y);
  float e = length((p - vec2(640, 345)) * vec2(1., 1. / .66)) + 46. * (fbm(p * .02) - .5);
  float m = smoothstep(uB.x + 24., uB.x - 24., e);
  o = vec4(c * m, m);
}`;

// the heap, sheet by sheet: it stands until the front reaches it, then it is carried off, tumbling
function heapOff(P, t, R, flying) {
  for (let i = 0; i < 560; i++) {
    const a = i * 2.39996 + 0.3 * hash(i + 3), r0 = 110 + 800 * Math.sqrt((i + 0.5) / 560) + 40 * (hash(i + 4) - 0.5);
    const hit = r0 < R; if (hit !== flying) continue;
    const over = hit ? (R - r0) / R : 0, r = hit ? R * (1.02 + 0.42 * hash(i + 5) * Math.min(1, over * 4)) + 60 * hash(i + 6) : r0;
    const [x, y] = polar(r, a), w = (46 + 84 * hash(i + 7) ** 2) * (hit ? 1 - 0.45 * over : 1);
    if (x < -150 || x > 1430 || y < -130 || y > 850) continue;
    const ang = a + 1.57 + 1.3 * (hash(i + 8) - 0.5) + (hit ? (hash(i + 9) - 0.5) * 16 * over : 0.03 * Math.sin(t * 30 + i));
    if (hit && i % 2 === 0) P.line([polar(Math.max(r0, r - 90 - 260 * over), a), [x, y]], [0, w * 0.4], "#fff4d0", { a1: 0.55 * (1 - over) });
    const lit = hit ? 0.95 : Math.max(0.12, 0.82 - (r0 - R * 0.7) / 480) * (0.6 + 0.4 * hash(i + 12));
    leaf(P, x, y, w, ang, lit, { a1: hit ? 1 - ramp(0.55, 0.85, over) : 1, tilt: 0.45 + 0.4 * Math.abs(Math.sin(i + (hit ? 30 * over : 0))) });
  }
}

// the breath itself: a rolling ring of white cloud, inked as one mass
function breath(P, t, R) {
  const k = ramp(0.06, 0.62, t); if (k <= 0 || k >= 1) return;
  const size = (i) => (20 + 110 * hash(i + 20) ** 1.6) * Math.min(1, k * 6) * (1 - k * k);
  const puffs = Array.from({ length: 62 }, (_, i) => { const a = (i / 62) * 6.2832 + 0.09 * hash(i + 21) + 0.25 * k, [x, y] = polar(R * (0.9 + 0.12 * hash(i + 22) + 0.06 * Math.sin(a * 5 + 1)), a); return [x, y, size(i), a]; });
  const lobe = (x, y, r, a, o) => P.fill(Array.from({ length: 12 }, (_, j) => { const b = (j / 12) * 6.2832 + a, m = r * (1 + 0.16 * (j % 2)); return [x + m * Math.cos(b), y + m * 0.86 * Math.sin(b), j % 2 ? 0 : 1]; }).map(([u, v, c]) => (c ? [u, v, 1] : [u, v])), o);
  for (const [x, y, r, a] of puffs) lobe(x, y, r + 7, a, { col: "#2a2660", wob: 3 });
  for (const [x, y, r, a] of puffs) lobe(x, y, r, a, { col: "#b9c4f4", wob: 3 });
  for (const [x, y, r, a] of puffs) lobe(x + r * 0.2 * Math.cos(a), y + r * 0.2 * Math.sin(a), r * 0.76, a + 0.5, { col: [1.04, 1.02, 0.96], wob: 3 });
}

export function flames(P, x, y, s, burn, t) {
  if (burn <= 0) return;
  const beat = Math.floor(t * 12);
  P.line([[x - 74 * s, y - 20 * s], [x + (-74 + 150 * burn) * s, y - 20 * s]], [20 * s, 30 * s], [0.6, 0.24, 0.03], { add: 1, soft: 24 * s });
  // drawn coat by coat, so the tongues melt into one fire: a few tall licks with low flame between, travelling along the line
  for (const [k, col, o] of [[1.2, "#7a2008", {}], [1, "#f0661a", {}], [0.7, [1.6, 0.8, 0.1], {}], [0.34, [2.0, 1.45, 0.35], {}]]) {
    for (let i = 0; i < 11; i++) {
      const u = (i + 0.4 + 0.3 * hash(i + 31)) / 11; if (u > burn) continue;
      const head = Math.max(0, 1 - (burn - u) * 5), px = x + (-76 + 154 * u) * s, py = y - 16 * s, lick = Math.sin(u * 7.5 - t * 4.2) ** 4;
      const h = (12 + 54 * lick + 8 * hash(i * 7 + beat) + 30 * head) * s * (0.3 + 0.7 * k), sway = Math.sin(t * 11 - u * 9 + i) * (6 + 10 * lick) * s, w = (13 + 6 * lick) * s * (0.35 + 0.65 * k);
      P.fill([[px - w, py], [px - w * 0.95, py - h * 0.3], [px - w * 0.3 + sway * 0.6, py - h * 0.62], [px - w * 0.1 - sway * 0.2, py - h * 0.82], [px + sway * 0.5 - 4 * s, py - h, 1], [px + w * 0.35 + sway * 0.1, py - h * 0.7], [px + w * 0.75 + sway * 0.4, py - h * 0.44], [px + w, py - h * 0.14], [px + w * 0.6, py + 4 * s], [px - w * 0.6, py + 4 * s]], { col, ...o });
    }
  }
  for (let i = 0; i < 34; i++) {
    const u = (hash(i + 40) + t * (0.9 + hash(i + 41))) % 1, at = hash(i + 42) * burn, px = x + (-76 + 154 * at) * s + 26 * s * u * Math.sin(i + t * 4), py = y - 20 * s - u * 120 * s, r = (3.4 - 2.6 * u) * s;
    P.fill([[px - r, py], [px, py - r * 1.8], [px + r, py], [px, py + r * 1.8]], { col: [2.6, 1.3, 0.3], a1: 1 - u, wob: 0 });
  }
}

export function shot10(F, t) {
  const R = front(t), calm = smooth(0.3, 0.72, t), dusk = smooth(0.82, 1.15, t), push = smooth(0.5, 1.2, t);
  const cam = { x: 640, y: mix(360, 332, push), zoom: mix(1.16, 1.0, outCubic(ramp(0, 0.45, t))) + 0.22 * push };
  lib(F, t, { light: [640, 300], k: mix(0.5, 0.95, calm) - 0.5 * dusk, cam });
  if (!F.air.NS10_DAWN) F.shader("NS10_DAWN", DAWN);
  if (t > 0.07) F.sky("NS10_DAWN", { t, b: [R, 0.85 * dusk, mix(1, 0.62, smooth(0.6, 1.1, t)), 0], blend: "over", ...cam });
  F.cels((P) => heapOff(P, t, R, false), cam);
  F.cels((P) => {
    if (t < 0.4) for (let i = 0; i < 40; i++) {
      const a = i * 0.157 + 0.12 * hash(i + 50), r = 120 + 700 * ramp(0, 0.4, t) + 200 * hash(i + 51);
      P.line([polar(r, a), polar(r + 160 + 320 * hash(i + 52), a)], [0, 5 + 9 * hash(i + 53), 0], i % 3 ? "#fff8e2" : INK, { a1: 1 - ramp(0.2, 0.4, t) });
    }
    breath(P, t, R);
    heapOff(P, t, R, true);
  }, cam);
  // it lands, holds four frames past the two flat drawings, then drops
  if (t < 0.4) F.cels((P) => {
    const slam = outBack(ramp(0, 0.08, t)), drop = inCubic(ramp(0.25, 0.4, t)), y = C[1] + 900 * drop, lit = 1 - ramp(0.24, 0.32, t);
    P.fill(ring(640, y - 40, 190), { col: [0.9, 0.68, 0.24], add: 1, soft: 120, a1: lit, wob: 0 });
    for (let i = 0; i < 13; i++) { const a = i * 0.483 + 0.2, L = (340 + 420 * hash(i + 60)) * (0.4 + 0.6 * slam), w = 0.03 + 0.05 * hash(i + 61); P.fill([[640, y - 40, 1], [640 + L * Math.cos(a - w), y - 40 + L * Math.sin(a - w), 1], [640 + L * Math.cos(a + w), y - 40 + L * Math.sin(a + w), 1]], { col: [1.6, 1.4, 0.8], a1: 0.9 * lit, wob: 0 }); }
    P.light = [0.1, -0.99];
    fist(P, 630, y, mix(2.2, 1.5, slam));
  }, cam);
  // his open palm comes up at the lower edge
  const up = outCubic(ramp(0.36, 0.5, t));
  if (up > 0) F.cels((P) => {
    P.light = [0.1, -0.99];
    const y = 640 + 280 * (1 - up), arm = [[140, -6], [60, 46], [150, 150], [330, 290], [480, 210], [300, 60]];
    P.fill(ring(620, y, 300, 130), { col: "#22081c", a1: 0.6, soft: 60, wob: 0 });
    const gold = flat(P, "#ffc23c", { a1: 1, wob: 0 }); gold.line = () => {};
    for (const [dx, dy] of [[-7, -5], [7, -5], [0, -9]]) cup(gold, 620 + dx, y + dy, 1.2, { arm });
    cup(P, 620, y, 1.2, { arm, o: { col: "#c4bac6", col2: "#3a2a50", hard: 0.6, jag: 10, tex: 0.3, ink: INK, inkW: 7, rim: "#ffcf58", rimW: 16, rimDir: [0, -1] } });
    P.fill(ring(620, y - 6, 140, 34), { col: [0.6, 0.38, 0.1], add: 1, soft: 30, wob: 0 });
  });
  F.cels((P) => {
    const u = ramp(0.5, 0.98, t), v = outCubic(u), s = t < 0.5 ? 0 : mix(0.4, 1.42, outBack(u));
    // it leaves the palm, which is placed on screen, not in the world
    const x = mix(cam.x - 60 / cam.zoom, 640, v) + 60 * (1 - u) * Math.sin(u * 9), y = mix(cam.y + 250 / cam.zoom, 334, v);
    const ang = 0.34 * (1 - u) * Math.cos(t * 9), flip = mix(0.3, 1, outBack(ramp(0.5, 0.8, t))), burn = smooth(0.6, 1.0, t);
    if (s > 0) {
      P.fill(ring(x, y, 150 * s, 170 * s), { col: [0.3, 0.24, 0.1], add: 1, soft: 110, a1: calm, wob: 0 });
      P.with((a, b) => [x + (a - x) * flip, b, 1], () => rightPage(P, x, y, s, ang, burn, t));
      flames(P, x, y, s, burn, t);
    }
    motes(P, t * 0.6, 80, [1.8, 1.6, 1.0]);
  }, cam);
  return { bloom: 0.4 + 0.2 * (1 - calm), knee: 1.0, vig: 0.25 + 0.2 * dusk, grain: 0.022, fringe: 0.004 * (1 - calm), sat: 1.08, zoomBlur: 0.1 * (1 - ramp(0.05, 0.34, t)), zoomAt: [0.5, 0.52] };
}
