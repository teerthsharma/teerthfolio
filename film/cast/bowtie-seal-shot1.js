// Shot 1, one huge place then a bust. A lamp beam sweeps the ring and stops on the pup; round glasses fall along it, and the pup is him.
import { burst, inCubic, outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat, hush, oval } from "./hero-kit.js";
import { bowtie } from "./bowtie-seal.js";
import { glow, INK, place, PUP } from "./bowtie-seal-kit.js";

const FACE = 510; // the pup's eyes in the plates

// the pup-sized glasses that fall onto its face
function spectacles(P, x, y, ang, white) {
  const c = Math.cos(ang), n = Math.sin(ang);
  P.with((a, b) => [x + a * c - b * n, y + a * n + b * c], () => {
    for (const m of [-1, 1]) {
      const g = oval(m * 30, 0, 27, 22, 16);
      P.fill(g, { col: white ? [1.6, 1.65, 1.75] : "#9fe0ff", a1: white ? 1 : 0.25, wob: 0 });
      P.line([...g, g[0], g[1]], [7, 7], INK);
      P.line([[m * 30 - 15, 3], [m * 30 - 7, -13], [m * 30 + 7, -15]], [0, 4, 0], [1.6, 1.7, 1.9]);
    }
    P.line([[-5, -5], [0, -9], [5, -5]], [6, 6, 6], INK);
  });
}

export function shot1(F, t) {
  const a = smooth(0.35, 0.85, t), b = smooth(0.9, 1.35, t), push = smooth(1.0, 1.75, t), rise = ramp(1.75, 2.05, t);
  const spot = [mix(mix(340, 960, a), PUP[0], b), mix(mix(330, 360, a), PUP[1] - 25, b)];
  const cam = { x: mix(640, PUP[0], push), y: mix(mix(360, FACE - 15, push), FACE + 14, rise), zoom: mix(1, 2.45, push) + 0.35 * smooth(1.75, 2.4, t) };
  hush(F, t, [spot[0], spot[1] + 10], [0.16, 0.2, 0.5], 0.82 * smooth(0.2, 0.5, t), cam);
  const on = smooth(0.25, 0.45, t);
  if (on > 0) F.cels((P) => {
    const sx = mix(300, 560, b);
    P.fill([[sx - 16, -80], [sx + 16, -80], [spot[0] + 92, spot[1]], [spot[0], spot[1] + 32], [spot[0] - 92, spot[1]]], { col: [1.0, 0.62, 0.2], add: 1, soft: 9, a1: 0.42 * on * (1 - 0.6 * rise), wob: 0 });
    glow(P, spot[0], spot[1] + 18, 130, 55, [1.0, 0.62, 0.2], 0.4 * on * (1 - 0.5 * rise));
  }, cam);
  if (t >= 1.3 && t < 1.75) F.cels((P) => {
    const u = inCubic(ramp(1.3, 1.7, t));
    spectacles(P, mix(mix(560, PUP[0], b), PUP[0], u), mix(FACE - 140, FACE, u), 0.6 * (1 - u), t >= 1.7);
  }, cam);
  if (t >= 1.75) F.cels((P) => {
    const k = mix(0.12, 0.27, outBack(rise)), o = { t: twos(t), open: t < 2.22 ? 0.45 : 0.65, flash: [1 - smooth(2.12, 2.26, t), 1 - smooth(2.18, 2.32, t)], roll: -0.05, pose: t < 2.05 ? "rest" : "adjust" };
    glow(P, PUP[0], FACE + 30, 150, 160, [1.0, 0.62, 0.2], 0.35);
    const at = (col, dx, dy) => place(P, PUP[0] - 640 * k + dx, FACE - 240 * k + dy, k, () => bowtie(col ? flat(P, col) : P, o));
    // a white-hot shape with a dark edge for four frames, then him
    if (t < 1.92) { for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2]]) at("#4a2408", dx, dy); at([1, 0.9, 0.68], 0, 0); } else at(null, 0, 0);
    burst(P, t - 1.75, PUP[0], FACE, 26, 260, [1.8, 1.5, 0.8], 3);
  }, cam);
  return {
    bloom: 0.45 * on, knee: 0.96, vig: 0.45 * on, grain: 0.028 * on, fringe: 0.003 * on, sat: 1, bars: 0.085 * smooth(0.3, 1.0, t),
    flash: t >= 1.72 ? 0.7 * Math.max(0, 1 - (t - 1.72) * 7) : 0, flashC: [1, 0.96, 0.88], zoomBlur: 0.1 * Math.max(0, 1 - Math.abs(t - 1.78) * 8),
  };
}
