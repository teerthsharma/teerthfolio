// The Horizon King's near-lens drawings, in screen space: the arm that makes the cut and the
// shot over his shoulder.
import { mix } from "../painter.js";
import { FUR, hand, sword } from "./orsk-body.js";
import { BRONZE, CRIMSON, INK, MANE, tongues } from "./orsk.js";

const RIM = "#ffdc92";
const ink = { ink: INK, inkW: 5, inkV: 0.6, tex: 0.25 };
const oval = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const bone = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return (u, v = 0) => [a[0] + dx * u - (dy / l) * v, a[1] + dy * u + (dx / l) * v]; };
const tube = (f, prof) => [...prof.map(([u, w]) => f(u, w)), ...[...prof].reverse().map(([u, w]) => f(u, -w))];
const bronze = (a, b) => ({ ...ink, col: BRONZE.base, col2: BRONZE.lit, grad: [...a, ...b], hard: 0.92, jag: 10, shade: BRONZE.dark, shadeW: 22, rim: RIM, rimW: 7 });
const fur = { ...ink, col: FUR.lit, shade: FUR.dark, shadeW: 34, rim: RIM, rimW: 9 };

// bracer from elbow to wrist, over a fur forearm
function forearm(P, E, H, w) {
  const f = bone(E, H), arm = tube(f, [[-0.08, w * 0.45], [0.2, w * 0.62], [0.55, w * 0.48], [0.96, w * 0.3]]);
  P.fill(arm, fur);
  P.fill([f(0, -8), f(0.5, -w * 0.12), f(1, -4), f(1, -w), f(0, -w)], { clip: arm, col: FUR.dark, a1: 0.7 });
  const br = tube(f, [[0.16, w * 0.66], [0.45, w * 0.58], [0.76, w * 0.4]]);
  P.fill(br, bronze(f(0.45, w * 0.2), f(0.45, -w * 0.4)));
  for (const u of [0.22, 0.68]) P.line([f(u, w * 0.75), f(u + 0.03, 0), f(u, -w * 0.75)], [w * 0.09, w * 0.11, w * 0.09], CRIMSON.base, { clip: br });
  P.line([f(0.3, w * 0.24), f(0.45, w * 0.28), f(0.62, w * 0.18)], [0, w * 0.07, 0], "#ffd9a0", { clip: br });
}

// the great shoulder plate with its half sun. up: the way its crown faces
function pauldron(P, x, y, r, up) {
  const s = Math.sin(up), c = Math.cos(up), T = (pts) => pts.map(([u, v, h]) => [x + r * (c * u - s * v), y + r * (s * u + c * v), h]);
  for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6, sn = Math.sin(a), cs = -Math.cos(a); P.fill(T([[sn - cs * 0.17, cs + sn * 0.17, 1], [sn * 1.4, cs * 1.4, 1], [sn + cs * 0.17, cs - sn * 0.17, 1]]), bronze(T([[0, -1]])[0], T([[0, -1.4]])[0])); }
  const dome = T([[-1.08, 0.3, 1], [-0.95, -0.42], [-0.5, -0.9], [0.1, -1.02], [0.66, -0.78], [1.02, -0.2], [1.1, 0.34, 1], [0.5, 0.2], [-0.2, 0.2]]);
  P.fill(dome, { ...bronze(T([[0.7, 0.3]])[0], T([[-0.5, -0.7]])[0]), inkW: 6, shadeW: r * 0.24 });
  const arc = (k) => T(Array.from({ length: 9 }, (_, i) => { const a = -1.5 + i * 0.375; return [k * Math.sin(a), 0.2 - k * Math.cos(a)]; }));
  P.line(arc(0.84), [0, r * 0.12, r * 0.12, 0], CRIMSON.base, { clip: dome });
  P.line(arc(0.68), [0, 6, 6, 0], INK, { clip: dome });
  P.fill(oval(...T([[0, -0.24]])[0], r * 0.26), { ...bronze(T([[0.2, 0]])[0], T([[-0.2, -0.45]])[0]), inkW: 4 });
  P.fill(oval(...T([[0, -0.24]])[0], r * 0.13), { col: "#c2460a", col2: "#ffd14a", grad: [...T([[0.1, -0.14]])[0], ...T([[-0.1, -0.36]])[0]], hard: 0.6, ink: INK, inkW: 3.4 });
  P.line(T([[-1.05, 0.3], [-0.2, 0.2], [0.5, 0.2], [1.08, 0.34]]), [12, 16, 16, 12], BRONZE.deep);
}

