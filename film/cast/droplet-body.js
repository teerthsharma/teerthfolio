// Droplet's clothes and hands, in the head's own coords (head centre 640, 235; the boots stand on y = 1290).
import { curve, mix } from "../painter.js";
import { flip } from "./seal-head.js";
import { INK, lens, ring } from "./droplet-drops.js";

const WHITE = { base: "#fbf7ff", shade: "#bfb2e6", deep: "#8f7ec2" };
const DARK = { base: "#382356", lit: "#5a3a78", deep: "#1f1234" };
const GOLD = { lit: "#ffecad", base: "#f2b646", dark: "#9c5c2e" };
const PAW = { lit: "#cfc5cf", base: "#aca1b2", dark: "#7a6d90", pad: "#f79ab4" };
const BOTH = [(p) => p, flip];
const cloth = (rim) => ({ col: WHITE.base, col2: "#e9e0fb", grad: [640, 420, 640, 1000], shade: WHITE.shade, shadeW: 30, ink: INK, inkW: 3.2, inkV: 0.6, tex: 0.12, rim, rimW: 7, rimDir: [0.85, -0.5] });
const button = (P, x, y, r) => {
  P.fill(ring(x, y, r, r, 12), { col: GOLD.base, shade: GOLD.dark, shadeW: r * 0.8, ink: INK, inkW: 2.2 });
  P.fill(ring(x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.3, 8), { col: GOLD.lit, wob: 0 });
};

