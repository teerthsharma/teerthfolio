// The wall: penguin keepers with nothing where a face should be, the window standing behind them like a goal on the pitch.
// keeper(P, o) stands 1000 tall on (x, y); goal() and pitch() are shared with the kick; scene(F, t) is the wall's close-up.
import { outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { keep, oval } from "./hero-kit.js";
import { cowlick, tress } from "./striker-seal.js";
import { piece, ring } from "./striker-seal-kit.js";

const INK = "#07040f";
const sides = [1, -1];

export function keeper(P, { x, y, h, arms = 1, lean = 0, far = 0, t = 0, hands = true, shock = 0, sweat = 0, wind = 0 } = {}) {
  const s = h / 1000, c = Math.cos(lean), n = Math.sin(lean);
  const tone = (col) => { const v = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16) / 255); return v.map((k, i) => mix(k, [0.03, 0.09, 0.26][i], far)); };
  const rim = tone("#5cbcff"), line = { ink: INK, inkW: Math.max(1.2, 9 * s), wob: 1.5 };
  P.with((u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s, s], () => {
    for (const m of sides) P.fill([[m * 60, -30], [m * 130, -80], [m * 230, -40], [m * 250, 6, 1], [m * 50, 6, 1]], { ...line, col: tone("#d98a2a") });
    for (const m of hands ? sides : []) {
      const up = mix(1.3, -0.22 + 0.02 * Math.sin(t * 3 + m), arms), ex = 190 + 330 * Math.cos(up), ey = -590 + 330 * Math.sin(up);
      P.fill([[m * 150, -680], [m * 300, mix(-640, -690, arms)], [m * ex, ey - 56], [m * (ex + 20), ey + 40], [m * 320, -520], [m * 190, -470]], { ...line, col: tone("#232a52"), col2: tone("#0b0c20"), grad: [m * 300, -700, m * 320, -520], hard: 0.85, rim, rimW: 16 * s, rimDir: [-0.3, -0.95] });
      const g = (u, v, k = 0) => [m * (ex + u * Math.cos(up) - v * Math.sin(up)), ey + u * Math.sin(up) + v * Math.cos(up), k];
      const glove = [g(-30, -80), g(60, -108), g(96, -188), g(132, -184), g(136, -112), g(182, -204), g(222, -196), g(206, -108), g(262, -168), g(298, -146), g(256, -74), g(306, -86), g(322, -48), g(264, 4), g(230, 76), g(120, 104), g(20, 74), g(-30, 60)];
      P.fill(glove, { ...line, inkW: Math.max(1.4, 11 * s), col: tone("#eef0fa"), col2: tone("#8c93bd"), grad: [...g(60, -110).slice(0, 2), ...g(140, 110).slice(0, 2)], hard: 0.85, rim, rimW: 18 * s, rimDir: [-0.4, -0.9] });
      P.fill([g(60, -54), g(150, -96), g(230, -74), g(214, 20), g(140, 54), g(74, 30)], { ...line, inkW: 5 * s, col: tone("#ff9a2e"), col2: tone("#c8531a"), grad: [...g(90, -80).slice(0, 2), ...g(190, 40).slice(0, 2)], hard: 0.8 });
      P.line([g(-6, -86), g(14, 0), g(-6, 70)], [34 * s, 40 * s, 34 * s], tone("#ff9a2e"));
      for (const [a, b] of [[g(128, -112), g(96, -60)], [g(200, -108), g(180, -86)], [g(252, -76), g(228, -58)]]) P.line([a, b], [8 * s, 0], INK);
    }
    if (wind > 0) for (let i = 0; i < 16; i++) {
      const m = i % 2 ? 1 : -1, by = -900 + (i * 97) % 640, bx = m * (by < -720 ? 160 : 260), L = (90 + (i * 53) % 150) * wind, fl = 24 * Math.sin(t * 40 + i * 2);
      P.fill([[bx - m * 30, by - 26], [bx + m * L * 0.5, by - 30 + fl * 0.4], [bx + m * L, by - 50 + fl, 1], [bx + m * L * 0.5, by + 4], [bx - m * 30, by + 22]], { ...line, inkW: Math.max(1.2, 7 * s), col: tone("#2a3264"), col2: tone("#0a0b20"), grad: [bx, by, bx + m * L, by - 40], rim, rimW: 14 * s, rimDir: [0, -1] });
    }
    const body = [[0, -880], [130, -850], [196, -730], [224, -610], [300, -450], [308, -260], [252, -90], [110, -20], [-110, -20], [-252, -90], [-308, -260], [-300, -450], [-224, -610], [-196, -730], [-130, -850]];
    P.fill(body, { ...line, inkW: Math.max(1.4, 13 * s), col: tone("#2b3568"), col2: tone("#0a0b1f"), grad: [-200, -600, 200, -300], hard: 0.55, rim, rimW: 30 * s, rimDir: [-0.55, -0.8] });
    const belly = [[0, -610], [150, -560], [220, -360], [200, -160], [100, -60], [-100, -60], [-200, -160], [-220, -360], [-150, -560]];
    P.fill(belly, { col: tone("#cbdcf6"), col2: tone("#3a4c8c"), grad: [-60, -520, 120, -80], hard: 0.3, wob: 2 });
    for (let i = 0; i < 26; i++) { const a = -170 + 340 * ((i * 0.618) % 1), b = -520 + 420 * ((i * 0.377) % 1); P.line([[a - 10, b], [a, b + 16], [a + 10, b]], [0, 6 * s, 0], tone("#4a68a8"), { clip: belly, a1: 0.8 }); }
    P.fill([[-260, -640], [260, -640], [200, -520], [0, -556], [-200, -520]], { clip: belly, col: tone("#10123a"), a1: 0.45 });
    const skull = [[0, -1030], [122, -992], [174, -890], [156, -770], [80, -710], [0, -696], [-80, -710], [-156, -770], [-174, -890], [-122, -992]];
    P.fill(skull, { ...line, inkW: Math.max(1.4, 13 * s), col: tone("#2a3264"), col2: tone("#0a0b20"), grad: [-130, -1000, 60, -840], hard: 0.9, rim, rimW: 26 * s, rimDir: [-0.55, -0.8] });
    for (const m of sides) P.fill([[m * 112, -962], [m * 168, -890], [m * 156, -792], [m * 92, -722], [m * 40, -700], [m * 96, -760], [m * 132, -852]], { col: tone("#ffc04a"), col2: tone("#e0621c"), grad: [0, -940, 0, -740], hard: 0.6 });
    P.fill([[-62, -740], [62, -740], [92, -660], [150, -560], [-150, -560], [-92, -660]], { col: tone("#cbdcf6"), col2: tone("#3a4c8c"), grad: [-40, -720, 40, -560], hard: 0.4 });
    const mask = [[0, -888, 1], [56, -950], [112, -926], [130, -860], [106, -782], [56, -736], [0, -722], [-56, -736], [-106, -782], [-130, -860], [-112, -926], [-56, -950]];
    P.fill(mask, { col: tone("#eef6ff"), col2: tone("#6f86c4"), grad: [-40, -880, 90, -740], hard: 0.6, ink: INK, inkW: 7 * s, wob: 1 });
    P.fill([[-140, -1000], [140, -1000], [140, -880], [0, -912], [-140, -880]], { clip: mask, col: tone("#10123a"), a1: 0.35 });
    if (shock > 0) for (const m of sides) {
      const r = 27 * shock, ex = m * 56, ey = -838 + 2 * Math.sin(t * 40 + m);
      P.fill(oval(ex, ey, r, r * 1.12, 16), { col: "#ffffff", ink: INK, inkW: 8 * s, wob: 0 });
      P.fill(oval(ex - m * 4, ey + 2, r * 0.3, r * 0.34, 10), { col: INK, wob: 0 });
      P.line([[ex - m * 30, ey - 52], [ex + m * 8, ey - 44], [ex + m * 28, ey - 50]], [0, 9 * s * shock, 0], INK);
    }
    if (sweat > 0) for (const [bx, by, k] of [[176, -940, 1], [232, -850, 0.6], [-190, -900, 0.5]]) {
      const d = sweat * 90, q = 34 * k, X = bx + Math.sign(bx) * d * 0.5, Y = by + d * d * 0.012;
      P.fill([[X, Y - q * 2, 1], [X + q * 0.8, Y - q * 0.3], [X + q, Y + q * 0.4], [X, Y + q * 1.1], [X - q, Y + q * 0.4], [X - q * 0.8, Y - q * 0.3]], { col: "#d9f6ff", col2: "#3fb4ff", grad: [X, Y - q, X + q, Y + q], hard: 0.6, ink: INK, inkW: 6 * s, a1: smooth(0, 0.15, sweat), wob: 0 });
    }
  });
}

