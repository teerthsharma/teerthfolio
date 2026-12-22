// HALCYON walking, in true profile, facing screen left: the seal's dome and round muzzle, the shaved side, the knot trailing behind.
import { hairBack } from "./halcyon-head.js";
import { FUR, GI, HAIR, INK, ROPE, oval, pen, tube } from "./halcyon-rig.js";
import { hand, leg, rope } from "./halcyon.js";

const RIM = "#ffe0f0";
const SKULL = [[640, 100], [704, 108], [752, 148], [774, 212], [770, 290], [744, 348], [696, 390], [622, 400], [556, 384], [512, 350], [460, 340], [428, 316], [420, 284], [434, 260], [470, 244], [508, 232], [522, 184], [548, 138], [590, 108]];
const NAP = [[596, 108], [660, 104], [716, 124], [756, 164], [772, 224], [746, 266], [712, 232], [676, 206], [640, 196], [606, 164]];

function profile(P, t) {
  P.with((x, y) => [x + 16, y], () => hairBack(P, { t, wind: 1.4, rim: RIM }));
  P.fill(SKULL, { col: FUR.base, ink: INK, inkW: 4.8, shade: FUR.shade, shadeW: 44, rim: RIM, rimW: 9, rimDir: [-0.8, -0.6] });
  P.fill(NAP, { col: "#8f7bab", ink: "#4a3566", inkW: 2.4 });
  P.line([[622, 118], [690, 122], [742, 168], [756, 226]], [0, 4, 4, 0], "#efe6f6");
  P.fill(oval(578, 300, 34, 20, 14), { col: "#ff9fc0", a1: 0.75, soft: 7 });
  // the round muzzle pad, the nose on its tip, whiskers swept back
  P.fill(oval(468, 300, 50, 37, 18), { col: FUR.lit, ink: INK, inkW: 3, inkV: 0.3 });
  P.fill([[424, 264], [444, 254], [462, 262], [456, 282], [438, 290], [422, 280]], { col: "#3a3248", ink: INK, inkW: 3 });
  P.line([[430, 266], [442, 260], [452, 262]], [0, 4, 0], "#a9adbb");
  P.line([[434, 324], [458, 334], [484, 328]], [1, 4, 1], INK);
  for (const [x, y] of [[462, 298], [480, 312], [488, 292]]) P.fill(oval(x, y, 3), { col: INK });
  for (const [a, b] of [[292, -30], [306, 2], [318, 34]]) P.line([[492, a], [556, a + b * 0.4], [612, a + b]], [3, 2, 0], INK);
  // one eye, shut, and a level brow
  P.line([[520, 224], [540, 240], [566, 244], [590, 232]], [2, 9, 9, 2], INK);
  for (const [x, y] of [[584, 236], [590, 228]]) P.line([[x, y], [x + 18, y + 8]], [4.4, 0], INK);
  P.line([[512, 194], [546, 186], [590, 192]], [1, 9, 3], "#3c3150");
  // the hair pulled up into its cord
  const cap = [[534, 160, 1], [552, 112], [598, 78], [650, 60], [706, 74], [740, 112], [752, 150, 1], [706, 120], [660, 126], [618, 140], [576, 132]];
  P.fill(cap, { col: HAIR.lit, ink: HAIR.ink, inkW: 3, shade: HAIR.mid, shadeW: 24, rim: RIM, rimW: 5 });
  for (const q of [[[556, 134], [600, 94], [660, 70]], [[620, 132], [640, 94], [668, 70]], [[716, 116], [700, 86], [676, 68]]]) P.line(q, [0, 2.6, 0.6], HAIR.deep, { clip: cap });
  const band = [[632, 56, 1], [668, 48], [702, 58, 1], [704, 84, 1], [668, 80], [632, 86, 1]];
  P.fill(band, { col: GI.base, ink: INK, inkW: 3, shade: GI.dark, shadeW: 12 });
  for (const x of [646, 664, 682]) P.line([[x - 3, 50], [x + 3, 68], [x - 1, 86]], [6, 7, 6], HAIR.lit, { clip: band });
}

