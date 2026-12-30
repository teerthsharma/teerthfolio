// Shot 3, the bust, held: the portrait with the water running up from the blade behind him. Light: the moon behind. Moves: the ribbon, cards,
// breath, a glint up the blade, snow, a slow push.
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { bust, head, held, HILT } from "./earring-seal.js";
import { nearWood, night, POST, ribbon, snow } from "./earring-seal-kit.js";
import { curl, grow } from "./earring-seal-shot1.js";

export const CURL = [[282, 40], [160, 170], [176, 360], [330, 476], [620, 455], [884, 420], [1044, 332], [1120, 200], [1080, 84], [958, 58], [890, 132], [918, 226], [1000, 236]];
const under = (x, y) => [640 + (x - 640) * (1 + 0.00042 * (y - 240)), y];
const MOUTH = [682, 305], TRAIL = [MOUTH, [726, 326], [768, 384], [830, 440], [906, 434], [966, 448]];

// his breath as the woodblock prints draw a cloud: flat puffs inside one ink line, sinking past the card and curling off
function breath(P, t) {
  const g = outCubic(ramp(0.12, 0.95, t)) * 0.92 + 0.08 * ramp(0.95, 1.5, t);
  if (t < 0.12) return;
  const at = (u) => { const k = Math.min(TRAIL.length - 1.001, u * (TRAIL.length - 1)), i = Math.floor(k), f = k - i; return [mix(TRAIL[i][0], TRAIL[i + 1][0], f), mix(TRAIL[i][1], TRAIL[i + 1][1], f) + 5 * Math.sin(u * 11 - t * 6) * u]; };
  // narrow and soft off the corner of the mouth, widening into the printed cloud
  for (let i = 0; i < 16; i++) { const m = i / 15, u = mix(0.012, Math.min(g, 0.55), m), [x, y] = at(u), r = 2.2 + 15 * m ** 1.3; P.fill(oval(x, y + 3 * m * Math.sin(i * 2.1 - t * 8), r, r * 0.66, 12), { col: "#e6f1ff", a1: u < 0.4 ? 0.25 : 0.5 + 0.3 * m, soft: (1.5 + r * 0.45) * (u < 0.4 ? 2 : 1), wob: 0 }); }
  if (g < 0.4) return;
  const puffs = Array.from({ length: 11 }, (_, i) => { const u = mix(0.4, g, i / 10), [x, y] = at(u); return [x + 9 * (hash(i + 2) - 0.5), y + 8 * (hash(i + 3) - 0.5) - 8 * (i % 2), (7 + 19 * Math.sin(Math.PI * (0.06 + 0.8 * (i / 10))) * (0.6 + 0.8 * hash(i + 4))) * smooth(0.4, 0.75, g) * (1 + 0.05 * Math.sin(t * 7 + i))]; });
  for (const [x, y, r] of puffs) P.fill(oval(x, y, r + 3, r * 0.76 + 3, 16), { col: "#1b2c5e", a1: 0.92, wob: 1.6 });
  for (const [x, y, r] of puffs) P.fill(oval(x, y, r, r * 0.76, 16), { col: "#e6f1ff", wob: 1.6 });
  for (const [x, y, r] of puffs) P.fill(oval(x + r * 0.12, y + r * 0.24, r * 0.7, r * 0.42, 12), { col: "#aecbf0", a1: 0.85, wob: 1.6 });
  for (const i of [3, 6, 9]) { const [x, y, r] = puffs[i]; P.line([[x - r * 0.75, y + r * 0.05], [x - r * 0.15, y - r * 0.55], [x + r * 0.6, y - r * 0.25], [x + r * 0.35, y + r * 0.2], [x + r * 0.02, y - r * 0.05]], [0, 3, 3.2, 2.4, 0], "#3a58a0", {}); }
  for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1, [ex, ey] = at(g), r = 9 * (1 - u) * g; if (r > 1.6) { const x = ex + 24 + 80 * u, y = ey - 10 + 26 * Math.sin(i * 2.6 + u * 3); P.fill(oval(x, y, r + 2.4, r * 0.7 + 2.4, 12), { col: "#1b2c5e", a1: 1 - u, wob: 0.6 }); P.fill(oval(x, y, r, r * 0.7, 12), { col: "#e6f1ff", a1: 1 - u * 0.6, wob: 0.6 }); } }
}

