// The other inserts: the change's three cuts (forearm, collar, mane), the heels, the knee, and the way back to the pup.
// Each export paints the whole picture at film time t and returns its grade. back() needs load(F) here and the film's plates.
import { clamp, hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import * as A from "./still-flame-action.js";
import { bust } from "./still-flame-hero.js";
import { closeUp } from "./still-flame.js";
import { facet, zig } from "./still-flame-set.js";
import { cels, dustPuff, embers, fistHand, floorAir, FULL, GRADE, grain, hatch, heavy, HOT, INK, lines, motes, nearRocks, onFloor, oval, RED, RIM, shift } from "./still-flame-hands-close.js";

const BONE = { hi: "#fffdf4", lit: "#e3dde6", mid: "#c6bdd4", dark: "#8a7cab", deep: "#46376a" };
const CLOTH = A.CLOTH;
const STONES = { dark: "#100b1e", base: "#2e2550", lit: "#5a4a86", hi: "#b4a4ec" };

// ---- what stands behind the three cuts: a dark field with a red glare and long streaks ---------------------------------------------------
function glare(P, t, [x, y], dir, col = ["#3a0b18", "#0a0512"]) {
  P.fill(FULL, { col: col[1], col2: col[0], grad: [x, y - 700, x, y + 300], wob: 0 });
  P.fill(oval(x, y, 760, 330, 30, dir), { col: col[0], soft: 220, wob: 0 });
  const c = Math.cos(dir), s = Math.sin(dir);
  for (let i = 0; i < 46; i++) {
    const u = ((hash(i + 3) * 2400 + t * 900 * (0.4 + hash(i))) % 2400) - 1200, v = (hash(i + 9) - 0.5) * 1100, l = 120 + 420 * hash(i + 5);
    P.line([[x + c * u - s * v, y + s * u + c * v], [x + c * (u + l) - s * v, y + s * (u + l) + c * v]], [0, 3 + 13 * hash(i + 1) ** 3, 0], i % 7 === 0 ? "#c2303a" : i % 3 ? "#05020a" : "#6b1426", { wob: 0 });
  }
}

// ---- 1.00 a bandage pulled tight round a forearm -----------------------------------------------------------------------------------------
export function forearm(F, t) {
  const n = Math.floor((t - 1) * 12 + 1e-3), slack = n < 1 ? 1 : 0, yank = n === 1 ? 1 : 0;
  const cam = { x: 640, y: 372, zoom: 1.03 + 0.09 * ramp(1, 1.25, t), roll: -0.05, sx: yank ? 14 : 0 };
  F.begin();
  cels(F, (P) => glare(P, t, [700, 420], -0.25), cam);
  cels(F, (P) => {
    const k = 1.22, a = 0.62 + (slack ? -0.05 : 0.02 * yank), c = Math.cos(a), s = Math.sin(a), move = slack ? [-26, 22] : yank ? [14, -10] : [0, 0];
    const place = (x, y) => { const u = (x - 650) * k, v = (y - 430) * k; return [430 + move[0] + u * c - v * s, 470 + move[1] + u * s + v * c, k]; };
    P.with(place, () => fistHand(P, { rim: HOT, press: 1 }));
    // the loose end of a new turn round the forearm, up and out of the frame
    const from = place(880, 170), to = [130, -90], dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    const sag = slack ? 130 : yank ? -22 : 0;
    const at = (u, v) => { const w = sag * Math.sin(u * 3.14159 * (slack ? 2 : 1)), r = mix(50, 34, u) * (slack ? 1.15 : 0.9); return [from[0] + dx * u + nx * (w + v * r), from[1] + dy * u + ny * (w + v * r)]; };
    const us = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1.05], strip = [...us.map((u) => at(u, -1)), ...[...us].reverse().map((u) => at(u, 1))];
    P.fill(shift(strip, -16, 30), { col: "#05020a", a1: 0.55, soft: 8, wob: 0 });
    heavy(P, strip, 13);
    P.fill(strip, { col: CLOTH.base, ink: INK, inkW: 3, tex: 0.45 });
    const on = { clip: strip, wob: 0.3 };
    P.fill([...us.map((u) => at(u, -1.2)), ...[...us].reverse().map((u) => at(u, -0.2))], { ...on, col: CLOTH.lit, tex: 0.35 });
    P.fill([...us.map((u) => at(u, 0.42)), ...[...us].reverse().map((u) => at(u, 1.2))], { ...on, col: CLOTH.dark });
    for (const v of [-0.55, 0.1, 0.7]) P.line(us.map((u) => at(u, v + 0.12 * Math.sin(u * 17 + v * 9))), 2.6, CLOTH.deep, on);
    for (let i = 0; i < 70; i++) { const u = hash(i + 2), v = hash(i + 41) * 2 - 1; P.line([at(u, v), at(u + 0.018, v + 0.1)], [0, 2, 0], i % 2 ? CLOTH.deep : CLOTH.hi, on); }
    for (let i = 1; i < 9; i++) P.line([at(i / 9 - 0.04, -1.1), at(i / 9, 0.1), at(i / 9 + 0.05, 1.1)], [0, 4, 0], INK, on);
    P.line(us.map((u) => at(u, -0.9)), [2, 7, 2], HOT, on);
    // drawn over the loose end, so that it comes out from under
    const turn = [place(726, 62), place(800, 124), place(862, 176), place(942, 230), place(1010, 282)];
    const arm = [[716, 180, 1], [1010, -200, 1], [1260, 6, 1], [870, 350, 1]].map(([x, y]) => [...place(x, y).slice(0, 2), 1]), held = { clip: arm, wob: 0.4 };
    P.line(turn.map(([x, y]) => [x - 8, y + 20]), [84, 90, 84], "#1c0d2c", { ...held, a1: 0.6 });
    P.line(turn, [92, 100, 92], INK, held);
    P.line(turn, [80, 88, 80], CLOTH.lit, held);
    P.line(turn.map(([x, y]) => [x - 16, y + 22]), [26, 30, 26], CLOTH.dark, held);
    for (const d of [-20, 2]) P.line(turn.map(([x, y]) => [x + d * 0.7, y - d]), 2.8, CLOTH.deep, held);
    // frayed edge threads, and what the pull shakes off
    for (let i = 0; i < 16; i++) { const u = 0.08 + 0.8 * hash(i + 60), side = i % 2 ? 1 : -1; P.line([at(u, side), at(u + 0.03, side * (1.5 + 0.6 * hash(i)))], [3.4, 0], CLOTH.base); }
    if (!slack) {
      for (let i = 0; i < 34; i++) { const u = hash(i + 7), d = (70 + 190 * hash(i + 8)) * (i % 2 ? 1 : -1) * (yank ? 0.6 : 1 + (n - 2) * 0.3), p = at(u, 0); P.line([[p[0] + nx * d * 0.6, p[1] + ny * d * 0.6], [p[0] + nx * d, p[1] + ny * d]], [0, 3 + 6 * hash(i), 0], i % 3 ? "#f3e7ff" : HOT, { wob: 0 }); }
    }
    if (yank) for (const [a0, len] of [[-2.6, 250], [-1.3, 210], [0.2, 280], [1.7, 190], [2.7, 230]]) P.line([from, [from[0] + Math.cos(a0) * len, from[1] + Math.sin(a0) * len]], [0, 17, 0], "#fff6ea", { wob: 0 });
  }, cam);
  cels(F, (P) => { motes(P, t, 60, "#ffb27a", 31); nearRocks(P, [[1240, 690, 110, 33], [60, 660, 80, 35]], HOT); }, cam);
  return { ...GRADE, bloom: yank ? 0.7 : 0.45, fringe: yank ? 0.01 : 0.004 };
}