// legs, boots, coat tails. flare spreads the tails, wind moves them
function lower(P, o) {
  const { rim } = o;
  for (const m of BOTH) {
    const foot = (pts) => pts.map(([x, y, c]) => [x - 26, y, c]);
    P.fill(m([[540, 690, 1], [640, 690, 1], [626, 880], [600, 1040], [596, 1190, 1], [532, 1190, 1], [532, 1040], [544, 880]]), { col: DARK.base, col2: DARK.deep, grad: [590, 760, 590, 1150], shade: DARK.deep, shadeW: 22, ink: INK, inkW: 3, rim, rimW: 5, rimDir: [1, -0.2] });
    P.line(m([[542, 1010], [566, 1028], [592, 1022]]), [0, 3, 0], INK);
    const boot = m(foot([[550, 1140, 1], [624, 1140, 1], [620, 1228], [624, 1260], [630, 1290, 1], [512, 1290, 1], [520, 1264], [556, 1240], [552, 1190]]));
    P.fill(boot, { col: "#7c3658", col2: "#4a1f45", grad: [590, 1160, 590, 1290], shade: "#331438", shadeW: 18, ink: INK, inkW: 3.2, rim, rimW: 5 });
    P.fill(m(foot([[512, 1274, 1], [630, 1274, 1], [630, 1291, 1], [512, 1291, 1]])), { col: DARK.deep });
    P.fill(m(foot([[542, 1128], [632, 1128], [630, 1168], [588, 1178], [546, 1168]])), { ...cloth(rim), grad: [590, 1130, 590, 1180], shadeW: 14 });
    P.line(m(foot([[554, 1210], [590, 1220], [621, 1212]])), [7, 7, 7], GOLD.dark); button(P, m(foot([[590, 1220]]))[0][0], 1220, 9);
    P.line(m(foot([[560, 1252], [578, 1244], [598, 1246]])), [0, 4, 0], "#c86a8c");
  }
}
const sway = (o) => { const { t = 0, wind = 1, flare = 0 } = o; return (x, y) => { const k = Math.max(0, y - 706) / 330, s = x < 640 ? -1 : 1; return [x + k * (wind * (13 * Math.sin(t * 3.1 - y * 0.012) + 7 * Math.sin(t * 5.3 + x * 0.02)) + k * flare * (s < 0 ? -190 : 100)), y - k * k * (flare * (s < 0 ? 120 : 50) + 6 * wind * Math.sin(t * 3.7 + x * 0.03))]; }; };
function tails(P, o) {
  const { rim } = o;
  P.with(sway(o), () => {
    // the back of the coat, seen between and beyond the tails, lined in rose
    const back = [[500, 700], [780, 700], [868, 920], [930, 1090, 1], [820, 1066], [748, 1130, 1], [700, 960], [640, 900], [580, 960], [532, 1130, 1], [460, 1066], [350, 1090, 1], [412, 920]];
    P.fill(back, { col: "#e65a92", col2: "#8c2a68", grad: [640, 730, 640, 1110], shade: "#5a1a52", shadeW: 24, ink: INK, inkW: 3.2, rim: o.rim, rimW: 7 });
    for (const q of [[[470, 760], [430, 920], [372, 1066]], [[810, 760], [850, 920], [908, 1066]], [[520, 780], [500, 940], [528, 1100]], [[760, 780], [780, 940], [750, 1100]]]) P.line(q, [0, 4, 0], "#6c2060", { clip: back });
    P.line([[350, 1090], [460, 1066], [532, 1130]], [4, 5, 4], GOLD.base); P.line([[748, 1130], [820, 1066], [930, 1090]], [4, 5, 4], GOLD.base);
    for (const m of BOTH) {
      const tail = m([[490, 700, 1], [606, 706, 1], [598, 800], [568, 920], [536, 1024, 1], [470, 1002, 1], [402, 1040, 1], [386, 990], [430, 890], [468, 790]]);
      P.fill(tail, cloth(rim));
      // the lining shows where the tail turns over
      P.fill(m([[606, 706, 1], [598, 800], [568, 920], [536, 1024, 1], [516, 1012], [548, 910], [574, 800], [578, 706]]), { col: "#ff7aa8", col2: "#c43c78", grad: [590, 720, 540, 1020], ink: INK, inkW: 2.4 });
      P.line(m([[578, 712], [574, 800], [548, 910], [516, 1012]]), [4, 4, 4, 3], GOLD.base);
      P.line(m([[534, 1008], [470, 990], [410, 1022]]), [3, 4, 3], GOLD.base, { clip: tail });
      for (const [q, a] of [[[[520, 726], [500, 850], [470, 990], [490, 860]], 1], [[[560, 730], [548, 860], [512, 1000], [530, 850]], 0.8], [[[478, 740], [440, 880], [394, 1000], [452, 850]], 0.9]]) P.fill(m(q), { clip: tail, col: WHITE.shade, a1: a });
      for (const q of [[[522, 730], [506, 850], [474, 970]], [[470, 760], [444, 870], [412, 940]], [[566, 760], [554, 860]]]) P.line(m(q), [0, 2.6, 0], WHITE.deep, { clip: tail });
      // pocket
      const flap = m([[454, 806, 1], [554, 818, 1], [548, 852], [502, 870, 1], [448, 840]]);
      P.fill(m([[458, 840], [546, 852], [536, 918], [446, 900]]), { clip: tail, col: WHITE.base, ink: WHITE.deep, inkW: 2.2 });
      P.fill(flap, { ...cloth(rim), shadeW: 9 });
      button(P, m([[501, 844]])[0][0], 844, 8);
    }
  });
}
function torso(P, o) {
  const { rim } = o;
  const body = [...[[640, 380], [588, 392], [536, 406], [488, 424], [452, 452], [444, 494], [462, 570], [486, 645], [492, 712]], ...flip([[492, 712], [486, 645], [462, 570], [444, 494], [452, 452], [488, 424], [536, 406], [588, 392]])];
  P.fill(body, cloth(rim));
  const C = { clip: body };
  for (const m of BOTH) {
    P.fill(m([[452, 500], [500, 520], [530, 600], [540, 712], [486, 712], [478, 620]]), { ...C, col: WHITE.shade, a1: 0.75 });
    P.fill(m([[520, 500], [604, 540], [640, 532], [640, 566], [580, 570], [530, 530]]), { ...C, col: WHITE.shade, a1: 0.7 });
    for (const q of [[[476, 530], [520, 570], [534, 650]], [[500, 660], [540, 684], [590, 694]], [[556, 540], [566, 600], [558, 660]]]) P.line(m(q), [0, 2.8, 0], WHITE.deep, C);
  }
  // the dark vest in the opening, and the placket
  P.fill([[566, 420, 1], [714, 420, 1], [668, 520], [640, 574, 1], [612, 520]], { col: DARK.base, col2: DARK.lit, grad: [640, 430, 640, 560], ink: INK, inkW: 2.6 });
  for (const x of [624, 656]) P.line([[x, 470], [mix(x, 640, 0.7), 552]], [2.2, 2.2], DARK.deep);
  P.line([[640, 570], [642, 640], [640, 706]], [3.4, 3, 3.4], INK);
  P.line([[649, 578], [651, 640], [649, 704]], [2, 2, 2], GOLD.base);
  for (const y of [596, 650]) for (const x of [590, 694]) button(P, x, y, 11);
  // satchel strap across the chest
  const S = [[790, 436], [716, 528], [622, 632], [500, 706]];
  P.line(S, [38, 34, 34, 34], INK); P.line(S, [32, 28, 28, 28], "#8c3f66"); P.line(S.map(([x, y]) => [x - 5, y - 6]), [3, 3, 3, 3], "#d9739a"); P.line(S.map(([x, y]) => [x + 5, y + 6]), [1.8, 1.8, 1.8, 1.8], GOLD.lit, { a1: 0.8 });
  P.fill([[668, 560, 1], [700, 532, 1], [728, 564, 1], [696, 592, 1]], { col: GOLD.base, shade: GOLD.dark, shadeW: 8, ink: INK, inkW: 2.6 });
  P.fill([[684, 562, 1], [700, 548, 1], [714, 564, 1], [698, 578, 1]], { col: "#8c3f66", ink: INK, inkW: 1.8 });
  // belt
  P.fill([[488, 696, 1], [640, 706], [792, 696, 1], [796, 744, 1], [640, 756], [484, 744, 1]], { col: DARK.base, col2: DARK.deep, grad: [640, 700, 640, 750], ink: INK, inkW: 3, rim, rimW: 4, rimDir: [0, -1] });
  P.line([[490, 712], [640, 722], [790, 712]], [2, 2, 2], "#8a62a8");
  P.fill([[608, 700], [672, 700], [676, 752], [640, 758], [604, 752]], { col: GOLD.base, shade: GOLD.dark, shadeW: 12, ink: INK, inkW: 3 });
  lens(P, 640, 728, 17, { tint: "rose" });
}

