// The Tide Knotter's harbour at dusk: the sky and sea as GLSL, and the stone, iron, roofs, boats and water painted over it.
import { curve } from "../painter.js";
import { hash } from "./seal-head.js";
import { braid } from "./tide-knotter.js";

const INK = "#140822";

// uB: horizon y, sun x, star progress (below 0: none; it splits at .5), how hard the sea is being pulled. uA.a darkens toward uA.rgb,
// uK is the camera's roll, so the horizon tips with the cels
export const DUSK = `
float puff(vec2 q, float x, float y, float rx, float ry) { return 1. - length((q - vec2(x, y)) / vec2(rx, ry)); }
float towers(vec2 p, float h) {
  vec2 q = p + 70. * (vec2(fbm(p * .011 + uT * .02), fbm(p * .011 + 9. - uT * .015)) - .5);
  float d = -1.;
  d = max(d, puff(q, 60., h - 40., 330., 80.)); d = max(d, puff(q, 70., h - 150., 160., 110.)); d = max(d, puff(q, 190., h - 230., 105., 85.));
  d = max(d, puff(q, 90., h - 300., 130., 90.)); d = max(d, puff(q, 180., h - 370., 80., 56.)); d = max(d, puff(q, 330., h - 70., 150., 70.));
  d = max(d, puff(q, 1190., h - 50., 340., 90.)); d = max(d, puff(q, 1220., h - 180., 170., 120.)); d = max(d, puff(q, 1100., h - 130., 130., 90.));
  d = max(d, puff(q, 1150., h - 300., 120., 90.)); d = max(d, puff(q, 1260., h - 380., 120., 70.)); d = max(d, puff(q, 930., h - 30., 190., 50.));
  d = max(d, puff(q, -330., h - 120., 260., 150.)); d = max(d, puff(q, 1620., h - 140., 280., 170.));
  return d + (fbm9(q * .02) - .5) * .85 + (noise(q * .09) - .5) * .09;
}
float trail(vec2 p, vec2 a, vec2 b, float w) {
  vec2 e = b - a, d = p - a; float u = clamp(dot(d, e) / max(dot(e, e), 1.), 0., 1.);
  float r = length(d - e * u);
  return smoothstep(w * u + .6, 0., r) * u * u + .5 * exp(-r / (w * 2.5)) * u * u * u;
}
void main() {
  vec2 cc = uCam.xy + vec2(640, 360), rp = sheet() - cc;
  vec2 p = cc + vec2(cos(uK) * rp.x + sin(uK) * rp.y, cos(uK) * rp.y - sin(uK) * rp.x);
  float h = uB.x, y = (h - p.y) / 520.; vec2 sun = vec2(uB.y, h - 34.);
  vec3 c = mix(vec3(1.25, .8, .3), vec3(1., .34, .42), smoothstep(.02, .22, y));
  c = mix(c, vec3(.68, .08, .52), smoothstep(.18, .46, y)); c = mix(c, vec3(.24, .05, .42), smoothstep(.42, .72, y)); c = mix(c, vec3(.035, .025, .18), smoothstep(.68, 1.05, y));
  // high torn streaks, gold under magenta
  vec2 s = vec2(p.x * .0032 + uT * .012, p.y * .017 + p.x * .0022);
  float st = fbm9(s + vec2(fbm(s * 2.), fbm(s * 2. + 3.)));
  c = mix(c, vec3(1., .26, .56), smoothstep(.56, .6, st) * smoothstep(.2, .45, y) * .85);
  c = mix(c, vec3(1.3, .72, .32), smoothstep(.66, .69, st) * smoothstep(.2, .45, y));
  vec2 g = floor(p / 11.); c += step(.975, hash(g)) * smoothstep(.55, .9, y) * smoothstep(2.6, .3, length(p - g * 11. - 5.5)) * (.6 + .4 * sin(uT * 5. + hash(g + 2.) * 30.)) * 1.2;
  // the sun and its bars of light
  float sd = length(p - sun), sa = atan(p.y - sun.y, p.x - sun.x);
  c += vec3(1., .62, .25) * (.55 * exp(-sd / 130.) + .16 * smoothstep(.55, .75, noise(vec2(sa * 16., uT * .25))) * exp(-sd / 420.));
  c = mix(c, vec3(1.7, 1.4, .8), smoothstep(48., 45., sd));
  // the comet: one head falls, then two
  if (uB.z >= 0.) {
    vec2 from = vec2(1190, -60), mid = vec2(690, 96); float k = min(uB.z * 2., 1.), j = clamp(uB.z * 2. - 1., 0., 1.);
    vec2 head = mix(from, mid, k);
    vec3 glow = vec3(1.7, 1.6, 1.3) * trail(p, mix(from, head, max(0., k - .75)) + vec2(30, -16) * j, head, 7.) * (1. - .6 * j);
    float hd = length(p - head) ;
    glow += vec3(1.8, 1.7, 1.5) * (exp(-hd / 13.) + .35 * exp(-hd / 60.)) * (1. - j);
    if (j > 0.) {
      vec2 a = mid + vec2(-520., 190.) * j, b = mid + vec2(330., 240.) * j;
      a.y -= 90. * j * (1. - j); b.y -= 110. * j * (1. - j);
      glow += vec3(.35, 2., 2.1) * (trail(p, mid, a, 9.) + exp(-length(p - a) / 11.) + .25 * exp(-length(p - a) / 55.));
      glow += vec3(2.1, .5, 1.3) * (trail(p, mid, b, 9.) + exp(-length(p - b) / 11.) + .25 * exp(-length(p - b) / 55.));
      glow += vec3(1.6) * exp(-length(p - mid) / 26.) * exp(-j * 4.);
    }
    c += glow;
  }
  // towering cloud, two tones and a gold edge toward the sun
  float d = towers(p, h);
  if (d > -.02 && p.y < h) {
    vec2 L = normalize(sun + vec2(0, -60) - p);
    float near = towers(p + L * 30., h), edge = towers(p + L * 9., h);
    vec3 body = mix(vec3(.17, .035, .34), vec3(.42, .06, .46), smoothstep(.0, .3, y));
    body = mix(body, vec3(.3, .05, .42), smoothstep(.5, .54, fbm9(p * .016 + 4.)));
    vec3 lit = mix(vec3(1.25, .52, .36), vec3(.95, .2, .52), smoothstep(.1, .62, y));
    vec3 cl = mix(body, lit, smoothstep(.2, .14, near));
    cl = mix(cl, vec3(1.55, 1.02, .46), smoothstep(.05, .0, edge) * (.4 + .6 * exp(-sd / 700.)));
    c = mix(c, cl, smoothstep(-.012, .006, d));
  }
  // a long low bank in front of the sun
  float bank = fbm9(vec2(p.x * .006 - uT * .02, p.y * .05));
  c = mix(c, vec3(.36, .07, .38), smoothstep(.5, .53, bank) * smoothstep(62., 30., abs(p.y - h + 30.)) * step(p.y, h));
  if (p.y > h) {
    float dy = p.y - h, z = 90. / (dy + 7.), pull = uB.w;
    vec2 w = vec2((p.x - 640.) * z * .028, z * 17. - uT * (.5 + 2.5 * pull));
    w.y += pull * 2.2 * sin((p.x - 640.) * .011 - sign(p.x - 640.) * uT * 4.);
    float n = fbm(w), n2 = fbm(w * vec2(2.3, 2.6) + vec2(uT * .3, 0.));
    vec3 sea = mix(vec3(.46, .08, .42), vec3(.055, .025, .2), smoothstep(0., 190., dy));
    sea = mix(sea, vec3(.022, .012, .11), smoothstep(.5, .46, n));
    sea = mix(sea, vec3(.9, .2, .52), smoothstep(.6, .63, n) * smoothstep(340., 30., dy));
    float path = exp(-abs(p.x - sun.x + 30. * (n - .5)) / (34. + dy * .55));
    sea = mix(sea, vec3(1.45, .86, .34), smoothstep(.52, .56, n2) * smoothstep(.16, .5, path));
    sea += vec3(1., .5, .3) * path * exp(-dy / 50.) * .5;
    float ridge = abs(sin(z * 21. + 2.4 * n + (p.x - 640.) * .004 * sign(640. - p.x) + uT * 3.));
    sea = mix(sea, vec3(1.25, .8, .85), smoothstep(.13, .03, ridge) * pull * smoothstep(.42, .6, n2) * smoothstep(6., 60., dy));
    c = mix(sea, c, smoothstep(2., 0., dy));
  }
  c = mix(c, uA.rgb, uA.a);
  o = vec4(max(c, 0.), 1);
}`;

