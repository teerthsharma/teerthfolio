// His magic: mandalas of orange sparks, green bands of time, the winding back of the whole frame, the gate, the one small sphere
// and his earlier selves. Everything is drawn on twos: thin dark ink, a coloured sheath, a white-hot core, so it reads on light and dark.
// shield, bands, sphere and scatter draw into the painter. rewind and gate also lay a full-frame layer: give each its own F.cels,
// and under a moved sheet camera pass the same one as `cam`.
import { glsl } from "../gl.js";
import { at as project, basis, stand } from "../space.js";
import { clamp, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

const TAU = Math.PI * 2;
export const FIRE = { ink: "#3a0906", col: "#ff8616", deep: "#d93c10", core: [2.1, 1.45, 0.5] };
export const TIME = { ink: "#012a1f", col: "#3cf5a2", deep: "#0c9a66", core: [1.4, 2.4, 2.0] };
const rnd = (a, b = 0) => hash(a * 12.9898 + b * 4.1414 + 0.137);
const ell = (x, y, rx, ry = rx, n = 40, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * TAU; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
const arc = (x, y, r, a0, a1, ry = r) => { const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(r, ry)) / 14)); return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * ry]; }); };

// runes of our own, on a 2 x 2 lattice: stems, hooks, nests and hourglasses, none of them a letter
const bow = (cx, cy, r, a0, a1) => Array.from({ length: 6 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 5; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const GLYPHS = [
  [[[0, -1], [0, 1]], [[-1, -0.2], [0, 0.45], [1, -0.2]], [[-0.7, -0.9], [0, -0.4], [0.7, -0.9]]],
  [bow(0, -0.55, 0.85, 0.15, 3.0), [[0, 0.3], [0, 1]], [[-0.55, 1], [0.55, 1]], [[-0.1, -0.7], [0.1, -0.7]]],
  [[[0, -1], [0.95, 0.65], [-0.95, 0.65], [0, -1]], [[-1, 0.05], [1, 0.05]]],
  [bow(0, 0, 0.62, 0, 6.2832), [[-1.1, 0], [1.1, 0]], [[0, 0.62], [0, 1.1]]],
  [[[1, -1], [-1, -1], [-1, 1], [0.7, 1], [0.7, -0.3], [-0.2, -0.3], [-0.2, 0.35]]],
  [[[-0.75, -1], [0.75, -1], [-0.75, 1], [0.75, 1], [-0.75, -1]], [[-1.05, 0], [-0.55, 0]], [[0.55, 0], [1.05, 0]]],
  [bow(-1.15, 0, 0.95, -1.0, 1.0), bow(1.15, 0, 0.95, 2.14, 4.14), [[-0.06, -0.1], [0.06, 0.1]]],
  [[[-0.9, -1], [-0.9, -0.15], [0, 0.35], [0.9, -0.15], [0.9, -1]], [[0, -1], [0, 1]], [[-0.5, 0.75], [0.5, 0.75]]],
];

// strokes { pts, w (a width or one per point), a }. Three passes, so the ink shows only round the whole figure.
function inked(P, strokes, pal, { ink = 1.6, a1 = 1, core = 0.32, wob = 0.6 } = {}) {
  const widths = (s, f, plus) => (Array.isArray(s.w) ? s.w : [s.w, s.w]).map((w) => (w > 0 ? w * f + plus : 0));
  const pass = (col, f, plus) => { for (const s of strokes) P.line(s.pts, widths(s, f, plus), col, { a1: a1 * (s.a ?? 1), step: 1e4, wob }); };
  if (ink > 0) pass(pal.ink, 1, ink * 2);
  pass(pal.col, 1, 0);
  if (core > 0) pass(pal.core, core, 0);
}
const glow = (P, pts, w, col, a1, soft = w) => P.line(pts, [w, w], col, { add: 1, soft, a1, step: 1e4, wob: 0 });
const disc = (P, x, y, r, col, a1, soft = r * 0.7) => P.fill(ell(x, y, r, r, 24), { col, add: 1, soft, a1, step: 1e4, wob: 0 });

// ---- the mandala ----------------------------------------------------------------------------------------------------------------
// one thick ring, one figure of two polygons at half its weight, fine dim runes, and a middle left clear so that what is behind reads.
// its drawing in the plane, radius 1: strokes { p: [[u, v, corner]], w: width factor, n: how far behind the plane }
function figureOf(T, k, spin, on, detail) {
  const rim = [], fig = [], runes = [], when = (a) => clamp(on * 1.8 - a);
  const ring = (S, R, w, a, { dash = 0, rot = 0 } = {}) => {
    const s = outCubic(when(a)); if (s <= 0) return;
    const pieces = dash || 8, span = dash ? (TAU / dash) * 0.55 : TAU / 8;
    for (let i = 0; i < pieces; i++) {
      const a0 = rot - 1.57 + (i / pieces) * TAU;
      if (!dash && i / pieces >= s) continue;
      const a1 = a0 + (dash ? span * s : Math.min(span, TAU * s - (i / pieces) * TAU)), m = Math.max(2, Math.ceil(((a1 - a0) * R) / 0.1));
      S.push({ p: Array.from({ length: m + 1 }, (_, j) => { const q = a0 + ((a1 - a0) * j) / m; return [Math.cos(q) * R, Math.sin(q) * R]; }), w, n: 0 });
    }
  };
  ring(rim, 1, 1.75, 0);
  ring(fig, 0.83, 0.3, 0.15);
  const sides = k > 0.3 ? 4 : 3; // two squares locked together; two triangles while he is weak
  for (const [off, a] of [[0, 0.35], [Math.PI / sides, 0.5]]) {
    if (when(a) <= 0) continue;
    const R = 0.83 * outBack(when(a));
    fig.push({ p: Array.from({ length: sides + 1 }, (_, i) => { const q = off - T * 1.3 * spin + (i / sides) * TAU; return [Math.cos(q) * R, Math.sin(q) * R, 1]; }), w: 0.85, n: 0 });
  }
  if (k > 0.45 && detail) for (let i = 0; i < 20 && i / 20 <= when(0.7); i++) {
    const q = T * 0.7 * spin + (i / 20) * TAU;
    for (const line of GLYPHS[i % GLYPHS.length]) runes.push({ p: line.map(([gx, gy]) => { const R = 0.915 - gy * 0.028, d = q + gx * 0.035; return [Math.cos(d) * R, Math.sin(d) * R, 1]; }), w: 0.24, n: 0 });
  }
  if (k > 0.75) ring(runes, 1.15, 0.26, 0.5, { dash: 36, rot: -T * 0.7 * spin });
  return { rim, fig, runes };
}
// plane to sheet: turned about its upright by tilt (1: edge on), a little pitch, perspective, then rolled
function projector(x, y, r, tilt, roll, pitch = 0.1) {
  const th = tilt * 1.47, c = Math.cos(th), s = Math.sin(th), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll), D = 2.6;
  return (u, v, n = 0) => {
    const X = u * c - n * s, Z0 = u * s + n * c, Y = v * cp - Z0 * sp, Z = v * sp + Z0 * cp, k = D / (D + Z), dx = X * k * r, dy = Y * k * r;
    return [x + dx * cr - dy * sr, y + dx * sr + dy * cr, k];
  };
}
// the near side of a turned ring is heavier than the far side: that is what sells the turn
const drawn = (S, to, w0) => S.map(({ p, w, n, a }) => {
  const q = p.map(([u, v, c, m]) => [...to(u, v, m ?? n), c]);
  return { pts: q.map(([x, y, , c]) => [x, y, c]), w: q.map((s) => Math.max(Math.min(1.1, w0 * 0.6), w * w0 * s[2] ** 1.6)), a };
});

// sparks born on the rim, flung along the tangent, falling; three or four drawings each
function rimSparks(P, to, T, r, n, { R = 1, dir = 1, speed = 2.3, life = 0.34, seed = 0, ground, size = 1, a1 = 1 } = {}) {
  const strokes = [];
  for (let i = 0; i < n; i++) {
    const ph = T / life + rnd(i + seed, 1), cyc = Math.floor(ph), age = ph - cyc, th = rnd(i + seed, cyc + 3) * TAU, v = speed * (0.25 + rnd(i + seed, cyc + 7) ** 2);
    const pos = (q) => {
      const s = q * life, c = Math.cos(th), sn = Math.sin(th);
      const p = to(c * R - sn * dir * v * s + c * v * s * 0.42, sn * R + c * dir * v * s + sn * v * s * 0.42);
      p[1] += r * 2.4 * s * s;
      if (ground != null && p[1] > ground) p[1] = ground - (p[1] - ground) * 0.45;
      return [p[0], p[1]];
    };
    const tail = Math.max(0, age - 0.3 - 0.25 * rnd(i, 9)), w = Math.max(Math.min(1.4, r * 0.04), r * 0.026 * size * (1 - age) * (0.5 + 1.2 * rnd(i + seed, 5)));
    strokes.push({ pts: [pos(tail), pos((tail + age) / 2), pos(age + 0.02)], w: [0, w * 0.8, w], a: 1 });
  }
  inked(P, strokes, FIRE, { ink: 1.1, core: 0.45, a1, wob: 0 });
}

// the mandala of orange sparks: r its radius, k its strength, tilt 0 face on .. 1 edge on, broken 0 whole .. 1 gone.
// also: on 0..1 draws it on, spin its turning speed, roll turns the whole, sparks: false leaves the rim quiet
export function shield(P, x, y, r, { t = 0, k = 1, tilt = 0, broken = 0, on = 1, spin = 1, roll = 0, sparks = true } = {}) {
  if (k <= 0 || r <= 0 || on <= 0 || broken >= 1) return;
  const T = twos(t), f = Math.floor(t * 12 + 1e-6), b = clamp(broken), to = projector(x, y, r * (1 + 0.012 * (rnd(f, 2) - 0.5)), tilt, roll);
  const w0 = Math.max(Math.min(1.8, r * 0.048), r * (0.028 + 0.01 * k)), detail = r > 46, S = figureOf(T, r > 30 ? k : Math.min(k, 0.3), spin, on, detail);
  const lit = (0.55 + 0.45 * Math.min(1, k)) * (1 - smooth(0, 0.3, b)) * on;
  if (lit > 0) { // warm light close round the rim, nothing over the middle
    const halo = ell(0, 0, 1, 1, 48).concat([[1, 0]]).map(([u, v]) => to(u, v).slice(0, 2));
    glow(P, halo, r * 0.2, "#ff4a08", 0.17 * lit, r * 0.16);
    glow(P, halo, r * 0.08, "#ff861c", 0.48 * lit, r * 0.07);
  }
  if (b < 0.1) { // whole, or whole for the two drawings its cracks take
    if (tilt > 0.12) inked(P, drawn(S.rim.map((q) => ({ ...q, w: 0.9, n: 0.12 })), to, w0), { ...FIRE, col: FIRE.deep }, { ink: r * 0.008, core: 0 }); // the thickness of it
    inked(P, drawn(S.runes, to, w0), FIRE, { ink: Math.max(0.7, r * 0.005), core: 0, a1: 0.7 });
    inked(P, drawn(S.fig, to, w0), FIRE, { ink: Math.max(0.9, r * 0.008), core: 0.3 });
    inked(P, drawn(S.rim, to, w0), FIRE, { ink: Math.max(1.3, r * 0.016), core: 0.44 });
  } else shatter(P, S, to, b, w0, r);
  if (b > 0 && b < 0.24) cracks(P, to, b, r);
  if (sparks && on > 0.5) {
    const n = Math.round((r > 46 ? 8 + 18 * k : 3 + 3 * k) * (1 - smooth(0, 0.4, b)));
    rimSparks(P, to, T, r, n, { dir: Math.sign(spin) || 1, R: 1.03, speed: 1.6 + 1.1 * k, seed: 3, size: 0.85 });
  }
}
// it breaks into pieces of itself: slabs torn out of the outer ring, each with its runes and its corner of the figure, turning and falling
function shatter(P, S, to, b, w0, r) {
  const OUT = 9, IN = 5, which = (u, v) => { const R = Math.hypot(u, v), a = (Math.atan2(v, u) + 0.3 * Math.sin(R * 9)) / TAU + 1; return R > 0.72 ? Math.floor((a % 1) * OUT) : OUT + Math.floor((a % 1) * IN); };
  const e = ramp(0.08, 1, b), move = (j) => {
    const out = j < OUT, a = out ? ((j + 0.5) / OUT) * TAU : ((j - OUT + 0.5) / IN) * TAU, R = out ? 0.95 : 0.45, cu = Math.cos(a) * R, cv = Math.sin(a) * R;
    const go = (0.3 + 0.95 * rnd(j, 21)) * outCubic(e), spin = (rnd(j, 22) - 0.5) * 6 * e, c = Math.cos(spin), s = Math.sin(spin), fall = 1.25 * e * e;
    const du = Math.cos(a + rnd(j, 23) - 0.5) * go, dv = Math.sin(a + rnd(j, 23) - 0.5) * go + fall, shrink = 1 - 0.45 * smooth(0.5, 1, b);
    return (u, v, n = 0) => to(cu + du + ((u - cu) * c - (v - cv) * s) * shrink, cv + dv + ((u - cu) * s + (v - cv) * c) * shrink, n);
  };
  const live = 1 - smooth(0.6, 1, b), moves = Array.from({ length: OUT + IN }, (_, j) => move(j));
  const at_ = (j, R, a) => [...moves[j](Math.cos(a) * R, Math.sin(a) * R).slice(0, 2), 1];
  for (let j = 0; j < OUT; j++) { // the ring's own band
    const a0 = (j / OUT) * TAU, da = TAU / OUT;
    const q = [at_(j, 0.84, a0 + 0.09), at_(j, 1.1, a0 + 0.01), at_(j, 1.07 + 0.07 * rnd(j, 30), a0 + da * 0.5), at_(j, 1.09, a0 + da - 0.03), at_(j, mix(0.78, 0.94, rnd(j, 31)), a0 + da - 0.02 - 0.13 * rnd(j, 32)), at_(j, 0.82, a0 + da * 0.45)];
    P.fill(q, { col: "#ffb23c", col2: "#c9300c", grad: [q[1][0], q[1][1], q[0][0], q[0][1]], hard: 0.9, a1: live, ink: FIRE.ink, inkW: Math.max(2, r * 0.026), rim: "#ffe9a8", rimW: Math.max(3, r * 0.045), wob: 0.4 });
  }
  for (let j = OUT; j < OUT + IN; j++) { // and slivers of the middle that was clear
    const a = ((j - OUT + rnd(j, 34)) / IN) * TAU;
    P.fill([at_(j, 0.2, a), at_(j, 0.68, a - 0.16), at_(j, 0.52, a + 0.3)], { col: "#ffb23c", a1: 0.3 * live, ink: "#ffd98a", inkW: Math.max(1.2, r * 0.008), wob: 0.4 });
  }
  const pieces = [];
  for (const { p, w, n, cut } of [...S.rim, ...S.fig, ...S.runes.map((q) => ({ ...q, cut: true }))]) {
    let run = null, id = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const [au, av] = p[i], [bu, bv] = p[i + 1], m = Math.max(1, Math.ceil(Math.hypot(bu - au, bv - av) / 0.13));
      for (let s = 0; s < m; s++) {
        const u0 = mix(au, bu, s / m), v0 = mix(av, bv, s / m), u1 = mix(au, bu, (s + 1) / m), v1 = mix(av, bv, (s + 1) / m), j = which((u0 + u1) / 2, (v0 + v1) / 2);
        if (j !== id) { id = j; run = { j, p: [[u0, v0, 1]], w, n, cut }; pieces.push(run); }
        run.p.push([u1, v1, 1]);
      }
    }
  }
  const of = (cut) => pieces.filter((q) => !q.cut === !cut).flatMap((q) => drawn([q], moves[q.j], w0 * live * 0.85));
  inked(P, of(true), { ...FIRE, col: FIRE.ink }, { ink: 0, core: 0, a1: 0.8 }); // the runes, cut into the slabs that carry them
  inked(P, of(false), FIRE, { ink: Math.max(1, r * 0.008) });
  // what flies out of it
  const s = [];
  for (let i = 0; i < 14; i++) {
    const a = rnd(i, 51) * TAU, v = 0.5 + 1.5 * rnd(i, 52), pos = (q) => { const d = 0.55 + v * outCubic(q); const p = to(Math.cos(a) * d, Math.sin(a) * d); return [p[0], p[1] + r * 0.9 * q * q]; };
    const w = r * 0.035 * (1 - b) * (0.4 + rnd(i, 53));
    if (w > 0.6) s.push({ pts: [pos(Math.max(0, b - 0.16)), pos(Math.max(0, b - 0.07)), pos(b + 0.03)], w: [0, w * 0.7, w] });
  }
  inked(P, s, FIRE, { ink: 0.9, core: 0.55, wob: 0 });
}

