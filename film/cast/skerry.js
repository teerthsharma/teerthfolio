// The arena duel's champion, an original: the seal as Skerry, the breakwater fighter. Ink-black tied hair, tally ticks round the
// eyes, a vermilion scarf and sash, rope-wrapped hands, one bronze scale on the shoulder. The head is in skerry-head.js.
import { CX, flip, hash, turn } from "./seal-head.js";
import { fist, hatch, local, oval, palm, rope, segment, solve } from "./skerry-parts.js";
import { EXPRESSIONS, HAIR, INK, RED, flyaways, hairBack, hairFront, hairNape, head } from "./skerry-head.js";
export { EXPRESSIONS, HAIR, RED, fist, palm, rope, head, hairBack, hairFront, flyaways, turn };

export const SKIN = { skin: "#8b848a", shade: "#5c5066", deep: "#3d3149" };
const CREAM = "#ddd1c2";
const DARK = { base: "#2a1f3d", lit: "#4d3a66", dark: "#140e22" };
const BRONZE = { base: "#b98232", lit: "#f1c86a", dark: "#6d4416" };

// ---- the body, standing 1100 tall from the crest to the soles at (640, 1100)
// one round seal body, shoulders running straight into the head
const TORSO = [[530, 330], [478, 386], [440, 464], [430, 560], [446, 652], [494, 722], [562, 752], [640, 760], [718, 752], [786, 722], [834, 652], [850, 560], [840, 464], [802, 386], [750, 330]];
// short legs: everything below the hips is pressed toward the soles, and the body sits down onto them
const LEGK = 0.72, SQUAT = (1100 - 716) * (1 - LEGK);
const short = (px, py) => [640 + (px - 640) * 1.08, py > 716 ? 1100 - (1100 - py) * LEGK : py];
// the head is bigger than a man's and sunk between the shoulders
const seat = (px, py) => [640 + (px - 640) * 1.1, 394 + (py - 360) * 1.1];
// where the leading knuckle of the strike lands, in the rig's own px
export const KNUCKLE = [1190, 225 + SQUAT];
const LEG = [[552, 716, 1], [640, 728], [642, 806], [590, 850], [556, 900], [536, 964], [508, 1030, 1], [424, 1036, 1], [432, 962], [452, 902], [440, 860], [492, 806], [520, 760]];

