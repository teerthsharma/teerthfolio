// The giant form: a walking cliff of basalt with the seal's head, basalt columns on its shoulders, a mane of rusted iron,
// iron bands and knuckles, and ember in every seam.
import { sealHead, hash } from "./seal-head.js";
import { BACK, HOT, INK, IRON, UNDER, at, mane, ring, scaled, seam, turn } from "./breakwater-head.js";

const ROCK = { lit: "#6e5650", base: "#3f3237", side: "#2b2129", dark: "#1a1218", top: "#8a6a5a" };
const RUSTED = { hi: "#e07a3c", lit: "#a4421f", base: "#6c2616", dark: "#36130f" };
const PAL = { fur: "#54464a", dark: "#2d2329", light: "#75625e", pale: "#94807a", ink: INK, eye: "#ff4a08", eyeDark: "#6a1200", eyeHot: [2.4, 0.9, 0.16], nose: "#211a20" };
const EMBER = "#ff7a1e";

const c1 = (q) => q.map(([x, y]) => [x, y, 1]);
const flipX = (s) => (q) => (s > 0 ? q : q.map(([x, y, c]) => [-x, y, c]));
const mix = (a, b, u) => a + (b - a) * u;

// one stone: broad facets, a hard shadow, ember light on the edge
const stone = (Q, q, rim, o = {}) => Q.fill(c1(q), { col: ROCK.base, col2: ROCK.lit, grad: [q[0][0] + 40, q[0][1] + 160, q[0][0], q[0][1] - 40], hard: 0.9, jag: 46, ink: INK, inkW: 8, inkV: 0.6, shade: ROCK.dark, shadeW: 46, rim, rimW: 16, tex: 0.7, wob: 2, ...o });
const bolt = (Q, x, y, r, rim) => { Q.fill(ring(x, y, r), { col: IRON.lit, shade: IRON.dark, shadeW: r, ink: INK, inkW: r * 0.35, rim, rimW: r * 0.4 }); Q.fill(ring(x - r * 0.3, y - r * 0.35, r * 0.25), { col: IRON.hi }); };
const iron = (Q, q, rim, o = {}) => Q.fill(c1(q), { col: IRON.base, col2: IRON.lit, grad: [q[0][0], q[0][1] + 40, q[0][0] + 20, q[0][1] - 30], hard: 0.9, jag: 14, ink: INK, inkW: 7, shade: IRON.dark, shadeW: 22, rim, rimW: 11, tex: 0.45, ...o });

// a basalt column: a lit hexagonal cap over two faces, standing on (x, y), leaning by `lean`
function column(Q, x, y, w, h, lean, rim) {
  const p = (u, v) => [x + u * w + lean * (v / h), y - v];
  Q.fill(c1([p(-1, 0), p(-1, h - w * 0.34), p(0.1, h - w * 0.7), p(0.1, 0)]), { col: ROCK.side, ink: INK, inkW: 6, shade: ROCK.dark, shadeW: 14, tex: 0.7, rim: "#8a3a22", rimW: 5, rimDir: [-1, 0] });
  Q.fill(c1([p(0.1, 0), p(0.1, h - w * 0.7), p(1, h - w * 0.28), p(1, 0)]), { col: ROCK.base, col2: ROCK.lit, grad: [...p(0.5, h * 0.2), ...p(0.5, h)], hard: 0.85, jag: 40, ink: INK, inkW: 6, tex: 0.75, rim, rimW: 12, rimDir: [1, -0.1] });
  Q.fill(c1([p(-1, h - w * 0.34), p(-0.45, h + w * 0.1), p(0.55, h + w * 0.16), p(1, h - w * 0.28), p(0.1, h - w * 0.7)]), { col: ROCK.top, col2: ROCK.lit, grad: [...p(-1, h), ...p(1, h)], ink: INK, inkW: 6, tex: 0.8, rim, rimW: 7, rimDir: [0.4, -0.9] });
  Q.line([p(-0.4, h * 0.55), p(-0.2, h * 0.42), p(-0.34, h * 0.3)], [0, 6, 0], INK);
}
const COLS = [ // x, y, half width, height, lean
  [[180, -786, 40, 150, -6], [258, -786, 52, 262, 26], [352, -762, 46, 188, 58], [414, -712, 38, 118, 82]],
  [[228, -742, 38, 112, 14], [320, -716, 46, 140, 46], [392, -680, 30, 80, 58]],
];

