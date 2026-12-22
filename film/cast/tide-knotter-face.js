// The Knotter's face, and the partner's: the island pup grown up. Cream and pale blue, round cheeks, big dark eyes, blush, in the
// same hard two-tone cel as the coat. Head coordinates as in seal-head.js (centre x = 640); z is read by turn().
import { both, CX, flip } from "./seal-head.js";

const INK = "#2b1830";
export const FUR = { base: "#ece3d8", shade: "#aab4e0", crown: "#a9c4ee", muzzle: "#f6dcb6", blush: "#ff85a2", lit: "#fffdf6" };
// the pup's own outline: a squat dome, far wider at the cheeks than at the crown. The partner's cheeks end in two tufts of fur
const HEADLINE = both([[640, 134], [586, 139], [538, 158], [502, 190], [476, 230], [456, 272], [440, 314], [446, 354], [474, 384], [528, 402], [590, 410], [640, 412]]);
const TUFTED = both([[640, 134], [590, 139], [543, 160], [508, 194], [486, 234], [470, 274], [454, 308], [424, 336, 1], [454, 344], [434, 370, 1], [476, 372], [510, 394], [574, 409], [640, 416]]);
// the underside turned from the light: one drawn curve, not the noisy band the shade option gives at this size
const CHIN = [[826, 226], [862, 300], [858, 368], [812, 408], [720, 424], [640, 428], [560, 424], [486, 402], [432, 346], [478, 372], [544, 388], [640, 392], [728, 386], [792, 362], [820, 316]];
const oval = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);

// yi, yo: brow height at the inner and outer end; mouth; open: how far the lids are up; tilt: the lid's slant toward the nose
const EXPR = {
  calm: { yi: 184, yo: 188, mouth: "smile", open: 1, tilt: 0, glow: 0 },
  call: { yi: 170, yo: 184, mouth: "open", open: 1, tilt: 0, glow: 0 },
  power: { yi: 200, yo: 176, mouth: "firm", open: 0.82, tilt: 0.34, glow: 1 },
  shout: { yi: 206, yo: 174, mouth: "shout", open: 0.8, tilt: 0.36, glow: 0 },
  grit: { yi: 202, yo: 180, mouth: "grit", open: 0.84, tilt: 0.28, glow: 0, wet: true },
};

