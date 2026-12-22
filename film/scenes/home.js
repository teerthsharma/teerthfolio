// Hallvard the Still. The pup on its snow becomes the old sea-raider; a lifetime of war goes by in ink; the knife sinks
// and the sea goes still; an army parts round one open hand; fourteen beacons answer. Then the pup again.
import * as H from "../cast/hallvard.js";
import { raider } from "../cast/hallvard-war.js";
import { beacon, crest, DEEP, FJORD, longship, PAPER, sheet, skerry, smash, spray, standing, wall } from "../cast/hallvard-fjord.js";
import { act, burst, clamp, hash, inCubic, outCubic, ramp, shake, slash, smooth, twos } from "../fx.js";
import { mix, mixc, rgb } from "../painter.js";

export const dur = 18;
export const fps = 24;
const HOME = 17.2;
const BEACONS = 14; // the landed contributions; lib/film/home.js takes the word from the data
const PUP = [646, 576]; // the pup in the plates
const SPOT = [633, 684, 430]; // where the hero stands up out of it: boots, height
const INK = "#1a1128";
const HITS = [[2.2, 24, 0.22], [4.95, 14], [5.42, 15], [6.03, 18], [6.55, 12], [8.3, 11], [11.5, 40, 0.3], [11.85, 34, 0.32], [12.75, 30, 0.4], [14.92, 9]];

const ellipse = (x, y, rx, ry, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const fjord = (F, t, o = {}) => {
  const { h = 505, sun = 1000, reveal = -1, night = 0, calm = 0.15, x = 640, y = 360, zoom = 1 } = o;
  F.sky("FJORD", { t, k: calm, b: [h, sun, reveal, night], x, y, zoom, blend: reveal >= 0 ? "over" : null });
};
const gulls = (P, t, x, y, n, s) => {
  for (let i = 0; i < n; i++) { const X = x + 190 * (hash(i + 3) - 0.5) * n * 0.4 + 26 * (t % 40), Y = y + 70 * (hash(i + 9) - 0.5), w = s * (0.6 + hash(i)), f = Math.sin(twos(t) * 9 + i * 2) * w * 0.45; P.line([[X - w, Y - f], [X - w * 0.45, Y - w * 0.3], [X, Y], [X + w * 0.45, Y - w * 0.3], [X + w, Y - f]], [0, 3, 1.6, 3, 0], INK); }
};
// flakes of dawn light drifting on the wind
function motes(P, t, n, a1 = 1) {
  for (let i = 0; i < n; i++) {
    const x = ((hash(i) * 1400 - t * (30 + 80 * hash(i + 2))) % 1400 + 1400) % 1400 - 60, y = hash(i + 4) * 720 + 16 * Math.sin(t * 2 + i), r = 1 + 2.8 * hash(i + 8) ** 2;
    P.fill(ellipse(x, y, r * 1.7, r, 6), { col: [1.7, 1.35, 0.7], add: 0.5, a1: a1 * (0.4 + 0.6 * hash(i + 6)), wob: 0 });
  }
}

// ---- the change: one drawing seen three ways ------------------------------------------------------------------------------------
const lum = (c) => { const [r, g, b] = rgb(c); return clamp(0.3 * r + 0.59 * g + 0.11 * b); };
// run a drawing with every fill and line recoloured; a map that returns nothing drops the layer
function recolour(P, fill, line, draw) {
  const f0 = P.fill, l0 = P.line;
  P.fill = (pts, o = {}) => { const q = fill(o); if (q) f0.call(P, pts, q); };
  P.line = (pts, w, col, o = {}) => { const q = line(col, o); if (q) l0.call(P, pts, w, q, o); };
  try { draw(); } finally { P.fill = f0; P.line = l0; }
}
const paint = (map, o) => ({ ...o, col: map(o.col ?? "#000000"), col2: o.col2 && map(o.col2), shade: o.shade && map(o.shade), rim: o.rim && map(o.rim), ink: map(o.ink ?? "#120d12") });
// made of light, w 0..1, and every drawn line still in it
function inLight(P, w, draw) {
  if (w <= 0.01) return draw();
  const lit = (c) => { const l = lum(c); return rgb(c).map((v, i) => mix(v, mix([1.05, 0.6, 0.16][i], [1.3, 1.2, 0.92][i], l), w)); };
  const burnt = (c) => mixc(c, "#a84a14", w);
  recolour(P, (o) => ({ ...paint(lit, o), ink: burnt(o.ink ?? "#120d12") }), (c) => (lum(c) < 0.22 ? burnt(c) : lit(c)), draw);
}
// two tones, the figure's own parts cut apart by the background colour
function twoTone(P, bg, fg, draw) {
  const faint = (o) => o.add || o.soft > 1 || (o.a1 ?? 1) < 0.7, tone = (c) => (lum(c) > 0.55 ? bg : fg);
  recolour(P, (o) => { if (faint(o)) return; const col = tone(o.col ?? "#000000"); return { z: o.z, clip: o.clip, cut: o.cut, clipZ: o.clipZ, col, ink: col === fg ? bg : fg, inkW: (o.inkW ?? 0) * 1.8, inkV: 0.3, wob: o.wob }; }, (c, o) => (faint(o) ? undefined : tone(c)), draw);
}
function card(P, t, bg, fg, [cx, cy], draw) {
  P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: bg, wob: 0 });
  for (let i = 0; i < 46; i++) { const a = i * 0.1366 + 0.09 * hash(i + Math.floor(t * 24)), r = 250 + 190 * hash(i + 7), at = (d, o) => [cx + Math.cos(a + o) * d, cy + Math.sin(a + o) * d, 1]; P.fill([at(r, 0), at(1500, -0.012 - 0.03 * hash(i)), at(1500, 0.012 + 0.03 * hash(i + 2))], { col: fg, wob: 0 }); }
  twoTone(P, bg, fg, draw);
}
// ribbons of light wound round the spot
function ribbons(P, t, k, a1) {
  if (a1 <= 0.01) return;
  for (let i = 0; i < 7; i++) {
    const a0 = i * 0.9 + t * 7, y0 = PUP[1] + 70 - 300 * k * hash(i + 2), rx = 110 + 90 * hash(i), q = Array.from({ length: 9 }, (_, j) => { const a = a0 + j * 0.34; return [PUP[0] + rx * Math.cos(a), y0 + 26 * Math.sin(a) - j * 9]; });
    P.line(q, [0, 11 * a1, 0], [2.2, 1.55, 0.6], { add: 0.4, a1, wob: 1 });
  }
}

// the plate's doorway, painted back without the resting pup, so that there is never a second one behind the drawn one
function doorway(P, g) {
  const flat = (q) => q.map(([x, y]) => [x, y, 0]);
  P.fill([[603, 490, 1], [699, 491, 1], [698, 516, 1], [603, 516, 1]], { col: "#f9c379", wob: 0 });
  for (const [a, b, c, w] of [[[640, 489], [672, 494], [700, 505], 7], [[668, 488], [690, 493], [704, 499], 4]]) P.line([a, b, c], [w, w, w], "#f4eeee", { wob: 0 });
  P.fill(flat([[588, 586], [712, 586], [722, 602], [748, 626], [732, 654], [694, 654], [642, 646], [588, 630], [574, 606]]), { col: "#f6ecee", soft: 7, wob: 0 });
  const arch = [[546, 589, 1], [545, 582], [548, 562], [555, 546], [567, 530], [586, 512], [608, 501], [630, 497], [651, 498], [671, 503], [693, 512], [713, 528], [725, 546], [731, 562], [735, 584], [729, 590, 1]];
  P.fill(arch, { col: "#74bfe8", col2: "#478fda", grad: [556, 520, 728, 580], hard: 0.35, wob: 0 });
  P.line([[558, 588], [560, 562], [573, 538], [596, 517], [622, 509], [652, 508], [684, 518], [706, 537], [719, 560], [721, 588]], [9, 9, 8, 7, 9], "#5ba2dc", { a1: 0.85, wob: 0 });
  P.fill([[572, 589, 1], [573, 570], [578, 557], [590, 538], [608, 526], [630, 519], [653, 519], [675, 525], [693, 538], [704, 557], [708, 589, 1]], { col: "#141438", col2: "#291a2e", grad: [640, 530, 640, 590], wob: 0 });
  if (g < 0.4) P.fill(ellipse(652, 640, 50, 12), { col: "#8d9fe9", a1: 0.75 * (1 - g / 0.4), soft: 10, wob: 0 });
}

