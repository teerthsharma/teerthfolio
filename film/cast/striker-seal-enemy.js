// The wall: penguin keepers with nothing where a face should be. keeper(P, o) stands 1000 tall on (x, y); scene(F, t) is their close-up.
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { cowlick, tress } from "./striker-seal.js";
import { night, pane, pieces } from "./striker-seal-kit.js";

const INK = "#07040f";
const sides = [1, -1];

export function keeper(P, { x, y, h, arms = 1, lean = 0, far = 0, t = 0, hands = true } = {}) {
  const s = h / 1000, c = Math.cos(lean), n = Math.sin(lean);
  const tone = (col) => { const v = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16) / 255); return v.map((k, i) => mix(k, [0.02, 0.05, 0.16][i], far)); };
  const rim = tone("#5cbcff"), line = { ink: INK, inkW: Math.max(1.2, 9 * s), wob: 1.5 };
  P.with((u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s, s], () => {
    for (const m of sides) P.fill([[m * 60, -30], [m * 130, -80], [m * 230, -40], [m * 250, 6, 1], [m * 50, 6, 1]], { ...line, col: tone("#d98a2a") });
    for (const m of hands ? sides : []) {
      const up = mix(1.3, -0.22 + 0.02 * Math.sin(t * 3 + m), arms), ex = 190 + 330 * Math.cos(up), ey = -590 + 330 * Math.sin(up);
      P.fill([[m * 150, -680], [m * 300, mix(-640, -690, arms)], [m * ex, ey - 56], [m * (ex + 20), ey + 40], [m * 320, -520], [m * 190, -470]], { ...line, col: tone("#232a52"), col2: tone("#0b0c20"), grad: [m * 300, -700, m * 320, -520], hard: 0.85, rim, rimW: 16 * s, rimDir: [-0.3, -0.95] });
      const g = (u, v, k = 0) => [m * (ex + u * Math.cos(up) - v * Math.sin(up)), ey + u * Math.sin(up) + v * Math.cos(up), k];
      const glove = [g(-30, -80), g(60, -108), g(96, -188), g(132, -184), g(136, -112), g(182, -204), g(222, -196), g(206, -108), g(262, -168), g(298, -146), g(256, -74), g(306, -86), g(322, -48), g(264, 4), g(230, 76), g(120, 104), g(20, 74), g(-30, 60)];
      P.fill(glove, { ...line, inkW: Math.max(1.4, 11 * s), col: tone("#eef0fa"), col2: tone("#8c93bd"), grad: [...g(60, -110).slice(0, 2), ...g(140, 110).slice(0, 2)], hard: 0.85, rim, rimW: 18 * s, rimDir: [-0.4, -0.9] });
      P.fill([g(60, -54), g(150, -96), g(230, -74), g(214, 20), g(140, 54), g(74, 30)], { ...line, inkW: 5 * s, col: tone("#ff9a2e"), col2: tone("#c8531a"), grad: [...g(90, -80).slice(0, 2), ...g(190, 40).slice(0, 2)], hard: 0.8 });
      P.line([g(-6, -86), g(14, 0), g(-6, 70)], [34 * s, 40 * s, 34 * s], tone("#ff9a2e"));
      for (const [a, b] of [[g(128, -112), g(96, -60)], [g(200, -108), g(180, -86)], [g(252, -76), g(228, -58)]]) P.line([a, b], [8 * s, 0], INK);
    }
    const body = [[0, -880], [130, -850], [196, -730], [224, -610], [300, -450], [308, -260], [252, -90], [110, -20], [-110, -20], [-252, -90], [-308, -260], [-300, -450], [-224, -610], [-196, -730], [-130, -850]];
    P.fill(body, { ...line, inkW: Math.max(1.4, 13 * s), col: tone("#222a55"), col2: tone("#090a1c"), grad: [-200, -700, 90, -420], hard: 0.9, rim, rimW: 30 * s, rimDir: [-0.55, -0.8] });
    const belly = [[0, -610], [150, -560], [220, -360], [200, -160], [100, -60], [-100, -60], [-200, -160], [-220, -360], [-150, -560]];
    P.fill(belly, { col: tone("#b4c8ee"), col2: tone("#1b2a66"), grad: [-110, -420, 190, -280], hard: 0.9, wob: 2 });
    for (let i = 0; i < 26; i++) { const a = -170 + 340 * ((i * 0.618) % 1), b = -520 + 420 * ((i * 0.377) % 1); P.line([[a - 10, b], [a, b + 16], [a + 10, b]], [0, 6 * s, 0], tone("#4a68a8"), { clip: belly, a1: 0.8 }); }
    P.fill([[-260, -640], [260, -640], [200, -520], [0, -556], [-200, -520]], { clip: belly, col: tone("#10123a"), a1: 0.45 });
    const skull = [[0, -1030], [122, -992], [174, -890], [156, -770], [80, -710], [0, -696], [-80, -710], [-156, -770], [-174, -890], [-122, -992]];
    P.fill(skull, { ...line, inkW: Math.max(1.4, 13 * s), col: tone("#2a3264"), col2: tone("#0a0b20"), grad: [-130, -1000, 60, -840], hard: 0.9, rim, rimW: 26 * s, rimDir: [-0.55, -0.8] });
    for (const m of sides) P.fill([[m * 112, -962], [m * 168, -890], [m * 156, -792], [m * 92, -722], [m * 40, -700], [m * 96, -760], [m * 132, -852]], { col: tone("#ffc04a"), col2: tone("#e0621c"), grad: [0, -940, 0, -740], hard: 0.6 });
    P.fill([[-62, -740], [62, -740], [92, -660], [150, -560], [-150, -560], [-92, -660]], { col: tone("#b4c8ee"), col2: tone("#1b2a66"), grad: [-40, -640, 80, -600], hard: 0.9 });
    const mask = [[0, -888, 1], [56, -950], [112, -926], [130, -860], [106, -782], [56, -736], [0, -722], [-56, -736], [-106, -782], [-130, -860], [-112, -926], [-56, -950]];
    P.fill(mask, { col: tone("#eef6ff"), col2: tone("#324a8c"), grad: [-20, -860, 60, -845], hard: 0.93, ink: INK, inkW: 7 * s, wob: 1 });
    P.fill([[-140, -1000], [140, -1000], [140, -880], [0, -912], [-140, -880]], { clip: mask, col: tone("#10123a"), a1: 0.55 });
  });
}