// the throat: a dark high neck under the big collar
function neck(P) {
  const q = [[548, 318], [578, 340], [612, 352], [640, 354], [668, 352], [702, 340], [732, 318], [740, 420], [640, 452], [540, 420]];
  P.fill(q, { col: DARK.base, col2: DARK.lit, grad: [640, 440, 640, 376], ink: INK, inkW: 3, shade: DARK.deep, shadeW: 16, light: [0, 1] });
  for (const x of [576, 608, 640, 672, 704]) P.line([[x, 362 - Math.abs(x - 640) * 0.16], [mix(x, 640, 0.15), 430]], [0, 2.4, 0], DARK.deep, { clip: q });
}
export function collar(P, o = {}) {
  const { rim } = o;
  neck(P);
  for (const m of BOTH) {
    const q = m([[566, 340, 1], [552, 386], [562, 418], [596, 450], [634, 524, 1], [568, 498], [518, 516, 1], [508, 468], [414, 492, 1], [452, 424], [480, 362], [496, 296, 1], [534, 330]]);
    P.fill(q.map(([x, y, c]) => [x, y + 10, c]), { col: "#4a2a70", a1: 0.4, soft: 8 });
    P.fill(q, { ...cloth(rim), grad: [640, 340, 640, 510], shadeW: 18, rimDir: [m === flip ? 1 : -1, -0.3], rimW: 6 });
    P.fill(m([[502, 302], [536, 332], [568, 344], [554, 390], [564, 420], [598, 456], [632, 520], [594, 488], [530, 430], [508, 370]]), { clip: q, col: "#a898da" });
    P.line(m([[496, 308], [482, 364], [456, 426], [424, 488], [506, 466], [520, 508], [570, 490], [624, 514]]).map((p) => [p[0], p[1], 1]), [4, 5.5, 6, 5.5, 4, 5, 5, 3], GOLD.base);
    P.line(m([[508, 370], [530, 430], [594, 488]]), [0, 3, 0], WHITE.deep, { clip: q });
    // shoulder strap
    P.fill(m([[424, 500], [494, 476], [502, 500], [436, 530]]), { ...cloth(rim), shadeW: 8 });
    button(P, m([[484, 490]])[0][0], 490, 7.5);
  }
  // the drop brooch
  P.fill([[640, 450, 1], [662, 478], [658, 498], [640, 506], [622, 498], [618, 478]], { col: GOLD.base, shade: GOLD.dark, shadeW: 9, ink: INK, inkW: 2.6 });
  lens(P, 640, 488, 11.5, { tint: "rose", tail: 1, glow: 0.5 });
}

