// Where PLUMB stands and what stands behind: the hatched sky, the ruined arena, and the Nought Colossus, a gilded balance-keeper
// with the same level crown, inside a ring shaped like the zero that time runs back to. All original drawing.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";
import { GOLD, hand, INK, tube } from "./plumb-body.js";
import { eye } from "./plumb-head.js";

// F.shader("NOUGHT", SKY_GLSL); F.sky("NOUGHT", { t, a: centre colour, b: edge colour, k: rays })
export const SKY_GLSL = `
void main() {
  vec2 p = sheet(), c = p - vec2(640, 270); float r = length(c * vec2(.8, 1.)) / 720., a = atan(c.y, c.x);
  float n = fbm9(p * .006 + vec2(uT * .03, 0.));
  vec3 col = mix(uA.rgb, uB.rgb, smoothstep(.42, .62, r + .5 * (n - .5)) * .55 + smoothstep(.7, .78, r + .45 * (n - .5)) * .45);
  float ray = smoothstep(.02, .12, sin(a * 24. + 2. * fbm(vec2(a * 5., 1.)) + uT * .15)) * smoothstep(.15, .5, r);
  col = mix(col, col * 1.2 + .07, ray * .5 * uK);
  vec2 q = p + 4. * vec2(noise(p * .05), noise(p * .05 + 7.));
  float h1 = smoothstep(.55, .72, abs(sin((q.x + q.y * 1.7) * .22))) * smoothstep(.5, .8, r + .6 * (fbm(p * .008) - .5));
  float h2 = smoothstep(.62, .8, abs(sin((q.x * 1.6 - q.y) * .24))) * smoothstep(.72, .98, r + .6 * (fbm(p * .011 + 3.) - .5));
  col = mix(col, uB.rgb * .34, max(h1, h2) * .8);
  col *= .93 + .14 * fbm(p * vec2(.5, .12));
  o = vec4(col, 1);
}`;

