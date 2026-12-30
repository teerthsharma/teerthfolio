// 6, the prop: the gun three-quarter on, its shell plates slide off one after another on four clacks, then the muzzle head on, charging.
// Light: red, and the only cold thing is the gun's core.
import { city, LOOK, rain, redKey, RED } from "./enforcer-seal-kit.js";
import { oval, TEAL } from "./enforcer-seal.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { burst, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix, mixc } from "../painter.js";

const CLACKS = [0.18, 0.42, 0.66, 0.9], HEAD_ON = 1.05;
export const HITS = [...CLACKS.map((t, i) => [t + 0.09, 8 + 4 * i, 0.08]), [HEAD_ON, 14, 0.1]];
const HOT = [2.2, 2.8, 2.7], SPILL = [1.5, 0.22, 0.24];

// the gun in the round: a runs along the barrel, u to the side the lens sees, v up. The muzzle points low and right, at us
const O = [528, 312, 0], EYE = 800, BIG = 1.62;
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sum = (...v) => v.reduce((a, b) => a.map((x, i) => x + b[i])), by = (v, k) => v.map((x) => x * k);
const D = unit([0.66, 0.32, -0.62]), U = unit(sum([0, -1, 0], by(D, D[1]))), S = ((n) => (n[2] < 0 ? n : by(n, -1)))(unit(cross(D, U)));
const at3 = (a, u, v) => sum(O, by(D, a * BIG), by(S, u * BIG), by(U, v * BIG));
const scr = ([x, y, z]) => { const f = EYE / Math.max(160, EYE + z); return [640 + (x - 640) * f, 360 + (y - 360) * f, f]; };
const pt = (p, k = 1) => [...scr(p).slice(0, 2), k];
const LIGHT = unit([-0.5, -0.75, -0.45]);
const FACES = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
const corners = ([a0, a1], [u0, u1], [v0, v1], map = at3) => [a0, a1].flatMap((a) => [u0, u1].flatMap((u) => [v0, v1].map((v) => map(a, u, v))));
// the faces of a solid the lens can see, shaded by how they meet the light
function solid(P, c, { lit = "#5a6b86", dark = "#0b0f19", ink = 5, soft = 0, a1 = 1, edge } = {}) {
  const mid = c.reduce((m, p) => sum(m, by(p, 1 / 8)), [0, 0, 0]);
  for (const f of FACES) {
    const q = f.map((i) => c[i]), centre = q.reduce((m, p) => sum(m, by(p, 0.25)), [0, 0, 0]);
    let n = unit(cross(sum(q[1], by(q[0], -1)), sum(q[3], by(q[0], -1))));
    if (dot(n, sum(centre, by(mid, -1))) < 0) n = by(n, -1);
    if (dot(n, sum(centre, [-640, -360, EYE])) >= 0) continue;
    const k = Math.max(0, dot(n, LIGHT)), tone = mixc(dark, lit, 0.15 + 0.85 * k), pts = q.map((p) => [...pt(p).slice(0, 2), 1]);
    P.fill(pts, { col: tone, col2: mixc(tone, dark, 0.55), grad: [pts[0][0], pts[0][1], pts[2][0], pts[2][1]], hard: 0.4, tex: soft ? 0 : 0.3, ink: INK, inkW: soft ? 0 : ink, soft, a1, wob: 0 });
    if (edge && !soft) P.line([pts[0], pts[1]], [3, 3], edge, { a1, wob: 0 });
  }
}
const ring3 = (a, u, v, r, n = 30) => { const c = at3(a, u, v); return Array.from({ length: n + 1 }, (_, i) => { const q = (i / n) * 6.2832; return pt(sum(c, by(S, r * BIG * Math.cos(q)), by(U, r * BIG * Math.sin(q)))); }); };