function steam(Q, t, x, y, seed, k = 1) {
  for (let i = 0; i < 7; i++) {
    const u = (hash(seed + i) + t * 0.45) % 1, r = (18 + 62 * u) * k;
    Q.fill(ring(x + 70 * (hash(seed + i + 9) - 0.5) + 90 * u * (hash(seed) - 0.4), y - 220 * u * k, r, 0.8), { col: "#f6d3b0", a1: 0.5 * (1 - u), soft: 10 + 32 * u });
  }
}

// ---- the arms: shoulder to fist by two-bone reach, so the film can put a hand anywhere -----------------------------------------------
const L1 = 260, L2 = 270, SHOULDER = [278, -708];
export const POSES = { hang: [446, -262], raise: [420, -1150], grab: [150, -520], reach: [560, -640], brace: [430, -80] };
function solve(s, hand) {
  const S = [s * SHOULDER[0], SHOULDER[1]], dx = hand[0] - S[0], dy = hand[1] - S[1], d = Math.hypot(dx, dy) || 1, D = Math.min(d, L1 + L2 - 1);
  const H = [S[0] + (dx / d) * D, S[1] + (dy / d) * D], a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  // two elbows fit; the one that sticks out (and down) from the body
  const mx = S[0] + (dx / d) * a, my = S[1] + (dy / d) * a, e = [[mx - (dy / d) * h, my + (dx / d) * h], [mx + (dy / d) * h, my - (dx / d) * h]];
  const score = (p) => s * p[0] + 0.5 * p[1];
  return { S, H, E: score(e[0]) > score(e[1]) ? e[0] : e[1] };
}
const handsOf = (o) => [-1, 1].map((s) => { const v = o[s < 0 ? "handL" : "handR"] ?? (s > 0 && o.raise ? "raise" : "hang"); return typeof v === "string" ? [s * POSES[v][0], POSES[v][1]] : v; });
// where the two fists are on the sheet, [left, right], for a block held or struck; takes colossus()'s options
export function colossusHands(o = {}) {
  const { x = 640, y = 710, h = 640 } = o, k = h / 1000;
  return handsOf(o).map((hand, i) => { const { H } = solve(i ? 1 : -1, hand); return [x + H[0] * k, y + H[1] * k]; });
}

// a piece of a limb: a ragged boulder stretched from a to b
function boulder(Q, a, b, wa, wb, seed, rim, o = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
  const p = (u, w) => [a[0] + ux * l * u - uy * w, a[1] + uy * l * u + ux * w], j = (i) => 0.86 + 0.28 * hash(seed + i);
  const q = [p(-0.1, wa * 0.55), p(0.05, wa * j(1)), p(0.42, mix(wa, wb, 0.4) * 1.12 * j(2)), p(0.66, mix(wa, wb, 0.66) * 0.96 * j(3)), p(0.96, wb * j(4)), p(1.08, wb * 0.4), p(1.06, -wb * 0.55), p(0.92, -wb * j(5)), p(0.55, -mix(wa, wb, 0.55) * 1.1 * j(6)), p(0.3, -mix(wa, wb, 0.3) * 0.94 * j(7)), p(0.02, -wa * j(8)), p(-0.12, -wa * 0.4)];
  stone(Q, q, rim, { grad: [a[0] + 80, a[1] + 80, a[0] - 60, a[1] - 60], ...o });
  // facet breaks across the stone
  Q.line([p(0.34, wa), p(0.46, wa * 0.2), p(0.3, -wa * 0.3)], [3, 8, 0], INK, { clip: c1(q) });
  Q.line([p(0.7, -wb), p(0.6, -wb * 0.2), p(0.74, wb * 0.3)], [3, 7, 0], INK, { clip: c1(q) });
  return { q, p };
}