export const STONE = {
  violet: { stone: "#6b35c4", lit: "#9b62f0", shade: "#35127a", hole: "#160636", sand: "#ffc42e", sand2: "#d9542a" },
  // one flat dark value, to stand behind an impact
  dim: { stone: "#2c1566", lit: "#40238a", shade: "#220e54", hole: "#180940", sand: "#2a1361", sand2: "#1e0c4c" },
  gold: { stone: "#f3a81e", lit: "#ffd84a", shade: "#b4431f", hole: "#3a0d3a", sand: "#7a3fd0", sand2: "#2c0d66" },
};
// a ruined ring of arches on a shallow curve, three tiers high on the left, broken down to one on the right; y is the ground line
export function arena(P, o = {}) {
  const { y = 640, tone = "violet" } = o, S = STONE[tone];
  const N = 13, X = (i) => -80 + (i / N) * 1440, sag = (x) => 46 * ((x - 640) / 640) ** 2;
  const H = [[-100, 330], [300, 330], [318, 270], [350, 286], [372, 196], [520, 206], [560, 130], [760, 112], [800, 190], [850, 170], [880, 238], [1010, 232], [1020, 330], [1060, 318], [1085, 380], [1380, 360]];
  const top = (x) => { let i = 1; while (i < H.length - 1 && H[i][0] < x) i++; const [a, b] = [H[i - 1], H[i]]; return y - (a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])))) - sag(x) * 0.4; };
  const wall = H.map(([x, v], i) => [x, y - v - sag(x) * 0.4 + 8 * hash(i), 1]);
  wall.push([1380, 900, 1], [-100, 900, 1]);
  P.fill(wall, { col: S.stone, col2: S.shade, grad: [640, y - 150, 640, y + 40], hard: 0.7, jag: 40, ink: INK, inkW: 5, rim: S.lit, rimW: 14, rimDir: [-0.3, -0.95], tex: 0.6 });
  for (let row = 0; row < 3; row++) {
    const base = y - 14 - row * 108, h = 82 - row * 6;
    for (let i = 0; i < N; i++) {
      const x = X(i) + 55, b = base - sag(x), w = 32;
      if (b - h - 10 < top(x - w) || b - h - 10 < top(x + w)) continue;
      const arch = [[x - w, b, 1], [x - w, b - h * 0.6], [x - w * 0.7, b - h * 0.9], [x, b - h], [x + w * 0.7, b - h * 0.9], [x + w, b - h * 0.6], [x + w, b, 1]];
      P.fill(arch, { col: S.hole, ink: INK, inkW: 3.4 });
      P.fill([[x - w, b], [x - w, b - h], [x - w * 0.2, b - h], [x - w * 0.45, b - h * 0.5], [x - w * 0.45, b]], { clip: arch, col: S.shade });
      P.line([[x - w - 8, b - h * 0.62], [x - w * 0.75, b - h * 0.99], [x, b - h - 10], [x + w * 0.75, b - h * 0.99], [x + w + 8, b - h * 0.62]], [3, 6, 3], S.lit);
      // the pier's own shadow, hatched
      for (let k = 0; k < 5; k++) P.line([[x + w + 8, b - 8 - k * 13], [x + w + 30, b - 26 - k * 13]], [3.4, 0], S.shade);
    }
    const course = Array.from({ length: 33 }, (_, i) => { const x = -90 + i * 46; return [x, base - 96 - sag(x)]; }).filter(([x, v]) => v > top(x) + 8);
    for (let i = 1; i < course.length; i++) if (course[i][0] - course[i - 1][0] < 60) { P.line([course[i - 1], course[i]], [10, 10], INK); P.line([course[i - 1], course[i]].map(([x, v]) => [x, v - 3]), [4, 4], S.lit); }
  }
  for (let i = 0; i < 70; i++) { const x = 1340 * hash(i + 2), v = top(x) + 24 + hash(i + 40) * 300; P.line([[x, v], [x + 14 + 26 * hash(i), v + 16 + 30 * hash(i + 9)]], [3.4, 0], INK, { clip: wall, a1: 0.7 }); }
  // the sand, and what has fallen on it
  const sand = [[-100, y + 4, 1], [640, y - 16], [1380, y + 4, 1], [1380, 900, 1], [-100, 900, 1]];
  P.fill(sand, { col: S.sand, col2: S.sand2, grad: [640, y - 10, 640, y + 160], hard: 0.55, jag: 60, ink: INK, inkW: 4, tex: 0.7 });
  for (let i = 0; i < 40; i++) { const x = 1340 * hash(i + 70), v = y + 14 + 90 * hash(i + 90); P.line([[x, v], [x + 40 + 90 * hash(i), v + 2]], [0, 4, 0], S.shade, { clip: sand }); }
  for (const [x, v, r] of [[90, y + 40, 62], [170, y + 58, 30], [1150, y + 30, 48], [1235, y + 62, 70], [960, y + 12, 22]]) {
    const q = [[x - r, v, 1], [x - r * 0.7, v - r * 0.75, 1], [x + r * 0.2, v - r, 1], [x + r, v - r * 0.3, 1], [x + r * 0.8, v + r * 0.12, 1]];
    P.fill(q.map(([a, b]) => [a + r * 0.9, b * 0.25 + v * 0.75, 1]), { col: S.shade, a1: 0.7 });
    P.fill(q, { col: S.stone, ink: INK, inkW: 4, shade: S.shade, shadeW: r * 0.4, light: [-0.6, -0.8], rim: S.lit, rimW: 8, tex: 0.5 });
  }
}

