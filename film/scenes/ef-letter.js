// The invitation: a puffin's letter turns the snow into a deck and the pup into a captain whose poster goes up the mast.
import * as H from "../cast/straw-seal.js";
import * as M from "../cast/straw-seal-mail.js";
import * as S from "../cast/straw-seal-set.js";
import { homeward, loadKit, oval, rays, SHEET } from "../cast/hero-kit.js";
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { strike } from "../strike.js";

export const dur = 18.5;
export const fps = 24;
const HOME = 17.6, BARS = 0.085;
const PUP = [655, 452]; // where the pup sits in the plates
const CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
const LOOK = { bloom: 0.3, knee: 1.02, vig: 0.22, grain: 0.022, fringe: 0.002, bars: BARS, sat: 1.06 };
const HITS = [[2.45, 10], [3.5, 18], [5.5, 30, 0.22], [7.9, 26, 0.18], [8.62, 16], [9.9, 46, 0.2], [14.98, 30, 0.2], [15.62, 26, 0.2]];
const STRIKES = [
  { t: 3.5, x: 640, y: 362, k: 0.6, col: "#ffd0b0", ink: "#4a0c14", flat: 1 },
  { t: 8.62, x: 640, y: 330, k: 0.8, col: "#ffe9a0", ink: "#141026", flat: 2, cut: 0.5 },
  { t: 9.9, x: 640, y: 360, k: 1.4, col: "#fff0b0", ink: "#1a1030", flat: 2, cut: 0.5 },
  { t: 14.98, x: 640, y: 200, k: 1.1, col: "#ffffff", ink: "#10285c", flat: 1, cut: 0.55 },
];

export async function load(F) { loadKit(F); S.load(F); await F.loadPlates("spawn-seal"); }

const flood = (P, col, a1 = 1) => P.fill(SHEET, { col, a1, wob: 0 });
const moved = ({ x = 640, y = 360, s = 1, ang = 0, sx = 1, sy = 1 }, px = 640, py = 360) => { const c = Math.cos(ang), n = Math.sin(ang); return (qx, qy) => { const u = (qx - px) * s * sx, v = (qy - py) * s * sy; return [x + u * c - v * n, y + u * n + v * c, s]; }; };
// a drawing placed with its ink scaled to match
const scaled = (P, at, draw) => {
  const k = at(1, 0)[2], fill = P.fill;
  P.fill = (q, o = {}) => fill.call(P, q, { ...o, inkW: (o.inkW ?? 0) * Math.max(0.55, k), rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k });
  try { P.with(at, draw); } finally { P.fill = fill; }
};
const plate = (F, t, cam = {}) => F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
const onPup = (z, k) => ({ x: mix(640, PUP[0], k), y: mix(360, PUP[1], k), zoom: z });

