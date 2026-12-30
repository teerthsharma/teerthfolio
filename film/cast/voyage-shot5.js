// 5: the ship from among the statues, big and bow toward us: the soap skin, nearly closed, shuts from masthead to keel and rings once.
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { vessel, view } from "./voyage-shot2.js";
import { at, LOOK, soap, star, vortex } from "./voyage-kit.js";

// one of the eleven, as big as a cliff: a hooded shape lit from the pool, its eyes awake
function watcher(P, x, foot, h, t, seed) {
  const w = h * 0.34, sway = 2 * Math.sin(t * 2 + seed);
  const at2 = (u, v, c) => [x + u * w + sway * Math.min(1, v * 2), foot - v * h, ...(c ? [1] : [])];
  // each head its own: spikes, a long fall of hair, a tall horn, a great blade on the back
  const crown = [[[-0.34, 0.9], [-0.5, 1.02, 1], [-0.24, 0.98, 1], [-0.22, 1.14, 1], [0, 1.02, 1], [0.2, 1.15, 1], [0.24, 0.98, 1], [0.5, 1.03, 1], [0.34, 0.9]], [[-0.36, 0.88], [-0.3, 0.98], [0, 1.02], [0.1, 1.16], [0.42, 1.2, 1], [0.24, 1.08], [0.3, 0.97], [0.36, 0.88]], [[-0.44, 0.72, 1], [-0.38, 0.92], [-0.2, 1], [0.2, 1], [0.38, 0.92], [0.44, 0.72, 1]]][seed % 3];
  const q = [[-1, 0], [-0.72, 0.45], [-0.42, 0.68], ...crown, [0.42, 0.68], [0.72, 0.45], [1, 0]].map(([u, v, c]) => at2(u, v, c));
  if (seed % 3 === 1) P.line([at2(0.5, 0.4), at2(1.0, 0.9), at2(0.95, 1.2)], [h * 0.045, h * 0.075, 0], "#0a0b26", { wob: 0 });
  P.fill(q, { col: "#090a24", col2: "#15307a", grad: [x, foot - h, x, foot], hard: 0.3, ink: "#05041a", inkW: 6, rim: "#2f86d8", rimW: h * 0.06, rimDir: [x < 640 ? 0.8 : -0.8, 0.6] });
  for (const m of [-1, 1]) {
    const ex = x + sway + m * w * 0.14, ey = foot - h * 0.82, r = h * 0.034;
    P.fill(oval(ex, ey, r * 2.4, r * 1.5, 10), { col: [0.08, 0.5, 1], add: 1, soft: r * 1.4, wob: 0 });
    P.fill([[ex - r * 1.3, ey - m * r * 0.4, 1], [ex, ey - r * 0.55], [ex + r * 1.3, ey + m * r * 0.4, 1], [ex, ey + r * 0.55]], { col: [1.4, 2.1, 2.4], wob: 0 });
  }
}

export function shot5(F, t) {
  const d = twos(t), k = smooth(0, 0.45, t), close = mix(0.82, 1, outCubic(ramp(0, 0.2, t))), ring = t >= 0.22 - 1e-6 ? Math.max(0, t - 0.22) : -1;
  const kick = ring >= 0 ? Math.exp(-ring * 9) : 0, cam = { x: 640, y: 352, zoom: 1.0 + 0.13 * k + 0.03 * kick, roll: 0.02 - 0.03 * k };
  const bob = 0.16 * Math.sin(t * 5);
  const pr = view({ eye: [-6.4 + 0.5 * k, 0.9, -15.6], to: [-0.6, 6.4, 4.6], f: 1360, roll: 0.035 * Math.sin(t * 4 + 1), dy: bob, long: 1.6 });
  vortex(F, t, { y: 570, flat: 3.0, lum: 0.95, above: "#1b1150", dark: 0.95, cam });
  F.cels((P) => {
    for (const [x, foot, h, s] of [[70, 505, 340, 1], [215, 478, 230, 2], [330, 462, 170, 3], [960, 460, 165, 4], [1070, 476, 240, 5], [1225, 508, 350, 6]]) watcher(P, x, foot, h, t, s);
    for (let i = 0; i < 2; i++) P.fill(oval(640, 478 + 22 * i, 720, 14), { col: [0.1, 0.4, 0.75], add: 1, soft: 26, a1: 0.7 - 0.3 * i, wob: 0 });
  }, { x: 640 - 14 * k, y: 352, zoom: 1.0 + 0.02 * k });
  F.cels((P) => {
    P.fill(oval(660, 600, 430, 52), { col: "#020a30", a1: 0.6, soft: 36, wob: 0 });
    vessel(P, pr, { t: d, stern: true, wet: 0.4, water: 1.35 - bob, canvas: { w: 7.6, emblem: 0.82, y1: 12.8 }, face: { sx: 0.9, ang: -0.03 }, lid: 0.55, pup: () => { const a = pr([-3.3, 6.7, 2.3]); at(P, { x: a[0], y: a[1], s: (a[2] * 4.03) / 560 }, () => H.bust(P, { t: d, lid: 0.45, shade: 0.8, sure: 0.9, yaw: 0.12, rim: "#8fe4ff" }), 640, 390); } });
  }, cam);
  soap(F, t, 640, 344 - 8 * bob, 600, 410, { close, ring, cam });
  if (ring >= 0) F.cels((P) => { for (const [x, y, r] of [[300, 150, 38], [1010, 190, 28], [930, 80, 18], [250, 420, 20], [1070, 420, 24]]) star(P, x, y, r * Math.max(0, 1 - ring * 2.6)); }, cam);
  // near the lens: a swell crossing, and one watcher's shoulder
  F.cels((P) => {
    const y = 14 * Math.sin(t * 6);
    P.fill([[-80, 610 + y], [110, 566 + y], [290, 640 + y * 0.5], [470, 702], [520, 820], [-80, 820]], { col: "#0c2f7c", col2: "#04082c", grad: [0, 560, 0, 720], hard: 0.5, ink: "#03071f", inkW: 9, rim: "#7fe0ff", rimW: 20, rimDir: [0.3, -1], wob: 4 });
    P.fill([[880, 820], [960, 690], [1090, 642 - y], [1180, 560 - y], [1360, 540], [1360, 820]], { col: "#05041c", col2: "#10205c", grad: [1280, 540, 1000, 760], hard: 0.4, ink: "#02020e", inkW: 10, rim: "#3a9ae8", rimW: 26, rimDir: [-0.8, -0.5] });
    S.spray(P, t, { x: 200, y: 690, n: 16, k: 0.7, seed: 12 });
    for (let i = 0; i < 16; i++) { const x = 1280 * hash(i + 4), y2 = 720 - ((hash(i + 9) + t * (0.3 + hash(i))) % 1) * 720, r = 3 + 6 * hash(i + 2) ** 2; P.fill(oval(x, y2, r, r, 10), { col: "#8fe4ff", a1: 0.7, ink: "#0a2a70", inkW: 2 }); }
  });
  return { ...LOOK, bloom: 0.45, vig: 0.34, flash: ring >= 0 ? 0.28 * Math.exp(-ring * 16) : 0, flashC: [0.85, 0.95, 1] };
}