// the four shell plates. side: which face of the core it was; to: a near one ends up facing the lens, [screen x, y, larger, angle, long, wide]
const PLATES = [
  { side: [0, 1], out: 92, slide: 70, tip: 0.65 }, { side: [1, 0], out: 60, slide: 30, tip: 0.3, to: [222, 176, 2.1, -0.6, 640, 190] },
  { side: [-1, 0], out: 150, slide: 130, tip: 0.8 }, { side: [0, -1], out: 50, slide: 40, tip: 0.3, to: [1085, 610, 2.3, -0.42, 760, 250] },
];
const openAt = (i, t) => outBack(ramp(CLACKS[i] - 0.05, CLACKS[i] + 0.12, t));
const deep = ([sx, sy], f) => [640 + (sx - 640) / f, 360 + (sy - 360) / f, EYE / f - EYE];
function plate(i, t) {
  const { side: [su, sv], out, slide, tip, to } = PLATES[i], k = openAt(i, t), go = i === 3 ? inCubic(ramp(0.93, HEAD_ON + 0.01, t)) : 0;
  const A0 = 66, A1 = 292;
  // w: across the plate, h: its thickness. It slides forward, lifts off its side and tips out at the front
  const shut = (a, w, h) => { const lift = 33 + h + out * k + (a - A0) * tip * k * 0.55; return at3(a + slide * k, su * lift + sv * w, sv * lift - su * w); };
  let map = shut;
  // no plate stops: after its swing it drifts on and turns a few degrees until the cut; the upper left one leaves the picture
  const age = Math.max(0, t - CLACKS[i] - 0.08), gone = i === 1 ? ramp(0.5, 0.7, t) ** 1.4 : 0;
  if (to) {
    const [x0, y0, f, a0, long, wide] = to, x = x0 - 70 * age * (i === 1) - 760 * gone, y = y0 - 50 * age * (i === 1) - 480 * gone, ang = a0 - 0.09 * age, F = mix(f, 4, go), c = [mix(x, 640, go), mix(y, 390, go)], len = mix(long, 2200, go) / F, wid = mix(wide, 1500, go) / F;
    const open = (a, w, h) => { const u = ((a - A0) / (A1 - A0) - 0.5) * len, v = (w / 66) * wid, [X, Y, Z] = deep(c, F); return [X + u * Math.cos(ang) - v * Math.sin(ang), Y + u * Math.sin(ang) + v * Math.cos(ang), Z - h - u * 0.12]; };
    map = (a, w, h) => { const p = shut(a, w, h), q = open(a, w, h); return p.map((v, j) => mix(v, q[j], k)); };
  }
  else {
    const still = map, m0 = corners([A0, A1], [-33, 33], [-9, 9], still).reduce((m, p) => sum(m, by(p, 1 / 8)), [0, 0, 0]);
    const d = unit([m0[0] - O[0], m0[1] - O[1], 0]), turn = (i === 2 ? -0.13 : 0.13) * age, cs = Math.cos(turn), sn = Math.sin(turn);
    map = (a, w, h) => { const [px, py, pz] = still(a, w, h), u = px - m0[0], v = py - m0[1]; return [m0[0] + u * cs - v * sn + 150 * age * d[0], m0[1] + u * sn + v * cs + 150 * age * d[1], pz]; };
  }
  const c = corners([A0, A1], [-33, 33], [-9, 9], map), mid = c.reduce((m, p) => sum(m, by(p, 1 / 8)), [0, 0, 0]);
  return { i, k, gone, map, c, mid, A0, A1, near: !!to && k > 0.35, f: scr(mid)[2] };
}
function drawPlate(P, g, plain) {
  const { map, c, A0, A1, f, near } = g, soft = near ? (f - 1.4) * 13 : 0;
  solid(P, c, { lit: near ? "#35425e" : "#52627f", ink: 5 + 2 * f, soft, edge: "#d6fff8" });
  const q = (l) => l.map(([a, w]) => pt(map(a, w, 10)));
  if (near) {
    // out of focus: a soft lit edge and the ghosts of its slots
    P.line(q([[A0, -32], [(A0 + A1) / 2, -33], [A1, -32]]), [10, 26, 10], "#d6fff8", { a1: 0.85, soft: soft * 0.6, wob: 0 });
    for (let j = 0; j < 4; j++) { const a = A0 + 34 + 42 * j; P.line(q([[a, -16], [a + 22, 18]]), [9 * f, 9 * f], "#8ff6e6", { a1: 0.5, soft, wob: 0 }); }
    return;
  }
  for (let j = 0; j < 4 && !plain; j++) { const a = A0 + 34 + 42 * j; P.line(q([[a, -18], [a + 22, 18]]), [8 * f, 8 * f], "#05070c", { wob: 0 }); P.line(q([[a + 2, -15], [a + 20, 15]]), [3 * f, 3 * f], "#8ff6e6", { wob: 0 }); }
  P.line(q([[A0 + 8, 26], [A1 - 8, 26]]), [3 * f, 3 * f], "#c3d8ec", { a1: 0.8, wob: 0 });
  for (const [a, w] of [[A0 + 16, -20], [A1 - 16, -20], [A1 - 16, 20]]) { const [x, y] = pt(map(a, w, 10)); P.fill(oval(x, y, 5 * f), { col: "#b4c4d8", col2: "#1c2433", grad: [x - 4, y - 4, x + 4, y + 4], hard: 0.7, ink: INK, inkW: 2, wob: 0 }); }
}

