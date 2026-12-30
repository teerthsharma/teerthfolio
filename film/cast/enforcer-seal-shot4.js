// 4, one huge place: the screen hung over the wet street, one penguin behind the pillar and out, the same; the ring closes green.
// Shots 5 and 7 stand in the same street, so the place, the seal in profile and the drops of light are exported from here.
import { city, GREEN, LOOK, rain, redKey, RED } from "./enforcer-seal-kit.js";
import { hung, screen } from "./enforcer-seal-enemy.js";
import { oval, TEAL, verdict, WARM } from "./enforcer-seal.js";
import { blade, INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix, mixc } from "../painter.js";

export const HITS = [[1.55, 7, 0.1]];
const BLACK = ["#27344a", "#10151f", "#080a12", "#040509", "#9df0e2"];

// a painter that repaints what is drawn through it
export const tint = (P, fn) => { const Q = Object.create(P); Q.fill = (p, o = {}) => P.fill(p, fn(o)); Q.line = (p, w, col, o = {}) => { const s = fn({ ...o, col }); P.line(p, w, s.col, s); }; return Q; };
export const ghost = (P, a) => tint(P, (o) => ({ ...o, a1: (o.a1 ?? 1) * a, inkA: (o.inkA ?? 1) * a }));
export const bill = (x, y) => { const [a, b] = hung(x, y); return [606 + (a - 606) * 0.88, 290 + (b - 290) * 0.88, 0.88]; };

export function bead(P, x, y, r, col, a = 1, long = 0) {
  if (r > 4.5) P.fill(oval(x, y, r * 2.3), { col, add: 1, soft: r * 1.7, a1: 0.09 * a, wob: 0 });
  P.fill([[x, y - r * (1.05 + long), 1], [x + r * 0.82, y - r * 0.3], [x + r * 0.9, y + r * 0.42], [x, y + r], [x - r * 0.9, y + r * 0.42], [x - r * 0.82, y - r * 0.3]], { col, col2: mixc(col, "#03161c", 0.62), grad: [x - r * 0.4, y + r * 0.2, x + r * 0.7, y - r * 0.9], hard: 0.35, ink: "#bffff4", inkW: r > 6 ? 1.6 : 0, a1: a, wob: 0 });
  P.fill(oval(x - r * 0.3, y + r * 0.22, r * 0.3, r * 0.24), { col: [2.4, 2.6, 2.6], a1: a, wob: 0 });
}

// the street: two towers closing it in, cables, the screen's light falling, the wet ground giving the screen back, umbrellas
function umbrella(P, x, y, s, rim, o = {}) {
  const q = (pts) => pts.map(([u, v, c]) => [x + u * s, y + v * s, ...(c ? [c] : [])]);
  const dark = { col: "#04090f", ink: INK, inkW: 3 * Math.min(1.5, s), ...o };
  P.fill(q([[-17, -34], [16, -34], [24, 2, 1], [-22, 2, 1]]), dark);
  P.fill(q(oval(0, -38, 11, 11)), dark);
  P.line(q([[1, -30], [3, -62]]), [3 * s, 3 * s], "#04090f", o);
  P.fill(q([[-46, -54, 1], [-32, -76], [2, -88], [34, -76], [48, -54, 1], [32, -60], [17, -54], [0, -61], [-16, -54], [-31, -60]]), dark);
  P.line(q([[-45, -56], [-31, -76], [2, -87], [33, -76], [46, -56]]), [0, 4.5 * s, 4.5 * s, 3 * s, 0], rim, o);
  for (const u of [-31, -16, 17, 32]) P.line(q([[2, -88], [u * 0.8, -74], [u, -60]]), [1, 1.1 * s, 0], rim, { a1: 0.5, ...o });
}

