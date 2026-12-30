// Shot 1, one huge place: the coast in the plate's own sun. The sea runs up past the pup and stays, stands up, coils him, bursts, and it is him.
import { hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { hush, lens, oval } from "./hero-kit.js";
import { bust, head } from "./earring-seal.js";
import { placed, POST, PUP, RING, ribbon, WATER } from "./earring-seal-kit.js";

const SEA = ["#5fd0d8", "#1560a0"], FOAM = "#f4fcff", PALE = "#c8f0ff", DEEP = "#0b1a48";
const COIL = [[1190, 860], [990, 700], [870, 650], [720, 622], [566, 600], [532, 522], [566, 444], [656, 412], [752, 442], [786, 524], [742, 598], [640, 622], [558, 578], [562, 512]];
const CREST = [[[240, 800], [370, 700], [486, 640], [520, 530], [534, 420], [618, 372], [702, 398], [718, 462], [682, 486]], [[1100, 800], [950, 700], [838, 656], [790, 580], [806, 510], [770, 478], [736, 500], [744, 530]]];
const about = (pts, k, a = 0, c = PUP) => pts.map(([x, y]) => [c[0] + ((x - c[0]) * Math.cos(a) - (y - c[1]) * Math.sin(a)) * k, c[1] + ((x - c[0]) * Math.sin(a) + (y - c[1]) * Math.cos(a)) * k]);

export const grow = (pts, u) => { const k = Math.min(pts.length - 1.001, Math.max(0.2, u * (pts.length - 1))), i = Math.floor(k), f = k - i; return [...pts.slice(0, i + 1), [mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f)]]; };

// a woodblock foam claw: root at (x, y), size r, growing along ang (0 is up)
export function curl(P, x, y, r, ang = 0, side = 1, a1 = 1) {
  const c = Math.cos(ang), s = Math.sin(ang), h = (u, v, k = 0) => [x + (u * side * c + v * s) * r, y + (u * side * s - v * c) * r, k];
  P.fill([h(-1.1, -0.3), h(-0.55, 0.7), h(0.45, 1.45), h(1.55, 1.3), h(2.0, 0.55, 1), h(1.3, 0.92), h(0.72, 0.72), h(0.5, 0.25), h(0.85, -0.3)], { col: FOAM, col2: PALE, grad: [...h(0, 1).slice(0, 2), ...h(0, 0).slice(0, 2)], hard: 0.7, ink: DEEP, inkW: Math.min(4, 1.2 + r * 0.14), a1 });
  const d = h(2.35, 1.35), e = Math.max(1.6, r * 0.2);
  P.fill(oval(d[0], d[1], e, e, 8), { col: FOAM, ink: DEEP, inkW: Math.min(2.4, e), wob: 0, a1 });
}