// a dark jointed arm from the barrel to the plate that has left it
function hinge(P, g) {
  if (g.k <= 0.05 || (g.i === 1 && g.gone > 0.05)) return;
  const { side: [su, sv] } = PLATES[g.i], from = pt(at3(128 + 22 * g.i, su * 22, sv * 22)), to = pt(g.map(g.A0 + 46, 0, -8));
  const elbow = [mix(from[0], to[0], 0.55) - 22, mix(from[1], to[1], 0.55) + 14, 1], q = [[from[0], from[1], 1], elbow, [to[0], to[1], 1]];
  P.line(q, [30, 26, 22], INK, { wob: 0 });
  P.line(q, [17, 14, 11], "#2b3649", { wob: 0 });
  P.line(q.map(([x, y]) => [x - 3, y - 5, 1]), [3, 3, 3], "#8ff6e6", { a1: 0.8, wob: 0 });
  for (const [x, y] of q.slice(0, 2)) P.fill(oval(x, y, 12), { col: "#8ea2bd", col2: "#1c2433", grad: [x - 8, y - 8, x + 8, y + 8], hard: 0.7, ink: INK, inkW: 4, wob: 0 });
}

// the core: a cold rod ringed in dark, and the light standing between it and each plate that has left it
function core(P, cold, plates, open, t) {
  solid(cold, corners([50, 300], [-19, 19], [-19, 19]), { lit: "#d8fff8", dark: "#2fc8bc", ink: 4 });
  cold.line([pt(at3(60, 6, 8)), pt(at3(294, 6, 8))], [12, 16], [2, 2.8, 2.7], { soft: 5, wob: 0 });
  cold.line([pt(at3(60, 0, 0)), pt(at3(300, 0, 0))], [90, 120], [0.06, 0.55, 0.52], { add: 1, soft: 50, a1: 0.3 + 0.45 * open, wob: 0 });
  // the barrel's light jumps a step with each plate
  CLACKS.forEach((at) => {
    const a = t - at - 0.04; if (a >= 0) cold.line([pt(at3(70, 0, 0)), pt(at3(296, 0, 0))], [60, 80], [0.1, 0.8, 0.74], { add: 1, soft: 34, a1: 0.14 + 0.4 * Math.exp(-a * 14), wob: 0 });
  });
  for (let a = 84; a < 290; a += 44) solid(P, corners([a, a + 12], [-23, 23], [-23, 23]), { ink: 3 });
  for (const g of plates) {
    if (g.k <= 0.05) continue;
    const { side: [su, sv] } = PLATES[g.i], on = (a) => pt(at3(a, su * 22, sv * 22)), far = (a) => { const [x, y] = pt(g.map(a, 0, -9)), [x0, y0] = on(a); return [mix(x0, x, 0.32), mix(y0, y, 0.32)]; };
    cold.fill([on(70), on(286), far(g.A1 - 30), far(g.A0 + 30)], { col: [0.05, 0.8, 0.74], add: 1, a1: 0.22 * Math.min(1, g.k), soft: 26, wob: 0 });
    cold.line([on(74), on(180), on(284)], [8, 13, 8], [0.5, 2, 1.85], { add: 0.6, soft: 4, a1: Math.min(1, g.k), wob: 0 });
  }
}

