// What comes through the doors: torn black shapes with too many horns, pale eyes in no sensible number, hooked hands.
import { hash } from "./seal-head.js";
import { pen } from "./sexton-keys.js";

const BODY = "#0d0616", DEEP = "#04020a", EDGE = "#8a5bd0", EYE = [1.5, 1.25, 1.75], CLAW = "#cdbfd2";

// a tapering limb along a spine, ragged down one side
function limb(spine, w) {
  const n = spine.length, side = (s) => spine.map(([x, y], i) => {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const h = (w / 2) * (1 - (0.72 * i) / (n - 1)) * s;
    return [x - ((b[1] - a[1]) / L) * h, y + ((b[0] - a[0]) / L) * h];
  });
  return [...side(1), ...side(-1).reverse()];
}

// a hooked hand: wrist at [x, y], fingers along ang (from straight up), s = 1 is about 200 px long, curl 0 open .. 1 clutching
export function claw(P, o = {}) {
  const { x = 640, y = 360, ang = 0, s = 1, curl = 0.4, t = 0, seed = 1, arm = 260, rim = EDGE, flip = 1, clip } = o;
  const P0 = pen(P), f = (q, op) => P0.f(q, { clip, ...op }), l = (q, w, c, op) => P0.l(q, w, c, { clip, ...op });
  const c = Math.cos(ang), n = Math.sin(ang), at = (u, v, k) => [x + (u * c * flip - v * n) * s, y + (u * n * flip + v * c) * s, k];
  const flat = { col: BODY, col2: DEEP, ink: DEEP, inkW: 3, rim, rimW: 6, rimDir: [-0.5 * flip, -0.85], tex: 0.5 };
  if (arm) f(limb([[0, arm], [-18, arm * 0.55], [6, arm * 0.22], [0, -8]].map(([u, v]) => at(u, v)).reverse(), 90 * s), flat);
  [[-58, -40, -1.05, 74], [-36, -78, -0.38, 112], [0, -92, 0.02, 130], [34, -80, 0.34, 108], [52, -40, 0.82, 84]].forEach(([bx, by, a, len], i) => {
    const tw = 0.06 * Math.sin(t * 5 + i * 1.7 + seed), k = a + tw, bend = curl * (i ? -a * 1.3 - 0.25 : 1);
    const p0 = [bx * 0.5, by * 0.5], p1 = [bx + Math.sin(k) * len * 0.4, by - Math.cos(k) * len * 0.4], p2 = [p1[0] + Math.sin(k + bend) * len * 0.42, p1[1] - Math.cos(k + bend) * len * 0.42];
    const tip = [p2[0] + Math.sin(k + bend * 2.6) * len * 0.46, p2[1] - Math.cos(k + bend * 2.6) * len * 0.46];
    f(limb([p0, p1, p2].map(([u, v]) => at(u, v)), 36 * s), flat);
    for (const p of [p1, p2]) f(limb([[p[0] - 6, p[1] + 4], [p[0], p[1] - 6], [p[0] + 4, p[1] - 14]].map(([u, v]) => at(u, v)), 26 * s), { col: BODY });
    // the nail: pale, one hook
    const d = [tip[0] - p2[0], tip[1] - p2[1]], L = Math.hypot(...d) || 1, nx = (-d[1] / L) * 7, ny = (d[0] / L) * 7, mid = [p2[0] + d[0] * 0.5 + nx * 0.7, p2[1] + d[1] * 0.5 + ny * 0.7];
    f([at(p2[0] + nx, p2[1] + ny), at(mid[0] + nx * 0.8, mid[1] + ny * 0.8), at(tip[0], tip[1], 1), at(mid[0] - nx * 0.7, mid[1] - ny * 0.7), at(p2[0] - nx, p2[1] - ny)], { col: CLAW, col2: "#4a3560", grad: [...at(tip[0], tip[1]).slice(0, 2), ...at(p2[0], p2[1]).slice(0, 2)], hard: 0.35, ink: DEEP, inkW: 2.4 });
  });
  f([at(-46, 6), at(-64, -36), at(-34, -62, 1), at(-12, -50), at(4, -70, 1), at(20, -50), at(40, -60, 1), at(58, -30), at(40, 8)], flat);
  for (let i = 0; i < 3; i++) l([at(-24 + i * 22, 2), at(-30 + i * 28, -30), at(-36 + i * 36, -52)], [0, 2.4 * s, 0], rim, { a1: 0.5 });
}