function scarf(P, t, wind, rim) {
  const w = (i) => 12 * wind * Math.sin(t * 4.2 - i * 0.9) * (i / 5);
  const top = [[700, 372], [790, 392], [884, 362], [962, 300], [1050, 286], [1146, 232]], low = [[708, 430], [800, 456], [906, 428], [976, 372], [1060, 356], [1118, 300]];
  const q = [...top.map(([x, y], i) => [x, y + w(i)]), [1190, 214 + w(6), 1], ...[...low].reverse().map(([x, y], i) => [x, y + w(5 - i)])];
  P.fill(q, { col: RED.dark, col2: RED.base, grad: [900, 440, 900, 320], hard: 0.85, jag: 20, ink: INK, inkW: 3.2, tex: 0.3, rim, rimW: 7 });
  P.line(top.map(([x, y], i) => [x, y + 20 + w(i)]), [0, 6, 5, 0], RED.lit, { clip: q });
  P.line(low.map(([x, y], i) => [x, y - 18 + w(i)]), [0, 4, 3, 0], INK, { clip: q, a1: 0.7 });
  const q2 = [[708, 420], [800, 500], [884, 510 + w(3)], [990, 470 + w(5)], [1080, 492 + w(6), 1], [978, 520 + w(5)], [880, 566 + w(3)], [780, 552], [700, 452]];
  P.fill(q2, { col: RED.dark, col2: RED.base, grad: [880, 560, 880, 480], hard: 0.85, jag: 20, ink: INK, inkW: 3.2, tex: 0.3, rim, rimW: 6 });
}
function legs(P, rim, sides = [(p) => p, flip]) {
  for (const m of sides) {
    // the flipper feet
    const leg = m(LEG);
    P.fill(leg, { col: DARK.base, col2: DARK.dark, grad: [640, 880, 640, 1040], ink: INK, inkW: 3.4, tex: 0.35, shade: DARK.dark, shadeW: 34, rim, rimW: 6 });
    P.fill(m([[548, 756], [590, 770], [530, 830], [480, 872], [470, 852], [510, 800]]), { col: DARK.lit, clip: leg, tex: 0.35 });
    P.fill(m([[520, 880], [540, 900], [492, 968], [470, 1012], [466, 960], [488, 912]]), { col: DARK.lit, clip: leg, tex: 0.35 });
    for (const q of [[[628, 752], [560, 822], [500, 846]], [[636, 800], [576, 846], [548, 896]], [[454, 866], [508, 880], [546, 866]], [[462, 902], [500, 924], [522, 966]], [[486, 960], [478, 996], [492, 1026]]]) P.line(m(q), [0, 4.2, 0], INK, { clip: leg });
    // bronze ankle cuff
    const cuff = m([[422, 1004, 1], [515, 998, 1], [506, 1040, 1], [424, 1046, 1]]);
    P.fill(cuff, { col: BRONZE.base, shade: BRONZE.dark, shadeW: 20, ink: INK, inkW: 3, rim, rimW: 4 });
    P.line(m([[426, 1020], [468, 1018], [510, 1014]]), [2.6, 2.6], BRONZE.lit, {});
    // a broad webbed flipper, round at every tip
    const foot = m([[436, 1024], [508, 1022], [526, 1062], [508, 1098], [474, 1100], [452, 1086], [424, 1108], [392, 1104], [376, 1090], [340, 1106], [296, 1100], [284, 1074], [334, 1052], [384, 1030]]);
    P.fill(foot, { col: SKIN.skin, shade: SKIN.deep, shadeW: 26, ink: INK, inkW: 4, tex: 0.25, rim, rimW: 7 });
    for (const a of [[[478, 1046], [472, 1072], [462, 1088]], [[438, 1046], [408, 1074], [380, 1088]], [[404, 1042], [360, 1058], [318, 1072]]]) P.line(m(a), [1, 5, 0], INK, { clip: foot });
  }
}
function torso(P, t, rim) {
  P.fill(TORSO, { col: SKIN.skin, col2: SKIN.shade, grad: [640, 560, 640, 720], hard: 0.5, ink: INK, inkW: 3.4, tex: 0.3, shade: SKIN.shade, shadeW: 26, rim, rimW: 9 });
  const c = { clip: TORSO };
  // the cream belly, soft as a pup's
  P.fill([[640, 350], [712, 420], [752, 520], [748, 640], [708, 724], [640, 746], [572, 724], [532, 640], [528, 520], [568, 420]], { ...c, col: CREAM, col2: "#bfae9f", grad: [640, 560, 640, 730], hard: 0.6, jag: 16, soft: 2, tex: 0.35 });
  for (const m of [(p) => p, flip]) {
    P.line(m([[470, 470], [500, 500], [536, 508]]), [0, 4, 0], INK, c);
    P.line(m([[520, 640], [556, 700], [604, 726]]), [0, 3.4, 0], INK, { ...c, a1: 0.7 });
    for (let i = 0; i < 40; i++) { const x = 452 + 176 * hash(i), y = 420 + 300 * hash(i + 30); P.line(m([[x, y], [x + 3, y + 7], [x + 4, y + 13]]), [0, 1.8, 0], INK, { ...c, a1: 0.4 }); }
  }
  P.line([[626, 640], [640, 648], [654, 640]], [0, 3, 0], "#7a675f", c);
  // one flat shadow down the side away from the light, and the head's cast shadow on the chest
  P.fill([[764, 360, 1], [900, 440], [860, 780], [668, 780, 1], [758, 700], [796, 590, 1], [772, 520], [808, 470, 1], [790, 420]], { ...c, col: "#160d2c", a1: 0.42 });
  hatch(P, 540, 536, { ang: 2.3, len: 34, n: 8, gap: 9, ...c });
  hatch(P, 752, 530, { ang: 1.0, len: 34, n: 8, gap: -9, ...c });
  hatch(P, 556, 650, { ang: 2.0, len: 30, n: 6, gap: 8, ...c });
  hatch(P, 726, 646, { ang: 1.1, len: 40, n: 8, gap: -7, ...c });
}
function collar(P, rim) {
  // the scarf's loop at the throat
  const q = [[540, 350, 1], [584, 372], [640, 383], [696, 372], [740, 350, 1], [748, 410], [712, 440], [660, 458], [640, 486, 1], [612, 452], [564, 440], [534, 408]];
  P.fill(q, { col: RED.base, shade: RED.dark, shadeW: 30, light: [0, -1], ink: INK, inkW: 3.4, tex: 0.35, rim, rimW: 6 });
  for (const l of [[[542, 372], [596, 410], [660, 416], [738, 372]], [[548, 414], [596, 438], [644, 448]], [[660, 446], [706, 430], [736, 406]]]) P.line(l, [0, 4, 3, 0], INK, { clip: q, a1: 0.85 });
  P.line([[562, 372], [610, 394], [670, 396], [720, 372]], [0, 6, 0], RED.lit, { clip: q });
}
function pauldron(P, rim) {
  // the harness across the chest, then three rows of fish scales on the left shoulder
  const strap = [[488, 440, 1], [524, 420, 1], [756, 668, 1], [724, 700, 1]];
  P.fill(strap, { col: DARK.base, clip: TORSO, ink: INK, inkW: 3, shade: DARK.dark, shadeW: 16 });
  P.line([[510, 436], [742, 684]], [2.4, 2.4], BRONZE.base, { clip: strap });
  const plate = [[560, 408], [512, 394], [456, 408], [416, 448], [402, 500], [412, 540, 1], [446, 510], [480, 532, 1], [506, 486], [548, 466]];
  P.fill(plate, { col: BRONZE.base, col2: BRONZE.lit, grad: [520, 500, 440, 400], hard: 0.9, jag: 10, shade: BRONZE.dark, shadeW: 24, ink: INK, inkW: 3.6, tex: 0.35, rim, rimW: 7 });
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
    const x = 404 + i * 30 + (row % 2) * 15, y = 424 + row * 26 + (i * 2 - 4) * 1;
    P.line([[x, y], [x + 4, y + 16], [x + 15, y + 22], [x + 26, y + 16], [x + 30, y]], [1.4, 3.4, 1.4], INK, { clip: plate, a1: 0.9 });
    P.line([[x + 7, y + 10], [x + 15, y + 15]], [0, 2.6, 0], BRONZE.lit, { clip: plate });
  }
  P.line([[558, 420], [510, 408], [460, 422], [426, 458], [414, 506]], [0, 6, 6, 0], BRONZE.lit, { clip: plate });
  for (const [x, y] of [[540, 448], [500, 470]]) P.fill(oval(x, y, 7, 7, 10), { col: BRONZE.lit, shade: BRONZE.dark, shadeW: 8, ink: INK, inkW: 2 });
}
function sash(P, t, wind, rim) {
  const w = (i) => 8 * wind * Math.sin(t * 3.6 + i);
  // tails behind the knot
  for (const [q, i] of [[[[690, 700], [736, 724], [770, 800 + w(1)], [800 + w(2), 890], [758 + w(2), 870, 1], [742 + w(2), 912, 1], [722, 820], [672, 730]], 1], [[[660, 710], [700, 730], [706, 810 + w(2)], [690 + w(3), 880, 1], [670 + w(3), 850, 1], [644 + w(3), 872, 1], [662, 790], [644, 730]], 2]]) {
    P.fill(q, { col: RED.base, col2: RED.dark, grad: [q[0][0], 700, q[0][0] + 80, 880], hard: 0.6, jag: 14, ink: INK, inkW: 3, tex: 0.3, rim, rimW: 5 });
    P.line([q[0], [q[2][0] - 22, q[2][1]], [q[3][0] - 26, q[3][1]]], [0, 3.4, 0], INK, { clip: q, a1: 0.7 + 0 * i });
  }
  const belt = [[546, 660, 1], [640, 682], [734, 660, 1], [748, 732, 1], [640, 758], [532, 732, 1]];
  P.fill(belt, { col: RED.base, shade: RED.dark, shadeW: 24, light: [0, -1], ink: INK, inkW: 3.4, tex: 0.35, rim, rimW: 6 });
  for (const l of [[[540, 684], [640, 710], [740, 682]], [[536, 712], [640, 736], [744, 708]]]) P.line(l, [2, 4, 2], INK, { clip: belt, a1: 0.8 });
  P.line([[548, 672], [640, 692], [732, 670]], [0, 5, 0], RED.lit, { clip: belt });
  // the clasp: a bronze fish leaping
  const fish = [[592, 738, 1], [606, 712], [630, 690], [662, 682], [692, 690, 1], [680, 702], [700, 716, 1], [668, 712], [646, 724], [622, 732], [612, 750, 1], [606, 736]];
  P.fill(fish, { col: BRONZE.base, col2: BRONZE.lit, grad: [660, 740, 640, 680], hard: 0.85, ink: INK, inkW: 3, rim, rimW: 4 });
  P.fill(oval(674, 693, 4, 4, 8), { col: INK });
  P.line([[660, 686], [654, 700], [656, 714]], [0, 2.4, 0], INK, {});
  for (const x of [622, 636]) P.line([[x, 706], [x + 7, 716], [x + 2, 726]], [0, 2, 0], INK, { clip: fish });
}

