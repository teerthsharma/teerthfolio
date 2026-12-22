// The Tocsin: the bell that judges, a hooded giant of cast bronze with stone hands, hung on its own chains.
import { mix } from "../painter.js";
import { MAGENTA, RED, place, ring, scaled, sway } from "./vell-kit.js";
import { hash } from "./seal-head.js";

const CRACK = [[30, -398], [8, -318], [42, -262], [4, -206], [20, -156], [-12, -96], [10, -44], [-16, 4], [-4, 62]].map(([p, q]) => [p, q, 1]);
const BELL = [[-78, -392, 1], [0, -404], [78, -392, 1], [134, -352], [166, -240], [184, -110], [216, -40], [278, 12, 1], [241, 41], [139, 61], [0, 68], [-139, 61], [-241, 41], [-278, 12, 1], [-216, -40], [-184, -110], [-166, -240], [-134, -352]];

// links alternate face-on and edge-on, each turned to the chain's own direction
function chain(P, at, n) {
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i / n), [x1, y1] = at((i + 1) / n), a = Math.atan2(y1 - y, x1 - x), c = Math.cos(a), s = Math.sin(a);
    const L = Math.hypot(x1 - x, y1 - y) * 0.72, q = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    const link = i % 2 ? [q(-L, 0), q(L, 0)] : [q(-L, 0), q(-L * 0.6, -13), q(L * 0.6, -13), q(L, 0), q(L * 0.6, 13), q(-L * 0.6, 13), q(-L, 0)];
    const w = i % 2 ? 14 : 10;
    P.line(link, [w, w], "#05030c", { wob: 0 }); P.line(link, [w * 0.46, w * 0.46], "#6a74b4", { wob: 0 });
  }
}

/** The giant: (x, y) is the centre of the bell's mouth, k 1 makes the bell 460 tall, the shoulders 1500 wide and the whole figure
    about 1110 tall (y - 470k .. y + 640k). Options: t, glow (eyes, crack, clapper; 0..2), swing -1..1 (the bell tolls: the
    bell and clapper rock about the crown), rim (left lightning colour), rim2 (right), split 0..1 (struck through along its crack:
    the two halves fall apart, the chains snap and the eyes go out), eyes (overrides how lit the split halves' eyes are). */
