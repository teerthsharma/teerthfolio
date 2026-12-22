// The Claimant, Marel's opponent: a tall shade that says the two weights differ. Its mask is split down the middle, a round eye on
// one half and a stair of steps on the other.
import { hash } from "./seal-head.js";

const INK = "#0d0614";
const ROBE = { base: "#3a1438", dark: "#220a27", deep: "#130517", lit: "#6b2450" };
const BONE = { lit: "#f4e3c4", dark: "#a88a7c" };

// o: t, at [x, y of the hem, height], rim, glow (eyes), bow 0..1 (it gives way), split 0..1 (the mask breaks),
// blow 0..1 (her light streams its cloth away to the right), arm and armR 0..1 (the left and right sleeves thrown up),
// nod (the hooded head turned about the neck, radians), strip 0..1 (the cloak torn off it in rags)
export function claimant(P, o = {}) {
  const { t = 0, at = [640, 700, 620], rim = "#ff8a4a", glow = 1, bow = 0, split = 0, blow = 0, arm = 0, armR = 0, nod = 0, strip = 0 } = o;
  const [x, y, h] = at, k = h / 700, ink = Math.max(1.2, 3.4 * Math.min(1.3, k));
  // local: hem at (0, 0), crown near (0, -700); bowing bends everything above the waist forward and down
  P.with((u, v) => { const w = Math.max(0, -v - 160) / 540, a = bow * 0.7 * w; // the cloth has its own slow cycle, strongest at the hem
    const low = Math.max(0, Math.min(1, (v + 540) / 420)), wave = Math.sin(t * (3 + 6 * blow) + v * 0.018 + u * 0.006);
    const su = (26 + 30 * blow) * wave * low + 170 * blow * low ** 1.5, sv = -blow * 0.55 * Math.max(0, u + 60) * low + 24 * wave * low * Math.min(1, Math.abs(u) / 180);
    return [x + (u + su + Math.sin(a) * -v * 0.55) * k, y + (v * (1 - 0.22 * bow * w) + sv) * k, k]; }, () => {
    const hem = Array.from({ length: 13 }, (_, i) => { const u = 250 - i * (500 / 12); return [u + 26 * Math.sin(t * 5 + i * 1.3), (i % 2 ? -56 - 30 * hash(i) - 120 * strip * hash(i + 4) : 6 * hash(i) + 22 * Math.sin(t * 4 + i * 0.9)), 1]; });
    // the rags the light has torn off it, streaming away to the right
    if (strip > 0) for (let i = 0; i < 11; i++) {
      const w = Math.min(1, strip * (1 + hash(i + 2))), X = 60 + 120 * hash(i) + (180 + 420 * hash(i + 9)) * w, Y = -520 + 400 * hash(i + 5) - (80 + 180 * hash(i + 7)) * w, r = (30 + 50 * hash(i + 3)) * (1 - 0.4 * w), a = t * (3 + 4 * hash(i)) + i;
      P.fill([[0, -1.5], [0.9, -0.2], [0.4, 0.3], [1, 1.2], [-0.2, 0.5], [-1.2, 0.9], [-0.6, -0.3]].map(([u, v]) => [X + r * (u * Math.cos(a) - v * Math.sin(a)), Y + r * (u * Math.sin(a) + v * Math.cos(a)), 1]), { col: i % 3 ? ROBE.base : ROBE.lit, ink: INK, inkW: ink, rim, rimW: 5 * k });
    }
    const robe = [[-62, -520], [-118, -488], [-160, -400], [-150, -300], [-182, -170], [-262, -40, 1], ...hem.reverse(), [262, -40, 1], [182, -170], [150, -300], [160, -400], [118, -488], [62, -520]];
    const s = { ink: INK, inkW: ink, rim, rimW: 8 * k, rimDir: [-0.85, -0.5], tex: 0.45 };
    P.fill(robe, { ...s, col: ROBE.base, col2: ROBE.deep, grad: [0, -380, 0, -40], hard: 0.4, jag: 30 });
    const C = { clip: robe, tex: 0.4 };
    for (const m of [-1, 1]) {
      const M = (q) => q.map(([u, v, c]) => [u * m, v, c]);
      P.fill(M([[-118, -470], [-96, -330], [-128, -180], [-196, -40], [-150, -30], [-84, -190], [-66, -340], [-72, -470]]), { ...C, col: ROBE.dark });
      for (const q of [[[-60, -430], [-44, -260], [-70, -80]], [[-100, -300], [-130, -160], [-170, -30]], [[-28, -360], [-18, -200], [-30, -20]]]) P.line(M(q), [0, 6 * k, 4 * k, 0], INK, C);
      P.line(M([[-12, -470], [-30, -300], [-42, -20]]), [4 * k, 7 * k, 3 * k], "#b9813c", C);
    }
    // the hood: tall, bent at the tip
    const cn = Math.cos(nod), sn = Math.sin(nod);
    P.with((u, v) => [u * cn - (v + 470) * sn, -470 + u * sn + (v + 470) * cn], () => {
    const hood = [[-22, -742, 1], [30, -696], [72, -630], [86, -548], [110, -500], [66, -470], [0, -452], [-66, -470], [-110, -500], [-86, -548], [-74, -636], [-58, -700]];
    P.fill(hood, { ...s, col: ROBE.lit, col2: ROBE.base, grad: [0, -700, 0, -520], hard: 0.6 });
    P.fill([[-4, -664], [52, -610], [64, -522], [34, -466], [-34, -466], [-64, -522], [-54, -612]], { col: ROBE.deep, ink: INK, inkW: ink * 0.7 });
    // the mask, two halves that part when it breaks
    for (const m of [-1, 1]) {
      const d = m * 34 * split, a = m * 0.22 * split, q = (u, v, c) => [u * Math.cos(a) - (v + 560) * Math.sin(a) + d, -560 + u * Math.sin(a) + (v + 560) * Math.cos(a) + 30 * split * split, c];
      const half = m < 0 ? [q(0, -636, 1), q(-34, -624), q(-49, -588), q(-44, -538), q(-22, -498), q(0, -482, 1), q(7, -520, 1), q(-5, -556, 1), q(6, -596, 1)] : [q(0, -636, 1), q(34, -624), q(49, -588), q(44, -538), q(22, -498), q(0, -482, 1), q(7, -520, 1), q(-5, -556, 1), q(6, -596, 1)];
      P.fill(half, { col: m < 0 ? BONE.lit : "#8d3f5e", ink: INK, inkW: ink, shade: m < 0 ? BONE.dark : ROBE.lit, shadeW: 18 * k, rim, rimW: 4 * k, rimDir: [m, -0.4] });
      if (m < 0) {
        const c = (r) => Array.from({ length: 12 }, (_, i) => q(-25 + r * Math.cos(i / 1.91), -570 + r * Math.sin(i / 1.91)));
        P.fill(c(15), { col: INK });
        P.fill(c(6.5), { col: [2.2 * glow, 1.3 * glow, 0.4 * glow] });
        P.line([q(-40, -596), q(-24, -591), q(-7, -578)], [0, 7 * k, 2 * k], INK);
      } else {
        P.line([q(9, -578, 1), q(20, -578, 1), q(20, -564, 1), q(31, -564, 1), q(31, -550, 1), q(44, -550, 1)], [5 * k, 5 * k], [2.2 * glow, 1.3 * glow, 0.4 * glow]);
        P.line([q(40, -598), q(24, -592), q(8, -580)], [0, 7 * k, 2 * k], INK);
      }
      P.line([q(m * 8, -522), q(m * 20, -518)], [0, 4 * k, 0], INK);
    }
    });
    // sleeves, each ending in a long-fingered gauntlet
    for (const m of [-1, 1]) {
      const up = m < 0 ? arm : armR, c = Math.cos(up * 1.5), n = Math.sin(up * 1.5);
      const M = (q) => q.map(([u, v, corner]) => { const du = u - 112, dv = v + 450, w = Math.min(1, Math.max(0, du / 90)), U = du + (du * (c - 1) + dv * n) * w, V = dv + (-du * n + dv * (c - 1)) * w; return [(112 + U) * m + Math.sin(t * 2.6 + m) * 6 * w, V - 450, corner]; });
      const sl = M([[104, -478], [182, -440], [246, -380], [262, -392, 1], [268, -352], [238, -250], [224, -140, 1], [196, -222], [168, -150, 1], [150, -270], [112, -372]]);
      P.fill(sl, { ...s, col: ROBE.base, col2: ROBE.dark, grad: [150 * m, -440, 220 * m, -200], hard: 0.6, rimDir: [m, -0.4] });
      P.line(M([[126, -450], [190, -382], [212, -290], [222, -170]]), [0, 5 * k, 3 * k, 0], INK, { clip: sl });
      P.fill(M([[238, -398, 1], [266, -412], [292, -420], [338, -446, 1], [306, -408], [352, -412, 1], [308, -390], [340, -366, 1], [296, -370], [280, -348], [300, -322, 1], [262, -340], [246, -358, 1]]), { col: "#b39a96", ink: INK, inkW: ink, shade: ROBE.lit, shadeW: 16 * k, rim, rimW: 5 * k, rimDir: [m, -0.6], wob: 0.3 });
      P.line(M([[236, -404], [252, -380], [248, -352]]), [8 * k, 10 * k, 8 * k], "#b9813c");
    }
  });
}
