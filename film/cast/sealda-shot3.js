// Shot 3, 4 to 5.2 s: far below his chin, two ears. The one full view of the hero, to show how tiny he is.
// One tall place: from the grille the camera drops past the chest lamps, stops on two ear tips, then finds all of him between two feet.
import { mix } from "../painter.js";
import { outBack, ramp, smooth, twos } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { dust, hall, LOOK, oval, place } from "./sealda-kit.js";

const FOOT = 1122, S = 0.44;
const TOP = [[548, 146], [480, 130], [396, 138], [316, 160], [256, 192], [222, 232], [206, 290]];
const RIG = turn({ yaw: 0.05, pitch: 0.1 });
function foot(P, s) {
  const at = ([x, y, c]) => [640 + s * (322 + x), 1070 + y, c];
  const skin = { col: "#c05a1c", col2: "#3a1006", hard: 0.45, ink: INK, inkW: 7, rim: "#ff6a42", rimW: 7, rimDir: [s * 0.2, -0.98], tex: 0.2 };
  const ankle = [-6, -34], tips = [[-48, 46], [22, 62], [96, 40]];
  P.fill(oval(640 + s * 352, 1132, 170, 18), { col: "#000000", a1: 0.75, soft: 14 });
  P.fill([[-34, -46], ...tips.flatMap((q, i) => (i ? [[(q[0] + tips[i - 1][0]) / 2, (q[1] + tips[i - 1][1]) / 2 + 6], [q[0], q[1], 1]] : [[q[0], q[1], 1]])), [30, -46]].map(at), { ...skin, col: "#96400f", grad: [...at([0, -30]), ...at([20, 70])] });
  for (const [x, y] of tips) {
    const d = Math.hypot(x - ankle[0], y - ankle[1]), u = (x - ankle[0]) / d, v = (y - ankle[1]) / d, l = [ankle, [(x + ankle[0]) / 2 + u * 6, (y + ankle[1]) / 2 - 10], [x, y]];
    const w = (t) => t.map(([a, b]) => at([a, b]));
    P.line(w(l), [40, 52, 46], INK); P.line(w(l), [28, 40, 34], "#c05a1c"); P.line(w(l.map(([a, b]) => [a - 4, b - 9])), [0, 8, 3], "#ff9a58", { a1: 0.85 });
    P.fill(w([[x - v * 9, y + u * 9, 1], [x + u * 26, y + v * 26 + 4, 1], [x + v * 9, y - u * 9, 1]]), { col: "#1a1018", ink: INK, inkW: 3 });
  }
  P.fill(oval(...at([-6, -34]), 46, 30, 16), { ...skin, grad: [...at([-6, -64]), ...at([-6, -6])] });
}
function redTop(P, droop, k) {
  P.with(place(602, 422, 0.8, 640, 235), () => P.with(RIG, () => {
    for (const s of [1, -1]) {
      const q = TOP.map(([x, y]) => { const u = Math.max(0, Math.min(1, (540 - x) / 330)); return [640 + s * (x - 640), y + droop * u * u - 2]; });
      P.line(q, [0, 3, 4, 4, 3, 2, 0], [2.2, 0.16, 0.1], { a1: k, wob: 0 });
      P.line(q, [0, 30, 40, 34, 24, 14, 0], [0.6, 0.03, 0.02], { add: 1, soft: 20, a1: 0.35 * k, wob: 0 });
    }
    P.line([[566, 122], [604, 102], [640, 97], [676, 102], [714, 122]], [0, 4, 5, 4, 0], [2.2, 0.16, 0.1], { a1: k, wob: 0 });
  }));
}
export function shot3(F, t) {
  const down = smooth(0.1, 0.46, t), find = smooth(0.66, 0.92, t), creep = ramp(0.92, 1.2, t);
  const cam = { x: 640, y: mix(mix(292, 830, down), 996, find), zoom: mix(mix(1.16, 1.66, down), 1.34, find) + 0.05 * creep, roll: mix(0.03, -0.012, down) };
  const droop = 34 * (1 - outBack(ramp(0.96, 1.12, t)) * 0.45), perk = -26 * Math.sin(Math.PI * ramp(0.46, 0.66, t));
  hall(F, 4 + t, { foe: 0.85, hor: 990, R: 430, win: [640, 200], cam });
  F.cels((P) => P.with(place(640, 300, 1.7, 640, 300), () => vader(P, { t, saber: 1, fog: false, halo: 0.8 })), cam);
  F.cels((P) => { foot(P, 1); foot(P, -1); }, cam);
  F.cels((P) => {
    // the green that rises round him: a clean field for the two ears to cut into
    P.fill(oval(640, 1010, 260, 150), { col: [0.02, 0.2, 0.08], add: 1, soft: 130, wob: 0 });
    P.fill(oval(640, 1000, 175, 66), { col: [0.16, 0.62, 0.26], add: 1, soft: 60, wob: 0 });
    P.fill(oval(640, FOOT, 170, 27), { col: [0.1, 0.55, 0.22], add: 1, soft: 20, wob: 0 });
    P.fill(oval(640, FOOT, 98, 13), { col: "#010302", a1: 0.85, soft: 9 });
    P.with(place(640, FOOT, S, 602, 716), () => {
      bust(P, { t: twos(t), shut: true, saber: false, droop: droop + perk }, RIG);
      redTop(P, droop + perk, 0.95);
    });
    dust(P, t, [0.5, 1.1, 0.8], 40, 7);
    for (let i = 0; i < 26; i++) { const u = (i * 0.618 + t * 0.22) % 1; P.fill(oval(440 + 400 * ((i * 0.381) % 1), FOOT + 10 - 230 * u, 2.4, 3.2, 6), { col: [0.6, 2, 0.8], a1: 1 - u, wob: 0 }); }
  }, cam);
  return { ...LOOK, bloom: 0.6, vig: 0.55, knee: 0.95 };
}