// the flipper round the grip, its sleeve and cuff running off the lower left
function flipper(P) {
  const g = (a, v, dx = 0, dy = 0) => { const [x, y] = pt(at3(a, 32, v)); return [x + dx, y + dy]; };
  const sleeve = [g(-156, -176), g(-80, -228), [200, 900, 1], [-120, 900, 1], [-60, 640]];
  P.fill(sleeve, { col: "#232d44", col2: "#05070e", grad: [200, 560, 300, 760], hard: 0.55, tex: 0.25, ink: INK, inkW: 7 });
  P.line([sleeve[0], [sleeve[0][0] - 130, sleeve[0][1] + 120], sleeve[4]], [0, 10, 0], "#8ff6e6", { wob: 0 });
  P.fill([g(-168, -156), g(-140, -148), g(-62, -218), g(-76, -250)], { col: "#eef6f4", col2: "#566a80", grad: [...g(-160, -160), ...g(-80, -240)], hard: 0.6, ink: INK, inkW: 5 });
  const paw = [g(-160, -158), g(-140, -108), g(-104, -86), g(-40, -84), g(2, -96), g(6, -116), g(-44, -116), g(-4, -128), g(-4, -150), g(-52, -146), g(-18, -164), g(-24, -184), g(-66, -178), g(-50, -200), g(-72, -218)];
  P.fill(paw, { col: "#c3c7ce", col2: "#41465c", grad: [...g(-130, -100), ...g(-50, -200)], hard: 0.5, tex: 0.3, ink: INK, inkW: 6 });
  for (const [v0, v1] of [[-114, -120], [-146, -152], [-176, -184]]) P.line([g(-96, v0 + 10), g(-48, v0), g(-10, v1)], [0, 6, 0], INK);
  P.line([g(-160, -156), g(-138, -108), g(-102, -88), g(-44, -86)], [0, 7, 7, 0], "#e6fffa");
}

// shut: the same pistol closed to a slab with one slit (0..1) along it, and no hand (shot 3 draws its own)
export function body(P, cold, t, { shut = false, slit = 1 } = {}) {
  const plates = PLATES.map((_, i) => plate(i, shut ? -1 : t));
  const open = plates.reduce((v, g) => v + 0.25 * g.k, 0), front = scr(at3(150, 0, 0))[2];
  const behind = shut ? [] : plates.filter((g) => !g.near && g.f < front).sort((a, b) => a.f - b.f), ahead = shut ? [] : plates.filter((g) => g.near || g.f >= front).sort((a, b) => a.f - b.f);
  for (const g of behind) { hinge(P, g); drawPlate(P, g); }
  // trigger in its guard, then the grip
  const loop = [[-6, -46], [58, -58], [56, -118], [-20, -132], [-66, -122]].map(([a, v]) => pt(at3(a, 0, v)));
  P.line(loop, Array(5).fill(19), INK, { wob: 0 }); P.line(loop, Array(5).fill(9), "#8ea2bd", { wob: 0 });
  P.line([pt(at3(14, 0, -50)), pt(at3(6, 0, -76)), pt(at3(14, 0, -96))], [13, 9, 3], "#05070c", { wob: 0 });
  solid(P, corners([0, 1], [-24, 24], [0, 1], (i, u, j) => at3(j ? (i ? -126 : -190) : (i ? -28 : -96), u, j ? -226 : -44)), { lit: "#2f3b52", ink: 6 });
  // receiver and the rail along the top
  solid(P, corners([-128, 54], [-40, 40], [-52, 40]), { lit: "#5a6b88", ink: 7, edge: "#c3d8ec" });
  const wave = Array.from({ length: 9 }, (_, j) => pt(at3(-112 + 20 * j, 41, j % 2 ? 2 : -18)));
  P.line(wave, [0, ...Array(7).fill(6), 0], "#8ff6e6", { wob: 0 });
  if (!shut) core(P, cold, plates, open, t);
  else {
    solid(P, corners([66, 300], [-37, 37], [-37, 37]), { lit: "#35425c", ink: 6 });
    for (const g of [...plates].sort((a, b) => a.f - b.f)) drawPlate(P, g, true);
    const q = [pt(at3(78, 44, 0)), pt(at3(284, 44, 0))];
    if (slit > 0) { cold.line(q, [30 * slit, 36 * slit], [0.05, 0.7, 0.64], { add: 1, soft: 16, a1: 0.7, wob: 0 }); cold.line(q, [13 * slit, 15 * slit], [0.9, 2.4, 2.2], { wob: 0 }); }
  }
  solid(P, corners([-108, 66], [-13, 13], [40, 56]), { lit: "#8a9ab8", ink: 4 });
  // muzzle cap, a cold ring in it
  solid(P, corners([298, 330], [-30, 30], [-30, 30]), { lit: "#6a7d9c", ink: 6, edge: "#d6fff8" });
  cold.line(ring3(332, 0, 0, 18), Array(3).fill(6), [0.5, 1.9, 1.75], { wob: 0 });
  // the sight: the two linked rings, gold
  for (const u of shut ? [] : [-13, 13]) { const o = ring3(314, u, 56, 20); P.line(o, Array(3).fill(13), INK, { wob: 0 }); P.line(o, Array(3).fill(7), "#e9c878", { wob: 0 }); }
  for (const g of ahead) { hinge(P, g); drawPlate(P, g); }
  if (!shut) flipper(P);
  return { plates, open };
}