// x, y: the ground under the feet; k: scale; phase 0..1 is two steps, drawn as eight: contact, down, passing, up for each
// foot. tint: an after-image
const BOB = [0, 30, -8, -32];
export function side(P, { x = 640, y = 1130, k = 1, t = 0, phase = 0, tint } = {}) {
  const n = Math.round((((phase % 1) + 1) % 1) * 8) % 8, ph = n / 8;
  // the body drops and lifts with the step; the head and the sash follow one drawing late
  const Q = pen(P, { k, tint }), far = pen(P, { k, tint: tint ?? "#3d1c5c" }), c = Math.cos(ph * 6.2832), bob = BOB[n % 4], late = BOB[(n + 3) % 4];
  Q.with((px, py) => [x + (px - 640) * k, y + (py - 1130) * k, k], () => {
    const skin = { col: FUR.base, ink: INK, inkW: 4.2, shade: FUR.shade, shadeW: 30, rim: RIM, rimW: 9 };
    // an arm swings from the shoulder, u -1 back .. 1 forward (screen left)
    const arm = (u, back) => {
      const sh = [662, 520 + bob], el = [662 - 92 * u + 14, 640 + bob - 10 * Math.abs(u)], wr = [650 - 215 * u, 722 + late - 70 * Math.max(0, u)];
      (back ? far : Q).fill(tube([[sh[0] + 6, sh[1] - 6], sh, el, wr], [86, 100, 72, 50]), skin);
      if (!back) Q.line([[el[0] + 14, el[1] - 26], [el[0] + 30, el[1]], [el[0] + 16, el[1] + 22]], [0, 5, 0], INK);
      hand(back ? far : Q, { x: wr[0], y: wr[1], ang: 3.14 + 0.6 * u, grip: "open", mirror: true, rim: RIM, s: 0.92 });
    };
    // stance: the foot stays flat and travels back under the hip; swing: it peels off behind, folds high, reaches out
    const step = (at, pen_) => {
      const m = Math.round((((at % 1) + 1) % 1) * 8) % 8, i = m % 4, swing = m >= 4;
      const fx = 640 + (swing ? [200, 140, -40, -180][i] : [-220, -115, -5, 105][i]), lift = swing ? [54, 150, 118, 44][i] : 0;
      const bend = swing ? [44, 100, 122, 46][i] : [8, 62, 34, 12][i];
      leg(pen_, pen_ === far ? 722 : 696, 766 + bob, [(640 + fx) / 2 - bend, 932 - lift * 0.55 + bob * 0.5], [fx, 1088 - lift], -1, RIM);
    };
    arm(-c, true);
    step(ph + 0.5, far);
    step(ph, Q);
    // the trunk: one seal pear, chest forward, running up into the head
    Q.with((px, py) => [px, py + bob], () => {
      Q.fill([[532, 340], [690, 330], [752, 400], [756, 500], [700, 560], [560, 540], [528, 440]], skin);
      const vest = [[566, 446, 1], [650, 470], [716, 430, 1], [756, 500], [752, 640], [732, 770, 1], [560, 790, 1], [540, 660], [540, 540]];
      Q.fill(vest, { col: GI.base, ink: INK, inkW: 3.8, shade: GI.dark, shadeW: 56, rim: "#ff9fd0", rimW: 12, rimDir: [-0.9, -0.4], tex: 0.28 });
      Q.line([[570, 452], [626, 540], [650, 640], [690, 752]], [7, 16, 14, 8], GI.deep, { clip: vest });
      Q.line([[578, 450], [636, 538], [662, 640], [702, 750]], [2, 5, 4, 2], GI.edge, { clip: vest });
      Q.fill([[552, 746], [734, 742], [752, 820], [660, 850], [560, 824]], { col: GI.base, ink: INK, inkW: 3.4, shade: GI.dark, shadeW: 36, tex: 0.28 });
      const sway = 16 * Math.sin(t * 2.8) + late * 1.8;
      rope(Q, [[548, 748], [610, 772], [690, 764], [742, 736]], 24);
      rope(Q, [[550, 770], [612, 794], [692, 786], [744, 758]], 22);
      rope(Q, [[700, 772], [738 + sway * 0.4, 836], [792 + sway, 892]], 18, true);
      rope(Q, [[696, 778], [704 + sway * 0.4, 858], [736 + sway, 940]], 18, true);
      Q.fill(oval(698, 772, 24, 20, 8), { col: ROPE.base, ink: INK, inkW: 3 });
    });
    Q.with((px, py) => [px - 4, py + 34 + late], () => profile(Q, t));
    arm(c, false);
    // the near armhole, flat over the joint
    Q.fill(oval(668, 512 + bob, 46, 26, 12, 0.5), { col: GI.base, tex: 0.28 });
    Q.line([[628, 500 + bob], [662, 484 + bob], [704, 506 + bob], [712, 540 + bob]], [2, 8, 8, 2], INK);
  });
}

