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
  // the mane, seen from behind, streams back off the crown in one heavy mass
  [[[620, 120], [470, 30], [300, 90], 96], [[540, 160], [400, 110], [290, 220], 110], [[500, 250], [380, 240], [300, 370], 100], [[480, 330], [400, 370], [330, 500], 84], [[690, 118], [560, 20], [400, 44], 60]].forEach(([r, c, e, wd], i) => lock(r, c, e, wd, i));
  const yoke = [[398, 320, 1], [452, 448], [560, 486], [760, 492], [880, 440], [904, 436, 1], [948, 520], [860, 600], [660, 604], [490, 566], [398, 452]];
  P.fill(yoke, { col: K.BONE.low, col2: K.BONE.dark, grad: [640, 380, 640, 600], hard: 0.6, jag: 18, ink: K.INK, inkW: 5, rim: K.RIM, rimW: 9, rimDir: [0.6, -0.8], tex: 0.6 });
  const skull = [[640, 124], [556, 130], [488, 164], [446, 226], [432, 306], [420, 376], [388, 440], [520, 470], [700, 470], [866, 440], [832, 384], [846, 330], [868, 300], [854, 268], [826, 240], [818, 196], [784, 156], [718, 128]];
  P.fill(skull, { col: K.FUR.lit, ink: K.INK, inkW: 6, rim: K.RIM, rimW: 16, rimDir: [1, -0.3] });
  // the shade runs under the cheek and the muzzle, one soft curve from the nape to the chin
  P.fill([[430, 362], [530, 390], [640, 394], [716, 370], [764, 332], [812, 316], [856, 322], [900, 500], [380, 500]], { clip: skull, col: K.FUR.shade });
  // three-quarter: the muzzle pushes the cheek's outline out, so the profile has a nose
  P.with((x, y) => [x + 34, y], () => {
  const muzzle = [[752, 270], [784, 260], [812, 268], [822, 290], [812, 312], [790, 320], [774, 336], [750, 326], [738, 298]];
  P.fill(muzzle, { col: "#f2ead8", ink: K.INK, inkW: 4, clip: skull });
  P.fill([[740, 310], [790, 316], [830, 296], [830, 350], [736, 350]], { clip: muzzle, col: "#b4aebb" });
  P.fill([[796, 262], [816, 268], [821, 280, 1], [807, 288], [794, 278]], { col: "#17101a", ink: K.INK, inkW: 3 });
  P.line([[814, 296], [804, 312], [790, 312], [780, 302], [768, 318]], [2, 5, 5, 4, 1], K.INK);
  for (const [x, y] of [[772, 284], [786, 292], [768, 298]]) P.fill([[x - 3, y], [x, y - 3], [x + 3, y], [x, y + 3]], { col: "#4a4258" });
  for (const [a, b, c] of [[[788, 290], [846, 276], [902, 284]], [[786, 300], [842, 306], [892, 332]], [[778, 308], [816, 338], [848, 370]]]) { P.line([a, b, c], [0, 5, 0], K.INK); P.line([a, b, c], [0, 2.2, 0], "#fbf6ea"); }
  });
  P.with((x, y) => [756 + (x - 756) * 0.82, y], () => eye(P, 756, 228, 32, { open: 0.8, tilt: 14, glow: 1.3, side: -1, look: [6, 0] }));
  P.line([[714, 196], [756, 200], [804, 188]], [3, 15, 3], K.INK);
  // the swept cap over the back of the crown, torn along the face side
  const cap = [[640, 92], [540, 104], [462, 150], [414, 232], [396, 330], [356, 456, 1], [430, 420], [440, 494, 1], [486, 410], [530, 440, 1], [528, 330], [566, 246], [630, 196], [704, 180], [772, 192], [790, 240, 1], [806, 210], [840, 250, 1], [822, 166], [736, 108]];
  P.fill(cap, { col: "#1c1014", col2: "#070304", grad: [520, 120, 660, 300], hard: 0.6, jag: 16, ink: K.INK, inkW: 4, rim: K.RIM, rimW: 9, rimDir: [-0.8, -0.6] });
  for (const [a, b, c] of [[[740, 120], [600, 130], [490, 230]], [[700, 110], [580, 110], [494, 180]], [[730, 150], [640, 190], [540, 270]]]) { P.line([a, b, c], [0, 8, 0], "#4d272d", { clip: cap }); P.line([[a[0] - 6, a[1] + 16], [b[0], b[1] + 18], c], [0, 3, 0], K.INK, { clip: cap }); }
  // long locks over the back of the head, all combed one way
  [[[700, 130], [540, 130], [380, 300], 58], [[660, 160], [520, 210], [430, 400], 46], [[610, 110], [480, 120], [336, 196], 40]].forEach(([r, c, e, wd], i) => lock(r, c, e, wd, i + 7));
  P.fill([[500, 196, 1], [560, 134], [646, 108], [740, 130, 1], [650, 128], [570, 154]], { col: "#8a4a4e", clip: cap, wob: 1.4 });
  K.headstone(P, { x: 430, y: 566, w: 128, h: 270, ang: -0.3, side: 1, seed: 8, t, glow: 1.4, tone: 1 });
  const cloak = [[398, 428, 1], [520, 404], [640, 438], [760, 404], [866, 428, 1], [960, 476], [1010, 560], [1060 + w(0), 664], [1200 + w(1, 26), 760, 1], [900, 724, 1], [860 + w(2), 830, 1], [430, 830, 1], [360 + w(3), 716, 1], [236 + w(4), 790, 1], [278, 620], [334, 500]];
  P.fill(cloak, { col: "#1d1014", col2: "#070304", grad: [520, 380, 720, 700], hard: 0.55, jag: 30, ink: K.INK, inkW: 5, rim: K.RIM, rimW: 16, rimDir: [0.6, -0.8] });
  const on = { clip: cloak };
  P.fill([[560, 360], [610, 470], [590, 620], [520, 830], [470, 830], [540, 610], [548, 470], [500, 380]], { ...on, col: "#341f25" });
  P.fill([[830, 400], [950, 480], [1020, 590], [1160 + w(1, 26), 740], [960, 660], [890, 540]], { ...on, col: K.BLOOD.base, col2: K.BLOOD.low, grad: [850, 420, 1100, 720], hard: 0.7, jag: 18, ink: K.INK, inkW: 3 });
  for (const [i, q] of [[[640, 390], [652, 520], [628, 660], [646, 800]], [[720, 420], [760, 560], [800 + w(2), 800]], [[540, 430], [470, 580], [420, 800]], [[780, 410], [880, 560], [920, 700]], [[420, 470], [360, 590], [330, 700]]].entries()) P.line(q.map(([x, y], k) => [x + (k ? w(i + k, 7) : 0), y]), [0, 9, 5, 0], "#030102", on);
  // the high collar and the mark on his back: a stone cross stitched in bone
  P.fill([[398, 428, 1], [520, 404], [640, 438], [760, 404], [866, 428, 1], [760, 470], [640, 488], [520, 470]], { col: "#10070a", ink: K.INK, inkW: 3.5, rim: K.BONE.base, rimW: 5, rimDir: [0, -1] });
  for (const q of [[[640, 510], [640, 590], [640, 690]], [[590, 550], [640, 546], [690, 550]]]) { P.line(q, [15, 20, 15], K.BONE.low, { ink: K.INK, ...on }); P.line(q, [2, 5, 2], K.BLOOD.hot, on); }
  if (o.hand) raised(P, o.hand, o.smear);
  for (let i = 0; i < 26; i++) { const x = 480 + 340 * hash(i + 5), y = 450 + 300 * hash(i + 31); P.line([[x, y], [x + 3, y + 22]], [0, 3.2, 0], "#4a2a32", on); }
}

