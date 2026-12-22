// Aether-Lang: the Ringwright. The pup is ringed in writing and stands up a caster; two hands close a circle and the well of script
// opens; the loop turns until its shape stops changing, freezes, and one clap of two half-rings tears the void. Then the pup.
import * as C from "../cast/ringwright.js";
import { ring, RINGSKY } from "../cast/ringwright-ring.js";
import { dais, GLASS, hall, racing, RIFT, scroll } from "../cast/ringwright-hall.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { openHand } from "../cast/ringwright-hands.js";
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

// the figure as one flat colour, for the light she stands up out of
function shape(P, o) { for (const q of C.SILHOUETTE) P.fill(q, o); }
// her from behind, mirrored: the white pup's head and neck, one mass of copper hair from crown to tail, the loop tied on it
function back(P, t) {
  const RIMS = ["#5ff5dc", "#ff9a50"], sway = (i) => 7 * Math.sin(t * 3 + i);
  const part = (q, col, side) => P.fill(q, { col, ink: "#010605", inkW: 5, rim: RIMS[side], rimW: 12, rimDir: [side ? 0.9 : -0.9, -0.45], tex: 0.4 });
  const [, , skull, torso, skirt, coatR, coatL, armUp, armDown] = C.SILHOUETTE.map((q) => q.map(([x, y, c]) => [x, y - C.DROP, c]));
  P.with((x, y) => [1280 - x, y], () => {
    part(coatR, "#0f5a54", 0); part(coatL, "#0c1a18", 1); part(armUp, "#153630", 0); part(armDown, "#153630", 1); part(skirt, "#081210", 1); part(torso, "#0b1d19", 0);
    openHand(P, 1054, 268, { ang: 0.3, k: 1.15, side: -1, rim: RIMS[0], inkW: 5 });
    openHand(P, 214, 686, { ang: -2.4, k: 0.9, rim: RIMS[1], inkW: 5 });
    for (const [x, y] of [[1052, 276], [222, 672]]) P.line([[x - 34, y - 10], [x, y + 6], [x + 34, y - 4]], [15, 15, 15], "#c8902f");
  });
  // whiskers past the cheeks, then the white head and neck
  for (const m of [1, -1]) for (let i = 0; i < 3; i++) P.line([[640 + m * 128, 270 + 14 * i], [640 + m * 170, 266 + 20 * i + sway(i) * 0.4], [640 + m * 202, 274 + 28 * i + sway(i + 2)]], [4, 2.6, 0], "#dff8f2");
  P.fill(skull, { col: "#c4d3e8", ink: "#010605", inkW: 5, rim: RIMS[0], rimW: 14, rimDir: [-0.9, -0.3] });
  P.fill([[700, 130], [820, 130], [820, 450], [640, 450], [690, 380], [736, 300]], { col: "#7f97bd", clip: skull });
  // the mantle falls from the shoulders across the back, ringed along its hem
  const cape = [[500, 390, 1], [640, 372], [792, 396, 1], [880, 520], [960, 700], [1060 + sway(0), 860, 1], [920, 830], [830 + sway(1), 900, 1], [720, 800], [600 + sway(2), 860, 1], [540, 760], [470, 600], [452, 470]];
  P.fill(cape, { col: "#127068", col2: "#05302e", grad: [640, 420, 760, 860], hard: 0.6, jag: 20, ink: "#010605", inkW: 5, tex: 0.3, rim: RIMS[0], rimW: 12, rimDir: [-0.9, -0.4] });
  for (const f of [[[560, 420], [600, 620], [590, 840]], [[720, 420], [800, 620], [850, 860]], [[780, 440], [890, 640], [1020, 840]]]) P.line(f, [0, 14, 0], "#021a18", { clip: cape });
  P.line([[540, 748], [650, 786], [760, 772], [860, 826], [1050, 848]], [12, 12, 12], "#c8902f", { clip: cape });
  for (let i = 0; i < 8; i++) glyph(P, 560 + i * 56, 764 + 16 * Math.sin(i), 28, 0.1, i, "#e6d2ae", 4, { clip: cape });
  P.with(C.warp, () => hairFromBehind(P, t, RIMS));
}
function hairFromBehind(P, t, RIMS) {
  const sway = (i) => 7 * Math.sin(t * 3 + i);
  C.tail(P, { t, wind: 1.4 });
  // one mass: it covers the skull from the hairline and runs down the middle of the mantle into points
  const hair = [[640, 94], [696, 102], [722, 140], [724, 204], [710, 280], [694, 350], [720, 430], [766 + sway(1), 540], [736 + sway(2), 660, 1], [694, 560], [664 + sway(3), 730, 1], [628, 590], [574 + sway(4), 676, 1], [576, 540], [524 + sway(5), 590, 1], [552, 440], [590, 352], [576, 280], [558, 204], [562, 140], [588, 102]];
  P.fill(hair, { col: "#d4552c", col2: "#93291f", grad: [600, 150, 700, 520], hard: 0.55, jag: 24, ink: "#120608", inkW: 5, tex: 0.3, rim: RIMS[0], rimW: 12, rimDir: [-0.9, -0.3] });
  P.fill([[690, 120], [760, 190], [752, 300], [722, 380], [720, 450], [760, 560], [724, 640], [690, 520], [690, 380], [712, 260]], { col: "#5c1622", clip: hair });
  for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; P.line([[646 + u * 20, 140], [646 + u * 210, 232], [646 + u * 150, 370], [646 + u * 190 + sway(i), 500], [646 + u * 230 + sway(i + 2), 590 + 40 * hash(i)]], [0, 9, 7, 5, 0], i % 2 ? "#f5914a" : "#4c1022", { clip: hair }); }
  P.line([[540, 214], [590, 176], [650, 166], [710, 180], [752, 222]], [0, 24, 0], "#ffd9a2", { clip: hair });
  // the loop rises from a tie on the crown
  C.loop(P, { t });
  const tie = [[592, 128], [646, 118], [694, 126], [690, 164], [644, 176], [598, 166]];
  P.fill(tie, { col: "#d99c31", col2: "#7b4a15", grad: [600, 120, 690, 176], ink: "#120608", inkW: 5, rim: "#ffe7a3", rimW: 6 });
  for (const x of [616, 646, 674]) P.line([[x - 6, 122], [x + 4, 148], [x - 2, 174]], [6, 8, 6], "#0b5a5c", { clip: tie });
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

