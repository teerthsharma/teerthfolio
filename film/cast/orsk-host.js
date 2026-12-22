// The Horizon King's host: standing ranks, running soldiers of three kinds, banners, and the banks of dust they raise.
import { hash } from "../fx.js";
import { mix, mixc, rgb } from "../painter.js";
import { BRONZE, CRIMSON, INK } from "./orsk.js";

const SKIN = "#d89c74";
const oval = (x, y, rx, ry, n = 14, a0 = 0, a1 = 6.283) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / (a1 - a0 < 6 ? n - 1 : n)) * (a1 - a0); return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// one standing soldier. (x, y): between his feet. s: 1 = 300 px tall. haze: 0 near .. 1 lost in the heat
function man(P, x, y, s, i, t, haze, up = 0) {
  const c = (near, far = "#f08a42") => mixc(near, far, haze);
  const kind = Math.floor(hash(i + 31) * 4);
  const sx = hash(i + 2) > 0.5 ? 1 : -1, tall = 0.9 + 0.22 * hash(i + 21);
  const lean = (hash(i + 4) - 0.5) * 0.14, q = (pts) => pts.map(([u, v, h]) => [x + s * (u + lean * -v), y + s * v * tall, h]);
  const ink = c(INK, "#a8401e"), o = { ink, inkW: Math.max(0.6, 3.6 * s), wob: 0.3, rim: c("#ffd88a", "#ffd9a0"), rimW: 9 * s, rimDir: [-0.55, -0.85] };
  const limb = (pts, w, col) => { P.line(q(pts), w.map((v) => (v + 7) * s), ink, { wob: 0 }); P.line(q(pts), w.map((v) => v * s), col, { wob: 0 }); };
  for (const m of [-1, 1]) {
    const up = m === sx ? 0.3 : 0;
    const foot = [m * (30 + 8 * up), -6 * up], knee = [m * (26 + 30 * up), -66 - 14 * up];
    limb([[m * 22, -120], knee, foot], [34, 30, 22], c("#4a1420"));
    P.fill(q(oval(foot[0] + m * 4, foot[1] - 4, 20 + 12 * up, 12 + 7 * up, 8)), { col: c("#2a0a12"), ink, inkW: o.inkW * 0.6, wob: 0 });
    if (s > 0.16 && up > 0.2) P.fill(q(oval(knee[0], knee[1], 17, 21, 7)), { col: c(BRONZE.base), ink, inkW: o.inkW * 0.7, wob: 0 });
  }
  // the spear, upright at rest
  const hx = sx * 70, L = 340 + 60 * hash(i), tilt = (hash(i + 13) - 0.5) * 70;
  const butt = [hx - tilt * 0.4, -20 - 130 * up], head = [hx + tilt * (1 + up), -L - 20 - 150 * up];
  limb([butt, head], [7, 6], c("#2a0a12", "#b04c22"));
  const dx = head[0] - butt[0], dy = head[1] - butt[1], l = Math.hypot(dx, dy), ax = dx / l, ay = dy / l;
  const tip = (u, v) => [head[0] + (ax * u - ay * v), head[1] + (ay * u + ax * v), 1];
  P.fill(q([tip(-4, -12), tip(52, 0), tip(-4, 12), tip(-16, 0)]), { col: c("#e8efff", "#f49a50"), ink, inkW: 1.6 * s + 0.4, wob: 0 });
  P.fill(q([[-60, -212], [-34, -232], [34, -232], [60, -212], [48, -104, 1], [0, -116, 1], [-48, -104, 1]]), { ...o, col: c(i % 3 ? CRIMSON.dark : CRIMSON.base) });
  // the helmet, four crests
  P.fill(q([[-34, -224], [-36, -268], [-18, -292], [0, -298], [18, -292], [36, -268], [34, -224], [12, -214], [0, -248, 1], [-12, -214]]), { ...o, col: c(kind === 2 ? BRONZE.lit : BRONZE.base) });
  if (kind % 2) for (const m of [-1, 1]) P.fill(q([[m * 20, -250, 1], [m * 4, -244], [m * 5, -234], [m * 22, -242, 1]]), { col: c("#1a050c", "#8a3016"), wob: 0 });
  else P.fill(q([[-22, -250, 1], [22, -250, 1], [7, -238], [0, -222, 1], [-7, -238]]), { col: c("#1a050c", "#8a3016"), wob: 0 });
  const crest = [
    [[-8, -296], [-26, -330], [6, -344], [44, -328], [58, -292, 1], [26, -312], [8, -292]],
    [[-12, -294], [-20, -352], [0, -376, 1], [20, -352], [12, -294]],
    [[-12, -292, 1], [0, -354, 1], [12, -292, 1]],
    [[-28, -282, 1], [-64, -306], [-62, -350, 1], [-44, -316], [-14, -298], [14, -298], [44, -316], [62, -350, 1], [64, -306], [28, -282, 1]],
  ][kind];
  P.fill(q(sx > 0 ? crest : crest.map(([u, v, h]) => [-u, v, h])), { ...o, col: c(kind > 1 ? BRONZE.lit : CRIMSON.lit) });
  // the far arm: pauldron to fist on the shaft
  const grip = [butt[0] + dx * 0.5, butt[1] + dy * 0.5];
  limb([[sx * 48, -208], [sx * 90, -168], grip], [30, 24, 18], c("#8a5446"));
  P.fill(q(oval(grip[0], grip[1], 18, 16, 8)), { col: c(SKIN), ink, inkW: o.inkW * 0.8, wob: 0 });
  P.fill(q(oval(sx * 50, -212, 24, 20, 8)), { ...o, col: c(BRONZE.base) });
  // the shield, on the other arm: round, tall, buckler or oval, each at its own tilt
  const bx = -sx * (36 + 12 * hash(i + 17)), by = -146 - (kind === 2 ? 14 : 0) - 12 * hash(i + 19), th = (hash(i + 23) - 0.5) * 0.5;
  const [rx, ry] = [[58, 66], [44, 86], [40, 42], [50, 74]][kind], cs = Math.cos(th), sn = Math.sin(th);
  const turned = (pts) => q(pts.map(([u, v, h]) => [bx + u * cs - v * sn, by + u * sn + v * cs, h]));
  const face = (k) => turned(kind === 1 ? [[-rx * k, -ry * k, 1], [0, -ry * k * 1.12], [rx * k, -ry * k, 1], [rx * k, ry * k * 0.8, 1], [0, ry * k * 1.05], [-rx * k, ry * k * 0.8, 1]] : oval(0, 0, rx * k, ry * k, 12));
  P.fill(face(1), { ...o, col: c(BRONZE.dark), inkW: o.inkW * 1.2 });
  P.fill(face(0.72), { col: c(i % 4 ? "#8e1220" : BRONZE.base), ink, inkW: o.inkW * 0.6, wob: 0 });
  if (s > 0.16) {
    if (kind < 2) P.fill(turned(oval(0, 4, 24, 28, 7, Math.PI, 2 * Math.PI)), { col: c("#e8a13c"), ink, inkW: o.inkW * 0.6, wob: 0 });
    else P.fill(turned([[0, -30, 1], [9, -8], [30, 0, 1], [9, 8], [0, 30, 1], [-9, 8], [-30, 0, 1], [-9, -8]]), { col: c("#e8a13c"), ink, inkW: o.inkW * 0.5, wob: 0 });
  }
}

