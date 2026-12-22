// Aether-Lang: the Ringwright. The pup is ringed in writing and stands up a caster; two hands close a circle and the well of script
// opens; the loop turns until its shape stops changing, freezes, and one clap of two half-rings tears the void. Then the pup.
import * as C from "../cast/ringwright.js";
import { ring, RINGSKY } from "../cast/ringwright-ring.js";
import { dais, GLASS, hall, racing, RIFT, scroll } from "../cast/ringwright-hall.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { arm, cuff, openHand, ribbon } from "../cast/ringwright-hands.js";
import { coil, lunge, rime, serpent } from "../cast/ringwright-serpent.js";
import { glyph } from "../cast/ringwright-script.js";
import { mix } from "../painter.js";

export const dur = 17.8;
export const fps = 24;
const HOME = 17.0;
const PUP = [640, 570], FEET = 618; // the pup in the plates
const TEAL = "#14a39b";
const REVEAL = 66 / 24, CLAP = 310 / 24, TEAR = 318 / 24;
const HITS = [[REVEAL, 20], [5.45, 14], [11.4, 8], [CLAP, 40, 0.3], [13.5, 30, 0.45]];

const air = (F, t, cx, cy, r, close, cam = {}, k = 1) => F.sky("RINGSKY", { t, a: TEAL, b: [cx, cy, r, close], k, ...cam });
const place = (x, floor, k) => (px, py) => [x + (px - 640) * k, floor + (py - 1200) * k, k];
// seen from below: what is low in the frame is nearer
const low = (k) => (x, y) => { const u = (y - 360) / 360; return [640 + (x - 640) * (1 + k * u), y, 1 + k * u]; };
const star = (P, x, y, r, col, a = 0) => P.fill(Array.from({ length: 8 }, (_, i) => { const k = i % 2 ? r * 0.12 : r, an = a + i * 0.785; return [x + k * Math.cos(an), y + k * Math.sin(an), 1]; }), { col, wob: 0 });

// a held value read off keys [t, ...values], easing from each to the next
const keyed = (d, K) => { let i = 0; while (i < K.length - 2 && d >= K[i + 1][0]) i++; const u = smooth(K[i][0], K[i + 1][0], d); return K[i].slice(1).map((v, j) => mix(v, K[i + 1][j + 1], u)); };
// the casting arm: [t, elbow x, y, wrist x, y, hand angle, hand size]
const posed = (d, K) => { const [ex, ey, wx, wy, ang, k] = keyed(d, K); return { elbow: [ex, ey], wrist: [wx, wy], ang, k }; };
// the one drawing at the fastest point: speed strands along the arc, and her own glove pulled long in the way it is going
function smear(P, a, via, b, w = 120) {
  const at = (u) => [0, 1].map((i) => (1 - u) * (1 - u) * a[i] + 2 * u * (1 - u) * via[i] + u * u * b[i]);
  const [x, y] = at(0.72), [px, py] = at(0.5), l = Math.hypot(x - px, y - py) || 1, fx = (x - px) / l, fy = (y - py) / l;
  [-0.6, -0.3, 0, 0.3, 0.6].forEach((d, i) => P.line([0, 0.3, 0.55, 0.8].map((u) => { const [qx, qy] = at(u); return [qx - fy * d * w * (0.4 + u), qy + fx * d * w * (0.4 + u)]; }), [0, w * (i % 2 ? 0.09 : 0.2), w * (i % 2 ? 0.14 : 0.3)], i % 2 ? "#0b5a5c" : "#eef8ff", { wob: 0 }));
  P.with((qx, qy) => { const u = (qx - x) * fx + (qy - y) * fy, s = u > 0 ? 0.75 : 0.5; return [qx + fx * u * s, qy + fy * u * s, 1]; }, () => openHand(P, x, y, { ang: Math.atan2(fx, -fy), k: w / 105, side: -1, rim: "#7ff6e4", inkW: 4 }));
  cuff(P, x - fx * w * 0.05, y - fy * w * 0.05, Math.atan2(fx, -fy), w / 100);
}

