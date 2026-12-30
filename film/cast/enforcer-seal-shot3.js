// 3, the face: the gun dips, swings up and snaps open, the sight's ring closes and turns round the iris. Light: its teal, from the left.
import { city, LOOK, rain } from "./enforcer-seal-kit.js";
import { head, oval, suit, TEAL, verdict, WARM } from "./enforcer-seal.js";
import { body } from "./enforcer-seal-shot6.js";
import { INK } from "./instinct-seal.js";
import { flat } from "./hero-kit.js";
import { hash, turn } from "./seal-head.js";
import { burst, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const LIFT = 0.24, HIT = 0.55, LOCK = 1.2;
export const HITS = [[HIT, 14, 0.12], [LOCK, 5, 0.08]];
const FACE = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];

// where the gun is at time t: it dips, then whips up on an arc from below the lens
function pose(t) {
  const dip = Math.sin(Math.PI * ramp(0, LIFT + 0.04, t)), u = ramp(LIFT, HIT, t), lift = u < 1 ? inCubic(u) * 0.4 + u * 0.6 : 1;
  const over = t > HIT ? Math.exp(-(t - HIT) * 11) * Math.sin((t - HIT) * 30) : 0;
  return { x: mix(262, 398, lift) - 30 * dip - 70 * Math.sin(Math.PI * lift), y: mix(540, 378, lift) + 120 * dip - 34 * over, s: mix(1.45, 1.16, lift), ang: mix(-1.15, 0.05, lift) - 0.18 * dip + 0.13 * over };
}
// the pistol of shot 6, mirrored and stood 60 degrees up, muzzle to the upper left, in the grey flipper. g: pose(); slit 0..1
function pistol(P, g, slit) {
  const dx = g.x - 398, dy = g.y - 388, th = 1.507 + g.ang - 0.05, k = (0.3 * g.s) / 1.16, c = Math.cos(th) * k, n = Math.sin(th) * k;
  const map = (X, Y) => { const u = 755 - X, v = Y - 424; return [388 + dx + u * c - v * n, 222 + dy + u * n + v * c, k]; };
  const Q = Object.create(P);
  Q.fill = (q, o = {}) => P.fill(q, { ...o, inkW: (o.inkW ?? 0) * k * 1.7, soft: o.soft && o.soft * k });
  Q.line = (q, w, col, o = {}) => P.line(q, w, col, { ...o, soft: o.soft && o.soft * k });
  P.with(map, () => body(Q, Q, 0, { shut: true, slit }));
  // its own trigger guard and sight, drawn large enough to read: the two linked rings, facing the lens, on top at the muzzle
  const z = g.s / 1.16, spot = (x, y) => { const a = g.ang - 0.05, u = (x - 388) * z, v = (y - 222) * z; return [388 + dx + u * Math.cos(a) - v * Math.sin(a), 222 + dy + u * Math.sin(a) + v * Math.cos(a)]; };
  const guard = [spot(404, 318), spot(378, 326), spot(354, 286), spot(375, 268)];
  P.line(guard, [12, 12, 12, 12], INK, { wob: 0 }); P.line(guard, [5.5, 5.5, 5.5, 5.5], "#8ea2bd", { wob: 0 });
  P.line([spot(392, 298), spot(380, 304), spot(375, 316)], [6, 4, 1.5], INK, { wob: 0 });
  P.line([spot(358, 152), spot(372, 138)], [9, 9], INK, { wob: 0 });
  for (const [x, y] of [[372, 123], [384, 143]]) { const [a, b] = spot(x, y), o = oval(a, b, 14 * z, 14 * z, 24); o.push(o[0]); P.line(o, [9, 9], INK, { wob: 0 }); P.line(o, [4.6, 4.6], "#e9c878", { wob: 0 }); }
  // the flipper round the grip, a white cuff under it and the sleeve going down out of the picture
  const [gx, gy] = map(402, 442), at = (l) => l.map(([u, v, e]) => [gx + u * z, gy + v * z, ...(e ? [e] : [])]);
  P.fill(at([[-40, 30], [-6, 40], [-30, 150], [-190, 210], [-150, 110]]), { col: "#232d44", col2: "#05070e", grad: [gx - 100, gy, gx - 60, gy + 130], hard: 0.55, tex: 0.25, ink: INK, inkW: 4 });
  P.line(at([[-40, 32], [-146, 108], [-186, 196]]), [0, 6, 0], TEAL, { wob: 0 });
  P.fill(at([[-46, 22, 1], [2, 36, 1], [-4, 52, 1], [-54, 38, 1]]), { col: "#eef6f4", col2: "#566a80", grad: [gx - 40, gy + 22, gx - 10, gy + 56], hard: 0.6, ink: INK, inkW: 3 });
  P.fill(at([[-46, 22], [-42, -4], [-20, -22], [8, -24], [26, -16], [14, -8], [30, -2], [28, 8], [10, 8], [26, 16], [20, 27], [0, 36]]), { col: "#c3c7ce", col2: "#41465c", grad: [gx - 30, gy - 16, gx + 10, gy + 40], hard: 0.5, tex: 0.3, ink: INK, inkW: 4 });
  for (const [u, v] of [[-4, -10], [-6, 7]]) P.line(at([[u - 12, v - 2], [u + 2, v], [u + 18, v + 2]]), [0, 3.4, 0], INK);
  P.line(at([[-43, 18], [-38, -4], [-20, -19], [4, -22]]), [0, 4, 4, 0], "#e6fffa");
}
function wires(P, t) {
  for (const [a, b, sag, w] of [[[-80, 96], [560, 30], 46, 15], [[-80, 140], [380, 40], 30, 7], [[1360, 420], [1150, 760], -20, 26]]) {
    const q = [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag + 3 * Math.sin(t * 2)], b];
    P.line(q, [w, w, w], "#01060b", { soft: 3.5, a1: 0.95, wob: 0 });
    P.line(q.map(([x, y]) => [x, y - w * 0.45]), [1.5, 3, 1.5], "#35b8b0", { soft: 2, a1: 0.5, wob: 0 });
  }
}