const box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
const disc = (x, y, rx, ry = rx, n = 10) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const wrap = (v, m) => ((v % m) + m) % m;

// ---- the far shore --------------------------------------------------------------------------------------------------------------
// a headland with the harbour town stacked on it and a chapel spire
export function town(P, t, x, y, s = 1, side = 1) {
  const m = (q) => q.map(([u, v, c]) => [x + side * u * s, y + v * s, c]);
  const land = m([[-60, 0, 1], [20, -34], [90, -46], [150, -96], [240, -108], [330, -150], [420, -140], [520, -180], [650, -172], [694, -112], [752, -78], [770, -30], [830, 20, 1], [-60, 20, 1]]);
  P.fill(land, { col: "#2a0d45", ink: INK, inkW: 2.4, rim: "#ff6f8a", rimW: 3.5, rimDir: [-side * 0.5, -0.86], tex: 0.6 });
  for (const q of [[[60, -30], [110, 10]], [[180, -80], [200, -20], [250, 10]], [[360, -120], [350, -50], [400, 0]]]) P.line(m(q), [0, 6 * s, 0], "#170530", { clip: land });
  for (let i = 0; i < 22; i++) {
    const u = 70 + i * 27 + 14 * hash(i), v = -38 - 140 * Math.min(1, i / 17) * (0.55 + 0.45 * hash(i + 3)), w = 24 + 18 * hash(i + 5), h = 24 + 34 * hash(i + 9);
    const tone = ["#3a1158", "#4a1460", "#2e0c4c"][i % 3];
    P.fill(m(box(u, v - h, w, h + 36)), { col: tone, ink: INK, inkW: 1.6, wob: 0.3 });
    P.fill(m([[u - 4, v - h, 1], [u + w * 0.5, v - h - 12 - 12 * hash(i + 2), 1], [u + w + 4, v - h, 1]]), { col: i % 4 ? "#1c0636" : "#7a1c52", ink: INK, inkW: 1.6, rim: "#ff8c7a", rimW: 2.4, rimDir: [-side, -0.4] });
    for (let k = 0; k < 4; k++) if (hash(i * 7 + k) > 0.4) P.fill(m(box(u + 5 + (k % 2) * (w - 16), v - h + 7 + Math.floor(k / 2) * 14, 6, 8)), { col: [2, 1.25, 0.45], wob: 0 });
  }
  P.fill(m(box(452, -262, 34, 92)), { col: "#2e0c4c", ink: INK, inkW: 1.8 });
  P.fill(m([[446, -262, 1], [469, -340, 1], [492, -262, 1]]), { col: "#1c0636", ink: INK, inkW: 1.8, rim: "#ffb070", rimW: 3, rimDir: [-side, -0.3] });
  P.fill(m(disc(469, -238, 9)), { col: [2, 1.4, 0.6], ink: INK, inkW: 1.4 });
}
export function lighthouse(P, t, x, y, s = 1) {
  const m = (q) => q.map(([u, v, c]) => [x + u * s, y + v * s, c]);
  const rock = m([[-120, 8, 1], [-86, -26], [-40, -18], [-14, -44], [40, -36], [70, -12], [128, 8, 1]]);
  P.fill(rock, { col: "#22083a", ink: INK, inkW: 2.4, rim: "#ff6f8a", rimW: 4, rimDir: [0.7, -0.7], tex: 0.6 });
  const tower = m([[-30, -36, 1], [-18, -196, 1], [18, -196, 1], [30, -36, 1]]);
  P.fill(tower, { col: "#e98aa0", ink: INK, inkW: 2.2, shade: "#6a1c60", shadeW: 24 * s });
  for (const v of [-70, -128, -180]) P.fill(m(box(-40, v, 80, 22)), { clip: tower, col: "#8a1c4e" });
  P.fill(m(box(-26, -208, 52, 12)), { col: "#22083a", ink: INK, inkW: 1.6 });
  P.fill(m(box(-13, -232, 26, 24)), { col: [2.2, 1.7, 0.8], ink: INK, inkW: 2 });
  P.fill(m([[-20, -232, 1], [0, -256, 1], [20, -232, 1]]), { col: "#22083a", ink: INK, inkW: 1.6 });
  const a = -0.12 + 0.1 * Math.sin(t * 0.9);
  for (const d of [1, -1]) P.line([[x, y - 220 * s], [x + d * 520 * s * Math.cos(a), y - 220 * s + d * 520 * s * Math.sin(a)]], [6 * s, 90 * s], [1.3, 0.8, 0.45], { add: 1, soft: 46 * s, a1: 0.3, wob: 0 });
}
export function boat(P, t, x, y, s = 1, seed = 0) {
  const bob = Math.sin(t * 2.1 + seed) * 3 * s, roll = Math.sin(t * 1.6 + seed * 2) * 0.05;
  const c = Math.cos(roll), n = Math.sin(roll), m = (q) => q.map(([u, v, k]) => [x + (u * c - v * n) * s, y + bob + (u * n + v * c) * s, k]);
  P.line(m([[2, 0], [2, -150]]), [5 * s, 2.5 * s], "#17052c");
  P.line(m([[-52, -8], [2, -146], [66, -14]]), [1.4 * s, 1.4 * s, 1.4 * s], "#17052c");
  P.line(m([[6, -118], [40, -104]]), [2.4 * s, 2 * s], "#17052c");
  P.fill(m([[5, -118, 1], [36, -103, 1], [30, -62], [8, -40, 1]]), { col: "#b8577e", ink: INK, inkW: 1.6, shade: "#5c1d5c", shadeW: 12 * s });
  P.fill(m([[2, -150, 1], [30 + 4 * Math.sin(t * 6 + seed), -144, 1], [2, -136, 1]]), { col: "#ff3f93", ink: INK, inkW: 1.2 });
  const hull = m([[-62, -12, 1], [78, -18, 1], [52, 14], [-40, 14]]);
  P.fill(hull, { col: "#3b0f4e", ink: INK, inkW: 2.2, rim: "#ff9a5c", rimW: 3.5, rimDir: [0, -1] });
  P.line(m([[-52, -3], [66, -7]]), [3 * s, 3 * s], "#f1c48a", { clip: hull });
  P.line(m([[-50, 20], [-10, 22], [40, 20]]), [0, 3 * s, 0], [1.4, 0.55, 0.7]);
}
export function gulls(P, t, x, y, s = 1) {
  for (let i = 0; i < 7; i++) {
    const X = x + (hash(i + 2) - 0.5) * 320 * s + t * 16, Y = y + (hash(i + 8) - 0.5) * 100 * s + 5 * Math.sin(t * 2 + i), f = 5 * Math.sin(t * 9 + i * 2), w = (9 + 8 * hash(i)) * s;
    P.line([[X - w, Y - f * s], [X - w * 0.45, Y - 4 * s], [X, Y + s], [X + w * 0.45, Y - 4 * s], [X + w, Y - f * s]], [0, 2.4 * s, 3 * s, 2.4 * s, 0], "#1c0636");
  }
}

