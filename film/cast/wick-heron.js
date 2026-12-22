// The smoke heron: the giant that nothing can hold. Native units: feet at (0, 0), 1000 tall from the feet to the crest, beak to
// the left, the wings in a V about 1400 wide.
import { mix } from "../painter.js";
import { GLOW, HOT, band, glow, hash, place, ring, scaled, sway } from "./wick-kit.js";

const INK = "#010302";
const SMOKE = { core: "#070d0b", base: "#101c17", mid: "#1c2f24", lit: "#35523a", rim: "#7cb81c" };

const NECK = [[-70, -470], [-200, -590], [-158, -700], [-66, -766], [-72, -858], [-170, -912]];
const BODY = [[-200, -520, 1], [-110, -590], [40, -600], [180, -560], [300, -480], [470, -360, 1], [300, -376], [380, -270, 1], [220, -340], [240, -240, 1], [110, -360], [-20, -340], [-130, -380], [-196, -450]];
const LEGS = [[[-30, -380], [46, -214], [-44, -4]], [[104, -380], [196, -218], [134, -18]]];
// each wing: the leading edge from shoulder to wrist to tip, and where the feathers end
const WINGS = {
  near: { edge: [[20, -560], [170, -780], [360, -880], [700, -990]], ends: [[760, -900], [746, -776], [690, -674], [616, -598], [526, -540], [420, -500], [310, -466], [200, -430]] },
  far: { edge: [[-30, -570], [-200, -800], [-370, -940], [-660, -1080]], ends: [[-740, -990], [-730, -860], [-670, -752], [-590, -670], [-490, -610], [-380, -564], [-270, -530], [-170, -490]] },
};
const along = (pts, u) => { const k = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - k; return [mix(pts[k][0], pts[k + 1][0], f), mix(pts[k][1], pts[k + 1][1], f)]; };

function wing(P, w, { t, raise, rim }, far) {
  const lift = ([x, y]) => [x, mix(y + Math.abs(x) * 0.55, y, raise)];
  const edge = w.edge.map(lift), n = w.ends.length, dir = far ? [0.6, 0.8] : [-0.6, 0.8];
  w.ends.forEach((e0, i) => {
    const root = along(edge, mix(0.95, 0.04, i / (n - 1))), e = lift(e0), s = sway(t, i + (far ? 9 : 0), 3);
    const tip = [e[0] + s, e[1] + s * 1.4], midp = [mix(root[0], tip[0], 0.5) + (far ? -1 : 1) * 26, mix(root[1], tip[1], 0.5) - 22];
    const [q] = band([[root[0], root[1] - 24], midp, tip], [92, 106 - i * 3, 4]);
    P.fill(q, { col: far ? SMOKE.core : SMOKE.base, col2: far ? SMOKE.base : SMOKE.mid, grad: [root[0], root[1], tip[0], tip[1]], hard: 0.4, jag: 40, ink: INK, inkW: 5, rim, rimW: far ? 7 : 11, rimDir: dir, tex: 0.5, wob: 7 });
    P.line([root, midp, [mix(midp[0], tip[0], 0.8), mix(midp[1], tip[1], 0.8)]], [0, 9, 0], far ? SMOKE.mid : SMOKE.lit, { wob: 5 });
  });
  // the arm of the wing, over the roots
  const [arm] = band([...edge], [190, 130, 90, 14]);
  P.fill(arm, { col: far ? SMOKE.core : SMOKE.base, ink: INK, inkW: 4, rim, rimW: 9, rimDir: far ? [-0.5, -0.8] : [0.5, -0.8], tex: 0.6, wob: 9 });
  for (let i = 0; i < 9; i++) {
    const [x, y] = along(edge, 0.08 + 0.09 * i), d = far ? -1 : 1;
    P.fill([[x - 44 * d, y + 6], [x, y - 22], [x + 48 * d, y - 6], [x + 30 * d, y + 56, 1], [x - 6 * d, y + 30]], { col: far ? SMOKE.base : SMOKE.mid, ink: INK, inkW: 3, rim, rimW: 5, rimDir: dir, tex: 0.4, wob: 4 });
  }
}

// a curl of smoke: a soft body and the drawn scroll on it
function curl(P, x, y, r, a, t, i, k = 1) {
  const spin = t * (0.5 + 0.4 * hash(i)) * (i % 2 ? 1 : -1);
  P.fill(ring(x + 3 * sway(t, i), y + 2 * sway(t, i + 2), r, r * 0.8, 10), { col: i % 3 ? SMOKE.base : SMOKE.mid, a1: a * k, soft: r * 0.55, wob: 16 });
  const q = Array.from({ length: 14 }, (_, j) => { const u = j / 13, th = spin + i + u * 5.2, rr = r * (0.95 - 0.7 * u); return [x + 3 * sway(t, i) + rr * Math.cos(th), y + rr * 0.8 * Math.sin(th)]; });
  P.line(q, [0, r * 0.14, r * 0.07, 0], SMOKE.lit, { a1: 0.85 * a * k, wob: 4 });
}

