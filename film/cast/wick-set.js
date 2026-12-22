// The film's own set pieces: the forest floor, ropes of talismans, the close-up links, the heron's
// smoke as a full-frame layer, and the pup that Wick turns out of and back into.
import { mix } from "../painter.js";
import { hash, lantern, ring, sway, talisman } from "./wick-kit.js";

const INK = "#010302";
const LIMEPAPER = "#9be022";

// billowing smoke in two hard tones with a lit lip. uB = centre and radii, uA = the lip's colour, uK = how much of it there is
export const SMOKE = /* glsl */ `
void main() {
  vec2 p = sheet(), d = (p - uB.xy) / max(uB.zw, vec2(1));
  vec2 q = p * .0085 + vec2(0., uT * .55);
  vec2 w = vec2(fbm(q * 1.3 - uT * .12), fbm(q * 1.3 + 7.3)) - .5;
  float n = fbm9(q + 2.6 * w);
  float body = (1.05 - length(d + .5 * w)) + 1.5 * (n - .5) - (1. - uK) * 1.4;
  float a = smoothstep(.0, .025, body);
  float billow = fbm9(q * 1.9 + 3.4 * w + 11.);
  vec3 col = mix(vec3(.002, .007, .006), vec3(.010, .030, .020), smoothstep(.50, .53, billow));
  col = mix(col, vec3(.028, .075, .030), smoothstep(.63, .66, billow - .12 * d.y));
  col = mix(col, uA.rgb * .45, smoothstep(.07, .03, body) * smoothstep(.45, .6, billow + .2 * (-d.y)));
  o = vec4(col * a, a) * uA.a;
}`;

// the floor from y down: a ragged bank of moss with stones, roots and fern blades
export function floor(P, y, { seed = 1, t = 0, rim = "#3f6e16", col = "#030c08" } = {}) {
  const top = Array.from({ length: 13 }, (_, i) => [-80 + i * 120, y + 46 * (hash(seed + i) - 0.5)]);
  const q = [...top, [1360, 900, 1], [-80, 900, 1]];
  P.fill(q, { col, rim, rimW: 5, rimDir: [0, -1], tex: 0.8, wob: 9 });
  for (let i = 0; i < 60; i++) {
    const x = 1360 * hash(seed + i + 3) - 40, Y = y + 8 + 220 * hash(seed + i + 71) ** 1.6, k = 0.5 + (Y - y) / 130;
    if (i % 4 === 0) P.fill([[x - 22 * k, Y], [x - 10 * k, Y - 13 * k, 1], [x + 14 * k, Y - 11 * k], [x + 24 * k, Y + 2], [x, Y + 7 * k]], { col: "#0a1d14", ink: INK, inkW: 2.6, rim, rimW: 3 * k, rimDir: [-0.3, -1] });
    else for (let j = -2; j <= 2; j++) P.line([[x + j * 3 * k, Y], [x + j * 8 * k, Y - 13 * k], [x + j * 17 * k + sway(t, i + j, 0.5), Y - (20 - 4 * Math.abs(j)) * k]], [4 * k, 2.4 * k, 0], i % 3 ? "#122e18" : "#2f5a12");
  }
}