// ---- 1.25 the red collar snaps up --------------------------------------------------------------------------------------------------------
// two leaves of his collar, hinged at the shoulders: u 0 folded down, 1 standing, past 1 at the overshoot
function leaf(P, m, u) {
  const X = (x) => 712 + (x - 712) * m, lift = (x, y) => [X(x), y + (1 - u) * 190 * clamp((600 - y) / 260)];
  const q = [[452, 620, 1], [420, 500], [424, 396], [440, 318, 1], [506, 392], [566, 452], [624, 540], [668, 660, 1], [560, 690]].map(([x, y, c]) => [...lift(x, y), c]);
  const at = (list) => list.map(([x, y]) => lift(x, y));
  P.fill(shift(q, m * 16, 26), { col: "#0c0208", a1: 0.62, soft: 6, wob: 0 });
  heavy(P, q, 20);
  P.fill(q, { col: RED.base, ink: INK, inkW: 4, tex: 0.5 });
  const on = { clip: q, wob: 0.3 };
  P.fill(at([[428, 640], [440, 320], [470, 380], [466, 470], [486, 560], [520, 690]]), { ...on, col: m > 0 ? RED.lit : RED.dark, tex: 0.45 });
  P.fill(at([[700, 690], [640, 540], [566, 452], [500, 392], [530, 480], [560, 560], [580, 700]]), { ...on, col: RED.dark, tex: 0.4 });
  P.fill(at([[700, 690], [650, 590], [590, 520], [610, 600], [616, 700]]), { ...on, col: RED.deep });
  lines(P, [at([[470, 660], [458, 560], [470, 470]]), at([[548, 670], [520, 570], [486, 500], [446, 420]]), at([[610, 650], [590, 580], [548, 530]])], 9, INK, on);
  P.line(at([[440, 322], [506, 396], [566, 456], [624, 544], [666, 656]]).map(([x, y]) => [x - m * 17, y + 8]), [3, 9, 9, 7, 3], RED.hi, on);
  P.line(at([[444, 340], [506, 414], [562, 474], [610, 556], [644, 660]]).map(([x, y]) => [x - m * 24, y + 16]), 2.4, "#f0a878", on);
  for (let i = 0; i < 16; i++) { const p = lift(mix(452, 650, i / 16), mix(370, 650, i / 16)); P.line([[p[0] - X(30) + X(0), p[1] + 22], [p[0] - X(22) + X(0), p[1] + 31]], [2.6, 2.6], "#f0a878", on); }
  hatch(P, q, lift(540, 560), m > 0 ? 0.9 : 2.2, 80, 12, 13, "#1a040c", 3, 5);
  P.line(at([[446, 612], [420, 500], [424, 396], [440, 318]]), [3, 8, 8, 2], m > 0 ? HOT : RIM, on);
}
export function collar(F, t) {
  const n = Math.floor((t - 1.25) * 12 + 1e-3), u = [0.45, 1.18, 0.95, 1][clamp(n, 0, 3)];
  const cam = { x: 712, y: 446, zoom: 2.02 + 0.14 * ramp(1.25, 1.5, t), roll: 0.045, sy: n === 1 ? -12 : 0 };
  F.begin();
  cels(F, (P) => glare(P, t, [640, 420], 1.4), { zoom: 1 });
  cels(F, (P) => bust(P, { hand: false, t: twos(t), wind: 0.5, lid: 0.8, brow: 0.8 }), cam);
  cels(F, (P) => {
    // set a touch outward so the mouth stands clear between them
    for (const m of [1, -1]) P.with((x, y) => [x + m * 62, y + 4, 1], () => leaf(P, m, u));
    if (n === 1) for (let i = 0; i < 18; i++) { const x = 440 + 560 * hash(i + 3), y = 420 + 200 * hash(i + 8); P.line([[x, y + 90 + 150 * hash(i)], [x, y]], [0, 4 + 5 * hash(i + 1), 0], i % 3 ? "#fff1f0" : RED.hi, { a1: 0.85, wob: 0 }); }
    motes(P, t, 34, "#ffb27a", 51, [380, 220, 1040, 600]);
  }, cam);
  return { ...GRADE, vig: 0.6, fringe: n === 1 ? 0.009 : 0.003 };
}