function leg(P, q, { rim }, i) {
  P.line(q, [44, 26, 17], INK);
  P.line(q, [33, 17, 9], i ? SMOKE.base : SMOKE.core);
  P.line(q.map(([x, y]) => [x - 9, y]), [6, 6, 3], rim, { a1: 0.8 });
  const [x, y] = q[2];
  for (const [dx, dy] of [[-86, 14], [-30, 30], [44, 16]]) { P.line([[x, y - 8], [x + dx * 0.55, y + dy * 0.2], [x + dx, y + dy]], [20, 11, 0], INK); P.line([[x, y - 8], [x + dx * 0.55, y + dy * 0.2], [x + dx * 0.8, y + dy * 0.75]], [10, 5, 0], SMOKE.mid); }
}

function head(P, { beak, eye, t, rim }) {
  const drop = beak * 70;
  // crest plumes streaming back
  for (const [i, q] of [[0, [[-150, -950], [-40, -1000], [80, -990], [190, -930]]], [1, [[-140, -928], [-30, -950], [60, -912], [130, -836]]]]) {
    const [b] = band(q.map(([x, y], j) => [x, y + sway(t, i + j, j * 3)]), [46, 34, 18, 2]);
    P.fill(b, { col: SMOKE.base, ink: INK, inkW: 3.4, rim, rimW: 6, rimDir: [0, -1], wob: 4 });
  }
  if (beak > 0.05) P.fill([[-232, -900], [-330, -880 + drop * 0.4], [-430, -850 + drop, 1], [-300, -880 + drop * 0.3], [-200, -880]], { col: "#2b4230", ink: INK, inkW: 4, rim, rimW: 6, rimDir: [0, 1] });
  if (beak > 0.05) P.line([[-240, -890], [-330, -862 + drop * 0.5], [-386, -852 + drop * 0.7]], [9, 6, 0], HOT, { a1: beak });
  const skull = [[-128, -958], [-190, -968], [-250, -944], [-330, -914], [-484, -844, 1], [-330, -880], [-236, -884], [-196, -866], [-138, -884], [-110, -922]];
  P.fill(skull, { col: SMOKE.base, col2: SMOKE.core, grad: [-180, -950, -180, -870], hard: 0.6, jag: 20, ink: INK, inkW: 5, rim, rimW: 9, rimDir: [-0.4, -0.9], tex: 0.4 });
  P.fill([[-236, -944], [-330, -914], [-470, -852, 1], [-330, -898], [-240, -912]], { col: SMOKE.lit, clip: skull });
  P.line([[-248, -908], [-330, -890], [-462, -850]], [6, 4, 0], INK);
  // the black mask stripe and the eye in it
  P.fill([[-270, -926], [-210, -950], [-120, -952], [-40, -984, 1], [-116, -920], [-204, -912]], { col: "#000000", a1: 0.85 });
  glow(P, -214, -930, 80, 0.55 * eye);
  P.fill([[-254, -922, 1], [-214, -944], [-182, -940, 1], [-206, -922]], { col: GLOW, ink: INK, inkW: 4 });
  P.fill([[-236, -926, 1], [-212, -938], [-196, -937, 1], [-212, -927]], { col: HOT });
  P.line([[-222, -932], [-214, -930]], [7, 7], INK);
  P.line([[-188, -940], [-90, -962 + sway(t, 3)], [20, -950 + sway(t, 5, 2)]], [8, 5, 0], GLOW, { add: 1, soft: 4, a1: 0.6 * eye });
}

/** The heron standing with its feet at (x, y), h sheet px tall. Options: t (the smoke drifts), flip (beak to the right), wing
    0..1 (lowered .. raised), beak 0..1 (shriek), eye (glow, 0..2), smoke 0..1 (how much drifts about it), a (a whole-body alpha
    for dissolving), rim (colour of the lantern light on it). */
