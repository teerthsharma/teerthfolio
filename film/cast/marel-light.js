// The shape of light between the pup and Marel: one outline that grows from the one into the other, so the change is seen to happen.
import { mix, rgb } from "../painter.js";
import { clamp, ramp, smooth } from "../fx.js";
import { marel } from "./marel.js";

const INK = "#b0600c", N = 120;
// hers, on the sheet with her feet at (640, 1090), brought to sheet px round the pup's spot
const to = ([x, y]) => [((x - 640) * 405) / 1100, ((y - 1090) * 405) / 1100];
const HER = [[640, 40], [760, 56], [806, 120], [818, 160], [844, 300], [884, 346], [794, 386], [852, 454], [912, 590], [860, 600], [900, 700], [940, 776], [880, 800], [846, 746], [884, 920], [866, 988], [788, 1012], [730, 1000], [780, 1056], [824, 1092], [700, 1080], [640, 1062], [580, 1080], [456, 1092], [500, 1056], [552, 1000], [492, 1012], [414, 988], [396, 920], [434, 746], [420, 600], [368, 590], [384, 504], [428, 454], [500, 410], [450, 352], [436, 302], [446, 238], [466, 148], [498, 100], [546, 58]].map(to);
// the pup: its crown, round head and flippers
const PUP = [[-28, -118], [-38, -134], [-18, -124], [-10, -140], [0, -126], [10, -142], [18, -124], [36, -134], [28, -112], [44, -92], [50, -62], [56, -42], [73, -12], [62, -3], [42, -20], [24, -2], [0, 4], [-24, -2], [-40, -22], [-76, -24], [-72, -35], [-48, -48], [-48, -80], [-40, -102]];

// radius of an outline along each of N rays from (0, cy)
function polar(q, cy) {
  return Array.from({ length: N }, (_, i) => {
    const th = (i / N) * 6.283, dx = Math.cos(th), dy = Math.sin(th);
    let best = 8;
    q.forEach((a, j) => {
      const b = q[(j + 1) % q.length], ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-6) return;
      const ax = a[0], ay = a[1] - cy, r = (ax * ey - ay * ex) / den, u = (ax * dy - ay * dx) / den;
      if (r > best && u >= -0.01 && u <= 1.01) best = r;
    });
    return best;
  });
}
const R0 = polar(PUP, -58), R1 = polar(HER, -195);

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

// x, y: where the pup's belly meets the ground. k 0 the pup .. 1 her. a: opacity
export function light(P, x, y, { t, k, a, col = [2.1, 1.75, 0.9] }) {
  if (a <= 0) return;
  const cy = mix(-58, -195, smooth(0, 1, k)), ripple = 4 * k * (1 - k), soft = (R, i) => (R[(i + N - 2) % N] + 2 * R[(i + N - 1) % N] + 3 * R[i] + 2 * R[(i + 1) % N] + R[(i + 2) % N]) / 9;
  const outline = (grow) => R0.map((r0, i) => {
    const th = (i / N) * 6.283, top = Math.max(0, -Math.sin(th));
    // the hair and coat go last and overshoot, as if lifted
    const u = clamp(k * 1.35 - 0.35 * top), lifted = u + 0.16 * Math.sin(u * 3.1416) * top;
    // half grown, the outline is smoothed, so that it swells rather than bristles
    const r = mix(mix(r0, soft(R0, i), ripple), mix(R1[i], soft(R1, i), ripple), lifted) * (1 + 0.035 * ripple * Math.sin((i / N) * 37.7 + t * 14)) + grow;
    return [x + Math.cos(th) * r, y + cy + Math.sin(th) * r];
  });
  P.fill(outline(18), { col: [1.6, 1.0, 0.25], add: 0.7, soft: 40, a1: a * 0.8, wob: 0, step: 999 });
  // the blob gives way to her own drawing in gold
  const her = smooth(0.45, 0.7, k), blob = a * (1 - smooth(0.6, 0.82, k));
  if (blob > 0) P.fill(outline(0), { col, a1: blob, ink: INK, inkW: 3.6, inkA: blob, step: 999, wob: 2.4 });
  if (her > 0) {
    // hair and hem lift as the light takes her shape, and settle as she lands in it
    const up = Math.sin(3.1416 * ramp(0.45, 1, k)) * 0.5 + Math.sin(3.1416 * ramp(1.45, 2.2, t)) * 0.5;
    marel(gilt(P, a * her), { t, expr: "calm", open: 0, at: [x, y, 405], wind: 2 + 3.5 * up, release: 0.2 * up, rim: "#fff0b8" });
  }
}
