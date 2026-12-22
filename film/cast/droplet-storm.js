// The sealed storm: a thunderhead with a face, asleep or laughing inside a glass sphere held by a gold seal. Droplet's opposite number.
import { hash } from "./seal-head.js";
import { INK, lens, ring } from "./droplet-drops.js";

// a closed line of round puffs
const puffs = (x, y, rx, ry, n, bulge, turn = 0) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * 6.2832 + turn, m = a + 3.1416 / n;
  return [[x + rx * Math.cos(a), y + ry * Math.sin(a), 1], [x + rx * (1 + bulge) * Math.cos(m), y + ry * (1 + bulge) * Math.sin(m)]];
}).flat();

function bolt(P, x0, y0, x1, y1, w, seed, o = {}) {
  const q = Array.from({ length: 7 }, (_, i) => { const u = i / 6, j = i && i < 6 ? (hash(seed + i) - 0.5) * Math.hypot(x1 - x0, y1 - y0) * 0.3 : 0; return [x0 + (x1 - x0) * u - ((y1 - y0) / 300) * j, y0 + (y1 - y0) * u + ((x1 - x0) / 300) * j + j * 0.5, 1]; });
  P.line(q, [w * 3, w * 2.4, 0], "#ffb52e", { ...o, a1: 0.45, soft: w * 2, add: 0.6, wob: 0 });
  P.line(q, [w * 1.4, w, 0], "#ffd45a", { ...o, wob: 0 });
  P.line(q, [w * 0.6, w * 0.4, 0], "#fffbe6", { ...o, wob: 0 });
}