// ---- the Nought Colossus: 1280 x 720 sheet, its mask centred on (640, 230). rise 0..1 lifts it into frame
const ring = (r, cx = 640, cy = 220, n = 40) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 6.2832), cy + r * 1.04 * Math.sin((i / n) * 6.2832)]);
const METAL = { col: GOLD.lit, col2: GOLD.base, hard: 0.9, jag: 10, ink: INK, inkW: 5, shade: "#a01a62", shadeW: 28, light: [-0.3, -0.95], rim: [2.1, 2, 1.5], rimW: 6, tex: 0.3 };
const metal = (P, q, g, o) => P.fill(q, { ...METAL, grad: g, ...o });
export function colossus(P, o = {}) {
  const { t = 0, rise = 1, glow = 1, beam = true, slam = 1, open = 0.82, tilt = 0, planted } = o, down = (1 - rise) * 760, br = 6 * Math.sin(t * 1.3), arms = reach(o, down + br);
  const c0 = Math.cos(tilt), s0 = Math.sin(tilt);
  P.with((x, y) => [640 + (x - 640) * c0 - (y - 640) * s0, 640 + (x - 640) * s0 + (y - 640) * c0 + down + br], () => {
    // the zero: a halo of light, the band, its ticks
    P.fill(ring(430), { col: [0.55, 0.2, 0.8], add: 1, soft: 150, a1: 0.5 * glow, wob: 0 });
    metal(P, ring(352), [640, -140, 640, 570], { cut: ring(284) });
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * 6.2832 + t * 0.12, c = Math.cos(a), s = Math.sin(a);
      const q = [[298, -0.045], [338, -0.04], [338, 0.04], [298, 0.045]].map(([r, d]) => [640 + r * Math.cos(a + d), 220 + r * 1.04 * Math.sin(a + d), 1]);
      P.fill(q, { col: i % 3 ? "#8a3cff" : "#f2167f", ink: INK, inkW: 2.4, wob: 0.2 });
      if (i % 3 === 0) metal(P, [[640 + 356 * c - 18 * s, 220 + 370 * s + 18 * c, 1], [640 + 430 * c - 9 * s, 220 + 447 * s + 9 * c, 1], [640 + 430 * c + 9 * s, 220 + 447 * s - 9 * c, 1], [640 + 356 * c + 18 * s, 220 + 370 * s - 18 * c, 1]], [640, 0, 640, 500], { inkW: 3, shadeW: 10 });
    }
    // the beam of the balance and its pans
    if (beam) {
    metal(P, [[92, 448, 1], [640, 466], [1188, 448, 1], [1188, 480, 1], [640, 510], [92, 480, 1]], [640, 448, 640, 510], {});
    for (const s of [-1, 1]) {
      const x = 640 + s * 516, sw = 10 * Math.sin(t * 1.5 + s), y = 640 + s * 12;
      for (const d of [-86, 0, 86]) { P.line([[x, 480], [x + d + sw, y]], [9, 9], INK); P.line([[x, 480], [x + d + sw, y]], [4, 4], GOLD.lit); }
      metal(P, [[x - 104 + sw, y, 1], [x + 104 + sw, y, 1], [x + 66 + sw, y + 52, 1], [x - 66 + sw, y + 52, 1]], [x, y, x, y + 52], {});
      metal(P, ring(26, x, 464, 16), [x, 440, x, 490], {});
    }
    }
    // shoulders: square and level, then the body falling away
    const body = [[640, 392], [500, 398], [304, 420, 1], [272, 480, 1], [276, 590, 1], [390, 556], [456, 620], [520, 760], [640, 900], [760, 760], [824, 620], [890, 556], [1004, 590, 1], [1008, 480, 1], [976, 420, 1], [780, 398]];
    metal(P, body, [640, 400, 640, 820], {});
    for (const m of [(p) => p, flip]) {
      // magenta mantle down each shoulder, lined chartreuse
      const drape = m([[330, 430, 1], [470, 420, 1], [486, 560], [520, 760], [440, 900, 1], [380, 700], [300, 640, 1]]);
      P.fill(drape, { col: "#f2167f", col2: "#560448", grad: [400, 430, 440, 800], hard: 0.6, jag: 30, ink: INK, inkW: 5, rim: GOLD.lit, rimW: 6, rimDir: [-0.8, -0.5], tex: 0.3 });
      P.fill(m([[470, 420], [486, 560], [520, 760], [440, 900], [478, 720], [450, 560]]), { clip: drape, col: "#c4f21c" });
      for (const q of [[[360, 450], [390, 560], [380, 660]], [[420, 440], [446, 580], [430, 800]]]) P.line(m(q), [0, 12, 0], "#560448", { clip: drape });
      for (let i = 0; i < 9; i++) P.line(m([[500 + i * 9, 450 + i * 29], [548 + i * 8, 430 + i * 33]]), [5, 0], "#a01a62", { clip: m(body) });
    }
    // hunched shoulder mass, high beside the mask
    for (const m of [(p) => p, flip]) {
      const hump = m([[560, 330, 1], [470, 190], [340, 150], [220, 210], [180, 340], [230, 470, 1], [420, 520], [580, 430, 1]]);
      metal(P, hump, [380, 210, 380, 520], { inkW: 7, shadeW: 40 });
      P.line(m([[540, 340], [430, 220], [300, 190], [214, 290]]), [0, 24, 0], "#f2167f", { clip: hump });
      for (let i = 0; i < 6; i++) P.line(m([[250 + i * 34, 390 + i * 12], [296 + i * 34, 360 + i * 16]]), [6, 0], "#a01a62", { clip: hump });
    }
    for (const h of arms) { upper(P, h, planted ? 1 : slam); if (planted ? slam < 0.7 : rise < 0.92) grip(P, h, planted ? 1 : slam); }
    // the neck and the mask, split by the line
    metal(P, [[566, 340], [714, 340], [736, 430, 1], [640, 456], [544, 430, 1]], [640, 340, 640, 450], { shadeW: 16 });
    const mask = [[552, 80], [640, 72], [728, 80], [792, 132], [820, 212], [828, 296], [806, 368], [746, 420], [640, 444], [534, 420], [474, 368], [452, 296], [460, 212], [488, 132]];
    metal(P, mask, [520, 90, 700, 420], { inkW: 6, shadeW: 50 });
    P.fill([[640, 60], [800, 90], [800, 330], [640, 460]], { clip: mask, col: "#c23a6a", a1: 0.6 });
    // the level crown, indigo, as the wearer's own
    const crown = [[544, 96, 1], [528, 20], [484, -72, 1], [800, -98, 1], [752, 20], [736, 96, 1], [700, 80], [640, 112, 1], [580, 80]];
    P.fill(crown, { col: "#3d2bc4", col2: "#110a42", grad: [590, 0, 700, 30], hard: 0.95, jag: 26, ink: INK, inkW: 6, rim: GOLD.lit, rimW: 8, rimDir: [0.9, -0.4], tex: 0.4 });
    P.fill([[484, -72, 1], [524, -112, 1], [772, -134, 1], [800, -98, 1]], { col: "#6f5cff", ink: INK, inkW: 5, rim: GOLD.lit, rimW: 5, rimDir: [0, -1] });
    for (let i = 0; i < 9; i++) { const bx = 556 + i * 21; P.line([[bx, 86], [640 + (bx - 640) * 1.6, -40 + 40 * hash(i)]], [12, 0], "#110a42", { clip: crown }); P.line([[bx - 9, 60], [640 + (bx - 649) * 1.7, -76]], [0, 5, 0], "#6f5cff", { clip: crown }); }
    metal(P, [[494, 60, 1], [786, 60, 1], [782, 92, 1], [640, 112], [498, 92, 1]], [640, 60, 640, 112], { shadeW: 8 });
    // the pup's own face, giant: great round eyes, level brows, two full whisker pads and the button nose between them
    for (const s of [-1, 1]) eye(P, 640 + s * 90, 228, 56, 50, { open, tilt: 16, side: -s, glow: 1.5 * glow, clip: mask });
    for (const m of [(p) => p, flip]) {
      P.fill(m([[492, 150, 1], [560, 140], [628, 176, 1], [620, 194, 1], [558, 166], [498, 172, 1]]), { col: "#3d2bc4", col2: "#110a42", grad: [520, 140, 620, 190], ink: INK, inkW: 5 });
      P.line(m([[488, 270], [492, 334], [536, 390]]), [0, 9, 0], "#a01a62", { clip: mask });
      const pad = m([[640, 310], [606, 292], [556, 300], [532, 338], [548, 382], [598, 394], [640, 374, 1]]);
      metal(P, pad, [540, 300, 620, 392], { col: "#fff0c8", col2: "#f0b12a", shadeW: 14 });
      for (let i = 0; i < 6; i++) P.fill(m(ring(5, 564 + (i % 3) * 21, 336 + (i > 2 ? 22 : 0) + (i % 3) * 3, 8)), { col: INK });
      for (let i = 0; i < 3; i++) { const q = m([[584, 340 + i * 14], [470, 332 + i * 30], [376 - i * 8, 350 + i * 52]]); P.line(q, [9, 7, 0], INK); P.line(q, [4.5, 3.4, 0], "#fff6d8"); }
    }
    metal(P, [[602, 278], [640, 268], [678, 278], [670, 302], [640, 320, 1], [610, 302]], [620, 270, 660, 318], { col: "#3d2bc4", col2: "#110a42", shadeW: 8 });
    P.line([[620, 282], [640, 278], [660, 283]], [0, 6, 0], GOLD.lit);
    P.line([[640, 320], [640, 376]], [6, 6], INK);
    P.line([[592, 388], [616, 404], [640, 378], [664, 404], [688, 388]], [3, 10, 6, 10, 3], INK);
    P.line([[640, 100], [640, 444]], [46, 46], [0.7, 0.6, 0.3], { add: 1, soft: 26, a1: 0.5 * glow, wob: 0 });
    P.line([[640, 100], [640, 178], [640, 442]], [3, 12, 3], [2.6, 2.4, 1.8], { wob: 0 });
    metal(P, [[640, 118, 1], [668, 144], [640, 190, 1], [612, 144]], [620, 122, 660, 180], { shadeW: 10 });
  });
}