// flame locks of the mane from a list of [valleyX, valleyY, tipX, tipY, bend]
function locks(P, list, base, o, { col = MANE.dark, col2 = MANE.mid, grad } = {}) {
  const m = tongues(list, base, o);
  P.fill(m.pts, { ...ink, col, col2, grad, hard: 0.6, inkW: 5, rim: RIM, rimW: 8, rimDir: [0.4, -0.9] });
  for (const { v0, m: mid, tip, n, bend } of m.locks) {
    const on = (u) => [mix(mix(v0[0], tip[0], u), mix(mid[0], tip[0], u), 0.5) + n[0] * bend * Math.sin(3.14 * u), mix(mix(v0[1], tip[1], u), mix(mid[1], tip[1], u), 0.5) + n[1] * bend * Math.sin(3.14 * u)];
    P.line([on(0.12), on(0.45), on(0.82)], [0, 9, 0], MANE.hi, { clip: m.pts });
    P.line([on(0.25), on(0.6), on(0.95)], [0, 4, 0], MANE.deep, { clip: m.pts });
  }
}

// ---- the arm that makes the cut: in from the top-right corner, pauldron, beard and mane with it; H: the fist on the hilt
export function cutArm(P, t, H, blade, whole = false) {
  const S = [1190, 110], E = [mix(S[0], H[0], 0.46) + 30, mix(S[1], H[1], 0.46) + 130];
  locks(P, [[1090, -60, 900, 20, -30], [1120, 40, 930, 130, -36], [1170, 110, 1010, 270, -34], [1240, 190, 1130, 370, -28], [1330, 200, 1290, 400, -20]], [[1420, 180, 1], [1420, -100, 1], [1090, -60, 1]], { t, wind: 2 });
  const up = bone(S, E), upper = tube(up, [[-0.1, 110], [0.35, 120], [0.75, 96], [1.08, 72]]);
  if (whole) { // one limb from shoulder to fist, with a single bracer on it
    P.line([S, E, H], [236, 176, 116], INK, { wob: 0 });
    P.line([S, E, H], [220, 160, 100], FUR.lit, { wob: 0 });
    const f = bone(E, H);
    P.fill(tube(f, [[0.3, 92], [0.55, 80], [0.8, 66]]), bronze(f(0.55, 40), f(0.55, -60)));
    for (const u of [0.36, 0.72]) P.line([f(u, 88), f(u + 0.03, 0), f(u, -88)], [14, 16, 14], CRIMSON.base);
  } else {
    P.fill(upper, fur);
    P.fill([up(0, -10), up(0.5, -36), up(1.1, -8), up(1.1, -130), up(0, -130)], { clip: upper, col: FUR.dark, a1: 0.7 });
    P.fill(tube(up, [[0.55, 112], [0.82, 98]]), bronze(up(0.7, 60), up(0.7, -70)));
    forearm(P, E, H, 156);
  }
  pauldron(P, S[0], S[1], 150, -0.5);
  // two ringed braids of his beard swing down past the shoulder
  for (const [x, y, len, i] of [[1210, 170, 190, 0], [1265, 140, 150, 1]]) {
    const sw = 40 + 14 * Math.sin(t * 6 + i), f = bone([x, y], [x + sw, y + len]), q = tube(f, [[0, 34], [0.3, 40], [0.65, 26], [1, 10]]);
    P.fill(q, { ...ink, col: MANE.mid, col2: MANE.dark, grad: [...f(0.5, 30), ...f(0.5, -30)], hard: 0.9, rim: RIM, rimW: 5 });
    for (let u = 0.12; u < 0.9; u += 0.2) P.line([f(u - 0.06, 40), f(u + 0.1, 0), f(u - 0.06, -40)], [0, 6, 0], INK, { clip: q });
    P.fill(tube(f, [[0.62, 32], [0.76, 28]]), bronze(f(0.7, 20), f(0.7, -20)));
  }
  sword(P, H, blade, { t, k: 0.98, rim: RIM });
  hand(P, H, blade, E, { k: 1.6, rim: RIM });
}