// ---- 1.50 the white mane whips across the lens and clears ----------------------------------------------------------------------------
// a sheaf of the mane near the lens: one mass, many points both ways, strands flowing through it
function sheaf(P, x0, x1, y, h, seed) {
  const flow = (x, v) => y + v * h + 74 * Math.sin((x - x0) / 330 + seed) + (x - x0) * 0.05 * Math.sin(seed * 3);
  const edge = (x, dir, n) => Array.from({ length: n * 2 + 1 }, (_, i) => {
    const v = -0.5 + i / (n * 2), tip = i % 2, out = tip ? 130 + 300 * hash(seed + i + dir * 40) : -40 + 60 * hash(seed + i), xx = x + dir * out * (1 - 0.5 * Math.abs(v));
    return [xx, flow(xx, v * (tip ? 1.12 : 0.82)), tip];
  });
  const lead = edge(x0, -1, 6), trail = edge(x1, 1, 5), span = (v) => Array.from({ length: 9 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 8; return [x, flow(x, v)]; });
  const q = [...span(-0.5).slice(1, -1), ...trail, ...span(0.5).slice(1, -1).reverse(), ...[...lead].reverse()];
  heavy(P, q, 17);
  P.fill(q, { col: BONE.lit, ink: INK, inkW: 3.4, tex: 0.25 });
  const on = { clip: q, wob: 0.6 }, run = (v, k, u0, u1) => Array.from({ length: 10 }, (_, i) => { const x = x0 - 300 + (x1 - x0 + 600) * mix(u0, u1, i / 9); return [x, flow(x, v + 0.09 * Math.sin(i * 0.7 + k))]; });
  P.fill([...run(0.12, 1, 0, 1), ...run(0.9, 2, 0, 1).reverse()], { ...on, col: BONE.dark });
  P.fill([...run(0.32, 3, 0, 1), ...run(0.9, 4, 0, 1).reverse()], { ...on, col: BONE.deep });
  P.fill([...run(-0.34, 5, 0.1, 0.9), ...run(-0.2, 6, 0.1, 0.9).reverse()], { ...on, col: BONE.hi });
  for (let i = 0; i < 46; i++) {
    const v = hash(seed + i * 3) - 0.5, u = hash(seed + i) * 0.7, len = 0.2 + 0.45 * hash(i + 7);
    P.line(run(v, i, u, u + len), [0, 2.2 + 5 * hash(i + 2) ** 3, 0], v > 0.2 ? (i % 2 ? INK : BONE.mid) : [BONE.mid, BONE.dark, INK, BONE.hi][i % 4], on);
  }
  P.line(span(-0.44), [0, 11, 0], RIM, on);
  P.line(span(0.44), [0, 9, 0], HOT, on);
  // loose hairs off the mass
  for (let i = 0; i < 18; i++) { const v = (hash(seed + i + 70) - 0.5) * 1.6, u = hash(seed + i + 80); P.line(run(v, i + 3, u, u + 0.3), [0, 2.6, 0], i % 2 ? BONE.hi : BONE.mid, { wob: 0.8 }); }
}
export function mane(F, t) {
  const n = Math.floor((t - 1.5) * 12 + 1e-3), go = [0.06, 0.42, 0.8, 1][clamp(n, 0, 3)];
  const cam = { x: 684, y: 372, zoom: 1.28 + 0.06 * ramp(1.5, 1.8, t), roll: -0.02 };
  F.begin();
  cels(F, (P) => glare(P, t, [640, 300], 0.15, ["#2a0d2e", "#070413"]), { zoom: 1 });
  cels(F, (P) => bust(P, { hand: false, t: twos(t), wind: 0.8 - 0.4 * ramp(1.6, 1.8, t), lid: 0.85, brow: 0.7, look: [0.2, -0.5] }), cam);
  cels(F, (P) => {
    // it leaves to the left, the lower sheaf last
    const d = go * 2300;
    sheaf(P, 260 - d, 1180 - d * 1.06, 100, 180, 1);
    sheaf(P, 620 - d * 0.92, 1560 - d * 0.95, 390, 230, 4);
    sheaf(P, 330 - d * 0.82, 1100 - d * 0.82, 660, 170, 9);
    for (let i = 0; i < 26; i++) { const y = 720 * hash(i + 4), x = (((hash(i) * 1600 - (t - 1.5) * 5200) % 1600) + 1600) % 1600 - 160; P.line([[x, y], [x + 120 + 240 * hash(i + 2), y - 14]], [2, 5 * hash(i + 6), 0], "#fffdf4", { a1: (1 - ramp(1.6, 1.8, t)) * 0.9, wob: 0 }); }
  }, { x: 640, y: 360, zoom: 1 });
  return { ...GRADE, vig: 0.55 };
}

