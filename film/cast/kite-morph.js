// The change and the change back: the pup's plate outline and the warden's, as the same parts with matched points, so a drawing
// part way between them is a drawing and not a scaled cut-out. Also the flat mode that turns any drawing into its silhouette.
import { mix, rgb } from "../painter.js";
import { bentOutline, DROP, FULL, POSE, SINK } from "./kite.js";

const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => { const a = -1.5708 + (i / n) * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
// n points evenly along a closed outline, from its first point
function resample(q, n = 40) {
  const len = q.map((p, i) => Math.hypot(q[(i + 1) % q.length][0] - p[0], q[(i + 1) % q.length][1] - p[1])), all = len.reduce((a, b) => a + b, 0);
  let i = 0, past = 0;
  return Array.from({ length: n }, (_, j) => {
    const d = (j / n) * all;
    while (past + len[i] < d) past += len[i++];
    const u = (d - past) / (len[i] || 1), b = q[(i + 1) % q.length];
    return [mix(q[i][0], b[0], u), mix(q[i][1], b[1], u), 1];
  });
}

// the pup as the plates draw it, sheet coordinates
export const PUP_PARTS = {
  mane: oval(629, 566, 38),
  coat: oval(662, 581, 37, 31),
  armR: [[598, 578], [584, 576], [564, 588], [576, 597], [598, 597]],
  armL: [[668, 592], [690, 602], [714, 634], [692, 636], [664, 618]],
  rail: [[584, 582], [592, 582], [590, 590]],
  legR: [[678, 566], [707, 550], [700, 570], [690, 578]],
  legL: [[690, 576], [714, 582], [694, 588], [678, 584]],
  head: oval(629, 571, 47),
};
export const PUP_EYES = [[611, 566, 9], [650, 566, 9]];

// the warden's parts in full-figure coordinates (feet at y 1330), for a pose of POSE
function wardenParts(pose) {
  const p = POSE[pose], arm = ([s, e, w]) => { const d = [w[0] - e[0], w[1] - e[1]], l = Math.hypot(...d) || 1; return bentOutline(s, e, [w[0] + (d[0] / l) * 55, w[1] + (d[1] / l) * 55], [72, 58, 48]).map(([x, y]) => [x, y + DROP]); };
  const f = p.fist, c = Math.cos(f.ang), s = Math.sin(f.ang);
  const rail = [[-26, 100], [-20, -90], [-68, -150], [-66, -360], [-50, -396], [-38, -170], [0, -126], [38, -170], [50, -396], [66, -360], [68, -150], [20, -90], [26, 100]].map(([x, y]) => [f.x + (x * c - y * s) * f.k, f.y + DROP + (x * s + y * c) * f.k]);
  // the mane a step smaller than it ends: it goes on growing after the body has arrived
  const head = DROP + SINK * 1.25, mane = [[640, 70], [662, -40], [720, 60], [850, -55], [830, 75], [990, 40], [900, 130], [1120, 160], [930, 200], [1190, 340], [930, 320], [1050, 460], [860, 370], [800, 420], [480, 390], [440, 260], [430, 120], [520, 150], [500, 10], [590, 90]];
  return {
    mane: mane.map(([x, y]) => [640 + (x - 640) * 0.7, 200 + (y - 200) * 0.7 + head]),
    coat: [[640, 590], [770, 620], [880, 710], [930, 850], [950, 1030], [1100, 1140], [1350, 1076], [1180, 1214], [1340, 1284], [1110, 1314], [900, 1220], [760, 1180], [640, 1190], [520, 1180], [420, 1100], [370, 920], [400, 720], [520, 630]],
    armR: arm(p.r), armL: arm(p.l), rail,
    legR: [[500, 1060], [640, 1060], [640, 1200], [590, 1262], [580, 1330], [380, 1330], [420, 1230], [400, 1100]],
    legL: [[640, 1060], [780, 1060], [880, 1100], [860, 1230], [900, 1330], [700, 1330], [690, 1262], [640, 1200]],
    head: oval(640, 166 + head, 182, 172),
  };
}
const EYES = [[551, 140 + DROP + SINK * 1.25, 40], [729, 140 + DROP + SINK * 1.25, 40]];

// m 0: the pup; 1: the warden in `pose` with its feet at (x, y) and height h. Each part has its own timing.
// head, body and legs rise together so the drawing never comes apart; the arms, mane and rail follow
const WHEN = { head: [0, 0.85], legR: [0, 0.85], legL: [0, 0.85], armR: [0.12, 0.92], armL: [0.12, 0.92], mane: [0.3, 0.95], coat: [0, 0.85], rail: [0.55, 1] };
export function between(m, { pose = "raise", x = 640, y = 645, h = 548 } = {}) {
  const k = h / FULL, at = (px, py) => [x + (px - 640) * k, y + (py - 1330) * k], w = wardenParts(pose);
  const u = ([a, b]) => { const v = Math.min(1, Math.max(0, (m - a) / (b - a))); return v * v * (3 - 2 * v); };
  const parts = Object.entries(PUP_PARTS).map(([name, pup]) => {
    const a = resample(pup), b = resample(w[name].map((p) => at(...p))), e = u(WHEN[name]);
    // the mane bursts past its place and settles; the hem swings out as it unfurls
    const over = (name === "mane" || name === "coat") ? 1 + 0.16 * Math.sin(e * 3.1416) : 1;
    return { name, q: a.map((p, i) => [mix(p[0], b[i][0], e * over), mix(p[1], b[i][1], e * over), name === "mane" && e > 0.3 ? 1 : 0]) };
  });
  const eyes = PUP_EYES.map(([px, py, r], i) => { const [bx, by] = at(EYES[i][0], EYES[i][1]), e = u(WHEN.head); return [mix(px, bx, e), mix(py, by, e), mix(r, EYES[i][2] * k, e)]; });
  return { parts: parts.map((p) => p.q), eyes, named: Object.fromEntries(parts.map((p) => [p.name, p.q])) };
}

// going home is one closed contour, the same points in both: [warden at rest, full-figure units] to [the plates' pup, sheet]; 1: a sharp tip
const HOMING = [
  [640, 374, 645, 467], [773, 378, 668, 470], [940, 440, 688, 485], [843, 500, 697, 503], [1025, 563, 698, 520, 1], [860, 700, 696, 534], [930, 900, 700, 548],
  [1350, 1076, 701, 558, 1], [1100, 1150, 698, 569], [1340, 1284, 692, 577], [900, 1330, 696, 602, 1], [742, 1330, 689, 605], [720, 1160, 670, 583], [660, 1190, 650, 576],
  [600, 1190, 630, 564], [538, 1330, 620, 553], [380, 1330, 566, 562, 1], [360, 1050, 572, 556], [400, 720, 617, 543], [500, 507, 605, 518], [542, 402, 616, 483],
];
// m 1: the warden standing with its feet at (x, y) and height h; 0: the pup. The face rides along, so it is never a blank shape
export function homing(m, { x, y, h }) {
  const k = h / FULL, e = m * m * (3 - 2 * m);
  const to = (wx, wy, px, py) => [mix(px, x + (wx - 640) * k, e), mix(py, y + (wy - 1330) * k, e)];
  const r = mix(8.5, 40 * k, e);
  return {
    q: HOMING.map(([wx, wy, px, py, c]) => [...to(wx, wy, px, py), c ?? 0]),
    face: [oval(...to(551, 405, 630, 514), r, r * 1.05, 12), oval(...to(729, 405, 680, 519), r, r * 1.05, 12), oval(...to(640, 500, 655, 523), r * 1.7, r, 14)],
  };
}

// a drawn impact cel: what is pale becomes paper with an ink line, everything else ink with a paper line; glows are left out
const lum = (c) => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
export function cel(P, paper, ink, draw, w = 4, cut = 0.76) {
  const { fill, line } = P;
  P.fill = (pts, o = {}) => {
    const pale = lum(o.col ?? "#000000") > cut;
    if (o.add || o.soft || (o.a1 ?? 1) < 0.9 || (o.clip && !pale)) return;
    fill.call(P, pts, { step: o.step, z: o.z, clip: o.clip, col: pale ? paper : ink, ink: pale ? ink : paper, inkW: o.clip ? 0 : w, inkV: 0.3, wob: 0 });
  };
  P.line = (pts, width, c, o = {}) => { if (!o.add && !o.soft && !o.clip && (o.a1 ?? 1) >= 1) line.call(P, pts, width, lum(c) > 0.55 ? paper : ink, { step: o.step, z: o.z, wob: 0 }); };
  try { draw(); } finally { P.fill = fill; P.line = line; }
}

// draw with every fill and line flattened to one colour; glows and painted detail are left out
export function flat(P, col, a1, draw) {
  const { fill, line } = P;
  P.fill = (pts, o = {}) => { if (!o.clip && !o.add && !o.soft) fill.call(P, pts, { step: o.step, z: o.z, col, a1, wob: 0 }); };
  P.line = (pts, w, c, o = {}) => { if (!o.clip && !o.add && !o.soft && (o.a1 ?? 1) === 1) line.call(P, pts, w, col, { step: o.step, z: o.z, a1, wob: 0 }); };
  try { draw(); } finally { P.fill = fill; P.line = line; }
}