// one soldier running at the lens: 0 crested helm and levelled spear, 1 bare-faced swordsman, 2 wide helm, spear overhand.
// phase 0..3: the stride. up: the shield carried high, beside the head
export function runner(P, x, y, s, i, phase, { haze = 0, kind = Math.floor(hash(i + 31) * 3), up = false, side } = {}) {
  const c = (near) => mixc(near, "#f08a42", haze), ink = c(INK);
  const sx = side ?? (hash(i + 2) > 0.5 ? 1 : -1), near = s > 0.5, fine = s > 1.2;
  const beat = ((phase % 4) + 4) % 4, lead = beat < 2 ? -1 : 1, pass = beat % 2;
  const bob = pass ? 20 : 2, lean = (hash(i + 4) - 0.5) * 0.12 + 0.05 * lead;
  const q = (pts) => pts.map(([u, v, h]) => [x + s * (u + lean * -v), y + s * (v - bob), h]);
  const W = Math.min(10, Math.max(0.6, 3.8 * s));
  const o = { ink, inkW: W, wob: 0.3, rim: c("#ffd88a"), rimW: Math.min(20, 9 * s), rimDir: [-0.55, -0.85] };
  const flat = (col, w = 0.7) => ({ col: c(col), ink, inkW: W * w, wob: 0 });
  const stroke = (pts, w, col) => P.line(q(pts), w.map((v) => v * s), c(col), { wob: 0 });
  // a tapered length of limb from a to b, widths a, belly, b
  const limb = (a, b, wa, wm, wb, col) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (u, w) => [a[0] + dx * u + nx * w, a[1] + dy * u + ny * w];
    P.fill(q([at(0, wa), at(0.32, wm), at(1, wb), at(1.08, 0), at(1, -wb), at(0.32, -wm), at(0, -wa)]), { ...o, col: c(col), rimW: o.rimW * 0.6 });
  };
  // arms, shield and plume swing against the stride
  const sw = [24, 6, -24, -6][beat];
  P.fill(oval(x + s * lead * 30, y + s * 4, s * 92, s * 15), { col: "#5a0a18", a1: 0.6, wob: 0 });
  // ---- legs: the rear one kicked up behind, the front one planted with a bent knee, or the knee driving at the lens
  for (const m of [-lead, lead]) {
    const front = m === lead;
    let hip = [m * 24, -118], knee, foot, boot;
    if (!pass) { knee = front ? [m * 56, -70] : [m * 34, -82]; foot = front ? [m * 40, -8] : [m * 70, -74]; boot = front ? [30, 17] : [15, 11]; }
    else { knee = front ? [m * 24, -62] : [m * 52, -108]; foot = front ? [m * 28, -8] : [m * 36, -44]; boot = front ? [24, 14] : [27, 24]; }
    limb(hip, knee, 24, 25, 15, front ? "#5a1a24" : "#3a0f1a");
    limb(knee, foot, 16, 19, 10, front ? BRONZE.base : BRONZE.dark);
    P.fill(q([[foot[0] - boot[0], foot[1] + 2], [foot[0] - boot[0] * 0.6, foot[1] - boot[1]], [foot[0] + boot[0] * 0.6, foot[1] - boot[1]], [foot[0] + boot[0], foot[1] + 2], [foot[0], foot[1] + boot[1], 1]]), flat("#2a0a12"));
    if (near) P.fill(q(oval(knee[0], knee[1], pass && !front ? 21 : 15, pass && !front ? 22 : 17, 8)), flat(BRONZE.lit));
  }
  // ---- the crimson cloth thrown out behind
  const fly = 14 * Math.sin(beat * 1.57 + i);
  P.fill(q([[-44, -222], [44, -222], [sx * (96 + fly), -176, 1], [sx * 66, -150], [sx * (118 - fly), -104, 1], [sx * 40, -118], [-sx * 40, -130]]), { ...o, col: c(CRIMSON.dark) });
  // ---- body: skirt straps, cuirass
  for (let k = -2; k <= 2; k++) P.fill(q([[k * 21 - 11, -134, 1], [k * 21 + 11, -134, 1], [k * 26 + 12, -86 + Math.abs(k) * 5], [k * 26, -76 + Math.abs(k) * 5, 1], [k * 26 - 12, -86 + Math.abs(k) * 5]]), flat(k % 2 ? "#8e1220" : BRONZE.base, 0.6));
  P.fill(q([[-60, -212], [-34, -234], [34, -234], [60, -212], [50, -168], [40, -124, 1], [0, -116], [-40, -124, 1], [-50, -168]]), { ...o, col: c(i % 3 ? CRIMSON.base : BRONZE.base), shade: c(CRIMSON.deep), shadeW: 24 * s });
  if (near) {
    for (const m of [-1, 1]) stroke([[m * 6, -206], [m * 34, -192], [m * 40, -168]], [0, 7, 0], INK);
    stroke([[-44, -138], [0, -130], [44, -138]], [12, 12, 12], BRONZE.lit);
  }
  // ---- the shield arm
  const sh = up ? [-sx * 92, -212 + sw] : [-sx * (52 + 8 * hash(i + 17)), -154 + sw];
  limb([-sx * 52, -212], [-sx * 88, -170 + sw], 19, 17, 12, SKIN);
  // ---- weapon arm: shoulder, elbow, forearm, fist round the haft
  const S = [sx * 52, -212];
  const wk = up ? 1 : kind; // the leader carries the curved sword aloft
  const E = up ? [sx * 140, -168 - sw * 0.6] : kind === 0 ? [sx * 112, -156 - sw] : kind === 1 ? [sx * 112, -232 - sw] : [sx * 108, -224 - sw];
  const H = up ? [sx * 108, -236 - sw] : kind === 0 ? [sx * 82, -170 - sw] : kind === 1 ? [sx * 98, -292 - sw] : [sx * 90, -280 - sw];
  const haft = (a, b, w0, w1) => { P.line(q([a, b]), [(w0 + 6) * s, (w1 + 6) * s], ink, { wob: 0 }); P.line(q([a, b]), [w0 * s, w1 * s], c("#7a3a20"), { wob: 0 }); };
  // a leaf head on the near end of a spear, pointing from a through b
  const point = (a, b, len, wid) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ax = dx / l, ay = dy / l, at = (u, v, h) => [b[0] + ax * u - ay * v, b[1] + ay * u + ax * v, h];
    P.fill(q([at(-6, -8, 1), at(len * 0.34, -wid / 2), at(len, 0, 1), at(len * 0.34, wid / 2), at(-6, 8, 1)]), { col: c("#aeb8d8"), col2: c("#f4f8ff"), grad: [x, y - s * 300, x + sx * s * 40, y], hard: 0.6, ink, inkW: W, wob: 0 });
    P.fill(q([at(0, 0, 1), at(len * 0.36, wid * 0.42), at(len, 0, 1), at(len * 0.4, 1)]), { col: c("#59627c"), wob: 0 });
    P.fill(q([at(-22, -11, 1), at(-4, -9, 1), at(-4, 9, 1), at(-22, 11, 1)]), flat(BRONZE.lit, 0.6));
  };
  if (up) { // one unbroken arm: shoulder, a pointed elbow, a tapering forearm
    P.fill(q([[sx * 44, -236], [sx * 92, -212], [E[0] - sx * 14, E[1] - 20, 1], [H[0] - sx * 14, H[1] + 4], [H[0] + sx * 14, H[1] - 2], [E[0] + sx * 26, E[1] + 14, 1], [sx * 88, E[1] - 2], [sx * 42, -188]]), { ...o, col: c(SKIN), rimW: o.rimW * 0.6 });
  } else limb(S, E, 21, 24, 13, SKIN);
  const spear = up ? [[sx * 196, -296], [sx * 104, -262]] : [[sx * 150, -226], [sx * 46, -132]];
  if (wk === 0) haft(...spear, 7, 13);
  if (wk === 2) haft([sx * 156, -338 - sw], [sx * 52, -254 - sw], 7, 13);
  if (wk === 1) haft([H[0] - sx * 6, H[1] + 30], [H[0] + sx * 7, H[1] - 30], 12, 12);
  if (!up) limb(E, H, 14, 17, 10, SKIN);
  limb([mix(E[0], H[0], 0.2), mix(E[1], H[1], 0.2)], [mix(E[0], H[0], 0.72), mix(E[1], H[1], 0.72)], 17, 19, 13, BRONZE.base);
  if (wk === 0) point(...spear, 66, 40);
  if (wk === 2) point([sx * 156, -338 - sw], [sx * 52, -254 - sw], 66, 40);
  if (wk === 1) { // the curved blade above its crossguard, the pommel below the fist
    const bx = H[0] + sx * 7, by = H[1] - 30, big = up ? 1.35 : 1, B = (pts) => q(pts.map(([u, v, h]) => [bx + sx * u * big, by + v * big, h]));
    P.fill(B([[-9, -4, 1], [-8, -46], [4, -92], [34, -128, 1], [30, -90], [16, -48], [11, -4, 1]]), { col: c("#aeb8d8"), col2: c("#f4f8ff"), grad: [bx - sx * 6 * s, by - 60 * s, bx + sx * 22 * s, by - 60 * s], hard: 0.6, ink, inkW: W, wob: 0 });
    P.fill(B([[-26, -8, 1], [28, 0, 1], [27, 10, 1], [-27, 2, 1]]), flat(BRONZE.lit));
    P.fill(q(oval(H[0] - sx * 7, H[1] + 32, 9, 9, 8)), flat(BRONZE.lit));
  }
  // the fist: a block round the haft with four knuckles and the thumb over them
  const ha = wk === 1 ? sx * 0.23 : wk === 0 ? sx * 2.3 : sx * 2.25, hc = Math.cos(ha), hs = Math.sin(ha);
  const F = (pts) => q(pts.map(([u, v, h]) => [H[0] + u * hc - v * hs, H[1] + u * hs + v * hc, h]));
  P.fill(F([[-17, -17], [0, -20], [17, -17], [19, -10, 1], [15, -6], [20, 1, 1], [15, 6], [19, 13, 1], [10, 20], [-15, 18], [-20, 0]]), flat(SKIN));
  if (near) {
    for (const v of [-7, 3]) P.line(F([[-6, v], [6, v + 1], [17, v - 2]]), [0, 3.4 * s, 1.6 * s], ink, { wob: 0 });
    P.fill(F([[-18, -16], [-4, -19], [9, -9], [6, -3], [-5, -8], [-16, -3]]), flat(SKIN, 0.55));
  }
  for (const m of [-1, 1]) { // shoulder domes with a crimson band, so they never read as bare knobs
    P.fill(q([[m * 26, -200, 1], [m * 30, -228], [m * 56, -240], [m * 80, -226], [m * 90, -194, 1], [m * 66, -204], [m * 46, -200]]), { ...o, col: c(BRONZE.base) });
    if (near) stroke([[m * 34, -212], [m * 58, -222], [m * 80, -208]], [0, 7, 0], "#a0141e");
  }
  // ---- heads
  const eyes = (v, gap) => { for (const m of [-1, 1]) { P.fill(q([[m * (gap - 7), v + 1, 1], [m * gap, v - 4], [m * (gap + 8), v - 3, 1], [m * gap, v + 4]]), { col: [2.2, 1.6, 0.5], wob: 0 }); if (fine) P.fill(q(oval(m * gap, v, 2, 3, 6)), { col: c("#3a0a04"), wob: 0 }); } };
  const maw = (v, w, h) => {
    P.fill(q([[-w, v, 1], [0, v - 3], [w, v, 1], [w * 0.6, v + h], [0, v + h * 1.2], [-w * 0.6, v + h]]), flat("#2a040c"));
    if (near) P.fill(q([[-w * 0.7, v + 1, 1], [w * 0.7, v + 1, 1], [w * 0.55, v + h * 0.3], [-w * 0.55, v + h * 0.3]]), { col: c("#fff2da"), wob: 0 });
  };
  P.fill(q([[-13, -240, 1], [13, -240, 1], [15, -222], [-15, -222]]), flat("#8a5446"));
  if (kind === 0) {
    P.fill(q([[-6, -300, 1], [-20, -338], [6, -362], [50, -352], [82, -316], [88, -272, 1], [66, -292], [70, -268, 1], [44, -300], [46, -276, 1], [18, -302]].map(([u, v, h]) => [u * -sx, v + (sw * Math.max(0, -300 - v)) / 60, h])), { ...o, col: c(CRIMSON.lit), shade: c(CRIMSON.dark), shadeW: 16 * s });
    if (near) for (const k of [0, 1, 2, 3]) stroke([[-sx * (2 + 8 * k), -310 - 4 * k], [-sx * (20 + 14 * k), -350 + 8 * k], [-sx * (50 + 10 * k), -332 + 12 * k]], [0, 4, 0], INK);
    P.fill(q([[-38, -232], [-40, -272], [-24, -300], [0, -308], [24, -300], [40, -272], [38, -232], [16, -218, 1], [8, -246], [0, -250], [-8, -246], [-16, -218, 1]]), { ...o, col: c(BRONZE.base), col2: c(BRONZE.lit), grad: [x + 8 * s, y - 270 * s, x - 20 * s, y - 310 * s], hard: 0.8, shade: c(BRONZE.dark), shadeW: 16 * s });
    P.fill(q([[-31, -274, 1], [-6, -266], [0, -268, 1], [6, -266], [31, -274, 1], [26, -256], [7, -252], [6, -226, 1], [0, -220], [-6, -226, 1], [-7, -252], [-26, -256]]), { col: c("#1a050c"), wob: 0 });
    if (near) maw(-226, 9, 9);
    eyes(-263, 15);
    if (fine) {
      for (let k = -3; k <= 3; k++) P.fill(q(oval(k * 11, -281 - 6 * Math.cos(k * 0.4), 2.6, 2.6, 6)), flat("#ffe2a0", 0.35));
      for (const m of [-1, 1]) { stroke([[m * 34, -262], [m * 33, -244], [m * 22, -228]], [0, 2.6, 0], INK); stroke([[m * 28, -266], [m * 27, -248], [m * 18, -234]], [0, 4, 0], BRONZE.lit); }
      stroke([[2, -308], [1, -292], [0, -278]], [3, 5, 1], INK);
    }
    if (near) { stroke([[-36, -280], [-10, -272], [0, -276]], [0, 8, 4], BRONZE.lit); stroke([[36, -280], [10, -272], [0, -276]], [0, 8, 4], BRONZE.lit); stroke([[-30, -288], [-18, -302], [2, -306]], [0, 6, 0], "#ffe6b0"); }
  } else if (kind === 1) {
    P.fill(q([[-30, -270, 1], [30, -270, 1], [29, -242], [14, -222], [0, -216], [-14, -222], [-29, -242]]), flat(SKIN));
    P.fill(q([[-29, -244, 1], [-14, -240], [0, -244], [14, -240], [29, -244, 1], [24, -218], [12, -206, 1], [6, -214], [0, -200, 1], [-6, -214], [-12, -206, 1], [-24, -218]]), flat("#3a0f14"));
    maw(-240, 13, 16);
    eyes(-262, 14);
    if (near) for (const m of [-1, 1]) stroke([[m * 27, -274], [m * 14, -270], [m * 4, -264]], [3, 7, 2], INK);
    P.fill(q([[-35, -268, 1], [-30, -296], [-12, -318], [0, -340, 1], [12, -318], [30, -296], [35, -268, 1], [6, -280], [4, -250, 1], [-4, -250, 1], [-6, -280]]), { ...o, col: c(BRONZE.lit), shade: c(BRONZE.base), shadeW: 18 * s });
    for (const m of [-1, 1]) P.fill(q([[m * 30, -288, 1], [m * 58, -318], [m * 66, -352, 1], [m * 48, -334], [m * 28, -310, 1]]), flat(CRIMSON.lit));
  } else {
    P.fill(q([[-28, -266, 1], [28, -266, 1], [27, -240], [0, -218], [-27, -240]]), flat(SKIN));
    P.fill(q([[-28, -250, 1], [0, -246], [28, -250, 1], [30, -218], [0, -200], [-30, -218]]), { ...flat("#6a2c2a"), shade: c("#2a0c10"), shadeW: 10 * s });
    if (near) for (let k = -2; k <= 2; k++) stroke([[k * 11, -244], [k * 12, -224], [k * 11, -208]], [0, 3.4, 0], INK);
    eyes(-258, 13);
    P.fill(q([[-58, -268, 1], [-40, -276], [-30, -298], [0, -310], [30, -298], [40, -276], [58, -268, 1], [30, -262], [0, -268], [-30, -262]]), { ...o, col: c(BRONZE.base), shade: c(BRONZE.dark), shadeW: 14 * s });
    P.fill(q([[-50, -298, 1], [-58, -330], [-34, -322], [-30, -356], [-10, -336], [0, -366, 1], [10, -336], [30, -356], [34, -322], [58, -330], [50, -298, 1], [26, -312], [0, -316], [-26, -312]]), { ...o, col: c(CRIMSON.lit), shade: c(CRIMSON.dark), shadeW: 12 * s });
    P.fill(q(oval(0, -286, 10, 10, 10)), flat("#ffc14a"));
  }
  // ---- the shield: round, tall or oval, boss and rivets
  const th = (hash(i + 23) - 0.5) * 0.4 - sx * 0.1, cs = Math.cos(th), sn = Math.sin(th);
  const [rx, ry] = [[58, 66], [46, 84], [50, 72]][kind];
  const turned = (pts) => q(pts.map(([u, v, h]) => [sh[0] + u * cs - v * sn, sh[1] + u * sn + v * cs, h]));
  const face = (k) => turned(kind === 1 ? [[-rx * k, -ry * k, 1], [0, -ry * k * 1.12], [rx * k, -ry * k, 1], [rx * k, ry * k * 0.8, 1], [0, ry * k * 1.05], [-rx * k, ry * k * 0.8, 1]] : oval(0, 0, rx * k, ry * k, 14));
  P.fill(face(1), { ...o, col: c(BRONZE.base), col2: c(BRONZE.lit), grad: [x + sh[0] * s + 10 * s, y + sh[1] * s, x + sh[0] * s - 30 * s, y + (sh[1] - 40) * s], hard: 0.8, shade: c(BRONZE.dark), shadeW: 14 * s });
  P.fill(face(0.74), { ...flat(i % 4 ? "#a0141e" : CRIMSON.dark), shade: c(CRIMSON.deep), shadeW: 22 * s });
  if (kind < 2) P.fill(turned(oval(0, 6, 25, 29, 9, Math.PI, 2 * Math.PI)), flat("#e8a13c"));
  else P.fill(turned([[0, -36, 1], [9, -9], [30, 0, 1], [9, 9], [0, 36, 1], [-9, 9], [-30, 0, 1], [-9, -9]]), flat("#e8a13c"));
  if (near) for (let k = 0; k < 10; k++) { const a = k * 0.628 + 0.3; P.fill(turned(oval(rx * 0.86 * Math.cos(a), ry * 0.86 * Math.sin(a), 4.5, 4.5, 6)), flat("#ffe2a0", 0.4)); }
  if (fine) { P.line(turned([[-rx * 0.62, -ry * 0.2], [-rx * 0.4, -ry * 0.55], [0, -ry * 0.68]]), [0, 7 * s, 0], c("#ff6a4a"), { wob: 0 }); P.line(turned([[-18, 40], [-8, 18], [-14, 4]]), [3 * s, 2 * s, 0], ink, { wob: 0 }); }
}