// an arm in the colossus's own space: [side, wrist x, wrist y], the wrist just above whatever edge it grips
const joints = ([side, x, y], slam) => {
  const Y = y - 260 * (1 - slam), s = [640 + side * 350, 290], e = [mix(s[0], x, 0.5) + side * 150, Math.min(mix(s[1], Y, 0.5) - 110, Y - 70)];
  return { side, x, Y, s, e };
};
// planted: the hands hold their place on the wall while the body heaves up under them; slam 0..1 swings them up and over onto it
const reach = ({ arms = [], planted, slam = 1 }, off) => (!planted ? arms : slam <= 0 ? [] : arms.map(([s, x, y]) => [s, x, y - off - 230 * Math.sin(Math.PI * slam) + 240 * (1 - slam)]));
// the upper arm stays behind the wall; the forearm comes over it
function upper(P, h, slam) {
  const { s, e } = joints(h, slam), limb = tube([[s[0], s[1], 100], [mix(s[0], e[0], 0.55), mix(s[1], e[1], 0.55) - 20, 76], [e[0], e[1], 62]]);
  metal(P, limb, [s[0], s[1], e[0], e[1]], { inkW: 9 });
  P.line([[s[0], s[1] - 34], [mix(s[0], e[0], 0.5), mix(s[1], e[1], 0.5) - 44], [e[0], e[1] - 20]], [0, 28, 0], "#f2167f", { clip: limb });
}
function fore(P, h, slam) {
  const { side, x, Y, e } = joints(h, slam), limb = tube([[e[0], e[1], 62], [mix(e[0], x, 0.55) + side * 16, mix(e[1], Y, 0.55), 54], [x, Y, 44]]);
  metal(P, limb, [e[0], e[1], x, Y], { inkW: 9 });
  P.line([[e[0], e[1] - 14], [mix(e[0], x, 0.55) + side * 24, mix(e[1], Y, 0.55) - 24], [x + side * 8, Y - 20]], [0, 24, 0], "#f2167f", { clip: limb });
  metal(P, ring(50, e[0], e[1], 16), [e[0] - 40, e[1] - 40, e[0] + 40, e[1] + 40], { shadeW: 16 });
}
function grip(P, h, slam) {
  const { side, x, Y } = joints(h, slam);
  fore(P, h, slam);
  P.fill(ring(80, x + 20, Y + 190, 16), { col: "#3a0d3a", a1: 0.6 * slam, soft: 30 });
  hand(P, "open", x, Y - 6, Math.PI - side * 0.14, 1.3, { mirror: side > 0, col: GOLD.lit, col2: GOLD.base, rim: "#fffbe0" });
}
// painted after the wall, so the fingers lie over its edge
export function colossusHands(P, o = {}) {
  const { rise = 1, slam = 1, t = 0, planted } = o, down = (1 - rise) * 760 + 6 * Math.sin(t * 1.3);
  if (planted ? slam >= 0.7 : rise >= 0.92) P.with((x, y) => [x, y + down], () => { for (const h of reach(o, down)) grip(P, h, planted ? 1 : slam); });
}
