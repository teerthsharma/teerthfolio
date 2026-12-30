// Shot 6, the change: a flipper takes the glasses off, the thin body swells till the buttons fly and the candle bows, then the noon face.
// Light: the noon disc arriving behind him. Moving: the flipper's snatch, the swell, the crest springing up, gold eyes looking down.
import { finger } from "./hero-kit.js";
import { inCubic, outBack, outCubic, ramp, smooth, twos, hash } from "../fx.js";
import { mix } from "../painter.js";
import { drift, lib, LOOK, motes } from "./noon-seal-kit.js";
import { INK, night, ring } from "./noon-seal.js";
import { embers, giant, heat, sunfire } from "./noon-seal-shot8.js";

const pull = (t) => { const a = inCubic(ramp(0.2, 0.34, t)); return [520 * a, -250 * a - 10 * smooth(0.14, 0.2, t) * (1 - a)]; };

function snatch(P, x, y, ang, { stretch = 1, bend = 0, pinch = 0 } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang);
  P.with((u, v) => { const w = v + bend * Math.max(0, u / 420) ** 2; return [x + c * u * stretch - s * w, y + s * u * stretch + c * w, 1]; }, () => {
    const fur = { col: "#b9afb6", col2: "#3e3058", hard: 0.65, jag: 8, tex: 0.3, ink: INK, inkW: 8, rim: "#ffcc60", rimW: 16, rimDir: [0, -1] };
    const th = 16 - 22 * pinch;
    P.fill([[96, 30], [30, 30 + th], [-2, 44 + th, 1], [30, 66 + th], [96, 76], [170, 58]], { ...fur, col: "#978999", grad: [30, 30, 90, 90] });
    const q = [[-6, -2, 1], [26, -26], [66, -30, 1], [94, -52], [140, -52, 1], [178, -70], [250, -66], [330, -40], [430, -34], [600, -48], [960, -60, 1], [960, 90, 1], [600, 62], [430, 46], [320, 62], [210, 74], [130, 62], [80, 40], [44, 16], [8, 12]];
    P.fill(q, { ...fur, grad: [200, -40, 260, 80] });
    P.fill([[0, 10], [120, 40], [250, 50], [420, 30], [960, 60], [960, 120], [0, 120]], { clip: q, col: "#2c1e42", a1: 0.6, soft: 8, wob: 0 });
    for (const [a, b, d, e] of [[34, -12, 190, -6], [96, -36, 240, -26], [80, 22, 220, 30]]) P.line([[a, b], [(a + d) / 2, (b + e) / 2 - 7], [d, e]], [4, 6, 0], INK, { clip: q, a1: 0.8 });
    for (const [u, v, k] of [[-8, -2, 1.1], [62, -33, 0.9], [136, -56, 0.8], [-4, 44 + th, 0.9]]) P.fill([[u + 16 * k, v - 10 * k, 1], [u - 20 * k, v + 3], [u + 17 * k, v + 9 * k, 1]], { col: "#2a1e38", ink: INK, inkW: 4 });
    for (const [u, v, r] of [[270, -22, 20], [316, 14, 12], [372, -10, 8], [210, 24, 9], [480, 4, 16]]) P.fill(ring(u, v, r * 1.35, r, 12), { clip: q, col: "#362844", a1: 0.68, soft: 1.5 });
    for (let i = 0; i < 30; i++) { const u = 60 + 500 * hash(i + 3), v = -56 + 110 * hash(i + 4); P.line([[u, v], [u + 11, v + 4]], [2.6, 0], i % 3 ? "#5a4866" : "#ddd0d4", { clip: q, a1: 0.7 }); }
  });
}

function button(P, x, y, r, spin) {
  const k = 0.35 + 0.65 * Math.abs(Math.cos(spin)), c = Math.cos(spin * 0.4), s = Math.sin(spin * 0.4);
  const oval = (rr) => ring(0, 0, rr, rr * k, 26).map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]);
  P.fill(oval(r), { col: "#ffe394", col2: "#8a4612", grad: [x - r * 0.6, y - r * 0.6, x + r * 0.6, y + r * 0.6], hard: 0.7, ink: INK, inkW: Math.max(4, r * 0.11) });
  P.fill(oval(r * 0.66), { col: "#c98a2c", col2: "#ffd46a", grad: [x - r * 0.5, y - r * 0.5, x + r * 0.5, y + r * 0.5], ink: "#6a3408", inkW: 3 });
  for (const u of [-0.22, 0.22]) P.fill(ring(x + c * u * r, y + s * u * r, r * 0.11, r * 0.11 * k, 10), { col: INK });
  P.line([[x - r * 0.6, y - r * 0.2 * k], [x - r * 0.25, y - r * 0.55 * k]], [0, r * 0.13, 0].slice(0, 2), [2.6, 2.3, 1.4]);
}

