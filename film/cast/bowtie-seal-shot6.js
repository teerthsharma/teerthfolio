// Shot 6, a flipper, seen from above. Three answers were given, so he stands one little seal on each; six have nowhere to stand.
// Warm lamp pool over the answers, cold light on the ones left over. No digits.
import { burst, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { FILM, flood, glow, INK, PAPER, pic, place } from "./bowtie-seal-kit.js";

const ANSWERS = [[215, 270, "star"], [455, 225, "fish"], [695, 270, "moon"]];
const CROWD = [[905, 200], [1040, 165], [1160, 235], [930, 330], [1080, 300], [1175, 390], [990, 440], [1105, 470], [900, 470]];

// a little seal from above, nose up
function above(P, i, { lost = 0, t = 0 } = {}) {
  const [lit, base] = [["#f1edf6", "#a79fc6"], ["#e6e2ee", "#8f88b0"], ["#f6eee4", "#b3a2b4"]][i % 3], o = { ink: INK, inkW: 5 }, w = 6 * Math.sin(t * 9 + i * 2) * lost;
  P.fill(oval(10, 20, 62, 82), { col: "#05020f", a1: 0.5, soft: 10, wob: 0 });
  for (const m of [-1, 1]) {
    P.fill([[m * 6, 62], [m * 30 + w, 112, 1], [m * 4 + w, 98]], { col: base, ...o });
    P.fill([[m * 40, -4], [m * 86, 24 - w, 1], [m * 48, 36]], { col: base, ...o });
  }
  P.fill([[0, -50], [40, -30], [54, 16], [34, 62], [0, 84], [-34, 62], [-54, 16], [-40, -30]], { col: lit, col2: base, grad: [-30, -20, 50, 70], hard: 0.55, ...o });
  P.fill(oval(0, -44, 44, 40), { col: lit, col2: base, grad: [-20, -60, 30, -20], hard: 0.55, ...o });
  for (const m of [-1, 1]) P.fill(oval(m * 16, -52, 7, lost ? 9 : 6, 10), { col: "#120a20", wob: 0 });
  P.fill(oval(0, -70, 8, 6, 10), { col: "#2a2038", wob: 0 });
  for (const m of [-1, 1]) for (const k of [0, 1]) P.line([[m * 14, -64 + 6 * k], [m * 46, -72 + 14 * k], [m * 66, -66 + 22 * k]], [3, 2, 0], INK);
}

export function shot6(F, t) {
  const d = twos(t), cam = { x: 640, y: 350, zoom: 1.02 + 0.1 * smooth(0, 1.95, t), roll: -0.05 + 0.06 * smooth(0, 1.95, t) };
  F.cels((P) => {
    flood(P, "#2a0a1e");
    for (const m of [40, 62]) P.line([[m - 80, m], [1360 - m, m], [1360 - m, 720 - m], [m - 80, 720 - m]].map(([x, y]) => [x, y, 1]), [7, 7], "#8a6220");
    for (let i = -2; i < 9; i++) for (let j = 0; j < 5; j++) { const x = 180 * i + 90 * (j % 2), y = 40 + 160 * j; P.fill([[x, y - 46, 1], [x + 34, y, 1], [x, y + 46, 1], [x - 34, y, 1]], { col: "#3d1028", wob: 0.4 }); }
    glow(P, 420, 250, 520, 340, [1.0, 0.6, 0.2], 0.5);
    glow(P, 1060, 330, 300, 330, [0.15, 0.3, 0.9], 0.55);
  }, cam);
  const lands = [0.34, 0.74, 1.14];
  F.cels((P) => {
    ANSWERS.forEach(([x, y, kind], a) => {
      const on = ramp(lands[a], lands[a] + 0.12, t);
      glow(P, x, y, 190, 190, [1.0, 0.62, 0.15], 0.15 + 0.6 * on);
      P.fill(oval(x + 8, y + 14, 106, 106, 32), { col: "#08030f", a1: 0.6, soft: 8, wob: 0 });
      P.fill(oval(x, y, 106, 106, 32), { col: "#ffe29a", col2: "#8a5316", grad: [x - 60, y - 80, x + 70, y + 90], hard: 0.55, ink: INK, inkW: 6 });
      P.fill(oval(x, y, 88, 88, 32), { col: "#3a2a68", col2: "#1a1040", grad: [x, y - 60, x, y + 80], hard: 0.4, ink: INK, inkW: 4 });
      pic(P, kind, x, y + 4, 52);
      burst(P, t - lands[a], x, y, 16, 260, [1.9, 1.4, 0.5], 5 + a);
    });
    // the line with no room beyond it
    const no = smooth(1.3, 1.55, t);
    if (no > 0) P.line([[840, 110], [824, 260], [846, 400], [828, 560]], [9 * no, 9 * no], "#7fb4ff", { a1: no });
    CROWD.forEach(([x, y], i) => {
      if (i < 3 && t > lands[i] - 0.3) return;
      const jostle = no * 7 * Math.sin(d * 17 + i * 2.3);
      if (no > 0) glow(P, x, y, 90, 100, [0.15, 0.4, 1.1], 0.45 * no);
      place(P, x + jostle, y, 0.72, () => above(P, i, { lost: 0.25 + 0.75 * no, t: d }), 0.18 * Math.sin(i * 4.1) - 0.3);
    });
    ANSWERS.forEach(([x, y], a) => {
      const go = ramp(lands[a] - 0.3, lands[a], t);
      if (go <= 0) return;
      const [cx, cy] = CROWD[a], u = smooth(0, 1, go), px = mix(cx, x, u), py = mix(cy, y, u) - 110 * Math.sin(Math.PI * u), sq = 1 - 0.18 * Math.sin(Math.PI * ramp(lands[a], lands[a] + 0.14, t));
      place(P, px, py, (0.72 + 0.3 * Math.sin(Math.PI * u)) * sq, () => above(P, a, { t: d }), -0.25 * (1 - u));
    });
    // his flipper, up from the foot of the frame, carrying each one over
    const a = lands.findIndex((v) => t < v + 0.1);
    if (a >= 0 && t > lands[a] - 0.3) {
      const u = smooth(0, 1, ramp(lands[a] - 0.3, lands[a], t)), back = inCubic(ramp(lands[a], lands[a] + 0.1, t)), [cx, cy] = CROWD[a], [x, y] = ANSWERS[a];
      const tx = mix(cx, x, u), ty = mix(cy, y, u) - 110 * Math.sin(Math.PI * u) + 46 + 260 * back, sx = 640, sy = 860;
      const mid = [(tx + sx) / 2 + 40, (ty + sy) / 2];
      P.line([[sx, sy], mid, [tx + 16, ty + 70]], [190, 150, 104], INK);
      P.line([[sx, sy], mid, [tx + 16, ty + 70]], [174, 136, 90], "#233478");
      P.line([[sx - 36, sy], [mid[0] - 34, mid[1]], [tx - 8, ty + 74]], [10, 10, 5], "#ffbe6a");
      P.line([[(mid[0] + tx * 2) / 3, (mid[1] + ty * 2 + 140) / 3], [tx + 16, ty + 66]], [120, 108], PAPER);
      P.fill([[tx - 46, ty + 76], [tx - 40, ty + 10], [tx - 10, ty - 22, 1], [tx + 28, ty - 6], [tx + 58, ty + 34], [tx + 56, ty + 84]], { col: "#bdb6ca", col2: "#4a4270", grad: [tx - 40, ty, tx + 60, ty + 80], hard: 0.6, ink: INK, inkW: 7 });
      for (const k of [0, 1]) P.line([[tx - 8 + 22 * k, ty - 12 + 9 * k], [tx - 4 + 24 * k, ty + 34 + 8 * k]], [6, 0], INK);
    }
  }, cam);
  return { ...FILM, vig: 0.55, flash: 0.3 * (1 - smooth(0, 0.1, t)), zoomBlur: 0.07 * (1 - outCubic(ramp(0, 0.2, t))) };
}
