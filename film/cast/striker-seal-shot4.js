// Eyes, close: the pupils narrow, blue fire. Then the world is black, and around the window the slopes run on past its edge.
import { ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { head } from "./striker-seal.js";
import { corners, field, fire, LOOK, pane, pieces } from "./striker-seal-kit.js";

const CUT = 1.15;
const TOOTH = [[-20, -20, 1], [1300, -20, 1], [1300, 70, 1], [1120, 116, 1], [1040, 74, 1], [800, 128, 1], [700, 80, 1], [430, 120, 1], [360, 66, 1], [130, 108, 1], [-20, 60, 1]];
const jaw = TOOTH.map(([x, y, c]) => [1280 - x, 720 - y, c]);
const SHARDS = [[150, 130, 46, 0.4], [1130, 170, 58, -0.35], [1050, 560, 34, 0.8], [210, 540, 62, -0.6], [430, 60, 22, 0.2], [860, 660, 26, 0.5], [640, 40, 18, -0.2]];

export function shot4(F, t) {
  if (t < CUT) {
    const burn = mix(0.12, 1, smooth(0.42, 0.92, t)), wide = 1 - smooth(0.34, 0.5, t), cam = { x: 640, y: 204, zoom: 3.15 + 0.22 * t + 0.35 * smooth(0.75, 1.1, t) };
    fire(F, t, 640, 420, 1.7, 0.5 + 0.5 * burn);
    F.cels((P) => head(P, { t, wide, burn, rim: "#a8e8ff" }), cam);
    const open = smooth(0, 0.18, t);
    F.cels((P) => {
      for (const [q, dy] of [[TOOTH, -90], [jaw, 90]]) {
        const p = q.map(([x, y, c]) => [x, y + dy * (1 - open), c]);
        P.fill(p, { col: "#01020a", wob: 0 });
        P.line(p.slice(2), p.slice(2).map(() => 7), [0.3, 1.2, 2.2], { wob: 0 });
      }
    });
    return { ...LOOK, bars: 0, bloom: 0.55, flash: 0.28 * Math.max(0, 1 - Math.abs(t - 0.93) * 12), flashC: [0.6, 0.85, 1], zoomBlur: 0.06 * Math.exp(-t * 14) };
  }
  const a = t - CUT, cam = { x: 640, y: 340, zoom: 1.08 - 0.06 * smooth(0, 0.75, a) };
  field(F, t, { mode: 1, reach: ramp(0.08, 0.72, a) }, cam);
  F.cels((P) => { pane(P, corners(), { fill: 0 }); pieces(P, SHARDS.map(([x, y, s, r]) => [x + (x - 640) * 0.08 * a, y + (y - 340) * 0.08 * a, s, r + a * 0.3]), t, 3); }, cam);
  return { ...LOOK, bloom: 0.6, flash: 0.5 * (1 - smooth(0, 0.12, a)), flashC: [0.55, 0.8, 1] };
}