// ---- the sea wall, side on: coping, three courses of blocks, weed and the tide slapping it --------------------------------------
export function wall(P, t, { top = 560, scroll = 0, k = 1, bot = 800, tide = 700 } = {}) {
  P.fill(box(-400, top, 2100, bot - top), { col: "#1d0833", ink: INK, inkW: 3 });
  const course = (row, y, h, w, tones) => {
    const n = Math.ceil(1800 / w) + 2;
    for (let i = 0; i < n; i++) {
      const id = i + Math.floor(scroll / w), x = i * w - wrap(scroll, w) - 320 + (row % 2) * w * 0.5, j = hash(id * 7 + row * 31);
      const q = [[x + 3, y + 3 * j], [x + w * 0.5, y + 1], [x + w - 3, y + 4 * hash(id + row)], [x + w - 2, y + h - 4], [x + w * 0.4, y + h - 1], [x + 2, y + h - 3]].map(([a, b]) => [a, b, 1]);
      P.fill(q, { col: tones[Math.floor(j * tones.length)], ink: INK, inkW: 2.2 * k, shade: "#17052a", shadeW: h * 0.34, rim: "#c2458a", rimW: 3 * k, rimDir: [0.4, -0.9], tex: 0.7, wob: 1.4 });
      if (j > 0.55) P.line([[x + w * 0.2, y + h * 0.25], [x + w * (0.3 + 0.2 * j), y + h * 0.55], [x + w * 0.34, y + h * 0.8]], [0, 2.4 * k, 0], INK, { a1: 0.8 });
      if (row === 0 && j > 0.3) P.line([[x + w * 0.1, y + 8 * k], [x + w * 0.7, y + 7 * k]], [0, 3.4 * k, 0], "#ffb98a", { a1: 0.8 });
    }
  };
  course(0, top, 26 * k, 150 * k, ["#6d2163", "#7c2a68", "#5c1a5e"]);
  P.line([[-400, top + 1], [1700, top + 1]], [4 * k, 4 * k], [1.5, 0.75, 0.5]);
  const hh = 46 * k;
  for (let r = 1; r <= 4 && top + 26 * k + (r - 1) * hh < Math.min(bot, tide + 20); r++) course(r, top + 26 * k + (r - 1) * hh, hh, (112 + 14 * (r % 2)) * k, ["#3c1052", "#471459", "#300c48", "#521a5c"]);
  for (let i = 0; i < 16; i++) {
    const x = wrap(i * 131 + 60 * hash(i) - scroll, 1900) - 320, len = (24 + 50 * hash(i + 4)) * k, sway = 5 * Math.sin(t * 2.4 + i);
    for (const d of [-7, 0, 8]) P.line([[x + d, top + 26 * k], [x + d * 1.4 + sway * 0.4, top + 26 * k + len * 0.6], [x + d + sway, top + 26 * k + len * (0.8 + 0.2 * hash(i + d))]], [5 * k, 3.4 * k, 0], "#14062a");
  }
  // the water against the foot of the wall
  const water = [[-400, tide]];
  for (let x = -400; x <= 1700; x += 70) water.push([x, tide + 9 * Math.sin(x * 0.021 + t * 3.1) + 5 * Math.sin(x * 0.053 - t * 4.3)]);
  water.push([1700, bot + 40, 1], [-400, bot + 40, 1]);
  P.fill(water, { col: "#22094a", col2: "#0c0426", grad: [0, tide, 0, tide + 110], ink: INK, inkW: 2.4, rim: "#ff7ab0", rimW: 5, rimDir: [0, -1], tex: 0.4 });
  for (let i = 0; i < 26; i++) {
    const x = wrap(i * 83 + 40 * hash(i) - scroll * 1.2 + t * 14, 1900) - 320, y = tide + 14 + 50 * hash(i + 3);
    P.line([[x, y], [x + 24, y - 3 + 3 * Math.sin(t * 5 + i)], [x + 52 + 30 * hash(i + 6), y]], [0, 4, 0], i % 3 ? [1.3, 0.45, 0.75] : [1.6, 1.0, 0.5]);
  }
}
// an iron harbour lamp: post, scrolled arm, a caged lantern throwing a pool of light
export function lamp(P, t, x, y, s = 1, side = 1) {
  const m = (q) => q.map(([u, v, c]) => [x + side * u * s, y + v * s, c]);
  P.fill(m([[-20, 0, 1], [-11, -34], [11, -34], [20, 0, 1]]), { col: "#1a0630", ink: INK, inkW: 2.4, rim: "#ff9a5c", rimW: 3, rimDir: [side, -0.3] });
  P.line(m([[0, -20], [0, -270]]), [11 * s, 7 * s], "#1a0630");
  P.line(m([[3, -30], [3, -262]]), [0, 2.6 * s, 0], "#ff8a70");
  P.line(m([[0, -240], [6, -282], [40, -292], [62, -272]]), [7 * s, 5 * s, 4 * s, 3 * s], "#1a0630");
  P.line(m([[2, -228], [26, -240], [34, -262], [20, -268], [16, -256]]), [3 * s, 3 * s, 2 * s], "#1a0630");
  const cx = 62, cy = -246, f = 1 + 0.06 * Math.sin(t * 13 + x);
  P.fill(m(disc(cx, cy, 34 * f)), { col: [1.6, 0.9, 0.3], add: 0.8, soft: 46 * s, a1: 0.5 });
  P.fill(m([[cx - 17, cy - 20, 1], [cx + 17, cy - 20, 1], [cx + 11, cy + 22, 1], [cx - 11, cy + 22, 1]]), { col: [2.3, 1.6, 0.7], ink: INK, inkW: 2.6 });
  for (const u of [-7, 7]) P.line(m([[cx + u * 1.2, cy - 20], [cx + u * 0.8, cy + 22]]), [1.8 * s, 1.8 * s], INK);
  P.fill(m([[cx - 25, cy - 18, 1], [cx, cy - 42, 1], [cx + 25, cy - 18, 1]]), { col: "#1a0630", ink: INK, inkW: 2 });
}
export function bollard(P, x, y, s = 1) {
  const m = (q) => q.map(([u, v, c]) => [x + u * s, y + v * s, c]);
  P.fill(m([[-30, 0, 1], [-22, -46], [-34, -58], [-20, -74], [20, -74], [34, -58], [22, -46], [30, 0, 1]]), { col: "#2a0b42", ink: INK, inkW: 3, shade: "#12031f", shadeW: 24 * s, rim: "#ff9a5c", rimW: 5, rimDir: [0.8, -0.5] });
  for (let i = 0; i < 3; i++) braid(P, m([[-27, -38 + i * 11], [0, -30 + i * 11], [28, -38 + i * 11]]), 9 * s, "#d8a98a", { glow: 0 });
  braid(P, m([[20, -20], [66, -2], [100, -8], [150, 4]]), 9 * s, "#d8a98a", { glow: 0 });
}

