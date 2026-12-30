// Shot 5, eyes. Everything drops to black; one white spark goes through behind his eyes, and they light as it passes.
import { burst, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { gaze } from "./bowtie-seal.js";
import { flood, glow } from "./bowtie-seal-kit.js";

const PATH = [[-80, 330], [150, 300], [280, 372], [430, 262], [520, 330], [640, 292], [770, 356], [900, 268], [1010, 322], [1180, 286], [1360, 306]];

export function shot5(F, t) {
  const u = smooth(0.04, 0.48, t), head = mix(-80, 1360, u), lit = Math.exp(-(((head - 640) / 420) ** 2)), snap = smooth(0.46, 0.49, t);
  const cam = { x: 640, y: 230, zoom: 3.25 + 0.25 * outCubic(t / 0.65) };
  F.cels((P) => { flood(P, "#02010a"); glow(P, head, 320, 320, 190, [0.25, 0.35, 0.8], 0.55 * (1 - snap)); });
  F.cels((P) => {
    const pts = [...PATH.filter(([x]) => x < head), [head, 312]];
    if (pts.length > 1 && t < 0.56) {
      const w = pts.map((_, i) => 9 * (i / (pts.length - 1)));
      P.line(pts, w.map((v) => v * 4), [0.5, 0.7, 1.4], { add: 1, soft: 22, a1: 0.55, wob: 0 });
      P.line(pts, w, [2.6, 2.7, 3], { wob: 0, step: 14 });
      glow(P, head, 312, 80, 80, [1.4, 1.5, 2], 0.9);
      burst(P, (t * 3) % 0.5, head, 312, 10, 200, [2, 2.1, 2.6], 9);
    }
  });
  F.cels((P) => gaze(P, { open: 0.3 + 0.42 * smooth(0.22, 0.32, t), flash: [snap, smooth(0.47, 0.5, t)], slide: 0.15 }), cam);
  F.cels((P) => flood(P, "#02010a", 0.72 * (1 - Math.max(lit, snap))));
  return { bloom: 0.55, knee: 0.9, vig: 0.6, grain: 0.035, fringe: 0.004, bars: 0.14, flash: 0.35 * Math.max(0, 1 - Math.abs(t - 0.52) * 14) * ramp(0.4, 0.5, t), zoomBlur: 0.05 * (1 - smooth(0, 0.12, t)) };
}
