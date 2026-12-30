// The sea is flat. The window in the town is still lit. The armour's lights dim.
import { bust } from "./unit-seal.js";
import { LOOK, oval, sea } from "./unit-seal-kit.js";
import { ramp, smooth } from "../fx.js";

export function shot10(F, t) {
  const k = ramp(0, 2.2, t), dim = smooth(0.7, 1.9, t);
  sea(F, t, { hz: 470, cam: { x: 660 + 14 * k, y: 372, zoom: 1.06 } });
  F.cels((P) => {
    P.fill(oval(470, 700, 420, 60), { col: "#08020a", a1: 0.7, soft: 40, wob: 0 });
    bust(P, { t, lid: 0.62 - 0.3 * dim, shut: t > 1.75, dim: 0.85 * dim, yaw: 0.34, pitch: 0.07 + 0.05 * dim, key: "#e8904a" });
  }, { x: 848 + 14 * k, y: 232 - 10 * dim, zoom: 1.04 });
  return { ...LOOK, vig: 0.42, bloom: 0.45, flash: 0.9 * (1 - smooth(0, 0.3, t)), flashC: [1, 0.97, 0.9] };
}