// ---- the sea hauled up ------------------------------------------------------------------------------------------------------------
const FOAM = "#ffe4d2";
// foam torn ragged: short and long spikes, swept back along (sx, sy), with flecks flung off it
function clump(P, x, y, r, seed, sweep = 0) {
  if (r < 2) return;
  const c = Math.cos(sweep), n = Math.sin(sweep);
  const q = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 13) * 6.2832, k = i % 2 ? 0.68 + 0.2 * hash(seed + i) : 0.92 + 0.45 * hash(seed + i + 3) ** 2, u = Math.cos(a) * r * k * 1.8, v = Math.sin(a) * r * k * 0.62;
    return [x + u * c - v * n, y + u * n + v * c, i % 2 ? 1 : 0];
  });
  P.fill(q, { col: FOAM, ink: INK, inkW: Math.min(2.6, r * 0.12), shade: "#d98ac0", shadeW: r * 0.4, wob: 1.6 });
  for (let i = 0; i < 4; i++) { const a = sweep + (hash(seed + i + 11) - 0.5) * 2.6, d = r * (1.5 + 1.3 * hash(seed + i)); P.fill(disc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.1 + 1.6 * i % 3, r * 0.08 + 1.4, 7), { col: FOAM, wob: 0 }); }
}
// a burst of water: a heaving hump whose crown breaks into short claws curling outward, in a cloud of beads of every size
function splash(P, t, x, y, wide, high, seed, tone, up) {
  const h = high * up, q = [[x - wide * 1.6, y + 40, 1], [x - wide * 1.2, y - h * 0.3]], tips = [];
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) / 2, hump = h * (1 - 0.34 * u * u), k = 0.8 + 0.4 * hash(seed + i), X = x + u * wide * 0.86, side = u < 0 ? -1 : 1, sw = 9 * Math.sin(t * 13 + i + seed);
    const tx = X + side * wide * (0.18 + 0.22 * hash(seed + i + 5)) + sw, ty = y - hump * k;
    q.push([X - wide * 0.24, y - hump * (0.52 + 0.14 * hash(seed + i + 2)), 1], [X - wide * 0.12 + side * 8, y - hump * k * 0.84], [X + (tx - X) * 0.45, ty - h * 0.045], [tx, ty, 1], [X + (tx - X) * 0.42, ty + h * 0.07], [X + wide * 0.13, y - hump * k * 0.66]);
    tips.push([tx, ty, side, X]);
  }
  q.push([x + wide * 1.2, y - h * 0.3], [x + wide * 1.6, y + 40, 1]);
  P.fill(q, { col: tone, col2: "#24104e", grad: [x, y - h * 0.9, x, y - h * 0.15], hard: 0.55, jag: 40, ink: INK, inkW: 2.4, rim: "#ff8ec4", rimW: 16, rimDir: [-0.2, -1], tex: 0.7, wob: 3.4 });
  tips.forEach(([tx, ty, side, X], i) => {
    P.line([[X - side * 8, ty + h * 0.2], [X + (tx - X) * 0.4, ty + h * 0.025], [tx, ty]], [0, 13, 2], FOAM, { a1: 0.9 });
    for (const [dx, dy, r] of [[-wide * 0.2, h * 0.34, 7], [wide * 0.14, h * 0.44, 5]]) P.line([[X + dx, ty + dy + h * 0.16], [X + dx * 0.6, ty + dy], [X + dx * 0.6 + side * 30, ty + dy - 16]], [0, r, 0], "#ff8ec4", { a1: 0.75, clip: q });
    for (let j = 0; j < 7; j++) {
      const d = 8 + 17 * j + 34 * ((t * 2.2 + j * 0.37 + hash(seed + i)) % 1), r = Math.max(2.4, (12 - 1.5 * j) * (0.25 + hash(seed + i + j))) * Math.min(1, up);
      const bx = tx + side * d + 50 * (hash(j + i * 7 + seed) - 0.5), by = ty - d * up * 0.6 + 0.0045 * d * d + 34 * (hash(j * 3 + i) - 0.5);
      P.fill(disc(bx, by, r * 0.8, r, 8), { col: (i + j) % 3 ? FOAM : "#ff8ec4", ink: INK, inkW: 1.4, wob: 1 });
    }
  });
}
// a curling wall of water, dir 1 rears from the left toward the middle: long back, steep hollow face, one lip thrown far over
export function wave(P, t, x, y, s, dir = 1, rise = 1, seed = 0) {
  if (rise <= 0.01) return;
  const sw = (i) => Math.sin(t * 5.2 + i + seed) * 9;
  const m = (q) => q.map(([u, v, c]) => { const lean = Math.max(0, -v / 420); return [x + dir * (u + sw(u * 0.012) * lean * 2.4) * s, y + (v * rise + sw(u * 0.02 + 2) * lean) * s, c]; });
  const top = [[-720, 110], [-520, 30], [-390, -90], [-290, -112], [-200, -250], [-60, -372], [90, -446], [230, -436], [340, -360], [392, -250], [372, -150, 1], [330, -236], [262, -292], [176, -288], [118, -228], [104, -140], [156, -50], [270, 20], [420, 60], [560, 110]];
  const body = m([...top, [560, 420, 1], [-720, 420, 1]]);
  P.fill(body, { col: "#2e1062", col2: "#140838", grad: [x, y - 380 * s * rise, x, y + 60 * s], hard: 0.3, tex: 0.4, jag: 20 });
  const on = { clip: body };
  // three steps of value up the back, and the dark of the hollow
  P.fill(m([[-520, 70], [-330, -70], [-190, -220], [-30, -370], [130, -420], [260, -396], [120, -372], [-10, -306], [-110, -180], [-190, -40], [-300, 90]]), { ...on, col: "#55208a" });
  P.fill(m([[-230, -170], [-70, -350], [90, -428], [220, -418], [300, -366], [180, -386], [60, -362], [-60, -284], [-150, -180]]), { ...on, col: "#a02e98" });
  P.fill(m([[290, -250], [180, -296], [110, -236], [96, -130], [160, -40], [60, -80], [20, -180], [70, -290], [180, -330]]), { ...on, col: "#12052e" });
  for (const [q, w, c] of [[[[-440, 60], [-290, -60], [-150, -230], [30, -360]], 9, "#c93d96"], [[[-300, 70], [-170, -60], [-80, -200], [20, -270]], 6, "#7a2a9a"], [[[-90, 40], [-30, -110], [30, -210]], 13, INK], [[[-150, -250], [-40, -340], [110, -398], [230, -386]], 7, "#ff9ac0"], [[[220, -360], [320, -310], [356, -220]], 9, "#ff9ac0"]]) P.line(m(q), [0, w * s, w * 0.7 * s, 0], c, on);
  const crest = m(top.slice(0, 15));
  P.line(crest, [0, 4 * s, 7 * s, 9 * s, 9 * s, 7 * s], INK);
  P.line(m(top.slice(3, 11)), [0, 7 * s, 12 * s, 16 * s, 8 * s], FOAM);
  // foam breaks in clumps of different size, never a row of teeth
  for (const [u, v, r, a] of [[-214, -238, 13, -0.9], [-52, -376, 22, -0.6], [62, -440, 14, -0.2], [178, -450, 34, 0.1], [300, -404, 20, 0.6], [368, -320, 30, 1.1], [388, -218, 13, 1.45]]) {
    const [[px, py]] = m([[u, v]]);
    clump(P, px, py, r * s * Math.min(1, rise * 1.2), seed * 7 + u, dir > 0 ? a : 3.1416 - a);
  }
  for (const [u, v, long, w] of [[372, -150, 92, 17], [402, -224, 46, 11], [330, -340, 62, 10]]) {
    const q = m([[u, v], [u + 26, v + long * 0.45], [u + 18 + sw(v), v + long]]);
    P.line(q, [w * 1.6 * s, w * s, 0], INK); P.line(q, [w * s, w * 0.6 * s, 0], FOAM);
  }
  for (let i = 0; i < 26; i++) {
    const u = (t * 1.3 + hash(i + seed)) % 1, [[px, py]] = m([[150 + 330 * hash(i + 2) + 130 * u, -460 + 170 * hash(i + 5) - 60 * u + 220 * u * u]]), r = (3 + 11 * hash(i + 4) ** 2) * s * (1 - u);
    if (r > 1.6) P.fill(disc(px, py, r, r * 0.85, 8), { col: FOAM, ink: INK, inkW: 1.8 * s, wob: 0 });
  }
  // the foot of it runs out into the sea in streaks
  for (let i = 0; i < 11; i++) {
    const u = -620 + i * 112 + 60 * hash(i + seed), v = 20 + 70 * hash(i + seed + 6), q = m([[u, v], [u + 70, v - 14 + sw(i)], [u + 150 + 80 * hash(i + 3), v + 4]]);
    P.line(q, [0, (5 + 7 * hash(i + 8)) * s, 0], i % 3 === 0 ? FOAM : i % 3 === 1 ? "#c93d96" : "#7a2a9a", { a1: 0.85 });
  }
}
// water thrown up over the wall between two figures, broken into sheets and beads. Painted before them, so it breaks behind the arms
export function surge(P, t, up) {
  if (up <= 0.02) return;
  splash(P, t, 512, 770, 120, 330, 3, "#7a2a9a", up);
  splash(P, t, 776, 774, 112, 300, 21, "#7a2a9a", up);
  splash(P, t, 640, 800, 150, 430, 9, "#a4369e", up);
  for (let i = 0; i < 6; i++) clump(P, 440 + i * 82 + 30 * hash(i), 700 - 40 * up * hash(i + 2), (16 + 26 * hash(i + 5)) * up, i * 13 + 5, -1.5708 + (i - 2.5) * 0.3);
}
// the tide over the top of the wall: thin water in front of whoever stands there, a ragged lip of foam, rings at their boots
export function flood(P, t, y, { scroll = 0, k = 1, feet = [] } = {}) {
  const lip = [];
  for (let x = -400; x <= 1700; x += 62) lip.push([x, y + k * (6 * Math.sin((x + scroll) * 0.019 + t * 3.4) + 4 * Math.sin((x + scroll) * 0.047 - t * 4.9))]);
  P.fill([...lip, [1700, 900, 1], [-400, 900, 1]], { col: "#4a1a78", col2: "#140838", grad: [0, y, 0, y + 130 * k], a1: 0.84, rim: "#ff7ab0", rimW: 6 * k, rimDir: [0, -1], tex: 0.4 });
  for (let i = 0; i < 30; i++) {
    const x = wrap(i * 71 + 50 * hash(i) - scroll + t * 30 * (i % 2 ? 1 : -1), 2100) - 400, v = y + k * (3 + 44 * hash(i + 3) ** 1.5), long = k * (26 + 60 * hash(i + 6));
    P.line([[x, v], [x + long * 0.5, v - 4 * k], [x + long, v + k]], [0, (i % 4 ? 3.4 : 6) * k, 0], i % 3 === 0 ? FOAM : "#ff7ab0", { a1: 0.9 });
  }
  feet.forEach(([x, v, w], j) => {
    for (let i = 0; i < 9; i++) {
      const u = (t * 2.6 + hash(i + j * 9)) % 1, d = (i - 4) / 4, X = x + d * w * (0.8 + 1.6 * u), Y = v - w * (0.4 + 1.1 * hash(i + 3)) * 4 * u * (1 - u), r = w * (0.07 + 0.1 * hash(i + j)) * (1 - 0.6 * u);
      if (r > 1) P.line([[X - d * r * 2, Y + r * (u < 0.5 ? 2 : -2)], [X, Y]], [0, r * 2], FOAM, { wob: 0 });
    }
    P.line([[x - w * 1.6, v + 2], [x - w * 0.5, v + w * 0.22], [x + w * 0.7, v + w * 0.2], [x + w * 1.8, v - 1]], [0, w * 0.14, w * 0.14, 0], FOAM);
  });
}
// spray thrown up where water meets stone
export function spray(P, age, x, y, s = 1, n = 40, seed = 0) {
  if (age < 0 || age > 1.1) return;
  for (let i = 0; i < n; i++) {
    const a = -1.5708 + (hash(i + seed) - 0.5) * 2.4, v = (240 + 480 * hash(i + seed + 3)) * s, X = x + Math.cos(a) * v * age + (hash(i + 9) - 0.5) * 120 * s, Y = y + Math.sin(a) * v * age + 520 * s * age * age, r = (3 + 12 * hash(i + seed + 7) ** 2) * s * (1 - age / 1.1);
    if (r > 1.2) P.line([[X - Math.cos(a) * r * 2.6, Y - (Math.sin(a) * r * 2.6 + r * age * 6)], [X, Y]], [0, r * 1.7], i % 3 ? [1.5, 1.2, 1.2] : [1.4, 0.5, 0.9]);
  }
}
// the head of a flying cord: points along a path up to u
export function upTo(path, u) {
  const c = curve(path, false, 16), n = Math.max(2, Math.round(c.length * Math.min(1, u)));
  const out = c.slice(0, n).filter((_, i) => i % 3 === 0 || i === n - 1).map(([x, y]) => [x, y]);
  return out.length > 1 ? out : [c[0].slice(0, 2), c[1].slice(0, 2)];
}
