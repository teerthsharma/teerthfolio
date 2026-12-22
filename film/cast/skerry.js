// The arena duel's champion, an original: the seal as Skerry, the breakwater fighter. Ink-black tied hair, tally ticks round the
// eyes, a vermilion scarf and sash, rope-wrapped hands, one bronze scale on the shoulder. The head is in skerry-head.js.
import { CX, flip, hash, turn } from "./seal-head.js";
import { fist, hatch, local, oval, palm, rope, segment } from "./skerry-parts.js";
import { EXPRESSIONS, HAIR, INK, RED, flyaways, hairBack, hairFront, head } from "./skerry-head.js";
export { EXPRESSIONS, HAIR, RED, fist, palm, rope, head, hairBack, hairFront, flyaways, turn };

export const SKIN = { skin: "#8b848a", shade: "#5c5066", deep: "#3d3149" };
const CREAM = "#ddd1c2";
const DARK = { base: "#2a1f3d", lit: "#4d3a66", dark: "#140e22" };
const BRONZE = { base: "#b98232", lit: "#f1c86a", dark: "#6d4416" };

// ---- the body, standing 1100 tall from the crest to the soles at (640, 1100)
const TORSO = [[566, 356], [552, 396], [498, 416], [446, 444], [452, 500], [498, 548], [520, 610], [556, 668], [548, 724], [640, 736], [732, 724], [724, 668], [760, 610], [782, 548], [828, 500], [834, 444], [782, 416], [728, 396], [714, 356]];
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
    const foot = m([[436, 1032], [498, 1028], [502, 1064], [488, 1094], [468, 1082], [448, 1100], [430, 1084], [402, 1100], [388, 1082], [360, 1086], [384, 1056]]);
    P.fill(foot, { col: SKIN.skin, shade: SKIN.deep, shadeW: 20, ink: INK, inkW: 3.2, tex: 0.25, rim, rimW: 5 });
    for (const a of [[[470, 1052], [468, 1080]], [[444, 1054], [430, 1082]], [[418, 1056], [390, 1080]]]) P.line(m(a), [3, 0], INK, {});
    const leg = m(LEG);
    P.fill(leg, { col: DARK.base, col2: DARK.dark, grad: [640, 880, 640, 1040], ink: INK, inkW: 3.4, tex: 0.35, shade: DARK.dark, shadeW: 34, rim, rimW: 6 });
    P.fill(m([[548, 756], [590, 770], [530, 830], [480, 872], [470, 852], [510, 800]]), { col: DARK.lit, clip: leg, tex: 0.35 });
    P.fill(m([[520, 880], [540, 900], [492, 968], [470, 1012], [466, 960], [488, 912]]), { col: DARK.lit, clip: leg, tex: 0.35 });
    for (const q of [[[628, 752], [560, 822], [500, 846]], [[636, 800], [576, 846], [548, 896]], [[454, 866], [508, 880], [546, 866]], [[462, 902], [500, 924], [522, 966]], [[486, 960], [478, 996], [492, 1026]]]) P.line(m(q), [0, 4.2, 0], INK, { clip: leg });
    // bronze ankle cuff
    const cuff = m([[422, 1004, 1], [515, 998, 1], [506, 1040, 1], [424, 1046, 1]]);
    P.fill(cuff, { col: BRONZE.base, shade: BRONZE.dark, shadeW: 20, ink: INK, inkW: 3, rim, rimW: 4 });
    P.line(m([[426, 1020], [468, 1018], [510, 1014]]), [2.6, 2.6], BRONZE.lit, {});
  }
}
function torso(P, t, rim) {
  P.fill(TORSO, { col: SKIN.skin, col2: SKIN.shade, grad: [640, 560, 640, 720], hard: 0.5, ink: INK, inkW: 3.4, tex: 0.3, shade: SKIN.shade, shadeW: 26, rim, rimW: 9 });
  const c = { clip: TORSO };
  // the cream belly, then the planes of the chest and stomach
  P.fill([[640, 430], [690, 452], [704, 520], [690, 610], [666, 700], [640, 720], [614, 700], [590, 610], [576, 520], [590, 452]], { ...c, col: CREAM, col2: "#b7a59e", grad: [640, 520, 640, 700], hard: 0.6, jag: 12, soft: 3, tex: 0.3 });
  P.fill([[566, 380], [640, 404], [714, 380], [712, 340], [566, 340]], { ...c, col: SKIN.deep, soft: 3 });
  for (const m of [(p) => p, flip]) {
    P.fill(m([[638, 500], [606, 514], [560, 512], [516, 486], [526, 524], [570, 544], [612, 540], [638, 524]]), { ...c, col: SKIN.shade, a1: 0.85 });
    P.line(m([[500, 480], [542, 510], [596, 516], [636, 500]]), [0, 4.4, 3.6, 2], INK, c);
    P.line(m([[566, 390], [592, 424], [636, 436]]), [0, 3.2, 1], INK, c);
    P.line(m([[470, 448], [500, 470], [506, 500]]), [0, 3, 0], INK, c);
    for (const [y, a] of [[560, 40], [602, 36], [642, 30]]) { P.fill(m([[636, y + 14], [636 - a, y + 22], [636 - a * 0.9, y + 30], [636, y + 24]]), { ...c, col: SKIN.shade, a1: 0.7, soft: 1.5 }); P.line(m([[636, y + 14], [636 - a * 0.6, y + 24], [636 - a - 8, y + 16]]), [1, 3, 0], INK, { ...c, a1: 0.8 }); }
    for (const q of [[[520, 560], [544, 580], [566, 586]], [[532, 592], [550, 610], [570, 614]], [[560, 660], [584, 692], [604, 712]]]) P.line(m(q), [0, 3, 0], INK, { ...c, a1: 0.7 });
    for (let i = 0; i < 26; i++) { const x = 470 + 140 * hash(i), y = 440 + 260 * hash(i + 30); P.line(m([[x, y], [x + 3, y + 7], [x + 4, y + 13]]), [0, 1.6, 0], INK, { ...c, a1: 0.4 }); }
  }
  P.line([[640, 514], [640, 600], [640, 690]], [0, 3.4, 0], INK, c);
  // one flat shadow down the side away from the light, and the head's cast shadow on the chest
  P.fill([[736, 398, 1], [860, 440], [820, 760], [668, 760, 1], [726, 660], [736, 588, 1], [700, 540], [776, 500, 1], [760, 440]], { ...c, col: "#160d2c", a1: 0.45 });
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

function deltoids(P, rim) {
  for (const m of [(p) => p, flip]) {
    const q = m([[540, 404], [492, 414], [450, 440], [434, 488], [440, 532], [470, 520], [490, 488], [520, 462], [556, 440]]);
    P.fill(q, { col: SKIN.skin, shade: SKIN.shade, shadeW: 24, ink: INK, inkW: 3, tex: 0.25, rim, rimW: 8 });
    P.line(m([[478, 428], [458, 468], [460, 500]]), [0, 3.4, 0], INK, {});
    hatch(P, ...m([[446, 500]])[0], { ang: m === flip ? 2.1 : 1.05, len: 30, n: 5, gap: m === flip ? 8 : -8, clip: q });
  }
}

// arms: shoulder, elbow, wrist on the left of the picture; mirrored for the right
const flesh = (rim) => ({ col: SKIN.skin, shade: SKIN.shade, shadeW: 30, ink: INK, inkW: 3.4, tex: 0.25, rim, rimW: 8 });
function coils(P, a, b, rim) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L;
  const n = Math.max(2, Math.round((L * 0.36) / 17));
  for (let i = 0; i < n; i++) {
    const u = 0.66 + (0.34 * i) / n, w = 45 - 30 * Math.max(0, u - 0.4), at = (k, v) => [a[0] + dx * u + nx * k + ux * v, a[1] + dy * u + ny * k + uy * v];
    rope(P, [at(-w, -6 + 4 * hash(i)), at(0, 4), at(w, 6 - 4 * hash(i + 9))], 12, { rim });
  }
}
function arm(P, side, [sh, el, wr], hand, rim) {
  const m = ([x, y]) => (side < 0 ? [x, y] : [2 * CX - x, y]), a = m(sh), b = m(el), c = m(wr);
  segment(P, a, b, [92, 106, 62], flesh(rim));
  segment(P, b, c, [68, 84, 46], flesh(rim));
  coils(P, b, c, rim);
  if (!hand) return;
  const [x, y] = m([hand.x, hand.y]);
  (hand.open ? palm : fist)(P, { ...hand, x, y, ang: (hand.ang ?? 0) * (side < 0 ? 1 : -1), mirror: side > 0, ...SKIN, cord: true, rim });
}
const POSES = {
  // walking in: hands low and loose
  idle: [[[476, 466], [424, 590], [424, 694], { x: 424, y: 742, s: 0.42, ang: 3.14 }], [[476, 466], [424, 590], [424, 694], { x: 424, y: 742, s: 0.42, ang: 3.14 }]],
  // the count: the lead hand open to read the blow, the other fist chambered
  guard: [[[476, 466], [332, 540], [388, 500], { x: 390, y: 426, s: 0.74, ang: -0.12, open: true }], [[476, 466], [390, 596], [446, 664], { x: 468, y: 650, s: 0.55, ang: 1.25 }]],
  // the count complete: both fists clenched low, chest open
  power: [[[476, 466], [352, 556], [362, 650], { x: 362, y: 706, s: 0.8, ang: 2.95 }], [[476, 466], [352, 556], [362, 650], { x: 362, y: 706, s: 0.8, ang: 2.95 }]],
  // the one counter, straight down the lens
  counter: [[[476, 466], [356, 530], [420, 640], { x: 446, y: 640, s: 0.52, ang: 1.9 }], [[478, 470], [372, 626], [480, 650], { x: 552, y: 596, s: 1.45, ang: 0.8 }]],
};

