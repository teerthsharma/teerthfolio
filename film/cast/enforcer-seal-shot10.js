// 10, the change back: his back to us, down to the pup's size; the coat swirls over him, falls as a ring of water, and there is the pup.
import { GREEN, PUP, sealBack } from "./enforcer-seal-kit.js";
import { stand, whiskers } from "./enforcer-seal-shot9.js";
import { oval } from "./enforcer-seal.js";
import { blade, INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { inCubic, outCubic, ramp, smooth } from "../fx.js";
import { curve, mix } from "../painter.js";

// the pup's outline in the plate, clockwise from the tip of its left horn
export const PUPS = [[600, 477], [599, 487], [597, 500], [603, 512], [611, 520], [628, 516], [646, 520], [653, 512], [658, 500], [657, 490], [654, 478], [657, 477], [664, 485], [669, 497], [669, 510], [664, 528], [675, 536], [684, 543], [693, 545], [701, 550], [697, 556], [688, 555], [688, 565], [682, 577], [675, 582], [693, 590], [708, 604], [711, 611], [702, 613], [687, 608], [672, 600], [662, 593], [650, 596], [630, 598], [610, 594], [598, 585], [593, 578], [580, 577], [569, 571], [575, 565], [585, 564], [584, 553], [587, 542], [595, 531], [589, 518], [585, 505], [588, 490], [595, 482]];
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
// uA: a colour laid over the plate, and how much
const BARE = `
uniform sampler2D uTex;
void main() {
  vec2 u = sheet() / vec2(1280, 720); u.y = 1. - u.y;
  vec3 c = texture(uTex, u).rgb;
  o = vec4(mix(c, c * uA.rgb + uA.rgb * .02, uA.a), 1);
}`;

// one swirl of the coat: the cloth wound into a round bundle. A tail and a sleeve with its white cuff trail from it, a notched lapel and two
// black locks ride its edge, so it is a coat going round somebody
function swirl(P, x, y, r, spin, a) {
  const at = (q, k) => [x + Math.cos(q) * r * k, y + Math.sin(q) * r * k * 1.1], cloth = { col2: "#060912", hard: 0.5, tex: 0.3, ink: INK, inkW: 4, a1: a };
  const on = (q, k, c) => [...at(spin + q, k), ...(c ? [c] : [])];
  P.fill([on(0, 0.5), on(0.7, 0.98), on(1.5, 1.12), on(2.3, 1.42), on(2.66, 1.24), on(2.2, 1.04), on(1.6, 0.72), on(0.9, 0.5)], { ...cloth, col: "#1a2336", grad: [...on(0, 0.4), ...on(1.6, 1.2)] });
  P.line([on(0.75, 0.98), on(1.5, 1.12), on(2.3, 1.41)], [0, 7, 3], GREEN, { a1: a, wob: 0 });
  // the sleeve: an elbow, the cuff, the flipper's tips
  const sleeve = [on(2.7, 0.6), on(3.4, 1.08), on(3.95, 1.16), on(4.6, 1.42, 1), on(4.78, 1.14, 1), on(4.2, 0.92), on(3.7, 0.56)];
  P.fill(sleeve, { ...cloth, col: "#2a354e", grad: [...on(3, 0.6), ...on(4.4, 1.3)] });
  P.line([on(3.4, 1.08), on(3.95, 1.16), on(4.6, 1.41)], [0, 7, 5], GREEN, { a1: a, wob: 0 });
  P.fill([on(4.6, 1.42, 1), on(4.75, 1.52), on(4.79, 1.34), on(4.89, 1.42), on(4.9, 1.22), on(4.78, 1.14, 1)], { col: "#c3c7ce", col2: "#41465c", grad: [...on(4.6, 1.2), ...on(4.9, 1.5)], hard: 0.5, ink: INK, inkW: 3, a1: a });
  P.fill([on(4.52, 1.38, 1), on(4.62, 1.46, 1), on(4.82, 1.15, 1), on(4.7, 1.1, 1)], { col: "#eef6f4", col2: "#8ea2b8", grad: [...on(4.5, 1.4), ...on(4.8, 1.1)], hard: 0.6, ink: INK, inkW: 3, a1: a });
  P.fill(Array.from({ length: 14 }, (_, i) => at(spin + i * 0.449, 0.92 + 0.08 * Math.sin(i * 2.7 + spin))), { ...cloth, col: "#232e46", grad: [x - r, y - r, x + r, y + r] });
  for (let i = 0; i < 3; i++) {
    const q = spin * 1.2 + i * 2.094, fold = [at(q, 0.86), at(q + 0.9, 0.62), at(q + 1.9, 0.36), at(q + 2.9, 0.1)];
    P.line(fold, [0, 22 - 7 * i, 14 - 4 * i, 0], "#02040a", { a1: a, wob: 0 });
    P.line([at(q + 0.1, 0.72), at(q + 0.9, 0.48), at(q + 1.9, 0.24)], [0, 5, 0], i ? "#3a4a6c" : GREEN, { a1: a, wob: 0 });
  }
  // a notched lapel with the white shirt showing along its inner edge, the two rings pinned on it
  const q = spin + 5.6, [ax, ay] = at(q, 0.56), flat = (l) => l.map(([u, v, c]) => { const rr = r * 1.15; return [ax + (u * Math.cos(q) - v * Math.sin(q)) * rr, ay + (u * Math.sin(q) + v * Math.cos(q)) * rr, ...(c ? [c] : [])]; });
  P.fill(flat([[-0.14, -0.52, 1], [-0.34, -0.14], [-0.02, 0.6, 1], [-0.12, 0.04]]), { col: "#f1f6f4", col2: "#7b8ea6", grad: [ax - r * 0.3, ay - r * 0.3, ax, ay + r * 0.4], hard: 0.6, ink: INK, inkW: 3, a1: a });
  const lapel = flat([[-0.14, -0.52, 1], [0.3, -0.36, 1], [0.12, -0.24, 1], [0.34, -0.14, 1], [0.2, 0.16], [-0.02, 0.6, 1], [-0.12, 0.04]]);
  P.fill(lapel, { ...cloth, col: "#46557a", col2: "#141b2c", grad: [ax - r * 0.2, ay - r * 0.4, ax + r * 0.3, ay + r * 0.4] });
  P.line(lapel.slice(0, 6), [2, 4, 4, 4, 4, 2], GREEN, { a1: a, wob: 0 });
  const [cx, cy] = flat([[0.08, 0]])[0];
  for (const m of [-7, 7]) { const o = oval(cx + m, cy, 10, 10, 20); o.push(o[0]); P.line(o, [6, 6], INK, { a1: a, wob: 0 }); P.line(o, [3, 3], "#e9c878", { a1: a, wob: 0 }); }
  // two black locks swept round with the turn, at the top edge
  for (const [t0, len, w, bow] of [[-2.3, 0.95, 46, 46], [-1.75, 0.8, 34, 34]]) {
    const u = t0 + spin * 0.12, root = at(u, 0.78), tip = at(u + len, 1.42);
    blade(P, [root, tip, w * (r / 150), -bow * (r / 150)], { t: spin, wind: 0.4, i: 3, pal: ["#27344a", "#10151f", "#080a12", "#040509", "#9df0e2"], ink: 4, a1: a });
    P.line([at(u + len * 0.35, 1.12), at(u + len * 0.66, 1.3), at(u + len * 0.9, 1.4)], [0, 5 * (r / 150), 0], "#9df0e2", { a1: a, wob: 0 });
  }
}

export function shot10(F, t) {
  if (!F.air.US10_BARE) F.shader("US10_BARE", BARE);
  const a = t, back = smooth(0.85, 1.3, a), q = 1 - smooth(0.7, 1.18, a), shown = a >= 0.6 - 1e-6;
  const cam = { x: mix(PUP[0], 640, back), y: mix(PUP[1] - 60, 360, back), zoom: mix(1.9, 1, back) };
  F.sky("US10_BARE", { t, tex: shown ? F.plate(t) : F.empty[Math.floor(t * 8) % F.empty.length], a: [0.08, 0.3, 0.34], aa: 0.82 * (1 - smooth(0.55, 0.95, a)), ...cam });
  // where the pup's crown and soles are on screen while the camera is close
  const on = (y) => 360 + (y - (PUP[1] - 60)) * 1.9, mid = 640, gy = on(PUP[1] + 62);
  // one frame of film, tilted, closing round him, and him inside it: cut at the hip by its lower edge, his head in the upper half
  const u = ramp(0.06, 0.52, a), w = mix(720, 190, outCubic(u)), h = w * 0.74, ang = -0.17, c = Math.cos(ang), n = Math.sin(ang), fy = mix(360, 482, u);
  const p = (x, y) => [mid + x * c - y * n, fy + x * n + y * c, 1], box = (x, y) => [p(-x, -y), p(x, -y), p(x, y), p(-x, y), p(-x, -y)];
  if (u > 0 && a < 0.5) F.cels((P) => {
    const lit = Math.min(1, u * 5), out = box(w * 1.16, h * 1.16), in_ = box(w, h);
    for (let j = 0; j < 4; j++) P.fill([out[j], out[j + 1], in_[j + 1], in_[j]], { col: "#03201c", a1: 0.85 * lit, wob: 0 });
    P.line(in_, Array(5).fill(5), "#d6ffe8", { a1: lit, wob: 0 });
    P.line(out, Array(5).fill(3), GREEN, { a1: lit, wob: 0 });
    for (const m of [-1, 1]) for (let j = 0; j < 9; j++) { const x = m * w * 1.08, y = h * (j / 4.4 - 0.9), r = w * 0.03; P.fill([p(x - r, y - r * 1.3), p(x + r, y - r * 1.3), p(x + r, y + r * 1.3), p(x - r, y + r * 1.3)], { col: GREEN, a1: 0.9 * lit, wob: 0 }); }
  });
  // his back to us all the way, never whole: clipped to the inside of the frame, the hip (y 780 of his sheet) on its lower edge
  const from = stand(2), k = Math.min(from.k, h / 420), crown = mix(from.crown, fy + h / c - 688 * k, smooth(0.04, 0.2, a)), sx = mix(from.x, mid, smooth(0.04, 0.3, a));
  if (a < 0.5) F.cels((P) => {
    const first = P.queue.length;
    P.with((x, y) => [sx + (x - 640) * k, crown + (y - 92) * k, k], () => { sealBack(P, { t, rim: GREEN }); whiskers(P, t); });
    if (u > 0) { const clip = P.put(curve(box(w - 3, h - 3).slice(0, 4), true)).r; for (const d of P.queue.slice(first)) d.clip = clip; }
  });
  // the last frame's top bar goes past the lens and covers the picture: a wipe in the dark, not a flash
  if (a < 2 / 24 - 1e-3) F.cels((P) => {
    const up = a < 1 / 24 - 1e-3 ? 0 : 250, y0 = -90 - up, y1 = 800 - up;
    P.fill([[-80, y0, 1], [1360, y0 - 40, 1], [1360, y1 - 40, 1], [-80, y1, 1]], { col: "#062019", col2: "#01070a", grad: [640, y0, 640, y1], hard: 0.2 });
    for (const [y, d] of [[y0 + 30, 0], [y1 - 30, 1]]) {
      P.line([[-80, y], [1360, y - 40]], [16, 16], GREEN, { wob: 0 });
      for (let x = -40; x < 1360; x += 150) { const yy = y + (d ? -90 : 90) - 40 * (x + 80) / 1440; P.fill([[x, yy - 34, 1], [x + 78, yy - 36, 1], [x + 78, yy + 34, 1], [x, yy + 36, 1]], { col: "#2fbf83", col2: "#0b4a3a", grad: [x, yy - 34, x, yy + 34], hard: 0.4, ink: INK, inkW: 5 }); }
    }
  });
  // the coat drops in one swirl, and is a ring of water
  const d = ramp(0.6, 0.78, a);
  // from 17.65 his coat comes up from the lower right, while he is still large, and its cloth covers him
  if (a > 0.25 - 1e-6 && d < 1) F.cels((P) => {
    const come = outCubic(ramp(0.24, 0.47, a)), r = mix(70, 142, come) + 78 * Math.sin(Math.PI * ramp(0.27, 0.62, a)), y0 = on(PUP[1] + 2), y = mix(mix(640, y0, come), gy, outCubic(d));
    const x = mix(mid + 250, mid, come);
    P.with((px, yy) => [mid + (px - mid) * (1 + 0.5 * outCubic(d)), y + (yy - y) * (1 - 0.93 * outCubic(d)), 1], () => swirl(P, x, y, r, a * 17, 1 - inCubic(ramp(0.5, 1, d))));
  });
  if (a >= 0.64 && a < 1.3) F.cels((P) => {
    const gone = 1 - smooth(0.95, 1.25, a);
    for (let i = 0; i < 4; i++) {
      const v = ramp(i * 0.06, 0.46 + i * 0.05, a - 0.64), r = 110 + 260 * outCubic(v);
      if (v < 1) { const o = oval(mid, gy, r, r * 0.25, 48); P.line([...o, o[0]], Array(3).fill(i ? 6 * (1 - v) : 12 * (1 - v)), i % 2 ? GREEN : "#d8fff6", { a1: (1 - v * 0.7) * gone, wob: 0 }); }
    }
    const age = a - 0.64;
    for (let i = 0; i < 24; i++) {
      const w = -3.14 * hash(i + 4), v = 150 + 260 * hash(i + 9), x = mid + Math.cos(w) * (110 + v * age), y = gy + Math.sin(w) * v * age * 1.6 + 620 * age * age, r = (2 + 4 * hash(i + 2)) * (1 - ramp(0.15, 0.45, age));
      if (r > 0.4 && y < gy + 26) P.fill(oval(x, y, r * 0.75, r * 1.3, 10), { col: "#c4f4f2", a1: gone, wob: 0 });
    }
  });
  return { bloom: 0.5 * q, knee: 0.95, vig: 0.3 * q, grain: 0.025 * q, fringe: 0, sat: 1, bars: 0.085 * (1 - smooth(0.4, 0.7, a)) };
}