// bare: the cloud alone, its glass gone; halo: false where the glow is painted apart
// x, y, r: the sphere. mood "sleep" | "laugh" | "glare" | "shock". laugh: 0..1 how wide, shaking with t. crack: the 21 cuts
export function stormSphere(P, o = {}) {
  const { x = 640, y = 330, r = 220, t = 0, mood = "sleep", laugh = 1, crack = 0, halo = true, bare = false } = o;
  const beat = Math.floor(t * 8), shake = mood === "laugh" ? Math.sin(t * 26) * r * 0.018 : Math.sin(t * 1.7) * r * 0.012;
  const k = r / 220, ink = (w) => Math.max(1.2, w * Math.sqrt(k));
  if (halo && !bare) P.fill(ring(x, y, r * 1.4, r * 1.4, 24), { col: mood === "sleep" ? "#8a5ae0" : "#ffb040", a1: 0.4, add: 0.7, soft: r * 0.4, wob: 0, step: 14 });
  const glass = ring(x, y, r, r, 36), C = bare ? {} : { clip: glass };
  if (!bare) P.fill(glass, { col: "#1d0f3e", col2: "#7a3f9c", grad: [x, y - r, x, y + r], ink: INK, inkW: ink(5), step: 8 });
  if (!bare) P.fill(puffs(x + shake, y + r * 0.62, r * 0.95, r * 0.34, 11, 0.13, t * 0.12), { ...C, col: "#3a2470", ink: INK, inkW: ink(2.4), step: 7 });
  for (let i = 0; i < 3; i++) if (!bare && mood !== "sleep" || (beat + i) % 5 === 0) { const a = hash(beat * 3 + i) * 6.283; bolt(P, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.45, x + Math.cos(a + 0.3) * r * 1.02, y + Math.sin(a + 0.3) * r * 1.02, 6 * k, beat * 7 + i * 31, C); }
  // struck, it flinches up and away from the hero
  const X = x + shake + (mood === "shock" ? r * 0.08 : 0), Y = y + shake * 0.6 + r * (mood === "shock" ? -0.04 : 0.02);
  const head = puffs(X, Y, r * 0.66, r * 0.56, 12, 0.16, -0.26 + 0.05 * Math.sin(t));
  P.fill(head, { ...C, col: "#9c86e4", col2: "#5a42a8", grad: [X, Y - r * 0.5, X, Y + r * 0.55], shade: "#38246e", shadeW: 36 * k, ink: INK, inkW: ink(4), rim: "#ffe27a", rimW: 8 * k, rimDir: [0.6, 0.8], tex: 0.25 });
  // the brow cloud and the two cheek clouds
  P.fill(puffs(X - r * 0.04, Y - r * 0.36, r * 0.34, r * 0.16, 7, 0.2), { ...C, col: "#c2b0ff", shade: "#8468cc", shadeW: 20 * k, ink: INK, inkW: ink(2.4) });
  for (const s of [-1, 1]) {
    P.fill(puffs(X + s * r * 0.42, Y + r * 0.14, r * 0.17, r * 0.12, 6, 0.18), { ...C, col: "#b29cf4", shade: "#7458bc", shadeW: 14 * k, ink: INK, inkW: ink(2) });
    P.fill(ring(X + s * r * 0.4, Y + r * 0.14, r * 0.09, r * 0.05, 10), { col: "#ff6fa4", a1: 0.7, soft: 6 * k });
    bolt(P, X + s * r * 0.3, Y - r * 0.44, X + s * r * 0.68, Y - r * 0.72, 8 * k, 5 + s, C); // horns of lightning
    const ex = X + s * r * 0.24, ey = Y - r * 0.08;
    if (mood === "shock") {
      P.fill(ring(ex, ey, r * 0.15, r * 0.17, 16), { col: "#fffdf0", ink: INK, inkW: ink(4) });
      P.fill(ring(ex - s * r * 0.02, ey + r * 0.02, r * 0.028, r * 0.028, 8), { col: INK, wob: 0 });
    } else if (mood === "glare") {
      const e = [[ex - s * r * 0.15, ey + r * 0.01, 1], [ex, ey - r * 0.02], [ex + s * r * 0.16, ey - r * 0.11, 1], [ex + s * r * 0.08, ey + r * 0.07], [ex - s * r * 0.07, ey + r * 0.07]];
      P.fill(e, { col: "#fff1a8", col2: "#ffa92e", grad: [ex, ey - r * 0.08, ex, ey + r * 0.07], ink: INK, inkW: ink(3.4) });
      P.fill(ring(ex, ey + r * 0.012, r * 0.02, r * 0.052, 8), { col: INK, wob: 0 });
    } else {
      const u = mood === "laugh" ? -1 : 1; // laughing eyes arch up, sleeping eyes hang
      P.line([[ex - r * 0.13, ey], [ex, ey + u * r * 0.07], [ex + r * 0.13, ey]], [ink(3), ink(10), ink(3)], INK);
    }
    const lift = mood === "shock" ? r * 0.1 : 0;
    P.line([[ex - s * r * 0.13, ey - r * (mood === "glare" ? 0.08 : 0.14) - lift * 1.6], [ex + s * r * 0.02, ey - r * 0.16 - lift], [ex + s * r * 0.16, ey - r * (mood === "glare" ? 0.2 : 0.13) - lift * 0.4]], [ink(3), ink(9), 0], INK);
  }
  if (mood === "shock") {
    P.fill(ring(X, Y + r * 0.24, r * 0.13, r * 0.16, 14), { col: "#5a0c3a", col2: "#ff8a2a", grad: [X, Y + r * 0.1, X, Y + r * 0.42], ink: INK, inkW: ink(4) });
    lens(P, X + r * 0.48, Y - r * 0.2, r * 0.07, { tint: "mint", tail: 0.8 });
  } else if (mood === "sleep") {
    P.fill(ring(X, Y + r * 0.2, r * 0.06, r * (0.05 + 0.012 * Math.sin(t * 2.4)), 10), { col: "#2a0e40", ink: INK, inkW: ink(3) });
    lens(P, X + r * 0.16, Y + r * 0.12, r * (0.07 + 0.035 * Math.sin(t * 2.4)), { tint: "mint", a: 0.8 });
    for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1, zx = X + r * (0.36 + 0.3 * u), zy = Y - r * (0.34 + 0.4 * u), s = r * (0.03 + 0.04 * u); P.line([[zx - s, zy - s, 1], [zx + s, zy - s, 1], [zx - s, zy + s, 1], [zx + s, zy + s, 1]], [ink(5), ink(5)], "#fff6c8", { a1: 1 - u * 0.6 }); }
  } else {
    const open = mood === "laugh" ? laugh * (0.8 + 0.2 * Math.abs(Math.sin(t * 13))) : 0.35;
    const m = [[X - r * 0.32, Y + r * 0.1, 1], [X, Y + r * 0.15], [X + r * 0.32, Y + r * 0.1, 1], [X + r * 0.22, Y + r * (0.14 + 0.24 * open)], [X, Y + r * (0.17 + 0.3 * open)], [X - r * 0.22, Y + r * (0.14 + 0.24 * open)]];
    P.fill(m, { col: "#ff8a2a", col2: "#5a0c3a", grad: [X, Y + r * (0.17 + 0.3 * open), X, Y + r * 0.14], ink: INK, inkW: ink(4) });
    for (const s of [-1, 1]) P.fill([[X + s * r * 0.22, Y + r * 0.12, 1], [X + s * r * 0.16, Y + r * 0.23, 1], [X + s * r * 0.09, Y + r * 0.14, 1]], { clip: m, col: "#ffffff", ink: INK, inkW: ink(2) });
    P.fill(ring(X, Y + r * (0.17 + 0.3 * open), r * 0.16, r * 0.08 * open + 1, 10), { clip: m, col: "#ff6f9e" });
  }
  // the glass over everything
  if (!bare) P.fill(glass, { col: "#9ff5d4", a1: 0.09, step: 8 });
  const arc = (a0, a1, R) => Array.from({ length: 9 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 8; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; });
  if (!bare) {
  P.line(arc(3.35, 4.55, r * 0.86), [0, 16 * k, 0], "#ffffff", { a1: 0.9 });
  P.line(arc(4.66, 4.9, r * 0.86), [9 * k, 7 * k], "#ffffff", { a1: 0.9 });
  P.line(arc(0.25, 1.45, r * 0.9), [0, 9 * k, 0], "#ff9ac0", { a1: 0.85 });
  P.line(arc(1.7, 2.7, r * 0.93), [0, 5 * k, 0], "#b8ffe4", { a1: 0.8 });
  }
  // a few jagged cracks, running in from where the rays went through
  if (crack > 0) for (const [n, i] of [2, 7, 12, 18].entries()) {
    const a = 3.5016 + (i / 20) * 2.4216, turn = (hash(i + 5) - 0.5) * 0.9, len = r * (0.45 + 0.6 * hash(n + 17));
    const q = [[x + Math.cos(a) * r * 0.99, y + Math.sin(a) * r * 0.99, 1]];
    for (let j = 1; j <= 5; j++) { const [px, py] = q[j - 1], th = a + 3.14159 + turn + (j % 2 ? 1 : -1) * (0.3 + 0.7 * hash(i * 9 + j)); q.push([px + (Math.cos(th) * len) / 5, py + (Math.sin(th) * len) / 5, 1]); }
    const branch = (j, s, l) => { const [px, py] = q[j], th = a + 3.14159 + turn + s; return [q[j], [px + Math.cos(th) * len * l * 0.5, py + Math.sin(th) * len * l * 0.5, 1], [px + Math.cos(th + s * 0.6) * len * l, py + Math.sin(th + s * 0.6) * len * l, 1]]; };
    for (const [line, w] of [[q, 1], [branch(2, n % 2 ? 1.1 : -1.1, 0.34), 0.6], [branch(3, n % 2 ? -0.9 : 0.9, 0.22), 0.5]]) {
      P.line(line, [ink(11 * w), ink(7 * w), 0], INK, { wob: 0 });
      P.line(line, [ink(6 * w), ink(3.5 * w), 0], "#fffdf2", { wob: 0 });
    }
    const [ex, ey] = q[0];
    P.fill([[ex - 11 * k, ey, 1], [ex - 2 * k, ey - 3 * k], [ex, ey - 13 * k, 1], [ex + 3 * k, ey - 2 * k], [ex + 12 * k, ey + 2 * k, 1], [ex + 2 * k, ey + 3 * k], [ex, ey + 14 * k, 1], [ex - 3 * k, ey + 3 * k]], { col: "#fffdf2" });
  }
  if (bare) return;
  // the seal that holds it: a gold girdle and its knot
  const girdle = Array.from({ length: 11 }, (_, i) => { const u = i / 5 - 1; return [x + u * r * 0.995, y + r * (0.5 + 0.26 * Math.sqrt(Math.max(0, 1 - u * u))) - r * 0.12]; });
  P.line(girdle, [ink(14), ink(22), ink(14)], INK); P.line(girdle, [ink(9), ink(16), ink(9)], "#f2b646"); P.line(girdle.map(([a, b]) => [a, b - 4 * k]), [0, ink(4), 0], "#ffecad");
  const ky = y + r * 0.64;
  P.fill(ring(x, ky, r * 0.14, r * 0.14, 16), { col: "#f2b646", shade: "#9c5c2e", shadeW: 14 * k, ink: INK, inkW: ink(3.4) });
  lens(P, x, ky + r * 0.015, r * 0.075, { tint: "rose", tail: 0.8 });
}
