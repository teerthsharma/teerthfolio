// Shot 7, a flipper at the lens, then one huge place. The great door slams, he points (the biggest hit), the lamp turns full on the
// black figure and nobody is in it: the black falls, empty, like a coat.
import { burst, inCubic, outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { bowtie } from "./bowtie-seal.js";
import { culprit } from "./bowtie-seal-enemy.js";
import { drapes, dust, FILM, flood, glow, hall, INK, PAPER, WARM } from "./bowtie-seal-kit.js";

function doors(F, t) {
  const gap = 560 * (1 - inCubic(ramp(0, 0.17, t))) + 14 * Math.max(0, Math.sin((t - 0.17) * 50)) * Math.exp(-(t - 0.17) * 30) * (t > 0.17);
  hall(F, t, { win: [150, 640, 1130], lamp: [640, 300, 1] });
  F.cels((P) => {
    for (const m of [-1, 1]) {
      const X = (x) => 640 + m * (gap + x), q = [[X(2), -40, 1], [X(700), -40, 1], [X(700), 760, 1], [X(2), 760, 1]];
      P.fill(q, { col: "#4a2416", col2: "#1a0a0e", grad: [X(0), 200, X(560), 520], hard: 0.35, tex: 0.25, ink: INK, inkW: 9 });
      for (const [y0, y1] of [[60, 270], [320, 660]]) {
        const p = [[X(70), y0 + 40, 1], [X(230), y0, 1], [X(390), y0 + 40, 1], [X(390), y1, 1], [X(70), y1, 1]];
        P.fill(p, { col: "#341810", ink: "#0d0508", inkW: 8 });
        P.line([p[4], p[0], p[1], p[2]].map(([x, y]) => [x, y, 1]), [5, 5], "#8a5028");
      }
      P.line([[X(14), -40], [X(14), 760]], [9, 9], WARM, { a1: 0.9 });
      P.fill([[X(34), 372], [X(52), 390], [X(34), 408], [X(16), 390]], { col: "#ffd76a", col2: "#8a5316", grad: [X(20), 372, X(50), 408], ink: INK, inkW: 4 });
    }
    if (gap > 4) glow(P, 640, 360, gap + 30, 420, [1.0, 0.65, 0.25], 0.5);
    for (let k = 0; k < 2; k++) burst(P, t - 0.17, 640, 120 + 460 * k, 26, 520, k ? "#c9a27a" : "#fff0c8", 11 + k);
  });
  return { ...FILM, zoomBlur: 0.06 * Math.max(0, 1 - Math.abs(t - 0.2) * 12) };
}

// the arm thrown straight out: the sleeve swells from his shoulder, the flipper ends in one long point at us
function point(P, x, y, s) {
  P.with((a, b) => [x + a * s, y + b * s, s], () => {
    const arm = [[-300, 210], [-190, 120], [-80, 70]];
    P.line(arm, [100, 150, 190], INK);
    P.line(arm, [82, 132, 172], "#233478");
    P.line([[-318, 180], [-206, 72], [-108, -12]], [6, 14, 8], WARM);
    P.fill([[-128, -12], [-76, -34], [-6, 136], [-58, 158]], { col: PAPER, col2: "#8e88c0", grad: [-90, -10, -30, 150], hard: 0.6, ink: INK, inkW: 9 });
    const blade = [[-86, -6], [-10, -78], [96, -122], [186, -172], [262, -214, 1], [240, -132], [204, -40], [136, 56], [50, 118], [-28, 130]];
    P.fill(blade, { col: "#cfc8dc", col2: "#453b70", grad: [0, -100, 100, 130], hard: 0.55, tex: 0.2, ink: INK, inkW: 10, rim: "#ffbe6a", rimW: 22, rimDir: [-0.7, -0.7] });
    for (const [a, b, c, d, e, f] of [[-44, 18, 80, -82, 224, -192], [-20, 66, 110, -28, 214, -136], [10, 104, 110, 40, 184, -54]]) P.line([[a, b], [c, d], [e, f]], [2, 11, 2], INK);
    for (const [a, b] of [[262, -214], [234, -122], [196, -34]]) P.fill([[a - 34, b + 8], [a + 12, b - 16, 1], [a - 10, b + 34]], { col: "#2a2038", ink: INK, inkW: 5 });
    P.line([[-50, -30], [50, -86], [180, -156]], [0, 15, 0], "#f8f5ff");
  });
}

function accuse(F, t, u) {
  const k = outBack(ramp(0, 0.11, u)), drift = smooth(0.1, 0.75, u);
  hall(F, t, { win: [150, 640, 1130], lamp: [160, 300, 1], cam: { x: 640, y: 340, zoom: 1.3 } });
  F.cels((P) => flood(P, "#050318", 0.35));
  F.sky("SPEED", { t, a: "#ffe8b0", aa: 0.85, b: [1050, 250, 0.38, 0], blend: "over" });
  F.cels((P) => { glow(P, 420, 250, 320, 260, [0.2, 0.26, 0.6], 0.8); bowtie(P, { t, open: 0.62, roll: -0.09, flash: [1, 1], pose: "rest" }); }, { x: 860 - 20 * drift, y: 300, zoom: 0.92 + 0.04 * drift });
  F.cels((P) => point(P, mix(660, 850, k), mix(500, 430, k), mix(0.4, 1.3, k) + 0.08 * drift));
  dust(F, t);
  return { ...FILM, bloom: 0.5 };
}

const FLOOR = 640, AT = 640;
function emptied(F, t, u) {
  const full = smooth(0.04, 0.1, u), out = u >= 0.34, fall = inCubic(ramp(0.45, 0.95, u)), settle = Math.sin(Math.PI * ramp(0.95, 1.2, u));
  hall(F, t, { win: [110, 640, 1170], lamp: [AT, 320, 0.3 + full], cam: { x: 640, y: 350, zoom: 1.2 } });
  F.cels((P) => {
    flood(P, "#08041c", 0.5 * (1 - full));
    P.fill([[AT - 60, -60], [AT + 60, -60], [AT + 470, FLOOR], [AT, FLOOR + 40], [AT - 470, FLOOR]], { col: [1.0, 0.66, 0.26], add: 1, soft: 30, a1: 0.34 * full, wob: 0 });
    glow(P, AT, 330, 470, 400, [1.0, 0.62, 0.22], 0.8 * full);
    glow(P, AT, FLOOR, 520, 90, [1.0, 0.62, 0.22], 0.7 * full);
    P.fill([[AT - 300, FLOOR], [AT, FLOOR - 24], [AT + 300 + 80 * fall, FLOOR], [AT, FLOOR + 30]], { col: "#05020f", a1: 0.55, soft: 12, wob: 0 });
    const sag = (x, y) => {
      const h = FLOOR - y;
      return [x + (x - AT) * (0.34 * fall + 0.05 * settle) + 46 * fall * Math.sin(h * 0.02), FLOOR - h * (1 - 0.8 * fall - 0.03 * settle) + 24 * fall * Math.sin(x * 0.033) * Math.min(1, h / 200)];
    };
    P.with(sag, () => P.with((x, y) => [AT + (x - 750) * 0.68, FLOOR - (864 - y) * 0.68], () => culprit(P, { t, lean: -0.25, face: out ? 0 : 1 })));
    if (fall > 0.6) {
      // the open collar of what is left: no one inside
      const v = ramp(0.6, 1, fall), y = FLOOR - 92;
      P.fill([[AT - 150 * v, y], [AT - 40, y - 34 * v], [AT + 110 * v, y - 10], [AT + 40, y + 26 * v]], { col: "#2a1648", ink: "#6c4a9a", inkW: 5 });
      for (const q of [[[AT - 190, FLOOR - 30], [AT - 90, FLOOR - 62], [AT - 20, FLOOR - 24]], [[AT + 60, FLOOR - 28], [AT + 150, FLOOR - 58], [AT + 236, FLOOR - 16]]]) P.line(q, [0, 9, 0], "#3a2260", { a1: v });
    }
    if (out && u < 0.5) for (const [x, y] of [[AT - 40, 290], [AT + 60, 290]]) burst(P, u - 0.34, x, y, 8, 140, [1.5, 1.55, 1.7], 3);
    burst(P, u - 0.95, AT, FLOOR - 20, 22, 460, "#ffd9a0", 23);
  });
  F.cels(drapes);
  dust(F, t);
  return { ...FILM, flash: 0.45 * Math.max(0, 1 - Math.abs(u - 0.07) * 14), flashC: [1, 0.9, 0.7], zoomBlur: 0.05 * Math.max(0, 1 - Math.abs(u - 0.08) * 10) };
}

export function shot7(F, t) {
  const d = twos(t);
  if (t < 0.35) return doors(F, t);
  if (t < 1.1) return accuse(F, d, t - 0.35);
  return emptied(F, d, t - 1.1);
}