// o: x, y (where the soles stand), s (scale), t, wind, yaw/pitch/roll, expression, pose (idle|guard|power|counter), lean, rim
export function champion(P, o = {}) {
  const { x = 640, y = 1100, s = 1, t = 0, wind = 1, pose = "guard", lean = 0 } = o;
  const rim = o.rim ?? "#ffd36a", breathe = 2.4 * Math.sin(t * 2.1);
  local(P, { x, y, s, from: [640, 1100] }, (p) => {
    const [L, R] = POSES[pose];
    scarf(p, t, wind, rim);
    legs(p, rim);
    // the trunk breathes and leans about the hips
    const c = Math.cos(lean), n = Math.sin(lean);
    p.with((px, py) => [640 + c * (px - 640) - n * (py - 720), 720 + n * (px - 640) + c * (py - 720) + breathe * Math.max(0, Math.min(1, (760 - py) / 200))], () => {
      torso(p, t, rim);
      sash(p, t, wind, rim);
      arm(p, -1, L, L[3], rim);
      if (pose !== "counter") arm(p, 1, R, R[3], rim);
      deltoids(p, rim);
      pauldron(p, rim);
      head(p, { ...o, t, rim });
      collar(p, rim);
      if (pose === "counter") arm(p, 1, R, R[3], rim);
    });
  });
}