// the sea's edge: a sheet of water up from the bottom of the frame to y, in uneven tongues with lace and bubbles behind the lip
export function shore(P, y, t, a1 = 1) {
  const edge = (x) => y - 34 * Math.abs(Math.sin(x * 0.0093 + 0.7 + t * 0.9)) ** 0.7 - 11 * Math.abs(Math.sin(x * 0.031 - t * 2.3)) + 9 * Math.sin(x * 0.0047 - t * 1.4) + 70 * ((x - 652) / 700) ** 2 + 24;
  const xs = Array.from({ length: 74 }, (_, i) => -80 + i * 20), lip = xs.map((x) => [x, edge(x)]), down = (d, k = 0) => lip.map(([x, b], i) => [x + k * 20, b + d + 7 * Math.sin(i * 0.55 + k * 2 - t * 4)]);
  P.fill([...xs.map((x) => [x, edge(x) - 16 - 9 * hash(x)]), [1400, 900], [-100, 900]], { col: SEA[0], a1: 0.34 * a1 });
  P.fill([...lip, [1400, 900], [-100, 900]], { col: SEA[0], col2: SEA[1], grad: [640, y - 20, 640, y + 190], hard: 0.45, jag: 26, a1: 0.93 * a1, tex: 0.14 });
  P.fill([...down(70), [1400, 900], [-100, 900]], { col: SEA[1], a1: 0.5 * a1 });
  for (let k = 1; k < 5; k++) P.line(down(22 * k * k * 0.55 + 18, k), Array.from({ length: 19 }, (_, i) => ((i + k) % 3 ? 2 + 7 * hash(i * 3 + k) : 0)), k < 3 ? PALE : SEA[0], { a1: 0.85 * a1 });
  for (let i = 0; i < 70; i++) {
    const x = ((hash(i + 71) * 1460 + t * 26) % 1460) - 90, d = 12 + 44 * hash(i + 72) ** 1.6, r = 4 + 9 * hash(i + 73) ** 2, q = oval(x, edge(x) + d, r * 1.5, r * 0.8, 9);
    P.line([...q.slice(0, 8)], [0, 2.8, 2.8, 0], FOAM, { a1: 0.9 * a1 });
  }
  const w = Array.from({ length: 25 }, (_, i) => 7 + 15 * hash(i + 23) ** 2);
  P.line(lip, w.map((v) => v + 7), DEEP, { a1 });
  P.line(lip, w, FOAM, { a1 });
  for (let i = 0; i < 44; i++) { const x = -70 + i * 33 + 24 * hash(i + 5), r = 2 + 7 * hash(i + 6) ** 2.4, b = edge(x) - 6 + 26 * (hash(i + 7) - 0.5) - 14 * ((t * 1.7 + hash(i)) % 1); P.fill(oval(x, b, r, r, 8), { col: FOAM, ink: DEEP, inkW: 1.6, wob: 0, a1 }); }
  for (let j = -4; j < 8; j++) { const x = ((j + 0.5) * Math.PI - 0.7 - t * 0.9) / 0.0093; if (x > -60 && x < 1340) curl(P, x, edge(x) + 4, 10 + 11 * hash(j + 40), -0.2 + 0.4 * hash(j + 41), x < 652 ? 1 : -1, a1); }
  for (let i = 0; i < 12; i++) { const x = 1280 * hash(i + 90), b = edge(x) + 40 + 150 * hash(i + 91), r = (3 + 8 * hash(i + 92)) * Math.max(0, Math.sin(t * 5 + i * 2)); if (r > 0.6) P.fill([[x - r * 2.2, b, 1], [x, b - r * 0.5], [x + r * 2.2, b, 1], [x, b + r * 0.5]], { col: [1.3, 1.45, 1.5], a1, wob: 0 }); }
}

// a great breaker crossing the frame on the diagonal: front and back are distances along its travel from the middle of the sheet
export function breaker(P, front, back, t) {
  const at = (s, n, c) => [640 + 0.8 * s + 0.6 * n, 360 - 0.6 * s + 0.8 * n, ...(c ? [c] : [])], ns = Array.from({ length: 21 }, (_, i) => -900 + i * 90);
  const wig = (n, j) => 62 * Math.sin(n * 0.0071 + t * 6 + j * 1.3) + 34 * Math.sin(n * 0.019 - t * 9 + j * 2.6);
  for (const [j, [o, col, col2]] of [[0, FOAM, PALE], [34, "#58c2ea", "#2274cc"], [150, "#2274cc", "#14387e"], [350, "#14387e", "#0d2350"]].entries()) {
    const f = (n) => front - o + wig(n, j), b = (n) => back + o + wig(n, j + 4);
    P.fill([...ns.map((n) => at(f(n), n)), ...ns.map((n) => at(b(n), n)).reverse()], { col, col2, grad: [...at(front - o, 0), ...at(front - o - 420, 0)], hard: 0.25, ink: DEEP, inkW: 7, tex: 0.12 });
    if (j > 1) continue;
    for (let i = 0; i < 17; i++) {
      const n = -720 + i * 90 + 40 * hash(i + j * 20), r = 24 + 40 * hash(i + j * 9 + 2) ** 1.5;
      curl(P, ...at(f(n) - 6, n), r, 0.93, i % 3 ? 1 : -1);
      curl(P, ...at(b(n) + 6, n), r * 0.8, 0.93 + Math.PI, 1);
    }
  }
  // swells rolling inside the body, faster than the wave: the frames it covers keep three depths instead of flat water
  for (let k = 0; k < 3; k++) {
    const s = front - 470 - k * 430 + 260 * ((t * 3) % 1);
    if (s < back + 420 || s > front - 300) continue;
    const f = (n) => s + wig(n, k + 2) * 0.7 + 80 * Math.abs(Math.sin(n * 0.0052 + k * 1.9)) ** 2;
    P.fill([...ns.map((n) => at(f(n), n)), ...ns.map((n) => at(f(n) - 250, n)).reverse()], { col: "#58c2ea", col2: "#14387e", grad: [...at(s + 60, 0), ...at(s - 190, 0)], hard: 0.3, ink: DEEP, inkW: 7, tex: 0.14 });
    P.line(ns.map((n) => at(f(n) - 16, n)), [2, 18, 7, 22, 4, 16, 3, 20, 2], FOAM, {});
    for (let i = 0; i < 7; i++) { const n = -600 + i * 200 + 90 * hash(i + k * 11); curl(P, ...at(f(n) - 4, n), 34 + 62 * hash(i * 3 + k) ** 1.6, 0.93, i % 3 ? 1 : -1); }
  }
  for (let k = 0; k < 7; k++) {
    const s = front - 210 - k * 150;
    if (s < back + 170) break;
    P.line(ns.map((n) => at(s + wig(n * 1.3, k) * 0.9, n)), [0, 9, 3, 13, 2, 10, 0, 12, 3, 8, 0], k % 2 ? PALE : "#58c2ea", {});
    P.line(ns.map((n) => at(s - 34 + wig(n * 1.3, k) * 0.9, n)), [0, 3, 0, 5, 0, 4, 0], FOAM, { a1: 0.8 });
    if (k % 2 === 0) for (let i = 0; i < 3; i++) { const n = -600 + i * 380 + 340 * hash(k * 7 + i); curl(P, ...at(s + wig(n * 1.3, k) * 0.9, n), 12 + 46 * hash(k + i * 3) ** 2, 0.93, i % 2 ? 1 : -1); }
  }
  for (let i = 0; i < 90; i++) {
    const s = front + 110 - 560 * hash(i + 3) ** 1.4, n = -760 + 1520 * hash(i + 4), r = 2.5 + 11 * hash(i + 5) ** 3;
    if (s > back - 110) P.fill(oval(...at(s, n), r, r, 8), { col: FOAM, ink: DEEP, inkW: 2.2, wob: 0 });
  }
}