// arms: shoulder, elbow, wrist on the left of the picture; mirrored for the right
const flesh = (rim) => ({ col: SKIN.skin, shade: SKIN.shade, shadeW: 30, ink: INK, inkW: 3.4, tex: 0.25, rim, rimW: 8 });
function coils(P, a, b, rim, k = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L;
  const n = Math.max(2, Math.round((L * 0.36) / 17));
  for (let i = 0; i < n; i++) {
    const u = 0.66 + (0.34 * i) / n, w = (45 - 30 * Math.max(0, u - 0.4)) * k, at = (k, v) => [a[0] + dx * u + nx * k + ux * v, a[1] + dy * u + ny * k + uy * v];
    rope(P, [at(-w, -6 + 4 * hash(i)), at(0, 4), at(w, 6 - 4 * hash(i + 9))], 12, { rim });
  }
}
function arm(P, side, [sh, el, wr], hand, rim) {
  const m = ([x, y]) => (side < 0 ? [x, y] : [2 * CX - x, y]), a = m(sh), b = m(el), c = m(wr);
  const k = hand?.thick ?? 1;
  segment(P, a, b, [92, 106, 62 * k], flesh(rim));
  segment(P, b, c, [68 * k, 84 * k, 46 * k], flesh(rim));
  coils(P, b, c, rim, k);
  if (!hand) return;
  const [x, y] = m([hand.x, hand.y]);
  (hand.open ? palm : fist)(P, { ...hand, x, y, ang: (hand.ang ?? 0) * (side < 0 ? 1 : -1), mirror: side > 0, ...SKIN, cord: true, rim });
}
const POSES = {
  // walking in: hands low and loose
  idle: [[[476, 466], [424, 590], [424, 694], { x: 424, y: 742, s: 0.42, ang: 3.14 }], [[476, 466], [424, 590], [424, 694], { x: 424, y: 742, s: 0.42, ang: 3.14 }]],
  // the count: the lead hand open to read the blow, the other fist chambered
  guard: [[[476, 466], [332, 540], [388, 500], { x: 398, y: 450, s: 0.72, ang: -0.12 }], [[476, 466], [390, 596], [446, 664], { x: 468, y: 650, s: 0.55, ang: 1.25 }]],
  // the count complete: both fists clenched low, chest open
  power: [[[476, 466], [352, 556], [362, 650], { x: 362, y: 706, s: 0.8, ang: 2.95 }], [[476, 466], [352, 556], [362, 650], { x: 362, y: 706, s: 0.8, ang: 2.95 }]],
  victory: [[[476, 466], [424, 590], [424, 694], { x: 424, y: 742, s: 0.42, ang: 3.14 }], [[476, 466], [290, 420], [262, 262], { x: 258, y: 190, s: 0.66, ang: -0.1 }]],
  // the fist thrown up in two drawings before victory: cocked at the hip, then passing the chest
  coil: [[[476, 466], [424, 590], [424, 694], { x: 424, y: 742, s: 0.42, ang: 3.14 }], [[476, 466], [352, 610], [444, 672], { x: 486, y: 672, s: 0.66, ang: 1.6 }]],
  rise: [[[476, 466], [424, 590], [424, 694], { x: 424, y: 742, s: 0.42, ang: 3.14 }], [[476, 466], [300, 540], [336, 410], { x: 344, y: 344, s: 0.72, ang: 0.1 }]],
  // the one counter, straight down the lens
  counter: [[[476, 466], [356, 530], [420, 640], { x: 446, y: 640, s: 0.52, ang: 1.9 }], [[478, 470], [372, 626], [480, 650], { x: 552, y: 596, s: 1.45, ang: 0.8 }]],
  strike: [[[476, 466], [380, 590], [470, 620], { x: 500, y: 610, s: 0.6, ang: 1.6 }], [[500, 470], [330, 372], [190, 282], { x: 130, y: 240, s: 1.1, ang: -0.94 }]],
};