export function tocsin(P, { x = 640, y = 360, k = 1, t = 0, glow = 1, swing = 0, rim = "#4a78ff", rim2 = MAGENTA, split = 0, eyes } = {}) {
  P.with(place(x, y, k, 0, 0), () => scaled(P, k, () => {
    const s = (i) => sway(t, i, 2);
    const cloak = [[-760, 640, 1], [-690, 330], [-590, 130], [-430, -10, 1], [-330, 26], [-240, -46, 1], [-90, 40], [0, 70], [90, 40], [240, -46, 1], [330, 26], [430, -10, 1], [590, 130], [690, 330], [760, 640, 1], [520, 560 + s(1), 1], [420, 640], [250, 540 + s(2), 1], [130, 640], [0, 520 + s(3), 1], [-130, 640], [-250, 540 + s(4), 1], [-420, 640], [-520, 560 + s(5), 1]];
    P.fill(cloak, { col: "#141040", col2: "#08051a", grad: [0, 40, 0, 480], hard: 0.5, ink: "#03020a", inkW: 5, rim, rimW: 11, rimDir: [-0.6, -0.8] });
    P.fill(cloak, { col: "#000000", a1: 0, rim: rim2, rimW: 9, rimDir: [0.7, -0.7] });
    for (let i = 0; i < 14; i++) { const u = (i - 6.5) * 92; P.line([[u * 0.55, 90 + 40 * hash(i)], [u * 0.85, 300], [u + s(i) * 2, 600]], [0, 18, 0], u < 0 ? "#232a80" : "#4a1660", { clip: cloak }); }
    for (const side of [-1, 1]) {
      // a snapped chain parts near the bell and hangs from the hand that held it
      chain(P, (u) => { const v = mix(0.4 * Math.min(1, split * 2), 1, u), drop = split * (1 - u) ** 2; return [side * (mix(80, 600, v) + 60 * drop), mix(-372, 90, v) + Math.sin(v * 3.14) * (150 + s(side + 2)) + 420 * drop]; }, split > 0 ? 10 : 17);
      // stone hands, the long fingers hanging over the frame's lower edge
      const m = (pts) => pts.map(([a, b, c]) => [a * side, b, c]);
      const stone = { col: "#2b2658", shade: "#0c0a1e", shadeW: 30, light: [0, -1], ink: "#03020a", inkW: 4.5, rim: side < 0 ? rim : rim2, rimW: 8, rimDir: [side * 0.6, -0.8] };
      P.fill(m([[430, 130], [500, 74], [600, 96], [650, 190], [600, 250], [480, 230]]), stone);
      for (let i = 0; i < 4; i++) { const a = 442 + i * 58, b = 190 + 18 * Math.sin(i * 2.2); P.fill(m([[a, b], [a + 34, b - 22], [a + 50, b + 44], [a + 30, b + 120], [a - 6, b + 204 + s(i) * 2, 1], [a + 4, b + 110], [a - 2, b + 46]]), stone); }
    }
    P.line([...ring(0, -428, 46, 40, 14), [46, -428]], [30, 30], "#05030c"); P.line([...ring(0, -428, 46, 40, 14), [46, -428]], [16, 16], "#4a3858");
    const a = swing * 0.22, c = Math.cos(a), sn = Math.sin(a);
    P.with((px, py) => [px * c - (py + 428) * sn, -428 + px * sn + (py + 428) * c], () => {
      // the body, whole or one half of it: sides says which of the two eyes it carries
      const body = (shape, sides, lit) => {
        P.fill(shape, { col: "#4a2040", col2: "#1d0f30", grad: [-70, -300, 120, -20], hard: 0.85, jag: 26, ink: "#03020a", inkW: 6, rim, rimW: 16, rimDir: [-0.95, -0.3], tex: 0.55 });
        P.fill(shape, { col: "#000000", a1: 0, rim: rim2, rimW: 11, rimDir: [0.95, -0.2] });
        if (sides.includes(-1)) P.line([[-118, -340], [-146, -230], [-160, -110], [-206, -20]], [0, 22, 10, 0], "#a86090", { clip: shape });
        for (const [yy, w] of [[-316, 5], [-292, 3], [-52, 7], [-24, 4]]) P.line([[-240, yy - 16], [0, yy + 18], [240, yy - 16]], [w, w * 1.6, w], "#05030c", { clip: shape });
        for (let i = 0; i < 15; i++) P.fill(ring((i - 7) * 27, -24 - 0.5 * (i - 7) * (i - 7), 6, 9, 6), { col: "#b0785a", clip: shape });
        // the stern slits it looks through
        for (const side of sides) {
          P.fill([[side * 34, -146, 1], [side * 82, -164], [side * 140, -194, 1], [side * 116, -148], [side * 70, -134]], { col: lit > 0.3 ? [2.6, 1.9, 1.9] : [0.25, 0.08, 0.16], a1: Math.min(1, lit > 0.3 ? lit : 1), ink: "#05030c", inkW: 9, wob: 0 });
          if (lit > 0.3) P.fill(ring(side * 86, -156, 70, 34), { col: [1.8, 0.1, 0.55], add: 1, soft: 34, a1: 0.6 * lit, wob: 0 });
          P.line([[side * 20, -170], [side * 90, -198], [side * 164, -238]], [4, 20, 0], "#05030c");
        }
        P.fill(ring(0, 16, 250, 34, 28), { col: "#03020a", ink: "#8a5670", inkW: 3, clip: shape });
      };
      if (split <= 0) {
        body(BELL, [-1, 1], glow);
        P.line(CRACK, [0, 46, 34, 0], [2.0, 0.12, 0.6], { add: 1, soft: 24, a1: 0.5 * Math.min(1.4, glow), wob: 0 });
        P.line(CRACK, [2, 11, 8, 3], "#05030c"); P.line(CRACK, [0, 4.4, 3, 0], [2.4, 0.9, 1.4], { a1: Math.min(1, glow), wob: 0 });
      } else {
        // the light it held comes out of the break
        const w = 110 * split;
        P.fill([[10, -420], [w * 0.6, -200], [w, 80, 1], [0, 30, 1], [-w, 80, 1], [-w * 0.6, -200]], { col: [1.5, 0.35, 1.0], add: 1, soft: 40, a1: 0.6 * (1 - 0.7 * split), wob: 8 });
        for (const side of [-1, 1]) {
          const half = side < 0 ? [[-78, -392, 1], ...CRACK, [-139, 61], [-241, 41], [-278, 12, 1], [-216, -40], [-184, -110], [-166, -240], [-134, -352]] : [...CRACK, [139, 61], [241, 41], [278, 12, 1], [216, -40], [184, -110], [166, -240], [134, -352], [78, -392, 1]];
          const th = -side * 0.34 * split, co = Math.cos(th), si = Math.sin(th);
          P.with((px, py) => [side * 50 + (px - side * 50) * co - (py + 410) * si + side * 74 * split, -410 + (px - side * 50) * si + (py + 410) * co + (side < 0 ? 66 : 30) * split], () => {
            body(half, [side], eyes ?? glow * Math.max(0, 1 - 1.7 * split));
            const edge = side < 0 ? CRACK : [...CRACK];
            P.line(edge, [4, 30, 22, 8], [2.2, 0.35, 1.0], { add: 1, soft: 20, a1: 0.7, wob: 2 });
            P.line(edge, [3, 9, 7, 3], [2.6, 1.7, 2.0], { wob: 2 });
          });
        }
      }
      const cl = 30 * Math.sin(t * 3) - swing * 110, tip = [cl, 128];
      P.line([[0, 20], [cl * 0.5, 72], tip], [15, 13, 11], "#05030c");
      P.fill(ring(tip[0], tip[1] + 14, 27, 34), { col: "#5a2a48", shade: "#1a0a20", shadeW: 18, ink: "#03020a", inkW: 4, rim: RED.lit, rimW: 8, rimDir: [0.4, 0.9] });
      P.fill(ring(tip[0], tip[1] + 14, 74), { col: [1.8, 0.15, 0.5], add: 1, soft: 58, a1: 0.45 * glow * (1 - split), wob: 0 });
    });
  }));
}