// sign: drawn on the screen outside the warp, so that a glitch or a swell never bends a word
export function place(F, t, { calm = false, red = 0, cam, toys = [], split = 0, tear = 0, warp = (x, y) => [x, y, 1], gone = false, wet: drizzle = 1, extra, sign } = {}) {
  const glow = mixc("#41d9d2", "#ff2b45", red), tube = mixc("#8ffff0", "#ff5a68", red), far = { ...cam, zoom: 1 + ((cam?.zoom ?? 1) - 1) * 0.55 };
  city(F, t, { red, rain: drizzle, cam: { zoom: 1.02 + ((cam?.zoom ?? 1) - 1) * 0.3, y: 360 + Math.max(0, (cam?.y ?? 360) - 400) }, win: [1050, 40] });
  const cels = (draw, view) => F.cels((P) => draw(redKey(P, red)), view);
  cels((P) => {
    P.fill(oval(606, 300, 640, 420), { col: glow, add: 1, soft: 260, a1: 0.2, wob: 0 });
    for (const [m, edge] of [[1, 176], [-1, 1104]]) {
      const X = (u) => (m > 0 ? u : 1280 - u), e = m > 0 ? edge : 1280 - edge;
      P.fill([[X(-160), -90, 1], [X(e - 58), 10, 1], [X(e - 58), 96, 1], [X(e - 4), 100, 1], [X(e + 10), 576, 1], [X(-160), 660, 1]], { col: mixc("#071a22", "#1c0710", red), col2: "#010306", grad: [X(e), 200, X(-60), 420], hard: 0.2, ink: INK, inkW: 4 });
      P.line([[X(e - 58), 14], [X(e - 58), 96], [X(e - 4), 102], [X(e + 9), 572]], [3, 4, 4, 2], glow, { a1: 0.75, wob: 0 });
      for (let i = 0; i < 60; i++) {
        const c = i % 4, r = Math.floor(i / 4), x = X(8 + c * 34), y = 62 + r * 33 + c * 5 * r * 0.12, k = hash(i + (m > 0 ? 3 : 71));
        if (k > 0.55) P.fill([[x, y, 1], [x + m * 17, y + 3, 1], [x + m * 17, y + 17, 1], [x, y + 15, 1]], { col: k > 0.94 ? "#c99a55" : mixc("#2a7f86", "#7a2a34", red), a1: 0.35 + 0.5 * hash(i + 9), wob: 0 });
      }
      const nx = X(e - 30), on = 0.85 + 0.15 * Math.sin(t * 9 + m * 2);
      P.line([[nx, 150], [nx + m * 3, 452]], [9, 9], glow, { add: 1, soft: 16, a1: 0.45 * on, wob: 0 });
      for (let y = 150; y < 440; y += 42) P.line([[nx, y], [nx + m * 0.6, y + 30]], [6, 6], tube, { a1: on, wob: 0 });
    }
    P.fill([[1168, 146, 1], [1226, 138, 1], [1226, 216, 1], [1168, 220, 1]], { col: "#ffd48a", col2: "#d9822c", grad: [1180, 140, 1210, 215], hard: 0.3, ink: INK, inkW: 6 });
    P.line([[1197, 142], [1197, 218]], [5, 5], "#241208", { wob: 0 }); P.line([[1168, 178], [1226, 174]], [5, 5], "#241208", { wob: 0 });
    P.fill(oval(1196, 180, 110, 100), { col: [0.5, 0.24, 0.05], add: 1, soft: 74, a1: 0.45, wob: 0 });
    for (const [a, b, sag, w] of [[[-60, 40], [330, 58], 46, 4], [[120, -40], [500, 30], 30, 3], [[930, 40], [1340, 70], 52, 4], [[800, 26], [1180, -40], 30, 3], [[-60, 130], [262, 80], 34, 2.4], [[1010, 76], [1340, 180], 40, 2.4]])
      P.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], [w, w, w], "#02070b", { wob: 0 });
  }, far);
  cels((P) => {
    P.fill([[300, 480], [912, 470], [1130, 700], [110, 720]], { col: glow, col2: "#000000", grad: [600, 480, 600, 700], hard: 0, add: 1, soft: 46, a1: 0.22, wob: 0 });
    P.fill([[-80, 560, 1], [1360, 548, 1], [1360, 820, 1], [-80, 820, 1]], { col: mixc("#08222c", "#1b0812", red), col2: "#010307", grad: [640, 552, 640, 700], hard: 0.1 });
    P.line([[-80, 561], [1360, 549]], [3, 3], glow, { a1: 0.5, wob: 0 });
    const wet = (x, y) => { const [a, b] = bill(x, y), Y = 556 + (556 - b) * 0.62; return [a + 7 * Math.sin(Y * 0.21 - t * 7) * ramp(556, 660, Y), Y, 0.88]; };
    if (!gone) P.with(wet, () => P.with(warp, () => screen(ghost(P, 0.3), t, { toys, red, split, tear })));
    for (let i = 0; i < 26; i++) { const y = 566 + 130 * hash(i + 2), x = 160 + 920 * hash(i + 5) + 8 * Math.sin(t * 4 + i), w = 30 + 130 * hash(i + 7); P.line([[x - w, y], [x + w, y - 1]], [0, 2 + 4 * hash(i), 0], "#010307", { a1: 0.85, wob: 0 }); }
    for (let i = 0; i < 46; i++) { const y = 566 + 140 * hash(i + 32), x = 120 + 1040 * hash(i + 45) + 6 * Math.sin(t * 5 + i), w = 8 + 60 * hash(i + 57); P.line([[x - w, y], [x + w, y - 1]], [0, 1.5 + 2.5 * hash(i + 3), 0], i % 9 ? glow : WARM, { a1: 0.6, add: 0.6, wob: 0 }); }
    for (const [x, y] of [[250, 646], [520, 604], [800, 662], [960, 590]]) { const u = (t * 1.6 + hash(x)) % 1; P.line([...oval(x, y, 6 + 40 * u, 1.5 + 9 * u, 18), oval(x, y, 6 + 40 * u, 1.5 + 9 * u, 18)[0]], [1.6, 1.6], tube, { a1: 0.7 * (1 - u), wob: 0 }); }
  }, cam);
  cels((P) => {
    if (!gone) P.with(bill, () => { P.with(warp, () => { screen(P, t, { toys, red, split, tear }); extra?.(P); }); sign?.(P); });
    for (const [x, y, s, v] of calm ? [] : [[236, 590, 0.86, 16], [318, 576, 0.66, 11], [1010, 578, 0.7, -13], [430, 572, 0.5, 7]]) umbrella(P, x + v * t * (1 - red), y, s, glow);
  }, cam);
}

