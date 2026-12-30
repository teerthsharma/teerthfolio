// Shot 10, 12.1 to 13.1 s: warp. The eyes; the stars stretch and he stretches with them; one green line through the whole hall.
// An eye close-up, a wind-up over three frames, three frames of smear across Vader, then the line: the biggest hit, 0.45 s in.
import { mix } from "../painter.js";
import { outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { head, whiskers } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { beam, debris, dust, GREEN, hall, hash, hilt, HIT, LOOK, oval, place, sparks, warp } from "./sealda-kit.js";

const STILL = 0.42; // 12.97 s
const FROM = [1060, 225], TO = [230, 540], L = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), D = [(TO[0] - FROM[0]) / L, (TO[1] - FROM[1]) / L], N = [-D[1], D[0]];
const CY = 292; // the line's height in mid frame: in at his right cheek, across the grille, out by the left brim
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
// f: which of the three frames: he sinks, the blade goes further back, and only on the last he stretches down the path
function windup(P, f) {
  const [cx, cy] = HUNCH, grip = [cx + 90, cy + 6], back = Math.atan2(-148, 132) + [0, 8, 14][f] * (Math.PI / 180), tip = [grip[0] + 198 * Math.cos(back), grip[1] + 198 * Math.sin(back)];
  // the rays round him bend in toward him, wide far out and thinning as they are drawn in
  for (let i = 0; i < 13; i++) {
    const a = -2.2 + (i / 13) * 3 + 0.15 * hash(i), r = 430 + 160 * hash(i + 3);
    const q = [1, 0.78, 0.62, 0.5, 0.42].map((k, j) => { const u = a + 0.055 * j * j; return [cx + r * k * Math.cos(u), cy + r * k * Math.sin(u)]; });
    P.line(q, [10, 7, 4, 2, 0], i % 3 ? [1.1, 1.5, 2.2] : [1, 2.4, 1.5], { a1: 0.9, wob: 0 });
  }
  P.fill(oval(cx + 180, cy - 100, 300, 190), { col: "#01030a", a1: 0.96, soft: 80, wob: 0 });
  P.fill(oval(cx, cy + 14, 270, 160), { col: "#01030a", a1: 0.88, soft: 70, wob: 0 });
  const sink = [0, 12, 20][f], go = f === 2 ? 1 : 0, at = (q) => q.map(([x, y, c]) => [cx + x, cy + y, c]);
  // stretched along the path by a fifth on the last frame, the rump staying where it was
  P.with((x, y) => { const X = cx + (x - cx) * BIG, Y = cy + (y - cy) * BIG + sink, d = (X - cx) * D[0] + (Y - cy) * D[1] + 200; return [X + D[0] * d * 0.2 * go, Y + D[1] * d * 0.2 * go, BIG]; }, () => {
    beam(P, grip, tip, GREEN, 18);
    const tuft = (q, col) => {
      const shape = at(q);
      P.fill(shape, { col, col2: "#1c2a18", grad: [cx - 40, cy - 40, cx + 180, cy], hard: 0.55, jag: 14, tex: 0.3, ink: INK, inkW: 7, rim: "#8dffa0", rimW: 7, rimDir: [0.2, -1] });
      P.line(at([q[0], q[1], q[2], q[3]]).map(([x, y]) => [x, y + 16]), [0, 7, 5, 0], "#93a862", { clip: shape });
    };
    // the far tuft behind the skull, thick at the root and laid back along the neck
    tuft([[-22, -62], [20, -86], [92, -88], [186, -72, 1], [98, -62], [40, -40], [-8, -34]], "#33442a");
    const body = at([[-70, 48], [-44, 18], [-4, -8], [62, -44], [128, -24], [156, 24], [138, 64, 1], [96, 54], [74, 82, 1], [40, 66], [0, 86, 1], [-40, 68]]);
    P.fill(body, { col: "#6a4c2e", col2: "#140e0a", grad: [cx, cy - 44, cx + 10, cy + 56], hard: 0.5, jag: 14, tex: 0.5, ink: INK, inkW: 8, rim: "#6dff8a", rimW: 11, rimDir: [0.55, -0.83] });
    for (const l of [[[-10, -6], [30, 24], [34, 66]], [[88, -24], [112, 16], [110, 52]]]) { const c = at(l); P.line(c, [0, 10, 4], "#050302", { clip: body }); P.line(c.map(([x, y]) => [x - 9, y]), [0, 4, 2], "#c79c68", { clip: body }); }
    // our seal's head from the side: a round skull as high as it is long, a short blunt muzzle low on its front
    const head = at([[-56, -60], [-18, -50], [4, -20], [6, 18], [-14, 48], [-52, 62], [-90, 58], [-122, 50], [-138, 42], [-144, 26], [-139, 10], [-126, 4], [-116, -4], [-112, -28], [-90, -52]]);
    P.fill(head, { col: "#4a6034", col2: "#121c0e", grad: [cx - 80, cy - 46, cx - 40, cy + 62], hard: 0.45, tex: 0.3, ink: INK, inkW: 8, rim: "#7dff96", rimW: 9, rimDir: [0.55, -0.83] });
    P.fill(at([[-136, 10], [-114, 8], [-92, 20], [-84, 40], [-98, 56], [-126, 50], [-142, 34]]), { clip: head, col: "#8b9a68", col2: "#3c4c2a", grad: [cx - 118, cy + 10, cx - 104, cy + 56], hard: 0.4 });
    P.line(at([[-138, 39], [-116, 43], [-100, 36]]), [2, 5, 0], INK);
    P.line(at([[-106, -34], [-84, -48], [-56, -53], [-28, -46]]), [0, 9, 8, 0], "#a9c27a", { clip: head });
    P.fill(at([[-145, 7], [-131, 3], [-124, 11], [-132, 20], [-143, 17]]), { col: "#040604", ink: INK, inkW: 4 });
    for (const [x, y] of [[-124, 26], [-116, 32], [-126, 36]]) P.fill(oval(cx + x, cy + y, 2.4, 2.2, 8), { col: INK });
    for (const w of [[[-122, 28], [-78, 36], [-30, 62]], [[-118, 34], [-88, 58], [-58, 96]], [[-126, 38], [-116, 70], [-100, 102]]]) { P.line(at(w), [6, 4, 0], INK); P.line(at(w), [3.4, 2.4, 0], "#d8ead0"); }
    // one amber slit under one white brow lock
    const eye = at([[-105, -9], [-88, -14], [-68, -12], [-84, -4], [-98, -4]]);
    P.fill(eye, { col: [0.5, 0.22, 0.02], add: 1, soft: 9, wob: 0 });
    P.fill(eye, { col: [3.2, 1.9, 0.3], ink: INK, inkW: 3, wob: 0 });
    P.fill(at([[-116, -18, 1], [-96, -30], [-70, -32], [-34, -26], [-2, -36, 1], [-24, -16], [-52, -18], [-78, -19], [-98, -16]]), { col: "#e4ecdc", col2: "#7f907c", grad: [cx - 90, cy - 30, cx - 20, cy - 16], hard: 0.55, ink: INK, inkW: 4 });
    tuft([[-20, -30], [26, -46], [96, -40], [196, -22, 1], [108, -12], [46, 6], [-10, 10]], "#4f6438");
    // the short brown sleeve from the shoulder to the fist
    const sleeve = at([[-8, 20], [20, 8], [56, 2], [76, -4], [86, 34], [58, 40], [24, 54], [-4, 48]]);
    P.fill(sleeve, { col: "#8a6a47", col2: "#2a1d14", grad: [cx + 30, cy + 4, cx + 36, cy + 52], hard: 0.55, jag: 6, tex: 0.5, ink: INK, inkW: 6, rim: "#8dffa0", rimW: 8, rimDir: [0.3, -0.95] });
    P.line(at([[4, 34], [34, 28], [68, 20]]), [0, 6, 2], "#140d08", { clip: sleeve });
    hilt(P, grip, back, 0.7);
    P.fill(oval(grip[0] - 24, grip[1] + 14, 30, 24, 14), { col: "#5c7440", col2: "#1c2a18", grad: [grip[0], grip[1] - 10, grip[0] - 30, grip[1] + 40], hard: 0.55, ink: INK, inkW: 7, rim: "#8dffa0", rimW: 8, rimDir: [0.5, -0.86] });
    for (const d of [-32, -18]) P.line([[grip[0] + d, grip[1] - 2], [grip[0] + d + 6, grip[1] + 14]], [4, 0], INK);
  });
}
export function shot10(F, t) {
  const hit = HIT - 12.1, now = 12.1 + t;
  if (t < 0.23) {
    const cam = { x: 602, y: 396, zoom: mix(4.3, 5.1, t / 0.24), roll: 0.02 };
    hall(F, now, { hor: 700, R: 260, win: [602, 390], warp: ramp(0, 0.24, t), broke: 1, cam });
    F.cels((P) => {
      const thin = Object.create(P);
      thin.line = (q, w, c, o) => P.line(q, Array.isArray(w) ? w.map((v) => v * 0.45) : w * 0.45, c, o);
      thin.fill = (q, o) => P.fill(q, o);
      // without the muzzle's grey pores, which read as specks this close
      const clean = Object.create(thin);
      clean.line = (q, w, c, o) => P.line(q, w, c, o);
      clean.fill = (q, o) => { if (!(o?.z === 30 && q.length === 4)) P.fill(q, o); };
      P.with((x, y) => [602 + (x - 640) * 0.8, 422 + (y - 235) * 0.8, 0.8], () => {
        head(clean, { t: twos(t), open: mix(0.3, 0.72, outCubic(ramp(0.04, 0.12, t))), noWhisk: true });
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
    F.cels((P) => windup(P, t < 0.27 ? 0 : t < 0.31 ? 1 : 2), cam);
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
