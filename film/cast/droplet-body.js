// Droplet's clothes and hands, in the head's own coords (head centre 640, 235; the boots stand on y = 1290).
import { curve, mix } from "../painter.js";
import { flip } from "./seal-head.js";
import { INK, lens, ring } from "./droplet-drops.js";

const WHITE = { base: "#fbf7ff", shade: "#bfb2e6", deep: "#8f7ec2" };
const DARK = { base: "#382356", lit: "#5a3a78", deep: "#1f1234" };
const GOLD = { lit: "#ffecad", base: "#f2b646", dark: "#9c5c2e" };
const PAW = { lit: "#fffaf5", base: "#e9e0ee", dark: "#ab9cc8" };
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
    const stance = (pts) => pts.map(([x, y, c]) => [x - Math.max(0, y - 700) * 0.1, y, c]), foot = (pts) => stance(pts.map(([x, y, c]) => [x - 16, y, c]));
    P.fill(m(stance([[520, 690, 1], [642, 690, 1], [638, 860], [624, 990], [632, 1092], [602, 1152, 1], [536, 1152, 1], [512, 1092], [524, 990], [516, 860]])), { col: DARK.base, col2: DARK.deep, grad: [590, 760, 590, 1150], shade: DARK.deep, shadeW: 22, ink: INK, inkW: 3, rim, rimW: 5, rimDir: [1, -0.2] });
    for (const q of [[[540, 990], [566, 1012], [600, 1004]], [[532, 1096], [560, 1124], [552, 1148]], [[618, 1092], [594, 1120], [598, 1148]], [[534, 790], [570, 850], [566, 920]]]) P.line(m(stance(q)), [0, 3.4, 0], INK);
    const boot = m(foot([[550, 1140, 1], [624, 1140, 1], [622, 1224], [628, 1266], [612, 1292], [560, 1298], [510, 1292], [492, 1270], [504, 1242], [546, 1224], [552, 1188]]));
    P.fill(boot, { col: "#7c3658", col2: "#4a1f45", grad: [590, 1160, 590, 1290], shade: "#331438", shadeW: 18, ink: INK, inkW: 3.2, rim, rimW: 5 });
    P.line(m(foot([[498, 1274], [556, 1282], [622, 1272]])), [5, 6, 5], DARK.deep, { clip: boot });
    P.fill(m(foot([[542, 1128], [632, 1128], [630, 1168], [588, 1178], [546, 1168]])), { ...cloth(rim), grad: [590, 1130, 590, 1180], shadeW: 14 });
    P.line(m(foot([[554, 1210], [590, 1220], [621, 1212]])), [7, 7, 7], GOLD.dark); button(P, m(foot([[590, 1220]]))[0][0], 1220, 9);
    P.line(m(foot([[466, 1272], [500, 1250], [548, 1238]])), [0, 6, 0], "#d87a9c", { clip: boot });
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
  // the explorer's satchel, where the strap ends
  const bag = [[412, 716], [530, 708], [544, 800], [530, 852], [430, 864], [402, 832]];
  P.fill(bag, { col: "#a44d74", col2: "#6c2a58", grad: [470, 720, 470, 860], shade: "#451a42", shadeW: 22, ink: INK, inkW: 3.4, rim, rimW: 6 });
  P.fill([[406, 712, 1], [534, 704, 1], [540, 768], [478, 800, 1], [408, 772]], { col: "#c0618a", shade: "#7c3260", shadeW: 14, ink: INK, inkW: 3 });
  P.line([[416, 724], [420, 764], [478, 787], [530, 760], [527, 718]], [2, 2, 2, 2, 2], GOLD.lit, { a1: 0.85 });
  button(P, 477, 786, 12);
}