// the seal from the side, facing left: black hair falling over the eye, white collar, slack tie, whiskers running with rain
export function profile(P, t, { x, y, s = 1, rim = TEAL, a = 0 }) {
  const c = Math.cos(a), n = Math.sin(a);
  P.with((u, v) => [x + s * (u * c - v * n), y + s * (u * n + v * c), s], () => {
    const locks = (list, i0) => list.forEach((b, i) => blade(P, b, { t, wind: 0.6, i: i + i0, pal: BLACK, ink: 3.8 }));
    locks([[[50, -70], [238, -84], 84, -22], [[64, -30], [234, 34], 78, 20], [[56, 20], [190, 128], 70, 22], [[30, -92], [176, -186], 82, -18], [[-8, -100], [48, -212], 70, 16]], 40);
    const coat = [[-34, 130], [50, 136], [150, 148], [262, 210], [318, 330], [350, 700], [-214, 700], [-188, 360], [-112, 210]];
    P.fill(coat, { col: "#1a2234", col2: "#04060c", grad: [-120, 200, 180, 420], hard: 0.55, tex: 0.22, ink: INK, inkW: 5 });
    P.line([[-34, 134], [-112, 210], [-188, 360], [-212, 660]], [0, 10, 9, 0], rim, { wob: 0 });
    P.line([[60, 142], [150, 152], [258, 212], [316, 330]], [0, 6, 5, 0], WARM, { a1: 0.85 });
    for (const q of [[[120, 230], [180, 330], [176, 470]], [[200, 260], [262, 300], [300, 420]]]) P.line(q, [0, 9, 0], "#04060b");
    const head = [[10, -128], [-52, -118], [-98, -86], [-110, -52], [-118, -30], [-146, -14], [-184, -8], [-200, 14], [-198, 42], [-182, 66], [-152, 80], [-122, 86], [-92, 102], [-60, 116], [-44, 150], [-10, 178], [78, 176], [116, 116], [132, 40], [122, -50], [80, -108]];
    P.fill(head, { col: "#80858f", col2: "#2a2d3d", grad: [-120, -40, 90, 90], hard: 0.55, tex: 0.25, ink: INK, inkW: 5 });
    const cl = { clip: head, wob: 0 };
    P.fill([[-96, 96], [-20, 66], [50, 10], [96, -40], [170, -60], [170, 200], [-50, 200]], { ...cl, col: "#0a0d1a", a1: 0.45, soft: 5 });
    P.fill([[-200, -10], [-168, -16], [-132, 6], [-118, 40], [-96, 74], [-52, 112], [-20, 176], [-90, 190], [-150, 96], [-210, 60]], { ...cl, col: rim, a1: 0.2 });
    P.fill(oval(-154, 40, 48, 36, 24, -0.12), { ...cl, col: "#d8d5cf", col2: "#6e7080", grad: [-180, 20, -110, 74], hard: 0.5, ink: INK, inkW: 2.4 });
    P.fill([[-148, 80], [-112, 84], [-60, 106], [-36, 140], [-14, 176], [-66, 156], [-110, 108]], { ...cl, col: "#e4ded6", col2: "#6d6c7c", grad: [-120, 90, -40, 150], hard: 0.5 });
    P.fill([[-204, 8], [-190, -8], [-170, -10], [-164, 2], [-174, 14], [-190, 22], [-200, 20]], { col: "#101218", ink: INK, inkW: 3 });
    P.line([[-194, 2], [-184, -4], [-174, -5]], [0, 3, 0], "#8fa2b4");
    P.line([[-188, 24], [-184, 38], [-188, 50]], [2.6, 3, 1], INK);
    P.line([[-190, 50], [-166, 60], [-136, 58], [-110, 46]], [1.4, 4.4, 3.4, 0], INK);
    for (const [u, v] of [[-168, 34], [-150, 30], [-132, 36], [-162, 48], [-142, 46], [-126, 52]]) P.fill(oval(u, v, 2.6), { col: "#20222c", wob: 0 });
    P.with((u, v) => [-76 + (u + 74) * 1.42, -22 + (v + 22) * 1.42, 1.25], () => {
    P.fill(oval(-74, -20, 40, 24), { ...cl, col: "#232536", a1: 0.7, soft: 8 });
    const eye = [[-102, -27, 1], [-82, -34], [-60, -33], [-44, -25, 1], [-62, -12], [-84, -13]];
    P.fill(eye, { col: "#e8f0ee", col2: "#56636f", grad: [-90, -10, -60, -30], hard: 0.4, ink: INK, inkW: 2.4, wob: 0.2 });
    P.fill(oval(-83, -21, 9.5, 10), { clip: eye, col: "#9fb4c0", col2: "#2c3846", grad: [-83, -12, -83, -30], hard: 0.3, ink: "#0b1018", inkW: 3, wob: 0 });
    P.fill(oval(-84, -21, 3.6, 4.4), { clip: eye, col: "#05070c", wob: 0 });
    P.fill(oval(-88, -19, 3, 2.6), { clip: eye, col: [1.7, 2.4, 2.3], wob: 0 });
    P.fill([[-102, -27, 1], [-84, -40], [-58, -40], [-44, -25, 1], [-64, -27], [-84, -25]], { col: "#5e606d", col2: "#3a3b49", grad: [-70, -40, -70, -24], hard: 0.5 });
    P.line([[-103, -26], [-84, -24], [-64, -27], [-43, -24]], [3, 7.5, 7, 2], INK, { wob: 0.2 });
    P.line([[-98, -2], [-78, 5], [-56, -2]], [0, 3, 0], INK, { a1: 0.75 });
    P.fill([[-112, -52, 1], [-84, -58], [-52, -52], [-34, -40, 1], [-56, -42], [-84, -46], [-108, -43]], { col: "#1c2130", col2: "#08090f", grad: [-80, -58, -80, -42], hard: 0.8, ink: INK, inkW: 2.4 });
    });
    P.line([[-52, -118], [-98, -86], [-110, -52], [-119, -30], [-146, -15], [-182, -9]], [0, 5, 7, 8, 7, 3], rim, { wob: 0 });
    P.line([[-199, 40], [-182, 66], [-152, 81], [-122, 87], [-92, 103], [-60, 117], [-44, 148]], [2, 6, 7, 6, 5, 4, 0], rim, { wob: 0 });
    for (const [k, q] of [[[-72, 148, 1], [-132, 228], [-116, 268, 1], [-150, 282, 1], [-118, 420, 1], [-96, 250]], [[10, 150, 1], [92, 232], [66, 262, 1], [106, 290, 1], [-78, 470, 1], [-30, 270]]].entries()) {
      P.fill(q, { col: k ? "#36425e" : "#2a344c", col2: "#0a0f1c", grad: [-100, 160, 40, 420], hard: 0.5, ink: INK, inkW: 4 });
      P.line(q.slice(0, 3), [2, 6, 2], k ? WARM : rim, { a1: 0.9 });
    }
    P.fill([[-72, 108, 1], [-28, 140], [24, 152], [-2, 214, 1], [-42, 180], [-100, 196, 1], [-86, 148]], { col: "#f1f6f4", col2: "#5a6a82", grad: [-80, 130, 10, 190], hard: 0.6, ink: INK, inkW: 4 });
    P.fill([[-92, 192, 1], [-56, 186, 1], [-62, 232], [-90, 246, 1], [-112, 228]], { col: "#45939c", col2: "#10303a", grad: [-112, 200, -60, 240], hard: 0.6, ink: INK, inkW: 4 });
    P.fill([[-102, 238, 1], [-74, 240, 1], [-92, 380], [-106, 470], [-142, 452], [-126, 330]], { col: "#2b6a74", col2: "#0a1c26", grad: [-140, 280, -80, 380], hard: 0.6, ink: INK, inkW: 4 });
    P.line([[-56, 190], [-30, 172]], [8, 6], "#2b6a74");
    P.line([[-96, 243], [-80, 243]], [4, 4], TEAL, { a1: 0.9 });
    P.fill([[-78, -104], [-40, -146], [34, -154], [104, -128], [146, -66], [140, 30], [100, -40], [46, -88], [-20, -100]], { col: BLACK[0], col2: BLACK[1], grad: [-20, -150, 80, -60], hard: 0.55, jag: 20, tex: 0.22, ink: INK, inkW: 4 });
    locks([[[20, -124], [-146, -62], 68, 24], [[46, -130], [-84, -78], 66, -16], [[62, -110], [-8, 44], 58, 18], [[84, -100], [96, 74], 66, 20], [[96, -74], [184, 12], 62, -18], [[20, -138], [-62, -196], 46, 14]], 20);
    locks([[[34, -122], [-108, 6], 54, -34]], 7);
    for (const q of [[[-46, -130], [10, -146], [70, -132]], [[104, -100], [130, -52], [134, 0]]]) P.line(q, [0, 6, 0], BLACK[4], { a1: 0.9 });
    for (let i = 0; i < 4; i++) {
      const sw = 3 * Math.sin(t * 3 + i * 1.8), q = [[-160 + 7 * i, 30 + 8 * i], [-222 + 6 * i, 30 + 20 * i], [-262 + 16 * i, 62 + 27 * i + sw]];
      P.line(q, [3, 2.2, 0.7], "#f0fffc", { wob: 0 });
      bead(P, q[2][0] + 1, q[2][1] + 7, 3.6 + 0.4 * i, "#c9fff6");
      const u = (t * 1.5 + hash(i + 3)) % 1; bead(P, q[2][0] + 1, q[2][1] + 10 + 110 * u * u, 3.4, "#c9fff6", 1 - u, 1.2 * u);
    }
    for (const [u, v, r] of [[-176, -18, 4], [-118, -58, 3.4], [-40, 122, 4.4], [150, 205, 5], [210, 250, 3.6]]) bead(P, u, v, r, "#c9fff6");
  });
}

