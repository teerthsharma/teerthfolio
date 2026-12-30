// The field from above at night: a relief of hills and hollows with water standing in them; a black window drops over the middle.
import { inCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { field, LOOK, loop, pane, project, WINDOW } from "./striker-seal-kit.js";

export const DROP = 0.95; // s into the shot: the window lands

export function shot2(F, t) {
  const u = t / 1.7, view = { gx: 640, gy: mix(290, 340, u), s: mix(0.8, 0.95, u), persp: 0.00075, lift: 120 };
  field(F, t, view);
  const d = inCubic(ramp(DROP - 0.28, DROP, t));
  if (t > DROP - 0.28) F.cels((P) => {
    const [x0, y0, x1, y1] = WINDOW, four = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const flat = four.map(([x, y]) => project(x, y, 0.55, view));
    P.fill(flat.map(([x, y]) => [x + 40 * (1 - d), y + 56, 1]), { col: "#01020c", a1: 0.7 * d, soft: 40 - 30 * d, wob: 0 });
    const q = flat.map(([x, y]) => [640 + (x - 640) * (1.9 - 0.9 * d), 360 + (y - 360) * (1.9 - 0.9 * d) - 520 * (1 - d)]);
    if (d < 1) for (let i = 3; i > 0; i--) loop(P, q.map(([x, y]) => [x, y - 90 * i * (1 - d)]), 5, "#2a86ff", { a1: 0.5 - i * 0.12 });
    pane(P, q, { fill: 0.97 });
    const u2 = (t - DROP) / 0.6, c = project(640, 325, 0.55, view);
    if (u2 > 0 && u2 < 1) for (const k of [0.3, 0.16]) loop(P, q.map(([x, y]) => [c[0] + (x - c[0]) * (1 + k * u2), c[1] + (y - c[1]) * (1 + k * u2), 1]), 7 * (1 - u2), [0.5, 1.4, 2.2], { a1: 1 - u2 });
  });
  return { ...LOOK, flash: 0.4 * (1 - smooth(0, 0.14, t)), zoomBlur: 0.07 * Math.exp(-Math.max(0, t - DROP) * 12) * (t > DROP ? 1 : 0) };
}