function cracks(P, to, b, r) {
  for (let i = 0; i < 7; i++) {
    const a = rnd(i, 41) * TAU, p = Array.from({ length: 6 }, (_, j) => { const R = (j / 5) * 1.12, d = a + (j ? (rnd(i * 7 + j, 42) - 0.5) * 0.6 : 0); return [...to(Math.cos(d) * R, Math.sin(d) * R).slice(0, 2), 1]; });
    const w = 1 - smooth(0.12, 0.24, b);
    P.line(p, [r * 0.085 * w, r * 0.04 * w, 0], FIRE.ink, { step: 1e4, wob: 0 });
    P.line(p, [r * 0.055 * w, r * 0.026 * w, 0], [2.8, 2.6, 2.2], { step: 1e4, wob: 0 });
  }
}

// ---- green bands of time round a wrist, a figure or an eye ----------------------------------------------------------------------
// r the inner band's radius, k how many and how bright, spin an added turn (radians). tilt 0 flat on (an eye) .. 1 edge on;
// half "back" or "front" draws one side only, so a wrist can pass through; roll leans the whole set
export function bands(P, x, y, r, { t = 0, k = 1, spin = 0, tilt = 0.8, half, roll = -0.18 } = {}) {
  if (k <= 0 || r <= 0) return;
  const T = twos(t), flat = 1 - clamp(tilt), al = clamp(tilt) * 1.42, w0 = Math.max(1.7, r * 0.034);
  const SET = [[al, roll, 1, 1, 0.01, 0.2], [al - 0.42 * (1 - flat), roll + 0.62 * (1 - flat), 1.24, -1, 0.35, 0.6], [al - 0.2 * (1 - flat), roll - 0.75 * (1 - flat), 1.47, 1, 0.65, 0.9]];
  SET.forEach(([alpha, beta, R0, dir, lo, hi], i) => {
    const up = ramp(lo, hi, k); if (up <= 0) return;
    const R = R0 * (0.55 + 0.45 * outBack(up)), ca = Math.cos(alpha), sa = Math.sin(alpha), cb = Math.cos(beta), sb = Math.sin(beta), turn = dir * (T * 1.4 + spin);
    const to = (a, q) => { const X = Math.cos(a) * q, Y0 = Math.sin(a) * q, Z = Y0 * sa, p = 3.6 / (3.6 + Z), dx = X * p * r, dy = Y0 * ca * p * r; return [x + dx * cb - dy * sb, y + dx * sb + dy * cb, p, Z]; };
    const sides = { back: [], front: [] };
    const add = (polar, w) => { // polar: [angle, radius]; cut where it passes behind
      let run = null, side = null;
      for (const [a, q] of polar) {
        const p = to(a, q), s = p[3] > 0.02 && tilt > 0.25 ? "back" : "front", pt = [p[0], p[1], 1], wp = Math.max(1.1, w * w0 * p[2] ** 2);
        if (s !== side) { const prev = run; run = { pts: prev ? [prev.pts.at(-1)] : [], w: prev ? [wp] : [] }; sides[s].push(run); side = s; }
        run.pts.push(pt); run.w.push(wp);
      }
    };
    const circle = (q, w) => add(Array.from({ length: 73 }, (_, j) => [turn + (j / 72) * TAU, q]), w);
    const inner = R * 0.8, mid = (R + inner) / 2;
    circle(R, 1); circle(inner, 0.55);
    const N = Math.round(14 * R);
    for (let j = 0; j < N; j++) {
      const a = turn + (j / N) * TAU;
      if (j % 7 === 6) { add([[a, inner * 0.96], [a, R * 1.09]], 0.75); continue; }
      if (r * R > 22) for (const line of GLYPHS[(j + i * 3) % GLYPHS.length]) add(line.map(([gx, gy]) => [a + (gx * 0.065) / R, mid - gy * R * 0.062]), 0.36);
      else add([[a, inner * 1.05], [a, R * 0.95]], 0.5);
    }
    for (const s of ["back", "front"]) {
      if (half && half !== s) continue;
      const back = s === "back", strip = Array.from({ length: 37 }, (_, j) => (j / 36) * Math.PI + (back ? 0 : Math.PI)).map((a) => to(a, mid).slice(0, 2));
      if (tilt > 0.25 || !back) glow(P, tilt > 0.25 ? strip : ell(x, y, mid * r, mid * r, 48).concat([[x + mid * r, y]]), r * R * 0.16, "#14c884", (back ? 0.16 : 0.3) * k * up, r * 0.1);
      inked(P, sides[s].filter((q) => q.pts.length > 1), back ? { ...TIME, col: TIME.deep, core: TIME.col } : TIME, { ink: back ? 1 : 1.4, core: back ? 0.25 : 0.42, wob: 0.4 });
    }
    // motes running round it
    for (let j = 0; j < 3; j++) {
      const a = dir * T * 4.2 + spin * dir + j * 2.1 + i, p = to(a, R * 1.03);
      if (half && half !== (p[3] > 0.02 && tilt > 0.25 ? "back" : "front")) continue;
      inked(P, [{ pts: [to(a - dir * 0.55, R * 1.03).slice(0, 2), to(a - dir * 0.27, R * 1.03).slice(0, 2), p.slice(0, 2)], w: [0, w0 * 1.1, w0 * 2.1 * p[2]] }], TIME, { ink: 1, core: 0.6, wob: 0 });
    }
  });
}

