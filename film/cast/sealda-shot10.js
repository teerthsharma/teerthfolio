// Shot 10, 12.1 to 13.1 s: warp. The eyes; the stars stretch and he stretches with them; one green line through the whole hall.
// An eye close-up, a wind-up held two frames, three frames of smear across Vader, then the line: the biggest hit, 0.45 s in.
import { mix } from "../painter.js";
import { outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { head, whiskers } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { beam, debris, dust, GREEN, hall, hash, hilt, HIT, LOOK, oval, place, sparks, warp } from "./sealda-kit.js";

const STILL = 0.42; // 12.97 s
const FROM = [1060, 225], TO = [230, 540], L = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), D = [(TO[0] - FROM[0]) / L, (TO[1] - FROM[1]) / L], N = [-D[1], D[0]];
const CY = 420; // the line's height in mid frame: through his brim, his chest plate and his blade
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
// the wind-up: crouched and seen from the side, tufts flat, only the eyes lit; the blade drawn back on a patch with no rays
const HUNCH = [940, 325], BIG = 1.35;
function windup(P, go) {
  const [cx, cy] = HUNCH, grip = [cx + 90, cy + 6], tip = [grip[0] + 132, grip[1] - 148];
  // the rays round him bend in toward him, wide far out and thinning as they are drawn in
  for (let i = 0; i < 13; i++) {
    const a = -2.2 + (i / 13) * 3 + 0.15 * hash(i), r = 430 + 160 * hash(i + 3);
    const q = [1, 0.78, 0.62, 0.5, 0.42].map((k, j) => { const u = a + 0.055 * j * j; return [cx + r * k * Math.cos(u), cy + r * k * Math.sin(u)]; });
    P.line(q, [10, 7, 4, 2, 0], i % 3 ? [1.1, 1.5, 2.2] : [1, 2.4, 1.5], { a1: 0.9, wob: 0 });
  }
  P.fill(oval(cx + 180, cy - 100, 300, 190), { col: "#01030a", a1: 0.96, soft: 80, wob: 0 });
  P.fill(oval(cx, cy + 14, 270, 160), { col: "#01030a", a1: 0.88, soft: 70, wob: 0 });
  // stretched along the path by a fifth on the last frame, the rump staying where it was
  P.with((x, y) => { const X = cx + (x - cx) * BIG, Y = cy + (y - cy) * BIG, d = (X - cx) * D[0] + (Y - cy) * D[1] + 200; return [X + D[0] * d * 0.2 * go, Y + D[1] * d * 0.2 * go, BIG]; }, () => {
    beam(P, grip, tip, GREEN, 18);
    const body = [[-78, 58], [-60, 14], [-6, -28], [62, -46], [128, -24], [156, 24], [138, 64, 1], [96, 54], [74, 82, 1], [40, 66], [0, 86, 1], [-40, 68]].map(([x, y, c]) => [cx + x, cy + y, c]);
    P.fill(body, { col: "#6a4c2e", col2: "#140e0a", grad: [cx, cy - 44, cx + 10, cy + 56], hard: 0.5, jag: 14, tex: 0.5, ink: INK, inkW: 8, rim: "#6dff8a", rimW: 11, rimDir: [0.55, -0.83] });
    for (const l of [[[-10, -14], [30, 24], [34, 66]], [[58, -30], [92, 12], [100, 52]]]) { const c = l.map(([x, y]) => [cx + x, cy + y]); P.line(c, [0, 10, 4], "#050302", { clip: body }); P.line(c.map(([x, y]) => [x - 9, y]), [0, 4, 2], "#c79c68", { clip: body }); }
    const head = [[-160, 40], [-150, 16], [-124, 8], [-116, -30], [-88, -56], [-46, -62], [-10, -44], [8, -6], [2, 36], [-28, 62], [-76, 70], [-124, 66], [-150, 60]].map(([x, y]) => [cx + x, cy + y]);
    P.fill(head, { col: "#1d2a18", col2: "#080d08", grad: [cx - 80, cy - 34, cx - 90, cy + 60], hard: 0.5, tex: 0.3, ink: INK, inkW: 8, rim: "#6dff8a", rimW: 8, rimDir: [0.55, -0.83] });
    P.fill(oval(cx - 152, cy + 34, 11, 8, 10), { col: "#040604" });
    // both tufts laid back flat
    for (const [q, col] of [[[[-52, -46], [20, -58], [96, -56], [184, -28, 1], [94, -40], [26, -34], [-34, -28]], "#44572f"], [[[-30, -20], [26, -22], [90, -12], [162, 20, 1], [84, 2], [28, -2], [-24, 2]], "#31412a"]]) {
      const shape = q.map(([x, y, c]) => [cx + x, cy + y, c]);
      P.fill(shape, { col, col2: "#131c10", grad: [cx - 40, cy - 40, cx + 180, cy], hard: 0.55, jag: 18, tex: 0.3, ink: INK, inkW: 7, rim: "#8dffa0", rimW: 6, rimDir: [0.2, -1] });
      P.line([q[0], q[1], q[2], q[3]].map(([x, y]) => [cx + x, cy + y + 4]), [0, 5, 4, 0], "#7f9152", { clip: shape });
    }
    for (const q of [[[-80, -40], [-58, -66], [-20, -76]], [[-62, -50], [-34, -62], [0, -58]]]) P.line(q.map(([x, y]) => [cx + x, cy + y]), [6, 4, 0], "#aebdb0");
    for (const [x, y, w] of [[-106, 14, 34], [-60, 2, 26]]) {
      const q = [[cx + x - w / 2, cy + y - 1], [cx + x, cy + y - 1], [cx + x + w / 2, cy + y - 8]];
      P.line(q, [2, 16, 2], [0.5, 0.22, 0.02], { add: 1, soft: 9, wob: 0 });
      P.line(q, [1, 7, 1], [3.2, 1.9, 0.3], { wob: 0 });
    }
    // the pale muzzle and its whiskers, swept back by the wind: a seal's face even in the shadow
    P.fill([[-150, 40], [-132, 26], [-108, 28], [-92, 46], [-104, 64], [-136, 62]].map(([x, y]) => [cx + x, cy + y]), { col: "#4d5a3a", col2: "#1a2414", grad: [cx - 120, cy + 26, cx - 120, cy + 66], hard: 0.4, ink: INK, inkW: 4 });
    P.fill(oval(cx - 146, cy + 34, 12, 9, 10), { col: "#040604", ink: INK, inkW: 3 });
    for (const w of [[[-128, 44], [-84, 56], [-34, 84]], [[-126, 50], [-92, 76], [-62, 112]], [[-130, 54], [-124, 84], [-108, 116]]]) P.line(w.map(([x, y]) => [cx + x, cy + y]), [4.4, 3, 0], "#a9c4ae");
    hilt(P, grip, Math.atan2(tip[1] - grip[1], tip[0] - grip[0]), 0.7);
    P.fill(oval(grip[0] - 24, grip[1] + 14, 30, 24, 14), { col: "#3d4c2c", col2: "#131c10", grad: [grip[0], grip[1] - 10, grip[0] - 30, grip[1] + 40], hard: 0.55, ink: INK, inkW: 7, rim: "#8dffa0", rimW: 8, rimDir: [0.5, -0.86] });
    for (const d of [-32, -18]) P.line([[grip[0] + d, grip[1] - 2], [grip[0] + d + 6, grip[1] + 14]], [4, 0], INK);
  });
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
  if (after < 0) warp(F, t, { stretch: 1, dark: 0.35, k: t < 0.33 ? 0.55 : 0.9, at: t < 0.33 ? HUNCH : [640, 340], cam });
  F.cels((P) => debris(P, Math.min(now, HIT + STILL), { from: [60, 210], k: 0.9 }), cam);
  if (still > 0) F.cels((P) => P.fill([[-100, -100, 1], [1380, -100, 1], [1380, 820, 1], [-100, 820, 1]], { col: "#020208", a1: 0.62 * still, wob: 0 }), cam);
  // he takes it: the two halves stand apart along the line and slide home, the head snaps back, the stars go out, the breath stops
  const took = after >= 0 && b >= -1e-3, gust = took ? outCubic(ramp(0, 0.12, b)) : 0;
  // the halves stand 36 px apart for four frames and slide home in three; from 12.76 his arm sinks and his lamps go out
  const apart = took ? 18 * (1 - ramp(0.15, 0.29, b)) : 0, sink = smooth(12.74, 13.0, now), lamps = [12.8, 12.88, 12.96].filter((v) => now >= v - 0.02).length, jerk = took ? outBack(ramp(0, 0.1, b)) : 0, a = -0.14 * jerk, c = Math.cos(a), s = Math.sin(a);
  const helm = (x, y) => { const dx = x - 640, dy = y - 340; return [640 + dx * c - dy * s - 12 * jerk, 340 + (dx * s + dy * c) * (1 - 0.03 * jerk) - 8 * jerk]; };
  const flick = took && b < 0.17 && hash(Math.floor(t * 24) + 2) > 0.5 ? 0.6 : 1;
  const foe = (P) => P.with(place(640, 330, 0.72, 640, 330), () => vader(P, { t: took ? HIT - 12.1 : t, saber: 1, dim: flick, drop: sink, lamps, breath: took ? 0 : 1, fog: !took, halo: 1 - 0.55 * still, blow: gust * (1 - 0.35 * smooth(0.1, 0.3, b)), helm: took ? helm : undefined, out: took ? ramp(0.02, 0.21, b) : 0 }));
  F.cels((P) => {
    if (apart < 0.5) return foe(P);
    // two copies, each cut away beyond the line and slid its own way along it, so that the step is clean
    for (const s of [1, -1]) {
      const from = P.queue.length, q = [[-1, 0], [1, 0], [1, -s], [-1, -s]].map(([u, v]) => [640 + D[0] * 2000 * u + N[0] * 2000 * v, CY + D[1] * 2000 * u + N[1] * 2000 * v]);
      P.with((x, y) => [x + D[0] * apart * s, y + D[1] * apart * s], () => foe(P));
      const cut = P.put(q).r;
      for (let i = from; i < P.queue.length; i++) P.queue[i].cut = cut;
    }
  }, cam);
  if (t < 0.33) {
    F.cels((P) => windup(P, ramp(0.27, 0.31, t)), cam);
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
    const w = apart > 0.5 ? 10 : mix(46, 3.5, smooth(0.02, 0.48, after) ** 0.6), A = [1420, CY - 310], B = [-140, CY + 310], on = (u) => [mix(A[0], B[0], u), mix(A[1], B[1], u)];
    F.cels((P) => {
      beam(P, A, B, GREEN, w, apart > 0.5 ? 0.25 : 1);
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
