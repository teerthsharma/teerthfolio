// Beacon from behind, the lamp's light spilling round him: sou'wester, the great yoke and cape, elbows out.
import { flip } from "./seal-head.js";
import { INK, NAVY } from "./beacon-head.js";

const same = (p) => p;
const both = (half) => [...half, ...flip(half).reverse().filter((p) => Math.abs(p[0] - 640) > 0.5)];
const RIM = "#ffc94a";

// drawn on the sheet with the neck at (640, 420); t drives the gale
export function back(P, { t = 0, turn = 0 } = {}) {
  const w = (i, a) => 2.2 * a * (Math.sin(t * 9 + i * 1.9) + 0.4 * Math.sin(t * 17 + i * 3.1));
  const cape = [[640, 396], [500, 416], [400, 470], [356, 620], [300 + w(1, 12), 850], [190 + w(2, 30), 1120 + w(3, 24), 1], [330, 1070], [420 + w(4, 26), 1190, 1], [520, 1100], [640 + w(5, 20), 1200], [760, 1100], [900 + w(6, 30), 1210, 1], [980, 1080],
    [1180 + w(7, 44), 1130 + w(8, 40), 1], [1080 + w(9, 30), 920], [1190 + w(10, 50), 760 + w(11, 40), 1], [990, 650], [880, 470], [780, 416]];
  P.fill(cape, { col: NAVY.dark, col2: NAVY.deep, grad: [640, 420, 640, 1100], hard: 0.5, jag: 26, ink: INK, inkW: 9, rim: RIM, rimW: 16, rimDir: [0.95, -0.3], tex: 0.35 });
  const on = { clip: cape };
  [[[520, 470], [440, 720], [330, 1090]], [[590, 480], [560, 800], [520, 1110]], [[680, 490], [720, 820], [770, 1110]], [[760, 470], [870, 700], [1080, 1090]], [[820, 450], [960, 560], [1160, 760]]].forEach(([a, b, c], i) => {
    P.fill([a, [b[0] - 30 + w(i, 10), b[1]], [c[0] - 56, c[1], 1], [c[0] + 24, c[1] - 6, 1], [b[0] + 20, b[1] - 14]], { ...on, col: NAVY.deep });
    P.line([[a[0] + 18, a[1]], [b[0] + 40 + w(i, 10), b[1] - 16], [c[0] + 40, c[1] - 20]], [0, 16, 0], NAVY.base, on);
  });
  // the great yoke and both arms, elbows out past the cape, hands on hips
  for (const m of [same, flip]) {
    const rim = { rim: RIM, rimW: 18, rimDir: m === same ? [-0.8, -0.5] : [0.9, -0.4] };
    const upper = m([[420, 450], [300, 500], [190, 640], [150, 780], [230, 830, 1], [330, 780], [380, 660], [480, 580]]);
    const fore = m([[150, 760], [200, 880], [320, 940], [460, 930], [480, 850, 1], [380, 830], [280, 770], [250, 730]]);
    for (const q of [upper, fore]) P.fill(q, { col: "#b88400", ink: INK, inkW: 9, shade: "#6a4400", shadeW: 46, ...rim });
    P.line(m([[190, 780], [240, 800], [300, 768]]), [0, 9, 0], INK);
    P.line(m([[330, 560], [262, 650], [230, 740]]), [0, 14, 0], "#e0a800");
    P.fill(m([[392, 850], [460, 836], [486, 890], [456, 948], [392, 940]]), { col: NAVY.dark, ink: INK, inkW: 7, ...rim });
    const yoke = m([[640, 370], [520, 384], [400, 420], [296, 500], [262, 610, 1], [330, 580], [380, 620, 1], [450, 560], [560, 540], [640, 560]]);
    P.fill(yoke, { col: NAVY.base, ink: INK, inkW: 9, shade: NAVY.dark, shadeW: 40, ...rim });
    P.line(m([[560, 420], [430, 460], [340, 560]]), [0, 8, 0], INK, { clip: yoke });
  }
  // the hat alone swings round with the look: no face shows from behind
  P.with((x, y) => [x + 52 * turn, y + (x - 640) * 0.09 * turn], () => {
  // the hat from behind: round crown, the long brim down over the collar
  const brim = both([[640, 232], [530, 246], [480, 310], [410, 390], [290, 458, 1], [370, 490], [500, 486], [640, 516]]);
  P.fill(brim, { col: "#b88400", ink: INK, inkW: 8, shade: "#6a4400", shadeW: 40, rim: "#ffe08a", rimW: 12, rimDir: [0.9, -0.45] });
  const crown = both([[640, 116], [556, 130], [506, 196], [502, 292], [640, 316]]);
  P.fill(crown, { col: "#c99200", ink: INK, inkW: 8, shade: "#7a5000", shadeW: 44, rim: "#ffe08a", rimW: 12, rimDir: [0.9, -0.45] });
  P.line([[640, 122], [632, 210], [640, 300]], [3, 6, 3], "#5c3a00");
  P.line([[506, 288], [640, 314], [774, 288]], [9, 9, 9], INK);
  // stitched rows round the long back brim, and its lit lip
  for (const d of [0, 26]) P.line(both([[640, 470 - d], [500, 446 - d], [390 + d, 460 - d * 0.9]]).sort((p, q) => p[0] - q[0]), [1, 5, 1], "#5c3a00", { clip: brim });
  P.line([[312, 462], [480, 478], [640, 500], [800, 478], [968, 462]], [2, 9, 10, 9, 2], "#ffd860", { clip: brim });
  });
}
