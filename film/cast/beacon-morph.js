// The drawings between the pup and the hero, one continuous in-between: the same head and flippers all the way, a hat and cape
// that grow from nubs, and inked lines inside so each step reads as a drawing and not a sticker.
import { mix, mixc } from "../painter.js";
import { GINGER, HIDE, NAVY, YEL, ring } from "./beacon-head.js";

const LINE = "#b06a04";
// u 0 covers the pup standing at `pup`, u 1 is the hero standing with his soles at (x, y), h high
export function morph(P, { pup, x, y, h, u, col, rim, rimW = 7, solid = false }) {
  const k = h / 1278, H = (X, Y) => [x + (X - 640) * k, y + (Y - 1218) * k];
  const P0 = (dx, dy) => [pup[0] + dx, pup[1] + dy];
  const at = (a, b) => { const p = P0(...a), q = H(...b); return [mix(p[0], q[0], u), mix(p[1], q[1], u)]; };
  const sharp = (p) => [...p, 1], size = (a, b) => mix(a, b * k, u);
  const head = at([0, -10], [640, 225]), hr = [size(27, 180), size(24, 172)];
  const body = [at([-20, 0], [330, 430]), at([-31, 16], [330, 760]), at([-24, 34], [430, 1110]), at([0, 38], [640, 1140]), at([24, 34], [850, 1110]), at([31, 16], [950, 760]), at([20, 0], [950, 430]), at([0, -4], [640, 400])];
  const arm = [at([-20, 4], [330, 500]), at([-34, 10], [60, 690]), at([-44, 24], [300, 860]), at([-34, 30], [470, 890]), at([-25, 22], [360, 760]), at([-22, 14], [420, 620])];
  const foot = [at([-10, 30], [360, 1090]), at([-28, 32], [330, 1180]), sharp(at([-42, 40], [230, 1218])), at([-18, 40], [480, 1218]), at([-4, 34], [520, 1100])];
  const brim = [sharp(at([-13, -30], [370, 130])), at([-7, -38], [470, -10]), at([0, -40], [640, -44]), at([7, -38], [810, -10]), sharp(at([13, -30], [910, 130])), at([0, -33], [640, 40])];
  const crown = [at([-7, -34], [500, 30]), at([-4, -41], [530, -50]), at([0, -43], [640, -80]), at([4, -41], [750, -50]), at([7, -34], [780, 30])];
  const cape = [at([8, -4], [470, 400]), at([26, 0], [1000, 400]), sharp(at([52, -6], [1520, 300])), at([38, 10], [1240, 620]), sharp(at([54, 22], [1450, 780])), at([32, 24], [1170, 940]), sharp(at([42, 38], [1240, 1180])), at([10, 28], [700, 1100]), sharp(at([-8, 26], [180, 1140])), at([-6, 8], [330, 640])];
  // the sou'wester's ear flaps, down beside the face
  const flap = [at([-8, -30], [560, 120]), at([-24, -18], [470, 220]), at([-29, -2], [440, 340]), sharp(at([-36, 8], [330, 430])), at([-20, 8], [470, 430]), at([-14, -8], [570, 340])];
  const shapes = [cape, foot, mirror(foot, at), body, arm, mirror(arm, at), flap, mirror(flap, at), ring(...head, ...hr, 20), crown, brim];
  for (const q of shapes) P.fill(q, { col: rim, ink: rim, inkW: rimW, wob: 0 });
  // the light drains off him into his own colours
  const own = [NAVY.base, NAVY.dark, NAVY.dark, YEL.base, YEL.base, YEL.base, YEL.shade, YEL.shade, HIDE.base, YEL.base, YEL.base], lit = Math.min(1, u * 1.3);
  shapes.forEach((q, i) => { const c = solid ? col : mixc(col, own[i], lit); P.fill(q, { col: c, ink: c, inkW: 1.2, wob: 0 }); });
  if (solid) return;
  const w = mix(2.2, 3.4, u), line = (pts, ws = [0, w, 0]) => P.line(pts, ws, LINE);
  for (const q of [arm, mirror(arm, at), foot, mirror(foot, at)]) line([...q.slice(0, -1)], [0, w, w, 0]);
  line([brim[0], brim[5], brim[4]], [0, w * 1.4, 0]); line([cape[9], cape[8]]); line([at([10, 10], [1010, 560]), at([28, 16], [1250, 700])]);
  // the pup's own dark eyes, carried up into his face
  for (const s of [-1, 1]) { const e = at([s * 9, -11], [640 + s * 62, 205]); P.fill(ring(...e, size(4, 30), size(4.5, 36), 14), { col: "#1a1026", wob: 0 }); P.fill(ring(e[0] - size(1.3, 10), e[1] - size(1.6, 12), size(1.4, 10), size(1.4, 10), 8), { col: [2.3, 2.3, 2.2], wob: 0 }); }
  const tache = [at([0, -2], [640, 268]), at([-7, -4], [578, 262]), sharp(at([-17, 3], [506, 316])), at([-8, 3], [580, 312]), at([0, 2], [640, 296])];
  for (const q of [tache, mirror(tache, at)]) P.fill(q, { col: GINGER.base, ink: GINGER.deep, inkW: w * 0.8, wob: 0 });
  P.fill(ring(...at([0, -3], [640, 252]), size(4, 32), size(3, 20), 10), { col: "#23202e" });
  line([at([-9, 6], [560, 330]), at([0, 9], [640, 356]), at([9, 6], [720, 330])], [0, w * 1.3, 0]);
  const lamp = at([0, 18], [640, 580]);
  P.fill(ring(...lamp, size(5, 90), size(5, 90), 16), { col: [2.4, 2.2, 1.5], ink: LINE, inkW: w * 0.8, wob: 0 });
  if (u > 0.4) line([at([-22, 26], [420, 880]), at([0, 29], [640, 910]), at([22, 26], [860, 880])]);
}
// the left arm over to the right: mirrored about the figure's own centre line, which moves with the in-between
function mirror(q, at) { const c = at([0, 0], [640, 0])[0]; return q.map((p) => [2 * c - p[0], p[1], p[2]]); }
