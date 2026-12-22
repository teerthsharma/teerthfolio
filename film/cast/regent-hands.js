// The Tidelight Regent's arms and hands, and the two gestures of his power: one finger lifted, and the line drawn.
import { mix } from "../painter.js";
import { CORAL, GOLD, INK, RIM, ROBE, beam, glint, ribbon } from "./regent-parts.js";

const SKIN = { base: "#8a8087", dark: "#4a3c46" };

// shoulder, elbow, wrist
function arm(P, s, e, w, o) {
  const rim = o.rim ?? RIM, mid = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  P.fill(ribbon([mid(e, w, 0.55), mid(e, w, 0.8), w], [82, 62, 60]), { col: SKIN.base, shade: SKIN.dark, shadeW: 22, ink: INK, inkW: 4.5, rim, rimW: 6 });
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
const skin = { col: SKIN.base, shade: SKIN.dark, shadeW: 18, ink: INK, inkW: 4.2, inkV: 0.6, tex: 0.2, rim: RIM, rimW: 4, rimDir: [-0.8, -0.5] };
const nail = (P, q) => P.fill(q, { col: CORAL.dark, ink: INK, inkW: 1.6, rim: CORAL.lit, rimW: 3, rimDir: [-0.6, -0.8] });
// one finger lifted, the back of the hand to us, wrist at (0, 0)
function pointing(P) {
  const index = ribbon([[-22, -66], [-26, -124], [-24, -168], [-23, -206]], [48, 40, 36, 24]);
  P.fill(index, skin);
  for (const y of [-122, -164]) P.line([[-40, y + 3], [-26, y - 3], [-12, y + 2]], [0, 3.2, 0], INK, { clip: index });
  nail(P, ribbon([[-24, -184], [-23, -200], [-23, -212]], [18, 16, 4]));
  const palm = [[-34, 8], [-48, -40], [-46, -78], [-24, -92], [6, -90], [40, -74], [50, -44], [42, -12], [30, 8]];
  P.fill(palm, skin);
  P.line([[-26, -66], [-6, -40], [-2, -8]], [0, 3, 0], INK, { clip: palm });
  for (const [x, y, w] of [[2, -82, 34], [26, -72, 32], [44, -54, 28]]) P.fill(ribbon([[x - 12, y + 26], [x - 2, y - 14], [x + 12, y - 8], [x + 8, y + 20]], [w * 0.8, w, w * 0.9, w * 0.55]), skin);
  const thumb = ribbon([[-46, -18], [-36, -58], [-8, -72], [18, -62]], [46, 36, 28, 18]);
  P.fill(thumb, skin);
  P.line([[-24, -74], [-14, -58]], [0, 2.6, 0], INK, { clip: thumb });
  nail(P, ribbon([[4, -70], [20, -61]], [14, 8]));
}
// a hand laid on the arm of the throne, fingers toward us
function resting(P) {
  P.fill([[-52, -20], [-20, -38], [28, -36], [52, -16], [50, 16], [-50, 16]], skin);
  for (let i = 0; i < 4; i++) { const x = -36 + i * 24; P.fill(ribbon([[x, -10], [x + 3, 24], [x + 1, 54]], [28, 27, 15]), skin); nail(P, ribbon([[x + 2, 45], [x + 1, 60]], [13, 5])); }
}
const rig = (x, y, ang, k, m = 1) => { const c = Math.cos(ang) * k, s = Math.sin(ang) * k; return (px, py) => [x + c * px * m - s * py, y + s * px * m + c * py, k]; };
const NAIL = [-23, -212];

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
    P.with(rig(640 - m * 368, 806, 0, 1.05, m), () => resting(P));
  };
  if (pose === "finger") {
    const k = o.lift ?? 1, w = [mix(470, 418, k), mix(700, 482, k)];
    if (o.seated) lay(-1);
    arm(P, [392, 470], [mix(300, 262, k), mix(690, 652, k)], w, o);
    const f = rig(w[0], w[1], -0.04, 1.22);
    P.with(f, () => pointing(P));
    if (k > 0.9) { const [x, y] = f(...NAIL); glint(P, x, y - 14, 30 + 5 * Math.sin(t * 9)); }
    return;
  }
  if (pose === "draw") {
    const k = o.draw ?? 1, n = 2 + Math.round(k * (LINE.length - 3));
    if (o.seated) lay(-1);
    arm(P, [392, 470], [236, 618], [262, 505], o);
    P.with(rig(262, 505, -0.95, 1.2), () => pointing(P));
    if (k > 0.02) beam(P, LINE.slice(0, n + 1), 7 * Math.min(1, k * 3));
    glint(P, ...DRAW_TIP, 34 + 5 * Math.sin(t * 11));
    return;
  }
  if (o.seated) { lay(1); lay(-1); }
}