export function spray(P, age, x, y, n, speed, seed = 0, fall = 300, r0 = 26) {
  if (age < 0 || age > 0.8) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * 6.2832, v = speed * (0.3 + hash(i + seed + 50)), d = (age2) => r0 + v * outCubic(age2 * 1.7), r = (1.5 + 6 * hash(i + seed + 90) ** 2) * (1 - age * 0.9);
    const p = (g) => [x + Math.cos(a) * d(g), y + Math.sin(a) * d(g) * 0.85 + fall * g * g];
    P.line([p(Math.max(0, age - 0.07)), p(Math.max(0, age - 0.035)), p(age)], [0, r, r * 1.9], FOAM, { wob: 0 });
    P.fill(oval(...p(age), r, r, 8), { col: FOAM, ink: DEEP, inkW: 1, wob: 0 });
  }
}

function vortex(P, x, y, R, t, a1) {
  P.fill(oval(x, y, R, R * 1.04, 28), { col: "#0d2350", col2: "#2274cc", grad: [x, y - R, x, y + R], hard: 0.2, ink: DEEP, inkW: 4, a1 });
  for (let i = 0; i < 9; i++) {
    const r = R * (0.3 + 0.075 * i), a = i * 2.4 - t * (7 - 0.4 * i);
    P.line(RING(x, y, r, r, a, a + 2.1 + hash(i), 12), [0, 6 + 4 * hash(i + 3), 0], i % 3 ? "#58c2ea" : FOAM, { a1: 0.85 * a1 });
  }
}