// where his right-of-picture shoulder lands on the sheet
export const shoulder = ({ x, y, s, lean = 0 }) => {
  const c = Math.cos(lean), n = Math.sin(lean);
  return [x + s * (c * 164 - n * -254), y + s * (SQUAT + 720 + n * 164 + c * -254 - 1100)];
};
// a sheet point back into the trunk's own px
function inTrunk({ x, y, s, lean = 0 }, [X, Y]) {
  const u = (X - x) / s, v = (Y - y) / s + 1100 - SQUAT - 720, c = Math.cos(lean), n = Math.sin(lean);
  return [640 + c * u + n * v, 720 - n * u + c * v];
}
// the arm thrown toward the lens, in sheet px: a round shoulder, the elbow, a forearm that flares into the fist (s wide)
export function throwArm(P, sh, el, wr, s, w = 1, rim = "#ffd36a", look = { ...SKIN, cord: true }) {
  const style = { col: look.skin, shade: look.shade, shadeW: 36 * w, ink: INK, inkW: 4.6, tex: 0.25, rim, rimW: 9 };
  segment(P, sh, el, look.away ? [112 * w, 108 * w, 86 * w] : [118 * w, 132 * w, 88 * w], style);
  P.fill(oval(sh[0], sh[1], 54 * w, 52 * w), { col: look.skin, wob: 0 });
  P.line([[sh[0] - 46 * w, sh[1] + 12 * w], [sh[0] - 8 * w, sh[1] + 34 * w], [sh[0] + 40 * w, sh[1] + 10 * w]], [0, 6 * w, 0], INK);
  segment(P, el, wr, look.away ? [88 * w, 80 * w, 30 * w + 40 * s] : [92 * w, 82 * w + 52 * s, 128 * s], style);
  // the thin arm is one limb: the elbow's two outlines are covered
  if (look.away) P.fill(oval(el[0], el[1], 39 * w, 39 * w), { col: look.skin, wob: 0 });
  const dx = wr[0] - el[0], dy = wr[1] - el[1], L = Math.hypot(dx, dy) || 1;
  if (!look.cord) return void segment(P, [el[0] + dx * 0.68, el[1] + dy * 0.68], [el[0] + dx * 0.95, el[1] + dy * 0.95], [62 * w + 70 * s, 62 * w + 80 * s, 64 * w + 84 * s], { ...style, col: "#b27a2e", shade: "#62391a" });
  for (const u of [0.66, 0.78, 0.9]) {
    const half = look.away ? (44 * w) * (1 - u) + (15 * w + 20 * s) * u + 4 : (43 * w + 26 * s) * (1 - u) * 1.2 + 62 * s * u, at = (a, k) => [el[0] + dx * a - (dy / L) * k, el[1] + dy * a + (dx / L) * k];
    rope(P, [at(u - 0.05, -half), at(u + 0.03, 0), at(u - 0.02, half)], Math.min(30, 13 * s), { rim });
  }
}

