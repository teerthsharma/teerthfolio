// Shot 4, two ears, then the line, then one huge picture. Each witness says "star" while the black figure leans to its ear, faster down
// the line, until the greatest frame: all of them, one star, and it. The light is the bubbles' own gold against the cold window.
import { burst, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { rays } from "./hero-kit.js";
import { clasp, culprit, listener } from "./bowtie-seal-enemy.js";
import { bubble, drapes, dust, FILM, glow, hall, INK, PAPER, pic, place, ROW, STAR, suspect, truthful } from "./bowtie-seal-kit.js";

// one ear: the witness near the lens, it behind, the card of what it was really asked
function ear(F, t, u, { card, mirror }) {
  const flipX = mirror ? (x, y) => [1280 - x, y] : (x, y) => [x, y];
  hall(F, t, { win: mirror ? [-200, 592, 1500] : [-200, 688, 1500], lamp: [mirror ? 1170 : 110, 740, 0.45], cam: { x: mirror ? 556 : 724, y: 318, zoom: 2.9 - 0.2 * u } });
  const lean = outBack(ramp(0, 0.28, u)), say = outBack(ramp(0.16, 0.3, u)), cam = { x: 640, y: 360, zoom: 1 + 0.06 * u };
  F.cels((P) => {
    glow(P, mirror ? 470 : 810, 430, 520, 480, [0.22, 0.34, 0.7], 0.75);
    P.with(flipX, () => {
      P.with((x, y) => [x + 90 * (1 - lean), y], () => culprit(P, { t, lean: lean - 0.4 }));
      listener(P, { t, say });
      clasp(P, { t });
    });
    const cx = mirror ? 1068 : 212;
    P.fill([[cx - 56, 540, 1], [cx + 56, 528, 1], [cx + 66, 644, 1], [cx - 46, 656, 1]], { col: PAPER, ink: INK, inkW: 6 });
    pic(P, card, cx + 5, 592, 36);
  }, cam);
  dust(F, t, 0);
}

function line(F, t, u) {
  hall(F, t, { win: [180, 660, 1140], lamp: [40, 260, 0.6], cam: { x: 640, y: 350, zoom: 1.2 } });
  const pan = mix(0, -430, smooth(0, 0.8, u)), at = (i) => 210 + 232 * i + pan, pops = [0.04, 0.2, 0.33, 0.44, 0.53, 0.61, 0.68];
  const said = pops.filter((p) => u >= p).length;
  F.cels((P) => {
    glow(P, 640, 360, 640, 260, [0.2, 0.3, 0.62], 0.7);
    // its head slides along behind them, from ear to ear
    const hx = at(Math.max(0, said - 1)) + 100;
    place(P, hx - 750 * 0.55, 30, 0.55, () => culprit(P, { t, lean: 0.4 }));
    ROW.forEach((s, i) => { if (at(i) > -150 && at(i) < 1430) place(P, at(i), 570, 0.82, () => suspect(P, { i, t, card: s.pic, mood: i < said ? "shut" : "worry", look: i < said ? 0.6 : -0.4 })); });
    ROW.forEach((s, i) => { if (i < said) bubble(P, at(i) - 30, 250 + 26 * (i % 2), 66, s.say, { k: ramp(pops[i], pops[i] + 0.09, u), tail: [0.4, 1.35] }); });
  });
  F.cels(drapes);
  dust(F, t, 0);
}

function all(F, t, u) {
  const grow = outCubic(ramp(0, 0.5, u)), cam = { x: 640, y: mix(340, 360, grow), zoom: mix(1.14, 1.0, grow) };
  hall(F, t, { win: [130, 640, 1150], lamp: [640, 420, 0.2], cam: { x: 640, y: 330, zoom: 1.25 } });
  F.cels((P) => {
    glow(P, 640, 300, 600, 420, [0.24, 0.36, 0.78], 0.95);
    rays(P, 640, 350, 46, 250, "#3a4ca8", Math.floor(t * 12), 0.008);
    // the gold light is behind it: its black takes none
    glow(P, 640, 365, 300, 270, [1.0, 0.6, 0.05], 0.55 * ramp(0, 0.2, u));
    place(P, 640 - 760 * 0.7, 20, 0.7, () => culprit(P, { t, lean: -0.25 }));
  }, cam);
  F.cels((P) => {
    const k = outBack(ramp(0, 0.22, u)), beat = 1 + 0.04 * Math.sin(t * 14);
    place(P, 640, 365, k * beat, () => pic(P, "star", 0, 0, 132), 0.06 * Math.sin(t * 3));
    ROW.forEach((s, i) => {
      const back = i % 2, x = 128 + 128 * i, y = back ? 532 : 588, own = truthful(s) && s.pic !== "star";
      if (!own) P.line([[x, y - 160], [(x + 640) / 2, y - 250], [640 + (x - 640) * 0.16, 400]], [2, 7, 0], STAR, { a1: 0.75 * ramp(0.1, 0.4, u) });
      place(P, x, y, back ? 0.5 : 0.56, () => suspect(P, { i, t, card: s.pic, mood: "shut", look: (640 - x) / 900, key: "#ffc22e" }));
      if (own) bubble(P, x, y - 184, 30, s.say, { tail: [0.3, 1.3] });
    });
    burst(P, u - 0.05, 640, 365, 30, 640, [1.9, 1.35, 0.3], 41);
  }, cam);
  F.cels(drapes);
  dust(F, t, 0);
}

export function shot4(F, t) {
  const d = twos(t);
  if (t < 0.7) { ear(F, d, t, { card: "leaf" }); return { ...FILM, flash: 0.25 * Math.max(0, 1 - t * 10) }; }
  if (t < 1.3) { ear(F, d, t - 0.7, { card: "heart", mirror: true }); return { ...FILM, zoomBlur: 0.08 * Math.max(0, 1 - (t - 0.7) * 8) }; }
  if (t < 2.1) { line(F, d, t - 1.3); return { ...FILM, zoomBlur: 0.06 * Math.max(0, 1 - (t - 1.3) * 8) }; }
  all(F, d, t - 2.1);
  return { ...FILM, bloom: 0.55, flash: 0.45 * Math.max(0, 1 - Math.abs(t - 2.13) * 10), flashC: [1, 0.85, 0.4], zoomBlur: 0.12 * Math.max(0, 1 - (t - 2.1) * 6) };
}
