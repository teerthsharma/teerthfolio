// Shot 13, 16.1 s to the end: the lines shorten into stars, the stars are the moat, and there is the pup.
// He stands where the pup sat, puts out his blade, turns to light and settles into it; his two ears linger a moment on the pup.
import { mix, mixc, rgb } from "../painter.js";
import { inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { homeward } from "./hero-kit.js";
import { bust } from "./sealda.js";
import { hash, PUP, pool, warp } from "./sealda-kit.js";
import { relit } from "./sealda-shot2.js";

const T0 = 0.35, HOT = [0.9, 2.2, 1.2];
// his tuft as a plain pointed ear, root at x 548, and the pink of it
const EAR = [[548, 146], [440, 122], [330, 148], [256, 184], [176, 262], [262, 244], [362, 256], [460, 276], [548, 262]];
const INNER = [[520, 186], [420, 164], [316, 184], [222, 244], [320, 222], [430, 236], [520, 232]];
const star = (P, x, y, r, col, a1 = 1) => P.fill([[x - r, y], [x - r * 0.14, y - r * 0.14], [x, y - r], [x + r * 0.14, y - r * 0.14], [x + r, y], [x + r * 0.14, y + r * 0.14], [x, y + r], [x - r * 0.14, y + r * 0.14]].map((q) => [...q, 1]), { col, a1, wob: 0 });
// a ghost of light that keeps its face: every colour goes to mint by how bright it was
const lum = (c) => Math.min(1, rgb(c).reduce((v, x, i) => v + x * [0.3, 0.6, 0.1][i], 0) * 1.25);
const lit = (c) => mixc("#2c9c70", "#f2fff6", lum(c));
const ghost = (P) => relit(P, { col: lit, rim: () => "#ffffff", part: (f) => (f.add ? { a1: 0 } : { ink: "#1d7a57", tex: 0 }) });
// the lines of the warp drawn in to points that stand round him. k: 0 long lines far out, 1 stars near
function gather(P, t, x, y, k, fade) {
  for (let i = 0; i < 44; i++) {
    const a = hash(i + 5) * 6.2832 + 0.5 * t, near = 120 + 330 * hash(i + 17), r = mix(near * 3.2, near, outCubic(k)), l = 420 * (1 - k) ** 2;
    const at = (d) => [x + d * Math.cos(a) * 1.25, y + d * Math.sin(a) * 0.8];
    if (l > 8) P.line([at(r), at(r + l)], [5, 0], i % 3 ? [1.6, 2, 2.8] : [1.2, 2.6, 1.6], { a1: fade, wob: 0 });
    const tw = 0.6 + 0.4 * Math.sin(t * 9 + i * 2);
    star(P, ...at(r), (6 + 15 * hash(i + 29) ** 2) * tw * (0.4 + 0.6 * k), i % 3 ? [2.2, 2.5, 3] : [1.8, 3, 2], fade);
  }
}
export function shot13(F, t) {
  const sx = 640, sy = 452;
  if (t < T0) {
    const cam = { x: PUP[0], y: PUP[1] - 60, zoom: 1.9 };
    F.sky("PLATE", { t: 16.1 + t, tex: F.plate(16.1 + t), aa: 0, ...cam });
    pool(F, t, PUP, mix(54, 170, smooth(0.04, T0, t)), cam);
    warp(F, t, { stretch: 1 - smooth(0, 0.24, t), dark: 0, k: 1 - smooth(0.12, 0.3, t), at: PUP, cam });
    F.cels((P) => gather(P, t, sx, sy, ramp(0, 0.3, t), 1));
    return { bloom: 0.7, knee: 0.95, vig: 0.4, grain: 0.028, fringe: 0.002, bars: 0.085 };
  }
  const look = homeward(F, t, {
    t0: T0, pup: PUP, tint: [0.1, 0.22, 0.42], light: [0.8, 1.4, 1.0], glow: [0.1, 0.5, 0.26], spark: "#c8ffd8",
    draw: (P, o) => P.with((x, y) => [x, y - 165 * (1 - o.s)], () => bust(P, { t: o.t, open: 0.34, shut: o.t > T0 + 0.1, saber: o.t < T0 + 0.1, stick: o.s < 0.5, arm: o.s < 0.5 })),
    extra: (F, t, cam, s, pop) => {
      const a = t - T0;
      if (a >= 0.2 && pop < 0) {
        const k = mix(0.46, 0.09, s);
        F.cels((P) => P.with((x, y) => [PUP[0] + (x - 640) * k, PUP[1] + mix(118, 44, s) + (y - 700) * k, k], () => P.with((x, y) => [x, y - 165 * (1 - s)], () => bust(ghost(P), { t: twos(t), open: 0.34, shut: true, saber: false, stick: s < 0.5, arm: s < 0.5 }))), cam);
      }
      F.cels((P) => gather(P, t, sx, sy, 1, 1 - smooth(0.05, 0.45, a)));
      if (a > 0.2 && pop < 0.12) F.cels((P) => {
        for (let i = 0; i < 60; i++) {
          const u = ramp(0.2 + 0.26 * hash(i), 0.5 + 0.26 * hash(i), a);
          if (u <= 0 || u >= 1) continue;
          const at = (v) => { const q = (i % 2) * 3.1416 + hash(i + 3) * 1.2 + 4.4 * v, r = 200 * (1 - v) * (0.5 + 0.5 * hash(i + 8)); return [PUP[0] + r * Math.cos(q), PUP[1] - 14 - 70 * (1 - v) + r * 0.45 * Math.sin(q)]; };
          P.line([at(Math.max(0, inCubic(u) - 0.12)), at(Math.max(0, inCubic(u) - 0.05)), at(inCubic(u))], [0, 2.4, 3.8], HOT, { wob: 0 });
        }
      }, cam);
      const k = smooth(0.02, 0.1, pop) * (1 - smooth(0.34, 0.5, pop));
      if (pop >= 0.02 && k > 0) F.cels((P) => {
        for (const m of [-1, 1]) {
          const flick = 3 * Math.sin(t * 17 + m), at = ([x, y]) => [648 + m * (29 + (548 - x) * 0.21 * k), 396 + (y - 196) * 0.2 * k + flick * (548 - x) / 340, ...(x < 210 ? [1] : [])];
          P.fill(EAR.map(at), { col: "#a9bd6e", col2: "#4f6236", grad: [648, 386, 648, 414], hard: 0.6, ink: "#1c2414", inkW: 2.6 });
          P.fill(INNER.map(at), { col: "#e8c3a4", col2: "#a9806a", grad: [648, 392, 648, 408], hard: 0.6 });
        }
      }, cam);
      if (pop >= 0.34 && pop < 0.55) F.cels((P) => { const g = 1 - Math.abs(pop - 0.445) / 0.105; for (const x of [606, 690]) star(P, x, 396, 16 * g, [2.6, 3, 2.4]); }, cam);
    },
  });
  // less of the kit's opening white, so that he is seen standing
  return { ...look, flash: t - T0 < 0.14 ? look.flash * 0.6 : look.flash, bloom: look.bloom * 0.75 };
}
