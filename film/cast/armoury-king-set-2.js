// The eleven standards and their count, the rack behind him, the field before him with the wave that turns it, and what the
// sword strike throws up. Everything stands in the world of armoury-king-set.js and is projected through the shot's view.
import { at } from "../space.js";
import { mix, mixc } from "../painter.js";
import { clamp, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { weapon } from "./armoury-king-field.js";

const INK = "#080308";
const RIM = "#d4501c";
const ring = (x, y, rx, ry, n = 10) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const sharp = (q) => q.map(([x, y]) => [x, y, 1]);
const xy = (p) => [p.x, p.y];

// ---- the eleven standards --------------------------------------------------------------------------------------------------------
const WRONG = "#d8243c", TRUE = "#2bdc8a";
export const FLIPS = [10.54, 10.62, 10.69, 10.76, 10.82, 10.88, 10.93, 10.98, 11.02, 11.06];
const RIGHT = 3; // the one that already faces the right way
export const counted = (t) => 1 + FLIPS.filter((s) => t >= s - 1e-6).length;
export const standardAt = (i) => [-13.5 + 2.7 * i, 0, 27 + 0.016 * (-13.5 + 2.7 * i) ** 2];

// which drawing of its turn a standard is on: held, wound back, edge-on, slammed past, rebound, set
function turnOf(i, t) {
  if (i === RIGHT) return { phi: 0, n: 99 };
  const n = Math.floor((t - FLIPS[i - (i > RIGHT)]) * 12 + 1e-6);
  return { n, phi: n < -2 ? Math.PI : [Math.PI + 0.45, Math.PI * 0.56, -0.5, 0.3, -0.1][n + 2] ?? 0 };
}
const H = 7.8, WIDE = 1.18, DROP = 4.9;
const CLOTH = { [WRONG]: ["#b4182e", "#4c0614", "#e8455a", "#2a020a"], [TRUE]: ["#27c47c", "#0b4a30", "#8ff5c4", "#042216"] };

// a war banner: an iron pole and crossbar, heavy torn cloth with its folds, a sigil sewn on it that faces one way
function standard(P, view, i, t, place, blow) {
  const [x, , z0] = place(i), z = z0 + (i % 2 ? 3.2 : -2.2) + 2 * (hash(i + 61) - 0.5), { phi, n } = turnOf(i, t), c = Math.cos(phi), s = Math.sin(phi), T = twos(t);
  const wideC = (c < 0 ? -1 : 1) * Math.max(0.4, Math.abs(c)); // never quite edge-on: a turning banner still shows cloth
  const rise = 0.8 + 0.42 * hash(i * 5 + 17), tip = 0.17 * (hash(i * 3 + 29) - 0.5); // taller or shorter, and leaning
  const B = at(view, [x, 0, z]), k = B.k;
  if (B.z < 1) return;
  const shiver = n >= 0 && n <= 4 ? [0.3, -0.19, 0.11, -0.06, 0.03][n] : 0, late = n === -2 ? -0.5 : n === -1 ? 0.3 : n === 0 ? 0.55 : n === 1 ? -0.3 : n === 2 ? 0.14 : 0;
  const p3 = (u, y, d = 0) => { const p = at(view, [x + u + (shiver + tip * H) * (y / H), y * rise, z + d]); return [p.x, p.y, 1]; };
  // u across the cloth -1..1 (screen right is the way it faces), v down it 0..1; the foot of it swings and lags
  const q = (u, v, corner) => {
    const wave = 0.17 * v * Math.sin(v * 4.4 - T * 5.2 + i * 1.7) + 0.09 * v * v * Math.sin(T * 7.3 + i + u * 2) + late * v * v;
    const wide = WIDE * (1 + 0.06 * Math.sin(v * 3.1 - T * 3.4 + i)), U = u * wide * (n === 0 ? 1.1 : 1);
    const up = H - 0.25 - v * DROP + 0.1 * v * Math.sin(T * 4.1 + u * 3 + i), gust = blow ? blow(z) : 0;
    const p = at(view, [x - U * wideC - wave * (1 + 2.5 * gust) + (shiver + tip * H) * (up / H), (up + gust * v * v * (2.2 + 0.5 * Math.sin(T * 19 + u * 3 + i))) * rise, z - U * s * 0.3 - 0.05 + gust * v * 3]);
    return [p.x, p.y, corner];
  };
  const ink = Math.max(1.2, k * 0.06), col = c < 0 ? WRONG : TRUE, [base, dark, lit, deep] = CLOTH[col];
  // the foot of the pole, driven into a heap of stones
  P.fill(ring(B.x, B.y + 0.05 * k, 1.0 * k, 0.18 * k, 14), { col: "#050103", a1: 0.85, soft: 0.2 * k, wob: 0 });
  P.line([p3(0, 0), p3(0, H + 0.35)], [0.34 * k, 0.25 * k], INK);
  P.line([p3(0, 0), p3(0, H + 0.35)], [0.22 * k, 0.15 * k], "#3a2a40");
  P.line([p3(-0.08, 0.1), p3(-0.06, H)], [0.06 * k, 0.04 * k], RIM, { a1: 0.9 });
  for (const [u, v, r] of [[-0.5, 0.05, 0.34], [0.46, 0.07, 0.3], [-0.08, -0.12, 0.4]]) P.fill([[-1, 0.5], [-0.7, -0.4], [0.05, -0.85], [0.8, -0.3], [1, 0.5]].map(([a, b]) => [B.x + (u + a * r) * k, B.y + (v + b * r) * k, 1]), { col: "#1a0a12", ink: INK, inkW: ink, rim: RIM, rimW: 0.07 * k, rimDir: [-0.3, -0.95] });
  const cloth = [q(-1, 0, 1), q(0, 0.02), q(1, 0, 1), q(1.02, 0.3), q(0.98, 0.62), q(1.04, 0.97, 1), q(0.74, 0.8, 1), q(0.6, 0.92), q(0.34, 1.12, 1), q(0.2, 0.86, 1), q(-0.04, 0.93), q(-0.2, 0.78, 1), q(-0.4, 1.02, 1), q(-0.66, 0.84, 1), q(-0.86, 1.08, 1), q(-1.02, 0.82, 1), q(-0.98, 0.5), q(-1.03, 0.25)];
  const fold = (u0, w, col2, a1 = 1) => P.fill([q(u0 - w * 0.3, 0.04), q(u0 + w * 0.3, 0.04), q(u0 + w, 0.55), q(u0 + w * 0.8, 1.2, 1), q(u0 - w * 0.5, 1.2, 1), q(u0 - w * 0.2, 0.55)], { clip: cloth, col: col2, a1, wob: 0.6 });
  P.fill(cloth, { col: base, col2: dark, grad: [...q(0, 0.05).slice(0, 2), ...q(0, 1).slice(0, 2)], hard: 0.4, ink: INK, inkW: ink * 1.5, inkV: 1.1, tex: 0.8, wob: 0.8 });
  fold(-0.62, 0.2, deep, 0.75); fold(0.56, 0.24, deep, 0.7); fold(0.02, 0.1, dark, 0.8);
  fold(-0.34, 0.09, lit, 0.55); fold(0.84, 0.08, lit, 0.5);
  // the sewn band under the bar and above the tails
  for (const [v, w] of [[0.1, 0.085], [0.7, 0.05]]) P.fill([q(-1.1, v), q(0, v + 0.015), q(1.1, v), q(1.1, v + w), q(0, v + w + 0.015), q(-1.1, v + w)], { clip: cloth, col: "#180a12", a1: 0.9, wob: 0.3 });
  // the emblem: a great arrowhead on a dark field. It points down, at him, while it is wrong, and up at the enemy once right
  const flip = c < 0 ? (v) => 0.9 - v : (v) => v, mark = (list) => list.map(([u, v]) => q(u, flip(v), 1));
  P.fill(mark([[0, 0.14], [0.86, 0.45], [0, 0.76], [-0.86, 0.45]]), { col: "#12060c", ink: deep, inkW: ink, wob: 0.4 });
  P.fill(mark([[0, 0.17], [0.68, 0.45], [0.27, 0.42], [0.27, 0.7], [0, 0.63], [-0.27, 0.7], [-0.27, 0.42], [-0.68, 0.45]]), { col: "#f4e8d2", col2: "#b8a08c", grad: [...q(0, 0.2).slice(0, 2), ...q(0, 0.72).slice(0, 2)], ink: INK, inkW: ink * 1.3, wob: 0.4 });
  P.line(mark([[0, 0.22], [0, 0.6]]), [ink * 1.4, ink * 0.6], deep, { wob: 0.2 });
  // the cloth's folds run on across the sewn arrow, so it bends and shades with the banner
  for (const [u0, w, a1] of [[-0.55, 0.16, 0.55], [0.12, 0.09, 0.45], [0.6, 0.2, 0.5]]) fold(u0, w, deep, a1);
  fold(-0.22, 0.06, lit, 0.3);
  for (let j = 0; j < 3; j++) { const hu = -0.8 + 1.6 * hash(i * 7 + j), hv = 0.5 + 0.35 * hash(i * 3 + j * 11); P.fill([q(hu, hv - 0.07, 1), q(hu + 0.09, hv, 1), q(hu + 0.01, hv + 0.09, 1), q(hu - 0.07, hv + 0.02, 1)], { col: "#0c0306", a1: 0.85 }); }
  P.line([q(1, 0.02), q(1.02, 0.5), q(1.02, 0.96)], [0, 0.07 * k, 0.02 * k], c < 0 ? "#ff8a3c" : "#c8ffe4", { a1: 0.9, wob: 0.4 });
  // the crossbar over the cloth, its knobs and lashings, and the spear blade on top
  P.line([p3(-WIDE - 0.3, H - 0.18, -0.1), p3(0, H - 0.08, -0.1), p3(WIDE + 0.3, H - 0.18, -0.1)], [0.2 * k, 0.24 * k, 0.2 * k], INK);
  P.line([p3(-WIDE - 0.2, H - 0.15, -0.1), p3(0, H - 0.05, -0.1), p3(WIDE + 0.2, H - 0.15, -0.1)], [0.08 * k, 0.1 * k, 0.08 * k], "#6a5468");
  for (const u of [-WIDE - 0.34, WIDE + 0.34]) { const [a, b] = p3(u, H - 0.2, -0.1); P.fill(ring(a, b, 0.17 * k, 0.17 * k, 10), { col: "#4a3a50", ink: INK, inkW: ink, rim: RIM, rimW: 0.08 * k, rimDir: [-0.5, -0.86] }); }
  P.fill(sharp([p3(0, H + 1.45), p3(0.24, H + 0.62), p3(0.09, H + 0.2), p3(-0.09, H + 0.2), p3(-0.24, H + 0.62)]), { col: "#6a5872", col2: "#1a101e", grad: [...p3(-0.2, H + 0.7).slice(0, 2), ...p3(0.2, H + 0.7).slice(0, 2)], hard: 0.95, ink: INK, inkW: ink });
  // the turn's edge of green fire, one side of the cloth after the other; no sparkle
  if (n >= 0 && n <= 3) {
    const a = [1, 0.8, 0.5, 0.25][n], edge = [q(-1.03, 0.06), q(-1.1, 0.5), q(-1.02, 0.95)], edge2 = [q(1.03, 0.06), q(1.1, 0.5), q(1.04, 0.97)];
    for (const e of [edge, edge2, [q(-0.86, 1.08), q(-0.4, 1.02), q(0.34, 1.12)]]) {
      P.line(e, [0.05 * k, 0.5 * k, 0.05 * k], [0.1, 1.0, 0.5], { add: 1, soft: 0.4 * k, a1: 0.7 * a, wob: 3 });
      P.line(e, [0, 0.09 * k, 0], [1.6, 2.6, 1.9], { a1: a, wob: 2.5 });
    }
    for (let j = 0; j < 14; j++) { const h = hash(i * 17 + j), [a0, b0] = q(-1.1 + 2.2 * h, hash(i + j * 3)); const u = n / 4; P.line([[a0 + (h - 0.5) * 3 * k * u, b0 - (0.5 + 2 * u) * k * hash(j)], [a0 + (h - 0.5) * 3.3 * k * u, b0 - (0.8 + 2.4 * u) * k * hash(j)]], [0.09 * k * (1 - u), 0], [0.9, 2.4, 1.4], { wob: 0 }); }
  }
  // the dust the slam shakes off its foot
  if (n >= 0 && n <= 5) for (let j = 0; j < 7; j++) {
    const u = n / 6, a = (j - 3) / 3, r = (0.3 + 0.55 * u) * k * (0.7 + hash(j + i * 3));
    P.fill(ring(B.x + a * (0.7 + 2.2 * outCubic(u)) * k, B.y - (0.2 + 0.7 * u * hash(j)) * k, r, r * 0.6, 9), { col: "#a0604a", col2: "#3a0c12", grad: [B.x, B.y - k, B.x, B.y], a1: 0.75 * (1 - u), soft: 0.14 * k, wob: 6 });
  }
}
// all eleven at time t (the flips are drawn on twelves from their own cue). place: where each stands; blow(z) 0..1: the blast on the cloth
export function standards(P, view, t, { place = standardAt, blow } = {}) {
  const order = Array.from({ length: 11 }, (_, i) => i).sort((a, b) => at(view, place(b)).z - at(view, place(a)).z);
  for (const i of order) standard(P, view, i, t, place, blow);
}

// ---- the count ------------------------------------------------------------------------------------------------------------------
// the figures 0..9 as strokes in a box 1 wide, 1.6 tall
const DIGIT = [
  ".3,0 .7,0 1,.3 1,1.3 .7,1.6 .3,1.6 0,1.3 0,.3 .3,0", ".15,.35 .6,0 .6,1.6", "0,.35 .3,0 .75,0 1,.3 .95,.65 0,1.6 1,1.6",
  "0,.2 .4,0 .95,.2 .95,.55 .4,.75 1,1 .95,1.4 .45,1.6 0,1.4", ".75,1.6 .75,0 0,1.15 1,1.15", ".95,0 .1,0 .05,.75 .55,.62 .98,.95 .9,1.4 .45,1.6 0,1.4",
  ".85,0 .3,.35 0,1 .15,1.45 .55,1.6 .95,1.35 .9,.95 .5,.78 .05,1", "0,0 1,0 .35,1.6", ".5,.75 .08,.45 .2,.05 .8,.05 .92,.45 .5,.75 .02,1.15 .15,1.55 .85,1.55 .98,1.15 .5,.75",
  ".95,.6 .5,.82 .1,.65 .05,.25 .45,0 .85,.15 1,.6 .7,1.25 .15,1.6",
].map((s) => s.split(" ").map((p) => p.split(",").map(Number)));
function numeral(P, pts, x, y, s, col) {
  // one loaded brush stroke: heavy where it lands, thinning to a dry tail
  const q = pts.map(([u, v]) => [x + (u - 0.2 * (v - 0.8)) * s, y + v * s]), n = q.length - 1;
  const w = (k) => q.map((_, i) => s * k * (i === 0 ? 1.1 : 1 - 0.62 * (i / n) ** 1.6));
  P.line(q, w(0.42), INK, { wob: 0.8 });
  P.line(q, w(0.24), col, { wob: 0.8 });
}
// "n/of", its top left at (x, y), s px wide a figure; pop 0..1 swells it for the drawing after it changes
export function counter(P, n, of, x, y, s = 26, col = "#eaded4", pop = 0, rest = col) {
  const k = s * (1 + 0.25 * pop);
  let X = x;
  const put = (num, size, c) => { for (const ch of String(num)) { numeral(P, DIGIT[+ch], X, y - (size - s), size, c); X += size * 1.55; } };
  put(n, k, col);
  if (of === null) return;
  numeral(P, [[0.85, 0], [0.15, 1.6]], X, y, s, rest); X += s * 1.55;
  put(of, s, rest);
}

// ---- the rack: the ground behind him opens tier after tier and old arms stand up out of it -----------------------------------------
const TIER = [
  { earth: ["#1a0309", "#070103"], tone: { body: "#0e0207", ink: "#040001", inkW: 2.4, edge: "#e0621e" }, haze: "#1c040a" },
  { earth: ["#28050c", "#0d0105"], tone: { body: "#150308", ink: "#060102", inkW: 2, edge: "#c84a1a" }, haze: "#2a060c" },
  { earth: ["#360710", "#170207"], tone: { body: "#1e0409", ink: "#0d0104", inkW: 1.6, edge: "#b03818" }, haze: "#48090f" },
  { earth: ["#480a12", "#240409"], tone: { body: "#2b060b", ink: "#180206", inkW: 1.3, edge: "#962a16" }, haze: "#5c0d10" },
  { earth: ["#5a0e14", "#34060c"], tone: { body: "#3b090e", ink: "#2a050a", inkW: 0.9 }, haze: "#741211" },
  { earth: ["#6c1216", "#43090e"], tone: { body: "#4c0d12", ink: "#3c090e", inkW: 0.7 }, haze: "#8a1a12" },
];
const tierZ = (i) => -3.4 - 3.3 * i, tierY = (i) => 0.05 + 1.75 * i, tierW = (i) => 10 + 2.9 * i;
export const rackTime = (i, start = 5.55, step = 0.3) => start + step * i;

// a weapon from foot to head in the world. up: how far it has come out of its slot (the lip in front hides the rest)
function stood(P, view, foot, dir, L, kind, tone, up = 1) {
  const a = at(view, foot.map((v, j) => v - dir[j] * L * (1 - up))), b = at(view, foot.map((v, j) => v + dir[j] * L * up));
  if (a.z < 1 || b.z < 1) return null;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  if (len < 4 || Math.max(a.x, b.x) < -90 || Math.min(a.x, b.x) > 1370) return null;
  const k = (a.k + b.k) / 2;
  weapon(P, a.x, a.y, len, Math.atan2(dx, -dy), k / 105, kind, tone, clamp(b.k / a.k - 1, -0.4, 0.8));
  return at(view, foot);
}
const along = (lat, pitch) => [Math.sin(lat) * Math.cos(pitch), Math.cos(lat) * Math.cos(pitch), Math.sin(pitch)];
const KINDS = [0, 1, 0, 2, 1, 3, 2, 4, 1, 0, 0, 1];

function puff(P, x, y, r, age, seed, col = "#8a2a20") {
  if (age < 0 || age > 1) return;
  for (let j = 0; j < 4; j++) {
    const R = r * (0.4 + 0.8 * outCubic(age)) * (0.6 + 0.7 * hash(seed + j)), X = x + (j - 1.5) * r * (0.6 + 1.2 * age), Y = y - r * (0.3 + 1.6 * age * hash(seed + j + 9));
    P.fill(ring(X, Y, R, R * 0.75, 9), { col, col2: "#2c060c", grad: [X, Y + R, X, Y - R], a1: 0.62 * (1 - age), soft: R * 0.3, wob: R * 0.5 });
  }
}

// the rise: tier i starts at start + step * i. wave: when the strike reaches them (they swing over). sink 0..1: back into the ground
export function rack(F, view, t, { start = 5.55, step = 0.3, wave = null, sink = 0, haze = 1 } = {}) {
  const T = twos(t);
  for (let i = TIER.length - 1; i >= 0; i--) {
    const S = TIER[i], z = tierZ(i), W = tierW(i), t0 = rackTime(i, start, step), seed = 700 + i * 131;
    // the ground is flat until its time: each tier heaves up, overshoots, and only then do its slots open
    const lift = outBack(ramp(t0 - 0.32, t0 + 0.04, T)), y = tierY(i) * lift + (1 - clamp(lift)) * -0.1;
    if (T < t0 - 0.32) continue;
    F.cels((P) => {
      const gone = clamp(sink * 1.6 - (5 - i) * 0.12);
      const feet = [];
      for (const [row, back] of [[1, 1.3], [0, 0]]) {
        const gap = 1.22 + 0.1 * row;
        for (let j = 0, x = -W; x < W; j++, x += gap) {
          const h = hash(seed + j * 7.7 + row * 41), h2 = hash(seed + j * 3.3 + row), h3 = hash(seed + j * 11 + row * 5);
          const X = x + (h - 0.5) * 0.7 + row * 0.6, born = t0 + row * 0.09 + 0.15 * h3;
          const up = Math.max(0, outBack(ramp(born, born + 0.24, T))) * (1 - gone);
          if (up <= 0.02) { if (T > born - 0.3 && !row) feet.push([X, born, h]); continue; }
          let lat = -0.3 + (h2 - 0.5) * 0.12, fw = 0.1;
          if (wave !== null) { const s = outBack(ramp(0, 0.3, T - wave - Math.abs(X) / 55 - i * 0.03)); lat = mix(lat, 0.7 + (h2 - 0.5) * 0.14, s); fw = mix(fw, 0.55, s); }
          const L = (2.1 + 2.3 * h * h + (h3 > 0.9 ? 1.6 : 0)) * (i < 3 ? 1.4 : 1.32);
          const tone = row ? { ...S.tone, body: mixc(S.tone.body, S.haze, 0.35), edge: undefined } : S.tone;
          stood(P, view, [X, y, z - back], along(lat, fw), L, KINDS[Math.floor(hash(seed + j * 9.1 + row) * KINDS.length)], tone, up);
          if (!row) feet.push([X, born, h]);
        }
      }
      // the slab in front of their feet: a broken lip, its face in strata, the slots in it burning
      const xs = Array.from({ length: 30 }, (_, j) => -W - 3 + (j * (2 * W + 6)) / 29 + 0.5 * (hash(seed + j) - 0.5));
      const lipP = xs.map((x, j) => at(view, [x, y + 0.5 * (hash(seed + j + 50) ** 2 - 0.3) + 0.55 * (hash(seed + (j >> 2) + 90) - 0.5), z + 0.25 * hash(seed + j + 8)]));
      if (lipP.some((p) => p.z < 1)) return;
      const lip = lipP.map((p) => [p.x, p.y, 1]), mid = at(view, [0, y, z]), low = at(view, [0, y - 1.6, z]);
      const face = [...lip, [lip[lip.length - 1][0] + 40, 900, 1], [lip[0][0] - 40, 900, 1]];
      P.fill(face, { col: S.earth[0], col2: S.earth[1], grad: [640, mid.y, 640, low.y], ink: S.tone.ink, inkW: S.tone.inkW + 1, tex: 0.5, rim: "#e8601c", rimW: 2 + mid.k * 0.065, rimDir: [0, -1], wob: 2 });
      // while it is coming up it breaks the ground it leaves
      if (lift < 0.98) for (let j = 2; j < 28; j += 3) puff(P, lip[j][0], lip[j][1] + 0.3 * mid.k, 0.55 * mid.k, ramp(t0 - 0.32, t0 + 0.4, T), seed + j);
      for (let j = 1; j < 29; j += 2) {
        const h = hash(seed + j * 3), a = lip[j], k = mid.k;
        P.fill(sharp([[a[0], a[1] + 0.12 * k], [a[0] + (0.5 + h) * k, a[1] + (0.3 + 0.4 * h) * k], [a[0] + 0.25 * k, a[1] + (1 + h) * k], [a[0] - 0.4 * k, a[1] + 0.55 * k]]), { col: "#050103", a1: 0.55, clip: face });
        if (h > 0.5) P.line([[a[0], a[1] + 0.1 * k], [a[0] + (h - 0.7) * k, a[1] + 0.5 * k], [a[0] + (h - 0.6) * 1.6 * k, a[1] + (0.8 + h) * k]], [0.055 * k + 0.6, 0.03 * k, 0], "#030001", { wob: 1.5 });
      }
      for (const [x, born, h] of feet) {
        const open = smooth(born - 0.28, born - 0.02, T) * (1 - gone);
        if (open <= 0) continue;
        const a = at(view, [x - 0.3 * open, y - 0.04, z + 0.1]), b = at(view, [x + 0.3 * open, y - 0.04, z + 0.1]), k = a.k;
        const hot = 1 - 0.65 * smooth(born + 0.2, born + 0.8, T);
        P.line([xy(a), [(a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05 * k], xy(b)], [0, 0.17 * k * open + 1, 0], "#020001", { wob: 1 });
        P.line([[a.x + 0.08 * k, a.y + 0.04 * k], [(a.x + b.x) / 2, (a.y + b.y) / 2 + 0.09 * k], [b.x - 0.08 * k, b.y + 0.04 * k]], [0, 0.05 * k + 0.8, 0], [1.9, 0.6, 0.08], { add: 0.35, a1: hot, wob: 0.8 });
        const age = (T - born + 0.08) / 0.7;
        puff(P, (a.x + b.x) / 2, a.y, (0.3 + 0.25 * h) * k, age, seed + x);
        if (age > 0 && age < 0.6) for (let n = 0; n < 4; n++) {
          const u = age / 0.6, X = (a.x + b.x) / 2 + (hash(x * 9 + n) - 0.5) * 2.4 * k * u, Y = a.y - (1.2 + 1.6 * hash(n + x)) * k * u + 2.4 * k * u * u, r = (0.05 + 0.09 * hash(x + n * 3)) * k;
          P.fill(sharp([[X - r, Y], [X - r * 0.2, Y - r], [X + r, Y - r * 0.1], [X + r * 0.3, Y + r * 0.9]]), { col: "#14040a", ink: "#030001", inkW: 1, rim: RIM, rimW: r * 0.6, rimDir: [0, 1] });
        }
      }
    });
    if (haze && i) {
      const lipY = at(view, [0, y, z]).y;
      F.sky("MIST", { t: i * 4 + t * 0.6, a: S.haze, aa: 0.42 * haze * clamp(lift), b: [0, 0, lipY + 26, 1.6], blend: "over" });
    }
  }
}

// ---- the field before him: what lies planted between the ridge and the army ------------------------------------------------------
export const WAVE = { at: 11.74, speed: 62 };
const front = (t, wave, speed) => (wave === null ? -1 : (twos(t) - wave) * speed);

// wave: the second of the strike (null: none). lane: clear half width along the split. sink 0..1. from, to: depth in metres
export function field(P, view, t, { wave = null, speed = WAVE.speed, sink = 0, from = 7, to = 120, lane = 1.1, thin = 1 } = {}) {
  const T = twos(t), lens = 1 / Math.tan((view.fov * Math.PI) / 360), rows = [];
  for (let z = 6, j = 0; z < to; j++, z *= 1.082) if (z >= from) rows.push([z, j]); // the same rows in every shot
  for (let r = rows.length - 1; r >= 0; r--) {
    const [z, j] = rows[r], depth = z - view.eye[2], half = depth * (680 / (360 * lens)) + 3, gap = (1.35 + z * 0.012) / thin, haze = smooth(14, 110, z);
    const tone = { body: mixc("#120308", "#4a0a10", haze), ink: mixc("#030001", "#3a070c", haze), inkW: mix(2, 0.5, haze), edge: z < 34 ? "#d0551c" : undefined };
    for (let i = Math.floor((view.eye[0] - half) / gap); i * gap < view.eye[0] + half; i++) {
      const h = hash(i * 7.1 + j * 131), h2 = hash(i * 3.7 + j * 17 + 5), h3 = hash(i * 11.3 + j * 7 + 2);
      const x = (i + (h - 0.5) * 0.9) * gap, Z = z * (1 + 0.06 * (h3 - 0.5));
      if (Math.abs(x) < lane + 0.3 * h3 || h3 < 0.06) continue;
      let lat = (h2 - 0.5) * 0.3, pitch = -0.6 + (h - 0.5) * 0.25, lit = false;
      if (wave !== null) {
        const tau = T - wave - Z / speed - 0.03 * h3;
        if (tau > 0) {
          lit = true;
          const s = outBack(ramp(0, 0.26, tau));
          pitch = mix(pitch, 1.02 + (h - 0.5) * 0.2, s) + 0.14 * Math.sin(tau * 17 + h * 6) * Math.exp(-tau * 3);
          lat += Math.sign(x) * 0.75 * Math.exp(-Math.abs(x) / 7) * clamp(s);
        }
      }
      const L = (1.9 + 2.3 * h2 * h2) * (1 - sink * (0.8 + 0.2 * h)), dir = along(lat, pitch), kind = KINDS[Math.floor(h3 * 997) % KINDS.length];
      if (L < 0.15) continue;
      if (depth < 34) { stood(P, view, [x, 0, Z], dir, L, kind, lit && !sink ? { ...tone, edge: "#ffb852" } : tone); continue; }
      // far off: a shaft and what is on it
      const a = at(view, [x, 0, Z]), b = at(view, [x + dir[0] * L, dir[1] * L, Z + dir[2] * L]);
      if (a.x < -30 || a.x > 1310 || a.z < 1) continue;
      const k = a.k, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, w = 0.07 * k + 0.7;
      P.line([xy(a), xy(b)], [w, w], tone.body, { wob: 0, step: 60 });
      if (kind === 1 || kind === 4) P.line([[b.x - ux * len * 0.22 - uy * 0.24 * k, b.y - uy * len * 0.22 + ux * 0.24 * k], [b.x - ux * len * 0.22 + uy * 0.24 * k, b.y - uy * len * 0.22 - ux * 0.24 * k]], [w, w], tone.body, { wob: 0, step: 60 });
      else P.fill(sharp([[b.x + ux * 0.3 * k, b.y + uy * 0.3 * k], [b.x - uy * 0.13 * k, b.y + ux * 0.13 * k], [b.x - ux * 0.16 * k, b.y - uy * 0.16 * k], [b.x + uy * 0.13 * k, b.y - ux * 0.13 * k]]), { col: tone.body, wob: 0, step: 60 });
      if (lit ? !sink && h > 0.25 : z < 60 && h > 0.5) P.line([xy(a), xy(b)], [0, lit ? 1.3 : 0.8], lit ? "#f09040" : "#a8341a", { wob: 0, step: 60, a1: 0.85 });
    }
  }
  // the wave's own front: ragged dust it kicks up, some of it standing high, and clods over it
  const Z = front(t, wave, speed);
  if (Z > from && Z < to * 1.1) {
    const half = (Z - view.eye[2]) * (680 / (360 * lens)), n = Math.floor(T * 12 + 1e-6);
    for (let i = 0; i < 64; i++) {
      const x = (i / 63 - 0.5) * 2 * half + (hash(i) - 0.5) * 6, a = at(view, [x, 0.1, Z - 7 * hash(i + 3) - 0.004 * x * x]), big = hash(i + 7) ** 3, R = a.k * (0.45 + 2.3 * big);
      if (a.z < 1) continue;
      const lobe = Array.from({ length: 11 }, (_, j) => { const u = Math.PI + (j / 10) * Math.PI, q = 0.6 + 0.75 * hash(i * 13 + j + n); return [a.x + Math.cos(u) * R * 1.5 * q, a.y + Math.sin(u) * R * (0.7 + 1.3 * big) * q + (j % 10 ? 0 : R * 0.25), j % 3 === 0 ? 1 : 0]; });
      P.fill(lobe, { col: "#d8743a", col2: "#4a0e12", grad: [a.x, a.y - R * 1.5, a.x, a.y], hard: 0.35, a1: 0.5 + 0.2 * big, soft: R * 0.16, wob: R * 0.45, tex: 0.6 });
      if (i % 3 === 0) for (let j = 0; j < 3; j++) {
        const X = a.x + (hash(i + j * 5 + n) - 0.5) * 3 * R, Y = a.y - R * (1 + 1.4 * hash(i + j + 9)), q = R * (0.07 + 0.1 * hash(i + j));
        P.fill(sharp([[X - q, Y], [X - q * 0.1, Y - q * 1.3], [X + q, Y - q * 0.1], [X + q * 0.2, Y + q]]), { col: "#14040a", rim: [1.6, 0.8, 0.2], rimW: q * 0.6, rimDir: [-x / (Math.abs(x) + 4), 0.8] });
      }
    }
  }
}

// ---- what the strike throws up ---------------------------------------------------------------------------------------------------
// stones and earth from the sword's point, and a ring of dust running out over the ground
export function strike(P, view, age, point = [0, 0, 2]) {
  if (age < 0 || age > 1.4) return;
  const T = twos(age);
  const R = 0.6 + 9 * outCubic(T / 0.8), fade = 1 - smooth(0.25, 0.9, T);
  if (fade > 0) for (let i = 0; i < 28; i++) {
    const a = (i / 28) * 6.283, p = at(view, [point[0] + R * Math.cos(a), point[1] + 0.2, point[2] + R * 0.7 * Math.sin(a)]);
    if (p.z < 1) continue;
    const r = p.k * (0.35 + 0.5 * hash(i)) * (0.5 + T);
    P.fill(ring(p.x, p.y - r * 0.4, r * 1.4, r, 10), { col: "#c8663a", col2: "#38090e", grad: [p.x, p.y - r * 1.4, p.x, p.y + r * 0.4], a1: 0.7 * fade, soft: r * 0.3, wob: r * 0.6 });
  }
  for (let i = 0; i < 44; i++) {
    const a = hash(i) * 6.283, v = 2 + 8 * hash(i + 9), up = 4 + 9 * hash(i + 4);
    const y = point[1] + up * T - 8 * T * T, p = at(view, [point[0] + Math.cos(a) * v * T, y, point[2] + Math.sin(a) * v * T * 0.6]);
    if (y < -0.1 || p.z < 1) continue;
    const r = p.k * (0.05 + 0.22 * hash(i + 21) ** 3), th = i + T * 9 * (hash(i + 2) - 0.5);
    const lump = Array.from({ length: 6 }, (_, n) => { const u = th + (n / 6) * 6.283, q = r * (0.55 + 0.9 * hash(i * 7 + n)); return [p.x + q * Math.cos(u), p.y + q * Math.sin(u), 1]; });
    P.fill(lump, { col: "#160509", ink: "#030001", inkW: 1.4, rim: [1.2, 0.5, 0.1], rimW: r * 0.55, rimDir: [-Math.cos(a) * 0.4, 0.9], wob: 0.5 });
  }
}

// a man of the army as one black shape, turned by ang about its middle, s px tall
export function flung(P, x, y, s, ang, col = "#100207", rim = "#e8651e") {
  const c = Math.cos(ang), n = Math.sin(ang), q = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s, 1];
  const o = { col, ink: INK, inkW: Math.max(0.8, s * 0.012), rim, rimW: s * 0.03, rimDir: [-0.2, -0.98], wob: 0.4 };
  P.line([q(0.34, 0.4), q(0.16, -0.62)], [s * 0.028, s * 0.028], col);
  P.fill([q(0.16, -0.62), q(0.11, -0.66), q(0.13, -0.78), q(0.2, -0.67)], o);
  for (const limb of [[[-0.07, 0.08], [-0.2, 0.26], [-0.14, 0.48]], [[0.07, 0.08], [0.24, 0.2], [0.4, 0.3]], [[-0.12, -0.2], [-0.32, -0.3], [-0.44, -0.44]], [[0.13, -0.2], [0.27, -0.06], [0.26, 0.1]]]) {
    P.line(limb.map(([u, v]) => q(u, v)), [s * 0.11, s * 0.085, s * 0.075], col);
  }
  P.fill([q(-0.19, -0.24), q(-0.07, -0.3), q(0.08, -0.3), q(0.19, -0.23), q(0.1, 0.12), q(-0.1, 0.12)], o);
  P.fill([q(-0.12, -0.34), q(-0.13, -0.44), q(-0.05, -0.51), q(0.06, -0.5), q(0.12, -0.42), q(0.12, -0.33), q(0.15, -0.31), q(0.07, -0.27), q(-0.07, -0.27), q(-0.15, -0.31)], o);
}
// the ranks along the line thrown back and up as the split reaches them
export function thrown(P, view, t, { wave = WAVE.at, speed = 100, n = 150 } = {}) {
  for (let i = 0; i < n; i++) {
    const m = i % 2 ? 1 : -1, z0 = 30 + 60 * hash(i + 41) ** 1.5, tau = twos(t) - wave - z0 / speed - 0.12 * hash(i + 7);
    if (tau < 0) continue;
    const x = m * (0.6 + 14 * hash(i + 3) ** 1.4 + (4 + 20 * hash(i + 11)) * tau), y = 1 + (5 + 24 * hash(i + 23) ** 1.3) * tau - 6.5 * tau * tau;
    if (y < -0.5) continue;
    const p = at(view, [x, y, z0 + (2 + 8 * hash(i + 31)) * tau]);
    if (p.z < 1 || p.x < -60 || p.x > 1340) continue;
    flung(P, p.x, p.y, 3.4 * p.k, m * (0.5 + tau * (2 + 5 * hash(i + 5))) + hash(i), mixc("#0d0206", "#3a070d", smooth(40, 110, z0)));
  }
}
// pieces of the red sky coming away from the tear, age seconds after it opens
export function skyShards(P, view, age) {
  if (age < 0 || age > 2.2) return;
  const T = twos(age);
  for (let i = 0; i < 46; i++) {
    const born = 0.5 * hash(i + 2), a = T - born;
    if (a < 0) continue;
    const el = 0.04 + 0.6 * hash(i + 9) ** 1.4, m = i % 2 ? 1 : -1;
    const p = at(view, [view.eye[0] + m * 14, view.eye[1] + 900 * Math.sin(el), view.eye[2] + 900 * Math.cos(el)]);
    if (p.z < 1) continue;
    const X = p.x + m * (14 + 120 * hash(i + 4)) * a + m * 6, Y = p.y + 40 * a + 110 * a * a, r = (5 + 28 * hash(i + 6) ** 2) * (1 - 0.35 * a / 2.2), th = i + a * 3 * (hash(i + 8) - 0.5);
    if (Y > p.y + 260) continue;
    // a splinter, never a tile: three or four corners, long one way
    const q = [[0, -1.5 - hash(i + 12)], [0.2 + 0.4 * hash(i + 13), -0.1], [0.1 * (i % 3), 0.5 + 0.6 * hash(i + 14)], [-0.15 - 0.4 * hash(i + 15), 0.15]].slice(0, i % 3 ? 4 : 3).map(([u, v]) => [X + (u * Math.cos(th) - v * Math.sin(th)) * r, Y + (u * Math.sin(th) + v * Math.cos(th)) * r, 1]);
    P.fill(q, { col: "#5c0710", col2: "#1c0208", grad: [X - r, Y - r, X + r, Y + r], hard: 0.9, ink: INK, inkW: 1.6, rim: [1.5, 0.9, 0.55], rimW: 3 + r * 0.08, rimDir: [-m, 0], wob: 0.4 });
  }
}

// the three impact drawings of the strike, flat two tones: k 0, 1, 2. (x, y) the sword's point on the sheet. Draw him over it
export const IMPACT = [["#ffe6c4", "#0d0206", "#8a1208"], ["#080103", "#fff1d8", "#e8501a"], ["#7a0a10", "#0a0104", "#ffd9b0"]];
export function impact(P, k, x = 640, y = 640) {
  const [bg, fg, hot] = IMPACT[k];
  P.fill(sharp([[-60, -60], [1340, -60], [1340, 780], [-60, 780]]), { col: bg, wob: 0 });
  for (let i = 0; i < 34; i++) {
    const a = -Math.PI * ((i + hash(i + k * 40)) / 34) * 1.16 + 0.25, w = 0.006 + 0.03 * hash(i * 3 + k) ** 2, r0 = 70 + 240 * hash(i + 5 + k * 9);
    P.fill(sharp([[x + r0 * Math.cos(a), y + r0 * Math.sin(a)], [x + 1600 * Math.cos(a - w), y + 1600 * Math.sin(a - w)], [x + 1600 * Math.cos(a + w), y + 1600 * Math.sin(a + w)]]), { col: i % 5 ? fg : hot, wob: 0, step: 80 });
  }
  const jag = (w, seed) => { const up = Array.from({ length: 12 }, (_, i) => [x + (hash(seed + i) - 0.5) * 34 - w * (1 - i / 14), y + 90 - i * 76, 1]); return [...up, ...[...up].reverse().map(([a, b], i) => [a + 2 * w * (1 - (11 - i) / 14), b, 1])]; };
  P.fill(jag(k === 0 ? 30 : 40, 3), { col: hot, wob: 0 });
  P.fill(jag(k === 1 ? 22 : 16, 3), { col: fg, wob: 0 });
  const star = (r, seed) => Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 6.283, d = i % 2 ? r * 0.3 : r * (0.6 + hash(seed + i)); return [x + d * Math.cos(a), y + d * 0.55 * Math.sin(a), 1]; });
  P.fill(star(k === 0 ? 270 : 350, 11 + k), { col: hot, wob: 0 });
  P.fill(star(k === 0 ? 170 : 200, 17 + k), { col: fg, wob: 0 });
}