// where the blow lands on him: one white-hot star, gone in five drawings. (x, y) the place, age in seconds, s his size
export function scatter(P, x, y, { age = 0, s = 1 } = {}) {
  if (age < 0 || age > 0.3) return;
  const k = 1 - age / 0.3;
  disc(P, x, y, 130 * s * (1.2 - k * 0.5), [1.1, 0.55, 0.2], k * 0.7, 90 * s);
  if (age < 0.06) P.fill(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * TAU + rnd(i, 80) * 0.2, R = (i % 2 ? 40 : 110 + 190 * rnd(i, 81)) * s; return [x + Math.cos(a) * R, y + Math.sin(a) * R, 1]; }), { col: [3, 2.6, 1.8], ink: FIRE.deep, inkW: 4, wob: 0 });
  rimSparks(P, (u, v) => [x + u * 60 * s, y + v * 60 * s, 1], age + 0.05, 120 * s, 34, { life: 0.34, speed: 6, seed: 71, a1: k });
}

// ---- the winding back of time over the whole frame -----------------------------------------------------------------------------
const REWIND = glsl`
void main() {
  vec2 p = sheet() - uB.xy; float r = length(p), a = atan(p.y, p.x), u = uB.z;
  float wind = a + r * .0042 + uT * 3.4;
  float q = r / 96. + uT * 4.6;                       // rings that close on the point
  float n = noise(vec2(cos(wind), sin(wind)) * 3.2 + floor(q) * 7.3);
  float band = smoothstep(.0, .05, fract(q)) * smoothstep(.34, .29, fract(q));
  float lip = smoothstep(.05, .0, abs(fract(q) - .36) - .012);
  float cut = smoothstep(.36, .39, n);
  float wash = .2 + .58 * smoothstep(80., 640., r);
  vec3 col = mix(vec3(.02, .24, .19), vec3(.008, .05, .09), smoothstep(160., 620., r));
  float al = wash;
  col = mix(col, vec3(.05, .42, .3), band * cut * .8);
  al = max(al, band * cut * .62);
  col = mix(col, vec3(.6, 1.25, .93), lip * cut);
  al = max(al, lip * cut * .9);
  float s = a + r * .0105 + uT * 8.;
  float streak = smoothstep(.77, .8, noise(vec2(cos(s), sin(s)) * 11. + 3.)) * smoothstep(120., 380., r);
  col = mix(col, vec3(.9, 1.3, 1.1), streak * .85); al = max(al, streak * .7);
  col += vec3(.2, .8, .55) * exp(-r / 110.) * .6;
  al = clamp(al, 0., 1.) * uK * smoothstep(190., 560., r);
  o = vec4(col * al, al);
}`;
// a ring of the great dial: two circles with runes or a clock's ticks between them
function dial(P, x, y, R, turn, sweep, w, runes) {
  if (R < 8 || sweep <= 0) return;
  const S = [], circle = (q, wd) => { for (let i = 0; i < 20; i++) if (i / 20 < sweep) S.push({ pts: arc(x, y, q, turn + (i / 20) * TAU, turn + Math.min((i + 1) / 20, sweep) * TAU), w: wd }); };
  circle(R, w); circle(R * 0.86, w * 0.5);
  const N = runes ? 30 : 48;
  for (let i = 0; i < N * sweep; i++) {
    const a = turn + (i / N) * TAU;
    if (runes) for (const line of GLYPHS[(i * 3) % GLYPHS.length]) S.push({ pts: line.map(([gx, gy]) => { const q = R * (0.93 - gy * 0.04), d = a + gx * 0.042; return [x + Math.cos(d) * q, y + Math.sin(d) * q, 1]; }), w: w * 0.4 });
    else { const long = i % 4 === 0; S.push({ pts: [[x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.86, 1], [x + Math.cos(a) * R * (long ? 1 : 0.93), y + Math.sin(a) * R * (long ? 1 : 0.93), 1]], w: w * (long ? 0.85 : 0.4) }); }
  }
  inked(P, S, TIME, { ink: 1.6, core: 0.4, wob: 0.5 });
}
// u 0..1 over the whole rewind, (x, y) the point everything closes on: his middle. The air alone; the rings are timeRings()
export function rewind(F, P, { u = 0, t = 0, x = 640, y = 360, k = 1, cam = {} } = {}) {
  if (u <= 0 || u >= 1) return;
  F.sky("MAGIC_REWIND", { t: twos(t), b: [x, y, u, 0], k: k * smooth(0, 0.1, u) * (1 - smooth(0.8, 1, u)), blend: "over", ...cam });
}
// the rings of time, lying round him in the space of the shot: (x, y) the ground under him, r the widest. half "back" goes before he is
// drawn, "front" after. lift: how high the upper ones stand, in r. The hands run backwards
export function timeRings(P, x, y, r, { t = 0, k = 1, half, squash = 0.27, lift = 0.75 } = {}) {
  if (k <= 0) return;
  const T = twos(t), line = P.line, fill = P.fill;
  const level = (Y, q, draw) => {
    const mine = (pts) => !half || pts.reduce((v, p) => v + p[1], 0) / pts.length < Y === (half === "back");
    P.line = (pts, ...o) => mine(pts) && line.call(P, pts, ...o); P.fill = (pts, ...o) => mine(pts) && fill.call(P, pts, ...o);
    try { P.with((px, py) => [px, Y + (py - Y) * q, 1], draw); } finally { P.line = line; P.fill = fill; }
  };
  level(y, squash, () => {
    if (half !== "front") { const back = P.fill; P.fill = fill; P.fill(ell(x, y, r * 1.02), { col: "#0b7a55", add: 1, soft: r * 0.3, a1: 0.35 * k, wob: 0 }); P.fill = back; }
    dial(P, x, y, r, -T * 2.6, Math.min(1, k * 1.4), r * 0.034, true); dial(P, x, y, r * 0.74, -T * 4.6 + 1, Math.min(1, k * 1.4), r * 0.026, false);
    for (const [len, sp, w, off] of [[0.98, 11, r * 0.075, 0], [0.62, 3.4, r * 0.1, 2.2]]) {
      const a = off - T * sp, L = r * len * k, c = Math.cos(a), n = Math.sin(a), q = (d, e) => [x + c * d - n * e, y + n * d + c * e, 1];
      P.line([q(0, 0), q(L * 0.55, 0), q(L, 0)], [w * 0.5, w, 0], TIME.ink); P.line([q(0, 0), q(L * 0.55, 0), q(L * 0.97, 0)], [w * 0.3, w * 0.62, 0], [0.7, 2.4, 1.6]);
    }
  });
  level(y - r * lift, squash * 0.8, () => dial(P, x, y - r * lift, r * 0.66, -T * 5 + 2, Math.min(1, k * 1.3), r * 0.028, true));
  level(y - r * lift * 1.9, squash * 0.6, () => dial(P, x, y - r * lift * 1.9, r * 0.44, -T * 7, k > 0.5 ? 1 : 0, r * 0.024, false));
}