function fist(Q, E, H, s, rim, glow) {
  const a = Math.atan2(H[1] - E[1], H[0] - E[0]) - Math.PI / 2, c = Math.cos(a), sn = Math.sin(a);
  Q.with((px, py) => [H[0] + px * c - py * sn, H[1] + px * sn + py * c], () => {
    // drawn knuckles-down, the way a hanging hand sits
    stone(Q, [[-92, -54], [92, -54], [118, 6], [106, 62], [60, 88], [-62, 90], [-108, 60], [-116, 4]], rim, { grad: [0, 80, 0, -60] });
    for (let i = 0; i < 4; i++) {
      const x = -81 + i * 54;
      stone(Q, [[x - 26, 30], [x + 25, 28], [x + 28, 96], [x + 12, 122], [x - 16, 122], [x - 28, 94]], rim, { inkW: 6, shadeW: 20, rimW: 9 });
    }
    iron(Q, [[-124, 30], [124, 26], [122, 72], [-122, 78]], rim);
    for (let i = 0; i < 4; i++) {
      const x = -81 + i * 54;
      iron(Q, [[x - 22, 40], [x + 22, 38], [x + 18, 76], [x + 4, 92], [x - 12, 88], [x - 20, 74]], rim, { inkW: 6 });
      bolt(Q, x, 56, 9, rim);
    }
    // the thumb, folded on the inner side
    stone(Q, [[-s * 80, -30], [-s * 128, 4], [-s * 124, 48], [-s * 86, 44], [-s * 66, 6]], rim, { inkW: 6, shadeW: 18 });
    seam(Q, [[-74, -20], [-30, 2], [10, -8], [58, 16]], 8, glow);
  });
}

function arm(Q, t, s, hand, rim, glow) {
  const { S, E, H } = solve(s, hand);
  const up = boulder(Q, S, E, 84, 66, 30 + s, rim);
  seam(Q, [up.p(0.15, 0), up.p(0.45, s * 26), up.p(0.66, -s * 8), up.p(0.9, s * 12)], 9, glow);
  const dir = Math.atan2(H[1] - E[1], H[0] - E[0]), wrist = [H[0] - 40 * Math.cos(dir), H[1] - 40 * Math.sin(dir)];
  // the elbow: a spike of basalt
  column(Q, E[0] + s * 24, E[1] + 40, 26, 96, s * 70, rim);
  const fore = boulder(Q, E, wrist, 74, 108, 50 + s, rim);
  seam(Q, [fore.p(0.05, 0), fore.p(0.3, s * 34), fore.p(0.5, -s * 12), fore.p(0.7, s * 30), fore.p(0.95, 0)], 10, glow);
  for (const [u, w] of [[0.62, 112], [0.9, 118]]) {
    iron(Q, [fore.p(u - 0.08, w), fore.p(u + 0.07, w * 1.04), fore.p(u + 0.09, -w * 1.04), fore.p(u - 0.06, -w)], rim);
    for (const k of [-0.62, 0, 0.62]) { const [x, y] = fore.p(u, w * k); bolt(Q, x, y, 10, rim); }
  }
  fist(Q, E, H, s, rim, glow);
}

