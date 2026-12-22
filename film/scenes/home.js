// Hallvard the Still. The pup on its snow becomes the old sea-raider; a lifetime of war goes by in ink; the knife sinks
// and the sea goes still; an army parts round one open hand; fourteen beacons answer. Then the pup again.
import * as H from "../cast/hallvard.js";
import { raider } from "../cast/hallvard-war.js";
import { beacon, crest, DEEP, FJORD, longship, PAPER, sheet, skerry, smash, spray, standing, wall } from "../cast/hallvard-fjord.js";
import { burst, clamp, hash, inCubic, outCubic, ramp, shake, slash, smooth, twos } from "../fx.js";
import { mix, mixc, rgb } from "../painter.js";

export const dur = 18;
export const fps = 24;
const HOME = 17.2;
const BEACONS = 14; // the landed contributions; lib/film/home.js takes the word from the data
const PUP = [646, 576]; // the pup in the plates
const SPOT = [633, 684, 430]; // where the hero stands up out of it: boots, height
const INK = "#1a1128";
const HITS = [[2.2, 24, 0.22], [4.95, 14], [5.42, 15], [6.03, 18], [6.55, 12], [8.3, 11], [11.3, 40, 0.3], [11.85, 34, 0.32], [14.92, 9]];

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
  for (const s of [-1, 1]) {
    const an = s * 0.14 * crack, half = [...BREAK.map(([x, y]) => [x, y, 1]), [s * 600, 120, 1], [s * 600, -460, 1]], f = P.fill, l = P.line;
    P.with((px, py) => { const dx = px - 515, dy = py - 650; return [515 + dx * Math.cos(an) - dy * Math.sin(an) + s * 30 * crack, 650 + dx * Math.sin(an) + dy * Math.cos(an)]; }, () => {
      P.fill = (q, o) => f.call(P, q, { ...o, clip: half }); P.line = (q, w, c, o = {}) => l.call(P, q, w, c, { ...o, clip: half });
      try { ship(); } finally { P.fill = f; P.line = l; }
      const edge = BREAK.slice(3).map(([x, y]) => [560 + 1.25 * x + s * 3, 590 + 1.25 * y, 1]);
      P.line(edge, [3, 13, 10, 12, 4], [2.2, 1.1, 0.25], { wob: 2 });
    });
  }
}
// three dry brush strokes flicked across the cut; the next card always shows between them
const STROKES = [[[-80, 250], [520, 40], [1380, 170]], [[1360, 300], [700, 470], [-90, 420]], [[-60, 700], [640, 520], [1360, 610]]];
function brush(P, age) {
  if (age < -0.032 || age > 0.048) return;
  const u = (age + 0.032) / 0.08, head = outCubic(u * 1.6), tail = inCubic(u);
  if (head - tail < 0.05) return;
  STROKES.forEach(([a, b, c], i) => {
    const at = (v, off) => { const p = [0, 1].map((k) => (1 - v) ** 2 * a[k] + 2 * v * (1 - v) * b[k] + v * v * c[k]); return [p[0] + off * 0.18, p[1] + off]; };
    const path = (off, from, to) => [0, 0.34, 0.68, 1].map((v) => at(mix(from, to, v), off));
    P.line(path(0, tail, head), [0, 66, 52, 6], INK, { wob: 7 });
    for (let j = 0; j < 8; j++) {
      const off = (j - 3.5) * 17 + 8 * (hash(i * 9 + j) - 0.5), from = tail + 0.12 * hash(j + i * 3), to = head + 0.1 * (hash(j * 5 + i) - 0.5);
      if (to > from) P.line(path(off, from, to), [0, 5 + 13 * hash(i + j * 7), 3, 0], INK, { wob: 4 });
    }
  });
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
      for (let i = 0; i < 17; i++) raider(P, 40 + i * 82 + 160 * a, 560 + 30 * hash(i), 150 + 60 * hash(i + 4), { t: twos(t), seed: i + 40, col: "#3a2038", lean: 0.3, rim: "#e8b050" });
      for (let i = 0; i < 9; i++) raider(P, -80 + i * 190 + 330 * a + 60 * hash(i), 700 + 40 * hash(i + 2), 270 + 90 * hash(i + 6), { t: twos(t), seed: i + 3, col: "#170c1c", lean: 0.34 });
      for (let i = 0; i < 12; i++) { const x = 90 + 100 * i + 120 * a, y = 110 + 120 * hash(i + 8); P.line([[x - 190, y + 90], [x, y]], [3, 5], INK); P.fill([[x, y - 8], [x + 30, y - 16, 1], [x + 8, y + 6]], { col: INK }); }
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
    const u = (a - hit) / 0.6; // the crown of the splash: thin jets thrown out and falling, a bead at each tip
    if (u > -0.02 && u < 1) for (let i = 0; i < 11; i++) {
      const d = (i / 10 - 0.5) * 2 + 0.16 * (hash(i + 21) - 0.5), up = (24 + 74 * hash(i + 13) ** 2 + (90 + 170 * hash(i + 2)) * Math.sin(clamp(u) * 3.14)) * (1 - 0.35 * Math.abs(d)), x0 = 610 + d * 60, tx = x0 + d * (52 + 190 * u) + 34 * (hash(i + 8) - 0.5), ty = surf - up;
      P.line([[x0, surf + 4], [mix(x0, tx, 0.45), surf - up * 0.85], [tx, ty]], [15 * (1 - u) + 3, 8 * (1 - u) + 2, 0], "#fff1cf", { wob: 1.5 });
      const r = smooth(0.12, 0.35, u) * (3 + 7 * hash(i));
      if (r > 0.6) P.fill(ellipse(tx + d * 14, ty - (6 + 26 * hash(i + 30)) * (1 - u), r, r * 1.3, 8), { col: "#fff1cf", ink: "#4a2c50", inkW: 1.6, wob: 0 });
    }
    burst(P, a - hit, 610, surf - 20, 34, 300, "#fff0c8", 33);
  }, cam);
}