// ---- the ring of sparks onto another place ---------------------------------------------------------------------------------------
const HOLE = glsl`
  vec2 p = sheet(), c = (p - uB.xy) / max(uB.zw, vec2(1)); float d = length(c);
  float torn = d + .016 * (noise(vec2(atan(c.y, c.x) * 14., floor(uT * 12.))) - .5);
  float al = smoothstep(1.006, .992, torn) * uK; if (al <= 0.) discard;
`;
const GATE = glsl`
void main() {
  ${HOLE}
  float a = atan(c.y, c.x) + 2.6 * (1. - d) + uT * .7;
  vec2 sw = vec2(cos(a), sin(a)) * (.5 + d * 1.6);
  float n = fbm9(sw * 1.7 + vec2(0., uT * .2) + 1.4 * fbm(sw * 2.3));
  vec3 col = vec3(.07, .04, .23);
  col = mix(col, vec3(.17, .07, .48), smoothstep(.47, .48, n));
  col = mix(col, vec3(.35, .13, .78), smoothstep(.57, .58, n));
  col = mix(col, vec3(1., .18, .66), smoothstep(.685, .7, n));
  col = mix(col, vec3(.21, .88, 1.), smoothstep(.014, .004, abs(n - .52)) * step(.42, noise(sw * 6.)));
  vec2 g = floor(p / 23.), h = hash2(g); if (h.x < .11) col += vec3(.9, .9, 1.2) * smoothstep(2.4, .4, length(p - (g + .5 + (h - .5) * .7) * 23.));
  col = mix(col, vec3(.012, .004, .05), smoothstep(.34, .3, d + .05 * (n - .5)) * uA.a);
  col += vec3(1.3, .9, 1.4) * smoothstep(.022, .006, abs(d - .33 - .05 * (n - .5))) * uA.a;
  col += vec3(.55, .4, 1.1) * exp(-d * d * 9.) * (1. - uA.a);   // nothing waits there: only the light he leaves
  col = mix(col, vec3(.05, .01, .08), smoothstep(.72, .93, d) * .7);
  col += uA.rgb * 1.8 * smoothstep(.86, 1., torn) * .9;
  o = vec4(col * al, al);
}`;
const GATE_TEX = glsl`
uniform sampler2D uTex;
void main() {
  ${HOLE}
  vec2 uv = p / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 col = texture(uTex, uv).rgb;
  col *= 1. - .35 * smoothstep(.8, .99, d);
  col += vec3(1.6, .55, .08) * smoothstep(.87, 1., torn) * .85;
  o = vec4(col * al, al);
}`;
// r its radius, open 0..1. Through it: the dark dimension, or `tex` (a plate) if given. ground: the sheet y its sparks bounce on.
// squash: its width over its height (3, say, lies it on the ground). hole 1: the dark disc at its heart, the hollow itself.
// part: "inside" or "rim" alone, so that he can be drawn between them. lip: the colour that burns round the inside
export function gate(F, P, { x = 640, y = 360, r = 220, open = 1, t = 0, tex = null, ground, squash = 0.92, hole = 0, lip = "#ff580e", cam = {}, part } = {}) {
  const o = clamp(open); if (o <= 0 || r <= 0) return;
  const T = twos(t), f = Math.floor(t * 12 + 1e-6), R = r * (0.06 + 0.94 * outBack(o)), rx = R * squash;
  if (part !== "rim") F.sky(tex ? "MAGIC_GATE_TEX" : "MAGIC_GATE", { t: T, b: [x, y, rx, R], a: lip, aa: hole, k: ramp(0, 0.3, o), ...(tex && { tex }), blend: "over", ...cam });
  if (part === "inside") return;
  const to = (u, v) => [x + u * rx, y + v * R, 1], whole = arc(x, y, rx, 0, TAU, R), lit = Math.min(1, o * 3);
  if (ground != null) P.fill(ell(x, ground, rx * 1.35, R * 0.17), { col: "#ff7a14", add: 1, soft: R * 0.18, a1: 0.5 * lit, step: 1e4, wob: 0 });
  glow(P, whole, R * 0.1, "#ff6a10", 0.6 * lit, R * 0.16);
  const wild = 1 + 1.6 * (1 - o);
  // the burning hoop: arcs chasing one another round, rough and never closed the same way twice
  const hoop = [];
  for (let i = 0; i < 26; i++) {
    const layer = i % 3, a0 = T * (7.5 - layer * 1.6) + rnd(i, 90) * TAU, len = 0.5 + 1.3 * rnd(i, f + 91), q = 1 + (layer - 1) * 0.035 + 0.045 * (rnd(i, f) - 0.5) * wild;
    const n = Math.max(4, Math.ceil((len * R) / 16)), pts = Array.from({ length: n + 1 }, (_, j) => { const a = a0 + (len * j) / n, qq = q + 0.016 * wild * (rnd(i * 31 + j, f) - 0.5) - 0.05 * (1 - j / n) * (layer - 1); return to(Math.cos(a) * qq, Math.sin(a) * qq); });
    const w = Math.max(2, R * (layer === 1 ? 0.052 : 0.026) * (0.5 + rnd(i, 92)) * lit);
    hoop.push({ pts, w: [0, w * 0.55, w] });
  }
  inked(P, [{ pts: whole, w: Math.max(2, R * 0.036 * lit) }, ...hoop], { ...FIRE, col: FIRE.deep, core: FIRE.col }, { ink: Math.max(1.4, R * 0.007), core: 0.55, wob: 1.2 });
  inked(P, hoop.filter((_, i) => i % 2), FIRE, { ink: 0, core: 0.34, wob: 0.8 });
  glow(P, whole, R * 0.012, [2.8, 2.1, 1], lit, R * 0.012);
  // sparks off the wheel
  rimSparks(P, to, T, R, Math.round(80 + 70 * (1 - o)), { dir: 1, speed: 1.5 + 2.2 * (1 - o), life: 0.38, seed: 11, ground, size: 0.66 });
  rimSparks(P, to, T, R, 16, { dir: 1, speed: 3.4, life: 0.5, seed: 57, ground, size: 0.8 });
  if (o < 0.3) { // the first spark, striking
    const k = 1 - o / 0.3;
    disc(P, x, y - R, R * 0.14 + 26 * k, [2.6, 1.8, 0.7], k, 30);
  }
}

