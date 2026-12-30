// Shot 7: the great doors slam on the black figure, the flipper is thrown at the lens, and the lamp comes round on him.
// Nobody is in it: the eyes and grin go out and the black falls, empty, like a coat.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix, rgb } from "../painter.js";
import { bowtie } from "./bowtie-seal.js";
import { culprit } from "./bowtie-seal-enemy.js";
import { flat, oval, SHEET } from "./hero-kit.js";
import { drapes, dust, FILM, flood, glow, hall, INK, PAPER, pic, silhouette, WARM } from "./bowtie-seal-kit.js";

const SHUT = 0.17;
const puff = (P, x, y, r, a1, col = "#c9a27a") => { if (a1 > 0) P.fill(oval(x, y, r, r * 0.62, 18), { col, a1, soft: r * 0.55, wob: 0 }); };

function leaf(P, m, gap, t) {
  const X = (x) => 640 + m * (gap + x), q = [[X(0), -60, 1], [X(760), -60, 1], [X(760), 780, 1], [X(0), 780, 1]];
  P.fill(q, { col: "#5a2c1a", col2: "#190a10", grad: [X(0), 180, X(600), 560], hard: 0.35, tex: 0.3, ink: INK, inkW: 9 });
  for (const [y0, y1, arch] of [[92, 286, 46], [338, 636, 0]]) {
    const out = [[X(62), y0 + arch, 1], [X(140), y0 + arch * 0.3], [X(230), y0], [X(320), y0 + arch * 0.3], [X(398), y0 + arch, 1], [X(398), y1, 1], [X(62), y1, 1]];
    P.fill(out, { col: "#2a120c", ink: "#0d0508", inkW: 9 });
    const inn = out.map(([x, y, c]) => [X(230) + (x - X(230)) * 0.82, (y0 + y1) / 2 + (y - (y0 + y1) / 2) * 0.86, c]);
    P.fill(inn, { col: "#4a2214", col2: "#22100c", grad: [X(90), y0, X(360), y1], hard: 0.55, tex: 0.25, ink: "#0d0508", inkW: 5 });
    P.line([inn[6], inn[0], inn[1], inn[2], inn[3], inn[4]], [0, 7, 7, 6, 4, 0], "#b06a34");
    P.line([inn[4], inn[5], inn[6]], [0, 7, 0], "#0d0508");
  }
  P.fill([[X(0), -60, 1], [X(20), -60, 1], [X(20), 780, 1], [X(0), 780, 1]], { col: "#c47a34", col2: "#4a2010", grad: [640, 200, 640, 700], ink: INK, inkW: 4 });
  for (const y of [30, 310, 668]) for (const x of [44, 430]) P.fill(oval(X(x), y, 9, 9, 10), { col: "#ffd76a", col2: "#8a5316", grad: [X(x) - 5, y - 5, X(x) + 6, y + 6], hard: 0.6, ink: INK, inkW: 3 });
  const kx = X(116), ky = 372, sw = t > SHUT ? 0.7 * Math.sin((t - SHUT) * 40) * Math.exp(-(t - SHUT) * 9) : -0.2 * m;
  const ring = oval(kx + 46 * Math.sin(sw), ky + 16 + 44 * Math.cos(sw), 34, 36, 28);
  P.line([...ring, ring[0], ring[1]], [13, 13], INK);
  P.line([...ring, ring[0], ring[1]], [8, 8], "#e0a840");
  P.fill(oval(kx, ky, 34, 30), { col: "#ffd76a", col2: "#8a5316", grad: [kx - 16, ky - 18, kx + 20, ky + 20], hard: 0.6, ink: INK, inkW: 5 });
  for (const s of [-1, 1]) { P.line([[kx + s * 16, ky - 8], [kx + s * 9, ky - 4], [kx + s * 3, ky - 8]], [2, 5, 2], INK); P.fill(oval(kx + s * 8, ky + 8, 10, 8, 10), { col: "#ffe9a8", ink: INK, inkW: 3 }); }
  P.fill(oval(kx, ky + 2, 5, 4, 8), { col: INK, wob: 0 });
}

