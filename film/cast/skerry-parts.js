// What the arena duel's two fighters share: a pen that keeps ink in proportion, limbs, fists and open hands.
import { curve, mix } from "../painter.js";

export const flipX = (pts, cx = 640) => pts.map((p) => [2 * cx - p[0], ...p.slice(1)]);
export const oval = (x, y, rx, ry = rx, n = 14, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// outlines, shade and rim are in sheet px; under a scaled rig they must shrink with it (ink less, so it survives small)
export function pen(P, k) {
  if (Math.abs(k - 1) < 0.02) return P;
  const ik = k ** 0.6;
  return {
    fill: (q, o = {}) => P.fill(q, { ...o, inkW: (o.inkW ?? 0) * ik, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, jag: (o.jag ?? 0) * k, wob: (o.wob ?? 0.8) * Math.min(1.4, k) }),
    line: (q, w, col, o = {}) => P.line(q, w, col, { ...o, soft: (o.soft ?? 0) * k }),
    with: (f, d) => P.with(f, d),
  };
}
// draw(pen) in a rig: the local point `from` lands on (x, y), scaled by s, turned by ang, mirrored if asked
export function local(P, { x, y, s = 1, ang = 0, mirror = false, from = [0, 0] }, draw) {
  const c = Math.cos(ang) * s, n = Math.sin(ang) * s, m = mirror ? -1 : 1;
  P.with((px, py) => { const u = (px - from[0]) * m, v = py - from[1]; return [x + c * u - n * v, y + n * u + c * v, s]; }, () => draw(pen(P, s)));
}

// manga hatching: a run of tapered strokes from (x, y), stepped across their own direction
export function hatch(P, x, y, { ang = 2.2, len = 40, n = 7, gap = 9, w = 2.6, col = "#140f18", clip, a1 = 0.85 } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang);
  for (let i = 0; i < n; i++) {
    const X = x - s * gap * i, Y = y + c * gap * i, L = len * (1 - 0.55 * Math.abs(i / Math.max(1, n - 1) - 0.4));
    P.line([[X, Y], [X + c * L * 0.5, Y + s * L * 0.5], [X + c * L, Y + s * L]], [w, w * 0.6, 0], col, { clip, a1, wob: 0.4 });
  }
}

// shoulder to a fist whose knuckles land on k (fist 200 * s wide): the arm points there and never quite locks
export function solve(sh, k, s, len, bend = 1) {
  const L = Math.hypot(k[0] - sh[0], k[1] - sh[1]) || 1, u = [(k[0] - sh[0]) / L, (k[1] - sh[1]) / L], back = (d) => [k[0] - u[0] * d * s, k[1] - u[1] * d * s];
  const wr = back(200), vx = wr[0] - sh[0], vy = wr[1] - sh[1], v = Math.hypot(vx, vy) || 1, h = Math.max(0.14 * v, Math.sqrt(Math.max(0, len * len - (v * v) / 4))) * bend;
  const el = [sh[0] + vx / 2 - (vy / v) * h, sh[1] + vy / 2 + (vx / v) * h], c = back(80);
  return { el, wr, x: c[0], y: c[1], ang: Math.atan2(u[0], -u[1]) };
}

// a muscle from a to b: widths at the start, the belly and the end; bands are wraps wound round its far end
export function segment(P, a, b, [wa, wm, wb], style, bands) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (u, k) => [a[0] + dx * u + nx * k, a[1] + dy * u + ny * k];
  const q = [at(-0.06, wa * 0.3), at(0.06, wa * 0.5), at(0.38, wm * 0.52), at(0.72, mix(wm, wb, 0.7) * 0.5), at(1, wb * 0.5), at(1.04, 0), at(1, -wb * 0.5), at(0.72, -mix(wm, wb, 0.7) * 0.5), at(0.38, -wm * 0.48), at(0.06, -wa * 0.5), at(-0.06, -wa * 0.3)];
  P.fill(q, style);
  // hatching on the side turned from the light
  const lit = nx * -0.5 + ny * -0.86 > 0 ? -1 : 1;
  for (let i = 0; i < 9; i++) { const u = 0.2 + i * 0.03; P.line([at(u, lit * wm * 0.55), at(u + 0.07, lit * wm * 0.3), at(u + 0.11, lit * wm * 0.17)], [wm * 0.028, wm * 0.015, 0], style.ink, { clip: q, a1: 0.8 }); }
  if (!bands) return q;
  const { from = 0.45, col, col2, n = 7 } = bands;
  for (let i = 0; i < n; i++) {
    const u = from + ((1 - from) * i) / n, h = ((1 - from) / n) * 0.92, w = wm;
    P.fill([[...at(u, w), 1], [...at(u + h, w * 0.9 + 4), 1], [...at(u + h - 0.05, -w), 1], [...at(u - 0.05, -w), 1]], { col: i % 2 ? col : col2, clip: q, ink: style.ink, inkW: 1.8, shade: "#6a4a3a", shadeW: 12, rim: style.rim, rimW: 4, rimDir: style.rimDir });
  }
  P.line([at(0.1, wa * 0.14), at(0.24, wm * 0.04), at(0.38, -wm * 0.2)], [0, 3, 0], style.ink, { clip: q, a1: 0.7 });
  return q;
}

