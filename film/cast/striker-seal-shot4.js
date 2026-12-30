import { burst, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { motes, oval, rays } from "./hero-kit.js";
import { head } from "./striker-seal.js";
import { fire, LEVEL, LOOK, pieces } from "./striker-seal-kit.js";
import { AMP, at } from "./striker-seal-shot2.js";
import { ping } from "./striker-seal-shot1.js";
import { shot5 } from "./striker-seal-shot5.js";

const CUT = 1.15, SLIT = 0.93;
// shot 5's opening camera, and roughly where his head is in it, so that the running lines pass behind him
const EYE = { tx: 610, ty: 318, tilt: 1.02, f: 860, cx: 742, cy: 392 };
const HEAD = [[-20, 256, 1], [131, 172], [321, 187], [404, 291], [487, 413], [452, 493], [392, 541], [511, 755, 1], [-20, 755, 1]];
const TOOTH = [[-20, -20, 1], [1300, -20, 1], [1300, 70, 1], [1120, 116, 1], [1040, 74, 1], [800, 128, 1], [700, 80, 1], [430, 120, 1], [360, 66, 1], [130, 108, 1], [-20, 60, 1]];
const jaw = TOOTH.map(([x, y, c]) => [1280 - x, 720 - y, c]);
const SHARDS = [[150, 130, 46, 0.4], [1130, 170, 58, -0.35], [1096, 540, 34, 0.8], [520, 96, 20, -0.6], [420, 60, 24, 0.2], [906, 630, 30, 0.5], [760, 52, 18, -0.2]];
export function shot4(F, t) {
  if (t < CUT) {
    const hit = t < SLIT ? 0 : Math.exp(-(t - SLIT) * 11), burn = mix(0.12, 1, smooth(0.42, SLIT, t)), wide = 1 - smooth(0.34, 0.5, t);
    const cam = { x: 640, y: 204, zoom: 3.15 + 0.22 * t + 0.35 * smooth(0.75, 1.1, t) + 0.16 * hit };
    fire(F, t, 640, 420, 1.7, 0.5 + 0.5 * burn);
    F.cels((P) => head(P, { t, wide, burn, rim: "#a8e8ff" }), cam);
    F.cels((P) => {
      const dim = smooth(0.4, 1.05, t);
      P.fill([[380, 20], [900, 20], [900, 164], [640, 176], [380, 164]], { col: "#020414", a1: 0.5 * dim, soft: 22, wob: 0 });
      P.fill([[380, 262], [640, 248], [900, 262], [900, 440], [380, 440]], { col: "#020414", a1: 0.56 * dim, soft: 30, wob: 0 });
      for (const x of [575, 705]) {
        P.fill(oval(x, 232, 44, 15), { col: [0.03, 0.3, 0.9], add: 1, soft: 18, a1: 0.45 * burn, wob: 0 });
        ping(P, x + (x < 640 ? -21 : 21), 187, 30, t < SLIT ? 0 : 1 - ramp(SLIT + 0.02, SLIT + 0.18, t), [1.8, 2.2, 2.4]);
      }
      const u = ramp(SLIT, SLIT + 0.2, t), rr = 96 + 190 * outCubic(u);
      if (u > 0 && u < 1) P.line(oval(640, 204, rr, rr * 0.55, 44).concat([[640 + rr, 204]]), Array(45).fill(3 * (1 - u)), [0.6, 1.4, 2.2], { a1: 1 - u, wob: 0 });
    }, cam);
    if (t >= SLIT - 0.04) F.cels((P) => { rays(P, 640, 355, 46, 470 - 90 * hit, "#010209", 3 + Math.floor(t * 12), 0.012); rays(P, 640, 355, 14, 560, "#8fdcff", 40 + Math.floor(t * 24), 0.0026); });
    motes(F, t * 3, [0.35, 1.1, 2.2], 26);
    const open = smooth(0, 0.18, t);
    F.cels((P) => {
      for (const [q, dy] of [[TOOTH, -90], [jaw, 90]]) {
        const p = q.map(([x, y, c]) => [x, y + dy * (1 - open), c]);
        P.fill(p, { col: "#01020a", wob: 0 });
        P.line(p.slice(2), p.slice(2).map(() => 24), [0.02, 0.2, 0.8], { add: 1, soft: 18, wob: 0 });
        P.line(p.slice(2), p.slice(2).map(() => 7), [0.3, 1.2, 2.2], { wob: 0 });
      }
    });
    return { ...LOOK, bars: 0, bloom: 0.55, flash: 0.16 * Math.max(0, 1 - Math.abs(t - SLIT) * 12), flashC: [0.6, 0.85, 1], zoomBlur: 0.06 * Math.exp(-t * 14) + 0.03 * hit };
  }
  // behind his shoulder: the next shot's own first view, run backwards in time so that the cut into it cannot be seen
  const a = t - CUT, next = shot5(F, t - 1.75);
  F.cels((P) => {
    const live = ramp(0.016, 0.08, a) * (1 - ramp(0.4, 0.59, a)), eye = { ...EYE, D: 960 - 26 * (a - 0.6) };
    for (let j = 0; j < 6 && live > 0; j++) {
      const d = 26 + 62 * j + ((a * 170) % 62), fade = Math.max(0, 1 - d / 470) * live;
      const q = Array.from({ length: 121 }, (_, i) => {
        const g = (i / 120) * 6.2832, c = Math.cos(g), sn = Math.sin(g), m = 1 + 0.15 * Math.sin(3 * g + j * 0.5) + 0.09 * Math.sin(5 * g - j * 0.8 + 1) + 0.045 * Math.sin(11 * g + j * 1.3);
        return at(eye, 640 + Math.sign(c) * Math.abs(c) ** 0.7 * (440 + d) * m, 325 + Math.sign(sn) * Math.abs(sn) ** 0.7 * (235 + d) * m, AMP * LEVEL).slice(0, 2);
      });
      P.line(q, [7, 7], [0.03, 0.22, 0.8], { add: 1, soft: 8, a1: fade, wob: 0, cut: HEAD });
      P.line(q, j % 3 ? [1.5, 1.5] : [3, 3], [0.3, 1.05, 1.9], { a1: fade, wob: 0, cut: HEAD });
    }
    const gone = 1 - ramp(0.336, 0.576, a);
    if (gone > 0) pieces(P, SHARDS.map(([x, y, s, r]) => [x + (x - 640) * (0.09 * a + 0.5 * (1 - gone)), y + (y - 340) * (0.09 * a + 0.5 * (1 - gone)), s * smooth(0, 0.112, a), r + a * 0.5]), t, 3, { a1: gone });
    burst(P, a / 0.8, 640, 330, 22, 700, [0.6, 1.5, 2.2], 12);
  });
  return { ...next, flash: 0.4 * (1 - smooth(0, 0.096, a)), flashC: [0.25, 0.55, 1], zoomBlur: 0.07 * Math.exp(-a * 12) };
}