// ropes of writing that wind up round her as far as the collar: twisted ribbon, dark face behind, lit face in front
function ribbons(P, t, floor, k, fade, front) {
  if (fade <= 0.25) return;
  const rise = smooth(2.0, 2.3, t);
  for (let j = 0; j < 3; j++) {
    const col = j === 1 ? ["#8ffff0", "#14808a"] : ["#ffb066", "#a8381c"];
    let run = [];
    const out = () => {
      if (run.length > 3) {
        const top = run.map((p) => [p.x, p.y - p.w]), bot = run.map((p) => [p.x, p.y + p.w]).reverse();
        for (const q of [top[0], top[top.length - 1], bot[0], bot[bot.length - 1]]) q.push(1);
        P.fill([...top, ...bot], { col: front ? col[0] : col[1], ink: "#04141a", inkW: 3 * fade, wob: 0 });
        for (let i = 2; i < run.length - 1; i += 3) if (run[i].w > 5) glyph(P, run[i].x, run[i].y, run[i].w * 1.3, Math.atan2(run[i + 1].y - run[i - 1].y, run[i + 1].x - run[i - 1].x) + (front ? 3.1416 : 0), i * 5 + j, front ? "#04141a" : col[0], 2.2);
      }
      run = [];
    };
    for (let i = 0; i <= 44; i++) {
      const v = i / 44, a = v * 10 + t * 8 + j * 2.1, R = mix(720, 420, v) * k;
      const p = { x: 640 + R * Math.cos(a), y: floor - (v * 500 + 60 * j) * k * rise + R * 0.28 * Math.sin(a), w: (4 + 56 * k * Math.sin(3.14 * v)) * fade * (0.5 + 0.5 * Math.abs(Math.sin(a * 0.5 + j))) };
      if (Math.sin(a) > 0 === front) run.push(p); else out();
    }
    out();
  }
}

// the outline the loop had a moment ago
function ghost(P, x, y, r, t, shapeK, a1) {
  const q = Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * 6.283, k = r * (1 + shapeK * (0.17 * Math.sin(3 * a + t * 2.3) + 0.1 * Math.sin(5 * a - t * 3.4))); return [x + k * Math.cos(a), y + k * Math.sin(a)]; });
  P.line(q, [3.4, 3.4], [0.5, 1.7, 1.5], { a1, wob: 0 });
}

// the well of script: air, black glass, steles
function well(F, t, cam, o = {}) {
  const { cx = 640, cy = 240, r = 250, close = 0.7 } = o;
  air(F, t, cx, cy, r, close, cam, 0.9);
  F.sky("GLASS", { t, a: TEAL, b: [640, 612, 0, 0], ...cam, blend: "over" });
  F.cels((P) => hall(P, t, o), cam);
}

