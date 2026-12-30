// Shot 7, the flipper on the axe: a barman's thin arm reaches the haft, swells from the shoulder down, four times the size, and claps shut.
// Light: the reflector's core, a sun behind it. Moving: the swell, the digits, two impact drawings, the glasses swinging from a claw.
import { flat } from "./hero-kit.js";
import { outBack, outCubic, ramp, smooth, hash } from "../fx.js";
import { mix } from "../painter.js";
import { lib, LOOK } from "./noon-seal-kit.js";
import { axe, GRIP, grip, INK, LAMP, ring, specs } from "./noon-seal.js";
import { arm, embers, heat, sunfire } from "./noon-seal-shot8.js";

const [GX, GY] = GRIP, A = [0.83, 0.557], N = [-0.557, 0.83];
// thickness across the arm's own axis; the swelling runs from the far end to the wrist
const thick = (t) => (x, y) => {
  const s = (x - GX) * A[0] + (y - GY) * A[1], q = (x - GX) * N[0] + (y - GY) * N[1];
  const late = 0.09 * (1 - Math.max(0, Math.min(1, s / 420))), k = mix(0.24, 1.08, outBack(ramp(0.07 + late, 0.19 + late, t)));
  const bulge = 1 + 0.3 * Math.exp(-(((s - 420 * (1 - ramp(0.06, 0.2, t))) / 90) ** 2)) * (1 - ramp(0.18, 0.26, t));
  return [GX + A[0] * s + N[0] * q * k * bulge, GY + A[1] * s + N[1] * q * k * bulge, Math.max(0.5, k)];
};
const hand = (big) => (x, y) => [GX + (x - GX) * big + 70 * (1 - big), GY + (y - GY) * big + 46 * (1 - big), Math.max(0.55, big)];

const WEB = [[786, 512, 1], [880, 470], [980, 470], [1070, 500], [1110, 590], [1060, 708], [960, 722], [842, 700], [770, 676, 1], [846, 636], [764, 588, 1], [850, 550]];
function web(P, close) {
  const q = WEB.map(([x, y, c]) => [mix(960, x, 0.35 + 0.65 * close), y, c]);
  P.fill(q, { col: "#857a92", col2: "#2c2042", grad: [960, 470, 900, 710], hard: 0.6, jag: 12, tex: 0.3, ink: INK, inkW: 7, rim: "#ffc040", rimW: 14, rimDir: [-0.4, -1] });
  for (const y of [566, 640]) P.line([[1010, y + 12], [930, y], [842, y - 8]], [0, 10, 0], INK, { clip: q });
}

function star(P, x, y, r0, r1, n, col, spin = 0) {
  const q = Array.from({ length: n * 2 }, (_, i) => { const a = spin + (i / (n * 2)) * 6.2832, r = i % 2 ? r0 : r1 * (0.55 + 0.6 * hash(i + 4)); return [x + r * Math.cos(a), y + r * Math.sin(a), 1]; });
  P.fill(q, { col, wob: 0 });
}

