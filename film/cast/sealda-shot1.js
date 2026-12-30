// Shot 1, 0 to 2 s: the pup by the moat; the water goes still and full of stars, the stars stretch and pull the frame in.
// The pup turns to a shape of light, two long ears spring from it, and Sealda breaks out of it and comes at the lens.
import { mix } from "../painter.js";
import { inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { flat } from "./hero-kit.js";
import { bust, head } from "./sealda.js";
import { dust, LOOK, oval, PUP, place, pool, warp } from "./sealda-kit.js";

const HOT = [0.75, 2.2, 1.0], DARK = "#06180e", FACE = [648, 414];
// the plate's pup, part for part
function pup(P) {
  P.fill(oval(648, 413, 35, 33, 28), {});
  for (const x of [628, 674]) P.fill(oval(x, 385, 9, 8, 12), {});
  P.fill([[618, 425], [676, 418], [685, 448], [670, 466], [640, 462], [622, 445]], {});
  P.fill([[640, 428], [610, 436], [587, 447], [592, 453], [620, 449], [646, 442]], {});
  P.fill([[652, 444], [668, 444], [682, 464], [680, 474], [668, 470]], {});
}
function eared(P, g, k) {
  P.with(place(FACE[0], FACE[1], 0.262 * k, 640, 240), () => P.with((x, y) => { const d = x - 640, a = Math.abs(d); return [a < 118 ? x : 640 + Math.sign(d) * (118 + (a - 118) * g), y, 1]; }, () => head(P, { t: 0, shut: true, noWhisk: true, droop: 70 * (1 - g) })));
}
function ring(P, x, y, age, R, col) {
  if (age < 0 || age > 0.35) return;
  const r = R * outCubic(age / 0.35), q = oval(x, y, r, r * 0.62, 40);
  P.line([...q, q[0]], new Array(41).fill(16 * (1 - age / 0.35)), col, { add: 0.6, wob: 0 });
}

export function shot1(F, t) {
  const k = smooth(0.15, 1.9, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1], k), zoom: 1 + 1.1 * k };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (t > 0.45) pool(F, t, PUP, mix(640, 92, smooth(0.45, 1.05, t)) * (1 - smooth(1.2, 1.45, t)), cam);
  const go = smooth(1.0, 1.6, t);
  if (t > 0.98) warp(F, t, { stretch: go, at: FACE, dark: smooth(1.2, 1.45, t), k: smooth(0.98, 1.2, t), cam });
  if (t >= 1.02 && t < 1.54) {
    const lit = smooth(1.02, 1.14, t), g = outBack(ramp(1.23, 1.42, t)), grow = smooth(1.17, 1.23, t), dark = t >= 1.21 ? 1 : 0, swell = 1 + 0.7 * outCubic(ramp(1.2, 1.55, t));
    const shape = (Q, s) => Q.with((x, y) => [FACE[0] + (x - FACE[0]) * s, FACE[1] + (y - FACE[1]) * s, s], () => { if (grow < 1) pup(Q); if (grow > 0) eared(Q, g, 1); });
    F.cels((P) => {
      P.fill(oval(FACE[0], FACE[1], 190 * swell, 130 * swell), { col: [0.12, 0.66, 0.28], add: 1, soft: 90, a1: lit, wob: 0 });
      ring(P, FACE[0], FACE[1], t - 1.05, 170, HOT); ring(P, FACE[0], FACE[1], t - 1.3, 280, HOT);
    }, cam);
    for (const [col, k] of [[dark ? HOT : [0.3, 1.3, 0.55], 1.1], [[0.3, 1.3, 0.55], 1.045], [dark ? DARK : [1.05, 1.5, 1.15], 1]]) F.cels((P) => shape(flat(P, col, { a1: lit }), swell * k), cam);
    F.cels((P) => {
      if (dark) for (const s of [-1, 1]) P.line([[FACE[0] + s * 6 * swell, FACE[1] - 9 * swell], [FACE[0] + s * 17 * swell, FACE[1] - 7 * swell], [FACE[0] + s * 26 * swell, FACE[1] - 13 * swell]], [0, 4.6 * swell, 0], [2.4, 3, 1.8], { wob: 0 });
      dust(P, t, HOT, 40, 3);
    }, cam);
  }
  if (t >= 1.54) {
    const settle = outBack(ramp(1.54, 1.68, t)), rush = inCubic(ramp(1.76, 2.04, t));
    const s = mix(0.66, 0.93, settle) + 0.04 * ramp(1.68, 1.76, t) + 2.4 * rush, x = 640, y = mix(318, 330, settle) + 70 * rush;
    const hero = { t: twos(t), saber: true, stick: false, arm: false, shut: true, droop: 30 * (1 - ramp(1.56, 1.72, t)) };
    F.cels((P) => {
      P.fill(oval(x, y, 560, 330), { col: [0.06, 0.42, 0.18], add: 1, soft: 240, wob: 0 });
      ring(P, x, y, t - 1.54, 800, HOT);
    });
    for (let i = 2; i > 0; i--) { const e = s * (1 - 0.17 * i * (0.35 + rush)); if (rush > 0.02 && e > 0.1) F.cels((P) => P.with(place(x, y - 30 * i * rush, e, 602, 422), () => bust(flat(P, [0.12, 0.75, 0.3], { a1: 0.5 - 0.15 * i }), hero))); }
    F.cels((P) => P.with(place(x, y, s * 1.045, 602, 422), () => bust(flat(P, HOT, { a1: 1 - rush }), hero)));
    F.cels((P) => { P.with(place(x, y, s, 602, 422), () => bust(P, hero)); dust(P, t, HOT, 50, 8); });
  }
  if (t < 0.3) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
  const pop = 0.5 * Math.max(0, 1 - Math.abs(t - 1.55) * 13), end = smooth(1.93, 2.0, t);
  return { ...LOOK, bars: 0.085 * smooth(0.5, 1.1, t), vig: 0.45 * k, zoomBlur: 0.1 * Math.max(0, 1 - Math.abs(t - 1.3) * 6) + 0.2 * smooth(1.8, 2.0, t), zoomAt: [0.5, 0.52], flash: Math.max(pop, end), flashC: end > pop ? [0.02, 0.03, 0.06] : [0.82, 1, 0.86] };
}
