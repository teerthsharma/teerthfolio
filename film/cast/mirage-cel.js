// The shared seal head, inked like the clothes: two flat fur tones and no airbrush. The skull is not outlined under the chin,
// so the jaw and the neck read as one silhouette. It stands between sealHead and the painter and filters what is drawn.
import { SKULL, flip } from "./seal-head.js";

const SIDES = [(p) => p, flip];
const SHADOW = [[540, 140], [524, 232], [528, 298], [558, 344], [604, 366], [640, 372], [676, 366], [722, 344], [752, 298], [756, 232], [740, 140], [820, 150, 1], [830, 430, 1], [450, 430, 1], [460, 150, 1]];
const CHEEK = [[560, 122], [538, 140], [520, 176], [510, 212], [505, 250], [505, 290], [512, 322], [532, 346]];
const TUFT = [[516, 250], [488, 290, 1], [508, 290], [486, 330, 1], [510, 322], [502, 356, 1], [534, 340], [530, 280]];
export const INKW = 5;

// quiet: the character draws its own eyes; mute: and its own mouth
export function cel(P, { lit, shade, ink = "#0b090f", rim, quiet = false, mute = false }) {
  const eyes = (o) => quiet && o.z >= 10 && o.z <= 18;
  return {
    with: (f, draw) => P.with(f, draw),
    fill(pts, o = {}) {
      if (pts === SKULL) {
        for (const M of SIDES) P.fill(M(TUFT), { z: -6, col: shade, ink, inkW: 4, wob: 0.3 });
        P.fill(pts, { col: lit, wob: 0.3 });
        P.fill(SHADOW, { col: shade, clip: SKULL, wob: 0.3 });
        for (const M of SIDES) {
          P.line(M(CHEEK), [0, INKW, INKW, 0], ink, { wob: 0.3 });
          if (rim) P.line(M(CHEEK.slice(2, 7).map(([x, y]) => [x + 7, y])), [0, 6, 0], rim, { wob: 0.3 });
        }
        return;
      }
      if (o.soft || o.tex === 0.4 || eyes(o)) return;
      P.fill(pts, { ...o, col2: o.z === 26 || o.z === 40 ? undefined : o.col2, tex: 0 });
    },
    line(pts, w, col, o = {}) {
      if (o.soft || [-14, -6, 8, 20].includes(o.z) || o.a1 === 0.65 || eyes(o) || (mute && (o.z === 22 || o.z === 26))) return;
      P.line(pts, w, col, o);
    },
  };
}
