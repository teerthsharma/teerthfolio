// The sea is flat. The window in the town is still lit. The armour's lights go out one by one, and its eyes shut.
import { bust } from "./unit-seal.js";
import { LOOK, oval, sea } from "./unit-seal-kit.js";
import { ash, crossing, house, pole, wire } from "./unit-seal-shot2.js";
import { hash } from "./seal-head.js";
import { glint } from "./unit-seal-shot1.js";
import { ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const KEPT = [[300, 618], [968, 596], [404, 500], [876, 512], [352, 240], [928, 262], [566, 650], [724, 560], [640, 704], [662, 44]];

export function shot10(F, t) {
  const k = ramp(0, 2.2, t), dim = smooth(0.7, 1.9, t), hz = 470;
  const cam = { x: 660 + 14 * k, y: 372, zoom: 1.06 + 0.02 * k };
  sea(F, t, { hz, cam });
  F.cels((P) => {
    [[842, 0.5], [760, 0.34], [704, 0.22]].forEach(([x, s], i, a) => { pole(P, x, hz + 30 * s, 270 * s, s, 1); if (i) { const [px, ps] = a[i - 1]; wire(P, [px - 40 * ps, hz - 222 * ps], [x + 40 * s, hz - 222 * s], 12 * s, 1.1, 1); } });
    house(P, t, 1232, hz + 24, 0.7, { lit: false, ring: 1 });
    crossing(P, t, 786, hz + 34, 0.42, { ring: 1, arm: 150 });
    wire(P, [1232, hz - 372], [842, hz - 118], 46, 2, 1);
    wire(P, [1232, hz - 372], [1430, hz - 420], 20, 2.6, 1);
    pole(P, 1234, hz + 110, 500, 0.86, 1);
    house(P, t, 1032, hz + 46, 1.5, { ring: 1 });
    ash(P, t + 3, 40);
  }, cam);
  const at = { x: 848 + 14 * k, y: 232 - 10 * dim, zoom: 1.04 + 0.02 * k };
  F.cels((P) => {
    P.fill(oval(470, 700, 420, 60), { col: "#08020a", a1: 0.7, soft: 40, wob: 0 });
    bust(P, { t, broken: 1, lid: 0.62 - 0.3 * dim, shut: t > 1.75, dim: 0.85 * dim, yaw: 0.34, pitch: 0.07 + 0.05 * dim, key: "#e8904a" });
  }, at);
  F.cels((P) => {
    KEPT.forEach(([x, y], i) => {
      const off = 0.55 + 0.13 * i, a = t - off, r = 9 + 3 * hash(i);
      if (a < 0) glint(P, x, y, r * (1 + 0.12 * Math.sin(t * 5 + i)), [2.6, 1.8, 0.5], [0.34, 0.19, 0.02]);
      else if (a < 0.45) { const u = a / 0.45; glint(P, x, y, r * (1 + 0.7 * Math.max(0, 1 - u * 5)) * (1 - u), [2, 1.1, 0.3], [0.2, 0.08, 0.01]); P.fill(oval(x + 6 * u, y - 26 * u, 2.6 * (1 - u)), { col: [1.4, 0.7, 0.2], wob: 0 }); }
    });
  }, at);
  const b = ramp(1.05, 2.1, t);
  if (b > 0 && b < 1) F.cels((P) => {
    for (let i = 0; i < 9; i++) {
      const u = b - 0.035 * i;
      if (u <= 0) continue;
      const m = i % 2 ? 1 : -1, x = 640 + m * (30 + 150 * u + 14 * hash(i)), y = 318 + 40 * u - 110 * u * u * hash(i + 4), r = 10 + 46 * u;
      P.fill(oval(x, y, r, r * 0.62), { col: [0.46, 0.34, 0.38], a1: 0.3 * (1 - u) * smooth(0, 0.12, u), soft: r * 0.8, wob: 6 });
    }
  }, at);
  return { ...LOOK, vig: mix(0.36, 0.46, dim), bloom: 0.5, flash: 0.9 * (1 - smooth(0, 0.3, t)), flashC: [1, 0.97, 0.9] };
}