function taper(P, x, y, t, bow) {
  P.fill(ring(x, y - 30, 150), { col: [0.4, 0.18, 0.04], add: 1, soft: 130, wob: 0 });
  P.fill([[x - 17, y, 1], [x + 17, y, 1], [x + 19, y + 170, 1], [x - 19, y + 170, 1]], { col: "#ffe9c4", col2: "#8a5a5c", grad: [x - 8, y, x + 18, y], ink: INK, inkW: 5 });
  const f = 1 + 0.12 * Math.sin(t * 40), tip = [x - 92 * bow * f, y - 74 * f + 50 * bow];
  P.fill([[x + 4, y - 30], [x + 13, y - 8], [x, y + 2], [x - 13, y - 8], [x - 10 - 26 * bow, y - 36 + 8 * bow], [...tip, 1], [x - 16 * bow, y - 46 + 16 * bow]], { col: [2.8, 1.7, 0.45], col2: [1.7, 0.45, 0.08], grad: [x, y - 12, ...tip], ink: "#5a1402", inkW: 4 });
  P.fill(ring(x - 6 * bow, y - 12, 6, 13), { col: [3, 2.8, 2.2], soft: 3 });
  P.fill([[x - 46, y + 80], [x - 22, y + 54], [x + 30, y + 60], [x + 46, y + 92], [x + 10, y + 110], [x - 40, y + 300, 1], [x - 130, y + 300, 1]], { col: "#a79daa", col2: "#342850", grad: [x + 20, y + 60, x - 90, y + 200], hard: 0.65, ink: INK, inkW: 6, tex: 0.25, rim: "#ffc878", rimW: 10, rimDir: [0.6, -0.8] });
  for (const d of [76, 94]) P.line([[x + 42, y + d], [x + 4, y + d - 6], [x - 20, y + d]], [6, 4, 0], INK);
}