function dock(F, t) {
  const k = smooth(0.25, 1.3, t), cam = onPup(1 + 1.5 * k, k);
  plate(F, t, cam);
  const u = ramp(0.3, 0.95, t);
  if (u > 0 && u < 1) F.cels((P) => { const x = mix(1010, 330, u), y = mix(330, 540, u); for (const m of [-1, 1]) P.fill([[x, y - 14], [x + m * 70, y - 40], [x + m * 150, y - 22, 1], [x + m * 84, y + 2], [x, y + 18]], { col: "#4a56a0", a1: 0.42, soft: 7 }); P.fill(oval(x, y, 34, 46), { col: "#4a56a0", a1: 0.42, soft: 7 }); }, cam);
  const d = twos(t), fall = outBack(ramp(0.92, 1.24, t));
  if (t > 0.92) F.cels((P) => scaled(P, moved({ x: mix(1010, 815, fall), y: mix(230, 385, fall), s: 0.3, ang: -0.22 }, 640, 430), () => M.puffin(P, { t: d, flap: 0.75 * Math.sin(d * 26) })), cam);
  return t < 0.25 ? CLEAN : { bloom: 0.25 * k, vig: 0.2 * k, grain: 0.02 * k, fringe: 0, sat: 1.02, knee: 1.05, bars: BARS * smooth(0.6, 1.2, t) };
}
function postie(F, t) {
  const a = t - 1.35, d = twos(t), inn = outBack(ramp(1.35, 1.6, t)), wind = smooth(2.02, 2.22, t), fling = ramp(2.22, 2.36, t), cry = (t > 1.5 && t < 2.0 ? Math.abs(Math.sin((t - 1.5) * 13)) : 0) + 0.9 * fling;
  S.sea(F, t, { h: 640, sun: [160, 120], drift: t * 90 });
  F.cels((P) => { S.gusts(P, t, { k: 0.55, n: 10 }); scaled(P, moved({ x: 560 + 340 * (1 - inn) - 60 * wind + 90 * fling, y: 372 + 10 * Math.sin(d * 9) - 200 * (1 - inn), s: 1.18 + 0.05 * a, ang: -0.04 - 0.16 * wind + 0.3 * fling }, 640, 430), () => M.puffin(P, { t: d, beak: cry, flap: 0.5 * Math.sin(d * 17) - 0.1, bag: true })); });
  if (t > 2.04) F.cels((P) => {
    const u = inCubic(ramp(2.24, 2.5, t)), x = mix(mix(800, 940, 1 - fling), 620, u), y = mix(mix(440, 330, 1 - fling), 400, u), s = mix(0.34, 2.6, u);
    if (u > 0.05) for (let i = 3; i > 0; i--) scaled(P, moved({ x: x + 90 * i * (1 - u), y: y - 24 * i, s: s * (1 - 0.12 * i), ang: -0.5 + 5 * u - 0.3 * i }), () => M.scroll(P));
    scaled(P, moved({ x, y, s, ang: -0.5 + 5 * u }), () => M.scroll(P));
  });
  return { ...LOOK, flash: Math.max(0.6 * (1 - smooth(1.35, 1.45, t)), smooth(2.44, 2.5, t)), zoomBlur: 0.14 * ramp(2.32, 2.5, t) };
}
function letter(F, t) {
  const a = t - 2.5, d = twos(t), land = outBack(ramp(2.5, 2.74, t)), give = Math.sin(Math.PI * ramp(2.7, 3.0, t)), open = outBack(ramp(3.66, 3.92, t)), broke = ramp(3.5, 3.74, t);
  const cam = { x: 640, y: 360, zoom: t < 3.5 ? 1.05 + 0.3 * smooth(2.9, 3.45, t) : 1.02 + 0.05 * (t - 3.5), roll: t < 3.5 ? -0.05 : 0.02 };
  S.snowfield(F, t, cam);
  const flippers = (P, front) => { for (const m of [1, -1]) P.with((x, y) => [640 + m * (x - 640), y + 26 * give], () => {
    if (!front) H.pupFlip(P, [[120, 760], [110, 600], [220, 470], [372, 432, 1], [420, 500], [366, 640], [300, 800]]);
    else H.pupFlip(P, [[334, 446, 1], [414, 416], [468, 434, 1], [458, 470], [414, 486], [374, 500]]);
  }); };
  F.cels((P) => { P.fill(oval(660, 520 + 26 * give, 470, 110), { col: "#6a72c8", a1: 0.3, soft: 60, wob: 0 }); flippers(P, false); }, cam);
  F.cels((P) => {
    const y = mix(-260, 360, land) + 26 * give;
    if (open <= 0) scaled(P, moved({ x: 640, y, s: 1, ang: mix(0.5, 0, land) }), () => M.scroll(P, { broke }));
    else {
      scaled(P, moved({ x: 640, y: 372, s: 1, ang: 0.02 * Math.sin(d * 9) }), () => M.unrolled(P, mix(100, 560, open), t));
      if (broke < 1.01 && a < 1.6) for (const m of [-1, 1]) { const u = t - 3.66, x = 640 + m * (90 + 1500 * u), yy = 362 - 420 * u + 1500 * u * u; P.fill(oval(x, yy, 34 - 30 * Math.min(0.6, u), 30 - 30 * Math.min(0.6, u), 12).map(([px, py], i) => [px + (i % 3) * 7, py, i % 4 === 0 ? 1 : 0]), { col: "#f0463c", col2: "#9c1424", grad: [x, yy - 50, x, yy + 50], hard: 0.6, ink: "#141026", inkW: 6 }); }
    }
    flippers(P, true);
    if (t > 3.5) { burst(P, t - 3.5, 640, 362, 22, 560, "#d8283a", 3); burst(P, t - 3.66, 640, 372, 18, 700, [1.8, 1.4, 0.5], 8); }
    if (t > 4.15) S.gusts(P, t, { k: smooth(4.15, 4.5, t), n: 14, seed: 5 });
  }, cam);
  return { ...LOOK, bloom: 0.3 + 0.5 * smooth(3.7, 4.2, t), flash: Math.max(1 - smooth(2.5, 2.62, t), 0.35 * Math.max(0, 1 - Math.abs(t - 3.72) * 9)), zoomBlur: 0.08 * Math.exp(-Math.max(0, a) * 14) + 0.06 * ramp(4.35, 4.6, t) };
}
function wind(F, t) {
  const d = twos(t), front = mix(-120, 1500, smooth(4.82, 5.3, t)), tip = -0.07 * outBack(ramp(4.95, 5.4, t));
  S.snowfield(F, t);
  S.sea(F, t, { h: 380, front, sun: [1080, 110], drift: t * 60 });
  S.deck(F, t, { h: 380, front, tip });
  const look = smooth(4.95, 5.1, t);
  F.cels((P) => {
    P.fill(oval(640, 650, 330, 60), { col: "#241040", a1: 0.35, soft: 30, wob: 0 });
    scaled(P, moved({ x: 600 - 26 * smooth(4.8, 5.3, t), y: 400, s: 1.16, ang: 0.06 * smooth(4.7, 5.0, t) - 0.02 }), () => H.pupFace(P, { t: d, halo: t < 4.95, wow: look, open: 1 + 0.12 * look, look: [14 * smooth(5.0, 5.2, t), -16 * look] }));
    S.gusts(P, t, { k: 1, n: 26 });
    for (let i = 0; i < 46; i++) { const u = (hash(i + 3) + (t - 4.6) * (1.3 + hash(i))) % 1, x = -100 + 1500 * u, y = 720 * hash(i + 9) - 140 * u, r = 4 + 17 * hash(i + 5) ** 2; if (x > front - 200) P.fill(oval(x, y, r * 1.7, r, 8), { col: "#ffffff", ink: "#aab4e8", inkW: 2, wob: 0 }); }
  });
  return { ...LOOK, flash: 0.5 * (1 - smooth(4.6, 4.72, t)), zoomBlur: 0.07 * Math.sin(Math.PI * ramp(5.2, 5.4, t)) };
}
// 5.4: one sail fills the sky. It drops, catches and bellies; we are small under it only as his head in front of us
function sailShot(F, t) {
  const d = twos(t), drop = inCubic(ramp(5.4, 5.52, t)), snap = t < 5.52 ? 0.14 * drop : 0.55 + 0.45 * outBack(ramp(5.52, 5.8, t)) + 0.05 * Math.sin((t - 5.8) * 7) * smooth(5.8, 6.0, t);
  const rise = smooth(5.4, 6.7, t), cam = { x: 640, y: mix(440, 340, outCubic(rise)), zoom: mix(1.18, 1.0, outCubic(rise)), roll: -0.035 + 0.045 * rise };
  S.sea(F, t, { h: 600, sun: [1140, 90], drift: t * 30 });
  S.deck(F, t, { h: 640 });
  F.cels((P) => { S.sail(P, { t, fill: snap }); }, cam);
  F.cels((P) => {
    scaled(P, moved({ x: 300 + 14 * Math.sin(d * 2), y: 494 - 30 * outCubic(ramp(5.6, 6.2, t)), s: 0.72, ang: 0.09 }), () => H.pupBack(P, { t: d }));
    if (t > 5.52) S.spray(P, t - 5.52, { x: 900, y: 780, n: 44, k: 1.05 });
    S.gusts(P, t, { k: 0.7, n: 9, seed: 40 });
  });
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-Math.max(0, t - 5.52) * 10) * (t > 5.52 ? 1 : 0), flash: 0.45 * Math.max(0, 1 - Math.abs(t - 5.54) * 14) };
}
// 7.0: the hat comes down from behind. Shadow. When the eyes come up again they are his
function crown(F, t) {
  const d = twos(t), a = t - 7, on = t >= 7.9, turned = t >= 8.62, coatIn = ramp(9.16, 9.34, t);
  const push = smooth(7.9, 9.55, t), cam = { x: 640, y: mix(330, 300, push), zoom: mix(1.0, 1.22, push) };
  const dim = on ? smooth(7.9, 8.12, t) : 0;
  S.sea(F, t, { h: 520, sun: [930, 150], drift: t * 18, cam: { x: cam.x, y: cam.y, zoom: 1 + (cam.zoom - 1) * 0.4 } });
  F.cels((P) => { flood(P, "#1a1650", 0.5 * dim); if (turned) { rays(P, 640, 300, 54, 330, "#fff0b0", Math.floor(t * 12), 0.006); S.gusts(P, t, { k: 0.6 * smooth(9.0, 9.3, t), n: 10, seed: 70 }); } });
  const squash = on ? Math.sin(Math.PI * ramp(7.9, 8.14, t)) * (1 - ramp(7.9, 8.14, t)) : 0;
  if (!turned) F.cels((P) => {
    P.with((x, y) => [640 + (x - 640) * (1 + 0.14 * squash), 720 + (y - 720) * (1 - 0.14 * squash)], () => {
      scaled(P, moved({ x: 640, y: 390, s: 1.02 }), () => H.pupFace(P, { t: d, halo: false, open: on ? 0 : 1 - 0.0 * a, look: [0, -18 * smooth(7.3, 7.6, t)] }));
      if (on) { const head = [[640, 164], [514, 188], [426, 276], [400, 400], [434, 516], [527, 600], [640, 625], [753, 600], [846, 516], [880, 400], [854, 276], [766, 188]]; P.fill([[360, 100], [920, 100], [920, mix(240, 380, dim)], [760, mix(250, 408, dim)], [640, mix(245, 394, dim)], [520, mix(250, 408, dim)], [360, mix(240, 380, dim)]], { clip: head, col: "#1c1650", col2: "#3a3484", grad: [640, 200, 640, 420], a1: 0.86, soft: 9, wob: 0 }); }
      const y = on ? 0 : t < 7.62 ? mix(-560, -150, outCubic(ramp(7.0, 7.62, t))) : mix(-150, 0, inCubic(ramp(7.74, 7.9, t)));
      const tilt = on ? 0 : -0.16 * (1 - ramp(7.74, 7.9, t)) + 0.02 * Math.sin(d * 5);
      scaled(P, moved({ x: 640, y: 250 + y, s: 1.32, ang: tilt }, 640, 130), () => H.hat(P, { t: d }));
    });
  }, cam);
  else F.cels((P) => {
    const o = { t: d, lid: mix(0.12, 0.6, outBack(ramp(8.72, 8.98, t))), shade: 0.92, glow: smooth(8.72, 8.9, t) * (1 - 0.5 * smooth(9.1, 9.5, t)), sure: smooth(8.9, 9.3, t), pitch: -0.05 * (1 - smooth(8.7, 9.1, t)) };
    scaled(P, moved({ x: 640, y: 318, s: 1.04 }, 640, 250), () => {
      P.with((x, y) => [x, y - 26 * coatIn], () => H.torso(P));
      if (coatIn > 0) P.with((x, y) => [640 + (x - 640) * (1 + 0.3 * (1 - outBack(coatIn))), y - 260 * (1 - inCubic(coatIn)) - 30 * Math.sin(Math.PI * ramp(9.34, 9.52, t))], () => P.with((x, y) => [x, y - 26], () => H.coat(P, { t: d })));
      H.head(P, o);
    });
  }, cam);
  return { ...LOOK, bars: mix(BARS, 0.13, dim * (1 - smooth(9.1, 9.4, t))), vig: 0.22 + 0.3 * dim, bloom: 0.35, zoomBlur: on ? 0.08 * Math.exp(-(t - 7.9) * 12) : 0.05 * ramp(7.8, 7.9, t), flash: Math.max(0.5 * (1 - smooth(7.0, 7.1, t)), on ? 0.3 * Math.exp(-(t - 7.9) * 16) : 0) };
}
function posterShot(F, t) {
  const hit = 9.9, after = t - hit, inn = inCubic(ramp(9.66, hit, t));
  const cam = { x: 640, y: 360, zoom: after < 0 ? 1.02 : 1.0 + 0.035 * smooth(10.4, 12.35, t) + 0.05 * Math.exp(-after * 9), roll: after < 0 ? 0 : 0.012 * Math.exp(-after * 6) * Math.cos(after * 26) };
  S.sea(F, t, { h: 560, sun: [1180, 120], drift: t * 22, cam: { zoom: 1.04 } });
  F.cels((P) => { S.mast(P); if (after > 0.5) S.gusts(P, t, { k: 0.32, n: 7, seed: 20 }); }, cam);
  if (t >= 9.66) F.cels((P) => {
    if (after < 0) for (let i = 3; i >= 0; i--) { const u = clamp(inn - i * 0.12); P.with(moved({ x: mix(1500, 640, u), y: mix(820, 360, u), s: mix(2.1, 1, u), ang: mix(0.9, 0, u) }), () => { if (i) P.fill([[330, 14, 1], [950, 14, 1], [950, 706, 1], [330, 706, 1]], { col: "#f6dfa6", a1: 0.28 }); else M.poster(P, { t }); }); }
    else P.with(moved({ x: 640, y: 360, s: 0.975, ang: -0.014 }), () => M.poster(P, { t: twos(t) }));
    if (after >= 0) { burst(P, after, 640, 360, 30, 900, "#8c5026", 11); burst(P, after, 640, 700, 16, 520, "#fff0c0", 31); }
  }, cam);
  return { ...LOOK, bars: 0, vig: 0.26, bloom: 0.2, knee: 1.08, fringe: 0.001, grain: 0.018, zoomBlur: after < 0 ? 0.12 * inn : 0, flash: 0.4 * (1 - smooth(9.55, 9.64, t)) };
}
function stare(F, t) {
  const d = twos(t), u = smooth(12.4, 14.6, t), k = outCubic(ramp(12.4, 14.6, t));
  const cam = { x: 640, y: mix(330, 300, k), zoom: mix(1.0, 1.13, k) };
  S.sea(F, t, { h: 455, sun: [850, 250], drift: t * 9, cam: { x: 640, y: mix(360, 350, k), zoom: 1 + 0.04 * u } });
  F.cels((P) => { P.fill(oval(850, 250, 260, 260), { col: [0.9, 0.6, 0.2], add: 1, soft: 230, a1: 0.55, wob: 0 }); S.gusts(P, t, { k: 0.34, n: 7, seed: 90 }); }, cam);
  F.cels((P) => scaled(P, moved({ x: 530, y: 288, s: 1.04 }, 640, 250), () => H.bust(P, { t: d, lid: mix(0.34, 0.56, smooth(12.75, 12.95, d)), shade: 0.8, sure: 0.85, glow: 0.3 * smooth(12.8, 13.1, t), yaw: 0.2, pitch: 0.02, rim: "#ffd67a" })), cam);
  F.cels((P) => { S.rail(P, { t, y: 622 }); S.spray(P, t, { x: 1200, y: 760, n: 18, k: 0.6, seed: 8 }); }, { x: 640, y: 360, zoom: 1 + 0.08 * k });
  return { ...LOOK, bars: 0.12, vig: 0.34, bloom: 0.45, knee: 0.98, flash: 0.35 * (1 - smooth(12.4, 12.52, t)), tint: [1.04, 0.99, 0.94] };
}
function raise(F, t) {
  const d = twos(t), coil = smooth(14.6, 14.82, t), go = ramp(14.84, 14.98, t), up = outBack(go);
  const y = mix(mix(520, 700, coil), 300, up), sy = 1 + 0.5 * Math.sin(Math.PI * go) - 0.14 * coil * (1 - go), after = t - 14.98;
  S.sea(F, t, { h: 700, sun: [640, 120], drift: t * 20, cam: { y: mix(360, 330, up) } });
  F.cels((P) => { if (after > 0) rays(P, 640, 260, 70, 250, "#ffffff", Math.floor(t * 12) * 3, 0.01); });
  F.cels((P) => {
    if (go > 0 && go < 1) for (const x of [-90, 0, 90]) P.line([[640 + x, 900], [640 + x, 620], [640 + x * 0.8, y + 80]], [0, 40, 0], "#ffd35a", { a1: 0.8, wob: 0 });
    scaled(P, moved({ x: 640, y, s: 1.08, ang: mix(-0.34, 0.04, up) + 0.012 * Math.sin(d * 30) * Math.exp(-Math.max(0, after) * 8), sx: 2 - sy > 0.75 ? 2 - sy : 0.75, sy }, 640, 470), () => H.flipper(P));
    if (after > 0) { burst(P, after, 640, 160, 26, 700, "#ffffff", 17); burst(P, after, 640, 160, 18, 900, [2, 1.5, 0.4], 29); }
  });
  return { ...LOOK, zoomBlur: go > 0 && go < 1 ? 0.06 : 0, zoomAt: [0.5, 0.6] };
}
function shout(F, t) {
  const d = twos(t), a = t - 15.1, k = outBack(ramp(15.1, 15.28, t));
  S.burstSky(F, t, "#2b8ae6", [0.07, 0.42, 0.82]);
  F.sky("SPEED", { t, a: "#ffffff", aa: 0.9, b: [640, 360, 0.55, 0], k: 1, blend: "over" });
  F.cels((P) => scaled(P, moved({ x: 640, y: 344 + 8 * Math.sin(d * 34) * Math.exp(-a * 5), s: mix(1.0, 1.3, k) + 0.1 * a, ang: -0.07 }, 640, 270), () => H.bust(P, { t: d, grin: mix(0.3, 1, k), lid: 0.7, shade: 0.2, sure: 1, pitch: -0.12 })));
  return { ...LOOK, bloom: 0.3, zoomBlur: 0.12 * Math.exp(-a * 14), flash: 0.5 * (1 - smooth(15.1, 15.2, t)) };
}
function title(F, t) {
  const a = t - 15.6, slam = (t0) => { const u = ramp(t0, t0 + 0.14, t); return { u, s: u < 1 ? mix(2.6, 1, inCubic(u)) : 1 + 0.04 * Math.exp(-(t - t0 - 0.14) * 14) * Math.sin((t - t0) * 40) }; };
  S.burstSky(F, t, "#ff8a2a", [0.98, 0.72, 0.1]);
  F.cels((P) => { H.rose(P, 640, 360, 470 * outBack(ramp(15.6, 15.9, t)) + 8 * a, { col: "#ffe89a", back: "#ffcc48", ink: "#f0a024", inkW: 4, eye: "#ffd860" }); });
  F.cels((P) => {
    for (const [word, y, t0, h] of [["ALL", 120, 15.62, 196], ["ABOARD!", 396, 15.8, 196]]) {
      const { u, s } = slam(t0); if (u <= 0) continue;
      P.with(moved({ x: 640, y: y + h / 2, s, ang: -0.055 }, 640, y + h / 2), () => { P.with((x, q) => [x + 12, q + 16, 1], () => M.text(P, word, 640, y, h, { col: "#7a1c10", weight: 0.2, edge: "#7a1c10" })); M.text(P, word, 640, y, h, { col: "#fffaf0", weight: 0.19, edge: "#2a1030" }); });
    }
    burst(P, t - 15.76, 640, 220, 20, 800, "#fff6d0", 2); burst(P, t - 15.94, 640, 500, 26, 900, "#7a1c10", 9);
  });
  return { ...LOOK, bloom: 0.2, knee: 1.1, zoomBlur: 0.08 * Math.max(0, 1 - Math.abs(t - 15.94) * 9), flash: 0.6 * (1 - smooth(15.6, 15.72, t)) };
}
const letterDown = (F, s, cam) => F.cels((P) => { if (s <= 0.01) return; P.fill(oval(PUP[0] + 88, PUP[1] + 40, 44, 9), { col: "#5a5ab0", a1: 0.3, soft: 5, wob: 0 }); scaled(P, moved({ x: PUP[0] + 86, y: PUP[1] + 30, s, ang: -0.16 }), () => M.scroll(P)); }, cam);
// 16.4: the hat goes back to the wind, the captain to light, and there is the pup with its letter
function home(F, t) {
  const a = t - 16.4, d = twos(t), off = smooth(16.52, 17.45, t);
  const back = smooth(0.65, 1.2, a), zoomed = { x: mix(PUP[0], 640, back), y: mix(PUP[1] - 60, 360, back), zoom: mix(1.9, 1, back) };
  plate(F, t, zoomed);
  const look = homeward(F, t, {
    t0: 16.4, pup: [PUP[0], PUP[1] + 6], tint: [0.2, 0.42, 0.85], light: [1.1, 1.04, 0.86], glow: [0.8, 0.55, 0.1], spark: "#ffe28a",
    draw: (D, o) => H.bust(D, { t: o.t, lid: 0.5, shade: 0.62, sure: 0.9, wear: t < 16.52 }),
    extra: (G) => {
      if (a > 0.66) letterDown(G, 0.13 * outBack(ramp(17.06, 17.28, t)), zoomed);
      if (t >= 16.52 && off < 1) G.cels((P) => {
        const x = PUP[0] + 620 * off * off + 30 * Math.sin(off * 9), y = PUP[1] - 98 - 480 * off + 90 * off * off;
        P.line([[x - 190 * off - 40, y + 130 * off + 30], [x - 90, y + 40], [x - 20, y + 10]], [0, 8, 0], "#ffffff", { a1: 0.9, wob: 0 });
        scaled(P, moved({ x, y, s: mix(0.46, 0.24, off), ang: 5.6 * off * off + 0.3 * off }, 640, 120), () => H.hat(P, { t: d }));
      }, zoomed);
    },
  });
  return { ...look, sat: 1 };
}

const SHOTS = [
  [0, dock], [1.35, postie], [2.5, letter], [4.6, wind], [5.4, sailShot], [7.0, crown], [9.55, posterShot], [12.4, stare], [14.6, raise], [15.1, shout], [15.6, title], [16.4, home],
  [HOME, (F, t) => { plate(F, t); letterDown(F, 0.13); return CLEAN; }],
];

export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 16.4 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t), ...strike(F, t, STRIKES) });
}
