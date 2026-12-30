// The kick: the tail swung up behind him, the smear, contact, and the ball threading the wall as a line of blue fire.
import { inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { keep, oval } from "./hero-kit.js";
import { ball, BLUE, head, INK } from "./striker-seal.js";
import { keeper } from "./striker-seal-enemy.js";
import { fire, LOOK, night, pane, pieces, ripple } from "./striker-seal-kit.js";

export const HIT = 0.9; // s into the shot: contact
const PIVOT = [330, 560], BALL = [856, 476, 122], TIP = -0.16, SIZE = 0.98; // the tail's root, the ball, the angle it meets it at, the tail's size

// his tail as the kicking leg: suit to the ankle, the two hind flippers spread after it, along +x from the root
function leg(P, a1 = 1) {
  const suit = [[-60, -92], [90, -78], [190, -46], [262, -28, 1], [266, 32, 1], [180, 58], [70, 92], [-60, 112]];
  P.fill(suit, { col: "#2c3458", col2: "#0a0d1c", grad: [100, -40, 120, 60], hard: 0.7, ink: INK, inkW: 7, rim: "#6fd6ff", rimW: 15, rimDir: [0, -1], a1 });
  P.line([[-20, -40], [130, -22], [250, -10]], [20, 15, 8], BLUE.base, { a1 });
  P.line([[-16, -20], [134, -2], [252, 4]], [6, 5, 3], BLUE.lit, { a1 });
  for (const m of [1, -1]) {
    const lobe = [[252, m * 24, 1], [300, m * 58], [356, m * 114], [424, m * 156], [478, m * 160, 1], [458, m * 128], [470, m * 100, 1], [430, m * 84], [420, m * 56, 1], [372, m * 40], [326, m * 8], [268, 0, 1]];
    P.fill(lobe, { col: "#c3c0c6", col2: "#63647a", grad: [330, m * 20, 360, m * 110], hard: 0.55, jag: 8, tex: 0.3, ink: INK, inkW: 8, rim: "#6fd6ff", rimW: 11, rimDir: [0.3, m], a1 });
    for (const q of [[[300, 34], [380, 100], [460, 150]], [[308, 24], [386, 70], [456, 96]], [[312, 14], [362, 38], [408, 52]]]) P.line(q.map(([x, y]) => [x, y * m]), [7, 4.5, 0], INK, { a1 });
  }
  P.line([[262, -30], [268, 0], [264, 34]], [18, 22, 18], INK, { a1 }); P.line([[262, -30], [268, 0], [264, 34]], [10, 13, 10], BLUE.base, { a1 });
}
const swung = (P, a, a1) => { const c = Math.cos(a), s = Math.sin(a); P.with((x, y) => [PIVOT[0] + (x * c - y * s) * SIZE, PIVOT[1] + (x * s + y * c) * SIZE, SIZE], () => leg(P, a1)); };
const angle = (t) => (t < 0.62 ? mix(-0.75, -1.42, outCubic(ramp(0, 0.5, t))) + 0.018 * Math.sin(t * 70) * ramp(0.3, 0.6, t) : mix(-1.42, TIP, inCubic(ramp(0.62, HIT, t))) + 0.5 * outCubic(ramp(HIT, HIT + 0.14, t)));

function hips(P) {
  const [x, y] = PIVOT, q = [[x - 420, y + 260, 1], [x - 330, y + 20], [x - 190, y - 100], [x - 20, y - 110], [x + 90, y - 30], [x + 130, y + 90], [x + 150, y + 260, 1]];
  P.fill(q, { col: "#262c46", col2: "#080a14", grad: [x - 160, y - 90, x - 40, y + 120], hard: 0.7, ink: INK, inkW: 8, rim: "#6fd6ff", rimW: 17, rimDir: [0.4, -1] });
  P.fill([[x - 300, y + 260, 1], [x - 220, y + 90], [x - 80, y + 40], [x + 60, y + 90], [x + 90, y + 260, 1]], { col: "#c3c0c6", col2: "#63647a", grad: [x - 100, y + 50, x - 60, y + 190], hard: 0.55, tex: 0.3, ink: INK, inkW: 6 });
  P.line([[x - 310, y + 40], [x - 160, y - 56], [x - 10, y - 62], [x + 90, y + 30]], [6, 22, 18, 6], BLUE.base);
  P.line([[x - 280, y + 80], [x - 140, y - 4], [x + 10, y - 10], [x + 96, y + 80]], [2, 7, 6, 2], BLUE.lit);
}
function kick(F, t) {
  const coil = smooth(0, 0.55, t), go = ramp(0.62, HIT, t), after = t - HIT, panel = 1 - smooth(0.6, 0.74, t);
  const cam = { x: 640, y: 360, zoom: 1.02 + 0.07 * coil + 0.05 * go, roll: -0.05 - 0.03 * coil };
  if (panel > 0) {
    night(F, t, 500);
    fire(F, t, 640, 330, 1.5, 0.9);
    F.cels((P) => head(P, { t, burn: 1, yaw: 0.12, rim: "#a8e8ff" }), { x: 640 - (900 - 640) / 2.25, y: 204 + (360 - 165) / 2.25 - 4 * coil, zoom: 2.25 });
    keep(F);
  }
  night(F, t, 500, cam);
  fire(F, t, 330, 470, 1.0 + 0.1 * go, 0.8 - 0.45 * smooth(HIT - 0.12, HIT, t), cam);
  F.sky("SPEED", { t, a: "#3f8cff", aa: 0.5 * coil, b: [BALL[0], BALL[1], 0.5, 0], blend: "over", ...cam });
  const squash = after >= 0 ? Math.exp(-after * 16) : 0;
  F.cels((P) => {
    const [x, y, r] = BALL;
    pieces(P, [[560, 110, 30, 0.3], [1180, 390, 24, -0.5], [760, 260, 16, 0.7], [70, 130, 26, -0.2]], t, 4, { a1: 0.9, lit: 0.85 });
    P.fill(oval(x, y + r + 24, r * 1.5, r * 0.26), { col: "#020616", a1: 0.65, soft: 22, wob: 0 });
    P.fill(oval(x, y + r * 2.1, r * 0.9, r * 0.6), { col: [0.2, 0.5, 0.95], a1: 0.2, soft: 36, wob: 0 });
    ripple(P, x, y + r + 24, (t * 0.9) % 0.9, 190);
    if (go > 0 && after < 0) {
      for (let i = 3; i >= 1; i--) swung(P, angle(Math.max(0.62, t - i * 0.045)), 0.34 - i * 0.07);
      const arc = Array.from({ length: 8 }, (_, i) => { const a = mix(angle(Math.max(0.62, t - 0.12)), angle(t), i / 7); return [PIVOT[0] + 400 * SIZE * Math.cos(a), PIVOT[1] + 400 * SIZE * Math.sin(a)]; });
      P.line(arc, [0, 30, 60, 84, 90, 80, 40, 0], [0.15, 0.6, 1.6], { add: 1, soft: 18, wob: 0 });
      P.line(arc, [0, 6, 14, 22, 26, 22, 10, 0], [1.6, 2.2, 2.4], { wob: 0 });
    }
    P.with((qx, qy) => [x + (qx - x) * (1 - 0.32 * squash) + 60 * squash, y + (qy - y) * (1 + 0.2 * squash)], () => ball(P, x, y, r, -0.4 + 0.3 * t + (after > 0 ? after * 9 : 0)));
    swung(P, angle(t));
    hips(P);
  }, cam);
  if (panel > 0) F.sky("WJ_PANEL", { t, tex: F.kept, b: [(1 - panel) * 760 + 420 * (1 - outCubic(ramp(0, 0.14, t))), 0, 0, 0], blend: "over" });
  return { ...LOOK, bloom: 0.55, zoomBlur: 0.05 * go * (after < 0 ? 1 : 0), flash: 0.35 * (1 - smooth(0, 0.12, t)) };
}

// from behind the ball: the line of fire goes through the wall and the keepers are thrown off it
function thread(F, t) {
  const go = outCubic(ramp(0, 0.45, t)), far = smooth(0, 0.5, t), cam = { x: 640, y: 340, zoom: 1.02 + 0.09 * t, roll: 0.03 };
  night(F, t, 470, cam);
  F.cels((P) => pane(P, [[240, 130], [1040, 130], [1070, 470], [210, 470]]), cam);
  const throwK = outBack(ramp(0.12, 0.42, t));
  F.cels((P) => { for (let i = 0; i < 8; i++) { const m = i < 4 ? -1 : 1, x = 640 + m * (90 + 160 * (i % 4)); keeper(P, { x: x + m * 90 * throwK, y: 620 - 26 * throwK * (i % 2), h: 340, lean: m * (0.42 * throwK - 0.1 * (i % 4) * throwK), far: 0.5, t: t + i, arms: 1 }); } }, cam);
  const end = [640, mix(640, 262, go)];
  const path = [[560, 790], [668, mix(700, 540, go)], [622, mix(670, 390, go)], end];
  F.cels((P) => {
    P.line(path, [420, 200, 110, 50], [0.01, 0.12, 0.6], { add: 1, soft: 70, wob: 0 });
    P.line(path, [230, 110, 56, 26], "#1256e8", { wob: 22 });
    P.line(path, [140, 66, 34, 17], "#2fa8ff", { wob: 14 });
    P.line(path, [60, 30, 17, 10], [1.3, 2.1, 2.4], { wob: 6 });
    ball(P, end[0], end[1], mix(150, 40, go), t * 22);
    P.fill(oval(end[0], end[1], 70, 70), { col: [0.15, 0.6, 1.4], add: 1, soft: 60, wob: 0 });
  }, cam);
  F.cels((P) => { for (const m of [-1, 1]) keeper(P, { x: 640 + m * (170 + 290 * throwK), y: 850 + 40 * throwK, h: 660, lean: m * 0.42 * throwK, far: 0.08, t: t + m, arms: 1 }); }, cam);
  F.sky("SPEED", { t, a: "#bfe4ff", aa: 0.55 * (1 - far * 0.6), b: [640, 300, 0.45, 0], blend: "over" });
  return { ...LOOK, bloom: 0.75, zoomBlur: 0.1 * Math.exp(-t * 6), zoomAt: [0.5, 0.58] };
}

export const shot6 = (F, t) => (t < HIT + 0.2 ? kick(F, t) : thread(F, t - HIT - 0.2));