export function shot1(F, t) {
  const push = smooth(0.2, 1.5, t), punch = t >= 1.45 ? Math.exp(-(t - 1.45) * 7) : 0;
  const cam = lens(PUP, push, 2.3);
  cam.zoom *= 1 + 0.11 * punch + 0.05 * ramp(1.5, 2.2, t);
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  const dim = 0.72 * smooth(0.85, 1.42, t);
  if (dim > 0) hush(F, t, PUP, [0.08, 0.3, 0.62], dim, cam);
  const rise = outCubic(ramp(0.2, 0.85, t)), turned = t >= 1.45, tight = 1 - 0.2 * inCubic(ramp(1.22, 1.44, t));
  if (t > 0.2) F.cels((P) => {
    shore(P, mix(850, 556, rise) + 8 * Math.sin(t * 5), t);
    if (turned) return;
    const up = ramp(0.6, 1.12, t);
    if (up > 0) for (const [i, q] of CREST.entries()) ribbon(P, grow(about(q, tight), outCubic(ramp(0.6 + 0.09 * i, 1.12 + 0.07 * i, t))), (i ? 20 : 29) + (i ? 9 : 15) * up, t, { ink: 0.6, claw: 1.5, side: i ? -1 : 1, seed: i * 4 });
    const coil = ramp(0.9, 1.34, t);
    if (coil > 0) ribbon(P, grow(about(COIL, tight, 0.22 * smooth(0.95, 1.45, t)), coil), 14 + 17 * coil, t, { ink: 0.6, claw: 0.9 });
  }, cam);
  if (t > 0.62 && !turned) F.cels((P) => {
    for (const [i, x] of [530, 640, 772].entries()) spray(P, t - 0.66 - i * 0.07, x, 560, 14, 150, i * 31, 120);
    const pull = ramp(1.18, 1.44, t);
    if (pull > 0) {
      P.fill(oval(PUP[0], PUP[1] - 6, 30 + 74 * pull), { col: [0.5, 0.95, 1.5], add: 1, soft: 60, a1: pull, wob: 0 });
      for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.2832 + hash(i), r = mix(300, 70, pull) * (0.8 + 0.4 * hash(i + 2)), q = (k) => [PUP[0] + Math.cos(a) * k, PUP[1] - 6 + Math.sin(a) * k]; P.line([q(r + 70), q(r + 30), q(r)], [0, 2.4, 5], FOAM, { a1: pull }); }
    }
  }, cam);
  if (turned) {
    const a = t - 1.45, swell = outBack(ramp(1.45, 1.72, t)), y = PUP[1] + 8 - 7 * swell - 4 * ramp(1.7, 2.2, t), open = outCubic(a / 0.34);
    F.cels((P) => {
      P.fill(oval(PUP[0], PUP[1] - 12, 130, 130), { col: [0.2, 0.55, 1.1], add: 1, soft: 90, a1: 0.75, wob: 0 });
      vortex(P, PUP[0], PUP[1] - 14, 40 + 74 * open, t, 1);
      for (const [i, [r, from, w]] of [[150, 2.3, 22], [138, -0.6, 17]].entries()) {
        const turnA = from - a * (2.6 - i), rr = r * (0.55 + 0.45 * open);
        ribbon(P, RING(PUP[0], PUP[1] - 14, rr * 1.12, rr * 0.9, turnA, turnA + 2.5, 9), w, t, { ink: 0.55, claw: 0.9, seed: i * 5 });
      }
      placed(P, { x: PUP[0], y, s: 0.26 + 0.095 * swell }, (D) => { bust(D, {}); head(D, { t, open: 0, burn: 0, yaw: 0.1, pitch: -0.03, swing: 0.32 * Math.exp(-a * 3) * Math.cos(a * 14), wind: 1 + 2.4 * Math.exp(-a * 3) }); });
      ribbon(P, [[488, 572], [560, 628], [668, 640], [772, 612], [830, 540]], 17 + 8 * punch, t, { ink: 0.55, claw: 0.8, seed: 3 });
      const ring = outCubic(a / 0.3);
      if (a < 0.3) P.line(RING(PUP[0], PUP[1] - 14, 60 + 220 * ring, 60 + 220 * ring, 0, 6.2832, 33), Array(9).fill(16 * (1 - ring)), FOAM, { wob: 0 });
      spray(P, a, PUP[0], PUP[1] - 14, 64, 220, 4, 300, 94);
    }, cam);
    F.cels((P) => { for (let i = 0; i < 9; i++) { const u = a * (0.5 + hash(i + 8)), side = i % 2 ? 1 : -1, x = 640 + side * (330 + 300 * hash(i + 2) + 190 * u), y2 = 90 + 540 * hash(i + 5) + 120 * u * u - 80 * u, r = 7 + 20 * hash(i + 3); P.fill(oval(x, y2, r, r * 1.15, 12), { col: PALE, soft: r * 0.7, a1: 0.7 * smooth(0, 0.12, a), wob: 0 }); P.fill(oval(x - r * 0.3, y2 - r * 0.3, r * 0.28), { col: [1.5, 1.6, 1.7], soft: 2, wob: 0 }); } });
  }
  const wipe = ramp(1.97, 2.175, t);
  if (wipe > 0) F.cels((P) => { const front = -760 + 1660 * wipe ** 1.3; breaker(P, front, front - 1800, t); });
  const look = smooth(0.2, 1.0, t);
  return { ...POST, bloom: 0.3 * look, vig: 0.34 * look, grain: 0.02 * look, fringe: 0.002 * look + 0.006 * punch, sat: 1 + 0.06 * look, bars: POST.bars * smooth(0.5, 1.0, t), zoomBlur: 0.06 * Math.max(0, 1 - Math.abs(t - 1.47) * 9), zoomAt: [0.5, 0.55], flash: Math.max(0, 0.72 * (1 - Math.abs(t - 1.45) * 11)), flashC: [0.8, 0.93, 1], knee: 1.05 };
}
