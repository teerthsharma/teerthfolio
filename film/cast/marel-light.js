// The change between the pup and Marel in gold light: three drawings, pup, undressed seal, her, so that there is never an empty shape.
import { mix, rgb } from "../painter.js";
import { ramp } from "../fx.js";
import { bare, marel } from "./marel.js";

// the pup: its crown, round head and flippers
const PUP = [[-28, -118], [-38, -134], [-18, -124], [-10, -140], [0, -126], [10, -142], [18, -124], [36, -134], [28, -112], [44, -92], [50, -62], [56, -42], [73, -12], [62, -3], [42, -20], [24, -2], [0, 4], [-24, -2], [-40, -22], [-76, -24], [-72, -35], [-48, -48], [-48, -80], [-40, -102]];

// the painter in golds: every part of her is still drawn, so the bob, the braid, the collar and the tail flippers stay readable
function gilt(P, A) {
  const lum = (c) => { const [r, g, b] = typeof c === "string" ? rgb(c) : c; return 0.3 * r + 0.59 * g + 0.11 * b; };
  const tone = (c) => { const l = lum(c); return l < 0.22 ? [0.98, 0.54, 0.1] : l < 0.46 ? [1.3, 0.84, 0.2] : l < 0.68 ? [1.7, 1.3, 0.5] : [2.05, 1.78, 1.02]; };
  const s = (o) => ({ ...o, a1: A * (o.a1 ?? 1), inkA: A, tex: 0, ...(o.ink && { ink: "#8a4206" }), ...(o.col && { col: tone(o.col) }), ...(o.col2 && { col2: tone(o.col2) }), ...(o.shade && { shade: [1.15, 0.72, 0.18] }), ...(o.rim && { rim: [2.3, 2.05, 1.4] }) });
  return {
    // glows stay out of it: the light has its own
    fill: (q, o = {}) => { if (!o.add) P.fill(q, s(o)); },
    line: (q, w, c, o = {}) => { if (!o.add) P.line(q, w, lum(c) < 0.18 ? "#8a4206" : tone(c), { ...o, a1: A * (o.a1 ?? 1), ...(o.ink && { ink: "#8a4206", inkA: A }) }); },
    with: (f, d) => P.with(f, d),
  };
}

// the pup as a drawing in the same gold: its outline, and the lines inside that make it the pup
function pup(P, A) {
  const s = { a1: A, inkA: A, ink: "#8a4206", inkW: 4, wob: 0.6 };
  P.fill(PUP, { ...s, col: [1.7, 1.3, 0.5], shade: [1.2, 0.76, 0.18], shadeW: 22, rim: [2.3, 2.05, 1.4], rimW: 8, rimDir: [-0.6, -0.8] });
  const L = (q, w) => P.line(q, w, "#8a4206", { a1: A });
  L([[-40, -102], [-20, -114], [0, -117], [22, -114], [44, -92]], [0, 4, 4, 0]);
  L([[-48, -48], [-20, -36], [6, -34], [30, -40], [56, -46]], [0, 4, 0]);
  for (const x of [-18, 22]) L([[x - 10, -78], [x, -84], [x + 10, -78]], [2, 5, 2]);
  L([[-6, -64], [2, -60], [10, -64]], [5, 6, 5]);
  L([[-6, -52], [2, -56], [10, -52]], [0, 3, 0]);
  for (const x of [-1, 1]) L([[2 + x * 26, -24], [2 + x * 44, -14], [2 + x * 52, -4]], [4, 3, 0]);
}

// x, y: where the pup's belly meets the ground. k 0 the pup .. 1 her, by way of the undressed seal. a: opacity
export function light(P, x, y, { t, k, a }) {
  if (a <= 0) return;
  const oval = (rx, ry, cy) => Array.from({ length: 20 }, (_, i) => [x + rx * Math.cos(i * 0.314), y + cy + ry * Math.sin(i * 0.314)]);
  P.fill(oval(mix(90, 150, k), mix(100, 220, k), mix(-60, -190, k)), { col: [1.6, 1.0, 0.25], add: 0.7, soft: 60, a1: a * 0.75, wob: 0 });
  // each drawing stretches up into the next and the swap is hidden in the stretch
  const stretch = (sx, sy, fn) => P.with((u, v) => [x + (u - x) * sx, y + (v - y) * sy], fn);
  if (k < 0.3) {
    const u = k / 0.3, g = 1 + 0.55 * u * u;
    P.with((px, py) => [x + px * g * (1 - 0.14 * u), y + py * g * (1 + 0.18 * u), g], () => pup(P, a));
  } else if (k < 0.62) {
    const u = (k - 0.3) / 0.32;
    stretch(mix(1.08, 0.96, u), mix(0.88, 1.06, u), () => bare(gilt(P, a), { t, open: 0, at: [x, y, mix(315, 395, u)], wind: 3, release: 0.3 * u, rim: "#fff0b8" }));
  } else {
    // hair and hem lift as she lands, and settle
    const u = ramp(0.62, 1, k), up = Math.sin(3.1416 * u) * 0.5 + Math.sin(3.1416 * ramp(1.75, 2.2, t)) * 0.4;
    stretch(mix(1.08, 1, u), mix(0.9, 1, u), () => marel(gilt(P, a), { t, expr: "calm", open: 0, at: [x, y, 405], wind: 2 + 2 * up, release: 0.2 * up, rim: "#fff0b8" }));
  }
  // a ring thrown off at each swap
  for (const at of [0.3, 0.62]) {
    const d = Math.abs(k - at);
    if (d < 0.07) P.line([...oval(190 - 900 * d, 250 - 1100 * d, -170), [x + 190 - 900 * d, y - 170]], 11 * (1 - d / 0.07), [2.2, 1.55, 0.4], { a1: a, wob: 0 });
  }
}