// the window as it stands on the pitch: a black goal with depth. q: its mouth, tl tr br bl; vp: where its sides run to
export const inQuad = (q, u, v) => [0, 1].map((i) => mix(mix(q[0][i], q[1][i], u), mix(q[3][i], q[2][i], u), v));
export function goal(P, q, { vp = [640, 380], deep = 0.14, a1 = 1 } = {}) {
  const b = q.map(([x, y]) => [mix(x, vp[0], deep), mix(y, vp[1], deep)]), hard = (p) => p.map(([x, y]) => [x, y, 1]);
  P.fill(hard([q[3], q[2], [q[2][0] + 90, q[2][1] + 90], [q[3][0] - 90, q[3][1] + 90]]), { col: "#1256e8", add: 1, a1: 0.3 * a1, soft: 40, wob: 0 });
  P.fill(hard(q), { col: "#01010a", wob: 0 });
  for (let i = 0; i <= 14; i++) P.line([inQuad(b, i / 14, 0), inQuad(b, i / 14, 1)], [2, 2], "#10255e", { a1: 0.8 * a1, wob: 0, clip: hard(q) });
  for (let i = 0; i <= 7; i++) P.line([inQuad(b, 0, i / 7), inQuad(b, 1, i / 7)], [2, 2], "#10255e", { a1: 0.8 * a1, wob: 0, clip: hard(q) });
  for (const [i, j] of [[0, 3], [1, 2], [0, 1]]) {
    P.fill(hard([q[i], q[j], b[j], b[i]]), { col: "#0c1c58", col2: "#030616", grad: [...q[i], ...b[j]], hard: 0.4, a1: 0.85 * a1, ink: "#2a86ff", inkW: 2.5, wob: 0 });
  }
  const front = [q[3], q[0], q[1], q[2]].map(([x, y]) => [x, y, 1]);
  P.line(front, front.map(() => 40), [0.03, 0.2, 0.8], { add: 1, soft: 30, a1, wob: 0 });
  P.line(front, front.map(() => 14), "#1e78ff", { a1, wob: 0 });
  P.line(front, front.map(() => 5), [1.3, 2.0, 2.4], { a1, wob: 0 });
}