// the tracker: four corners holding a toy (screen coordinates); dashes where it can only be guessed
export function brackets(P, x, col, { w = 162, a = 1, guess = false, grow = 0 } = {}) {
  const l = x - w - grow, r = x + w + grow, top = 148 - grow, low = 584 + grow;
  for (const [cx, cy, dx, dy] of [[l, top, 1, 1], [r, top, -1, 1], [l, low, 1, -1], [r, low, -1, -1]]) {
    const q = [[cx, cy + 56 * dy, 1], [cx, cy, 1], [cx + 56 * dx, cy, 1]];
    P.line(q, [13, 13, 13], "#02080c", { a1: a, wob: 0 }); P.line(q, [6, 6, 6], col, { a1: a, wob: 0 });
    P.fill(oval(cx + 6 * dx, cy + 6 * dy, 26), { col, add: 1, soft: 22, a1: 0.18 * a, wob: 0 });
  }
  if (guess) for (const y of [top, low]) for (let u = l + 72; u < r - 72; u += 38) P.line([[u, y], [u + 20, y]], [5, 5], col, { a1: a, wob: 0 });
}

// the screen upside down in a puddle at the pup's side of the street, broken by one raindrop. a: how strongly it shows
const G = 556, AT = [505, 790], FELL = 0.44;
function puddle(P, t, toys, a) {
  const age = t - FELL, R = 30 + 620 * Math.max(0, age), amp = age < 0 ? 0 : 58 * Math.exp(-age * 2.8);
  const shake = (x, y) => { const d = Math.hypot(x - AT[0], (y - AT[1]) * 2.2), u = (d - R) / 100, k = amp * Math.sin((d - R) * 0.072) * Math.exp(-u * u); return [x + 0.7 * k, y + k, 1]; };
  const mirror = (x, y) => { const [u, v] = bill(x, y), Y = 2 * G - v; return shake(u + 3 * Math.sin(Y * 0.085 - t * 6), Y); };
  P.fill([[-300, G, 1], [1580, G - 8, 1], [1580, 1400, 1], [-300, 1400, 1]], { col: "#0b323b", col2: "#02090e", grad: [640, G, 640, 1150], hard: 0.1, a1: a });
  P.with(mirror, () => screen(tint(P, (o) => ({ ...o, a1: (o.a1 ?? 1) * 0.95 * a, inkA: (o.inkA ?? 1) * a })), t, { toys }));
  for (let i = 0; i < 16; i++) { const y = G + 22 + 440 * hash(i + 61), x = -100 + 1500 * hash(i + 67) + 14 * Math.sin(t * 3 + i), w = 50 + 190 * hash(i + 71); P.line([shake(x - w, y), shake(x, y), shake(x + w, y)], [0, 2 + 4 * hash(i), 0], i % 4 ? "#02080d" : "#8ff6e6", { a1: (i % 4 ? 0.8 : 0.35) * a, wob: 0 }); }
  // the wet road round it: a dark lip along the far side and two shores
  const shore = (q) => { const l = q.map(([x, y]) => [x, y, 1]); P.fill(l, { col: "#08141b", col2: "#010307", grad: [640, G, 640, 1000], hard: 0.2, tex: 0.6, jag: 12, a1: a, wob: 7 }); P.line(l.slice(1, -1), [0, ...Array(q.length - 4).fill(3.5), 0], "#4fd8cc", { a1: 0.5 * a, wob: 7 }); };
  shore([[-300, G - 6], [-90, G + 8], [-24, G + 70], [-52, G + 150], [16, G + 250], [-6, G + 360], [76, G + 480], [-300, 1400]]);
  shore([[1580, G - 12], [1360, G + 8], [1262, G + 56], [1290, G + 140], [1214, G + 230], [1232, G + 350], [1150, G + 480], [1580, 1400]]);
  if (age < 0) {
    const fall = ramp(0.14, FELL, t); if (fall > 0) { const y = mix(300, AT[1], fall * fall); P.line([[AT[0] + 6, y - 40 - 150 * fall], [AT[0], y]], [0, 9], "#cffcfa", { a1: 0.8, wob: 0 }); bead(P, AT[0], y, 22, "#c9fff6"); }
    return;
  }
  for (let i = 0; i < 4; i++) { const u = ramp(i * 0.08, 0.5 + i * 0.12, age), r = 26 + 330 * outCubic(u); if (u > 0 && u < 1) { const o = oval(AT[0], AT[1], r, r / 2.2, 44); P.line([...o, o[0]], Array(3).fill(9 * (1 - u)), i % 2 ? "#8ff6e6" : "#f0fffd", { a1: (1 - u) * a, wob: 0 }); } }
  for (let i = 0; i < 11; i++) { const q = -3.14 * (i + 0.5) / 11, v = 120 + 190 * hash(i + 3), x = AT[0] + Math.cos(q) * v * age * 1.9, y = AT[1] + Math.sin(q) * v * age * 3.2 + 900 * age * age, r = 10 * (1 - ramp(0.12, 0.45, age)); if (r > 0.5 && y < AT[1] + 20) bead(P, x, y, r, "#d8fffa", a); }
}

