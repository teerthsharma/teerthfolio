// 2. A detail: the coat's hem sweeps the lens out of focus; one gold leaf lands and the water is stone.
// Light: low sun from the right on the water. Moves: hem, leaf, the stone front.
import * as H from "./stone-god-seal.js";
import { LOOK, INK, GOLD, floor, oval, rise, leaves } from "./stone-god-seal-kit.js";
import { burst, inCubic, outCubic, ramp } from "../fx.js";
import { mix } from "../painter.js";

const LAND = 0.62;
export function shot2(F, t) {
  const cam = { x: 640, y: 380, zoom: 1.04 + 0.05 * t }, spread = t < LAND ? 0 : 120 * ramp(LAND, LAND + 0.08, t) + 900 * ramp(LAND, 1.25, t) ** 1.2;
  floor(F, t, { h: -260, x: 650, y: 450, r: spread, glow: rise(LAND, 0.9, t), cam });
  F.cels((P) => {
    const u = ramp(0.05, LAND, t), x = mix(820, 650, u) + 70 * Math.sin(u * 7) * (1 - u), y = mix(-60, 450, u);
    P.fill(oval(650, 462, mix(130, 60, u), mix(34, 15, u)), { col: "#010a0e", a1: 0.5 * u, soft: 12, wob: 0 });
    H.leaf(P, x, y, t < LAND ? 4.2 : 3.9, t < LAND ? 1.2 + 2.4 * u : 1.55);
    if (t > LAND) { for (const d of [0, 0.1]) { const r = 700 * outCubic(ramp(LAND + d, 1.15 + d, t)); if (r > 8 && r < 690) P.line(oval(650, 458, r, r * 0.42, 40).concat([[650 + r, 458]]), Array(41).fill(5 * (1 - r / 700) + 1), [2.4, 1.6, 0.5]); } burst(P, t - LAND, 650, 450, 18, 500, [2.2, 1.3, 0.25], 8); }
  }, cam);
  if (t < 0.78) F.cels((P) => {
    const x = mix(80, -1560, inCubic(ramp(-0.35, 0.78, t)));
    P.with((u, v) => [u + x + 40 * Math.sin(v * 0.006 + t * 4), v], () => {
      const skirt = (q, edge, lit) => {
        P.fill(q, { col: lit, col2: "#120906", grad: [1100, 0, 400, 700], hard: 0.5, soft: 7, wob: 0 });
        for (let j = 0; j < 4; j++) for (let i = 0; i < 24; i++) { const cx = 120 + i * 64 + (j % 2) * 32, cy = 470 - j * 62 + 70 * Math.sin(cx * 0.0052); P.line([[cx - 32, cy], [cx - 22, cy + 28], [cx, cy + 38], [cx + 22, cy + 28], [cx + 32, cy]], [3, 7, 9, 7, 3], GOLD, { clip: q, a1: 0.85 - 0.2 * j, soft: 4 }); }
        P.line(edge, edge.map(() => 30), INK, { soft: 6 }); P.line(edge, edge.map(() => 18), [1.9, 1.15, 0.36], { soft: 5 });
      };
      const back = [[760, -120, 1], [1380, -120, 1], [1560, 560, 1], [1340, 660], [1100, 600], [900, 690, 1]];
      skirt(back, [[900, 690], [1100, 600], [1340, 660], [1560, 560]], "#3a2012");
      const front = [[220, -120, 1], [960, -120, 1], [1060, 300], [1120, 560, 1], [860, 640], [580, 520], [320, 640], [90, 570, 1], [180, 260]];
      skirt(front, [[1020, 180], [1120, 560], [860, 640], [580, 520], [320, 640], [90, 570]], "#633617");
      for (const [a, b, c] of [[360, 250, 200], [520, 470, 480], [700, 720, 760], [850, 930, 980]]) P.line([[a, -100], [b, 220], [c, 560]], [0, 34, 4], "#0d0604", { clip: front, a1: 0.8, soft: 12 });
      P.line([[640, -40], [610, 240], [630, 470]], [0, 14, 0], "#c98a40", { clip: front, a1: 0.6, soft: 8 });
      P.line([[1090, 420], [1150, 600], [1140, 660]], [8, 8, 8], GOLD, { soft: 6 }); P.fill(oval(1140, 700, 30, 60), { col: "#e0621c", col2: "#5a1606", grad: [1120, 660, 1170, 750], soft: 9, wob: 0 });
    });
    leaves(P, t + 2, 3, 61, 2.6);
  });
  return { ...LOOK, bloom: 0.55, flash: 0.45 * (1 - ramp(0, 0.14, t)), flashC: [1, 0.86, 0.55] };
}
