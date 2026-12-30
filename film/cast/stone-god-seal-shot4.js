// 4. One huge place: the river's own wave stands up behind him while he pours tea and does not turn round.
// Light: the sun in the curl, gold rim on him. Moves: the sea draws down, the wave surges, its eyes catch, spray, the tea.
import { wave, watcher } from "./stone-god-seal-enemy.js";
import * as H from "./stone-god-seal.js";
import { LOOK, sky, rise, leaves, oval, band } from "./stone-god-seal-kit.js";
import { hash, outCubic, ramp, shake } from "../fx.js";
import { mix } from "../painter.js";

const EYES = 1.08;
function sun(P, t, up) {
  const [x, y] = [1012, 462 - 22 * up];
  P.fill(oval(x, y, 340), { col: [0.55, 0.3, 0.04], add: 1, soft: 300, wob: 0 });
  P.fill(oval(x, y, 176, 176, 44), { col: [1.55, 1.12, 0.45], col2: [1.3, 0.56, 0.05], grad: [x, y - 150, x, y + 150], wob: 0 });
  for (const [dx, dy, w, h] of [[-40, 30, 170, 10], [50, 62, 150, 14], [-30, 98, 180, 18]]) P.line([[x + dx - w, y + dy + 3], [x + dx, y + dy], [x + dx + w, y + dy - 3]], [0, h, 0], "#123c42", { a1: 0.82 });
}
function far(P, t, up) {
  const h = 320 * up;
  for (const [x0, y0, r, k] of [[-30, 520, 190, 1], [300, 540, 150, 0.8], [590, 640, 110, 0.55]]) {
    const y = y0 - h * k, q = [[x0 - r * 1.6, 800, 1], [x0 - r, y + r * 0.9], [x0 - r * 0.2, y], [x0 + r * 0.7, y - r * 0.12], [x0 + r * 1.25, y + r * 0.35], [x0 + r * 1.2, y + r * 0.72, 1], [x0 + r * 0.85, y + r * 0.42], [x0 + r * 0.55, y + r * 0.75], [x0 + r * 0.9, y + r * 1.4], [x0 + r * 1.9, 800, 1]];
    P.fill(q, { col: "#135660", col2: "#05202b", grad: [x0, y, x0 - 40, y + 300], hard: 0.45, jag: 24, tex: 0.25, ink: "#041218", inkW: 4 });
    for (let i = 0; i < 9; i++) { const u = i / 8, cx = x0 - r * 0.7 + r * 1.85 * u, cy = y + r * (0.55 * (1 - u) ** 2 - 0.12 * Math.sin(Math.PI * u) + 0.4 * u ** 3), s = r * (0.07 + 0.06 * u); P.fill([[cx - s * 1.6, cy + s * 0.3], [cx - s * 0.4, cy - s], [cx + s, cy - s * 0.5], [cx + s * 1.3, cy + s * 0.8], [cx + s * 0.6, cy + s * 2, 1], [cx + s * 0.3, cy + s * 0.5]], { col: "#8cc4c6", col2: "#3c7c86", grad: [cx, cy - s, cx, cy + s], ink: "#062430", inkW: 2 }); }
    for (let i = 0; i < 6; i++) P.line([[x0 - r * 1.3 + i * r * 0.3, 800], [x0 - r * 0.8 + i * r * 0.32, y + r * 1.1], [x0 - r * 0.1 + i * r * 0.22, y + r * 0.2]], [0, 5, 0], "#2a8088", { clip: q });
  }
}
function swell(P, t) {
  const q = [[-90, 800, 1], [-90, 586]];
  for (let i = 0; i < 9; i++) q.push([40 + 150 * i, 610 + 20 * Math.sin(i * 1.9 + t * 2.4) + 7 * i]);
  q.push([1370, 800, 1]);
  P.fill(q, { col: "#0a2c38", col2: "#030b12", grad: [640, 630, 640, 740], hard: 0.4, jag: 16, tex: 0.25, ink: "#02080c", inkW: 5, rim: "#5fb8b0", rimW: 7, rimDir: [0, -1] });
  for (let i = 0; i < 16; i++) { const x = (hash(i + 8) * 1400 + t * 90) % 1400 - 60, y = 628 + 44 * hash(i + 4); P.line([[x, y], [x + 34, y - 5], [x + 68, y]], [0, 4, 0], x > 800 ? [1.6, 0.95, 0.25] : "#2f7a80", { clip: q }); }
}
function tails(P, t) {
  const w = (i) => 9 * Math.sin(t * 6 - i * 1.4) * (i / 3);
  const q = [[1030, 500, 1], [970, 540 + w(1)], [900, 556 + w(2)], [828, 552 + w(3), 1], [868, 576 + w(3)], [836, 606 + w(2.6), 1], [920, 598 + w(2)], [990, 602], [1050, 596, 1]];
  P.fill(q, { col: "#0c090d", ink: "#0c090d", inkW: 2, rim: [1.9, 1.15, 0.36], rimW: 5, rimDir: [-0.5, -0.86] });
  P.line(q.slice(3, 8).map(([x, y]) => [x + 8, y - 7]), [0, 5, 5, 4, 0], [1.6, 0.95, 0.25], { clip: q });
  for (let i = 0; i < 4; i++) { const x = 902 + 30 * i; P.line([[x - 11, 573 + w(2 - i / 2)], [x, 584 + w(2 - i / 2)], [x + 11, 573 + w(2 - i / 2)]], [0, 3.4, 0], "#8a5a18", { clip: q }); }
}
function tea(P, t) {
  const q = [[1237, 484], [1242, 502], [1230, 548], [1212, 576]];
  P.line(q, [10, 16, 14, 10], [0.6, 0.3, 0.02], { add: 1, soft: 9 });
  P.line(q, [4, 8, 7, 5], [2.5, 1.45, 0.25]);
  P.line(q.map(([x, y]) => [x - 2, y]), [1.4, 2.6, 2.2, 1.4], [2.9, 2.5, 1.4]);
  for (let i = 0; i < 5; i++) { const u = (i / 5 + t * 2.2) % 1, x = 1208 + (hash(i + 2) - 0.5) * 66 * u, y = 574 - 40 * Math.sin(Math.PI * u) * (0.4 + hash(i)); P.fill(oval(x, y, 3.6 * (1 - u) + 1, 3.6 * (1 - u) + 1, 8), { col: [2.6, 1.7, 0.4], wob: 0 }); }
  for (const [dx, k] of [[-14, 0], [16, 2.2]]) P.line([0, 1, 2, 3].map((i) => [1208 + dx + 9 * Math.sin(i * 1.7 + t * 4 + k) - 7 * i * ramp(0.3, 1, t), 562 - 24 * i]), [0, 7, 5, 0], "#fff4e0", { a1: 0.6, soft: 4 });
}
export function shot4(F, t) {
  const sink = Math.sin(Math.PI * ramp(0, 0.34, t)), up = outCubic(ramp(0.16, 1.1, t)), loom = rise(1.0, 1.5, t), flare = t < EYES ? 0 : Math.exp(-(t - EYES) * 4);
  F.jolt = shake(t, [[0.2, 7, 0.5], [0.55, 6, 0.6], [EYES, 15, 0.2]]);
  sky(F, t, { sun: [1012, 440 - 22 * up], storm: 0.3 + 0.35 * up, zoom: 1.1 - 0.06 * up, y: 392 - 40 * up });
  F.cels((P) => sun(P, t, up), { x: 640, y: 372 - 14 * up, zoom: 1 + 0.02 * t });
  F.cels((P) => far(P, t, outCubic(ramp(0.05, 0.8, t))), { x: 640, y: 344 + 24 * up, zoom: 1.0 + 0.02 * t });
  const at = (x, y) => { const k = 1 + 0.07 * loom; return [700 + (x - 695 - 420 * (1 - up)) * k, 720 + (y - 720 + 400 * (1 - up) + 50 * sink) * k, k]; };
  const cam = { x: 690, y: 306 - 14 * loom, zoom: 0.95 + 0.04 * t, roll: 0.02 * (1 - up) - 0.012 * loom };
  F.cels((P) => P.with(at, () => {
    wave(P, { t: t * 1.3, arch: true });
    for (const [x, y] of [[712, 356], [832, 338]]) {
      const ey = 720 + (y - 720) * 0.86, s = t < EYES ? 0 : 1 + 1.4 * flare;
      if (!s) continue;
      P.fill(oval(x, ey, 70 * s, 34 * s), { col: [0.1, 0.75, 0.75], add: 1, soft: 40, a1: 0.35 + 0.5 * flare, wob: 0 });
      P.line([[x - 120 * s, ey + 6], [x, ey], [x + 120 * s, ey - 6]], [0, 4, 0], [1.8, 2.8, 2.8], { a1: 0.25 + 0.75 * flare, wob: 0 });
    }
  }), cam);
  F.cels((P) => {
    for (let i = 0; i < 90; i++) {
      const u = t - 0.35 - 0.6 * hash(i + 3); if (u < 0) continue;
      const x = 160 + 860 * hash(i + 11) + 260 * u * (hash(i + 5) - 0.2), y = 640 - 700 * u * (0.3 + hash(i + 9)) + 520 * u * u, r = 2 + 7 * hash(i + 13) ** 3;
      P.fill([[x, y - r * 1.8, 1], [x + r, y], [x, y + r], [x - r, y]], { col: "#e8fbf6", ink: "#2c6a80", inkW: 1.4, wob: 0 });
    }
  });
  F.cels((P) => {
    P.with((x, y) => [1022 + (x - 1064) * 1.22, 594 + (y - 590) * 1.22, 1.22], () => { tails(P, t); watcher(P, { t }); tea(P, t); });
    leaves(P, t, 6, 33, 0.8);
  }, { x: 640 + 14 * t, y: 360 + 6 * t, zoom: 1 + 0.035 * t });
  F.cels((P) => {
    swell(P, t);
    for (const [x, y, r, v] of [[60, 180, 26, 300], [420, 90, 15, 420], [1230, 260, 30, 200], [250, 470, 11, 520]]) {
      const px = x + v * (t - 0.5), py = y - 90 * (t - 0.5) + 130 * (t - 0.5) ** 2;
      P.fill([[px - r * 2, py + r * 0.4, 1], [px, py - r], [px + r, py], [px, py + r]], { col: "#d8f6f0", a1: 0.75, soft: r * 0.5, wob: 0 });
    }
    H.leaf(P, mix(-40, 420, t / 1.5), 110 + 40 * t, 2.8, 2 + 2.4 * t, { soft: 12, a1: 0.95 });
  }, { x: 640, y: 360, zoom: 1 + 0.07 * t });
  F.cels((P) => band(P, "l"));
  return { ...LOOK, bloom: 0.5 + 0.25 * flare, vig: 0.52, flash: 0.16 * flare, flashC: [0.7, 1, 0.95] };
}