function unfold(F, t) {
  const push = inCubic(ramp(0.9, HEAD_ON, t)), in_ = smooth(0, HEAD_ON, t);
  const near = ramp(0.18, 1.0, t);
  const cam = { x: mix(628, 656, in_) + 30 * near + 70 * push, y: mix(356, 366, in_) + 18 * near + 60 * push, zoom: (1.0 + 0.5 * push) * (1 + 0.06 * near), roll: mix(-0.07, -0.01, in_) };
  city(F, t, { red: 1, win: [150, 140], cam: { zoom: 1.7 + 0.5 * push, x: 760 } });
  F.cels((P) => {
    P.fill(oval(1300, 360, 420, 500), { col: RED, add: 1, soft: 300, a1: 0.28, wob: 0 });
    for (let i = 0; i < 4; i++) P.fill(oval(1180 + 40 * i, 140 + 170 * i, 26 + 9 * i), { col: [0.9, 0.08, 0.1], add: 1, a1: 0.3, soft: 8, wob: 0 });
  });
  F.cels((P) => rain(redKey(P), t, 40, 0.25, { seed: 2 }), cam);
  F.cels((cold) => {
    const P = redKey(cold);
    const { plates, open } = body(P, cold, t);
    CLACKS.forEach((at, i) => {
      const a = t - at - 0.09;
      if (a < 0 || a > 0.3) return;
      const g = plates[i], [x, y] = pt(g.map(g.A0 + 20, 0, 10)), f = Math.exp(-a * 16);
      P.line([[x - 120 * f, y], [x, y], [x + 120 * f, y]], [0, 11 * f, 0], HOT, { wob: 0 });
      P.line([[x, y - 70 * f], [x, y], [x, y + 70 * f]], [0, 9 * f, 0], HOT, { wob: 0 });
      cold.fill(oval(x, y, 50 + 150 * a), { col: [0.3, 1.2, 1.1], add: 1, soft: 40, a1: 0.5 * f, wob: 0 });
      burst(P, a, x, y, 9, 380, i % 2 ? "#eafffb" : "#8ff6e6", i * 20 + 5);
    });
    const charge = smooth(0.72, HEAD_ON, t), [mx, my] = pt(at3(350, 0, 0));
    cold.fill(oval(mx, my, 20 + 50 * charge), { col: [0.6, 2, 1.8], add: 1, soft: 24 + 40 * charge, a1: 0.25 + 0.75 * charge, wob: 0 });
    for (let k = 0; k < 2; k++) { const r = ring3(352 + 40 * k, 0, 0, 58 + 22 * k + 10 * Math.sin(t * 9 + k), 40); for (let j = 0; j < 40; j += 8) P.line(r.slice(j, j + 6), [2, 4, 2], "#8ff6e6", { add: 0.4, a1: 0.3 + 0.5 * open, wob: 0 }); }
  }, cam);
  F.cels((P) => rain(redKey(P), t, 34, 0.45, { seed: 9 }));
  return { ...LOOK, bloom: 0.5, zoomBlur: push > 0.3 ? 0.05 * push : 0, zoomAt: [0.6, 0.65] };
}