// ---- 2.67 two wrapped heels ploughing toward us ------------------------------------------------------------------------------------------
// a leg from behind, sole in the stone: shin wrapped, the cord of the heel, the pad, the trouser's torn mouth
function heel(P, x, y, m) {
  const top = [x + m * 150, -40], ankle = [x + m * 8, y - 128];
  const pad = [[x - 104, y - 40], [x - 86, y - 118], [x - 56, y - 168], [x + 56, y - 168], [x + 88, y - 118], [x + 108, y - 40], [x + 92, y + 22], [x + 30, y + 46, 1], [x - 36, y + 46, 1], [x - 96, y + 20]];
  A.wraps(P, [top[0] - m * 40, 90], ankle, 100, 58, 8, m > 0 ? 3 : 9);
  heavy(P, pad);
  P.fill(pad, { col: CLOTH.base, ink: INK, inkW: 4, tex: 0.45 });
  const on = { clip: pad, wob: 0.3 };
  P.fill([[x - m * 140, y - 200], [x - m * 30, y - 190], [x - m * 56, y - 80], [x - m * 40, y + 60], [x - m * 140, y + 60]], { ...on, col: CLOTH.dark });
  P.fill([[x + m * 34, y - 180], [x + m * 82, y - 120], [x + m * 96, y - 40], [x + m * 56, y - 70]], { ...on, col: CLOTH.hi, a1: 0.9 });
  P.fill([[x - 130, y - 6], [x - 40, y + 8], [x + 40, y + 8], [x + 130, y - 6], [x + 130, y + 80], [x - 130, y + 80]], { ...on, col: "#150c22" });
  lines(P, [[[x - 110, y - 118], [x, y - 84], [x + 110, y - 126]], [[x - 120, y - 66], [x, y - 34], [x + 120, y - 74]], [[x - 120, y - 16], [x, y + 6], [x + 120, y - 22]]], 7, INK, on);
  lines(P, [[[x - 110, y - 108], [x, y - 74], [x + 110, y - 116]], [[x - 120, y - 56], [x, y - 24], [x + 120, y - 64]]], 4, CLOTH.hi, on);
  // the cord up the back
  lines(P, [[[x - 20, y - 250], [x - 14, y - 170], [x - 34, y - 104]], [[x + 20, y - 250], [x + 14, y - 170], [x + 34, y - 104]]], 8, INK);
  hatch(P, pad, [x - m * 60, y - 60], 1.1, 46, 11, 13, "#2c1c3a", 3, x);
  grain(P, pad, [x - 100, y - 160, x + 100, y + 20], 60, x, 0.4);
  const O = A.sleeve(P, [[x + m * 230, -300], [x + m * 160, -60], [x + m * 100, 180]], [280, 236, 206], A.PANT, { rim: false });
  A.rim(P, m > 0 ? O.R : O.L, 8, 0.9);
  const rag = Array.from({ length: 9 }, (_, i) => [x + m * 100 - 112 + i * 28 + 16 * (hash(i + x + 3) - 0.5), 180 + (i % 2 ? 30 + 56 * hash(i + m) : 4 + 22 * hash(i + x)), 1]);
  P.fill([[x + m * 100 - 108, 140], ...rag, [x + m * 100 + 116, 140]], { col: A.PANT.base, ink: INK, inkW: 4, tex: 0.35 });
  P.line(rag.map(([u, v]) => [u, v - 12, 1]), [2, 5, 2], A.PANT.lit);
  P.line([[x + m * 108, y - 40], [x + m * 90, y - 118], [x + m * 56, y - 166]], [0, 10, 0], m > 0 ? HOT : RIM, on);
}
export function heels(F, t) {
  const a = t - 2.67, n = Math.floor(a * 12 + 1e-3), slow = outCubic(ramp(2.67, 2.92, t));
  const stopped = t >= 2.84, rattle = stopped ? 0 : (hash(n + 3) - 0.5) * 16, jolt = stopped && t < 2.875 ? 20 : 0, cam = { x: 640, y: 376, zoom: 1.08 + 0.04 * slow, roll: -0.11, sx: rattle, sy: rattle * 0.5 + jolt };
  const [, z] = onFloor(640, 620, 170, 780), half = (270 * z) / 600;
  F.begin();
  floorAir(F, t, { horizon: 170, high: 780, x: 0, z, trench: half, heat: 1, cam });
  cels(F, (P) => {
    // dust standing back along both furrows
    for (const m of [-1, 1]) for (let j = 1; j >= 0; j--) dustPuff(P, 640 + m * (500 - 60 * j), 570 - 120 * j, 170 - 40 * j, clamp(0.2 + 0.14 * j + a * 1.4), j * 7 + m + 5);
  }, cam);
  cels(F, (P) => {
    for (const m of [-1, 1]) {
      // the near leg larger and lower; both sliding toward us, the shins laid back behind the heels
      const s = (m < 0 ? 1.1 : 0.82) * (0.82 + 0.18 * slow), x = 640 + m * 250 + m * 30 * slow, y = (m < 0 ? 560 : 490) + 40 * slow;
      P.fill(oval(x, y + 44 * s, 200 * s, 46 * s), { col: "#030108", a1: 0.9, soft: 16, wob: 0 });
      P.with((px, py) => [x + (px - x) * s - 0.52 * Math.max(0, y - 60 - py) * s, y + (py - y) * s, s], () => heel(P, x, y, m));
      // the stone the heel is shoving ahead of it, heaped and tumbling
      for (let i = 0; i < 16; i++) {
        const u = hash(i + m * 7 + 20) * 2 - 1, up = hash(i + m + 40), r = 16 + 40 * hash(i + m * 3) ** 2;
        const px = x + u * (130 + 60 * slow) * s, py = y + 70 * s + 60 * (1 - u * u) - up * 62 * (1 - Math.abs(u)) + 6 * hash(i + n);
        facet(P, oval(px, py, r * 1.35, r * 0.85, 5 + (i % 2), i * 1.7 + u).map(([a, b]) => [a, b, 1]), { seed: i + 9 * m, ink: 5, tones: STONES });
      }
      lines(P, [-1, 1].flatMap((s) => [0, 1, 2].map((j) => [[x + s * (130 + 30 * j), y + 30 - 26 * j], [x + s * (230 + 90 * j + 70 * slow), y - 20 - 70 * j]])), 9, "#d8ccff", { a1: 0.8 * (1 - slow * 0.5) });
    }
    // thrown at the lens
    for (let i = 0; i < 26; i++) {
      const m = i % 2 ? 1 : -1, v = 0.6 + hash(i + 2), g = 0.25 + a * 3.4 * v, x = 640 + m * (300 + 330 * g * (0.5 + hash(i + 4))), y = 610 - (330 * hash(i + 6) - 90) * g + 160 * g * g, r = (9 + 40 * hash(i + 8) ** 2) * (0.7 + g * 0.7);
      P.line([[x - m * r * 4, y + r], [x, y]], [0, r * 0.6], "#cbbcff", { a1: 0.45 * (1 - slow * 0.6), wob: 0 });
      facet(P, oval(x, y, r * 1.2, r * 0.8, 6, i + n), { seed: i, ink: clamp(r * 0.14, 2.4, 8), tones: STONES });
    }
  }, cam);
  cels(F, (P) => { motes(P, t, 46, "#ffb27a", 71); nearRocks(P, [[20, 730, 130, 73], [1270, 740, 150, 75]], HOT); }, cam);
  embers(F, t, 0.45);
  return { ...GRADE, vig: 0.66, fringe: 0.007 };
}

