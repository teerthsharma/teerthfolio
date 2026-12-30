// Shot 8, the biggest hit: coil, one stroke, and the water comes round as a dragon of fire that fills the frame. Light: the fire.
import { burst, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { bust, head, held } from "./earring-seal.js";
import { dragon, FIRE, night, placed, POST, ribbon, snow, tinted } from "./earring-seal-kit.js";

export const HIT = 0.35; // the frame of contact, seconds into the shot
const ring = (from, sweep, n = 26) => Array.from({ length: n }, (_, i) => { const a = from + (sweep * i) / (n - 1), r = 1 + 0.05 * Math.sin((i / n) * 9); return [640 + 500 * r * Math.cos(a), 350 + 262 * r * Math.sin(a)]; });

function him(P, t, { fire = 0, x = 640, y = 420, s = 0.86, ang = 0, hilt }) {
  placed(P, { x, y, s, ang }, (D) => {
    const N = fire ? tinted(D, "#ff6a18", 0.16 * fire) : D;
    bust(N, {}); head(N, { t, open: fire ? 0.62 : 0.36, yaw: 0.14, pitch: fire ? -0.04 : 0.07, wind: 1.6, swing: 0.14 * Math.sin(t * 7), rim: fire ? "#ffb648" : undefined });
    held(N, { hilt, glint: 0.7 });
  });
}

export function shot8(F, t) {
  const a = t - HIT;
  if (a < 0) { // the coil: low, tight, the water wound on the blade
    const u = inCubic(ramp(0, HIT, t));
    night(F, t, [712, 196, 318]);
    F.cels((P) => {
      ribbon(P, [[1180, 660], [820, 610], [380, 640], [150, 470], [260, 300], [430, 360]], 74, t * 2, {});
      him(P, t, { x: 690 + 40 * u, y: 446 + 30 * u, ang: 0.1 * u, hilt: { x: 390, y: 600, ang: -1.05 - 0.3 * u } });
    }, { x: 640, y: 360, zoom: 1.04 + 0.08 * u });
    snow(F, t, { n: 50, near: 4, seed: 2 });
    return { ...POST, vig: 0.55, zoomBlur: 0.04 * u };
  }
  const round = outCubic(ramp(0.04, 0.5, a)), turn = 0.5 * a, pull = outBack(ramp(0, 0.45, a));
  night(F, t, [640, 330, 300]);
  F.cels((P) => { P.fill([[-80, -80], [1360, -80], [1360, 800], [-80, 800]], { col: "#200508", a1: 0.62 }); P.fill(oval(640, 340, 640, 400), { col: [0.75, 0.2, 0.02], add: 1, soft: 320, wob: 0 }); });
  F.sky("SPEED", { t, a: "#ffb040", aa: 0.65 * (1 - 0.6 * smooth(0.2, 1.2, a)), b: [640, 350, 0.55, 0], k: 1, blend: "over" });
  const cam = { x: 640, y: 360, zoom: mix(1.3, 1.0, pull) + 0.035 * smooth(0.5, 1.55, a) };
  const from = 2.2 + turn, sweep = 5.7 * round, pts = ring(from, Math.max(0.4, sweep));
  F.cels((P) => {
    ribbon(P, pts, 96, t * 1.5, { pal: FIRE, claw: 1.9, side: -1 });
    him(P, t, { fire: 1, y: 434, s: 0.8, ang: -0.06, hilt: { x: 560, y: 610, ang: mix(-1.3, 0.92, outCubic(ramp(0, 0.14, a))) } });
    const [hx, hy] = pts[pts.length - 1], [qx, qy] = pts[pts.length - 3];
    dragon(P, hx, hy, Math.atan2(hy - qy, hx - qx), 1.3, t);
    if (a < 0.16) { const k = outCubic(a / 0.1); P.line([[-80, 640], [360, mix(640, 560, k)], [820, mix(640, 250, k)], [1360, mix(640, -40, k)]], [0, 90 * (1 - a / 0.16), 120 * (1 - a / 0.16), 0], [2.6, 2.0, 1.2], { wob: 0 }); }
    burst(P, a - 0.02, 640, 350, 46, 900, FIRE.foam, 12);
  }, cam);
  F.sky("EMBERS", { t, a: "#ff8a24", k: smooth(0, 0.3, a), blend: "add" });
  return { ...POST, bloom: 0.62, knee: 0.96, vig: 0.4, sat: 1.12, flash: 0.5 * Math.max(0, 1 - a * 7), flashC: [1, 0.93, 0.76], zoomBlur: 0.12 * Math.exp(-a * 12) };
}
