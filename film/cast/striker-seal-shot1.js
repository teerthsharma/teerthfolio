// The pup on the black glass; a ball rolls in and stops against it; blue fire, and it grows into the striker on screen.
import { flat, hush, oval } from "./hero-kit.js";
import { ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { ball, held } from "./striker-seal.js";
import { fire, night, pieces, PUP, ripple, ROLLED } from "./striker-seal-kit.js";

export const HERO = { x: 600, y: 232, zoom: 1.1 };
export const AHEAD = [[1120, 500, 54, 0.3], [160, 140, 44, -0.45], [330, 70, 20, 0.2]];
export const BEHIND = [[282, 176, 34, 0.4], [1006, 130, 40, -0.35], [1110, 322, 26, 0.8], [96, 320, 22, -0.6], [922, 300, 15, 0.5]];

export function onGlass(P, x, y, r, spin) {
  P.fill(oval(x, y + r * 1.75, r * 0.9, r * 0.7), { col: [0.25, 0.55, 0.95], a1: 0.22, soft: r * 0.3, wob: 0 });
  P.fill(oval(x, y + r * 0.96, r * 1.25, r * 0.3), { col: "#020616", a1: 0.6, soft: r * 0.25, wob: 0 });
  ball(P, x, y, r, spin);
}

export function shot1(F, t) {
  const k = smooth(0.15, 1.6, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 20, k), zoom: 1 + 1.3 * k };
  if (t < 2.06) {
    const dim = smooth(1.3, 1.85, t);
    hush(F, t, PUP, [0.06, 0.14, 0.42], dim * 0.9, cam);
    const [bx, by, r] = ROLLED, u = ramp(0.35, 1.25, t), roll = 1 - (1 - u) ** 2;
    const x = mix(930, bx, roll) + (t > 1.25 ? 9 * Math.sin(Math.PI * ramp(1.25, 1.45, t)) : 0), y = by - 14 * Math.abs(Math.sin(u * 9.4)) * (1 - u);
    F.cels((P) => {
      if (t > 1.25) { ripple(P, bx - r, by + r, t - 1.25, 110); ripple(P, PUP[0], PUP[1] + 50, t - 1.45, 220); }
      if (u > 0 && u < 1) P.line([[x + 130, y + 14], [x + 40, y + 8]], [0, r * 0.9], [0.1, 0.45, 0.9], { add: 1, soft: 10, a1: 1 - u, wob: 0 });
      onGlass(P, x, y, r, x / r);
      for (let i = 0; i < 22 && dim > 0; i++) {
        const a = (i / 22) * 6.2832, rr = 100 + 34 * Math.sin(i * 2.7), bx0 = PUP[0] + rr * 1.25 * Math.cos(a), by0 = PUP[1] + 28 + rr * 0.55 * Math.sin(a);
        if (by0 > PUP[1] + 60 && Math.abs(bx0 - PUP[0]) < 70) continue;
        const h = (40 + 90 * ((i * 0.618) % 1)) * dim * (0.75 + 0.25 * Math.sin(t * 17 + i * 3)), sw = 9 * Math.sin(t * 11 + i);
        const q = [[bx0, by0], [bx0 + sw, by0 - h * 0.5], [bx0 - sw * 0.6, by0 - h]];
        P.line(q, [22, 14, 0], [0.02, 0.18, 0.7], { add: 1, soft: 14, wob: 2 });
        P.line(q, [11, 7, 0], "#1f7cff", { wob: 3 });
        P.line(q, [4, 2.5, 0], [0.9, 1.9, 2.3], { wob: 2 });
      }
      if (dim > 0) pieces(P, [[PUP[0] - 190 + 60 * dim, PUP[1] - 90, 15 * dim, 0.5], [PUP[0] + 200 - 70 * dim, PUP[1] - 130, 19 * dim, -0.4], [PUP[0] + 150, PUP[1] - 10, 10 * dim, 0.9]], t, 2);
    }, cam);
    const g = smooth(1.72, 2.08, t);
    // the change: a figure of light stands up out of the pup and grows to the hero's full size
    if (t > 1.72) F.cels((P) => {
      P.fill(oval(640, 390 - 30 * g, 60 + 420 * g, 70 + 360 * g), { col: [0.1, 0.45, 1.2], add: 1, soft: 110, a1: 0.6, wob: 0 });
      P.with((x, y) => [mix(640 + (x - 640) * 0.12, 640 + (x - HERO.x) * HERO.zoom, g), mix(410 + (y - 520) * 0.12, 360 + (y - HERO.y) * HERO.zoom, g), mix(0.12, HERO.zoom, g)], () => held(flat(P, [0.75 + 0.3 * g, 1.1, 1.35]), { t, ball: false }));
    });
    return { ...LOOK1, vig: 0.3 * dim, bloom: 0.25 * k + 0.45 * dim, bars: 0.075 * smooth(0.5, 1.1, t), flash: 0.85 * smooth(1.98, 2.06, t), flashC: [0.8, 0.92, 1] };
  }
  const a = t - 2.06;
  night(F, t, 430);
  fire(F, t, 640, 350, 1.02 + 0.05 * a, 0.7 + 0.3 * smooth(0.1, 0.5, a));
  F.cels((P) => pieces(P, BEHIND.map(([x, y, s, r]) => [x, y, s * smooth(0.05, 0.4, a), r]), t, 1, { a1: 0.9, lit: 0.85 }));
  F.cels((P) => held(P, { t, open: a < 0.3 ? 0 : smooth(0.3, 0.42, a), burn: 0.55 * smooth(0.34, 0.6, a), yaw: -0.22, pitch: 0.06 * (1 - smooth(0.15, 0.45, a)), ball: false }), { ...HERO, zoom: HERO.zoom * (1 + 0.05 * a + 0.12 * Math.exp(-a * 9)) });
  return { ...LOOK1, vig: 0.4, bloom: 0.55, bars: 0.075, flash: 0.85 * (1 - smooth(0, 0.18, a)), flashC: [0.8, 0.92, 1], zoomBlur: 0.09 * Math.exp(-a * 9) };
}
const LOOK1 = { knee: 1.02, grain: 0.022, fringe: 0.002, sat: 1.04 };