// twisted hemp: an inked cord with the lay of its strands struck across it
export function rope(P, pts, w = 16, { clip, rim, a1 = 1 } = {}) {
  P.line(pts, [w + 5, w + 5], "#140f18", { clip, a1 });
  P.line(pts, [w, w], "#d9bd84", { clip, a1 });
  const c = curve(pts, false, 3);
  let run = 0;
  for (let i = 1; i < c.length; i++) {
    const [x, y] = c[i], dx = x - c[i - 1][0], dy = y - c[i - 1][1], L = Math.hypot(dx, dy) || 1;
    if ((run += L) < w * 0.55) continue;
    run = 0;
    const ux = dx / L, uy = dy / L, nx = -uy * w * 0.46, ny = ux * w * 0.46;
    P.line([[x - ux * w * 0.3 + nx, y - uy * w * 0.3 + ny], [x, y], [x + ux * w * 0.3 - nx, y + uy * w * 0.3 - ny]], [1, w * 0.17, 1], "#6b4630", { clip, a1 });
  }
  P.line(pts.map(([x, y]) => [x - w * 0.12, y - w * 0.2]), [0, w * 0.2, 0], rim ?? "#fff0c4", { clip, a1: 0.75 * a1 });
}

// A fist seen knuckles first, 200 wide at s = 1, centred on (x, y); ang turns it, the wrist hangs toward +y.
export function fist(P, { x, y, s = 1, ang = 0, mirror = false, skin, shade, deep, ink = "#140f18", wrap = "#d8c9a6", band = "#c08a34", rim, glow, cord = false, back = false } = {}) {
  local(P, { x, y, s, ang, mirror }, (p) => {
    const line = { ink, inkW: 4, rim, rimW: 9, rimDir: [0.55, -0.83] };
    if (glow) p.fill(oval(0, 0, 150, 130), { col: glow, add: 1, soft: 90, a1: 0.55, wob: 0 });
    // wrist and wraps
    p.fill([[-62, 46], [62, 46], [70, 112], [60, 168], [-60, 168], [-70, 112]], { ...line, col: cord ? skin : wrap, shade: cord ? shade : "#8d7660", shadeW: 36 });
    if (!cord) for (const [i, v] of [72, 96, 120].entries()) p.line([[-68, v + 8 * (i % 2)], [0, v + 4], [68, v - 8 * (i % 2)]], [3, 4, 3], ink, { a1: 0.8 });
    if (!cord) p.fill([[-66, 132, 1], [66, 126, 1], [63, 160, 1], [-63, 165, 1]], { ...line, col: band, shade: "#6d4416", shadeW: 18 });
    // the block of the hand
    p.fill([[-94, -46], [-60, -74], [0, -82], [62, -74], [96, -44], [98, 20], [72, 66], [0, 78], [-70, 70], [-100, 26]], { ...line, col: shade, shade: deep, shadeW: 30 });
    if (back) {
      // the clenched fist at work: four flat knuckles leading, the thumb folded along one side, the wrist running on into the arm
      const block = [[-96, -48], [-84, -74], [-54, -82], [-46, -62, 1], [-38, -84], [-8, -85], [0, -64, 1], [8, -85], [38, -84], [46, -62, 1], [54, -81], [82, -73], [96, -48], [94, 16], [68, 62], [60, 82], [-60, 82], [-70, 60], [-96, 20]];
      p.fill(block, { ...line, col: skin, shade, shadeW: 32 });
      for (const [x, y] of [[-46, -62], [0, -64], [46, -62]]) p.line([[x, y], [x * 0.96, -38], [x * 0.9, -8]], [7, 5, 0], ink, {});
      p.line([[-90, -18], [-46, -6], [0, -4], [46, -7], [90, -22]], [0, 5, 6, 5, 0], ink, { a1: 0.9 });
      p.line([[-50, 24], [-6, 32], [50, 20]], [0, 3.4, 0], ink, { a1: 0.6 });
      p.fill([[-92, -12], [-116, 16], [-114, 52], [-90, 76], [-56, 78], [-40, 64], [-48, 50], [-72, 44], [-76, 14]], { ...line, col: skin, shade, shadeW: 20 });
      return;
    }
    // four curled fingers, the middle ones highest
    [[-70, -40, 45], [-23, -52, 49], [25, -50, 49], [72, -36, 43]].forEach(([cx, cy, w], i) => {
      const h = w / 2;
      p.fill([[cx - h, cy - 8], [cx - h * 0.62, cy - 34], [cx, cy - 41], [cx + h * 0.62, cy - 34], [cx + h, cy - 8], [cx + h * 0.92, cy + 46], [cx + h * 0.5, cy + 60], [cx - h * 0.5, cy + 60], [cx - h * 0.92, cy + 46]], { ...line, col: skin, shade, shadeW: 26 });
      p.line([[cx - h * 0.7, cy - 2], [cx, cy + 6], [cx + h * 0.7, cy - 3]], [0, 3.4, 0], ink, { a1: 0.85 });
      p.line([[cx - h * 0.5, cy - 26], [cx, cy - 31], [cx + h * 0.5, cy - 26]], [0, 3, 0], "#f1e2cf", { a1: 0.6 });
      for (let k = 0; k < 3; k++) p.line([[cx - 9 + 8 * k, cy + 14 + i], [cx - 12 + 8 * k, cy + 26 + i]], [0, 2.2, 0], ink, { a1: 0.55 });
    });
    // the wraps stop at the hand's own outline
    const hand = [[-100, -44], [-62, -76], [0, -86], [64, -76], [99, -44], [101, 22], [74, 70], [72, 112], [63, 170], [-63, 170], [-73, 112], [-103, 28]];
    // the thumb lies across the lower joints
    p.fill([[-104, 4], [-74, -2], [-40, 18], [4, 34], [34, 40], [44, 56], [30, 72], [-8, 70], [-52, 62], [-92, 44]], { ...line, col: skin, shade, shadeW: 24 });
    p.line([[-70, 20], [-44, 40], [-12, 46]], [0, 3, 0], ink, { a1: 0.7 });
    if (cord) {
      for (const v of [80, 100, 120]) rope(p, [[-72, v - 16], [-36, v + 4], [0, v + 10], [36, v + 2], [72, v - 20]], 15, { rim, clip: hand });
    }
  });
}