// the ink drawing of whatever `draw` queues, on white: dark stays ink, everything else burns out to paper
export function burned(P, draw, ink = "#4a0a12", paper = "#fff4d4", cut = 0.13, edge = ink) {
  const n = P.queue.length;
  draw();
  for (const d of P.queue.slice(n)) {
    const v = rgb(d.col ?? "#000000");
    d.col = !d.line && 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2] > cut ? paper : ink;
    d.ink = d.col === ink ? edge : ink; // so plates still read inside a solid black
    d.col2 = d.shade = d.rim = undefined;
    d.add = 0;
  }
}

// a rank too far off to count: one toothed band of helmets and spears
function rank(P, y, s, seed, col, t = 0) {
  const top = [];
  for (let x = -40, i = 0; x < 1330; i++) {
    const w = Math.max(9, (60 + 50 * hash(i + seed)) * s) * (0.6 + 1.3 * hash(i + seed + 5)), h = Math.max(6, (210 + 90 * hash(i + seed + 1)) * s) * (0.55 + 0.75 * hash(i * 3 + seed)) + 60 * s * Math.sin(t * 6 + i);
    top.push([x, y - h * 0.55, 1], [x + w * 0.25, y - h, 1], [x + w * 0.5, y - h * 0.62, 1], [x + w * 0.62, y - h * 1.7, 1], [x + w * 0.68, y - h * 0.6, 1]);
    x += w;
  }
  P.fill([...top, [1340, y + 6, 1], [-50, y + 6, 1]], { col, rim: "#ffc778", rimW: Math.max(0.6, 5 * s), rimDir: [-0.4, -0.9], wob: 0 });
}

