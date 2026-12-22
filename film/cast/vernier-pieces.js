// The world of the exact fifty: chess pieces on puppet strings, the board, the marked paper, the sunset room.
import { mix, mixc } from "../painter.js";
import { hash } from "./seal-head.js";

const INK = "#1a0f16";
const TONE = {
  ivory: { col: "#f2dfbb", shade: "#b4744f", rim: "#fff3cf" },
  ebony: { col: "#2a0a10", shade: "#130306", rim: "#ff9a3c" },
  gold: { col: "#e7b24a", shade: "#8a4f1e", rim: "#fff0b8" },
};

// half profiles of a turned piece, base to crown: [half width, height], both as parts of the piece's height
const TURNED = {
  pawn: [[0.3, 0], [0.3, 0.07], [0.2, 0.12], [0.13, 0.42], [0.2, 0.5], [0.09, 0.56], [0.17, 0.68], [0.16, 0.82], [0.08, 0.92], [0, 0.94]],
  rook: [[0.3, 0], [0.3, 0.08], [0.2, 0.14], [0.17, 0.62], [0.25, 0.7], [0.25, 0.94], [0.15, 0.94], [0.15, 0.85], [0.06, 0.85], [0.06, 0.94], [0, 0.94]],
  bishop: [[0.28, 0], [0.28, 0.07], [0.17, 0.13], [0.1, 0.45], [0.19, 0.52], [0.09, 0.57], [0.16, 0.7], [0.13, 0.84], [0.02, 0.95], [0.05, 0.98], [0, 1]],
  queen: [[0.29, 0], [0.29, 0.07], [0.18, 0.13], [0.09, 0.55], [0.18, 0.61], [0.09, 0.65], [0.22, 0.89], [0.1, 0.84], [0.06, 0.95], [0, 0.99]],
  king: [[0.29, 0], [0.29, 0.07], [0.18, 0.13], [0.1, 0.55], [0.19, 0.6], [0.09, 0.64], [0.17, 0.82], [0.04, 0.84], [0.04, 0.89], [0.11, 0.89], [0.11, 0.94], [0.04, 0.94], [0.035, 1], [0, 1]],
};
const KNIGHT = [[-0.28, 0], [0.28, 0], [0.28, 0.08], [0.17, 0.14], [0.22, 0.4], [0.2, 0.68], [0.05, 0.92], [-0.02, 1, 1], [-0.07, 0.9], [-0.18, 0.82], [-0.36, 0.6], [-0.3, 0.5, 1], [-0.16, 0.56], [-0.04, 0.55], [-0.2, 0.3], [-0.17, 0.14], [-0.28, 0.08]];