const bough = (x, y, w, h) => [[x, y - h, 1], [x + w * 0.45, y - h * 0.25], [x + w, y + h * 0.55, 1], [x + w * 0.45, y + h * 0.2], [x + w * 0.2, y + h * 0.65, 1], [x - w * 0.15, y + h * 0.15], [x - w * 0.55, y + h * 0.6, 1], [x - w, y + h * 0.4, 1], [x - w * 0.4, y - h * 0.3]];
/** Cedars behind a close shot: a far rank, pale and soft, and a near one, darker, each with its own dark lantern. */
export function cedars(P, { seed = 1, t = 0 } = {}) {
  for (const [n, col, rim, soft, k, ls] of [[7, "#0a2409", "#2f5c12", 7, 0.75, 0.3], [4, "#021008", "#4a8416", 3, 1.25, 0.52]]) {
    for (let i = 0; i < n; i++) {
      const h = hash(seed + i + n), x = (i + 0.2 + 0.6 * h) * (1360 / n) - 40, w = 17 * k + 14 * h;
      P.fill([[x - w * 0.6, -60, 1], [x + w * 0.6, -60, 1], [x + w, 780, 1], [x - w, 780, 1]], { col, soft, rim, rimW: 9 * k, rimDir: [-1, 0] });
      P.line([[x - w * 0.2, -40], [x - w * 0.35 + 6 * h, 320], [x - w * 0.15, 760]], [3, 5 * k, 3], rim, { a1: 0.6, soft: soft * 0.4 });
      for (let j = 0; j < 4; j++) P.fill(bough(x + (j % 2 ? 1 : -1) * 38 * k, 70 + 130 * j + 70 * hash(seed + i * 5 + j), (80 + 50 * hash(i + j)) * k, 34 * k), { col, soft, rim, rimW: 6 * k, rimDir: [-0.3, -1], wob: 4 });
      const lx = x + (h - 0.5) * 150, ly = 110 + 300 * hash(seed + i + 9);
      P.line([[lx, -60], [lx, ly - 94 * ls]], [2, 2], col);
      lantern(P, { x: lx, y: ly, s: ls * 0.9, lit: 0, t, seed: seed + i, rim });
    }
  }
}

// a rope between two trunks, hung with paper
export function rope(P, a, b, { sag = 60, n = 5, t = 0, seed = 1, k = 1 } = {}) {
  const at = (u) => [mix(a[0], b[0], u), mix(a[1], b[1], u) + sag * 4 * u * (1 - u) + sway(t, seed, 0.4) * 4 * u * (1 - u)];
  const q = Array.from({ length: 9 }, (_, i) => at(i / 8));
  P.line(q, [9 * k, 9 * k], INK);
  P.line(q, [3.4 * k, 3.4 * k], "#4f7a14");
  for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n); talisman(P, x, y, { ang: 0.12 * (hash(seed + i) - 0.5), len: (52 + 30 * hash(seed + i + 4)) * k, w: 19 * k, t, seed: seed + i, rim: "#7ab018" }); }
}

const capsule = (x, y, ang, L, W) => [[-L / 2, -W * 0.34], [-L / 2 + W * 0.34, -W / 2], [0, -W / 2], [L / 2 - W * 0.34, -W / 2], [L / 2, -W * 0.34], [L / 2 + W * 0.04, 0], [L / 2, W * 0.34], [L / 2 - W * 0.34, W / 2], [0, W / 2], [-L / 2 + W * 0.34, W / 2], [-L / 2, W * 0.34], [-L / 2 - W * 0.04, 0]]
  .map(([u, v]) => [x + u * Math.cos(ang) - v * Math.sin(ang), y + u * Math.sin(ang) + v * Math.cos(ang)]);

// one link seen near: edge false is the open ring, true the one turned edge-on; gap opens its mouth
export function link(P, x, y, ang, L, { edge = false, col = "#8fca16", hot = 0, gap = 0, clip } = {}) {
  const c = hot > 0 ? [mix(0.56, 1.5, hot), mix(0.8, 1.8, hot), mix(0.09, 0.8, hot)] : col;
  const o = { col: c, shade: hot > 0.5 ? undefined : "#3a5e08", shadeW: L * 0.1, light: [-0.3, -1], ink: INK, inkW: Math.min(7, 2 + L * 0.028), rim: "#f0ff9c", rimW: L * 0.04, rimDir: [-0.5, -0.8], clip };
  if (edge) return P.fill(capsule(x, y, ang, L, L * 0.2), o);
  if (gap > 0.01) {
    // the same ring as the others with one clean break at the end that faces the next link
    const q = capsule(x, y, ang, L * 0.81, L * 0.445), end = (v) => { const u = L * 0.415; return [x + u * Math.cos(ang) - v * L * Math.sin(ang), y + u * Math.sin(ang) + v * L * Math.cos(ang)]; };
    const bar = [end(0.095 * gap), ...q.slice(6), ...q.slice(0, 5), end(-0.095 * gap)];
    P.line(bar, [L * 0.175 + 14, L * 0.175 + 14], INK, { clip, wob: 0 });
    P.line(bar, [L * 0.175, L * 0.175], c, { clip, wob: 0 });
    return P.line(bar.slice(3, -3).map(([px, py]) => [px - L * 0.012, py - L * 0.028]), [0, L * 0.04, 0], "#f0ff9c", { clip });
  }
  const hole = capsule(x, y, ang, L * 0.62, L * 0.27);
  P.fill(capsule(x, y, ang, L, L * 0.62), { ...o, cut: hole });
  P.line([...hole, hole[0]], [o.inkW, o.inkW], INK, { clip });
}