// the hero standing on still water, with his own image under him: drowned in the water's colour and broken by it
function mirrored(P, x, y, h, o, wl = y) {
  const deep = (c) => mixc(c, "#4a2c56", 0.5);
  recolour(P, (f) => (f.add ? undefined : { ...paint(deep, f), a1: (f.a1 ?? 1) * 0.8 }), deep, () => P.with((px, py) => [px + (2 + 5 * o.ripple) * Math.sin(py * 0.16 + o.t * 3), 2 * wl - py - 2], () => { standing(P, x, y, 330, wl - y, { bare: true }); H.figure(P, x, y, h, o); }));
  for (let i = 0; i < 16; i++) { const Y = wl + 14 + i * i * 0.7 + i * 9, w = h * (0.14 + 0.26 * hash(i)), X = x + h * 0.4 * (hash(i + 3) - 0.5) + 9 * Math.sin(o.t + i); P.line([[X - w, Y], [X, Y + 1], [X + w, Y]], [0, 2 + i * 0.3, 0], i % 3 ? "#7a5474" : "#ffdca0", { a1: 0.85 }); }
  standing(P, x, y, 330, wl - y);
  H.figure(P, x, y, h, o);
}

// ---- beacons -------------------------------------------------------------------------------------------------------------------
// two rows closing on the fjord mouth at vx; the near ones spread from x0 to the right edge
const site = (i, vx = 850) => {
  const z = i / (BEACONS - 1), side = i % 2 ? 1 : -1;
  return [vx + side * ((side < 0 ? 235 : 385) - (side < 0 ? 180 : 320) * z ** 0.8) + 10 * Math.sin(i * 3), 326 + 262 * (1 - z) ** 1.8 + 5, 0.2 + 0.92 * (1 - z) ** 1.5];
};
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
    const skull = ellipse(628, 256, 156, 168, 28), muzzle = [[556, 190], [486, 214], [446, 246], [396, 258], [372, 292], [378, 340], [414, 370], [470, 372], [540, 394], [590, 360]];
    const fur = [[545, 420], [735, 420], [880, 462], [985, 572], [912, 590, 1], [902, 662, 1], [830, 610, 1], [790, 678, 1], [722, 622, 1], [660, 690, 1], [600, 628, 1], [528, 676, 1], [484, 608, 1], [402, 658, 1], [378, 586, 1], [296, 588, 1], [388, 474]];
    // one gold line round the whole of him: every mass laid down fat in gold first
    for (const q of [legs, cloak, fur, skull, muzzle]) P.fill(q, { col: rimCol, ink: rimCol, inkW: 10 + 14 * k, inkV: 0 });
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
    P.fill(muzzle, { ...o, col: "#d9c8c8", col2: "#8a748c", grad: [400, 270, 540, 390], hard: 0.55 });
    const pad = ellipse(424, 326, 54, 44, 16);
    P.fill(pad, { col: "#f0e2d8", col2: "#b49ca8", grad: [400, 310, 450, 360], hard: 0.6, ink: "#0b0614", inkW: 3.4, rim: rimCol, rimW: 12 * k });
    for (let i = 0; i < 9; i++) P.fill(ellipse(404 + (i % 3) * 20 + 4 * (i > 2), 310 + Math.floor(i / 3) * 17, 4.6, 4.6, 6), { col: "#4a2c3c" });
    P.fill([[362, 268], [388, 250], [418, 258], [414, 280], [390, 292], [368, 286]], { col: "#1a1020", ink: "#0b0614", inkW: 3.4, rim: "#d9b4b8", rimW: 6 });
    for (const [sx, sy, ex, ey, i] of [[400, 316, 268, 292, 0], [402, 332, 258, 344, 1], [412, 346, 286, 408, 2], [442, 354, 366, 440, 3]]) { const w = [[sx, sy], [mix(sx, ex, 0.5), mix(sy, ey, 0.5) - 26], [ex + sway(i, 8), ey + sway(i + 2, 7)]]; P.line(w, [11, 7, 0], "#0b0614"); P.line(w, [6, 3.6, 0], "#fff4e2"); }
    P.fill(skull, { ...o, col: "#a898ac", col2: "#4c3e62", grad: [760, 120, 480, 380], hard: 0.55, tex: 0.3, rimW: 34 * k });
    // the far eye under its heavy white brow, narrowed and lit
    const eye = [[482, 232, 1], [506, 222], [536, 232, 1], [508, 246]];
    P.fill(eye, { col: [0.5, 1.3, 1.6], ink: "#0b0614", inkW: 5 });
    P.fill(ellipse(504, 234, 7, 11, 8), { col: "#101428", clip: eye });
    H.lock(P, [480, 214], [526, 180], [598, 214 + sway(2, 6)], 36, { col: "#f0e8e0", col2: "#a89cb8", shade: "#6f648c", ink: 3.4, rim: rimCol });
    for (let i = 0; i < 26; i++) { const x = 500 + 100 * hash(i), y = 250 + 140 * hash(i + 40); P.line([[x, y], [x + 8, y + 18]], [4, 0], "#4a3c60", { clip: skull }); }
    // the mane: ONE silhouette from the crown, three broad flat masses streaming right, no loose curls
    const w1 = sway(1, 22), w2 = sway(3, 28), w3 = sway(5, 24);
    const mane = [[560, 158], [618, 104], [704, 96], [786, 136], [880, 172], [1064 + w1, 214 + w1 * 0.6, 1], [900, 270, 1], [1004, 334], [1096 + w2, 420 + w2 * 0.5, 1], [896, 398, 1], [950, 488], [968 + w3, 584 + w3 * 0.4, 1], [838, 516, 1], [790, 556], [712, 590, 1], [690, 520], [604, 530], [556, 440], [566, 320], [596, 236]];
    P.fill(mane, { col: "#9d93b4", col2: "#463668", grad: [720, 120, 640, 540], hard: 0.55, jag: 50 * k, ink: "#0b0614", inkW: 4, rim: rimCol, rimW: 20 * k, rimDir: [0.5, -0.87], tex: 0.3 });
    const C = { clip: mane };
    // the underside of each mass in shadow
    for (const q of [[[700, 250], [890, 262], [1064, 214], [900, 300], [720, 320]], [[690, 370], [890, 388], [1096, 420], [900, 440], [700, 440]], [[640, 480], [830, 500], [968, 584], [838, 540], [700, 600]]]) P.fill(q, { ...C, col: "#372856" });
    for (const [a, b, c, wd, col] of [[[650, 120], [840, 150], [1040, 214], 22, "#e4dae8"], [[620, 160], [760, 250], [900, 262], 12, "#2c1f46"], [[660, 210], [860, 270], [1060, 408], 24, "#d4c8de"], [[640, 250], [760, 360], [890, 390], 12, "#2c1f46"], [[640, 300], [820, 390], [950, 560], 24, "#c8bcd4"], [[610, 330], [680, 440], [830, 510], 12, "#2c1f46"], [[590, 300], [600, 440], [710, 572], 18, "#d4c8de"]]) P.line([a, b, c], [0, wd, 0], col, C);
    // the thong that holds it
    P.line([[556, 240], [604, 204], [668, 190], [736, 202], [786, 236]], [18, 30, 34, 30, 16], "#0b0614");
    P.line([[560, 239], [604, 204], [668, 190], [736, 202], [782, 235]], [9, 18, 21, 18, 8], "#8a5638");
    // one plait of his own hair: crossing strands, wide at the nape and thinner to the ring
    const spine = (u) => [636 + 26 * Math.sin(u * 2.6) + sway(2, 16) * u, 236 + 400 * u];
    for (let i = 0; i < 9; i++) {
      const u = i / 9, [cx, cy] = spine(u), [nx, ny] = spine(u + 0.15), d = i % 2 ? 1 : -1, w = 66 - 36 * u;
      P.fill([[cx + d * w * 0.95, cy - 6], [cx + d * w * 0.8, cy + 36], [mix(cx, nx, 0.95) - d * w * 0.25, ny + 8, 1], [cx - d * w * 0.32, cy + 30], [cx + d * w * 0.05, cy - 2, 1]], { col: d > 0 ? "#c4b8d0" : "#978aae", col2: "#54467a", grad: [cx + d * w, cy, cx - d * w * 0.4, cy + 50], hard: 0.55, ink: "#0b0614", inkW: 3.6, rim: d > 0 ? rimCol : undefined, rimW: 9 * k, rimDir: [1, -0.4] });
      for (const v of [0.34, 0.66]) P.line([[cx + d * w * (0.9 - v * 0.4), cy + 2], [cx + d * w * (0.55 - v * 0.5), cy + 30], [nx - d * w * (v * 0.3), ny]], [0, 5, 0], v > 0.5 ? "#372856" : "#efe8f0");
    }
    const [bx, by] = spine(1), ring = [[bx - 28, by], [bx + 28, by], [bx + 24, by + 28], [bx - 24, by + 28]];
    for (const d of [-1, 0, 1]) H.lock(P, [bx + d * 8, by + 26], [bx + d * 26 + sway(3, 8), by + 62], [bx + d * 36 + 14 + sway(5, 18), by + 118 - 18 * Math.abs(d)], 30, { col: "#a298b8", col2: "#5a4a7c", shade: "#372a58", ink: 3, rim: rimCol });
    P.fill(ring, { col: "#b8873a", ink: "#0b0614", inkW: 3.5, rim: "#f6d98a", rimW: 8 * k });
  });
}

