// The Claimant's army: suits of armour with nobody inside, standing or gone down on one knee.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";

const INK = "#140f16";
const STEEL = { lit: "#a7a5b4", base: "#6b6778", dark: "#3b3648", deep: "#1c1826" };

// o: at [x, y of the ground, standing height], kneel 0..1, face (-1 turned left, 1 right), rim, seed, apart 0..1 (thrown to pieces)
export function armour(P, o = {}) {
  const { at = [640, 700, 300], kneel = 0, face = 1, rim = "#ffcf6a", seed = 0, apart = 0, flail = null } = o;
  const [x, y, h] = at, k = h / 400, ink = Math.max(1, 3.6 * Math.min(1.2, k)), K = kneel;
  // local: ground at 0, crown near -400, facing +x
  P.with((u, v) => [x + u * face * k, y + v * k, k], () => {
    const s = { ink: INK, inkW: ink, col: STEEL.base, shade: STEEL.dark, shadeW: 20 * k, rim, rimW: 7 * k, rimDir: [-face * 0.6, -0.8] };
    const drop = 128 * K;
    const leg = (hip, knee, foot, w) => {
      for (const [a, b, wa, wb] of [[hip, knee, w, w * 0.78], [knee, foot, w * 0.78, w * 0.66]]) {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L / 2, ny = (b[0] - a[0]) / L / 2;
        P.fill([[a[0] + nx * wa, a[1] + ny * wa, 1], [b[0] + nx * wb, b[1] + ny * wb, 1], [b[0] - nx * wb, b[1] - ny * wb, 1], [a[0] - nx * wa, a[1] - ny * wa, 1]], s);
      }
      P.fill([[knee[0] - 24, knee[1]], [knee[0], knee[1] - 20], [knee[0] + 24, knee[1]], [knee[0], knee[1] + 22]].map((p) => [...p, 1]), s);
      P.fill([[foot[0] - 22, foot[1] - 16], [foot[0] + 14, foot[1] - 20], [foot[0] + 40, foot[1] + 2, 1], [foot[0] - 24, foot[1] + 4, 1]], s);
    };
    // far leg goes down on the knee, near leg stays planted ahead
    // flail: thrown, so [left hand, left foot, right hand, right foot] go where the blow sends them
    const [lh, lf, rh, rf] = flail ?? [];
    leg([-30, -200 + drop], flail ? [(lf[0] - 30) / 2 - 26, (lf[1] - 200) / 2] : [mix(-38, -52, K), mix(-104, -18, K)], lf ?? [mix(-44, -140, K), -8], 50);
    leg([24, -200 + drop], flail ? [(rf[0] + 24) / 2 + 26, (rf[1] - 200) / 2] : [mix(34, 92, K), mix(-104, -112, K)], rf ?? [mix(44, 86, K), -8], 56);
    const Y = (v) => v + drop, lean = 58 * K;
    const T = (u, v, c) => [u + lean * Math.max(0, (-v - 200) / 190), Y(v), c];
    const tasset = [T(-62, -214, 1), T(62, -214, 1), T(76, -150, 1), T(26, -166, 1), T(0, -138, 1), T(-26, -166, 1), T(-76, -150, 1)];
    P.fill(tasset, { ...s, col: STEEL.dark, shade: STEEL.deep });
    const chest = [T(-72, -326), T(-30, -338), T(30, -338), T(72, -326), T(66, -270), T(48, -212, 1), T(-48, -212, 1), T(-66, -270)];
    P.fill(chest, s);
    P.line([T(0, -330), T(4, -270), T(0, -216)], [2 * k, 5 * k, 2 * k], INK);
    for (const v of [-250, -232]) P.line([T(-52, v), T(0, v + 10), T(52, v)], [0, 4 * k, 0], INK, { clip: chest });
    for (const m of [(p) => p, flip]) {
      const side = m === flip ? -1 : 1, q = (u, v, c) => T(side * u, v, c);
      // arm: hangs when standing; kneeling, the rear gauntlet is planted on the ground and the front one lies on the raised knee
      const loose = (u, v) => [u + side * 90 * apart, v - 70 * apart * (side + 1)];
      const hand = loose(side < 0 ? mix(-102, -148, K) : mix(102, 94, K), (side < 0 ? mix(-166, -22 - drop, K) : mix(-166, -234, K)) + drop);
      const sh = loose(side * 60, Y(-312)), to = side < 0 ? lh : rh;
      if (to) { hand[0] = to[0]; hand[1] = to[1]; }
      const el = to ? [(sh[0] + to[0]) / 2 + side * 34, (sh[1] + to[1]) / 2 + 20] : loose(side * mix(100, side < 0 ? 134 : 112, K), Y(mix(-248, side < 0 ? -226 : -232, K)));
      for (const [a, b, wa, wb] of [[sh, el, 46, 38], [el, hand, 38, 34]]) {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L / 2, ny = (b[0] - a[0]) / L / 2;
        P.fill([[a[0] + nx * wa, a[1] + ny * wa, 1], [b[0] + nx * wb, b[1] + ny * wb, 1], [b[0] - nx * wb, b[1] - ny * wb, 1], [a[0] - nx * wa, a[1] - ny * wa, 1]], s);
      }
      P.fill([[el[0] - 26, el[1]], [el[0], el[1] - 24], [el[0] + 26, el[1]], [el[0], el[1] + 24]].map((p) => [...p, 1]), s);
      // the gauntlet: a flared cuff and a closed fist
      P.fill([[hand[0] - 26, hand[1] - 24, 1], [hand[0] + 24, hand[1] - 26, 1], [hand[0] + 16, hand[1] - 4], [hand[0] + 26, hand[1] + 12], [hand[0] + 14, hand[1] + 24, 1], [hand[0] - 20, hand[1] + 24, 1], [hand[0] - 18, hand[1] - 2]], s);
      P.line([[hand[0] - 6, hand[1] + 8], [hand[0] - 4, hand[1] + 24]], [3 * k, 2 * k], INK); P.line([[hand[0] + 8, hand[1] + 8], [hand[0] + 9, hand[1] + 23]], [3 * k, 2 * k], INK);
      const pad = [q(38, -344), q(84, -350), q(112, -318), q(114, -286, 1), q(84, -298), q(52, -292, 1)];
      P.fill(pad, s);
      P.line([q(50, -306), q(84, -316), q(110, -298)], [0, 4 * k, 0], INK, { clip: pad });
    }
    // the empty collar, and the helm sinking forward over it
    P.fill([T(-30, -338), T(-20, -348), T(0, -351), T(20, -348), T(30, -338), T(0, -328)], { col: "#05030a", ink: INK, inkW: ink });
    // the helm hinges on the gorget: bowing, it tips forward and down over the open neck
    const [gx, gy] = T(0, -340), a = 0.72 * K + 2.6 * apart, hx = gx + 14 * Math.sin(a) + 110 * apart, hy = gy - 36 + 30 * K - 120 * apart;
    const H = (u, v, c) => [hx + 1.16 * (u * Math.cos(a) - v * Math.sin(a)), hy + 1.16 * (u * Math.sin(a) + v * Math.cos(a)), c];
    helm(P, H, s, k, ink);
    for (let i = 0; i < 3; i++) { const u = -44 + 40 * hash(seed + i), v = -310 + 70 * hash(seed + i + 9); P.line([T(u, v), T(u + 14, v + 18)], [0, 2.6 * k, 0], INK, { clip: chest }); }
  });
}

