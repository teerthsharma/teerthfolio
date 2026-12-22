// The Tidelight Regent's arms and hands, and the two gestures of his power: one finger lifted, and the line drawn.
import { mix } from "../painter.js";
import { CORAL, FUR, GOLD, INK, RIM, ROBE, beam, glint, ribbon } from "./regent-parts.js";


// shoulder, elbow, wrist
function arm(P, s, e, w, o) {
  const rim = o.rim ?? RIM, mid = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  P.fill(ribbon([mid(e, w, 0.55), mid(e, w, 0.8), w], [82, 62, 60]), { col: FUR.base, shade: FUR.dark, shadeW: 22, ink: INK, inkW: 4.5, rim, rimW: 6 });
  const sleeve = ribbon([s, mid(s, e, 0.5), e, mid(e, w, 0.3), mid(e, w, 0.6)], [128, 134, 148, 140, 176]); // the sleeve opens toward the hand
  P.fill(sleeve, { col: ROBE.base, col2: ROBE.dark, grad: [...mid(s, e, 0.3), ...e], hard: 0.6, ink: INK, inkW: 6, tex: 0.3, rim, rimW: 11, rimDir: [-0.7, -0.7] });
  for (const k of [-34, 8, 42]) P.line([[s[0] + k, s[1] + 20], [e[0] + k * 0.5, e[1] - 20], mid(e, w, 0.45)], [0, 12, 0], INK, { clip: sleeve });
  P.line([mid(s, e, 0.2), mid(s, e, 0.75), e].map(([x, y]) => [x - 34, y - 6]), [0, 9, 0], ROBE.lit, { clip: sleeve });
  const u = [w[0] - e[0], w[1] - e[1]], l = Math.hypot(...u) || 1, n = [-u[1] / l, u[0] / l], c = mid(e, w, 0.58);
  const lip = [[c[0] - n[0] * 84, c[1] - n[1] * 84], [c[0] + (u[0] / l) * 16, c[1] + (u[1] / l) * 16], [c[0] + n[0] * 84, c[1] + n[1] * 84]];
  P.line(lip, [8, 36, 8], INK); P.line(lip, [3, 26, 3], CORAL.base); P.line(lip.map(([x, y]) => [x - (u[0] / l) * 7, y - (u[1] / l) * 7]), [2, 9, 2], GOLD.lit);
  const bandA = mid(e, w, 0.82), bandB = mid(e, w, 0.93);
  P.fill(ribbon([bandA, bandB], [72, 68]), { col: GOLD.base, col2: GOLD.dark, grad: [bandA[0] - 20, bandA[1], bandA[0] + 30, bandA[1]], hard: 0.9, ink: INK, inkW: 4 });
}
// a seal's flipper: one smooth closed shape out of the cuff, one tip, a few short grooves at the back edge
const skin = { col: FUR.base, shade: FUR.dark, shadeW: 26, ink: INK, inkW: 5.5, inkV: 0.6, rim: RIM, rimW: 5, rimDir: [-0.8, -0.5] };
// the tip raised, wrist at (0, 0): one digit up, two curled beside it, a thumb
function pointing(P) {
  const q = [[-40, 40], [-52, -14], [-55, -70], [-50, -108], [-45, -164], [-34, -212], [-23, -224], [-11, -213], [-1, -166], [2, -116, 1], [12, -137], [27, -135], [34, -110, 1], [46, -119], [58, -106], [56, -82, 1], [68, -76], [72, -58], [60, -42, 1], [70, -38], [90, -22], [90, -2], [74, 8], [54, 2, 1], [50, 24], [38, 40]];
  P.fill(q, skin);
  for (const s of [[[2, -116], [-6, -92], [-18, -78]], [[34, -110], [22, -86], [6, -72]], [[56, -82], [40, -62], [22, -54]], [[60, -42], [42, -30], [30, -26]], [[54, 2], [34, -4], [22, -18]], [[-50, -104], [-34, -96], [-22, -98]]]) P.line(s, [5.5, 3.5, 0], INK, { clip: q });
}
// the drawing at the fastest point of a swing: the flipper stretched along the arc its tip has just passed through
function smear(P, at, k0, k1, thin = false) {
  const n = 9, outer = [], inner = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, f = at(mix(k0, k1, u));
    outer.push(f(-23, -224)); inner.push(f(-14 - 6 * u, -224 + (1 - u * u * 0.2) * (30 + 110 * u) * (thin ? 0.4 : 1)));
  }
  const q = [...outer.map(([x, y], i) => [x, y, i === 0 || i === n ? 1 : 0]), ...inner.reverse().map(([x, y]) => [x, y])];
  P.fill(q, { col: FUR.base, col2: FUR.dark, grad: [...outer[0], ...outer[n]], ink: INK, inkW: thin ? 0 : 3.5, a1: thin ? 0.5 : 1 });
  for (const k of thin ? [] : [0.3, 0.65]) P.line(outer.map(([x, y], i) => [mix(x, inner[n - i][0], k), mix(y, inner[n - i][1], k)]), [0, 6, 1], "#fffaf0", { wob: 0 });
}
// a flipper laid over the arm of the throne, one rounded tip toward us
function resting(P) {
  const q = [[-34, -52], [34, -52], [48, -10], [46, 36], [30, 74], [8, 110], [-10, 118], [-19, 104], [-21, 74, 1], [-34, 66], [-37, 46, 1], [-48, 22], [-50, -16]];
  P.fill(q, skin);
  for (const [x, y] of [[-21, 74], [-37, 46]]) P.line([[x, y], [x * 0.7, y - 20], [x * 0.5, y - 40]], [5, 3, 0], INK, { clip: q });
}
// a flipper hanging at the side of a standing figure
function hanging(P) {
  const q = [[-32, -40], [32, -40], [46, 14], [58, 62], [70, 112, 1], [40, 100], [8, 82], [-28, 50], [-40, 4]];
  P.fill(q, skin);
  P.line([[46, 90], [26, 62], [14, 30]], [5, 3, 0], INK, { clip: q });
}
const rig = (x, y, ang, k, m = 1) => { const c = Math.cos(ang) * k, s = Math.sin(ang) * k; return (px, py) => [x + c * px * m - s * py, y + s * px * m + c * py, k]; };
const NAIL = [-23, -212];

