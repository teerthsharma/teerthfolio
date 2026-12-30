// Shot 5, under the paper (eyes). Light: one line, then a sun inside the pile. Moving: the line turns clock hand to twelve, the sun climbs.
import { inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { fillAll, leaf, motes } from "./noon-seal-kit.js";
import { night, ring, sun } from "./noon-seal.js";

export function shot5(F, t) {
  F.cels((P) => fillAll(P, "#04030e"));
  if (t < 0.46) {
    const open = outCubic(ramp(0.04, 0.34, t)), h = 8 + 92 * open, y = 356;
    F.cels((P) => night(P, { t, shut: t < 0.27, yaw: 0.1, pitch: 0.12, roll: 0.02, slide: -10, rim: "#ffd884" }), { x: 668, y: 300, zoom: mix(2.7, 3.0, t / 0.46) });
    F.cels((P) => {
      for (const [a, b] of [[-90, y - h], [y + h, 810]]) P.fill([[-90, a, 1], [1370, a, 1], [1370, b, 1], [-90, b, 1]], { col: "#05030f", a1: 0.97, soft: 34, wob: 0 });
      for (const [dy, w] of [[h + 16, 7]]) { P.line([[-60, y + dy + 8], [640, y + dy], [1340, y + dy - 6]], [w * 3, w * 5, w * 3], [0.6, 0.36, 0.08], { add: 1, soft: 22 }); P.line([[-60, y + dy + 8], [640, y + dy], [1340, y + dy - 6]], [1, w, 1], [2.6, 2, 0.9]); }
      for (let i = 0; i < 16; i++) leaf(P, 90 * i + 20, i % 2 ? y - h - 190 : y + h + 190, 240, (i % 5) * 0.3 - 0.6, 0.02, { tilt: 0.6 });
      motes(P, t, 30);
    });
    return { bloom: 0.7, knee: 0.9, vig: 0.5, grain: 0.035, fringe: 0.004 };
  }
  const sweep = smooth(0.46, 0.8, t), tick = t >= 0.8, rise = outCubic(ramp(0.82, 1.2, t)), C = [640, 620];
  const a = mix(-Math.PI, -Math.PI / 2, tick ? 1 + 0.02 * Math.sin((t - 0.8) * 50) * Math.exp(-(t - 0.8) * 12) : sweep * sweep);
  F.cels((P) => {
    if (t > 0.8) {
      const y = mix(1010, 470, rise);
      P.fill(ring(640, y, 620), { col: [0.6, 0.3, 0.05], add: 1, soft: 320, wob: 0 });
      sun(P, 640, y, 3.4, t);
    }
    const rim = Array.from({ length: 25 }, (_, i) => [C[0] + 500 * Math.cos(-Math.PI + (i * Math.PI) / 24), C[1] + 500 * Math.sin(-Math.PI + (i * Math.PI) / 24)]);
    P.line(rim, [20, 20], "#140a20"); P.line(rim, [8, 8], "#e8a838");
    for (let i = 0; i <= 6; i++) {
      const b = -Math.PI + (i * Math.PI) / 6, k = i === 3 && tick ? outBack(ramp(0.8, 0.92, t)) : 0, on = sweep * sweep * 3 >= i - 0.2;
      const q = [[C[0] + (430 - 40 * k) * Math.cos(b), C[1] + (430 - 40 * k) * Math.sin(b)], [C[0] + (500 + 30 * k) * Math.cos(b), C[1] + (500 + 30 * k) * Math.sin(b)]];
      P.line(q, [34 + 30 * k, 34 + 30 * k], "#140a20"); P.line(q, [18 + 24 * k, 18 + 24 * k], on ? [2.4, 1.9, 0.9] : "#8c7aa8");
    }
    const tip = [C[0] + 500 * Math.cos(a), C[1] + 500 * Math.sin(a)];
    P.line([C, tip], [70, 26], [0.5, 0.3, 0.05], { add: 1, soft: 30 });
    const at = (r, d) => [C[0] + r * Math.cos(a) - d * Math.sin(a), C[1] + r * Math.sin(a) + d * Math.cos(a), 1];
    P.fill([at(-70, -22), at(330, -13), at(322, -44), at(470, 0), at(322, 44), at(330, 13), at(-70, 22)], { col: [2.5, 1.9, 0.75], ink: "#140a20", inkW: 9 });
    P.fill(ring(...C, 26), { col: [2.4, 1.8, 0.7], ink: "#4a1c08", inkW: 6 });
    for (let i = 0; i < 44; i++) {
      const u = rise * rise, x = -40 + 1360 * ((i * 0.618) % 1), y = 660 + 110 * ((i * 0.381) % 1), d = x - 640;
      leaf(P, x + d * u * 0.8, y - u * 260 * (1 - Math.abs(d) / 900), 120 + (i % 4) * 40, (i % 7) * 0.4 - 1.2 + d * u * 0.002, 0.04 + 0.3 * u, { tilt: 0.7 });
    }
    motes(P, t, 40);
  });
  return { bloom: 0.75, knee: 0.9, vig: 0.45, grain: 0.03, fringe: 0.003, flash: 0.85 * inCubic(ramp(1.06, 1.2, t)), flashC: [1, 0.9, 0.62], zoomBlur: 0.1 * inCubic(ramp(1.0, 1.2, t)) };
}