function doors(F, t) {
  const after = t - SHUT;
  const gap = t < 0.06 ? mix(404, 488, outCubic(t / 0.06)) : 488 * (1 - ramp(0.06, SHUT, t) ** 2) + (after > 0 ? 22 * Math.abs(Math.sin(after * 34)) * Math.exp(-after * 22) : 0);
  const cam = { x: 640, y: 360, zoom: 1 + 0.05 * outCubic(ramp(SHUT, SHUT + 0.1, t)) };
  hall(F, t, { win: [150, 640, 1130], lamp: [640, 420, 0.8], cam: { x: 640, y: 340, zoom: 1.15 } });
  F.cels((P) => {
    glow(P, 640, 380, 330, 330, [1.0, 0.62, 0.2], 0.6);
    P.fill(oval(640, 632, 190, 22), { col: "#05020f", a1: 0.6, soft: 12, wob: 0 });
    P.with((x, y) => [640 + (x - 750) * 0.55, 634 - (864 - y) * 0.55], () => culprit(P, { t, stand: true }));
  });
  F.cels((P) => {
    for (const m of [-1, 1]) leaf(P, m, gap, t);
    // the leading edge smeared ahead of each leaf, with the air it drags
    if (t > 0.08 && after < 0) for (const m of [-1, 1]) {
      for (let k = 3; k >= 1; k--) { const x = 640 + m * Math.max(14, gap - 44 * k); P.fill([[x - m * 2, -60, 1], [640 + m * gap, -60, 1], [640 + m * gap, 780, 1], [x - m * 2, 780, 1]], { col: "#8a4a22", a1: 0.24, soft: 10, wob: 0 }); }
      for (let i = 0; i < 9; i++) { const y = 80 + 68 * i + 30 * hash(i + 5 * m), x = 640 + m * gap; P.line([[x + m * (60 + 260 * hash(i + 2)), y], [x - m * 80 * hash(i + 8), y]], [0, 5, 0], "#ffe2a8", { wob: 0 }); }
    }
    if (after < 0) return;
    const k = Math.exp(-after * 16);
    P.line([[640, -40], [640, 300], [640, 760]], [6, 16 + 46 * k, 6], [2.6, 2.0, 1.0], { add: 1, soft: 14, a1: 0.85 * k + 0.12, wob: 0 });
    for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, h = hash(i + 3), d = (90 + 520 * h) * outCubic(after / 0.28); puff(P, 640 + s * d, 668 - 90 * hash(i + 9) * outCubic(after / 0.2), 34 + 70 * hash(i + 21) + 160 * after, 0.55 * (1 - ramp(0.04, 0.3, after))); }
    for (let i = 0; i < 10; i++) puff(P, 640 + 300 * (hash(i + 70) - 0.5), 40 + 520 * after * (0.4 + hash(i + 41)), 16 + 30 * hash(i), 0.4 * (1 - ramp(0.05, 0.3, after)), "#e8d0a8");
    burst(P, after, 640, 140, 22, 620, "#ffe2a8", 11);
    burst(P, after, 640, 610, 26, 680, "#c9925a", 12);
  }, cam);
  return { ...FILM, vig: 0.6, flash: after >= 0 ? 0.55 * Math.max(0, 1 - after * 18) : 0, flashC: [1, 0.86, 0.6], zoomBlur: 0.06 * Math.max(0, 1 - Math.abs(t - 0.2) * 12) };
}

