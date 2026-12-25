// Set pieces drawn with the painter: the line pole and its humming wires, parapets, lamps, the facade that bursts.
import { burst, clamp, hash, outCubic, twos } from "../fx.js";
import { mix } from "../painter.js";

const INK = "#0b0f22";
const oval = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];

// one piece of broken glass: a dagger, a sliver, a slab or a chip, inked, one edge catching the light
export function shard(P, x, y, s, th, seed) {
  const kind = Math.floor(hash(seed + 0.7) * 4), k = [0.4, 1.9, 1, 0.55][kind];
  const shape = [[[0, 1.5], [2.5, 0.55], [3.9, 0.8]], [[0, 1.6], [1.4, 0.2], [3.14, 1.3], [4.6, 0.16]], [[0.3, 1.1], [1.7, 0.75], [2.9, 1.15], [4.2, 0.6], [5.3, 0.95]], [[0, 0.9], [2.4, 0.5], [3.3, 0.8], [4.9, 0.6]]][kind];
  const q = shape.map(([a, r], j) => { const u = th + a + (hash(seed + j * 3) - 0.5) * 0.9, m = s * k * r * (0.5 + hash(seed + j)); return [x + m * Math.cos(u), y + m * Math.sin(u), 1]; });
  P.fill(q, { col: hash(seed + 3) > 0.7 ? "#fff3b0" : "#b4d2fa", col2: "#35538f", grad: [x - s, y - s, x + s, y + s], hard: 0.9, ink: INK, inkW: Math.min(3.2, 1 + s * 0.05), wob: 0 });
  P.line([q[0], q[1]], [0, Math.min(3.5, s * 0.09), 0], "#ffffff", { wob: 0 });
}
// the shock of the shot: one torn smear of pressed air, heavy over the top, broken twice, redrawn on twos
// u: the way it travels, squash: its thinness along u
export function shock(P, x, y, u, R, w, squash, a, t) {
  if (a <= 0.02 || R - w < 4) return;
  const f = Math.floor(t * 12);
  const at = (q, r, c = 0) => { const i = r * Math.cos(q), j = r * squash * Math.sin(q); return [x - u[1] * i + u[0] * j, y + u[0] * i + u[1] * j, c]; };
  [[-3.3, -0.05, 1.3], [0.35, 1.5, 0.75], [1.9, 2.75, 0.5]].forEach(([q0, q1, k], n) => {
    const N = 22, out = [], inn = [];
    for (let j = 0; j <= N; j++) {
      const v = j / N, q = mix(q0, q1, v), taper = Math.sin(Math.PI * v) ** 0.6, jag = (hash(j * 7 + f + n * 31) - 0.4) * w * 1.3 * taper;
      out.push(at(q, R + w * k * taper + jag, j % 2 ? 1 : 0));
      inn.push(at(q, R - w * k * taper * 0.8 + jag * 0.25));
    }
    P.fill([...out, ...inn.slice(1, -1).reverse()], { col: [0.4, 0.7, 1.3], add: 0.8, a1: 0.45 * a, wob: 2 });
    P.line(out, [0, w * 0.42 * k, w * 0.2 * k, 0], [1.5, 1.8, 2.1], { a1: a, wob: 2 });
    P.line(inn, [0, w * 0.16 * k, 0], INK, { a1: 0.45 * a, wob: 2 });
  });
  for (let i = 0; i < 18; i++) { const q = -3.3 + (i / 18) * 6.3 + 0.3 * hash(i + f), r0 = R + w * (1.3 + hash(i)); P.line([at(q, r0), at(q, r0 + w * (0.7 + 2.4 * hash(i + 4)))], [w * 0.14, 0], "#e8f4ff", { a1: a, wob: 0 }); }
}
// the same shock close on a wall: a wide ragged ring of lit air, hard white in front, ink behind, grit running out of it
export function blast(P, { x, y, R, w, a }, t) {
  const f = Math.floor(t * 12);
  const ring = (r, rough) => Array.from({ length: 49 }, (_, j) => { const q = ((j % 48) / 48) * 6.283, k = r + (hash((j % 48) * 7 + f) - 0.5) * rough; return [x + k * Math.cos(q) * 0.86, y + k * Math.sin(q), 0]; });
  const out = ring(R + w, w * 0.9), inn = ring(R - w * 0.6, w * 0.7);
  P.fill(out.slice(1), { cut: inn.slice(1), col: [0.55, 0.8, 1.35], add: 0.6, a1: 0.45 * a, wob: 3 });
  P.line(out, [w * 0.42, w * 0.42], [1.5, 1.8, 2.1], { a1: a, wob: 3 });
  P.line(ring(R + w * 1.3, w), [w * 0.14, w * 0.14], INK, { a1: 0.8 * a, wob: 0 });
  P.line(inn, [w * 0.24, w * 0.24], INK, { a1: 0.75 * a, wob: 2 });
  for (let i = 0; i < 30; i++) { const q = (i / 30) * 6.283 + hash(i + f), r0 = R + w * (1.2 + hash(i)), r1 = r0 + w * (0.8 + 2 * hash(i + 4)); P.line([[x + r0 * Math.cos(q) * 0.86, y + r0 * Math.sin(q)], [x + r1 * Math.cos(q) * 0.86, y + r1 * Math.sin(q)]], [w * 0.1, 0], "#e8f4ff", { a1: a, wob: 0 }); }
}
// the lines' furniture, near the lens: a crossarm with its stacked insulators, dark, rimmed by the night
export function crossarm(P, x, y, len, k, t, ang = 0) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const g = { col: "#0d1230", ink: INK, inkW: 4, rim: "#5f8fd8", rimW: 7 * k, rimDir: [-0.2, -1] };
  P.fill([at(0, -14 * k), at(len, -14 * k), at(len, 14 * k), at(0, 14 * k)].map(([px, py]) => [px, py, 1]), g);
  for (let u = 40 * k; u < len - 20 * k; u += 92 * k) {
    for (const [v, r] of [[-24, 19], [-42, 15], [-57, 11]]) P.fill(oval(...at(u, v * k), r * k, 9 * k, 12), { ...g, col: "#1f4a66" });
    P.line([at(u, -64 * k), at(u + 90 * k, -82 * k + 8 * Math.sin(t * 6 + u))], [4 * k, 3 * k], INK);
  }
}
// a whip antenna with its stubs and a red lamp
export function antenna(P, x, y, h, t) {
  const sway = 4 * Math.sin(t * 2.3);
  P.line([[x, y], [x + sway * 0.4, y - h * 0.55], [x + sway, y - h]], [13, 8, 4], INK);
  for (const [k, w] of [[0.5, 62], [0.66, 46], [0.82, 30]]) { P.line([[x - w + sway * k, y - h * k + 4], [x + w + sway * k, y - h * k - 4]], [6, 6], INK); P.line([[x - w + sway * k, y - h * k + 1], [x + w + sway * k, y - h * k - 7]], [2, 2], "#5f8fd8"); }
  P.fill(oval(x + sway, y - h, 9), { col: Math.sin(t * 5) > 0 ? [2.6, 0.5, 0.3] : "#5a1a22", ink: INK, inkW: 2.4 });
}
// a parapet standing in water: the city's lamps laid down its face
export function wetLedge(P, x0, x1, y, t) {
  parapet(P, x0, x1, y, t);
  for (let i = 0; i < 30; i++) {
    const x = mix(x0, x1, hash(i * 4.7 + 1)), h = 26 + 90 * hash(i + 2), w = 3 + 7 * hash(i + 9), sw = 5 * Math.sin(t * 2.4 + i);
    P.line([[x, y + 28], [x + sw, y + 28 + h * 0.5], [x - sw, y + 28 + h]], [w, w * 0.7, 0], i % 3 ? "#e8a526" : "#5fb8e8", { a1: 0.55 });
  }
}

