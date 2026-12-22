// The Sexton's ironmongery (one old key, the iron ring, the ring staff) and the pen every Sexton part draws with.
import { hash } from "./seal-head.js";

export const INK = "#140e1c";
export const IRON = { base: "#6f657f", dark: "#2c2639", lit: "#b4abc6", deep: "#17131f" };
export const BRASS = { base: "#d3a04c", dark: "#7d5320", deep: "#452b10", lit: "#ffe6a6" };
export const RIM = "#f2bd66";

export const circ = (x, y, rx, ry = rx, n = 14, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// ink, rim and softness are sheet px, so they have to shrink with whatever P.with has shrunk
export function pen(P) {
  const a = P.bend([[0, 0], [100, 0]], 0), k = Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]) / 100;
  const w = Math.min(1.5, k ** 0.75), step = k < 1 ? Math.min(14, 4 / Math.max(0.25, k)) : 4;
  const sc = (o) => {
    const r = { step, ...o };
    if (r.rim && r.rimW == null) r.rimW = 4;
    if (r.shade && r.shadeW == null) r.shadeW = 10;
    for (const n of ["inkW", "rimW", "shadeW", "soft"]) if (r[n] != null) r[n] *= w;
    return r;
  };
  return { f: (q, o = {}) => P.fill(q, sc(o)), l: (q, wd, col, o = {}) => P.line(q, wd, col, sc(o)), k };
}

// a held thing stays rigid: a warp on the stack (act, a squash) moves and turns the point it is held by, and cannot bend it
export function rigid(P, [x, y], draw) {
  const [o, u] = P.bend([[x, y], [x, y - 60]], 0), ax = u[0] - o[0], ay = u[1] - o[1];
  // turned and sized by the shaft's own line alone: a shear across the grip (act's late cloth) would swing the ring into the face
  const a = Math.atan2(ax, -ay), k = Math.hypot(ax, ay) / 60, c = Math.cos(a) * k, s = Math.sin(a) * k, stack = P.stack;
  P.stack = [(px, py) => [o[0] + (px - x) * c - (py - y) * s, o[1] + (px - x) * s + (py - y) * c, k]];
  try { draw(); } finally { P.stack = stack; }
}

// an old key from its root (bx, by), at ang from straight up. tip: "bow" or "bit"; base: a small bow at the root (hanging keys)
export function key(P, [bx, by], ang, len, o = {}) {
  const { f, l } = pen(P), { tip = "bow", base = false, w = 11, r = 22, kind = 0, side = 1, z = 0, rim = RIM, mat = IRON } = o;
  const d = [Math.sin(ang), -Math.cos(ang)], n = [Math.cos(ang), Math.sin(ang)];
  const at = (u, v, c) => [bx + d[0] * u + n[0] * v, by + d[1] * u + n[1] * v, c];
  const metal = (a, b) => ({ z, col: mat.lit, col2: mat.dark, grad: [...at(a, -w).slice(0, 2), ...at(b, w).slice(0, 2)], hard: 0.85, jag: 4, ink: INK, inkW: 2.4, rim, rimW: 3, rimDir: [-0.75, -0.66], tex: 0.45 });
  const bow = (u, R, s) => {
    const rad = (i, N) => { const a = (i / N) * 6.283; return R * (s === 1 ? 0.86 + 0.24 * Math.cos(3 * a) : s === 2 ? 0.8 + 0.3 * Math.abs(Math.cos(2 * a)) : 1); };
    const out = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 6.283; return at(u + rad(i, 18) * Math.cos(a), rad(i, 18) * Math.sin(a)); });
    const hole = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283; return at(u + R * 0.48 * Math.cos(a), R * 0.48 * Math.sin(a)); });
    f(out, { ...metal(u + R, u - R), cut: hole });
    l([...hole, hole[0]], [2.4, 2.4], INK, { z });
    l([at(u + R * 0.7, -R * 0.3), at(u + R * 0.35, -R * 0.68), at(u - R * 0.2, -R * 0.76)], [0, 2.6, 0], mat.lit, { z });
  };
  const end = tip === "bow" ? len - r * 1.6 : len;
  f([at(0, -w / 2, 1), at(end, -w * 0.42, 1), at(end, w * 0.42, 1), at(0, w / 2, 1)], metal(end, 0));
  l([at(end * 0.08, -w * 0.18), at(end * 0.95, -w * 0.14)], [0, 1.8, 0], mat.lit, { z });
  for (const u of tip === "bow" ? [end - w * 0.4, end * 0.3] : [len * 0.52, len * 0.34]) f([at(u - w * 0.38, -w * 0.92, 1), at(u + w * 0.38, -w * 0.92, 1), at(u + w * 0.38, w * 0.92, 1), at(u - w * 0.38, w * 0.92, 1)], { z, col: BRASS.base, col2: BRASS.dark, grad: [...at(u, -w).slice(0, 2), ...at(u, w).slice(0, 2)], hard: 0.8, ink: INK, inkW: 1.8 });
  if (tip === "bow") bow(len - r, r, kind);
  else {
    const u0 = len - r * 1.9, h = r * 1.65, W = side * (w * 0.5 + r * 1.05), e = side * w * 0.3;
    f([at(u0, e, 1), at(u0, W, 1), at(u0 + h * 0.3, W, 1), at(u0 + h * 0.3, W * 0.55, 1), at(u0 + h * 0.52, W * 0.55, 1), at(u0 + h * 0.52, W * 0.92, 1), at(u0 + h * 0.74, W * 0.92, 1), at(u0 + h * 0.74, W * 0.62, 1), at(u0 + h, W * 0.62, 1), at(u0 + h, e, 1)], metal(u0 + h, u0));
    f([at(len - 1, -w * 0.62, 1), at(len + w * 0.9, 0, 1), at(len - 1, w * 0.62, 1)], metal(len + w, len));
  }
  if (base) bow(0, r * 0.62, 0);
}