function point(P, x, y, s) {
  P.with((a, b) => [x + a * s, y + b * s, s], () => {
    const arm = [[-300, 210], [-190, 120], [-80, 70]];
    P.line(arm, [100, 150, 190], INK);
    P.line(arm, [82, 132, 172], "#233478");
    P.line([[-318, 180], [-206, 72], [-108, -12]], [6, 14, 8], WARM);
    P.line([[-270, 236], [-170, 176], [-70, 144]], [0, 18, 6], "#121a48");
    P.line([[-250, 160], [-196, 150], [-160, 176]], [0, 8, 0], "#121a48");
    P.fill([[-128, -12], [-76, -34], [-6, 136], [-58, 158]], { col: PAPER, col2: "#8e88c0", grad: [-90, -10, -30, 150], hard: 0.6, ink: INK, inkW: 9 });
    P.fill(oval(-58, 96, 11, 11, 10), { col: "#ffd76a", col2: "#8a5316", grad: [-64, 90, -50, 104], ink: INK, inkW: 4 });
    const blade = [[-86, -6], [-10, -78], [96, -122], [186, -172], [262, -214, 1], [240, -132], [204, -40], [136, 56], [50, 118], [-28, 130]];
    P.fill(blade, { col: "#cfc8dc", col2: "#453b70", grad: [0, -100, 100, 130], hard: 0.55, tex: 0.2, ink: INK, inkW: 10, rim: "#ffbe6a", rimW: 22, rimDir: [-0.7, -0.7] });
    for (const [a, b, c, d, e, f] of [[-44, 18, 80, -82, 224, -192], [-20, 66, 110, -28, 214, -136], [10, 104, 110, 40, 184, -54]]) P.line([[a, b], [c, d], [e, f]], [2, 11, 2], INK);
    for (const [a, b] of [[262, -214], [234, -122], [196, -34]]) P.fill([[a - 34, b + 8], [a + 12, b - 16, 1], [a - 10, b + 34]], { col: "#2a2038", ink: INK, inkW: 5 });
    P.line([[-50, -30], [50, -86], [180, -156]], [0, 15, 0], "#f8f5ff");
    P.line([[20, 116], [130, 46], [196, -46]], [0, 9, 0], "#8fcaff");
  });
}

const glint = (P, x, y, r) => P.fill([[x, y - r, 1], [x + r * 0.09, y - r * 0.09], [x + r, y, 1], [x + r * 0.09, y + r * 0.09], [x, y + r, 1], [x - r * 0.09, y + r * 0.09], [x - r, y, 1], [x - r * 0.09, y - r * 0.09]], { col: [2.2, 2.2, 2.4], wob: 0 });
// a photograph torn off his wall by the force of it, turning over as it goes
function card(P, kind, x, y, s, ang, turn) {
  const k = Math.max(0.2, Math.abs(Math.cos(turn))), c = Math.cos(ang), n = Math.sin(ang);
  P.with((a, b) => [x + (a * k * c - b * n) * s, y + (a * k * n + b * c) * s, s], () => {
    P.fill([[-52, -66, 1], [52, -66, 1], [52, 66, 1], [-52, 66, 1]], { col: "#fff8e8", col2: "#c4b498", grad: [-30, -40, 50, 80], ink: INK, inkW: 5 });
    P.fill([[-42, -56, 1], [42, -56, 1], [42, 34, 1], [-42, 34, 1]], { col: kind === "fish" ? "#1c7a98" : "#3a2478", col2: "#100c34", grad: [0, -56, 0, 34], ink: INK, inkW: 3 });
    pic(P, kind, 0, -12, 28);
  });
}