// where the raised flipper is at k of its way: seated it leaves the arm of the throne, and it swings up through an arc
const raise = (k, seated) => {
  const u = Math.min(1, Math.max(0, k)), from = seated ? [272, 800] : [470, 700], e = seated ? [248, 660] : [300, 690];
  return { w: [mix(from[0], 418, k) - 70 * Math.sin(Math.PI * u), mix(from[1], 482, k)], e: [mix(e[0], 262, k), mix(e[1], 652, k)], ang: -0.04 - (1 - k) * 1.5 };
};
// the sweep that draws the line: from across the chest, over the top, out to the left
const sweep = (s) => {
  const u = Math.min(1, Math.max(0, s));
  return { w: [mix(600, 262, s), mix(545, 505, s) - 90 * Math.sin(Math.PI * u)], e: [mix(330, 236, s), mix(700, 618, s)], ang: mix(0.95, -0.95, s) };
};

// the whole raised arm seen from behind, for the foreground: wrist at (x, y). The elbow hangs low, so the arm reads bent
export function raised(P, x, y, k, o = {}) {
  const s = o.shoulder ? [(o.shoulder[0] - x) / k, (o.shoulder[1] - y) / k] : [-150, 330];
  P.with(rig(x, y, 0, k), () => {
    const e = [s[0] * 0.46, s[1] * 0.5 + 118], at = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
    const cloth = { col: "#5a2032", col2: "#2a0c18", grad: [...s, ...e], hard: 0.6, ink: INK, inkW: 7, rim: "#ff9a80", rimW: 9, rimDir: [-0.5, -0.85] };
    P.fill(ribbon([s, at(s, e, 0.55), e], [122, 100, 90]), cloth);
    P.fill(ribbon([e, at(e, [0, 0], 0.5), at(e, [0, 0], 0.97)], [96, 76, 66]), { ...cloth, grad: [...e, 0, 0] });
    P.line([at(s, e, 0.82), e, at(e, [0, 0], 0.2)].map(([px, py]) => [px + 4, py - 12]), [0, 8, 0], INK);
    const a = at(e, [0, 0], 0.76), b = at(e, [0, 0], 0.98);
    P.fill(ribbon([a, b], [84, 90]), { col: GOLD.base, col2: GOLD.dark, grad: [a[0] - 24, a[1], a[0] + 30, a[1]], hard: 0.9, ink: INK, inkW: 5 });
    P.line([at(a, b, 0.5)].flatMap(([px, py]) => { const l = Math.hypot(...e) || 1, nx = -e[1] / l, ny = e[0] / l; return [[px - nx * 42, py - ny * 42], [px, py], [px + nx * 42, py + ny * 42]]; }), [4, 9, 4], CORAL.base);
  });
  P.with(rig(x, y, o.ang ?? -0.05, k), () => {
    pointing(P);
    glint(P, -23, -226, 26 + 5 * Math.sin((o.t ?? 0) * 9));
  });
}