export function banner(P, x, y, h, t, seed, haze) {
  const c = (near) => mixc(near, "#ee8038", haze), w = h * 0.34, s = Math.sin(t * 5 + seed) * h * 0.04;
  P.line([[x, y], [x, y - h]], [h * 0.036, h * 0.028], c("#2a0810"), { wob: 0 });
  P.line([[x, y], [x, y - h]], [h * 0.02, h * 0.016], c(BRONZE.base), { wob: 0 });
  const q = [[x, y - h * 0.96, 1], [x + w * 0.55, y - h * 0.93 + s], [x + w * 1.5, y - h * 0.99 - s, 1], [x + w * 0.95, y - h * 0.8 + s], [x + w * 1.35, y - h * 0.62 + s, 1], [x + w * 0.5, y - h * 0.66 - s], [x, y - h * 0.62, 1]];
  P.fill(q, { col: c(CRIMSON.base), col2: c(CRIMSON.dark), grad: [x, y - h, x + w, y - h * 0.65], hard: 0.6, ink: c(INK), inkW: Math.max(0.8, h * 0.008), rim: c("#ffb060"), rimW: h * 0.018, rimDir: [0, -1], wob: 0.3 });
  P.fill(oval(x + w * 0.5, y - h * 0.79, w * 0.22, w * 0.22, 9, Math.PI, 2 * Math.PI), { clip: q, col: c("#ffc14a"), wob: 0 });
  P.line([[x + w * 0.2, y - h * 0.79], [x + w * 0.82, y - h * 0.79]], [h * 0.012, h * 0.012], c("#ffc14a"), { clip: q, wob: 0 });
  P.fill(oval(x, y - h * 1.02, h * 0.025, h * 0.04, 6), { col: c("#ffd47a"), ink: c(INK), inkW: 1, wob: 0 });
}