// seen from behind, walking away: same soles and height as champion. step is the walk phase in radians.
export function back(P, o = {}) {
  const { x = 640, y = 1100, s = 1, t = 0, wind = 1, step = 0 } = o;
  const rim = o.rim ?? "#ffd36a", mirror = (px, py) => [1280 - px, py];
  local(P, { x, y, s, from: [640, 1100] }, (p) => {
    for (const [i, m] of [(q) => q, flip].entries()) {
      const lift = 70 * Math.max(0, Math.sin(step + i * Math.PI));
      p.with((px, py) => [px, py - lift * Math.max(0, (py - 740) / 360)], () => legs(p, rim, [m]));
    }
    p.with((px, py) => [px + 8 * Math.sin(step), py - 9 * Math.abs(Math.cos(step))], () => {
      p.fill(TORSO, { col: SKIN.skin, col2: SKIN.shade, grad: [640, 520, 640, 730], hard: 0.5, ink: INK, inkW: 3.4, tex: 0.3, shade: SKIN.shade, shadeW: 30, rim, rimW: 10 });
      const c = { clip: TORSO };
      p.fill([[748, 400, 1], [870, 460], [820, 760], [684, 760, 1], [740, 640], [700, 520, 1]], { ...c, col: "#160d2c", a1: 0.45 });
      p.line([[640, 400], [636, 480], [642, 570], [640, 660]], [0, 6, 5, 0], INK, c);
      for (const m of [(q) => q, flip]) {
        p.line(m([[628, 416], [580, 436], [540, 486], [552, 540], [596, 552], [626, 520]]), [0, 4.4, 4, 0], INK, c);
        p.line(m([[470, 452], [520, 462], [552, 444]]), [0, 3.6, 0], INK, c);
        p.line(m([[524, 560], [560, 620], [620, 656]]), [0, 4, 0], INK, c);
        p.fill(m([[548, 480], [600, 462], [620, 500], [572, 528]]), { ...c, col: SKIN.shade, a1: 0.6, soft: 4 });
        hatch(p, ...m([[540, 590]])[0], { ang: m === flip ? 2.2 : 0.95, len: 40, n: 8, gap: m === flip ? 8 : -8, ...c });
      }
      const belt = [[546, 660, 1], [640, 676], [734, 660, 1], [748, 732, 1], [640, 750], [532, 732, 1]];
      p.fill(belt, { col: RED.base, shade: RED.dark, shadeW: 24, light: [0, -1], ink: INK, inkW: 3.4, tex: 0.35, rim, rimW: 6 });
      for (const l of [[[540, 684], [640, 704], [740, 682]], [[536, 712], [640, 732], [744, 708]]]) p.line(l, [2, 4, 2], INK, { clip: belt, a1: 0.8 });
      for (const [dx, seed] of [[-34, 0], [20, 2]]) {
        const sw = 22 * Math.sin(t * 4 + seed) + 30 * Math.sin(step), tail = [[622 + dx, 712], [664 + dx, 716], [690 + dx + sw * 0.5, 830], [700 + dx + sw, 926, 1], [670 + dx + sw, 896, 1], [642 + dx + sw, 930, 1], [636 + dx + sw * 0.4, 820]];
        p.fill(tail, { col: RED.base, col2: RED.dark, grad: [640, 720, 700, 920], hard: 0.6, jag: 14, ink: INK, inkW: 3, rim, rimW: 5 });
      }
      p.fill(oval(640, 708, 34, 22), { col: RED.lit, shade: RED.dark, shadeW: 16, ink: INK, inkW: 3 });
      for (const [k, side] of [[0, -1], [1, 1]]) {
        const swing = 26 * Math.sin(step + k * Math.PI);
        const L = [[476, 466], [424, 590 - swing * 0.4], [424, 694 - swing], { x: 424, y: 742 - swing, s: 0.42, ang: 3.14 }];
        arm(p, side, L, L[3], rim);
      }
      deltoids(p, rim);
      p.with(mirror, () => pauldron(p, rim));
      p.with(mirror, () => hairBack(p, { t, wind, rim }));
      const skull = [[640, 96], [700, 104], [750, 140], [774, 200], [778, 270], [764, 320], [792, 356, 1], [730, 348], [736, 396, 1], [686, 372], [662, 420, 1], [640, 378], [610, 418, 1], [592, 372], [540, 394, 1], [550, 346], [486, 356, 1], [516, 316], [502, 270], [506, 200], [530, 140], [580, 104]];
      for (const m of [(q) => q, flip]) for (const [a, b] of [[284, 8], [304, 2], [324, -10]]) p.line(m([[520, a], [486, a + b * 0.4], [452, a + b]]), [2, 1.6, 0], "#f2e9e6", {});
      p.fill(skull, { col: HAIR.base, col2: HAIR.dark, grad: [640, 150, 640, 380], hard: 0.6, jag: 26, ink: INK, inkW: 3.6, tex: 0.25, rim, rimW: 10 });
      for (const [a, b, c2] of [[[520, 300], [530, 160], [628, 84]], [[560, 370], [560, 210], [632, 90]], [[620, 390], [612, 230], [638, 92]], [[700, 370], [712, 210], [648, 90]], [[756, 300], [744, 160], [652, 84]], [[660, 390], [672, 240], [642, 94]]]) p.line([a, b, c2], [0, 6, 2], HAIR.lit, { clip: skull });
      p.line([[530, 190, 1], [566, 140], [590, 160, 1], [622, 120], [646, 150, 1], [684, 122], [702, 150, 1], [748, 176]], [0, 9, 9, 9, 0], HAIR.shine, { clip: skull, a1: 0.85 });
      collar(p, rim);
      for (const [i, v] of [72, 86, 100].entries()) { const q = [[610, v + 6], [640, v - 4 + i], [668, v + 4]]; p.line(q, [15, 17, 15], INK, {}); p.line(q, [10, 12, 10], i === 1 ? RED.lit : RED.base, {}); }
    });
  });
}

// the whole figure as flat shapes (guard stance), for silhouettes
export const SILHOUETTE = [
  TORSO, LEG, flip(LEG),
  [[505, 290], [492, 170], [520, 110], [424, 190], [416, 284], [318, 296], [340, 200], [270, 222], [330, 134], [358, 40], [352, -8], [420, -38], [506, -36], [590, 40], [640, 52], [724, -6], [690, 60], [772, 116], [790, 170], [782, 300], [775, 330], [700, 392], [580, 392], [505, 330]],
  [[446, 444], [370, 560], [350, 600], [420, 610], [462, 560], [520, 500]],
  [[834, 444], [920, 590], [900, 620], [830, 690], [790, 640], [840, 590], [782, 520]],
  [[700, 372], [884, 362], [1050, 286], [1190, 214], [1060, 356], [906, 428], [780, 450]],
];
