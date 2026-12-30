// 11: the domain. Embers fall behind him, light climbs to his chest, then he falls into one column of it: the pup, one ring.
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";
import { flat, hush, oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import { at, PUP, star } from "./voyage-kit.js";

// a cold light turned to fire; gold stays gold
const fire = (P) => {
  const tone = (c) => { if (!c) return c; const [r, g, b] = rgb(c); return r > b ? [r, g, b] : [b * 1.1, g * 0.55, r * 0.4]; }, D = Object.create(P);
  D.fill = (q, f = {}) => P.fill(q, { ...f, col: tone(f.col), col2: tone(f.col2) });
  D.line = (q, w, c, f) => P.line(q, w, tone(c), f);
  return D;
};
const ring = (P, x, y, r, w, col, a1) => { for (const a0 of [0.25, 3.4]) { const q = Array.from({ length: 13 }, (_, i) => { const a = a0 + (i / 12) * 2.65; return [x + r * Math.cos(a), y + r * 0.34 * Math.sin(a)]; }); P.line(q, [0, w, 0], col, { a1, wob: 0 }); } };
// a drop that falls as a star, lands on the glass and rings it; all of it in the plate's own space
function rain(Q, t) {
  const P = fire(Q);
  const gone = 1 - smooth(0.7, 0.92, t);
  for (let i = 0; i < 64; i++) {
    const land = 0.06 + 0.62 * hash(i + 9), x = 250 + 800 * hash(i + 3), ground = 390 + 230 * hash(i + 13), u = (t - land) / 0.3, r = (3 + 10 * hash(i + 5) ** 2) * gone;
    if (r < 0.5) continue;
    const gold = i % 4 === 0, col = gold ? [1.9, 1.55, 0.7] : [1.3, 1.8, 2.1];
    if (u < 0) { const y = ground + u * 0.3 * 900, dx = -u * 40; P.line([[x + dx * 2.6, y - r * 11], [x, y]], [0, r * 0.55], gold ? "#ffe6a0" : "#8fe8ff", { a1: 0.7, wob: 0 }); star(P, x, y, r, col); }
    else if (u < 1) { ring(P, x, ground, 5 + 34 * outCubic(u), 4 * (1 - u), col, (1 - u) * gone); star(P, x, ground, r * 1.5 * (1 - u), col); }
  }
}
function near(Q, t) {
  const P = fire(Q);
  const gone = 1 - smooth(0.55, 0.9, t);
  for (let i = 0; i < 9; i++) {
    const x = 90 + 1100 * hash(i + 41), y = -260 + 720 * hash(i + 43) + 1100 * t * (0.6 + 0.6 * hash(i)), r = (16 + 26 * hash(i + 7) ** 2) * gone;
    if (r < 1 || y > 800) continue;
    P.line([[x + 46, y - r * 9], [x, y]], [0, r * 0.45], "#8fe8ff", { a1: 0.55, wob: 0 });
    P.fill(oval(x, y, r * 1.5, r * 1.5, 14), { col: [0.05, 0.4, 0.55], add: 1, soft: r * 1.4, wob: 0 });
    star(P, x, y, r, i % 3 ? [1.5, 1.9, 2.1] : [2, 1.7, 0.9]);
  }
}

// the hat always hid the flat top of his hair: a round crown with three short uneven tufts, lying just over the bangs' top
const CROWN = [[505, 190, 1], [505, 148], [524, 116], [556, 96], [580, 74, 1], [610, 86], [634, 82], [662, 62, 1], [678, 84], [710, 92], [742, 84, 1], [744, 110], [766, 132], [776, 156], [775, 190, 1]];
const cap = (P) => {
  P.fill([...CROWN, [752, 156], [640, 160], [528, 156]], { col: "#2c2b42", col2: "#1c1a26", grad: [590, 80, 650, 160], hard: 0.6 }); P.line(CROWN, CROWN.map((_, i) => (i % 14 ? 5 : 0)), H.INK);
  P.line([[536, 134], [560, 102], [596, 86], [636, 82]], [0, 9, 11, 0], "#6a70a8"); P.line([[668, 84], [706, 92], [732, 112]], [0, 8, 0], "#6a70a8");
};

const TURN = 0.35, POP = TURN + 4 / 24 - 0.02;
function lit(P) {
  const tone = (c) => c && rgb(c).map((v, i) => v * [1.15, 0.86, 0.7][i] + [0.2, 0.07, 0][i]), D = Object.create(P);
  D.fill = (q, f = {}) => P.fill(q, { ...f, col: tone(f.col), col2: tone(f.col2), shade: tone(f.shade), rim: tone(f.rim) });
  D.line = (q, w, c, f) => P.line(q, w, tone(c), f);
  return D;
}
const column = (Q, a) => {
  const P = fire(Q);
  P.fill(oval(PUP[0], PUP[1] - 66, 92, 200), { col: [0.08, 0.55, 0.85], add: 1, soft: 70, a1: 0.8 * a, wob: 0 });
  for (const [w, col, al] of [[41, [0.5, 1.1, 1.35], 0.92], [23, [1.3, 1.6, 1.7], 1]]) P.fill([[PUP[0] - w, PUP[1] + 26], [PUP[0] - w * 0.8, PUP[1] - 120], [PUP[0] - w * 0.3, PUP[1] - 236], [PUP[0], PUP[1] - 290, 1], [PUP[0] + w * 0.3, PUP[1] - 236], [PUP[0] + w * 0.8, PUP[1] - 120], [PUP[0] + w, PUP[1] + 26], [PUP[0], PUP[1] + 40]], { col, a1: al * a, soft: 7, wob: 0 });
};

export function shot11(F, t) {
  F.plates = F.below;
  const d = twos(t), back = smooth(0.5, 0.92, t), n = Math.floor((t - TURN) * 24 + 1e-3), s = n < 0 ? 0 : Math.min(1, (n + 1) / 5);
  const cam = { x: PUP[0] + (640 - PUP[0]) * back, y: PUP[1] - 60 + (420 - PUP[1]) * back, zoom: 1.9 - 0.9 * back };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  hush(F, t, [PUP[0], PUP[1] + 6], [0.42, 0.08, 0.06], 0.8 * (1 - smooth(0.45, 0.85, t)), cam);
  F.cels((P) => {
    const wind = ramp(0.2, TURN + 0.1, t);
    if (wind > 0 && wind < 1) for (const [x, y, L, w] of [[372, 300, 190, 7], [700, 262, 170, 6], [440, 244, 150, 4], [760, 310, 150, 5], [560, 232, 130, 4]]) {
      const u = x + 240 * wind, v = y - 34 * wind;
      P.line([[u - L * 0.6, v + 20], [u - L * 0.2, v + 2], [u + L * 0.25, v], [u + L * 0.4, v - 12]], [0, w, w * 0.6, 0], "#e8fbff", { a1: 0.85 * Math.sin(Math.PI * wind), wob: 0 });
    }
    rain(P, t);
    near(P, t);
  }, cam);
  const lift = 1 - smooth(POP, POP + 0.12, t);
  if (lift > 0) F.cels((P) => P.fill(oval(PUP[0], PUP[1] + 40, 210 - 150 * s, 54 - 24 * s), { col: [1.1, 0.5, 0.1], add: 1, soft: 40, a1: 0.65 * lift, wob: 0 }), cam);
  // his whole drawing, squeezed for two frames before the column takes him; a layer each, since every cut costs points
  const k = 0.46, sx = n === 0 ? 0.8 : n === 1 ? 0.55 : 1, sy = n === 0 ? 1.06 : n === 1 ? 1.12 : 1, me = { t: d, lid: 0.5, shade: n < 0 ? 0.55 : 0.1, sure: 0.9, wear: n < 0, rim: "#ffb070" };
  const him = (draw) => F.cels((P) => P.with((x, y) => [PUP[0] + (x - 640) * k * sx, PUP[1] + 46 + (118 + (y - 700) * k) * sy, k], () => draw(P)), cam);
  if (n === 0 || n === 1) him((P) => { P.with((x, y) => [x + 3, y + 15], () => { const g = flat(P, [1.7, 0.72, 0.18]); H.bust(g, me); cap(g); }); const c = lit(P); H.bust(c, me); cap(c); });
  if (n < 0) {
    him((P) => { P.with((x, y) => [x + 3, y + 15], () => H.bust(flat(P, [1.7, 0.72, 0.18]), me)); H.bust(P, me); });
    const level = mix(820, 500, smooth(0.02, TURN, t));
    for (const [dy, al, ph] of [[0, 0.22, 0], [80, 0.34, 3]]) {
      const edge = Array.from({ length: 9 }, (_, i) => [1220 - i * 145, level + dy + (i % 2 ? 46 : -34) * (0.6 + hash(i + ph)) + 12 * Math.sin(t * 19 + i + ph), 1]);
      him((P) => H.bust(flat(P, [1.7, 0.7, 0.2], { a1: al, inkW: 0, cut: [[-100, 0, 1], [1380, 0, 1], ...edge, [-100, level + dy, 1]] }), me));
    }
  }
  F.cels((P) => {
    if (n >= 0 && n < 4) {
      if (n >= 2) column(P, 1);
      for (let i = 0; i < 28; i++) { const r = (1 - Math.min(1, s * (0.6 + 0.6 * hash(i)))) * (150 + 130 * hash(i + 21)) + 26, a = i * 2.4 + 2 * s, x = PUP[0] + r * Math.cos(a), y = PUP[1] - 60 + r * 0.85 * Math.sin(a); star(P, x, y, 2 + 8 * hash(i), [2.2, 1.2, 0.5]); P.line([[PUP[0] + r * 1.5 * Math.cos(a - 0.3), PUP[1] - 60 + r * 1.28 * Math.sin(a - 0.3)], [x, y]], [0, 4], "#9ff2ff", { a1: 0.65, wob: 0 }); }
    }
    const u = ramp(POP, 0.94, t);
    if (u > 0 && u < 1) ring(P, PUP[0], PUP[1] + 26, 40 + 300 * outCubic(u), 10 * (1 - u), [2, 1, 0.35], 1 - u * u);
  }, cam);
  const off = smooth(TURN, 0.9, t);
  if (n >= 0 && off < 1) F.cels((P) => {
    // the wind snatches it in two drawings, so that the round of his hair is seen under it
    const [hx, hy] = n === 0 ? [104, 50] : [158, 68], x = PUP[0] + Math.max(560 * off * off + 30 * Math.sin(off * 9), hx), y = PUP[1] - 142 - Math.max(430 * off - 90 * off * off, hy);
    at(P, { x, y, s: mix(0.46, 0.26, off), ang: 5.6 * off * off + 0.3 * off }, () => H.hat(P, { t: d }), 640, 120);
  }, cam);
  const q = 1 - smooth(0.62, 0.92, t);
  return { flash: Math.max(0.4 * (1 - smooth(0, 0.12, t)), 0.3 * Math.max(0, 1 - Math.abs(t - POP) * 16)), flashC: [1, 0.95, 0.88], bloom: 0.6 * q, knee: 0.95, vig: 0.3 * q, grain: 0.025 * q, fringe: 0, sat: 1, bars: 0.085 * (1 - smooth(0.5, 0.9, t)) };
}