// no throat: the pale head runs straight down under the collar. chin: painted over the face, to lose its outline
export function neck(P, chin = false) {
  if (chin) return P.fill([[540, 368], [590, 364], [640, 368], [690, 364], [740, 368], [736, 440], [640, 470], [544, 440]], { col: "#f9f2f2", soft: 5 });
  P.fill([[512, 312], [560, 350], [640, 366], [720, 350], [768, 312], [756, 440], [640, 478], [524, 440]], { col: "#f9f2f2" });
}
export function collar(P, o = {}) {
  const { rim } = o;
  for (const m of BOTH) {
    const q = m([[566, 340, 1], [552, 386], [562, 418], [596, 450], [634, 524, 1], [574, 506], [512, 548, 1], [488, 506], [430, 556, 1], [396, 530], [414, 468], [458, 418], [480, 362], [496, 296, 1], [534, 330]]);
    P.fill(q.map(([x, y, c]) => [x, y + 10, c]), { col: "#4a2a70", a1: 0.4, soft: 8 });
    P.fill(q, { ...cloth(rim), grad: [640, 340, 640, 510], shadeW: 18, rimDir: [m === flip ? 1 : -1, -0.3], rimW: 6 });
    P.fill(m([[502, 302], [536, 332], [568, 344], [554, 390], [564, 420], [598, 456], [632, 520], [594, 488], [530, 430], [508, 370]]), { clip: q, col: "#a898da" });
    P.line(m([[496, 308], [482, 364], [458, 420], [416, 470], [398, 528], [430, 552], [486, 508], [512, 544], [572, 502], [624, 516]]).map((p) => [p[0], p[1], 1]), [4, 5.5, 6, 6, 5.5, 5, 5, 6, 5, 3], GOLD.base);
    P.line(m([[508, 370], [530, 430], [594, 488]]), [0, 3, 0], WHITE.deep, { clip: q });
    for (const l of [[[470, 420], [446, 470], [424, 532]], [[506, 430], [498, 476], [512, 530]]]) P.line(m(l), [0, 3, 0], WHITE.deep, { clip: q });
    button(P, m([[436, 508]])[0][0], 508, 9);
  }
  // the drop brooch
  P.fill([[640, 450, 1], [662, 478], [658, 498], [640, 506], [622, 498], [618, 478]], { col: GOLD.base, shade: GOLD.dark, shadeW: 9, ink: INK, inkW: 2.6 });
  lens(P, 640, 488, 11.5, { tint: "rose", tail: 1, glow: 0.5 });
}