// a tube along joints, widths spread along it: sleeves
function tube(joints, W) {
  const c = curve(joints, false, 16), L = [], R = [];
  c.forEach(([x, y], i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    const u = (i / (c.length - 1)) * (W.length - 1), k = Math.min(W.length - 2, Math.floor(u)), w = mix(W[k], W[k + 1], u - k) / 2;
    L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]);
  });
  return [...L, ...R.reverse()];
}
function sleeve(P, sh, el, wr, o) {
  const q = tube([sh, el, wr], [96, 78, 60]), at = (k) => [mix(wr[0], el[0], k), mix(wr[1], el[1], k)];
  const light = [wr[0] > 640 ? 0.75 : -0.75, -0.66];
  P.fill(q.map(([x, y]) => [x - (wr[0] > 640 ? 13 : -13), y + 10]), { col: "#5c3f92", a1: 0.3, soft: 8 });
  P.fill(q, { ...cloth(o.rim), col: "#f3eeff", col2: "#ddd2f8", grad: [...sh, ...wr], shadeW: 30, light, inkW: 4 });
  const dx = el[0] - sh[0], dy = el[1] - sh[1], l = Math.hypot(dx, dy) || 1;
  for (const k of [-1, 0, 1]) P.line([[el[0] - 30 + k * 9, el[1] + k * 18], [el[0] + (k * dx) / l * 14, el[1] + (k * dy) / l * 14 - 4], [el[0] + 26, el[1] - 16 + k * 14]], [0, 3, 0], WHITE.deep, { clip: q });
  // turned-back cuff
  const c = tube([at(0.42), at(0.02)], [80, 84]);
  P.fill(c, { ...cloth(o.rim), grad: [...at(0.42), ...at(0)], shadeW: 16, col: "#efe8ff", col2: WHITE.base });
  P.line([at(0.36), at(0.34)].map(([x, y], i) => [x + (i ? 36 : -36), y]), [0, 4, 0], GOLD.base, { clip: c });
  button(P, ...at(0.2), 7.5);
}

// ---- hands: local coords, the wrist at 0, 0, fingers up. s: size; m: -1 mirrors; a: turn ------------------------------------------
const rig = (x, y, s, m, a) => (px, py) => [x + (px * m * Math.cos(a) - py * Math.sin(a)) * s, y + (px * m * Math.sin(a) + py * Math.cos(a)) * s, s];
// line widths follow the rig by themselves; a fill's ink has to be told the size
const skin = (s) => ({ col: PAW.lit, col2: PAW.base, grad: [0, 0, 0, 0], shade: PAW.dark, shadeW: 15 * s, ink: INK, inkW: Math.max(1, 2.8 * Math.sqrt(s)), inkV: 0.6, tex: 0.22 });
const pad = (P, x, y, rx, ry, clip) => { P.fill(ring(x, y, rx, ry, 10), { col: PAW.pad, clip }); P.fill(ring(x - rx * 0.25, y - ry * 0.3, rx * 0.35, ry * 0.28, 6), { col: "#ffd3de", clip }); };

