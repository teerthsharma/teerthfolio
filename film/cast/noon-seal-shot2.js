// Shot 2, the lighthouse (one huge place). Light: the sunk sun, then one window. Moving: the tilt, pages rising, the push through the window.
import { hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { drift, dusk, LOOK, tower, windowAt } from "./noon-seal-kit.js";
import { INK, ring } from "./noon-seal.js";
import { spark } from "./noon-seal-shot1.js";

const X = 760, Y = 790, H = 730, HZ = 650;

// long evening cloud banks, lit from underneath
export function banks(P, t, list) {
  for (const [x0, y, w, h, i] of list) {
    const x = x0 + t * (6 + 4 * i), q = [[x - w, y, 1]];
    for (let j = 0; j <= 7; j++) q.push([x - w * 0.8 + (j / 7) * w * 1.6, y - h * (0.35 + 0.65 * hash(i * 9 + j)) * Math.sin(Math.PI * (0.1 + (0.8 * j) / 7)) * (j % 2 ? 1 : 0.6)]);
    q.push([x + w, y, 1], [x + w * 0.3, y + h * 0.16], [x - w * 0.4, y + h * 0.1]);
    P.fill(q, { col: "#4a2466", col2: "#e86a6a", grad: [x, y - h * 0.4, x, y + h * 0.22], hard: 0.75, jag: 10, tex: 0.25 });
    P.line([[x - w * 0.82, y + h * 0.05], [x - w * 0.2, y + h * 0.15], [x + w * 0.5, y + h * 0.1], [x + w * 0.94, y]], [0, 6, 4, 0], [1.25, 0.72, 0.42]);
  }
}
// one palm, a black cut-out with a warm edge: foot, crown height, lean, size
export function palmTree(P, x, y, h, lean, t, s = 1) {
  const cx = x + lean, cy = y - h, q = [[x, y], [x + lean * 0.25, y - h * 0.5], [cx, cy]];
  P.line(q, [46 * s, 30 * s, 20 * s], "#150a2c");
  P.line(q.map(([a, b]) => [a - 9 * s, b]), [8 * s, 6 * s, 4 * s], "#e87a62", { a1: 0.7 });
  for (let i = 0; i < 8; i++) {
    const a = -3.3 + i * 0.52 + 0.25 * hash(i + x), L = (190 + 90 * hash(i * 3 + x)) * s, sway = 0.05 * Math.sin(t * 3 + i + x);
    const mid = [cx + 0.55 * L * Math.cos(a + sway), cy + 0.55 * L * Math.sin(a + sway) - 24 * s], tip = [cx + L * Math.cos(a + sway), cy + L * Math.sin(a + sway) * 0.6 + 70 * s];
    const under = [mid[0] + 4 * s, mid[1] + 46 * s];
    P.fill([[cx, cy, 1], [mid[0], mid[1]], [...tip, 1], [mix(under[0], tip[0], 0.6), mix(under[1], tip[1], 0.3), 1], [mix(under[0], tip[0], 0.25), under[1], 1], [under[0], under[1] - 14 * s, 1], [mix(cx, under[0], 0.5), mix(cy, under[1], 0.5) + 10 * s, 1]], { col: "#170c30", col2: "#2a1244", grad: [cx, cy, tip[0], tip[1]], wob: 1.6 });
    if (Math.sin(a) < 0.1) P.line([[cx, cy - 3], mid, tip], [3 * s, 4 * s, 0], "#e87a62", { a1: 0.75 });
  }
  for (const [u, v] of [[-10, 8], [12, 12], [2, 24]]) P.fill(ring(cx + u * s, cy + v * s, 13 * s), { col: "#150a2c" });
}
// the courses of the wall, seen as the lens comes near
function bricks(P, a1) {
  const w = (v) => H * (0.135 - 0.05 * v);
  for (let j = 0; j < 46; j++) {
    const v = 0.3 + j * 0.0052, y = Y - v * H;
    P.line([[X - w(v), y], [X, y + 1.2], [X + w(v), y]], [0.55, 0.55, 0.55], "#9a5a72", { a1: 0.55 * a1, wob: 0.1 });
    for (let i = -8; i < 8; i++) { const x = X + ((i + (j % 2) * 0.5 + 0.1 * hash(i + j * 31)) / 8) * w(v); P.line([[x, y], [x, y - H * 0.0052]], [0.45, 0.45], "#9a5a72", { a1: 0.5 * a1, wob: 0.05 }); }
  }
}
// what is behind the lit glass: shelves, one candle, the barman holding it
function within(P, wx, wy, t, dim) {
  const hw = H * 0.015, hh = H * 0.029, arch = [[wx - hw, wy + hh, 1], [wx - hw, wy - hh * 0.3], [wx, wy - hh], [wx + hw, wy - hh * 0.3], [wx + hw, wy + hh, 1]], o = { clip: arch, wob: 0 };
  const at = (u, v) => [wx + u * hw, wy + v * hh];
  P.fill([[wx - 1400, wy - 900, 1], [wx + 1400, wy - 900, 1], [wx + 1400, wy + 900, 1], [wx - 1400, wy + 900, 1]], { col: "#3a1244", a1: 0.62 * dim, cut: arch, wob: 0 });
  P.line([...arch, arch[0]], [hw * 0.9, hw * 0.9], [0.45, 0.22, 0.05], { add: 1, soft: hw * 0.45, a1: dim, wob: 0 });
  P.fill(arch, { col: [1.25, 0.66, 0.22], col2: [0.14, 0.04, 0.13], grad: [...at(0.25, 0.2), ...at(-0.9, -0.9)], wob: 0 });
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 17; i++) { const u = -1 + i / 8.5, v = -0.5 + r * 0.36; P.line([at(u, v), at(u, v - 0.13 - 0.13 * hash(i + r * 19))], [hw * 0.08, hw * 0.08], ["#4a1c34", "#24244c", "#6a3416"][(i + r) % 3], { ...o, a1: 0.85 }); }
    P.line([at(-1.1, -0.5 + r * 0.36), at(1.1, -0.5 + r * 0.36)], [hw * 0.07, hw * 0.07], "#1c0c22", o);
  }
  const [cx, cy] = at(0.34, 0.22), f = 1 + 0.2 * Math.sin(t * 37);
  P.fill(ring(cx, cy, hw * 0.6), { col: [1.0, 0.5, 0.12], add: 1, soft: hw * 0.55, ...o });
  const head = (u, v, rx, ry) => ring(...at(u, v), rx * hw, ry * hh, 16);
  P.fill([at(-0.86, 1.1), at(-0.72, 0.62), at(-0.42, 0.42), at(-0.1, 0.62), at(0.06, 1.1)], { col: "#1a0a24", ...o });
  P.fill(head(-0.36, 0.3, 0.34, 0.2), { col: "#1a0a24", ...o });
  for (const s of [-1, 1]) {
    P.line([at(-0.36, 0.34), at(-0.36 + s * 0.22, 0.4), at(-0.36 + s * 0.3, 0.64)], [hw * 0.11, hw * 0.08, 0], "#c8721c", o);
    const q = head(-0.36 + s * 0.14, 0.26, 0.11, 0.062); P.line([...q, q[0]], [hw * 0.035, hw * 0.035], [1.8, 1.3, 0.5], o);
  }
  P.line([at(0.34, 0.62), at(0.34, 0.3)], [hw * 0.14, hw * 0.13], "#ffe4b8", o);
  P.fill([[cx, cy - hh * 0.17 * f, 1], at(0.43, 0.22), at(0.34, 0.3), at(0.25, 0.22)], { col: [2.6, 1.9, 0.7], ...o });
  P.line([at(0.02, 0.56), at(0.34, 0.5)], [hw * 0.2, hw * 0.15], "#1a0a24", o);
  P.line([at(0, -1), at(0, -0.36)], [hw * 0.07, hw * 0.07], INK, o);
  P.line([...arch, arch[0]], [hw * 0.16, hw * 0.16], INK, { wob: 0 });
}