// the lifted fingertip of each pose at full lift, in the bust's coordinates
export const TIP = rig(418, 482, -0.04, 1.22)(...NAIL).slice(0, 2);
export const DRAW_TIP = rig(262, 505, -0.95, 1.2)(...NAIL).slice(0, 2);
// the one curve all the light bends to, through DRAW_TIP, left to right
export const LINE = [[-420, 330], [-190, 352], DRAW_TIP, [250, 456], [460, 590], [680, 668], [930, 692], [1220, 676], [1600, 610]];

// pose: "rest" (bust: no hands; seated: both on the throne), "finger", "draw". lift and draw run 0..1
export function hands(P, o = {}) {
  const pose = o.pose ?? "rest", t = o.t ?? 0;
  const lay = (m) => {
    arm(P, [640 - m * 250, 470], [640 - m * 392, 660], [640 - m * 368, 800], o);
    P.with(rig(640 - m * 368, 806, 0, 1.3, m), () => resting(P));
  };
  if (pose === "finger") {
    const k = o.lift ?? 1;
    if (o.seated) lay(-1);
    if (o.seated && k < 0.05) { lay(1); return; }
    const { w, e, ang } = raise(k, o.seated), at = (v) => { const p = raise(v, o.seated); return rig(p.w[0], p.w[1], p.ang, 1.22); };
    arm(P, [392, 470], e, w, o);
    const f = rig(w[0], w[1], ang, 1.22);
    if (o.smear !== undefined) smear(P, at, o.smear, k);
    P.with(f, () => pointing(P));
    if (k > 0.9) { const [x, y] = f(...NAIL); glint(P, x, y - 14, 30 + 5 * Math.sin(t * 9)); }
    return;
  }
  if (pose === "draw") {
    const k = o.draw ?? 1, n = 2 + Math.round(k * (LINE.length - 3));
    if (o.seated) lay(-1);
    const s = o.swing ?? 1, { w, e, ang } = sweep(s), at = (v) => { const p = sweep(v); return rig(p.w[0], p.w[1], p.ang, 1.2); };
    arm(P, [392, 470], e, w, o);
    // a black sleeve fallen open behind the hand, so it does not melt into the white mane
    P.with(rig(w[0], w[1], ang, 1.2), () => {
      const cuff = [[-66, 120], [-80, 44], [-72, -2], [-32, 10], [30, 10], [68, -4], [76, 44], [62, 122]];
      P.fill(cuff, { col: ROBE.base, col2: ROBE.dark, grad: [-60, -40, 40, 80], hard: 0.7, ink: INK, inkW: 7, rim: RIM, rimW: 11, rimDir: [-0.7, -0.7] });
      P.line([[-72, 2], [-32, 14], [30, 14], [68, 0]], [10, 16, 16, 10], CORAL.base, { clip: cuff });
      P.line([[-78, 30], [-32, 40], [30, 40], [74, 28]], [2, 7, 7, 2], GOLD.lit, { clip: cuff });
    });
    if (o.smear !== undefined) smear(P, at, o.smear, Math.min(1, s), true);
    P.with(rig(w[0], w[1], ang, 1.2), () => pointing(P));
    if (k > 0.02) beam(P, LINE.slice(0, n + 1), 7 * Math.min(1, k * 3));
    glint(P, ...rig(w[0], w[1], ang, 1.2)(...NAIL), 34 + 5 * Math.sin(t * 11));
    return;
  }
  if (o.seated) { lay(1); lay(-1); }
  else if (o.stand) for (const m of [1, -1]) {
    arm(P, [640 - m * 250, 470], [640 - m * 366, 646], [640 - m * 382, 816], o);
    P.with(rig(640 - m * 382, 830, 0.12 * m, 1.15, -m), () => hanging(P));
  }
}
