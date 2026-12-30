// Shot 1, the dock at dusk (huge place to bust). Light: the last dusk. Moving: the push, a whirl of pages, the glasses dropping on.
import { clamp, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { finger } from "./hero-kit.js";
import { fillAll, leaf, LOOK, motes, PUP } from "./noon-seal-kit.js";
import { INK, night, ring } from "./noon-seal.js";

const FUR = { col: "#c4bbc0", col2: "#463c66", grad: [690, 500, 540, 660], hard: 0.7, jag: 12, tex: 0.25, ink: INK, inkW: 6, rim: "#ffc878", rimW: 10, rimDir: [1, -0.3] };
const stoop = (x, y) => { const w = smooth(330, 450, y), h = clamp((450 - y) / 300) ** 1.3; return [640 + (x - 640) * (1 - 0.15 * w) + 34 * h, y + 30 * h, 1]; };

// a drawing shown small keeps its ink in proportion
export function inked(P, k) {
  const D = Object.create(P);
  D.fill = (q, o = {}) => P.fill(q, { ...o, inkW: (o.inkW ?? 0) * k, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k });
  D.line = (q, w, col, o) => P.line(q, w, col, o);
  return D;
}

// the barman whole: tail on the ground, thin and stooped, both flippers worrying at a glass
export function keeper(P, o = {}) {
  const t = o.t ?? 0, rub = o.rub ?? Math.sin(twos(t) * 21);
  for (const s of [-1, 1]) P.fill([[640 + s * 20, 614], [640 + s * 92, 626], [640 + s * 186, 606], [640 + s * 170, 644], [640 + s * 196, 672, 1], [640 + s * 130, 668], [640 + s * 40, 660]], { ...FUR, rimDir: [s * 0.6, -0.8] });
  P.with(stoop, () => night(P, { yaw: 0.16, pitch: 0.2, roll: 0.1, ...o, stub: true }));
  if (o.hands === false) return;
  for (const s of [-1, 1]) finger(P, [[640 + s * 112, 452], [640 + s * 134, 540], [640 + s * 92, 590], [640 + s * (44 + 4 * s * rub), 580 + 3 * rub]], [24, 31, 27, 23], { ...FUR, rimDir: [s * 0.7, -0.6] });
  const gx = 640 + 3 * rub;
  P.fill([[gx - 34, 524, 1], [gx + 34, 524, 1], [gx + 26, 604], [gx, 610], [gx - 26, 604]], { col: "#cfe6ff", col2: "#6a86c4", grad: [gx - 20, 520, gx + 26, 610], hard: 0.6, a1: 0.9, ink: INK, inkW: 5 });
  P.line([[gx - 20, 536], [gx - 17, 588]], [3, 9, 0], "#ffffff");
  P.fill(ring(gx, 524, 34, 8), { col: "#eef6ff", ink: INK, inkW: 3.5 });
  P.fill([[gx - 46, 566], [gx - 8, 556 + 4 * rub], [gx + 44, 572], [gx + 36, 592], [gx + 6, 586], [gx + 2, 634, 1], [gx - 22, 600], [gx - 44, 590]], { col: "#fff4e0", col2: "#c0a4b4", grad: [gx - 20, 560, gx + 10, 630], hard: 0.6, ink: INK, inkW: 4.6 });
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) P.line([[640 + s * (60 - 2 * i) + 4 * rub, 570 + 15 * i], [640 + s * (40 + 4 * s * rub), 572 + 15 * i + 3 * rub]], [6, 4, 0], INK, { a1: 0.6 });
}
export const spark = (P, x, y, r, col = [2.6, 2.3, 1.5]) => P.fill([[-r, 0], [-r * 0.1, -r * 0.1], [0, -r], [r * 0.1, -r * 0.1], [r, 0], [r * 0.1, r * 0.1], [0, r], [-r * 0.1, r * 0.1]].map(([a, b]) => [x + a, y + b, 1]), { col, wob: 0 });

const BODY = [PUP[0], PUP[1] + 92], S = 0.43;
// one page of the whirl: its turn, its ring, its height; z says whether it passes in front or behind
function whirl(P, t, front) {
  const u = ramp(0.3, 0.82, t), out = outCubic(ramp(0.8, 1.2, t));
  if (u <= 0 || out >= 1) return;
  for (let i = 0; i < 74; i++) {
    const a = i * 2.4 + 9 * u * u + 2 * out + hash(i) * 0.5, z = Math.sin(a);
    if (z > 0 !== front) continue;
    const r = mix(560, 30 + 62 * hash(i + 3), outCubic(u * (0.8 + 0.3 * hash(i + 5)))) + out * (240 + 520 * hash(i + 7));
    const x = PUP[0] + r * Math.cos(a), y = PUP[1] + 80 - 175 * hash(i + 11) * smooth(0, 0.7, u) + r * 0.3 * z - 90 * out * hash(i + 13);
    const k = (1 - out) * (0.8 + 0.3 * z), trail = 0.55 * u * (1 - out);
    if (i % 3 === 0 && trail > 0.05) P.line(Array.from({ length: 7 }, (_, j) => [PUP[0] + r * Math.cos(a - trail + (j * trail) / 6), y - r * 0.3 * (z - Math.sin(a - trail + (j * trail) / 6))]), [0, 7], i % 2 ? [1.3, 0.9, 0.5] : "#8f7ad8", { a1: 0.75 * (1 - out) });
    leaf(P, x, y, (20 + 24 * hash(i + 9)) * k + 4, a + 5 * u, front ? 0.35 + 0.6 * hash(i + 2) : 0.2, { tilt: 0.35 + 0.6 * Math.abs(Math.sin(i + 7 * u)) });
  }
}