const C = [640, 360];
const pol = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
// one aperture plate from angle a: a chamfered sector that laps the next
function petal(P, a, r0, r1, k) {
  const q = (list) => list.map(([da, r, c]) => [...pol(a + da, r), ...(c ? [1] : [])]), lit = Math.cos(a + 0.45), red = lit > 0.3;
  const body = q([[0, r0, 1], [0.34, r0 - 14], [0.66, r0, 1], [0.98, r0 + 70, 1], [0.9, r1 - 30, 1], [0.66, r1], [0.3, r1 + 10], [-0.02, r1 - 20, 1], [0.08, r0 + 110]]);
  P.fill(body, { col: red ? "#3a2534" : k % 2 ? "#3c4b63" : "#4a5b76", col2: "#090c15", grad: [...pol(a + 0.25, r0), ...pol(a + 0.6, r1)], hard: 0.45, tex: 0.35, ink: INK, inkW: 9 });
  P.line(q([[0.02, r0 + 4], [0.34, r0 - 10], [0.65, r0 + 4], [0.95, r0 + 70]]), [3, 8, 8, 2], [0.7, 2, 1.85], { wob: 0 });
  P.line(q([[0, r0 + 14], [0.08, r0 + 110], [-0.01, r1 - 24]]), [2, 4.6, 2], red ? SPILL : "#b9cfe4", { wob: 0 });
  P.fill(q([[0.2, r0 + 56, 1], [0.6, r0 + 60, 1], [0.66, r0 + 128, 1], [0.24, r0 + 140, 1]]), { col: "#141b29", col2: "#05070d", grad: [...pol(a + 0.4, r0 + 50), ...pol(a + 0.4, r0 + 140)], hard: 0.6, ink: INK, inkW: 4 });
  for (let j = 0; j < 3; j++) { const r = r0 + 76 + 20 * j; P.line(q([[0.28, r], [0.42, r + 2], [0.56, r]]), [3, 6, 3], TEAL, { a1: 0.9, wob: 0 }); }
  for (const [da, r] of [[0.14, r0 + 28], [0.8, r0 + 84], [0.3, r1 - 34]]) P.fill(oval(...pol(a + da, r), 9), { col: "#b4c4d8", col2: "#1c2433", grad: [...pol(a + da, r - 9), ...pol(a + da, r + 9)], hard: 0.7, ink: INK, inkW: 3, wob: 0 });
}
function muzzle(F, t) {
  const u = ramp(HEAD_ON, 1.6, t), wide = outBack(ramp(HEAD_ON, HEAD_ON + 0.18, t)), charge = smooth(HEAD_ON, 1.55, t);
  const cam = { x: 640, y: 360, zoom: 0.92 + 0.14 * outCubic(u) + 0.75 * inCubic(u), roll: -0.1 + 0.16 * u };
  city(F, t, { red: 1, win: [120, 110], cam: { zoom: 2.4, x: 700 } });
  F.cels((P) => {
    P.fill(oval(1340, 360, 460, 560), { col: RED, add: 1, soft: 320, a1: 0.34, wob: 0 });
    P.fill(oval(640, 360, 620, 560), { col: "#01040a", a1: 0.7, soft: 180, wob: 0 });
  });
  F.cels((cold) => {
    const P = redKey(cold);
    for (let k = 0; k < 7; k++) petal(P, k * 0.8976 - 0.5 + 0.55 * wide + 0.1 * u, mix(150, 232, wide), 500 + 24 * wide, k);
    P.fill(oval(...C, 226, 226, 48), { col: "#111725", col2: "#04060c", grad: [640, 150, 640, 570], hard: 0.5, ink: INK, inkW: 9 });
    for (let k = 0; k < 12; k++) {
      const a = k * 0.5236 - t * 2.6, q = [...pol(a, 172), 1], on = 0.35 + 0.65 * ramp(k, k + 1, charge * 13);
      P.fill([q, [...pol(a + 0.4, 172), 1], [...pol(a + 0.36, 216), 1], [...pol(a + 0.04, 216), 1]], { col: "#2c394e", col2: "#0a0e18", grad: [...pol(a, 172), ...pol(a, 216)], hard: 0.6, tex: 0.3, ink: INK, inkW: 5 });
      P.line([pol(a + 0.08, 194), pol(a + 0.2, 196), pol(a + 0.32, 194)], [9, 11, 9], [0.4, 1.9, 1.75], { a1: on, wob: 0 });
    }
    const lip = [...oval(...C, 158, 158, 48), oval(...C, 158, 158, 48)[0]];
    P.line(lip, [20, 20], INK, { wob: 0 }); P.line(lip, [9, 9], "#8ea6c2", { wob: 0 });
    P.fill(oval(...C, 148, 148, 48), { col: "#062a2e", col2: "#010408", grad: [640, 360, 640, 505], hard: 0.1, wob: 0 });
    for (let k = 0; k < 9; k++) { const a = k * 0.698 + t * 3.4; P.line([pol(a, 146), pol(a + 0.5, 104), pol(a + 1.15, 66), pol(a + 2, 34)], [16, 9, 4, 0], k % 2 ? "#1d7c7e" : "#0b343c", { wob: 0 }); }
    const r = 26 + 74 * charge, beat = Math.floor(t * 24);
    cold.fill(oval(...C, r * 2.6), { col: [0.15, 1.1, 1], add: 1, soft: r * 1.6, a1: 0.75, wob: 0 });
    for (let k = 0; k < 11; k++) {
      const a = hash(k + beat) * 6.2832, reach = 120 + 40 * hash(k + beat + 5) + 120 * charge * (k < 4 ? 1 : 0);
      const q = [0.25, 0.45, 0.62, 0.82, 1].map((v, j) => pol(a + 0.34 * (hash(k * 7 + j + beat) - 0.5), reach * v));
      cold.line(q, [9 * charge + 3, 5, 0], [1, 2.6, 2.4], { add: 0.3, wob: 0 });
    }
    cold.fill(oval(...C, r), { col: [1, 2.4, 2.2], soft: r * 0.3, wob: 0 });
    cold.fill(oval(...C, r * 0.55), { col: [3, 3.2, 3.2], soft: r * 0.14, wob: 0 });
    for (let k = 0; k < 60; k++) {
      const v = (hash(k) + t * 2.1) % 1, a = hash(k + 3) * 6.2832 + v * 1.6, d = mix(460, 70, v * v), s = 7 * (1 - v) + 1.5;
      P.line([pol(a - 0.09, d + 46), pol(a, d)], [0, s], v > 0.6 ? [1.6, 2.6, 2.5] : "#bfeff2", { a1: 0.9 * charge + 0.1, wob: 0 });
    }
  }, cam);
  F.cels((cold) => {
    const P = redKey(cold), w = 0.4 + 0.6 * charge;
    P.line([[-200, 360], [640, 360], [1480, 360]], [0, 16 * w, 0], [0.4, 1.6, 1.5], { add: 0.8, soft: 8, a1: 0.8, wob: 0 });
    P.line([[120, 360], [640, 360], [1160, 360]], [0, 4 * w, 0], HOT, { wob: 0 });
    rain(P, t, 40, 0.5, { seed: 21 });
  });
  const end = inCubic(ramp(1.45, 1.6, t));
  return { ...LOOK, bloom: 0.5 + 0.4 * charge, knee: 0.95, zoomBlur: 0.015 + 0.07 * end, flash: Math.max(0.28 * Math.exp(-(t - HEAD_ON) * 22), 0.5 * end), flashC: [1, 0.78, 0.76] };
}

export function shot6(F, t) { return t < HEAD_ON ? unfold(F, t) : muzzle(F, t); }