// the climax: low and close. FIG is where he stands, PALM where the army's wave meets his flipper
const FIG = [430, 748, 600], PALM = H.place(...FIG)(884, 546);
// raiders thrown off the burst: solid shapes turning over, gone under the foam
function flung(P, t, b, [px, py], front) {
  if (b < 0 || b > 1.3) return;
  for (let i = front ? 1 : 0; i < 5; i += 2) {
    const an = [-2.05, -1.3, -0.75, -0.1, 0.5][i], v = [760, 1080, 640, 960, 720][i], x = px + 170 + Math.cos(an) * v * b * 1.1, y = py + Math.sin(an) * v * b + 760 * b * b, h = (front ? 215 : 165) + 50 * hash(i + 29);
    raider(P, x, y, h, { t: twos(t), seed: i + 60, dir: -1, col: i % 3 ? "#2e1c48" : "#54305c", rim: "#ffd488", lean: -0.2, rot: (i % 2 ? 1 : -1) * (0.5 + 2.6 * b), thrown: true });
  }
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
      inLight(P, 0.82 * w, () => H.rise(P, ...SPOT, g, { t: twos(t), rim: H.GOLD, expr: g < 1 ? "calm" : "power", wind: 1.6 * g, pose: g < 1 ? "rest" : "knife" }));
      motes(P, t, 40, u);
    }, cam);
    return { bloom: 0.5 - 0.1 * u, vig: 0.35 * u, grain: 0.04 * u, fringe: 0.006, flash: t >= 2.16 ? 0.85 : 0, flashC: [1, 0.93, 0.7] };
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
      H.figure(P, 372, 682, 620, { t: twos(t), rim: H.GOLD, pose: "knife", wind: 1.6, yaw: -0.24, pitch: -0.05, brow: -2 });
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
      H.hallvard(P, { t: twos(t), rim: war > 0.5 ? "#ff8a3c" : H.GOLD, expr: "calm", open: 0.62 + 0.28 * outCubic((t - 3.95) / 0.2), brow: mix(-12, 9, war), glow: 0.6, pose: "knife" });
      if (war > 0) for (const x of [580, 700]) for (const [w, h, col] of [[7, 19, [1.5, 0.3, 0.06]], [4, 12, [2.1, 1.1, 0.2]], [2, 6, [2.4, 2.1, 1]]]) {
        const s = 1.6 * (hash(Math.floor(t * 12) + x + w) - 0.5);
        P.fill([[x - w, 204], [x - w * 0.6, 204 - h * 0.5], [x + s * 2, 204 - h, 1], [x + w * 0.3, 204 - h * 0.45], [x + w * 0.9, 204 - h * 0.6, 1], [x + w, 203], [x, 208]], { col, a1: war, wob: 0.3 });
      }
    }, cam);
    return { bloom: 0.8, vig: 0.55, grain: 0.05, fringe: 0.01, bars: 0.12, tint: [1, 1 - 0.14 * war, 1 - 0.24 * war] };
  }],
  // a lifetime of war
  [4.6, (F, t) => {
    let i = WAR.length - 1;
    while (i > 0 && WAR[i][0] > t + 1e-6) i--;
    WAR[i][1](F, t, t - WAR[i][0]);
    F.cels((P) => { for (const [at] of WAR.slice(1)) brush(P, t - at); brush(P, t - 6.86); });
    return { bloom: 0.25, vig: 0.4, grain: 0.085, fringe: 0.008, sat: 1.02 };
  }],
  // the hand. The knife. He lets go
  [6.9, (F, t) => {
    const open = 7.45, f = ramp(open, 8.3, t) * 0.96, q = f * f;
    const cam = t < open ? { x: 470, y: 672 - 14 * ramp(6.9, open, t), zoom: mix(1.86, 2.06, ramp(6.9, open, t)) } : { x: mix(370, 210, smooth(0, 0.5, f)), y: mix(668, 1130, q), zoom: mix(1.75, 1.6, q), roll: -0.04 * f };
    fjord(F, t, { h: 505, sun: 250, calm: 0.45, x: 560, y: mix(420, 560, q), zoom: 1.5 + 0.2 * q });
    const tremble = t < 7.25 ? 2.2 * (hash(Math.floor(t * 12)) - 0.5) : 0;
    F.cels((P) => {
      if (t >= open) { // the water waiting under him
        P.fill([[-500, 1262], [0, 1254], [500, 1268], [1400, 1258], [1400, 1900], [-500, 1900]], { col: "#7a4a62", col2: "#1a1034", grad: [0, 1260, 0, 1600], rim: "#ffd27a", rimW: 16, rimDir: [0, -1], tex: 0.5, wob: 3 });
        for (let i = 0; i < 16; i++) { const x = -300 + 1200 * hash(i), y = 1285 + i * 22; P.line([[x, y], [x + 110, y + 3], [x + 220, y]], [0, 6, 0], "#ffd9a0", { a1: 0.55 }); }
      }
      P.with((x, y) => [x + tremble, y + tremble * 0.6], () => H.hallvard(P, { t: twos(t), rim: H.GOLD, expr: t < 7.15 ? "calm" : "closed", wind: mix(1.2, 0.4, ramp(6.9, 8, t)), pose: t < open ? "knife" : "drop", fall: f }));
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
    const u = smooth(9.35, 10.4, t), calm = smooth(9.35, 10.05, t), cam = { x: mix(470, 640, u), y: mix(392, 366, u), zoom: mix(1.24, 1.0, u) };
    fjord(F, t, { h: 432, sun: 900, calm: mix(0.35, 1, calm), ...cam });
    F.cels((P) => {
      for (let i = 0; i < 5; i++) { const R = 70 + 640 * outCubic((t - 9.0 - 0.17 * i) / 2), a1 = clamp(1.15 - R / 540) * (1 - calm * 0.5); if (a1 > 0.03 && t > 9 + 0.17 * i) { P.line([...ellipse(800, 590, R, R * 0.2, 28), [800 + R, 590]], [1, 4, 1.5, 4.5, 1], "#ffe2ac", { a1, wob: 0 }); P.line([...ellipse(800, 594, R, R * 0.2, 28), [800 + R, 594]], [2, 2], "#3a2048", { a1: a1 * 0.7, wob: 0 }); } }
      for (let i = 0; i < 3; i++) { const R = 190 + 70 * i + 260 * u, a1 = 0.8 * (1 - u) + 0.15; P.line([...ellipse(424, 552, R, R * 0.13, 28), [424 + R, 552]], [1, 3.4, 1, 3.4, 1], "#ffe2ac", { a1: a1 * (1 - i * 0.25), wob: 0 }); }
      mirrored(P, 420, 500, 336, { t: twos(t), rim: H.GOLD, expr: t < 10.22 ? "closed" : "calm", wind: mix(2.6, 0.06, smooth(9.42, 10.3, t)), fly: 1 - smooth(9.4, 10.2, t), ripple: 1 - calm }, 550);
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
      fromBehind(P, t, 396, 1014, 788);
      motes(P, t * 3, 40);
    }, cam);
    return { bloom: 0.55, vig: 0.5, grain: 0.05, fringe: 0.006, bars: 0.07 };
  }],
  // one open hand
  [11.3, (F, t) => {
    const a = t - 11.3, g = outCubic(a / 0.12), cam = { x: mix(700, 744, g), y: mix(430, 440, g), zoom: mix(1.02, 1.3, g) + 0.09 * a, roll: -0.05 };
    fjord(F, t, { h: 505, sun: 1010, calm: 0.3, x: 690, y: 340, zoom: 1.25 });
    F.cels((P) => {
      for (let i = 0; i < 3; i++) { const R = 190 + 1000 * outCubic((a - i * 0.07) / 0.55); if (a > i * 0.07) P.line([...ellipse(880, 530, R, R * 0.92, 40), [880 + R, 530]], [4, 26 * clamp(1 - a * 1.6), 4], [2.2, 1.7, 0.8], { a1: clamp(1 - a * 1.5), add: 0.3, wob: 0 }); }
      H.hallvard(P, { t: twos(t), rim: H.GOLD, expr: "power", pose: "still", wind: 2, yaw: 0.14 });
      burst(P, a - 0.05, 880, 520, 46, 700, "#fff0c8", 51);
      motes(P, t * 4, 40);
    }, cam);
    if (a > 0.1) F.sky("SPEED", { t, a: "#fff2cc", aa: 0.8 * (1 - ramp(0.1, 0.45, a)), b: [720, 360, 0.5, 0], blend: "over" });
    return { bloom: 0.6, vig: 0.35, grain: 0.05, fringe: 0.012, neg: a >= 0.042 && a < 0.125 ? 1 : 0, flash: a < 0.042 ? 0.85 : 0, flashC: [1, 0.94, 0.72], zoomBlur: a >= 0.125 && a < 0.166 ? 0.018 : 0, zoomAt: [0.64, 0.3] };
  }],
  // the wave meets the flipper, stops dead, and bursts in two
  [11.75, (F, t) => {
    const a = t - 11.75, b = a - 0.184, [px, py] = PALM, cam = { x: 640, y: 360, zoom: 1.04 + 0.08 * smooth(0.18, 0.6, a), roll: -0.07 };
    const him = (P) => H.figure(P, ...FIG, { t: twos(t), rim: H.GOLD, expr: "power", pose: "still", wind: 2, yaw: 0.14 });
    const dx = (1 - inCubic(ramp(-0.04, 0.1, a))) * 640;
    const wave = (P) => {
      crest(P, px + dx + 8, py, t);
      for (let i = 0; i < 6; i++) raider(P, px + dx + 190 + i * 118, py - 150 - 40 * Math.sin(i * 2.2), 120 + 40 * hash(i), { t, seed: i + 8, dir: -1, col: "#1a0f2c", rim: "#ffc868", lean: 0.4 });
    };
    if (a >= 0.1 && b < 0) {
      const [bg, fg] = a < 0.142 ? ["#fff0c8", INK] : [INK, "#ffd27a"];
      F.cels((P) => card(P, t, bg, fg, PALM, () => { him(P); wave(P); }), cam);
      return { bloom: 0.15, vig: 0.3, grain: 0.05, fringe: 0.012 };
    }
    fjord(F, t, { h: 545, sun: 210, calm: 0.25, night: 0.2, ...cam });
    F.cels((P) => {
      const grow = 0.34 + 0.66 * outCubic(b / 0.34);
      // the half that goes over and behind him
      if (b >= 0) sheet(P, [px + 10, py - 30], [px + 10, py - 470], [px - 500, py - 250], 210, grow, t, 17);
      him(P);
      if (b < 0) wave(P);
      else {
        flung(P, t, b, PALM, false);
        sheet(P, [px + 30, py - 10], [px + 260, py - 420], [px + 860, py - 130], 270, grow, t, 3);
        sheet(P, [px + 30, py + 10], [px + 470, py + 70], [px + 170, py + 500], 300, grow, t, 41);
        smash(P, px + 58, py, 74 * (0.5 + 0.5 * outCubic(b / 0.08)) * (1 - 0.35 * ramp(0.2, 0.6, b)), t);
        flung(P, t, b, PALM, true);
        for (let i = 0; i < 2; i++) { const R = 90 + 800 * outCubic((b - i * 0.07) / 0.4); if (b > i * 0.07 && b < 0.25) P.line([...ellipse(px, py, R * 0.55, R, 36), [px + R * 0.55, py]], [2, 14 * clamp(1 - b * 4), 2], [2.2, 1.8, 1], { a1: clamp(1 - b * 4), add: 0.3, wob: 0 }); }
        burst(P, b, px, py, 60, 800, "#fff0c8", 77);
        lensSpray(P, b, 34, 13);
      }
      for (let i = 0; i < 7; i++) spray(P, 560 + i * 130, 716 + 14 * (i % 2), 190, 46 + 30 * hash(i), t, i + 90, 1, 24);
      motes(P, t * 4, 30);
    }, cam);
    if (b >= 0 && b < 0.3) F.sky("SPEED", { t, a: "#fff2cc", aa: 0.7 * (1 - ramp(0.08, 0.3, b)), b: [px, py, 0.55, 0], blend: "over" });
    return { bloom: 0.55, vig: 0.38, grain: 0.05, fringe: 0.009, flash: b >= 0 && b < 0.042 ? 0.6 : 0, flashC: [1, 0.94, 0.75] };
  }],
  // and goes round him, past the lens
  [12.35, (F, t) => {
    const a = t - 12.35, heave = 1 - 0.14 * smooth(0.2, 0.8, a), push = ramp(0, 0.8, a), cam = { x: mix(640, 560, push), y: mix(374, 318, push), zoom: mix(1.05, 1.32, push * (0.5 + 0.5 * push)), roll: 0.065 };
    const gust = Math.sin(twos(t, 24) * 15);
    fjord(F, t, { h: 486, sun: 190, calm: mix(0.3, 0.9, smooth(0, 0.8, a)), night: 0.12, ...cam });
    F.cels((P) => {
      flung(P, t, a + 0.42, [660, 330], false);
      flung(P, t, a + 0.42, [660, 330], true);
      wall(P, 470, 500, -10, 800, -1, 560 * heave, t, a * 7);
      wall(P, 640, 500, 1230, 820, 1, 640 * heave, t, a * 7 + 0.45);
      for (let i = 0; i < 3; i++) { const R = 120 + 760 * outCubic((a + 0.3 - i * 0.22) / 1.4); if (a + 0.3 > i * 0.22) P.line([...ellipse(520, 716, R, R * 0.2, 36), [520 + R, 716]], [3, 11, 3], "#fff1cf", { a1: clamp(1.1 - R / 800), wob: 0 }); }
      H.figure(P, 505 + 3 * gust, 738, 600, { t: twos(t, 24), rim: H.GOLD, expr: "power", pose: "still", wind: 2.5 + 0.9 * gust, fly: 0.35 + 0.18 * gust, yaw: -0.18, pitch: -0.04 });
      for (const [x, w, hh, seed] of [[60, 420, 130, 7], [1210, 460, 160, 19]]) spray(P, x, 726, w, hh * heave, t, seed, 1);
      lensSpray(P, a + 0.4, 22, 51);
      motes(P, t * 3, 30);
    }, cam);
    return { bloom: 0.55, vig: 0.42, grain: 0.045, fringe: 0.008 };
  }],
  // fourteen beacons, one after another, down the fjord: the lens closes on him and the road of fire
  [13.15, (F, t) => {
    const u = smooth(13.15, 15.2, t), cam = { x: mix(640, 668, u), y: mix(372, 394, u), zoom: mix(1.0, 1.12, u) };
    const surge = t >= 15 ? Math.exp(-(t - 15) * 2.6) : 0, lit = ramp(13.3, 15, t);
    fjord(F, t, { h: 326, sun: 850, calm: 0.93, night: 0.3, ...cam });
    F.cels((P) => {
      warmth(P, 850, 0.45 * lit + surge);
      longship(P, 862 - 8 * (t - 13), 462, 0.2, { t, col: "#2a1838", dir: -1, afloat: true });
      for (let i = BEACONS - 1; i >= 0; i--) { const [x, y, s] = site(i); beacon(P, x, y, s, t - lightsAt(i), t, i, surge); }
      standing(P, 252, 686, 560, 90);
      fromBehind(P, t, 252, 800, 500, "#ffb254", 0.4 + 0.6 * lit);
      motes(P, t, 40, 0.8);
    }, cam);
    return { bloom: 0.7 + 0.4 * surge, vig: 0.36, grain: 0.04, fringe: 0.006, flash: 0.12 * surge * surge * surge, flashC: [1, 0.8, 0.45] };
  }],
  // and the light of them in his face
  [15.2, (F, t) => {
    const a = t - 15.2, g = outCubic(a / 0.5), cam = { x: 640, y: 360 - 10 * g, zoom: 1.0 + 0.09 * g, roll: -0.035 };
    const surge = Math.exp(-(t - 15) * 2.2);
    fjord(F, t, { h: 396, sun: 280, calm: 0.85, night: 0.3, ...cam });
    F.cels((P) => {
      warmth(P, 430, 1 + surge);
      for (let i = BEACONS - 1; i >= 0; i--) { const [x, y, s] = site(i, 390); beacon(P, x, y + 66, s * 1.25, 2 + i * 0.07, t, i, surge); }
      H.figure(P, 855, 1150, 1000, { t: twos(t), rim: "#ffb254", expr: a < 0.12 ? "calm" : "power", glow: 0.9, brow: -6, wind: 1.3, yaw: -0.3, pitch: -0.03 });
      motes(P, t * 3, 50);
    }, cam);
    return { bloom: 0.75 + 0.3 * surge, vig: 0.4, grain: 0.045, fringe: 0.007 };
  }],
  // day. He stands in it, at peace; the paint draws back into the snow, and the light into the pup
  [15.7, (F, t) => {
    const a = t - 15.7, u = smooth(0.35, 1.4, a), cam = { x: mix(650, 640, u), y: mix(440, 360, u), zoom: mix(1.55, 1, u) };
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
      inLight(P, 0.82 * w, () => H.rise(P, ...SPOT, gr, { t: twos(t), rim: H.GOLD, expr: "closed", wind: 0.55 * gr, roll: -0.05 * smooth(0.2, 0.6, a) * gr }));
      burst(P, a - 1.3, PUP[0], PUP[1], 34, 330, "#ffd27a", 120);
      motes(P, t, 40, 1 - smooth(0.6, 1.35, a));
    }, cam);
    const g = 1 - smooth(0.8, 1.45, a);
    return { flash: a < 0.042 ? 0.8 : a < 0.083 ? 0.4 : 0, flashC: [1, 0.93, 0.72], bloom: 0.75 * g, vig: 0.3 * g, grain: 0.04 * g, fringe: 0.006 * g, sat: 1 + 0.05 * g };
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