// a keeper's arm thrown at the lens: arm() grows out of the front keeper, reach() is the huge glove at (x, y). m -1 mirrors it
const by = (t, m) => 6 * Math.sin(t * 2.4 + m);
function arm(P, x, y, m, t) {
  const w = [x + m * 90, y + 153 + by(t, m)], sh = [m > 0 ? 560 : 744, 520];
  P.fill([[w[0] - 6 * m, w[1] - 52], [(w[0] + sh[0]) / 2, (w[1] + sh[1]) / 2 - 58], [sh[0], sh[1] - 66], [sh[0] + 50 * m, sh[1] + 10], [sh[0], sh[1] + 80], [(w[0] + sh[0]) / 2 - 8 * m, (w[1] + sh[1]) / 2 + 42], [w[0] - 40 * m, w[1] + 20]], { col: "#2b3360", col2: "#0b0c20", grad: [x, y + 90, x + m * 60, y + 260], hard: 0.7, ink: INK, inkW: 8, rim: "#5cbcff", rimW: 14, rimDir: [0, -1] });
}
function reach(P, x, y, m, t) {
  const k = 1.3, at = (q) => q.map(([u, v, c]) => [x + m * (u - 125) * k, y + (v - 230) * k + by(t, m), c ?? 0]);
  const g = [[190, 340], [120, 362], [50, 340], [14, 296], [46, 282], [78, 296], [4, 222], [24, 194], [60, 214], [96, 262], [46, 146], [72, 124], [104, 148], [140, 244], [116, 118], [146, 100], [170, 126], [180, 236], [188, 150], [216, 140], [230, 168], [222, 270], [214, 320]];
  P.fill(at(g), { col: "#f4f5fd", col2: "#8c93bd", grad: at([[60, 140], [190, 340]]).flatMap((p) => [p[0], p[1]]), hard: 0.6, tex: 0.1, ink: INK, inkW: 9, rim: "#5cbcff", rimW: 12, rimDir: [0, -1] });
  P.fill(at([[100, 264, 1], [146, 252], [198, 262, 1], [194, 312], [150, 344], [108, 318]]), { col: "#ff9a2e", col2: "#c8531a", grad: at([[110, 250], [180, 345]]).flatMap((p) => [p[0], p[1]]), hard: 0.7, ink: INK, inkW: 5 });
  for (const q of [[[24, 214], [58, 252], [88, 290]], [[68, 140], [94, 196], [120, 250]], [[134, 116], [146, 176], [158, 232]], [[208, 156], [204, 202], [196, 240]]]) P.line(at(q), [6, 13, 11], "#3a4a86");
  for (const q of [[[128, 260], [132, 300], [150, 336]], [[170, 258], [168, 298], [152, 336]]]) P.line(at(q), [3, 5, 0], "#7a2c0c");
  P.line(at([[132, 368], [182, 346], [222, 312]]), [34, 40, 34], INK); P.line(at([[132, 368], [182, 346], [222, 312]]), [22, 27, 22], "#ff9a2e");
}

