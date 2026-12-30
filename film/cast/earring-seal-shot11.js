// Shot 11, the coast again: he turns to light without losing his face, the ribbon uncoils into a wave that runs back down the sand, and the
// light is drawn into the pup.
import { burst, hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, mixc, rgb } from "../painter.js";
import { hush, lens, oval } from "./hero-kit.js";
import { bust, head } from "./earring-seal.js";
import { PUP, RING, ribbon } from "./earring-seal-kit.js";
import { shore, spray } from "./earring-seal-shot1.js";

// the ribbon at the cut, and the line of surf it uncoils into: point for point, so that one opens into the other
const COIL = [[500, 520], [522, 418], [648, 372], [782, 420], [834, 528], [772, 612], [640, 640], [520, 602], [476, 530], [506, 476]];
const WAVE = [[1340, 640], [1180, 668], [1030, 652], [880, 678], [730, 660], [590, 682], [450, 658], [310, 680], [160, 652], [0, 668]];
const PALE = [0.9, 0.97, 1.06], SHADE = [0.56, 0.78, 1.06];

// the same figure as a print in light: pale tones fill, dark ones stay as deep blue, so the face, the checks and the cards still read
function lit(P, k) {
  const D = Object.create(P), tone = (c) => { if (c === undefined) return c; const [r, g, b] = rgb(c), l = 0.3 * r + 0.59 * g + 0.11 * b; return mixc(c, l < 0.16 ? [0.16, 0.42, 0.86] : l < 0.5 ? SHADE : PALE, k); };
  D.fill = (q, f = {}) => { if (!f.add) P.fill(q, { ...f, col: tone(f.col), col2: tone(f.col2), ink: mixc(f.ink ?? "#120a16", "#1c4f9e", k), rim: f.rim && tone(f.rim), tex: (f.tex ?? 0) * (1 - k) }); };
  D.line = (q, w, c, f = {}) => { if (!f.add) P.line(q, w, tone(c), f); };
  return D;
}

export function shot11(F, t, at) {
  const back = smooth(0.62, 1.22, t), cam = { ...lens(PUP, 1 - back, 1.9), zoom: mix(1.9, 1, back) };
  F.sky("PLATE", { t: at, tex: F.plate(at), aa: 0, ...cam });
  const dim = 0.8 * (1 - smooth(0.55, 1.05, t));
  if (dim > 0) hush(F, t, [PUP[0], PUP[1] + 6], [0.08, 0.3, 0.62], dim, cam);
  const turned = smooth(0.14, 0.52, t), s = inCubic(ramp(0.34, 0.76, t)), k = mix(0.43, 0.06, s), pop = t - 0.76;
  const uncoil = ramp(0.14, 0.82, t), leave = inCubic(ramp(0.54, 1.08, t));
  const wave = COIL.map(([x, y], i) => { const u = smooth(0, 1, uncoil * 1.8 - 0.8 * (i / 9)); return [mix(x, WAVE[i][0], u), mix(y, WAVE[i][1], u) + 300 * leave - 40 * Math.sin(Math.PI * u)]; });
  const coiled = uncoil < 0.46, strand = (P) => { if (leave < 1) ribbon(P, wave, mix(30, 34, uncoil) * (1 - 0.6 * leave), t, { ink: 0.55, claw: 1.35 * (1 - leave) }); };
  if (coiled) F.cels(strand, cam);
  if (pop < 0) F.cels((P) => {
    P.fill(oval(PUP[0], PUP[1] - 46 * (1 - s), 170 * (1 - 0.7 * s)), { col: [0.15, 0.5, 1.1], add: 1, soft: 90, a1: 0.35 + 0.4 * turned, wob: 0 });
    if (s > 0.2) { const r = 130 * (1 - s) + 16; for (let i = 0; i < 3; i++) { const a = i * 2.094 + t * 12; P.line(RING(PUP[0], PUP[1] - 18, r, r * 0.8, a, a + 1.5, 10), [0, 9 * s, 0], "#eaf6ff", { wob: 0 }); } }
    P.with((x, y) => [PUP[0] + (x - 640) * k, PUP[1] + mix(112, 24, s) + (y - 700) * k, k], () => {
      const D = turned > 0 ? lit(P, turned) : P;
      bust(D, {});
      head(D, { t: twos(t), open: 0, burn: 1, wind: 1 + 1.6 * turned, pitch: 0.03, swing: 0.05 * Math.sin(t * 8) });
    });
    if (s > 0.25) { const r = 46 * smooth(0.25, 0.9, s); P.fill(oval(PUP[0], PUP[1] - 16, r), { col: "#f4fbff", col2: "#8fd0ff", grad: [PUP[0], PUP[1] - 16 - r, PUP[0], PUP[1] - 16 + r], hard: 0.3, soft: 5, a1: smooth(0.25, 0.75, s), wob: 0 }); }
  }, cam);
  if (t < 1.3) F.cels((P) => {
    shore(P, mix(632, 880, inCubic(ramp(0.36, 1.18, t))), t + 2, 1 - 0.3 * leave);
    if (!coiled) strand(P);
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 54; i++) {
      const born = 0.16 + 0.55 * hash(i + 2), a = (t - born) / (0.38 + 0.2 * hash(i + 3));
      if (a < 0 || a > 1) continue;
      const p = (u) => { const r = (50 + 190 * hash(i + 4)) * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.1)) * (1 - u * u * u), th = hash(i + 5) * 6.2832 + u * 3.2; return [PUP[0] + r * Math.cos(th), PUP[1] - 20 + r * 0.8 * Math.sin(th) - 70 * Math.sin(Math.PI * u)]; };
      const r = (2 + 4.6 * hash(i + 6) ** 2) * Math.sin(Math.PI * a), [mx, my] = p(a);
      if (r > 1) P.fill(oval(mx, my, r, r, 8), { col: [1.5, 1.75, 1.95], wob: 0 });
      P.line([p(Math.max(0, a - 0.07)), p(Math.max(0, a - 0.035)), p(a)], [0, r, r * 1.9], i % 3 ? [1.3, 1.6, 1.9] : [0.7, 1.2, 1.9], { wob: 0 });
    }
    if (pop >= 0 && pop < 0.45) {
      const g = outCubic(pop / 0.4), R = 30 + 170 * g;
      P.line(RING(PUP[0], PUP[1] - 20, R, R, 0, 6.2832, 33), Array(9).fill(12 * (1 - g)), "#f4fcff", { wob: 0 });
      P.fill(oval(PUP[0], PUP[1] - 20, 80), { col: [0.5, 0.85, 1.4], add: 1, soft: 70, a1: 1 - g, wob: 0 });
    }
    spray(P, pop, PUP[0], PUP[1] - 20, 26, 170, 12);
    burst(P, pop, PUP[0], PUP[1] - 20, 20, 300, "#bfe4ff", 5);
  }, cam);
  const q = 1 - smooth(0.82, 1.3, t);
  return { flash: Math.max(1 - smooth(0, 0.12, t), pop >= 0 ? 0.5 * Math.exp(-pop * 10) * q : 0), flashC: [0.95, 0.97, 1], bloom: 0.55 * q, knee: 1.02, vig: 0.3 * q, grain: 0.025 * q, fringe: 0, sat: 1, bars: 0.085 * (1 - smooth(0.4, 0.75, t)) };
}
