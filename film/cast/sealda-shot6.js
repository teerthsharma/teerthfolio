// Shot 6, 8.1 to 9.4 s: blades locked. He yields, then at 9.0 s he shoves. Red from the penguin's blade on the small face,
// green from Sealda's on the grille; the two faces stand clear on either side of the X.
import { mix, scale } from "../painter.js";
import { outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { SKULL, turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { below, relit } from "./sealda-shot2.js";
import { beam, dust, GREEN, hall, hash, hilt, LOOK, oval, place, RED, sparks } from "./sealda-kit.js";

const SHOVE = 0.9;
const seat = (x, y) => [602 + (x - 640) * 0.8, 422 + (y - 235) * 0.8]; // sealda.js's own seat of the head on the bust
const toward = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

function paw(P, at, ang, fur, rim, side) {
  const c = Math.cos(ang), n = Math.sin(ang), q = (u, v = 0) => [at[0] + c * u - n * v, at[1] + n * u + c * v];
  P.fill([q(-150, 20 * side), q(-108, -38 * side), q(-30, -46 * side), q(-14, -10 * side), q(-26, 40 * side), q(-90, 56 * side), q(-200, 130 * side), q(-240, 80 * side)], { col: fur[0], col2: fur[1], grad: [...q(-30, -40), ...q(-160, 90 * side)], hard: 0.55, jag: 8, tex: 0.3, ink: INK, inkW: 7, rim, rimW: 14, rimDir: [-side * 0.4, -0.9] });
  for (let i = 0; i < 3; i++) P.line([q(-92 + 27 * i, -38 * side), q(-84 + 27 * i, -6 * side), q(-90 + 27 * i, 22 * side)], [0, 7, 3], INK);
}

export function shot6(F, t) {
  const push = smooth(0, 1.3, t), give = smooth(0.45, 0.82, t) * (1 - smooth(0.88, 0.96, t)), shove = outBack(ramp(SHOVE, SHOVE + 0.14, t));
  const tremble = 5 * Math.sin(t * 57) * (1 + 0.8 * give), x = 656 + tremble - 46 * give + 44 * shove, y = 320 - tremble * 0.6 + 12 * give - 12 * shove;
  const cam = { x: 648 + 10 * shove, y: mix(360, 345, push), zoom: mix(1.04, 1.14, push) + 0.06 * shove, roll: -0.05 + 0.02 * push - 0.025 * shove };
  const G = [446 + 44 * shove - 22 * give, 604], R = [904 + 30 * shove - 30 * give, 604], gEnd = toward(G, [x, y], 2.5), rEnd = toward(R, [x, y], 2.3);
  const flick = 0.85 + 0.3 * hash(Math.floor(t * 24)), bang = Math.max(0, 1 - Math.abs(t - SHOVE - 0.02) * 12);
  hall(F, 8.1 + t, { foe: 0.55, hor: 560, R: 420, win: [656, 320], cam });
  // the light of the lock thrown on the hall behind them
  F.cels((P) => {
    P.fill(oval(x - 40, y, 330, 250), { col: [0.02, 0.2, 0.06], add: 1, soft: 200, a1: 0.5 * flick, wob: 0 });
    P.fill(oval(x + 90, y + 40, 260, 320), { col: [0.4, 0.015, 0.02], add: 1, soft: 200, a1: 0.5 * flick, wob: 0 });
  }, cam);
  // the penguin: recoils and rises when the small one shoves
  const foe = place(1004 - 26 * push - 14 * give + 34 * shove, 258 + 10 * give - 20 * shove, 1.5, 640, 230);
  F.cels((P) => P.with(foe, () => {
    vader(relit(P, { part: (f) => (f.rim && !f.add ? { rim: "#4dff86", rimW: Math.max(20, f.rimW ?? 0), rimDir: [-1, 0.15] } : null) }), { t, saber: false, fog: false, halo: 0.5, breath: 0.45 + 0.55 * shove });
    P.with(below, () => {
      // hard green planes on the grille, the dome's left edge and the lens rims
      P.fill([[638, 226], [604, 242], [573, 300], [575, 317], [636, 334], [622, 292], [630, 246]], { col: [0.02, 0.42, 0.12], add: 1, a1: 0.75 * flick, wob: 0 });
      for (let i = 0; i < 5; i++) { const gy = 250 + 16 * i, w = 24 + 8.5 * i; P.line([[640 - w, gy + 13], [640 - w * 0.5, gy + 9], [642 - w * 0.1, gy + 5]], [0, 3.4, 0], [0.4, 1.4, 0.55], { wob: 0 }); }
      P.line([[560, 40], [502, 94], [474, 178], [466, 250], [442, 306], [402, 346], [356, 374]], [0, 9, 13, 14, 12, 9, 0], [0.25, 1.5, 0.5], { add: 0.5, soft: 3, a1: flick });
      for (const s of [-1, 1]) P.line([[640 + s * 80 - 50, 216], [640 + s * 80 - 56, 190], [640 + s * 80 - 34, 156]], [0, 8, 0], [0.4, 1.8, 0.7], { wob: 0 });
    });
  }), cam);
  // the small one: red on the side toward the cross, his own green under him
  F.cels((P) => {
    const open = 0.26 + 0.1 * smooth(0.3, 0.45, t) - 0.2 * give + 0.36 * shove, lean = [244 + 14 * push - 24 * give + 46 * shove, 420 + 12 * give - 18 * shove];
    const rig = turn({ yaw: 0.42 + 0.08 * shove, pitch: 0.05 + 0.08 * give - 0.07 * shove, roll: 0.06 - 0.08 * give + 0.07 * shove });
    P.with(place(lean[0], lean[1], 1.32, 602, 440), () => {
      bust(relit(P, { part: (f) => (f.rim && f.rimDir?.[0] > 0 ? { rim: "#ff4434", rimW: Math.max(15, f.rimW ?? 0) } : null) }), { t: twos(t), open, saber: false, stick: false, arm: false }, rig);
      P.with(seat, () => P.with(rig, () => {
        P.fill([[752, 100], [734, 170], [740, 232], [724, 290], [700, 344], [690, 390], [850, 390], [850, 90]], { clip: SKULL, col: [0.85, 0.02, 0.02], add: 0.6, a1: 0.7 * flick, soft: 34, wob: 0 });
        P.line([[730, 126], [764, 170], [778, 226], [776, 286], [760, 340]], [0, 5, 6, 5, 0], [2.4, 0.35, 0.2], { wob: 0, a1: flick });
      }));
    });
  }, cam);
  F.cels((P) => {
    const ga = Math.atan2(y - G[1], x - G[0]), ra = Math.atan2(y - R[1], x - R[0]);
    beam(P, G, gEnd, GREEN, 26 + 3 * flick + 8 * shove);
    beam(P, R, rEnd, RED, 30 + 3 * flick);
    hilt(P, G, ga, 1.25); hilt(P, R, ra, 1.25);
    paw(P, G, ga, ["#93a468", "#25342a"], "#b6ffb0", 1);
    paw(P, R, ra, ["#2a2538", "#05040b"], "#ff3a2e", -1);
    // a flare lying across the frame from where they grind, and rings of force
    P.line([[x - 520, y], [x, y], [x + 520, y]], [0, 7 * flick + 12 * bang, 0], [1.1, 0.85, 0.45], { add: 1, soft: 6, a1: 0.55, wob: 0 });
    P.line([[x - 170, y], [x, y], [x + 170, y]], [0, 4, 0], [2.4, 2.2, 1.8], { add: 0.6, wob: 0 });
    for (const [at, size] of [[0.24, 0.6], [0.56, 0.7], [SHOVE, 1.5]]) { const a = t - at; if (a >= 0 && a < 0.22) {
      const r = 50 + 430 * size * outCubic(a / 0.22);
      // a broken shock, six torn arcs
      for (let i = 0; i < 6; i++) { const g = i * 1.047 + at * 7 + 0.4 * hash(i), span = 0.35 + 0.35 * hash(i + at * 9); P.line([0, 0.25, 0.5, 0.75, 1].map((u) => [x + r * Math.cos(g + span * u), y + r * 0.82 * Math.sin(g + span * u)]), [0, 15 * size * (1 - a / 0.22), 0], i % 2 ? [2.6, 2.3, 1.6] : [1.8, 1.1, 0.4], { wob: 0 }); }
    } }
    sparks(P, t, x, y, 0.46 + 0.08 * Math.sin(t * 23) + 0.34 * bang, 64);
    // molten drops that arc out and fall past the lens
    for (let i = 0; i < 16; i++) {
      const u = (t * 1.9 + hash(i + 71)) % 1, a = -0.3 - 2.55 * hash(i + 5), v = 240 + 420 * hash(i + 9), at = (w) => [x + Math.cos(a) * v * w * 1.3, y + Math.sin(a) * v * w + 760 * w * w];
      P.line([at(u), at(Math.max(0, u - 0.06)), at(Math.max(0, u - 0.12))], [(5 + 9 * hash(i)) * (1 - u), 3 * (1 - u), 0], i % 4 ? [3, 1.9, 0.6] : [1, 3, 1.4], { wob: 0 });
    }
    dust(P, t, [1.3, 0.8, 0.4], 26, 61);
    for (let i = 0; i < 9; i++) { const u = (hash(i + 3) + t * 0.5) % 1, r = 8 + 20 * hash(i + 12); P.fill(oval(1340 * hash(i + 40) - 30, 720 - 700 * u, r, r, 10), { col: i % 2 ? scale(GREEN, 0.7) : [1.3, 0.2, 0.1], add: 1, soft: r * 0.7, a1: 0.45 * Math.sin(Math.PI * u), wob: 0 }); }
  }, cam);
  return { ...LOOK, bloom: 0.42 + 0.14 * bang, knee: 1.02, flash: 0.45 * Math.max(0, 1 - t * 9) + 0.07 * bang, zoomBlur: 0.06 * Math.exp(-t * 9) + 0.05 * bang, zoomAt: [x / 1280, 1 - y / 720], fringe: 0.003 + 0.007 * bang };
}
