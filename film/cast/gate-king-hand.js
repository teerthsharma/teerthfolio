// The gauntlet, close: gauntlet(P, pose) on the sheet with the wrist at the lower right, and the last sword it draws.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { INK } from "./instinct-seal.js";
import { RIM, digit, plate } from "./gate-king-seal.js";


const lerp = (a, b, u) => a.map((p, i) => p.map((v, k) => mix(v, b[i][k], u)));
// finger paths [knuckle, joint, joint, tip] on the open hand and on the fist, index first
const OPEN = [[[486, 268], [424, 196], [384, 134], [352, 78]], [[452, 308], [366, 252], [306, 204], [258, 160]], [[438, 356], [346, 324], [280, 298], [222, 272]], [[446, 404], [368, 398], [310, 392], [262, 384]]];
const FIST = [[[486, 268], [400, 256], [388, 330], [446, 350]], [[456, 304], [368, 300], [360, 372], [424, 386]], [[446, 348], [362, 350], [358, 416], [420, 424]], [[456, 392], [386, 398], [384, 452], [436, 456]]];
const CALL = [OPEN[0], FIST[1], FIST[2], FIST[3]]; // one finger up
const THUMB = { open: [[560, 262], [534, 180], [506, 112]], fist: [[556, 300], [474, 322], [404, 348]] };
export const POSES = { open: [OPEN, THUMB.open], fist: [FIST, THUMB.fist], call: [CALL, THUMB.fist] };
// from, to: names in POSES; u between them; roll turns the wrist
export function gauntlet(P, { from = "open", to = from, u = 0, rim = RIM } = {}) {
  const [A, a] = POSES[from], [B, b] = POSES[to], curl = to === "open" ? 1 - u : from === "open" ? u : 1;
  const thumb = lerp(a, b, u), tucked = curl > 0.5;
  // the vambrace, in three lames, and the cuff flaring over the wrist
  plate(P, [[720, 330, 1], [900, 300], [1160, 330], [1500, 420, 1], [1500, 780, 1], [1120, 640], [860, 560], [700, 520, 1]], { rim, shade: 90, ink: 6, cut: [[[800, 380], [980, 380], [1300, 470]], [[780, 440], [980, 460], [1300, 580]]] });
  for (const k of [2, 1, 0]) plate(P, [[640 + 60 * k, 270 - 6 * k, 1], [700 + 60 * k, 262 - 6 * k], [738 + 60 * k, 400], [700 + 60 * k, 556 + 8 * k], [636 + 60 * k, 540 + 8 * k, 1], [664 + 60 * k, 404]], { rim, shade: 30, trim: 0, ink: 5 });
  if (!tucked) digit(P, thumb, 62);
  const back = [[640, 262, 1], [560, 232], [480, 244], [420, 300], [414, 366], [434, 430], [500, 470], [580, 500], [650, 530, 1], [668, 400]];
  const f = A.map((q, i) => lerp(q, B[i], u));
  for (const i of [3, 2, 1, 0]) digit(P, f[i], 60 - 3 * i);
  plate(P, back, { rim, shade: 60, ink: 5.5, cut: [[[640, 330], [560, 306], [480, 300]], [[650, 400], [560, 384], [450, 366]], [[648, 470], [570, 450], [470, 420]]] });
  // the knuckle caps
  for (const [x, y] of [[490, 262], [452, 304], [438, 354], [448, 406]]) plate(P, [[x - 34, y - 4], [x - 6, y - 32], [x + 30, y - 12], [x + 24, y + 22], [x - 16, y + 28]], { rim, shade: 14, trim: 0, ink: 4 });
  if (tucked) digit(P, thumb, 62);
}

// the last sword: not a blade but three black drums, cut round with red letters, that turn against each other. Along +x, 1000 long
export function lastSword(P, { turns = 0, glow = 1, rim = [1.7, 0.4, 0.2] } = {}) {
  const drum = (x0, x1, r0, r1, dir, seed) => {
    const q = [[x0, -r0, 1], [mix(x0, x1, 0.5), -mix(r0, r1, 0.5) * 1.03], [x1, -r1, 1], [x1 + r1 * 0.16, 0], [x1, r1, 1], [mix(x0, x1, 0.5), mix(r0, r1, 0.5) * 1.03], [x0, r0, 1], [x0 + r0 * 0.16, 0]];
    P.fill(q, { col: "#2c2032", col2: "#0c0610", grad: [x0, -r0, x0 + 20, r0 * 0.5], hard: 0.86, ink: INK, inkW: 6, rim, rimW: 9, rimDir: [0, -1] });
    // letters run round the drum: lines of longitude squeezed at the edges
    for (let i = 0; i < 9; i++) {
      const a = ((i / 9 + dir * turns) % 1 + 1) % 1 * 3.1416, y = -Math.cos(a), w = Math.sin(a);
      if (w < 0.12) continue;
      const at = (u) => [mix(x0, x1, u) + w * mix(r0, r1, u) * 0.16, y * mix(r0, r1, u) * 0.96];
      for (let k = 0; k < 4; k++) { const u0 = 0.06 + k * 0.235, n = hash(seed + i * 7 + k); if (n < 0.2) continue; P.line([at(u0), at(u0 + 0.07 + 0.1 * n)], [9 * w, 9 * w], [0.9 * glow + 0.2, 0.06, 0.05], { clip: q, wob: 0.5 }); if (n > 0.5) P.line([at(u0 + 0.05), [at(u0 + 0.05)[0] + 6, at(u0 + 0.05)[1] + 16 * w]], [7 * w, 0], [1.5 * glow, 0.2, 0.1], { clip: q, wob: 0.5 }); }
    }
    P.line([[x0 + 40, -r0 * 0.72], [x1 - 40, -r1 * 0.72]], [0, 9, 0], "#8d7a96", { clip: q, a1: 0.8 });
  };
  drum(330, 520, 74, 70, 1, 3); drum(536, 730, 68, 62, -1, 40); drum(746, 960, 60, 44, 1, 80);
  P.fill([[960, -40, 1], [1030, -16], [1050, 0, 1], [1030, 16], [960, 40, 1]], { col: "#2c2032", col2: "#0c0610", grad: [960, -40, 970, 20], hard: 0.9, ink: INK, inkW: 5, rim, rimW: 7, rimDir: [0, -1] });
  // guard, grip, pommel in gold
  P.fill([[-60, -20], [190, -20], [190, 20], [-60, 20]], { col: "#2a3a86", col2: "#121a48", grad: [0, -20, 0, 16], hard: 0.9, ink: INK, inkW: 5 });
  for (let i = 0; i < 7; i++) P.line([[-30 + 32 * i, -20], [-14 + 32 * i, 20]], [5, 5], "#e0a83c");
  plate(P, [[180, -40, 1], [250, -112], [330, -90, 1], [344, 0], [330, 90, 1], [250, 112], [180, 40, 1]], { rim, shade: 30, ink: 5, cut: [[[270, -84], [292, 0], [270, 84]]] });
  plate(P, [[-120, -34], [-60, -30, 1], [-60, 30, 1], [-120, 34], [-146, 0]], { rim, shade: 14, trim: 0, ink: 4 });
}

