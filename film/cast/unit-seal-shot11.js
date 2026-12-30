// The armour unfolds off the pup and goes home as light. The bright stars come back round it, all but one, and where it should be something blinks.
import { bust } from "./unit-seal.js";
import { LOOK, oval, PUP, stars, VOID } from "./unit-seal-kit.js";
import { armour, glint, loadArmour, RING } from "./unit-seal-shot1.js";
import { hush } from "./hero-kit.js";
import { hash } from "./seal-head.js";
import { inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const CAM = { x: PUP[0], y: PUP[1] - 60, zoom: 2.02 }, HOME = [PUP[0], PUP[1] - 8];
// pylons, flanks, helmet, horn, jaw, chest: when each lets go and how long it takes. The chest opens first, on the pup
const OUT = [[0.6, 0.3], [0.5, 0.32], [0.39, 0.32], [0.33, 0.26], [0.27, 0.26], [0.12, 0.34]];
const POP = 1.12;

// no stars, sparks or rings where the last line stands, x 760..1240, y 540..660 on screen
const boxed = ([x, y], cam, r = 0) => { const X = (x - cam.x) * cam.zoom + 640, Y = (y - cam.y) * cam.zoom + 360, m = r * cam.zoom + 14; return X > 760 - m && X < 1240 + m && Y > 540 - m && Y < 660 + m; };
function hoop(P, cam, x, y, rx, ry, w, col, o) {
  let run = [];
  for (let i = 0; i <= 64; i++) {
    const q = [x + rx * Math.cos((i / 64) * 6.2832), y + ry * Math.sin((i / 64) * 6.2832)];
    if (!boxed(q, cam)) run.push(q);
    if ((boxed(q, cam) || i === 64) && run.length) { if (run.length > 1) P.line(run, [w, w], col, o); run = []; }
  }
}

export function shot11(F, t) {
  loadArmour(F);
  const back = smooth(1.42, 1.88, t), cam = { x: mix(CAM.x, 640, back), y: mix(CAM.y, 360, back), zoom: mix(CAM.zoom, 1, back) };
  const night = 1 - smooth(1.56, 1.89, t), foot = PUP[1] + 62, k = 0.37;
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (night > 0) hush(F, t, PUP, VOID, 0.985 * night, cam);
  stars(F, t, 1 - ramp(0.5, 1.5, t), { a: night * smooth(0.45, 0.7, t), gone: 1, calm: 1, cam });
  F.cels((P) => {
    for (const t0 of [0.2, 0.46, 0.68]) {
      const a = t - t0;
      if (a <= 0 || a > 0.7) continue;
      const r = 60 + 360 * outCubic(a / 0.7), f = (1 - a / 0.7) ** 2;
      hoop(P, cam, PUP[0], foot - 6, r, r * 0.22, 3.4 * f, [0.6 * f, 1.3 * f, 0.5 * f], { add: 1, soft: 3, wob: 0 });
    }
    const warm = smooth(0.5, POP, t) * (1 - smooth(POP, 1.6, t));
    if (warm > 0) P.fill(oval(HOME[0], HOME[1], 96, 76), { col: [0.35, 0.62, 0.26], add: 1, soft: 66, a1: warm, wob: 0 });
  }, cam);
  if (t < 0.92) armour(F, cam, [PUP[0], foot], k, OUT.map(([t0, d]) => 1 - (t - t0) / d), (P) => bust(P, { t, broken: 1, dim: 0.72 * smooth(0, 0.3, t), shut: t > 0.16, lid: 0.35, yaw: 0.1, key: "#e8904a" }), 1);
  F.cels((P) => {
    for (let i = 0; i < 120; i++) {
      const t0 = 0.26 + 0.55 * hash(i), d = 0.3 + 0.24 * hash(i + 40), u = (t - t0) / d;
      if (u <= 0 || u >= 1) continue;
      const x0 = (hash(i + 7) - 0.5) * 300, y0 = -250 + 290 * hash(i + 13);
      const at = (v) => { const e = inCubic(v) * 0.75 + v * 0.25, a = 2.4 * e, c = Math.cos(a), s = Math.sin(a), r = 1 - e; return [HOME[0] + (x0 * c - y0 * s * 0.6) * r, HOME[1] + (x0 * s * 0.6 + y0 * c) * r - 30 * Math.sin(v * 3.14159)]; };
      const f = smooth(0, 0.15, u), w = (1.6 + 3 * hash(i + 3) ** 3) * f;
      if ([0, 0.1, 0.2].some((d) => boxed(at(Math.max(0, u - d)), cam))) continue;
      P.line([at(Math.max(0, u - 0.2)), at(Math.max(0, u - 0.1)), at(u)], [0, w * 0.8, w * 1.6], i % 9 ? [1.1, 2.1, 0.8] : [2.6, 1.7, 0.4], { add: 1, soft: 1.5, wob: 0 });
    }
    const a = t - POP;
    if (a >= 0 && a < 0.55) {
      const r = 44 + 300 * outCubic(a / 0.55), f = (1 - a / 0.55) ** 2;
      hoop(P, cam, HOME[0], HOME[1], r, r * 0.8, 7 * f, [1.5 * f, 2.4 * f, 1.1 * f], { add: 1, soft: 3, wob: 0 });
      for (let i = 0; i < 18; i++) { const b = (i / 18) * 6.2832 + hash(i), q = 50 + 190 * outCubic(a / 0.4) * (0.6 + hash(i + 5)); const g = [HOME[0] + q * Math.cos(b), HOME[1] + q * 0.75 * Math.sin(b)]; if (!boxed(g, cam, 11)) glint(P, ...g, 5 * f, [1.6, 2.6, 1], [0.1, 0.26, 0.04]); }
    }
    const fade = 1 - smooth(1.62, 1.86, t);
    RING.forEach(([x, y], i) => {
      if (i === 7) return;
      const on = 0.78 + 0.075 * i, u = t - on;
      if (u < 0 || fade <= 0 || boxed([x, y], cam, 30)) return;
      const pop = Math.exp(-u * 14);
      glint(P, x, y, (10 + 17 * pop) * fade * Math.min(1, u * 14));
      if (u < 0.24) hoop(P, cam, x, y, 8 + 130 * u, 8 + 130 * u, 1.8, [0.6 * (1 - u / 0.24), 0.7 * (1 - u / 0.24), 1.1 * (1 - u / 0.24)], { add: 1, soft: 2, wob: 0 });
    });
    const [gx, gy] = RING[7];
    const wait = smooth(1.2, 1.34, t) * fade;
    if (wait > 0) {
      P.fill(oval(gx, gy, 27, 22), { col: "#000000", a1: 0.85 * wait, soft: 8, wob: 0 });
      for (let j = 0; j < 8; j++) { const a0 = (j / 8) * 6.2832 + t * 0.6; P.line([0, 0.16, 0.32].map((d) => [gx + 29 * Math.cos(a0 + d), gy + 24 * Math.sin(a0 + d)]), [0, 2, 0], [0.34 * wait, 0.16 * wait, 0.2 * wait], { add: 1, soft: 1.5, wob: 0 }); }
    }
    const open = outBack(ramp(1.4, 1.5, t)) * (1 - smooth(1.66, 1.71, t));
    if (open > 0.02) {
      const w = 34, h = 16 * open, lid = [[gx - w, gy, 1], [gx - w * 0.4, gy - h], [gx + w * 0.4, gy - h], [gx + w, gy, 1], [gx + w * 0.4, gy + h], [gx - w * 0.4, gy + h]];
      P.fill(oval(gx, gy, 56, 34), { col: [0.4, 0.22, 0.02], add: 1, soft: 30, wob: 0 });
      P.fill(lid, { col: [2.6, 1.7, 0.3], col2: [1.1, 0.45, 0.02], grad: [gx, gy - h, gx, gy + h], hard: 0.2, ink: "#05030c", inkW: 3.4, wob: 0 });
      P.fill(oval(gx, gy, 4.2, h * 0.95), { col: "#0a0204", clip: lid, wob: 0 });
    }
  }, cam);
  const q = 1 - smooth(1.4, 1.86, t);
  return { ...LOOK, bloom: 0.65 * q, knee: mix(1.05, 0.95, q), vig: 0.36 * q, grain: 0.028 * q, fringe: 0.002 * q, sat: mix(1, LOOK.sat, q), bars: 0.06 * (1 - smooth(1.3, 1.8, t)), flash: t < 0.2 ? 0.3 * (1 - smooth(0, 0.2, t)) : t >= POP ? 0.3 * Math.exp(-(t - POP) * 14) : 0, flashC: t < 0.2 ? [0, 0, 0] : [0.85, 1, 0.75] };
}