// kind: pawn rook knight bishop queen king. (x, y) is the middle of the base, h the height.
// tilt: radians about the base edge (a fall). strings: the y its puppet strings come from (null: none).
export function piece(P, kind, x, y, h, o = {}) {
  const { tone = "ivory", tilt = 0, strings = null, t = 0, ink = Math.max(1.4, Math.min(3.4, h / 60)), a1 = 1 } = o;
  const c = TONE[tone], side = Math.sign(tilt), px = x + side * 0.28 * h, cs = Math.cos(tilt), sn = Math.sin(tilt);
  const rot = (X, Y) => [px + (X - px) * cs - (Y - y) * sn, y + (X - px) * sn + (Y - y) * cs, 1];
  if (strings !== null) for (const [i, u, v] of [[0, -0.13, 0.66], [1, 0.13, 0.66], [2, 0, 0.99]]) {
    const end = rot(x + u * h, y - v * h), top = [x + u * h * 1.6 + 2 * Math.sin(t * 1.7 + i + x), strings];
    P.line([top, [mix(top[0], end[0], 0.5) + 3 * Math.sin(t * 2 + i), mix(top[1], end[1], 0.5)], end], [1.6, 1.4, 1.2], tone === "ebony" ? "#ffd9a0" : "#2a1420", { a1: 0.75 * a1, wob: 0 });
  }
  P.with(rot, () => {
    const body = kind === "knight" ? KNIGHT.map(([u, v, k]) => [x + u * h, y - v * h, k]) : (() => {
      const half = TURNED[kind], L = half.map(([w, v]) => [x - w * h, y - v * h, 1]);
      return [...L, ...half.slice(0, -1).reverse().map(([w, v]) => [x + w * h, y - v * h, 1])];
    })();
    P.fill(body, { col: c.col, ink: INK, inkW: ink, shade: c.shade, shadeW: h * 0.17, light: [-0.8, -0.5], rim: c.rim, rimW: h * 0.035, rimDir: [0.95, -0.2], a1, tex: 0.18, wob: 0.3 });
    if (kind !== "knight") for (const v of [0.075, 0.13]) P.line([[x - 0.22 * h, y - v * h], [x, y - v * h + 0.012 * h], [x + 0.22 * h, y - v * h]], [0, ink, 0], INK, { a1: 0.8 * a1, wob: 0 });
    else {
      P.fill([[x - 0.13 * h, y - 0.79 * h], [x - 0.085 * h, y - 0.81 * h], [x - 0.07 * h, y - 0.765 * h], [x - 0.12 * h, y - 0.755 * h]], { col: INK, a1, wob: 0 });
      for (let i = 0; i < 4; i++) P.line([[x + 0.06 * h + i * 0.03 * h, y - (0.88 - i * 0.14) * h], [x + 0.02 * h + i * 0.02 * h, y - (0.76 - i * 0.14) * h]], [0, ink * 1.3, 0], INK, { a1, wob: 0 });
    }
    P.line([[x - 0.09 * h, y - 0.2 * h], [x - 0.055 * h, y - 0.34 * h], [x - 0.045 * h, y - 0.46 * h]], [0, h * 0.022, 0], c.rim, { a1: 0.8 * a1, wob: 0 });
  });
}

// the board in one-point perspective. file, rank: 0..8, rank 0 nearest. returns [x, y, size of one square there]
export const square = (file, rank, { cx = 640, near = 700, horizon = 330, cell = 190 } = {}) => {
  const z = 1 + rank * 0.2;
  return [cx + ((file - 4) * cell) / z, horizon + (near - horizon) / z, cell / z];
};
export function board(P, o = {}) {
  const { a1 = 1, light = "#e9b46e", dark = "#3b1c2c", line = "#ffd9a0" } = o;
  for (let r = 7; r >= 0; r--) for (let f = 0; f < 8; f++) {
    const q = [square(f, r, o), square(f + 1, r, o), square(f + 1, r + 1, o), square(f, r + 1, o)].map(([x, y]) => [x, y, 1]);
    P.fill(q, { col: (f + r) % 2 ? light : dark, a1, wob: 0, tex: 0.25 });
  }
  for (let i = 0; i <= 8; i++) {
    for (const [a, b] of [[square(i, 0, o), square(i, 8, o)], [square(0, i, o), square(8, i, o)]]) P.line([[a[0], a[1]], [b[0], b[1]]], [1.6, 1.6], line, { a1: 0.55 * a1, wob: 0 });
  }
}