// ---- 2.92 a knee slams on the stone ------------------------------------------------------------------------------------------------------
// the knee close: the trousers a value up, so they stand off the night floor
const PANT = { base: "#2c2154", lit: "#4e3f8a", dark: "#180f30", deep: "#090515" };
const THIGH = [[10, -230], [330, -230], [450, 40], [600, 230], [742, 352], [806, 442], [826, 524, 1], [792, 600], [716, 652], [606, 668], [510, 640], [458, 582, 1], [430, 500], [300, 360], [160, 200], [40, 20]];
function thigh(P, hit) {
  A.wraps(P, [650, 548], [1330, 372], 122, 80, 7, 21);
  hatch(P, null, [940, 520], 1.3, 40, 16, 17, "#2c1c3a", 3, 4);
  heavy(P, THIGH, 22);
  P.fill(THIGH, { col: PANT.base, ink: INK, inkW: 4, tex: 0.45 });
  const on = { clip: THIGH, wob: 0.5 };
  // the upper plane to the key, the underside in shadow, its core
  P.fill([[300, -240], [460, 40], [610, 228], [752, 352], [830, 470], [760, 470], [690, 390], [640, 410], [560, 300], [480, 260], [400, 90], [330, 40], [250, -240]], { ...on, col: PANT.lit, tex: 0.4 });
  P.fill([[10, -20], [160, 120], [250, 300], [380, 380], [420, 480], [500, 520], [560, 620], [690, 610], [640, 690], [420, 690], [0, 100]], { ...on, col: PANT.dark });
  P.fill([[120, 200], [300, 380], [420, 500], [460, 590], [520, 650], [380, 620], [200, 300]], { ...on, col: PANT.deep });
  // the cloth drawn tight over the cap, bunched behind it
  for (const [q, w] of [[[[430, 330], [560, 396], [680, 420], [790, 470]], 13], [[[380, 420], [500, 480], [580, 540], [612, 612]], 15], [[[250, 200], [370, 300], [520, 330], [640, 320]], 11], [[[600, 470], [690, 500], [760, 560]], 10], [[[120, 60], [260, 100], [360, 200]], 10], [[[470, 590], [520, 556], [548, 500]], 9], [[[330, -20], [360, 110], [470, 200]], 9]]) {
    P.line(q.map(([x, y]) => [x, y - 17]), [0, w * 0.9, 0], PANT.lit, on);
    P.line(q, [0, w, w * 0.5, 0], INK, on);
  }
  hatch(P, THIGH, [260, 300], -0.9, 110, 18, 17, PANT.deep, 3.6, 9);
  hatch(P, THIGH, [500, 590], -0.5, 70, 14, 16, PANT.deep, 3.6, 19);
  grain(P, THIGH, [100, -100, 800, 640], 150, 33, 0.35);
  // worn through on the cap
  const hole = [[690, 520, 1], [730, 500], [748, 528, 1], [794, 520, 1], [784, 562], [808, 590, 1], [756, 590], [748, 628, 1], [712, 600], [668, 618, 1], [686, 576], [654, 556, 1]];
  P.fill(hole, { col: "#c28a76", ink: INK, inkW: 7 });
  const h = { clip: hole };
  P.fill([[640, 480], [820, 480], [820, 526], [720, 536], [650, 560]], { ...h, col: "#7c4a5e" });
  P.fill([[700, 556], [750, 540], [782, 552], [730, 576]], { ...h, col: "#eab79a" });
  lines(P, [[[716, 544], [740, 566], [748, 584]], [[762, 540], [772, 572]], [[690, 576], [722, 590]]], 5, "#5a1220", h);
  lines(P, [[[690, 520], [650, 500]], [[794, 520], [828, 500]], [[668, 618], [640, 640]], [[748, 628], [750, 660]]], 7, INK, on);
  P.line([[470, 60], [606, 232], [746, 354], [810, 444], [828, 522]], [3, 13, 15, 14, 8], RIM, on);
  P.line([[520, 646], [610, 664], [718, 648], [790, 600], [826, 530]], [2, 9, 11, 9, 3], hit ? HOT : PANT.lit, on);
  P.line([[30, 0], [160, 196], [302, 358], [428, 498], [460, 580]], [2, 8, 9, 8, 3], HOT, on);
}
export function knee(F, t) {
  const a = t - 2.92, n = Math.floor(a * 12 + 1e-3), drop = [-190, -64, 16, -6][clamp(n, 0, 3)], hit = n >= 2;
  const cam = { x: 640, y: 420, zoom: 1.02 + 0.07 * ramp(2.92, 3.25, t), roll: -0.035, sy: n === 2 ? 20 : n === 3 ? -7 : 0 };
  const K = [610, 556], f = onFloor(K[0], 640, 140, 840);
  F.begin();
  floorAir(F, t, { horizon: 140, high: 840, x: f[0], z: f[1], reach: hit ? [2.1, 3.2, 3.6][Math.min(2, n - 2)] : 0, cam });
  cels(F, (P) => {
    P.fill(oval(K[0] + 20, 668, hit ? 330 : 230, 50), { col: "#03010a", a1: hit ? 0.94 : 0.6, soft: 24, wob: 0 });
    if (hit) for (let i = 0; i < 9; i++) {
      const an = -0.25 + (i / 8) * 3.64, len = (260 + 280 * hash(i + 2)) * (n === 2 ? 0.7 : 1), q = zig([K[0] + Math.cos(an) * 90, 652 + Math.sin(an) * 20], [K[0] + Math.cos(an) * len, 652 + Math.sin(an) * len * 0.26], 7, 15, i + 50);
      P.line(q.map(([x, y]) => [x, y + 7]), [9, 6, 3, 0], "#8d7cc8");
      P.line(q, [17, 10, 5, 0], "#04020c");
    }
    if (hit) for (const m of [-1, 1]) { dustPuff(P, K[0] + m * 270, 660, 170, clamp((a - 0.17) * 2.4 + 0.12), 3 + m); dustPuff(P, K[0] + m * 430, 640, 110, clamp((a - 0.17) * 2.4 + 0.2), 13 + m); }
  }, cam);
  cels(F, (P) => {
    const squash = n === 2 ? 1.08 : 1, at = (x, y) => [K[0] + (x - K[0]) * squash, K[1] + drop + (y - K[1]) / squash, 1];
    P.with(at, () => {
      thigh(P, hit);
      // the sash ends and the torn coat hem, still falling when the knee has stopped
      const fly = hit ? Math.max(0, 1 - (n - 2) * 0.34) : 1.3;
      for (const [x0, y0, x1, y1, w] of [[150, -30, 90 - 60 * fly, 420 - 230 * fly, 96], [260, -40, 330 - 30 * fly, 300 - 200 * fly, 62]]) {
        const s = [[x0 - w * 0.5, y0], [x0 + w * 0.5, y0], [(x0 + x1) / 2 + w * 0.7, (y0 + y1) / 2], [x1 + w * 0.4, y1, 1], [x1, y1 - 30, 1], [x1 - w * 0.4, y1 + 10, 1], [(x0 + x1) / 2 - w * 0.4, (y0 + y1) / 2 + 20]];
        heavy(P, s, 14);
        P.fill(s, { col: RED.base, ink: INK, inkW: 3.4, tex: 0.45 });
        P.fill([[x0 - w, y0], [x0 - w * 0.1, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1 - w, y1 + 30]], { clip: s, col: RED.dark });
        P.line([[x0 + w * 0.3, y0], [(x0 + x1) / 2 + w * 0.45, (y0 + y1) / 2], [x1 + w * 0.2, y1]], [2, 8, 2], RED.hi, { clip: s });
      }
    });
    if (n < 2) for (let i = 0; i < 16; i++) { const x = 300 + 560 * hash(i + 1); P.line([[x - 90, -40 + drop], [x, 330 + 160 * hash(i) + drop]], [0, 5 + 11 * hash(i + 2), 0], i % 3 ? "#d8d0ff" : HOT, { a1: 0.6, wob: 0 }); }
  }, cam);
  cels(F, (P) => {
    if (hit) {
      // slabs jumping off the floor
      for (let i = 0; i < 20; i++) {
        const m = i % 2 ? 1 : -1, g = (a - 0.14) * (2.4 + 2 * hash(i)), x = K[0] + m * (170 + 420 * hash(i + 3) * (0.4 + g)), y = 660 - (420 * hash(i + 5) + 60) * g + 420 * g * g, r = 9 + 34 * hash(i + 7) ** 2;
        facet(P, oval(x, y, r * 1.35, r * 0.7, 5, i + g * 5), { seed: i, ink: clamp(r * 0.14, 2.4, 7), tones: STONES });
      }
      if (n === 2) for (let i = 0; i < 20; i++) { const an = -3.14 + (i / 19) * 3.14; P.line([[K[0] + Math.cos(an) * 340, 660 + Math.sin(an) * 150], [K[0] + Math.cos(an) * (520 + 190 * hash(i)), 660 + Math.sin(an) * (270 + 90 * hash(i))]], [0, 6 + 14 * hash(i + 4), 0], "#f4f0ff", { wob: 0 }); }
    }
    motes(P, t, 40, "#c8b8ff", 81);
    nearRocks(P, [[10, 750, 130, 83], [1260, 750, 120, 85]]);
  }, cam);
  return { ...GRADE, vig: 0.62, fringe: n === 2 ? 0.01 : 0.004, flash: n === 2 && a * 24 % 2 < 1 ? 0.08 : 0 };
}