// ---- the war, in ink on paper --------------------------------------------------------------------------------------------------
// the burning ship breaks its back: two halves of one drawing, each cut at the same splintered line, the fire between them
const BREAK = [[-30, -460], [-52, -300], [-16, -250], [-48, -130], [-14, -90], [-58, -40], [-20, -12], [-46, 60], [-30, 120]];
function breaking(P, t, crack) {
  const ship = () => longship(P, 560, 590, 1.25, { t, col: "#1a0c18" });
  if (crack <= 0) return ship();
  // the gap: black water seen through the hull, splinters across it
  P.fill([[540, 90], [470, 380], [505, 470], [448, 560], [500, 640], [486, 745], [575, 740], [560, 650], [606, 580], [552, 500], [600, 420], [640, 90]].map(([x, y]) => [515 + (x - 515) * crack, y, 1]), { col: "#14060e" });
  for (const s of [-1, 1]) {
    const an = s * 0.27 * crack, half = [...BREAK.map(([x, y]) => [x, y, 1]), [s * 600, 120, 1], [s * 600, -460, 1]], f = P.fill, l = P.line;
    P.with((px, py) => { const dx = px - 515, dy = py - 650; return [515 + dx * Math.cos(an) - dy * Math.sin(an) + s * 66 * crack, 650 + dx * Math.sin(an) + dy * Math.cos(an)]; }, () => {
      P.fill = (q, o) => f.call(P, q, { ...o, clip: half }); P.line = (q, w, c, o = {}) => l.call(P, q, w, c, { ...o, clip: half });
      try { ship(); } finally { P.fill = f; P.line = l; }
      const edge = BREAK.slice(3).map(([x, y]) => [560 + 1.25 * x + s * 3, 590 + 1.25 * y, 1]);
      P.line(edge, [2, 5, 4, 5, 2], [1.7, 0.6, 0.12], { wob: 2 });
      for (let i = 0; i < edge.length - 1; i++) { const [x, y] = edge[i], L = 40 + 30 * hash(i + s * 7); P.fill([[x, y - 12, 1], [x - s * L, y + 8, 1], [x, y + 16, 1]], { col: i % 2 ? "#6a3420" : "#2a1018", ink: INK, inkW: 3 }); }
    });
  }
}
// three dry brush strokes flicked across the cut; the next card always shows between them
const STROKES = [[[-80, 250], [520, 40], [1380, 170]], [[1360, 300], [700, 470], [-90, 420]], [[-60, 700], [640, 520], [1360, 610]]];
function brush(P, age, n) {
  if (age < -0.032 || age > 0.048) return;
  const mx = n % 2 ? 1280 : 0, my = n % 4 > 1 ? 720 : 0, W = [1, 0.7, 1.35, 0.85, 1.1][n % 5];
  const u = (age + 0.032) / 0.08, head = outCubic(u * 1.6), tail = inCubic(u);
  if (head - tail < 0.05) return;
  // every other cut is flicked down the frame, not across it
  P.with((x, y) => { const X = mx ? mx - x : x, Y = my ? my - y : y; return n % 2 ? [Y * (1280 / 720), X * (720 / 1280)] : [X, Y]; }, () => STROKES.slice(0, n % 3 === 1 ? 2 : 3).forEach(([a, b, c], i) => {
    const at = (v, off) => { const p = [0, 1].map((k) => (1 - v) ** 2 * a[k] + 2 * v * (1 - v) * b[k] + v * v * c[k]); return [p[0] + off * 0.18, p[1] + off]; };
    const path = (off, from, to) => [0, 0.34, 0.68, 1].map((v) => at(mix(from, to, v), off));
    P.line(path(0, tail, head), [0, 66 * W, 52 * W, 6], INK, { wob: 7 });
    for (let j = 0; j < 8; j++) {
      const off = (j - 3.5) * 17 + 8 * (hash(i * 9 + j) - 0.5), from = tail + 0.12 * hash(j + i * 3), to = head + 0.1 * (hash(j * 5 + i) - 0.5);
      if (to > from) P.line(path(off, from, to), [0, 5 + 13 * hash(i + j * 7), 3, 0], INK, { wob: 4 });
    }
  }));
}
function sword(P, x0, y0, ang, len, k) {
  const c = Math.cos(ang), s = Math.sin(ang);
  P.with((px, py) => [x0 + px * c - py * s, y0 + px * s + py * c], () => {
    const blade = [[0, -30 * k], [len * 0.82, -20 * k], [len, 0, 1], [len * 0.82, 20 * k], [0, 30 * k]];
    P.fill(blade, { col: "#efe6d2", col2: "#8d8598", grad: [0, -26 * k, 0, 26 * k], hard: 0.97, ink: INK, inkW: 7, inkV: 1.2 });
    P.line([[20, 0], [len * 0.8, 0]], [8 * k, 2], "#5a526c", { clip: blade });
    for (const u of [0.28, 0.33, 0.62]) P.line([[len * u, -34 * k], [len * u - 12, -6 * k], [len * u + 4, 4 * k]], [0, 6, 0], INK, { clip: blade });
    P.fill([[-18, -84 * k], [20, -92 * k], [14, 0], [20, 92 * k], [-18, 84 * k], [-8, 0]], { col: INK, rim: "#d9a94a", rimW: 7 });
    P.fill([[-150, -20 * k], [-10, -22 * k], [-10, 22 * k], [-150, 20 * k]], { col: "#3a1c20", ink: INK, inkW: 5 });
    for (let i = 0; i < 6; i++) P.line([[-140 + i * 22, -20 * k], [-126 + i * 22, 20 * k]], [5, 5], INK);
    P.fill(ellipse(-168, 0, 26, 30 * k, 10), { col: "#b8873a", ink: INK, inkW: 5, shade: "#5a3a18", shadeW: 16 });
  });
}
// a round war shield with a painted quarter, an iron rim and a boss; below ground it is buried
function boarded(P, x, y, r, an, i, ground) {
  const c = Math.cos(an), s = Math.sin(an), turn = (u, v, k) => [x + u * c - v * s, Math.min(ground ?? 1e4, y + u * s + v * c), k ?? 0];
  const disc = (R, n = 22) => Array.from({ length: n }, (_, j) => turn(R * Math.cos((j / n) * 6.283), R * Math.sin((j / n) * 6.283)));
  P.fill(disc(r), { col: "#4a4258", col2: "#1a1024", grad: [x, y - r, x, y + r], hard: 0.5, ink: INK, inkW: 7, rim: "#f0d8a8", rimW: 9, rimDir: [-0.3, -0.95] });
  const face = disc(r * 0.82);
  P.fill(face, { col: ["#9a2f2c", "#b8873a", "#46305c"][i % 3], col2: "#2a1024", grad: [x, y - r, x, y + r], hard: 0.45, ink: INK, inkW: 3, tex: 0.6 });
  for (const q of [[[0, 0], [r, 0], [r, -r], [0, -r]], [[0, 0], [-r, 0], [-r, r], [0, r]]]) P.fill(q.map(([u, v]) => turn(u, v, 1)), { clip: face, col: "#e8dcc4", a1: 0.85, tex: 0.6 });
  for (const v of [-0.42, 0.1, 0.52]) P.line([turn(-r * 0.8, v * r), turn(0, (v + 0.03) * r), turn(r * 0.8, v * r)], [0, 3.4, 0], INK, { clip: face });
  P.line([turn(r * 0.1, -r * 0.95), turn(-r * 0.02, -r * 0.6), turn(r * 0.14, -r * 0.36), turn(r * 0.03, -r * 0.14)], [9, 6, 3, 0], INK);
  P.fill(disc(r * 0.25, 12), { col: "#c9a45a", col2: "#5a3a18", grad: [x, y - r * 0.25, x, y + r * 0.25], hard: 0.55, ink: INK, inkW: 4 });
  for (let j = 0; j < 8; j++) { const [bx, by] = turn(r * 0.91 * Math.cos(j * 0.785), r * 0.91 * Math.sin(j * 0.785)); if (ground === undefined || by < ground - 4) P.fill(ellipse(bx, by, r * 0.04, r * 0.04, 6), { col: "#f6d98a", ink: INK, inkW: 1.6 }); }
  if (ground !== undefined) P.line([[x - r * 1.2, ground], [x, ground - 6], [x + r * 1.2, ground + 2]], [0, 16, 0], INK, { wob: 6 });
}
// a torn banner on a leaning pole, beating in the wind
function banner(P, t, x, y, len, h, k) {
  const wave = (u, v) => [x - u * len, y + v * h * (1 - u * 0.25) + Math.sin(u * 7 - t * 17 + k * 2) * 34 * u + u * 40];
  const U = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const cloth = [...U.map((u) => [...wave(u, 0), u === 1 ? 1 : 0]), [...wave(0.72, 0.24), 1], [...wave(1.06, 0.42), 1], [...wave(0.66, 0.6), 1], [...wave(0.94, 0.94), 1], ...U.slice(0, 5).reverse().map((u) => [...wave(u * 0.9, 1), 0])];
  P.line([[x + 6, y - 40], [x + 70, y + 640]], [15, 18], INK);
  P.fill(cloth, { col: "#b02c36", col2: "#40101e", grad: [x, y, x - len, y + h], hard: 0.4, ink: INK, inkW: 5, jag: 40, tex: 0.6, rim: "#f0b8a0", rimW: 8, rimDir: [-0.2, -1] });
  for (const u of [0.3, 0.58]) P.line([wave(u, 0.02), wave(u + 0.07, 0.5), wave(u, 0.98)], [8, 34, 8], "#2a0a18", { clip: cloth, a1: 0.75 });
  P.line([wave(0.06, 0.5), wave(0.24, 0.3), wave(0.38, 0.52), wave(0.22, 0.72), wave(0.06, 0.5)], [9, 9, 9, 9, 9], "#e8c878", { clip: cloth });
  for (const [u, v] of [[0.5, 0.35], [0.78, 0.7]]) P.fill([wave(u, v), wave(u + 0.12, v - 0.04), wave(u + 0.05, v + 0.16)].map((p) => [...p, 1]), { col: "#140a18", clip: cloth });
}
const paper = (F, t, col, cx, cy, r, seed, cam) => F.sky("PAPER", { t, a: col, b: [cx, cy, r, seed], ...cam });
const WAR = [
  // blades meet
  [4.6, (F, t, a) => {
    const cam = { x: 640, y: 360, zoom: 1.04 + 0.12 * a, roll: -0.05 };
    paper(F, t, "#b3262c", 640, 360, 330 + 700 * a, 2, cam);
    F.cels((P) => {
      const g = outCubic((a - 0.27) / 0.08), in1 = (1 - g) * 330;
      sword(P, 170 - in1, 690 + in1 * 0.6, -0.56, 1020, 1.3);
      sword(P, 1140 + in1, 700 + in1 * 0.6, Math.PI + 0.6, 1020, 1.15);
      slash(P, a - 0.34, 660, 385, 0.05, 1200, 12, [2.2, 1.5, 0.5]);
      burst(P, a - 0.34, 660, 385, 40, 540, "#fff0c0", 11);
      burst(P, a - 0.34, 660, 385, 24, 420, INK, 70);
    }, cam);
  }],
  // ships burning
  [5.3, (F, t, a) => {
    const cam = { x: 620 + 40 * a, y: 360, zoom: 1.02 + 0.08 * a };
    paper(F, t, "#e2661c", 620, 400, 520 + 160 * a, 7, cam);
    const flame = (P, x, y, w, h, seed) => {
      for (const [k, col] of [[1, [1.05, 0.22, 0.06]], [0.68, [1.5, 0.62, 0.08]], [0.36, [1.9, 1.5, 0.5]]]) {
        const f = Math.floor(t * 12) + seed, q = [[x - w * k, y, 1]];
        for (let i = 0; i < 4; i++) { const X = x + (i - 1.5) * w * 0.52 * k; q.push([X - w * 0.2 * k, y - h * k * 0.35], [X + 30 * (hash(f + i) - 0.3), y - h * k * (0.6 + 0.6 * hash(f * 3 + i)) * (i % 3 ? 1.2 : 0.8), 1], [X + w * 0.2 * k, y - h * k * 0.3]); }
        q.push([x + w * k, y, 1], [x, y + 16]);
        P.fill(q, { col, ink: k === 1 ? INK : undefined, inkW: k === 1 ? 5 : 0, wob: 5 });
      }
    };
    F.cels((P) => {
      for (const [x, y, s] of [[300, 300, 1], [640, 210, 1.3], [930, 290, 0.9]]) P.line([[x, y + 120], [x - 60, y - 20], [x - 190, y - 110], [x - 400, y - 150]], [40 * s, 110 * s, 170 * s, 60], "#33202e", { a1: 0.88, soft: 4, wob: 14 });
      flame(P, 1090, 470, 70, 150, 3);
      longship(P, 1070, 500, 0.42, { t, col: "#2a1420", dir: -1 });
      flame(P, 520, 520, 230, 340, 1);
      breaking(P, t, outCubic((a - 0.12) / 0.14));
      flame(P, 340, 590, 90, 150, 9); flame(P, 720, 586, 120, 190, 17);
      for (let i = 0; i < 5; i++) P.line([[60 + 260 * i, 620 + 22 * (i % 2)], [180 + 260 * i, 612], [300 + 260 * i, 622]], [0, 12, 0], "#e2661c");
      burst(P, a * 0.6, 560, 330, 30, 420, "#ffb23c", 5);
      const hit = a - 0.12;
      if (hit >= 0) {
        const s = 1 + 1.6 * Math.max(0, 1 - hit * 6);
        P.fill(ellipse(515, 560, 120 * s, 150 * s), { col: [1.5, 0.75, 0.2], add: 1, a1: 0.55, soft: 90, wob: 0 });
        // planks thrown end over end
        for (let i = 0; i < 9; i++) { const an = -3.3 + 3.5 * hash(i + 4), d = (190 + 520 * hash(i + 9)) * outCubic(hit * 2.6), x = 515 + Math.cos(an) * d, y = 560 + Math.sin(an) * d + 500 * hit * hit, r = an + hit * 14 * (hash(i) - 0.5), L = 34 + 44 * hash(i + 2), W = 11 + 9 * hash(i + 6), c = Math.cos(r), sn = Math.sin(r), q = (u, v) => [x + c * u - sn * v, y + sn * u + c * v, 1]; P.fill([q(-L, -W), q(L * 0.5, -W * 0.7), q(L, -W * 1.3), q(L * 0.72, 0), q(L * 1.1, W * 0.8), q(-L * 0.7, W), q(-L * 0.5, W * 0.2)], { col: "#2a1018", ink: INK, inkW: 4, rim: "#ff9a2c", rimW: 8, rimDir: [-0.2, 1] }); }
        burst(P, hit, 515, 550, 44, 620, [2.3, 1.2, 0.25], 61);
      }
    }, cam);
  }],
  // the charge he led
  [5.85, (F, t, a) => {
    const cam = { x: 640 - 50 * a, y: 370, zoom: 1.06 + 0.1 * a, roll: 0.04 };
    paper(F, t, "#c7891f", 700, 300, 400, 13, cam);
    F.cels((P) => {
      P.fill(ellipse(760, 330, 230, 230, 40), { col: "#a81f2a", tex: 0.7, wob: 9 });
      // knots of men, some close on each other's heels and some with a gap, never a ruled line
      for (let i = 0; i < 17; i++) raider(P, 40 + Math.floor(i / 3) * 250 + (i % 3) * 62 + 90 * hash(i + 14) + 160 * a, 540 + 80 * hash(i), 140 + 80 * hash(i + 4), { t: twos(t), seed: i + 40, col: "#3a2038", lean: 0.12 + 0.45 * hash(i + 21), rim: "#e8b050" });
      for (let i = 0; i < 9; i++) raider(P, -80 + Math.floor(i / 2) * 340 + (i % 2) * 120 + 330 * a + 90 * hash(i), 690 + 80 * hash(i + 2), 250 + 140 * hash(i + 6), { t: twos(t), seed: i + 3, col: "#170c1c", lean: 0.16 + 0.42 * hash(i + 33), rim: "#f0a840" });
      for (let i = 0; i < 12; i++) {
        const fly = twos(a, 24) * (1.3 + 0.7 * hash(i + 2)), u0 = 0.1 + 0.7 * hash(i + 8) + fly * 0.8, at = (u) => [-120 + 1350 * u + 120 * (hash(i + 5) - 0.5), 330 + 160 * hash(i) - 640 * u * (1 - u * 0.75)];
        const u = u0 % 1.15, A = at(u - 0.11), B = at(u - 0.055), [x, y] = at(u), an = Math.atan2(y - B[1], x - B[0]), c = Math.cos(an), sn = Math.sin(an), p = (l, v) => [x + c * l - sn * v, y + sn * l + c * v, 1];
        P.line([at(u - 0.24), at(u - 0.15), A], [0, 4, 5], "#f6e2b0", { a1: 0.6 });
        P.line([A, B, [x, y]], [3, 4.5, 5], INK); P.fill([p(30, 0), p(0, -9), p(6, 0), p(0, 9)], { col: INK });
      }
      const g = inCubic((a - 0.05) / 0.13), hit = a - 0.18, jar = hit > 0 ? 16 * Math.exp(-hit * 12) * Math.cos(hit * 70) : 0;
      for (let i = 0; i < 6; i++) boarded(P, 60 + 236 * i - 260 * (1 - g) + jar, 668 + 18 * (i % 2) + 250 * (1 - g), 128 + 14 * hash(i + 3), 0.22 * (hash(i + 6) - 0.5) - 0.4 * (1 - g), i);
      if (hit >= 0) {
        for (let i = 0; i < 5; i++) burst(P, hit, 180 + 236 * i, 590, 14, 330, i % 2 ? [2.2, 1.8, 0.9] : "#f6ead8", 140 + i);
        for (let i = 0; i < 5; i++) slash(P, hit, 180 + 236 * i, 560 + 40 * (i % 2), -1.57 + 0.5 * (hash(i) - 0.5), 300, 7, [2.2, 1.4, 0.4]);
      }
    }, cam);
  }],
  // and what was left
  [6.4, (F, t, a) => {
    const cam = { x: 640, y: 350 + 30 * a, zoom: 1.14 - 0.1 * a };
    paper(F, t, "#6c5a80", 560, 300, 470, 21, cam);
    F.cels((P) => {
      for (let i = 0; i < 22; i++) {
        const near = i > 15, x = 40 + 1220 * hash(i + 2), y = near ? 690 + 40 * hash(i) : 520 + 90 * hash(i + 6), L = near ? 420 : 150 + 90 * hash(i + 1), an = (hash(i + 12) - 0.5) * 0.8, tx = x + L * Math.sin(an), ty = y - L * Math.cos(an), s = near ? 2 : 1;
        P.line([[x, y], [tx, ty]], [7 * s, 5 * s], near ? "#140a18" : "#38253c");
        P.fill([[tx - 9 * s, ty + 8 * s], [tx + Math.sin(an) * 44 * s, ty - Math.cos(an) * 44 * s, 1], [tx + 9 * s, ty + 8 * s]], { col: near ? "#140a18" : "#38253c" });
        if (i % 3 === 0) {
          // tied at two points of the shaft, streaming from it to a swallow tail
          const on = (d) => [tx - Math.sin(an) * d * s, ty + Math.cos(an) * d * s], A = on(8), B = on(40), w = 9 * s * Math.sin(t * 5 + i), at = (dx, dy, c) => [A[0] - dx * s, A[1] + dy * s, c];
          P.fill([[...A, 1], at(30, 3 + w / s), at(66, -3), at(104, 2 - w / s, 1), at(80, 16, 1), at(100, 34 + w / s, 1), at(64, 29), at(30, 38 - w / s), [...B, 1]], { col: "#9a2a34", col2: "#541426", grad: [tx, ty, tx - 80 * s, ty], ink: "#160a18", inkW: 2.4 * s });
          for (const d of [10, 37]) P.line([[on(d)[0] - 6 * s, on(d)[1]], [on(d)[0] + 6 * s, on(d)[1] + 2]], [3 * s, 3 * s], "#160a18");
        }
      }
      for (const [x, y, len, hgt, k] of [[330, 190, 330, 180, 0], [990, 120, 400, 210, 1]]) banner(P, t, x, y, len, hgt, k);
      const drop = outCubic((a - 0.15) / 0.1);
      for (const [x, y, r, an, i] of [[150, 650, 130, -0.5, 1], [640, 700, 165, 0.38, 2], [1120, 655, 140, 0.62, 3]]) boarded(P, x, y, r, an + (i === 2 ? 0.3 * drop : 0), i + 7, y + 24);
      burst(P, a - 0.2, 650, 700, 30, 360, "#d8c4d8", 190);
      gulls(P, t * 2, 380, 170, 7, 30);
    }, cam);
  }],
];