// ---- the paper: "50" in red, and the stamp ----------------------------------------------------------------------------------------
// letters on a 2 x 4 grid, each a list of strokes written as "xy xy ..."
const GLYPH = {
  A: ["04 10 24", "02 22"], C: ["20 00 04 24"], D: ["00 10 22 14 04 00"], E: ["20 00 04 24", "02 12"], F: ["20 00 04", "02 12"],
  R: ["04 00 20 22 02", "12 24"], S: ["20 00 02 22 24 04"], T: ["00 20", "10 14"], U: ["00 04 24 20"], X: ["00 24", "20 04"],
  5: ["20 00 02 12 23 14 04"], 0: ["10 00 04 24 20 10"],
};
export function word(P, text, x, y, size, w, col, o = {}) {
  [...text].forEach((ch, i) => {
    for (const s of GLYPH[ch] ?? []) P.line(s.split(" ").map((d) => [x + (i * 0.72 + d[0] * 0.25) * size, y + d[1] * 0.25 * size, 1]), [w, w], col, { wob: 0.3, ...o });
  });
}
// (x, y) is the sheet's centre, w its width. score: the red 50. stamp: "exact" | "refused" | null. press: 0..1 the stamp landing
export function paper(P, x, y, w, o = {}) {
  const { rot = 0, score = true, stamp = null, press = 1, a1 = 1, mark = 1 } = o; // mark: the stamp's size and weight, for sheets seen far off
  const h = w * 1.38, c = Math.cos(rot), s = Math.sin(rot), k = w / 300;
  P.with((X, Y) => [x + (X - x) * c - (Y - y) * s, y + (X - x) * s + (Y - y) * c, 1], () => {
    const q = [[x - w / 2, y - h / 2, 1], [x + w / 2, y - h / 2, 1], [x + w / 2, y + h / 2, 1], [x - w / 2, y + h / 2, 1]];
    P.fill(q, { col: "#fbf0d8", col2: "#e7c393", grad: [x - w / 2, y - h / 2, x + w / 2, y + h / 2], ink: INK, inkW: Math.max(1.2, 3 * k), tex: 0.2, a1, wob: 0 });
    for (let i = 0; i < 11; i++) {
      const yy = y - h * 0.18 + i * h * 0.055, len = w * (0.5 + 0.3 * hash(i + Math.round(x)));
      P.line([[x - w * 0.4, yy], [x - w * 0.4 + len, yy]], [2.6 * k, 2.6 * k], "#7a5a63", { a1: 0.6 * a1, wob: 0 });
    }
    if (score) {
      word(P, "50", x + w * 0.02, y - h * 0.44, w * 0.26, 11 * k, "#d6182a", { a1 });
      for (const d of [0, 1]) P.line([[x - w * 0.02, y - h * 0.15 + d * 12 * k], [x + w * 0.2, y - h * 0.175 + d * 12 * k], [x + w * 0.42, y - h * 0.21 + d * 12 * k]], [0, 6 * k, 0], "#d6182a", { a1 });
    }
    if (stamp) {
      const col = stamp === "exact" ? "#c8102e" : "#1c090d", big = (1 + (1 - press) * 0.8) * mark, sw = w * 0.86 * big, sh = w * 0.3 * mark * big, yy = y + h * 0.22;
      const box = [[x - sw / 2, yy - sh / 2 + 12 * k, 1], [x + sw / 2, yy - sh / 2 - 12 * k, 1], [x + sw / 2, yy + sh / 2 - 12 * k, 1], [x - sw / 2, yy + sh / 2 + 12 * k, 1]];
      P.line([...box, box[0]], [9 * k * mark, 9 * k * mark], col, { a1: 0.92 * a1 });
      const text = stamp.toUpperCase(), size = (sw * 0.86) / (text.length * 0.72);
      P.with((X, Y) => [X, Y - (X - x) * (24 * k) / sw, 1], () => word(P, text, x - sw * 0.43, yy - size / 2, size, 10 * k * big * (mark > 1 ? 1.35 : 1), col, { a1: 0.92 * a1 }));
    }
  });
}

