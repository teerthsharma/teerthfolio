// Beacon braced in three-quarter, punching left to right: the bust's own head, yoke, lamp and mitts on a wide seal's stance,
// drawn for the punch close up and the wide shot after it. Sheet units are the bust's: soles at (640, 1536).
import { belt, clasp, collar, fist, limb, mantle, neck, punchArm, torso, lamp } from "./beacon-body.js";
import { HIDE, INK, NAVY, SUN, YEL, dots, head, inked, ring } from "./beacon-head.js";
import { flip } from "./seal-head.js";

const same = (p) => p;
const HEAD_K = 1.4, SHOULDER = [930, 540], FIST = [1580, 400], FIST_S = 1.45;
const big = (x, y) => [640 + (x - 640) * HEAD_K, 390 + (y - 390) * HEAD_K];
// the torso turned to face the blow: far side drawn in, near side and lamp brought round
const turned = (x, y) => [640 + (x - 640) * (x < 640 ? 0.9 : 1.04) + 56 * Math.min(1, Math.max(0, (900 - y) / 420)), y, 1];
const scaleOf = (h) => h / 1776;
function frame({ x, y, h, lean = 0 }) {
  const k = scaleOf(h), c = Math.cos(lean), s = Math.sin(lean);
  return {
    k,
    to: (px, py) => [x + ((px - 640) * c - (py - 1536) * s) * k, y + ((px - 640) * s + (py - 1536) * c) * k, k ** 0.75],
    from: ([sx, sy]) => { const u = (sx - x) / k, v = (sy - y) / k; return [640 + u * c + v * s, 1536 - u * s + v * c]; },
  };
}
// where the striking mitt is, on the sheet
export const lungeFist = (o) => frame(o).to(...FIST).slice(0, 2);

// two drawings of the cape in the wind of the blow, traded on twos
function capeOf(t) {
  const f = Math.floor(t * 6 + 1e-6) % 2, w = (i, a) => a * Math.sin(t * 9 + i * 1.9);
  return f
    ? [[820, 420], [420, 370], [100, 330], [-420, 190, 1], [-150, 470], [-520 + w(1, 40), 640, 1], [-120, 720], [-330 + w(2, 40), 1080, 1], [90, 1010], [190, 1330, 1], [460, 1060], [700, 940]]
    : [[820, 420], [430, 390], [60, 460], [-500, 440, 1], [-190, 660], [-430 + w(1, 40), 960, 1], [-60, 920], [-160 + w(2, 40), 1330, 1], [180, 1150], [380, 1410, 1], [500, 1090], [700, 940]];
}
const tube = (pts, widths) => {
  const side = (s) => pts.map(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - ((b[1] - a[1]) / L) * (widths[i] / 2) * s, y + ((b[0] - a[0]) / L) * (widths[i] / 2) * s];
  });
  return [...side(1), ...side(-1).reverse()];
};
// short legs braced wide: the far one stretched back, the near one bent under the blow
const REAR = tube([[440, 1150], [260, 1290], [110, 1400]], [340, 280, 220]), FORE = tube([[870, 1150], [1040, 1280], [1060, 1400]], [350, 290, 230]);
const TAIL = [[360, 1180], [160, 1300], [-20, 1330], [-110, 1240], [-190, 1220, 1], [-140, 1370], [-220, 1480, 1], [-70, 1490], [120, 1460], [360, 1380]];
const boot = (x) => [[x - 130, 1370, 1], [x + 110, 1370, 1], [x + 120, 1450], [x + 250, 1470], [x + 250, 1536, 1], [x - 160, 1536, 1], [x - 140, 1440]];
const SEAT = ring(650, 1040, 410, 300, 24);
// the far arm chambered, fist at the hip
const BACK_UPPER = tube([[350, 540], [40, 690]], [260, 190]), BACK_FORE = tube([[40, 690], [260, 850]], [200, 160]);
const HIP = { x: 350, y: 876, s: 1.1, ang: Math.PI / 2 };