function accuse(F, t, u) {
  const k = 0.72 + 0.28 * outBack(ramp(0, 0.13, u)), drift = smooth(0.1, 0.75, u), bolt = u > 0.3 && u < 0.36 ? 1 : u > 0.4 && u < 0.46 ? 0.7 : u < 0.1 ? 1 - u * 8 : 0;
  hall(F, t, { bolt, win: [150, 640, 1130], lamp: [160, 300, 1], cam: { x: 640, y: 340, zoom: 1.3 } });
  F.cels((P) => flood(P, "#050318", 0.3));
  F.sky("SPEED", { t, a: "#ffe8b0", aa: 0.85, b: [1050, 250, 0.4, 0], blend: "over" });
  // no speed line round his head while the blow lands
  if (u < 0.1) F.cels((P) => P.fill(oval(FACE[0], FACE[1], FACE[2], FACE[3], 40), { col: "#0b0a2c", soft: 24, wob: 0 }));
  const go = outCubic(ramp(0, 0.55, u)) * 0.85 + 0.25 * u, fly = [["star", 640, 210, -440, -60, 1.5, -0.5], ["moon", 960, 140, 200, -20, 1.15, 0.7], ["fish", 260, 520, -300, -40, 1.6, 0.3]];
  F.cels((P) => {
    for (const [kind, x, y, dx, dy, s, a] of fly) card(P, kind, x + dx * go, y + dy * go, s, a + 2.2 * go * Math.sign(dx), 1.2 + 5 * go);
    P.line([[1300, 520 - 60 * go], [1060, 440], [860 - 500 * go, 560 + 40 * Math.sin(t * 14)], [560 - 620 * go, 500]], [0, 7, 7, 0], "#e41c38");
    glow(P, 420, 250, 320, 260, [0.2, 0.26, 0.6], 0.8);
  });
  const hero = { x: 860 - 20 * drift, y: 300, zoom: 0.92 + 0.06 * drift };
  // then the glint slides off the left lens, over to the right one, as the flipper comes nearer
  const slide = smooth(0.3, 0.6, u), near = smooth(0.3, 0.65, u), dim = 0.3 * Math.sin(Math.PI * ramp(0.27, 0.64, u));
  F.cels((P) => {
    bowtie(P, { t, open: 0.62, roll: -0.09, flash: [1 - dim, 1 - dim], pose: "rest" });
    const g = outBack(ramp(0.12, 0.24, u)), other = g * (1 - ramp(0.27, 0.33, u));
    if (other > 0) glint(P, 772, 196, 62 * other);
    if (slide > 0 && slide < 1) { const x = mix(508, 772, slide); P.line([[x - 34, 296], [x + 6, 232], [x + 38, 180]], [0, 26, 0], [2.0, 2.1, 2.4], { z: 57, wob: 0 }); }
    if (g > 0) glint(P, mix(508, 772, slide), 204 - 8 * slide, 96 * g * (1 - 0.3 * slide));
  }, hero);
  F.cels((P) => {
    const x = mix(660, 850, k), y = mix(500, 430, k), s = (mix(0.4, 1.3, k) + 0.1 * drift) * (1 + 0.08 * near);
    if (u < 0.13) for (const [back, a1] of [[0.3, 0.22], [0.16, 0.4]]) point(flat(P, "#fff0c8", { a1 }), x - 190 * back, y + 70 * back, s * (1 - back * 0.6));
    point(P, x, y, s);
    const g = Math.max(0, 1 - Math.abs(u - 0.2) * 7);
    if (g > 0) glint(P, x + 262 * s, y - 214 * s, 150 * g);
  });
  dust(F, t);
  return { ...FILM, bloom: 0.5, fringe: 0.003 + 0.008 * Math.max(0, 1 - u * 4) };
}