// An open hand, palm to the lens, fingers toward -y; 200 wide at s = 1, centred on the palm.
export function palm(P, { x, y, s = 1, ang = 0, mirror = false, skin, shade, ink = "#140f18", wrap = "#d8c9a6", band = "#c08a34", pad = "#c4aeb2", rim, cord = false } = {}) {
  local(P, { x, y, s, ang, mirror }, (p) => {
    const line = { ink, inkW: 4, rim, rimW: 9, rimDir: [0.55, -0.83] };
    p.fill([[-52, 40], [52, 40], [60, 100], [52, 160], [-52, 160], [-60, 100]], { ...line, col: cord ? skin : wrap, shade: cord ? shade : "#8d7660", shadeW: 30 });
    if (!cord) for (const v of [78, 104]) p.line([[-58, v], [0, v + 6], [58, v - 6]], [3, 4, 3], ink, { a1: 0.8 });
    if (!cord) p.fill([[-56, 126, 1], [56, 120, 1], [54, 154, 1], [-54, 158, 1]], { ...line, col: band, shade: "#6d4416", shadeW: 18 });
    for (const [bx, by, tx, ty, w] of [[-52, -30, -92, -128, 36], [-17, -48, -30, -166, 38], [21, -48, 30, -162, 38], [54, -28, 90, -114, 34]]) {
      segment(p, [bx, by], [tx, ty], [w + 8, w + 2, w - 6], { ...line, col: skin, shade, shadeW: 18 });
      p.fill(oval(tx * 0.95 + bx * 0.05, ty + 9, w * 0.29, w * 0.36), { col: pad, shade, shadeW: 8, ink, inkW: 2 });
      p.line([[mix(bx, tx, 0.45) - w * 0.3, mix(by, ty, 0.45)], [mix(bx, tx, 0.45) + w * 0.3, mix(by, ty, 0.45) + 3]], [0, 3, 0], ink, { a1: 0.7 });
    }
    segment(p, [-58, 22], [-126, -36], [56, 48, 30], { ...line, col: skin, shade, shadeW: 20 });
    p.fill([[-72, -30], [-40, -58], [0, -64], [44, -56], [72, -24], [66, 34], [40, 62], [-10, 70], [-52, 54], [-76, 14]], { ...line, col: skin, shade, shadeW: 30 });
    p.fill([[-38, -2], [0, -16], [40, -4], [34, 30], [0, 42], [-34, 28]], { col: pad, shade, shadeW: 16, ink, inkW: 2.4 });
    hatch(p, -60, 8, { ang: 1.9, len: 34, n: 5, gap: 8, w: 3, col: ink });
    p.line([[-56, -22], [-8, -30], [52, -34]], [0, 3.4, 0], ink, { a1: 0.75 });
    p.line([[-44, -30], [-30, 14], [-36, 52]], [0, 3.4, 0], ink, { a1: 0.75 });
    if (cord) {
      rope(p, [[-72, 6], [-20, -20], [30, -34], [74, -32]], 13, { rim });
      for (const v of [64, 82, 100]) rope(p, [[-57, v + 4], [0, v + 2], [57, v - 6]], 14, { rim });
    }
  });
}
