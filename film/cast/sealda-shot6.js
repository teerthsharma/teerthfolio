// Shot 6, 8.1 to 9.0 s: the blades meet over the lens, then the small one spins past it inside a ring of green.
// lock() is the drawing shot 7 ends on: blades crossed, a face on either side, pushed down and shoved back.
import { mix, scale } from "../painter.js";
import { burst, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { SKULL, turn } from "./seal-head.js";
import { back, bust, head, side } from "./sealda.js";
import { vader } from "./sealda-enemy.js";
import { below, relit } from "./sealda-shot2.js";
import { flat } from "./hero-kit.js";
import { beam, dust, GREEN, hall, hash, hilt, LOOK, oval, place, RED, sparks } from "./sealda-kit.js";

const SHOVE = 0.55; // 10.2 s
const seat = (x, y) => [602 + (x - 640) * 0.8, 422 + (y - 235) * 0.8]; // sealda.js's own seat of the head on the bust
const toward = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

function paw(P, at, ang, fur, rim, side) {
  const c = Math.cos(ang), n = Math.sin(ang), q = (u, v = 0) => [at[0] + c * u - n * v, at[1] + n * u + c * v];
  P.fill([q(-150, 20 * side), q(-108, -38 * side), q(-30, -46 * side), q(-14, -10 * side), q(-26, 40 * side), q(-90, 56 * side), q(-200, 130 * side), q(-240, 80 * side)], { col: fur[0], col2: fur[1], grad: [...q(-30, -40), ...q(-160, 90 * side)], hard: 0.55, jag: 8, tex: 0.3, ink: INK, inkW: 7, rim, rimW: 14, rimDir: [-side * 0.4, -0.9] });
  for (let i = 0; i < 3; i++) P.line([q(-92 + 27 * i, -38 * side), q(-84 + 27 * i, -6 * side), q(-90 + 27 * i, 22 * side)], [0, 7, 3], INK);
}

// t from 9.65 s
export function lock(F, t) {
  const push = smooth(0, 0.85, t), shove = outBack(ramp(SHOVE, SHOVE + 0.14, t)), give = smooth(0.04, 0.5, t) * (1 - ramp(SHOVE, SHOVE + 0.1, t));
  const tremble = 5 * Math.sin(t * 57) * (1 + 0.8 * give), x = 656 + tremble - 60 * give + 34 * shove, y = 320 - tremble * 0.6 + 14 * give - 10 * shove;
  const cam = { x: 648 + 10 * shove, y: mix(360, 345, push), zoom: mix(1.04, 1.14, push) + 0.06 * shove, roll: -0.05 + 0.02 * push - 0.025 * shove };
  const G = [446 + 44 * shove - 22 * give, 604], R = [904 + 30 * shove - 30 * give, 604], gEnd = toward(G, [x, y], 2.5), rEnd = toward(R, [x, y], 2.3);
  const flick = 0.85 + 0.3 * hash(Math.floor(t * 24)), bang = Math.max(0, 1 - Math.abs(t - SHOVE - 0.02) * 12);
  hall(F, 9.65 + t, { foe: 0.55, hor: 560, R: 420, win: [656, 320], cam });
  F.cels((P) => {
    P.fill(oval(x - 40, y, 330, 250), { col: [0.02, 0.2, 0.06], add: 1, soft: 200, a1: 0.5 * flick, wob: 0 });
    P.fill(oval(x + 90, y + 40, 260, 320), { col: [0.4, 0.015, 0.02], add: 1, soft: 200, a1: 0.5 * flick, wob: 0 });
  }, cam);
  // the penguin: recoils and rises when the small one shoves
  const foe = place(1004 - 26 * push - 14 * give + 34 * shove, 258 + 10 * give - 20 * shove, 1.5, 640, 230);
  F.cels((P) => P.with(foe, () => {
    vader(relit(P, { part: (f) => (f.rim && !f.add ? { rim: "#4dff86", rimW: Math.max(20, f.rimW ?? 0), rimDir: [-1, 0.15] } : null) }), { t, saber: false, fog: false, halo: 0.5, breath: 0.45 + 0.55 * shove });
    P.with(below, () => {
      P.fill([[638, 226], [604, 242], [573, 300], [575, 317], [636, 334], [622, 292], [630, 246]], { col: [0.02, 0.42, 0.12], add: 1, a1: 0.75 * flick, wob: 0 });
      for (let i = 0; i < 5; i++) { const gy = 250 + 16 * i, w = 24 + 8.5 * i; P.line([[640 - w, gy + 13], [640 - w * 0.5, gy + 9], [642 - w * 0.1, gy + 5]], [0, 3.4, 0], [0.4, 1.4, 0.55], { wob: 0 }); }
      P.line([[560, 40], [502, 94], [474, 178], [466, 250], [442, 306], [402, 346], [356, 374]], [0, 9, 13, 14, 12, 9, 0], [0.25, 1.5, 0.5], { add: 0.5, soft: 3, a1: flick });
      for (const s of [-1, 1]) P.line([[640 + s * 80 - 50, 216], [640 + s * 80 - 56, 190], [640 + s * 80 - 34, 156]], [0, 8, 0], [0.4, 1.8, 0.7], { wob: 0 });
    });
  }), cam);
  // the small one: red on the side toward the cross, his own green under him
  F.cels((P) => {
    // the face does not change: only the body is pushed and pushes back
    const open = 0.34, lean = [244 + 14 * push - 30 * give + 40 * shove, 420 + 14 * give - 14 * shove];
    const rig = turn({ yaw: 0.44, pitch: 0.05, roll: 0.04 });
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
    P.line([[x - 520, y], [x, y], [x + 520, y]], [0, 7 * flick + 12 * bang, 0], [1.1, 0.85, 0.45], { add: 1, soft: 6, a1: 0.55, wob: 0 });
    P.line([[x - 170, y], [x, y], [x + 170, y]], [0, 4, 0], [2.4, 2.2, 1.8], { add: 0.6, wob: 0 });
    for (const [at, size] of [[0.02, 0.6], [SHOVE, 1.5]]) { const a = t - at; if (a >= 0 && a < 0.22) {
      const r = 50 + 430 * size * outCubic(a / 0.22);
      for (let i = 0; i < 6; i++) { const g = i * 1.047 + at * 7 + 0.4 * hash(i), span = 0.35 + 0.35 * hash(i + at * 9); P.line([0, 0.25, 0.5, 0.75, 1].map((u) => [x + r * Math.cos(g + span * u), y + r * 0.82 * Math.sin(g + span * u)]), [0, 15 * size * (1 - a / 0.22), 0], i % 2 ? [2.6, 2.3, 1.6] : [1.8, 1.1, 0.4], { wob: 0 }); }
    } }
    sparks(P, t, x, y, 0.46 + 0.08 * Math.sin(t * 23) + 0.34 * bang, 64);
    for (let i = 0; i < 16; i++) {
      const u = (t * 1.9 + hash(i + 71)) % 1, a = -0.3 - 2.55 * hash(i + 5), v = 240 + 420 * hash(i + 9), at = (w) => [x + Math.cos(a) * v * w * 1.3, y + Math.sin(a) * v * w + 760 * w * w];
      P.line([at(u), at(Math.max(0, u - 0.06)), at(Math.max(0, u - 0.12))], [(5 + 9 * hash(i)) * (1 - u), 3 * (1 - u), 0], i % 4 ? [3, 1.9, 0.6] : [1, 3, 1.4], { wob: 0 });
    }
    dust(P, t, [1.3, 0.8, 0.4], 26, 61);
    for (let i = 0; i < 9; i++) { const u = (hash(i + 3) + t * 0.5) % 1, r = 8 + 20 * hash(i + 12); P.fill(oval(1340 * hash(i + 40) - 30, 720 - 700 * u, r, r, 10), { col: i % 2 ? scale(GREEN, 0.7) : [1.3, 0.2, 0.1], add: 1, soft: r * 0.7, a1: 0.45 * Math.sin(Math.PI * u), wob: 0 }); }
  }, cam);
  return { ...LOOK, bloom: 0.42 + 0.14 * bang, knee: 1.02, flash: 0.05 * bang, zoomBlur: 0.05 * bang, zoomAt: [x / 1280, 1 - y / 720], fringe: 0.003 + 0.007 * bang };
}

// the head without its ear tufts, for a crop so close that they would only curtain the frame
function bald(P) {
  const D = Object.create(P), keep = (o) => !(o?.z <= -14.9 && o.z > -23);
  D.fill = (q, o) => { if (keep(o)) P.fill(q, o); };
  D.line = (q, w, c, o) => { if (keep(o)) P.line(q, w, c, o); };
  return D;
}
// 8.1 to 8.5: the X over the lens; one amber eye under a white brow below left, one star lens above right
function meet(F, t) {
  const tr = 4 * Math.sin(t * 61), x = 640 + tr, y = 360 - tr * 0.6, k = outCubic(t / 0.4), flick = 0.85 + 0.3 * hash(Math.floor(t * 24) + 4);
  const cam = { x: 640, y: 360, zoom: mix(1.0, 1.07, k), roll: -0.02 };
  hall(F, 8.1 + t, { foe: 0.6, hor: 900, R: 430, win: [660, 330], cam });
  // the lens: the left one of his two, three times its size
  F.cels((P) => P.with(place(1066 - 14 * k, 262 + 8 * k, 2.5, 568.5, 205), () => vader(relit(P, { part: () => null }), { t, saber: false, fog: false, halo: 0, breath: 0 })), cam);
  F.cels((P) => {
    const c = [1066 - 14 * k, 262 + 8 * k], arc = (r, a, b) => Array.from({ length: 12 }, (_, i) => { const u = mix(a, b, i / 11); return [c[0] + r * Math.cos(u), c[1] + r * 0.96 * Math.sin(u)]; });
    P.fill(oval(c[0] - 90, c[1] + 40, 190, 170), { col: [0.03, 0.34, 0.11], add: 1, soft: 130, a1: 0.8 * flick, wob: 0 });
    P.line(arc(139, 1.7, 3.7), [0, 16, 22, 0], [0.3, 1.7, 0.6], { add: 0.6, soft: 3, a1: flick, wob: 0 });
    P.line(arc(139, 3.9, 5.2), [0, 9, 12, 0], [2.2, 0.3, 0.2], { add: 0.6, soft: 3, a1: flick, wob: 0 });
    P.line(arc(89, 2.3, 3.3), [0, 9, 0], [0.5, 2.1, 0.8], { wob: 0 });
  }, cam);
  F.cels((P) => {
    const S = 3.15;
    P.with((u, v) => [318 + 12 * k - (u - 571) * S, 446 - 6 * k + (v - 204) * S, S], () => head(bald(relit(P, { part: () => null })), { t: twos(t), open: 0.5, noWhisk: true }));
  }, cam);
  F.cels((P) => {
    P.fill(oval(470, 450, 210, 250), { col: [0.03, 0.32, 0.1], add: 1, soft: 160, a1: 0.7 * flick, wob: 0 });
    P.line([[436, 262], [500, 344], [512, 452], [486, 556]], [0, 12, 14, 0], [0.4, 1.8, 0.65], { add: 0.6, soft: 4, a1: 0.9 * flick, wob: 0 });
    beam(P, [384, 772], [912, -52], GREEN, 34 + 3 * flick);
    beam(P, [896, 772], [368, -52], RED, 36 + 3 * flick);
    P.line([[x - 560, y], [x, y], [x + 560, y]], [0, 8 * flick, 0], [1.1, 0.85, 0.45], { add: 1, soft: 6, a1: 0.6, wob: 0 });
    sparks(P, t, x, y, 0.62, 60);
    dust(P, t, [1.3, 0.8, 0.4], 26, 61);
  }, cam);
  return { ...LOOK, bloom: 0.44, knee: 1.02 };
}

const TOUCH = 0.42; // 8.92 s
// 8.5 to 9.0: past the lens from right to left, a ring of green round him; behind, the tall one sweeps low and they touch
function spin(F, t) {
  const u = t < TOUCH - 0.004 ? t : t < TOUCH + 0.038 ? TOUCH : t - 1 / 24, q = u / TOUCH;
  const x = 990 - 640 * (q < 1 ? q * q * (3 - 2 * q) * 0.45 + q * 0.55 : 1 + (q - 1) * 0.6), y = 505 + 18 * Math.sin(q * 3), hot = Math.max(0, 1 - Math.abs(t - TOUCH - 0.02) * 14);
  const cam = { x: 640, y: 360, zoom: 1.02 + 0.04 * q + 0.03 * hot, roll: mix(0.03, -0.035, q) };
  hall(F, 8.5 + u, { foe: 0.8, hor: 548, R: 330, win: [820, 210], cam });
  const loop = (cx, cy, w) => { const c = Math.cos(w) * 470, d = Math.sin(w) * 150; return [cx + c * 0.985 + d * 0.14, cy + c * -0.14 + d * 0.985]; };
  const H = [1036, 424], meetAt = loop(356, 524, 0.62), far = Math.atan2(meetAt[1] - H[1], meetAt[0] - H[0]), reach = Math.hypot(meetAt[0] - H[0], meetAt[1] - H[1]);
  const ang = (w) => mix(0.75, far, smooth(0, TOUCH, w)) - 0.14 * ramp(TOUCH, TOUCH + 0.06, w), tip = (w, r) => [H[0] + r * Math.cos(ang(w)), H[1] + r * Math.sin(ang(w))];
  F.cels((P) => {
    P.with(place(806, 372, 0.84, 640, 380), () => vader(relit(P, { col: (c) => scale(c, 0.8) }), { t, saber: false, fog: false, halo: 1, feet: true, breath: 0.5 }));
    P.line([[950, 366], [1000, 404], H], [70, 46, 36], INK); P.line([[950, 366], [1000, 404], H], [56, 34, 24], "#1c1628"); P.line([[953, 356], [1004, 392], [H[0], H[1] - 8]], [0, 8, 0], "#e0342a");
    // the red blade, its hilt and his closed flipper are all behind the small one, who passes in front of them
    const sweep = Array.from({ length: 14 }, (_, i) => tip(u - 0.14 + (0.14 * i) / 13, reach + 40));
    P.line(sweep.map((_, i) => tip(u - 0.14 + (0.14 * i) / 13, reach * 0.66)), [0, 60, 130], [0.7, 0.02, 0.02], { add: 1, soft: 30, a1: 0.7, wob: 0 });
    P.line(sweep, [0, 8, 18], [2.4, 0.2, 0.1], { add: 0.5, wob: 0 });
    beam(P, H, tip(u, reach + 90), RED, 22);
    hilt(P, H, ang(u), 0.75);
    const grip = [H[0] - 36 * Math.cos(ang(u)), H[1] - 36 * Math.sin(ang(u))], reachIn = Math.atan2(H[1] - 404, H[0] - 1000);
    P.with((a, b) => [grip[0] + (a - grip[0]) * 0.72, grip[1] + (b - grip[1]) * 0.72, 0.72], () => paw(P, [grip[0] + 76 * Math.cos(reachIn), grip[1] + 76 * Math.sin(reachIn)], reachIn, ["#2a2538", "#05040b"], "#ff3a2e", -1));
  }, cam);
  const ring = (a, b) => Array.from({ length: 30 }, (_, i) => loop(x, y - 12, mix(a, b, i / 29)));
  const lead = 2.2 + u * 19;
  const half = (P, a, b, w) => {
    P.line(ring(a, b), new Array(2).fill(w * 3.4), [0.03, 0.46, 0.14], { add: 1, soft: w * 1.5, a1: 0.65, wob: 0 });
    P.line(ring(a, b), new Array(2).fill(w), GREEN, { wob: 0 });
    P.line(ring(a, b), new Array(2).fill(w * 0.34), [2.8, 3.2, 2.8], { wob: 0 });
  };
  const glint = (P, back) => { if ((lead % 6.2832 > 3.1416) === back) P.line(ring(lead - 1.5, lead), [0, 30, 46], [1.4, 3, 1.8], { add: 0.4, soft: 5, wob: 0 }); };
  F.cels((P) => { half(P, 3.1416, 6.2832, 13); glint(P, true); }, cam);
  // one full turn: face looking left, the back of the head, the profile coming round, then the face held on the contact
  const phase = t < 0.1 ? 0 : t < 0.27 ? 1 : t < 0.4 ? 2 : 3;
  const hero = { t: twos(u), open: 0.36, stick: false, arm: false, saber: false, face: phase === 2 ? side : undefined };
  const rig = turn({ yaw: [-0.62, 0, 0, -0.7][phase], pitch: 0.05, roll: mix(0.12, -0.1, q) }), sx = phase === 1 ? 0.78 : 0.8 - 0.16 * Math.sin(Math.min(1, q) * 3.1416);
  const put = (P, dx, stretch) => P.with((a, b) => { const w = (a - 602) * sx * stretch, d = (b - 500) + 0.12 * Math.max(0, w) * (stretch - 1); return [x + dx + w * 1.5, y + d * 1.5, 1.5]; }, () => { const G = dx ? flat(P, [0.14, 0.34, 0.17], { a1: 0.34 - dx / 1000 }) : P; if (phase === 1) back(G, ramp(0.125, 0.25, u)); else bust(G, hero, rig); });
  F.cels((P) => {
    for (const [dx, k] of [[150, 1.08], [74, 1.04]]) put(P, dx, k);
    for (let i = 0; i < 14; i++) { const v = y - 230 + 31 * i + 12 * hash(i + 5), from = x + 170 + 240 * hash(i + 9), len = 200 + 330 * hash(i + 2); P.line([[from, v], [from + len * 0.5, v - 16], [from + len, v - 40]], [0, 5 + 16 * hash(i + 7), 0], i % 3 ? (i % 2 ? "#7f9152" : "#b08f5e") : "#d8ffe0", { a1: 0.8, wob: 0 }); }
  }, cam);
  F.cels((P) => put(P, 0, 1), cam);
  F.cels((P) => {
    // only as they meet does the end of the red blade come over him
    if (t >= 0.375) beam(P, tip(u, reach - 110), tip(u, reach + 90), RED, 22);
    half(P, 0, 3.1416, 19);
    glint(P, false);
    const c = meetAt;
    if (t >= TOUCH - 0.004) {
      sparks(P, t, c[0], c[1], 0.6 * (1 - ramp(TOUCH, 0.5, t) * 0.6), 54);
      burst(P, t - TOUCH, c[0], c[1], 20, 520, "#fff4c0", 3);
      P.line([[c[0] - 330, c[1]], c, [c[0] + 330, c[1]]], [0, 10 * hot + 3, 0], [1.6, 1.4, 0.9], { add: 1, soft: 6, wob: 0 });
    }
    dust(P, t, [0.8, 1.3, 1.0], 30, 61);
  }, cam);
  return { ...LOOK, bloom: 0.46 + 0.14 * hot, knee: 1.02, flash: 0.04 * hot, zoomBlur: 0.012 + 0.012 * hot, zoomAt: [0.5, 0.5] };
}
export const shot6 = (F, t) => (t < 0.4 - 0.004 ? meet(F, t) : spin(F, t - 0.4));