// the host, from the horizon down. z: depth (1 = the nearest rank). rush: how far it has run at the lens (depth shrinks by
// exp(-rush)). flags: banners among the men
// hail: the time the front rank answers with its spears; the wave runs back into the distance
export function host(P, t, { hz = 300, floor = 430, unit = 1, run = 0, near = 1.25, mist = 0, rush = 0, flags = true, hail = 0 } = {}) {
  const T = Math.floor(t * 12 + 1e-6) / 12, cheer = (z, id) => { const a = T - hail - (z - near) * 0.055 - 0.12 * hash(id + 6); return hail && a > 0 ? Math.min(1, a * 6) * (0.75 + 0.25 * Math.sin(a * 13 + id)) : 0; };
  const k = Math.exp(-rush), rows = [];
  for (let z = near, r = 0; z * k < 28; z *= 1.27, r++) rows.push({ z: z * k, r });
  for (const { z, r } of rows.reverse()) {
    const s = unit / z, y = hz + floor / z, haze = Math.min(0.92, Math.max(mist, (z - 1.4) / 9));
    if (s < (run ? 0.13 : 0.085)) { rank(P, y - 150 * s * cheer(z, r), s, r * 31, mixc("#4a0f18", "#f79a50", haze), run ? t : 0); continue; }
    const gap = (run ? 186 : 158) * s, off = ((r % 2) * 0.5 + 0.2 * hash(r * 7)) * gap;
    for (let j = -1; j * gap < 1360; j++) {
      const id = r * 97 + j + 5, x = j * gap + off + (hash(id) - 0.5) * gap * 0.24, Y = y + (hash(id + 1) - 0.5) * 26 * s;
      if (flags && hash(id + 2) > 0.93) banner(P, x, Y, 620 * s * (1 + 0.35 * cheer(z, id)), t, id, haze);
      else if (run) runner(P, x, Y, s * (0.88 + 0.24 * hash(id + 3)), id, Math.floor(t * 12 + 1e-6) + Math.floor(hash(id + 8) * 4), { haze });
      else {
        const up = cheer(z, id), age = T - hail - (z - near) * 0.055;
        man(P, x, Y - 44 * s * up, s * (0.88 + 0.24 * hash(id + 3)), id, t, haze, up);
        if (hail && age > 0 && age < 0.3 && hash(id + 4) > 0.8) { // the sun catches the spears as they go up
          const R = 90 * s * Math.sin((Math.PI * age) / 0.3), gy = Y - 600 * s;
          if (R > 1) P.fill([[x - R, gy, 1], [x - R * 0.14, gy - R * 0.14, 1], [x, gy - R, 1], [x + R * 0.14, gy - R * 0.14, 1], [x + R, gy, 1], [x + R * 0.14, gy + R * 0.14, 1], [x, gy + R, 1], [x - R * 0.14, gy + R * 0.14, 1]], { col: [3, 2.7, 1.8], wob: 0 });
        }
      }
    }
  }
}