// ---- the room ----------------------------------------------------------------------------------------------------------------------
// F.shader("ROOM", ROOM) in load(), then F.sky("ROOM", { t, x, y, zoom })
export const ROOM = `
void main() {
  vec2 p = sheet(); float horizon = 462.;
  vec3 col = mix(vec3(.30,.085,.085), vec3(.56,.17,.09), smoothstep(-100., 460., p.y));
  // the tall windows: sunset sky, a low sun on the left, black frames
  float wx = mod(p.x + 40., 330.), bay = floor((p.x + 40.) / 330.);
  float win = step(36., wx) * step(wx, 300.) * step(30., p.y) * step(p.y, 392.);
  vec3 sky = mix(vec3(1.0,.43,.12), vec3(1.0,.80,.34), smoothstep(40., 380., p.y));
  sky = mix(sky, vec3(.93,.27,.17), smoothstep(.55,.75, fbm9(p * vec2(.004,.017) + vec2(uT*.02, 0.))) * .8);
  sky += vec3(1.,.85,.55) * smoothstep(62., 56., length(p - vec2(262., 300.))) + vec3(.5,.28,.08) * exp(-length(p - vec2(262., 300.)) / 150.);
  sky *= 1. - .62 * step(336. + 26. * step(.5, fract(sin(floor(p.x / 58.) * 91.7) * 437.)), p.y);
  col = mix(col, sky, win);
  float frame = win * max(step(abs(wx - 168.), 6.), max(step(abs(p.y - 150.), 5.), step(abs(p.y - 272.), 4.)));
  frame = max(frame, step(30., wx) * step(wx, 306.) * step(22., p.y) * step(p.y, 402.) * (1. - win));
  col = mix(col, vec3(.13,.035,.07), frame);
  // the floor, and the windows lying long across it
  if (p.y > horizon) {
    float z = 110. / (p.y - horizon + 14.), fx = (p.x - 640.) * z;
    col = mix(vec3(.34,.10,.07), vec3(.13,.035,.06), smoothstep(horizon, 760., p.y));
    col *= .9 + .2 * step(.5, fract(fx / 90.));
    col *= 1. - .25 * step(fract(fx / 45.), .03);
    float lx = mod(p.x - (p.y - horizon) * 1.55 + 40., 330.);
    float lit = smoothstep(48., 62., lx) * smoothstep(262., 248., lx) * (1. - step(abs(lx - 155.), 7.));
    col = mix(col, vec3(1.0,.52,.17), lit * .74 * smoothstep(830., horizon, p.y));
  }
  col = mix(col, vec3(.15,.04,.07), step(402., p.y) * step(p.y, horizon) * (1. - win));
  col = mix(col, vec3(.86,.34,.13), step(abs(p.y - 402.), 3.));
  // shafts of low light through the dust
  float beam = smoothstep(.45, .8, noise(vec2((p.x - p.y * 1.5) * .014, uT * .1)));
  col += vec3(.36,.17,.04) * beam * smoothstep(20., 260., p.y) * smoothstep(760., 380., p.y) * uK;
  vec2 g = vec2(p.x + uT * 7., p.y - uT * 4.) / 26.; float h = fract(sin(dot(floor(g), vec2(12.99, 78.23))) * 43758.5);
  col += vec3(1.,.7,.36) * step(.93, h) * smoothstep(.13, .03, length(fract(g) - .5)) * (.35 + .65 * beam);
  col *= .93 + .14 * fbm(p * vec2(.02,.06));
  o = vec4(col, 1);
}`;

// empty desks and chairs in rows, cels in front of the room
export function desks(P, o = {}) {
  const { rows = [[528, 0.42], [592, 0.66], [700, 1.05]] } = o;
  rows.forEach(([y, k], r) => {
    for (let i = -4; i <= 4; i++) {
      const x = 640 + (i + (r % 2) * 0.5) * 330 * k;
      if (Math.abs(x - 640) < 190 * k + 60) continue; // the aisle the figure stands in
      const W = 108 * k, top = [[x - W, y, 1], [x + W, y, 1], [x + W * 0.86, y - 30 * k, 1], [x - W * 0.86, y - 30 * k, 1]];
      P.fill([[x - W, y + 92 * k], [x + W, y + 92 * k], [x + W * 2.4, y + 150 * k], [x + W * 0.3, y + 150 * k]], { col: "#14040c", a1: 0.45, soft: 7 });
      for (const s of [-1, 1]) P.line([[x + s * W * 0.82, y + 4], [x + s * W * 0.9, y + 96 * k]], [7 * k, 6 * k], "#1c0a14");
      P.fill([[x - W * 0.55, y - 72 * k, 1], [x + W * 0.55, y - 72 * k, 1], [x + W * 0.55, y - 46 * k, 1], [x - W * 0.55, y - 46 * k, 1]], { col: mixc("#4a1b22", "#2a0e18", r / 3), ink: INK, inkW: 2.4 * k + 0.6, rim: "#ffab4a", rimW: 6 * k, rimDir: [-0.5, -0.9] });
      P.fill(top, { col: "#8a3a26", col2: "#5a1f22", grad: [x - W, y, x + W, y], ink: INK, inkW: 2.6 * k + 0.6, rim: "#ffc066", rimW: 8 * k, rimDir: [-0.3, -0.95] });
      P.fill([[x - W, y, 1], [x + W, y, 1], [x + W, y + 16 * k, 1], [x - W, y + 16 * k, 1]], { col: "#3c1420", ink: INK, inkW: 2 * k + 0.6 });
    }
  });
}