// o: x, y (where the soles stand), s (scale), t, wind, yaw/pitch/roll, expression, pose (idle|guard|power|counter|strike), lean, rim,
// noArm (the scene draws his right-of-picture arm itself), reach {to, s, glow, len, back} (that arm thrown, knuckles on the sheet point `to`),
// reachOff {to, s, len, over} (the other arm the same way; over: it crosses in front of the trunk)
export function champion(P, o = {}) {
  const { x = 640, y = 1100, s = 1, t = 0, wind = 1, pose = "guard", lean = 0 } = o;
  const rim = o.rim ?? "#ffd36a", breathe = 2.4 * Math.sin(t * 2.1);
  local(P, { x, y, s, from: [640, 1100] }, (p) => {
    let [L, R] = POSES[pose];
    const front = pose === "counter" || pose === "strike" || !!o.reach;
    if (o.reach) {
      const k = o.reach.s / s, a = solve([804, 466], inTrunk({ x, y, s, lean }, o.reach.to), k, o.reach.len ?? 140, o.reach.bend ?? 1), m = ([px, py]) => [1280 - px, py];
      R = [R[0], m(a.el), m(a.wr), { x: 1280 - a.x, y: a.y, s: k, ang: -a.ang, glow: o.reach.glow, back: o.reach.back, thick: o.reach.thick }];
    }
    if (o.reachOff) {
      const k = o.reachOff.s / s, a = solve([476, 466], inTrunk({ x, y, s, lean }, o.reachOff.to), k, o.reachOff.len ?? 140, 1);
      L = [L[0], a.el, a.wr, { x: a.x, y: a.y, s: k, ang: a.ang, back: o.reachOff.back }];
    }
    const over = o.reachOff?.over;
    p.with((px, py) => [px, py + SQUAT], () => scarf(p, t, wind, rim));
    p.with(short, () => legs(p, rim));
    // the trunk breathes and leans about the hips
    const c = Math.cos(lean), n = Math.sin(lean);
    p.with((px, py) => [640 + c * (px - 640) - n * (py - 720), SQUAT + 720 + n * (px - 640) + c * (py - 720) + breathe * Math.max(0, Math.min(1, (760 - py) / 200))], () => {
      // a raised arm comes out from behind the trunk, so it leaves the body at the shoulder and not across the chest
      const raised = (pose === "victory" || pose === "rise") && !front && !o.noArm;
      if (raised) arm(p, 1, R, R[3], rim);
      torso(p, t, rim);
      sash(p, t, wind, rim);
      if (!over) arm(p, -1, L, L[3], rim);
      if (!front && !o.noArm && !raised) arm(p, 1, R, R[3], rim);
      pauldron(p, rim);
      p.with(seat, () => head(p, { ...o, t, rim }));
      p.with((px, py) => [px, py + 46], () => collar(p, rim));
      if (front && !o.noArm) arm(p, 1, R, R[3], rim);
      if (over) arm(p, -1, L, L[3], rim);
    });
  });
}