const FLOOR = 640, AT = 640, TALL = 0.58;
const stood = (x, y) => [AT + (x - 750) * TALL, FLOOR - (864 - y) * TALL];
// what is left on the floor, its middle at (0, 0): a flat black coat, the folds told only by the lamp on their edges
function heap(P, t, k, shut) {
  const BLACK = "#020106", flatly = (q) => P.fill(q, { col: BLACK, wob: 0.5 });
  const rim = (q, w, col = "#ffb35c") => P.line(q, [0, w * 1.35, w, 0], col, { wob: 0.3 });
  // k: it lands still half full and the air goes out of it
  const b = 1 + 0.95 * k;
  // shut: the collar loses what held it open and settles onto the cloth
  const sag = (x, y) => [x, y < -60 ? y + shut * (-60 - y) * 0.5 * Math.max(0, 1 - ((x - 12) / 170) ** 2) : y];
  P.with((x, y) => [AT + x * (1 - 0.24 * k), FLOOR + y * (y < 0 ? b : 1)], () => P.with(sag, () => {
    P.fill(oval(30, 4, 350, 24), { col: "#2a0c04", a1: 0.55, soft: 16, wob: 0 });
    flatly([[-236, -4, 1], [-196, -40], [-150, -50], [-104, -86], [-30, -104], [44, -100], [110, -74], [178, -62], [236, -24], [268, 2, 1], [206, -2], [156, 14, 1], [90, -2], [20, 16, 1], [-56, 0], [-132, 14, 1], [-182, -2]]);
    flatly([[-108, -76], [-206, -62], [-300, -40], [-376, -22, 1], [-368, 8, 1], [-290, -2], [-196, -16], [-120, -24]]);
    flatly([[84, -70], [176, -78], [262, -58], [318, -24], [386, -12, 1], [372, 20, 1], [296, 12], [236, -16], [160, -34], [92, -28]]);
    for (const [x, y, a] of [[-372, -7, -0.35], [379, 4, 0.3]]) { P.fill(oval(x, y, 9, 17, 14).map(([px, py]) => [x + (px - x) * Math.cos(a) - (py - y) * Math.sin(a), y + (px - x) * Math.sin(a) + (py - y) * Math.cos(a)]), { col: "#2a1248", ink: "#a8641e", inkW: 3 }); }
    flatly([[-92, -92], [-132, -112], [-184, -96], [-214, -62], [-268, -40, 1], [-214, -34], [-168, -26], [-112, -40], [-76, -64]]);
    const sway = 3 * Math.sin(t * 9) * k;
    flatly([[-66, -90], [-96 + sway, -154, 1], [-30, -126], [10, -118], [52, -128], [112 + sway, -160, 1], [92, -92], [20, -74]]);
    P.fill(oval(12, -108, 70 - 10 * shut, 25 - 12 * shut, 26), { col: "#4a2480", col2: "#1a0830", grad: [12, -134, 12, -88], hard: 0.4, ink: "#ffb35c", inkW: 4.5 });
    P.fill(oval(12, -106, 55, 17 * (1 - 0.93 * shut), 22), { col: "#000000", wob: 0 });
    P.line([[14, -86], [34, -52], [26, -16], [40, 10]], [3.5, 3.5, 3, 0], "#5a2c86");
    for (const [x, y] of [[40, -64], [46, -40], [42, -16]]) P.fill(oval(x, y, 7, 5, 10), { col: "#3a1a60", ink: "#c9822e", inkW: 2 });
    rim([[-92, -84], [-42, -101], [-6, -88]], 5);
    rim([[44, -94], [116, -70], [184, -58], [240, -20]], 8);
    rim([[-236, -8], [-190, -40], [-148, -50], [-112, -80]], 7);
    rim([[-372, -22], [-296, -42], [-204, -63], [-126, -76]], 7);
    rim([[110, -76], [190, -78], [266, -56], [320, -24], [384, -13]], 6);
    rim([[-210, -66], [-176, -98], [-132, -110], [-98, -94]], 6);
    rim([[-96, -154], [-66, -112], [-42, -100]], 5);
    rim([[112, -159], [96, -112], [70, -92]], 5);
    rim([[-176, -4], [-124, 6], [-70, -6], [-20, 8], [30, 10]], 4, "#c9702a");
    rim([[60, -6], [108, -18], [162, 4], [214, -8]], 4, "#c9702a");
    rim([[-362, 7], [-290, -1], [-214, -13]], 3.5, "#c9702a");
    rim([[360, 18], [296, 10], [238, -15]], 3.5, "#c9702a");
    for (const q of [[[-150, -36], [-104, -54], [-66, -40]], [[-70, -66], [-52, -34], [-84, -4]], [[84, -54], [120, -34], [178, -30]], [[92, -10], [126, -22], [160, -8]], [[-282, -22], [-230, -38], [-186, -34]], [[220, -48], [262, -26], [300, -16]]]) rim(q, 6, "#6a36a4");
  }));
}

