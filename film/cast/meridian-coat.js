// Meridian's clothes, in head space (bust): the moth-wing collar, the bottle-green tailcoat, the white waistcoat and cravat.
import { both, flip } from "./seal-head.js";
import { INK, SILVER, WHITE, chain, tube } from "./meridian-hands.js";

export const GREEN = { hi: "#55b585", lit: "#21704a", base: "#0d3b27", dark: "#051e14", deep: "#020c07", satin: "#155037" };
export const RIM = "#c8f7dc";
const SIDES = [(p) => p, flip];
const ring = (x, y, rx, ry = rx, k = 18) => Array.from({ length: k }, (_, i) => { const a = (i / k) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// ---- the collar is a luna moth's wings stood up: each side one outline that leaves the lapel, flares past the jaw and closes behind the neck
const MOTH = [[640, 322], [566, 300], [492, 252], [424, 188], [360, 112, 1], [368, 214], [384, 300], [412, 372], [446, 420], [478, 452, 1], [556, 478], [606, 458], [640, 440]];
function eyeSpot(P, m, x, y, r, clip) {
  P.fill(m(ring(x, y, r * 1.5, r * 1.36)), { clip, col: "#d9dfb4" });
  P.fill(m(ring(x, y, r * 1.2, r * 1.1)), { clip, col: GREEN.deep });
  P.fill(m(ring(x + 2, y + 2, r * 0.9, r * 0.86)), { clip, col: "#c9b35a", col2: "#6f8f4a", grad: [x, y - r, x, y + r], hard: 0.9, ink: INK, inkW: 2.4 });
  P.fill(m(ring(x + 4, y + 4, r * 0.52, r * 0.58)), { clip, col: "#06120c" });
  P.fill(m(ring(x - r * 0.25, y - r * 0.3, r * 0.2)), { clip, col: "#f4fbe8", wob: 0 });
}
export function collar(P, o = {}) {
  const { t = 0, rim = RIM, wind = 1 } = o;
  SIDES.forEach((m, k) => {
    const flap = 4 * wind * Math.sin(t * 2.6 + k * 0.7);
    const q = m(MOTH.map(([x, y, c]) => [x, y - (x < 500 ? (flap * (500 - x)) / 100 : 0), c]));
    P.fill(q, { col: "#b4d0a8", col2: "#2c5f43", grad: m([[380, 160], [540, 420]]).flat(), hard: 0.55, jag: 9, ink: INK, inkW: 6, inkV: 0.4, tex: 0.35, rim, rimW: 7, rimDir: [k ? 0.7 : -0.7, -0.7] });
    const lead = m([[634, 326], [566, 306], [492, 260], [424, 196], [366, 120]]);
    P.line(lead, [6, 16, 20, 15, 2], "#e3eccb", { clip: q });
    for (const [x, y] of [[372, 140], [378, 256], [404, 348], [444, 414]]) P.line(m([[540, 380], [(540 + x) / 2, (380 + y) / 2 - 12], [x, y]]), [6, 3, 0.6], GREEN.lit, { clip: q });
    eyeSpot(P, m, 430, 288, 17, q);
    // the satin facing runs down into the lapel
    P.fill(m([[640, 330], [548, 318], [472, 262], [452, 320], [460, 390], [478, 452, 1], [556, 478], [640, 440]]), { clip: q, col: GREEN.satin, col2: GREEN.dark, grad: m([[470, 290], [600, 450]]).flat(), hard: 0.8, ink: INK, inkW: 3.6 });
    P.line(m([[548, 318], [474, 266], [454, 322], [462, 392], [482, 448]]), [1, 4, 5, 4, 1], SILVER.lit, { clip: q });
  });
}

// ---- the coat of the bust
export const TORSO = both([[640, 386], [592, 392], [520, 410], [446, 428], [398, 452], [368, 498], [352, 570], [336, 660], [318, 780]]);
// the neck is a seal's: one shape, wide, tucked down into the collar
export const NECK = both([[640, 290], [548, 298], [528, 356], [544, 418], [590, 462], [640, 476]]);
export function neck(P, o = {}) {
  const { rim = RIM } = o;
  P.fill(NECK, { col: "#5a5862", ink: INK, inkW: 5, rim, rimW: 9, rimDir: [0.95, -0.2] });
}
export function coatBack(P, o = {}) {
  const { rim = RIM } = o;
  P.fill(TORSO, { col: GREEN.base, col2: GREEN.dark, grad: [600, 470, 660, 700], hard: 0.4, ink: INK, inkW: 5, inkV: 0.4, tex: 0.3, rim, rimW: 11, rimDir: [0.8, -0.55] });
  P.fill(TORSO, { col: GREEN.base, a1: 0, rim: GREEN.hi, rimW: 7, rimDir: [-0.85, -0.5] });
  collar(P, o);
  neck(P, o);
}

const LAPEL = [[600, 392, 1], [556, 406], [478, 452, 1], [528, 476, 1], [494, 494, 1], [522, 560], [566, 648], [622, 742, 1], [606, 650], [590, 560], [578, 470]];
export function chest(P, o = {}) {
  const { t = 0, rim = RIM } = o;
  // shirt front
  const V = both([[640, 386], [596, 384], [578, 440], [566, 540], [566, 640], [562, 780]]);
  P.fill(V, { col: WHITE.base, col2: WHITE.shade, grad: [640, 440, 646, 405], hard: 0.95, ink: INK, inkW: 3.4 });
  // white waistcoat: a shade below the coat's left front, seams, silver buttons, two points at the hem
  const VEST = both([[640, 560], [610, 520], [578, 468], [566, 540], [568, 640], [560, 730], [602, 752, 1], [640, 724, 1]]);
  P.fill(VEST, { col: WHITE.lit, col2: WHITE.base, grad: [590, 560, 690, 660], hard: 0.9, ink: INK, inkW: 3.6, shade: WHITE.shade, shadeW: 26, light: [-0.95, -0.3] });
  P.fill([[640, 470], [720, 470], [720, 780], [652, 780], [668, 690], [650, 600]], { clip: VEST, col: WHITE.shade, a1: 0.55 });
  P.line([[640, 562], [642, 640], [640, 724]], [3, 3.4, 2.4], INK);
  for (const m of SIDES) {
    P.line(m([[578, 470], [606, 526], [640, 562]]), [2, 4, 3], INK);
    P.line(m([[590, 476], [614, 522], [636, 546]]), [0, 1.8, 0], WHITE.deep);
    P.line(m([[576, 646], [596, 652], [622, 648]]), [2, 3.4, 2], INK, { clip: VEST });
    P.line(m([[572, 590], [590, 620], [586, 700]]), [0, 2.2, 0], WHITE.deep, { clip: VEST });
  }
  for (const y of [590, 640, 690]) { P.fill(ring(652, y, 9.5), { col: SILVER.lit, col2: SILVER.dark, grad: [648, y - 6, 658, y + 7], hard: 0.9, ink: INK, inkW: 2.8 }); P.fill(ring(649, y - 3, 3), { col: "#ffffff", wob: 0 }); }
  // the cravat: knot, two folds, silver moth pin
  const sway = 4 * Math.sin(t * 2.4) * (o.wind ?? 1);
  const FALL = [[626, 420], [604, 452], [590 + sway, 512], [616 + sway, 500], [630 + sway, 540], [648, 496], [674 + sway, 520], [672, 462], [656, 420]];
  P.fill(FALL, { col: GREEN.satin, col2: GREEN.dark, grad: [620, 440, 660, 500], hard: 0.9, jag: 8, ink: INK, inkW: 3.6, rim, rimW: 4 });
  for (const q of [[[632, 428], [614, 462], [600 + sway, 502]], [[646, 430], [662, 466], [668 + sway, 508]], [[640, 434], [634, 470], [630 + sway, 524]]]) P.line(q, [0, 4, 0], GREEN.deep, { clip: FALL });
  P.line([[628, 432], [616, 456], [606 + sway, 486]], [0, 3.6, 0], GREEN.hi, { clip: FALL });
  P.fill(both([[640, 392], [616, 396], [612, 414], [624, 432], [640, 434]]), { col: GREEN.satin, col2: GREEN.dark, grad: [624, 396, 660, 432], hard: 0.9, ink: INK, inkW: 3.4 });
  P.line([[620, 400], [630, 408], [636, 420]], [0, 3, 0], GREEN.hi);
  for (const s of [-1, 1]) P.fill([[640, 450], [640 + s * 17, 440, 1], [640 + s * 10, 452], [640 + s * 12, 462, 1]], { col: SILVER.lit, col2: SILVER.mid, grad: [640, 444, 640, 462], hard: 0.9, ink: INK, inkW: 2.2 });
  P.line([[640, 443], [640, 465]], [3.6, 2.4], SILVER.hi);
  // wing-tip shirt collar
  for (const m of SIDES) {
    P.fill(m([[588, 362, 1], [640, 392, 1], [622, 398], [600, 428, 1], [586, 402], [578, 374]]), { col: WHITE.lit, ink: INK, inkW: 3.4, shade: WHITE.shade, shadeW: 9 });
    P.line(m([[592, 374], [612, 390], [632, 394]]), [0, 1.8, 0], WHITE.deep);
  }
  // peaked satin lapels with a silver edge
  SIDES.forEach((m, k) => {
    const q = m(LAPEL);
    P.fill(q, { col: GREEN.satin, col2: GREEN.dark, grad: m([[500, 470], [590, 560]]).flat(), hard: 0.93, jag: 26, ink: INK, inkW: 4.6, inkV: 0.5, tex: 0.18, rim, rimW: 6, rimDir: [k ? 0.9 : -0.9, -0.4] });
    P.line(m([[588, 402], [534, 430], [496, 455]]), [1, 4, 2], SILVER.lit, { clip: q });
    P.line(m([[508, 500], [534, 562], [574, 642], [612, 718]]), [1, 4.4, 3.4, 1], SILVER.lit, { clip: q });
    P.line(m([[560, 440], [548, 500], [566, 580], [596, 660]]), [0, 9, 6, 0], GREEN.hi, { clip: q, a1: k ? 0.45 : 0.85 });
    P.line(m([[484, 452], [524, 474], [540, 478]]), [2, 4, 0], INK);
  });
  // the chain: from the second button across to the pocket on his left, with a little silver moth drop
  chain(P, [[652, 640], [678 + sway, 668 + sway], [708 + sway * 1.6, 676 + sway], [742 + sway, 660], [768, 628]], 11);
  if (!o.noFob) chain(P, [[652, 640], [650 + sway * 0.6, 668], [646 + sway, 690]], 9);
}

export function coatFront(P, o = {}) {
  const { t = 0 } = o, w = (i) => 2 * Math.sin(t * 2.1 + i);
  SIDES.forEach((m, k) => {
    // shoulder plane in the moon, then the folds under the arm
    P.fill(m([[592, 394, 1], [520, 412], [446, 430], [400, 454], [376, 494], [404, 470], [458, 448], [530, 426], [588, 404]]), { col: k ? GREEN.hi : GREEN.lit, a1: 0.9, clip: TORSO, tex: 0.3 });
    P.fill(m([[402, 500], [430, 560], [436, 650], [420, 780], [470, 780], [462, 640], [446, 556], [414, 496]]), { col: GREEN.deep, clip: TORSO });
    P.fill(m([[352, 590], [396, 566], [418, 590], [386, 594], [344, 640]]), { col: GREEN.lit, clip: TORSO, tex: 0.3 });
    for (const [i, q] of [[[420, 470], [400, 530], [410, 610]], [[470, 500], [492, 580], [520, 660], [548, 780]], [[350, 640], [392, 610], [430, 628]], [[336, 700], [384, 668], [424, 690]], [[490, 440], [470, 470], [440, 486]]].entries()) P.line(m(q.map(([x, y]) => [x + w(i), y])), [0, 4.2, 0], INK, { clip: TORSO });
    P.line(m([[448, 434], [420, 500], [412, 560]]), [0, 2.4, 0], GREEN.hi, { clip: TORSO });
    P.line(m([[488, 660], [514, 668], [540, 690]]), [3, 4, 2], INK, { clip: TORSO });
  });
}

// an arm of the coat: shoulder, elbow, wrist
export function sleeve(P, spine, widths, o = {}) {
  const { rim = RIM, k = 1 } = o;
  const q = tube(spine, widths, 0);
  P.fill(q, { col: GREEN.base, ink: INK, inkW: 5, inkV: 0.5, shade: GREEN.dark, shadeW: widths[1] * 0.36, tex: 0.3, rim, rimW: 9 * k, rimDir: [0.8, -0.55] });
  const [s, e, w] = spine, at = (a, b, u, v) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [a[0] + dx * u - (dy / L) * v, a[1] + dy * u + (dx / L) * v]; };
  P.line([at(s, e, 0.12, widths[0] * 0.2), at(s, e, 0.55, widths[1] * 0.26), at(s, e, 0.9, widths[1] * 0.1)], [0, 7 * k, 0], GREEN.lit, { clip: q });
  for (const [u, v] of [[0.82, 1], [0.92, -1], [0.7, 0.4]]) P.line([at(s, e, u, v * widths[1] * 0.5), at(s, e, u + 0.14, v * widths[1] * 0.05), at(e, w, 0.14, -v * widths[1] * 0.24)], [4 * k, 3 * k, 0], INK, { clip: q });
  // turned-back cuff with two silver buttons
  const c = tube([at(e, w, 0.72, 0), at(e, w, 0.87, 0), at(e, w, 1, 0)], [widths[2] * 1.12, widths[2] * 1.14, widths[2] * 1.16], 0);
  P.fill(c, { col: GREEN.satin, col2: GREEN.dark, grad: [...at(e, w, 0.8, -widths[2] * 0.4), ...at(e, w, 0.8, widths[2] * 0.5)], hard: 0.9, ink: INK, inkW: 4 });
  for (const u of [0.79, 0.9]) { const p = at(e, w, u, widths[2] * 0.3); P.fill(ring(p[0], p[1], 6.5 * k), { col: SILVER.lit, ink: INK, inkW: 2.4, shade: SILVER.dark, shadeW: 4 * k }); }
}
