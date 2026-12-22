// Colours and small helpers shared by Vell, his props and the Tocsin.

export const INK = "#0b0918";
export const HAIR = { hi: "#ffffff", lit: "#dde3f7", mid: "#9aa5d4", dark: "#565f98", deep: "#282d58" };
export const COAT = { base: "#1d327e", lit: "#3a60cc", dark: "#101d52", deep: "#080d2a" };
export const RED = { base: "#a80f26", lit: "#e63440", dark: "#540618" };
export const SILVER = { lit: "#eef2ff", base: "#aab4d2", dark: "#535b7a" };
export const GLOVE = { base: "#ece7ee", dark: "#948cb2" };
// the pup's cream; grey lives only in the shadow
export const FUR = { fur: "#efe5df", dark: "#bcaec4", light: "#f8f0e9", pale: "#fffaf2", ink: INK };
export const JAW = "#d8cbd6"; // the shade under the chin: jaw and neck share it so no line parts them
export const BLUSH = "#ff6f98";
export const COBALT = "#5f8cff";
export const MAGENTA = "#ff3fbe";

export const sway = (t, i, k = 1) => k * (4 * Math.sin(t * 5 + i) + 2 * Math.sin(t * 11 + i * 2.3));
export const ring = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
export const place = (x, y, k, px = 640, py = 0) => (a, b) => [x + (a - px) * k, y + (b - py) * k, k];
export const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// fills do not shrink with the rig, so their ink, rim and shade are scaled here; ink never drops under 0.45 of native
export function scaled(P, k, draw) {
  if (Math.abs(k - 1) < 0.02) return draw();
  const had = Object.hasOwn(P, "fill"), own = P.fill, ink = Math.max(0.45, Math.min(1.6, k));
  P.fill = (q, o = {}) => own.call(P, q, { ...o, inkW: (o.inkW ?? 0) * ink, rimW: (o.rimW ?? 4) * Math.max(0.55, k), shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * Math.min(1, k), jag: (o.jag ?? 0) * k });
  try { draw(); } finally { if (had) P.fill = own; else delete P.fill; }
}

// the same drawing in flat ink, so silhouettes and dressing stages register exactly on the figure. style paints every fill,
// pen maps each line colour; hot keeps the lit eyes
export function inked(P, style, pen, draw, hot = false) {
  const was = ["fill", "line"].map((k) => [k, Object.hasOwn(P, k), P[k]]), [fill, line] = was.map((w) => w[2]);
  P.fill = (q, o = {}) => { if (!o.add && (o.a1 ?? 1) >= 0.9) fill.call(P, q, { z: o.z, clip: o.clip, cut: o.cut, inkW: o.inkW, step: o.step, wob: o.wob, ...style, ...(hot === true && Array.isArray(o.col) && { col: o.col }), ...(typeof hot === "function" && hot(o.col)) }); };
  P.line = (q, w, col, o = {}) => { if (!o.add) line.call(P, q, w, pen(col), o); };
  try { draw(); } finally { for (const [k, had, own] of was) if (had) P[k] = own; else delete P[k]; }
}