// the helm and its plume, facing +x; H places its points
function helm(P, H, s, k, ink) {
  const plume = [H(-8, -44), H(-46, -70), H(-92, -52), H(-116, -6, 1), H(-78, -26), H(-44, -30), H(-30, -18)];
  P.fill(plume, { ...s, col: "#5a2b58", shade: "#33163a" });
  const skull = [H(0, -48), H(32, -36), H(42, -6), H(40, 30, 1), H(14, 40), H(-24, 36, 1), H(-40, 8), H(-34, -32)];
  P.fill(skull, s);
  // a shut visor: one slit and its breaths, so that the face is never taken for the open neck
  P.fill([H(-4, -10, 1), H(22, -13), H(45, -8, 1), H(42, 1, 1), H(22, -3), H(-4, 0, 1)], { col: "#05030a", ink: INK, inkW: ink });
  for (const u of [12, 24, 35]) P.line([H(u, 10), H(u - 1, 27)], [3 * k, 2 * k], INK);
  P.line([H(-4, 0), H(20, 40)], [0, 3 * k, 0], INK, { clip: skull });
  P.line([H(-6, -18), H(20, -24), H(46, -14)], [4 * k, 7 * k, 4 * k], STEEL.lit);
  P.line([H(-30, -30), H(0, -44), H(30, -32)], [0, 4 * k, 0], STEEL.lit);
}
const plate = (rim, k, ink) => ({ ink: INK, inkW: ink, col: STEEL.base, shade: STEEL.dark, shadeW: 22 * k, rim, rimW: 7 * k, rimDir: [-0.5, -0.86] });
const slab = (a, b, wa, wb) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L / 2, ny = (b[0] - a[0]) / L / 2;
  return [[a[0] + nx * wa, a[1] + ny * wa, 1], [b[0] + nx * wb, b[1] + ny * wb, 1], [b[0] - nx * wb, b[1] - ny * wb, 1], [a[0] - nx * wa, a[1] - ny * wa, 1]];
};