// the figure as one flat colour, for the light she stands up out of
function shape(P, o) { for (const q of C.SILHOUETTE) P.fill(q, o); }
// her from behind, three-quarter: round skull, the near eye whole, cheek and muzzle and whiskers past the silhouette, the hair
// wrapping the back of the head, the loop tied on it. Drawn facing left; the shot mirrors it
function back(P, t, f = {}) {
  const RIMS = ["#5ff5dc", "#ff9a50"], sway = (i) => 7 * Math.sin(t * 3 + i);
  const part = (q, col, side) => P.fill(q, { col, ink: "#010605", inkW: 5, rim: RIMS[side], rimW: 12, rimDir: [side ? 0.9 : -0.9, -0.45], tex: 0.4 });
  const [, , , torso, skirt, coatR, coatL, , armDown] = C.SILHOUETTE.map((q) => q.map(([x, y, c]) => [x, y - C.DROP, c]));
  const { elbow = [1014, 402], wrist = [1052, 270], ang = 0.3, k = 1.15 } = f.cast ?? {};
  P.with((x, y) => [1280 - x, y], () => {
    part(coatR, "#0f5a54", 0); part(coatL, "#0c1a18", 1); part(armDown, "#153630", 1); part(skirt, "#081210", 1); part(torso, "#0b1d19", 0);
    arm(P, [[846, 462], elbow, wrist], { rim: RIMS[0], rimDir: [-0.9, -0.45], k: 1.1 });
    openHand(P, wrist[0], wrist[1], { ang, k, side: -1, rim: RIMS[0], inkW: 5 });
    openHand(P, 214, 686, { ang: -2.4, k: 0.9, rim: RIMS[1], inkW: 5 });
    cuff(P, wrist[0], wrist[1] + 6, ang);
    P.line([[188, 662], [222, 678], [256, 668]], [15, 15, 15], "#c8902f");
  });
  const oval = (x, y, rx, ry) => Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
  // the far muzzle pad, a bump past the near one
  P.fill(oval(430, 336, 26, 25), { col: "#c4d3e8", ink: "#010605", inkW: 5 });
  const head = [[640, 112], [716, 122], [774, 166], [802, 240], [798, 320], [764, 384], [702, 420], [628, 432], [556, 424], [500, 404], [462, 390], [434, 362], [430, 322], [454, 298], [480, 284], [482, 236], [494, 188], [524, 148], [576, 120]];
  P.fill(head, { col: "#dde7f3", ink: "#010605", inkW: 5, rim: RIMS[0], rimW: 14, rimDir: [-0.9, -0.3] });
  P.fill([[430, 366], [520, 398], [620, 404], [704, 380], [756, 320], [770, 200], [830, 200], [830, 460], [430, 460]], { col: "#9ab0d2", clip: head });
  P.fill([[500, 240], [540, 190], [596, 190], [610, 250], [600, 330], [544, 356], [510, 320]], { col: "#f4f8fd", clip: head });
  P.fill(oval(554, 330, 30, 17), { col: "#ff86a0", a1: 0.75, soft: 8, wob: 0 });
  // the near eye, whole
  const ex = 530, ey = 258, lid = f.lid ?? 6;
  const eye = (rx, ry) => oval(ex, ey, rx, ry).map(([x, y]) => [x, Math.max(y, ey - 36 + lid + (x - ex) * -0.12)]);
  P.fill(eye(29, 37), { col: "#160e18", ink: "#010605", inkW: 4 });
  const iris = eye(25, 33), I = { clip: iris, wob: 0 };
  P.fill(iris, { col: [1.45, 0.9, 0.08], col2: [0.34, 0.12, 0.02], grad: [ex, ey + 24, ex, ey - 26], wob: 0 });
  P.fill(oval(ex - 6, ey + 5, 14, 18), { ...I, col: [2.0, 1.35, 0.22] });
  P.line([...oval(ex - 7, ey + 4, 10, 13), [ex + 3, ey + 4]], [3.6, 3.6], "#240b00", I);
  P.fill(oval(ex - 7, ey + 4, 3.4, 4.4), { ...I, col: "#240b00" });
  P.fill(oval(ex - 15, ey - 9, 6, 8), { ...I, col: [1.7, 1.7, 1.65] });
  P.line([[ex - 31, ey - 24 + lid], [ex - 6, ey - 39 + lid], [ex + 22, ey - 30 + lid * 0.4], [ex + 44, ey - 40 + lid * 0.4]], [3, 9, 8, 0], "#010605");
  // the brow, low at the nose
  P.fill(ribbon([[486, 224], [520, 206], [556, 202], [586, 210]], [3, 15, 11, 0]), { col: "#4c1022", col2: "#93291f", grad: [486, 224, 586, 210], ink: "#010605", inkW: 2.4 });
  // the near muzzle pad, the nose on its tip and the cat mouth under it
  const pad = oval(462, 344, 42, 32);
  P.fill(pad, { col: "#fbfdff" });
  P.line([[424, 354], [440, 373], [464, 377], [488, 368], [502, 350]], [2, 6, 6, 5, 2], "#010605");
  P.line([[440, 373], [446, 390], [468, 396]], [5, 4, 0], "#010605");
  for (const [dx, dy] of [[-8, -4], [6, 4], [16, -8], [0, 14]]) P.fill(oval(462 + dx, 342 + dy, 3, 3), { col: "#41365a", wob: 0 });
  P.fill(oval(424, 311, 19, 14), { col: "#17141f", ink: "#010605", inkW: 3 });
  P.fill(oval(418, 306, 6, 3), { col: "#dfe6f6", wob: 0 });
  // whiskers out past the silhouette, and the near set lying back over the cheek
  for (let i = 0; i < 3; i++) {
    const w = [[456, 338 + 10 * i], [392, 326 + 24 * i + sway(i) * 0.4], [326, 338 + 38 * i + sway(i + 2)]];
    P.line(w, [9, 6, 0], "#010605"); P.line(w, [4.6, 3, 0], "#f4fffc");
    P.line([[488, 342 + 9 * i], [546, 348 + 18 * i], [604, 366 + 28 * i + sway(i)]], [3.4, 2.4, 0], "#39415e");
  }
  // the mantle falls from the shoulders across the back, ringed along its hem
  const cape = [[500, 424, 1], [640, 414], [792, 420, 1], [880, 520], [960, 700], [1060 + sway(0), 860, 1], [920, 830], [830 + sway(1), 900, 1], [720, 800], [600 + sway(2), 860, 1], [540, 760], [470, 600], [452, 470]];
  P.fill(cape, { col: "#127068", col2: "#05302e", grad: [640, 420, 760, 860], hard: 0.6, jag: 20, ink: "#010605", inkW: 5, tex: 0.3, rim: RIMS[0], rimW: 12, rimDir: [-0.9, -0.4] });
  P.fill([[640, 400], [720, 430], [760, 560], [860, 760], [830, 880], [740, 780], [690, 600]], { col: "#06403c", clip: cape });
  P.fill([[470, 430], [520, 412], [548, 520], [600, 660], [590, 780], [520, 640]], { col: "#1ea795", clip: cape });
  for (const q of [[[560, 420], [600, 620], [590, 840]], [[720, 420], [800, 620], [850, 860]], [[780, 440], [890, 640], [1020, 840]]]) P.line(q, [0, 14, 0], "#021a18", { clip: cape });
  P.line([[540, 748], [650, 786], [760, 772], [860, 826], [1050, 848]], [12, 12, 12], "#c8902f", { clip: cape });
  for (let i = 0; i < 8; i++) glyph(P, 560 + i * 56, 764 + 16 * Math.sin(i), 28, 0.1, i, "#e6d2ae", 4, { clip: cape });
  P.line([[488, 434], [620, 520], [760, 640], [820, 700]], [30, 32, 32, 30], "#010605");
  P.line([[488, 434], [620, 520], [760, 640], [820, 700]], [20, 22, 22, 20], "#8a4a2c");
  P.with((x, y) => [1280 - x, y], () => C.plates(P, { rim: RIMS[0] }));
  hairFromBehind(P, t, RIMS);
}
function hairFromBehind(P, t, RIMS) {
  const sway = (i) => 7 * Math.sin(t * 3 + i);
  const HAIR = { col: "#d4552c", col2: "#93291f", ink: "#120608", inkW: 5, tex: 0.3, rimW: 10 };
  // the cap covers the back of the skull, its hairline running down behind the eye
  const cap = [[560, 132, 1], [610, 106], [690, 106], [758, 140], [804, 214], [808, 300], [790, 372, 1], [756, 336], [736 + sway(1), 408, 1], [712, 336], [670 + sway(2), 384, 1], [662, 300], [622, 330, 1], [626, 248], [606, 190], [578, 160]];
  P.fill(cap, { ...HAIR, grad: [600, 140, 740, 340], hard: 0.55, rim: RIMS[0], rimDir: [-0.9, -0.3] });
  for (let i = 0; i < 6; i++) { const u = i / 5; P.line([[650, 130], [610 + u * 180, 196 + 30 * Math.sin(i)], [612 + u * 170, 320]], [0, 7, 0], i % 2 ? "#f5914a" : "#4c1022", { clip: cap }); }
  // one bang over the forehead, and the lock that falls in front of the ear, clear of the eye
  P.fill(ribbon([[640, 112], [566, 128], [518, 162], [496 + sway(3) * 0.4, 196]], [30, 46, 30, 0]), { ...HAIR, grad: [640, 112, 496, 196], rim: RIMS[0], rimDir: [-0.9, -0.5] });
  P.fill(ribbon([[612, 140], [592, 250], [610, 360], [592 + sway(1), 436], [552 + sway(2), 490]], [20, 24, 20, 14, 0]), { ...HAIR, grad: [580, 180, 540, 460], rim: RIMS[0], rimDir: [-0.9, -0.4] });
  // the ponytail: from the tie, out and down one side
  const tail = ribbon([[658, 134], [760, 150], [826, 238], [834 + sway(0), 360], [810 + sway(2), 470], [850 + sway(4), 580]], [44, 108, 112, 84, 58, 0]);
  P.fill(tail, { ...HAIR, grad: [700, 150, 880, 520], hard: 0.55, jag: 22, rim: RIMS[1], rimDir: [0.9, -0.4] });
  for (const [d, col] of [[-24, "#f5914a"], [4, "#4c1022"], [30, "#f5914a"]]) P.line([[680, 140 + d], [770 + d, 176], [818 + d, 280], [804 + d + sway(1), 400], [806 + d * 0.4 + sway(3), 500]], [0, 9, 7, 5, 0], col, { clip: tail });
  P.fill(ribbon([[826, 330], [890 + sway(2), 420], [920 + sway(3), 520]], [46, 34, 0]), { ...HAIR, col: "#93291f", col2: "#f5914a", grad: [830, 330, 920, 520], rim: RIMS[1], rimDir: [0.9, -0.4] });
  P.line([[566, 184], [608, 140], [660, 126], [724, 148], [764, 196]], [0, 20, 0], "#ffd9a2", { clip: cap });
  C.loop(P, { t });
  const tie = [[606, 128], [658, 118], [702, 130], [696, 164], [652, 174], [612, 164]];
  P.fill(tie, { col: "#d99c31", col2: "#7b4a15", grad: [600, 120, 690, 176], ink: "#120608", inkW: 5, rim: "#ffe7a3", rimW: 6 });
  for (const x of [628, 656, 682]) P.line([[x - 6, 122], [x + 4, 148], [x - 2, 174]], [6, 8, 6], "#0b5a5c", { clip: tie });
}

// a helix of writing round the pup. front/back are drawn apart, the back cut out where the pup is
const PUP_CUT = [[586, 534], [612, 514], [650, 512], [680, 532], [694, 566], [714, 580], [694, 592], [716, 622], [690, 628], [652, 606], [610, 608], [564, 588], [584, 564]];
function helix(P, t, g, front) {
  for (let j = 0; j < 2; j++) {
    const col = j ? "#c9602c" : "#14808a", pts = Array.from({ length: 41 }, (_, i) => { const v = i / 40, a = v * 8 + t * 5 + j * 3.14, R = 132 - 40 * v; return { x: PUP[0] + 8 + R * Math.cos(a), y: FEET + 2 - v * 150 * g + R * 0.3 * Math.sin(a), f: Math.sin(a) > 0, i }; });
    const cut = front ? undefined : PUP_CUT;
    let run = [];
    const out = () => {
      if (run.length > 2) {
        const q = run.map((p) => [p.x, p.y]), w = [2, 14 * g, 2];
        P.line(q, w.map((v) => v + 5), "#04141a", { cut, wob: 0 }); P.line(q, w, col, { cut, wob: 0 });
        for (let i = 1; i < run.length - 1; i += 2) glyph(P, run[i].x, run[i].y, 11 * g, Math.atan2(run[i + 1].y - run[i - 1].y, run[i + 1].x - run[i - 1].x) + (front ? 3.1416 : 0), run[i].i * 7 + j, [1.6, 2.3, 2.0], 1.5, { cut });
      }
      run = [];
    };
    for (const p of pts) { if (p.f === front) run.push(p); else out(); }
    out();
  }
}

