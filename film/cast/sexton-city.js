// The cathedral from high up, big as a city: six galleries of doors on each side, bridges across the drop, a crossing with more
// galleries behind it. And the one flat wall of it, seen side on, that the strike is played against.
import { clamp, hash } from "../fx.js";
import { mixc } from "../painter.js";
import { beast, thing } from "./sexton-dark.js";
import { INK } from "./sexton-keys.js";

const FOG = "#7a5578", TIER = 480, BAY = 380, WX = 1100, Z1 = -600, BAYS = 22, TIERS = 6, END = Z1 + BAYS * BAY + 900;
const CROSS = [8, 9]; // bays where the wall opens on a transept
const BRIDGES = [[1500, 2400, 90], [2700, 1440, 80], [4000, 480, 70], [5300, 1920, 80]];

const circle = (x, y, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// one tier of one bay on the wall at X: stone, an arched door standing open, what is in it, the gallery's ledge
function cell(P, p, X, s, z, j, t, haze, near) {
  const y = j * TIER, c = (col) => mixc(col, FOG, haze), h = hash(z * 0.13 + j * 7.7 + s);
  const q = (u, v, k) => p(X, y + v, z + u, k);
  const [cx, cy] = q(BAY / 2, TIER / 2), size = p.k(z, X) * TIER;
  if (cx < -size - 60 || cx > 1340 + size || cy < -size - 60 || cy > 780 + size) return;
  const step = 16, iw = Math.max(0.5, Math.min(3, p.k(z, X) * 5));
  P.fill([q(0, 0, 1), q(0, TIER, 1), q(BAY, TIER, 1), q(BAY, 0, 1)], { step, col: c(j % 2 ? "#5d4479" : "#523a6e"), col2: c("#2a1b42"), grad: [...q(0, TIER).slice(0, 2), ...q(0, 0).slice(0, 2)], ink: INK, inkW: iw * 0.6 });
  const arch = (g) => [q(80 - g, 26, 1), q(80 - g, 250), q(130 - g / 2, 340), q(190, 392 + g, 1), q(250 + g / 2, 340), q(300 + g, 250), q(300 + g, 26, 1)];
  const lit = h < 0.3;
  P.fill(arch(26), { step, col: c("#9c84ae"), col2: c("#574273"), grad: [...q(190, 400).slice(0, 2), ...q(190, 0).slice(0, 2)], ink: INK, inkW: iw });
  P.fill(arch(0), { step, col: lit ? [1.5, 0.92, 0.42] : c("#06020c"), col2: lit ? c("#7a3c7c") : c("#2a1050"), grad: [...q(190, 60).slice(0, 2), ...q(190, 380).slice(0, 2)], ink: INK, inkW: iw * 0.8 });
  // the leaf, swung out into the gallery from its far jamb
  const leaf = (u, v, k) => p(X - s * u * 0.8, y + v, z + 300 - u * 0.6, k);
  if (hash(z + j * 3.1) > 0.12) P.fill([leaf(0, 26, 1), leaf(0, 250), leaf(60, 350), leaf(110, 390, 1), leaf(200, 260), leaf(200, 26, 1)], { step, col: c("#6d4a63"), col2: c("#2e1b3a"), grad: [...leaf(0, 200).slice(0, 2), ...leaf(200, 200).slice(0, 2)], hard: 0.7, ink: INK, inkW: iw, rim: "#e6b25c", rimW: iw * 1.6, rimDir: [-s, -0.4] });
  // what is coming out of it: each in its own time, held by the doorway until it steps out onto the ledge
  if (!lit && h > 0.42 && haze < 0.65 && p.depth(X, z) > near) { // closer than this one of them is a shapeless wall across the lens
    const r = hash(z * 0.37 + j * 5.3 + s), born = 2.4 + 0.9 * r, e = clamp((t - born) / 0.3);
    if (e > 0) {
      const walks = r > 0.3, out = walks ? clamp((t - born - 0.1) / 0.75) : 0, kind = 1 + (Math.floor(h * 977) % 4), k = p.k(z, X) * (kind === 4 ? 0.8 : 1);
      const [fx, fy] = p(X - s * (20 + 50 * out), y + 26 + (kind === 4 ? 190 : 0) - (1 - e) * 130, z + 190);
      const door = arch(0).map(([x, yy]) => [x, yy, 1]);
      const inside = out > 0.05 ? P : { bend: (a, b) => P.bend(a, b), fill: (a, o) => P.fill(a, { clip: door, ...o }), line: (a, w, col, o) => P.line(a, w, col, { clip: door, ...o }) };
      beast(inside, { kind, x: fx, y: fy, s: k, t, seed: j + Math.floor(z), g: Math.floor(t * 4 + r * 7) % 2 ? 1 : 0.1, face: -s, detail: 0, rim: ["#d9a6ff", "#f2d0ff", "#a890ff"][Math.floor(r * 30) % 3] });
    }
  }
  // the ledge, its brass rail and posts
  const L = (u, v, d) => p(X - s * d, y + v, z + u);
  P.fill([[...L(0, 26, 0), 1], [...L(BAY, 26, 0), 1], [...L(BAY, 26, 110), 1], [...L(0, 26, 110), 1]], { step, col: c("#b59cb8"), ink: INK, inkW: iw * 0.6 });
  P.fill([[...L(0, 26, 110), 1], [...L(BAY, 26, 110), 1], [...L(BAY, -18, 110), 1], [...L(0, -18, 110), 1]], { step, col: c("#3a2a55"), ink: INK, inkW: iw * 0.6 });
  if (p.k(z, X) > 0.1) {
    for (let u = 20; u < BAY; u += 90) P.line([L(u, 26, 110), L(u, 92, 110)], [iw, iw], c("#241636"));
    P.line([L(0, 92, 110), L(BAY, 92, 110)], [iw * 1.6, iw * 1.6], c("#e0ad55"));
  }
}

function pier(P, p, s, z, haze) {
  const X = s * WX, c = (col) => mixc(col, FOG, haze), F = X - s * 150, top = TIERS * TIER + 400;
  if (p.depth(F, z) < 120) return;
  const [x0] = p(F, 0, z), [x1] = p(X, 0, z);
  if (Math.max(x0, x1) < -200 || Math.min(x0, x1) > 1480) return;
  P.fill([p(F, 0, z, 1), p(F, top, z, 1), p(F, top, z + 90, 1), p(F, 0, z + 90, 1)], { step: 16, col: c("#43305f"), col2: c("#1d1130"), grad: [...p(F, top / 2, z).slice(0, 2), ...p(F, 0, z).slice(0, 2)], ink: INK, inkW: 1.6 });
  P.fill([p(X, 0, z, 1), p(X, top, z, 1), p(F, top, z, 1), p(F, 0, z, 1)], { step: 16, col: c("#a08ab0"), col2: c("#3f2e5c"), grad: [...p(X, top * 0.7, z).slice(0, 2), ...p(X, 0, z).slice(0, 2)], ink: INK, inkW: 1.6, rim: "#f0bd66", rimW: Math.max(1, p.k(z, X) * 24), rimDir: [-s, 0] });
}

function bridge(P, p, z, y, th, haze, t, n) {
  const c = (col) => mixc(col, FOG, haze), X = WX;
  const under = [-1, -0.8, -0.5, -0.2, 0, 0.2, 0.5, 0.8, 1].map((u) => p(u * X, y - th - 330 * u * u, z));
  P.fill([[...p(-X, y, z), 1], [...p(X, y, z), 1], [...under[8], 1], ...under.slice(1, -1).reverse(), [...under[0], 1]], { step: 16, col: c("#6d5489"), col2: c("#2b1b45"), grad: [...p(0, y, z).slice(0, 2), ...p(0, y - 300, z).slice(0, 2)], hard: 0.6, ink: INK, inkW: 2.4, rim: "#f0bd66", rimW: 5, rimDir: [0, 1] });
  P.fill([p(-X, y, z - 160, 1), p(X, y, z - 160, 1), p(X, y, z, 1), p(-X, y, z, 1)], { step: 16, col: c("#c3a4b4"), ink: INK, inkW: 1.6 });
  for (let u = -X + 60; u < X; u += 130) P.line([p(u, y, z - 160), p(u, y + 80, z - 160)], [p.k(z) * 16 + 0.6, p.k(z) * 16 + 0.6], c("#1d1030"));
  P.line([p(-X, y + 82, z - 160), p(X, y + 82, z - 160)], [p.k(z) * 26 + 1, p.k(z) * 26 + 1], c("#e6b25c"));
  // lamps on the rail, and something walking the deck
  for (const u of [-0.55, 0.1, 0.7]) {
    const [lx, ly] = p(u * X, y + 130, z - 160), r = p.k(z) * 34;
    P.fill(circle(lx, ly, r * 3, r * 3, 10), { col: [1.6, 0.9, 0.3], add: 1, soft: r * 2.4, a1: 0.5 });
    P.fill(circle(lx, ly, r * 0.6, r, 8), { col: [2.4, 1.8, 0.8] });
  }
  const [bx, by] = p((hash(z) - 0.5) * 1500, y, z - 80);
  beast(P, { kind: [2, 1, 3, 2][n], x: bx, y: by, s: p.k(z) * 0.8, t, seed: Math.floor(z), g: 0.5 + 0.5 * Math.sin(t * 4 + z), face: n % 2 ? 1 : -1, detail: 0, rim: "#d9a6ff" });
}

// the whole city, far to near
export function city(P, p, t, near = 0) {
  const fz = (z) => clamp((z - 1800) / (END - 1800)) * 0.82;
  // the floor of it, far below
  P.fill([p(-2400, 0, 300, 1), p(-2400, 0, END, 1), p(2400, 0, END, 1), p(2400, 0, 300, 1)], { col: "#1c102f", col2: "#8f6670", grad: [...p(0, 0, 1800).slice(0, 2), ...p(0, 0, END).slice(0, 2)], ink: INK, inkW: 1.4, tex: 0.5 });
  for (let z = 1200; z < END; z += 330) P.line([p(-WX, 0, z), p(WX, 0, z)], [p.k(z) * 9 + 0.5, p.k(z) * 9 + 0.5], "#100820", { a1: 0.8 });
  for (let x = -880; x <= 880; x += 220) P.line([p(x, 0, 900), p(x, 0, END)], [p.k(1600) * 8, 0.5], "#100820", { a1: 0.6 });
  const run = (x0, x1, z0, z1) => P.fill([p(x0, 0, z0, 1), p(x0, 0, z1, 1), p(x1, 0, z1, 1), p(x1, 0, z0, 1)], { col: "#c59258", col2: "#f4cf8a", grad: [...p(0, 0, z0).slice(0, 2), ...p(0, 0, END).slice(0, 2)], a1: 0.75 });
  run(-90, 90, 900, END);
  run(-2200, 2200, Z1 + CROSS[0] * BAY + 260, Z1 + CROSS[0] * BAY + 480);
  // the far gable, the needed door burning in it
  const c = (col) => mixc(col, FOG, 0.6), top = TIERS * TIER;
  const gate = (g) => [[-500 - g, 0, 1], [-500 - g, 1300], [-300 - g, 1900], [0, 2200 + g, 1], [300 + g, 1900], [500 + g, 1300], [500 + g, 0, 1]].map(([x, y, k]) => p(x, y, END, k));
  P.fill(gate(150), { col: c("#c3a0a6"), ink: INK, inkW: 1.6 });
  P.fill(gate(0), { col: [2.2, 1.55, 0.75], col2: [2.6, 2.3, 1.7], grad: [...p(0, 2200, END).slice(0, 2), ...p(0, 300, END).slice(0, 2)] });
  P.fill(gate(60), { col: [1.4, 0.9, 0.4], add: 1, soft: 40, a1: 0.5 });
  const [rx, ry] = p(0, top - 100, END), R = 480 * p.k(END);
  P.fill(circle(rx, ry, R, R), { col: "#e8a860", col2: "#6c3c96", grad: [rx, ry - R, rx, ry + R], ink: INK, inkW: 1.6 });
  for (let i = 0; i < 8; i++) P.line([[rx, ry], [rx + R * Math.cos(i * 0.785), ry + R * Math.sin(i * 0.785)]], [1.6, 1.6], INK);
  for (let i = BAYS; i >= 0; i--) {
    const z = Z1 + i * BAY, haze = fz(z);
    for (const s of [-1, 1]) {
      // behind the crossing, another whole wall of galleries further out
      if (CROSS.includes(i)) for (const dz of [BAY, 0]) for (let j = 0; j < TIERS; j++) cell(P, p, s * 2100, s, z + dz, j, t, clamp(haze + 0.3), near);
      else if (p.depth(s * (WX - 160), z) > 120) for (let j = 0; j < TIERS; j++) cell(P, p, s * WX, s, z, j, t, haze, near);
      pier(P, p, s, z, haze);
    }
    BRIDGES.forEach(([bz, y, th], n) => { if (bz >= z && bz < z + BAY) bridge(P, p, bz, y, th, fz(bz), t, n); });
  }
}

// the wall side on: two galleries of doors behind the keeper, their floor running out at y = 560
export function elevation(P, t, g) {
  const arch = (x, y0, w, h) => [[x - w / 2, y0, 1], [x - w / 2, y0 - h * 0.6], [x - w * 0.34, y0 - h * 0.86], [x, y0 - h, 1], [x + w * 0.34, y0 - h * 0.86], [x + w / 2, y0 - h * 0.6], [x + w / 2, y0, 1]];
  const quad = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
  P.fill(quad(-200, -260, 1480, 562), { col: "#3a2857", col2: "#1a0f2e", grad: [700, 420, 100, -100], ink: INK, inkW: 3, tex: 0.6 });
  for (let y = -200; y < 560; y += 74) { P.line([[-200, y], [1480, y]], [3, 3], "#150b26"); for (let x = -200 + ((y / 74) & 1) * 80; x < 1480; x += 165) P.line([[x, y], [x, y + 74]], [2.4, 2.4], "#150b26"); }
  const doors = (y0, w, h, gap, x0, big) => {
    for (let i = 0, x = x0; x < 1420; i++, x += gap) {
      const open = hash(i * 3 + y0) > 0.15;
      P.fill(arch(x, y0, w + 36, h + 26), { col: "#8d74a4", col2: "#453163", grad: [x, y0 - h, x, y0], ink: INK, inkW: 3, rim: "#e6b25c", rimW: 8, rimDir: [x < 700 ? 1 : -1, -0.3] });
      P.fill(arch(x, y0, w, h), { col: "#05020a", col2: "#2c1050", grad: [x, y0 - h, x, y0], ink: INK, inkW: 3 });
      if (!open) continue;
      // the leaf stands out sideways, seen almost on edge
      const d = i % 2 ? 1 : -1, e = x + d * (w / 2);
      P.fill([[e, y0, 1], [e, y0 - h * 0.62], [e + d * w * 0.3, y0 - h * 0.72, 1], [e + d * w * 0.3, y0 + 14, 1]], { col: "#6d4a63", col2: "#2b1a37", grad: [e, y0, e + d * w * 0.3, y0], ink: INK, inkW: 3, rim: "#f2bd66", rimW: 7, rimDir: [-d, -0.3] });
      for (const k of [0.16, 0.36, 0.56]) P.line([[e + 2 * d, y0 - h * k], [e + d * w * 0.29, y0 - h * k + 6]], [7, 7], "#8d6c3c");
      const lunge = ((t * 1.3 + hash(i + y0)) % 1), m = Math.sin(lunge * Math.PI);
      if (big) beast(P, { kind: 1 + ((i + 1) % 3), x: x - d * 14, y: y0, s: [0.62, 0.5, 0.62][(i + 1) % 3] * (0.85 + 0.2 * g + 0.1 * m), t, seed: i + 3, g: m, face: x < 700 ? 1 : -1, rim: "#c08cf0" });
      else thing(P, { x, y: y0, s: 0.36 + 0.03 * m, t, seed: i + 11, reach: m, face: x < 700 ? 1 : -1, detail: 0 });
    }
  };
  doors(206, 118, 230, 230, -20, false);
  P.fill(quad(-200, 206, 1480, 238), { col: "#a18ab2", col2: "#4b3a66", grad: [0, 206, 0, 238], hard: 0.8, ink: INK, inkW: 3 });
  for (let x = -180; x < 1480; x += 58) P.line([[x, 206], [x, 166]], [6, 6], "#241636");
  P.line([[-200, 166], [1480, 166]], [10, 10], "#d9a755");
  doors(562, 176, 290, 318, 70, true);
  for (let x = -90; x < 1480; x += 318) { P.fill(quad(x - 30, -260, x + 30, 562), { col: "#7b6394", col2: "#2c1e47", grad: [x - 30, 0, x + 30, 0], hard: 0.8, ink: INK, inkW: 3, rim: "#f0bd66", rimW: 7, rimDir: [x < 700 ? 1 : -1, 0] }); P.fill(quad(x - 44, 530, x + 44, 566), { col: "#a18ab2", ink: INK, inkW: 3 }); }
  P.fill(quad(-200, 562, 1480, 900), { col: "#4a3360", col2: "#160d28", grad: [0, 562, 0, 780], ink: INK, inkW: 4, tex: 0.5 });
  for (const y of [586, 622, 674, 748]) P.line([[-200, y], [1480, y]], [3, 3], "#160d26");
  for (let x = -600; x < 1900; x += 190) P.line([[640 + (x - 640) * 0.55, 562], [640 + (x - 640) * 1.45, 800]], [2.4, 4], "#160d26");
}