// the same suit from behind: what is seen of an army that kneels to someone else. lean: the head and shoulders towards him, -1..1,
// kind 0 plumed, 1 with a pike, 2 cloaked, 3 horned with a shield on its back
export function armourBack(P, o = {}) {
  const { at = [640, 700, 300], kneel = 0, lean = 0, rim = "#d9a0ff", kind = 0 } = o;
  const [x, y, h] = at, k = h / 400, ink = Math.max(1, 3.6 * Math.min(1.2, k)), K = kneel, drop = 128 * K;
  P.with((u, v) => [x + (u + lean * 70 * K * Math.max(0, -v - 120) / 200) * k, y + v * k, k], () => {
    const s = plate(rim, k, ink), dark = { ...s, col: STEEL.dark, shade: STEEL.deep };
    // left knee down, its sole turned up to us; right foot planted ahead of it
    P.fill(slab([28, -196 + drop], [mix(38, 82, K), mix(-100, -96, K)], 60, 46), dark);
    P.fill(slab([mix(38, 82, K), mix(-100, -96, K)], [mix(44, 74, K), -8], 46, 36), dark);
    P.fill(slab([-30, -196 + drop], [mix(-40, -66, K), mix(-100, -16, K)], 60, 48), s);
    P.fill(slab([mix(-40, -66, K), mix(-100, -16, K)], [mix(-44, -74, K), mix(-8, 6, K)], 46, 36), s);
    P.fill([[-102, -16], [-78, -36], [-52, -18], [-58, 14, 1], [-96, 14, 1]].map(([u, v, c]) => [u, v + 8 * (1 - K), c]), dark);
    for (const v of [-10, 2]) P.line([[-94, v + 8 * (1 - K)], [-60, v + 8 * (1 - K)]], [0, 4 * k, 0], INK);
    const Y = (v) => v + drop;
    // arms: the left fist planted on the floor, the right on the raised knee
    // a pikeman holds his fist out from his side, round the shaft
    for (const [side, ex, ey, hx, hy] of [[-1, mix(-104, -132, K), mix(-240, -110, K), kind === 1 ? -150 : mix(-106, -138, K), mix(-160, -6, K)], [1, mix(104, 122, K), mix(-240, -130, K), mix(106, 96, K), mix(-160, -96, K)]]) {
      const sh = [side * 66, Y(-304)];
      P.fill(slab(sh, [ex, ey], 48, 40), s);
      P.fill(slab([ex, ey], [hx, hy], 40, 34), s);
      P.fill([[ex - 24, ey], [ex, ey - 24], [ex + 24, ey], [ex, ey + 24]].map((p) => [...p, 1]), s);
      P.fill([[hx - 24, hy - 22, 1], [hx + 24, hy - 22, 1], [hx + 22, hy + 14], [hx, hy + 24], [hx - 22, hy + 14]], s);
    }
    P.fill([[-76, Y(-150), 1], [-60, Y(-216), 1], [60, Y(-216), 1], [76, Y(-150), 1], [30, Y(-164), 1], [0, Y(-134), 1], [-30, Y(-164), 1]], dark);
    const back = [[-82, Y(-318)], [-40, Y(-336)], [40, Y(-336)], [82, Y(-318)], [72, Y(-270)], [48, Y(-210), 1], [-48, Y(-210), 1], [-72, Y(-270)]];
    P.fill(back, s);
    P.line([[0, Y(-326)], [2, Y(-270)], [0, Y(-214)]], [3 * k, 8 * k, 3 * k], INK);
    for (const m of [-1, 1]) {
      const q = (u, v, c) => [m * u, Y(v), c], pad = [q(40, -340), q(86, -348), q(118, -316), q(122, -280, 1), q(90, -294), q(54, -286, 1)];
      P.fill(pad, s);
      P.line([q(52, -302), q(88, -312), q(116, -292)], [0, 4 * k, 0], INK, { clip: pad });
    }
    if (kind === 2) {
      const cloak = [[-86, Y(-316)], [0, Y(-300)], [86, Y(-316)], [104 + 26 * K, Y(-190)], [126 + 46 * K, -40 - 8 * K, 1], [80, -74], [52, -30, 1], [14, -70], [-30, -26, 1], [-62, -72], [-124 - 46 * K, -36 - 8 * K, 1], [-104 - 26 * K, Y(-190)]];
      P.fill(cloak, { ...s, col: "#4a2450", shade: "#27122e", shadeW: 46 * k });
      for (const u of [-52, 4, 56]) P.line([[u * 0.6, Y(-286)], [u, Y(-190)], [u * 1.5, -76]], [0, 7 * k, 0], INK, { clip: cloak });
    }
    if (kind === 3) {
      const shield = [[-58, Y(-312)], [0, Y(-326)], [58, Y(-312)], [50, Y(-232)], [0, Y(-168), 1], [-50, Y(-232)]];
      P.fill(shield, { ...s, col: "#4a2450", shade: "#27122e" });
      P.line([[0, Y(-314)], [0, Y(-186)]], [3 * k, 10 * k, 3 * k], INK);
      P.line([[-46, Y(-270)], [46, Y(-270)]], [3 * k, 10 * k, 3 * k], INK);
    }
    if (kind === 1) { // the pike in its planted fist, tipped towards him as it goes down
      const bx = -150, hy = mix(-160, -6, K), tip = [bx + 130 * K * (lean || 1), -640 + 120 * K];
      P.line([[bx, -6], tip], [11 * k, 11 * k], INK); P.line([[bx, -6], tip], [5 * k, 5 * k], "#8a6a52");
      P.fill([[tip[0] - 20, tip[1], 1], [tip[0], tip[1] - 70, 1], [tip[0] + 20, tip[1], 1], [tip[0], tip[1] + 16, 1]], s);
      P.fill([[tip[0], tip[1] + 22, 1], [tip[0] + 84, tip[1] + 40], [tip[0] + 60, tip[1] + 62, 1], [tip[0] + 88, tip[1] + 92, 1], [tip[0], tip[1] + 82, 1]], { ...s, col: "#5a2b58", shade: "#33163a" });
      // the fingers closed over the shaft
      P.fill([[bx - 22, hy - 20], [bx + 20, hy - 22], [bx + 24, hy + 16], [bx - 20, hy + 20]], s);
      for (const v of [-7, 6]) P.line([[bx - 14, hy + v], [bx + 18, hy + v - 2]], [2 * k, 4 * k, 2 * k], INK);
    }
    // the helm, sunk between the pauldrons, its plume fallen down the back
    const hy = Y(mix(-382, -360, K)), dome = [[-42, hy + 34, 1], [-44, hy - 6], [-28, hy - 36], [0, hy - 46], [28, hy - 36], [44, hy - 6], [42, hy + 34, 1], [0, hy + 44]];
    P.fill(dome, s);
    P.line([[-40, hy + 18], [0, hy + 28], [40, hy + 18]], [2 * k, 5 * k, 2 * k], INK);
    const plume = [[-7, hy - 45], [8, hy - 45], [15, hy - 6], [19, hy + 34], [12, hy + 72, 1], [3, hy + 48], [-6, hy + 80, 1], [-11, hy + 40], [-20, hy + 56, 1], [-13, hy + 6]].map(([u, v, c]) => [u - lean * 26 * K * Math.max(0, v - hy) / 110, v, c]);
    if (kind === 3) for (const m of [-1, 1]) P.fill([[m * 30, hy - 26, 1], [m * 68, hy - 44], [m * 86, hy - 92, 1], [m * 90, hy - 30], [m * 42, hy - 2, 1]], { ...s, col: "#cbbfa6", shade: "#7a6c5c" });
    else {
      P.fill(plume, { ...s, col: "#5a2b58", shade: "#33163a" });
      P.line([[0, hy - 38], [6, hy + 8], [8, hy + 60]], [2 * k, 5 * k, 0], "#8a4a84", { clip: plume });
    }
  });
}

