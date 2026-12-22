// The bad copy: the colossus rebuilt out of padding boxes and static, see-through, hollow-eyed, never moving except to flicker.
import { hash } from "./seal-head.js";
import { SILHOUETTE } from "./tide-colossus-body.js";

const C = 25;
const inside = (x, y, q) => q.reduce((n, a, i) => { const b = q[(i + 1) % q.length]; return (a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]) ? !n : n; }, false);
const CELLS = [];
for (let y = 0; y < 740; y += C) for (let x = 0; x < 1100; x += C) if (SILHOUETTE.some((q) => inside(x + C / 2, y + C / 2, q))) CELLS.push([x, y]);

// (x, y, s) as figure(): (x, y) is the waterline; erase 0..1 takes it away from the left (from the right with from: 1)
export function ghost(P, o = {}) {
  const { x = 640, y = 712, s = 1, t = 0, erase = 0, alpha = 1, from = -1, col = "#d27cff" } = o, T = Math.floor(t * 8);
  P.with((px, py) => [x + (px - 560) * s, y + (py - 712) * s, s], () => {
    const box = (bx, by, w, h) => [[bx, by, 1], [bx + w, by, 1], [bx + w, by + h, 1], [bx, by + h, 1]];
    CELLS.forEach(([cx, cy], i) => {
      const u = from < 0 ? cx / 1100 : 1 - cx / 1100, left = 0.8 * u + 0.2 * hash(i) - erase * 1.15;
      if (erase > 0 && left < -0.08) return;
      const hot = erase > 0 && left < 0.05, d = hot ? (0.05 - left) * 260 : 0, X = cx + (hash(i + T) > 0.94 ? 8 : 0) - from * d, Y = cy - d * hash(i + 7) * 0.8;
      const q = box(X + 2, Y + 2, C - 4, C - 4), a = alpha * (hot ? 0.9 : 0.16 + 0.16 * hash(i + 3));
      P.fill(q, { col: hot ? [2.4, 2.2, 2.6] : col, a1: a, ink: hot ? "#ffffff" : col, inkW: 2 * Math.sqrt(s), inkA: 0.75 * alpha, wob: 0 });
      // padding: the empty-slot slash; static: torn scan lines that jump on eights
      if (i % 3 === 0) P.line([[X + 7, Y + C - 7], [X + C - 7, Y + 7]], [2.4, 2.4], "#f0d8ff", { a1: 0.6 * alpha, wob: 0 });
      if (hash(i * 7 + T) > 0.78) for (let k = 0; k < 3; k++) { const yy = Y + 5 + 20 * hash(i + k + T * 3), x0 = X + 20 * hash(i * 3 + k + T) - 6; P.line([[x0, yy], [x0 + 8 + 30 * hash(k + i + T), yy]], [2.6, 2.6], k ? "#f6eaff" : "#35104a", { a1: 0.85 * alpha, wob: 0 }); }
    });
    if (erase < 0.5) for (const ex of [758, 816]) { P.fill(box(ex, 154, 26, 18), { col: "#10031a", a1: 0.85 * alpha, ink: "#f0d8ff", inkW: 2.4 * Math.sqrt(s), wob: 0 }); }
  });
}