export function shot3(F, t) {
  const u = smooth(0, 1.5, t), cam = { x: 634 - 6 * u, y: 252 - 4 * u, zoom: 1.08 + 0.08 * u };
  const heave = Math.sin(t * 2.6 - 0.5), still = (x, y) => under(x, y - 4 * heave * Math.max(0, Math.min(1, (600 - y) / 260)));
  night(F, t, [712, 196, 318], { gap: [300, 980] });
  F.cels((P) => {
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.2832 + 0.05 * t + hash(i), k = 0.03 + 0.04 * hash(i + 4); P.fill([[712, 196, 1], [712 + 900 * Math.cos(a - k), 196 + 900 * Math.sin(a - k), 1], [712 + 900 * Math.cos(a + k), 196 + 900 * Math.sin(a + k), 1]], { col: [0.035, 0.07, 0.13], add: 1, soft: 30, wob: 0 }); }
  }, cam);
  F.cels((P) => {
    const run = outCubic(ramp(0, 0.62, t)), path = grow(CURL, 0.16 + 0.84 * run);
    ribbon(P, path, 76, t);
    if (run < 0.99) { const [x, y] = path[path.length - 1]; for (let i = 0; i < 7; i++) curl(P, x + 70 * (hash(i + 7) - 0.5), y + 70 * (hash(i + 8) - 0.5), 9 + 15 * hash(i + 9), i * 0.9 + t * 3, i % 2 ? 1 : -1); }
    for (let i = 0; i < 34; i++) { const a = hash(i + 1) * 6.2832, k = 0.92 + 0.16 * hash(i + 2) + 0.05 * t, x = 640 + Math.cos(a) * 500 * k, y = 262 + Math.sin(a) * 230 * k - 24 * t * hash(i + 3), r = 2 + 6 * hash(i + 4) ** 2.6; if (run > hash(i + 5)) P.fill(oval(x, y, r, r, 8), { col: "#f4fcff", ink: "#0b1a48", inkW: 1.8, wob: 0 }); }
  }, cam);
  nearWood(F, t);
  F.cels((P) => {
    P.with(still, () => {
      bust(P, {});
      head(P, { t, open: 0.56 + 0.06 * smooth(0.55, 0.75, t), pitch: -0.045 + 0.02 * smooth(0, 1.5, t), yaw: 0.2 - 0.04 * u, roll: -0.075 + 0.018 * u, dx: 8, swing: 0.11 * Math.sin(t * 3.4 + 1), wind: 1.5 });
      held(P, { glint: 0.3 + 0.4 * smooth(0.6, 1.1, t) });
      breath(P, t);
    });
    const run = ramp(0.55, 1.05, t), flare = Math.sin(Math.PI * ramp(0.6, 1.45, t));
    if (run > 0 && flare > 0.01) {
      const d = mix(190, 620, outCubic(run)), [x, y] = under(HILT.x + d * Math.sin(HILT.ang) + 6, HILT.y - d * Math.cos(HILT.ang)), s = 74 * flare;
      P.fill(oval(x, y, s * 0.5), { col: [0.45, 0.7, 1.2], add: 1, soft: s * 0.45, wob: 0 });
      for (const [a, l, w] of [[0, 1, 3], [1.5708, 0.8, 3], [0.7854, 0.34, 2], [2.3562, 0.34, 2]]) { const c = Math.cos(a + 0.2 * t), n = Math.sin(a + 0.2 * t), L = s * l; P.fill([[x - c * L, y - n * L, 1], [x - n * w, y + c * w], [x + c * L, y + n * L, 1], [x + n * w, y - c * w]], { col: [2.3, 2.45, 2.7], wob: 0 }); }
    }
  }, cam);
  snow(F, t);
  F.cels((P) => { for (let i = 0; i < 6; i++) { const x = (i % 2 ? 1240 - 70 * i : 40 + 60 * i) + 30 * Math.sin(t + i) - 60 * t, y = 90 + 110 * i + 90 * t * (0.5 + hash(i)), r = 16 + 22 * hash(i + 11); P.fill(oval(x, y, r, r, 12), { col: "#bcd8f4", soft: r * 0.9, a1: 0.45, wob: 0 }); } });
  return { ...POST, zoomBlur: 0.04 * Math.max(0, 1 - t * 7), zoomAt: [0.5, 0.55] };
}