// the knife falling into the fjord
function sinking(F, t) {
  const a = t - 8.1, hit = 0.2, down = outCubic((a - hit) / 1.7), surf = 250, cam = { x: 640, y: 290 + 190 * smooth(0.25, 1.25, a), zoom: 1.12 };
  F.sky("DEEP", { t, k: Math.exp(-Math.max(0, a - hit) * 2.2) * (a > hit), b: [surf, 0, 0, 0], ...cam });
  const y = a < hit ? surf - 30 - 1500 * (hit - a) * (hit - a) - 1600 * (hit - a) : surf - 30 + 430 * down, x = 610 + 46 * down, ang = a < hit ? 0.04 : 0.5 * Math.sin(down * 2.6);
  F.cels((P) => {
    if (a > hit) {
      for (let i = 0; i < 46; i++) { const u = hash(i), born = hit + 0.8 * hash(i + 3), age = a - born; if (age < 0) continue; const bx = x + (hash(i + 7) - 0.5) * 90 + 9 * Math.sin(age * 9 + i), by = surf + 380 * outCubic((born - hit) / 1.7) - 170 * age * (0.5 + u), r = 2 + 9 * u * u; if (by > surf + r) { P.fill(ellipse(bx, by, r, r, 8), { col: "#ffe2a8", a1: 0.16, ink: "#ffd98a", inkW: 1.6, inkA: 0.8, wob: 0 }); P.fill(ellipse(bx - r * 0.35, by - r * 0.35, r * 0.25, r * 0.25, 6), { col: "#fff6dd", wob: 0 }); } }
      for (let i = 0; i < 3; i++) { const R = 420 * outCubic((a - hit - i * 0.14) / 1.1); if (R > 8) for (const s of [-1, 1]) P.line([[610 + s * R * 0.55, surf - 6], [610 + s * R * 0.8, surf + 1], [610 + s * R, surf - 2]], [0, 6, 0], [1.8, 1.45, 0.8], { a1: clamp(1.3 - R / 340) }); }
      P.line([[610, surf], [mix(610, x, 0.6) - 16, mix(surf, y, 0.55)], [x, y - 70]], [16, 7, 0], "#ffe2a8", { a1: 0.4 * clamp(1.6 - a), soft: 5 });
    }
    P.fill(ellipse(x, y + 120, 90, 190), { col: [1, 0.72, 0.3], add: 1, a1: 0.22 * (1 - down * 0.7), soft: 80, wob: 0 });
    P.line([[x - Math.sin(ang) * 20, y + Math.cos(ang) * 20], [x - Math.sin(ang) * 300, y + Math.cos(ang) * 300]], [30, 70, 10], [1.3, 0.95, 0.45], { add: 0.8, a1: 0.45 * (a > hit), soft: 34 });
    H.seax(P, { x, y, ang, k: 0.95, glint: a > 0.9 ? Math.max(0.5, 1 - Math.abs(a - 1.02) / 0.13) : 0 });
    const u = (a - hit) / 0.25; // the splash in section: two thick tongues of water curling away from the blade, then gone
    if (u > -0.02 && u < 1) {
      const rise = Math.sin(clamp(0.2 + 0.8 * u) * 3.14);
      for (const [s, k] of [[-1, 1], [1, 0.76], [-1, 0.5], [1, 0.42]]) {
        const H1 = 150 * k * rise + 10, R = (40 + 120 * k) * (0.7 + 0.6 * u), p = (x, y, c) => [610 + s * x, surf - y, c ?? 0];
        const q = [p(8, -8, 1), p(R * 0.3, H1 * 0.42), p(R * 0.66, H1 * 0.88), p(R * 1.02, H1), p(R * 1.25, H1 * 0.8), p(R * 1.2, H1 * 0.56, 1), p(R * 1.04, H1 * 0.72), p(R * 0.84, H1 * 0.62), p(R * 0.74, H1 * 0.3), p(R * 0.96, -8, 1)];
        P.fill(q, { col: "#fff4d8", col2: "#b487a8", grad: [610, surf - H1, 610, surf + 8], hard: 0.55, ink: "#4a2c50", inkW: 3, wob: 1.4 });
        const r = (5 + 9 * k) * (1 - 0.5 * u);
        P.fill(ellipse(610 + s * R * 1.38, surf - H1 * 0.3 + 60 * u * u, r * 0.8, r, 10), { col: "#fff1cf", ink: "#4a2c50", inkW: 2.2, wob: 0 });
      }
      P.line([[610 - 190, surf + 4], [610, surf + 9], [610 + 180, surf + 3]], [0, 9, 0], "#fff1cf", { wob: 1 });
    }
    burst(P, a - hit, 610, surf - 20, 34, 300, "#fff0c8", 33);
  }, cam);
}