// a tube along joints, widths spread along it: sleeves
export function tube(joints, W, cap = false) {
  const c = curve(joints, false, 16), L = [], R = [];
  c.forEach(([x, y], i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    const u = (i / (c.length - 1)) * (W.length - 1), k = Math.min(W.length - 2, Math.floor(u)), w = mix(W[k], W[k + 1], u - k) / 2;
    L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]);
  });
  const [x0, y0] = c[0], a0 = Math.atan2(L[0][1] - y0, L[0][0] - x0), round = cap ? [0.75, 0.5, 0.25].map((u) => [x0 + (Math.cos(a0 + Math.PI * u) * W[0]) / 2, y0 + (Math.sin(a0 + Math.PI * u) * W[0]) / 2]) : [];
  return [...L, ...R.reverse(), ...round];
}
function sleeve(P, sh, el, wr, o) {
  const q = tube([sh, el, wr], [88, 80, 62], true), at = (k) => [mix(wr[0], el[0], k), mix(wr[1], el[1], k)];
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

// a raised arm: upper arm wide at a seamed shoulder, forearm over it, so the elbow breaks
export function bentArm(P, sh, el, wr, o = {}) {
  const lit = { ...cloth(o.rim), col: "#f3eeff", col2: "#ddd2f8", shadeW: 30, inkW: 4.5 };
  const upper = tube([sh, el], [118, 92]), fore = tube([el, wr], [100, 66], true), at = (k) => [mix(wr[0], el[0], k), mix(wr[1], el[1], k)];
  P.fill(upper, { ...lit, grad: [...sh, ...el] });
  P.fill(fore, { ...lit, grad: [...el, ...wr] });
  for (const k of [-1, 1]) P.line([[el[0] - 34, el[1] + k * 8 - 6], [el[0] - 4, el[1] + k * 17], [el[0] + 20, el[1] + k * 27 - 8]], [0, 5, 0], WHITE.deep, { clip: fore });
  const dx = el[0] - sh[0], dy = el[1] - sh[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], s = [sh[0] + (dx / l) * 22, sh[1] + (dy / l) * 22];
  const seam = [[s[0] + n[0] * 62, s[1] + n[1] * 62], [s[0] + (dx / l) * 20, s[1] + (dy / l) * 20], [s[0] - n[0] * 62, s[1] - n[1] * 62]];
  P.line(seam, [5, 8, 5], INK, { clip: upper });
  P.line(seam.map(([x, y]) => [x + (dx / l) * 13, y + (dy / l) * 13]), [4, 6, 4], GOLD.base, { clip: upper });
  const c = tube([at(0.4), at(0.02)], [80, 92]);
  P.fill(c, { ...cloth(o.rim), grad: [...at(0.4), ...at(0)], shadeW: 16, col: "#efe8ff", col2: WHITE.base });
  button(P, ...at(0.2), 7.5);
}

// ---- hands: local coords, the wrist at 0, 0, fingers up. s: size; m: -1 mirrors; a: turn ------------------------------------------
const rig = (x, y, s, m, a) => (px, py) => [x + (px * m * Math.cos(a) - py * Math.sin(a)) * s, y + (px * m * Math.sin(a) + py * Math.cos(a)) * s, s];
// line widths follow the rig by themselves; a fill's ink has to be told the size
const skin = (s) => ({ col: PAW.lit, col2: PAW.base, grad: [0, 0, 0, 0], shade: PAW.dark, shadeW: 15 * s, ink: INK, inkW: Math.max(1, 2.8 * Math.sqrt(s)), inkV: 0.6, tex: 0.22 });
// the water still in the fingertips
const tips = (P, q, s, y = -140) => P.fill([[-150, y - 10], [-60, y + 12], [0, y - 8], [70, y + 18], [150, y], [150, -300], [-150, -300]], { clip: q, col: "#7df0c6", a1: 0.85, soft: 26 * s });
const TOES = [[-32, -172], [8, -188], [46, -166]];
// an open flipper-mitten, palm to the viewer. wet: how much of the edge is still water
export function openHand(P, x, y, o = {}) {
  const { s = 1, m = 1, a = 0, wet = 0.5, t = 0, curl = 0 } = o;
  const f = rig(x, y, s, m, a);
  // curl: the fingers fold toward the viewer, so they shorten and the mitten closes; below 0 they stretch wide
  const fist = curl > 0.45; // a fist is its own drawing: a warped open hand breaks up
  const bend = (px, py) => {
    if (fist) return [px, py]; const k = Math.min(1, Math.max(0, (-60 - py) / 110)); return [px * (1 + (curl < 0 ? -0.9 : -0.18) * curl * k), py + curl * k * (-60 - py) * 0.78]; };
  P.with(f, () => P.with(bend, () => {
    const q = fist ? [[-38, 26, 1], [-52, -10], [-62, -34], [-82, -52], [-84, -76], [-66, -86], [-52, -80], [-50, -104], [-34, -120], [-16, -110, 1], [-4, -130], [16, -128], [28, -112, 1], [44, -122], [62, -104], [68, -72], [66, -50], [52, -12], [38, 26, 1]] : [[-38, 26, 1], [-52, -10], [-62, -36], [-94, -56], [-104, -84], [-86, -96], [-60, -84], [-54, -108], [-54, -150], [-36, -172], [-16, -160, 1], [-6, -184], [12, -188], [28, -168, 1], [44, -172], [62, -148], [70, -100], [66, -50], [52, -12], [38, 26, 1]];
    P.fill(q, { ...skin(s), grad: [...f(0, 0).slice(0, 2), ...f(0, -200).slice(0, 2)], col: PAW.base, col2: PAW.lit });
    const C = { clip: q };
    P.fill([[-60, -30], [-30, -54], [-18, -20], [-10, 30], [-50, 30]], { ...C, col: PAW.dark, a1: 0.35, soft: 6 * s });
    tips(P, q, s);
    P.fill(ring(-104, -82, 30, 30, 10), { clip: q, col: "#7df0c6", a1: 0.85, soft: 14 * s });
    // the webbed fingers, two creases and no more
    for (const [bx, by] of fist ? [[-16, -110], [28, -112]] : [[-16, -160], [28, -168]]) P.line([[bx, by - 2], [bx - 1, by + 22], [bx - 4, by + 44]], [4, 2.6, 0], INK, C);
    // one oval pad and three beans
    P.fill(ring(3, -55, 28, 23, 16), { col: "#f59ab8", col2: "#c2689c", grad: [...f(0, -76).slice(0, 2), ...f(0, -30).slice(0, 2)], ink: "#7c4272", inkW: 1.6 * Math.sqrt(s), clip: q });
    for (const [bx, by] of fist ? [[-27, -94], [5, -101], [37, -92]] : [[-27, -104], [5, -115], [37, -102]]) P.fill(ring(bx, by, 10, fist ? 7 : 12, 10), { col: "#f59ab8", ink: "#7c4272", inkW: 1.3 * Math.sqrt(s), clip: q });
    P.fill(ring(-6, -62, 8, 5, 8), { col: "#ffdbe6", clip: q });
    P.line([[50, -22], [62, -62], [62, -108]], [0, 5, 0], "#ffffff", { ...C, a1: 0.9 });
  }));
  if (wet > 0 && curl < 0.3) TOES.forEach(([bx, by], i) => { const u = (t * 0.55 + i * 0.37) % 1, [X, Y] = f(bx, by - 14); lens(P, X + 3 * Math.sin(t * 2 + i), Y - (10 + 46 * u) * s, (7 - 5 * u) * s * wet, { tail: 0.5 }); });
}
// the mitten with one fingertip raised. The tip is at local -18, -170
export function pointHand(P, x, y, o = {}) {
  const { s = 1, m = 1, a = 0, glow = 1, drop = true, t = 0 } = o;
  const f = rig(x, y, s, m, a);
  P.with(f, () => {
    const q = [[-28, 26, 1], [-38, -4], [-46, -40], [-42, -76], [-36, -112], [-34, -150], [-25, -170], [-10, -168], [-3, -150], [-1, -112], [2, -92, 1], [22, -102], [44, -90], [56, -66], [54, -36], [40, -6], [32, 26, 1]];
    P.fill(q, { ...skin(s), grad: [...f(0, 0).slice(0, 2), ...f(0, -170).slice(0, 2)], col: PAW.base, col2: PAW.lit });
    tips(P, q, s, -124);
    const C = { clip: q };
    for (const c of [[[22, -100], [22, -82], [18, -68]], [[43, -88], [41, -74], [36, -62]]]) P.line(c, [3, 2.4, 0], INK, C);
    P.fill([[10, -46], [58, -56], [60, -10], [34, 30], [12, 30], [24, -16]], { ...C, col: PAW.dark, a1: 0.4 });
    const thumb = [[-44, -28], [-36, -54], [-14, -64], [10, -58], [16, -46], [0, -38], [-18, -26], [-28, -8], [-38, -8]];
    P.fill(thumb, { ...skin(s), grad: [...f(-30, -20).slice(0, 2), ...f(10, -60).slice(0, 2)], col: PAW.base, col2: PAW.lit, shadeW: 9 * s });
  });
  if (drop) { const [X, Y] = f(-19, -204); lens(P, X, Y + 3 * Math.sin(t * 4) * s, 17 * s, { tail: 0.4, glow }); }
}
// a mirrored pair close up, as the drop sees them: its first look. a: how far they have come up (0..1)
export function newHands(P, o = {}) {
  const { t = 0, rise = 1, rim = "#ffd27a", curl = [0, 0], turn = 0 } = o;
  const y = 590 + 260 * (1 - rise) + 5 * Math.sin(t * 2);
  for (const [m, x] of [[1, 386], [-1, 894]]) {
    // the right one works a drawing late, so the two never move as one stamp
    const late = m > 0 ? 0 : 1, wx = x + m * turn * 90, wy = y + (m > 0 ? 0 : 26) + 70 * Math.max(0, curl[late]), a = (0.07 + turn) * m;
    const elbow = [x - m * 330, 900], wrist = [wx - Math.sin(a) * -10, wy + 30], q = tube([elbow, wrist], [290, 170]);
    P.fill(q, { ...cloth(rim), grad: [...elbow, ...wrist], shadeW: 50, inkW: 4.5 });
    P.line([[wrist[0] - 80, wrist[1] + 90], [wrist[0] - 10, wrist[1] + 66], [wrist[0] + 70, wrist[1] + 108]], [0, 6, 0], WHITE.deep, { clip: q });
    openHand(P, wx, wy, { s: 1.85, m, a, t: t + (1 - m), wet: o.wet ?? 0.6, curl: curl[late] });
    const c = tube([[wrist[0] - m * 34, wrist[1] + 88], [wrist[0] - m * 2, wrist[1] - 4]], [222, 196]);
    P.fill(c, { ...cloth(rim), grad: [wrist[0], wrist[1] + 80, wrist[0], wrist[1]], shadeW: 30, inkW: 4.5 });
    P.line([[wrist[0] - 100, wrist[1] + 40], [wrist[0] - m * 14, wrist[1] + 58], [wrist[0] + 100, wrist[1] + 36]], [8, 9, 8], GOLD.base, { clip: c });
    button(P, wrist[0] - m * 46, wrist[1] + 22, 15);
  }
}

// ---- the body, under the head. pose: "rest" | "raise" (one finger up) | "look" (both palms) -------------------------------------
export function legs(P, o) { lower(P, o); }
// a hind flipper in the pup's cream and blue-grey: one root under the coat, two round lobes
const TAIL = [[660, 930], [760, 985], [846, 1052], [912, 1064], [968, 1034], [1002, 1054], [996, 1096], [948, 1124], [926, 1132, 1], [956, 1146], [990, 1186], [976, 1220], [928, 1218], [858, 1180], [770, 1120], [660, 1040]];
function tail(P, o) {
  const wag = 16 * Math.sin((o.t ?? 0) * 2.6);
  P.with((x, y) => [x, y - wag * Math.max(0, x - 780) / 200], () => {
    P.fill(TAIL, { col: "#dcd5e8", col2: "#9d9ac2", grad: [780, 1000, 970, 1200], shade: "#77739e", shadeW: 26, ink: INK, inkW: 4, rim: o.rim, rimW: 8 });
    for (const q of [[[884, 1100], [930, 1096], [976, 1068]], [[880, 1140], [926, 1162], [962, 1192]]]) P.line(q, [0, 4.5, 0], "#8d86b4", { clip: TAIL });
  });
}
export function body(P, o = {}) {
  tail(P, o);
  if (o.legs !== false) lower(P, o);
  tails(P, o);
  torso(P, o);
}
// the pointing arm, as drawn key poses: value, elbow, wrist, the hand's turn. -1 wound back across the body, 0 at rest,
// 1 finger to the sky, 1.25 thrown past it, 2 pointing off at the foe
const ARM = [[-1, [930, 610], [780, 632], -1.05], [0, [850, 596], [872, 712], 2.95], [0.5, [985, 590], [1085, 470], 0.95], [1, [968, 530], [986, 340], 0.08], [1.25, [952, 450], [968, 262], -0.16], [2, [985, 505], [1150, 455], 1.45]];
function armAt(v) {
  const i = Math.max(1, ARM.findIndex((k) => k[0] >= v)), A = ARM[i - 1], B = ARM[i], u = Math.min(1, Math.max(0, (v - A[0]) / (B[0] - A[0]))), at = (p, q) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
  return { el: at(A[1], B[1]), wr: at(A[2], B[2]), a: mix(A[3], B[3], u) };
}
// right: the viewer's right arm, else its mirror. smear: the value the arm swung from, drawn as one streak
function posed(P, v, right, o, smear) {
  const { t = 0, glow = 1 } = o, X = (x) => (right ? x : 1280 - x), M = ([x, y]) => [X(x), y], sh = [X(786), 468];
  const { el, wr, a } = armAt(v);
  if (smear !== undefined) {
    const arc = Array.from({ length: 10 }, (_, i) => { const k = armAt(mix(smear, v, i / 9)); return M([k.wr[0] + Math.sin(k.a) * 120, k.wr[1] - Math.cos(k.a) * 120]); });
    const edge = (side) => arc.map(([x, y], i) => { const p = arc[Math.max(0, i - 1)], q = arc[Math.min(9, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = side * 58 * (i / 9) ** 1.6; return [x - ((q[1] - p[1]) / l) * w, y + ((q[0] - p[0]) / l) * w]; });
    P.fill([...edge(1), ...edge(-1).reverse()].map(([x, y]) => [x, y, 1]), { col: "#eafff7", col2: "#74f0c2", grad: [...arc[9], ...arc[0]] });
    P.line(edge(0.45), [0, 6, 10], "#ffffff");
  }
  (v > 0.3 && v < 1.6 ? bentArm : sleeve)(P, sh, M(el), M(wr), o);
  if (o.palm || Math.abs(v) < 0.2) openHand(P, ...M(wr), { s: 0.7, m: right ? -1 : 1, a: (right ? -1 : 1) * -a, wet: 0, t });
  else pointHand(P, ...M(wr), { s: 1.18, m: right ? -1 : 1, a: right ? a : -a, glow, drop: v > 0.9 && v < 1.4, t });
}
export function arms(P, o = {}) {
  const { pose = "rest", t = 0, glow = 1 } = o, b = 2.5 * Math.sin(t * 2.1);
  const rest = (m) => {
    const p = (x, y) => [m > 0 ? x : 1280 - x, y], f = o.fling ?? 0; // fling: the free arm thrown out by a blast
    sleeve(P, p(494, 470), p(430 - 110 * f, 596 - 40 * f), p(408 - 200 * f, 712 - 190 * f + b), o);
    openHand(P, ...p(406 - 200 * f, 716 - 190 * f + b), { s: 0.64 + 0.3 * f, m, a: Math.PI + 0.12 * m + 0.9 * f * m, wet: 0, t });
  };
  if (pose === "look") {
    for (const m of [1, -1]) { const p = (x, y) => [m > 0 ? x : 1280 - x, y]; P.fill(tube([p(492, 476), p(400, 640)], [88, 84], true), { ...cloth(o.rim), shadeW: 22 }); sleeve(P, p(400, 644), p(420, 580), p(462, 512 + b), o); openHand(P, ...p(464, 504 + b), { s: 0.9, m, a: 0.14 * m, wet: 0.6, t }); }
    return;
  }
  if (pose === "both") {
    if (o.arm !== undefined) { posed(P, o.armL ?? o.arm, false, o, o.smearL); posed(P, o.arm, true, o, o.smear); return; }
    for (const m of [1, -1]) { const p = (x, y) => [m > 0 ? 1280 - x : x, y]; sleeve(P, p(786, 468), p(968, 530), p(986, 344 + b), o); pointHand(P, ...p(986, 340 + b), { s: 1.45, m: -m, a: 0.08 * m, glow, t }); }
    return;
  }
  rest(1);
  if (o.arm !== undefined) return posed(P, o.arm, true, o, o.smear);
  if (pose === "raise") {
    bentArm(P, [786, 468], [968, 530], [986, 344 + b], o);
    pointHand(P, 986, 340 + b, { s: 1.18, m: -1, a: 0.08, glow, t });
  } else if (!o.wave) rest(-1);
}
// the body's flat shapes, for silhouettes
export const ARM_UP = [[752, 430], [900, 470], [952, 490], [950, 344], [930, 240], [970, 216], [996, 210], [992, 96], [1022, 96], [1024, 220], [1046, 290], [1024, 350], [1022, 540], [990, 580], [920, 570], [780, 510]];
export const BODY_SILHOUETTE = [
  TAIL,
  [[524, 326], [640, 380], [756, 326], [830, 440], [838, 494], [794, 645], [788, 712], [636, 712], [492, 712], [486, 645], [442, 494], [450, 440]],
  [[490, 700], [790, 700], [850, 890], [894, 990], [878, 1040], [810, 1002], [744, 1024], [682, 800], [640, 712], [598, 800], [536, 1024], [470, 1002], [402, 1040], [386, 990], [430, 890]],
  [[520, 690], [642, 690], [616, 990], [606, 1090], [562, 1150], [562, 1290], [438, 1290], [480, 1190], [458, 1096], [492, 990]],
  [[638, 690], [760, 690], [788, 990], [822, 1096], [800, 1190], [842, 1290], [718, 1290], [718, 1150], [674, 1090], [664, 990]],
  [[500, 700], [780, 700], [930, 1090], [820, 1066], [748, 1130], [640, 900], [532, 1130], [460, 1066], [350, 1090]],
];
