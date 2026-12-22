// Meridian's clothes, in head space (bust): the moth-wing collar, the bottle-green tailcoat, the white waistcoat and cravat.
import { both, flip, hash } from "./seal-head.js";
import { INK, SILVER, WHITE, chain, tube } from "./meridian-hands.js";

export const GREEN = { hi: "#55b585", lit: "#21704a", base: "#0d3b27", dark: "#051e14", deep: "#020c07", satin: "#155037" };
export const RIM = "#c8f7dc";
const SIDES = [(p) => p, flip];
const ring = (x, y, rx, ry = rx, k = 18) => Array.from({ length: k }, (_, i) => { const a = (i / k) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// ---- the collar is a luna moth: the fore wings stand up round the head, the hind wings lie on the shoulders and trail two tails
export const WING_UP = [[604, 392, 1], [552, 318], [494, 232], [420, 170], [318, 118, 1], [348, 176], [334, 214, 1], [368, 244], [358, 296, 1], [396, 318], [394, 368, 1], [448, 388], [524, 410], [592, 424]];
export const WING_LO = [[598, 404, 1], [528, 396], [450, 406], [386, 428], [336, 468], [310, 522, 1], [344, 544], [332, 586, 1], [356, 604], [334, 662], [298, 704], [270, 760, 1], [318, 732], [356, 678], [386, 618, 1], [424, 590], [462, 580, 1], [504, 532], [552, 478], [592, 430]];

function eyeSpot(P, m, x, y, r, clip, t) {
  const at = (pts) => m(pts), b = 1 + 0.04 * Math.sin(t * 2);
  P.fill(at(ring(x, y, r * 1.55, r * 1.4)), { clip, col: "#d9dfb4" });
  P.fill(at(ring(x, y, r * 1.22, r * 1.12)), { clip, col: GREEN.deep });
  P.fill(at(ring(x + 2, y + 2, r * 0.9 * b, r * 0.86)), { clip, col: "#c9b35a", col2: "#6f8f4a", grad: [x, y - r, x, y + r], hard: 0.9, ink: INK, inkW: 2.4 });
  P.fill(at(ring(x + 5, y + 5, r * 0.55, r * 0.6)), { clip, col: "#06120c" });
  P.line(at([[x - r * 0.55, y + r * 0.1], [x - r * 0.45, y - r * 0.45], [x + r * 0.05, y - r * 0.64]]), [0, r * 0.22, 0], "#f4fbe8", { clip, wob: 0 });
  P.fill(at(ring(x + r * 0.28, y + r * 0.22, r * 0.11)), { clip, col: "#f4fbe8", wob: 0 });
}

// the wings lie low and broad, springing from under the lapels: nothing of them stands beside the face
const LIE = { up: (x, y) => [640 + (x - 640) * 1.14, 436 + (y - 392) * 0.46, 1], low: (x, y) => [640 + (x - 640) * 1.06, y + 36, 1] };
export function wings(P, o = {}) {
  const { t = 0, rim = RIM, spread = 1, part = "both", wind = 1 } = o;
  SIDES.forEach((side, k) => {
    const s = k ? -1 : 1, flap = 0.018 * wind * Math.sin(t * (1.9 + wind) + k * 0.6) + (spread - 1) * 0.5;
    const rot = (x, y) => { const dx = x - (640 - s * 40), dy = y - 385, a = s * flap * Math.min(1, Math.abs(dx) / 200); return [640 - s * 40 + dx * Math.cos(a) - dy * Math.sin(a), 385 + dx * Math.sin(a) + dy * Math.cos(a)]; };
    const m = (p) => side(p);
    P.with(rot, () => {
      for (const [name, wing, root, edge, spot, band] of [
        ["up", WING_UP, [592, 396], [[552, 318], [494, 232], [420, 170], [322, 122], [348, 176], [334, 214], [368, 244], [358, 296], [396, 318], [394, 368], [448, 388]], [398, 226, 33], [[530, 366], [478, 350], [488, 318], [436, 318], [446, 282], [398, 278]]],
        ["low", WING_LO, [590, 414], [[528, 396], [450, 406], [386, 428], [336, 468], [312, 522], [344, 544], [332, 586], [356, 604], [334, 662], [298, 704], [272, 756], [356, 678], [386, 618]], [394, 488, 26], [[526, 424], [470, 438], [476, 470], [430, 486], [434, 526], [384, 544], [382, 582], [348, 600]]],
      ]) {
        if (part !== "both" && part !== name) continue;
        const W = m(wing);
        P.with(LIE[name], () => {
        P.fill(W, { col: "#8fb58e", col2: "#235139", grad: side([[330, 160], [560, 420]]).flat(), hard: 0.55, jag: 70, ink: INK, inkW: 6, inkV: 0.5, tex: 0.7, rim, rimW: 8, rimDir: [s * -0.7, -0.7] });
        // the leading edge is a moth's: thick, pale olive, furred
        P.line(m(edge.slice(0, 5)), [6, 34, 30, 18, 2], "#c3cfa2", { clip: W });
        P.line(m(edge.slice(0, 5)), [2, 13, 11, 7, 1], "#eef0d8", { clip: W });
        P.line(m(edge.slice(4)), [3, 14, 16, 14, 4], "#5f8a68", { clip: W, a1: 0.9 });
        P.line(m(edge.slice(4).map(([x, y]) => [x + (root[0] - x) * 0.1, y + (root[1] - y) * 0.1])), [1, 4, 5, 4, 1], INK, { clip: W });
        // the torn pale band across the middle
        const zig = m(band);
        P.line(zig, [2, 13, 12, 11, 2], GREEN.deep, { clip: W });
        P.line(m(band.map(([x, y]) => [x - 7, y - 9])), [1, 6, 5, 4, 1], "#a9bd92", { clip: W, a1: 0.85 });
        for (let i = 0; i < edge.length; i += 1) {
          const [x, y] = edge[i];
          const mx = mix2(root[0], x, 0.55) + (y - root[1]) * 0.06, my = mix2(root[1], y, 0.55) - (x - root[0]) * 0.06;
          if (i % 2 === 0) P.line(m([root, [mx, my], [x + (root[0] - x) * 0.1, y + (root[1] - y) * 0.1]]), [7, 3, 0.6], "#7fae86", { clip: W, a1: 0.75 });
        }
        eyeSpot(P, m, spot[0], spot[1], spot[2], W, t);
        // fur fringe and scale dust
        for (let i = 0; i < wing.length - 1; i++) {
          const [ax, ay] = wing[i], [bx, by] = wing[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.round(L / 9);
          for (let j = 0; j < n; j++) {
            const u = j / n, x = mix2(ax, bx, u), y = mix2(ay, by, u), dx = x - root[0], dy = y - root[1], d = Math.hypot(dx, dy) || 1, len = 4 + 12 * hash(i * 13 + j);
            if (d > 90) P.line(m([[x - (dx / d) * 5, y - (dy / d) * 5], [x + (dx / d) * len, y + (dy / d) * len + 3]]), [3.4, 0.3], j % 4 ? "#a9c29a" : INK);
          }
        }
        // veins: fine and dark from the root to every point of the edge
        for (let i = 1; i < edge.length; i += 2) { const [x, y] = edge[i]; P.line(m([root, [mix2(root[0], x, 0.5) + (y - root[1]) * 0.05, mix2(root[1], y, 0.5) - (x - root[0]) * 0.05], [x, y]]), [4, 2, 0.4], GREEN.deep, { clip: W }); }
        for (let i = 0; i < 60; i++) { const u = hash(i + wing.length), v = hash(i * 3 + 7), [x, y] = edge[Math.floor(u * (edge.length - 1))], X = mix2(root[0], x, 0.3 + 0.6 * v) + 30 * (hash(i + 2) - 0.5), Y = mix2(root[1], y, 0.3 + 0.6 * v) + 30 * (hash(i + 9) - 0.5); P.line(m([[X, Y], [X - 3 - 4 * u, Y - 3]]), [3, 0.4], i % 3 ? GREEN.deep : "#c4d4b4", { a1: 0.75 }); }
        });
      }
    });
  });
}
const mix2 = (a, b, k) => a + (b - a) * k;

// ---- the coat of the bust
export const TORSO = both([[640, 386], [592, 392], [520, 410], [446, 428], [398, 452], [368, 498], [352, 570], [336, 660], [318, 780]]);
// the neck is a seal's: one shape, wide, tucked down into the collar
export const NECK = both([[640, 290], [556, 296], [540, 350], [544, 410], [570, 450], [640, 478]]);
export function neck(P, o = {}) {
  const { rim = RIM } = o;
  P.fill(NECK, { col: "#5a5862", ink: INK, inkW: 5, rim, rimW: 9, rimDir: [0.95, -0.2] });
}
export function coatBack(P, o = {}) {
  const { rim = RIM } = o;
  neck(P, o);
  P.fill(TORSO, { col: GREEN.base, col2: GREEN.dark, grad: [600, 470, 660, 700], hard: 0.4, ink: INK, inkW: 5, inkV: 0.4, tex: 0.3, rim, rimW: 11, rimDir: [0.8, -0.55] });
  P.fill(TORSO, { col: GREEN.base, a1: 0, rim: GREEN.hi, rimW: 7, rimDir: [-0.85, -0.5] });
  // the standing collar the wings grow from, its two points beside the jaw
  for (const m of SIDES) {
    const q = m([[640, 396, 1], [578, 378], [534, 340], [488, 272, 1], [486, 330], [498, 388], [532, 426], [590, 448], [640, 456, 1]]);
    P.fill(q, { col: GREEN.satin, col2: GREEN.dark, grad: m([[500, 320], [580, 440]]).flat(), hard: 0.8, ink: INK, inkW: 4.6, tex: 0.25, rim, rimW: 6 });
    P.line(m([[492, 284], [532, 344], [576, 381], [636, 398]]), [1.5, 5, 5, 2], SILVER.lit, { clip: q });
    P.line(m([[502, 330], [514, 380], [546, 414], [600, 434]]), [0, 3, 2.4, 0], INK, { clip: q });
  }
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
