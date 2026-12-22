// The army Hallvard once marched in: seal raiders as cheap ink cut-outs (about 300 points each), so a whole wave fits in one frame.
// Drawn feet at (0, 0), 100 units tall, facing +x; raider() places one.
import { mixc } from "../painter.js";
import { hash } from "./seal-head.js";

const INK = "#141022";
const circle = (x, y, r, n = 12) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.283), y + r * Math.sin((i / n) * 6.283)]);

// a limb of two bones bent at the joint, thick at the root
function limb(P, S, a, b, c, w0, stout = 1) {
  const w = w0 * stout;
  const side = (p, q, d, s) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * d * s, dx / L * d * s]; };
  const m = side(a, c, 1, 1), n = (p, q, d) => [p[0] + m[0] * d, p[1] + m[1] * d, q ?? 0];
  P.fill([n(a, 1, w / 2), n(b, 0, w * 0.46), n(c, 1, w * 0.3), n(c, 1, -w * 0.3), n(b, 1, -w * 0.4), n(a, 1, -w / 2)], S);
}

// the near rank, close enough to be people: jointed limbs, a face with a slit of an eye, beard, fur, one of four arms and heads
function warrior(P, S, { r, t, seed, k, sway, thrown }) {
  const pale = mixc(S.col, "#ead8d8", 0.5), mid = mixc(S.col, "#c8a4b4", 0.24), dark = mixc(S.col, "#0e0818", 0.55), steel = mixc(S.col, "#dce0f2", 0.62), A = { ...S, col: mid };
  const kind = Math.floor(r(1) * 4), head = Math.floor(r(11) * 4), step = thrown ? 0 : 5 * Math.sin(t * 9 + seed), flail = thrown ? 14 * Math.sin(t * 13 + seed) : 0;
  const beard = mixc(S.col, ["#f0e4dc", "#c8743c", "#8a5a40", "#c8c0d4"][Math.floor(r(12) * 4)], 0.6);
  const stout = thrown ? 1.35 : 1;
  const leg = (hip, knee, foot) => { limb(P, { ...S, col: dark }, hip, knee, foot, 13, stout); P.fill([[foot[0] - 5, foot[1] - 7, 1], [foot[0] + 4, foot[1] - 6], [foot[0] + 14, foot[1] + 1, 1], [foot[0] - 6, foot[1] + 2, 1]], A); P.line([[foot[0] - 6, foot[1] - 10], [foot[0] + 4, foot[1] - 9]], [3, 3], pale); };
  const fist = (p) => P.fill(circle(p[0], p[1], 5.4, 9), { ...S, col: pale });
  if (thrown) { leg([-7, -42], [-26, -30 + flail], [-30, -4]); leg([7, -42], [28, -34 - flail], [42, -12]); }
  else { leg([-6, -42], [-16 - step, -22], [-24 - step * 2, -2]); leg([6, -42], [20 + step, -24], [18 + step * 2, -1]); }
  // the far arm and what it holds
  const hand = thrown ? [-36, -86 + flail] : kind === 2 ? [-6, -92] : [26, -76 - 4 * Math.sin(t * 6 + seed)], elbow = thrown ? [-28, -62] : [-2, -54];
  limb(P, { ...S, col: dark }, [-9, -68], elbow, hand, 11, stout);
  const tilt = (r(9) - 0.5) * 1.3, ct = Math.cos(tilt), st = Math.sin(tilt);
  const haft = (a, b) => P.line([a, b], [4.2, 4.2], mixc(S.col, "#a8743c", 0.5), { a1: S.a1, step: 30 });
  const g = (dx, dy, c) => [hand[0] + dx * ct - dy * st, hand[1] + dx * st + dy * ct, c ?? 0];
  if (kind === 0) { haft(g(-10, 26), g(15, -56)); P.fill([g(19, -74, 1), g(24, -58), g(16, -48, 1), g(10, -56)], { ...S, col: steel }); }
  else if (kind === 1) { haft(g(-7, 24), g(9, -40)); P.fill([g(7, -40, 1), g(26, -52, 1), g(34, -34), g(27, -18, 1), g(5, -28, 1)], { ...S, col: steel }); P.line([g(27, -50), g(33, -34), g(27, -21)], [0, 3, 0], "#f4f0ff", { a1: S.a1 }); }
  else if (kind === 2) { P.fill([g(-4, -10, 1), g(6, -18, 1), g(40, -56), g(50, -76, 1), g(32, -66), g(-4, -20, 1)], { ...S, col: steel }); P.line([g(3, -16), g(42, -66)], [2, 1], "#f4f0ff", { a1: S.a1 }); haft(g(-10, 4), g(2, -8)); P.line([g(-8, -18), g(8, -4)], [5, 5], "#d9a94a", { a1: S.a1 }); }
  else { haft(g(-6, 20), g(6, -42)); P.fill([g(-16, -44, 1), g(-4, -50), g(12, -48), g(24, -34, 1), g(8, -36), g(-6, -34)], { ...S, col: steel }); P.line([g(5, -52), g(2, -32)], [5, 5], dark, { a1: S.a1 }); }
  fist(hand);
  // tunic, belt, fur on the shoulders
  P.fill([[-14, -72], [13, -73], [17, -52], [14, -40], [19, -28, 1], [5, -31], [-5, -26, 1], [-17, -34, 1], [-12, -52]], A);
  P.line([[-13, -46], [1, -43], [15, -47]], [4.5, 4.5, 4.5], dark, { a1: S.a1 });
  P.fill(circle(1, -44, 3, 7), { col: "#d9a94a", a1: S.a1 });
  P.fill([[-19, -68, 1], [-12, -80], [0, -76], [13, -80], [19, -68, 1], [11, -66], [8, -58, 1], [1, -66], [-6, -56, 1], [-10, -66], [-18, -58, 1]], { ...S, col: dark });
  // face: a seal's muzzle, a slit of an eye with a glint, a beard under it
  P.fill([[-8, -78], [-9, -90], [1, -96], [12, -92], [15, -86], [23, -83], [23, -76], [15, -72], [3, -71]], { ...S, col: pale });
  // a round seal eye under a heavy brow, not a visor slit
  P.fill(circle(9, -84.6, 2.8, 8), { col: ink(S), a1: S.a1 });
  P.fill(circle(8.2, -85.4, 0.9, 5), { col: "#fff2cc", a1: S.a1 });
  P.line([[3, -89], [9, -90], [15, -87]], [1.4, 3, 1.4], ink(S), { a1: S.a1 });
  P.fill(circle(23, -81, 2.6, 7), { col: ink(S), a1: S.a1 });
  P.fill([[-4, -79, 1], [13, -74], [21, -77], [22, -68], [16, -66], [15, -54, 1], [8, -63], [1, -57, 1], [-1, -68]], { ...S, col: beard });
  P.line([[21, -75], [12, -73], [4, -76]], [0, 2.4, 0], ink(S), { a1: S.a1 });
  // helmets are dark forged iron with a lit rim along the dawn side, rounded, never pale and faceted
  const iron = mixc(S.col, "#8b86a4", 0.34), edge = mixc(S.col, "#ffe4b0", 0.72), gleam = (q) => P.line(q, [0, 2.6, 0], edge, { a1: S.a1 });
  if (head === 0) { P.fill([[-13, -88, 1], [-10, -100], [1, -106], [12, -100], [16, -89, 1]], { ...S, col: iron }); P.line([[13, -91], [17, -83]], [3.2, 2], iron, { a1: S.a1 }); P.line([[-13, -89], [2, -92], [16, -89]], [3.4, 3.4, 3.4], dark, { a1: S.a1 }); gleam([[1, -105], [10, -101], [14, -93]]); }
  else if (head === 1) { P.fill([[-13, -84, 1], [-12, -97], [1, -103], [13, -97], [16, -88, 1], [6, -90], [-3, -86], [-5, -78], [-11, -76, 1]], { ...S, col: iron }); P.fill([[-9, -96], [-24, -108, 1], [-19, -94], [-11, -89]], { ...S, col: pale }); gleam([[2, -102], [12, -97], [15, -90]]); }
  else if (head === 2) { P.fill([[-17, -66, 1], [-16, -92], [-3, -103], [13, -99], [19, -90, 1], [11, -92], [4, -96], [-3, -90], [-4, -74], [-8, -64, 1]], { ...S, col: dark }); gleam([[-4, -102], [10, -100], [18, -92]]); }
  else { P.fill([[-10, -90], [0, -100], [11, -96], [15, -90, 1], [3, -92], [-7, -84], [-15, -74], [-24, -56 + sway, 1], [-18, -78]], { ...S, col: beard }); P.line([[-9, -88], [2, -94], [13, -93]], [3, 3, 3], dark, { a1: S.a1 }); }
  // the near arm and the round shield
  const sh = thrown ? [34, -84 - flail] : [13 + 4 * r(4), -52 - 2 * Math.sin(t * 6 + seed)], R = thrown ? 9 : 15 + 4 * r(5);
  limb(P, A, [8, -68], thrown ? [28, -62] : [-1, -50], sh, 12, stout);
  if (thrown) { fist(sh); return; } // the shield has left his hand
  if (Math.floor(r(13) * 3) === 0) {
    const kite = (k2) => [[-R, -R * 0.7], [0, -R * 1.05], [R, -R * 0.7], [R * 0.6, R * 0.6], [0, R * 1.75, 1], [-R * 0.6, R * 0.6]].map(([x, y, c]) => [sh[0] + x * k2, sh[1] + y * k2, c ?? 0]);
    P.fill(kite(1), { ...S, col: steel });
    P.fill(kite(0.74), { ...S, col: ["#8a2c34", "#b8873a", "#46306c", "#2c5a60"][Math.floor(r(6) * 4)], shade: ink(S), shadeW: 7 * k });
    P.fill(circle(sh[0], sh[1], R * 0.24, 8), { ...S, col: "#d9a94a" });
    return;
  }
  P.fill(circle(sh[0], sh[1], R, 16), { ...S, col: steel });
  P.fill(circle(sh[0], sh[1], R * 0.8, 14), { ...S, col: ["#8a2c34", "#b8873a", "#46306c", "#2c5a60"][Math.floor(r(6) * 4)], shade: ink(S), shadeW: 7 * k });
  for (const an of [r(7) * 3, r(7) * 3 + 1.57]) P.line([[sh[0] - Math.cos(an) * R * 0.76, sh[1] - Math.sin(an) * R * 0.76], [sh[0] + Math.cos(an) * R * 0.76, sh[1] + Math.sin(an) * R * 0.76]], [1.6, 3.6, 1.6], pale, { a1: S.a1 });
  P.fill(circle(sh[0], sh[1], R * 0.28, 8), { ...S, col: "#d9a94a" });
}
const ink = (S) => S.ink;