function eye(P, x, s, o, pal, lash) {
  const { e, open, t, look, glow } = o, rx = 34, ry = 39, y = 244, [lx, ly] = look;
  if (open < 0.16) {
    P.line([[x - rx, y + 2], [x, y + 20], [x + rx, y + 2]], [3, 9, 3], INK, { z: 14 });
    if (lash) for (const d of [-1, 0]) P.line([[x + s * (rx - 6 + d * 12), y + 9 - d * 5], [x + s * (rx + 8 + d * 10), y + 20 - d * 4]], [5, 0], INK, { z: 14 });
    return;
  }
  // the upper lid cuts the oval, lower toward the nose when it means it
  const lid = (u) => y - ry + (1 - open) * 2 * ry + e.tilt * -s * (u - x) * 0.8;
  const cut = (q) => q.map(([u, v]) => [u, Math.max(v, lid(u))]);
  const ball = cut(oval(x, y, rx, ry, 24));
  P.fill(ball, { z: 14, col: "#171028", ink: INK, inkW: 4 });
  const on = { z: 14, clip: ball, wob: 0 };
  P.fill(oval(x + lx, y + 18 + ly, rx * 0.86, ry * 0.62), { ...on, col: pal.eye });
  P.fill(oval(x + lx, y + 3 + ly, rx * 0.82, ry * 0.6), { ...on, col: "#171028" });
  if (glow > 0) {
    const g = Math.min(1.6, glow);
    P.fill(ball, { z: 14, col: pal.eye, a1: 0.55 * Math.min(1, g), wob: 0 });
    P.fill(oval(x + lx, y + 14 + ly, rx * 0.7, ry * 0.45), { ...on, col: pal.eyeHot.map((v) => v * (0.6 + 0.5 * g)), soft: 5 });
    P.fill(oval(x, y, rx * 2.1, ry * 1.6), { z: 14, col: pal.eyeHot.map((v) => v * 0.2 * g), add: 1, soft: 48, wob: 0 });
  }
  // two tiny linked rings caught low in the eye
  for (const [dx, col] of [[-4, [1.3, 2.3, 2.4]], [4, [2.4, 1.2, 1.8]]]) P.line(oval(x + lx + dx, y + 19 + ly, 6.4, 5.6, 12).concat([[x + lx + dx + 6.4, y + 19 + ly]]), [2, 2], col, { z: 14, wob: 0, a1: 0.9 });
  P.fill(oval(x - 11 + lx, y - 13 + ly, 12.5, 14), { ...on, col: [1.9, 1.9, 1.9] });
  P.fill(oval(x + 13 + lx, y + 9 + ly + (e.wet ? 1.5 * Math.sin(t * 21) : 0), 6), { ...on, col: [1.7, 1.8, 1.9] });
  if (e.wet) P.fill(oval(x + lx, y + 33, rx * 0.66, 6), { ...on, col: "#dff6ff", a1: 0.85 });
  const top = Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI, u = x + rx * Math.cos(a); return [u, Math.max(y + ry * Math.sin(a), lid(u))]; });
  P.line(top, [4, 10, 11, 10, 4], INK, { z: 14 });
  if (lash) for (const d of [0, 1]) { const b = top[s < 0 ? d + 1 : 7 - d]; P.line([b, [b[0] + s * (20 - d * 3), b[1] - 4 - d * 9]], [8, 0], INK, { z: 14 }); }
  if (e.wet) { const u = (t * 0.9 + (s > 0 ? 0.4 : 0)) % 1; P.fill([[x + s * 30, y + 28 + 24 * u, 1], [x + s * 39, y + 42 + 24 * u], [x + s * 30, y + 49 + 24 * u], [x + s * 22, y + 42 + 24 * u]], { z: 16, col: "#c8f2ff", ink: "#4a7ab8", inkW: 2.4 }); }
}

function mouth(P, kind, t) {
  const z = 30;
  if (kind === "open") {
    const q = [[608, 341, 1], [640, 346], [672, 341, 1], [665, 370], [640, 384], [615, 370]];
    P.fill(q, { z, col: "#5a1634", ink: INK, inkW: 4 });
    P.fill([[618, 374], [630, 362], [640, 368], [650, 362], [662, 374], [640, 390]], { z, clip: q, col: "#ff7d92" });
  } else if (kind === "shout") {
    const q = [[600, 366, 1], [612, 343], [640, 338], [668, 343], [680, 366, 1], [670, 386], [640, 391], [610, 386]];
    P.fill(q, { z, col: "#5a1634", ink: INK, inkW: 4.5 });
    P.fill([[590, 330, 1], [690, 330, 1], [690, 353], [640, 351], [590, 353]], { z, clip: q, col: "#fdfaf4" });
    P.fill([[590, 379], [640, 377], [690, 379], [690, 400, 1], [590, 400, 1]], { z, clip: q, col: "#fdfaf4" });
  } else if (kind === "grit") {
    const j = 1.6 * Math.sin(t * 33), q = [[601, 342, 1], [640, 348], [679, 342, 1], [670, 368 + j], [640, 372 + j], [610, 368 + j]];
    P.fill(q, { z, col: "#fdfaf4", ink: INK, inkW: 4.5 });
    P.line([[603, 355 + j * 0.5], [640, 360 + j * 0.5], [677, 355 + j * 0.5]], [2.5, 3, 2.5], INK, { z, clip: q });
    for (const x of [620, 640, 660]) P.line([[x, 340], [x, 374]], [2.2, 2.2], INK, { z, clip: q });
  } else if (kind === "firm") P.line([[618, 353], [640, 347], [662, 353]], [2, 6, 2], INK, { z });
}

