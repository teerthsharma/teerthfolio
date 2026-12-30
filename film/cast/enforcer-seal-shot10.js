// 10, the coat becomes the pup's back: he turns to light, the last frames close on it, and there is the pup on the black glass.
import { GREEN, PUP } from "./enforcer-seal-kit.js";
import { walker } from "./enforcer-seal-shot9.js";
import { oval } from "./enforcer-seal.js";
import { homeward } from "./hero-kit.js";
import { hash } from "./seal-head.js";
import { inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

// his outline from behind (walker's coordinates) and the pup's in the plate, both clockwise from the crown
const HIM = [[640, 76], [736, 52], [734, 98], [780, 130], [810, 244], [848, 322], [810, 362], [768, 388], [750, 390], [830, 450], [920, 480], [968, 560], [980, 700], [960, 880], [1010, 1016], [920, 990], [904, 860], [922, 940], [986, 1112], [862, 1084], [810, 1150], [890, 1206], [760, 1210], [728, 1124], [650, 966], [556, 1122], [520, 1210], [390, 1206], [470, 1150], [426, 1086], [294, 1114], [358, 940], [376, 860], [360, 990], [270, 1016], [320, 880], [300, 700], [312, 560], [360, 480], [450, 450], [530, 390], [470, 356], [438, 324], [476, 232], [488, 170], [524, 116], [568, 90], [552, 48], [610, 80]];
export const PUPS = [[650, 469], [668, 473], [684, 487], [692, 498], [690, 515], [697, 530], [697, 548], [700, 566], [690, 572], [691, 585], [680, 583], [668, 566], [660, 556], [640, 555], [626, 547], [614, 537], [590, 545], [572, 545], [574, 539], [592, 532], [612, 525], [607, 505], [610, 490], [622, 477], [636, 470]];
const N = 120;
export function even(q) {
  const len = q.map((p, i) => Math.hypot(q[(i + 1) % q.length][0] - p[0], q[(i + 1) % q.length][1] - p[1])), all = len.reduce((a, b) => a + b, 0);
  let i = 0, done = 0;
  return Array.from({ length: N }, (_, n) => {
    const at = (n / N) * all;
    while (done + len[i] < at) done += len[i++];
    const u = (at - done) / len[i], a = q[i], b = q[(i + 1) % q.length];
    return [mix(a[0], b[0], u), mix(a[1], b[1], u)];
  });
}
const Z = 1.9, K = 0.41, FOOT = 540, LAND = 0.62;
const foot = [PUP[0], PUP[1] - 54]; // the middle of the camera while it is close
const world = (x, y) => [foot[0] + (640 + (x - 640) * K - 640) / Z, foot[1] + (FOOT + (y - 1220) * K - 360) / Z];
const from = even(HIM.map(([x, y]) => world(x, y))), to = even(PUPS);
// his shape, a seconds into the shot: it pulls in from the hem up, twisting a little on the way
const shape = (a) => from.map(([x, y], i) => {
  const u = smooth(0.18 + 0.06 * (i / N), LAND - 0.01, a), [X, Y] = to[i], bulge = Math.sin(Math.PI * u) * 9;
  return [mix(x, X, u) + bulge * Math.sin(i * 0.33 + a * 14), mix(y, Y, u) + bulge * 0.5 * Math.cos(i * 0.41 + a * 11)];
});

export function shot10(F, t) {
  return homeward(F, t, {
    t0: 0, pup: [PUP[0], PUP[1] + 6], tint: [0.08, 0.3, 0.34], light: [0.8, 1.1, 1.04], glow: [0.15, 0.7, 0.6], spark: "#bffff0",
    draw: () => {},
    extra: (G, now, cam, s, pop) => {
      const a = now, gone = 1 - smooth(0.95, 1.15, a), gy = PUP[1] + 56;
      // ripples in the glass where he lands, and the rain that was on the coat falling back to it
      if (pop >= 0 && gone > 0) G.cels((P) => {
        for (let i = 0; i < 4; i++) {
          const u = ramp(i * 0.07, 0.48 + i * 0.05, pop), r = 46 + 250 * outCubic(u);
          if (u > 0 && u < 1) P.line([...oval(PUP[0], gy, r, r * 0.26, 48), [PUP[0] + r, gy]], Array(3).fill(4.5 * (1 - u)), i % 2 ? GREEN : "#d8fff6", { a1: (1 - u) * gone, wob: 0 });
        }
        for (let i = 0; i < 26; i++) {
          const q = hash(i + 4) * 6.283, v = 70 + 170 * hash(i + 9), x = PUP[0] + Math.cos(q) * v * outCubic(pop * 1.7), y = PUP[1] + 30 + Math.sin(q) * v * 0.3 * outCubic(pop * 1.7) - (170 * pop - 420 * pop * pop) * (0.5 + hash(i)), r = (1.4 + 2.4 * hash(i + 2)) * (1 - ramp(0.1, 0.5, pop));
          if (r > 0.3 && y < gy + 20) P.fill(oval(x, y, r * 0.75, r * 1.3, 10), { col: "#c4f4f2", a1: gone, wob: 0 });
        }
      }, cam);
      if (pop >= 0) return;
      // the green frames follow him down and close on the light, one inside the next
      G.cels((P) => {
        for (let i = 0; i < 5; i++) {
          const u = ramp(0.08 + i * 0.07, 0.44 + i * 0.05, a); if (u <= 0 || u >= 1) continue;
          const w = mix(400, 34, inCubic(u)), h = w * 0.72, ang = (i % 2 ? 1 : -1) * 0.22 * u, c = Math.cos(ang), n = Math.sin(ang), cy = mix(foot[1] - 10, PUP[1], u);
          const p = (x, y) => [PUP[0] + x * c - y * n, cy + x * n + y * c, 1], box = (x, y) => [p(-x, -y), p(x, -y), p(x, y), p(-x, y), p(-x, -y)], on = Math.min(1, u * 4);
          const out = box(w * 1.14, h * 1.14), mid = box(w, h);
          // a frame of film, as in the street: a dark perforated band between two lit edges
          for (let j = 0; j < 4; j++) P.fill([out[j], out[j + 1], mid[j + 1], mid[j]], { col: "#03201c", a1: 0.82 * on, wob: 0 });
          P.line(mid, Array(5).fill(10 + 10 * u), GREEN, { a1: 0.16 * on, add: 1, soft: 14, wob: 0 });
          P.line(mid, Array(5).fill(1 + 3 * u), "#d6ffe8", { a1: on, wob: 0 });
          P.line(out, Array(5).fill(0.6 + 1.6 * u), GREEN, { a1: 0.8 * on, wob: 0 });
          const r = w * 0.028, hole = (x, y) => P.fill([p(x - r, y - r * 1.3), p(x + r, y - r * 1.3), p(x + r, y + r * 1.3), p(x - r, y + r * 1.3)], { col: GREEN, a1: 0.9 * on, wob: 0 });
          for (const m of [-1, 1]) for (let j = 0; j < 9; j++) hole(m * w * 1.07, h * (j / 4.5 - 0.89));
        }
      }, cam);
      G.cels((P) => {
        const lit = a >= 0.2, pts = shape(a);
        if (!lit) { P.with((x, y) => [...world(x, y), K / Z], () => walker(Q(P), a + 2, 4.2, GREEN)); return; }
        for (let i = 3; i > 0; i--) { const old = shape(a - i * 0.045); P.line([...old, old[0]], Array(4).fill(3.2 - 0.6 * i), GREEN, { a1: 0.75 - 0.18 * i, wob: 0 }); }
        // its image in the black glass
        P.fill(pts.map(([x, y]) => [x + 4 * Math.sin(y * 0.14 + a * 20), 2 * gy - y]), { col: [0.3, 0.9, 0.8], a1: 0.22, soft: 5, wob: 0 });
        P.fill(pts, { col: [0.2, 0.9, 0.75], a1: 0.55, soft: 26, add: 0.6, wob: 0 });
        const ys = pts.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = pts.reduce((v, q) => v + q[0], 0) / N;
        P.fill(pts, { col: [0.55, 1.0, 0.86], col2: [0.03, 0.3, 0.27], grad: [cx - 20, y0, cx + 20, y1], hard: 0.3, ink: [0.6, 1.4, 1.1], inkW: 3, wob: 0 });
        // its near side takes the frames' light, so it stays a body and not a cut-out
        P.fill(pts.map(([x, y]) => [cx - 6 + (x - cx) * 0.62, y0 + 4 + (y - y0) * 0.66]), { col: [0.9, 1.15, 1.08], a1: 0.85, soft: 14, wob: 0 });
        const seam = 1 - smooth(0.2, 0.42, a);
        if (seam > 0) for (const q of [[[640, 640], [650, 966]], [[452, 806], [640, 826], [828, 806]], [[548, 392], [640, 452], [732, 392]], [[378, 540], [376, 860]], [[902, 540], [904, 860]], [[564, 130], [640, 190], [634, 360]]]) P.line(q.map(([x, y]) => world(x, y)), [0, 2.4, 0], [0.25, 0.75, 0.68], { a1: seam, wob: 0 });
        // streaks of rain drawn into him
        for (let i = 0; i < 22; i++) {
          const q = hash(i + 61) * 6.283, u = (hash(i + 3) + a * 2.6) % 1, r = mix(300, 40, u), r2 = r + 60 * (1 - u);
          P.line([[PUP[0] + Math.cos(q) * r2, PUP[1] + Math.sin(q) * r2 * 0.7], [PUP[0] + Math.cos(q) * r, PUP[1] + Math.sin(q) * r * 0.7]], [0, 2.6], "#cffcfa", { a1: 0.85 * u, wob: 0 });
        }
      }, cam);
    },
  });
}

// the walker's ink is meant for the full sheet; scaled down with him. Every call goes back to the painter itself
function Q(P) {
  const D = Object.create(P);
  D.fill = (q, o = {}) => P.fill(q, { ...o, inkW: (o.inkW ?? 0) * K, soft: (o.soft ?? 0) * K });
  D.line = (q, w, col, o) => P.line(q, w, col, o);
  return D;
}