// two thin ropes of writing climb round her: dark face behind, lit face in front
function ribbons(P, t, floor, k, fade, front) {
  if (fade <= 0.25) return;
  const rise = smooth(2.0, 2.3, t);
  for (let j = 0; j < 2; j++) {
    const col = j ? ["#8ffff0", "#14808a"] : ["#ffb066", "#a8381c"];
    let run = [];
    const out = () => {
      if (run.length > 3) {
        const q = run.map((p) => [p.x, p.y]), w = [2, run[run.length >> 1].w, 2];
        P.line(q, w.map((v) => v + 5), "#04141a", { wob: 0 }); P.line(q, w, front ? col[0] : col[1], { wob: 0 });
        for (let i = 1; i < run.length - 1; i += 2) glyph(P, run[i].x, run[i].y, run[i].w * 0.95, Math.atan2(run[i + 1].y - run[i - 1].y, run[i + 1].x - run[i - 1].x) + (front ? 3.1416 : 0), i * 5 + j, front ? "#04141a" : col[0], 2);
      }
      run = [];
    };
    for (let i = 0; i <= 56; i++) {
      const v = i / 56, a = v * 13 + t * 8 + j * 3.14, R = mix(660, 380, v) * k;
      const p = { x: 640 + R * Math.cos(a), y: floor - v * 1000 * k * rise + R * 0.26 * Math.sin(a), w: (10 + 44 * k * Math.sin(3.14 * v)) * fade };
      if (Math.sin(a) > 0 === front) run.push(p); else out();
    }
    out();
  }
}

// whatever `draw` paints, kept only inside a four-cornered strip of the sheet. A layer has one clip and one cut, so one that is
// already clipped is cut by the strip's outside instead
function strip(P, quad, alpha, draw) {
  const i = P.queue.length;
  draw();
  const inside = P.put(quad).r, outside = P.put([[-999, -999], [2999, -999], [2999, 2999], [-999, 2999], [-999, -999], ...quad, quad[0]]).r;
  for (const d of P.queue.slice(i)) { if (d.clip) d.cut = outside; else d.clip = inside; d.a1 = (d.a1 ?? 1) * alpha; }
}

// the outline the loop had a moment ago
function ghost(P, x, y, r, t, shapeK, a1) {
  const q = Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * 6.283, k = r * (1 + shapeK * (0.17 * Math.sin(3 * a + t * 2.3) + 0.1 * Math.sin(5 * a - t * 3.4))); return [x + k * Math.cos(a), y + k * Math.sin(a)]; });
  P.line(q, [3.4, 3.4], [0.5, 1.7, 1.5], { a1, wob: 0 });
}

// the well of script: air, black glass, steles
function well(F, t, cam, o = {}) {
  const { cx = 640, cy = 240, r = 250, close = 0.7 } = o;
  air(F, t, cx, cy, r, close, cam, 0.62);
  F.sky("GLASS", { t, a: TEAL, b: [640, 612, 0, 0], ...cam, blend: "over" });
  F.cels((P) => hall(P, t, o), cam);
}
const TORN = { 196: 9, 1096: 9 }; // both already down