// ---- the body ----------------------------------------------------------------------------------------------------------------------
const LEG = [[36, -430], [180, -446], [214, -300], [168, -256], [250, -200], [240, -60], [278, -30], [280, 0], [92, 0], [88, -60], [116, -200], [60, -262], [20, -340]];
const PELVIS = [[-176, -470], [0, -430], [176, -470], [150, -380], [52, -316], [0, -340], [-52, -316], [-150, -380]];
const TORSO = [[-118, -796], [-272, -782], [-312, -690], [-258, -596], [-196, -540], [-160, -452], [0, -418], [160, -452], [196, -540], [258, -596], [312, -690], [272, -782], [118, -796], [0, -770]];
const FACETS = [
  [[-262, -764], [-30, -724], [-14, -622], [-104, -574], [-246, -648]], [[30, -724], [262, -764], [246, -648], [104, -574], [14, -622]],
  [[-148, -562], [-16, -586], [-16, -510], [-132, -494]], [[16, -586], [148, -562], [132, -494], [16, -510]],
  [[-130, -482], [-16, -496], [-16, -434], [-108, -446]], [[16, -496], [130, -482], [108, -446], [16, -434]],
];
const SEAMS = [[[0, -740], [10, -668], [-8, -590], [8, -508], [-4, -424]], [[-270, -668], [-160, -606], [-104, -576], [-10, -606]], [[272, -664], [168, -604], [104, -576], [8, -606]], [[-184, -550], [-120, -490], [-8, -500]], [[188, -546], [118, -488], [8, -500]], [[-86, -420], [-40, -380], [0, -356]]];
const SHOULDERS = [[136, -792], [214, -852], [330, -834], [420, -756], [414, -668], [344, -626], [268, -648], [204, -700]];

// the mane: the same outline as his, hammered out of rusted iron, ember glowing at the roots
function ironMane(P, H, t, rim, glow) {
  const sway = mane(t, 1.2, 0.35), q = sway(BACK.map(([x, y]) => [640 + (x - 640) * 1.02, y, 1]));
  H.fill(q, { z: -16, col: RUSTED.base, col2: RUSTED.dark, grad: [760, 80, 600, 420], hard: 0.9, jag: 34, ink: INK, inkW: 9, rim, rimW: 20, rimDir: [0.9, -0.3], tex: 0.75 });
  // plates of iron lapped along the same flow as his hair, each one broken at its bend and riveted
  UNDER.forEach(([r, m, tip, w], i) => {
    const dx = tip[0] - r[0], dy = tip[1] - r[1], L = Math.hypot(dx, dy) || 1, n = [(-dy / L) * w * 0.5, (dx / L) * w * 0.5];
    const plate = sway([[r[0] - n[0], r[1] - n[1], 1], [m[0] - n[0], m[1] - n[1], 1], [tip[0], tip[1], 1], [m[0] + n[0] * 0.7, m[1] + n[1] * 0.7, 1], [r[0] + n[0], r[1] + n[1], 1]]);
    H.fill(plate, { z: -16, col: i % 2 ? RUSTED.lit : RUSTED.base, col2: RUSTED.dark, grad: [...m, ...r], hard: 0.7, jag: 24, ink: INK, inkW: 7, shade: RUSTED.dark, shadeW: 18, tex: 0.75, rim, rimW: 10 });
    H.line(sway([r, m, [tip[0] - (dx / L) * 20, tip[1] - (dy / L) * 20]]), [2, 4, 0], RUSTED.hi, { z: -16, clip: plate });
    if (i % 2) H.fill(ring(m[0], m[1], 8), { z: -16, col: IRON.lit, ink: INK, inkW: 3, shade: IRON.dark, shadeW: 7 });
  });
  H.fill(ring(640, 230, 190, 1, 24), { z: -16, clip: q, col: [1, 0.36, 0.04], add: 1, soft: 90, a1: 0.22 * glow });
}