export function shot7(F, t) {
  const big = mix(0.34, 1.06, outBack(ramp(0.09, 0.25, t))) - 0.06 * ramp(0.25, 0.3, t), close = smooth(0.2, 0.3, t), hit = t - 0.3;
  const reach = 90 * (1 - outCubic(ramp(0, 0.09, t)));
  const cam = { x: mix(895, 885, smooth(0, 0.6, t)), y: mix(520, 505, smooth(0, 0.6, t)), zoom: mix(1.5, 1.68, t / 0.6) + (hit >= 0 ? 0.26 * Math.exp(-hit * 11) : 0) };
  const limb = (P) => { P.with((x, y) => [x + reach, y + reach * 0.6, 1], () => { P.with(thick(t), () => arm(P)); P.with(hand(big), () => { web(P, close); grip(P, close); }); }); };

  if (hit >= -1e-6 && hit < 2 / 24) {
    const second = hit >= 1 / 24 - 1e-6, paper = second ? "#0c0716" : "#fff2c0", ink = second ? "#ffc234" : INK;
    F.cels((P) => {
      P.fill([[-200, -200, 1], [1500, -200, 1], [1500, 900, 1], [-200, 900, 1]], { col: paper, wob: 0 });
      star(P, GX, GY - 40, second ? 190 : 150, 620, 17, second ? "#e8661a" : "#ffb024", second ? 0.2 : 0);
      star(P, GX, GY - 40, 120, 300, 13, second ? "#fff2c0" : "#ffffff", 0.45);
      const D = flat(P, ink, { a1: 1 });
      axe(D, { t }); limb(D);
      for (const dy of [-50, 4, 58]) P.line([[GX - 150, GY + dy - 26], [GX - 40, GY + dy], [GX + 40, GY + dy + 16]], [0, 9, 0], paper);
    }, cam);
    return { bloom: 0.18, knee: 1.1, vig: 0.2, grain: 0.03, fringe: 0.01, sat: 1.05 };
  }

  const flare = hit >= 0 ? Math.exp(-hit * 7) : 0;
  lib(F, t, { light: LAMP, k: 0.45 + 0.5 * close, cam });
  sunfire(F, t, LAMP[0], LAMP[1], 128 + 26 * smooth(0, 0.3, t) + 90 * flare + 40 * ramp(0.3, 0.6, t), cam);
  if (hit >= 0) heat(F, t, LAMP[0], LAMP[1], 1, cam);
  F.cels((P) => { P.light = [0.55, -0.83]; axe(P, { t }); }, cam);
  F.cels((P) => {
    P.light = [0.55, -0.83];
    limb(P);
    for (const [x, y, rx] of [[880, 560, 120], [880, 646, 120], [1020, 610, 90]]) P.fill(ring(x, y, rx, 20), { col: "#4a1c34", a1: 0.4 * close, soft: 20, wob: 0 });
    for (const [x, y, r] of [[1028, 546, 15], [1058, 604, 10], [1016, 668, 12], [992, 520, 8]]) P.fill(ring(x, y, r * 1.3, r, 12), { col: "#3c2e48", a1: 0.7 * close, soft: 1.5 });
    P.fill(ring(1150, 700, 190, 90), { col: "#3a0e1c", a1: 0.42 * ramp(0.15, 0.3, t), soft: 70, wob: 0 });
    const u = ramp(0.08, 0.3, t);
    if (u > 0 && u < 1) for (let i = 0; i < 30; i++) {
      const s = 60 + 420 * hash(i + 2), side = i % 2 ? 1 : -1, w = (60 + 130 * u) * side + 30 * side * hash(i), L = 40 + 70 * hash(i + 9);
      const x = GX + A[0] * s + N[0] * w, y = GY + A[1] * s + N[1] * w;
      P.line([[x, y], [x + N[0] * L * side, y + N[1] * L * side]], [9 * (1 - u), 0], i % 3 ? "#fff0c0" : INK);
    }
    if (hit >= 0) {
      const drop = Math.exp(-hit * 16), swing = 0.55 * Math.exp(-hit * 4) * Math.cos(hit * 19), c = Math.cos(swing), s = Math.sin(swing), hx = 752, hy = 566;
      P.with((x, y) => [hx + c * (x - hx) - s * (y - hy), hy + s * (x - hx) + c * (y - hy) - 190 * drop, 1], () => specs(P, 728, 600, t * 3));
      P.fill([[745, 552, 1], [776, 566], [784, 590, 1], [766, 578], [742, 570, 1]], { col: "#2a1e38", ink: INK, inkW: 4 });
      P.fill(ring(GX - 20, GY, 90 + 900 * hit), { col: [0.7, 0.42, 0.1], add: 1, soft: 80, a1: flare, wob: 0 });
      for (let k = 0; k < 2; k++) {
        const r = 90 + (1400 - 400 * k) * outCubic(hit * 3.2);
        const q = ring(GX - 10, GY - 20, r, r * 0.62, 40);
        P.line([...q, q[0]], [22 * flare, 22 * flare], k ? "#ffb030" : "#fff6d0");
      }
      for (let i = 0; i < 24; i++) { const a = i * 0.2618 + 0.1, r = 130 + 900 * hit * (0.6 + hash(i)), L = 160 * flare; P.line([[GX + r * Math.cos(a), GY + r * Math.sin(a)], [GX + (r + L) * Math.cos(a), GY + (r + L) * Math.sin(a)]], [0, 8, 0], i % 3 ? "#fff6cc" : [3, 1.6, 0.3]); }
    }
    embers(P, t + 0.4, 34, 17);
  }, cam);
  F.cels((P) => embers(P, t * 2 + 0.3, 6, 333), { zoom: 2.4 });
  return { ...LOOK, bloom: 0.4, knee: 1.0, vig: 0.48, zoomBlur: hit >= 0 ? 0.09 * Math.exp(-hit * 16) : 0.03 * Math.sin(Math.PI * ramp(0.09, 0.25, t)), zoomAt: [0.5, 0.42], flash: hit >= 0 ? 0.24 * Math.exp(-(hit - 2 / 24) * 18) : 0, flashC: [1, 0.9, 0.6] };
}