// two drawings in two tones: the hands drive the two halves of the loop together, black on cream, then copper on black
const half = (s, gap, r0, r1) => { const at = (i, r) => { const a = -1.571 + (i / 16) * 3.1416; return [640 + s * (gap + r * Math.cos(a)), 380 + r * Math.sin(a), 1]; }; return [...Array.from({ length: 17 }, (_, i) => at(i, r1)), ...Array.from({ length: 17 }, (_, i) => at(16 - i, r0))]; };
function halves(P, gap, ink, mark, o = {}) {
  for (const s of [-1, 1]) {
    openHand(P, 640 + s * (gap + 90), 580, { ang: -0.12 * s, k: 1.35, side: -s, solid: ink });
    P.fill(half(s, gap, 222, 296), { col: ink, ink: mark, inkW: o.edge ?? 5, wob: 2 });
    for (let i = 0; i < 13; i++) { const a = -1.45 + i * 0.242; glyph(P, 640 + s * (gap + 259 * Math.cos(a)), 380 + 259 * Math.sin(a), 46, (a + 1.571) * s, i * 5 + (s > 0 ? 3 : 0), mark, 7); }
  }
}
function impact(F, first) {
  const bg = first ? "#f6ecd4" : "#04100e", ink = first ? "#06100e" : "#f08a3a", core = first ? "#c9481f" : "#f6ecd4";
  F.cels((P) => {
    P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: bg, wob: 0 });
    for (let i = 0; i < 54; i++) { const a = (i / 54) * 6.283 + 0.09 * hash(i), r0 = 380 + 240 * hash(i + 3), w = 0.008 + 0.03 * hash(i + 9) ** 2; P.fill([[640 + r0 * Math.cos(a), 380 + r0 * Math.sin(a), 1], [640 + 1100 * Math.cos(a - w), 380 + 1100 * Math.sin(a - w), 1], [640 + 1100 * Math.cos(a + w), 380 + 1100 * Math.sin(a + w), 1]], { col: ink, wob: 0 }); }
    const gap = first ? 46 : 0;
    // the hands are solid shapes behind the arcs
    for (const s of [-1, 1]) P.with((x, y) => [x, y], () => { const q = [640 + s * (gap + 90), 580]; P.fill([[q[0] - 52, q[1], 1], [q[0] + 52, q[1], 1], [q[0] + s * 260, 860, 1], [q[0] + s * 120, 860, 1]], { col: ink, wob: 0 }); });
    halves(P, gap, ink, first ? "#f6ecd4" : "#04100e", { edge: 5 });
    // the line where the two palms press together
    P.line([[640, 420], [640, 520], [640, 660]], [0, 13, 4], first ? "#f6ecd4" : "#04100e", { wob: 0 });
    // where they meet, top and bottom, and the letters knocked loose
    for (const y of [380 - 259, 380 + 259]) P.fill(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.283, k = i % 2 ? 24 : (first ? 80 : 190) * (0.5 + 0.5 * hash(i + y)); return [640 + k * Math.cos(a), y + k * Math.sin(a), 1]; }), { col: core, ink, inkW: 4, wob: 0 });
    for (let i = 0; i < 26; i++) { const a = hash(i + 61) * 6.283, d = 90 + (first ? 90 : 260) * hash(i + 62); glyph(P, 640 + d * Math.cos(a) * 1.3, 380 + d * Math.sin(a) * 0.8, 20 + 36 * hash(i + 63), a, i, i % 3 ? core : ink, 6); }
  }, { x: 640, y: 372, roll: first ? -0.08 : 0.08, zoom: first ? 0.98 : 1.1 });
  return { bloom: 0, grain: 0.05, vig: 0.2, fringe: 0.02, bars: 0.1 };
}
// the hit after the tear: a white ground, her black shape, and the two halves as clean arcs
function panel(F) {
  F.cels((P) => {
    P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#f4fbf6", wob: 0 });
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283 + 0.1 * hash(i), r0 = 470 + 200 * hash(i + 3); P.fill([[640 + r0 * Math.cos(a), 400 + r0 * Math.sin(a), 1], [640 + 1100 * Math.cos(a - 0.012), 400 + 1100 * Math.sin(a - 0.012), 1], [640 + 1100 * Math.cos(a + 0.012), 400 + 1100 * Math.sin(a + 0.012), 1]], { col: "#04100e", wob: 0 }); }
    for (const s of [-1, 1]) { P.fill(half(s, 130, 262, 320), { col: "#04100e", wob: 0 }); P.fill(half(s, 130, 232, 244), { col: "#04100e", wob: 0 }); }
    P.with(place(640, 640, 0.42), () => {
      for (const m of [-1, 1]) { P.line([[640 + m * 196, 712], [640 + m * 352, 674], [640 + m * 470, 550]], [100, 96, 62], "#04100e", { wob: 0 }); C.openHand(P, 640 + m * 470, 550, { ang: 0.85 * m, k: 1.5, side: -m, solid: "#04100e" }); }
      for (const q of C.BODY) P.fill(q, { col: "#04100e", ink: "#04100e", inkW: 26 });
      for (const q of [...C.SILHOUETTE.slice(5, 7), ...C.SILHOUETTE.slice(9), ...C.SILHOUETTE.slice(3, 5), C.SILHOUETTE[1], C.SILHOUETTE[2], C.SILHOUETTE[0]]) P.fill(q, { col: "#04100e", ink: "#f4fbf6", inkW: 9, inkV: 0.3 });
      // eyes and nose keep it the pup even as a shadow
      for (const m of [-1, 1]) P.fill(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283; return [640 + m * 70 + 40 * Math.cos(a), 491 + 40 * Math.sin(a) + (Math.sin(a) < 0 ? -m * Math.cos(a) * 16 : 0)]; }), { col: "#f4fbf6", wob: 0 });
      P.fill([[614, 514, 1], [666, 514, 1], [640, 540]], { col: "#f4fbf6" });
      for (const q of [[[520, 644], [600, 690], [640, 740], [680, 690], [760, 644]], [[500, 940], [640, 966], [780, 940]]]) P.line(q, [0, 16, 0], "#f4fbf6");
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
      P.with(place(640, floor, k), () => {
        shape(P, { col: [0.3, 1.6, 1.4], add: 0.7, soft: 60, a1: 0.5 * (1 - peel), wob: 0 });
        const edge = 1240 - 1420 * peel, above = [[-200, -300, 1], [1600, -300, 1], [1600, edge, 1], [-200, edge, 1]];
        if (peel > 0) C.figure(P, { t: twos(t), wind: 2.6, close: 0, expression: "calm", open: 0.05 });
        if (peel < 1) {
          shape(P, { col: "#0b7a70", ink: "#0b7a70", inkW: 34, wob: 4, clip: above });
          for (const q of C.SILHOUETTE) P.fill(q, { col: "#e9fff9", wob: 3, clip: above, rim: "#2fd8c0", rimW: 26, rimDir: [-1, -0.2] });
          for (const i of [0, 1, 2, 8]) P.fill(C.SILHOUETTE[i], { col: "#ffd2a0", wob: 3, clip: above, rim: "#f07a30", rimW: 26, rimDir: [0.9, -0.4] });
          P.fill(C.SILHOUETTE[2], { col: "#f4fffc", wob: 0, clip: above, rim: "#2fd8c0", rimW: 16, rimDir: [-1, 0] });
          // the pup is already in there: closed eyes and nose
          for (const m of [-1, 1]) P.line([[640 + m * 36, 488], [640 + m * 70, 506], [640 + m * 106, 488]], [5, 15, 5], "#14808a", { clip: above });
          P.fill([[612, 520, 1], [668, 520, 1], [640, 548]], { col: "#14808a", clip: above });
        }
        if (peel > 0 && peel < 1) for (let i = 0; i < 26; i++) star(P, 200 + 1100 * hash(i + 40), edge + 70 * (hash(i + 41) - 0.5), 20 + 60 * hash(i + 42) ** 2, i % 3 ? [1.6, 2.5, 2.2] : [2.4, 1.3, 0.5], i);
      });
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
      P.with(low(0.09), () => P.with(place(640, 660, 0.5), () => C.figure(P, { t: twos(t), wind: 1 + 2.4 * Math.exp(-a * 2.2), close: 0, expression: "power" })));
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
      C.head(P, { t: twos(t), expression: "power", dusk: 1, open: Math.max(0.06, outBack(ramp(3.83, 4.0, d))), close: shut, glow: 1 + 1.5 * Math.exp(-Math.abs(t - 4.45) * 7), wind: 1.6, look: [0, 0] });
      if (t > 4.45) for (const x of [570, 710]) star(P, x - 13, 227, 34 * Math.exp(-(t - 4.45) * 9), [2.6, 2.4, 1.6], 0.2);
    }, cam);
    return { bars: 0.14, bloom: 0.9, fade: 1 - smooth(3.75, 3.86, t) };
  }],
  // two hands close the circle
  [4.75, (F, t) => {
    const meet = 5.45, d = twos(t, 24), apart = t < meet ? mix(120, 185, outCubic(ramp(4.75, 5.1, d))) * (1 - inCubic(ramp(5.14, meet, d))) : 0;
    const a = t - meet, cam = { x: 640, y: mix(352, 346, ramp(4.75, 6.3, t)), zoom: t < meet ? 0.95 : mix(1.04, 0.97, outCubic(a * 1.6)), roll: 0.02 };
    air(F, t, 640, 512, 250, smooth(meet, 5.95, t), { ...cam, zoom: 1.15 });
    F.cels((P) => {
      C.bust(P, { t: twos(t), expression: "power", hands: "sign", apart, close: t < meet ? 0 : smooth(meet, 5.95, t), wind: 1.3 + 2 * Math.exp(-Math.max(0, a) * 3) * (a > 0) });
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
    well(F, t, cam, { cy: 232, r: 236, close: 0.8 });
    F.cels((P) => {
      const open = outCubic(ramp(6.3, 7.2, t));
      ring(P, { x: 640, y: 232, r: 236 * (0.55 + 0.45 * open), t: t * 1.5, close: 0.72, shape: 0.8, inner: 2 });
      dais(P, 640, 640, 190, t);
      // her light falls on the dais
      P.fill([[610, 250, 1], [670, 250, 1], [760, 640], [640, 668], [520, 640]], { col: [0.25, 0.9, 0.8], add: 1, soft: 24, a1: 0.16 });
      P.with(place(640, 662, 0.3), () => {
        shape(P, { col: [0.4, 1.7, 1.5], add: 0.6, soft: 70, a1: 0.45, wob: 0 });
        shape(P, { col: "#8ffff0", ink: "#8ffff0", inkW: 26, wob: 0 });
        C.figure(P, { t: twos(t), wind: 2 });
      });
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
    }, cam);
    const fg = { x: 640 - 26 * u, y: 360, zoom: 1.02 + 0.03 * u, roll: -0.07 };
    F.cels((P) => P.with((x, y) => { const q = place(400, 1085, 0.8)(1280 - x, y); return [q[0], q[1] + 4 * Math.sin(t * 2), q[2]]; }, () => back(P, twos(t) * 1.5)), fg);
    return { bars: 0.08, bloom: 1.0 };
  }],
  // round and round until the shape stops changing: three loops come to one, close, freeze. The loop holds still; she does not
  [10.0, (F, t) => {
    const s = Math.min(t, 11.55), tr = 10 + 1.5 * outCubic((s - 10) / 1.5), calm = smooth(10.15, 11.35, s), merge = smooth(10.5, 11.35, s), close = smooth(10.7, 11.38, s), freeze = outBack(ramp(11.4, 11.62, s));
    const push = ramp(10, 12.2, t), cam = { x: mix(640, 620, push), y: mix(364, 352, push), zoom: mix(1.0, 1.1, push), roll: 0.055 };
    const X = 880, Y = 282, R = 218;
    well(F, tr, { ...cam, zoom: 1 + (cam.zoom - 1) * 0.3 }, { cx: X, cy: Y, r: R + 6, close, scrolls: false });
    F.cels((P) => {
      if (calm < 1) for (let j = 3; j > 0; j--) ghost(P, X, Y, R, (tr - j * 0.11) * 3, 1 - calm, (0.55 - j * 0.12) * (1 - calm));
      if (merge < 1) for (const [k, dir] of [[0.72, -1], [0.45, 1]]) ring(P, { x: X, y: Y, r: R * mix(k, 1, merge), t: dir * tr * 3.4 + k * 9, close: 0.6 + 0.4 * close, shape: (1 - calm) * 1.3, w: 30 * mix(k, 1, merge) });
      ring(P, { x: X, y: Y, r: R, t: tr * 3, close, shape: 1 - calm, freeze, w: 34 });
      if (t > 11.38 && t < 11.75) ghost(P, X, Y, R + 420 * outCubic((t - 11.38) * 2.6), 0, 0, 0.9 * (1 - ramp(11.38, 11.75, t)));
      // flakes thrown off the freeze, drifting on
      if (freeze > 0) for (let i = 0; i < 60; i++) { const a = hash(i + 7) * 6.283, d = 240 + 330 * hash(i + 8) * outCubic(ramp(11.4, 11.9, s)) + 24 * (t - 11.4); star(P, X + d * Math.cos(a), Y + d * 0.8 * Math.sin(a) + 14 * (t - 11.4) * hash(i), (2 + 9 * hash(i + 9) ** 3) * freeze, [1.4, 2.3, 2.4], hash(i) + t * 0.6); }
      scroll(P, [[1360, 610], [1140, 570], [960, 660], [760, 640], [620, 780]], 46, t * 1.6);
    }, cam);
    // seen from below her shoulder: nearer at the bottom
    const near = { x: 640 - 14 * push, y: 360 - 6 * push, zoom: 1 + 0.05 * push, roll: 0.02 };
    F.cels((P) => P.with((x, y) => { const k = 0.84 * (1 + 0.12 * ((y - 300) / 500)); return [360 + (x - 640) * k, 345 + (y - 250) * 0.84, k]; }, () =>
      C.bust(P, { t: twos(t), expression: "power", yaw: 0.34, pitch: -0.07, roll: -0.05, look: [7, -5], hands: "stop", wind: 1.2 + 1.2 * (1 - calm), close: merge })), near);
    return { bars: 0.11, bloom: 1.05 - 0.15 * freeze, sat: mix(1.05, 0.86, smooth(11.4, 11.6, t)), tint: t > 11.4 ? [0.92, 1.02, 1.04] : [1, 1, 1] };
  }],
  // one clap of two half-rings: held wide, drawn back, then driven together in four frames
  [12.2, (F, t) => {
    const d = twos(t, 24), a = t - CLAP;
    const reach = mix(150, 236, outCubic(ramp(12.2, 12.55, d))) + 14 * smooth(12.58, 12.72, d);
    const apart = a >= 0 ? 0 : reach * (1 - ramp(12.7, CLAP, d) ** 2);
    if (a >= 0 && a < 1.5 / 24) return impact(F, a < 0.5 / 24);
    const cam = { x: 640, y: mix(334, 330, ramp(12.2, 13.1, t)), zoom: a >= 0 ? mix(1.05, 0.96, outCubic(a * 4)) : mix(0.93, 0.96, ramp(12.2, CLAP, t)), roll: -0.03 };
    air(F, t, 640, 520, 300, 1, { ...cam, zoom: 1.1 });
    F.cels((P) => {
      C.bust(P, { t: twos(t), expression: t > 12.66 ? "shout" : "power", hands: "clap", apart, close: 1, wind: 1 + 3 * (a > 0), pitch: -0.05 * ramp(12.3, CLAP, t) });
      // smears trail each hand while it is in flight
      if (a < 0 && d > 12.73) for (const m of [-1, 1]) for (let i = 0; i < 6; i++) {
        const x = 640 + m * (apart * 2.1 + 130), y = 250 + 68 * i + 20 * hash(i + m);
        P.line([[x + m * (150 + 130 * hash(i + 7)), y + 16], [x, y]], [0, i % 2 ? 10 : 24], i % 3 ? [1.5, 2.4, 2.2] : [2.3, 1.3, 0.45], { wob: 0, a1: 0.85 });
      }
      if (a >= 0) for (const y of [165, 635]) { star(P, 640, y, 300 * Math.exp(-a * 7), [2.6, 2.7, 2.5], 0.2); burst(P, a, 640, y, 30, 700, "#fff0c8", 21 + y); }
    }, cam);
    F.sky("SPEED", { t, a: a >= 0 ? "#ffffff" : "#ffb070", aa: a >= 0 ? 0.9 : 0.55 * ramp(12.6, CLAP, t), b: [640, 420, 0.5, 0], blend: "over" });
    return { bars: 0.08, flash: a >= 1.5 / 24 && a < 2.5 / 24 ? 0.9 : 0, flashC: [1, 0.95, 0.85], zoomBlur: a >= 0 ? 0.12 * Math.exp(-a * 10) : 0, bloom: 1.15 };
  }],
  // the frozen loop parts in two and the void with it
  [TEAR, (F, t) => {
    if (t >= 13.5 && t < 13.5 + 1 / 24) return panel(F);
    // wider and wider until the cut: halves, rift and camera never settle
    const a = t - TEAR, open = outCubic(ramp(0, 0.75, a)), more = ramp(13.55, 14.7, t), gap = 30 + 270 * outBack(ramp(0.18, 0.8, a)) + 70 * more;
    const cam = { x: 640, y: 360 - 14 * open - 12 * more, zoom: mix(1.16, 1.0, outCubic(a)) + 0.1 * more, roll: 0.04 * (1 - open) - 0.035 * more };
    well(F, t, cam, { cy: 300, r: 250, close: 1, scrolls: false });
    const w = 16 + 170 * outBack(ramp(0.18, 0.8, a)) + 170 * more;
    F.sky("RIFT", { t, b: [640, w, 0, 0], ...cam, blend: "over" });
    F.cels((P) => {
      for (const [part, s] of [["left", -1], ["right", 1]]) ring(P, { x: 640 + s * gap, y: 300 + 24 * open, r: 230, t: 11.5, close: 1, freeze: 1, part, roll: s * (0.22 * open + 0.2 * more), w: 36 });
      burst(P, a - 0.18, 640, 300, 70, 900, "#e8fffb", 33);
      for (let i = 0; i < 46; i++) { const h = hash(i + 500), s = i % 2 ? 1 : -1, v = outCubic(a * (0.5 + h)) + 0.3 * more, x = 640 + s * (110 + 640 * v * hash(i + 501)), y = 300 + (hash(i + 502) - 0.5) * 620 + 160 * a * a, r = 7 + 34 * h * h, th = h * 6 + a * 4 * s; P.fill([[x + r * Math.cos(th), y + r * Math.sin(th), 1], [x + r * 0.5 * Math.cos(th + 2), y + r * 0.5 * Math.sin(th + 2), 1], [x + r * 0.8 * Math.cos(th + 3.9), y + r * 0.8 * Math.sin(th + 3.9), 1]], { col: "#0d4a41", ink: "#021210", inkW: 2, rim: "#d8fff6", rimW: 4, rimDir: [-s, -0.3] }); }
      dais(P, 640, 640, 260, t);
      P.fill([[590, 660], [690, 660], [900, 800], [380, 800]], { col: [0.8, 1.1, 1.1], add: 1, soft: 30, a1: 0.35 * open });
      // seen from the floor: the flippers and skirt near and big, the head tipped back
      P.with(low(0.08), () => P.with(place(640, 626, 0.55), () => {
        for (const q of C.BODY) P.fill(q, { col: "#8ffff0", ink: "#8ffff0", inkW: 22, wob: 0 });
        C.figure(P, { t: twos(t), wind: 3.6 + 0.6 * Math.sin(twos(t) * 9), expression: "shout", pose: "tear", pitch: -0.16, lean: 0 });
      }));
    }, cam);
    F.sky("SPEED", { t, a: "#eafffa", aa: 0.55 * (1 - ramp(0.3, 1.2, a)), b: [640, 330, 0.6, 0], blend: "over" });
    return { bars: 0.05, bloom: 1.15, zoomBlur: 0.08 * Math.exp(-Math.max(0, t - 13.5) * 7) * (t >= 13.5) };
  }],
  // after: close, the torn void at her back, frost falling; the eyes come to rest
  [14.7, (F, t) => {
    const u = ramp(14.7, 15.8, t), d = twos(t), cam = { x: mix(520, 544, u), y: 232, zoom: mix(1.08, 1.18, outCubic(u)), roll: -0.07 };
    const bg = { ...cam, zoom: 1 + (cam.zoom - 1) * 0.5 };
    air(F, t, 350, 250, 300, 1, bg, 0.4);
    F.sky("RIFT", { t, b: [330, 190, 0, 0], ...bg, blend: "over" });
    F.cels((P) => { ring(P, { x: 260, y: 270, r: 330, t: 11.5, close: 1, freeze: 1, part: "left", w: 34 }); }, bg);
    F.cels((P) => {
      C.bust(P, { t: d, expression: "calm", yaw: 0.36, pitch: 0.07, roll: -0.03, open: 1 - 0.95 * smooth(14.95, 15.15, d) * (1 - smooth(15.35, 15.55, d)), wind: 2.2 - u, glow: 1, rim: "#e9fff8" });
      for (let i = 0; i < 40; i++) { const h = hash(i + 800); star(P, 320 + 760 * hash(i + 801) + 14 * Math.sin(t * 3 + i), (90 + 560 * hash(i + 802) + (t - 14.7) * (40 + 90 * h)) % 620, 2 + 8 * h * h * h, [1.6, 2.3, 2.3], h * 3 + t); }
    }, cam);
    return { bars: 0.11, bloom: 1.0, tint: [1.03, 1, 0.97], flash: smooth(15.55, 15.8, t) * 0.9, flashC: [0.95, 1, 0.98] };
  }],
  // daylight. She stands on the pup's spot, turns to light, and unwinds in rings of writing, from the pup's face outward
  [15.8, (F, t) => {
    const a = t - 15.8, out = smooth(0.35, 1.1, a), cam = { x: mix(PUP[0], 640, out), y: mix(PUP[1] - 70, 360, out), zoom: mix(1.9, 1, out) };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    if (t < HOME) {
      const white = smooth(0.3, 0.44, a), [fx, fy] = [630, 568];
      const floorRing = (part) => { if (a < 0.8) ring(P0, { x: PUP[0], y: FEET + 6, r: 150, t: t * 4, close: 1, tilt: 0.3, w: 11 * (1 - smooth(0.6, 0.8, a)), part, cut: a > 0.46 && part === "back" ? PUP_CUT : undefined }); };
      let P0;
      F.cels((P) => {
        P0 = P;
        floorRing("back");
        const stand = (body) => P.with(place(PUP[0], FEET + 8, 0.26), body);
        if (a < 0.46) stand(() => C.figure(P, { t: twos(t), expression: "calm", wind: 2 }));
        else {
          // nine bands of her outline round the face, inner first: each turns into an arc that shortens as it spirals off
          const N = 9, STEP = 26, local = (r, an) => [640 + (fx - PUP[0] + r * Math.cos(an)) / 0.26, 1200 + (fy - FEET - 8 + r * Math.sin(an)) / 0.26];
          for (let j = N - 1; j >= 0; j--) {
            const u = ramp(0.48 + 0.036 * j, 0.68 + 0.047 * j, a);
            if (u >= 1) continue;
            const dir = j % 2 ? -1 : 1, spin = dir * 2.6 * u * u, grow = 1 + (0.5 + 2 / (j + 1)) * u * u, c = Math.cos(spin), sn = Math.sin(spin);
            const fly = (x, y) => [fx + ((x - fx) * c - (y - fy) * sn) * grow, fy + ((x - fx) * sn + (y - fy) * c) * grow, 1];
            const span = 6.283 * (1 - 0.85 * u), from = j * 1.9, r0 = j * STEP + STEP * 0.55 * u, r1 = (j + 1) * STEP + 0.6;
            const clip = [...Array.from({ length: 33 }, (_, i) => local(r1, from + (span * i) / 32)), ...Array.from({ length: 33 }, (_, i) => local(r0, from + span * (1 - i / 32)))];
            const o = { clip, a1: 1 - smooth(0.45, 1, u), wob: 0 };
            P.with(u > 0 ? fly : (x, y) => [x, y], () => {
              stand(() => {
                shape(P, { ...o, col: "#0b5a5c", ink: "#0b5a5c", inkW: 24 });
                for (const q of C.SILHOUETTE) P.fill(q, { ...o, col: j % 2 ? "#bfeee2" : "#e4fbf4", rim: "#ff9a50", rimW: 20, rimDir: [1, 0] });
              });
              // the band's own line of writing
              if (u > 0) for (let i = 0; i < 3 + j; i++) { const an = from + (span * (i + 0.5)) / (3 + j), r = (j + 0.6) * STEP; glyph(P, fx + r * Math.cos(an), fy + r * Math.sin(an), 13 * (1 - 0.6 * u), an + 1.571, i * 5 + j, i % 3 ? "#14808a" : "#c9602c", 2.6, { a1: 1 - u }); }
            });
          }
          // still standing inside the white: a face of light would hide the pup, so only the flash of the turn
          if (white < 1) stand(() => C.figure(P, { t: twos(t), expression: "calm", wind: 2 }));
        }
        floorRing("front");
        for (let i = 0; i < 24; i++) { const h = hash(i + 900), v = ramp(0.45, 1.15, a), x = PUP[0] + (hash(i + 901) - 0.5) * 760 * outCubic(v), y = PUP[1] - 60 - 300 * hash(i + 902) * outCubic(v) + 200 * v * v, r = (6 + 20 * h) * (1 - v); if (r > 1 && v > 0) glyph(P, x, y, r * 1.5, h * 6 + t * 3, i, i % 3 ? [0.3, 1.6, 1.4] : [2.0, 0.9, 0.3], 2.4); }
      }, cam);
    }
    const q = 1 - smooth(0.6, 1.15, a);
    return { flash: 0.9 * (1 - smooth(0, 0.3, a)) + 0.55 * Math.max(0, 1 - Math.abs(a - 0.46) * 14), flashC: [0.95, 1, 0.98], bloom: 0.9 * q, vig: 0, grain: 0.025 * q, fringe: 0, sat: 1, knee: 1.05 };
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