function head(P, k, t, o) {
  const { rim, glow, shout, yaw, pitch } = o, hk = 0.82, H = scaled(P, k * hk, 0.5);
  P.with(at(0, -734, hk, 640, 360), () => P.with(turn({ yaw, pitch }), () => {
    ironMane(P, H, t, rim, glow);
    sealHead(H, { t, pal: PAL, four: false, open: 1, grin: shout ? 1.5 : 0, glow: 1.6 * glow, brow: 3, rim });
    if (shout) H.fill(ring(640, 316, 62, 0.55), { z: 27, col: [1.8, 0.6, 0.06], add: 0.7, soft: 26, a1: 0.8 });
    for (const s of [-1, 1]) {
      const q = (pts) => pts.map(([px, py]) => [640 + s * px, py, 1]);
      // brow slab, cheek plate, a riveted iron crown
      H.fill(q([[8, 176], [34, 138], [112, 130], [142, 178], [118, 184], [78, 166], [42, 176], [20, 194]]), { z: 18, col: ROCK.base, col2: ROCK.top, grad: [640, 190, 640, 136], hard: 0.9, ink: INK, inkW: 6, shade: ROCK.dark, shadeW: 22, rim, rimW: 9, tex: 0.75 });
      H.fill(q([[96, 236], [140, 208], [142, 318], [96, 366], [72, 344], [112, 298]]), { z: 6, col: ROCK.base, col2: ROCK.lit, grad: [640, 340, 640, 220], ink: INK, inkW: 5, shade: ROCK.dark, shadeW: 24, rim, rimW: 8, tex: 0.75 });
      H.fill(q([[0, 92], [52, 84], [118, 118], [112, 140], [40, 118], [0, 130]]), { z: 16, col: IRON.base, col2: IRON.lit, grad: [640, 130, 640, 88], hard: 0.9, ink: INK, inkW: 6, shade: IRON.dark, shadeW: 14, rim, rimW: 7, tex: 0.5 });
      for (const [px, py] of [[24, 106], [66, 108], [100, 124]]) H.fill(ring(640 + s * px, py, 7), { z: 16, col: IRON.lit, ink: INK, inkW: 3, shade: IRON.dark, shadeW: 6 });
      seam(H, q([[62, 232], [96, 262], [88, 300], [116, 330]]), 6, glow, { z: 14 });
    }
    seam(H, [[640, 132], [632, 156], [648, 176], [640, 198]], 6, glow, { z: 20 });
  }));
}