const finger = (bx, by, a, len, w) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)], at = (l, k) => [bx + d[0] * l + n[0] * w * k, by + d[1] * l + n[1] * w * k];
  return [at(0, -0.5), at(len * 0.55, -0.44), at(len * 0.95, -0.48), at(len + w * 0.3, -0.24), at(len + w * 0.3, 0.24), at(len * 0.95, 0.48), at(len * 0.55, 0.44), at(0, 0.5)];
};
const FINGERS = [[-58, -52, -0.92, 62, 40], [-41, -116, -0.2, 72, 31], [-7, -124, -0.02, 86, 32], [27, -119, 0.15, 77, 31], [55, -101, 0.37, 54, 27]];
// an open paw-hand, palm to the viewer. wet: how much of the fingers is still water
export function openHand(P, x, y, o = {}) {
  const { s = 1, m = 1, a = 0, wet = 0.5, t = 0 } = o;
  P.with(rig(x, y, s, m, a), () => {
    const [th, ...four] = FINGERS.map((f) => finger(...f));
    const q = [[-36, 26, 1], [-44, -4], [-60, -26], ...th, [-56, -100, 1], ...four.flatMap((f, i) => (i < 3 ? [...f, [[-24, -124], [10, -126], [42, -112]][i].concat(1)] : f)), [66, -66], [56, -24], [38, 26, 1]];
    P.fill(q, { ...skin(s), grad: [...rig(x, y, s, m, a)(0, 0).slice(0, 2), ...rig(x, y, s, m, a)(0, -200).slice(0, 2)], col: PAW.base, col2: PAW.lit });
    const C = { clip: q };
    P.fill([[-60, -30], [-30, -54], [-18, -20], [-10, 30], [-50, 30]], { ...C, col: PAW.dark, a1: 0.45, soft: 6 * s });
    if (wet > 0) P.fill([[-150, -160], [-60, -138], [0, -158], [70, -132], [150, -150], [150, -300], [-150, -300]], { ...C, col: "#8ff5cc", a1: 0.75 * wet, soft: 30 * s });
    // creases
    for (const c of [[[-44, -34], [-24, -66], [-22, -106]], [[-36, -88], [-6, -76], [34, -92], [52, -96]], [[-30, -64], [6, -52], [38, -62]], [[-30, 8], [0, 2], [30, 8]]]) P.line(c, [0, 2.6, 0], PAW.dark, C);
    for (const [bx, by, ang, len] of FINGERS) { const d = [Math.sin(ang), -Math.cos(ang)]; for (const k of [0.45, 0.14]) P.line([[bx + d[0] * len * k - 10, by + d[1] * len * k + 2], [bx + d[0] * len * k + 1, by + d[1] * len * k + 6], [bx + d[0] * len * k + 11, by + d[1] * len * k + 1]], [0, 2, 0], INK, { ...C, a1: 0.55 }); pad(P, bx + d[0] * len * 0.86, by + d[1] * len * 0.86, 9, 11, q); }
    pad(P, 4, -34, 27, 20, q);
    // the water sheen along the edge
    P.line([[-30, -130], [-26, -180], [-20, -194]], [0, 4, 0], "#ffffff", { ...C, a1: 0.85 * wet });
    P.line([[46, -20], [58, -60], [54, -94]], [0, 5, 0], "#e9fff6", { ...C, a1: 0.8 });
  });
  if (wet > 0) FINGERS.forEach(([bx, by, ang, len], i) => { const u = (t * 0.55 + i * 0.37) % 1, [X, Y] = rig(x, y, s, m, a)(bx + Math.sin(ang) * (len + 14), by - Math.cos(ang) * (len + 14)); lens(P, X + 3 * Math.sin(t * 2 + i), Y - (10 + 46 * u) * s, (7 - 5 * u) * s * wet, { tail: 0.5 }); });
}
// one finger raised. The tip is at local -18, -170
export function pointHand(P, x, y, o = {}) {
  const { s = 1, m = 1, a = 0, glow = 1, drop = true, t = 0 } = o;
  const f = rig(x, y, s, m, a);
  P.with(f, () => {
    const q = [[-26, 26, 1], [-32, -2], [-43, -34], [-40, -62], [-34, -76], [-35, -112], [-32, -150], [-25, -166], [-15, -168], [-7, -158], [-5, -122], [-3, -88, 1], [6, -97], [19, -95], [24, -83, 1], [32, -89], [44, -82], [44, -68, 1], [52, -63], [54, -49], [48, -37], [49, -22], [36, -2], [30, 26, 1]];
    P.fill(q, { ...skin(s), grad: [...f(0, 0).slice(0, 2), ...f(0, -170).slice(0, 2)], col: PAW.base, col2: PAW.lit });
    const C = { clip: q };
    for (const c of [[[-3, -90], [3, -70], [2, -56]], [[24, -84], [27, -66], [24, -52]], [[44, -68], [43, -54], [38, -44]]]) P.line(c, [2.6, 2.2, 0], INK, C);
    P.fill([[10, -46], [52, -56], [56, -10], [34, 30], [12, 30], [24, -16]], { ...C, col: PAW.dark, a1: 0.6 });
    for (const y of [-112, -84]) P.line([[-31, y], [-21, y + 4], [-9, y - 1]], [0, 2, 0], INK, { ...C, a1: 0.6 });
    const thumb = [[-44, -26], [-38, -48], [-18, -60], [8, -60], [21, -51], [17, -39], [-2, -38], [-14, -26], [-20, -6], [-34, -6]];
    P.fill(thumb, { ...skin(s), grad: [...f(-30, -20).slice(0, 2), ...f(10, -60).slice(0, 2)], col: PAW.base, col2: PAW.lit, shadeW: 9 * s });
    P.line([[-24, -42], [-10, -46], [2, -46]], [0, 2, 0], INK, { clip: thumb, a1: 0.6 });
    P.fill([[-27, -157], [-20, -163], [-13, -157], [-14, -140], [-20, -136], [-26, -141]], { col: "#ffd9e4", ink: INK, inkW: 1.8 * Math.sqrt(s) });
  });
  if (drop) { const [X, Y] = f(-19, -204); lens(P, X, Y + 3 * Math.sin(t * 4) * s, 17 * s, { tail: 0.4, glow }); }
}
// a mirrored pair close up, as the drop sees them: its first look. a: how far they have come up (0..1)
export function newHands(P, o = {}) {
  const { t = 0, rise = 1, rim = "#ffd27a" } = o;
  const y = 640 + 260 * (1 - rise) + 5 * Math.sin(t * 2);
  for (const [m, x] of [[1, 420], [-1, 860]]) {
    const wx = x + (1 - m) * 0, wy = y + (m > 0 ? 0 : 8), a = 0.2 * m;
    const elbow = [x - m * 210, 990], wrist = [wx - Math.sin(a) * -10, wy + 30], q = tube([elbow, wrist], [330, 190]);
    P.fill(q, { ...cloth(rim), grad: [...elbow, ...wrist], shadeW: 50, inkW: 4.5 });
    P.line([[wrist[0] - 80, wrist[1] + 90], [wrist[0] - 10, wrist[1] + 66], [wrist[0] + 70, wrist[1] + 108]], [0, 6, 0], WHITE.deep, { clip: q });
    openHand(P, wx, wy, { s: 2.15, m, a, t: t + (1 - m), wet: o.wet ?? 0.6 });
    const c = tube([[wrist[0] - m * 34, wrist[1] + 88], [wrist[0] - m * 2, wrist[1] - 4]], [222, 196]);
    P.fill(c, { ...cloth(rim), grad: [wrist[0], wrist[1] + 80, wrist[0], wrist[1]], shadeW: 30, inkW: 4.5 });
    P.line([[wrist[0] - 100, wrist[1] + 40], [wrist[0] - m * 14, wrist[1] + 58], [wrist[0] + 100, wrist[1] + 36]], [8, 9, 8], GOLD.base, { clip: c });
    button(P, wrist[0] - m * 46, wrist[1] + 22, 15);
  }
}