// him, three quarters from behind, big and dark in the low left corner: only the cowlick, the spikes and a blue rim say who
function back(P, t) {
  const rim = "#5fc8ff", dark = { col: "#10162e", col2: "#05070f", hard: 0.7, ink: "#01020a", inkW: 8, rim, rimW: 17, rimDir: [0.8, -0.6] };
  P.fill([[-90, 790, 1], [-30, 600], [130, 520], [330, 540], [450, 640], [520, 790, 1]], { ...dark, grad: [200, 580, 300, 760] });
  P.line([[132, 524], [232, 590], [350, 560]], [3, 14, 3], "#1565f0");
  P.fill([[60, 470], [64, 350], [130, 282], [232, 266], [322, 310], [356, 390], [352, 432], [400, 448], [416, 480], [388, 512], [330, 522], [300, 580], [180, 600], [90, 560]], { ...dark, col: "#2a3052", col2: "#0b0e20", grad: [330, 340, 150, 520] });
  P.fill([[352, 440], [398, 450], [414, 480], [388, 508], [344, 518], [332, 480]], { col: "#7d86a8", col2: "#222a4c", grad: [400, 450, 350, 510], hard: 0.6 });
  P.fill(oval(410, 462, 11, 9, 10), { col: "#02030a" });
  for (const [dy, len] of [[0, 90], [16, 106], [32, 82]]) P.line([[390, 484 + dy * 0.6], [390 + len * 0.6, 478 + dy * 1.3], [390 + len, 496 + dy * 1.7]], [4, 2.5, 0], "#cfe6ff", { a1: 0.8 });
  P.line([[318, 396], [342, 406], [356, 424]], [0, 9, 3], [0.6, 1.8, 2.6]);
  P.fill([[58, 430], [70, 330], [150, 262], [250, 262], [330, 316], [342, 372], [292, 350], [240, 372], [190, 420], [130, 470], [80, 520]], { col: "#111a48", col2: "#070a22", grad: [260, 270, 100, 480], hard: 0.6, ink: "#01020a", inkW: 6, rim, rimW: 12, rimDir: [0.7, -0.7] });
  [[[232, 270], [326, 268], [356, 370], 40, 1], [[214, 268], [260, 320], [270, 404], 36, 1], [[190, 266], [70, 258], [-6, 356], 56, -1], [[180, 290], [60, 330], [6, 466], 54, -1], [[170, 340], [86, 430], [66, 580], 48, -1], [[208, 268], [120, 194], [10, 224], 48, -1], [[220, 276], [170, 340], [132, 470], 42, -1]]
    .forEach(([r, c, e, w, side], i) => tress(P, r, c, e, w, { s: side, z: 8 + i, t, i: i + 30, rim }));
  P.with((x, y) => [222 + (x - 652) * 1.0, 272 + (y - 70) * 1.0, 1], () => cowlick(P, { t, rim }));
}

export function scene(F, t, { push = 0, thrust = 0 } = {}) {
  const cam = { x: 640, y: 360, zoom: 1.02 + 0.035 * t + push, roll: 0.045 };
  night(F, t, 500, cam);
  F.cels((P) => {
    pane(P, [[196, 96], [1084, 96], [1112, 470], [168, 470]]);
    pieces(P, [[292, 150, 24, 0.5], [452, 180, 17, -0.3], [900, 146, 30, -0.45], [1012, 220, 18, 0.7], [112, 100, 30, 0.3], [1180, 66, 26, -0.6]], t, 5, { a1: 0.9, lit: 0.85 });
  }, cam);
  F.cels((P) => { for (let i = 0; i < 9; i++) keeper(P, { x: 40 + 150 * i, y: 596 + (i % 2) * 16, h: 372, far: 0.58, t: t + i, arms: 1 }); }, cam);
  F.cels((P) => { [190, 420, 884, 1114].forEach((x, i) => keeper(P, { x, y: 760 + (i % 2 ? 24 : 0), h: 530, lean: (x - 652) * 0.00012, far: i % 2 ? 0.24 : 0.34, t: t + x, arms: i % 2 ? 0.55 : 0.2 })); }, cam);
  const lx = 150 - 26 * thrust, rx = 1140 + 26 * thrust, big = (x, y) => (px, py) => [x + (px - x) * (1 + 0.16 * thrust), y + (py - y) * (1 + 0.16 * thrust), 1 + 0.16 * thrust];
  F.cels((P) => { arm(P, lx, 250, 1, t); arm(P, rx, 262, -1, t); }, cam);
  F.cels((P) => { P.fill(oval(640, 620, 760, 110), { col: [0.01, 0.08, 0.28], add: 1, soft: 90, wob: 0 }); keeper(P, { x: 652, y: 850, h: 720, t, hands: false }); }, cam);
  F.cels((P) => { P.with(big(lx, 250), () => reach(P, lx, 250, 1, t)); P.with(big(rx, 262), () => reach(P, rx, 262, -1, t)); }, cam);
  F.cels((P) => P.with((x, y) => [200 + (x - 222) * 0.9, 660 + (y - 560) * 0.9, 0.9], () => back(P, t)), { x: 640, y: 360, zoom: 1.02 + 0.015 * t, roll: 0.02 });
}