function emptied(F, t, u) {
  const full = smooth(0.03, 0.09, u), out = smooth(0.2, 0.24, u), rise = Math.sin(Math.PI * ramp(0.28, 0.4, u)), fall = inCubic(ramp(0.36, 0.675, u)), down = u >= 0.68;
  // the cloth is first seen as tall as the black was last, then settles; the head sinks as the collar comes to stand in its place
  const settle = down ? 1 - smooth(0.04, 0.19, u - 0.68) : 0, sink = ramp(0.6, 0.675, u), lean = 1 - smooth(0.56, 0.675, u);
  // the camera comes down with the coat, then goes on in to its open collar
  const push = smooth(0.32, 0.68, u), close = ramp(0.68, 1.4, u) ** 0.8, cam = { x: 640 + 12 * push, y: mix(360, 490, push) + 20 * close, zoom: 1 + 0.35 * push + 0.4 * close };
  hall(F, t, { win: [110, 640, 1170], lamp: [AT, 330, 0.25 + 0.85 * full], cam: { x: 640, y: mix(350, 420, push), zoom: 1.2 * (1 + (cam.zoom - 1) * 0.6) } });
  const aim = mix(1.25, -0.12, outBack(ramp(0, 0.09, u))), L = [128, 232], mouth = [L[0] + 74 * Math.cos(aim), L[1] + 74 * Math.sin(aim)];
  const sag = (x, y) => {
    const h = FLOOR - y, high = Math.min(1, h / 460);
    return [x + (x - AT) * (0.35 * fall - 0.1 * rise) + 13 * fall + (40 * Math.sin(h * 0.024) - 120 * high * high) * fall * lean, FLOOR - h * (1 + 0.09 * rise - 0.45 * fall) + 26 * fall * Math.sin(x * 0.03) * Math.min(1, h / 200)];
  };
  const body = (P, face) => P.with(sag, () => P.with(stood, () => culprit(P, { t, face, stand: true, sink })));
  F.cels((P) => {
    flood(P, "#08041c", 0.55 * (1 - full));
    P.fill([[mouth[0] - 6, mouth[1] - 40], [AT + 250, 90], [AT + 450, FLOOR], [AT, FLOOR + 44], [AT - 330, FLOOR], [mouth[0] - 10, mouth[1] + 34]], { col: [1.0, 0.66, 0.26], add: 1, soft: 30, a1: 0.26 * full, wob: 0 });
    glow(P, AT + 40, 330, 440, 390, [1.0, 0.62, 0.22], 0.75 * full);
    glow(P, AT, FLOOR, 540, 92, [1.0, 0.62, 0.22], 0.75 * full);
    if (full > 0 && !down) P.with((x, y) => [AT + 235 + (x - AT) * 1.2, FLOOR - (FLOOR - y) * 1.17], () => P.with(sag, () => P.with(stood, () => culprit(flat(P, "#2a0c10", { a1: 0.6 * full * (1 - fall), soft: 2 }), { t, face: 0, stand: true, sink }))));
    P.fill(oval(AT + 30 * fall, FLOOR + 4, 280 + 110 * fall, 26), { col: "#05020f", a1: 0.5, soft: 14, wob: 0 });
  }, cam);
  F.cels((P) => {
    if (!down) {
      // they narrow once, open, then shut for good: each white shape is pressed flat about its own middle
      const lit = (1 - out) * (u >= 0.16 && u < 0.2 ? 0.25 : 1), eyes = [], D = Object.create(P);
      // bound to P: a line drawn through D would count its points apart and the next shape would overwrite them
      D.line = P.line.bind(P);
      D.fill = (q, f = {}) => {
        if (!(Array.isArray(f.col) && f.col[0] > 1)) return P.fill(q, f);
        const x = q.reduce((v, p) => v + p[0], 0) / q.length, y = q.reduce((v, p) => v + p[1], 0) / q.length;
        eyes.push([x, y]);
        P.fill(q.map(([a, b, c]) => [a, y + (b - y) * lit, c]), f);
      };
      body(D, lit > 0.05 ? 1 : 0);
      // the coat's two collar points, rising where the head was
      if (sink > 0) P.fill([[-66, -90], [-96, -154, 1], [-30, -126], [10, -118], [52, -128], [112, -160, 1], [92, -92], [20, -74]].map(([x, y, c]) => [AT + x * 0.76, FLOOR + y * (1 + 0.95 * sink), c]), { col: "#020106", wob: 0.5 });
      if (u >= 0.24 && u < 0.47) {
        // where each one was, a spark that dies (the points are asked of an unseen drawing of the face)
        body(Object.assign(Object.create(P), { fill: (q, f = {}) => { if (Array.isArray(f.col) && f.col[0] > 1) { const w = P.bend(q, 0); eyes.push([w.reduce((v, p) => v + p[0], 0) / w.length, w.reduce((v, p) => v + p[1], 0) / w.length]); } }, line: () => {} }), 1);
        for (const [x, y] of eyes) burst(P, u - 0.24, x, y, 7, 150, [1.5, 1.55, 1.8], x);
      }
    } else heap(P, t, settle, smooth(0.93, 1.08, u));
    // three thin strands of smoke, footed in the collar until it sags shut, and one faint puff above them
    const up = outCubic(ramp(0.77, 1.02, u)), off = ramp(1.08, 1.34, u);
    if (up > 0 && off < 1) for (const [dx, side, tall] of [[-26, -1, 0.86], [2, 1, 1], [28, 1, 0.74]]) {
      const foot = FLOOR - 100 + 14 * smooth(0.93, 1.08, u) - 70 * off, pts = Array.from({ length: 16 }, (_, i) => { const v = i / 15; return [AT + 12 + dx * (1 - 0.3 * v) + side * 24 * Math.sqrt(v) * Math.sin(v * 6.283 - 2 * (u - 0.9)), foot - 160 * tall * up * v]; });
      P.line(pts, [8, 9, 8, 6, 0], "#1e0648", { soft: 10, a1: 0.45 * (1 - off), wob: 0 });
    }
    puff(P, AT + 14, FLOOR - 268 - 50 * off, 56 + 30 * off, 0.16 * ramp(0.88, 1.04, u) * (1 - ramp(1.14, 1.34, u)), "#3a1a66");
    const hit = u - 0.68;
    if (hit > 0) for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, d = 190 + 280 * hash(i + 4) * outCubic(hit / 0.3); puff(P, AT + s * d, FLOOR + 18 - 40 * hash(i + 8) * outCubic(hit / 0.2), 20 + 36 * hash(i + 2) + 70 * hit, 0.6 * (1 - ramp(0.04, 0.36, hit)), "#ffd9a0"); }
    burst(P, hit, AT, FLOOR - 20, 22, 460, "#ffd9a0", 23);
    // the breath of air it gives up, over the frame where the shape becomes cloth
    if (hit > 0) for (const [dx, dy, r] of [[-120, -60, 110], [30, -96, 130], [150, -50, 100]]) puff(P, AT + dx * (1 + 2 * hit), FLOOR + dy, r, 0.6 * (1 - ramp(0.02, 0.14, hit)), "#ffe6bc");
    for (let i = 0; i < 34; i++) { const v = (hash(i + 3) + t * 0.12 * (0.4 + hash(i + 5))) % 1, x = mix(mouth[0], AT + 340, v), y = mix(mouth[1], 120 + 480 * hash(i + 11), Math.sqrt(v)) + 14 * Math.sin(t * 3 + i); P.fill(oval(x, y, 1.4 + 2.6 * hash(i + 17) ** 3, undefined, 6), { col: [1.8, 1.3, 0.7], a1: full * 0.8, wob: 0 }); }
  }, cam);
  F.cels((P) => {
    const c = Math.cos(aim), n = Math.sin(aim), at = (a, b, k) => [L[0] + a * c - b * n, L[1] + a * n + b * c, k];
    P.line([[L[0] - 4, L[1] + 70], [L[0] - 26, 760]], [20, 26], "#0d0610");
    P.line([[L[0] - 10, L[1] + 80], [L[0] - 28, 700]], [5, 5], WARM, { a1: 0.8 });
    P.line([[L[0] - 62, L[1] - 6], [L[0] - 56, L[1] + 58], [L[0] - 4, L[1] + 80], [L[0] + 48, L[1] + 58], [L[0] + 52, L[1] + 4]], [13, 13], "#1a0e14");
    P.fill([at(-92, -30), at(-70, -50, 1), at(58, -60, 1), at(58, 60, 1), at(-70, 50, 1), at(-92, 30)], { col: "#4a3040", col2: "#150b14", grad: [L[0], L[1] - 60, L[0], L[1] + 60], hard: 0.6, ink: INK, inkW: 7 });
    for (const a of [-56, -28, 30]) P.line([at(a, -53), at(a, 53)], [7, 7], "#8a5a20");
    P.line([at(-66, -44), at(50, -53)], [0, 7, 0], "#ffd08a");
    for (const [dy, out] of [[-1, 40], [1, 40]]) P.fill([at(56, dy * 60, 1), at(112, dy * (60 + out), 1), at(122, dy * (42 + out), 1), at(70, dy * 34, 1)], { col: "#241622", col2: "#0c0610", grad: [...at(60, 0).slice(0, 2), ...at(120, dy * 90).slice(0, 2)], ink: INK, inkW: 6 });
    P.fill(oval(0, 0, 22, 58, 24).map(([x, y]) => at(60 + x, y)), { col: [mix(0.3, 2.8, full), mix(0.18, 2.1, full), mix(0.1, 1.1, full)], ink: "#c08a2c", inkW: 9 });
    P.fill(oval(L[0], L[1] + 4, 11, 11, 12), { col: "#ffd76a", col2: "#8a5316", grad: [L[0] - 6, L[1] - 4, L[0] + 8, L[1] + 12], ink: INK, inkW: 4 });
    glow(P, mouth[0] + 4, mouth[1], 140, 140, [1.5, 0.95, 0.35], 0.7 * full);
    // his lenses take the light as its face goes out; then the camera goes in past him
    silhouette(P, 1075 + 460 * smooth(0.5, 0.72, u), 440, 0.9, t, "#ffb35c", u < 0.2 ? 0 : u < 0.2 + 3 / 24 ? 1 : 0.5);
  }, { x: 640 + 30 * push, y: 360 + 6 * push, zoom: 1 + 0.08 * push + 0.18 * close });
  F.cels(drapes);
  dust(F, t);
  return { ...FILM, vig: 0.5, flash: 0.5 * Math.max(0, 1 - Math.abs(u - 0.06) * 14), flashC: [1, 0.9, 0.7], zoomBlur: 0.05 * Math.max(0, 1 - Math.abs(u - 0.07) * 10) };
}