// the great ring: iron, bound with brass, hung with keys that swing
export function ring(P, [x, y], R, o = {}) {
  const { f, l } = pen(P), { t = 0, n = 9, swing = 1, rim = RIM, z = 0, len = 1, part = "all" } = o, T = R * 0.17;
  const at = (a, r) => [x + r * Math.sin(a), y - r * Math.cos(a)];
  if (part !== "keys") {
    const inner = circ(x, y, R - T, R - T, 30);
    f(circ(x, y, R, R, 36), { z, cut: inner, col: IRON.lit, col2: IRON.dark, grad: [x - R * 0.6, y - R * 0.7, x + R * 0.5, y + R * 0.6], hard: 0.55, jag: 8, ink: INK, inkW: 3.4, rim, rimW: 5, rimDir: [-0.7, -0.7], tex: 0.5 });
    l([...inner, inner[0]], [3, 3], INK, { z });
    l([-2.4, -1.7, -1, -0.3].map((a) => at(a, R - T * 0.38)), [0, 3, 2.6, 0], IRON.lit, { z });
    l([0.9, 1.6, 2.3, 3].map((a) => at(a, R - T * 0.55)), [0, T * 0.34, T * 0.3, 0], IRON.deep, { z, a1: 0.8 });
    // brass bindings and studs
    for (const a of [-1.15, 0, 1.15, Math.PI]) f([at(a - 0.13, R + 4), at(a + 0.13, R + 4), at(a + 0.11, R - T - 4), at(a - 0.11, R - T - 4)].map((q) => [...q, 1]), { z, col: BRASS.base, col2: BRASS.dark, grad: [...at(a - 0.13, R), ...at(a + 0.13, R)], hard: 0.7, ink: INK, inkW: 2.2, rim: BRASS.lit, rimW: 3, rimDir: [-0.6, -0.8] });
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + 0.2, p = at(a, R - T / 2); f(circ(p[0], p[1], T * 0.13, T * 0.13, 8), { z, col: BRASS.lit, ink: INK, inkW: 1.4 }); }
    f([at(-0.09, R + 2), at(-0.16, R + R * 0.18), at(0, R + R * 0.46), at(0.16, R + R * 0.18), at(0.09, R + 2)].map((q, i) => [...q, i === 2 ? 1 : 0]), { z, col: BRASS.base, col2: BRASS.dark, grad: [x - 14, y - R, x + 14, y - R], hard: 0.8, ink: INK, inkW: 2.4, rim: BRASS.lit, rimDir: [-0.8, -0.5] });
  }
  if (part === "ring") return;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + ((i - (n - 1) / 2) / n) * 3.5, p = at(a, R - T * 0.5), h = hash(i * 7 + 3);
    const sw = swing * (0.11 * Math.sin(t * 3.1 + i * 1.7) + 0.05 * Math.sin(t * 5.3 + i)) - Math.sin(a) * 0.22;
    key(P, p, Math.PI + sw, R * (0.62 + 0.62 * h) * len, { tip: "bit", base: true, w: R * 0.065, r: R * 0.15, side: i % 2 ? 1 : -1, z, rim, mat: i % 3 === 1 ? { lit: BRASS.lit, dark: BRASS.dark } : IRON });
  }
}

