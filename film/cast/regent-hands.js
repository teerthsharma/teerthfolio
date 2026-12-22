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
// the tip raised, wrist at (0, 0): one tapered flipper, two shallow notches down its back edge
function pointing(P) {
  const q = [[-40, 40], [-54, -16], [-56, -88], [-45, -164], [-32, -212], [-22, -222], [-12, -214], [2, -168], [14, -122], [26, -96, 1], [34, -90], [46, -58], [48, -40, 1], [54, -28], [54, 8], [38, 40]];
  P.fill(q, skin);
  for (const s of [[[26, -96], [10, -76], [0, -52]], [[48, -40], [34, -24], [26, -6]]]) P.line(s, [5, 3, 0], INK, { clip: q });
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

// the whole raised arm seen from behind, for the foreground: wrist at (x, y)
export function raised(P, x, y, k, o = {}) {
  const s = o.shoulder ? [(o.shoulder[0] - x) / k, (o.shoulder[1] - y) / k] : [-150, 330];
  P.with(rig(x, y, -0.05, k), () => {
    arm(P, s, [s[0] * 0.35 + 6, s[1] * 0.56 + 20], [0, 0], o);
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
    // a black sleeve fallen open behind the hand, so it does not melt into the white mane
    P.with(rig(262, 505, -0.95, 1.2), () => {
      const cuff = [[-78, 120], [-112, 20], [-128, -96, 1], [-78, -50], [-30, -30], [30, -28], [76, -48], [112, -92, 1], [106, 20], [80, 122]];
      P.fill(cuff, { col: ROBE.base, col2: ROBE.dark, grad: [-60, -40, 40, 80], hard: 0.7, ink: INK, inkW: 7, rim: RIM, rimW: 11, rimDir: [-0.7, -0.7] });
      P.line([[-124, -88], [-78, -46], [-30, -26], [30, -24], [76, -44], [108, -85]], [4, 14, 16, 16, 14, 4], CORAL.base, { clip: cuff });
      P.line([[-112, -56], [-70, -22], [-28, -4], [28, -2], [72, -20], [102, -55]], [1, 6, 7, 7, 6, 1], GOLD.lit, { clip: cuff });
    });
    P.with(rig(262, 505, -0.95, 1.2), () => pointing(P));
    if (k > 0.02) beam(P, LINE.slice(0, n + 1), 7 * Math.min(1, k * 3));
    glint(P, ...DRAW_TIP, 34 + 5 * Math.sin(t * 11));
    return;
  }
  if (o.seated) { lay(1); lay(-1); }
  else if (o.stand) for (const m of [1, -1]) {
    arm(P, [640 - m * 250, 470], [640 - m * 366, 646], [640 - m * 382, 816], o);
    P.with(rig(640 - m * 382, 830, 0.12 * m, 1.15, -m), () => hanging(P));
  }
}
