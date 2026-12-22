// Colours and small helpers shared by Vell, his props and the Tocsin.

export const INK = "#0b0918";
export const HAIR = { hi: "#ffffff", lit: "#dde3f7", mid: "#9aa5d4", dark: "#565f98", deep: "#282d58" };
export const COAT = { base: "#1d327e", lit: "#3a60cc", dark: "#101d52", deep: "#080d2a" };
export const RED = { base: "#a80f26", lit: "#e63440", dark: "#540618" };
export const SILVER = { lit: "#eef2ff", base: "#aab4d2", dark: "#535b7a" };
export const GLOVE = { base: "#ece7ee", dark: "#948cb2" };
export const FUR = { fur: "#807f8c", dark: "#5d5b6e", light: "#afadb9", pale: "#d6d2dc", ink: INK };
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