// one thing standing in a doorway: [x, y] its foot, s = 1 is about 400 px tall. reach 0..1 throws a hand out toward side `face`.
// detail 0 is for the far ones: a torn shape and its eyes, very cheap
export function thing(P, o = {}) {
  const { f, l, k } = pen(P), { x = 640, y = 600, s = 1, t = 0, seed = 1, reach = 0.5, face = 1, detail = 1, rim = EDGE, glow = 1 } = o;
  const r = (i) => hash(seed * 31 + i), breathe = Math.sin(t * 2.4 + seed * 5), lean = face * (20 + 60 * reach);
  const at = (u, v, c) => [x + (u + lean * Math.max(0, -v / 400) ** 2) * s, y + v * (1 + 0.015 * breathe) * s, c];
  const hx = lean * 0.3 + (r(1) - 0.5) * 50, hy = -300 - 50 * r(2);
  const wob = (i) => 7 * Math.sin(t * 4 + i * 1.9 + seed);
  // the torn outline: a hump of shoulders, spines along it, tatters at the floor
  const hull = [at(-130, 0, 1), at(-94 + wob(0), -50), at(-148 + wob(1), -112, 1), at(-96, -136), at(-156 - 40 * r(3), -262 - 30 * r(4), 1), at(-78, -250), at(hx - 70, hy - 4), at(hx - 118 - 40 * r(5), hy - 130 - 40 * r(6), 1), at(hx - 36, hy - 52), at(hx - 6, hy - 70 - 20 * r(7), 1), at(hx + 24, hy - 46), at(hx + 98 + 50 * r(8), hy - 120 - 60 * r(9), 1), at(hx + 62, hy - 6), at(92, -236), at(162 + 30 * r(10), -254, 1), at(108, -150), at(146 + wob(2), -98, 1), at(96, -74), at(128, 0, 1), at(70, -22), at(44 + wob(3), 8, 1), at(16, -30), at(-22 + wob(4), 4, 1), at(-58, -28)];
  const flat = { col: BODY, col2: DEEP, grad: [...at(0, -380).slice(0, 2), ...at(0, -40).slice(0, 2)], ink: DEEP, inkW: 3 * Math.min(1, s), rim, rimW: 9 * s / Math.max(0.3, k) * Math.min(1, k), rimDir: [-face * 0.8, -0.6], rimA: 0.85 };
  if (detail) {
    // far arm behind, near arm thrown out
    f(limb([at(-face * 80, -230), at(-face * 190, -190 + wob(5)), at(-face * 196, -60)], 60 * s), flat);
    claw(P, { x: at(-face * 196, -60)[0], y: at(-face * 196, -60)[1], ang: Math.PI + face * 0.5, s: 0.34 * s, curl: 0.5, t, seed, arm: 0, rim });
  }
  f(hull, flat);
  if (detail) {
    for (const [a, b, c] of [[[-110, -130], [-40, -200], [hx - 40, hy + 20]], [[118, -140], [50, -210], [hx + 44, hy + 26]], [[-70, -40], [-30, -110], [-48, -190]], [[60, -30], [40, -120], [66, -180]]]) l([at(...a), at(...b), at(...c)], [0, 5 * s, 0], rim, { a1: 0.3 });
    for (let i = 0; i < 9; i++) { const u = -90 + 180 * r(i + 20), v = -60 - 170 * r(i + 40); l([at(u, v), at(u + 5, v + 18), at(u + 2 + wob(i), v + 44)], [0, 6 * s, 0], DEEP); }
  }
  // eyes: two that are level with each other, then strays
  const eyes = [[hx - 24, hy + 4, 13, 0.34], [hx + 24, hy + 4, 13, -0.34], ...(detail ? [[hx - 46, hy - 22, 6, 0.5], [hx + 40, hy - 26, 7, -0.3], [-64 + 20 * r(11), -176, 6, 0.2]] : [])];
  eyes.forEach(([u, v, w, tilt], i) => {
    if (i > 1 && r(i + 60) < 0.3) return;
    const c = Math.cos(tilt), n = Math.sin(tilt), e = (a, b, q) => at(u + a * c - b * n, v + a * n + b * c, q), blink = Math.sin(t * 1.7 + seed * 9 + i) > 0.97 ? 0.15 : 1;
    f([e(-w, 0, 1), e(0, -w * 0.44 * blink), e(w, 0, 1), e(0, w * 0.3 * blink)], { col: EYE, a1: glow, wob: 0.3 });
    f(Array.from({ length: 8 }, (_, j) => e(w * 2 * Math.cos(j / 1.273), w * 1.3 * Math.sin(j / 1.273))), { col: [0.5, 0.18, 1], add: 1, soft: w * s * 1.3, a1: 0.4 * glow, wob: 0 });
  });
  if (!detail) return;
  // the mouth: a crooked split full of needles
  const mouth = [at(hx - 34, hy + 30, 1), at(hx - 6, hy + 40), at(hx + 36, hy + 26, 1), at(hx + 16, hy + 58 + 12 * reach), at(hx - 14, hy + 62 + 12 * reach)];
  f(mouth, { col: "#2a0c3c", col2: DEEP, grad: [...at(hx, hy + 60).slice(0, 2), ...at(hx, hy + 30).slice(0, 2)] });
  for (let i = 0; i < 6; i++) { const u = hx - 27 + i * 11; f([at(u - 4, hy + 33, 1), at(u + 4, hy + 33, 1), at(u + 1, hy + 45 + 7 * r(i), 1)], { col: CLAW, clip: mouth, wob: 0.3 }); }
  const sh = [face * 80, -232], el = [face * (150 + 60 * reach), -150 - 130 * reach], wr = [face * (150 + 190 * reach), -80 - 150 * reach];
  f(limb([at(...sh), at(...el), at(...wr)], 66 * s), flat);
  claw(P, { x: at(...wr)[0], y: at(...wr)[1], ang: face * (2.3 - 1.1 * reach), s: 0.55 * s, curl: 0.55 - 0.35 * reach, t, seed: seed + 3, arm: 0, rim, flip: face });
}

