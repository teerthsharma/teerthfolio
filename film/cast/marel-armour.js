// The Claimant's army: suits of armour with nobody inside, standing or gone down on one knee.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";

const INK = "#140f16";
const STEEL = { lit: "#a7a5b4", base: "#6b6778", dark: "#3b3648", deep: "#1c1826" };

// o: at [x, y of the ground, standing height], kneel 0..1, face (-1 turned left, 1 right), rim, seed
export function armour(P, o = {}) {
  const { at = [640, 700, 300], kneel = 0, face = 1, rim = "#ffcf6a", seed = 0 } = o;
  const [x, y, h] = at, k = h / 400, ink = Math.max(1, 3.6 * Math.min(1.2, k)), K = kneel;
  // local: ground at 0, crown near -400, facing +x
  P.with((u, v) => [x + u * face * k, y + v * k, k], () => {
    const s = { ink: INK, inkW: ink, col: STEEL.base, shade: STEEL.dark, shadeW: 20 * k, rim, rimW: 7 * k, rimDir: [-face * 0.6, -0.8] };
    const drop = 96 * K;
    const leg = (hip, knee, foot, w) => {
      for (const [a, b, wa, wb] of [[hip, knee, w, w * 0.78], [knee, foot, w * 0.78, w * 0.66]]) {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L / 2, ny = (b[0] - a[0]) / L / 2;
        P.fill([[a[0] + nx * wa, a[1] + ny * wa, 1], [b[0] + nx * wb, b[1] + ny * wb, 1], [b[0] - nx * wb, b[1] - ny * wb, 1], [a[0] - nx * wa, a[1] - ny * wa, 1]], s);
      }
      P.fill([[knee[0] - 24, knee[1]], [knee[0], knee[1] - 20], [knee[0] + 24, knee[1]], [knee[0], knee[1] + 22]].map((p) => [...p, 1]), s);
      P.fill([[foot[0] - 22, foot[1] - 16], [foot[0] + 14, foot[1] - 20], [foot[0] + 40, foot[1] + 2, 1], [foot[0] - 24, foot[1] + 4, 1]], s);
    };
    // far leg goes down on the knee, near leg stays planted ahead
    leg([-30, -200 + drop], [mix(-38, -52, K), mix(-104, -18, K)], [mix(-44, -140, K), -8], 50);
    leg([24, -200 + drop], [mix(34, 92, K), mix(-104, -112, K)], [mix(44, 86, K), -8], 56);
    const Y = (v) => v + drop, lean = 34 * K;
    const T = (u, v, c) => [u + lean * Math.max(0, (-v - 200) / 190), Y(v), c];
    const tasset = [T(-62, -214, 1), T(62, -214, 1), T(76, -150, 1), T(26, -166, 1), T(0, -138, 1), T(-26, -166, 1), T(-76, -150, 1)];
    P.fill(tasset, { ...s, col: STEEL.dark, shade: STEEL.deep });
    const chest = [T(-72, -326), T(-30, -338), T(30, -338), T(72, -326), T(66, -270), T(48, -212, 1), T(-48, -212, 1), T(-66, -270)];
    P.fill(chest, s);
    P.line([T(0, -330), T(4, -270), T(0, -216)], [2 * k, 5 * k, 2 * k], INK);
    for (const v of [-250, -232]) P.line([T(-52, v), T(0, v + 10), T(52, v)], [0, 4 * k, 0], INK, { clip: chest });
    for (const m of [(p) => p, flip]) {
      const side = m === flip ? -1 : 1, q = (u, v, c) => T(side * u, v, c);
      // arm: hangs when standing, fist to the ground or across the knee when kneeling
      const hand = side < 0 ? [mix(-102, -96, K), mix(-166, -96, K)] : [mix(102, 92, K), mix(-166, -232, K)];
      const arm = [q(58, -316), [side * mix(98, 106, K), Y(mix(-250, -228, K))], [hand[0], hand[1] + drop]];
      P.line(arm, [34 * k, 30 * k, 24 * k], INK); P.line(arm, [34 * k - ink * 2, 30 * k - ink * 2, 24 * k - ink * 2], STEEL.base);
      P.fill([[hand[0] - 18, hand[1] + drop - 8], [hand[0] + 16, hand[1] + drop - 10], [hand[0] + 18, hand[1] + drop + 22], [hand[0] - 16, hand[1] + drop + 24]], s);
      const pad = [q(38, -344), q(84, -350), q(112, -318), q(114, -286, 1), q(84, -298), q(52, -292, 1)];
      P.fill(pad, s);
      P.line([q(50, -306), q(84, -316), q(110, -298)], [0, 4 * k, 0], INK, { clip: pad });
    }
    // the empty collar, and the helm sinking forward over it
    P.fill([T(-46, -338), T(-30, -352), T(0, -356), T(30, -352), T(46, -338), T(0, -320)], { col: "#05030a", ink: STEEL.lit, inkW: ink });
    const hx = lean + 30 * K, hy = Y(-392) + 36 * K, a = 0.5 * K, H = (u, v, c) => [hx + u * Math.cos(a) - v * Math.sin(a), hy + u * Math.sin(a) + v * Math.cos(a), c];
    const plume = [H(-8, -44), H(-46, -70), H(-92, -52), H(-116, -6, 1), H(-78, -26), H(-44, -30), H(-30, -18)];
    P.fill(plume, { ...s, col: "#5a2b58", shade: "#33163a" });
    const helm = [H(0, -48), H(32, -36), H(42, -6), H(40, 30, 1), H(14, 40), H(-24, 36, 1), H(-40, 8), H(-34, -32)];
    P.fill(helm, s);
    P.fill([H(-4, -14, 1), H(24, -18), H(44, -10, 1), H(40, 28, 1), H(18, 34), H(-2, 26, 1)], { col: "#05030a", ink: INK, inkW: ink });
    P.line([H(-6, -18), H(20, -24), H(46, -14)], [4 * k, 7 * k, 4 * k], STEEL.lit);
    P.line([H(-30, -30), H(0, -44), H(30, -32)], [0, 4 * k, 0], STEEL.lit);
    for (let i = 0; i < 3; i++) { const u = -44 + 40 * hash(seed + i), v = -310 + 70 * hash(seed + i + 9); P.line([T(u, v), T(u + 14, v + 18)], [0, 2.6 * k, 0], INK, { clip: chest }); }
  });
}