export function shot3(F, t) {
  const push = smooth(0.7, 1.8, t), punch = t > LOCK ? outCubic((t - LOCK) / 0.14) : 0, g = pose(t), lit = 0.18 + 0.82 * smooth(HIT - 0.05, HIT + 0.08, t);
  const cam = { x: mix(548, 566, push) - 8 * punch, y: mix(296, 264, push), zoom: mix(1.34, 1.66, push) + 0.16 * punch + 0.05 * smooth(0, HIT, t), roll: mix(-0.075, -0.035, push) };
  city(F, t, { win: [1090, 215], cam: { zoom: 1.1 + 0.14 * push, x: 640 - 30 * push, y: 340 } });
  F.cels((P) => P.fill(oval(230, 330, 380, 460), { col: [0.02, 0.3, 0.3], add: 1, soft: 300, a1: 0.25 + 0.45 * lit, wob: 0 }));
  F.cels((P) => rain(P, t, 60, 0.22, { seed: 3 }), cam);
  const hold = turn({ yaw: -0.1 * (1 - smooth(0.35, 0.75, t)), pitch: mix(0.06, -0.1, smooth(0.25, 0.8, t)), roll: 0.07 });
  const open = 1 - 0.16 * smooth(0.05, 0.25, t) * (1 - smooth(HIT, HIT + 0.1, t)), tight = t > LOCK ? 1 : 0;
  const o = { t, open: t > LOCK + 0.04 ? 1.06 : open, look: [-3 * smooth(0.5, 0.62, t) + tight, 0] };
  F.cels((P) => {
    suit(P);
    P.with(hold, () => {
      head(P, o);
      const on = { clip: FACE, wob: 0 };
      P.fill(oval(500, 270, 110, 210), { ...on, col: [0.04, 0.5, 0.45], add: 1, soft: 90, a1: 0.34 * lit, z: 42 });
      P.fill([[692, 80], [820, 80], [820, 420], [660, 420], [706, 300], [690, 190]], { ...on, col: "#030712", a1: 0.6 * lit, soft: 26, z: 42 });
      // the slit's light on the near cheek
      P.fill(oval(520, 296, 56, 74), { ...on, col: [0.1, 0.9, 0.8], add: 1, soft: 40, a1: 0.5 * smooth(HIT, HIT + 0.12, t), z: 42 });
      P.line([[524, 168], [508, 225], [508, 280], [518, 326], [540, 356], [566, 378]], [0, 11, 14, 12, 8, 0], [0.7, 1.9, 1.75], { a1: lit, z: 43 });
    });
    P.line([[550, 390], [470, 434], [350, 478], [250, 530], [190, 620]], [0, 16 * lit, 20 * lit, 14 * lit, 0], [0.45, 1.5, 1.4], { a1: 0.8 });
  }, cam);
  // the smear of the swing: two faded places it has just been, and the streak of the arc
  if (t > LIFT + 0.04 && t < HIT + 0.04) {
    for (const [back, a] of [[0.085, 0.14], [0.045, 0.28]]) F.cels((P) => { const q = pose(t - back); pistol(flat(P, TEAL, { a1: a, soft: 3 }), q, 0); }, cam);
    F.cels((P) => {
      for (let i = 0; i < 7; i++) {
        const q = Array.from({ length: 6 }, (_, k) => { const p = pose(t - 0.022 * k); return [p.x + (i - 3) * 34, p.y - 180 + (i % 3) * 70]; });
        P.line(q, [i % 2 ? 5 : 9, 3, 0], i % 3 ? [0.6, 1.7, 1.55] : "#eafffb", { a1: 0.8, wob: 0 });
      }
    }, cam);
  }
  F.cels((P) => pistol(P, g, outBack(ramp(HIT, HIT + 0.13, t))), cam);
  F.cels((P) => {
    const a = t - HIT;
    if (a >= 0 && a < 0.45) {
      const f = Math.exp(-a * 14);
      const cx = g.x - 16, cy = g.y - 156;
      P.fill(oval(cx, cy, 120 + 380 * a), { col: [0.4, 1.3, 1.2], add: 1, soft: 110, a1: 0.55 * f, wob: 0 });
      if (a < 0.13) P.line([[cx - 620, cy + 4], [cx, cy], [cx + 720, cy - 6]], [0, 15 * f, 0], [1.2, 2.8, 2.6], { add: 0.7, a1: 1 - a / 0.13, soft: 5, wob: 0 });
      burst(P, a, cx, cy, 34, 560, "#d8fffa", 17);
      for (let i = 0; i < 16; i++) { const an = -2.9 + 2.6 * hash(i + 4), r = 70 + 520 * outCubic(a * 2) * (0.4 + hash(i)); P.line([[cx + r * Math.cos(an), cy + r * Math.sin(an)], [cx + (r + 60 * f) * Math.cos(an), cy + (r + 60 * f) * Math.sin(an)]], [3, 6 * f, 0], [1.4, 2.4, 2.3], { wob: 0 }); }
    }
    if (t < 0.68) return;
    const [x, y] = hold(576 + o.look[0], 207, 14), k = ramp(0.7, 1.02, t), shut = t > LOCK ? outBack((t - LOCK) / 0.16) : 0, r = mix(82, 68, shut);
    verdict(P, { x, y, rx: mix(150, r, outCubic(k)), ry: mix(146, r - 2, outCubic(k)), t: 3 * t, k, w: 3.6 });
    for (let i = 0; i < 3; i++) {
      const a0 = -t * (2.4 + 1.6 * shut) + i * 2.0944, R = r + 26 + 80 * (1 - outCubic(k));
      P.line(Array.from({ length: 9 }, (_, j) => [x + R * Math.cos(a0 + j * 0.15), y + R * Math.sin(a0 + j * 0.15)]), [2, 6, 2], TEAL, { a1: 0.85 * k, wob: 0 });
    }
    const d = mix(230, 58, outCubic(ramp(0.84, 1.14, t))) - 10 * shut, col = shut > 0 ? [1.6, 2.6, 2.4] : TEAL;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) P.line([[x + sx * d, y + sy * (d - 24), 1], [x + sx * d, y + sy * d, 1], [x + sx * (d - 24), y + sy * d, 1]], [4.5, 4.5, 4.5], col, { a1: ramp(0.84, 0.92, t), wob: 0 });
    if (shut > 0) {
      const f = Math.exp(-(t - LOCK) * 7);
      P.line([[x - 150 * f - 8, y - 4], [x - 6, y - 4], [x + 150 * f - 4, y - 4]], [0, 7 * f, 0], [2.4, 3, 2.9], { wob: 0 });
      P.line([[x - 6, y - 4 - 70 * f], [x - 6, y - 4], [x - 6, y - 4 + 70 * f]], [0, 5 * f, 0], [2.4, 3, 2.9], { wob: 0 });
    }
  }, cam);
  F.cels((P) => wires(P, t), { x: mix(640, 660, push), y: mix(360, 340, push), zoom: 1 + 0.2 * push, roll: -0.02 });
  F.cels((P) => rain(P, t, 30, 0.5));
  const whip = Math.sin(Math.PI * ramp(LIFT + 0.06, HIT, t));
  return { ...LOOK, bloom: 0.5, zoomBlur: 0.035 * whip + (t > LOCK ? 0.04 * Math.exp(-(t - LOCK) * 16) : 0), zoomAt: t > LOCK ? [0.5, 0.6] : [0.3, 0.3], flash: t >= HIT ? 0.14 * Math.exp(-(t - HIT) * 16) : 0, flashC: [0.7, 1, 0.95] };
}