export function face(P, o) {
  const { t = 0, pal, expr = "calm", rim, shut = 0, look = [0, 0], lash } = o, e = EXPR[expr];
  const open = e.open * (1 - shut), glow = o.glow ?? e.glow, headline = lash ? TUFTED : HEADLINE;
  P.fill(headline, { col: FUR.base, ink: INK, inkW: 6, inkV: 0.5, rim, rimW: 9, rimDir: [0.95, -0.15] });
  const on = { clip: headline };
  P.fill(CHIN, { ...on, col: FUR.shade });
  // the pup's blue crown: one soft cel crescent along the top of the skull
  P.fill([[506, 212], [530, 169], [578, 141], [640, 130], [702, 139], [750, 169], [774, 212], [736, 182], [694, 163], [640, 156], [586, 163], [544, 182]], { ...on, col: FUR.crown });
  for (const m of [(q) => q, flip]) {
    P.fill(m(oval(lash ? 528 : 522, lash ? 312 : 318, lash ? 25 : 32, lash ? 15 : 19)), { ...on, z: 8, col: FUR.blush });
    for (const d of [-12, 1, 14]) P.line(m([[524 + d + 5, 311], [524 + d - 4, 326]]), [0, 3.4, 0], "#d8486e", { z: 8 });
  }
  eye(P, 574, -1, { e, open, t, look, glow }, pal, lash);
  eye(P, 706, 1, { e, open, t, look, glow }, pal, lash);
  // muzzle: two soft pads, the black nose, whiskers
  for (const m of [(q) => q, flip]) {
    P.fill(m(oval(617, 322, 31, 24)), { z: 28, col: FUR.muzzle, ink: INK, inkW: 3, inkV: 0.4 });
    for (const [x, y] of [[603, 318], [613, 327], [601, 331]]) P.fill(m(oval(x, y, 2.8, 2.8, 6)), { z: 28, col: "#8a5a48", wob: 0 });
    for (let i = 0; i < 3; i++) { const w = 2 * Math.sin(t * 3 + i * 1.4); P.line(m([[598, 316 + i * 8], [555, 310 + i * 14 + w], [508, 314 + i * 19 + w * 2]]), [2.6, 1.8, 0], INK, { z: 34, a1: 0.8 }); }
  }
  P.fill(both([[640, 289], [625, 291], [622, 300], [632, 309], [640, 312]]), { z: 40, col: "#1c1222", ink: INK, inkW: 2.4 });
  P.fill(oval(633, 296, 5, 3.5, 8), { z: 40, col: "#c6c8e0", wob: 0 });
  if (e.mouth === "smile") for (const m of [(q) => q, flip]) P.line(m([[640, 312], [640, 332], [626, 343], [610, 337]]), [3, 5, 5, 0], INK, { z: 32 });
  else P.line([[640, 312], [640, 340]], [3, 4], INK, { z: 32 });
  mouth(P, e.mouth, t);
}

// drawn over the hair, so the face can still be read under a fringe
export function brows(P, pal, expr = "calm") {
  const e = EXPR[expr];
  for (const m of [(q) => q, flip]) {
    // thin high arches for the partner, so the two faces differ with the hair off
    if (pal.lock) {
      const q = m([[CX - 34, e.yi - 12], [CX - 64, (e.yi + e.yo) / 2 - 26], [CX - 98, e.yo - 4]]);
      P.line(q, [7, 9, 1], INK, { z: 18 }); P.line(q.map(([x, y]) => [x, y - 1]), [3, 4, 0], pal.hair.base, { z: 18 });
      continue;
    }
    const mid = (e.yi + e.yo) / 2 - (e.tilt ? 2 : 10);
    P.line(m([[CX - 30, e.yi], [CX - 62, mid], [CX - 100, e.yo]]), [13, 13, 3], INK, { z: 18 });
    P.line(m([[CX - 33, e.yi - 1], [CX - 62, mid - 1], [CX - 96, e.yo - 1]]), [6, 7, 1], pal.hair.base, { z: 18 });
  }
}