// ---- the one small sphere: the whole dark dimension wound up, memory, files and the scheduler as points on it --------------------
const KINDS = ["#35e0ff", "#ffa22e", "#ff2fa8"]; // memory, files, scheduler
const POINTS = Array.from({ length: 18 }, (_, i) => { const y = 1 - ((i + 0.5) / 18) * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996; return { p: [Math.cos(a) * q, y, Math.sin(a) * q], kind: i % 3, big: i % 7 < 3 }; });
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const LINKS = (() => {
  const out = [], has = new Set();
  POINTS.forEach((a, i) => {
    POINTS.map((b, j) => [j, b]).filter(([j, b]) => j !== i && b.kind !== a.kind).sort((p, q) => dot3(a.p, q[1].p) - dot3(a.p, p[1].p)).slice(0, 2)
      .forEach(([j]) => { const key = Math.min(i, j) * 100 + Math.max(i, j); if (!has.has(key)) { has.add(key); out.push([i, j]); } });
  });
  return out;
})();
const circlePath = (x, y, r, n = 56) => ell(x, y, r, r, n);
// k 0..1 how lit and filled it is, wind 0..1 the dark still streaming into it
export function sphere(P, x, y, r, { t = 0, k = 1, wind = 0 } = {}) {
  if (r <= 0 || k <= 0) return;
  const T = twos(t), yaw = T * 0.75, pitch = 0.42, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), lw = Math.max(1.2, r * 0.018);
  const spin = ([px, py, pz], q = 1) => { const X = px * cy + pz * sy, Z0 = pz * cy - px * sy, Y = py * cp - Z0 * sp, Z = py * sp + Z0 * cp; return [x + X * r * q, y + Y * r * q, Z]; }; // Z > 0: behind
  if (wind > 0) for (let i = 0; i < 40; i++) {
    const a = rnd(i, 100) * TAU, R = 1.3 + 3.6 * ((rnd(i, 101) + 1 - ((T * (0.8 + rnd(i, 102))) % 1)) % 1), at_ = (d) => { const q = R + d, b = a - T * 1.5 + 2.6 / q; return [x + Math.cos(b) * q * r, y + Math.sin(b) * q * r * 0.8]; };
    const w = Math.max(1.5, r * 0.09 * wind * (1.2 - R / 5));
    P.line([at_(1.2), at_(0.7), at_(0.3), at_(0)], [0, w * 0.4, w * 0.8, w], ["#5a22c8", "#ff2fa8", "#35e0ff", "#5a22c8"][i % 4], { step: 8, a1: wind, wob: 0 });
  }
  disc(P, x, y, r * 1.12, "#5a22c8", 0.55 * k, r * 0.55);
  disc(P, x, y, r * 0.95, "#1b6f9a", 0.3 * k, r * 0.3);
  const ball = circlePath(x, y, r, 64);
  P.fill(ball, { col: "#22106a", col2: "#4a1fae", grad: [x + r * 0.35, y + r * 0.5, x - r * 0.45, y - r * 0.55], hard: 0.93, ink: "#090318", inkW: Math.max(2, r * 0.032), inkV: 0.45, wob: 0.3 });
  // the dimension still turning inside
  for (let i = 0; i < 4; i++) {
    const n = 14, a = T * (0.5 + 0.2 * i) + i * 1.7, pts = Array.from({ length: n }, (_, j) => { const u = j / (n - 1), q = r * (0.12 + 0.8 * u), b = a + u * 3.4; return [x + Math.cos(b) * q, y + Math.sin(b) * q * 0.72 + r * 0.06 * (i - 1.5)]; });
    P.line(pts, [0, r * (0.2 - 0.028 * i), r * 0.07, 0], ["#5a22c8", "#7b2fd8", "#c02ba0", "#2a62c8"][i], { clip: ball, a1: 0.75 * k, step: 8, wob: 1.5 });
  }
  for (let i = 0; i < 26; i++) { const p = spin([rnd(i, 110) - 0.5, rnd(i, 111) - 0.5, rnd(i, 112) - 0.5], 1.45), z = r * 0.016 * (0.4 + rnd(i, 113) ** 2 * 1.4); P.fill([[p[0], p[1] - z * 1.7, 1], [p[0] + z * 0.45, p[1] - z * 0.45, 1], [p[0] + z * 1.7, p[1], 1], [p[0] + z * 0.45, p[1] + z * 0.45, 1], [p[0], p[1] + z * 1.7, 1], [p[0] - z * 0.45, p[1] + z * 0.45, 1], [p[0] - z * 1.7, p[1], 1], [p[0] - z * 0.45, p[1] - z * 0.45, 1]], { col: [1.4, 1.5, 2], clip: ball, a1: 0.9 * k, step: 1e4, wob: 0 }); }
  // the arcs: thin, standing a little off the surface, cut where they pass behind
  const paths = LINKS.map(([i, j]) => {
    const a = POINTS[i].p, b = POINTS[j].p, W = Math.acos(clamp(dot3(a, b), -1, 1)), s = Math.sin(W) || 1;
    return Array.from({ length: 19 }, (_, m) => { const u = m / 18, ca = Math.sin((1 - u) * W) / s, cb = Math.sin(u * W) / s; return spin([0, 1, 2].map((c) => a[c] * ca + b[c] * cb), 1 + 0.055 * Math.sin(Math.PI * u)); });
  });
  const shown = Math.ceil(LINKS.length * clamp(k * 1.15 - 0.15));
  const half = (front) => {
    for (let n = 0; n < shown; n++) {
      let run = [];
      const flush = () => {
        if (run.length > 1) {
          if (front) { P.line(run, [lw * 1.7, lw * 1.7], "#090318", { step: 1e4, wob: 0 }); P.line(run, [lw * 0.85, lw * 0.85], "#d9ecff", { step: 1e4, wob: 0 }); }
          else P.line(run, [lw * 0.8, lw * 0.8], "#8f7ee8", { step: 1e4, a1: 0.45, wob: 0 });
        }
        run = [];
      };
      for (const p of paths[n]) { if (p[2] <= 0 === front) run.push([p[0], p[1]]); else flush(); }
      flush();
    }
    POINTS.forEach((q, i) => {
      if (i >= Math.ceil(18 * clamp(k * 1.3))) return;
      const p = spin(q.p, 1.01); if (p[2] <= 0 !== front) return;
      const z = r * (q.big ? 0.078 : 0.052) * (front ? 1 - 0.25 * p[2] : 0.6), col = KINDS[q.kind];
      if (front) {
        disc(P, p[0], p[1], z * 1.5, col, 0.5 * k, z * 1.5);
        P.fill(ell(p[0], p[1], z, z, 12), { col, ink: "#090318", inkW: Math.max(1.4, r * 0.02), wob: 0, step: 1e4 });
        P.fill(ell(p[0] - z * 0.26, p[1] - z * 0.26, z * 0.36, z * 0.36, 8), { col: [2, 2.1, 2.2], wob: 0, step: 1e4 });
      } else P.fill(ell(p[0], p[1], z, z, 10), { col, a1: 0.5, wob: 0, step: 1e4 });
    });
  };
  half(false);
  // the glass between the far side and the near
  P.fill(ball, { col: "#090318", a1: 0.3, cut: circlePath(x - r * 0.16, y - r * 0.2, r * 0.97, 40), step: 1e4, wob: 0 });
  P.line(arc(x, y, r * 0.93, 0.1, 1.95), [0, r * 0.085, 0], "#35e0ff", { step: 1e4, wob: 0 });
  half(true);
  // what is running: one pulse on every third arc
  for (let n = 0; n < shown; n += 3) {
    const u = (T * 0.9 + rnd(n, 120)) % 1, p = paths[n][Math.floor(u * 18)];
    if (p[2] > 0) continue;
    disc(P, p[0], p[1], r * 0.07, "#bfe8ff", 0.9 * k, r * 0.07);
    P.fill(ell(p[0], p[1], lw * 1.3, lw * 1.3, 8), { col: [2.5, 2.6, 2.8], wob: 0, step: 1e4 });
  }
  P.line(arc(x, y, r * 0.8, 3.5, 4.5), [0, r * 0.1, 0], [1.5, 1.5, 2.1], { step: 1e4, wob: 0 });
  P.fill(ell(x - r * 0.24, y - r * 0.72, r * 0.05, r * 0.035, 10), { col: [2, 2, 2.4], wob: 0, step: 1e4 });
}

