// The water rises: in the dark of the window the hollows he cannot see light one at a time, brim over and go out; the last holds longest.
import { burst, outBack, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { BLUES, corners, field, HOLLOWS, LOOK, loop, ORDER, pane, piece, ring } from "./striker-seal-kit.js";

const LIT = [0.18, 0.5, 0.82, 1.14, 1.46], HOLD = [0.42, 0.5, 0.56, 0.64, 0.9]; // when each lights, how long until it goes out

function hollow(P, t, n) {
  const i = ORDER[n], [x, y, r] = HOLLOWS[i], a = t - LIT[n];
  if (a < 0) return;
  const fill = smooth(0, 0.3, a), out = smooth(HOLD[n], HOLD[n] + 0.2, a), k = 1 - 0.82 * out, col = BLUES[i], brim = a - 0.3;
  P.fill(oval(x, y, r * 2, r * 1.7), { col, add: 1, a1: 0.2 * fill * k, soft: r * 1.1, wob: 0 });
  P.fill(ring(i, 1.0), { col, a1: 0.22 * fill * k, wob: 0 });
  P.fill(ring(i, mix(0.18, 0.96, fill)), { col, col2: "#0a2f96", grad: [x, y - r * fill, x, y + r * fill], hard: 0.35, a1: 0.9 * k, wob: 3 });
  for (const j of [0.72, 0.44]) loop(P, ring(i, mix(0.2, j, fill)), 3, "#eafaff", { a1: 0.55 * k });
  loop(P, ring(i, 1), 6 + 5 * Math.max(0, 1 - Math.abs(brim) * 6), col, { a1: 0.35 + 0.65 * k });
  if (brim > 0 && brim < HOLD[n]) for (let j = 0; j < 9; j++) {
    const q = ring(i, 1, 36)[(j * 4 + i) % 36], dx = q[0] - x, dy = q[1] - y, d = Math.hypot(dx, dy), u = (brim * 2.2 + j * 0.37) % 1;
    const at = (m) => [q[0] + (dx / d) * m, q[1] + (dy / d) * m + m * m * 0.004];
    P.line([at(u * 46), at(u * 46 + 14), at(u * 46 + 30)], [0, 8 * (1 - u), 0], col, { a1: k, wob: 0 });
  }
  loop(P, ring(i, 1 + 0.5 * ramp(0, 0.35, brim)), 4, col, { a1: (brim > 0 ? 1 - ramp(0, 0.35, brim) : 0) * 0.9 });
  burst(P, brim, x, y - r * 0.5, 10, 240, col, i * 7);
}

export function shot5(F, t) {
  const u = smooth(1.2, 2.5, t), cam = { x: mix(640, HOLLOWS[4][0], u * 0.6), y: mix(296, HOLLOWS[4][1] + 6, u * 0.5), zoom: 0.98 + 0.02 * t + 0.09 * u };
  field(F, t, { mode: 1, k: 0.5 }, cam);
  F.cels((P) => { pane(P, corners(), { fill: 0, glow: 0.8 + 0.4 * u }); for (let n = 0; n < 5; n++) hollow(P, t, n); }, cam);
  F.cels((P) => {
    for (let n = 0; n < 5; n++) {
      const a = t - LIT[n] - 0.22, x = 460 + 90 * n;
      if (a < 0) { piece(P, x, 108, 20, 0.9 + t * 1.6 + n, { a1: 0.28, lit: 0.6 }); continue; }
      const v = outBack(ramp(0, 0.24, a));
      piece(P, x, 108, 20 + 14 * (1 - v), (1 - v) * 1.6, { col: a > 0.24 && a < 0.36 ? [2, 2.3, 2.4] : undefined, tabs: [1, -1, -1, 1] });
    }
  });
  return { ...LOOK, bloom: 0.65, flash: 0.5 * Math.max(0, 1 - Math.abs(t - 2.34) * 9), flashC: [0.55, 0.8, 1] };
}