export function shot1(F, t) {
  const k = smooth(0.08, 0.9, t), tight = smooth(1.02, 1.36, t);
  const cam = { x: mix(640, PUP[0], k), y: mix(mix(360, PUP[1] - 26, k), PUP[1] - 40, tight), zoom: 1 + 1.7 * k + 0.85 * tight + 0.1 * inCubic(ramp(1.3, 1.4, t)), roll: 0.02 * tight };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  const dusk = smooth(0.05, 0.8, t), born = t >= 0.76;
  F.cels((P) => {
    fillAll(P, "#2b1760", 0.56 * dusk + 0.12 * tight);
    P.fill(ring(PUP[0] + 170, PUP[1] - 120, 300, 200), { col: [0.6, 0.22, 0.1], add: 1, soft: 180, a1: 0.8 * dusk, wob: 0 });
    if (born) P.fill(ring(PUP[0] + 8, PUP[1] - 16, 105, 120), { col: [0.5, 0.28, 0.12], add: 1, soft: 90, a1: 0.8, wob: 0 });
  }, cam);
  F.cels((P) => whirl(P, t, false), cam);
  if (born) F.cels((P) => {
    const pop = outBack(ramp(0.76, 0.98, t)), land = t > 1.1 ? Math.sin((t - 1.1) * 34) * Math.exp(-(t - 1.1) * 13) : 0;
    const sx = S * (1.25 - 0.25 * pop + 0.07 * land), sy = S * (0.45 + 0.55 * pop - 0.06 * land);
    const fall = ramp(0.94, 1.1, t), slide = -330 * (1 - inCubic(fall)) - 34 * Math.abs(land);
    P.fill(ring(PUP[0], BODY[1] + 4, 96, 17), { col: "#160a3a", a1: 0.55, soft: 8 });
    P.with((x, y) => [BODY[0] + (x - 640) * sx, BODY[1] + (y - 660) * sy, (sx + sy) / 2], () => {
      P.light = [0.8, -0.6];
      keeper(inked(P, 0.55), { t: twos(t), slide, glasses: fall > 0, shut: t > 1.2 && t < 1.28, sweat: t > 1.14 });
      if (fall > 0 && fall < 1) for (const x of [570, 612, 668, 716]) P.line([[x + 12, 250 + slide], [x + 12, 90 + slide]], [9, 0], "#fff0c8", { a1: 0.8 });
    });
    const glint = t - 1.1;
    if (glint > 0 && glint < 0.24) P.with((x, y) => [BODY[0] + (x - 640) * S, BODY[1] + (y - 660) * S, S], () => { const r = 96 * Math.sin((Math.PI * glint) / 0.24); spark(P, 700, 312, r); P.line([...ring(700, 312, 40 + 340 * glint), [740 + 340 * glint, 312]], [5, 5], [1.6, 1.3, 0.8], { a1: 1 - glint * 4 }); });
  }, cam);
  F.cels((P) => {
    whirl(P, t, true); motes(P, t, 34);
    const b = ramp(0.77, 0.98, t);
    if (b > 0 && b < 1) for (let i = 0; i < 26; i++) { const a = i * 0.2417 + 0.1 * hash(i), r = 80 + 190 * outCubic(b) + 40 * hash(i + 2), at = (d) => [PUP[0] + d * Math.cos(a), PUP[1] - 10 + d * 0.8 * Math.sin(a)]; P.line([at(r), at(r + 70 + 120 * hash(i + 4))], [(5 + 4 * hash(i)) * (1 - b), 0], i % 3 ? "#fff0c8" : "#2b1054"); }
  }, cam);
  F.cels((P) => {
    for (const [at, x0, y0, x1, y1, w] of [[0.5, 1450, 120, -240, 420, 300], [0.76, 300, 650, -420, 800, 340]]) {
      const u = ramp(at, at + 0.34, t);
      if (u > 0 && u < 1) leaf(P, mix(x0, x1, u), mix(y0, y1, u), w, 3 * u, 0.04, { tilt: 0.5 + 0.3 * Math.sin(u * 7), a1: 0.92 });
    }
  });
  const jolt = Math.max(0, 1 - Math.abs(t - 0.78) * 8);
  return t < 0.2 ? { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 } : { ...LOOK, bloom: 0.45, vig: 0.42 * dusk, flash: 0.75 * jolt * jolt, flashC: [1, 0.9, 0.66], zoomBlur: 0.07 * jolt };
}