// the pup as a shadow with lit edges, about 190 x 110 px at k = 1, its head on (x, y): what the change starts from. A seal and
// nothing else: a round head without ears, two fore flippers flat on the ground, the body running back to a forked tail.
// rear 0..1 draws it up on that tail
export function pupShape(P, x, y, k, { eyes = 0, stretch = 1, rear = 0, t = 0 } = {}) {
  const sq = stretch * (1 + 0.2 * rear);
  const q = (pts) => pts.map(([u, v, c]) => [x + (u * k) / Math.sqrt(sq), y + (v * sq - (sq - 1) * 45) * k, c]);
  // the head is carried up off the body, never drawn out with it
  const top = (pts) => pts.map(([u, v, c]) => [x + u * k, y + (v - 34 * rear) * k, c]);
  const o = { col: "#06100a", ink: INK, inkW: 4, rim: "#e8ff80", rimW: 6 * Math.min(2, k), rimDir: [-0.4, -0.9], wob: 1.4 };
  const wag = sway(t, 2, 0.8), lit = "#e8ff80";
  // body and tail fin
  P.fill(q([[-34, 2], [20, -14], [58, 4], [88, 16 - 20 * rear], [96 + wag, -6 - 26 * rear, 1], [104, 14 - 20 * rear], [126 + wag, 12 - 16 * rear, 1], [102, 34 - 14 * rear], [76, 38], [40, 46], [-4, 46], [-36, 32]]), o);
  // fore flippers, lifted as it rears
  P.fill(q([[-30, 6], [-56, 20 - 34 * rear], [-78, 36 - 56 * rear], [-77, 50 - 57 * rear], [-64, 54 - 50 * rear], [-20, 44]]), o);
  P.fill(q([[20, 16], [46, 32 - 34 * rear], [62, 52 - 56 * rear], [55, 64 - 57 * rear], [40, 63 - 50 * rear], [4, 46]]), o);
  // neck and head
  if (rear > 0) P.fill([...top([[-36, -4], [36, -4]]), ...q([[40, 34], [-40, 34]])], { ...o, inkW: 0 });
  P.fill(top([[0, -48], [28, -40], [43, -12], [40, 16], [22, 32], [0, 36], [-22, 32], [-40, 16], [-43, -12], [-28, -40]]), o);
  // muzzle, nose and whiskers, drawn in the light
  P.fill(top([[0, -2], [8, -4], [5, 4], [0, 7], [-5, 4], [-8, -4]]), { col: lit, wob: 0 });
  for (const s of [-1, 1]) {
    P.line(top([[0, 8], [s * 7, 14], [s * 16, 9]]), [2 * k, 2.6 * k, 1.4 * k], lit);
    for (let i = 0; i < 2; i++) P.line(top([[s * 22, 6 + i * 6], [s * 36, 4 + i * 10], [s * 52, 6 + i * 14]]), [2.2 * k, 1.6 * k, 0], lit);
    if (eyes > 0) P.fill(ring(...top([[s * 19, -13]])[0].slice(0, 2), 8.5 * k, 8.5 * k * Math.min(1, eyes), 10), { col: [1.4, 1.9, 0.5], wob: 0 });
  }
}