// a bank of dust as one mass: billows of very different sizes under one outline, each with a shadow core and a torn white
// rim. Opaque, so it hides what it covers
export function bank(P, { x0 = -80, x1 = 1360, y, r, seed, t, col = "#e07a36", shade = "#a03a28", lip = "#ffd58a", ink = "#3a0a14", inkW = 7, bottom = 780 }) {
  const lobes = [];
  for (let x = x0, i = 0; x < x1; i++) {
    const big = hash(i + seed) ** 3, R = r * (0.4 + 2.5 * big), Y = y + r * (0.9 - 1.7 * big) + r * 0.6 * (hash(i + seed + 5) - 0.5), pts = [];
    // the billow's skyline: unequal scallops between sharp valleys
    let a = Math.PI * 0.96;
    for (let j = 0; a < 6.3; j++) {
      const da = 0.35 + 0.75 * hash(i * 13 + j + seed), b = Math.min(6.34, a + da), boil = 1 + 0.05 * Math.sin(t * 9 + i + j * 2);
      const bulge = (1.1 + 0.2 * hash(i + j * 7)) * boil;
      if (j % 3 === 2) pts.push([x + R * 1.5 * Math.cos(a), Y + R * 1.25 * Math.sin(a), 1]);
      pts.push([x + R * Math.cos(a), Y + R * 0.8 * Math.sin(a), 1], [x + R * bulge * Math.cos(a + (b - a) * 0.35), Y + R * 0.8 * bulge * Math.sin(a + (b - a) * 0.35)], [x + R * bulge * Math.cos(a + (b - a) * 0.75), Y + R * 0.8 * bulge * Math.sin(a + (b - a) * 0.75)]);
      a = b;
    }
    pts.push([x + R, Y + R * 0.3, 1], [x + R * 0.8, Math.max(bottom, Y + R), 1], [x - R * 0.8, Math.max(bottom, Y + R), 1]);
    // the wind drags each crest back from the lens' axis and pulls it out into a torn tongue
    for (const p of pts) p[0] += Math.max(0, Y - p[1]) * (x < 640 ? -0.55 : 0.55);
    lobes.push({ x, Y, R, pts, i });
    x += R * (0.9 + 0.5 * hash(i + seed + 9));
  }
  for (const l of lobes) P.fill(l.pts, { col, ink, inkW, wob: 2 });
  for (const l of lobes) P.fill(l.pts.map(([X, Y, c]) => [X, Y > l.Y + l.R * 0.5 ? Y + 9 : Y, c]), { col, wob: 2 });
  P.fill([[x0 - r, y + r * 1.3, 1], [x1 + r, y + r * 1.3, 1], [x1 + r, bottom + 10, 1], [x0 - r, bottom + 10, 1]], { col, wob: 0 });
  for (const { x, Y, R, pts, i } of lobes) {
    // the torn rim: a jagged strip of light inside the upper left of the skyline
    const top = Array.from({ length: 8 }, (_, j) => { const a = 3.25 + j * 0.3; return [x + R * 1.3 * Math.cos(a), Y + R * 1.04 * Math.sin(a)]; });
    const torn = Array.from({ length: 8 }, (_, j) => { const a = 5.35 - j * 0.3, k = (j % 2 ? 1.08 : 0.9) - 0.1 * hash(i * 5 + j); return [x + R * 0.08 + R * k * Math.cos(a), Y + R * 0.1 + R * 0.8 * k * Math.sin(a), 1]; });
    if (R > r * 0.7) P.fill([...top, ...torn], { clip: pts, col: lip, a1: 0.9, wob: 2 });
    const core = Array.from({ length: 11 }, (_, j) => { const a = (j / 11) * 6.283, k = 0.55 + 0.4 * hash(i * 11 + j + seed); return [x + R * 0.3 + R * k * Math.cos(a), Y + R * 0.42 + R * 0.62 * k * Math.sin(a), j % 3 ? 0 : 1]; });
    P.fill(core, { clip: pts, col: shade, wob: 2 });
    if (R > r) P.line([[x - R * 0.55, Y + R * 0.1], [x - R * 0.2, Y - R * 0.2], [x + R * 0.16, Y - R * 0.06]], [0, Math.min(9, R * 0.07), 0], shade, { clip: pts, wob: 1 });
  }
  // scraps torn off the crest
  for (let j = 0; j < 14; j++) {
    const X = x0 + (x1 - x0) * hash(j + seed + 40) + ((t * 160) % 60), Y = y - r * (0.9 + 1.1 * hash(j + seed + 41)), k = r * (0.06 + 0.12 * hash(j + seed + 42));
    P.fill([[X - k * 2.2, Y + k * 0.5, 1], [X - k * 0.3, Y - k * 0.8], [X + k, Y - k * 0.2, 1], [X, Y + k * 0.7]], { col: j % 2 ? col : lip, wob: 0 });
  }
}