// the flat drawings of the blow have dark and light wedges running in: inside an oval round his head, the drawing without them
const FACE = [440, 320, 250, 225];
const CLEAR = glsl`
uniform sampler2D uTex; uniform vec3 uInk; uniform float uCut;
float luma(vec2 u) { return dot(clamp(texture(uTex, u).rgb, 0., 1.), vec3(.3, .59, .11)); }
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), px = vec2(1.6 / 1280., 1.6 / 720.);
  if (length((p - uB.xy) / uB.zw) > 1.) discard;
  float l = (luma(vUv) * 2. + luma(vUv + px) + luma(vUv - px) + luma(vUv + px * vec2(1, -1)) + luma(vUv + px * vec2(-1, 1))) / 6.;
  o = vec4(l > uCut ? uA.rgb : uInk, 1);
}`;
// called by the scene right after strike(), which keeps the untouched painting in F.struck; k: which flat drawing
export function clearFace(F, k, { col, ink, cut }) {
  if (!F.air.BOW_CLEAR) F.shader("BOW_CLEAR", CLEAR);
  const c = rgb(col);
  F.g.draw(F.air.BOW_CLEAR, F.paint, { uTex: F.struck, uA: [...(k ? c : c.map((v) => mix(1, v, 0.12))), 1], uB: FACE, uInk: rgb(ink), uCut: cut });
}

export function shot7(F, t) {
  const d = twos(t);
  if (t < 0.35 - 1e-6) return doors(F, t);
  if (t < 1.0 - 1e-6) return accuse(F, t, t - 0.35);
  return emptied(F, d, t - 1.0);
}