// a drawn puff of smoke over (x, y): full at age 0, its balls then thrown outward and shrunk, never faded
export function puff(P, age, x, y, r = 92) {
  if (age < 0 || age > 0.26) return;
  const u = age / 0.26;
  const balls = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 6.283 + hash(i) * 0.5, d = i === 8 ? 0 : r * (0.55 + (0.5 + hash(i + 3)) * u); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.62 - 30 * u * hash(i + 7), r * (i === 8 ? 0.92 * Math.max(0, Math.min(1, 3 - 4 * u)) : 0.4 + 0.34 * hash(i + 11)) * (1 - u * u * 0.9)]; });
  for (const [X, Y, R] of balls) if (R > 0) P.fill(ring(X, Y, R, R * 0.86, 14), { col: "#f4f8d8", ink: "#1c3008", inkW: 3.4, wob: 3 });
  for (const [X, Y, R] of balls) if (R > 0) P.fill(ring(X, Y - R * 0.1, R * 0.82, R * 0.66, 12), { col: "#f4f8d8", shade: "#c4dc80", shadeW: R * 0.34, light: [-0.3, -1], wob: 3 });
}

// brush numerals, each in a box 0.6 wide and 1 tall; a third value of 1 is a corner
const DIGITS = [
  [[0.3, 0], [0.57, 0.2], [0.6, 0.6], [0.45, 0.95], [0.18, 0.98], [0.02, 0.65], [0.04, 0.3], [0.3, 0]],
  [[0.1, 0.22, 1], [0.38, 0, 1], [0.36, 1]],
  [[0.04, 0.22], [0.26, 0], [0.54, 0.08], [0.56, 0.34], [0.02, 1, 1], [0.62, 0.98]],
  [[0.04, 0.08], [0.4, 0], [0.56, 0.22], [0.24, 0.46, 1], [0.58, 0.66], [0.48, 0.96], [0.02, 0.94]],
  [[0.44, 1, 1], [0.44, 0, 1], [0, 0.68, 1], [0.62, 0.68]],
  [[0.56, 0, 1], [0.1, 0.02, 1], [0.06, 0.46, 1], [0.44, 0.4], [0.62, 0.68], [0.44, 0.98], [0.02, 0.92]],
  [[0.5, 0], [0.16, 0.34], [0.02, 0.72], [0.28, 1], [0.58, 0.78], [0.42, 0.52], [0.06, 0.66]],
  [[0, 0.02, 1], [0.62, 0, 1], [0.2, 1]],
  [[0.3, 0.46], [0.07, 0.24], [0.3, 0], [0.55, 0.22], [0.3, 0.46], [0.02, 0.74], [0.3, 1], [0.6, 0.74], [0.3, 0.46]],
  [[0.54, 0.34], [0.3, 0.5], [0.04, 0.26], [0.3, 0], [0.58, 0.24], [0.5, 0.66], [0.16, 1]],
];
/** The tally: a number brushed on a hanging paper, h px tall digits, centred on (x, y). */
export function tally(P, x, y, n, h = 90, { t = 0, stamp = false } = {}) {
  const txt = String(n), w = h * 0.74, W = txt.length * w + h * 0.5, H = h * 1.56;
  const q = [[x - W / 2, y - H / 2, 1], [x, y - H / 2 - 4 + sway(t, 3, 0.6)], [x + W / 2, y - H / 2 + 3, 1], [x + W / 2 - 6, y], [x + W / 2 + 4, y + H / 2, 1], [x, y + H / 2 - 5 + sway(t, 5, 0.6)], [x - W / 2 - 3, y + H / 2 + 4, 1], [x - W / 2 + 5, y]];
  P.fill(q.map(([a, b, c]) => [a + 9, b + 11, c]), { col: INK, a1: 0.8 });
  P.fill(q, { col: stamp ? "#e8ff8a" : "#e4dfc0", ink: INK, inkW: 6, rim: LIMEPAPER, rimW: 10, rimDir: [-0.5, -0.8], tex: 0.22 });
  [...txt].forEach((d, i) => {
    const x0 = x - (txt.length * w) / 2 + i * w + h * 0.07;
    P.line(DIGITS[+d].map(([u, v, c]) => [x0 + u * h * 0.94, y - h / 2 + v * h, c]), [h * 0.15, h * 0.19, h * 0.11], INK, { wob: 1.2 });
  });
  P.line([[x - W / 2 + 12, y + H / 2 - 12], [x + W / 2 - 12, y + H / 2 - 14]], [3, 6], "#5f8a0c");
}