// the near flipper, open: wrist at (0, 0), fingers up, curling over toward +x; a thumb apart on the other side
function fingers(P) {
  const skin = (q, x0, x1) => P.fill(q, { col: "#3a242b", col2: "#160a0e", grad: [x0, -20, x1, -60], hard: 0.7, ink: K.INK, inkW: 3.6, rim: K.RIM, rimW: 6, rimDir: [0.8, -0.5] });
  skin(K.limb([[-18, -14], [-40, -40], [-44, -70]], [24, 18, 7]), -40, -20);
  for (const [a, b, c, w] of [[[-15, -40], [-24, -84], [-8, -118], 20], [[3, -44], [6, -94], [32, -122], 21], [[20, -38], [34, -76], [62, -92], 19]]) {
    skin(K.limb([a, b, c], [w, w * 0.8, 6]), a[0], c[0]);
    P.line([a, b, [c[0] * 0.8 + b[0] * 0.2, c[1] * 0.8 + b[1] * 0.2]], [0, 4, 0], K.BONE.base);
  }
  skin([[-22, 6, 1], [-28, -24], [-22, -48], [-4, -56], [16, -52], [30, -36], [27, -12], [21, 6, 1]], -22, 28);
}

// the near arm: rooted in a shoulder right of the collar, broken at the elbow, tapering to the wrist. hand = [elbow, wrist, bend of the wrist];
// smear leaves the arc it has just come down
function raised(P, [e, w, bend = 0], smear) {
  const s = [950, 556], a = Math.atan2(w[1] - e[1], w[0] - e[0]) + 1.5708;
  if (smear) {
    const at = (an, r) => [s[0] + Math.cos(an) * r, s[1] + Math.sin(an) * r], to = Math.atan2(w[1] - s[1], w[0] - s[0]), r = Math.hypot(w[0] - s[0], w[1] - s[1]) + 90;
    const arc = [0, 1, 2, 3, 4, 5].map((i) => at(-1.25 + ((to + 1.25) * i) / 5, r)), inner = [5, 4, 3, 2, 1, 0].map((i) => at(-1.25 + ((to + 1.25) * i) / 5, r - 18 - 16 * i));
    P.fill([...arc, ...inner], { col: "#fff1d8", col2: "#e0121c", grad: [...arc[5], ...arc[0]], hard: 0.6, ink: "#7a0610", inkW: 4 });
  }
  const sleeve = (q, from, to) => P.fill(q, { col: "#3a252b", col2: "#12080b", grad: [...from, ...to], hard: 0.6, jag: 10, ink: K.INK, inkW: 5, rim: K.RIM, rimW: 12, rimDir: [0.6, -0.8] });
  const on = (u, k = 0) => { const dx = w[0] - e[0], dy = w[1] - e[1], L = Math.hypot(dx, dy) || 1; return [e[0] + dx * u - (dy / L) * k, e[1] + dy * u + (dx / L) * k]; };
  sleeve(K.limb([s, e], [124, 78]), s, e);
  sleeve(K.limb([e, on(0.3), w], [86, 76, 46]), e, w);
  // the crease in the crook of the elbow
  P.line([on(0.04, -30), on(0.14, -8), on(0.1, 24)], [0, 5, 0], K.INK);
  // a bone cuff round the form: both rims are ellipse edges bowed toward the hand, with a shadow side
  const cuff = [[...on(0.54, 35), 1], [...on(0.9, 27), 1], on(0.97), [...on(0.9, -27), 1], [...on(0.54, -35), 1], on(0.62)];
  P.fill(cuff, { col: K.BONE.base, ink: K.INK, inkW: 4 });
  P.fill([on(0.4, 4), on(1.05, 4), on(1.05, 44), on(0.4, 44)], { clip: cuff, col: K.BONE.dark });
  P.line([on(0.6, 36), on(0.69), on(0.6, -36)], [2, 4, 2], K.INK, { clip: cuff });
  P.line([on(0.56, -24), on(0.9, -19)], [1, 5, 1], K.BONE.lit, { clip: cuff });
  K.placed(P, w[0], w[1], 1.2, () => fingers(P), a + bend);
  // the shoulder: a bone plate over the root of the arm, standing clear of the cloak
  const pad = [[870, 510, 1], [912, 474], [970, 472], [1022, 508], [1042, 578, 1], [1008, 552], [996, 606, 1], [968, 564], [928, 598, 1], [908, 552]];
  P.fill(pad, { col: "#54413a", col2: "#1d1214", grad: [930, 480, 990, 590], hard: 0.65, ink: K.INK, inkW: 5, rim: K.BONE.base, rimW: 6, rimDir: [0.5, -0.86] });
  P.line([[882, 510], [924, 488], [972, 488], [1012, 520], [1030, 562]], [2, 9, 9, 7, 1], K.BONE.lit, { clip: pad });
}