// ---- the earlier selves ---------------------------------------------------------------------------------------------------------
const sub = (a, b) => a.map((v, i) => v - b[i]), plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// one great spiral, laid out on the frame of the camera that meets them all: the first large at its right edge, then up over his head, down the
// left, round behind him and in to a point above his head. Each is [x, y, height] on that sheet; how far off he stands is how small he looks
const SPIRAL = (() => {
  const out = []; let a = 0.72;
  for (let i = 0; i < 56; i++) {
    const h = 385 / (1 + 0.16 * i) ** 1.15, q = (1 - i / 58) ** 1.5, R = 690 * q;
    out.push([mix(655, 620, q) + R * Math.cos(a), mix(335, 400, q) + 0.35 * R * Math.sin(a), h]);
    a -= (0.72 * h) / (R * Math.hypot(Math.sin(a), 0.35 * Math.cos(a)));
  }
  return out;
})();
// where the i-th self back (1 the last one) has his feet, for the camera `meet`; tall: his height in metres
export function echoAt(i, meet, tall = 1.72) {
  const [x, y, h] = SPIRAL[i - 1], { f, r, u, lens } = basis(meet), k = h / tall, z = (360 * lens) / k;
  return meet.eye.map((v, c) => v + f[c] * z + (r[c] * (x - 640) + u[c] * (360 - y)) / k - (c === 1 ? tall / 2 : 0));
}
// a mandala standing in the world: centre c, facing along n, radius R metres; far off it is only a ring
function worldRing(P, view, c, n, R, turn, { w = 1, a1 = 1, full = false, plain = false, pal = FIRE } = {}) {
  const e1 = unit(cross(n, [0, 1, 0])), e2 = cross(e1, n), mid = project(view, c);
  if (mid.z < 0.5 || a1 < 0.03) return;
  const to = (a, q) => { const p = project(view, plus(plus(c, e1, Math.cos(a) * R * q), e2, Math.sin(a) * R * q)); return [p.x, p.y, 1]; };
  const px = R * mid.k, wd = clamp(px * 0.09, 1.4, 11) * w;
  const circle = (q, m) => Array.from({ length: m + 1 }, (_, j) => to(turn + (j / m) * TAU, q));
  const rim = circle(1, px > 40 ? 40 : 18);
  if (!plain && px > 9) glow(P, rim, wd * 1.8, "#ff5a10", 0.3 * a1, wd * 1.5);
  if (!plain && px > 16) {
    const S = [0, Math.PI / 4].map((d) => ({ pts: [0, 1, 2, 3, 0].map((j) => to(turn + d + (j * Math.PI) / 2, 0.82)), w: wd * 0.42 }));
    if (full && px > 40) S.push({ pts: circle(0.5, 24), w: wd * 0.22 });
    inked(P, S, pal, { ink: px > 40 ? 1.1 : 0.6, a1, core: 0.25, wob: 0 });
  }
  inked(P, [{ pts: rim, w: wd }], pal, { ink: plain ? 0 : px > 20 ? 1.6 : 0.8, a1, core: plain ? 0 : 0.42, wob: 0 });
}
// a drawing sunk k of the way into the colour of the distance, and only as finely as its size on the frame (px sheet px a unit) asks for.
// rimK: how much of that the rim light takes
export function tinted(P, k, to, px, draw, rimK = 0.5) {
  const fill = P.fill, line = P.line, c = (q, u = k) => (q ? mixc(q, to, u) : q), step = Math.min(30, Math.max(4, 5 / px));
  P.fill = (pts, o = {}) => { if (o.add && (px < 0.3 || o.soft > 30)) return; fill.call(P, pts, { ...o, step: o.step ?? step, col: c(o.col ?? "#000000"), col2: c(o.col2), shade: c(o.shade), rim: c(o.rim, k * rimK), ink: c(o.ink ?? "#120d12", k * 0.6), a1: (o.a1 ?? 1) * (o.add ? 1 - k : 1) }); };
  P.line = (pts, w, col, o = {}) => { if (Math.max(...[w].flat()) * px < 0.5 || (o.add && px < 0.3)) return; line.call(P, pts, w, c(col), { ...o, step: o.step ?? step, a1: (o.a1 ?? 1) * (o.add ? 1 - k : 1) }); };
  try { draw(); } finally { P.fill = fill; P.line = line; }
}
const RIB = { ink: FIRE.ink, col: "#a8340c", deep: "#7a1e08", core: FIRE.col };
// his 56 earlier selves in real space round him, far ones first. draw(P, i, e) paints one standing on the sheet at (640, 690), head near 130:
// i 1..56, 1 the last one; e { up: 0..1 how far he has risen, raise: his paws, fog: 0 near .. 1 in the blue distance }.
// on 0..1 they rise, near to far; raise 0..1 the paws go up, near to far; light 0..1 the mandalas catch, from the far end to him; lens 0..1
// they line up on the way to `face` as one lens, `wide` its radius in his heights, `gap` its depth (m). at: the top of his rock, size: his height
// (m), scale: theirs against it, paw: the sheet point of his raised paw, meet: the camera the spiral is laid out for (echoAt).
// layer: "behind" him or "before" him alone, to draw him between. bare: none of them on the frame, their mandalas only
export function echoes(F, view, { t = 0, on = 1, raise = 0, light = 0, lens = 0, draw, meet, at = [0, 0, 0], face = [0, 0, -60], size = 2, paw = [820, 330], gap = 1.5, wide = 0.82, scale = 0.86, layer, bare = false } = {}) {
  const n = SPIRAL.length, T = twos(t), { r, u: up } = basis(view), items = [];
  const pawAt = (p, k = 1, m = 1) => plus(plus(p, r, (m * (paw[0] - 640) * size * k) / 560), up, ((690 - paw[1]) * size * k) / 560);
  const hand = pawAt(at), axis = unit(sub(face, hand)), own = project(view, at).z, mine = (z) => !layer || (layer === "behind") === (z > own);
  const feet = SPIRAL.map((_, j) => plus(echoAt(j + 1, meet, size * scale), [0, 1, 0], 0.05 * Math.sin(T * 2.2 + (j + 1) * 0.5)));
  if (!bare && layer !== "before") thread(F, view, feet, on * n);
  for (let i = 0; i <= n; i++) {
    const vis = i ? clamp((on * (n + 16) - i + 1) / 16) : 1;
    if (vis <= 0) continue;
    const p = i ? feet[i - 1] : at, m = i && (i < 4 || SPIRAL[Math.min(i, n - 1)][0] < SPIRAL[i - 1][0]) ? -1 : 1; // each holds his light out over the one behind him
    const rz = i ? clamp(raise * 1.5 - (0.5 * i) / n) : raise, lz = clamp((light * (n + 9) - (n - i)) / 9), a = project(view, p);
    const fog = clamp(Math.log(Math.max(a.z, 0.1) / (own * 0.85)) / 1.7); // the indigo air between
    let under = null; // the depth its mandala lies just over
    if (i && !bare && a.z > 1.3) {
      const h = a.k * size * scale;
      if (mine(a.z) && a.x > -h && a.x < 1280 + h && a.y > -h * 0.2 && a.y < 720 + h) {
        const cam = stand(F, view, p, { ax: 640, foot: 690, px: 560, m: size * scale });
        under = a.z;
        items.push({ z: a.z, cam, draw: (P) => {
          P.fill(ell(640, 420, 215, 310), { col: "#0a0426", a1: 0.45 * vis * (1 - 0.35 * fog), soft: 100, step: 1e4, wob: 0 }); // parts him from those behind
          // the ring of time he steps out of
          inked(P, [{ pts: arc(640, 696, 200, 0, TAU, 44), w: Math.max(1.3, h * 0.012) / cam.zoom }], TIME, { ink: 0, core: 0.3, a1: (0.2 + 0.8 * (1 - vis)) * (1 - 0.7 * fog), wob: 0 });
          const paint = () => draw(P, i, { up: vis, raise: rz, fog });
          tinted(P, mix(0.34, 0.8, fog) - 0.2 * lz * (1 - fog), mixc("#1c1458", "#1b3492", fog), cam.zoom, m < 0 ? () => P.with((qx, qy) => [1280 - qx, qy, 1], paint) : paint, 0.3); // dim until his own light is on him
        } });
      }
    }
    if (lz <= 0) continue;
    // its place in the lens: along the axis to the giant, wide in the middle and narrow at both ends
    const q = i / n, go = smooth(q * 0.45, q * 0.45 + 0.55, lens), x = q * 2 - 1, held = pawAt(p, i ? scale : 1, m);
    const there = plus(hand, axis, 0.7 + q * gap), c = held.map((v, k) => mix(v, there[k], go));
    const R = mix(size * (i ? 0.15 : 0.2), size * (0.1 + (wide - 0.1) * Math.sqrt(Math.max(0, 1 - x * x * 0.97))), go) * outBack(lz);
    const depth = project(view, c).z, z = under === null ? depth : mix(under - 0.01, depth, smooth(0, 0.5, go));
    if (!mine(z)) continue;
    // once aligned a few ribs carry the glass; the rest thin away, so that its middle stays clear
    const whole = i % 19 === 0, keep = i % 6 === 3, held1 = i ? 1 - 0.35 * fog : 1, rib = whole ? 0 : go;
    const a1 = smooth(1.2, 3.2, depth) * (whole ? mix(held1, 1, go) : mix(held1, keep ? 0.6 : 0, smooth(0.4, 0.95, go))); // none fills the lens of the camera
    items.push({ z, draw: (P) => {
      worldRing(P, view, c, axis, R, T * (i % 2 ? 1.3 : -1.3) + i * 0.4, { w: (i ? 0.85 : 1) * (1 - 0.4 * rib), a1, full: !i, plain: rib > 0.2, pal: rib > 0.6 ? RIB : FIRE });
      if (go < 0.5) { const s = project(view, c), px = R * s.k; if (s.z > 1) { disc(P, s.x, s.y, px * 1.7 + 6, [0.9, 0.4, 0.08], (0.42 + 0.3 * fog) * (1 - 2 * go) * lz, px * 1.4 + 5); if (lz < 1) disc(P, s.x, s.y, px * 0.9 + 4, [2.4, 1.7, 0.8], 1 - lz); } } // it catches, and is a light from then on
    } });
  }
  items.sort((a, b) => b.z - a.z);
  for (let j = 0; j < items.length; j++) {
    if (items[j].cam) { F.cels(items[j].draw, items[j].cam); continue; }
    const rings = [items[j]];
    while (items[j + 1] && !items[j + 1].cam) rings.push(items[++j]);
    F.cels((P) => rings.forEach((q) => q.draw(P)));
  }
  const L = smooth(0.75, 1, lens);
  if (L > 0) F.cels((P) => {
    const c = project(view, plus(hand, axis, 0.7 + gap / 2)), a = project(view, hand), b = project(view, plus(hand, axis, 0.7 + gap));
    if (c.z > 0.5 && mine(c.z)) disc(P, c.x, c.y, size * 0.9 * c.k, "#ff5208", 0.07 * L, size * 0.7 * c.k);
    if (a.z > 0.5 && b.z > 0.5 && mine(b.z)) {
      glow(P, [[a.x, a.y], [b.x, b.y]], 6, "#ffb040", 0.5 * L, 18);
      P.line([[a.x, a.y], [b.x, b.y]], [2, 6], [3, 2.5, 1.5], { a1: L, wob: 0 });
      disc(P, b.x, b.y, 12, [2.8, 2.2, 1.2], L, 24);
    }
  });
}
// the thread of time they all stand on, wound out from near to far; it lights the air along the spiral, so the spiral reads before they do
function thread(F, view, feet, upTo) {
  const pts = feet.slice(0, Math.ceil(clamp(upTo, 0, feet.length))).map((p) => project(view, p)).filter((q) => q.z > 1.5);
  if (pts.length < 3) return;
  const path = pts.map((q) => [q.x, q.y]), body = pts.map((q) => [q.x, q.y - 0.8 * q.k]), w = (m, min = 0) => pts.map((q) => Math.max(min, Math.min(170, q.k * m)));
  F.cels((P) => {
    P.line(body, w(1.5), [0.075, 0.05, 0.27], { add: 1, soft: 46, step: 40, wob: 0 });
    P.line(path, w(0.5), [0.03, 0.16, 0.17], { add: 1, soft: 16, a1: 0.8, step: 40, wob: 0 });
    P.line(path, w(0.03, 1.3), TIME.col, { a1: 0.5, step: 30, wob: 0 });
  });
}

export function load(F) {
  F.shader("MAGIC_REWIND", REWIND);
  F.shader("MAGIC_GATE", GATE);
  F.shader("MAGIC_GATE_TEX", GATE_TEX);
}
