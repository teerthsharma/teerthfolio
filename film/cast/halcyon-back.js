// HALCYON seen from behind: the shaved nape, the knot and its tail, the lotus on the back of the wrap.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";
import { FUR, GI, HAIR, INK, ROPE, tube } from "./halcyon-rig.js";
import { tail } from "./halcyon-head.js";
import { hand, hips, leg, rope } from "./halcyon.js";

const SIDES = [(p) => p, flip];
const RIM = "#ffe3f3";

// x, y: the ground under the feet; k: scale (1 is the head's own sheet)
export function back(P, { x = 640, y = 1130, k = 1, t = 0, wind = 1 } = {}) {
  const sway = 12 * Math.sin(t * 2.4) * wind;
  P.with((px, py) => [x + (px - 640) * k, y + (py - 1130) * k, k], () => {
    const skin = { col: FUR.base, ink: INK, inkW: 4 * Math.sqrt(k), shade: FUR.shade, shadeW: 40 * k, rim: RIM, rimW: 14 * k, rimDir: [0.6, -0.8] };
    const cloth = { ...skin, col: "#55204f", shade: "#2b0b2e", rim: "#ff9fd0" };
    // the arms hang easy, well off the body; their roots go under the vest
    for (const m of SIDES) {
      const inner = { ...skin, rimDir: [m === flip ? 0.9 : -0.9, -0.3] };
      P.fill(tube(m([[520, 470], [414, 588], [384, 716]]), [124, 80, 42], 30), inner);
      hand(P, { x: m([[384, 716]])[0][0], y: 712, ang: m === flip ? 2.8 : 3.48, grip: "open", mirror: m === flip, s: 0.95 });
      P.line(m([[480, 540], [440, 590], [424, 612]]), [0, 5, 0], INK, { a1: 0.6 });
    }
    // both legs, full plum trousers down to the wraps
    const lines = 4 * Math.sqrt(k);
    for (const s of [-1, 1]) leg(P, 640, 748, [640 + s * 100, 930], [640 + s * 128, 1090], s, RIM);
    hips(P, [640, 744], RIM);
    // the back of the vest: a whole torso, shoulder to waist
    const gi = [[560, 396, 1], [720, 396, 1], [806, 430], [820, 484], [770, 520], [748, 640], [766, 756, 1], [514, 756, 1], [532, 640], [510, 520], [460, 484], [474, 430]];
    P.fill(gi, { ...cloth, rimDir: [0.95, -0.2], step: 30 });
    P.fill([[640, 410], [720, 402], [806, 434], [770, 520], [748, 640], [760, 756], [690, 756], [668, 560]], { col: "#3d1240", clip: gi, a1: 0.8 });
    P.line([[640, 430], [636, 560], [642, 730]], [0, 5, 0], GI.deep, { clip: gi });
    for (const m of SIDES) {
      P.line(m([[556, 402], [496, 432], [468, 486]]), [10, 12, 6], INK);
      P.line(m([[556, 404], [498, 434], [472, 484]]), [4, 6, 3], GI.edge);
      P.line(m([[552, 500], [590, 560], [602, 660]]), [0, 6, 0], GI.deep, { clip: gi });
      P.line(m([[530, 470], [586, 478], [620, 504]]), [0, 4, 0], GI.lit, { clip: gi });
    }
    for (const [a, s] of [[-1.25, 0.72], [1.25, 0.72], [-0.62, 0.9], [0.62, 0.9], [0, 1]]) P.fill(tube([[640, 586], [640 + Math.sin(a) * 34 * s, 586 - Math.cos(a) * 34 * s], [640 + Math.sin(a) * 68 * s, 586 - Math.cos(a) * 68 * s]], [2, 30, 0]), { col: "#ff9ccb", ink: INK, inkW: lines * 0.5 });
    // the white rope round the waist, knotted at the side, its two tails hanging
    rope(P, [[514, 700], [580, 724], [700, 724], [766, 698]], 26);
    rope(P, [[516, 724], [584, 748], [696, 748], [764, 722]], 24);
    for (const [dx, len] of [[-22, 150], [30, 204]]) rope(P, [[716, 736], [716 + dx + sway * 0.4, 810], [716 + dx * 2 + sway, 736 + len]], 20, true);
    P.fill([[690, 718, 1], [722, 708], [746, 728], [734, 756], [702, 756]], { col: ROPE.base, ink: INK, inkW: 3, shade: ROPE.shade, shadeW: 14 * k });
    // the nape runs from the jowls into the shoulders, then the back of the head
    P.fill([[522, 290], [758, 290], [752, 352], [790, 440], [640, 462], [490, 440], [528, 352]], skin);
    const skull = [[640, 96], [574, 108], [526, 160], [506, 238], [500, 304], [520, 356], [580, 384], [640, 390], [700, 384], [760, 356], [780, 304], [774, 238], [754, 160], [706, 108]];
    P.fill(skull, { col: FUR.base, ink: INK, inkW: 4.4 * Math.sqrt(k), rim: RIM, rimW: 16 * k, rimDir: [0.9, -0.4] });
    P.fill([[560, 364], [640, 376], [720, 364], [746, 404], [640, 424], [534, 404]], { col: FUR.base, wob: 0 });
    P.fill([[490, 200], [556, 190], [570, 300], [620, 366], [560, 420], [490, 380]], { col: FUR.shade, clip: skull });
    for (const m of SIDES) {
      P.fill(m([[500, 250], [526, 160], [584, 112], [604, 196], [590, 300], [540, 320]]), { col: "#8773a4", clip: skull });
      for (let i = 0; i < 40; i++) { const sx = 516 + 70 * hash(i), sy = 150 + 120 * hash(i + 40); P.line(m([[sx, sy], [sx + 1.5, sy + 8]]), [2.6, 0.4], "#6d5a8c", { clip: skull }); }
      // cheek tufts and whiskers past the jowl
      for (const y of [282, 310, 336]) P.line(m([[520, y - 16], [500, y - 2], [486, y + 16]]), [9, 7, 0], INK);
      for (const [a, b] of [[296, -34], [312, -8], [328, 20]]) P.line(m([[506, a], [456, a + b * 0.3], [414, a + b]]), [4, 0], INK);
    }
    // the fold of the nape
    P.line([[566, 392], [640, 412], [714, 392]], [0, 6, 0], INK, { a1: 0.7 });
    // the ears are two small folds at the sides of the shaved skull
    for (const m of SIDES) P.line(m([[532, 246], [514, 254], [516, 270], [532, 274]]), [1, 6, 5, 1], INK);
    const up = [[590, 250], [566, 176], [586, 108], [626, 60], [654, 60], [694, 108], [714, 176], [690, 250], [666, 280], [640, 292], [614, 280]];
    P.fill(up, { col: HAIR.mid, ink: HAIR.ink, inkW: 3, shade: HAIR.dark, shadeW: 30 * k, rim: RIM, rimW: 8 * k });
    for (let i = 0; i < 9; i++) { const u = i / 8, sx = mix(578, 702, u); P.line([[sx, 270 - 40 * Math.sin(u * 3.14)], [mix(sx, 640, 0.3), 160], [mix(sx, 640, 0.85), 76]], [0, i % 2 ? 5 : 3, 0.8], i % 3 ? HAIR.ink : HAIR.lit, { clip: up }); }
    tail(P, { t, wind: wind * 1.3, rim: RIM });
    const band = [[614, 58, 1], [650, 50], [688, 56, 1], [692, 86, 1], [652, 80], [612, 88, 1]];
    P.fill(band, { col: GI.base, ink: INK, inkW: 3, shade: GI.dark, shadeW: 12 * k });
    for (const bx of [630, 650, 668]) P.line([[bx - 4, 54], [bx + 3, 68], [bx - 2, 84]], [6, 7, 6], HAIR.lit, { clip: band });
  });
}
