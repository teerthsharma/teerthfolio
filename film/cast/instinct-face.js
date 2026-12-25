// Seal Goku's face shots. Here: he arrives, he is beaten, the silence, the waking. The other five are in instinct-face-2.js.
// Every shot is (F, t) => look, t the film's own time; faces act on twos, the camera and the air on ones.
import { clamp, hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { blade, head, muzzle } from "./instinct-seal.js";
import { SKULL, turn } from "./seal-head.js";
import { LOOK, broad, bust, dust, loadStage, near, night, ring, torso, turned } from "./instinct-face-2.js";

export { dodgeEyes, dodgeFront, dodgeSide, fingers, rest } from "./instinct-face-2.js";
export const load = (F) => loadStage(F);

// locks that fall loose over the brow once the fight has gone against him
function fallen(P, o, locks) {
  P.with(turn(o), () => locks.forEach((b, i) => blade(P, b, { ...o, z: 26 + i * 0.3, i: i + 80, ink: 3.4, leaf: true, blow: o.blow && [o.blow[0] * 0.4, o.blow[1] * 0.4] })));
}

// ---- 1.50 he arrives: the spikes whip across the lens and settle; his eyes are on something far above -----------------------------
export function arrive(F, t) {
  const u = t - 1.5, T = twos(t), k = Math.exp(-(T - 1.5) / 0.085);
  const cam = { x: 668, y: 232 + 16 * outCubic(u / 0.3), zoom: 1.44 + 0.1 * outCubic(u / 0.3), roll: -0.07 * (1 - outCubic(u / 0.26)) };
  F.begin();
  night(F, t, { x: 640, y: 640, red: 0.25, zoom: 1.1, y0: 0 });
  dust(F, t, 90, -40, { many: 0.3 });
  F.cels((P) => bust(P, { t: T, frame: turned, silver: 0, grim: 0.6, yaw: 0.36, pitch: -0.2, roll: 0.05, dy: -6, brow: 3, look: [4, -6.5], wind: 1 + 5 * k, blow: [190 * k, -30 * k + 20 * Math.sin(T * 40) * k] }), cam);
  // his own hair thrown past the lens
  F.cels((P) => {
    const v = ramp(1.47, 1.585, t);
    if (v >= 1) return;
    const X = -120 + 1750 * v ** 0.7;
    [[-60, 40, 90, 40], [120, 120, 50, -30], [-170, 560, 96, 50], [40, 660, 70, -40], [-260, 90, 44, 30]].forEach(([x, y, w, bow], i) =>
      blade(P, [[X + x - 620, y + 90 - 30 * i], [X + x + 90 * hash(i), y - 30], w, bow], { silver: 0, t, i, ink: 7, blow: [60, 0] }));
  });
  return { ...LOOK, bloom: 0.45, zoomBlur: 0.1 * clamp(1 - u / 0.12), zoomAt: [0.5, 0.62] };
}

// ---- 3.60 beaten: the head hangs, the chest heaves twice, the other man's shadow comes over him ------------------------------------
export function beaten(F, t) {
  const u = ramp(3.6, 4.8, t), T = twos(t), b = Math.max(0, Math.sin((T - 3.6) * (Math.PI * 2 / 0.6) - 0.6)) ** 0.8;
  const cam = { x: 640, y: 300 - 10 * u, zoom: 1.5 + 0.12 * u, roll: 0.055 };
  const o = { t: T, silver: 0, grim: 1, pitch: 0.55, roll: -0.11, dx: -18, dy: 62 - 15 * b, open: 0.36, brow: 6, look: [-1, 3.5], wind: 0.7, rimCol: "#ff4a3c" };
  const heave = (x, y) => [640 + (x - 640) * (1 + 0.035 * b * smooth(760, 440, y)), y - 22 * b * smooth(720, 440, y)];
  F.begin();
  night(F, t, { x: 560, y: 600, red: 0.85, zoom: 1.1 });
  dust(F, t, -30, 46, { col: "#ff9a8a", many: 0.22, len: 2.4, k: 0.55 });
  F.cels((P) => {
    P.with(heave, () => {
      torso(P);
      // what the fight did to the suit and to him
      for (const q of [[[470, 560], [506, 586], [488, 600], [520, 640], [482, 622], [490, 604]], [[520, 700], [560, 716], [538, 728], [566, 764], [528, 744]], [[452, 660], [470, 700], [446, 694]]]) P.fill(q.map(([x, y]) => [x, y, 1]), { col: "#98939a", col2: "#57505e", grad: [q[0][0], q[0][1], q[0][0] + 40, q[0][1] + 40], hard: 0.9, ink: "#140f1c", inkW: 3.6 });
      for (const [x, y, dx, dy] of [[742, 566, 40, 52], [760, 556, 34, 46], [560, 540, 52, 22], [700, 704, -30, 40], [356, 556, 44, 30]]) { P.line([[x, y], [x + dx * 0.5, y + dy * 0.45], [x + dx, y + dy]], [0, 7, 0], "#140f1c"); P.line([[x + 3, y - 1], [x + dx * 0.5 + 3, y + dy * 0.45 - 1], [x + dx, y + dy - 2]], [0, 2.4, 0], "#d4535a"); }
    });
    head(P, o);
    // the shadow the hanging hair throws: the upper face goes dark, torn along its lower edge
    P.with(turn(o), () => P.fill([[524, 132], [640, 96], [756, 132], [772, 196, 1], [736, 214, 1], [722, 194, 1], [690, 232, 1], [668, 202, 1], [640, 224, 1], [612, 204, 1], [586, 236, 1], [564, 200, 1], [538, 218, 1], [508, 200, 1]], { z: 20, col: "#0b0718", a1: 0.66 }));
    fallen(P, o, [[[600, 96], [552, 236], 58, 20], [[634, 92], [628, 266], 48, -8], [[668, 98], [704, 238], 60, -18], [[702, 118], [758, 218], 42, -8], [[566, 118], [514, 214], 42, 10]]);
    P.with(turn(o), () => {
      // a cut over the cheek, sweat, and the red edge off the rival
      P.line([[728, 252], [740, 268], [748, 290]], [0, 5, 0], "#5c1530", { z: 8 });
      for (const [x, y, k] of [[540, 262, 1], [752, 226, 0.8], [600, 352, 0.9]]) P.fill([[x, y - 9 * k, 1], [x + 4 * k, y + 2], [x, y + 6 * k], [x - 4 * k, y + 2]], { z: 30, col: "#cfe0ff", ink: "#4a5a90", inkW: 1.4 });
      P.with(muzzle, () => P.fill([[800, 180], [800, 420], [640, 420], [676, 390, 1], [728, 366], [758, 324], [754, 298, 1], [772, 266], [766, 236, 1], [774, 204]], { z: 2, clip: SKULL, col: [0.72, 0.09, 0.12], a1: 0.92 }));
    });
    // the red edge along the far shoulder and arm
    P.with(heave, () => P.with(broad, () => {
      const q = [[828, 440], [862, 438], [918, 450], [968, 490], [994, 548], [995, 614], [980, 660], [1012, 716], [1020, 778]];
      P.line(q, [0, 6, 9, 10, 10, 9, 8, 8, 0], [1.3, 0.22, 0.15], { add: 0.2 });
      P.line(q, [0, 20, 26, 26, 26, 24, 20, 20, 0], [0.7, 0.07, 0.08], { add: 1, soft: 14, a1: 0.45 });
    }));
    // breath, hard out of him at the top of each heave
    if (b > 0.3) for (let i = 0; i < 3; i++) P.fill(ring(548 - 40 * i - 30 * b, 370 + 14 * i, 22 + 12 * i, 12 + 7 * i), { col: "#b9c4f0", a1: 0.2 * b, soft: 12, wob: 14 });
  }, cam);
  // the rival comes between him and the light: his bald head and shoulders in shadow, sliding in from the right
  F.cels((P) => {
    const x = 1800 - 860 * smooth(3.65, 4.8, t), y = 40 * (1 - u);
    const q = [[x - 110, -60], [x - 128, 130], [x - 96, 236], [x - 150, 276], [x - 330, 320], [x - 440, 420], [x - 480, 560], [x - 500, 800], [x + 900, 800], [x + 900, -60]].map(([px, py]) => [px, py + y]);
    P.fill(q, { col: "#12020e", a1: 0.9 });
  });
  return { ...LOOK, vig: 0.72, bloom: 0.5 };
}

// ---- 4.80 the silence: the bowed face, eyes shut, the breath slowing, three rings; then the tips of the hair begin to rise ---------
const RINGS = [4.86, 5.38, 6.2];
export function silence(F, t) {
  const T = twos(t), s = T - 4.8, breath = Math.sin(6.283 * (1.25 * s - 0.34 * s * s)) * (1 - 0.35 * s), lift = smooth(6.2, 6.5, T);
  const cam = { x: 640, y: 262 - 6 * ramp(4.8, 6.5, t), zoom: 1.95 + 0.85 * ramp(4.8, 6.5, t) ** 1.4 };
  const o = { t: T, silver: 0, grim: 0.85, shut: true, pitch: 0.3, roll: -0.045, dy: 24 - 4 * breath, brow: 1, wind: 0.25 + 1.6 * lift, whisk: 0.9, blow: lift ? [0, -130 * lift] : undefined };
  F.begin();
  night(F, t, { x: 640, y: 540, zoom: 1.4 });
  dust(F, t, 4, 14, { col: "#aab4d8", many: 0.14, len: 1, k: 0.5 * (1 - smooth(6.18, 6.24, t)) });
  F.cels((P) => {
    bust(P, o);
    fallen(P, o, [[[596, 98], [546, 214], 44, 16], [[650, 92], [648, 204], 30, -7], [[690, 104], [738, 210], 46, -14]]);
  }, cam);
  if (t >= 6.2) dust(F, t - 6.2, 0, -190, { col: "#cfdcff", many: 0.5, len: 3.5, k: smooth(6.2, 6.34, t), zoom: 0.8 });
  F.cels((P) => {
    for (const r of RINGS) {
      const a = (t - r) / 0.62;
      if (a < 0 || a > 1) continue;
      const q = ring(640, 360, 40 + 860 * outCubic(a), 40 + 860 * outCubic(a), 48);
      q.push(q[0], q[1]);
      P.line(q, [5 - 3 * a, 5 - 3 * a], [0.82, 0.88, 1.1], { a1: 0.85 * (1 - a) ** 0.7, add: 0.5, wob: 0 });
      P.line(q, [22, 22], [0.4, 0.48, 0.8], { a1: 0.2 * (1 - a), add: 1, soft: 14, wob: 0 });
    }
    if (lift) for (let i = 0; i < 26; i++) {
      // stones lift on both sides of him, never across the face
      const x = (i % 2 ? 160 : 930) + 190 * hash(i), y = 620 - 260 * hash(i + 9) - (t - 6.2) * (300 + 400 * hash(i + 3)), r = 3 + 7 * hash(i + 5);
      P.fill([[x, y - r, 1], [x + r, y + r * 0.3, 1], [x - r * 0.2, y + r, 1], [x - r * 0.8, y, 1]], { col: "#3a3658", ink: "#0c0a16", inkW: 2, rim: "#cfe0ff", rimW: 3, rimDir: [-0.5, -0.8], a1: lift });
    }
  });
  return { ...LOOK, sat: 0.16, bloom: 0.4, vig: 0.78, grain: 0.06, tint: [0.92, 0.95, 1.06] };
}

// ---- 7.65 he wakes: the eyes shut for four frames, open and silver, and the silver runs out along the hair ------------------------
const OPEN = 7.65 + 4 / 24;
const star = (P, x, y, r, a) => P.fill(Array.from({ length: 8 }, (_, i) => { const d = i % 2 ? r * 0.13 : r * (i % 4 ? 0.55 : 1); return [x + d * Math.cos(i * 0.785 + a), y + d * Math.sin(i * 0.785 + a), 1]; }), { z: 40, col: [1.6, 1.8, 2.5], add: 0.8, wob: 0 });
export function awaken(F, t) {
  const open = t >= OPEN - 1e-6, n = open ? Math.floor((t - OPEN) * 12 + 1e-6) : -1, silver = clamp((n + 1) / 5), T = twos(t);
  const back = open ? outCubic(ramp(OPEN, OPEN + 0.46, t)) : 0;
  const cam = { x: 640, y: 200 - 26 * back, zoom: 3.75 - 1.5 * back - (open ? 0 : 0.2 * ramp(OPEN, 7.65, t)) };
  F.begin();
  night(F, t, { x: 640, y: 420, aura: silver, zoom: 1.7 });
  F.cels((P) => {
    const o = { t: T, silver, shut: !open, grim: 0.7, wind: 0.5 + 3 * silver, whisk: 0.55, blow: open ? [0, -16 * silver] : undefined };
    head(P, o);
    if (!open) return;
    near(P, T);
    const k = 1 + 0.6 * Math.max(0, 1 - n) + 0.12 * Math.sin(t * 40);
    star(P, 566, 195, 17 * k, 0); star(P, 714, 195, 17 * k, 0);
  }, cam);
  if (open) dust(F, t, 0, -240, { col: "#cfdcff", many: 0.4, len: 6, k: silver });
  const hit = open ? Math.exp(-(t - OPEN) / 0.07) : 0;
  return { ...LOOK, bars: 0.14, bloom: 0.45 + 0.5 * hit, vig: 0.72, sat: open ? 1.05 : 0.5, flash: 0.42 * hit, flashC: [0.82, 0.9, 1] };
}