// the pitch at night out to the horizon: the field's own hollows as contour lines in the turf, mown stripes, hills behind
const PITCH = glsl`
uniform sampler2D uTex;
float val(vec2 g) { return texture(uTex, (g + vec2(700, 600)) / vec2(2680, 1900)).r; }
void main() {
  vec2 p = sheet(); float hz = uA.x, y = p.y - hz;
  vec3 haze = vec3(.012, .055, .2), c;
  if (y < 0.) {
    c = mix(haze, vec3(.002, .003, .016), smoothstep(0., 330., -y));
    for (int i = 0; i < 2; i++) {
      float f = float(i), top = -(22. + 62. * f) - 90. * (fbm(vec2(p.x * (.005 - .0016 * f) + 7. * f, 3.)) - .35), d = y - top;
      if (d > 0.) c = mix(vec3(.006, .022, .085), vec3(.003, .008, .034), 1. - f) + vec3(.03, .2, .65) * exp(-d * .22);
    }
    vec2 r = p - vec2(130, hz - 300.); float a = atan(r.y, r.x);
    c += vec3(.05, .14, .36) * pow(noise(vec2(a * 17., uT * .5)), 3.) * exp(-length(r) / 620.);
  } else {
    float z = 150. / (y + 14.);
    vec2 g = vec2(640. + (p.x - 640.) * z * .62, 960. - z * 92.);
    float h = val(g) * 13., w = fwidth(h) + 1e-4, line = 1. - smoothstep(w * .5, w * 1.6, abs(fract(h) - .5));
    float mow = step(.5, fract(z * 1.25)), turf = noise(vec2(g.x * .09, z * 90.));
    c = mix(vec3(.004, .016, .056), vec3(.008, .03, .095), mow) * (.75 + .5 * turf);
    c += vec3(.04, .3, .95) * line * clamp(1.15 - z * .11, 0., 1.) * (.6 + .4 * smoothstep(-.4, .9, sin(h * 2.2 - uT * 7.)));
    c = mix(c, haze, smoothstep(2.5, 9., z));
    c += vec3(.02, .12, .5) * exp(-length((p - uB.xy) * vec2(1., 3.)) / uB.z);
  }
  o = vec4(c * uK, 1);
}`;
export function pitch(F, t, { hz = 430, glow = [640, 520], size = 330, k = 1 } = {}, cam) {
  if (!F.air.WJ_PITCH) F.shader("WJ_PITCH", PITCH);
  F.sky("WJ_PITCH", { t, tex: F.land, a: [hz, 0, 0], b: [glow[0], glow[1], size, 0], k, ...cam });
}

