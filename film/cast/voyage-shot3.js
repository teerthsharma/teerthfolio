// 3: the pup's face on the deck at night, cold from the water. The hat's shadow, the hat (0.4), a bowed head, and at 0.56 the captain's face comes up.
import { burst, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";
import { oval, rays, SHEET } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { at, LOOK, updraft, vortex } from "./voyage-kit.js";

// behind him: the sail with its disc round his head, the rail, two lanterns; night until the change, then gold
function deckNight(F, t, warm, cam) {
  vortex(F, t, { y: 900, flat: 1.5, lum: 0.8, cam });
  F.cels((P) => {
    at(P, { x: 640, y: 352, s: 1.04, ang: -0.035 + 0.008 * Math.sin(t * 5) }, () => S.sail(P, { t, fill: 0.86 + 0.16 * outBack(ramp(0.56, 0.78, t)) }), 640, 340);
    S.rail(P, { t, y: 556 });
    P.fill(SHEET, { col: mixc("#0a1250", "#7a2a18", warm), a1: mix(0.68, 0.34, warm), wob: 0 });
    P.fill(oval(640, 300, 520, 330, 30), { col: mixc("#06103c", "#ffb428", warm), a1: mix(0.35, 0.4, warm), soft: 260, wob: 0 });
    for (const [x, y] of [[138, 432], [1142, 420]]) {
      P.fill(oval(x, y, 96, 96, 24), { col: [0.7, 0.36, 0.06], add: 1, soft: 90, wob: 0 });
      P.fill(oval(x + 4 * Math.sin(t * 6 + x), y, 22, 30, 14), { col: [1.8, 1.3, 0.45], ink: H.INK, inkW: 6 });
    }
  }, { ...cam, zoom: 1 + (cam.zoom - 1) * 0.45 });
}
// out of focus, close to the lens: a wet stay and the drops coming off it
function near(P, t) {
  const sag = 8 * Math.sin(t * 7);
  P.line([[-90, 150], [120 + sag, 420], [236, 800]], [58, 66, 74], "#050a2e", { soft: 9, a1: 0.95, wob: 0 });
  P.line([[-96, 130], [118 + sag, 400], [232, 780]], [6, 9, 12], "#5fc8ff", { soft: 6, a1: 0.8, wob: 0 });
  P.line([[1370, 40], [1180 - sag, 360], [1130, 800]], [34, 40, 46], "#050a2e", { soft: 8, a1: 0.95, wob: 0 });
  for (let i = 0; i < 9; i++) { const x = i % 2 ? 1280 * hash(i + 3) * 0.24 : 1280 - 310 * hash(i + 7), y = ((hash(i + 1) + t * (0.35 + 0.3 * hash(i))) % 1) * 760, r = 8 + 16 * hash(i + 5) ** 2; P.fill(oval(x, y, r * 0.7, r, 14), { col: "#9fe4ff", a1: 0.5, soft: r * 0.3, wob: 0 }); P.fill(oval(x - r * 0.2, y - r * 0.35, r * 0.2, r * 0.25, 8), { col: [1.5, 1.6, 1.7], wob: 0 }); }
}

export function shot3(F, t) {
  const d = twos(t), on = t >= 0.4, his = t >= 0.48, after = t - 0.4, warm = smooth(0.54, 0.68, t);
  const push = smooth(0, 0.85, t), kick = on ? Math.exp(-after * 11) : 0;
  const cam = { x: 640, y: 334 - 22 * push + 12 * kick * Math.sin(after * 60), zoom: 1.04 + 0.14 * push + 0.05 * kick };
  deckNight(F, t, warm, cam);
  F.cels((P) => { if (t >= 0.56) rays(P, 640, 290, 50, 330, "#ffe68a", Math.floor(t * 12), 0.007 * (1 + Math.exp(-(t - 0.56) * 9))); else updraft(P, t * 0.4, { n: 26, k: 0.5, drop: false, col: "#8fd4ff" }); }, cam);
  const squash = on ? Math.sin(Math.PI * ramp(0.4, 0.6, t)) * (1 - 0.6 * ramp(0.4, 0.6, t)) : 0, fall = ramp(0.06, 0.4, t) ** 2;
  F.cels((P) => P.with((x, y) => [640 + (x - 640) * (1 + 0.2 * squash), 720 + (y - 720) * (1 - 0.2 * squash)], () => {
    if (!his) {
      at(P, { x: 640, y: 420, s: 1.04 }, () => H.pupFace(P, { t: d, halo: false, open: on ? 0 : 1, look: [0, -20 * smooth(0.08, 0.2, t)], wow: on ? 0 : smooth(0.16, 0.3, t) * 0.7 }), 640, 330);
      // the brim's shadow comes down his face before the brim does
      const head = oval(640, 420, 244, 232, 30), low = mix(150, 420, fall);
      if (t > 0.1) P.fill([[360, 120], [920, 120], [920, low - 24], [760, low + 14], [640, low - 4], [520, low + 14], [360, low - 24]], { clip: head, col: "#17124a", a1: 0.3 + 0.45 * fall, soft: 8, wob: 0 });
      if (t > 0.06) {
        const y = on ? 0 : mix(-380, 0, fall);
        if (!on) for (const x of [-230, -90, 70, 214]) P.line([[640 + x, 236 + y - 360 * fall - 60], [640 + x, 236 + y - 90]], [0, 13 * fall], "#fff1b0", { a1: 0.8, wob: 0 });
        at(P, { x: 640, y: 232 + y, s: 1.24, ang: on ? 0 : -0.22 * (1 - fall) }, () => H.hat(P, { t: d }), 640, 130);
      }
    } else {
      const up = outBack(ramp(0.56, 0.74, t));
      at(P, { x: 640, y: 344 + 34 * (1 - up), s: 1.15 }, () => H.bust(P, { t: d, lid: mix(0.06, 0.6, outBack(ramp(0.64, 0.82, t))), shade: mix(1, 0.88, up), glow: smooth(0.66, 0.8, t), sure: mix(0.2, 0.9, up), pitch: mix(0.34, -0.04, up), rim: warm > 0.5 ? "#ffd67a" : "#8fd4ff" }), 640, 255);
    }
  }), cam);
  if (on) F.cels((P) => {
    const u = ramp(0.4, 0.62, t);
    if (u < 1) { const q = oval(640, 244, 260 + 620 * outCubic(u), 80 + 230 * outCubic(u), 40); P.line([...q, q[0]], [16 * (1 - u), 16 * (1 - u)], "#fff3c0", { a1: 1 - u, wob: 3, cut: oval(640, 390, 300, 300, 24) }); }
    for (const [i, x] of [360, 920].entries()) { burst(P, after, x, 290, 14, 700, "#ffe27a", 4 + i * 9); burst(P, after, x, 290, 9, 500, "#ffffff", 14 + i * 9); }
  }, cam);
  F.cels((P) => near(P, t), { x: 640, y: 350, zoom: 1 + 0.3 * push });
  return { ...LOOK, bloom: 0.4, vig: 0.36, zoomBlur: on ? 0.1 * Math.exp(-after * 12) : 0.07 * ramp(0.3, 0.4, t), flash: Math.max(t >= 0.48 ? 0.4 * Math.exp(-(t - 0.48) * 22) : 0, t >= 0.56 ? 0.25 * Math.exp(-(t - 0.56) * 18) : 0), sat: 1.08 };
}