// a power line from a to b that sags and hums
export function wire(P, a, b, sag, t, hum, w = 4, seed = 0) {
  const q = Array.from({ length: 13 }, (_, i) => { const u = i / 12, s = Math.sin(u * Math.PI); return [mix(a[0], b[0], u), mix(a[1], b[1], u) + sag * s + hum * s * Math.sin(u * 21 + t * 47 + seed), 1]; });
  P.line(q, [w, w, w], INK);
  P.line(q.map(([x, y]) => [x, y - w * 0.4]), [w * 0.3, w * 0.3], "#5c7fb4", { a1: 0.8 });
}
// the line pole: two crossarms, ceramic insulators, a transformer can
export function pole(P, x, y, h, t, hum = 1) {
  const g = { ink: INK, inkW: 3, shade: "#070a18", shadeW: 16, light: [-0.8, -0.4], rim: "#6f97d0", rimW: 6, rimDir: [-0.9, -0.3] };
  P.fill([[x - 13, y - h, 1], [x + 13, y - h, 1], [x + 20, y, 1], [x - 20, y, 1]], { ...g, col: "#1a2344", tex: 0.5 });
  [[0.95, 130], [0.82, 100]].forEach(([k, w], j) => {
    const Y = y - h * k;
    P.fill(box(x - w, Y - 8, 2 * w, 15), { ...g, col: "#222d55" });
    P.line([[x - w * 0.6, Y + 6], [x - 8, Y + 52]], [5, 5], "#141b38");
    P.line([[x + w * 0.6, Y + 6], [x + 8, Y + 52]], [5, 5], "#141b38");
    for (const u of [-0.9, -0.5, 0.5, 0.9]) {
      for (const [dy, r] of [[-14, 8], [-23, 6], [-30, 4]]) P.fill(oval(x + w * u, Y + dy, r, 5, 8), { col: "#6fc4d8", ink: INK, inkW: 1.8, wob: 0 });
      if (hum > 0.6 && hash(Math.floor(t * 12) + u * 7 + j * 13) > 0.72) P.fill(oval(x + w * u, Y - 30, 11, 11, 8), { col: [1.8, 1.6, 0.5], add: 1, soft: 9, wob: 0 });
    }
  });
  P.fill(box(x + 12, y - h * 0.68, 50, h * 0.18), { ...g, col: "#2a3762" });
  for (const k of [0.65, 0.59, 0.53]) P.line([[x + 14, y - h * k], [x + 60, y - h * k]], [3, 3], INK);
}
// a rooftop edge: coping stone, the wall under it, its drain stains
export function parapet(P, x0, x1, y, t) {
  P.fill(box(x0, y + 20, x1 - x0, 240), { col: "#10173a", col2: "#070a1c", grad: [0, y + 20, 0, y + 200], ink: INK, inkW: 3.4, tex: 0.6 });
  for (let x = x0 + 40; x < x1; x += 92) P.line([[x, y + 34], [x - 4, y + 90 + 50 * hash(x)]], [5, 0], "#050716", { a1: 0.9 });
  P.fill([[x0, y - 4, 1], [x1, y - 4, 1], [x1, y + 22, 1], [x0, y + 22, 1]], { col: "#34497c", ink: INK, inkW: 3.4, tex: 0.5, shade: "#1c2852", shadeW: 12, light: [0, -1] });
  P.line([[x0, y - 2], [x1, y - 2]], [3, 3], "#a8c8f2");
  for (let x = x0 + 130; x < x1; x += 210) P.line([[x, y - 3], [x + 5, y + 22]], [3, 3], INK);
  for (let i = 0; i < 26; i++) { // rain breaking on the stone
    const f = Math.floor(t * 12) + i, X = mix(x0, x1, hash(f * 3.1)), r = 3 + 7 * hash(f + 8);
    P.line([[X - r, y - 4 - r], [X, y - 3], [X + r, y - 5 - r * 0.8]], [0, 2, 0], "#bcd8ff", { a1: 0.75 });
  }
}
// a roof water tank on its legs
export function tank(P, x, y, k) {
  const g = { ink: INK, inkW: 3 * Math.min(1, k + 0.3), shade: "#080c1e", shadeW: 40 * k, light: [-0.8, -0.5], rim: "#7aa4de", rimW: 7 * k, rimDir: [-0.9, -0.4] };
  for (const u of [-70, -20, 30, 70]) P.line([[x + u * k, y - 90 * k], [x + u * 1.2 * k, y]], [9 * k, 9 * k], INK);
  P.line([[x - 80 * k, y - 10 * k], [x + 34 * k, y - 80 * k]], [4 * k, 4 * k], INK);
  P.line([[x + 80 * k, y - 10 * k], [x - 24 * k, y - 80 * k]], [4 * k, 4 * k], INK);
  P.fill(box(x - 86 * k, y - 230 * k, 172 * k, 140 * k), { ...g, col: "#1d2950", tex: 0.6 });
  for (const v of [-205, -160, -115]) P.line([[x - 86 * k, y + v * k], [x, y + (v + 8) * k], [x + 86 * k, y + v * k]], [4 * k, 4 * k, 4 * k], INK);
  P.fill([[x - 96 * k, y - 228 * k, 1], [x, y - 292 * k, 1], [x + 96 * k, y - 228 * k, 1]], { ...g, col: "#2b3b6c" });
}
// a street lamp in perspective: foot (x, y), height h, arm toward the road
export function lamp(P, x, y, h, dir, on) {
  const w = Math.max(1.2, h * 0.028), hx = x + dir * h * 0.22, hy = y - h * 0.98;
  if (on > 0) {
    P.fill([[hx - h * 0.06, hy], [hx + h * 0.06, hy], [hx + h * 0.36, y], [hx - h * 0.36, y]], { col: [1, 0.72, 0.12], add: 1, a1: 0.16 * on, soft: h * 0.1, wob: 0 });
    P.fill(oval(hx, y, h * 0.4, h * 0.08), { col: [1.2, 0.85, 0.15], add: 1, a1: 0.45 * on, soft: h * 0.09, wob: 0 });
  }
  P.line([[x, y], [x, y - h * 0.9], [x + dir * h * 0.08, y - h], [hx, hy]], [w * 1.4, w, w, w], INK);
  P.fill(oval(hx, hy + w, h * 0.075, h * 0.032), { col: on > 0 ? [2.4, 2.0, 0.8] : "#2c3c68", ink: INK, inkW: Math.min(2.5, w * 0.6), wob: 0 });
  if (on > 0) P.fill(oval(hx, hy + w, h * 0.22), { col: [1.3, 0.95, 0.2], add: 1, a1: 0.5 * on, soft: h * 0.2, wob: 0 });
}
// the tower face, turned from the lens. The current runs across it right to left; each window blows out as it passes.
// front: the sheet x the current has reached
export function facade(P, t, front, t0, speed, wave, deep = 0.26) {
  const COLS = 9, ROWS = 6, W = 190, H = 150;
  const warp = (x, y) => { const u = (x - 640) / 640, k = 1 / (1 - deep * Math.min(1.1, u)); return [640 + (x - 640) * k * 0.9 - 40, 372 + (y - 372) * k, k]; };
  // the shock shoves the wall out along its rim
  const shove = (X, Y, s) => {
    if (!wave) return [X, Y, s];
    const dx = (X - wave.x) / 0.86, dy = Y - wave.y, d = Math.hypot(dx, dy) || 1, k = 96 * wave.a * Math.exp(-(((d - wave.R) / wave.w) ** 2));
    return [X + (dx / d) * k, Y + (dy / d) * k, s];
  };
  P.with((x, y) => shove(...warp(x, y)), () => {
    P.fill(box(-300, -220, 1900, 1200), { col: "#1a2650", col2: "#0d1434", grad: [1300, 0, -100, 700], ink: INK, inkW: 4, tex: 0.5 });
    for (let c = 0; c <= COLS; c++) {
      const x = -220 + c * W - 22;
      P.fill(box(x, -220, 30, 1200), { col: "#263766", ink: INK, inkW: 2.6, shade: "#111a3c", shadeW: 16, light: [-1, 0] });
      P.line([[x + 3, -220], [x + 3, 980]], [2.4, 2.4], "#6f95cf", { a1: 0.8 });
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = -200 + c * W, y = -90 + r * H, cx = x + 72, cy = y + 52, id = r * 17 + c * 5;
      const passed = cx > front, age = passed ? t - t0 - (1270 - cx) / speed - 0.05 * hash(id) - 0.02 * Math.abs(r - 3) : -1;
      const win = box(x, y, 146, 108);
      P.fill(box(x - 8, y + 108, 162, 14), { col: "#3a5288", ink: INK, inkW: 2.4 });
      if (age < 0) {
        P.fill(win, { col: "#070c20", col2: "#1d3160", grad: [x, y + 108, x + 146, y], hard: 0.4, ink: INK, inkW: 4 });
        P.line([[x + 16, y + 74], [x + 70, y + 14]], [0, 9, 0], "#4c74b8", { a1: 0.6 });
        P.line([[x + 73, y], [x + 73, y + 108]], [5, 5], INK);
        continue;
      }
      // some are punched clean out: a black room, a few long teeth of glass left in the frame, a curtain dragged out after it
      if (age > 0.1 && hash(id + 55) > 0.64) {
        P.fill(win, { col: "#080a1e", col2: "#231a34", grad: [x, y, x, y + 108], ink: INK, inkW: 4 });
        for (let i = 0; i < 2 + Math.floor(3 * hash(id + 3)); i++) {
          const top = hash(id + i * 11) > 0.5, X = x + 18 + 110 * hash(id + i * 4), Y = top ? y : y + 108, long = 12 + 66 * hash(id + i * 6) ** 2, wide = 8 + 30 * hash(id + i * 8);
          P.fill([[Math.max(x, X - wide), Y, 1], [X + 30 * (hash(id + i) - 0.5), Y + (top ? long : -long), 1], [Math.min(x + 146, X + wide * 0.6), Y, 1]], { col: "#8fb4ee", col2: "#35538f", grad: [X, Y, X, Y + (top ? long : -long)], ink: INK, inkW: 1.6 });
        }
        if (hash(id + 12) > 0.5) { const f = 8 * Math.sin(t * 13 + id); P.fill([[x + 4, y, 1], [x + 40, y, 1], [x - 26 + f, y + 62], [x - 70 + f, y + 128, 1], [x - 40 + f, y + 66]], { col: "#c9591c", ink: INK, inkW: 2, shade: "#7a2c14", shadeW: 14 }); }
        continue;
      }
      P.fill(win, { col: "#e8960c", col2: "#ffdc5c", grad: [x, y + 108, x, y], hard: 0.7, jag: 10, ink: INK, inkW: 4 });
      // someone's curtain, blind, plant or lamp
      const room = Math.floor(hash(id + 40) * 5);
      if (room === 0) P.fill([[x, y, 1], [x + 40, y, 1], [x + 22, y + 60], [x + 30, y + 108, 1], [x, y + 108, 1]], { col: "#c9591c", shade: "#7a2c14", shadeW: 16 });
      else if (room === 1) for (let j = 0; j < 4; j++) P.line([[x + 6, y + 10 + j * 13], [x + 140, y + 8 + j * 13 + 9 * hash(id + j)]], [5, 5], "#c9731c");
      else if (room === 2) { P.line([[cx + 20, y], [cx + 20, y + 30]], [3, 3], INK); P.fill([[cx + 20, y + 26], [cx + 42, y + 48, 1], [cx - 2, y + 48, 1]], { col: "#a2451a", ink: INK, inkW: 2 }); }
      else if (room === 3) { P.fill(box(x + 100, y + 86, 26, 22), { col: "#7a2c14" }); for (const [dx, dy] of [[-18, -26], [2, -40], [20, -22]]) P.line([[x + 113, y + 88], [x + 113 + dx * 0.4, y + 88 + dy], [x + 113 + dx, y + 92 + dy]], [6, 4, 0], "#5a3a20"); }
      // no two panes go the same way: teeth left in the frame, a web of cracks still holding, one great slab hanging
      const kind = Math.floor(hash(id + 91) * 3);
      if (kind === 1) {
        const o = [x + 30 + 86 * hash(id + 7), y + 24 + 60 * hash(id + 8)], n = 5 + Math.floor(4 * hash(id + 5));
        const ends = Array.from({ length: n }, (_, i) => { const q = ((i + 0.6 * hash(id + i * 5)) / n) * 6.283; return [clamp(o[0] + 130 * Math.cos(q), x, x + 146), clamp(o[1] + 130 * Math.sin(q), y, y + 108)]; });
        const mid = ends.map((e, i) => [mix(o[0], e[0], 0.3 + 0.35 * hash(id + i * 2)) + 18 * (hash(id + i) - 0.5), mix(o[1], e[1], 0.3 + 0.35 * hash(id + i * 2)) + 18 * (hash(id + i + 3) - 0.5), 1]);
        ends.forEach((e, i) => { P.line([o, mid[i], e], [6, 3.5, 1.5], INK, { wob: 0 }); if (hash(id + i * 9) > 0.62) P.line([mid[i], mid[(i + 1) % n]], [3, 1.4], INK, { wob: 0 }); });
        P.fill(oval(...o, 9 + 8 * hash(id + 6), 8, 7), { col: "#10193a", ink: INK, inkW: 2 });
      } else if (kind === 2) {
        const l = hash(id + 6) > 0.5, X = (v) => (l ? x + v : x + 146 - v);
        P.fill([[X(0), y, 1], [X(62 + 40 * hash(id)), y, 1], [X(34), y + 46, 1], [X(52), y + 62, 1], [X(0), y + 108, 1]], { col: "#7fa4e0", col2: "#35538f", grad: [x, y, x + 146, y + 108], hard: 0.6, ink: INK, inkW: 3 });
        P.line([[X(8), y + 70], [X(44), y + 8]], [0, 6, 0], "#e8f4ff", { wob: 0 });
      }
      for (let i = 0; i < (kind === 1 ? 2 : 3 + Math.floor(7 * hash(id + 2))); i++) {
        const u = i / 9, side = i % 4, q = side === 0 ? [x + 146 * hash(id + i), y] : side === 1 ? [x + 146, y + 108 * hash(id + i + 1)] : side === 2 ? [x + 146 * hash(id + i + 2), y + 108] : [x, y + 108 * hash(id + i + 3)];
        const to = [mix(q[0], cx, 0.1 + 0.55 * hash(id + i + u) ** 2), mix(q[1], cy, 0.1 + 0.55 * hash(id + i + 9) ** 2)];
        P.fill([[q[0] - (side % 2 ? 0 : 14), q[1] - (side % 2 ? 14 : 0), 1], [...to, 1], [q[0] + (side % 2 ? 0 : 14), q[1] + (side % 2 ? 14 : 0), 1]], { col: "#8fb4ee", ink: INK, inkW: 1.6 });
      }
      if (age < 0.1) P.fill(oval(cx, cy, 120), { col: [2.2, 1.9, 0.9], add: 1, a1: 0.55 * (1 - age / 0.1), soft: 60, wob: 0 });
    }
    // plaster bursting out of the broken panes on either side of the beam: hard two-tone puffs, grown on twos
    for (let c = 0; c < COLS; c++) for (const r of [2, 3]) {
      const x = -200 + c * W + 72, id = r * 17 + c * 5, age = twos(t - t0 - (1270 - x) / speed - 0.05 * hash(id));
      if ((c + r) % 2 || x <= front || age < 0 || age > 0.7) continue;
      const up = r === 2 ? -1 : 1, grow = outCubic(clamp(age * 2)), R = (26 + 50 * grow) * (1 - 0.8 * clamp((age - 0.4) / 0.3));
      const X = x - 46 * grow, Y = -90 + r * H + (r === 2 ? 70 : 100) + up * 34 * grow;
      // a cloud: unequal lobes, inked round the outside of the whole of it, lit from above on each
      const lobes = [[0, 0, 0.8], [-0.85, 0.12 * up, 0.5], [0.8, -0.1, 0.56], [-0.35, 0.55 * up, 0.55], [0.4, 0.5 * up, 0.4], [-1.35, -0.2 * up, 0.24]].map(([dx, dy, k], j) => [X + dx * R, Y + dy * R, k * R * (0.85 + 0.3 * hash(id + j))]);
      for (const [x1, y1, m] of lobes) P.fill(oval(x1, y1, m + 3.5), { col: INK, wob: 0 });
      for (const [x1, y1, m] of lobes) P.fill(oval(x1, y1, m), { col: "#7d78a8", wob: 0 });
      for (const [x1, y1, m] of lobes) P.fill(oval(x1 - m * 0.16, y1 - m * 0.24, m * 0.68), { col: "#d9cfd2", wob: 0 });
    }
  });
  // the glass, thrown at the lens: bigger and faster as it comes
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const cx = -200 + c * W + 72, cy = -90 + r * H + 52, id = r * 17 + c * 5;
    if (cx <= front) continue;
    const age = t - t0 - (1270 - cx) / speed - 0.05 * hash(id) - 0.02 * Math.abs(r - 3);
    if (age < 0 || age > 1.1 || (r + c) % 2) continue;
    const [sx, sy, k] = warp(cx, cy), d = outCubic(clamp(age * 1.3));
    for (let i = 0; i < 11; i++) {
      const a = hash(id + i * 3) * 6.283, far = (60 + 300 * hash(id + i * 7)) * d * k;
      const X = sx + Math.cos(a) * far + (sx - 640) * d * 0.5, Y = sy + Math.sin(a) * far + 240 * age * age, s = (8 + 44 * hash(id + i) ** 2) * k * (0.5 + 1.2 * d) * (1 - 0.7 * age), th = a + age * 8 * (hash(id + i + 2) - 0.5);
      if (s < 2) continue;
      shard(P, X, Y, s, th, id * 7 + i);
    }
    burst(P, age, sx, sy, 6, 340 * k, "#ffe9a0", id);
  }
}
