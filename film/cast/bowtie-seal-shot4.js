// Shot 4: two ears, then the line, then one huge picture. At the first ear we watch it lean in; at the second we stand behind its back and see
// the pup's face change. The line pops faster; then every answer runs into one star. Cold windows, gold from the bubbles.
import { burst, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { rays } from "./hero-kit.js";
import { culprit } from "./bowtie-seal-enemy.js";
import { bubble, drapes, dust, FILM, flood, glow, pic, place, ROW, truthful } from "./bowtie-seal-kit.js";
import { gallery, witness } from "./bowtie-seal-shot2.js";

const BLACK = "#020106";
// the culprit with the middle of its head at (x, y); mirror turns its beak to the right
function lurker(P, x, y, s, { t, face = 1, mirror = false, ang = 0, sx = 1, gold = 0, wide = 0, lift = 0 }) {
  const m = mirror ? -1 : 1, c = Math.cos(ang), n = Math.sin(ang);
  P.with((px, py) => { const dx = (px - 794) * s * m * sx, dy = (py - 230) * s; return [x + dx * c - dy * n, y + dx * n + dy * c, s]; }, () => culprit(P, { t, lean: -2.5, face, gold, wide, lift }));
}
const shape = (P, q) => P.fill(q, { col: BLACK, wob: 0.6 });
const spark = (P, x, y, r, col = [2.2, 1.7, 0.5]) => P.fill([[x, y - r * 1.6, 1], [x + r * 0.22, y - r * 0.22], [x + r, y, 1], [x + r * 0.22, y + r * 0.22], [x, y + r * 1.6, 1], [x - r * 0.22, y + r * 0.22], [x - r, y, 1], [x - r * 0.22, y - r * 0.22]], { col, wob: 0 });

// ---- ear one: it slides in from the left, a flipper round the far shoulder ------------------------------------------------------------------------
function ear(F, t, u) {
  const d = twos(u, 24), push = outCubic(u / 0.7), said = u >= 0.36, heard = u >= 0.2;
  gallery(F, t, { cam: [0.3 + 0.12 * u, 1.35, 1.6 + 0.3 * push], ang: 0.3, horizon: 380 });
  const lean = outBack(ramp(0, 0.28, u)), cam = { x: 640 - 14 * push, y: 372, zoom: 1.0 + 0.07 * push };
  F.cels((P) => {
    flood(P, "#0a0830", 0.28);
    glow(P, 830, 440, 470, 420, [0.2, 0.34, 0.75], 0.75);
    if (said) glow(P, 1060, 230, 380, 330, [1.0, 0.62, 0.05], 0.6 * ramp(0.36, 0.5, u));
    const x = mix(-90, 395, lean), y = 404 + 6 * Math.sin(u * 9);
    shape(P, [[x - 40, 560], [x + 300, 640], [860, 690], [1010, 590, 1], [1030, 660], [900, 790], [x - 40, 800]]);
    lurker(P, x, y, 1.12, { t: d, mirror: true, ang: 0.05 + 0.08 * lean });
    const jolt = said ? Math.max(0, 1 - (u - 0.36) * 7) : 0;
    place(P, 800 + 10 * jolt, 766 - 22 * jolt, 1.75 * (1 + 0.03 * jolt), () => witness(P, {
      i: 0, t: d, card: ROW[0].pic, high: true, fine: true, ink: 3.4, shadow: false,
      mood: said ? "daze" : heard ? "shock" : "glad", look: said ? 0 : heard ? -1 : 0, say: said ? 1 : heard ? 0 : 0.5,
      key: said ? "#ffc22e" : "#8fcaff", dir: [0.85, -0.45],
    }), said ? 0.05 : heard ? 0.09 * ramp(0.2, 0.3, u) : -0.03);
    const g = outBack(ramp(0.14, 0.3, u));
    shape(P, [[1062, 500], [985, 532], [912, 556, 1], [938, 576], [894, 596, 1], [936, 608], [916, 640, 1], [990, 624], [1074, 596]].map(([a, b, c]) => [a + 120 * (1 - g), b + 90 * (1 - g), c]));
    if (said) {
      bubble(P, 1082, 300, 112, "star", { k: ramp(0.36, 0.45, u), tail: [-1.15, 1.45] });
      burst(P, u - 0.37, 1082, 300, 16, 270, [2.0, 1.5, 0.4], 7);
    }
  }, cam);
  F.cels(drapes);
  dust(F, t, 0);
}

// ---- ear two: from behind its back. The heart it was about to say turns, in its own bubble, into the star --------------------------------------------
function back(F, t, u) {
  const d = twos(u, 24), push = outCubic(u / 0.6), heard = u >= 0.17, said = u >= 0.29;
  gallery(F, t, { cam: [-0.6 - 0.1 * u, 1.3, 2.0 + 0.3 * push], ang: 0.85, horizon: 390 });
  const cam = { x: 640 + 18 * push, y: 372, zoom: 1.0 + 0.08 * push };
  F.cels((P) => {
    flood(P, "#0a0830", 0.24);
    glow(P, 420, 430, 420, 400, said ? [1.0, 0.6, 0.06] : [1.0, 0.24, 0.45], said ? 0.6 : 0.32);
    glow(P, 960, 300, 470, 430, [0.3, 0.5, 1.0], 0.85);
    const jolt = said ? Math.max(0, 1 - (u - 0.29) * 7) : 0;
    place(P, 440 - 8 * jolt, 790 - 24 * jolt, 1.88 * (1 + 0.035 * jolt), () => witness(P, {
      i: 1, t: d, card: ROW[1].pic, high: true, fine: true, ink: 3.4, shadow: false,
      mood: said ? "daze" : heard ? "shock" : "glad", look: said ? 0 : heard ? 1 : -0.2, say: said ? 1 : heard ? 0.25 : 0.7,
      key: said ? "#ffc22e" : "#ff9ab4", dir: said ? [-0.85, -0.45] : [-0.6, -0.7],
    }), said ? -0.05 : heard ? -0.1 * ramp(0.17, 0.27, u) : 0.02);
    const turn = ramp(0.25, 0.33, u), squash = Math.max(0.06, Math.abs(Math.cos(Math.PI * turn))), shiver = heard && !said ? 9 * Math.sin(u * 190) : 0, bx = 204 + shiver, by = 272;
    P.with((x, y) => [bx + (x - bx) * squash, y], () => bubble(P, bx, by, said ? 104 : 84, turn > 0.5 ? "star" : "heart", { k: ramp(0.02, 0.12, u), tail: [1.25, 1.5] }));
    if (said) burst(P, u - 0.3, 204, 272, 16, 260, [2.0, 1.5, 0.4], 23);
    const press = outBack(ramp(0.12, 0.24, u)), look = u >= 0.43;
    lurker(P, mix(1110, 985, press), mix(262, 300, press), 1.5, { t: d, face: look ? 1 : 0, ang: -0.1 * press });
  }, cam);
  F.cels(drapes);
  dust(F, t, 0);
}

const POPS = [0.01, 0.19, 0.33, 0.44, 0.53, 0.6, 0.66, 0.71, 0.755], GAP = 250;
function line(F, t, u) {
  const d = twos(u, 24);
  let run = 0;
  for (let i = 1; i < 9; i++) run += outCubic(ramp(POPS[i] - 0.05, POPS[i] + 0.01, u));
  const said = POPS.filter((p) => u >= p).length, z = mix(1.2, 0.68, smooth(0.08, 0.8, u)), at = (i) => i * GAP;
  const cur = run * GAP, x = cur - mix(10, 300, smooth(0.05, 0.7, u)) / z, cam = { x, y: 548 - 188 / z, zoom: z };
  gallery(F, t, { cam: [-1.2 + run * 0.2, 1.5, 0.6], ang: 0.2, horizon: 290 });
  F.cels((P) => {
    flood(P, "#0a0830", 0.2);
    for (let i = 0; i < said; i++) glow(P, 640 + (at(i) - x) * z, 430, 150 * z, 190 * z, truthful(ROW[i]) && ROW[i].pic !== "star" ? [0.1, 0.55, 0.9] : [1.0, 0.6, 0.06], 0.45);
  });
  F.cels((P) => {
    const speed = POPS.slice(1).reduce((v, p) => Math.max(v, 1 - Math.abs(u - (p - 0.02)) * 28), 0), own = (i) => truthful(ROW[i]) && ROW[i].pic !== "star";
    lurker(P, cur + 226, 246 - 18 * speed, 0.92, { t: d, sx: 1 + 0.3 * speed, ang: -0.12 });
    if (speed > 0.2) for (let k = 0; k < 4; k++) P.line([[cur + 420, 180 + 62 * k], [cur + 600 + 80 * hash(k + said), 180 + 62 * k]], [9 * speed, 0], BLACK);
    ROW.forEach((s, i) => {
      if (at(i) < x - 700 / z - 200 || at(i) > x + 700 / z + 200) return;
      const done = u >= POPS[i], hop = Math.sin(Math.PI * ramp(POPS[i], POPS[i] + 0.13, u)), next = i === said;
      place(P, at(i), 548 - 30 * hop, 1.0 + 0.05 * hop, () => witness(P, {
        i, t: d, card: s.pic, mood: done ? (truthful(s) ? "calm" : "daze") : next ? "shock" : "calm", look: done ? 0 : next ? 0.9 : 0.3, say: done ? 0.8 : 0,
        key: done ? (own(i) ? "#8fe8ff" : "#ffc22e") : "#8fcaff", dir: [0.8, -0.5],
      }), done ? (i % 2 ? 0.05 : -0.05) : next ? -0.08 : 0);
    });
    ROW.forEach((s, i) => {
      if (i >= said) return;
      const y = 216 + 32 * (i % 2);
      bubble(P, at(i) - 16, y, 68, s.say, { k: ramp(POPS[i], POPS[i] + 0.08, u), tail: [0.25, 1.4] });
      burst(P, u - POPS[i], at(i) - 16, y, 9, 150, own(i) ? [0.6, 1.6, 2.0] : [2.0, 1.5, 0.4], i * 13);
    });
  }, cam);
  F.cels(drapes);
  dust(F, t, 0);
}

// ---- the greatest frame: nine of them, six threads into one star, and it behind ---------------------------------------------------------------------
// the middle one, with the drop, sits low and small so the star shows over its head
const SEAT = [[146, 482], [258, 539], [380, 569], [508, 583], [640, 634], [772, 583], [900, 569], [1022, 539], [1134, 482]];
function all(F, t, u) {
  const d = twos(u, 24), rise = outBack(ramp(0.02, 0.34, u)), sy = 366, push = smooth(0.25, 1.1, u);
  const cam = { x: 640, y: mix(360, 352, push), zoom: mix(1.0, 1.04, push) }, beat = 1 + 0.035 * Math.sin(u * 15);
  const slam = mix(2.7, 1, outCubic(ramp(0, 0.13, u))) + 0.12 * Math.sin(Math.PI * ramp(0.13, 0.3, u));
  gallery(F, t, { cam: [0.2, 1.2, 1.5], ang: 0, horizon: 420 });
  F.cels((P) => {
    flood(P, "#140c4a", 0.45);
    glow(P, 640, 230, 660, 420, [0.1, 0.22, 0.8], 0.82);
    rays(P, 640, sy, 34, 290, "#ffb21e", Math.floor(d * 12), 0.011);
    rays(P, 640, sy, 40, 430, "#0a0630", Math.floor(d * 12) + 40, 0.012);
    glow(P, 640, sy, 520, 400, [1.0, 0.55, 0.04], 0.7 * ramp(0.05, 0.3, u));
  }, cam);
  F.cels((P) => {
    const y = 84 + 120 * (1 - rise), open = 0.55 + 0.45 * rise;
    for (const m of [-1, 1]) {
      const X = (v) => 640 + m * v * open;
      shape(P, [[X(120), y + 100], [X(300), y + 66], [X(470), y - 20], [X(600), y - 70, 1], [X(548), y + 16], [X(648), y + 42, 1], [X(552), y + 82], [X(628), y + 150, 1], [X(486), y + 148], [X(520), y + 236, 1], [X(360), y + 214], [X(170), y + 260]]);
    }
    // the threads' pulse lights its teeth from below, and once the grin widens
    lurker(P, 640, y, 1.04, { t: d, lift: 36, gold: ramp(0.4, 0.5, u) * (0.75 + 0.25 * Math.sin(u * 15)), wide: outBack(ramp(0.63, 0.75, u)) });
  }, cam);
  F.cels((P) => {
    ROW.forEach((s, i) => {
      if (truthful(s)) return;
      const [x, y] = SEAT[i], k = outCubic(ramp(0.08 + 0.012 * i, 0.3 + 0.012 * i, u)), x0 = x, y0 = y - 180, mx = mix(x0, 640, 0.3), my = Math.min(y0, sy) - 118;
      const at = (v) => [(1 - v) ** 2 * x0 + 2 * v * (1 - v) * mx + v * v * 640, (1 - v) ** 2 * y0 + 2 * v * (1 - v) * my + v * v * sy];
      if (k <= 0) return;
      const q = Array.from({ length: 13 }, (_, j) => at((k * j) / 12));
      P.line(q, [6, 26, 30], [1.0, 0.55, 0.05], { add: 1, soft: 12, a1: 0.55 });
      P.line(q, [3, 10, 12], "#ffd24a", { wob: 0 });
      P.line(q, [1, 3.5, 4], [2.6, 2.3, 1.4], { wob: 0 });
      spark(P, ...at((u * 1.9 + i * 0.13) % 1), 11 * k);
    });
    // and once, as the grin widens
    place(P, 640, sy, slam * beat * (1 + 0.08 * Math.sin(Math.PI * ramp(0.63, 0.87, u))), () => {
      pic(P, "star", 0, 0, 102);
      P.line([[-48, -9], [-27, -23], [-11, -59]], [0, 10, 0], [1.8, 1.6, 0.9]);
    }, 0.05 * Math.sin(u * 4));
    spark(P, 694, sy - 56, 28 * Math.max(0, Math.sin(u * 7)) * slam, [2.6, 2.4, 1.8]);
    burst(P, u - 0.08, 640, sy, 34, 660, [2.0, 1.4, 0.3], 41);
  }, cam);
  F.cels((P) => {
    // the three who told the truth sit in front
    [...ROW].sort((a, b) => truthful(a) - truthful(b)).forEach((s) => {
      const i = s.i, own = truthful(s), [x, y] = SEAT[i], hop = Math.sin(Math.PI * ramp(0.02 + 0.015 * i, 0.22 + 0.015 * i, u));
      if (own) glow(P, x, y - 100, 90, 130, [0.1, 0.7, 1.0], 0.55);
      place(P, x, y - 26 * hop, i === 4 ? 0.702 : 0.78, () => witness(P, {
        i, t: d, card: s.pic, mood: own ? "calm" : "daze", say: own ? 0 : 0.6, look: own ? 0 : (640 - x) / 700, lookY: own ? 0 : -0.6,
        key: own ? "#8fe8ff" : "#ffc22e", dir: own ? [-0.6, -0.7] : [x < 640 ? 0.8 : -0.8, -0.6],
      }), own ? 0 : ((640 - x) / 640) * 0.09);
    });
    ROW.forEach((s, i) => { if (truthful(s)) bubble(P, SEAT[i][0], SEAT[i][1] - 254, 42, s.say, { k: ramp(0.3, 0.42, u), tail: [0.2, 1.4] }); });
  }, cam);
  F.cels(drapes);
  dust(F, t, 0);
}

export function shot4(F, t) {
  if (t < 0.7 - 1e-6) { ear(F, t, t); return { ...FILM, flash: 0.22 * Math.max(0, 1 - t * 10), zoomBlur: 0.06 * Math.max(0, 1 - Math.abs(t - 0.38) * 10) }; }
  if (t < 1.3 - 1e-6) { back(F, t, t - 0.7); return { ...FILM, zoomBlur: 0.08 * Math.max(0, 1 - (t - 0.7) * 9) }; }
  if (t < 2.1 - 1e-6) { line(F, t, t - 1.3); return { ...FILM, bloom: 0.46, zoomBlur: 0.05 * Math.max(0, 1 - (t - 1.3) * 8) }; }
  const u = Math.max(0, t - 2.1);
  all(F, t, u);
  return { ...FILM, bloom: 0.52, knee: 1.0, neg: u < 0.06 ? 1 : 0, flash: u < 0.06 ? 0 : 0.36 * Math.max(0, 1 - (u - 0.06) * 8), flashC: [1, 0.85, 0.4], zoomBlur: u < 0.06 ? 0 : 0.11 * Math.max(0, 1 - (u - 0.06) * 6), zoomAt: [0.5, 0.52] };
}
