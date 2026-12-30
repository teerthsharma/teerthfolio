// Shot 12, dusk falls down him (bust), the tower behind with one window lit. Moving: the dark coming down, the shrink, the glasses pushed up.
import { outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { drift, dusk, leaf, LOOK, motes, tower } from "./noon-seal-kit.js";
import { hero, night, ring } from "./noon-seal.js";

export function shot12(F, t) {
  const fall = smooth(0.04, 0.5, t), turned = t >= 0.46, cam = { x: 640, y: 360, zoom: mix(1.06, 1.0, t / 1.2) };
  dusk(F, t, { h: 610, night: 0.5 * fall, cam });
  F.cels((P) => tower(P, 1050, 720, 650, { lit: 1 + 0.08 * Math.sin(t * 23), one: 3 }), cam);
  if (!turned) {
    const k = mix(0.88, 0.56, smooth(0.14, 0.46, t));
    F.cels((P) => P.with((x, y) => [430 + (x - 640) * k, 720 + (y - 720) * k, k], () => hero(P, { t: twos(t), prop: t < 0.24, open: mix(0.66, 0.2, fall), pitch: -0.13 + 0.2 * fall })), cam);
  } else {
    const s = 0.86 + 0.14 * outBack(ramp(0.46, 0.66, t)), bow = Math.sin(Math.PI * ramp(0.86, 1.16, t));
    F.cels((P) => P.with((x, y) => [430 + (x - 642) * s * 1.08, 760 + (y - 720) * s * 1.08 + 22 * bow, s * 1.08], () => night(P, { t: twos(t), sweat: false, shut: t > 0.86 && t < 1.12, yaw: 0.3, pitch: 0.12 + 0.16 * bow, roll: 0.08, slide: 26 * (1 - smooth(0.7, 0.84, t)) })), cam);
  }
  F.cels((P) => {
    const y = mix(-120, 900, fall);
    if (fall < 1) { P.fill([[-90, -200, 1], [1370, -200, 1], [1370, y - 40], [900, y + 20], [640, y - 26], [330, y + 30], [-90, y - 20]], { col: "#241458", a1: 0.62, soft: 40, wob: 0 }); P.line([[-60, y - 20], [330, y + 30], [640, y - 26], [900, y + 20], [1340, y - 40]], [6, 10, 6, 10, 6], "#ff9a6a", { a1: 0.75 }); }
    const puff = ramp(0.44, 0.8, t);
    if (puff > 0 && puff < 1) for (let i = 0; i < 16; i++) { const a = i * 0.39, r = 120 + 420 * puff; leaf(P, 430 + r * Math.cos(a), 420 + r * 0.7 * Math.sin(a), 56 * (1 - puff) + 14, a + 5 * puff, 0.7, { a1: 1 - puff }); }
    drift(P, t, 8, 33, 26, { clear: [200, 700], lx: 1040, ly: 380, rise: -40 });
    motes(P, t, 30);
  }, cam);
  return { ...LOOK, bloom: 0.45, knee: 0.97, vig: 0.45, flash: 0.4 * Math.max(0, 1 - Math.abs(t - 0.47) * 12), flashC: [1, 0.86, 0.66] };
}
