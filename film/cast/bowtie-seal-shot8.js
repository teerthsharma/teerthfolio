// Shot 8, the line, a bust, then the pup. The false stars go out one by one; the three who told the truth keep their pictures, lit.
// His glasses clear, and he turns to lamp light that shrinks back into the pup.
import { burst, outCubic, ramp, smooth, twos } from "../fx.js";
import { CLEAN, homeward } from "./hero-kit.js";
import { bowtie } from "./bowtie-seal.js";
import { bubble, drapes, dust, FILM, flood, glow, hall, place, PUP, ROW, study, suspect, truthful } from "./bowtie-seal-kit.js";

const HOME = 1.6, CLEANED = 2.85;

// the dark that falls on a seal whose star went out
const shade = (P, x, y) => P.fill([[x - 70, y - 150], [x + 70, y - 150], [x + 74, y + 10], [x - 74, y + 10]], { col: "#05031a", a1: 0.4, soft: 26, wob: 0 });

function line(F, t) {
  const push = outCubic(ramp(0, 1.05, t)), cam = { x: 640, y: 372 + 8 * push, zoom: 1 + 0.07 * push };
  hall(F, t, { win: [180, 640, 1100], lamp: [640, 180, 0.25], cam: { x: 640, y: 350, zoom: 1.15 } });
  F.cels((P) => {
    flood(P, "#05031a", 0.45 * smooth(0.1, 0.8, t));
    let n = 0;
    ROW.forEach((s, i) => {
      const x = 120 + 130 * i, y = 560 - 22 * (i % 2), kept = truthful(s), gone = kept ? Infinity : 0.14 + 0.11 * n++, out = t >= gone;
      if (kept) { glow(P, x, y - 130, 110, 190, [1.0, 0.65, 0.2], 0.55 * smooth(0.3, 0.8, t)); P.fill([[x - 24, -40], [x + 24, -40], [x + 76, y], [x - 76, y]], { col: [1.0, 0.66, 0.26], add: 1, soft: 14, a1: 0.22 * smooth(0.3, 0.8, t), wob: 0 }); }
      place(P, x, y, 0.56, () => suspect(P, { i, t, card: s.pic, mood: out ? "shut" : "calm", key: out ? "#5a6ab8" : "#ffbe6a" }));
      if (out) shade(P, x, y);
      const by = y - 222;
      if (!out) bubble(P, x, by, 52, s.say, { tail: [0.1, 1.4] });
      else { bubble(P, x, by + 46 * ramp(gone, gone + 0.3, t), 52, s.say, { tail: [0.1, 1.4], k: 1 - ramp(gone, gone + 0.12, t), dim: 1 }); burst(P, t - gone, x, by, 14, 210, "#8a86a8", i); }
    });
  }, cam);
  F.cels(drapes);
  dust(F, t);
}
export function shot8(F, t) {
  const d = twos(t);
  if (t < 1.05) { line(F, d); return { ...FILM, flash: 0.25 * Math.max(0, 1 - t * 10) }; }
  if (t < HOME) {
    const a = t - 1.05, white = 1 - smooth(0.1, 0.34, a);
    study(F, t, { t: d, open: 0.66, roll: -0.05, flash: [white, white], slide: 0.2, pose: "rest" }, { cam: { x: 646, y: 281, zoom: 1.1 + 0.08 * outCubic(ramp(0, 0.55, a)) } });
    return { ...FILM, flash: 0.3 * Math.max(0, 1 - a * 10) };
  }
  if (t >= CLEANED) { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; }
  return homeward(F, t, { t0: HOME, pup: PUP, tint: [0.16, 0.2, 0.5], light: [1.12, 1.04, 0.84], glow: [0.95, 0.55, 0.12], spark: "#ffe28a", draw: (D, o) => bowtie(D, { t: o.t, open: 0.62, flash: [0, 0], pose: "rest" }) });
}
