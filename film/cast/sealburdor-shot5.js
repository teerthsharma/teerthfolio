// Shot 5, 2.2 s. A, FACE AND HAND: the wand draws one silver thread from his temple; it finds the glass the light belongs to. B, TWO
// FIGURES: the smoke strikes, a small turn of the wand; it strikes again, a wide one. Light: the thread, then gold against green.
import * as K from "./sealburdor-kit.js";
import { gleam, head, oval, robe, hairBack, spark, TIP, wand } from "./sealburdor.js";
import { serpent } from "./sealburdor-enemy.js";
import { motes } from "./hero-kit.js";
import { burst, inCubic, outBack, outCubic, ramp, slash, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const man = (P, o) => { hairBack(P, o); robe(P); head(P, o); };
function temple(F, t) {
  const d = twos(t), pull = smooth(0.12, 0.55, t), o = { t: d, open: 0.5, look: [-6, -2], yaw: -0.2, roll: -0.04 };
  // the wand slid across the sheet: its tip at the temple, then drawn away
  const dx = mix(196, 20, pull), dy = mix(78, -10, pull), tip = [TIP[0] + dx, TIP[1] + dy], shift = (x, y) => [x + dx, y + dy];
  const cam = { x: mix(480, 440, pull), y: 270, zoom: mix(1.9, 1.5, pull), roll: -0.03 };
  K.library(F, t, { pool: [320, 200], warm: 0.7, edge: 1040, x: 420, zoom: 1.25 });
  motes(F, t, K.GOLD, 24);
  K.light(F, (P) => { man(P, o); P.with(shift, () => wand(P)); }, cam, { key: tip, edge: 720 });
  const glass = [235, 330], lit = smooth(0.62, 0.74, t);
  F.cels((P) => {
    gleam(P, o);
    P.fill(oval(...tip, 70), { col: [0.3, 0.55, 1.2], add: 1, soft: 70, wob: 0 });
    const q = Array.from({ length: 24 }, (_, i) => { const u = i / 23; return [mix(528, tip[0], u) + 26 * Math.sin(u * 8 + t * 7) * Math.sin(3.14 * u), mix(196, tip[1], u) - 70 * Math.sin(3.14 * u) * pull]; });
    if (pull > 0.02) { P.line(q, [3, 12, 14], [0.25, 0.55, 1.3], { add: 1, soft: 9, wob: 0 }); P.line(q, [1.5, 5, 7], [1.9, 2.3, 2.8], { wob: 0 }); }
    K.shelf(P, 424, -90, 350); K.jar(P, glass[0], 424, 1.45, 0.15 + 0.85 * lit, t); K.jar(P, 112, 424, 1.15, 0, t, { i: 3 });
    K.thread(P, tip, [glass[0], 320], ramp(0.45, 0.66, t) * 1.3, t, { lift: -40, tail: 0.9, w: 6 });
    if (t > 0.66) burst(P, t - 0.66, glass[0], 350, 16, 260, [1.8, 2.2, 2.8], 8);
  }, cam);
  return { ...K.LOOK, flash: 0.25 * Math.max(0, 1 - Math.abs(t - 0.68) * 14) };
}
export const HIT1 = 1.2, HIT2 = 1.75; // seconds into the shot
function duel(F, t) {
  const a = t - 0.85, d = twos(t);
  // the serpent's head: in, thrown back, in again, flung away
  const x = t < HIT1 ? mix(1420, 930, inCubic(ramp(0.9, HIT1, t))) : t < 1.45 ? mix(930, 1190, outCubic(ramp(HIT1, 1.45, t))) : t < HIT2 ? mix(1190, 850, inCubic(ramp(1.45, HIT2, t))) : mix(850, 1600, outCubic(ramp(HIT2, 2.15, t)));
  const y = t < HIT2 ? 300 - 30 * ramp(1.45, HIT2, t) : mix(270, 20, outCubic(ramp(HIT2, 2.15, t))), at = { x, y, s: t < 1.45 ? 0.72 : 0.9 };
  const flick = outBack(ramp(HIT1 - 0.12, HIT1, t)) * (1 - smooth(1.35, 1.55, t)), sweep = outBack(ramp(HIT2 - 0.12, HIT2 + 0.04, t));
  const cam = { x: 880 - 20 * a, y: 290, zoom: 0.9 + 0.04 * a, roll: 0.05 - 0.09 * sweep };
  const o = { t: d, open: t < HIT2 ? 0.5 : 0.72, look: [5, -1], yaw: 0.3 - 0.1 * sweep, pitch: 0.02, roll: 0.03 - 0.08 * sweep };
  K.library(F, t, { ...cam, x: 700, pool: [360, 300], warm: 0.8, edge: 800, dim: 0.8 });
  serpent(F, t, { ...at, gape: t < HIT2 ? 1 : 0.55, lick: false }, {});
  // the wand turns round his paw: a little, then it is across on the other side, pointing at the thing
  const ang = 0.4 * flick * (1 - sweep) + 0.75 * sweep, c = Math.cos(ang), s = Math.sin(ang), turnW = (px, py) => [424 + (px - 424) * c - (py - 540) * s + 345 * sweep, 540 + (px - 424) * s + (py - 540) * c + 30 * sweep];
  K.light(F, (P) => { man(P, o); P.with(turnW, () => wand(P)); }, cam, { key: turnW(...TIP), edge: 700 });
  F.cels((P) => { gleam(P, o); P.with(turnW, () => spark(P, { t, glow: 1 + 0.4 * flick + 0.8 * sweep })); }, cam);
  F.cels((P) => {
    if (t >= HIT1 && t < 1.5) { const k = ramp(HIT1, 1.5, t); P.line([[640, 90], [760, 190 - 20 * k], [790, 330], [740, 480], [630, 570]].map(([px, py]) => [px + 60 * k, py]), [0, 22 * (1 - k), 0], [2.4, 1.8, 0.8], { wob: 0 }); burst(P, t - HIT1, 790, 320, 24, 620, [2.2, 1.6, 0.6], 3); }
    slash(P, t - HIT2, 790, 300, -1.15, 900, 16, [2.2, 1.5, 0.4]);
    if (t >= HIT2) burst(P, t - HIT2, 990, 250, 30, 900, "#140c28", 21);
  });
  motes(F, t, K.GOLD, 24);
  return { ...K.LOOK, zoomBlur: 0.09 * Math.max(0, 1 - Math.abs(t - 1.1) * 8) + 0.09 * Math.max(0, 1 - Math.abs(t - 1.66) * 8) };
}
export const shot5 = (F, t) => (t < 0.85 ? temple(F, t) : duel(F, t));