// the hard diagonal: everything on the shadow side of the line through uB.xy (normal uB.zw) falls to deep blue, neon stays lit
const SPLIT = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), uv = vec2(p.x / 1280., 1. - p.y / 720.); vec3 c = texture(uTex, uv).rgb;
  float d = dot(p - uB.xy, uB.zw), s = smoothstep(-1.5, 1.5, d);
  float neon = smoothstep(.85, 1.15, c.b) * smoothstep(.75, .4, c.r);
  vec2 q = mat2(.707, .707, -.707, .707) * p / 9.;
  float dot_ = 1. - smoothstep(-.1, .1, length(fract(q) - .5) - .46 * clamp(d / 420., 0., 1.));
  vec3 shade = c * vec3(.3, .42, .78) + vec3(.003, .01, .048);
  shade *= 1. - .4 * dot_;
  vec3 lit = c * vec3(1.06, 1.07, 1.1) + vec3(.0, .012, .03) * smoothstep(260., 0., -d);
  o = vec4(mix(lit, mix(shade, c, neon), s * uK), 1);
}`;
export function split(F, t, at, ang, k = 1) {
  if (!F.air.WJ_SPLIT) F.shader("WJ_SPLIT", SPLIT);
  keep(F);
  F.sky("WJ_SPLIT", { t, tex: F.kept, b: [at[0], at[1], Math.cos(ang), Math.sin(ang)], k });
}

// a keeper's arm thrown at the lens: arm() grows out of the front keeper, reach() is the huge glove at (x, y). m -1 mirrors it
const by = (t, m) => 6 * Math.sin(t * 2.4 + m);
function arm(P, x, y, m, t) {
  const w = [x + m * 90, y + 153 + by(t, m)], sh = [m > 0 ? 560 : 744, 540];
  P.fill([[w[0] - 6 * m, w[1] - 52], [(w[0] + sh[0]) / 2, (w[1] + sh[1]) / 2 - 58], [sh[0], sh[1] - 66], [sh[0] + 50 * m, sh[1] + 10], [sh[0], sh[1] + 80], [(w[0] + sh[0]) / 2 - 8 * m, (w[1] + sh[1]) / 2 + 42], [w[0] - 40 * m, w[1] + 20]], { col: "#2b3360", col2: "#0b0c20", grad: [x, y + 90, x + m * 60, y + 260], hard: 0.7, ink: INK, inkW: 8, rim: "#5cbcff", rimW: 14, rimDir: [0, -1] });
}
function reach(P, x, y, m, t, cut) {
  const k = 1.3, at = (q) => q.map(([u, v, c]) => [x + m * (u - 125) * k, y + (v - 230) * k + by(t, m), c ?? 0]);
  const g = [[190, 340], [120, 362], [50, 340], [14, 296], [46, 282], [78, 296], [4, 222], [24, 194], [60, 214], [96, 262], [46, 146], [72, 124], [104, 148], [140, 244], [116, 118], [146, 100], [170, 126], [180, 236], [188, 150], [216, 140], [230, 168], [222, 270], [214, 320]];
  P.fill(at(g), { col: "#f4f5fd", col2: "#8c93bd", grad: at([[60, 140], [190, 340]]).flatMap((p) => [p[0], p[1]]), hard: 0.6, tex: 0.1, ink: INK, inkW: 9, rim: "#5cbcff", rimW: 12, rimDir: [0, -1] });
  P.fill(at([[100, 264, 1], [146, 252], [198, 262, 1], [194, 312], [150, 344], [108, 318]]), { col: "#ff9a2e", col2: "#c8531a", grad: at([[110, 250], [180, 345]]).flatMap((p) => [p[0], p[1]]), hard: 0.7, ink: INK, inkW: 5 });
  for (const q of [[[24, 214], [58, 252], [88, 290]], [[68, 140], [94, 196], [120, 250]], [[134, 116], [146, 176], [158, 232]], [[208, 156], [204, 202], [196, 240]]]) P.line(at(q), [6, 13, 11], "#3a4a86");
  for (const q of [[[128, 260], [132, 300], [150, 336]], [[170, 258], [168, 298], [152, 336]]]) P.line(at(q), [3, 5, 0], "#7a2c0c");
  P.line(at([[132, 368], [182, 346], [222, 312]]), [34, 40, 34], INK); P.line(at([[132, 368], [182, 346], [222, 312]]), [22, 27, 22], "#ff9a2e");
  P.fill([[x + 90 + cut, y - 240, 1], [x + 300, y - 240, 1], [x + 300, y + 240, 1], [x - 130 + cut, y + 240, 1]], { clip: at(g), col: "#0a1650", a1: 0.66, wob: 0 });
}

// him from behind the shoulder, big in the low left corner: the navy spikes and cowlick, one eye burning at the keepers
function back(P, t, burn) {
  const rim = "#8fe4ff", ink = "#02030c";
  P.fill([[-200, 860, 1], [-150, 650], [-20, 588], [150, 580], [340, 612], [462, 690], [530, 860, 1]], { col: "#222a50", col2: "#05070f", grad: [160, 590, 300, 790], hard: 0.5, ink, inkW: 9, rim, rimW: 20, rimDir: [0.6, -0.8] });
  P.line([[-60, 668], [40, 632], [150, 624], [304, 652], [436, 724]], [10, 22, 24, 22, 10], "#1565f0");
  P.line([[-40, 696], [50, 662], [160, 654], [296, 682], [414, 746]], [3, 7, 8, 7, 3], "#bfe8ff");
  // the head of shot 5 in profile: a broad blunt muzzle under a straight bridge
  const skull = [[70, 660, 1], [46, 500], [90, 366], [200, 300], [312, 312], [400, 372], [436, 440], [446, 470], [496, 476], [538, 490], [558, 520], [556, 568], [532, 602], [482, 630], [414, 650], [338, 660], [306, 680, 1]];
  P.fill(skull, { col: "#b4b2bc", col2: "#31344e", grad: [470, 430, 190, 600], hard: 0.45, tex: 0.35, jag: 7, ink, inkW: 8, rim, rimW: 19, rimDir: [0.9, -0.45] });
  P.fill([[70, 660], [46, 500], [90, 366], [200, 300], [232, 420], [214, 540], [260, 650]], { clip: skull, col: "#0b1030", a1: 0.55, wob: 0 });
  P.fill([[34, 690, 1], [44, 586, 1], [120, 628], [230, 650], [336, 618], [402, 580, 1], [378, 680], [300, 732], [150, 740]], { col: "#2a3052", col2: "#080a16", grad: [200, 620, 210, 720], hard: 0.6, ink, inkW: 7 });
  P.line([[44, 588], [120, 629], [230, 651], [336, 619], [401, 581]], [4, 14, 16, 14, 4], "#1f8cff"); P.line([[46, 586], [122, 625], [230, 646], [336, 614], [399, 579]], [1, 4, 5, 4, 1], "#e0f6ff");
  // over the collar: cream chin, full whisker pad, the big nose pad on its upper front corner, the mouth turned down
  P.fill([[354, 592], [446, 604], [536, 578], [542, 606], [508, 640], [458, 662], [392, 660], [346, 630]], { col: "#f2e8dc", col2: "#8b86a0", grad: [520, 590, 370, 650], hard: 0.55, ink, inkW: 5 });
  P.fill([[378, 524], [426, 494], [500, 502], [552, 528], [560, 566], [532, 598], [476, 610], [418, 604], [384, 570]], { col: "#f6ece2", col2: "#8f8aa6", grad: [544, 522, 404, 600], hard: 0.55, ink, inkW: 5 });
  P.fill([[498, 482], [538, 476], [564, 494], [560, 518], [536, 534], [508, 524], [496, 504]], { col: "#2e3044", col2: "#07080f", grad: [536, 482, 526, 530], hard: 0.6, ink, inkW: 5 });
  P.fill(oval(537, 491, 11, 5, 10), { col: [1.5, 1.8, 2.2], wob: 0 });
  P.line([[536, 533], [541, 562], [516, 580], [478, 584], [448, 606]], [4, 7, 7, 6, 0], ink);
  for (const [x, y] of [[454, 540], [480, 532], [508, 542], [464, 562], [492, 560], [518, 566]]) P.fill(oval(x, y, 4.2, 4.2, 6), { col: ink });
  for (const [x, y, len, drop] of [[508, 544, 128, 10], [496, 564, 140, 38], [474, 574, 110, 68]]) P.line([[x, y], [x + len * 0.6, y - 5 + drop * 0.4], [x + len, y + drop + 3 * Math.sin(t * 3 + len)]], [5, 2.8, 0], "#eaf4ff", { a1: 0.95 });
  const lid = [[298, 456, 1], [332, 428], [388, 426], [424, 458, 1], [392, 482], [334, 480]];
  P.fill(oval(362, 454, 100, 68), { col: [0.02, 0.22, 0.75], add: 1, a1: 0.8 * burn, soft: 46, wob: 0 });
  P.fill(lid, { col: "#f4fbff", col2: "#9fb8e0", grad: [360, 470, 360, 434], ink, inkW: 4, wob: 0 });
  P.fill(oval(380, 454, 27, 29, 18), { col: "#3fe0ff", col2: "#0a2f96", grad: [380, 474, 380, 440], hard: 0.35, clip: lid, ink: "#071048", inkW: 5, wob: 0 });
  P.fill(oval(383, 454, 9 - 4 * burn, 19, 12), { col: "#02030c", clip: lid, wob: 0 });
  P.fill(oval(370, 443, 7, 7, 8), { col: [1.8, 1.9, 2], clip: lid, a1: 1 - 0.5 * burn, wob: 0 });
  P.line([[290, 452], [328, 420], [388, 420], [434, 458]], [2, 21, 22, 6], ink);
  P.line([[334, 482], [368, 490], [398, 482]], [0, 5, 0], ink);
  P.line([[286, 408], [336, 392], [396, 412], [444, 440]], [0, 24, 20, 3], "#111a48");
  [[[262, 310], [366, 280], [424, 396], 40, 1], [[240, 298], [300, 290], [318, 396], 42, 1], [[222, 298], [110, 230], [-26, 296], 72, -1], [[196, 320], [60, 300], [-42, 440], 72, -1], [[190, 346], [70, 390], [-6, 556], 62, -1], [[226, 356], [160, 430], [120, 590], 50, -1], [[244, 320], [150, 206], [30, 186], 58, -1], [[262, 306], [224, 208], [118, 162], 48, -1]]
    .forEach(([r, c, e, w, side], i) => tress(P, r, c, e, w, { s: side, z: 8 + i, t, i: i + 30, rim: "#8fe0ff" }));
  P.with((x, y) => [256 + (x - 652) * 1.3, 304 + (y - 70) * 1.3, 1.3], () => cowlick(P, { t, rim: "#c8f0ff" }));
  if (burn > 0.02) {
    const f = (j) => 9 * Math.sin(t * 13 + j * 2.1);
    for (const [q, w] of [[[[306, 452], [246, 420 + f(1)], [180, 428 + f(2)], [118, 372 + f(3)], [20, 384 + f(4)]], 30], [[[308, 460], [240, 474 + f(5)], [166, 512 + f(6)], [86, 500 + f(7)]], 17]]) {
      const e = q.map(([x, y]) => [306 + (x - 306) * burn, 454 + (y - 454) * burn]), W = e.map((_, i) => (i === 0 ? 0 : w * (1 - (i - 1) / (e.length - 1))));
      P.line(e, W.map((v) => v * 2.6), [0.02, 0.2, 0.8], { add: 1, soft: 18, wob: 0 });
      P.line(e, W, "#1f8cff", { wob: 5 }); P.line(e, W.map((v) => v * 0.4), [1.2, 2.0, 2.4], { wob: 2 });
    }
  }
}

const MOUTH = [[150, 54], [1150, 108], [1122, 548], [182, 570]];
// the shape he knows, drawing itself in the black he cannot see into
function known(P, a) {
  for (const [i, d] of [[0, 0], [1, 0.08], [5, 0.16], [6, 0.2], [2, 0.12], [3, 0.18], [4, 0.24]]) {
    const u = outCubic(ramp(d, d + 0.3, a));
    if (u <= 0) continue;
    for (const [k, w, al] of [[1, 5, 1], [0.6, 3, 0.7], [0.26, 2.5, 0.5]]) {
      const q = ring(i, k).map(([x, y]) => inQuad(MOUTH, (x - 40) / 1220, (y - 80) / 540)), line = [...q, q[0]].slice(0, Math.max(2, Math.ceil(u * (q.length + 1))));
      P.line(line, line.map(() => w * 3), [0.02, 0.2, 0.7], { add: 1, soft: 9, a1: al * 0.8, wob: 0 });
      P.line(line, line.map(() => w), "#8fe6ff", { a1: al * (0.8 + 0.2 * Math.sin(a * 30 + i)), wob: 0 });
    }
  }
}

export function scene(F, t) {
  const slam = outBack(ramp(0, 0.24, t)), hit = outBack(ramp(1.1, 1.31, t)), thrust = 0.6 * outBack(ramp(0.04, 0.3, t)) - 0.6 + hit;
  const push = t / 1.75, close = outBack(ramp(0.6, 0.74, t));
  const zoom = (mix(0.9, 1.02, slam) + 0.07 * hit) * (1 + 0.06 * push), cam = { x: 640 + 14 * push, y: 360 - 8 * hit - 26 * push, zoom, roll: mix(0.11, 0.045, slam) };
  pitch(F, t, { hz: 440, glow: [650, 548], size: 420 }, cam);
  F.cels((P) => { goal(P, MOUTH, { vp: [640, 420] }); known(P, t - 0.63); }, cam);
  F.cels((P) => {
    for (let i = 0; i < 9; i++) keeper(P, { x: 40 + 150 * i, y: 578 + (i % 2) * 14 + 24 * close, h: 318 * (1 + 0.1 * close), lean: -(i - 4) * 0.03 * close, far: 0.6, t: t + i, arms: 1 });
    P.fill(oval(640, 584, 900, 40), { col: "#1256e8", add: 1, a1: 0.3, soft: 50, wob: 0 });
  }, cam);
  F.cels((P) => { [196, 424, 880, 1110].forEach((x, i) => keeper(P, { x, y: 764 + (i % 2 ? 20 : 0) + 44 * close, h: 494 * (1 + 0.1 * close), lean: (x - 652) * (0.00016 - 0.00034 * close), far: i % 2 ? 0.2 : 0.3, t: t + x, arms: i % 2 ? 0.6 : 0.24 })); }, cam);
  const lx = 232 - 30 * thrust + 70 * close, rx = 1134 + 30 * thrust - 70 * close, k = 1 + 0.2 * thrust, big = (x, y) => (px, py) => [x + (px - x) * k, y + (py - y) * k, k];
  F.cels((P) => { arm(P, lx, 178, 1, t); arm(P, rx, 262, -1, t); }, cam);
  F.cels((P) => { keeper(P, { x: 658, y: 876, h: 704, t, hands: false, lean: 0.02 * Math.sin(t * 2), shock: outBack(ramp(1.15, 1.31, t)), sweat: ramp(1.2, 1.75, t) }); }, cam);
  split(F, t, [mix(1420, 846, outCubic(ramp(0, 0.34, t))) - 70 * hit + 14 * t, 300], 0.6);
  F.cels((P) => { P.with(big(lx, 178), () => reach(P, lx, 178, 1, t, 60)); P.with(big(rx, 262), () => reach(P, rx, 262, -1, t, -40 - 60 * hit)); }, cam);
  const rise = smooth(0.35, 0.7, t), burn = smooth(0.47, 0.65, t);
  F.cels((P) => P.with((x, y) => [x * 0.9 - 14 + 14 * rise, y * 0.9 + 52 - 22 * rise, 0.9], () => back(P, t, burn)), { x: 640, y: 360, zoom: 1.0 + 0.016 * t + 0.03 * hit, roll: 0.012 });
  F.cels((P) => {
    for (const [x, y, s, r, v] of [[448, 120, 22, 0.5, 14], [556, 84, 13, -0.3, -9], [866, 116, 27, -0.45, -18], [990, 330, 18, 0.7, 11], [74, 300, 30, 0.3, 22], [1222, 92, 26, -0.6, -12]]) piece(P, x + v * t, y - 12 * t + 6 * Math.sin(t * 2 + x), s * (1 + 0.25 * hit), r + 0.4 * t, { a1: 0.92, lit: 0.9 });
    for (let i = 0; i < 46; i++) { const u = (i * 0.618 + t * (0.12 + 0.2 * ((i * 0.37) % 1))) % 1, x = (i * 293) % 1280 + 30 * Math.sin(t * 1.4 + i), y = 640 - 600 * u, r = 1 + 3 * ((i * 0.71) % 1) ** 3; P.fill([[x - r, y], [x, y - r * 2], [x + r, y], [x, y + r * 2]], { col: [0.4, 1.2, 2.2], a1: 0.8, wob: 0 }); }
  });
  // the low right falls to navy, so that a line of white text reads over belly and glove
  F.cels((P) => P.fill([[470, 800], [494, 548], [640, 530], [1360, 522], [1360, 800]], { col: "#040a26", a1: 0.9, soft: 22, wob: 0 }));
  if (t > 0.47 && t < 0.77) F.cels((P) => { const a = (t - 0.47) / 0.3, w = 1 - a; P.line([[380 - 240 * a, 454], [380, 454], [380 + 340 * a, 454]], [0, 10 * w, 0], [1.2, 1.9, 2.4], { add: 1, soft: 6, wob: 0 }); });
}