// one plate of a suit thrown apart. kind 0 helm, 1 breastplate, 2 pauldron, 3 gauntlet, 4 greave; h: the height of the suit it left
export function piece(P, kind, x, y, h, rot, rim = "#ffe08a") {
  const k = (h / 400) * 1.15, ink = Math.max(1.6, 4 * Math.min(1.2, k)), c = Math.cos(rot), n = Math.sin(rot), s = plate(rim, k, ink);
  const T = (u, v, corner) => [x + (u * c - v * n) * k, y + (u * n + v * c) * k, corner];
  const L = (q) => q.map(([u, v, corner]) => T(u, v, corner));
  if (kind === 0) return helm(P, T, s, k, ink);
  if (kind === 1) {
    const q = L([[-72, -62], [-30, -74], [30, -74], [72, -62], [66, -6], [48, 52, 1], [-48, 52, 1], [-66, -6]]);
    P.fill(q, s);
    P.fill(L([[-30, -74], [-18, -86], [0, -89], [18, -86], [30, -74], [0, -62]]), { col: "#05030a", ink: INK, inkW: ink });
    P.line(L([[0, -62], [4, -6], [0, 48]]), [2 * k, 6 * k, 2 * k], INK);
    for (const v of [14, 32]) P.line(L([[-52, v], [0, v + 10], [52, v]]), [0, 5 * k, 0], INK, { clip: q });
    return P.line(L([[-58, -52], [-22, -62]]), [0, 9 * k, 0], STEEL.lit, { clip: q });
  }
  if (kind === 2) {
    const q = L([[-44, -18], [2, -30], [34, 0], [36, 34, 1], [6, 20], [-28, 30, 1]]);
    P.fill(q, s);
    return P.line(L([[-30, 12], [4, 2], [30, 24]]), [0, 6 * k, 0], INK, { clip: q });
  }
  if (kind === 3) {
    P.fill(L(slab([-60, 0], [6, 0], 34, 40)), s);
    P.fill(L([[4, -28, 1], [52, -24], [62, 2], [48, 28], [4, 30, 1]]), s);
    for (const v of [-8, 10]) P.line(L([[28, v], [58, v]]), [4 * k, 1 * k], INK);
    return undefined;
  }
  P.fill(L(slab([0, -56], [0, 50], 52, 34)), s);
  P.fill(L([[-24, -56, 1], [0, -78, 1], [24, -56, 1], [0, -36, 1]]), s);
  return P.fill(L([[-22, 44], [16, 40], [42, 64, 1], [-24, 66, 1]]), s);
}