export function shot4(F, t) {
  const tilt = smooth(0.86, 1.24, t), slide = 620 * (1 - tilt);
  const push = 0.35 * t / 2 + 0.65 * smooth(0, 2, t), found = smooth(1.2, 1.4, t);
  const cam = { x: mix(575, mix(640, 650, push), tilt), y: mix(662 - 12 * t, mix(352, 330, push), tilt), zoom: mix(0.85 + 0.04 * t, 1.0 + 0.1 * push, tilt), roll: mix(-0.02, mix(0.03, 0.012, push), tilt) };
  const x = t < 0.75 ? mix(350, 652, smooth(0.05, 0.6, t)) : mix(652, 900, smooth(0.8, 1.3, t));
  const hidden = x > 570 && x < 735;
  place(F, t, { cam, toys: [[x, 1]], extra: (P) => {
    for (let u = 350; u < x - 40; u += 34) P.fill(oval(u, 592, 7, 4), { col: found > 0 ? GREEN : TEAL, a1: 0.75, wob: 0 });
    brackets(P, x, mixc(TEAL, GREEN, found), { guess: hidden, grow: 46 * (1 - outBack(ramp(1.25, 1.5, t))) * found });
    const scan = ramp(0.95, 1.45, t); if (scan > 0 && scan < 1) { const y = 170 + 400 * scan; P.line([[x - 162, y], [x + 162, y]], [0, 7, 7, 0], "#eafffa", { wob: 0 }); P.line([[x - 162, y], [x + 162, y]], [0, 26, 26, 0], TEAL, { add: 1, soft: 16, a1: 0.45, wob: 0 }); P.fill([[x - 170, y - 70], [x + 170, y - 70], [x + 170, y], [x - 170, y]], { col: TEAL, add: 1, a1: 0.16, soft: 18, wob: 0 }); }
    verdict(P, { x: 652, y: 326, rx: 430 * (1 + 0.24 * (1 - outCubic(ramp(1.2, 1.5, t)))), ry: 268 * (1 + 0.24 * (1 - outCubic(ramp(1.2, 1.5, t)))), word: "CERTIFIED", h: 46, w: 12, t, col: GREEN, ink: "#eafff2", k: ramp(1.2, 1.6, t) });
  } });
  F.cels((P) => puddle(P, t, [[x, 1]], 1 - 0.75 * tilt), cam);
  F.cels((P) => rain(P, t, 90, 0.34, { seed: 2 }), cam);
  if (tilt > 0) F.cels((P) => profile(P, t, { x: 1276 - 16 * push + slide, y: 404 - 8 * push, s: 1.08 + 0.05 * push, rim: found > 0.5 ? "#a8ffd4" : TEAL, a: -0.02 }));
  F.cels((P) => umbrella(P, mix(20, 230, t / 2), 800 + slide, 3.3, mixc("#41d9d2", "#8fffc0", found), { soft: 5 }));
  F.cels((P) => rain(P, t, 24, 0.5, { seed: 6 }));
  return { ...LOOK, bloom: 0.55, flash: t > 1.55 ? 0.14 * Math.exp(-(t - 1.55) * 12) : 0, flashC: [0.5, 1, 0.75] };
}
