// How the Armoury King is lit and blown: the side the key comes from, a pen that dims him or cuts him to a silhouette, and the wind.
import { mix, rgb } from "../painter.js";
import { smooth } from "../fx.js";

// 1: the key from the upper left, as approved; -1: from the other side. The drawing code reads it to mirror its planes.
export const light = { key: 1 };

const NIGHT = [0.3, 0.2, 0.36];

// the painter with every colour passed through: dim 0..1 (eyes and glows keep their light), or sil, one flat colour
export function styled(P, { key = 1, dim = 0, sil = null } = {}) {
  if (key === 1 && !dim && !sil) return P;
  const tone = (c, k = dim) => rgb(c).map((v, i) => (v > 1 ? v : v * mix(1, NIGHT[i], k)));
  const paint = (o, col) => {
    if (sil) return o.add || (o.soft ?? 0) > 2 || (o.a1 ?? 1) < 0.5 ? null : [sil, { ...o, col: sil, col2: undefined, ink: sil, rim: undefined, shade: undefined, a1: 1, tex: 0 }];
    const q = key === 1 ? { ...o } : { ...o, light: [0.5, -0.86], rimDir: o.rimDir ? [-o.rimDir[0], o.rimDir[1]] : [-0.7, -0.7] };
    if (!dim || o.glowing || o.add) return [col, q];
    for (const k of ["col", "col2", "shade"]) if (q[k] !== undefined) q[k] = tone(q[k]);
    if (q.ink !== undefined) q.ink = tone(q.ink);
    if (q.rim !== undefined) q.rim = tone(q.rim, dim * 0.4);
    return [col === undefined ? col : tone(col), q];
  };
  return {
    fill: (p, o = {}) => { const r = paint(o, o.col); if (r) P.fill(p, r[1]); },
    line: (p, w, col, o = {}) => { const r = paint(o, col); if (r) P.line(p, w, r[0], r[1]); },
    with: (f, d) => P.with(f, d),
  };
}

// head-sheet coordinates: roots by the skull stay, what stands far off it streams to his left, on the eye's right
export const hairWind = (t, w) => (x, y) => {
  const d = Math.hypot(x - 640, y - 200), f = w * smooth(80, 240, d);
  return [x + f * (10 * Math.sin(6.1 * t - d * 0.04) + 7), y + f * 9 * Math.sin(7.3 * t - d * 0.045 + (x > 640 ? 1.3 : 0)), 1];
};
// frame coordinates: a slow swell travelling outward from (cx, cy), nothing inside r0, all of it beyond r1
export const clothWind = (t, w, cx, cy, r0, r1, a = 18) => (x, y) => {
  const d = Math.hypot(x - cx, y - cy), f = w * smooth(r0, r1, d);
  return [x + f * a * (0.6 * Math.sin(3.6 * t - d * 0.016) + 0.45), y + f * a * Math.sin(4.4 * t - d * 0.021 + x * 0.004), 1];
};
export const blown = (P, warp, w, draw) => (w ? P.with(warp, () => draw(P)) : draw(P));