export function shot6(F, t) {
  if (t < 0.34) {
    const cam = { x: mix(668, 690, t / 0.34), y: 350, zoom: mix(2.15, 2.35, t / 0.34) };
    lib(F, t, { light: [820, 260], k: 0.5 + 0.5 * t, cam });
    const [dx, dy] = pull(t);
    F.cels((P) => night(P, { t, shut: true, pitch: mix(0.2, 0.08, ramp(0.2, 0.34, t)), yaw: 0.14, roll: mix(0.13, 0.08, ramp(0.2, 0.34, t)), lift: [dx, dy], sweat: false, rim: "#ffd884" }), cam);
    F.cels((P) => {
      // swing in, hang open a beat, clap shut on the frame, draw down a hair, then gone
      const arrive = outBack(ramp(0.0, 0.11, t)), dip = 12 * smooth(0.14, 0.2, t) * (1 - ramp(0.2, 0.24, t));
      const hx = 694 + dx + 420 * (1 - arrive) - dip, hy = 346 + dy - 150 * (1 - arrive) + dip * 0.5, go = ramp(0.2, 0.34, t);
      if (t > 0.22) {
        P.line([[690, 344], [760, 290], [hx - 10, hy]], [0, 60, 150], [1.3, 1.05, 0.6], { add: 1, soft: 20, a1: 0.5 });
        for (const o of [-44, 0, 50]) P.line([[700 + o * 0.3, 348 + o], [hx - 30, hy + o * 0.6]], [0, 6], "#fff4d0", { a1: 0.85 });
      }
      snatch(P, hx, hy, -0.36 + 0.34 * (1 - arrive) + 0.1 * smooth(0.13, 0.2, t) - 0.55 * go, { stretch: 1 + 0.3 * Math.sin(Math.PI * go), bend: -70 * (1 - arrive) + 34 * smooth(0.12, 0.2, t) + 190 * Math.sin(Math.PI * go), pinch: smooth(0.1, 0.15, t) });
      const g = Math.sin(Math.PI * ramp(0.15, 0.27, t));
      if (g > 0) { const x = 735 + dx, y = 342 + dy; P.fill([[x - 90 * g, y], [x - 4, y - 4], [x, y - 40 * g], [x + 4, y - 4], [x + 90 * g, y], [x + 4, y + 4], [x, y + 40 * g], [x - 4, y + 4]].map((p) => [...p, 1]), { col: [3, 2.8, 2], wob: 0 }); }
    }, cam);
    // the sun from under the paper still in the eye: its white dies over the cut
    return { ...LOOK, vig: 0.55, flash: 0.85 * (1 - ramp(0, 0.16, t)), flashC: [1, 0.9, 0.62] };
  }
  if (t < 0.55) {
    const u = ramp(0.34, 0.55, t), big = outBack(ramp(0.34, 0.53, t)), j = Math.floor(t * 24) % 2 ? 1 : -1, cam = { x: 640 + 4 * j * u, y: mix(388, 352, u), zoom: mix(1.24, 1.34, u) };
    lib(F, t, { light: [640, 380], k: 0.5 + 1.3 * u, cam });
    sunfire(F, t, 640, 380, 60 + 330 * big, cam, smooth(0.34, 0.45, t));
    // the body swells from the chest out, the head last
    const swell = (x, y) => { const k = 1 + 1.5 * big * Math.exp(-(((y - 580) / 230) ** 2)), h = 1 + 0.2 * big; return [640 + (x - 640) * Math.max(k, h), 700 + (y - 700) * (1 + 0.1 * big), Math.max(k, h)]; };
    F.cels((P) => P.with(swell, () => night(P, { t: twos(t), shut: true, glasses: false, sweat: false, pitch: 0.02 - 0.12 * u, yaw: 0.14 * (1 - u), roll: 0.08 * (1 - u), rim: "#ffd884" })), cam);
    F.cels((P) => {
      for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832 + 0.2 * hash(i), r = 330 + 90 * hash(i + 2) + 260 * u; P.line([[640 + r * Math.cos(a), 540 + r * 0.8 * Math.sin(a)], [640 + (r + 170) * Math.cos(a), 540 + (r + 170) * 0.8 * Math.sin(a)]], [0, 9, 0], "#fff0c0", { a1: 0.9 }); }
      const fat = 34 + 86 * big;
      finger(P, [[760 + 90 * big, 660], [900 + 60 * big, 640], [968, 540]], [fat * 1.2, fat, 30 + 30 * big], { col: "#b4aab4", col2: "#342850", grad: [820, 560, 940, 700], ink: INK, inkW: 7, rim: "#ffc878", rimW: 14, rimDir: [0, -1] });
      P.with((x, y) => [1000 + (x - 1010) * 1.45, 450 + (y - 420) * 1.45, 1.45], () => taper(P, 1010, 420, t, smooth(0.36, 0.45, t)));
      for (const [i, x, y, r, at] of [[0, 260, 610, 74, 0.37], [1, 900, 660, 42, 0.39], [2, 370, 330, 34, 0.42], [3, 850, 300, 26, 0.44]]) {
        const v = ramp(at, at + 0.17, t); if (v <= 0) continue;
        const w = outCubic(v), bx = mix(660, x, w), by = mix(560 + 40 * i, y, w), R = r * (0.25 + 1.0 * w);
        P.line([[mix(660, bx, 0.45), mix(560 + 40 * i, by, 0.45)], [bx, by]], [0, R * 1.1], "#ffd680", { a1: 0.45 * (1 - 0.6 * v), soft: 6 });
        button(P, bx, by, R, t * 26 + i * 2);
      }
      motes(P, t * 3, 40);
    }, cam);
    return { ...LOOK, vig: 0.5, zoomBlur: 0.05 * u, flash: 0.75 * inCubic(ramp(0.47, 0.55, t)), flashC: [1, 0.92, 0.66] };
  }
  const a = t - 0.55, g = outBack(ramp(0.56, 0.86, t)), rise = outCubic(ramp(0.55, 1.0, t)), settle = smooth(0.9, 1.4, t);
  const cam = { x: 632, y: mix(330, 312, settle), zoom: mix(1.8, 1.45, outCubic(ramp(0.55, 0.85, t))) + 0.09 * settle };
  const look = smooth(0.78, 0.92, t);
  lib(F, t, { light: [628, 270], k: 0.62, cam });
  sunfire(F, t, 628, mix(420, 268, rise), mix(130, 300, rise), cam);
  heat(F, t, 640, 320, rise, cam);
  F.cels((P) => drift(P, t, 18, 12, 40, { clear: [300, 940], lx: 620, ly: 300, rise: 240 }), cam);
  F.cels((P) => giant(P, { t: twos(t), grow: g, shut: a < 0.2, open: mix(0.2, 0.5, look), look: [0, 2 + 5 * look], pitch: mix(0.02, -0.19, smooth(0.6, 1.05, t)), glint: Math.max(0, 1 - Math.abs(t - 0.92) * 7) }), cam);
  F.cels((P) => embers(P, t, 46, 40), cam);
  F.cels((P) => embers(P, t * 2, 7, 900), { zoom: 2.2 });
  return { ...LOOK, bloom: 0.42, knee: 1.0, flash: 0.65 * (1 - ramp(0, 0.14, a)), flashC: [1, 0.92, 0.66], zoomBlur: 0.12 * Math.exp(-a * 13) };
}