const LIT = "#33195e";
function eye(f, at, u, v, w, tilt, s, glow) {
  const c = Math.cos(tilt), n = Math.sin(tilt), e = (a, b, q) => at(u + a * c - b * n, v + a * n + b * c, q);
  f([e(-w, 0, 1), e(0, -w * 0.44), e(w, 0, 1), e(0, w * 0.3)], { col: EYE, a1: glow, wob: 0.3 });
  f(Array.from({ length: 8 }, (_, j) => e(w * 2 * Math.cos(j / 1.273), w * 1.3 * Math.sin(j / 1.273))), { col: [0.5, 0.18, 1], add: 1, soft: w * s * 1.3, a1: 0.4 * glow, wob: 0 });
}

// the other things. kind 1 crawls, 2 is tall and horned, 3 is all arms, 4 clings to the wall. s = 1 is about 400 px; g 0..1 is the
// lunge, which moves the limbs and not only the body
export function beast(P, o = {}) {
  const { f, l, k } = pen(P), { kind = 1, x = 640, y = 600, s = 1, t = 0, seed = 1, g = 0, face = 1, detail = 1, rim = EDGE, glow = 1 } = o;
  const at = (u, v, c) => [x + u * face * s, y + v * s, c], P2 = (u, v) => at(u, v).slice(0, 2);
  const flat = { col: BODY, col2: DEEP, grad: [...P2(0, -380), ...P2(0, -40)], ink: DEEP, inkW: 3 * Math.min(1, s), rim, rimW: (9 * s) / Math.max(0.3, k) * Math.min(1, k), rimDir: [face * 0.8, -0.6], rimA: 0.85 };
  const arm = (pts, w) => f(limb(pts.map(([u, v]) => at(u, v)), w * s), flat);
  const hand = (u, v, ang, size) => { if (detail) claw(P, { x: at(u, v)[0], y: at(u, v)[1], ang: face * ang, s: size * s, curl: 0.6 - 0.5 * g, t, seed: seed + Math.round(u), arm: 0, rim, flip: face }); };
  const plane = (pts, clip) => f(pts.map(([u, v]) => at(u, v)), { col: LIT, a1: 0.85, clip, wob: 2 });
  const teeth = (u0, v, n, step, len) => { for (let i = 0; i < n; i++) { const u = u0 + i * step; f([at(u - 6, v, 1), at(u + 6, v, 1), at(u + 1, v + len * (0.6 + 0.6 * hash(seed + i)), 1)], { col: CLAW, wob: 0.3 }); } };
  if (kind === 1) {
    arm([[-110, -90], [-190, -170], [-150, 0]], 62);
    arm([[60, -90], [120 - 60 * g, -180], [140 + 130 * (1 - g), -6]], 54);
    const hull = [[-180, 0], [-210, -70], [-170, -160], [-130, -128], [-96, -232], [-55, -146], [-14, -244], [22, -148], [76, -212], [104, -132], [170, -150], [200, -112], [150, -62], [80, -34], [-30, -46], [-100, -8]].map(([u, v], i) => at(u, v, [2, 4, 6, 8].includes(i) ? 1 : 0));
    f(hull, flat);
    if (detail) plane([[-160, -110], [-60, -150], [60, -140], [160, -132], [90, -90], [-40, -108], [-130, -70]], hull);
    const hu = 190 + 60 * g, hv = -92 + 24 * g;
    const skull = [[-62, -30], [-20, -58], [40, -44], [88, -6], [70, 8], [20, 2], [50, 40 + 16 * g], [-10, 36], [-52, 12]].map(([u, v]) => at(hu + u, hv + v));
    f(skull, flat);
    f([[0, 2], [70, 6], [50, 38 + 14 * g], [-4, 26]].map(([u, v]) => at(hu + u, hv + v)), { col: "#3a0f55" });
    if (detail) teeth(hu + 8, hv + 2, 5, 13, 20);
    eye(f, at, hu - 16, hv - 24, 14, 0.35, s, glow); eye(f, at, hu + 24, hv - 24, 14, -0.1, s, glow);
    arm([[90, -100], [200 + 40 * g, -200 + 80 * g], [240 + 150 * g, -16]], 68);
    hand(240 + 150 * g, -16, 1.9, 0.52);
  } else if (kind === 2) {
    arm([[-30, -300], [-105, -200 - 40 * g], [-120, -20]], 36);
    for (const m of [-1, 1]) {
      arm([[m * 20, -418], [m * 100, -470], [m * 118, -540], [m * 84, -596]], 30);
      arm([[m * 100, -470], [m * 156, -486], [m * 180, -532]], 18);
      arm([[m * 116, -532], [m * 160, -580]], 13);
    }
    const hull = [[-70, 0], [-34, -170], [-92, -318], [-38, -340], [-40, -410], [0, -446], [42, -410], [40, -340], [92, -316], [36, -180], [72, 0], [24, -50], [6, -110], [-20, -40]].map(([u, v], i) => at(u, v, i === 2 || i === 8 || i === 0 || i === 10 ? 1 : 0));
    f(hull, flat);
    if (detail) { plane([[20, -340], [92, -316], [36, -180], [66, -20], [30, -60], [8, -200]], hull); for (let i = 0; i < 4; i++) l([at(-34, -300 + i * 34), at(0, -286 + i * 34), at(34, -300 + i * 34)], [0, 5 * s, 0], rim, { a1: 0.4 }); }
    eye(f, at, -16, -396, 11, 1.1, s, glow); eye(f, at, 18, -396, 11, -1.1, s, glow);
    f([at(-6, -376), at(6, -376), at(2, -348 + 8 * g), at(-4, -348 + 8 * g)], { col: EYE, a1: 0.85 * glow });
    const wu = 140 + 170 * g, wv = -180 - 90 * g;
    arm([[40, -312], [130 + 40 * g, -380 + 130 * g], [wu, wv]], 42);
    hand(wu, wv, 1.45, 0.62);
  } else if (kind === 3) {
    const cu = 20 * g, cv = -200 - 14 * g;
    [-2.9, -2.2, -1.35, -0.55, 0.1, 0.7].forEach((a0, i) => {
      const a = a0 + 0.42 * Math.sin(i * 2.4 + g * 3.4), r = 215 + 80 * g * (i > 2 ? 1 : -0.3), bend = (i % 2 ? 1 : -1) * 70;
      const el = [cu + Math.cos(a) * r * 0.62 - Math.sin(a) * bend, cv + Math.sin(a) * r * 0.62 + Math.cos(a) * bend], wr = [cu + Math.cos(a) * r, Math.min(-6, cv + Math.sin(a) * r)];
      arm([[cu + Math.cos(a) * 70, cv + Math.sin(a) * 70], el, wr], 52);
      hand(wr[0], wr[1], a + 1.57, 0.3);
    });
    const hull = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 6.283, r = i % 2 ? 128 : 154 + 30 * hash(seed + i); return at(cu + Math.cos(a) * r, cv + Math.sin(a) * r * 0.95, i % 2 ? 0 : 1); });
    f(hull, flat);
    if (detail) plane([[cu - 20, cv - 140], [cu + 120, cv - 80], [cu + 130, cv + 40], [cu + 60, cv - 40]], hull);
    [[-44, -56, 17, 0.3], [40, -62, 22, -0.2], [-4, -100, 9, 0], [82, -20, 10, -0.6], [-88, -12, 11, 0.5], [4, -30, 8, 0.1]].forEach(([u, v, w, tl]) => eye(f, at, cu + u, cv + v, w, tl, s, glow));
    const mouth = [[-70, 26], [-20, 12], [30, 18], [72, 22], [46, 72 + 20 * g], [0, 90 + 24 * g], [-44, 70 + 18 * g]].map(([u, v]) => at(cu + u, cv + v));
    f(mouth, { col: "#3a0f55", col2: DEEP, grad: [...P2(cu, cv + 90), ...P2(cu, cv + 20)] });
    if (detail) teeth(cu - 56, cv + 20, 8, 17, 24);
  } else {
    const cu = 0, cv = -260 + 20 * g;
    for (const [a, b, c, ph] of [[[-50, -60], [-160, -90], [-175, -200], 1], [[50, -50], [150, -130], [220, -80], -1], [[-46, 40], [-150, 40], [-180, 150], -1], [[50, 40], [140, 90], [130, 210], 1]]) {
      const d = 46 * ph * (g - 0.5);
      arm([[cu + a[0], cv + a[1]], [cu + b[0], cv + b[1] + d], [cu + c[0], cv + c[1] + d * 1.6]], 46);
      hand(cu + c[0], cv + c[1] + d * 1.6, Math.atan2(c[0] - b[0], b[1] - c[1]), 0.3);
    }
    const hull = [[-44, -130], [-8, -110], [20, -150], [42, -96], [86, -80], [64, -20], [96, 16], [56, 50], [30, 100], [-24, 96], [-60, 50], [-92, 30], [-62, -16], [-80, -70]].map(([u, v], i) => at(cu + u, cv + v, [0, 2, 4, 6].includes(i) ? 1 : 0));
    f(hull, flat);
    if (detail) plane([[cu + 20, cv - 110], [cu + 86, cv - 80], [cu + 64, cv - 20], [cu + 96, cv + 16], [cu + 40, cv + 40], [cu + 30, cv - 30]], hull);
    const hu = cu + 16, hv = cv + 112 + 26 * g;
    const skull = [[-44, -30], [0, -40], [44, -30], [52, 6], [26, 46], [0, 34], [-26, 46], [-52, 6]].map(([u, v], i) => at(hu + u, hv + v, i === 4 || i === 6 ? 1 : 0));
    f(skull, flat);
    eye(f, at, hu - 20, hv + 6, 14, -0.4, s, glow); eye(f, at, hu + 20, hv + 6, 14, 0.4, s, glow);
    if (detail) teeth(hu - 22, hv - 30, 4, 15, 18);
  }
}
