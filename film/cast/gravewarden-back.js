// The Gravewarden from behind the shoulder: the wide dome running into the cloak, the mane, the collar stones.
import * as K from "./gravewarden.js";
import { eye } from "./gravewarden-face.js";
import { hash } from "./seal-head.js";

export function back(P, o = {}) {
  const { t = 0 } = o, w = (i, a = 14) => a * Math.sin(t * 3.1 + i * 1.7);
  // three-quarter turn toward the army: the round head, one cheek, the blunt muzzle in profile and one red eye
  const lock = (r, c, e, wd, i) => {
    const tip = [e[0] + w(i, 9), e[1] + w(i + 2, 7)];
    const q = [[r[0] - wd * 0.3, r[1] + 6], [c[0] - wd / 2, c[1]], [tip[0], tip[1], 1], [c[0] + wd / 2, c[1] - 6], [r[0] + wd * 0.3, r[1]]];
    P.fill(q, { col: "#170c10", col2: "#060203", grad: [r[0], r[1], tip[0], tip[1]], hard: 0.5, jag: 20, ink: K.INK, inkW: 3.4, rim: K.RIM, rimW: 6, rimDir: [-0.5, -0.86] });
    P.line([[r[0], r[1] + 10], [c[0], c[1]], [tip[0] * 0.8 + c[0] * 0.2, tip[1] * 0.8 + c[1] * 0.2]], [0, 6, 0], "#5a2c34", { clip: q });
  };
  // the mane, seen from behind, leaves to the left off the crown; the wide dome stands bare under it
  [[[540, 150], [420, 150], [320, 240], 46], [[560, 116], [430, 60], [300, 110], 50], [[620, 100], [520, 10], [380, 30], 34]].forEach(([r, c, e, wd], i) => lock(r, c, e, wd, i));
  const yoke = [[398, 320, 1], [452, 448], [560, 486], [760, 492], [880, 440], [936, 372, 1], [948, 520], [860, 600], [660, 604], [490, 566], [398, 452]];
  P.fill(yoke, { col: K.BONE.low, col2: K.BONE.dark, grad: [640, 380, 640, 600], hard: 0.6, jag: 18, ink: K.INK, inkW: 5, rim: K.RIM, rimW: 9, rimDir: [0.6, -0.8], tex: 0.6 });
  const skull = [[640, 124], [556, 130], [488, 164], [446, 226], [432, 306], [420, 376], [388, 440], [520, 470], [700, 470], [876, 440], [848, 380], [846, 300], [830, 222], [784, 160], [718, 128]];
  P.fill(skull, { col: K.FUR.lit, ink: K.INK, inkW: 6, rim: K.RIM, rimW: 16, rimDir: [1, -0.3] });
  P.fill([[600, 280], [690, 360], [800, 330], [870, 470], [400, 470], [470, 360]], { clip: skull, col: K.FUR.shade });
  // three-quarter: the muzzle sits on the near cheek, wholly inside the outline
  const muzzle = [[752, 270], [784, 260], [812, 268], [822, 290], [812, 312], [790, 320], [774, 336], [750, 326], [738, 298]];
  P.fill(muzzle, { col: "#f2ead8", ink: K.INK, inkW: 4, clip: skull });
  P.fill([[740, 310], [790, 316], [830, 296], [830, 350], [736, 350]], { clip: muzzle, col: "#b4aebb" });
  P.fill([[796, 262], [816, 268], [821, 280, 1], [807, 288], [794, 278]], { col: "#17101a", ink: K.INK, inkW: 3 });
  P.line([[814, 296], [804, 312], [790, 312], [780, 302], [768, 318]], [2, 5, 5, 4, 1], K.INK);
  for (const [x, y] of [[772, 284], [786, 292], [768, 298]]) P.fill([[x - 3, y], [x, y - 3], [x + 3, y], [x, y + 3]], { col: "#4a4258" });
  for (const [a, b, c] of [[[788, 290], [846, 276], [902, 284]], [[786, 300], [842, 306], [892, 332]], [[778, 308], [816, 338], [848, 370]]]) { P.line([a, b, c], [0, 5, 0], K.INK); P.line([a, b, c], [0, 2.2, 0], "#fbf6ea"); }
  P.with((x, y) => [756 + (x - 756) * 0.82, y], () => eye(P, 756, 228, 32, { open: 0.8, tilt: 14, glow: 1.3, side: -1, look: [6, 0] }));
  P.line([[714, 196], [756, 200], [804, 188]], [3, 15, 3], K.INK);
  // the swept cap over the back of the crown, torn along the face side
  const cap = [[640, 108], [552, 120], [484, 166], [448, 236], [440, 344, 1], [492, 268], [548, 226], [622, 196], [704, 184], [766, 196], [816, 236, 1], [794, 166], [728, 116]];
  P.fill(cap, { col: "#1c1014", col2: "#070304", grad: [520, 120, 660, 300], hard: 0.6, jag: 16, ink: K.INK, inkW: 4, rim: K.RIM, rimW: 9, rimDir: [-0.8, -0.6] });
  for (const [a, b, c] of [[[740, 120], [600, 130], [490, 230]], [[700, 110], [580, 110], [494, 180]], [[730, 150], [640, 190], [540, 270]]]) { P.line([a, b, c], [0, 8, 0], "#4d272d", { clip: cap }); P.line([[a[0] - 6, a[1] + 16], [b[0], b[1] + 18], c], [0, 3, 0], K.INK, { clip: cap }); }
  P.fill([[500, 196, 1], [560, 134], [646, 108], [740, 130, 1], [650, 128], [570, 154]], { col: "#8a4a4e", clip: cap, wob: 1.4 });
  K.headstone(P, { x: 450, y: 520, w: 128, h: 270, ang: -0.3, side: 1, seed: 8, t, glow: 1.4, tone: 1 });
  K.headstone(P, { x: 884, y: 628, w: 120, h: 250, ang: 0.34, top: "broken", side: -1, seed: 9, t, glow: 1.4, tone: 1 });
  const cloak = [[398, 428, 1], [520, 404], [640, 438], [760, 404], [866, 428, 1], [960, 476], [1010, 560], [1060 + w(0), 664], [1200 + w(1, 26), 760, 1], [900, 724, 1], [860 + w(2), 830, 1], [430, 830, 1], [360 + w(3), 716, 1], [236 + w(4), 790, 1], [278, 620], [334, 500]];
  P.fill(cloak, { col: "#1d1014", col2: "#070304", grad: [520, 380, 720, 700], hard: 0.55, jag: 30, ink: K.INK, inkW: 5, rim: K.RIM, rimW: 16, rimDir: [0.6, -0.8] });
  const on = { clip: cloak };
  P.fill([[560, 360], [610, 470], [590, 620], [520, 830], [470, 830], [540, 610], [548, 470], [500, 380]], { ...on, col: "#341f25" });
  P.fill([[830, 400], [950, 480], [1020, 590], [1160 + w(1, 26), 740], [960, 660], [890, 540]], { ...on, col: K.BLOOD.base, col2: K.BLOOD.low, grad: [850, 420, 1100, 720], hard: 0.7, jag: 18, ink: K.INK, inkW: 3 });
  for (const [i, q] of [[[640, 390], [652, 520], [628, 660], [646, 800]], [[720, 420], [760, 560], [800 + w(2), 800]], [[540, 430], [470, 580], [420, 800]], [[780, 410], [880, 560], [920, 700]], [[420, 470], [360, 590], [330, 700]]].entries()) P.line(q.map(([x, y], k) => [x + (k ? w(i + k, 7) : 0), y]), [0, 9, 5, 0], "#030102", on);
  // the high collar and the mark on his back: a stone cross stitched in bone
  P.fill([[398, 428, 1], [520, 404], [640, 438], [760, 404], [866, 428, 1], [760, 470], [640, 488], [520, 470]], { col: "#10070a", ink: K.INK, inkW: 3.5, rim: K.BONE.base, rimW: 5, rimDir: [0, -1] });
  for (const q of [[[640, 510], [640, 590], [640, 690]], [[590, 550], [640, 546], [690, 550]]]) { P.line(q, [15, 20, 15], K.BONE.low, { ink: K.INK, ...on }); P.line(q, [2, 5, 2], K.BLOOD.hot, on); }
  for (let i = 0; i < 26; i++) { const x = 480 + 340 * hash(i + 5), y = 450 + 300 * hash(i + 31); P.line([[x, y], [x + 3, y + 22]], [0, 3.2, 0], "#4a2a32", on); }
}