// ---- the body, under the head. pose: "rest" | "raise" (one finger up) | "look" (both palms) -------------------------------------
export function legs(P, o) { lower(P, o); }
export function body(P, o = {}) {
  const { pose = "rest" } = o;
  if (o.legs !== false) lower(P, o);
  tails(P, o);
  torso(P, o);
}
export function arms(P, o = {}) {
  const { pose = "rest", t = 0, glow = 1 } = o, b = 2.5 * Math.sin(t * 2.1);
  const rest = (m) => {
    const p = (x, y) => [m > 0 ? x : 1280 - x, y];
    sleeve(P, p(494, 470), p(430, 596), p(408, 712 + b), o);
    openHand(P, ...p(406, 716 + b), { s: 0.5, m, a: Math.PI + 0.12 * m, wet: 0, t });
  };
  if (pose === "look") {
    for (const m of [1, -1]) { const p = (x, y) => [m > 0 ? x : 1280 - x, y]; sleeve(P, p(492, 470), p(418, 632), p(532, 596 + b), o); openHand(P, ...p(540, 584 + b), { s: 0.62, m, a: 0.28 * m, wet: 0.6, t }); }
    return;
  }
  rest(1);
  if (pose === "raise") {
    sleeve(P, [786, 468], [934, 556], [944, 420 + b], o);
    pointHand(P, 944, 416 + b, { s: 1.22, m: -1, a: 0.06, glow, t });
  } else rest(-1);
}
// the body's flat shapes, for silhouettes
export const BODY_SILHOUETTE = [
  [[524, 326], [640, 380], [756, 326], [830, 440], [838, 494], [794, 645], [788, 712], [636, 712], [492, 712], [486, 645], [442, 494], [450, 440]],
  [[490, 700], [790, 700], [850, 890], [894, 990], [878, 1040], [810, 1002], [744, 1024], [682, 800], [640, 712], [598, 800], [536, 1024], [470, 1002], [402, 1040], [386, 990], [430, 890]],
  [[540, 690], [640, 690], [600, 1040], [604, 1290], [486, 1290], [532, 1190], [544, 880]],
  [[640, 690], [740, 690], [736, 880], [748, 1190], [794, 1290], [676, 1290], [680, 1040]],
  [[500, 700], [780, 700], [930, 1090], [820, 1066], [748, 1130], [640, 900], [532, 1130], [460, 1066], [350, 1090]],
];
