// The bad copy: the colossus traced part by part and turned to face it, see-through, stuffed with padding boxes and static,
// hollow-eyed, never moving except to flicker.
import { hash } from "./seal-head.js";
import { PARTS, headPoint } from "./tide-colossus-body.js";
import { BROW, NOSE, PAD } from "./tide-colossus.js";

const LINE = "#f0d8ff", FILL = "#b450ff";
// the real face, traced: each outline [points, depth], and its mirror
const EYE = [[540.5, 175.5], [563, 181], [585, 191], [602, 206], [610, 214], [592, 212.5], [573, 206], [556, 194]];
const both = (q) => [q, q.map(([x, y]) => [1280 - x, y])];
const FACE = [...both(EYE).map((q) => [q, 16]), ...both(BROW).map((q) => [q, 20]), ...both(PAD).map((q) => [q, 28]), [NOSE, 40]];
const inside = (x, y, q) => q.reduce((n, a, i) => { const b = q[(i + 1) % q.length]; return (a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]) ? !n : n; }, false);
// the parts that carry padding: each cell is clipped to its part, so the edge of the animal stays its own curve
const STUFFED = [PARTS.body, PARTS.head, PARTS.near];
const C = 34, CELLS = [];
for (let y = 0; y < 760; y += C) for (let x = 0; x < 1100; x += C) {
  const q = STUFFED.find((p) => [[0.5, 0.5], [0.1, 0.1], [0.9, 0.9], [0.9, 0.1], [0.1, 0.9]].some(([u, v]) => inside(x + u * C, y + v * C, p)));
  // a cell wholly inside needs no clip, and a clip costs the whole outline every time
  if (q) CELLS.push([x, y, [[0, 0], [1, 0], [0, 1], [1, 1]].every(([u, v]) => inside(x + u * C, y + v * C, q)) ? null : q]);
}