// ---- over his shoulder, from behind and to one side. follow: after the cut the arm is swung through, the blade low across the
// frame; age: seconds since, for mane and cape to settle
export function shoulder(P, t, { follow = false, age = 0, turn = 0, arm = null, nod = 0 } = {}) {
  const settle = follow ? Math.exp(-age * 2.6) * Math.cos(age * 15) : 0, flut = 7 * Math.sin(t * 5);
  const hx = 1088 - turn * 16 - (follow ? 26 : 0), hy = 392 + (follow ? 26 : 0) + turn * 4 + nod;
  const at = (pts) => pts.map(([x, y, c]) => [x + hx, y + hy, c]);
  // cape: hangs from both shoulders, its hem flung by the swing
  const fl = settle * 110 + flut;
  const cape = [[900, 570], [1010, 520], [1180, 520], [1340, 560, 1], [1360, 800, 1], [1180 + fl * 0.4, 740], [1080 + fl, 790, 1], [1000 + fl, 712], [860 + fl * 1.5, 760, 1], [880 + fl * 0.5, 650]];
  P.fill(cape, { ...ink, col: CRIMSON.base, col2: CRIMSON.dark, grad: [1040, 560, 1100, 760], hard: 0.5, inkW: 6, rim: RIM, rimW: 10, rimDir: [-0.7, -0.7] });
  for (const [a, b] of [[[1000, 560], [930 + fl, 740]], [[1110, 550], [1110 + fl, 770]], [[1210, 560], [1270 + fl * 0.5, 760]]]) {
    const f = bone(a, b);
    P.fill([f(0, 0), f(0.4, -30), f(1, 0), f(0.6, 30)], { clip: cape, col: CRIMSON.deep, a1: 0.85 });
    P.line([f(0.05, -44), f(0.5, -60), f(0.95, -40)], [0, 16, 0], CRIMSON.lit, { clip: cape });
  }
  pauldron(P, 1262, 590, 112, 0.45);
  // the neck and collar under the head
  P.fill(at([[-92, 90], [90, 90], [116, 180], [0, 214], [-118, 176]]), { ...ink, col: CRIMSON.base, col2: CRIMSON.dark, grad: [hx, hy + 110, hx + 30, hy + 200], hard: 0.6, rim: RIM, rimW: 7 });
  P.line(at([[-108, 160], [-10, 190], [108, 162]]), [10, 14, 10], BRONZE.base);
  // the pup's round head from behind, the cheek and one eye showing past it
  const head = at([[0, -140], [86, -114], [136, -44], [140, 40], [104, 108], [30, 142], [-60, 136], [-122, 108], [-170, 66], [-164, 24], [-132, -4], [-132, -62], [-82, -118]]);
  P.fill(head, { ...fur, col: "#f4ecdf", col2: "#d9c3bc", grad: [hx - 40, hy, hx + 110, hy + 40], hard: 0.8, inkW: 7, shadeW: 46 });
  P.fill(at([[-150, 4], [-118, -8], [-96, 14], [-112, 34], [-142, 30]]), { ...ink, col: "#ffa20e", col2: "#ffe27a", grad: [hx - 120, hy + 30, hx - 120, hy], hard: 0.6, inkW: 5 });
  P.fill(oval(hx - 126, hy + 12, 7, 17, 8), { col: "#2a0a04", wob: 0 });
  P.fill(oval(hx - 132, hy + 5, 5, 5, 6), { col: [2.2, 2.0, 1.6], wob: 0 });
  P.line(at([[-162, -8], [-128, -24], [-86, 2]]), [4, 18, 3], MANE.dark);
  P.fill(oval(hx - 112, hy + 66, 30, 16), { col: "#f0707a", a1: 0.6, soft: 8, wob: 0 });
  // the muzzle and black nose break the left contour, as on the front face
  P.fill(at([[-148, 22], [-188, 30], [-214, 52], [-216, 82], [-196, 106], [-150, 114], [-108, 92], [-112, 46]]), { ...fur, col: "#fffaf0", col2: "#e4d0c6", grad: [hx - 190, hy + 50, hx - 130, hy + 110], hard: 0.7, inkW: 5, shadeW: 14 });
  P.fill(at([[-222, 44], [-204, 34], [-182, 42], [-188, 60], [-208, 66], [-220, 58]]), { ...ink, col: "#34363e", inkW: 3.4 });
  P.fill(oval(hx - 205, hy + 44, 8, 3.5, 6), { col: "#a9adbb", wob: 0 });
  P.line(at([[-208, 64], [-204, 84], [-182, 92], [-160, 84]]), [2, 4, 3, 0], INK);
  for (const [y, dy] of [[70, -10], [84, 6], [98, 22]]) P.line(at([[-190, y], [-240, y + dy - 8], [-290, y + dy + 6 + flut * 0.5]]), [4, 2.6, 0], "#fff6ea");
  // mane: a swept crest over the crown, and the long fall down his back, streaming right
  const o = { t, wind: 0.8 + Math.abs(settle) * 2.4, sway: 1 }, s = settle * 46;
  const along = (list) => list.map(([x, y, tx, ty, b]) => [hx + x, hy + y, hx + tx, hy + ty, b]);
  locks(P, along([[-96, -96, -46, -188 - s * 0.3, -14], [-40, -130, 60, -212 + s, 22], [30, -136, 170, -170 + s, 30], [88, -108, 236 + s, -82, 34], [128, -46, 262 + s, 30, 30], [134, 30, 250 + s, 140, 26], [110, 92, 176 + s * 1.4, 232, 20], [56, 112, 62 + s * 1.6, 262, 6], [-4, 96, -62 + s * 1.6, 214, -12]]), [...at([[-34, 40, 1], [6, -40], [-30, -88]])], o, { grad: [hx - 30, hy - 100, hx + 140, hy + 160] });
  // diadem and the near ram's horn, curling from the brow round the ear
  P.line(at([[-122, -62], [-60, -96], [10, -100], [80, -76]]), [30, 30, 28, 24], INK);
  P.line(at([[-122, -62], [-60, -96], [10, -100], [80, -76]]), [20, 20, 18, 14], BRONZE.base);
  const horn = (i) => { const u = i / 22, th = -0.9 + 5.0 * u, r = 98 - 50 * u; return [hx + 26 + r * Math.cos(th), hy - 40 + r * Math.sin(th)]; };
  const spine = Array.from({ length: 23 }, (_, i) => horn(i)), W = spine.map((_, i) => 34 * (1 - i / 22) ** 0.7 + 2);
  const side = (k) => spine.map((p, i) => { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(22, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - ((b[1] - a[1]) / l) * W[i] * k, p[1] + ((b[0] - a[0]) / l) * W[i] * k]; });
  const q = [[...side(1)[0], 1], ...side(1).slice(1), ...side(-1).reverse().slice(0, -1), [...side(-1)[0], 1]];
  P.fill(q, { ...ink, col: "#d3a064", col2: "#ffe9ba", grad: [hx + 90, hy + 20, hx - 30, hy - 120], hard: 0.85, shade: "#7c4326", shadeW: 22, rim: RIM, rimW: 7, inkW: 6 });
  for (let i = 2; i < 20; i += 2) P.line([side(1.1)[i], side(0)[i + 1], side(-1.1)[i]], [0, 6 * (1 - i / 22) + 2, 0], "#7c4326", { clip: q });
  // the sword arm, joined: pauldron, upper arm, elbow, bracered forearm, fist on the hilt
  const S = [936, 590], { E, H, blade } = arm ?? { E: [806, 654], H: [756 - turn * 14, 490 - turn * 10], blade: -0.78 - turn * 0.12 };
  const up = bone(S, E), upper = tube(up, [[-0.1, 68], [0.4, 72], [0.8, 54], [1.08, 46]]);
  P.fill(upper, fur);
  P.fill([up(0, 10), up(0.5, 30), up(1.1, 8), up(1.1, 90), up(0, 90)], { clip: upper, col: FUR.dark, a1: 0.7 });
  forearm(P, E, H, 96);
  pauldron(P, S[0], S[1], 116, -0.45);
  // the ringed beard and the near half of the moustache hang in front of the pauldron
  const sway = flut + settle * 40;
  locks(P, along([[-184, 98, -206 + sway, 196, -10], [-150, 116, -148 + sway, 262, -10], [-100, 122, -76 + sway, 236, -8], [-58, 112, -22 + sway, 184, -8]]), at([[-30, 84, 1], [-90, 96], [-150, 92]]), o, { grad: [hx - 120, hy + 100, hx - 90, hy + 230] });
  for (const [x, y, w] of [[-154, 170, 30], [-148, 218, 20]]) P.fill(at([[x - w, y - 11, 1], [x, y - 5], [x + w, y - 13, 1], [x + w - 3, y + 9, 1], [x, y + 17], [x - w + 3, y + 11, 1]]), bronze([hx + x + 10, hy + y], [hx + x - 20, hy + y]));
  const tache = at([[-200, 74], [-168, 70], [-124, 80], [-88, 108], [-70, 150], [-44 + sway, 176, 1], [-92, 164], [-116, 122], [-148, 100], [-192, 94]]);
  P.fill(tache, { ...ink, col: MANE.mid, col2: MANE.dark, grad: [hx - 150, hy + 80, hx - 110, hy + 150], hard: 0.85, rim: RIM, rimW: 5 });
  P.line(at([[-190, 80], [-142, 82], [-102, 108], [-76, 156]]), [0, 7, 5, 0], MANE.hi, { clip: tache });
  sword(P, H, blade, { t, k: follow ? 0.94 : 0.84, rim: RIM, glow: follow ? Math.max(0, 0.8 - age) : 0 });
  hand(P, H, blade, E, { k: 1.14, rim: RIM });
}