export function shot2(F, t) {
  const up = smooth(0, 0.6, t), to = smooth(0.55, 0.8, t), into = inCubic(ramp(0.66, 0.98, t)), [wx, wy] = windowAt(X, Y, H), lit = ramp(0.46, 0.54, t);
  const cam = { x: mix(mix(700, 690, up), wx, to), y: mix(mix(536, 330, up), wy, to), zoom: mix(1.14, 1.06, up) + 0.55 * to + 14.5 * into };
  const near = { x: 640 + (cam.x - 690) * 1.5, y: 360 + (cam.y - 390) * 1.4, zoom: 1 + (cam.zoom - 1.06) * 1.7 };
  dusk(F, t, { h: HZ, night: 0.06 + 0.3 * up, cam });
  F.cels((P) => {
    P.fill(ring(300, HZ, 420, 190), { col: [0.5, 0.2, 0.07], add: 1, soft: 170, wob: 0 });
    P.fill(Array.from({ length: 15 }, (_, i) => [300 + 92 * Math.cos(Math.PI * (1 + i / 14)), HZ + 8 * up + 92 * Math.sin(Math.PI * (1 + i / 14))]), { col: [2.2, 1.25, 0.5], col2: [1.7, 0.55, 0.3], grad: [300, HZ - 90, 300, HZ] });
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14); P.fill([[300, HZ, 1], [300 + 900 * Math.cos(a - 0.025), HZ + 900 * Math.sin(a - 0.025), 1], [300 + 900 * Math.cos(a + 0.025), HZ + 900 * Math.sin(a + 0.025), 1]], { col: [0.14, 0.055, 0.035], add: 1, soft: 20, wob: 0 }); }
    banks(P, t, [[150, 540, 250, 90, 1], [1060, 500, 300, 110, 2], [520, 420, 190, 44, 3], [1180, 300, 210, 40, 4]]);
    for (let i = 0; i < 9; i++) P.line([[300 - 90 + 30 * hash(i) + 9 * Math.sin(t * 8 + i), HZ + 10 + i * 9], [300 + 90 - 40 * hash(i + 2) + 9 * Math.sin(t * 8 + i), HZ + 10 + i * 9]], [0, 5, 0], [1.4, 0.66, 0.34], { a1: 1 - i / 12 });
    for (let i = 0; i < 4; i++) { const x = 330 + i * 62 + 70 * t, y = 250 + 34 * hash(i) - 30 * t + 10 * i, s = 9 + 6 * hash(i + 4), w = Math.sin(twos(t) * 19 + i * 2) * s * 0.7; P.line([[x - s * 2, y - w], [x - s, y - 3], [x, y + 3], [x + s, y - 3], [x + s * 2, y - w]], [0, 3.6, 4, 3.6, 0], "#1c0c30"); }
  }, cam);
  F.cels((P) => drift(P, t, 24, 40, 20, { lx: wx, ly: wy, rise: 70, a1: 0.9 }), cam);
  F.cels((P) => {
    // the rock it stands on, the surf round it
    const rock = [[470, 900], [520, 812], [590, 800], [630, 768], [700, 786], [770, 770], [850, 790], [900, 772], [950, 816], [1060, 900]];
    P.fill(rock, { col: "#5a2c5c", col2: "#180b30", grad: [720, 770, 800, 860], hard: 0.6, jag: 16, tex: 0.3, ink: INK, inkW: 5, rim: "#ff9a6a", rimW: 9, rimDir: [-0.8, -0.6] });
    for (const [x, y] of [[560, 816], [900, 800], [690, 800], [800, 812]]) P.line([[x, y], [x + 20, y + 22], [x + 8, y + 60]], [0, 5, 0], INK, { a1: 0.7 });
    for (let i = 0; i < 12; i++) { const x = 440 + i * 56 + 8 * Math.sin(t * 6 + i), y = 848 + 8 * hash(i); P.line([[x - 30, y], [x, y - 10 - 5 * Math.sin(t * 7 + i)], [x + 30, y]], [0, 7, 0], "#ffd8d0", { a1: 0.75 }); }
    tower(P, X, Y, H, { lit: lit * (1 + 0.12 * Math.sin(t * 31)) });
    // the low sun's edge down its left side
    P.line([[X - H * 0.135, Y - 4], [X - H * 0.093, Y - H * 0.84]], [7, 5], [1.5, 0.72, 0.4], { a1: 0.85 });
    if (to > 0) bricks(P, to);
    if (lit > 0) within(P, wx, wy, t, smooth(0.66, 0.92, t));
  }, cam);
  const ping = t - 0.48;
  if (ping > 0 && ping < 0.24) F.cels((P) => { spark(P, wx, wy, 150 * Math.sin((Math.PI * ping) / 0.24)); const q = ring(wx, wy, 20 + 500 * outCubic(ping / 0.24)); P.line([...q, q[0]], [6, 6], [1.6, 1.1, 0.5], { a1: 1 - ping / 0.24 }); }, cam);
  F.cels((P) => {
    P.fill([[-200, 820], [-200, 690], [40, 676], [190, 706], [330, 760], [380, 820]], { col: "#160a2e", rim: "#b85070", rimW: 7, rimDir: [0.3, -1], ink: "#160a2e", inkW: 1 });
    palmTree(P, 30, 800, 560, 110, t);
    palmTree(P, -110, 780, 340, -10, t, 0.8);
    palmTree(P, 1300, 800, 430, -80, t, 0.9);
  }, near);
  F.cels((P) => drift(P, t, 7, 90, 90, { clear: [380, 1100], rise: 130, lx: wx, ly: wy }));
  return { ...LOOK, bloom: 0.5, knee: 0.95, zoomBlur: 0.07 * inCubic(ramp(0.7, 0.86, t)) * (1 - ramp(0.9, 1.0, t)), fade: 0.22 * ramp(0.94, 1.0, t) };
}