// the hero standing on still water, with his own image under him: drowned in the water's colour and broken by it
function mirrored(P, x, y, h, o, bend, wl = y) {
  const deep = (c) => mixc(c, "#4a2c56", 0.5), him = () => P.with(bend, () => H.figure(P, x, y, h, o));
  recolour(P, (f) => (f.add ? undefined : { ...paint(deep, f), a1: (f.a1 ?? 1) * 0.8 }), deep, () => P.with((px, py) => [px + (2 + 5 * o.ripple) * Math.sin(py * 0.16 + o.t * 3), 2 * wl - py - 2], () => { standing(P, x, y, 330, wl - y, { bare: true }); him(); }));
  for (let i = 0; i < 16; i++) { const Y = wl + 14 + i * i * 0.7 + i * 9, w = h * (0.14 + 0.26 * hash(i)), X = x + h * 0.4 * (hash(i + 3) - 0.5) + 9 * Math.sin(o.t + i); P.line([[X - w, Y], [X, Y + 1], [X + w, Y]], [0, 2 + i * 0.3, 0], i % 3 ? "#7a5474" : "#ffdca0", { a1: 0.85 }); }
  standing(P, x, y, 330, wl - y);
  him();
}

// ---- beacons -------------------------------------------------------------------------------------------------------------------
// fourteen headlands and skerries, near ones first, none level with its neighbour and water between every flame
const SITES = [[540, 628, 1.04], [1178, 592, 1.12], [702, 532, 0.8], [1046, 500, 0.76], [534, 468, 0.66], [1222, 452, 0.68], [662, 424, 0.54], [968, 420, 0.5], [566, 382, 0.42], [1134, 386, 0.44], [724, 366, 0.32], [1052, 350, 0.3], [812, 342, 0.24], [920, 336, 0.22]];
const site = (i) => SITES[i];
const lightsAt = (i) => 13.3 + i * 0.125;
// firelight washing over water and hills
function warmth(P, vx, k) {
  if (k <= 0.01) return;
  for (const [x, y, rx, ry, a] of [[vx - 170, 450, 250, 120, 0.2], [vx + 270, 450, 300, 130, 0.2], [vx, 340, 620, 90, 0.16], [vx, 590, 520, 150, 0.1]]) P.fill(ellipse(x, y, rx, ry, 24), { col: [1, 0.46, 0.12], add: 1, a1: a * k, soft: 130, wob: 0 });
}

// his back against the dawn: a round seal skull with brow, eye, whisker pad past it, one mane blown right, one plait
function fromBehind(P, t, x, y, h, rimCol = H.GOLD, fire = 0) {
  const at = H.place(x, y, h), k = at(0, 0)[2], on1 = twos(t, 24), sway = (i, a) => a * Math.sin(on1 * 5 + i * 1.3);
  P.with((px, py) => at(px + sway(py * 0.01, 14) * clamp((px - 700) / 300), py), () => {
    const [cloak, legs] = H.SILHOUETTE, o = { ink: "#0b0614", inkW: 4, rim: rimCol, rimW: 24 * k, rimDir: [0.45, -0.9] };
    const skull = ellipse(632, 256, 158, 170, 28), muzzle = [[560, 214], [508, 232], [478, 258], [444, 266], [420, 292], [420, 336], [446, 364], [498, 374], [560, 394], [600, 360]];
    const fur = [[545, 420], [735, 420], [880, 462], [985, 572], [912, 590, 1], [902, 662, 1], [830, 610, 1], [790, 678, 1], [722, 622, 1], [660, 690, 1], [600, 628, 1], [528, 676, 1], [484, 608, 1], [402, 658, 1], [378, 586, 1], [296, 588, 1], [388, 474]];
    // one gold line round the whole of him: every mass laid down fat in gold first
    for (const q of [legs, cloak, fur, skull, muzzle]) P.fill(q, { col: rimCol, ink: rimCol, inkW: 3 + 5 * k, inkV: 0 });
    P.fill(legs, { ...o, col: "#2a2038" });
    P.fill(cloak, { ...o, col: "#342254", col2: "#150b28", grad: [640, 440, 640, 1100], hard: 0.4, jag: 80 * k, tex: 0.5 });
    // deep folds: a shadow valley with a lit ridge beside it
    for (const [a, b, c] of [[[520, 560], [440, 850], [420, 1180]], [[610, 600], [600, 900], [600, 1190]], [[700, 590], [760, 880], [830, 1200]], [[790, 560], [960, 800], [1180, 950]], [[830, 500], [1040, 640], [1310, 740]]]) {
      P.line([a, b, c], [0, 46 * k + 8, 0], "#08040f", { clip: cloak });
      P.line([[a[0] + 38, a[1]], [b[0] + 52, b[1]], [c[0] + 26, c[1] - 30]], [0, 30 * k + 6, 0], mixc("#583a72", "#c06a4a", fire), { clip: cloak });
    }
    if (fire > 0) for (const [a, b, c] of [[[462, 470], [388, 760], [392, 1120]], [[818, 470], [1000, 620], [1270, 770]]]) P.line([a, b, c], [0, 40 * k + 8, 0], "#e8884a", { clip: cloak, a1: 0.8 * fire });
    P.fill(fur, { ...o, col: "#4a3656", col2: "#1e142c", grad: [820, 450, 520, 660], hard: 0.6, jag: 60 * k, tex: 0.6 });
    for (let i = 0; i < 44; i++) { const X = 350 + 580 * hash(i + 3), Y = 470 + 140 * hash(i + 9); P.line([[X, Y], [X + (X - 640) * 0.06, Y + 34 + 24 * hash(i)]], [11 * k + 3, 0], i % 3 ? "#160e22" : mixc("#8a5e68", "#d08a58", fire), { clip: fur }); }
    // cheek, whisker pad and nose past the edge of the skull: unmistakably the seal
    // foreshortened: the head is turned only a quarter away, so the snout shows short
    const snout = (draw) => P.with((X, Y) => [X < 540 ? 540 - (540 - X) * 0.72 : X, Y], draw);
    snout(() => P.fill(muzzle, { ...o, col: "#b3a8a6", col2: "#655c66", grad: [400, 270, 540, 390], hard: 0.55 }));
    // the pad is part of the cheek: no ring round it, only its own lower edge
    snout(() => {
    P.fill(ellipse(466, 322, 48, 42, 18), { col: "#f0e2d8", col2: "#b49ca8", grad: [440, 300, 490, 366], hard: 0.6, soft: 2 });
    P.line([[424, 340], [450, 364], [488, 366], [514, 346]], [0, 4, 4, 0], "#0b0614");
    for (let i = 0; i < 9; i++) P.fill(ellipse(446 + (i % 3) * 18 + 4 * (i > 2), 308 + Math.floor(i / 3) * 16, 4.2, 4.2, 6), { col: "#4a2c3c" });
    P.fill([[420, 294], [430, 270], [458, 266], [470, 280], [458, 296], [438, 298]], { col: "#1a1020", ink: "#0b0614", inkW: 3, rim: "#d9b4b8", rimW: 6 });
    for (const [sx, sy, ex, ey, i] of [[442, 318, 320, 296, 0], [444, 334, 308, 346, 1], [454, 346, 332, 408, 2], [480, 354, 410, 438, 3]]) { const w = [[sx, sy], [mix(sx, ex, 0.5), mix(sy, ey, 0.5) - 24], [ex + sway(i, 8), ey + sway(i + 2, 7)]]; P.line(w, [9, 6, 0], "#0b0614"); P.line(w, [5, 3, 0], "#fff4e2"); }
    });
    P.fill(skull, { ...o, col: "#8b8285", col2: "#4a4054", grad: [760, 120, 480, 380], hard: 0.55, tex: 0.6, rimW: 18 * k });
    for (let i = 0; i < 40; i++) { const X = 490 + 270 * hash(i + 71), Y = 180 + 220 * hash(i + 17); P.line([[X, Y], [X + 10, Y + 14]], [5, 0], i % 3 ? "#57495e" : "#c3b6b4", { clip: skull }); }
    // the crown is his seal's round skull: the cheek runs into the pad without a seam
    P.fill([[470, 286], [512, 258], [552, 262], [540, 340], [500, 368], [508, 320]], { col: "#b3a8a6", soft: 12 });
    // the far eye under its heavy white brow, narrowed and lit
    const eye = [[482, 232, 1], [506, 222], [536, 232, 1], [508, 246]];
    P.fill(eye, { col: [0.5, 1.3, 1.6], ink: "#0b0614", inkW: 5 });
    P.fill(ellipse(504, 234, 7, 11, 8), { col: "#101428", clip: eye });
    // the ear, the long scar's end on the cheek
    P.fill([[662, 262], [684, 252], [694, 270], [682, 288], [668, 280]], { col: "#8b8285", col2: "#57495e", grad: [690, 254, 664, 286], ink: "#0b0614", inkW: 3.4 });
    P.line([[670, 266], [682, 264], [680, 276]], [0, 4, 0], "#3a2c40");
    P.line([[536, 250], [526, 268], [508, 292]], [3, 9, 2], "#dbab9f");
    for (let i = 0; i < 26; i++) { const x = 500 + 100 * hash(i), y = 250 + 140 * hash(i + 40); P.line([[x, y], [x + 8, y + 18]], [4, 0], "#4a3c60", { clip: skull }); }
    // the mane: ONE mass that leaves the skull below the ear line, so the round head owns the top; blunt soft ends
    const w1 = sway(1, 20), w2 = sway(3, 26), w3 = sway(5, 22);
    const mane = [[636, 232], [716, 206], [796, 234], [890, 268], [984 + w1, 300 + w1 * 0.5], [994 + w1, 330 + w1 * 0.5], [916, 344], [990, 392], [1052 + w2, 440 + w2 * 0.4], [1040 + w2, 470 + w2 * 0.4], [900, 460], [940, 512], [968 + w3, 570 + w3 * 0.4], [936 + w3, 590 + w3 * 0.4], [830, 556], [748, 582], [690, 540], [610, 532], [566, 440], [582, 320]];
    P.fill(mane, { col: "#9d93b4", col2: "#463668", grad: [720, 220, 640, 540], hard: 0.55, jag: 30 * k, ink: "#0b0614", inkW: 4, rim: rimCol, rimW: 20 * k, rimDir: [0.5, -0.87], tex: 0.3 });
    const C = { clip: mane };
    for (const q of [[[700, 300], [880, 350], [996, 326], [900, 380], [720, 380]], [[690, 420], [890, 446], [1050, 466], [880, 490], [700, 480]], [[640, 500], [830, 530], [960, 590], [830, 570], [700, 600]]]) P.fill(q, { ...C, col: "#372856", soft: 3 });
    for (const [a, b, c, wd, col] of [[[640, 236], [820, 260], [980, 310], 20, "#e4dae8"], [[640, 280], [760, 340], [920, 350], 11, "#2c1f46"], [[660, 290], [860, 360], [1030, 448], 22, "#d4c8de"], [[640, 340], [760, 430], [890, 462], 11, "#2c1f46"], [[640, 350], [820, 450], [950, 570], 22, "#c8bcd4"], [[610, 380], [680, 480], [800, 540], 11, "#2c1f46"], [[590, 340], [600, 460], [700, 532], 16, "#d4c8de"]]) P.line([a, b, c], [0, wd, 0], col, C);
    const cap = [[476, 210], [492, 150], [546, 96], [632, 82], [718, 98], [774, 148], [794, 214], [786, 262], [720, 236], [660, 210], [590, 196], [520, 206]];
    P.fill(cap, { col: "#d8d2d4", col2: "#77728e", grad: [720, 90, 560, 230], hard: 0.55, jag: 50 * k, tex: 0.6, clip: skull, rim: rimCol, rimW: 14 * k, rimDir: [0.45, -0.9] });
    for (let i = 0; i < 16; i++) { const u = i / 15, a = [486 + 200 * u, 214 - 118 * Math.sin(u * 2.6)]; P.line([a, [a[0] + 70, a[1] - 26 + 40 * u], [a[0] + 150, a[1] + 30 + 60 * u]], [0, 3 + 5 * hash(i + 8), 0], i % 3 === 0 ? "#efe8de" : i % 3 === 1 ? "#454260" : "#0b0614", { clip: skull }); }
    for (let i = 0; i < 9; i++) { const u = i / 8; P.line([[490 + 70 * u, 200 - 96 * Math.sin(u * 2.2)], [590 + 100 * u, 96 + 70 * u * u], [736 + 44 * u + sway(i, 6), 130 + 130 * u]], [0, i % 3 ? 5 : 9, 0], i % 3 ? "#4c3e62" : "#efe8f4", { clip: skull }); }
    // the thong that holds it
    P.line([[556, 240], [604, 204], [668, 190], [736, 202], [786, 236]], [18, 30, 34, 30, 16], "#0b0614");
    P.line([[560, 239], [604, 204], [668, 190], [736, 202], [782, 235]], [9, 18, 21, 18, 8], "#8a5638");
    P.fill([[584, 190, 1], [606, 208, 1], [590, 242, 1], [566, 222, 1]], { col: "#b8873a", shade: "#6b4a1e", shadeW: 12, rim: "#f6d98a", rimW: 7 * k, ink: "#0b0614", inkW: 3.4 });
    for (const [a, b, c, i] of [[[640, 96], [760, 60], [880, 120], 0], [[680, 120], [800, 130], [900, 196], 2], [[590, 110], [620, 60], [720, 50], 4]]) { const w = [a, b, [c[0] + sway(i, 20), c[1] + sway(i + 1, 14)]]; P.line(w, [9, 5, 0], "#0b0614"); P.line(w, [5, 3, 0], "#efe8de"); }
    // the heavy white brow of the front, hooding the eye, and its hairs
    const brow = [[466, 220, 1], [480, 190], [520, 178], [562, 190], [596, 222], [588, 240, 1], [552, 222], [516, 214], [492, 222]];
    P.fill(brow, { col: "#efe8de", col2: "#aca7ba", grad: [530, 184, 530, 222], hard: 0.6, jag: 14, ink: "#0b0614", inkW: 3.4, rim: rimCol, rimW: 8 * k });
    for (let i = 0; i < 6; i++) P.line([[572 - i * 16, 226 - i * 3], [560 - i * 17, 206 - i * 2], [544 - i * 16, 198]], [3, 2, 0], "#575078", { clip: brow });
    // one plait of his own hair: one soft rope, its strands crossing inside it, no line round each turn
    const spine = (u) => [636 + 26 * Math.sin(u * 2.6) + sway(2, 16) * u, 236 + 400 * u];
    const lay = Array.from({ length: 10 }, (_, i) => { const u = i / 9; return { p: spine(u), w: 50 - 26 * u }; });
    const rope = [...lay.map(({ p: [x, y], w }, i) => [x - w - (i % 2 ? 7 : -3), y]), ...lay.map(({ p: [x, y], w }, i) => [x + w + (i % 2 ? -3 : 7), y]).reverse()];
    P.fill(rope, { col: "#aea2c2", col2: "#5c4e80", grad: [690, 300, 590, 420], hard: 0.55, ink: "#0b0614", inkW: 3.4, rim: rimCol, rimW: 9 * k, rimDir: [1, -0.4] });
    for (let i = 0; i < 9; i++) {
      const u = i / 9, [cx, cy] = spine(u), [nx, ny] = spine(u + 0.14), d = i % 2 ? 1 : -1, w = 50 - 26 * u;
      P.line([[cx + d * w, cy - 4], [cx + d * w * 0.35, cy + 30], [nx - d * w * 0.15, ny + 6]], [2, 9, 1], "#372856", { clip: rope });
      P.line([[cx + d * w * 0.85, cy - 14], [cx + d * w * 0.3, cy + 8], [nx - d * w * 0.2, ny - 16]], [0, 8, 0], "#e8e0f0", { clip: rope });
    }
    const [bx, by] = spine(1), ring = [[bx - 28, by], [bx + 28, by], [bx + 24, by + 28], [bx - 24, by + 28]];
    for (const d of [-1, 0, 1]) H.lock(P, [bx + d * 8, by + 26], [bx + d * 26 + sway(3, 8), by + 62], [bx + d * 36 + 14 + sway(5, 18), by + 118 - 18 * Math.abs(d)], 30, { col: "#a298b8", col2: "#5a4a7c", shade: "#372a58", ink: 3, rim: rimCol });
    P.fill(ring, { col: "#b8873a", ink: "#0b0614", inkW: 3.5, rim: "#f6d98a", rimW: 8 * k });
  });
}