// papers circling a point: side "back" or "front" so that the body can stand between
export function swirl(P, x, y, rx, ry, { t = 0, n = 16, turn = 3, side, k = 1, rise = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const th = (i / n) * 6.2832 + t * turn, near = Math.sin(th) >= 0;
    if (side && (side === "front") !== near) continue;
    const X = x + rx * Math.cos(th), Y = y + ry * Math.sin(th) - rise * (((i * 0.618) % 1) - 0.5), s = k * (near ? 1 : 0.65);
    P.line([[x + rx * Math.cos(th - 0.55), y + ry * Math.sin(th - 0.55) - rise * (((i * 0.618) % 1) - 0.5)], [x + rx * Math.cos(th - 0.25), y + ry * Math.sin(th - 0.25) - rise * (((i * 0.618) % 1) - 0.5)], [X, Y]], [0, 5 * s, 9 * s], [1.0, 1.6, 0.2], { add: 1, soft: 6 * s, a1: 0.55, wob: 0 });
    talisman(P, X, Y - 24 * s, { ang: 0.9 * Math.cos(th) + 0.3 * sway(t, i, 0.1), len: 62 * s, w: 21 * s, t, seed: i });
  }
}


// the plate, with two things done to it: what stands inside the ellipse uB is covered by the flat ground to its left (by uK),
// and night floods in from the edges toward uB as uA.a rises, a lit lip of uA.rgb on its torn edge
export const BARE = /* glsl */ `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y;
  float in_ = (1. - smoothstep(.8, 1.05, length((p - uB.xy) / uB.zw))) * uK;
  vec3 c = mix(texture(uTex, uv).rgb, texture(uTex, uv - vec2(175. / 1280., 0.)).rgb, in_);
  if (uA.a > 0.) {
    float n = fbm9(p * .006 + vec2(0., uT * .35)), far = length((p - uB.xy) * vec2(1., 1.5)) / 900. + .5 * (n - .5);
    float e = far - (1.15 - 1.2 * uA.a), l = dot(c, vec3(.3, .59, .11));
    vec3 night = vec3(.004, .022, .014) + uA.rgb * .16 * l * l * l;
    c = mix(c, night, smoothstep(-.006, .006, e));
    c = mix(c, uA.rgb, smoothstep(.028, .02, abs(e)) * step(.001, uA.a));
    c = mix(c, c * vec3(.3, .62, .25), uA.a * step(e, 0.));
  }
  o = vec4(c, 1);
}`;

// the heron coming apart: long tongues of smoke peeling off its wings, tail and feet, each ending in a curl. Feet at (x, y), h tall
const ROOTS = [[-150, -330, -1], [-60, -40, -1], [640, -660, 1], [470, -340, 1], [240, -270, 1], [130, -30, 1]];
export function wisps(P, x, y, h, { t = 0, a = 1, k = 1 } = {}) {
  const u = h / 1000;
  ROOTS.forEach(([rx, ry, side], i) => {
    const life = (t * (0.5 + 0.3 * hash(i)) + hash(i + 7)) % 1, len = (220 + 200 * hash(i + 3)) * u * k;
    const x0 = x + rx * u, y0 = y + ry * u - 70 * u * life;
    const q = Array.from({ length: 12 }, (_, j) => {
      const v = j / 11, th = v * v * 4.6;
      return [x0 + side * len * (0.75 * v - 0.16 * Math.sin(th)) + 16 * u * Math.sin(t * 3 + i + v * 7), y0 - len * (0.55 * v * v + 0.2 * (1 - Math.cos(th))) - 26 * u * Math.sin(v * 5 - t * 4 + i) * v];
    });
    const fade = a * Math.min(1, 3 * Math.sin(life * 3.1416));
    P.line(q, [70 * u, 54 * u, 26 * u, 0], "#06120b", { a1: 0.9 * fade, wob: 9 * u });
    P.line(q.map(([px, py]) => [px - side * 5 * u, py - 17 * u]), [0, 14 * u, 8 * u, 0], "#a6e62c", { a1: fade, wob: 3 * u });
  });
}