// the hind flippers, out from under the sash
function tail(P, sway, rim) {
  const q = [[600, 700], [680, 700], [672, 790], [716, 846], [790, 872], [800, 908], [762, 918], [726, 906], [700, 920], [662, 884], [640, 852], [618, 884], [580, 920], [554, 906], [518, 918], [480, 908], [490, 872], [564, 846], [608, 790]].map(([x, y]) => [x + sway * Math.max(0, (y - 700) / 200), y]);
  P.fill(q, { col: SKIN.shade, shade: SKIN.deep, shadeW: 44, ink: INK, inkW: 4.4, tex: 0.3, rim, rimW: 7 });
  P.fill([[590, 700, 1], [690, 700, 1], [676, 796], [640, 822], [604, 796]], { clip: q, col: "#160d2c", a1: 0.6 });
  for (const m of [(p) => p, flip]) for (const a of [[[624, 790], [590, 850], [502, 896]], [[628, 804], [610, 860], [568, 902]]]) P.line(m(a).map(([x, y]) => [x + sway * Math.max(0, (y - 700) / 200), y]), [0, 5, 0], INK, { clip: q });
}

// seen from behind, walking away: same soles and height as champion. step is the walk phase in radians.
export function back(P, o = {}) {
  const { x = 640, y = 1100, s = 1, t = 0, wind = 1, step = 0 } = o;
  const rim = o.rim ?? "#ffd36a", mirror = (px, py) => [1280 - px, py];
  local(P, { x, y, s, from: [640, 1100] }, (p) => {
    const hips = Math.sin(step), bob = -46 * Math.abs(Math.cos(step));
    // the tail hangs behind, between the legs
    p.with((px, py) => [640 + (px - 640) * 0.66 + 22 * hips, py + SQUAT + bob], () => tail(p, 40 * hips, rim));
    for (const [i, m] of [(q) => q, flip].entries()) {
      // one foot planted while the other comes up, its knee out
      const lift = Math.max(0, Math.sin(step + i * Math.PI)), side = i ? 1 : -1;
      p.with((px, py) => { const k = Math.max(0, (py - 780) / 320); return [px + side * 46 * lift * Math.sin(Math.PI * Math.min(1, k)), py - 185 * lift * k]; }, () => p.with(short, () => legs(p, rim, [m])));
    }
    p.with((px, py) => [px + 22 * hips, py + SQUAT + bob], () => {
      // the shoulders turn against the hips
      p.with((px, py) => { const k = Math.max(0, (700 - py) / 300); return [px - 40 * hips * k, py + 0.09 * hips * k * (px - 640)]; }, () => {
        p.fill(TORSO, { col: SKIN.skin, col2: SKIN.shade, grad: [640, 520, 640, 730], hard: 0.5, ink: INK, inkW: 3.4, tex: 0.3, shade: SKIN.shade, shadeW: 30, rim, rimW: 10 });
        const c = { clip: TORSO };
        p.fill([[764, 360, 1], [900, 440], [850, 780], [690, 780, 1], [770, 640], [730, 520, 1]], { ...c, col: "#160d2c", a1: 0.45 });
        p.line([[640, 420], [636, 500], [642, 580], [640, 660]], [0, 5, 4, 0], INK, c);
        for (const m of [(q) => q, flip]) {
          p.line(m([[470, 462], [528, 500], [582, 496]]), [0, 4, 0], INK, c);
          p.line(m([[500, 590], [540, 628], [590, 646]]), [0, 3.4, 0], INK, c);
          for (let i = 0; i < 24; i++) { const X = 450 + 180 * hash(i + 7), Y = 420 + 220 * hash(i + 70); p.line(m([[X, Y], [X + 2, Y + 8], [X + 3, Y + 15]]), [0, 2, 0], INK, { ...c, a1: 0.45 }); }
          hatch(p, ...m([[520, 560]])[0], { ang: m === flip ? 2.2 : 0.95, len: 40, n: 8, gap: m === flip ? 8 : -8, ...c });
        }
      });
      for (const [dx, seed] of [[-104, 0], [70, 2]]) {
        const sw = 22 * Math.sin(t * 4 + seed) - 34 * hips, end = [[622 + dx, 712], [664 + dx, 716], [690 + dx + sw * 0.5, 830], [700 + dx + sw, 906, 1], [670 + dx + sw, 876, 1], [642 + dx + sw, 910, 1], [636 + dx + sw * 0.4, 820]];
        p.fill(end, { col: RED.base, col2: RED.dark, grad: [640, 720, 700, 920], hard: 0.6, jag: 14, ink: INK, inkW: 3, rim, rimW: 5 });
      }
      const belt = [[506, 660, 1], [640, 690], [774, 660, 1], [792, 726, 1], [640, 764], [488, 726, 1]];
      p.fill(belt, { col: RED.base, shade: RED.dark, shadeW: 24, light: [0, -1], ink: INK, inkW: 3.4, tex: 0.35, rim, rimW: 6 });
      for (const l of [[[500, 690], [640, 720], [780, 690]], [[494, 718], [640, 748], [786, 716]]]) p.line(l, [2, 4, 2], INK, { clip: belt, a1: 0.8 });
      p.fill(oval(640, 718, 34, 24), { col: RED.lit, shade: RED.dark, shadeW: 16, ink: INK, inkW: 3 });
      for (const [k, side] of [[0, -1], [1, 1]]) {
        // each hand swings against the foot on its side
        const swing = -105 * Math.sin(step + k * Math.PI);
        const L = [[476, 466], [420 - swing * 0.3, 590 - swing * 0.4], [412 - swing * 0.2, 692 - swing], { x: 412 - swing * 0.2, y: 742 - swing * 1.05, s: 0.46 - swing * 0.0006, ang: 3.14 }];
        arm(p, side, L, L[3], rim);
      }
      p.with(mirror, () => pauldron(p, rim));
      p.with(seat, () => nape(p, t, wind, rim));
      // the scarf from behind: round the neck, knotted, and streaming off the other way
      p.with(mirror, () => p.with((px, py) => [px, py + 30], () => scarf(p, t, wind, rim)));
      const band = [[524, 372, 1], [640, 398], [756, 372, 1], [750, 426], [640, 452], [530, 426]];
      p.fill(band, { col: RED.base, shade: RED.dark, shadeW: 22, light: [0, -1], ink: INK, inkW: 3.4, tex: 0.35, rim, rimW: 6 });
      p.line([[532, 404], [640, 428], [748, 404]], [2, 4, 2], INK, { clip: band, a1: 0.8 });
      p.fill(oval(566, 420, 38, 32), { col: RED.lit, shade: RED.dark, shadeW: 18, ink: INK, inkW: 3 });
      p.line([[544, 408], [566, 424], [590, 414]], [0, 4, 0], INK);
    });
  });
}

