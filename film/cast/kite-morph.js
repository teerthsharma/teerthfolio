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
function wardenParts(pose, tail) {
  const p = POSE[pose], arm = ([s, e, w]) => { const d = [w[0] - e[0], w[1] - e[1]], l = Math.hypot(...d) || 1; return bentOutline(s, e, [w[0] + (d[0] / l) * 55, w[1] + (d[1] / l) * 55], [72, 58, 48]).map(([x, y]) => [x, y + DROP]); };
  const f = p.fist, c = Math.cos(f.ang), s = Math.sin(f.ang);
  const rail = [[-26, 100], [-20, -90], [-68, -150], [-66, -360], [-50, -396], [-38, -170], [0, -126], [38, -170], [50, -396], [66, -360], [68, -150], [20, -90], [26, 100]].map(([x, y]) => [f.x + (x * c - y * s) * f.k, f.y + DROP + (x * s + y * c) * f.k]);
  // the mane a step smaller than it ends: it goes on growing after the body has arrived
  const head = DROP + SINK * 1.25, mane = [[640, 70], [662, -40], [720, 60], [850, -55], [830, 75], [990, 40], [900, 130], [1120, 160], [930, 200], [1190, 340], [930, 320], [1050, 460], [860, 370], [800, 420], [480, 390], [440, 260], [430, 120], [520, 150], [500, 10], [590, 90]];
  return {
    mane: mane.map(([x, y]) => [640 + (x - 640) * 0.7, 200 + (y - 200) * 0.7 + head]),
    coat: tail
      ? [[640, 590], [770, 620], [880, 710], [930, 850], [950, 1030], [1100, 1140], [1350, 1076], [1180, 1214], [1340, 1284], [1110, 1314], [900, 1220], [760, 1180], [640, 1190], [520, 1180], [420, 1100], [370, 920], [400, 720], [520, 630]]
      : [[640, 590], [770, 620], [880, 710], [930, 850], [920, 1000], [860, 1100], [760, 1170], [640, 1190], [520, 1170], [420, 1100], [360, 1000], [350, 880], [400, 720], [520, 630]],
    armR: arm(p.r), armL: arm(p.l), rail,
    legR: [[540, 1060], [640, 1060], [560, 1160], [524, 1240], [538, 1330], [380, 1330], [420, 1230], [460, 1150]],
    legL: [[640, 1060], [740, 1060], [820, 1150], [860, 1230], [900, 1330], [742, 1330], [756, 1240], [720, 1160]],
    head: oval(640, 166 + head, 182, 172),
  };
}
const EYES = [[551, 140 + DROP + SINK * 1.25, 40], [729, 140 + DROP + SINK * 1.25, 40]];

// m 0: the pup; 1: the warden in `pose` with its feet at (x, y) and height h. Each part has its own timing.
// head, body and legs rise together so the drawing never comes apart; the arms, mane and rail follow
const WHEN = { head: [0, 0.85], legR: [0, 0.85], legL: [0, 0.85], armR: [0.12, 0.92], armL: [0.12, 0.92], mane: [0.3, 0.95], coat: [0, 0.85], rail: [0.55, 1] };
// going home (m falling) the outlying shapes go in first, so no lobe is left hanging off a small body
const HOME = { head: [0, 0.85], coat: [0.2, 0.9], legR: [0.55, 1], legL: [0.55, 1], armR: [0.45, 1], armL: [0.45, 1], mane: [0.5, 1], rail: [0.75, 1] };
export function between(m, { pose = "raise", x = 640, y = 645, h = 548, home = false } = {}) {
  const k = h / FULL, at = (px, py) => [x + (px - 640) * k, y + (py - 1330) * k], w = wardenParts(pose, !home), when = home ? HOME : WHEN;
  const u = ([a, b]) => { const v = Math.min(1, Math.max(0, (m - a) / (b - a))); return v * v * (3 - 2 * v); };
  const parts = Object.entries(PUP_PARTS).map(([name, pup]) => {
    const a = resample(pup), b = resample(w[name].map((p) => at(...p))), e = u(when[name]);
    // the mane bursts past its place and settles; the hem swings out as it unfurls
    const over = !home && (name === "mane" || name === "coat") ? 1 + 0.16 * Math.sin(e * 3.1416) : 1;
    return { name, q: a.map((p, i) => [mix(p[0], b[i][0], e * over), mix(p[1], b[i][1], e * over), name === "mane" && e > 0.3 ? 1 : 0]) };
  });
  const eyes = PUP_EYES.map(([px, py, r], i) => { const [bx, by] = at(EYES[i][0], EYES[i][1]), e = u(when.head); return [mix(px, bx, e), mix(py, by, e), mix(r, EYES[i][2] * k, e)]; });
  return { parts: parts.map((p) => p.q), eyes, named: Object.fromEntries(parts.map((p) => [p.name, p.q])) };
}

// a drawn impact cel: what is pale becomes paper with an ink line, everything else ink with a paper line; glows are left out
const lum = (c) => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
export function cel(P, paper, ink, draw, w = 4) {
  const { fill, line } = P;
  P.fill = (pts, o = {}) => {
    const pale = lum(o.col ?? "#000000") > 0.76;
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