// the climax: low and close. FIG is where he stands, PALM where the army's wave meets his flipper
const FIG = [430, 748, 600], PALM = H.place(...FIG)(1196, 370);
// a man thrown clear of the water: thick limbs, a face under an iron cap, a broad blade and the film's own round shield
function tossed(P, x, y, h, rot, i, far = 0) {
  const k = h / 100, c = Math.cos(rot) * k, s = Math.sin(rot) * k, dir = i % 2 ? -1 : 1;
  const tone = (col) => mixc(col, "#8a6cb8", 0.45 * far), ink = tone("#160a22");
  const o = (col) => ({ col: tone(col), ink, inkW: 3, rim: tone("#ffe0a0"), rimW: 4 * k, rimDir: [0, -1], wob: 0.6 });
  const at = (u, v) => [x + dir * u * c - v * s, y + dir * u * s + v * c, k];
  const limb = (q, w, col) => { P.line(q, [w + 5, w + 3, w + 2].map((v) => v * k), ink, { wob: 0.6 }); P.line(q, [w, w - 2, w - 3].map((v) => v * k), tone(col), { wob: 0.6 }); };
  P.with((u, v) => at(u, v), () => {
    for (const [hip, knee, foot] of [[[-8, 8], [-24, 30], [-46, 32]], [[9, 8], [31, 18], [33, 44]]]) { limb([hip, knee, foot], 16, "#6a5470"); P.fill(ellipse(foot[0], foot[1], 10, 8, 10), o("#4a2a20")); }
    P.fill([[-17, -32], [17, -32], [20, -4], [24, 18, 1], [-24, 18, 1], [-19, -6]], o(["#a83a44", "#4a5c96", "#8a6c38"][i % 3]));
    P.line([[-21, 4], [0, 8], [21, 4]], [7, 7, 7], tone("#e8b850"));
    // the sword arm flung up and out
    limb([[11, -24], [34, -28], [44, -48]], 13, "#8b8285");
    P.fill([[39, -52, 1], [49, -102], [59, -118, 1], [62, -99], [53, -49, 1]], o("#eef0fa"));
    P.line([[35, -54], [58, -46]], [7, 7], tone("#e8b850"));
    P.fill(ellipse(0, -48, 19, 18, 16), o("#a89ca0"));
    P.fill(ellipse(4, -41, 12, 8, 12), o("#f0e2d8"));
    for (const u of [-5, 10]) P.fill(ellipse(u, -50, 3, 3.6, 8), { col: ink, wob: 0 });
    P.fill(ellipse(5, -44, 4.5, 3.4, 8), { col: ink, wob: 0 });
    for (const [ex, ey] of [[-16, -42], [-13, -34], [23, -42], [20, -34]]) P.line([[ex < 0 ? -2 : 11, -40], [ex, ey]], [2 * k, 0], ink, { wob: 0 });
    P.fill([[-21, -53, 1], [-16, -68], [-1, -76, 1], [15, -69], [21, -54, 1], [2, -58]], o("#c4c8dc"));
    limb([[-12, -24], [-28, -18], [-34, -4]], 12, "#8b8285");
  });
  const [sx, sy] = at(-34, -4);
  boarded(P, sx, sy, 22 * k, rot, i);
}
// raiders thrown off the burst: solid shapes turning over, gone under the foam
function flung(P, t, b, [px, py]) {
  if (b < 0 || b > 1.3) return;
  [[-1.75, 900, 40, 190], [-0.42, 980, 330, 230], [0.06, 620, 250, 205]].forEach(([an, v, ahead, h], i) => {
    const x = px + ahead + Math.cos(an) * v * b * 0.9, y = py - 80 + Math.sin(an) * v * b + 760 * b * b;
    tossed(P, x, y, h * 0.8, (i % 2 ? 1 : -1) * (0.3 + 0.9 * b), i);
  });
}
// drops crossing the lens
function lensSpray(P, age, n, seed) {
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * 6.283, d = 200 + 900 * ((age * (0.7 + hash(i + seed + 3)) + hash(i + seed + 9)) % 1), x = 640 + Math.cos(a) * d * 1.1, y = 420 + Math.sin(a) * d * 0.7, r = 4 + 13 * hash(i + seed + 5) ** 2;
    P.line([[x, y], [x + Math.cos(a) * r * 7, y + Math.sin(a) * r * 4.4]], [0, r, r * 0.6], "#fff1cf", { a1: 0.9, wob: 0 });
  }
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the live island: the pup at rest
  [0, (F, t) => {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  }],
  // the world turns: paint bleeds out from the pup, the pup stands up as light, and the light peels off him
  [0.95, (F, t) => {
    const u = smooth(0.95, 1.95, t), cam = { x: mix(640, 660, u), y: mix(360, 468, u), zoom: mix(1, 1.52, u) };
    if (t >= 2.2) {
      const [bg, fg] = t < 2.24 ? ["#ffd27a", INK] : [INK, "#fff0c8"];
      F.cels((P) => card(P, t, bg, fg, [633, 470], () => H.figure(P, ...SPOT, { t: twos(t), expr: "power", wind: 1.6, pose: "knife" })), cam);
      return { bloom: 0.15, vig: 0.3, grain: 0.05, fringe: 0.012 };
    }
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    F.cels((P) => doorway(P, smooth(1.12, 2.06, twos(t, 24))), cam);
    fjord(F, t, { h: 505, sun: 1040, night: 0.28 * u, reveal: 1250 * inCubic(ramp(0.98, 1.9, t)), ...cam });
    // pup, upright pup, mane and cloak growing from it, the old man: the light leaves him before the card
    const g = smooth(1.12, 2.06, twos(t, 24)), shine = smooth(0.95, 1.15, t), w = shine * (1 - smooth(1.8, 2.1, t));
    F.cels((P) => {
      if (t >= 1.75) skerry(P, SPOT[0], SPOT[1] - 6, 420, 170, { seed: 3 });
      P.fill(ellipse(PUP[0], mix(PUP[1], 480, g), 100 + 90 * g, 90 + 180 * g), { col: [1.3, 0.85, 0.25], add: 1, soft: 90, a1: 0.5 * w, wob: 0 });
      ribbons(P, t, g, w);
      burst(P, t - 1.05, PUP[0], PUP[1], 26, 260, "#ffd27a", 90);
      burst(P, t - 2.04, PUP[0], 440, 60, 720, "#ffe2a0", 9);
      inLight(P, 0.82 * w, () => H.rise(P, ...SPOT, g, { t: twos(t), lie: 1 - smooth(0.99, 1.22, twos(t, 24)), rim: H.GOLD, expr: g < 1 ? "calm" : "power", wind: 1.6 * g, pose: g < 1 ? "rest" : "knife" }));
      motes(P, t, 40, u);
    }, cam);
    return { bloom: 0.5 - 0.1 * u, vig: 0.35 * u, grain: 0.04 * u, fringe: 0.006, flash: t >= 2.16 ? 0.85 : t < 0.99 ? 0.55 : 0, flashC: [1, 0.93, 0.7] };
  }],
  // Hallvard on his rock, the dragon ship behind him, the wind in the cloak
  [2.29, (F, t) => {
    const u = outCubic((t - 2.29) / 1.41), cam = { x: 640, y: mix(372, 350, u), zoom: mix(1.08, 1.01, u), roll: -0.035 };
    fjord(F, t, { h: 535, sun: 1060, calm: 0.2, x: 640, y: mix(376, 354, u), zoom: cam.zoom });
    F.cels((P) => {
      gulls(P, t, 850, 130, 6, 17);
      longship(P, 985 - 14 * (t - 2.4), 590 + 4 * Math.sin(t * 2), 0.86, { t, dir: -1 });
      for (let i = 0; i < 5; i++) P.line([[760 + i * 90, 618 + 9 * (i % 2)], [850 + i * 90, 612], [940 + i * 90, 620]], [0, 4, 0], "#ffe0a0", { a1: 0.8 });
      skerry(P, 390, 668, 800, 200, { seed: 11 });
      burst(P, t - 2.29, 372, 420, 50, 700, "#ffe2a0", 9);
      P.fill(ellipse(384, 678, 210, 20, 24), { col: "#140a24", a1: 0.6, soft: 8, wob: 0 });
      P.with(act(t, { x: 372, foot: 682, top: 62, snap: 3, breath: 2, keys: [[2.29, -0.03, 0.09, 0.03], [2.46, 0.045, 0, -0.04], [3.0, -0.01, 0.045, 0.045], [3.38, 0.06, 0, 0.02]] }), () => H.figure(P, 372, 682, 620, { t: twos(t), rim: H.GOLD, pose: "knife", wind: 1.6, yaw: t < 3.04 ? -0.24 : t < 3.12 ? -0.08 : 0.06, pitch: -0.05, brow: t < 3.04 ? -2 : 3 }));
      skerry(P, 80, 708, 460, 170, { seed: 31 });
      motes(P, t, 60);
    }, cam);
    return { bloom: 0.55, vig: 0.34, grain: 0.045, fringe: 0.006, };
  }],
  // his eyes. The fires are still in them
  [3.7, (F, t) => {
    const u = ramp(3.7, 4.6, t), cam = { x: 640 + 5 * u, y: 206, zoom: mix(4.1, 4.75, outCubic(u)), roll: 0.03 };
    fjord(F, t, { h: 505, sun: 760, night: 0.45 * u, x: 700, y: 330, zoom: 2.2 });
    const war = smooth(3.98, 4.35, t);
    F.cels((P) => {
      P.with(act(t, { x: 640, foot: 1240, top: 105, snap: 4, wind: 0.4, keys: [[3.7, 0, 0, 0], [4.02, -0.004, 0.016, 0], [4.36, 0.012, -0.004, 0]] }), () => H.hallvard(P, { t: twos(t, 24), close: true, fire: war, rim: war > 0.5 ? "#ff8a3c" : H.GOLD, expr: "calm", open: 0.62 + 0.28 * outCubic((t - 3.95) / 0.2), brow: mix(-12, 9, war), glow: 0.6, pose: "knife" }));
    }, cam);
    return { bloom: 0.8, vig: 0.55, grain: 0.05, fringe: 0.01, bars: 0.12, tint: [1, 1 - 0.14 * war, 1 - 0.24 * war] };
  }],
  // a lifetime of war
  [4.6, (F, t) => {
    let i = WAR.length - 1;
    while (i > 0 && WAR[i][0] > t + 1e-6) i--;
    WAR[i][1](F, t, t - WAR[i][0]);
    F.cels((P) => { WAR.slice(1).forEach(([at], n) => brush(P, t - at, n)); brush(P, t - 6.86, 3); });
    return { bloom: 0.25, vig: 0.4, grain: 0.085, fringe: 0.008, sat: 1.02 };
  }],
  // the hand. The knife. He lets go
  [6.9, (F, t) => {
    const drop = ramp(7.45, 7.95, t), q = smooth(7.45, 8.1, t);
    const cam = t < 7.2 ? { x: 470, y: 650 - 10 * ramp(6.9, 7.45, t), zoom: mix(1.86, 2.0, ramp(6.9, 7.45, t)) } : { x: mix(470, 440, smooth(7.2, 7.8, t)), y: mix(644, 684, smooth(7.2, 7.8, t)), zoom: mix(1.94, 1.66, smooth(7.2, 7.8, t)) };
    // one paw opens and turns over from the wrist; the knife slides out of it, then drops and turns
    const [, wx, wy, turnTo, gx, gy, ga] = [[0, 0, 0, 0, 0, 0, 0], [7.2, 432, 668, 0.3, 462, 612, 0], [7.29, 420, 660, 0.0, 465, 636, 0.04], [7.37, 408, 652, -0.3, 470, 668, 0.12], [7.45, 398, 640, -0.6, 474, 700, 0.2], [7.54, 394, 632, -0.75, 0, 0, 0], [7.7, 402, 650, -0.62, 0, 0, 0], [7.87, 406, 658, -0.72, 0, 0, 0], [7.99, 408, 664, -0.84, 0, 0, 0]].filter((k) => t >= k[0] - 1e-6).pop();
    // past the fingers it is its own weight: the middle of the blade falls faster and faster, a quarter turn on the way
    const an = 0.2 + 1.45 * smooth(7.5, 7.92, t), mid = 800 + 120 * drop + 420 * drop * drop;
    const blade = t < 7.5 ? { x: gx, y: gy, ang: ga } : { x: 474 + 100 * Math.sin(an) - 20 - 30 * drop, y: mid - 100 * Math.cos(an), ang: an, fall: clamp((t - 7.5) / 0.16) * (1 - 0.5 * smooth(7.8, 8, t)) };
    fjord(F, t, { h: 505, sun: 250, calm: 0.45, x: 560, y: mix(420, 470, q), zoom: 1.5 + 0.1 * q });
    const tremble = t < 7.2 ? 2.2 * (hash(Math.floor(t * 12)) - 0.5) : 0;
    F.cels((P) => {
      P.with((x, y) => [x + tremble, y + tremble * 0.6], () => P.with(act(t, { x: 640, foot: 1240, top: 105, snap: 4, wind: 0, lag: 0, breath: 1.5, keys: [[6.9, 0, 0, 0], [7.05, 0.014, 0.02, 0], [7.5, -0.016, -0.006, 0], [7.85, -0.004, 0.012, 0]] }), () => H.hallvard(P, { t: twos(t), rim: H.GOLD, expr: t < 7.15 ? "calm" : "closed", wind: mix(1.2, 0.4, ramp(6.9, 8, t)), pose: t < 7.2 ? "knife" : "let", hand: [[318, 690], [wx, wy], turnTo], blade })));
      motes(P, t, 26, 0.7);
    }, cam);
    return { bloom: 0.55, vig: 0.45, grain: 0.045, fringe: 0.006, bars: 0.08 };
  }],
  // it sinks
  [8.1, (F, t) => {
    sinking(F, t);
    return { bloom: 0.75, vig: 0.5, grain: 0.04, fringe: 0.009, fade: 0.15 * smooth(9.22, 9.33, t) };
  }],
  // and the sea goes still
  [9.35, (F, t) => {
    const u = smooth(9.35, 10.4, t), calm = smooth(9.35, 10.05, t), cam = { x: mix(470, 640, u) - 14 * (t - 9.35), y: mix(392, 366, u), zoom: mix(1.24, 1.0, u) + 0.05 * (t - 9.35) };
    fjord(F, t, { h: 432, sun: 900, calm: mix(0.35, 1, calm), ...cam });
    F.cels((P) => {
      for (let i = 0; i < 5; i++) { const R = 70 + 640 * outCubic((t - 9.0 - 0.17 * i) / 2), a1 = clamp(1.15 - R / 540) * (1 - calm * 0.5); if (a1 > 0.03 && t > 9 + 0.17 * i) { P.line([...ellipse(800, 590, R, R * 0.2, 28), [800 + R, 590]], [1, 4, 1.5, 4.5, 1], "#ffe2ac", { a1, wob: 0 }); P.line([...ellipse(800, 594, R, R * 0.2, 28), [800 + R, 594]], [2, 2], "#3a2048", { a1: a1 * 0.7, wob: 0 }); } }
      for (let i = 0; i < 3; i++) { const R = 190 + 70 * i + 260 * u, a1 = 0.8 * (1 - u) + 0.15; P.line([...ellipse(424, 552, R, R * 0.13, 28), [424 + R, 552]], [1, 3.4, 1, 3.4, 1], "#ffe2ac", { a1: a1 * (1 - i * 0.25), wob: 0 }); }
      // one slow ring still crossing the glass
      const W = 120 + 300 * (t - 9.8); if (W > 120) P.line([...ellipse(424, 556, W, W * 0.14, 36), [424 + W, 556]], [2, 4.5, 2], "#ffe2ac", { a1: 0.75 * clamp(1.6 - W / 520), wob: 0 });
      const bend = act(t, { x: 420, foot: 500, top: 164, snap: 3, breath: 3, wind: 1.2, keys: [[9.35, 0.035, 0, 0.02], [9.62, -0.012, 0.055, -0.025], [10.05, 0.004, -0.012, 0.012], [10.3, 0.026, 0.01, 0]] });
      mirrored(P, 420, 500, 336, { t: t < 10 ? twos(t, 24) : 10 + 0.55 * (Math.floor(t * 8) % 3), yaw: t < 10.22 ? -0.3 : -0.14, rim: H.GOLD, expr: t < 10.22 ? "closed" : "calm", wind: mix(2.6, 0.6, smooth(9.42, 10.2, t)), fly: 1 - smooth(9.4, 10.2, t), ripple: 1 - calm }, bend, 550);
      motes(P, t, 24, 1 - calm * 0.5);
    }, cam);
    return { bloom: 0.5, vig: 0.3, grain: 0.04, fringe: 0.004 };
  }],
  // behind him: the whole host he once led, coming over the water
  [10.45, (F, t) => {
    const a = t - 10.45, cam = { x: 640, y: 360 - 12 * a, zoom: 1.04 + 0.14 * inCubic(a / 0.85), roll: 0.05 };
    fjord(F, t, { h: 318, sun: 760, calm: 0.1, night: 0.18, ...cam });
    F.cels((P) => {
      const rush = inCubic(a / 0.85);
      for (let r = 0; r < 4; r++) {
        const y = 344 + r * r * 17 + r * 14 + a * (16 + r * 30) + rush * (10 + r * 46), h = 34 + r * 30 + a * (7 + r * 14) + rush * (6 + r * 22), n = 22 - r * 4;
        for (let i = 0; i < n; i++) {
          // in clumps, with water between them
          const x = (i / (n - 1)) * 1500 - 110 + 60 * (hash(i + r * 40) - 0.5) + 34 * Math.sin(i * 1.9 + r * 2), bob = Math.abs(Math.sin(t * 11 + i + r)) * h * 0.09;
          if (hash(i * 3 + r * 7) > 0.14) raider(P, x, y - bob + 26 * hash(i + r), h * (0.8 + 0.45 * hash(i + r * 9)), { t, seed: i + r * 31, dir: x < 640 ? 1 : -1, col: ["#b98ca0", "#a47a98", "#87628a", "#6c4e7a"][r], ink: ["#8a5e7e", "#70486c", "#543456", "#3c2444"][r], rim: "#ffe2a0", lean: 0.34 });
        }
        for (let i = 0; i < 9 - r; i++) spray(P, (i + 0.5 * hash(i + r)) * (1400 / (9 - r)) - 40, y + 12, 90 + r * 40, h * (0.5 + 0.4 * hash(i + r * 3)), t, i + r * 20, 0.9, 24);
        if (r < 3) P.fill(ellipse(700, y - h * 0.4, 1000, 40 + r * 14), { col: "#ffcf98", a1: 0.2, soft: 50, wob: 0 });
      }
      skerry(P, 400, 672, 700, 160, { seed: 5 });
      P.with(act(t, { x: 396, foot: 1014, top: 226, snap: 3, breath: 2, keys: [[10.45, -0.02, 0, 0], [10.62, 0.035, 0.012, 0.01], [10.98, -0.03, 0.045, -0.012]] }), () => fromBehind(P, t, 396, 1014, 788));
      motes(P, t * 3, 40);
    }, cam);
    return { bloom: 0.55, vig: 0.5, grain: 0.05, fringe: 0.006, bars: 0.07 };
  }],
  // one open hand: drawn back to the shoulder, swung, and out
  [11.3, (F, t) => {
    const a = t - 11.3, hit = a - 0.2, g = outCubic(hit / 0.12), cam = { x: mix(744 + 30 * a, 860, g), y: mix(408, 392, g), zoom: mix(0.98 + 0.25 * a, 1.13, g) + 0.11 * Math.max(0, hit), roll: -0.05 };
    const pose = a < 0.166 ? "gather" : hit < 0 ? "swing" : "still";
    fjord(F, t, { h: 505, sun: 1010, calm: 0.3, x: 690, y: 340, zoom: 1.25 });
    F.cels((P) => {
      for (let i = 0; i < 3; i++) { const R = 150 + 1000 * outCubic((hit - i * 0.07) / 0.55); if (hit > i * 0.07) P.line([...ellipse(1176, 390, R, R * 0.92, 40), [1176 + R, 390]], [4, 26 * clamp(1 - hit * 1.6), 4], [2.2, 1.7, 0.8], { a1: clamp(1 - hit * 1.5), add: 0.3, wob: 0 }); }
      P.with((x, y) => [x + 0.07 * Math.max(0, 900 - y), y], () => P.with(act(t, { x: 640, foot: 1240, top: 105, snap: 4, coil: 0.3, lag: 0, wind: 0, keys: [[10, 0, 0, 0], [11.28, -0.085, 0.055, -0.02], [11.48, 0.075, -0.012, 0.025]] }), () => H.hallvard(P, { t: twos(t, 24), rim: H.GOLD, expr: hit < 0 ? "calm" : "power", brow: hit < 0 ? 9 : undefined, open: hit < 0 ? 0.55 : undefined, pose, arc: pose === "swing" ? 1 : hit >= 0 ? 1 - hit / 0.2 : 0, wind: hit < 0 ? 0.7 : 1, locks: hit >= 0, yaw: hit < 0 ? -0.12 : 0.16, pitch: hit < 0 ? 0.04 : -0.03 })));
      burst(P, hit - 0.03, 1190, 360, 40, 700, "#fff0c8", 51);
      motes(P, t * 4, 40);
    }, cam);
    if (hit > 0.08) F.sky("SPEED", { t, a: "#fff2cc", aa: 0.8 * (1 - ramp(0.08, 0.4, hit)), b: [720, 360, 0.5, 0], blend: "over" });
    return { bloom: 0.6, vig: 0.35, grain: 0.05, fringe: 0.012, neg: hit >= 0.04 && hit < 0.08 ? 1 : 0, flash: hit >= 0 && hit < 0.04 ? 0.85 : 0, flashC: [1, 0.94, 0.72], zoomBlur: hit >= 0.08 && hit < 0.12 ? 0.018 : 0, zoomAt: [0.64, 0.3] };
  }],
  // the wave meets the flipper, stops dead, and bursts in two
  [11.75, (F, t) => {
    const a = t - 11.75, b = a - 0.184, px = PALM[0] + 0.09 * (FIG[1] - PALM[1]), py = PALM[1], cam = { x: 640, y: 360, zoom: 1.04 + 0.08 * smooth(0.18, 0.6, a), roll: -0.07 };
    // he leans his weight in behind the flipper
    const give = act(t, { x: FIG[0], foot: FIG[1], top: FIG[1] - FIG[2], snap: 4, lag: 0, wind: 0, keys: [[11.75, 0, 0, 0], [11.77, -0.06, 0.06, -0.025], [11.92, 0.05, 0.01, 0.03]] });
    const him = (P) => P.with((x, y) => [x + 0.09 * Math.max(0, FIG[1] - y), y], () => P.with(give, () => H.figure(P, ...FIG, { t: twos(t, 24), rim: H.GOLD, expr: "power", brow: b < 0 ? 9 : 5, pose: "still", wind: 1.2, locks: true, yaw: 0.14 })));
    // it arrives, and for two frames its face is pressed flat against the flipper before it gives
    const dx = (1 - inCubic(ramp(-0.04, 0.025, a))) * 640, flat = smooth(0.02, 0.06, a), hand = 74;
    const wave = (P) => {
      const at = px + hand;
      P.with((x, y) => [at + (x - at) * (1 - (x < at ? 0.75 : 0.34) * flat), py + (y - py) * (1 + 0.2 * flat)], () => crest(P, at + dx, py, t));
      for (let i = 0; i < 4; i++) raider(P, px + dx + 260 + i * 150, py - 150 - 40 * Math.sin(i * 2.2), 120 + 40 * hash(i), { t, seed: i + 8, dir: -1, col: "#1a0f2c", rim: "#ffc868", lean: 0.4 });
    };
    if (a >= 0.1 && b < 0) {
      const [bg, fg] = a < 0.142 ? ["#fff0c8", INK] : [INK, "#ffd27a"];
      F.cels((P) => card(P, t, bg, fg, [px, py], () => { him(P); wave(P); }), cam);
      return { bloom: 0.15, vig: 0.3, grain: 0.05, fringe: 0.012 };
    }
    fjord(F, t, { h: 545, sun: 210, calm: 0.25, night: 0.2, ...cam });
    F.cels((P) => {
      const grow = 0.34 + 0.66 * outCubic(b / 0.34);
      // the half that goes over and behind him
      if (b >= 0) sheet(P, [px + 40, py - 90], [px - 10, py - 420], [px - 560, py - 180], 160, grow, t, 17);
      const R = 90 + 800 * outCubic(b / 0.4);
      if (b >= 0 && b < 0.2) P.line([...ellipse(px + 60, py, R * 0.5, R, 36), [px + 60 + R * 0.5, py]], [2, 16 * clamp(1 - b * 4), 2], [2.2, 1.8, 1], { a1: clamp(1 - b * 4), add: 0.3, wob: 0 });
      him(P);
      if (b < 0) wave(P);
      else {
        // two great shapes of foam, both starting beyond the flipper so that the hand and the face stay clean
        sheet(P, [px + 110, py - 40], [px + 290, py - 400], [px + 800, py - 210], 230, grow, t, 3);
        sheet(P, [px + 100, py + 70], [px + 430, py + 100], [px + 200, py + 470], 270, grow, t, 41);
        smash(P, px + 118, py + 14, 56 * (0.5 + 0.5 * outCubic(b / 0.08)) * (1 - 0.35 * ramp(0.2, 0.6, b)), t);
        flung(P, t, b, [px, py], true);
        burst(P, b, px + 110, py, 22, 800, "#fff0c8", 77);
        lensSpray(P, b, 11, 13);
      }
      for (let i = 0; i < 7; i++) spray(P, 560 + i * 130, 716 + 14 * (i % 2), 190, 46 + 30 * hash(i), t, i + 90, 1, 24);
      motes(P, t * 4, 30);
    }, cam);
    if (b >= 0 && b < 0.3) F.sky("SPEED", { t, a: "#fff2cc", aa: 0.7 * (1 - ramp(0.08, 0.3, b)), b: [px, py, 0.55, 0], blend: "over" });
    return { bloom: 0.55, vig: 0.38, grain: 0.05, fringe: 0.009, flash: b >= 0 && b < 0.042 ? 0.6 : 0, flashC: [1, 0.94, 0.75] };
  }],
  // the whole of it: the sea stood up on both sides of one small man, the fleet thrown about on top
  [12.35, (F, t) => {
    const a = t - 12.35, heave = 0.9 + 0.3 * outCubic(a / 0.4), cam = { x: 640, y: 352 - 14 * a, zoom: 1.02 + 0.1 * a, roll: -0.03 };
    fjord(F, t, { h: 560, sun: 640, calm: 0.5, night: 0.1, ...cam });
    F.cels((P) => {
      wall(P, 548, 566, -130, 800, -1, 560 * heave, t, a * 5);
      wall(P, 732, 566, 1400, 800, 1, 640 * heave, t, a * 5 + 0.45);
      sheet(P, [540, 590], [430, -10], [20, 150 - 90 * a], 270, 1, t, 41);
      sheet(P, [744, 590], [860, -80], [1300, 70 - 90 * a], 310, 1, t, 3);
      // the dragon ships go up with it, keel over mast
      P.with((px, py) => { const r = -0.55 - 0.7 * a, c = Math.cos(r), n = Math.sin(r); return [235 + px * c - py * n, 170 - 130 * a + px * n + py * c]; }, () => longship(P, 0, 0, 0.36, { t, dir: 1 }));
      [[330, 120, 96, -0.5, 2, 0.8], [960, 110, 90, 0.7, 1, 0.8], [190, 300, 170, -0.75, 0, 0], [1100, 270, 190, 0.6, 1, 0], [880, 300, 120, -0.3, 2, 0.4]].forEach(([x, y, h, r, i, far]) => tossed(P, x + (x < 640 ? -1 : 1) * 90 * a, y - (200 - 420 * a) * a, h, r + (x < 640 ? -1 : 1) * 1.1 * a, i, far));
      P.fill(ellipse(640, 600, 230, 190, 28), { col: [1.3, 0.9, 0.4], add: 1, a1: 0.45, soft: 120, wob: 0 });
      skerry(P, 640, 672, 480, 120, { seed: 11 });
      P.with(act(t, { x: 640, foot: 678, top: 338, snap: 3, lag: 0, keys: [[12.35, 0.04, 0.02, 0.02], [12.55, -0.015, 0, 0]] }), () => H.figure(P, 640, 678, 340, { t: twos(t, 24), rim: H.GOLD, expr: "power", pose: "still", wind: 1.4, fly: 0.3, locks: true, yaw: -0.1 }));
      lensSpray(P, a + 0.4, 16, 29);
      motes(P, t * 3, 30);
    }, cam);
    return { bloom: 0.55, vig: 0.42, grain: 0.045, fringe: 0.008 };
  }],
  // and it all comes down past him: the walls crash, the lens drives in through the spray
  [12.75, (F, t) => {
    const a = t - 12.75, push = outCubic(a / 0.34), fall = inCubic(a / 0.3), cam = { x: 640, y: mix(372, 446, push), zoom: mix(1.14, 1.42, push) + 0.05 * a, roll: 0.055 };
    fjord(F, t, { h: 560, sun: 640, calm: 0.4, night: 0.1, ...cam });
    F.cels((P) => {
      wall(P, 548, 566, -130, 800, -1, mix(620, 400, fall), t, a * 9 + 2);
      wall(P, 732, 566, 1400, 800, 1, mix(700, 440, fall), t, a * 9 + 2.45);
      // the tops fold over and plunge behind him
      const grow = 0.45 + 0.55 * outCubic(a / 0.24);
      sheet(P, [120, 300], [380, mix(110, 260, fall)], [400, 670], 140, grow, t, 41);
      sheet(P, [1160, 290], [900, mix(90, 240, fall)], [885, 670], 150, grow, t, 3);
      for (let i = 0; i < 3; i++) { const R = 180 + 620 * outCubic((a - i * 0.07) / 0.55); if (a > i * 0.07) P.line([...ellipse(640, 672, R, R * 0.17, 36), [640 + R, 672]], [3, 14, 3], "#fff1cf", { a1: clamp(1.15 - R / 760), wob: 0 }); }
      skerry(P, 640, 672, 480, 120, { seed: 11 });
      P.with(act(t, { x: 640, foot: 678, top: 318, snap: 4, lag: 0, breath: 2, keys: [[12.35, 0, 0, 0], [12.77, -0.045, 0.06, -0.02], [12.98, 0.02, 0, 0.012]] }), () => H.figure(P, 640, 678, 360, { t: twos(t, 24), rim: H.GOLD, expr: t < 12.98 ? "power" : "calm", pose: "still", wind: 1.5, fly: 0.35, locks: true, yaw: t < 12.98 ? -0.16 : -0.02, pitch: -0.04 }));
      for (const [x, w, hh, seed] of [[320, 420, 250, 7], [965, 440, 280, 19]]) spray(P, x, 716, w, 40 + 0.6 * hh * Math.sin(Math.PI * clamp(a / 0.5)), t, seed, 1);
      for (const [x, y, h, r, i] of [[350, 330, 110, -0.9, 0], [950, 300, 120, 0.8, 1]]) tossed(P, x - 200 * a, y + 700 * a * a + 120 * a, h, r - 2 * a, i, 0.2);
      lensSpray(P, a + 0.15, 26, 51);
      motes(P, t * 3, 30);
    }, cam);
    return { bloom: 0.55, vig: 0.42, grain: 0.045, fringe: 0.008 + 0.012 * clamp(1 - a * 6), neg: a < 0.042 ? 1 : 0, zoomBlur: a >= 0.042 && a < 0.125 ? 0.016 : 0, zoomAt: [0.5, 0.6] };
  }],
  // fourteen beacons, one after another, down the fjord: the lens closes on him and the road of fire
  [13.15, (F, t) => {
    const u = smooth(13.15, 15.2, t), near = t >= 14.3, n = ramp(14.3, 15.2, t), cam = near ? { x: 500 + 40 * n, y: 440 - 14 * n, zoom: 1.5 + 0.12 * n, roll: 0.03 } : { x: mix(640, 668, u), y: mix(372, 394, u), zoom: mix(1.0, 1.12, u) };
    const surge = t >= 15 ? Math.exp(-(t - 15) * 2.6) : 0, lit = ramp(13.3, 15, t);
    fjord(F, t, { h: 326, sun: 850, calm: 0.93, night: 0.3, ...cam });
    F.cels((P) => {
      warmth(P, 850, 0.45 * lit + surge);
      longship(P, 862 - 8 * (t - 13), 462, 0.2, { t, col: "#2a1838", dir: -1, afloat: true });
      for (let i = BEACONS - 1; i >= 0; i--) { const [x, y, s] = site(i); beacon(P, x, y, s, t - lightsAt(i), t, i, surge); }
      standing(P, 252, 686, 560, 90);
      P.with(act(t, { x: 252, foot: 800, top: 300, snap: 3, breath: 2.5, keys: [[13.15, -0.015, 0, 0], [13.55, 0.035, 0.02, 0], [14.05, -0.02, 0.05, -0.01], [14.95, 0.02, -0.012, 0.01]] }), () => fromBehind(P, t, 252, 800, 500, "#ffb254", 0.4 + 0.6 * lit));
      motes(P, t, 40, 0.8);
    }, cam);
    return { bloom: 0.7 + 0.4 * surge, vig: 0.36, grain: 0.04, fringe: 0.006, flash: 0.12 * surge * surge * surge, flashC: [1, 0.8, 0.45] };
  }],
  // and the light of them in his face
  [15.2, (F, t) => {
    const a = t - 15.2, g = outCubic(a / 0.5), cam = { x: 640 + 26 * a, y: 360 - 10 * g, zoom: 1.0 + 0.07 * g + 0.075 * a, roll: -0.035 };
    const surge = Math.exp(-(t - 15) * 2.2);
    fjord(F, t, { h: 396, sun: 280, calm: 0.85, night: 0.3, ...cam });
    F.cels((P) => {
      warmth(P, 430, 1 + surge);
      for (let i = BEACONS - 1; i >= 0; i--) { const [x, y, s] = site(i); beacon(P, x - 450, y + 66, s * 1.25, 2 + i * 0.07, t, i, surge); }
      P.with(act(t, { x: 855, foot: 1150, top: 150, snap: 3.5, breath: 2, keys: [[15.2, 0.03, 0.035, 0], [15.34, -0.028, -0.004, 0]] }), () => H.figure(P, 855, 1150, 1000, { t: twos(t, 24), rim: "#ffb254", expr: a < 0.12 ? "calm" : "power", glow: 0.9, brow: -6, wind: 1.3, yaw: a < 0.17 ? -0.34 : -0.2, pitch: -0.03 }));
      motes(P, t * 3, 50);
    }, cam);
    return { bloom: 0.75 + 0.3 * surge, vig: 0.4, grain: 0.045, fringe: 0.007 };
  }],
  // day. He stands in it, at peace; the paint draws back into the snow, and the light into the pup
  [15.7, (F, t) => {
    const a = t - 15.7, u = smooth(0.35, 1.4, a), cam = { x: mix(650, 640, u), y: mix(484, 360, u), zoom: mix(1.42, 1, u) };
    const reveal = a < 0.45 ? -1 : 1150 * (1 - smooth(0.45, 1.05, a));
    const gr = 1 - smooth(0.55, 1.2, twos(a, 24)), w = smooth(0.45, 0.66, a) * (1 - smooth(1.34, 1.49, a));
    if (reveal >= 0) {
      F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
      F.cels((P) => doorway(P, gr), cam);
    }
    if (reveal !== 0) fjord(F, t, { h: 505, sun: 850, calm: 0.85, reveal, ...cam });
    // the light comes over him, and he folds back the way he grew: cloak and mane in, the pup's face, the pup
    F.cels((P) => {
      if (a < 0.96) {
        if (reveal >= 0) P.fill(ellipse(SPOT[0], SPOT[1] - 4, 150, 20), { col: "#5a5a9a", a1: 0.35, soft: 8 });
        if (reveal < 0) skerry(P, SPOT[0], SPOT[1] - 6, 420, 170, { seed: 3 });
      }
      P.fill(ellipse(PUP[0], mix(PUP[1], 480, gr), 100 + 90 * gr, 90 + 180 * gr), { col: [1.3, 0.85, 0.25], add: 1, soft: 90, a1: 0.5 * w, wob: 0 });
      ribbons(P, t, gr, w);
      const rest = act(t, { x: SPOT[0], foot: SPOT[1], top: SPOT[1] - SPOT[2], snap: 2.5, breath: 0, wind: 0.4, keys: [[15.7, 0.025, 0.035, 0.015], [16.05, -0.018, -0.006, -0.01], [16.45, 0, 0, 0]] });
      inLight(P, 0.82 * w, () => P.with(rest, () => H.rise(P, ...SPOT, gr, { t: twos(t, 24), sit: smooth(0.55, 1, gr), lie: smooth(1.22, 1.45, a), rim: H.GOLD, expr: "closed", wind: 0.55 * gr, roll: -0.05 * smooth(0.2, 0.6, a) * gr })));
      burst(P, a - 1.3, PUP[0], PUP[1], 34, 330, "#ffd27a", 120);
      motes(P, t, 40, 1 - smooth(0.6, 1.35, a));
    }, cam);
    const g = 1 - smooth(0.8, 1.45, a);
    return { flash: a < 0.042 ? 0.8 : a < 0.083 ? 0.4 : a > 1.45 ? 0.5 : 0, flashC: [1, 0.93, 0.72], bloom: 0.75 * g, vig: 0.3 * g, grain: 0.04 * g, fringe: 0.006 * g, sat: 1 + 0.05 * g };
  }],
  // the island, untouched
  [HOME, (F, t) => {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  }],
];

export async function load(F) {
  F.shader("FJORD", FJORD);
  F.shader("DEEP", DEEP);
  F.shader("PAPER", PAPER);
  await F.loadPlates("home");
}
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t < HOME - 0.8 ? shake(t, HITS) : [0, 0];
  F.end({ t, ...SHOTS[i][1](F, t) });
}