// the staff through a grip point, tilted ang from vertical. above/below: shaft length each way; R: the ring's radius
export function staff(P, o = {}) {
  const { f, l } = pen(P), { grip = [830, 385], ang = 0, above = 260, below = 320, R = 78, t = 0, rim = RIM, swing = 1, n = 9 } = o;
  const d = [Math.sin(ang), -Math.cos(ang)], v = [Math.cos(ang), Math.sin(ang)], at = (u, k = 0, c) => [grip[0] + d[0] * u + v[0] * k, grip[1] + d[1] * u + v[1] * k, c];
  const w = R * 0.09;
  f([at(-below, -w, 1), at(above, -w * 1.15, 1), at(above, w * 1.15, 1), at(-below, w, 1)], { col: IRON.base, col2: IRON.deep, grad: [...at(0, -w).slice(0, 2), ...at(0, w).slice(0, 2)], hard: 0.9, ink: INK, inkW: 2.6, rim, rimW: 3.4, rimDir: [-1, -0.1], tex: 0.5 });
  l([at(-below * 0.95, -w * 0.3), at(above * 0.95, -w * 0.3)], [0, 2, 2, 0], IRON.lit);
  const band = (u, wide, h) => f([at(u - h, -wide, 1), at(u + h, -wide, 1), at(u + h, wide, 1), at(u - h, wide, 1)], { col: BRASS.base, col2: BRASS.dark, grad: [...at(u, -wide).slice(0, 2), ...at(u, wide).slice(0, 2)], hard: 0.6, ink: INK, inkW: 2.2, rim: BRASS.lit, rimW: 3, rimDir: [-1, -0.2] });
  for (const [u, k] of [[above - w * 1.5, 2.1], [above * 0.55, 1.6], [-below * 0.45, 1.6], [-below + w * 3, 1.9]]) band(u, w * k, w * 0.7);
  f([at(-below + 2, -w * 1.5, 1), at(-below - R * 0.34, 0, 1), at(-below + 2, w * 1.5, 1)], { col: BRASS.base, col2: BRASS.deep, grad: [...at(-below, -w).slice(0, 2), ...at(-below, w).slice(0, 2)], hard: 0.9, ink: INK, inkW: 2.2 });
  const c = at(above + R * 0.92).slice(0, 2);
  ring(P, c, R, { t, rim, swing, n });
  // the collar the ring sits in
  f([at(above - w * 2.4, -w * 1.2), at(above - w * 0.4, -w * 2.8, 1), at(above + w * 1.8, -w * 2.2), at(above + w * 1.2, 0), at(above + w * 1.8, w * 2.2), at(above - w * 0.4, w * 2.8, 1), at(above - w * 2.4, w * 1.2)], { col: BRASS.base, col2: BRASS.dark, grad: [...at(above, -w * 2).slice(0, 2), ...at(above, w * 2).slice(0, 2)], hard: 0.6, ink: INK, inkW: 2.6, rim: BRASS.lit, rimW: 3.4, rimDir: [-0.7, -0.7] });
  return c;
}
