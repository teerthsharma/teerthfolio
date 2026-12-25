// Seal Goku's hands and feet: the wristband, the sash, the boots ploughing back, the knee, the fist on the stone, the charge at his hip and
// the two-palm blast. The body, the suit's colours and the drawn fist are in instinct-seal-2.js. Every shot is (F, t) => look.
import { clamp, hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { LOOK, broad, dust, night } from "./instinct-face-2.js";
import { INK, head } from "./instinct-seal.js";
import { BLUE, FUR, GI, ball, chest, finger, gather as charge, knuckles, neck, shoulders, tube } from "./instinct-seal-2.js";
import { dustPuff, floorAir, load as loadFloor, motes, nearRocks, onFloor, oval } from "./still-flame-hands-close.js";
import { facet, zig } from "./still-flame-set.js";

const EDGE = "#cfe8ff", GOLD = "#e0ae3c", WHITE = [1.7, 1.9, 2.3];
const STONE = { dark: "#100b1e", base: "#2e2550", lit: "#5a4a86", hi: "#b4a4ec" };

// the mouth of the beam coming at the lens. uB: x, y, radius
const BEAM = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x), R = uB.z, T = floor(uT * 24.) / 24.;
  vec2 u = vec2(cos(a), sin(a));
  float tear = noise(u * 4. + T * 13.) - .5, lick = noise(u * 13. - T * 29. + vec2(r * .004)) - .5, spike = pow(noise(u * 9. + floor(uT * 12.) * 3.7), 4.);
  float e = r / R + .3 * tear + .18 * lick - .5 * spike;
  vec3 col = vec3(0); float al = 0.;
  if (e < 1.5 && noise(u * 26. + vec2(r * .006 - uT * 22.)) > .62) { col = vec3(.4, .7, 1.5); al = 1.; }
  if (e < 1.22) { col = vec3(.03, .07, .42); al = 1.; }
  if (e < 1.06) { col = vec3(.08, .26, 1.05); al = 1.; }
  if (e < .88) col = vec3(.24, .55, 1.4);
  if (e < .7) col = mix(vec3(.85, 1.1, 1.6), vec3(.45, .78, 1.5), step(.56, noise(u * 18. + vec2(r * .01 - uT * 30.))));
  if (e < .48) col = vec3(1.6, 1.75, 2.);
  o = vec4(col * al, al);
}`;
export function load(F) {
  loadFloor(F);
  F.shader("UIH_BEAM", BEAM);
}

// ---- cloth and boots -------------------------------------------------------------------------------------------------------------------
// a piece of the suit in two hard tones: shade is a list of shapes, folds a list of [line, width]
function cloth(P, q, { pal = GI, shade = [], lit = [], folds = [], rim = EDGE, rimDir = [-0.8, -0.5], w = 6 } = {}) {
  P.fill(q, { col: pal.base, ink: INK, inkW: w, inkV: 0.7, tex: 0.3, rim, rimW: 9, rimDir });
  const C = { clip: q };
  for (const s of lit) P.fill(s, { ...C, col: pal.lit });
  for (const s of shade) P.fill(s, { ...C, col: pal.dark });
  for (const [f, k] of folds) { P.line(f.map(([x, y]) => [x + k * 0.6, y + k * 0.9]), [0, k * 1.7, 0], pal.deep ?? pal.dark, { ...C, a1: 0.9 }); P.line(f, [0, k, k * 0.6, 0], INK, C); }
}
const speed = (P, x, y, r0, n, seed, col = "#dfeaff", w = 9) => {
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.3 * hash(i + seed), r = r0 * (0.9 + 0.5 * hash(i + seed + 3)), c = Math.cos(a), s = Math.sin(a); P.line([[x + c * r, y + s * r], [x + c * (r + 900), y + s * (r + 900)]], [0, w * (0.4 + 1.6 * hash(i + seed + 9))], col, { wob: 0 }); }
};
// a drawing's own sheet put at (x, y), turned and scaled about its point (cx, cy); m = -1 mirrors it left to right
const set = (cx, cy, x, y, a, s, m = 1) => (px, py) => { const u = (px - cx) * s * m, v = (py - cy) * s; return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a), s]; };
const furFist = (P) => knuckles(P, { skin: FUR, cuff: FUR.dark, edge: EDGE, air: false });
// the blue band drawn over the fist's own forearm
function wristband(P, x0 = 986, x1 = 1150) {
  const top = (x) => 188 - (x - 960) * 0.27, low = (x) => 336 + (x - 960) * 0.3;
  const q = [[x0, top(x0) - 8, 1], [(x0 + x1) / 2, top((x0 + x1) / 2) - 13], [x1, top(x1) - 8, 1], [x1 + 24, 262], [x1, low(x1) + 8, 1], [(x0 + x1) / 2, low((x0 + x1) / 2) + 13], [x0, low(x0) + 8, 1], [x0 + 22, 262]];
  cloth(P, q, { pal: BLUE, w: 6.5, rimDir: [0.2, 1], lit: [[[x0, 120], [x1 + 30, 90], [x1 + 30, top(x1) + 34], [x0, top(x0) + 30]]], shade: [[[x0, 286], [x1 + 40, 296], [x1 + 40, 460], [x0, 460]]] });
  for (const k of [0.2, 0.5, 0.8]) { const x = mix(x0, x1, k); P.line([[x, top(x)], [x + 23, 262], [x, low(x)]], [2, 6, 2], INK, { clip: q }); }
}

// ---- 1.00 the wristband dragged tight; the fist closes ----------------------------------------------------------------------------
export function wrist(F, t) {
  const n = clamp(Math.floor((twos(t) - 1) * 12 + 1e-3), 0, 2), pull = [0, 1, 0.8][n], a = t - 1;
  const cam = { x: 640, y: 360, zoom: 1 + 0.3 * a };
  F.begin();
  night(F, t, { x: 860, y: 300, aura: 0.25, ...cam });
  F.cels((P) => { if (n) speed(P, 820, 330, 420, 30, n * 7, "#5f7ce0", 7); }, cam);
  F.cels((P) => P.with(set(1000, 262, 700, 372, -0.32, 1.42 - 0.04 * pull, -1), () => {
    furFist(P);
    wristband(P, 986, 1150 + 26 * pull);
    // the other hand over the forearm, dragging the band back
    const g = 40 * pull;
    tube(P, [[1330 + g, -420], [1310 + g, -140], [1290 + g, 40]], [250, 220, 230], {});
    P.fill([[1190 + g, 30], [1240 + g, -60], [1340 + g, -80], [1430 + g, -20], [1440 + g, 90], [1390 + g, 150], [1200 + g, 140]], { col: FUR.base, ink: INK, inkW: 6, tex: 0.3, rim: EDGE, rimW: 9, rimDir: [-0.8, -0.4] });
    P.fill([[1300 + g, -90], [1460 + g, -60], [1460 + g, 170], [1280 + g, 170], [1330 + g, 40]], { clip: [[1190 + g, 30], [1240 + g, -60], [1340 + g, -80], [1430 + g, -20], [1440 + g, 90], [1390 + g, 150], [1200 + g, 140]], col: FUR.dark });
    for (let i = 3; i >= 0; i--) { const x = 1196 + 62 * i + g; finger(P, [[x + 22, 70 - 6 * i], [x + 4, 168], [x - 8, 262], [x + 6, 334 - 6 * i]], [70, 68, 62, 46]); }
    if (n === 1) for (let i = 0; i < 9; i++) { const an = -2.6 + i * 0.32; P.line([[1010 + 120 * Math.cos(an), 170 + 110 * Math.sin(an)], [1010 + 230 * Math.cos(an), 170 + 210 * Math.sin(an)]], [9, 0], WHITE, { wob: 0 }); }
  }), cam);
  return { ...LOOK, flash: n === 1 ? 0.12 : 0, flashC: [0.8, 0.88, 1] };
}

// ---- 1.25 the sash yanked into its knot --------------------------------------------------------------------------------------------
export function knot(F, t) {
  const n = clamp(Math.floor((twos(t) - 1.25) * 12 + 1e-3), 0, 2), pull = [0, 1.1, 1][n], a = t - 1.25;
  const cam = { x: 640, y: 372, zoom: 1.02 + 0.3 * a, roll: 0.02 };
  F.begin();
  night(F, t, { x: 640, y: 500, aura: 0.25, ...cam });
  F.cels((P) => {
    // his middle: the orange top crossing, the trousers under the sash
    cloth(P, [[250, -120], [1030, -120], [968, 170], [936, 380], [344, 380], [312, 170]], {
      shade: [[[760, -120], [1040, -120], [960, 400], [820, 400], [840, 160]], [[600, 400], [636, 230], [560, 60], [640, 200], [700, 400]]],
      lit: [[[262, -120], [380, -120], [390, 120], [430, 380], [350, 380], [318, 170]]],
      folds: [[[[420, 40], [520, 200], [610, 340]], 12], [[[880, 60], [780, 220], [690, 340]], 12], [[[350, 200], [440, 280], [540, 350]], 9], [[[930, 220], [850, 290], [760, 350]], 9]],
    });
    P.fill([[520, -120, 1], [780, -120, 1], [690, 150], [644, 262, 1], [590, 150]], { col: BLUE.base, ink: INK, inkW: 6, shade: BLUE.dark, shadeW: 40 });
    cloth(P, [[330, 460], [950, 460], [1040, 860], [690, 860], [640, 640], [590, 860], [240, 860]], {
      shade: [[[800, 440], [960, 440], [1060, 880], [860, 880]], [[640, 520], [700, 560], [760, 880], [600, 880]]], lit: [[[330, 440], [420, 440], [360, 880], [230, 880]]],
      folds: [[[[470, 500], [540, 600], [610, 660]], 12], [[[810, 500], [740, 600], [670, 660]], 12], [[[400, 520], [420, 640], [380, 760]], 9]],
    });
    const bite = 26 * pull, sash = [[312, 352, 1], [520, 376 + bite * 0.3], [640, 384 + bite], [760, 376 + bite * 0.3], [968, 352, 1], [976, 486, 1], [760, 506 - bite * 0.3], [640, 500 - bite], [520, 506 - bite * 0.3], [304, 486, 1]];
    cloth(P, sash, { pal: BLUE, w: 7, lit: [[[300, 340], [980, 340], [980, 384], [640, 416], [300, 384]]], shade: [[[300, 456], [980, 456], [980, 540], [300, 540]]] });
    for (const s of [-1, 1]) for (const [y0, y1] of [[398, 428], [430, 442], [464, 456]]) P.line([[640 + s * 330, y0], [640 + s * 180, (y0 + y1) / 2], [640 + s * 60, y1]], [0, 6 + 3 * pull, 3], INK, { clip: sash });
    // the two tails, slack and then a straight line to each fist
    for (const s of [-1, 1]) {
      const end = [640 + s * (330 + 70 * pull), 560 - 30 * pull], mid = [640 + s * 180, mix(630, 494, pull)];
      const q = tube(P, [[640 + s * 14, 446], mid, end], [74, 80 - 18 * pull, 66], { col: BLUE.base, shadow: BLUE.dark, inkW: 7, rim: EDGE, rimW: 7, rimDir: [0, -1] });
      P.line([[640 + s * 60, 446], mid, end], [2, 6, 3], INK, { clip: q });
      P.with(set(800, 262, end[0] + s * 36, end[1] - 6, s * 0.22, 0.98, s), () => { furFist(P); wristband(P); });
    }
    const R = 74 - 8 * pull, k = oval(640, 442, R * 1.15, R, 18);
    P.fill(k, { col: BLUE.base, ink: INK, inkW: 8, shade: BLUE.dark, shadeW: 26, rim: EDGE, rimW: 9, rimDir: [-0.4, -0.9] });
    for (const q of [[[578, 408], [640, 430], [706, 474]], [[572, 448], [630, 466], [676, 506]], [[610, 380], [668, 402], [712, 436]]]) P.line(q, [0, 7, 0], INK, { clip: k });
    if (n === 1) speed(P, 640, 440, 250, 26, 3, "#dfeaff", 6);
  }, cam);
  return { ...LOOK };
}

// ---- 2.667 his boots driven back, ploughing the floor --------------------------------------------------------------------------------
// a boot from behind: the heel at (0, 0) on the ground, the trouser bagged over its shaft
function boot(P, s) {
  const shaft = [[-86, -300], [86, -300], [92, -210], [74, -130], [78, -70], [104, -34], [108, 6], [70, 26], [-70, 26], [-108, 6], [-104, -34], [-78, -70], [-74, -130], [-92, -210]];
  cloth(P, shaft, { pal: BLUE, w: 6, rimDir: [-s, -0.2], lit: [[[-100, -310], [-40, -310], [-46, -130], [-60, -40], [-110, -20]]], shade: [[[26, -310], [110, -310], [120, 40], [20, 40], [44, -60], [30, -140]]], folds: [[[[-74, -150], [-10, -128], [62, -146]], 7], [[[-70, -112], [0, -92], [70, -108]], 7]] });
  P.line([[0, -290], [4, -170], [0, -60]], [8, 13, 8], GOLD, { clip: shaft }); P.line([[9, -290], [13, -170], [9, -60]], [2, 3, 2], INK, { clip: shaft });
  const sole = [[-112, -18, 1], [0, -6], [112, -18, 1], [116, 22], [84, 42], [-84, 42], [-116, 22]];
  P.fill(sole, { col: "#4a2a1c", ink: INK, inkW: 6, rim: "#d49a6a", rimW: 8, rimDir: [0, -1] });
  const bag = [[-150, -760], [150, -760], [168, -520], [156, -380], [128, -300], [148, -262], [112, -226], [40, -214], [-30, -222], [-104, -226], [-146, -258], [-126, -304], [-160, -390], [-172, -520]];
  cloth(P, bag, { w: 7, rimDir: [-s, -0.2], lit: [[[-190, -780], [-90, -780], [-96, -480], [-80, -300], [-160, -250]]], shade: [[[40, -780], [190, -780], [190, -200], [30, -200], [70, -330], [50, -520]]], folds: [[[[-150, -400], [-40, -350], [110, -372]], 13], [[[-130, -310], [0, -276], [126, -304]], 14], [[[150, -480], [40, -440], [-60, -470]], 11], [[[-150, -560], [-60, -520], [30, -540]], 9]] });
}
export function heels(F, t) {
  const a = t - 32 / 12, slow = outCubic(ramp(32 / 12, 35 / 12, t)), n = Math.floor(a * 24 + 1e-3);
  const cam = { x: 640, y: 372, zoom: 1.02 + 0.1 * slow, roll: -0.07, sx: (hash(n + 3) - 0.5) * 18 * (1 - slow), sy: (hash(n + 9) - 0.5) * 12 };
  const [, z] = onFloor(640, 620, 170, 780);
  F.begin();
  floorAir(F, t, { horizon: 170, high: 780, x: 0, z, trench: (290 * z) / 600, cam });
  F.cels((P) => {
    for (const m of [-1, 1]) for (let j = 1; j >= 0; j--) dustPuff(P, 640 + m * (500 - 70 * j), 560 - 130 * j, 190 - 46 * j, clamp(0.2 + 0.14 * j + a * 1.6), j * 7 + m + 5);
    for (const [m, s, x, y] of [[1, 0.94, 900, 566], [-1, 1.24, 392, 628]]) {
      P.fill(oval(x, y + 20, 200 * s, 44 * s), { col: "#030108", a1: 0.9, soft: 14, wob: 0 });
      P.with(set(0, 0, x + m * 20 * slow, y + 14 * slow, m * 0.13, s), () => boot(P, m));
      // the stone the heel shoves ahead of it
      for (let i = 0; i < 20; i++) { const u = hash(i + m * 7 + 20) * 2 - 1, r = 14 + 44 * hash(i + m * 3 + 9) ** 2; facet(P, oval(x + u * (170 + 60 * slow) * s, y + (30 + 50 * (1 - u * u)) * s - 50 * hash(i + m + 40) * (1 - Math.abs(u)), r * 1.35, r * 0.85, 5 + (i % 2), i * 1.7 + u), { seed: i + 9 * m, ink: 5, tones: STONE }); }
    }
    for (let i = 0; i < 26; i++) {
      const m = i % 2 ? 1 : -1, g = 0.25 + a * 3.4 * (0.6 + hash(i + 2)), x = 640 + m * (300 + 330 * g * (0.5 + hash(i + 4))), y = 610 - (340 * hash(i + 6) - 90) * g + 160 * g * g, r = (9 + 40 * hash(i + 8) ** 2) * (0.7 + g * 0.7);
      P.line([[x - m * r * 4, y + r], [x, y]], [0, r * 0.6], "#cbbcff", { a1: 0.45 * (1 - slow * 0.6), wob: 0 });
      facet(P, oval(x, y, r * 1.2, r * 0.8, 6, i + n), { seed: i, ink: clamp(r * 0.14, 2.4, 8), tones: STONE });
    }
    nearRocks(P, [[20, 740, 120, 73], [1270, 740, 150, 75]]);
  }, cam);
  return { ...LOOK, fringe: 0.007 };
}

// ---- 2.917 the knee slams on the stone ------------------------------------------------------------------------------------------------
function kneeling(P) {
  // boot and shin along the floor behind, then the thigh coming down over them to the knee
  cloth(P, [[1010, 500], [1110, 452], [1196, 470], [1236, 540], [1262, 640], [1230, 668], [1150, 664], [1130, 604], [1040, 610]], { pal: BLUE, rimDir: [0.3, -0.9], lit: [[[1000, 490], [1110, 440], [1200, 462], [1190, 500], [1100, 500], [1020, 536]]], shade: [[[1000, 570], [1130, 570], [1190, 620], [1300, 620], [1300, 700], [1000, 700]]], folds: [[[[1080, 470], [1104, 530], [1096, 600]], 8]] });
  P.line([[1118, 470], [1168, 520], [1200, 640]], [9, 13, 9], GOLD);
  cloth(P, [[560, 520], [760, 440], [960, 424], [1050, 448], [1034, 500], [1066, 540], [1030, 612], [900, 640], [720, 664], [560, 670]], { rimDir: [0.2, -1], lit: [[[700, 440], [1060, 410], [1050, 470], [840, 486], [700, 500]]], shade: [[[540, 590], [820, 570], [1080, 540], [1080, 690], [540, 690]]], folds: [[[[800, 450], [850, 520], [840, 620]], 12], [[[920, 430], [966, 500], [960, 600]], 12], [[[1006, 440], [1016, 510], [1000, 590]], 9]] });
  const thigh = [[640, -260], [1120, -260], [1060, 40], [980, 240], [880, 400], [780, 486], [690, 560], [640, 640], [560, 672], [452, 668], [392, 624, 1], [372, 560], [396, 480], [452, 380], [520, 220], [590, 0]];
  cloth(P, thigh, {
    w: 7, rimDir: [-0.9, -0.3],
    lit: [[[600, -260], [740, -260], [680, 60], [600, 260], [510, 400], [452, 500], [400, 560], [370, 540], [440, 380], [560, 100]]],
    shade: [[[940, -260], [1140, -260], [1000, 260], [800, 500], [660, 640], [600, 700], [480, 690], [560, 620], [660, 500], [800, 320], [900, 60]]],
    folds: [[[[1000, 200], [860, 300], [690, 330]], 15], [[[900, 380], [780, 420], [640, 410]], 15], [[[800, 474], [700, 490], [590, 470]], 13], [[[540, 230], [620, 300], [720, 320]], 10], [[[1050, 40], [900, 120], [760, 130]], 11]],
  });
  // worn through at the knee: grey fur in the tear, its edge ragged
  const hole = [[396, 590, 1], [410, 540], [436, 496, 1], [452, 508, 1], [486, 456], [540, 418, 1], [536, 446, 1], [578, 430, 1], [562, 474], [574, 492, 1], [540, 530], [530, 570, 1], [508, 566, 1], [476, 612], [430, 626, 1], [432, 604, 1]];
  P.fill(hole, { col: FUR.base, ink: INK, inkW: 5, tex: 0.3 });
  P.fill([[390, 610], [450, 580], [500, 520], [540, 450], [600, 400], [620, 680], [400, 680]], { clip: hole, col: FUR.dark });
  for (const q of [[[430, 556], [462, 536], [476, 500]], [[452, 590], [492, 556], [512, 510]], [[500, 482], [526, 462], [552, 456]]]) P.line(q, [0, 5, 0], INK, { clip: hole });
  for (const q of [[[440, 498], [470, 520], [520, 516]], [[548, 424], [530, 470], [500, 500]]]) P.line(q, [7, 4, 0], GI.dark, { clip: hole });
  for (const [x, y, dx, dy] of [[540, 418, 20, -26], [578, 430, 34, -10], [530, 570, 28, 18], [436, 496, -14, -26]]) P.line([[x, y], [x + dx, y + dy]], [6, 0], INK, { clip: thigh });
}
export function knee(F, t) {
  const a = t - 35 / 12, n = Math.floor((twos(t) - 35 / 12) * 12 + 1e-3), drop = [-230, 0, 12, -4][clamp(n, 0, 3)], hit = n >= 1;
  const cam = { x: 640, y: 402, zoom: 1.02 + 0.1 * ramp(2.917, 3.25, t), roll: -0.04, sy: n === 1 ? 24 : n === 2 ? -8 : 0 }, K = [490, 660], f = onFloor(K[0], 660, 140, 840);
  F.begin();
  floorAir(F, t, { horizon: 140, high: 840, x: f[0], z: f[1], reach: hit ? [2.1, 3.2, 3.6][Math.min(2, n - 1)] : 0, cam });
  F.cels((P) => {
    P.fill(oval(760, 676, 480, 44), { col: "#03010a", a1: hit ? 0.92 : 0.5, soft: 22, wob: 0 });
    if (hit) {
      for (let i = 0; i < 10; i++) { const an = -0.25 + (i / 9) * 3.64, len = (300 + 320 * hash(i + 2)) * (n === 1 ? 0.7 : 1), q = zig([K[0] + Math.cos(an) * 90, 668 + Math.sin(an) * 14], [K[0] + Math.cos(an) * len, 668 + Math.sin(an) * len * 0.26], 7, 15, i + 50); P.line(q.map(([x, y]) => [x, y + 7]), [9, 6, 3, 0], "#8d7cc8"); P.line(q, [18, 11, 5, 0], "#04020c"); }
      for (const m of [-1, 1]) dustPuff(P, K[0] + m * 270, 650, 180, clamp((a - 0.08) * 2.4 + 0.12), 3 + m);
    }
    P.with((x, y) => [x, y + drop, 1], () => kneeling(P));
    if (!hit) for (let i = 0; i < 18; i++) { const x = 280 + 820 * hash(i + 1); P.line([[x + 60, -60], [x, 260 + 160 * hash(i)]], [0, 6 + 12 * hash(i + 2), 0], "#dfe4ff", { a1: 0.6, wob: 0 }); }
    if (hit) for (let i = 0; i < 24; i++) {
      const m = i % 2 ? 1 : -1, g = (a - 0.07) * (2.4 + 2 * hash(i)), x = K[0] + m * (130 + 460 * hash(i + 3) * (0.4 + g)), y = 670 - (460 * hash(i + 5) + 60) * g + 420 * g * g, r = 9 + 38 * hash(i + 7) ** 2;
      facet(P, oval(x, y, r * 1.35, r * 0.7, 5, i + g * 5), { seed: i, ink: clamp(r * 0.14, 2.4, 7), tones: STONE });
    }
    if (n === 1) for (let i = 0; i < 22; i++) { const an = -3.14 + (i / 21) * 3.14; P.line([[K[0] + Math.cos(an) * 260, 660 + Math.sin(an) * 130], [K[0] + Math.cos(an) * (480 + 260 * hash(i)), 660 + Math.sin(an) * (250 + 120 * hash(i))]], [0, 7 + 16 * hash(i + 4), 0], "#f4f0ff", { wob: 0 }); }
    nearRocks(P, [[1250, 760, 130, 85]]);
  }, cam);
  return { ...LOOK, fringe: n === 1 ? 0.012 : 0.004 };
}

// ---- 3.25 his fist put down beside the knee, shaking ------------------------------------------------------------------------------------
export function fist(F, t) {
  const a = t - 3.25, hit = a > 0.075, n = Math.floor(a * 24 + 1e-3), shake = hit ? (n % 2 ? 1 : -1) * (3 + 6 * Math.exp(-a * 7)) : 0;
  const cam = { x: 640, y: 372, zoom: 1.02 + 0.16 * ramp(3.25, 3.6, t), roll: 0.03, sy: n === 2 ? 18 : n === 3 ? -7 : 0 }, f = onFloor(650, 640, 150, 820);
  F.begin();
  floorAir(F, t, { horizon: 150, high: 820, x: f[0], z: f[1], reach: hit ? 2.2 + 1.2 * clamp(a * 6) : 0, cam });
  F.cels((P) => {
    P.with((x, y) => [x * 1 - 560, y - 10, 1], () => kneeling(P));
    P.fill([[-200, -200], [560, -200], [520, 720], [-200, 720]], { col: "#0a0618", a1: 0.5, soft: 60 });
    P.fill(oval(690, 650, 360, 52), { col: "#03010a", a1: hit ? 0.92 : 0.45, soft: 22, wob: 0 });
    if (hit) for (let i = 0; i < 11; i++) { const an = -0.5 + (i / 10) * 4.1, len = 260 + 320 * hash(i + 6), q = zig([690 + Math.cos(an) * 170, 650 + Math.sin(an) * 26], [690 + Math.cos(an) * len * 1.2, 650 + Math.sin(an) * len * 0.3], 6, 14, i + 90); P.line(q.map(([x, y]) => [x, y + 6]), [8, 5, 2, 0], "#8d7cc8"); P.line(q, [17, 9, 4, 0], "#04020c"); }
    // knuckles down on the stone, the forearm standing out of the frame
    P.with(set(728, 232, 690 + shake, 648 + (hit ? 0 : -190), -1.45, 1.62), () => { furFist(P); wristband(P); });
    if (hit) {
      for (let i = 0; i < 28; i++) { const u = hash(i + 4) * 2 - 1, hop = Math.abs(Math.sin(a * 22 + i)) * 26 * Math.exp(-a * 4) + 70 * hash(i + 8) * clamp(1 - a * 4), r = 7 + 24 * hash(i + 11) ** 2; facet(P, oval(690 + u * 440, 656 + 56 * hash(i + 2) * (1 - u * u * 0.5) - hop, r * 1.3, r * 0.8, 5, i), { seed: i, ink: 3.4, tones: STONE }); }
      for (const [x, y, m] of [[400, 470, -1], [370, 550, -1], [990, 470, 1], [1016, 556, 1]]) P.line([[x + shake * 2, y - 36], [x + m * 18, y], [x + shake * 2, y + 36]], [0, 8, 0], "#e4ecff", { a1: 0.85 });
    } else for (let i = 0; i < 12; i++) { const x = 480 + 420 * hash(i + 1); P.line([[x, -40], [x, 260 + 200 * hash(i)]], [0, 5 + 9 * hash(i + 2), 0], "#dfe4ff", { a1: 0.6, wob: 0 }); }
    motes(P, t, 36, "#c8d4ff", 87);
    nearRocks(P, [[1260, 750, 150, 93]]);
  }, cam);
  return { ...LOOK, fringe: n === 2 ? 0.011 : 0.004 };
}

// ---- 13.00 the charge at his hip: his face over it, then the lens goes down into the light ----------------------------------------------
export function gather(F, t) {
  const g = smooth(13, 14, t), T = twos(t), dark = t >= 14 - 1e-6, q = 5 * g * (hash(Math.floor(t * 24)) - 0.5);
  const cam = { x: mix(560, 404, g ** 1.4), y: mix(330, 492, g ** 1.4), zoom: mix(1.18, 2.5, g ** 1.6), roll: -0.05 + 0.07 * g, sx: q, sy: -q };
  F.begin([0, 0, 0, 1]);
  if (!dark) {
    night(F, t, { x: 420, y: 520, aura: 1, ...cam, zoom: 1.1 });
    dust(F, t, 0, -170, { col: "#8fa4ff", many: 0.3, len: 5 });
    F.cels((P) => {
      P.with(broad, () => { neck(P); chest(P); shoulders(P, { noArms: true }); });
      head(P, { t: T, silver: 1, grim: 1, yaw: -0.1, pitch: 0.16, roll: 0.04, dy: 6, look: [0, -3], wind: 1.6 + 2 * g, blow: [10, -50 * g] });
      P.with(broad, () => charge(P, { t }));
      // the light drawn in from every side
      for (let i = 0; i < 60; i++) { const u = (t * (0.9 + hash(i)) + hash(i + 3)) % 1, an = hash(i + 7) * 6.283, r = 90 + 420 * (1 - u) * (0.4 + hash(i + 5)), x = 388 + Math.cos(an) * r, y = 470 + Math.sin(an) * r * 0.85; P.line([[x, y], [x + Math.cos(an) * (10 + 70 * u), y + Math.sin(an) * (9 + 58 * u)]], [1.5 + 3.5 * u, 0], [0.7, 1.1, 2], { a1: 0.3 + 0.7 * u, wob: 0 }); }
    }, cam);
  } else F.cels((P) => P.with((x, y) => [640 + (x - 640) * 3.4, 360 + (y - 360) * 3.4, 3.4], () => ball(P, t, 640, 360)));
  return { ...LOOK, bloom: 0.55 + 0.4 * g, vig: dark ? 0.3 : 0.65 };
}

// ---- 14.167 both palms thrown at the lens, heels together, the light between them -------------------------------------------------------
// an open hand, its palm to us: the heel of it at (0, 0), the fingers fanned upward, all one outline
const FAN = [[-0.62, 262], [-0.24, 312], [0.12, 306], [0.48, 262]];
const polar = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
function palm(P, col = FUR.base) {
  const q = [[-74, 6], [-112, -50], [-176, -78], [-236, -112], [-252, -146], [-226, -168], [-176, -154], [-122, -132]];
  FAN.forEach(([a, L], i) => { const w = 33; q.push([...polar(172, a - 0.17)], polar(L - 40, a - w / (L - 40)), polar(L - 6, a - 0.07), polar(L + 6, a + 0.02), polar(L - 10, a + 0.1), polar(L - 46, a + w / (L - 46))); if (i < 3) q.push([...polar(158, (a + FAN[i + 1][0]) / 2), 1]); });
  q.push([124, -120], [116, -50], [78, 6]);
  P.fill(q, { col, ink: INK, inkW: 8, inkV: 0.7, tex: 0.3, rim: "#eaf4ff", rimW: 9, rimDir: [0, 1] });
  const C = { clip: q };
  P.fill([[40, 20], [30, -90], [70, -190], [90, -330], [320, -330], [320, 20]], { ...C, col: FUR.dark, a1: 0.9 });
  P.fill([[-150, -60], [-60, -40], [-30, -120], [-80, -160], [-130, -130]], { ...C, col: FUR.lit });
  // joints, the lines of the palm, the small dark nails showing over each tip
  for (const [a, L] of FAN) { for (const k of [0.62, 0.82]) P.line([polar(L * k, a - 34 / (L * k)), polar(L * k - 8, a), polar(L * k, a + 34 / (L * k))], [0, 6, 0], INK, C); P.fill([polar(L - 4, a - 0.05), [...polar(L + 22, a + 0.02), 1], polar(L - 4, a + 0.08)], { col: "#1d1824", ink: INK, inkW: 3 }); }
  for (const l of [[[-96, -136], [-30, -150], [30, -140], [96, -150]], [[-104, -104], [-30, -104], [16, -60], [24, 0]], [[-190, -112], [-176, -126], [-180, -146]]]) P.line(l, [0, 7, 0], INK, C);
}
// arms, hands and the ball between them, about (640, 440)
function blast(P, t, R) {
  for (const s of [-1, 1]) {
    tube(P, [[640 + s * 500, 900], [640 + s * 300, 700], [640 + s * 80, 500]], [330, 270, 190], { inkW: 7, rim: EDGE, rimW: 10, rimDir: [0, -1] });
    const q = tube(P, [[640 + s * 258, 662], [640 + s * 96, 516]], [276, 216], { col: BLUE.base, shadow: BLUE.dark, inkW: 7, rim: EDGE, rimW: 9, rimDir: [0, -1] });
    for (const k of [0.25, 0.6]) { const x = 640 + s * mix(258, 96, k), y = mix(662, 516, k); P.line([[x - s * 96, y + 106], [x - s * 20, y - 22], [x + s * 96, y - 106]], [3, 7, 3], INK, { clip: q }); }
  }
  P.with(set(0, 0, 660, 446, 1.02, 1.12), () => palm(P));
  P.with(set(0, 0, 620, 446, -1.02, 1.12, -1), () => palm(P));
  if (R > 0) P.with((x, y) => [640 + (x - 640) * R, 440 + (y - 440) * R, R], () => ball(P, t, 640, 440));
}
export function thrust(F, t) {
  const f = Math.floor((t - 170 / 12) * 24 + 1e-3);
  if (f < 1) { F.begin([0, 0, 0, 1]); return { ...LOOK, bloom: 0, vig: 0 }; }
  const flat = f < 5, u = Math.max(0, f - 5) / 12, punch = outCubic((f - 4) / 4), open = ramp(0.25, 1, u), T = twos(t), q = (hash(f) - 0.5) * (12 + 26 * open);
  const cam = { x: 640, y: 360, zoom: 1 + 0.05 * punch + 0.12 * open, roll: -0.02, sx: q, sy: q * 0.6 };
  if (flat) {
    // two flat drawings of the hands arriving
    const k = f < 3 ? 0 : 1, bg = k ? "#0a1034" : "#e8f1ff", fg = k ? "#e8f1ff" : "#0a1034", s = k ? 1.75 : 1.15;
    F.begin([0, 0, 0, 1]);
    F.cels((P) => {
      P.fill([[-400, -400, 1], [1680, -400, 1], [1680, 1120, 1], [-400, 1120, 1]], { col: bg, wob: 0 });
      speed(P, 640, 400, k ? 470 : 380, 46, k * 9, fg, 34);
      for (const m of [1, -1]) P.with(set(0, 0, 640 + m * 18, 420, m * 1.02, s, m), () => {
        const o = []; const D = { fill: (a) => { if (!o.length) { o.push(1); P.fill(a, { col: k ? "#5b8cff" : bg, ink: fg, inkW: 14 }); } }, line: (a, w, c, z) => P.line(a, w, fg, z) };
        palm(D);
      });
      P.fill(Array.from({ length: 24 }, (_, i) => { const r = (i % 2 ? 70 : 150 + 80 * hash(i + k)) * s; return [640 + r * Math.cos(i * 0.262), 400 + r * Math.sin(i * 0.262), 1]; }), { col: k ? "#ffffff" : "#3c6cff", ink: fg, inkW: 9 });
    }, { x: 640, y: 372, zoom: 1, roll: k ? -0.06 : 0.04 });
    return { bloom: 0, grain: 0.045, vig: 0, fringe: 0.008, bars: LOOK.bars };
  }
  F.begin();
  night(F, t, { x: 640, y: 420, aura: 1, ...cam });
  F.cels((P) => {
    speed(P, 640, 420, 520, 40, f, "#6f92ff", 10);
    // his face over his hands
    P.with((x, y) => [640 + (x - 640) * 0.98, y * 0.98 - 48, 0.98], () => { P.with(broad, () => { neck(P); chest(P); shoulders(P, { noArms: true }); }); head(P, { t: T, silver: 1, grim: 1, pitch: 0.1, open: 0.5, wind: 3, blow: [0, -90] }); });
    const s = 0.7 + 0.32 * punch;
    P.with((x, y) => [640 + (x - 640) * s, 520 + (y - 440) * s, s], () => blast(P, t, 1 + 0.4 * punch));
    P.fill(oval(640, 500, 420, 330), { col: [0.18, 0.36, 1.1], add: 1, soft: 200, a1: 0.4, wob: 0 });
  }, cam);
  if (open > 0) F.sky("UIH_BEAM", { t, b: [640, 500 - 130 * open, 90 + 640 * open ** 1.5, 0], blend: "over", ...cam });
  F.cels((P) => { for (let i = 0; i < 44; i++) { const an = hash(i + 5) * 6.283, v = (u * (2 + 2 * hash(i)) + hash(i + 2)) % 1, r = 240 + 760 * v; P.line([[640 + Math.cos(an) * r, 460 + Math.sin(an) * r * 0.7], [640 + Math.cos(an) * (r + 60 + 140 * v), 460 + Math.sin(an) * (r + 60 + 140 * v) * 0.7]], [0, 3 + 10 * v], [1.1, 1.5, 2.2], { wob: 0 }); } }, cam);
  return { ...LOOK, bloom: 0.55, knee: 0.95, fringe: 0.009, flash: f === 5 ? 0.3 : 0, flashC: [0.75, 0.86, 1] };
}
