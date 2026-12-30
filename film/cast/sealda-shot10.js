// Shot 10, 12.1 to 13.1 s: warp. The eyes; the stars stretch and he stretches with them; one green line through the whole hall.
// An eye close-up, then the hall from end to end. The biggest hit of the film lands 0.45 s in.
import { mix } from "../painter.js";
import { outCubic, ramp, smooth, twos } from "../fx.js";
import { flat } from "./hero-kit.js";
import { bust } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { beam, debris, GREEN, hall, HIT, LOOK, place, warp } from "./sealda-kit.js";

const hero = { saber: false, stick: false, arm: false };
export function shot10(F, t) {
  const hit = HIT - 12.1, now = 12.1 + t;
  if (t < 0.24) {
    const cam = { x: 602, y: 398, zoom: mix(4.3, 5.0, t / 0.24), roll: 0.02 };
    hall(F, now, { hor: 700, R: 260, win: [602, 390], warp: ramp(0, 0.24, t), broke: 1, cam });
    F.cels((P) => bust(P, { t: twos(t), open: mix(0.3, 0.6, outCubic(ramp(0.02, 0.14, t))), ...hero }), cam);
    return { ...LOOK, bloom: 0.65, zoomBlur: 0.1 * ramp(0.14, 0.24, t) };
  }
  const after = t - hit, cam = { x: 640, y: 360, zoom: after < 0 ? 1.0 : 1.0 + 0.08 * Math.exp(-after * 6), roll: -0.04 };
  hall(F, now, { foe: 0.4, hor: 540, R: 400, win: [640, 300], warp: after < 0 ? 1 : 1 - smooth(0.1, 0.5, after), broke: 1, cam });
  if (after < 0) warp(F, t, { stretch: 1, dark: 0.35, k: 0.9, at: [640, 340], cam });
  F.cels((P) => debris(P, now, { from: [180, 160], k: 0.9 }), cam);
  F.cels((P) => P.with(place(640, 330, 0.72, 640, 330), () => vader(P, { t, saber: 1, fog: true, halo: 1 })), cam);
  F.cels((P) => {
    if (after < 0) {
      const u = ramp(0.24, hit, t), x = mix(1110, 250, u * u), y = mix(200, 520, u * u);
      for (let i = 2; i >= 0; i--) P.with((a, b) => [x + 150 * i * u + (a - 602) * 0.62 * (1 + 5 * u) - (b - 422) * 0.3 * u, y - 52 * i * u + (b - 422) * 0.62 * (1 - 0.7 * u) - (a - 602) * 0.5 * u], () => bust(i ? flat(P, [0.12, 0.7, 0.25], { a1: 0.6 - 0.2 * i }) : u > 0.5 ? flat(P, [0.6, 1.6, 0.8]) : P, { t: twos(t), ...hero }));
    } else {
      const w = 40 * (1 - 0.75 * smooth(0.05, 0.5, after)), end = outCubic(ramp(0, 0.05, after));
      beam(P, [1420, 40], [mix(1420, -140, end), mix(40, 660, end)], GREEN, w);
    }
  }, cam);
  return { ...LOOK, bloom: 0.55 + 0.5 * Math.exp(-Math.max(0, after) * 5) * (after > 0 ? 1 : 0), zoomBlur: after < 0 ? 0.09 * ramp(0.3, hit, t) : 0, flash: after < 0 ? 0 : 0.3 * Math.exp(-after * 10), flashC: [0.7, 1, 0.75] };
}
