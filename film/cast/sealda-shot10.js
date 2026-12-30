// Shot 10, 12.1 to 13.1 s: warp. The eyes; the stars stretch and he stretches with them; one green line through the whole hall.
// An eye close-up, a wind-up held two frames, three frames of smear across Vader, then the line: the biggest hit, 0.45 s in.
import { mix } from "../painter.js";
import { outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { bust, head, whiskers } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { beam, debris, dust, GREEN, hall, hash, HIT, LOOK, oval, place, sparks, warp } from "./sealda-kit.js";

const STILL = 0.42; // 12.97 s
const FROM = [1060, 225], TO = [230, 540], L = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), D = [(TO[0] - FROM[0]) / L, (TO[1] - FROM[1]) / L], N = [-D[1], D[0]];
const at = (u) => [mix(FROM[0], TO[0], u), mix(FROM[1], TO[1], u)];
// a point so far behind (back) and aside (off) of one on the path
const trail = (h, back, off) => [h[0] - D[0] * back + N[0] * off, h[1] - D[1] * back + N[1] * off];

function ribbons(P, h, len, f) {
  [["#8a6a47", "#201815", -84, 58, 0.82], ["#b08f5e", "#2f241e", -44, 74, 1], ["#a5b27a", "#35472a", 4, 84, 0.9], ["#8a9862", "#2b3b2a", 52, 66, 1.08], ["#e4e6c4", "#7f9152", 86, 30, 0.74], [null, null, -16, 20, 1.2], [null, null, 30, 12, 0.66]].forEach(([c, c2, off, w, k], i) => {
    const l = len * k * (0.85 + 0.3 * hash(i + f)), q = [[...trail(h, 0, off - w / 2)], [...trail(h, -40, off)], [...trail(h, 0, off + w / 2)], [...trail(h, l * 0.55, off * 1.35 + w * 0.3)], [...trail(h, l, off * 1.7), 1], [...trail(h, l * 0.5, off * 1.3 - w * 0.25)]];
    if (c) P.fill(q, { col: c, col2: c2, grad: [...h, ...trail(h, l, 0)], hard: 0.4, jag: 22, tex: 0.3, ink: INK, inkW: 5, rim: "#b6ffb0", rimW: 9, rimDir: [-N[0], -N[1]] });
    else P.fill(q, { col: [1.2, 2.6, 1.4], wob: 0 });
  });
}
function face(P, t, h, s) {
  const lean = -0.3, c = Math.cos(lean), n = Math.sin(lean);
  P.with((x, y) => {
    let dx = x - 640, dy = y - 235;
    const far = Math.max(0, Math.abs(dx) - 105) / 330;
    dx -= Math.sign(dx) * far * 190;
    const X = (dx * c - dy * n) * s - D[0] * far * 420 * s, Y = (dx * n + dy * c) * s - D[1] * far * 420 * s, back = Math.min(0, X * D[0] + Y * D[1]);
    return [h[0] + X + D[0] * back * 0.55, h[1] + Y + D[1] * back * 0.55, s];
  }, () => head(P, { t, open: 0.8, noWhisk: true }));
}
export function shot10(F, t) {
  const hit = HIT - 12.1, now = 12.1 + t;
  if (t < 0.24) {
    const cam = { x: 602, y: 396, zoom: mix(4.3, 5.1, t / 0.24), roll: 0.02 };
    hall(F, now, { hor: 700, R: 260, win: [602, 390], warp: ramp(0, 0.24, t), broke: 1, cam });
    F.cels((P) => {
      const thin = Object.create(P);
      thin.line = (q, w, c, o) => P.line(q, Array.isArray(w) ? w.map((v) => v * 0.45) : w * 0.45, c, o);
      P.with((x, y) => [602 + (x - 640) * 0.8, 422 + (y - 235) * 0.8, 0.8], () => {
        head(P, { t: twos(t), open: mix(0.3, 0.72, outCubic(ramp(0.04, 0.12, t))), noWhisk: true });
        whiskers(thin, twos(t));
        const g = Math.max(0, 1 - Math.abs(t - 0.16) * 14);
        if (g > 0) for (const x of [588, 716]) { P.fill(oval(x, 194, 16 * g, 16 * g), { col: [0.25, 1.1, 0.4], add: 1, soft: 14, wob: 0 }); for (const [a, b] of [[52, 2.4], [2.4, 22]]) P.fill([[x - a * g, 194, 1], [x, 194 - b * g, 1], [x + a * g, 194, 1], [x, 194 + b * g, 1]], { col: [3, 3.4, 3], wob: 0 }); }
      });
    }, cam);
    return { ...LOOK, bloom: 0.65, zoomBlur: 0.12 * ramp(0.16, 0.24, t), zoomAt: [0.5, 0.5] };
  }
  // the last three frames of the shot stand still but for the sparks; b: seconds since the picture came back from the flats
  const after = t - hit, held = Math.min(after, STILL), b = now - HIT - 2 / 24, still = smooth(0.2, STILL, after);
  const cam = { x: 640, y: 360, zoom: after < 0 ? mix(1.02, 1.0, ramp(0.24, hit, t)) : 1.0 + 0.1 * Math.exp(-held * 7) + 0.03 * smooth(0.1, 0.55, held), roll: -0.04 };
  hall(F, now, { foe: 0.4, hor: 540, R: 400, win: [640, 300], warp: after < 0 ? 1 : 1 - smooth(0.1, 0.5, after), broke: 1, cam });
  if (after < 0) warp(F, t, { stretch: 1, dark: 0.35, k: 0.9, at: [640, 340], cam });
  F.cels((P) => debris(P, Math.min(now, HIT + STILL), { from: [60, 210], k: 0.9 }), cam);
  if (still > 0) F.cels((P) => P.fill([[-100, -100, 1], [1380, -100, 1], [1380, 820, 1], [-100, 820, 1]], { col: "#020208", a1: 0.62 * still, wob: 0 }), cam);
  // he takes it: the two halves stand apart along the line and slide home, the head snaps back, the stars go out, the breath stops
  const took = after >= 0 && b >= -1e-3, gust = took ? outCubic(ramp(0, 0.12, b)) : 0;
  const apart = took ? 7 * (1 - smooth(0.084, 0.21, b)) : 0, jerk = took ? outBack(ramp(0, 0.1, b)) : 0, a = -0.14 * jerk, c = Math.cos(a), s = Math.sin(a);
  const slid = (x, y) => { const up = (x - FROM[0]) * N[0] + (y - FROM[1]) * N[1] > 0 ? apart : -apart; return [x + D[0] * up, y + D[1] * up]; };
  const helm = (x, y) => { const dx = x - 640, dy = y - 340; return [640 + dx * c - dy * s - 12 * jerk, 340 + (dx * s + dy * c) * (1 - 0.03 * jerk) - 8 * jerk]; };
  const flick = !took ? 1 : b < 0.25 && hash(Math.floor(t * 24) + 2) > 0.5 ? 0.45 : mix(1, 0.55, ramp(0, 0.3, b));
  F.cels((P) => P.with(slid, () => P.with(place(640, 330, 0.72, 640, 330), () => vader(P, { t: took ? HIT - 12.1 : t, saber: 1, dim: flick, breath: took ? 0 : 1, fog: !took, halo: 1 - 0.55 * still, blow: gust * (1 - 0.35 * smooth(0.1, 0.3, b)), helm: took ? helm : undefined, out: took ? ramp(0.02, 0.21, b) : 0 }))), cam);
  if (t < 0.33) {
    const k = ramp(0.24, 0.31, t);
    F.cels((P) => {
      for (let i = 0; i < 34; i++) { const a = hash(i + 9) * 6.2832, r = 160 + 260 * hash(i + 3) - 90 * k; P.line([[FROM[0] + r * Math.cos(a), FROM[1] + r * Math.sin(a)], [FROM[0] + (r + 340) * Math.cos(a), FROM[1] + (r + 340) * Math.sin(a)]], [9, 0], [1.4, 2.4, 1.7], { wob: 0 }); }
      P.fill(oval(FROM[0], FROM[1] + 30, 190, 150), { col: [0.14, 0.75, 0.3], add: 1, soft: 90, wob: 0 });
      P.with((x, y) => [FROM[0] + (x - 602) * 0.6 * (1 + 0.16 * k), FROM[1] + (y - 470) * 0.6 * (1 - 0.22 * k), 0.6], () => bust(P, { t: twos(t), open: 0.7, stick: false, arm: false }));
    }, cam);
  } else if (after < 0) {
    const f = Math.floor((t - 0.33) * 24 + 1e-3), h = at([0.24, 0.54, 0.85][Math.min(2, f)]);
    F.cels((P) => {
      beam(P, FROM, trail(h, 60, -30), GREEN, 20, 0.8);
      ribbons(P, h, Math.min(1000, Math.hypot(h[0] - FROM[0], h[1] - FROM[1]) + 140), f);
      P.fill([trail(h, -40, -40), trail(h, -90, -112), trail(h, -20, -168), trail(h, 120, -172), [...trail(h, 330, -150), 1], trail(h, 170, -104), trail(h, 90, -40)], { col: "#b08f5e", col2: "#2f241e", grad: [...trail(h, -60, -80), ...trail(h, 200, -150)], hard: 0.5, jag: 18, tex: 0.5, ink: INK, inkW: 6, rim: "#b6ffb0", rimW: 16, rimDir: [N[0], N[1]] });
      face(P, twos(t), h, 0.94);
      beam(P, trail(h, -60, -152), trail(h, -500, -84), GREEN, 22);
      P.line([trail(h, 0, -156), trail(h, -66, -151)], [30, 30], INK); P.line([trail(h, -2, -156), trail(h, -64, -151)], [21, 21], "#c9a56c");
      P.fill([trail(h, 90, -126), trail(h, 16, -122), trail(h, -34, -126), [...trail(h, -58, -142), 1], trail(h, -44, -152), [...trail(h, -60, -164), 1], trail(h, -42, -172), [...trail(h, -46, -188), 1], trail(h, -4, -190), trail(h, 44, -176), trail(h, 100, -150)], { col: "#a5b27a", col2: "#46593a", grad: [...trail(h, 0, -124), ...trail(h, 0, -192)], hard: 0.55, jag: 7, tex: 0.3, ink: INK, inkW: 6, rim: "#b6ffb0", rimW: 10, rimDir: [N[0], N[1]] });
      for (const [b, o] of [[-40, -153], [-42, -172]]) P.line([trail(h, b, o), trail(h, b + 34, o + 2)], [5, 0], INK);
    }, cam);
  } else {
    const w = mix(46, 3.5, smooth(0.02, 0.48, after) ** 0.6), A = [1420, 40], B = [-140, 660], on = (u) => [mix(A[0], B[0], u), mix(A[1], B[1], u)];
    F.cels((P) => {
      beam(P, A, B, GREEN, apart > 0.5 ? w * 0.55 : w, apart > 0.5 ? 0.35 : 1);
      const f = Math.floor(t * 24), fade = 1 - smooth(0.1, 0.55, after);
      for (let i = 0; i < 90; i++) {
        const u = hash(i + 11), [x, y] = on(u), s = hash(i + 41) < 0.5 ? -1 : 1, r = 14 + (60 + 200 * hash(i + 7) ** 2) * outCubic(after / 0.4), v = 60 * after * after * 6, px = x + s * r * 0.4, py = y + s * r * 0.9 + v;
        if (hash(i + f) < 0.3 + 0.6 * fade) P.line([[px, py], [px + s * 14 * fade, py + s * 30 * fade + 6]], [4.5 * fade + 1, 0], i % 4 ? [0.8, 2.6, 1.1] : [3, 3, 2.4], { wob: 0 });
      }
      if (after < 0.16) sparks(P, t, 640, 350, 0.45 * (1 - after * 4), 30);
      // the last sparks, falling from the hairline
      for (let i = 0; i < 26 && after > 0.2; i++) { const [x, y] = on(0.1 + 0.8 * hash(i + 61)), fall = after - 0.2, py = y + 6 + (90 + 200 * hash(i + 3)) * fall + 500 * fall * fall; P.line([[x, py], [x, py + 9 + 12 * hash(i)]], [3.6, 0], i % 3 ? [0.9, 2.6, 1.2] : [3, 3, 2.4], { wob: 0 }); }
      dust(P, Math.min(t, hit + STILL), [0.7, 1.8, 0.9], 40, 5);
    }, cam);
  }
  return { ...LOOK, bloom: 0.55 + (after > 0 ? 0.5 * Math.exp(-after * 5) : 0) - 0.2 * still, zoomBlur: after < 0 ? 0.035 * ramp(0.33, hit, t) : 0, zoomAt: [0.2, 0.3], flash: after < 0 ? 0 : 0.3 * Math.exp(-after * 10), flashC: [0.7, 1, 0.75] };
}