// ---- 16.60 the way back -----------------------------------------------------------------------------------------------------------------
// the plate, its own pup kept; uA.x covers its eyes from above with the fur of its brow
const HOME = glsl`
uniform sampler2D uTex;
vec3 pick(vec2 p) { vec2 uv = p / vec2(1280, 720); uv.y = 1. - uv.y; return texture(uTex, uv).rgb; }
void main() {
  vec2 p = sheet(); vec3 col = pick(p);
  for (int i = 0; i < 2; i++) {
    vec2 e = i == 0 ? vec2(616., 594.) : vec2(665., 596.), d = (p - e) / vec2(13., 11.);
    float w = smoothstep(1.15, .85, length(d)) * smoothstep(-.1, .1, mix(-1.3, 1.3, uA.x) - d.y);
    col = mix(col, pick(vec2(e.x + (p.x - e.x) * .5 + (i == 0 ? 8. : -8.), e.y - 17. + (p.y - e.y) * .3)), w);
  }
  o = vec4(col, 1);
}`;
export const load = (F) => F.shader("SFH_HOME", HOME);
// the night he leaves in: deep blue with cloud bands and a few stars
function night(P, t) {
  P.fill(FULL, { col: "#171245", col2: "#05030f", grad: [640, 720, 640, 0], wob: 0 });
  for (let i = 0; i < 90; i++) P.fill(oval(1280 * hash(i), 520 * hash(i + 90), 1 + 2 * hash(i + 4) ** 3, 1 + 2 * hash(i + 4) ** 3, 6), { col: "#cfd4ff", a1: 0.35 + 0.6 * hash(i + 7), wob: 0 });
  for (let i = 0; i < 7; i++) { const x = ((hash(i + 2) * 1700 + t * 26) % 1700) - 200, y = 430 + i * 44; P.fill([[x - 420, y], [x - 120, y - 34 - 30 * hash(i)], [x + 90, y - 12], [x + 260, y - 30], [x + 460, y + 6], [x + 120, y + 26], [x - 200, y + 18]], { col: i % 2 ? "#221a5c" : "#2d2472", soft: 3, wob: 2 }); }
}
// what blows off him, left to right across the lens: hairs of the mane in locks, torn scraps of the collar; g 0 none, 1 the frame full
function flecks(P, t, g, n = 160) {
  if (g <= 0) return;
  for (let i = 0; i < n; i++) {
    if (hash(i + 0.5) > g) continue;
    const z = hash(i + 11), v = 500 + 1500 * z, x = (((hash(i) * 1700 + t * v) % 1700) + 1700) % 1700 - 200, y = 760 * hash(i + 5) - 20 - 60 * Math.sin(t * 3 + i), l = (30 + 150 * z * z) * (0.6 + g);
    const tilt = -0.22 + 0.5 * (hash(i + 8) - 0.5), c = Math.cos(tilt), s = Math.sin(tilt), at = (u, k) => [x + u * l * c - k * l * s, y + u * l * s + k * l * c];
    if (hash(i + 21) < 0.22) {
      // a torn strip of the collar, twisting as it goes
      const edge = (side) => Array.from({ length: 6 }, (_, j) => { const u = -0.8 + j * 0.32, twist = Math.cos(u * 3.4 + t * 11 + i); return [...at(u, 0.13 * Math.sin(u * 2.6 + i + t * 6) + side * (0.035 + 0.085 * Math.abs(twist)) + 0.025 * (hash(i * 6 + j + side) - 0.5)), j === 0 || j === 5]; });
      const q = [...edge(-1), ...edge(1).reverse()];
      P.fill(q, { col: RED.base, ink: INK, inkW: clamp(l * 0.03, 2, 6), tex: 0.45, wob: 0.6, soft: z > 0.93 ? 6 : 0 });
      P.fill([...edge(1), ...edge(0.1).reverse()], { clip: q, col: RED.dark });
      P.line(edge(-0.6), [0, l * 0.028, 0], RED.hi, { clip: q });
      continue;
    }
    const bend = 0.34 * (hash(i + 3) - 0.5) + 0.08 * Math.sin(t * 9 + i);
    for (let j = 0; j < 4; j++) {
      const d = (j - 1.5) * 0.055, q = [at(-1 + 0.16 * j, d * 2.4), at(-0.2, d + bend), at(0.55 + 0.12 * hash(i + j), d * 0.3 + bend * 0.5), at(1, -bend * 0.2)];
      if (!j) P.line(q, [0, l * 0.13, l * 0.09, 0], INK);
      P.line(q, [0, l * (j % 2 ? 0.035 : 0.062), l * 0.04, 0], j === 3 ? BONE.dark : j % 2 ? BONE.hi : BONE.lit);
    }
  }
}
export function back(F, t) {
  F.begin();
  if (t < 17.25) {
    const shut = smooth(16.66, 17.0, twos(t)), go = smooth(16.86, 17.25, t), cam = { x: 580, y: 272, zoom: 3.2 - 0.16 * ramp(16.6, 17.25, t), roll: -0.02 };
    cels(F, (P) => night(P, t), { zoom: 1 });
    cels(F, (P) => closeUp(P, { lid: 0.7 * (1 - shut), brow: -0.35, t: twos(t), wind: 0.4 + go, drag: [go * 46, -go * 12], dim: 0 }), cam);
    cels(F, (P) => { flecks(P, t, go * go); motes(P, t, 40, "#ffd0b0", 91); }, { zoom: 1 });
    return { ...GRADE, bloom: 0.4, vig: 0.55, fade: 0 };
  }
  // the pup, where his face was; then the clean plate
  const u = smooth(17.8, 18.35, t), cam = { x: mix(640, 640, u), y: mix(592, 360, u), zoom: mix(2.3, 1, u) + 0.14 * ramp(17.25, 17.8, t) * (1 - u) };
  const lid = 1 - smooth(17.46, 17.62, twos(t));
  // one drawing of the plate while we are close, so the lids sit on its eyes; its own loop once we are out
  F.sky("SFH_HOME", { t, tex: F.plate(t < 18.35 ? 0 : t), a: [lid, 0, 0], ...cam });
  cels(F, (P) => {
    if (lid > 0.5) for (const [x, y] of [[616, 594], [665, 596]]) { P.line([[x - 9, y], [x, y + 5], [x + 9, y]], [0.8, 2.6, 0.8], "#1f4a34", { wob: 0.2 }); P.line([[x - 8, y + 1.6], [x - 11, y + 4]], [1.4, 0], "#1f4a34"); }
  }, cam);
  const g = 1 - smooth(17.25, 17.6, t);
  if (g > 0) cels(F, (P) => { P.fill(FULL, { col: "#171245", a1: g * g * 0.85, wob: 0 }); flecks(P, t, g, 140); }, { zoom: 1 });
  return { bloom: 0.45 * g, knee: mix(1.05, 0.92, g), vig: 0.45 * g, grain: 0.022 * g, fringe: 0.004 * g };
}