// the back of the seal's head: a round grey crown, cheeks wider than the hair, whiskers past them
function nape(P, t, wind, rim) {
  const skull = [[640, 112], [726, 126], [780, 178], [794, 236], [782, 270, 1], [826, 300], [832, 346], [796, 386], [710, 404], [640, 408], [570, 404], [484, 386], [448, 346], [454, 300], [498, 270, 1], [486, 236], [500, 178], [554, 126]];
  P.fill(skull, { col: SKIN.skin, col2: SKIN.shade, grad: [640, 240, 640, 390], hard: 0.6, jag: 18, ink: INK, inkW: 4, tex: 0.35, rim, rimW: 12 });
  const c = { clip: skull };
  P.fill([[440, 344, 1], [520, 382], [640, 390], [760, 382], [840, 344, 1], [840, 430, 1], [440, 430, 1]], { ...c, col: CREAM, ink: INK, inkW: 2.4 });
  for (const m of [(q) => q, flip]) {
    for (const [i, a] of [322, 342, 362].entries()) {
      const w = 3 * Math.sin(t * 5 + i), q = m([[504, a], [458, a - 8 + i * 6 + w], [424, a - 2 + i * 14 + w * 2]]);
      P.line(q, [9, 7, 0], INK, {});
      P.line(q, [5, 3.6, 0], "#fff4e8", {});
    }
  }
  P.fill([[744, 120, 1], [860, 200], [860, 420], [640, 430, 1], [724, 376], [752, 290], [742, 196]], { ...c, col: "#160d2c", a1: 0.4 });
  for (let i = 0; i < 46; i++) { const X = 500 + 280 * hash(i + 3), Y = 160 + 220 * hash(i + 33), d = (X - 640) * 0.05; P.line([[X, Y], [X + d * 0.5, Y + 8], [X + d, Y + 17]], [0, 2.2, 0], INK, { ...c, a1: 0.45 }); }
  P.line([[560, 376], [640, 388], [720, 376]], [0, 4, 0], INK, c);
  // the fold where each full cheek meets the skull
  for (const m of [(q) => q, flip]) P.line(m([[516, 270], [478, 310], [474, 352], [500, 376]]), [0, 6, 4, 0], INK, c);
  hairNape(P, { t, wind, rim });
}