function arms({ fist: at, shoulder = SHOULDER, s = FIST_S, elbow }) {
  if (elbow) return { x: at[0], y: at[1], s, a: Math.atan2(at[1] - elbow[1], at[0] - elbow[0]), shoulder, elbow };
  const [x, y] = at ?? FIST, a = Math.atan2(y - shoulder[1], x - shoulder[0]), L = Math.hypot(x - shoulder[0], y - shoulder[1]);
  return { x, y, s, a, shoulder, elbow: [shoulder[0] + Math.cos(a) * L * 0.45 - Math.sin(a) * 50, shoulder[1] + Math.sin(a) * L * 0.45 + Math.cos(a) * 50] };
}
// options: x, y, h (soles to hat crown), t, lean, expr, glow, rim, blow (hat and moustache thrown back), roll, fist and shoulder
// (in bust units, or fistAt in sheet px), s (fist scale), stretch (the smear)
export function lunge(P, o = {}) {
  const { t = 0, rim = SUN, glow = 1.4, stretch = 1, expr = "shout", blow = 0, roll = 0.04 } = o, F = frame(o), Q = inked(P, F.k);
  const opt = { ...o, fist: o.fistAt ? F.from(o.fistAt) : o.fist, elbow: o.elbowAt && F.from(o.elbowAt) };
  Q.with(F.to, () => {
    const A = arms(opt), ink = { ink: INK, inkW: 9, rim, rimW: 14 };
    const cape = capeOf(t);
    Q.fill(cape, { col: NAVY.base, col2: NAVY.dark, grad: [640, 400, 300, 1300], hard: 0.55, jag: 26, tex: 0.3, ...ink });
    for (const [a, b] of [[[500, 460], cape[3]], [[470, 540], cape[5]], [[470, 640], cape[7]]]) Q.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 60], [b[0] + 70, b[1]]], [0, 46, 0], NAVY.deep, { clip: cape });
    Q.fill(TAIL, { col: HIDE.base, shade: HIDE.shade, shadeW: 60, ...ink });
    for (const [q, b, side] of [[REAR, boot(90), -1], [FORE, boot(1070), 1]]) {
      Q.fill(q, { col: YEL.base, shade: YEL.shade, shadeW: 80, ...ink });
      Q.line([[640 + side * 200, 1040], [640 + side * 330, 1120], [640 + side * 420, 1100]], [0, 16, 0], INK, { clip: q });
      Q.fill(b, { col: NAVY.dark, shade: NAVY.deep, shadeW: 40, ...ink });
      Q.fill([[b[0][0], 1370, 1], [b[1][0], 1370, 1], [b[1][0] + 6, 1412, 1], [b[0][0] - 6, 1412, 1]], { col: YEL.shade, ink: INK, inkW: 6 });
    }
    Q.fill(SEAT, { col: YEL.base, shade: YEL.shade, shadeW: 110, ...ink });
    Q.line([[640, 1110], [650, 1230], [644, 1330]], [3, 14, 0], YEL.deep, { clip: SEAT });
    for (const q of [BACK_UPPER, BACK_FORE]) Q.fill(q, { col: YEL.shade, shade: YEL.deep, shadeW: 60, ...ink });
    Q.with(turned, () => { torso(Q, { rim }); belt(Q, { rim }); });
    fist(Q, { ...HIP, rim });
    Q.with(turned, () => { lamp(Q, { glow, t }); for (const m of [same, flip]) mantle(Q, { rim }, m); neck(Q, { rim }); collar(Q, { rim }); });
    const bob = 6 * Math.sin(t * 7);
    Q.with((x, y) => { const [a, b] = big(x, y); return [a + 56 - 50 * blow, b + bob + 40, HEAD_K ** 0.75]; }, () => head(Q, { t, expr, yaw: 0.42, roll: roll - 0.14 * blow, rim, glow, wind: 2.4 + 2 * blow, blow }));
    Q.with(turned, () => clasp(Q));
    // the near shoulder rides over everything it drives
    const [sx, sy] = A.shoulder;
    if (stretch <= 1) limb(Q, A.shoulder, A.elbow, [280, 240, 196], { rim });
    punchArm(Q, { sx: A.elbow[0], sy: A.elbow[1], x: A.x, y: A.y, s: A.s, stretch, t, rim, lines: stretch > 1 });
    // the mantle carried on over the near shoulder, its hem torn along the arm
    const on = (d, v) => [sx + Math.cos(A.a) * d - Math.sin(A.a) * v, sy + Math.sin(A.a) * d + Math.cos(A.a) * v];
    const cap = [on(-200, -70), on(-60, -148), on(20, -150), [...on(130, -196), 1], on(40, -118), [...on(30, -96), 1], on(-30, -100), [...on(-70, -40), 1], on(-120, -74), [...on(-160, -30), 1], on(-180, -60)];
    Q.fill(cap, { col: NAVY.base, shade: NAVY.dark, shadeW: 30, ...ink });
    Q.line([on(-190, -74), on(-50, -128), on(150, -108)], [0, 12, 0], NAVY.lit, { clip: cap });
    dots(Q, cap, { from: on(0, -130), to: on(0, -20), pitch: 18, r: 7, col: NAVY.deep });
    if (glow > 1) Q.fill(ring(690, 430, 170, 90), { col: [1, 0.66, 0.16], a1: 0.1, add: 1, soft: 70, wob: 0 });
  });
}