const half = (s, gap, r0, r1) => { const at = (i, r) => { const a = -1.571 + (i / 16) * 3.1416; return [640 + s * (gap + r * Math.cos(a)), 380 + r * Math.sin(a), 1]; }; return [...Array.from({ length: 17 }, (_, i) => at(i, r1)), ...Array.from({ length: 17 }, (_, i) => at(16 - i, r0))]; };
// her own two gloves clapping shut, cuffs and sleeves and all: inked on cream, then lit on black
function impact(F, first) {
  const bg = first ? "#f6ecd4" : "#04100e", ink = first ? "#06100e" : "#f08a3a", core = first ? "#c9481f" : "#f6ecd4", rim = first ? undefined : "#ffa45a";
  F.cels((P) => {
    P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: bg, wob: 0 });
    for (let i = 0; i < 54; i++) { const a = (i / 54) * 6.283 + 0.09 * hash(i), r0 = 380 + 240 * hash(i + 3), w = 0.008 + 0.03 * hash(i + 9) ** 2; P.fill([[640 + r0 * Math.cos(a), 300 + r0 * Math.sin(a), 1], [640 + 1100 * Math.cos(a - w), 300 + 1100 * Math.sin(a - w), 1], [640 + 1100 * Math.cos(a + w), 300 + 1100 * Math.sin(a + w), 1]], { col: ink, wob: 0 }); }
    for (const s of [-1, 1]) P.with((x, y) => [640 + s * (640 - x + (first ? 0 : 6)), y], () => {
      arm(P, [[-110, 900], [180, 770], [420, 572]], { rim: rim ?? "#7ff6e4", k: 1.9 });
      openHand(P, 428, 562, { ang: 0.3, k: 2.45, rim, inkW: 9 });
      cuff(P, 422, 574, 0.3, 2.1);
    });
    P.fill(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283, k = i % 2 ? 22 : (i % 4 ? 90 : 210) * (first ? 1 : 1.5); return [640 + k * Math.cos(a), 222 + k * Math.sin(a), 1]; }), { col: core, ink, inkW: 5, wob: 0 });
  }, { x: 640, y: 372, roll: first ? -0.08 : 0.08, zoom: first ? 0.98 : 1.1 });
  return { bloom: 0, grain: 0.05, vig: 0.2, fringe: 0.02, bars: 0.1 };
}
// the hit after the tear: a white ground, the seal's head with its loop and ponytail as one black shape, the halves flying apart
function panel(F) {
  F.cels((P) => {
    P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#f4fbf6", wob: 0 });
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283 + 0.1 * hash(i), r0 = 470 + 200 * hash(i + 3); P.fill([[640 + r0 * Math.cos(a), 400 + r0 * Math.sin(a), 1], [640 + 1100 * Math.cos(a - 0.012), 400 + 1100 * Math.sin(a - 0.012), 1], [640 + 1100 * Math.cos(a + 0.012), 400 + 1100 * Math.sin(a + 0.012), 1]], { col: "#04100e", wob: 0 }); }
    for (const s of [-1, 1]) P.with((x, y) => { const c = Math.cos(0.22 * s), n = Math.sin(0.22 * s), dx = x - 640 - s * 200, dy = y - 380; return [640 + s * 200 + dx * c - dy * n, 380 + dx * n + dy * c]; }, () => P.fill(half(s, 200, 250, 320), { col: "#04100e", wob: 0 }));
    const black = { col: "#04100e", ink: "#04100e", inkW: 14, wob: 0 };
    P.with((x, y) => [640 + (x - 690) * 1.04, 400 + (y - 290) * 1.04, 1.04], () => {
      P.fill([[560, 400], [720, 400], [900, 500], [940, 800], [340, 800], [380, 500]], black);
      for (const q of C.SILHOUETTE.slice(0, 3)) P.fill(q.map(([x, y, c]) => [x, y - C.DROP, c]), black);
      // the eye of the loop, so it reads as a loop and not a second head
      const eye = (rx, ry) => Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.283; return [648 + rx * Math.cos(a), 20 + ry * Math.sin(a) - 0.12 * rx * Math.cos(a)]; });
      P.fill(eye(150, 78), black);
      P.fill(eye(104, 42), { col: "#f4fbf6", wob: 0 });
      P.with(C.warp, () => {
        for (const m of [-1, 1]) {
          for (let i = 0; i < 3; i++) P.line([[640 + m * 110, 278 + 14 * i], [640 + m * 190, 262 + 30 * i], [640 + m * 262, 270 + 52 * i]], [9, 6, 0], "#04100e", { wob: 0 });
          P.fill(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283; return [640 + m * 58 + 34 * Math.cos(a), 218 + 30 * Math.sin(a) + (Math.sin(a) < 0 ? -m * Math.cos(a) * 18 : 0)]; }), { col: "#f4fbf6", wob: 0 });
        }
        P.fill([[618, 258, 1], [662, 258, 1], [640, 282]], { col: "#f4fbf6" });
        P.fill([[616, 306], [640, 298], [664, 306], [656, 340], [640, 350], [624, 340]], { col: "#f4fbf6" });
      });
    });
  });
  return { bloom: 0, grain: 0.05, vig: 0.15, fringe: 0.012, bars: 0.05 };
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the island, the pup at rest; a ring of writing draws itself round it on the snow
  [0, (F, t) => {
    const k = smooth(0.55, 1.3, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 14, k), zoom: mix(1, 2.3, inCubic(ramp(0.55, 1.35, t))) };
    F.sky("DIM", { t, tex: F.plate(t), aa: 0.34 * smooth(0.7, 1.3, t), b: [PUP[0], PUP[1], 0, 0], ...cam });
    const g = smooth(0.55, 1.2, t);
    if (g > 0) F.cels((P) => { ring(P, { x: PUP[0], y: FEET - 6, r: 118, t: t * 3, close: g, tilt: 0.34, w: 11 * g, part: "front" }); ring(P, { x: PUP[0], y: FEET - 6, r: 118, t: t * 3, close: g, tilt: 0.34, w: 7 * g, part: "back" }); }, cam);
    return { bloom: 0.8 * g, vig: 0.4 * g, grain: 0.03 * g, fringe: 0.012 * g, sat: 1, knee: 0.85 };
  }],
  // the rings climb it; it goes white; the white stands up
  [1.3, (F, t) => {
    const u = t - 1.3, cam = { x: PUP[0], y: PUP[1] - 14, zoom: mix(2.3, 2.7, ramp(1.3, 2.0, t)), roll: -0.04 * ramp(1.3, 2.0, t) };
    if (t < 2.0) {
      F.sky("DIM", { t, tex: F.plate(t), aa: 0.34, b: [PUP[0], PUP[1], 0, 0], ...cam });
      F.cels((P) => {
        const ringAt = (i, part) => ring(P, { x: PUP[0], y: FEET - 6 - 26 * i * smooth(0, 0.6, u), r: 118 - 16 * i, t: t * (4 + i) * (i % 2 ? -1 : 1), close: 1 - 0.3 * i, tilt: 0.34, w: 10 - 2 * i, part, roll: (i - 1) * 0.16 * u });
        for (let i = 0; i < 3; i++) ringAt(i, "back");
        helix(P, t, smooth(0, 0.45, u), false);
        const w = smooth(0.25, 0.7, u);
        P.fill([[592, 610], [586, 566], [604, 530], [642, 518], [678, 532], [694, 570], [712, 606], [672, 604], [640, 620]], { col: [1.7, 2.3, 2.1], add: 0.5, soft: 8 + 26 * w, a1: w });
        for (let i = 0; i < 3; i++) ringAt(i, "front");
        helix(P, t, smooth(0, 0.45, u), true);
        for (let i = 0; i < 14; i++) { const h = hash(i + 5), v = (h + u * (0.7 + h)) % 1; star(P, 560 + 170 * hash(i), 615 - 190 * v, 9 * (1 - v) * w, [1.6, 2.4, 2.1]); }
      }, cam);
      return { bloom: 1.1, bars: 0.08 * smooth(1.3, 1.7, t), zoomBlur: 0.1 * inCubic(ramp(1.7, 2.0, t)) };
    }
    const g = outCubic(ramp(2.0, 2.4, t)), peel = smooth(2.34, REVEAL, t), k = mix(0.14, 0.52, g), floor = mix(530, 700, g);
    air(F, t * 2, 640, 370, mix(150, 340, g), 1);
    F.cels((P) => {
      const fade = 1 - ramp(2.46, REVEAL - 3 / 24, t);
      ribbons(P, t, floor, k, fade, false);
      P.with(place(640, floor, k), () => P.with(act(t, { x: 640, foot: 1200, top: 30, snap: 4, keys: [[0, 0, 0, 0], [2.0, -0.03, 0.1, 0], [2.42, 0.03, -0.035, 0]] }), () => {
        shape(P, { col: [0.3, 1.6, 1.4], add: 0.7, soft: 60, a1: 0.5 * (1 - peel), wob: 0 });
        const edge = 1240 - 1420 * peel, above = [[-200, -300, 1], [1600, -300, 1], [1600, edge, 1], [-200, edge, 1]];
        if (peel > 0) C.figure(P, { t: twos(t), wind: 2.6, close: 0, expression: "calm", open: 0.05 });
        if (peel < 1) {
          shape(P, { col: "#0b7a70", ink: "#0b7a70", inkW: 34, wob: 4, clip: above });
          for (const q of C.SILHOUETTE) P.fill(q, { col: "#e9fff9", wob: 3, clip: above, rim: "#2fd8c0", rimW: 26, rimDir: [-1, -0.2] });
          for (const i of [0, 1, 2, 8]) P.fill(C.SILHOUETTE[i], { col: "#ffd2a0", wob: 3, clip: above, rim: "#f07a30", rimW: 26, rimDir: [0.9, -0.4] });
          P.fill(C.SILHOUETTE[2], { col: "#f4fffc", wob: 0, clip: above, rim: "#2fd8c0", rimW: 16, rimDir: [-1, 0] });
          // two cel tones and the pup's own face inside the light: the right side of head, trunk, skirt and belly in shade
          strip(P, above.map(([x, y]) => P.bend([[x, y]], 0)[0]), 1, () => { for (const n of [2, 3, 4, 9]) P.fill([[690, 200], [1100, 200], [1100, 1260], [740, 1260], [712, 800]], { col: "#8fdccf", clip: C.SILHOUETTE[n], wob: 0 }); });
          if (edge > 640) P.with((x, y) => [x, y + C.DROP], () => P.with(C.warp, () => { C.eyes(P, { open: 0 }); C.muzzle(P, { t }); }));
        }
        if (peel > 0 && peel < 1) for (let i = 0; i < 26; i++) star(P, 200 + 900 * hash(i + 40), edge + 460 * (hash(i + 41) - 0.5), 8 + 66 * hash(i + 42) ** 3, i % 3 ? [1.6, 2.5, 2.2] : [2.4, 1.3, 0.5], i);
      }));
      ribbons(P, t, floor, k, fade, true);
      racing(P, t, { y: floor - 620 * k, k: 1, near: 300 });
    });
    return { bloom: 1.0 - 0.2 * peel, bars: 0.08, zoomBlur: 0.08 * (1 - peel) };
  }],
  // she is there. seen from the floor, mantle and hair still flying
  [REVEAL, (F, t) => {
    const a = t - REVEAL, cam = { x: 640, y: mix(372, 358, outCubic(a / 1.0)), zoom: mix(1.07, 0.99, outCubic(a / 0.9)), roll: 0.02 };
    well(F, t, { ...cam, zoom: 1 + (cam.zoom - 1) * 0.4 }, { cy: 210, r: 270, close: 0.55 });
    F.cels((P) => {
      ring(P, { x: 640, y: 215, r: 270, t: t * 2, close: 0.55, shape: 0.7, inner: 1 });
      dais(P, 640, 650, 310, t);
      const d = twos(t), cast = posed(d, [[REVEAL, 990, 600, 880, 540, -1.1, 1.05], [2.92, 990, 610, 860, 560, -1.3, 1.05], [3.0, 1070, 340, 1130, 190, 0.6, 1.4], [3.25, 1014, 402, 1052, 270, 0.3, 1.15]]);
      P.with(low(0.09), () => P.with(place(640, 660, 0.5), () => P.with(act(t, { x: 640, foot: 1200, top: 30, snap: 3.5, keys: [[0, 0, 0, 0], [2.75, -0.05, 0.08, -0.02], [3.0, 0.1, -0.02, 0.02], [3.45, 0.03, 0.02, 0]] }), () => {
        const fast = d > 2.95 && d < 3.05;
        C.figure(P, { t: d, wind: 1 + 2.4 * Math.exp(-a * 2.2), close: 0, expression: d < 3.0 ? "focus" : "grin", cast: fast ? { ...cast, k: 0.01 } : cast });
        if (fast) smear(P, [870, 540], [1140, 410], cast.wrist, 110);
      })));
      burst(P, a, 640, 590, 40, 640, "#7ff6e4", 3);
      racing(P, t, { y: 300, k: 0.8 * Math.exp(-a * 1.5), near: 420 });
    }, cam);
    return { flash: a < 1 / 24 ? 0.85 : 0, flashC: [0.85, 1, 0.95], bars: 0.06, bloom: 1.0, zoomBlur: 0.12 * Math.exp(-a * 9) };
  }],
  // the eyes: open, then the two rings in them close
  [3.75, (F, t) => {
    const cam = { x: 640 + 8 * ramp(3.75, 4.75, t), y: 240, zoom: mix(3.6, 4.1, outCubic(ramp(3.75, 4.75, t))), roll: -0.09 };
    air(F, t, 640, 195, 120, 1, { ...cam, zoom: 1.5 });
    const d = twos(t, 24), shut = smooth(4.25, 4.45, d);
    F.cels((P) => {
      P.with(act(t, { x: 640, foot: 700, top: 60, snap: 4, wind: 0, keys: [[0, 0, 0, 0], [3.75, -0.015, 0.03, 0], [4.45, 0.01, -0.025, 0]] }), () => C.head(P, { t: twos(t), expression: d < 4.45 ? "power" : "focus", flat: 0, open: Math.max(0.06, outBack(ramp(3.83, 4.0, d))), dusk: 1, close: shut, glow: 1 + 1.5 * Math.exp(-Math.abs(t - 4.45) * 7), wind: 1.6, look: [0, 0] }));
      if (t > 4.45) for (const x of [570, 710]) star(P, x - 13, 227, 34 * Math.exp(-(t - 4.45) * 9), [2.6, 2.4, 1.6], 0.2);
    }, cam);
    return { bars: 0.14, bloom: 0.9, fade: 1 - smooth(3.75, 3.86, t) };
  }],
  // two hands close the circle
  [4.75, (F, t) => {
    const meet = 5.45, d = twos(t, 24), apart = t < meet ? mix(120, 185, outCubic(ramp(4.75, 5.1, d))) * (1 - inCubic(ramp(5.14, meet, d))) : 0;
    const a = t - meet, cam = { x: 640, y: mix(352, 346, ramp(4.75, 6.3, t)), zoom: t < meet ? 0.95 : mix(1.04, 0.97, outCubic(a * 1.6)), roll: 0.02 };
    air(F, t, 640, 512, 250, smooth(meet, 5.95, t), { ...cam, zoom: 1.15 }, 0.6);
    F.cels((P) => {
      const [pitch] = keyed(d, [[4.75, 0], [5.25, -0.13], [5.38, -0.15], [5.5, 0.09], [5.9, 0.02]]);
      P.with(act(t, { x: 640, foot: 1000, top: 90, snap: 4, keys: [[0, 0, 0, 0], [4.8, -0.045, -0.02, 0], [5.2, -0.075, -0.055, 0], [5.45, 0.06, 0.11, 0], [5.9, 0.015, 0.015, 0]] }), () =>
        C.bust(P, { t: twos(t), expression: d < meet ? "focus" : d < 5.9 ? "shout" : "grin", pitch, hands: "sign", apart, close: t < meet ? 0 : smooth(meet, 5.95, t), wind: 1.3 + 2 * Math.exp(-Math.max(0, a) * 3) * (a > 0) }));
      // the two hands trail their arcs as they drive together
      if (d > 5.2 && d < meet) for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const r = apart + 150 + 46 * i; P.line([[640 + m * (r + 60), 420 - 20 * i], [640 + m * (r + 118), 530], [640 + m * (r + 40), 640 + 22 * i]], [0, 16 - 4 * i, 0], i === 1 ? [2.2, 1.2, 0.35] : [1.5, 2.4, 2.2], { wob: 0 }); }
      // the circle is being written between the two hands before they meet
      if (a < 0) for (let j = 0; j < 5; j++) { const r = 70 + 26 * j, from = t * (j % 2 ? -7 : 9) + j * 2; P.line(Array.from({ length: 12 }, (_, i) => { const an = from + i * 0.24; return [640 + (r + apart * 0.5) * Math.cos(an), 512 + apart * 0.3 + r * 0.8 * Math.sin(an)]; }), [0, 9 - j, 0], j % 2 ? [2.2, 1.2, 0.35] : [0.5, 2.1, 1.9], { wob: 0 }); }
      if (a > 0) { for (const r of [110, 190]) ring(P, { x: 640, y: 512, r: r + 330 * outCubic(a * 1.7), t: t * 3, close: 1, w: 8 * Math.exp(-a * 3.5) }); burst(P, a, 640, 512, 30, 520, "#bffff0", 9); star(P, 640, 512, 320 * Math.exp(-a * 8), [2.4, 2.6, 2.4], 0.3); }
    }, cam);
    if (a > 0) F.sky("SPEED", { t, a: "#d8fff6", aa: 0.8 * (1 - ramp(0.1, 0.6, a)), b: [640, 360, 0.55, 0], blend: "over" });
    return { bars: 0.06, flash: a >= 0 && a < 1 / 24 ? 0.6 : 0, flashC: [0.8, 1, 0.95], zoomBlur: a > 0 ? 0.1 * Math.exp(-a * 9) : 0, bloom: 1.1 };
  }],
  // the well of script, whole; the caster small under loops inside loops
  [6.3, (F, t) => {
    const u = ramp(6.3, 8.5, t), o = outCubic(u), cam = { x: 640, y: mix(420, 360, o), zoom: mix(1.42, 1.0, o) };
    well(F, t, cam, { cy: 232, r: 236, close: 0.8, broke: { 1096: t - 7.2, 196: t - 8.3 } });
    F.cels((P) => {
      const open = outCubic(ramp(6.3, 7.2, t));
      ring(P, { x: 640, y: 232, r: 236 * (0.55 + 0.45 * open), t: t * 1.5, close: 0.72, shape: 0.8, inner: 2 });
      const s1 = twos(t, 24), at = (v) => coil(640, 300, 130 + 200 * outCubic(ramp(6.3, 6.9, s1)), 0.6, -0.35 + 2.4 * (s1 - 6.6) - v * 3.0, 18, s1);
      serpent(P, { at, w: 66, t: s1, open: 0.45 + 0.4 * Math.sin(s1 * 7), cx: 640, cy: 300 });
      dais(P, 640, 640, 190, t);
      // her light falls on the dais
      P.fill([[610, 250, 1], [670, 250, 1], [760, 640], [640, 668], [520, 640]], { col: [0.25, 0.9, 0.8], add: 1, soft: 24, a1: 0.16 });
      const d = twos(t), a = (d - 7.6) * 6, c = d > 7.6 ? 1 : 0;
      const cast = posed(d, [[6.3, 1000, 560, 900, 480, -0.6, 1.2], [6.75, 1000, 560, 910, 470, -0.6, 1.2], [7.0, 970, 610, 830, 560, -1.3, 1.15], [7.08, 970, 610, 820, 570, -1.4, 1.15], [7.17, 1070, 340, 1140, 180, 0.65, 1.6], [7.5, 1014, 402, 1052, 270, 0.3, 1.3]]);
      cast.wrist = [cast.wrist[0] + c * 60 * Math.sin(a), cast.wrist[1] + c * 60 * (1 - Math.cos(a))];
      P.with(place(640, 668, 0.34), () => P.with(act(t, { x: 640, foot: 1200, top: 30, snap: 3.5, keys: [[0, 0, 0, 0], [6.35, 0, 0.05, 0], [6.85, -0.11, 0.1, -0.03], [7.17, 0.16, -0.02, 0.04], [7.65, 0.04, 0.03, 0], [8.1, -0.05, 0.02, -0.02]] }), () => {
        shape(P, { col: [0.4, 1.7, 1.5], add: 0.6, soft: 70, a1: 0.45, wob: 0 });
        const fast = d > 7.1 && d < 7.2;
        C.figure(P, { t: d, wind: 2, expression: d < 7.17 ? "focus" : "power", cast: fast ? { ...cast, k: 0.01 } : cast });
        if (fast) smear(P, [820, 570], [1150, 470], cast.wrist, 140);
      }));
      racing(P, t, { y: 232, k: 0.9, near: 310, n: 40 });
      scroll(P, [[-80, 660], [200, 610], [330, 700], [520, 760]], 58, t * 2);
      scroll(P, [[1360, 560], [1120, 640], [960, 720], [820, 800]], 52, t * 2 + 4);
    }, cam);
    return { bars: 0.05, bloom: 1.05 };
  }],
  // over her shoulder: the loop, still the wrong shape, turning
  [8.5, (F, t) => {
    const u = t - 8.5, cam = { x: 640 + 34 * u, y: 360 - 8 * u, zoom: 1.04 + 0.05 * u, roll: -0.07 };
    air(F, t * 1.4, 800, 290, 250, 0.7, { ...cam, zoom: 1.1 });
    F.cels((P) => {
      scroll(P, [[1360, 40], [1090, 130], [960, 30], [780, 80], [620, -40]], 34, t * 2);
      for (let j = 3; j > 0; j--) ghost(P, 810, 292, 262, (t - j * 0.14) * 3, 0.95, 0.45 - j * 0.1);
      ring(P, { x: 810, y: 292, r: 262, t: t * 3, close: 0.72, shape: 0.95, tilt: 0.82, roll: -0.16, inner: 2, w: 40 });
      racing(P, t * 1.3, { x: 810, y: 292, k: 1, near: 320 });
      const s1 = twos(t, 24), k = smooth(9.05, 9.42, s1) * (1 - smooth(9.62, 9.95, s1));
      const at = lunge((v) => coil(840, 360, 290, 0.74, -2.5 + 2.7 * (s1 - 8.5) - v * 3.6, 20, s1), [1125, 325], k, 0.36);
      serpent(P, { at, w: 74, t: s1, head: 1 + 0.35 * k, open: 0.3 + 0.7 * k, cx: 840, cy: 360 });
    }, cam);
    const fg = { x: 640 - 26 * u, y: 360, zoom: 1.02 + 0.03 * u, roll: -0.07 };
    const d = twos(t), c = d < 9.2 ? 1 : 0;
    const cast = posed(d, [[8.5, 1014, 402, 1052, 270, 0.3, 1.15], [9.05, 1014, 402, 1052, 270, 0.3, 1.15], [9.25, 1010, 610, 1085, 500, 0.15, 1.05], [9.33, 1010, 615, 1085, 510, 0.1, 1.05], [9.42, 1030, 380, 1100, 245, 0.55, 1.4], [9.75, 1010, 400, 1050, 275, 0.3, 1.25]]);
    cast.wrist = [cast.wrist[0] + c * 46 * Math.cos(d * 6), cast.wrist[1] + c * 46 * Math.sin(d * 6)];
    F.cels((P) => P.with((x, y) => { const q = place(400, 1085, 0.8)(1280 - x, y); return [q[0], q[1] + 4 * Math.sin(t * 2), q[2]]; }, () => P.with(act(t, { x: 640, foot: 900, top: 100, snap: 4, keys: [[0, 0, 0, 0], [8.6, -0.03, 0.01, 0], [9.2, 0.09, 0.05, 0], [9.42, -0.1, 0.02, 0], [9.8, -0.03, 0.01, 0]] }), () => {
      const fast = d > 9.38 && d < 9.46;
      back(P, d * 1.5, { cast: fast ? { ...cast, k: 0.01 } : cast, lid: d < 9.3 ? 6 : 17 });
      // drawn in the arm's own mirrored space
      if (fast) P.with((x, y) => [1280 - x, y], () => smear(P, [1085, 500], [1180, 370], cast.wrist, 110));
    })), fg);
    return { bars: 0.08, bloom: 1.0 };
  }],
  // round and round until the shape stops changing: three loops come to one, close, freeze. The loop holds still; she does not
  [10.0, (F, t) => {
    const s = Math.min(t, 11.55), tr = 10 + 1.5 * outCubic((s - 10) / 1.5), calm = smooth(10.15, 11.35, s), merge = smooth(10.5, 11.35, s), close = smooth(10.7, 11.38, s), freeze = outBack(ramp(11.4, 11.62, s));
    const push = ramp(10, 12.2, t), after = smooth(11.4, 12.2, t), cam = { x: mix(640, 620, push) + 50 * after, y: mix(364, 352, push), zoom: mix(1.0, 1.08, push) + 0.09 * after, roll: 0.055 };
    const X = 880, Y = 282, R = 218;
    well(F, tr, { ...cam, zoom: 1 + (cam.zoom - 1) * 0.3 }, { cx: X, cy: Y, r: R + 6, close, scrolls: false, broke: TORN });
    F.cels((P) => {
      if (calm < 1) for (let j = 3; j > 0; j--) ghost(P, X, Y, R, (tr - j * 0.11) * 3, 1 - calm, (0.55 - j * 0.12) * (1 - calm));
      if (merge < 1) for (const [k, dir] of [[0.72, -1], [0.45, 1]]) ring(P, { x: X, y: Y, r: R * mix(k, 1, merge), t: dir * tr * 3.4 + k * 9, close: 0.6 + 0.4 * close, shape: (1 - calm) * 1.3, w: 30 * mix(k, 1, merge) });
      ring(P, { x: X, y: Y, r: R, t: tr * 3, close, shape: 1 - calm, freeze, w: 34 });
      if (t > 11.38 && t < 11.75) ghost(P, X, Y, R + 420 * outCubic((t - 11.38) * 2.6), 0, 0, 0.9 * (1 - ramp(11.38, 11.75, t)));
      // flakes thrown off the freeze, drifting on
      if (freeze > 0) for (let i = 0; i < 60; i++) { const a = hash(i + 7) * 6.283, d = 240 + 330 * hash(i + 8) * outCubic(ramp(11.4, 11.9, s)) + 24 * (t - 11.4); star(P, X + d * Math.cos(a), Y + d * 0.8 * Math.sin(a) + 14 * (t - 11.4) * hash(i), (2 + 9 * hash(i + 9) ** 3) * freeze, [1.4, 2.3, 2.4], hash(i) + t * 0.6); }
      scroll(P, [[1360, 610], [1140, 570], [960, 660], [760, 640], [620, 780]], 46, t * 1.6);
      // the lock flash, then one glint running round the shut band
      if (t > 11.38) {
        const lock = Math.exp(-Math.max(0, t - 11.42) * 8), an = -2.6 + 7.5 * smooth(11.55, 12.2, t);
        if (lock > 0.05) P.line(Array.from({ length: 49 }, (_, i) => [X + R * Math.cos(i * 0.1309), Y + R * Math.sin(i * 0.1309)]), [30 * lock, 30 * lock], [2.4, 2.6, 2.6], { add: 1, soft: 14, wob: 0 });
        if (t > 11.55) { P.line(Array.from({ length: 9 }, (_, i) => [X + R * Math.cos(an - 0.5 + i * 0.0625), Y + R * Math.sin(an - 0.5 + i * 0.0625)]), [0, 16], [2.4, 2.6, 2.4], { wob: 0 }); star(P, X + R * Math.cos(an), Y + R * Math.sin(an), 54, [2.6, 2.7, 2.6], an); }
      }
      // it comes round the same way again, lunges at her palm, and stops there
      const s1 = Math.min(twos(t, 24), 11.42), k = inCubic(ramp(11.02, 11.4, s1)), frost = t < 11.42 ? 0 : 0.34;
      const at = lunge((v) => coil(X, Y, 268 + 24 * k, 0.9, 0.42 - (11.42 - s1) * 3.9 - v * 3.7, 26 * (1 - calm), s1), [1062, 350], k, 0.42);
      // the ring behind it goes dark, so head and neck read in front of the glare
      if (t > 11.3) { const q = [0, 0.08, 0.16, 0.24, 0.32, 0.4].map(at), [hx, hy] = q[0], [bx, by] = at(0.06), l = Math.hypot(hx - bx, hy - by) || 1; P.line([[hx + ((hx - bx) / l) * 130, hy + ((hy - by) / l) * 130], ...q], [90, 190, 130, 30], "#02100f", { soft: 26, a1: 0.82 * smooth(11.3, 11.42, t), wob: 0 }); }
      serpent(P, { at, w: 62, t: s1, head: 1 + 0.65 * k, open: 0.35 + 0.65 * k, frost, cx: X, cy: Y });
      rime(P, at, 62, 0.7 * outBack(ramp(11.42, 11.66, t)));
    }, cam);
    // seen from below her shoulder: nearer at the bottom
    const near = { x: 640 - 14 * push, y: 360 - 6 * push, zoom: 1 + 0.05 * push, roll: 0.02 };
    const d = twos(t), turnIt = d < 11.2 ? 1 : 0, blink = smooth(11.68, 11.78, twos(t, 24)) * (1 - smooth(11.9, 12.0, twos(t, 24)));
    const cast = posed(d, [[10.0, 990, 640, 960, 500, -0.15, 1.15], [11.08, 990, 640, 960, 500, -0.15, 1.15], [11.25, 930, 650, 872, 540, -0.75, 1.05], [11.33, 925, 650, 866, 545, -0.8, 1.05], [11.42, 1040, 570, 1112, 380, 0.3, 1.85], [11.6, 1015, 590, 1062, 400, 0.22, 1.55]]);
    cast.wrist = [cast.wrist[0] + turnIt * 40 * Math.cos(d * 5.5), cast.wrist[1] + turnIt * 34 * Math.sin(d * 5.5)];
    const face = d < 11.33 ? "focus" : d < 11.9 ? "shout" : "grin";
    F.cels((P) => P.with((x, y) => { const k = 0.84 * (1 + 0.12 * ((y - 300) / 500)); return [360 + (x - 640) * k, 345 + (y - 250) * 0.84, k]; }, () =>
      P.with(act(t, { x: 640, foot: 1000, top: 90, snap: 4, keys: [[0, 0, 0, 0], [10.05, 0.025, 0.02, 0], [10.6, -0.02, 0.005, 0], [11.2, -0.1, 0.06, 0], [11.42, 0.13, 0.02, 0], [11.85, 0.06, 0.01, 0]] }), () => {
        const fast = d > 11.3 && d < 11.38;
        C.bust(P, { t: d, expression: face, yaw: 0.34, pitch: -0.07 + 0.05 * after, roll: d < 11.33 ? -0.09 : 0.03, look: [7, -5], hands: "stop", cast: fast ? { ...cast, k: 0.01 } : cast, wind: mix(1.2 + 1.2 * (1 - calm), 0.3, after), open: (d < 11.33 ? 0.62 : d < 11.9 ? 0.96 : 0.8) * (1 - 0.95 * blink), close: merge });
        if (fast) smear(P, [866, 545], [930, 370], [1112, 380], 130);
      })), near);
    return { bars: 0.11, bloom: 1.05 - 0.15 * freeze, sat: mix(1.05, 0.86, smooth(11.4, 11.6, t)), tint: t > 11.4 ? [0.92, 1.02, 1.04] : [1, 1, 1] };
  }],
  // one clap of two half-rings: held wide, drawn back, then driven together in four frames
  [12.2, (F, t) => {
    const d = twos(t, 24), a = t - CLAP;
    const reach = mix(150, 236, outCubic(ramp(12.2, 12.55, d))) + 14 * smooth(12.58, 12.72, d);
    const apart = a >= 0 ? 0 : reach * (1 - ramp(12.7, CLAP, d) ** 2);
    if (a >= 0 && a < 1.5 / 24) return impact(F, a < 0.5 / 24);
    const cam = { x: 640, y: mix(386, 378, ramp(12.2, 13.1, t)), zoom: a >= 0 ? mix(1.14, 1.04, outCubic(a * 4)) : mix(1.0, 1.05, ramp(12.2, CLAP, t)), roll: -0.11 };
    air(F, t, 640, 520, 300, 1, { ...cam, zoom: 1.1 }, 0.6);
    F.cels((P) => {
      const [pitch, roll] = keyed(d, [[12.2, -0.02, 0.04], [12.6, -0.16, 0.1], [12.75, -0.18, 0.11], [CLAP, 0.08, 0.03]]);
      P.with(low(0.12), () => P.with(act(t, { x: 640, foot: 1000, top: 90, snap: 4.5, keys: [[0, 0, 0, 0], [12.25, -0.02, -0.02, 0], [12.55, -0.05, -0.055, 0], [12.9, 0.03, 0.09, 0]] }), () =>
        C.bust(P, { t: twos(t), expression: d > 12.66 ? "shout" : "focus", hands: "clap", apart, close: 1, wind: 1 + 3 * (a > 0), yaw: -0.34, roll, pitch, look: [-5, 3] })));
      // smears trail each hand while it is in flight
      if (a < 0 && d > 12.73) for (const m of [-1, 1]) for (let i = 0; i < 6; i++) {
        const x = 640 + m * (apart + 250), y = 300 + 68 * i + 20 * hash(i + m);
        P.line([[x + m * (150 + 130 * hash(i + 7)), y + 16], [x, y]], [0, i % 2 ? 10 : 24], i % 3 ? [1.5, 2.4, 2.2] : [2.3, 1.3, 0.45], { wob: 0, a1: 0.85 });
      }
      if (a >= 0) for (const y of [225, 655]) { star(P, 640, y, 300 * Math.exp(-a * 7), [2.6, 2.7, 2.5], 0.2); burst(P, a, 640, y, 30, 700, "#fff0c8", 21 + y); }
    }, cam);
    F.sky("SPEED", { t, a: a >= 0 ? "#ffffff" : "#ffb070", aa: a >= 0 ? 0.9 : 0.55 * ramp(12.6, CLAP, t), b: [640, 420, 0.5, 0], blend: "over" });
    return { bars: 0.08, flash: a >= 1.5 / 24 && a < 2.5 / 24 ? 0.9 : 0, flashC: [1, 0.95, 0.85], zoomBlur: a >= 0 ? 0.12 * Math.exp(-a * 10) : 0, bloom: 1.15 };
  }],
  // the frozen loop parts in two and the void with it
  [TEAR, (F, t) => {
    if (t >= 13.5 && t < 13.5 + 1 / 24) return panel(F);
    // wider and wider until the cut: halves, rift and camera never settle
    const a = t - TEAR, open = outCubic(ramp(0, 0.75, a)), more = ramp(13.55, 14.7, t), gap = 30 + 270 * outBack(ramp(0.18, 0.8, a)) + 70 * more;
    const RX = 790, cam = { x: 640, y: 360 - 14 * open - 12 * more, zoom: mix(1.16, 1.02, outCubic(a)) + 0.08 * more, roll: 0.07 + 0.03 * more };
    well(F, t, cam, { cx: RX, cy: 300, r: 250, close: 1, scrolls: false, broke: TORN });
    const w = 16 + 170 * outBack(ramp(0.18, 0.8, a)) + 170 * more;
    F.sky("RIFT", { t, b: [RX, w, 0, 0], ...cam, blend: "over" });
    // three drawings on twos: she is thrown back on herself, flies open, then holds against the pull while it keeps dragging
    const d = twos(t), hit = d >= 13.5, settle = smooth(13.95, 14.25, d);
    const spread = hit ? mix(mix(0.35, 1.06, outBack(ramp(13.5, 13.75, d))), 0.84, settle) + 0.3 * ramp(14.2, 14.7, d) : mix(0.3, 0.05, ramp(TEAR, 13.46, d));
    const lean = hit ? mix(-0.24, -0.13, settle) - 0.06 * ramp(14.2, 14.7, d) : 0.05;
    F.cels((P) => {
      for (const [part, s] of [["left", -1], ["right", 1]]) ring(P, { x: RX + s * gap, y: 300 + 24 * open, r: 230, t: 11.5, close: 1, freeze: 1, part, roll: s * (0.22 * open + 0.2 * more), w: 36 });
      burst(P, a - 0.18, RX, 300, 70, 900, "#e8fffb", 33);
      const ice = (v) => coil(RX, 300, 300, 0.85, 5.6 - v * 3.9), broke = ramp(13.24, 14.7, t);
      serpent(P, { at: ice, head: t < 13.5 ? 1 : 0, w: 66, open: 1, frost: 1, shatter: broke, t: 11.42, cx: RX, cy: 300 });
      if (broke <= 0) rime(P, ice, 66, 1);
      for (let i = 0; i < 46; i++) { const h = hash(i + 500), s = i % 2 ? 1 : -1, v = outCubic(a * (0.5 + h)) + 0.3 * more, x = RX + s * (110 + 640 * v * hash(i + 501)), y = 300 + (hash(i + 502) - 0.5) * 620 + 160 * a * a, r = 7 + 34 * h * h, th = h * 6 + a * 4 * s; P.fill([[x + r * Math.cos(th), y + r * Math.sin(th), 1], [x + r * 0.5 * Math.cos(th + 2), y + r * 0.5 * Math.sin(th + 2), 1], [x + r * 0.8 * Math.cos(th + 3.9), y + r * 0.8 * Math.sin(th + 3.9), 1]], { col: "#0d4a41", ink: "#021210", inkW: 2, rim: "#d8fff6", rimW: 4, rimDir: [-s, -0.3] }); }
      dais(P, 594, 690, 320, t);
      P.fill([[380, 700], [500, 700], [720, 820], [160, 820]], { col: [0.8, 1.1, 1.1], add: 1, soft: 30, a1: 0.35 * open });
      // seen from the floor: the flippers and skirt near and big, the head tipped back, the trunk thrown away from the rift
      P.with(low(0.1), () => P.with(place(606 - 14 * settle, 724 + (hit ? 0 : 26), 0.62), () => P.with(act(t, { x: 640, foot: 1200, top: 30, snap: 4, keys: [[0, 0, 0, 0], [13.1, 0.04, 0.08, 0], [13.5, -0.1, -0.02, -0.03], [13.85, -0.03, 0.06, 0], [14.3, -0.08, 0.01, -0.02]] }), () => {
        for (const q of C.BODY) P.fill(q, { col: [0.3, 1.5, 1.3], add: 0.7, soft: 55, a1: 0.4, wob: 0 });
        C.figure(P, { t: d * 1.7, wind: hit ? 5 - 1.2 * settle : 2, expression: hit ? "shout" : "power", open: hit ? 1 : 0.25, pose: "tear", spread, lean, pitch: hit ? -0.16 + 0.09 * settle : 0.12 });
      })));
    }, cam);
    F.sky("SPEED", { t, a: "#eafffa", aa: 0.55 * (1 - ramp(0.3, 1.2, a)), b: [RX, 330, 0.6, 0], blend: "over" });
    return { bars: 0.05, bloom: 1.15, zoomBlur: 0.08 * Math.exp(-Math.max(0, t - 13.5) * 7) * (t >= 13.5) };
  }],
  // after: close, the torn void at her back, frost falling; the eyes come to rest
  [14.7, (F, t) => {
    const u = ramp(14.7, 15.8, t), d = twos(t), cam = { x: mix(520, 544, u), y: 232, zoom: mix(1.08, 1.18, outCubic(u)), roll: -0.07 };
    const bg = { ...cam, zoom: 1 + (cam.zoom - 1) * 0.5 };
    air(F, t, 350, 250, 300, 1, bg, 0.4);
    F.sky("RIFT", { t, b: [330, 190, 0, 0], ...bg, blend: "over" });
    F.cels((P) => {
      ring(P, { x: 260, y: 270, r: 330, t: 11.5, close: 1, freeze: 1, part: "left", w: 34 });
      // what is left of it, coming down
      serpent(P, { at: (v) => coil(820, 80 + 110 * (t - 14.7), 260, 0.7, 0.3 - v * 2.6), w: 54, open: 0.8, frost: 1, shatter: 0.3 + 0.2 * (t - 14.7), t: 11.42, cx: 800, cy: 200 });
    }, bg);
    F.cels((P) => {
      const [yaw, pitch, roll] = keyed(d, [[14.7, 0.12, -0.06, 0.03], [14.95, 0.16, -0.05, 0.02], [15.25, 0.42, 0.13, -0.08], [15.8, 0.38, 0.08, -0.05]]);
      P.with(act(t, { x: 640, foot: 1000, top: 90, snap: 1.8, keys: [[0, 0, 0, 0], [14.75, -0.05, -0.03, 0], [15.15, 0.035, 0.045, 0], [15.5, 0.02, 0.01, 0]] }), () =>
        C.bust(P, { t: d, expression: "calm", yaw, pitch, roll, open: 1 - 0.95 * smooth(14.95, 15.15, d) * (1 - smooth(15.35, 15.55, d)), wind: 2.2 - u, glow: 1, rim: "#e9fff8" }));
      for (let i = 0; i < 40; i++) { const h = hash(i + 800); star(P, 320 + 760 * hash(i + 801) + 14 * Math.sin(t * 3 + i), (90 + 560 * hash(i + 802) + (t - 14.7) * (40 + 90 * h)) % 620, 2 + 8 * h * h * h, [1.6, 2.3, 2.3], h * 3 + t); }
    }, cam);
    return { bars: 0.11, bloom: 1.0, tint: [1.03, 1, 0.97], flash: smooth(15.55, 15.8, t) * 0.9, flashC: [0.95, 1, 0.98] };
  }],
  // daylight. She stands on the pup's spot, turns to light, and unwinds in rings of writing, from the pup's face outward
  [15.8, (F, t) => {
    const a = t - 15.8, out = smooth(0.35, 1.1, a), cam = { x: mix(PUP[0], 640, out), y: mix(PUP[1] - 70, 360, out), zoom: mix(1.9, 1, out) };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    if (t < HOME) {
      const floorRing = (P, part) => { if (a < 0.8) ring(P, { x: PUP[0], y: FEET + 6, r: 150, t: t * 4, close: 1, tilt: 0.3, w: 11 * (1 - smooth(0.6, 0.8, a)), part, cut: a > 0.4 && part === "back" ? PUP_CUT : undefined }); };
      const lit = smooth(0.18, 0.38, a);
      const figure = (P) => P.with(place(PUP[0], FEET + 8, 0.26), () => P.with(act(t, { x: 640, foot: 1200, top: 30, snap: 4, keys: [[0, 0, 0, 0], [15.8, 0, 0.09, 0], [16.05, 0.03, -0.02, 0]] }), () => { if (lit < 1) C.figure(P, { t: twos(t), expression: "calm", wind: 2 }); if (lit > 0) { shape(P, { col: "#14808a", ink: "#14808a", inkW: 26, a1: lit, wob: 0 }); shape(P, { col: "#d8fff4", a1: lit, wob: 0 }); for (let i = 0; i < 18; i++) glyph(P, 520 + 120 * (i % 3) + 40 * hash(i), 150 + 56 * i, 62, 0.3 * (hash(i + 2) - 0.5), i * 11, i % 3 ? "#14808a" : "#c9602c", 9, { a1: lit }); } }));
      F.cels((P) => { floorRing(P, "back"); if (a < 0.4) figure(P); }, cam);
      // nine slanted strips from crown to flippers, those over the pup first; a layer each, so the points fit
      const H = 38, order = [8, 7, 6, 5, 4, 2, 0, 1, 3];
      if (a >= 0.4) for (let i = 0; i < 9; i++) {
        const u = ramp(0.42 + 0.034 * order[i], 0.66 + 0.042 * order[i], a);
        if (u >= 1) continue;
        const top = 310 + i * H, cy = top + H / 2, dir = order[i] % 2 ? -1 : 1, turn = dir * 0.55 * u, c = Math.cos(turn), sn = Math.sin(turn);
        const fly = (x, y) => { const dx = x - 640, dy = (y - cy) * (1 - 0.6 * u); return [640 + dx * c - dy * sn + dir * 660 * u * u, cy + dx * sn + dy * c + (cy - 560) * 1.4 * u, 1]; };
        const edge = (x, y) => fly(x, y - 0.1 * (x - 640));
        // the outer strips reach far enough to take the crown and the flippers with them
        const y0 = i ? top : 200, y1 = i < 8 ? top + H + 0.6 : 760, quad = [edge(300, y0), edge(1000, y0), edge(1000, y1), edge(300, y1)];
        F.cels((P) => {
          strip(P, quad, 1 - smooth(0.6, 1, u), () => P.with(u > 0 ? fly : (x, y) => [x, y], () => figure(P)));
          if (u > 0) {
            for (const y of [top, top + H]) P.line([edge(524, y), edge(640, y), edge(756, y)], [0, 5, 0], i % 2 ? "#14808a" : "#c9602c", { a1: 1 - u });
            for (let j = 0; j < 7; j++) { const [x, y] = edge(550 + 30 * j, cy); glyph(P, x, y, 17, turn, i * 7 + j, j % 3 ? "#14808a" : "#c9602c", 3, { a1: 1 - u }); }
          }
        }, cam);
      }
      F.cels((P) => {
        floorRing(P, "front");
        for (let i = 0; i < 24; i++) { const h = hash(i + 900), v = ramp(0.45, 1.15, a), x = PUP[0] + (hash(i + 901) - 0.5) * 760 * outCubic(v), y = PUP[1] - 60 - 300 * hash(i + 902) * outCubic(v) + 200 * v * v, r = (6 + 20 * h) * (1 - v); if (r > 1 && v > 0) glyph(P, x, y, r * 1.5, h * 6 + t * 3, i, i % 3 ? [0.3, 1.6, 1.4] : [2.0, 0.9, 0.3], 2.4); }
      }, cam);
    }
    const q = 1 - smooth(0.6, 1.15, a);
    return { flash: 0.9 * (1 - smooth(0, 0.3, a)) + 0.4 * Math.max(0, 1 - Math.abs(a - 0.42) * 14), flashC: [0.95, 1, 0.98], bloom: 0.9 * q, vig: 0, grain: 0.025 * q, fringe: 0, sat: 1, knee: 1.05 };
  }],
];

// the island round the pup cools and darkens a little, in two hard steps; the pup itself is left as it was
const DIM = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 c = texture(uTex, uv).rgb; vec2 d = (p - uB.xy) * vec2(1., 1.35);
  float r = length(d) + 26. * (fbm(p * .012 + vec2(uT * .3, 0.)) - .5);
  float k = smoothstep(110., 330., r);
  o = vec4(mix(c, c * vec3(.14, .42, .4) + vec3(0., .02, .02), k * min(1., uA.a * 2.4)), 1);
}`;

export const load = async (F) => {
  F.shader("RINGSKY", RINGSKY);
  F.shader("GLASS", GLASS);
  F.shader("RIFT", RIFT);
  F.shader("DIM", DIM);
  // plates 22 and 23 were shot washed out: the loop stops short of them
  await F.loadPlates("p-aether-lang", 22);
};
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.8 || (t > 11.5 && t < 12.2) ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