// (x, y, s) as figure(), mirrored about its x; erase 0..1 takes it apart from the left of the screen
export function ghost(P, o = {}) {
  const { x = 640, y = 712, s = 1, t = 0, erase = 0, alpha = 1 } = o, T = Math.floor(t * 8), A = Math.min(1, alpha);
  const gone = (px) => erase > 0 && 0.8 * (1 - px / 1100) - erase * 1.15 < -0.04;
  P.with((px, py) => [x - (px - 560) * s, y + (py - 712) * s, s], () => {
    const k = Math.sqrt(s), fill = (q, o) => P.fill(q, { wob: 0, step: 8, ...o });
    const edge = (q, w, o = {}) => {
      // drawn in runs, so it can come apart and jump
      const c = [...q, q[0]];
      for (let i = 0; i < c.length - 1; i += 2) {
        const run = c.slice(i, i + 3);
        if (gone(run[0][0])) continue;
        const j = hash(i + T * 5) > 0.9 ? 12 : 0;
        P.line(run.map(([a, b]) => [a + j, b, 1]), [w * k, w * k], LINE, { a1: A, wob: 0, ...o });
      }
    };
    if (erase < 0.3) {
      for (const q of [...PARTS.blades, ...PARTS.horns]) fill(q, { col: FILL, a1: 0.3 * A, cut: PARTS.body });
      for (const q of [PARTS.body, PARTS.fluke]) fill(q, { col: "#3a1170", a1: 0.34 * A });
    }
    CELLS.forEach(([cx, cy, clip], i) => {
      const left = 0.8 * (1 - cx / 1100) + 0.2 * hash(i) - erase * 1.15;
      if (erase > 0 && left < -0.08) return;
      const hot = erase > 0 && left < 0.05, d = hot ? (0.05 - left) * 280 : 0, X = cx + (hash(i + T) > 0.94 ? 12 : 0) - d, Y = cy - d * hash(i + 7) * 0.8;
      // each block is padded out: a lit top and a shaded side behind its face
      if (!hot && i % 2 === 0) {
        const d3 = 8 + 10 * hash(i + 11), L3 = X + 3, T3 = Y + 3, R3 = X + C - 3, B3 = Y + C - 3;
        P.fill([[L3, T3, 1], [L3 + d3, T3 - d3, 1], [R3 + d3, T3 - d3, 1], [R3, T3, 1]], { col: "#e0b8ff", a1: 0.26 * A, ink: "#e8ccff", inkW: 1.4 * k, inkA: 0.6 * A, wob: 0, step: 40, ...(clip && { clip }) });
        P.fill([[R3, T3, 1], [R3 + d3, T3 - d3, 1], [R3 + d3, B3 - d3, 1], [R3, B3, 1]], { col: "#2a0850", a1: 0.6 * A, wob: 0, step: 40, ...(clip && { clip }) });
      }
      P.fill([[X + 3, Y + 3, 1], [X + C - 3, Y + 3, 1], [X + C - 3, Y + C - 3, 1], [X + 3, Y + C - 3, 1]], { col: hot ? [2.4, 2.2, 2.6] : FILL, a1: A * (hot ? 0.9 : 0.12 + 0.24 * hash(i + 3)), ink: "#d9a0ff", inkW: 1.8 * k, inkA: 0.6 * A, wob: 0, step: 40, ...(!hot && clip && { clip }) });
      if (i % 3 === 0 && !hot) P.line([[X + 9, Y + C - 9], [X + C - 9, Y + 9]], [3, 3], LINE, { a1: 0.55 * A, wob: 0 });
      if (hash(i * 7 + T) > 0.82) for (let j = 0; j < 3; j++) { const yy = Y + 6 + 30 * hash(i + j + T * 3), x0 = X + 30 * hash(i * 3 + j + T) - 8; P.line([[x0, yy], [x0 + 12 + 46 * hash(j + i + T), yy]], [3.4, 3.4], j ? "#f6eaff" : "#35104a", { a1: 0.85 * A, wob: 0 }); }
    });
    // static tears: whole rows knocked sideways, outline and all
    for (let i = 0; i < 6; i++) { const yy = 120 + 560 * hash(i + T * 11), x0 = 140 + 640 * hash(i * 5 + T), L = 160 + 260 * hash(i + T), h3 = 4 + 10 * hash(i * 3); if (!gone(x0)) { P.fill([[x0, yy, 1], [x0 + L, yy, 1], [x0 + L, yy + h3, 1], [x0, yy + h3, 1]], { col: "#12021f", a1: 0.8 * A, wob: 0 }); P.line([[x0 + 30, yy, 1], [x0 + L + 46, yy, 1]], [4 * k, 4 * k], i % 2 ? "#f6eaff" : "#8fd8ff", { a1: A, wob: 0 }); } }
    // the outline: the same animal, part by part
    for (const q of PARTS.blades) edge(q, 9, { cut: PARTS.body });
    for (const q of PARTS.horns) edge(q, 8, { cut: PARTS.head });
    edge(PARTS.body, 11, { cut: PARTS.head });
    edge(PARTS.fluke, 9, { cut: PARTS.body });
    edge(PARTS.far, 7, { cut: PARTS.body });
    edge(PARTS.head, 11);
    edge(PARTS.near, 10);
    if (erase < 0.45) {
      // its face is the real one's outlines, in runs that jump out of register
      FACE.forEach(([pts, z], i) => {
        const q = pts.map(([px, py]) => [...headPoint(px, py, z), 1]), j = hash(i * 3 + T) > 0.6 ? (hash(i + T) - 0.5) * 22 : 0;
        if (i < 2) P.fill(q.map(([px, py]) => [px, py, 1]), { col: "#0c0216", a1: A, wob: 0 });
        const loop = [...q, q[0]];
        for (let n = 0; n < loop.length - 1; n += 2) P.line(loop.slice(n, n + 3).map(([px, py]) => [px + (n % 4 ? j : 0), py, 1]), [6 * k, 6 * k], LINE, { a1: A, wob: 0 });
      });
      const at = (pts) => pts.map(([a, b]) => [...headPoint(a, b, 30), 1]);
      P.line(at([[564, 283], [585, 296], [612, 298], [640, 291], [666, 298], [695, 296], [716, 283]]), Array(7).fill(7 * k), LINE, { a1: A, wob: 0 });
      // dead pixels for pupils, static torn across the eyes
      for (let i = 0; i < 16; i++) { const [px, py] = headPoint(530 + 220 * hash(i + T * 7), 150 + 170 * hash(i * 3 + T), 40), L = 10 + 34 * hash(i + T); P.line([[px, py, 1], [px + L, py, 1]], [4, 4], i % 3 ? "#f6eaff" : "#35104a", { a1: 0.9 * A, wob: 0 }); }
      for (const ex of [578, 702]) { const [px, py] = headPoint(ex, 196, 24); P.fill([[px - 7, py - 7, 1], [px + 7, py - 7, 1], [px + 7, py + 7, 1], [px - 7, py + 7, 1]], { col: [2, 1.4, 2.4], a1: A, wob: 0 }); }
    }
  });
}