export function heron(P, { x = 640, y = 700, h = 640, t = 0, flip = false, wing: raise = 1, beak = 0, eye = 1, smoke = 1, a = 1, rim = SMOKE.rim } = {}) {
  const k = h / 1000, o = { t, raise, beak, eye, rim }, at = place(x, y, k);
  P.with(flip ? (px, py) => at(-px, py) : at, () => scaled(P, k, () => {
    const own = P.fill;
    if (a < 1) P.fill = (q, f = {}) => own.call(P, q, { ...f, a1: (f.a1 ?? 1) * a, inkA: a });
    try {
      // the dim light it stands against, so that black reads on black
      glow(P, 0, -620, 640, 0.07 * a, GLOW, { ry: 520 });
      for (let i = 0; i < 14; i++) curl(P, -420 + 900 * hash(i + 2), -160 - 480 * hash(i + 7), 70 + 90 * hash(i + 11), 0.6, t, i, smoke * a);
      wing(P, WINGS.far, o, true);
      leg(P, LEGS[1], o, 0);
      wing(P, WINGS.near, o, false);
      leg(P, LEGS[0], o, 1);
      P.fill(BODY, { col: SMOKE.base, col2: SMOKE.core, grad: [0, -520, 0, -360], hard: 0.45, jag: 34, ink: INK, inkW: 5, rim, rimW: 14, rimDir: [-0.45, 0.9], tex: 0.6, wob: 8 });
      // rows of pointed feathers down the flank
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - r; i++) {
        const fx = -130 + i * 62 + r * 38, fy = -540 + r * 62 + 12 * hash(i + r * 9), s = sway(t, i + r * 7, 1.5);
        P.fill([[fx - 34, fy], [fx + 8, fy - 20], [fx + 50, fy + 10], [fx + 92 + s, fy + 66 + s, 1], [fx + 24, fy + 40], [fx - 14, fy + 26]], { clip: BODY, col: r % 2 ? SMOKE.mid : SMOKE.base, ink: INK, inkW: 3, rim, rimW: 4, rimDir: [-0.5, 0.85] });
      }
      const [neck, l] = band(NECK.map(([px, py], i) => [px + (i && i < 5 ? sway(t, i, 1.4) : 0), py]), [170, 108, 76, 62, 58, 70]);
      P.fill(neck, { col: SMOKE.base, col2: SMOKE.core, grad: [-200, -600, -60, -600], hard: 0.6, jag: 18, ink: INK, inkW: 5, rim, rimW: 11, rimDir: [-0.95, 0.25], tex: 0.45 });
      if (a >= 1) P.line(l.slice(2, -2).map(([px, py]) => [px + 14, py + 6]), [0, 8, 6, 0], SMOKE.lit, { clip: neck });
      // long breast plumes that hang from the neck's foot
      for (let i = 0; i < 6; i++) { const px = -200 + i * 26, py = -530 + 10 * i, s = sway(t, i + 30, 3); P.fill([[px, py], [px + 30, py - 4], [px + 10 + s, py + 90 + 20 * hash(i)], [px - 26 + s, py + 140 + 40 * hash(i + 3), 1], [px - 12, py + 70]], { col: i % 2 ? SMOKE.mid : SMOKE.base, ink: INK, inkW: 3, rim, rimW: 5, rimDir: [-0.9, 0.3], wob: 4 }); }
      head(P, o);
      // smoke coming off the tail, the wing ends and the feet
      for (let i = 0; i < 10; i++) { const u = i / 9; curl(P, mix(300, 640, hash(i + 40)) - 80 * u, -340 + 260 * u * hash(i + 41), 40 + 70 * hash(i + 43), 0.9, t, i + 40, smoke * a); }
      for (let i = 0; i < 11; i++) curl(P, -230 + 46 * i + 30 * hash(i), -40 - 50 * hash(i + 60), 46 + 50 * hash(i + 61), 0.95, t, i + 60, smoke * a);
    } finally { P.fill = own; }
  }));
}

// radius and axis of the winding, by height
const PROFILE = [[-90, 230, 30], [-300, 260, 50], [-480, 400, 40], [-600, 290, -60], [-700, 170, -140], [-840, 150, -90], [-940, 190, -190]];
/** The path that winds round the heron, in sheet px, for chain(): [[x, y, z]] with z >= 0 in front of it. Draw
    chain(P, path, { side: "back" }), then heron, then chain(P, path, { side: "front" }). turns: how many rings. */
export function coil(x, y, h, { turns = 6, spin = 0, flip = false, squeeze = 1, steps = 640 } = {}) {
  const k = h / 1000, lo = PROFILE[0][0], hi = PROFILE[PROFILE.length - 1][0];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const u = i / steps, py = mix(lo, hi, u);
    let j = 0;
    while (j < PROFILE.length - 2 && PROFILE[j + 1][0] > py) j++;
    const A = PROFILE[j], B = PROFILE[j + 1], f = (py - A[0]) / (B[0] - A[0]), R = mix(A[1], B[1], f) * squeeze, cx = mix(A[2], B[2], f), th = u * turns * 6.2832 + spin;
    const px = cx + R * Math.cos(th);
    return [x + (flip ? -px : px) * k, y + (py + R * 0.24 * Math.sin(th)) * k, Math.sin(th)];
  });
}

export const HERON_SILHOUETTE = [
  BODY, band(NECK, [170, 108, 76, 62, 58, 70])[0],
  [[-128, -958], [-190, -968], [-330, -914], [-484, -844, 1], [-236, -884], [-138, -884]],
  ...[WINGS.near, WINGS.far].map((w) => [...w.edge, ...w.ends]),
  ...LEGS.map((q) => band(q, [40, 24, 14])[0]),
];
