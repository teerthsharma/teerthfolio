// 11: the second world. Spray lands as stars and rings the black glass, the hat goes up with the wind, the captain turns to light: the pup.
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat, homeward, oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import { at, PUP, star } from "./voyage-kit.js";

export const HELD = 1.35;
const ring = (P, x, y, r, w, col, a1) => { for (const a0 of [0.25, 3.4]) { const q = Array.from({ length: 13 }, (_, i) => { const a = a0 + (i / 12) * 2.65; return [x + r * Math.cos(a), y + r * 0.34 * Math.sin(a)]; }); P.line(q, [0, w, 0], col, { a1, wob: 0 }); } };
// a drop that falls as a star, lands on the glass and rings it; all of it in the plate's own space
function rain(P, t) {
  const gone = 1 - smooth(0.95, 1.22, t);
  for (let i = 0; i < 64; i++) {
    const land = 0.06 + 1.0 * hash(i + 9), x = 250 + 800 * hash(i + 3), ground = 390 + 230 * hash(i + 13), u = (t - land) / 0.3, r = (3 + 10 * hash(i + 5) ** 2) * gone;
    if (r < 0.5) continue;
    const gold = i % 4 === 0, col = gold ? [1.9, 1.55, 0.7] : [1.3, 1.8, 2.1];
    if (u < 0) { const y = ground + u * 0.3 * 900, dx = -u * 40; P.line([[x + dx * 2.6, y - r * 11], [x, y]], [0, r * 0.55], gold ? "#ffe6a0" : "#8fe8ff", { a1: 0.7, wob: 0 }); star(P, x, y, r, col); }
    else if (u < 1) { ring(P, x, ground, 5 + 34 * outCubic(u), 4 * (1 - u), col, (1 - u) * gone); star(P, x, ground, r * 1.5 * (1 - u), col); }
  }
}
function near(P, t) {
  const gone = 1 - smooth(0.55, 0.95, t);
  for (let i = 0; i < 9; i++) {
    const x = 90 + 1100 * hash(i + 41), y = -260 + 720 * hash(i + 43) + 1100 * t * (0.6 + 0.6 * hash(i)), r = (16 + 26 * hash(i + 7) ** 2) * gone;
    if (r < 1 || y > 800) continue;
    P.line([[x + 46, y - r * 9], [x, y]], [0, r * 0.45], "#8fe8ff", { a1: 0.55, wob: 0 });
    P.fill(oval(x, y, r * 1.5, r * 1.5, 14), { col: [0.05, 0.4, 0.55], add: 1, soft: r * 1.4, wob: 0 });
    star(P, x, y, r, i % 3 ? [1.5, 1.9, 2.1] : [2, 1.7, 0.9]);
  }
}

export function shot11(F, t) {
  F.plates = F.below;
  const d = twos(t), off = smooth(0.12, 1.05, t);
  const back = smooth(0.65, 1.2, t), zoomed = { x: PUP[0] + (640 - PUP[0]) * back, y: PUP[1] - 60 + (420 - PUP[1]) * back, zoom: 1.9 - 0.9 * back };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...zoomed });
  const look = homeward(F, t, {
    t0: 0, pup: [PUP[0], PUP[1] + 6], tint: [0.12, 0.2, 0.55], light: [0.08, 0.5, 0.95], glow: [0.2, 0.7, 1.0], spark: "#bff2ff",
    draw: (D, o) => {
      const me = { t: o.t, lid: 0.5, shade: 0.55, sure: 0.9, wear: t < 0.12, rim: "#7ff4ff" };
      // the glass lights him from under: his own shape in cyan, a little below
      if (t < 0.2) D.with((x, y) => [x + 3, y + 15], () => H.bust(flat(D, [0.25, 1.35, 1.6]), me));
      H.bust(D, me);
      // turning to light he keeps a shape inside the shape: cyan at the edge, white in the body
      if (t >= 0.2) D.with((x, y) => [640 + (x - 640) * 0.87, 452 + (y - 452) * 0.87, 0.87], () => H.bust(flat(Object.getPrototypeOf(D), [0.5, 0.98, 1.16]), me));
      if (t >= 0.2) for (const q of [[[566, 276], [592, 288], [618, 276]], [[662, 276], [688, 288], [714, 276]], [[598, 340], [640, 358], [682, 340]]]) D.line(q, [0, 11, 0], "#000");
    },
    extra: (G, _t, _cam, s) => {
      const lift = 1 - smooth(0.62, 0.8, t);
      G.cels((P) => {
        if (lift > 0) {
          P.fill(oval(PUP[0], PUP[1] + 40, 210 - 120 * s, 54 - 28 * s), { col: [0.1, 0.85, 1.0], add: 1, soft: 40, a1: 0.65 * lift, wob: 0 });
          if (t >= 0.2) for (let i = 0; i < 26; i++) { const u = (hash(i + 21) + (t - 0.2) * 2.6) % 1, a = i * 2.4 + u * 2.6, r = (1 - u) * (170 - 90 * s) + 14, x = PUP[0] + r * Math.cos(a), y = PUP[1] - 56 + 40 * s + r * 0.8 * Math.sin(a); star(P, x, y, (2 + 7 * hash(i)) * Math.sin(Math.PI * u) * lift, [1.4, 1.9, 2.2]); P.line([[PUP[0] + r * 1.3 * Math.cos(a - 0.5), PUP[1] - 56 + 40 * s + r * 1.04 * Math.sin(a - 0.5)], [x, y]], [0, 3 * Math.sin(Math.PI * u)], "#9ff2ff", { a1: 0.6 * lift, wob: 0 }); }
        }
        for (const [i, t0] of [0.62, 0.72, 0.84].entries()) { const u = ramp(t0, t0 + 0.42, t); if (u > 0 && u < 1) ring(P, PUP[0], PUP[1] + 26, 36 + (260 + 60 * i) * outCubic(u), 8 * (1 - u), [0.6, 1.7, 2], (1 - u) * (1 - smooth(1.05, 1.22, t))); }
        rain(P, t);
      }, zoomed);
      if (t < 0.95) G.cels((P) => near(P, t), zoomed);
      if (t >= 0.12 && off < 1) G.cels((P) => {
        const x = PUP[0] + 600 * off * off + 30 * Math.sin(off * 9), y = PUP[1] - 142 - 450 * off + 90 * off * off;
        for (const [dx, dy, w] of [[0, 0, 9], [-34, 36, 6], [26, 52, 5]]) P.line([[x - 190 * off - 40 + dx, y + 150 * off + 30 + dy], [x - 90 + dx, y + 46 + dy], [x - 14 + dx, y + 8 + dy], [x + 6 + dx, y - 8 + dy]], [0, w, w * 0.5, 0], "#e8fbff", { a1: 0.8 * (1 - off), wob: 0 });
        at(P, { x, y, s: mix(0.46, 0.26, off), ang: 5.6 * off * off + 0.3 * off }, () => H.hat(P, { t: d }), 640, 120);
      }, zoomed);
    },
  });
  return { ...look, flash: Math.min(look.flash, 0.4), sat: 1 };
}