// o: x, y (feet, sheet px), h, t, glow, rim, expression (calm | shout), yaw, pitch, stride (walk phase), raise (right fist high),
// handL, handR (a POSES name or [x, y] in the giant's units: feet at 0, 0, 1000 tall), flat (a colour: silhouette only)
export function colossus(P, t, o = {}) {
  const { x = 640, y = 710, h = 640, stride = 0, glow = 1, rim = EMBER, flat, yaw = 0, pitch = 0 } = o, k = h / 1000, hands = handsOf(o);
  const lift = (s) => (stride ? Math.max(0, Math.sin(stride + (s > 0 ? Math.PI : 0))) * 50 : 0);
  P.with(at(x, y, k), () => {
    const legs = [-1, 1].map((s) => flipX(s)(LEG).map(([px, py]) => [px, py - lift(s)]));
    if (flat) {
      for (const q of [...legs, PELVIS, TORSO, flipX(1)(SHOULDERS), flipX(-1)(SHOULDERS)]) P.fill(c1(q), { col: flat });
      for (const s of [-1, 1]) {
        for (const [cx, cy, w, ch, lean] of COLS[0]) P.fill(c1([[s * (cx - w), cy], [s * (cx - w + lean * s * s), cy - ch], [s * (cx + w + lean), cy - ch], [s * (cx + w), cy]]), { col: flat });
        const { S, E, H } = solve(s, hands[s < 0 ? 0 : 1]);
        P.line([S, E, H], [150, 140, 200], flat);
        P.fill(ring(H[0], H[1], 116), { col: flat });
      }
      P.with(at(0, -734, 0.82, 640, 360), () => P.fill(BACK.map(([px, py]) => [px, py, 1]), { col: flat }));
      for (const s of [-1, 1]) P.fill(ring(s * 46, -864, 11), { col: HOT });
      return;
    }
    const Q = scaled(P, k, 0.5);
    for (const s of [-1, 1]) steam(Q, t, s * 300, -900, 20 + s);
    for (const s of [-1, 1]) Q.fill(ring(s * 300, -800, 150, 0.8, 20), { col: [1, 0.35, 0.04], add: 1, soft: 110, a1: 0.3 * glow });
    for (const s of [-1, 1]) for (const [cx, cy, w, ch, lean] of COLS[0]) column(Q, s * cx, cy, w, s > 0 ? ch * 0.86 : ch, s * lean, rim);
    for (const s of [-1, 1]) {
      const m = flipX(s), up = (q) => m(q).map(([px, py]) => [px, py - lift(s)]);
      stone(Q, up(LEG), rim, { grad: [s * 200, -40, s * 80, -420] });
      Q.line(up([[60, -262], [130, -240], [212, -250]]), [5, 14, 4], INK);
      iron(Q, up([[96, -76], [262, -82], [286, -34], [88, -28]]), rim);
      for (const bx of [128, 184, 240]) bolt(Q, s * bx, -54 - lift(s), 11, rim);
      seam(Q, up([[168, -232], [144, -160], [182, -110], [166, -84]]), 9, glow);
      seam(Q, up([[92, -420], [130, -360], [104, -300]]), 8, glow);
    }
    stone(Q, PELVIS, rim, { grad: [0, -340, 0, -470] });
    stone(Q, TORSO, rim, { grad: [-200, -460, 200, -780], hard: 0.85, jag: 70 });
    FACETS.forEach((q, i) => stone(Q, q, rim, { inkW: 7, shadeW: 30, rimW: 11, col: i % 2 ? ROCK.base : "#4a393a" }));
    for (const q of SEAMS) seam(Q, q, 11, glow * (0.85 + 0.15 * Math.sin(t * 6)));
    // the iron over its heart, the same ring he strikes, and the chain that holds it
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const u = i / 5.4, cx = s * mix(64, 290, u), cy = mix(-640, -784, u) + 34 * Math.sin(u * 3.14), a = Math.atan2(-144 + 107 * Math.cos(u * 3.14), s * 226), c = Math.cos(a), sn = Math.sin(a);
      const link = i % 2 ? [[cx - 28 * c, cy - 28 * sn], [cx + 28 * c, cy + 28 * sn]] : Array.from({ length: 13 }, (_, j) => { const p = (j / 12) * 6.283, lx = 28 * Math.cos(p), ly = 18 * Math.sin(p); return [cx + lx * c - ly * sn, cy + lx * sn + ly * c]; });
      Q.line(link, [20, 20], INK); Q.line(link, [10, 10], IRON.base); Q.line(link.slice(0, 5).map(([px, py]) => [px + 2, py - 3]), [3, 4], IRON.lit);
    }
    Q.fill(ring(0, -632, 190, 1, 20), { col: [1, 0.35, 0.04], add: 1, soft: 130, a1: 0.22 * glow });
    iron(Q, [[0, -720], [76, -684], [90, -604], [40, -548], [-40, -548], [-90, -604], [-76, -684]], rim);
    Q.fill(ring(0, -632, 50, 1, 18), { col: IRON.dark, ink: INK, inkW: 8 });
    Q.fill(ring(0, -632, 34, 1, 16), { col: [2.2 * glow, 0.72 * glow, 0.05], ink: INK, inkW: 4 });
    Q.fill(ring(0, -632, 15), { col: [2.6, 2, 0.8], a1: glow, soft: 8 });
    for (let i = 0; i < 6; i++) bolt(Q, 66 * Math.cos(i * 1.047), -632 + 66 * Math.sin(i * 1.047), 10, rim);
    // the head sunk between the shoulders
    head(P, k, t, { rim, glow, shout: o.expression === "shout", yaw, pitch });
    for (const s of [-1, 1]) {
      const m = flipX(s);
      for (const [cx, cy, w, ch, lean] of COLS[1]) column(Q, s * cx, cy, w, ch, s * lean, rim);
      stone(Q, m(SHOULDERS), rim, { grad: [s * 380, -640, s * 200, -860], rimW: 22 });
      seam(Q, m([[170, -756], [256, -744], [292, -784], [366, -766], [400, -716]]), 9, glow);
      Q.line(m([[214, -704], [288, -690], [352, -636]]), [4, 10, 0], INK);
    }
    for (const s of [-1, 1]) arm(Q, t, s, hands[s < 0 ? 0 : 1], rim, glow);
    for (const s of [-1, 1]) steam(Q, t + 0.4, s * 150, -800, 50 + s, 0.7);
  });
}