// (x, y) the feet, h the height in sheet px, dir 1 faces right; seed picks one of four: spear, bare-headed axe with a braid,
// banner bearer, sword behind a raised shield. lean in radians, forward positive; rot turns a thrown one about its middle
export function raider(P, x, y, h, o = {}) {
  const { t = 0, seed = 0, dir = 1, col = "#2a2440", ink = INK, rim, lean = 0.12, a1 = 1, rot = 0, thrown } = o, k = h / 100, r = (i) => hash(seed * 7 + i);
  const bob = 1.5 * Math.sin(t * 6 + seed * 2.1), sway = 5 * Math.sin(t * 4 + seed), c = Math.cos(rot), sn = Math.sin(rot);
  const spin = (X, Y, w) => (rot ? [x + (X - x) * c - (Y - y + h / 2) * sn, y - h / 2 + (X - x) * sn + (Y - y + h / 2) * c, w] : [X, Y, w]);
  P.with((px, py) => spin(x + dir * k * (px - py * Math.sin(lean)), y + k * (py + (py < -35 ? bob : 0)), k), () => {
    const S = { col, ink, inkA: a1, inkW: Math.min(3, 1.2 + k * 0.5), a1, step: 12, wob: 0.6, rim, rimW: 3 * k, rimDir: [dir * 0.8, -0.6] };
    if (h >= 100) return warrior(P, S, { r, t, seed, k, sway, thrown });
    const D = { ...S, col: ink }, pick = Math.floor(r(1) * 7), kind = pick > 3 ? [0, 1, 3][pick - 4] : pick, // one banner in seven
      stick = (a, b, w) => P.line([a, b], [w, w], ink, { a1, step: 30 });
    if (kind === 0) { stick([4, -20], [28, -130], 3); P.fill([[28, -146, 1], [34, -130], [29, -120, 1], [23, -130]], { ...S, col: "#c4c8dc" }); }
    if (kind === 2) {
      stick([2, -30], [-4, -168], 3.4);
      const f = 5 * Math.sin(t * 7 + seed);
      P.fill([[-3, -168, 1], [-22, -165 + f], [-44, -168 - f, 1], [-32, -154, 1], [-46, -141 + f, 1], [-22, -144 - f], [-2, -143, 1]], { ...S, col: r(8) > 0.5 ? "#9a3038" : "#b8873a" });
    }
    P.fill([[-8, -74], [-22 - sway, -52], [-30 - sway * 2, -22, 1], [-20 - sway, -26], [-18 - sway, -10, 1], [-6, -34]], D);
    // bent knees, one stride forward, boots in one piece with the leg
    for (const [hip, knee, foot] of [[-6, -19 - 6 * r(2), -22 - 10 * r(2)], [6, 20 + 8 * r(3), 16 + 8 * r(3)]]) P.fill([[hip - 6, -42], [hip + 7, -42], [knee + 6, -21, 1], [foot + 5, -6], [foot + 12, -1, 1], [foot + 10, 1, 1], [foot - 5, 1, 1], [foot - 4, -7], [knee - 5, -19, 1]], D);
    P.fill([[-13, -72], [13, -72], [16, -52], [12, -34, 1], [-14, -34, 1], [-11, -54]], S);
    // the head: round, the muzzle forward, under an iron cap or bare with a braid down the back
    P.fill([[-9, -78], [-7, -89], [2, -94], [10, -88], [16, -82], [14, -76], [6, -71], [-5, -71]], S);
    if (kind === 1) {
      P.fill([[-8, -90], [2, -97], [8, -91], [0, -87], [-7, -80], [-14, -70], [-18, -58 + sway, 1], [-13, -74]], { ...S, col: "#e0d4dc" });
      stick([10, -46], [34, -100], 3.4); P.fill([[28, -100, 1], [46, -118], [54, -90], [36, -88, 1]], { ...S, col: "#b4b8d0" });
    } else P.fill([[-11, -83, 1], [-7, -94], [1, -101, 1], [9, -93], [13, -85, 1]], { ...S, col: "#8a86a8" });
    if (kind === 3) P.fill([[14, -66, 1], [48, -106], [52, -112, 1], [50, -101], [19, -61, 1]], { ...S, col: "#c4c8dc" });
    const up = kind === 3 ? -20 : 0, sx = 8 + 4 * r(4) + (kind === 3 ? 6 : 0), R = 14 + 5 * r(5);
    P.fill(circle(sx, -53 + up, R), { ...S, col: r(6) > 0.5 ? "#6a3a44" : "#3a4266", shade: ink, shadeW: 7 * k });
    P.fill(circle(sx, -53 + up, 4, 8), { ...S, col: "#d9a94a" });
  });
}
