// HOARD's aura (pr-polychrom-79 only): the same pup and the same clothes, stood and lit as a king who is not impressed. Eyes half shut
// and lit in the shade of the turban, a closed mouth lifted on one side, chin up, one finger. Poses copied from hoard.js and changed.
import { act } from "../fx.js";
import { mix, rgb } from "../painter.js";
import { both, hash } from "./seal-head.js";
import { ell, GEM, GOLD, INK, key, limb, sharp, xf } from "./hoard-keys.js";
import { armRest, collar, CREAM, ROBE, robeBack, sash, tail, torso } from "./hoard-body.js";
import { SKIN } from "./hoard-hands.js";
import { FIGURE, place, turban } from "./hoard.js";

export { FIGURE, place };
const RIM = "#ffcf66";
const FUR = { base: "#dcdee7", shade: "#a8adc1", lit: "#f8f9fc", deep: "#787d93" };
const SKULL = both([[640, 84], [712, 94], [770, 128], [808, 182], [826, 242], [852, 300], [860, 352], [832, 396], [774, 422], [708, 434], [640, 436]]);
const sway = (t, wind, i, a) => a * wind * (Math.sin(t * 4.2 + i * 1.7) + 0.4 * Math.sin(t * 9 + i));

// ---- the head -----------------------------------------------------------------------------------------------------------------------
function turbanTail(P, { t = 0, wind = 1, rim = RIM }) {
  const w = (i, a) => sway(t, wind, i, a);
  for (const [i, spine] of [[[780, 120, 54], [890, 150 + w(1, 8), 66], [944, 226 + w(2, 14), 46], [1056, 236 + w(3, 22), 30], [1140, 282 + w(4, 30), 2]], [[790, 150, 40], [852, 222 + w(5, 8), 44], [884, 298 + w(6, 12), 30], [972, 340 + w(7, 22), 2]]].entries()) {
    const q = limb(spine);
    P.fill(q, { z: -24, col: i ? ROBE.dark : ROBE.base, col2: ROBE.dark, grad: [780, 130, 1000, 320], ink: INK, inkW: 3, shade: ROBE.deep, shadeW: 18, rim, rimW: 6, rimDir: [0.7, -0.7] });
    P.line(spine.map(([x, y]) => [x, y]), [0, 5, 3, 2, 0], ROBE.deep, { z: -24, clip: q });
    P.line(spine.map(([x, y, wd]) => [x, y + wd * 0.3]), [4, 6, 5, 4, 1], GOLD.base, { z: -24, clip: q });
  }
}
function hoops(P, { t = 0, wind = 1, glow = 1, turned }) {
  for (const [i, x] of (turned ? [478] : [462, 818]).entries()) {
    const s = sway(t, wind, i + 4, 2), y = 300, r = ell(x + s, y, 22, 26, 0, 22);
    r.push(r[0], r[1]);
    P.line(r, [12, 12], INK, { z: 6 }); P.line(r, [7, 7], GOLD.base, { z: 6 }); P.line(r.slice(10, 17), [0, 3, 0], GOLD.hi, { z: 6 });
    key(P, { x: x + s * 1.5, y: y + 38, len: 56, ang: s * 0.03, kind: 1, glow: 0.3 * glow });
  }
}
function fur(P, rim, turned, pitch) {
  P.fill(SKULL, { col: FUR.base, col2: FUR.shade, grad: [590, 270, 690, 400], hard: 0.82, jag: 14, ink: INK, inkW: 5, inkV: 0.9, tex: 0.22, rim, rimW: 11, rimDir: [0.85, -0.52] });
  const on = { clip: SKULL };
  P.fill([[880, 250], [826, 324], [790, 376], [710, 410], [640, 420], [640, 460], [880, 460]], { ...on, col: FUR.shade, soft: 1.5 });
  // hard planes under the cheek bones and, chin up, under the jaw
  for (const m of [1, -1]) P.fill([[640 + m * 226, 246], [640 + m * 150, 366], [640 + m * 96, 402], [640 + m * 130, 436], [640 + m * 240, 420]], { ...on, col: FUR.shade, a1: m > 0 || turned ? 0.55 : 0.85 });
  if (pitch > 0) P.fill([[486, 396], [556, 374], [640, 398 - 10 * pitch], [724, 374], [794, 396], [760, 460], [520, 460]], { ...on, col: FUR.shade, a1: 0.8 * pitch });
  for (let i = 0; i < 46; i++) {
    const a = hash(i + 3), b = hash(i + 71), x = 470 + 340 * a, y = 260 + 140 * b;
    if (Math.abs(x - 640) < 150 && y < 372) continue;
    P.line([[x, y], [x + (x - 640) * 0.03, y + 8], [x + (x - 640) * 0.07, y + 14]], [0, 2.2, 0], i % 3 ? FUR.lit : FUR.deep, { ...on, a1: 0.7 });
  }
}
// nose and mouth: closed, one corner lifted. smirk 0..1
function muzzle(Q, smirk) {
  Q.with((x, y) => [640 + (x - 640) * 1.14, 322 + (y - 312) * 1.14, 1.14], () => {
    const pad = both([[640, 296], [670, 284], [704, 292], [722, 318], [712, 348], [684, 362], [654, 356], [640, 348]]);
    Q.fill(pad, { z: 26, col: CREAM.base, col2: CREAM.dark, grad: [640, 318, 640, 366], hard: 0.75, ink: INK, inkW: 2.6, tex: 0.25 });
    const k = smirk;
    if (k > 0.5) Q.fill(sharp([[660, 339], [671, 337 - 2 * k], [666, 352]]), { z: 27, col: "#f2eddf", ink: INK, inkW: 1.6, wob: 0 });
    Q.line([[612, 339 + 2 * k], [632, 339], [652, 340 - k], [672, 337 - 5 * k], [690, 332 - 17 * k]], [1, 4.4, 5, 5, 0], INK, { z: 27 });
    Q.line([[686, 326 - 14 * k], [692, 332 - 17 * k], [694, 341 - 18 * k]], [0, 3.4 * k, 0], INK, { z: 27 });
    Q.line([[640, 312], [640, 320], [640, 326]], [3.4, 2.6, 0], INK, { z: 30 });
    const nose = both([[640, 283], [658, 284], [667, 293], [658, 305], [640, 314]]);
    Q.fill(nose, { z: 40, col: "#2b2833", col2: "#50505e", grad: [640, 300, 640, 287], hard: 0.7, ink: INK, inkW: 3 });
    Q.line([[627, 291], [636, 287], [650, 289]], [0, 3.4, 0], "#c4c8d8", { z: 40 });
    for (const m of [1, -1]) {
      for (const [u, v] of [[36, 316], [50, 322], [40, 332], [58, 336], [66, 320]]) Q.fill(ell(640 + m * u, v, 2.4, 2.2), { z: 30, col: "#4a3e36", wob: 0 });
      for (let i = 0; i < 3; i++) Q.line([[640 + m * 62, 320 + i * 11], [640 + m * 136, 316 + i * 16], [640 + m * (218 - i * 6), 330 + i * 28]], [2.8, 1.8, 0], i === 1 ? "#e8ecf4" : INK, { z: 34, a1: 0.7 });
    }
  });
}
export const EYE_AT = [76, 236];
// one eye. lid 0..1 how far the upper lid hangs (1 shut); the iris is its own light
function eye(P, m, { lid = 0.5, glow = 1, look = [0, 0] }) {
  const cx = 640 + m * EYE_AT[0], cy = EYE_AT[1], gap = Math.max(0, 1 - lid), z = { z: 14, lit: true };
  const out = [cx + m * 55, cy - 20 - 10 * gap], inn = [cx - m * 46, cy + 8 - 6 * gap];
  const top = [[out[0], out[1], 1], [cx + m * 22, cy - 20 - 14 * gap], [cx - m * 14, cy - 8 - 18 * gap], [inn[0], inn[1], 1]];
  const low = [[cx - m * 26, cy + 14 + 22 * gap], [cx + m * 4, cy + 10 + 34 * gap], [cx + m * 36, cy + 34 * gap - 4]];
  const shape = [...top, ...low];
  if (gap > 0.06) {
    P.fill(ell(cx, cy + 8, 58, 32), { z: 14, lit: true, col: [0.015 * glow, 0.12 * glow, 0.06 * glow], add: 1, soft: 24, wob: 0 });
    P.fill(shape, { ...z, col: "#8aa898", col2: "#2c4a3e", grad: [cx, cy + 22, cx, cy - 14], hard: 0.6, ink: INK, inkW: 3.4 });
    const x = cx - m * 6 + look[0], y = cy + 4 + look[1], r = 29, c = { z: 14, lit: true, clip: shape, wob: 0 };
    P.fill(ell(x, y, r, r, 0, 30), { ...c, col: [0.02, 0.3, 0.14], col2: [0.3 * glow, 1.5 * glow, 0.62 * glow], grad: [x, y - 14, x, y + 18], hard: 0.4, ink: "#01150c", inkW: 3.4 });
    P.fill(ell(x, y + r * 0.55, r * 0.6, r * 0.32), { ...c, col: [0.9 * glow, 2.2 * glow, 1.0 * glow], soft: 4 });
    // the keyhole pupil, a slit
    P.fill(sharp([[x - 2.6, y], [x + 2.6, y], [x + 6.5, y + 19], [x - 6.5, y + 19]]), { ...c, col: "#010a05" });
    P.fill(ell(x, y - 3, 6.6, 10), { ...c, col: "#010a05" });
    P.fill(ell(x - m * 11, y + 1, 4.4, 4.4), { ...c, col: [2.4, 2.6, 2.3] });
  }
  // kohl: a heavy straight lid and its wing to the temple; the lower line raised under it; the crease above
  const line = gap > 0.06 ? top : [[out[0], cy - 12, 1], [cx + m * 14, cy + 1], [cx - m * 16, cy + 9], [inn[0], cy + 15, 1]];
  P.line(line.map(([x, y]) => [x, y]), [8, 13, 13, 6], INK, { z: 15 });
  const [ex, ey] = line[0];
  P.fill([[ex - m * 16, ey - 4, 1], [ex + m * 16, ey - 7], [ex + m * 34, ey - 17, 1], [ex + m * 16, ey + 7], [ex - m * 10, ey + 10]], { z: 15, col: INK });
  if (gap > 0.06) P.line([[cx - m * 30, cy + 16 + 22 * gap], [cx + m * 4, cy + 14 + 34 * gap], [cx + m * 40, cy + 34 * gap - 3]], [0, 4, 3], INK, { z: 15 });
  P.line([[cx + m * 42, cy - 36], [cx + m * 4, cy - 33], [cx - m * 30, cy - 17]], [0, 3.4, 0], "#0c1c1c", { z: 14 });
}
// the brow: low, straight, falling to the nose
function brow(P, m, knit) {
  const cx = 640 + m * EYE_AT[0];
  P.line([[cx + m * 62, 188 - 4 * knit], [cx + m * 20, 188], [cx - m * 22, 198 + 8 * knit], [cx - m * 44, 213 + 9 * knit]], [2, 14, 12, 3], INK, { z: 16 });
}
const slide = (d, far) => (x, y) => [640 + d + (x - 640) * (x > 640 ? far : 0.92), y];
// pitch: chin up, so that he looks at us down his nose. turned: three quarters to the screen's right
export function head(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM, glow = 1, roll = 0, dx = 0, dy = 0, turned = 0, pitch = 1, lid = 0.48, smirk = 0.6, look, knit = 0 } = o;
  const slow = { t: t * 0.45, wind: wind * 1.3, rim, glow, turned };
  const c = Math.cos(roll), s = Math.sin(roll), round = (d, far, draw) => (turned ? P.with(slide(d, far), draw) : draw());
  P.with((x, y) => [640 + (x - 640) * c - (y - 380) * s + dx, 380 + (x - 640) * s + (y - 380) * c + dy], () => {
    if (turned) P.with((u, v) => [1320 - u, v], () => turbanTail(P, slow));
    else turbanTail(P, slow);
    P.with((x, y) => [x, y > 360 ? y + (y - 360) * 0.12 * pitch : y], () => fur(P, rim, turned, pitch));
    round(164, 0.82, () => P.with((x, y) => [x, y - 22 * pitch], () => muzzle(P, smirk)));
    // the upper face in one hard shadow, deepest under the turban, its edge falling aslant under the eyes, three pen strokes below it
    P.fill([[420, 70], [860, 70], [866, 196, 1], [800, 234, 1], [726, 262], [664, 258, 1], [642, 298, 1], [612, 274, 1], [540, 292], [474, 302, 1], [414, 244, 1]], { z: 8, clip: SKULL, col: "#1c1830", col2: "#57466e", grad: [640, 150, 640, 296], hard: 0.4, a1: 0.93 });
    for (const [x, y, n] of [[492, 296, 3], [766, 248, 3]]) for (let i = 0; i < n; i++) P.line([[x + 17 * i, y - 4 - i], [x + 17 * i - 8, y + 24 - 3 * i]], [3.4, 0], "#2a2244", { z: 9, clip: SKULL, wob: 0 });
    round(96, 0.62, () => P.with((x, y) => [x, y - 6 * pitch], () => { for (const m of [-1, 1]) { eye(P, m, { lid, glow, look }); brow(P, m, knit); } }));
    hoops(P, slow);
    P.with((u, v) => [u + 22 * turned, 190 + (v - 190) * (1 - 0.1 * pitch) + 9 * pitch], () => turban(P, { ...slow, glow: 0.8 }));
  });
}
function chin(P, { roll = 0, dx = 0, dy = 0, pitch = 1 }) {
  const c = Math.cos(roll), s = Math.sin(roll), lip = [[512, 386], [540, 420], [584, 446], [640, 456], [696, 446], [740, 420], [768, 386]].map(([x, y]) => [x, y + (y - 360) * 0.12 * pitch]);
  P.with((x, y) => [640 + (x - 640) * c - (y - 380) * s + dx, 380 + (x - 640) * s + (y - 380) * c + dy], () => {
    P.fill([[512, 386, 1], ...lip.slice(1, -1), [768, lip[6][1], 1], [640, 392]], { col: FUR.shade, tex: 0.22 });
    P.line(lip, [2, 5, 5, 5, 5, 5, 2], INK);
  });
}

// ---- arms ---------------------------------------------------------------------------------------------------------------------------
function sleeve(P, spine, rim) {
  const q = limb(spine), [a, b, c] = spine;
  P.fill(q, { col: ROBE.base, col2: ROBE.dark, grad: [a[0], a[1], c[0], c[1] + 120], ink: INK, inkW: 4.4, inkV: 0.7, tex: 0.3, shade: ROBE.deep, shadeW: 26, rim, rimW: 9, rimDir: [0.85, -0.52] });
  P.fill(q, { col: ROBE.base, a1: 0, rim: ROBE.hi, rimW: 8, rimDir: [-0.95, -0.3] });
  P.line([[a[0], a[1] + 26], [b[0] + 14, b[1] - 10], [c[0] + 24, c[1] + 40]], [0, 9, 0], ROBE.deep, { clip: q });
  const dx = c[0] - b[0], dy = c[1] - b[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, w = c[2] * 0.62, at = (u, v) => [c[0] + ux * u - uy * v, c[1] + uy * u + ux * v];
  P.fill(sharp([at(-20, -w), at(18, -w * 1.1), at(18, w * 1.1), at(-20, w)]), { col: GOLD.base, col2: GOLD.deep, grad: [...at(0, -w * 0.5), ...at(6, w * 0.8)], hard: 0.8, ink: INK, inkW: 3.4, rim: GOLD.lit, rimW: 4, rimDir: [-0.8, -0.6] });
  P.line([at(0, -w), at(5, 0), at(0, w)], [8, 9, 8], GEM.base);
}
// the one finger: a shut flipper and a single long digit, ringed; wrist at the origin, the digit up
const FIST = [[-36, 18], [-56, -18], [-62, -60], [-48, -92], [-20, -100], [10, -106], [36, -98], [60, -80], [68, -46], [58, -12], [36, 18]];
function finger(P, { x, y, s = 1.15, ang = 0, flat = 1, rim = RIM }) {
  const skin = { col: SKIN.lit, col2: SKIN.base, hard: 0.85, ink: INK, inkW: 4, inkV: 0.7, tex: 0.2, rim, rimW: 6, rimDir: [-0.9, -0.4] };
  P.with(xf(x, y, s, ang), () => P.with((u, v) => [u * flat, v], () => {
    P.fill(limb([[-26, -74, 50], [-34, -128, 38], [-34, -176, 31], [-30, -214, 22]]), { ...skin, grad: [-60, -200, 0, -80], shade: SKIN.dark, shadeW: 12 });
    P.line([[-46, -138], [-32, -131], [-18, -140]], [10, 11, 10], INK); P.line([[-46, -138], [-32, -131], [-18, -140]], [6, 7, 6], GOLD.base);
    P.line([[-46, -184], [-36, -180], [-25, -186]], [0, 3, 0], SKIN.deep);
    P.fill(FIST, { ...skin, grad: [-50, -90, 40, 10], shade: SKIN.dark, shadeW: 22 });
    for (const [u, v] of [[-8, -100], [22, -102], [46, -90]]) P.line([[u - 4, v], [u - 4, v + 26], [u + 8, v + 40]], [5, 3.6, 0], INK);
    const thumb = limb([[50, -14, 40], [28, -44, 36], [-4, -58, 28], [-28, -58, 18]]);
    P.fill(thumb, { ...skin, grad: [40, -60, 20, -10] });
    P.fill(ell(24, -46, 9, 10), { col: GEM.base, col2: GEM.dark, grad: [24, -55, 24, -36], ink: INK, inkW: 2 });
    P.fill(ell(21, -50, 3, 3.6), { col: [1.3, 2.2, 1.7], wob: 0 });
  }));
}
// the raised wrist in head coordinates, and where the tip of the finger is: o.hand [x, y, ang, flat]
export const HAND = [306, 452, -0.14, 1];
export function tip(hand = HAND) {
  const [x, y, ang] = hand;
  return xf(x, y, 1.15, ang)(-30, -222).slice(0, 2);
}
function armFinger(P, { hand = HAND, rim = RIM }) {
  const [x, y, ang, flat] = hand;
  sleeve(P, [[532, 500, 124], [Math.min(412, x + 74), Math.max(560, y + 150), 108], [x, y + 10, 76]], rim);
  finger(P, { x, y, ang, flat, rim });
}
// the throne: elbow down on nothing, chin on the back of the shut flipper, its knuckles to us
function armThrone(P, { rim = RIM }) {
  sleeve(P, [[532, 490, 118], [352, 650, 112], [392, 622, 98]], rim);
  sleeve(P, [[356, 662, 96], [404, 628, 88], [444, 556, 74]], rim);
  const skin = { col: SKIN.lit, col2: SKIN.base, hard: 0.85, ink: INK, inkW: 5, inkV: 0.7, tex: 0.2, rim, rimW: 7, rimDir: [-0.9, -0.4] };
  P.with(xf(452, 530, 1.22, 0.34), () => {
    P.fill([[-50, 22], [-64, -18], [-58, -66], [56, -70], [66, -18], [40, 22]], { ...skin, col: SKIN.base, col2: SKIN.dark, grad: [0, -60, 0, 24] });
    // knuckles to us: three digits curled over side by side, the middle one highest, a ring on each
    for (const [u, top] of [[-40, -94], [38, -98], [-1, -112]]) {
      const q = limb([[u, -30, 36], [u - 3, -68, 44], [u - 1, top, 36]]);
      P.fill(q, { ...skin, grad: [u - 20, top, u + 16, -30], shade: SKIN.dark, shadeW: 11 });
      for (const [w, col] of [[13, INK], [7, GOLD.base]]) P.line([[u - 20, -62], [u - 2, -55], [u + 17, -63]], [w, w + 1, w], col, { clip: q });
      P.fill(ell(u - 2, -56, 6, 6.5), { col: GEM.base, col2: GEM.dark, grad: [u - 2, -63, u - 2, -49], ink: INK, inkW: 1.8 });
    }
    P.fill(limb([[60, -2, 40], [40, -28, 34], [10, -32, 26], [-22, -26, 18]]), { ...skin, grad: [50, -50, 20, 0], shade: SKIN.dark, shadeW: 9 });
  });
}
// the screen's left flipper lying shut over the other side of the lap
function armLap(P, { rim = RIM }) {
  sleeve(P, [[532, 500, 120], [414, 588, 108], [452, 646, 76]], rim);
  finger(P, { x: 464, y: 652, s: 0.8, ang: 2.5, rim });
}

// ---- the whole keeper ---------------------------------------------------------------------------------------------------------------
// arm: "lap" | "finger" | "throne" (cheek on the back of the flipper) | "none"
function body(P, o) {
  const q = { rim: RIM, t: 0, wind: 1, arm: "lap", ...o };
  const slow = { ...q, t: q.t * 0.45, wind: q.wind * 1.3 }, throne = q.arm === "throne";
  robeBack(P, slow);
  tail(P, { ...slow, kick: 0 });
  torso(P, { ...slow, glow: 0.5 });
  sash(P, { ...slow, glow: 0.5 });
  head(P, q);
  if (!throne) {
    collar(P, q);
    if (!q.turned) chin(P, q);
  }
  armRest(P, { ...q, hand2: undefined });
  if (throne) {
    collar(P, q);
    armThrone(P, q);
  } else if (q.arm === "finger") armFinger(P, q);
  else if (q.arm === "lap") armLap(P, q);
}
const acting = (P, o, foot, draw) => (o.act ? P.with(act(o.t ?? 0, { x: 640, foot, top: -40, ...o.act }), draw) : draw());
export const bust = (P, o = {}) => acting(P, o, 940, () => body(P, o));
function scaled(P, k) {
  const w = Math.min(1.3, k ** 0.75);
  return {
    fill: (p, o = {}) => P.fill(p, { ...o, step: Math.max(o.step ?? 4, 2.2 / k), inkW: (o.inkW ?? 0) * w, rimW: (o.rimW ?? 4) * Math.max(w, k), shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * w }),
    line: (p, wd, col, o = {}) => P.line(p, wd, col, { ...o, step: Math.max(o.step ?? 4, 2.2 / k), soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * w }),
    with: (fn, draw) => P.with(fn, draw),
  };
}
// no bob: he does not move
export function figure(P, o = {}) {
  const k = (o.h ?? 660) / FIGURE.h;
  P.with(place(o), () => acting(P, o, 800, () => body(scaled(P, k), o)));
}
// a point of the head's drawing on the sheet, for figure(o)
export function onHead(o, x, y) {
  const c = Math.cos(o.roll ?? 0), s = Math.sin(o.roll ?? 0);
  return place(o)(640 + (x - 640) * c - (y - 380) * s + (o.dx ?? 0), 380 + (x - 640) * s + (y - 380) * c + (o.dy ?? 0));
}

// ---- from behind: the back of the turban, its tails, the robe falling to the frame's foot and the ring of every key -------------------
const CAPE = [[566, 392, 1], [486, 436], [420, 520], [384, 660], [330, 800], [262, 960, 1], [430, 924, 1], [500, 1000], [640, 960, 1], [780, 1000], [860, 920, 1], [1030, 944, 1], [944, 800], [896, 650], [858, 516], [794, 436], [714, 392, 1]];
export function back(P, { t = 0, wind = 1, rim = RIM, turn = 0 } = {}) {
  const w = (i, a) => sway(t * 0.45, wind * 1.3, i, a);
  P.fill(CAPE, { col: ROBE.dark, col2: ROBE.deep, grad: [500, 500, 760, 900], hard: 0.6, ink: INK, inkW: 5, tex: 0.3, shade: ROBE.deep, shadeW: 30, rim, rimW: 14, rimDir: [0.95, -0.3] });
  P.fill(CAPE, { col: ROBE.base, a1: 0, rim, rimW: 7, rimDir: [-0.95, -0.3] });
  for (const [a, b, c] of [[[566, 450], [500, 640], [420, 900]], [[640, 500], [620, 700], [590, 950]], [[724, 450], [792, 660], [890, 900]]]) P.line([a, b, [c[0] + w(3, 8), c[1]]], [0, 9, 0], "#010a06", { clip: CAPE });
  // the great key of his order, stitched across the shoulders
  const ringMark = ell(640, 560, 44, 44, 0, 30);
  P.line([...ringMark, ringMark[0]], [11, 11], GOLD.base); P.line([[640, 604], [640, 736]], [12, 12], GOLD.base); P.line([[642, 696], [682, 696]], [12, 12], GOLD.base); P.line([[642, 730], [672, 730]], [12, 12], GOLD.base);
  P.fill(ell(640, 560, 17, 20), { col: GEM.base, col2: GEM.dark, grad: [640, 542, 640, 580], ink: INK, inkW: 3 });
  P.line([[266, 956], [430, 920], [500, 992], [640, 954], [780, 992], [860, 916], [1026, 940]], [12, 14, 14, 14, 14, 14, 12], GOLD.base, { clip: CAPE });
  const sashBack = [[398, 646], [520, 690], [640, 700], [760, 690], [884, 640], [892, 694], [764, 742], [640, 752], [516, 742], [392, 700]];
  P.fill(sashBack, { col: GOLD.base, col2: GOLD.dark, grad: [640, 690, 640, 752], hard: 0.6, ink: INK, inkW: 4, rim, rimW: 7, clip: CAPE });
  // the ring of every key hangs from the sash
  const ring = ell(452 + w(1, 2), 748, 40, 40, 0, 30);
  for (let i = 0; i < 6; i++) { const a = 2.5 - i * 0.36; key(P, { x: 452 + w(1, 2) + 40 * Math.cos(a), y: 748 + 40 * Math.sin(a) + 12, len: 84 + 30 * hash(i + 2), ang: (a - 1.57) * 0.55 + w(i + 2, 0.02), kind: i, glow: 0.2 }); }
  P.line([...ring, ring[0]], [13, 13], INK); P.line([...ring, ring[0]], [7.5, 7.5], GOLD.base);
  // his one gesture, seen from behind: a finger up beside the shoulder
  sleeve(P, [[522, 500, 124], [352, 604, 104], [BACK_HAND[0], BACK_HAND[1] + 8, 70]], rim);
  finger(P, { x: BACK_HAND[0], y: BACK_HAND[1], s: 1, ang: -0.16 + turn, rim });
}
export const BACK_HAND = [314, 492];
export const backTip = (turn = 0) => xf(BACK_HAND[0], BACK_HAND[1], 1, -0.16 + turn)(-30, -222).slice(0, 2);
// the back of his head and collar. turned heads are drawn by head() over back()
export function nape(P, { t = 0, wind = 1, rim = RIM } = {}) {
  const slow = { t: t * 0.45, wind: wind * 1.3, rim };
  P.fill(SKULL, { col: FUR.shade, col2: FUR.deep, grad: [590, 270, 700, 420], hard: 0.82, jag: 14, ink: INK, inkW: 5, tex: 0.22, rim, rimW: 12, rimDir: [0.85, -0.52] });
  P.fill(SKULL, { col: FUR.base, a1: 0, rim, rimW: 6, rimDir: [-0.9, -0.3] });
  P.with((u, v) => [u, v + 16], () => turban(P, { ...slow, glow: 0 }));
  // the cloth seen from behind covers the brooch and the brow roll
  const wrap = [[472, 210, 1], [462, 150], [470, 60], [528, 4], [600, -20], [690, -22], [766, 6], [820, 60], [828, 150], [808, 212, 1], [724, 236], [640, 244], [556, 236]];
  P.fill(wrap, { col: ROBE.base, col2: ROBE.dark, grad: [600, 40, 660, 230], ink: INK, inkW: 4, shade: ROBE.deep, shadeW: 30, tex: 0.3, rim, rimW: 9, rimDir: [0.85, -0.52] });
  for (const [a, b, c] of [[[468, 148], [620, 92], [826, 140]], [[478, 84], [630, 30], [800, 62]], [[484, 196], [650, 160], [812, 192]], [[520, 26], [630, -8], [742, -2]]]) { P.line([a, b, c], [0, 8, 0], ROBE.deep, { clip: wrap }); P.line([[a[0], a[1] - 12], [b[0], b[1] - 12], [c[0], c[1] - 12]], [0, 3.4, 0], ROBE.lit, { clip: wrap }); }
  P.line([[470, 200], [560, 228], [640, 236], [724, 228], [810, 200]], [8, 10, 10, 10, 8], GOLD.base);
  // the tails hang from the knot down his back, moving slowly
  for (const [i, m] of [-1, 1].entries()) {
    const q = limb([[640 + m * 12, 232, 52], [640 + m * 44 + sway(slow.t, slow.wind, i, 6), 340, 66], [640 + m * 66 + sway(slow.t, slow.wind, i + 3, 12), 470, 46], [640 + m * 132 + sway(slow.t, slow.wind, i + 5, 20), 560, 2]]);
    P.fill(q, { col: ROBE.base, col2: ROBE.dark, grad: [640, 240, 640, 540], ink: INK, inkW: 3.4, rim, rimW: 6, rimDir: [m * 0.9, -0.4] });
    P.line([[640 + m * 12, 250], [640 + m * 48, 370], [640 + m * 80, 480]], [4, 5, 1], GOLD.base, { clip: q });
  }
  P.fill(ell(640, 232, 30, 22), { col: ROBE.lit, col2: ROBE.dark, grad: [640, 212, 640, 254], ink: INK, inkW: 3.4 });
  // the collar stands up round the nape
  const col = [[470, 352, 1], [520, 404], [584, 430], [640, 436], [696, 430], [760, 404], [810, 352, 1], [826, 440], [764, 494], [640, 516], [516, 494], [454, 440]];
  P.fill(col, { col: ROBE.base, col2: ROBE.deep, grad: [640, 380, 640, 516], ink: INK, inkW: 4.4, shade: ROBE.deep, shadeW: 20, rim, rimW: 9, rimDir: [0.85, -0.52] });
  P.line([[470, 356], [522, 406], [586, 432], [640, 438], [696, 432], [758, 406], [810, 356]], [6, 8, 8, 8, 8, 8, 6], GOLD.base);
}

// ---- paint: the same drawing with the light gone out of it. Lights (values over 1) and anything marked lit keep theirs. pale: what
// the near-white things keep (fur, flippers, muzzle), so that the face holds off the dark cloth
export function lowkey(P, mul, pale = mul) {
  const gold = mul.map((v) => Math.min(1, v * 1.5));
  const tone = (c) => {
    const a = rgb(c), top = Math.max(...a);
    if (top > 1.05) return a;
    const m = a[0] - a[2] > 0.3 && a[1] > a[2] ? gold : top > 0.6 && top - Math.min(...a) < 0.27 ? pale : mul;
    return a.map((v, i) => v * m[i]);
  };
  return {
    fill: (p, o = {}) => P.fill(p, o.lit ? o : { ...o, col: tone(o.col ?? "#000000"), col2: o.col2 && tone(o.col2), shade: o.shade && tone(o.shade) }),
    line: (p, w, col, o = {}) => P.line(p, w, o.lit ? col : tone(col), o),
    with: (fn, draw) => P.with(fn, draw),
  };
}
export const NIGHT = [0.4, 0.45, 0.5], PALE = [0.74, 0.69, 0.68], DUSK = [0.36, 0.2, 0.24], DUSK_PALE = [0.62, 0.42, 0.42];

// ---- the great pale disc he is stood against, so that he is a dark shape on light at any size: two flat tones, a few dull seas,
// and the ring of a dial round it
export function moon(P, x, y, r, a1 = 1, [lit, shade] = ["#d9c687", "#9c7f3a"]) {
  if (a1 <= 0) return;
  P.fill(ell(x, y, r * 1.08, r * 1.08, 0, 48), { col: shade, add: 1, soft: r * 0.4, a1: 0.3 * a1, wob: 0 });
  const disc = ell(x, y, r, r, 0, 64);
  P.fill(disc, { col: lit, col2: shade, grad: [x - r * 0.3, y - r * 0.4, x + r * 0.7, y + r * 0.8], hard: 0.8, a1, wob: 0.6 });
  for (const [u, v, w, h] of [[-0.62, -0.3, 0.2, 0.13], [-0.45, 0.45, 0.15, 0.1], [0.6, -0.42, 0.15, 0.11], [0.68, 0.16, 0.1, 0.16], [-0.1, -0.74, 0.09, 0.06]]) P.fill(ell(x + u * r, y + v * r, w * r, h * r, 0.4, 20), { clip: disc, col: shade, a1: 0.55 * a1, wob: 1.6 });
  const rr = r * 1.11, ring = ell(x, y, rr, rr, 0, 64);
  P.line([...ring, ring[0]], [r * 0.012, r * 0.012], lit, { a1: 0.55 * a1, wob: 0 });
  for (let i = 0; i < 44; i++) { const b = (i / 44) * 6.283, c = Math.cos(b), n = Math.sin(b), q = rr + r * (i % 4 ? 0.035 : 0.085); P.line([[x + rr * c, y + rr * n], [x + q * c, y + q * n]], [r * 0.016, r * 0.004], lit, { a1: 0.55 * a1, wob: 0 }); }
}
// his eyes alone, huge and narrowed, a keyhole in each: the face of the impact card
export function gaze(P, x, y, k, col, hole) {
  for (const m of [-1, 1]) {
    const at = (u, v, c) => [x + m * u * k, y + v * k, c];
    const shape = [at(236, -54, 1), at(150, -46), at(86, -18), at(40, 26, 1), at(98, 48), at(176, 26)];
    P.fill(shape, { col, wob: 0 });
    P.line([at(268, -108), at(184, -100), at(96, -64), at(24, -8)], [0, 30 * k, 40 * k, 10 * k], col, { wob: 0 });
    const cx = x + m * 122 * k;
    P.fill(ell(cx, y - 2 * k, 19 * k, 19 * k, 0, 18), { col: hole, clip: shape, wob: 0 });
    P.fill(sharp([[cx - 9 * k, y], [cx + 9 * k, y], [cx + 19 * k, y + 52 * k], [cx - 19 * k, y + 52 * k]]), { col: hole, clip: shape, wob: 0 });
  }
}

// ---- the pressure round him -----------------------------------------------------------------------------------------------------------
// stones leaving the ground, slowly: x, y the ground under him, w half the spread, up how high they climb. front: which half
export function stones(P, t, x, y, w, up, { n = 26, k = 1, front = false, rim = "#ffd27a" } = {}) {
  for (let i = 0; i < n; i++) {
    if ((i % 3 === 0) !== front) continue;
    const u = (hash(i + 3) + t * (0.035 + 0.05 * hash(i + 9))) % 1, side = i % 2 ? 1 : -1;
    const X = x + side * w * (0.45 + 0.75 * hash(i + 17)) + 9 * Math.sin(t * 0.7 + i), Y = y - up * u + 26 * hash(i + 5);
    const r = (4 + 17 * hash(i + 23) ** 2) * k * Math.min(1, 5 * u, 2.4 * (1 - u)) * (front ? 1.35 : 1);
    if (r < 1.2) continue;
    const a = t * (hash(i) - 0.5) * 1.4 + i, q = [0, 1, 2, 3, 4].map((j) => { const b = a + j * 1.257, rr = r * (0.6 + 0.6 * hash(i * 7 + j)); return [X + rr * Math.cos(b), Y + rr * Math.sin(b) * 0.8, 1]; });
    P.fill(q, { col: "#06130f", col2: "#14251c", grad: [X, Y + r, X, Y - r], hard: 0.8, ink: INK, inkW: Math.max(1, r / 7), rim, rimW: r * 0.4, rimDir: [-0.35, -0.94], wob: 0.3 });
    P.line([[X, Y + r * 1.2], [X, Y + r * 3.4]], [r * 0.24, 0], "#c9a860", { a1: 0.5 });
  }
}
// his pressure in the air: thin tongues climbing from him, on twos
export function tongues(P, t, x, y, w, h, { n = 22, a1 = 0.5, col = [1.0, 0.72, 0.22] } = {}) {
  if (a1 <= 0) return;
  const T = Math.floor(t * 12 + 1e-6) / 12;
  for (let i = 0; i < n; i++) {
    const u = (hash(i + 31) + T * (0.3 + 0.35 * hash(i + 37))) % 1, v = hash(i + 41) * 2 - 1, X = x + w * v, Y = y - h * u * (1 - 0.45 * v * v), l = h * (0.1 + 0.16 * hash(i + 43)) * Math.sin(Math.PI * u);
    if (l < 8) continue;
    P.line([[X - v * 6, Y + l], [X + 7 * Math.sin(u * 9 + i), Y + l * 0.45], [X + v * 10, Y - l * 0.3]], [0, 5.5 * (1 - u) + 1.5, 0], col, { add: 1, soft: 1.5, a1, wob: 0.5 });
  }
}
// a soft great light standing behind him, so that he is dark against it
export function halo(P, x, y, r, col, a1) {
  if (a1 <= 0) return;
  P.fill(ell(x, y, r, r * 1.06, 0, 40), { col, add: 1, soft: r * 0.85, a1, wob: 0 });
  P.fill(ell(x, y, r * 0.5, r * 0.56, 0, 32), { col, add: 1, soft: r * 0.45, a1: a1 * 0.6, wob: 0 });
}
// the ground giving way under him
export function cracks(P, x, y, r, k, col = "#000805", lit = [1.1, 0.8, 0.24]) {
  if (k <= 0) return;
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.283 + 0.4 * hash(i + 2), at = (d, j) => { const b = a + 0.35 * (hash(i * 5 + j) - 0.5); return [x + d * Math.cos(b), y + d * 0.2 * Math.sin(b)]; };
    const L = r * k * (0.55 + 0.45 * hash(i + 6)), pts = [at(L * 0.15, 0), at(L * 0.45, 1), at(L * 0.72, 2), at(L, 3)];
    P.line(pts, [9, 6, 3.4, 0], col, { wob: 0.3 });
    P.line(pts.map(([u, v]) => [u, v + 3]), [3, 2, 1, 0], lit, { a1: 0.6 * k, wob: 0.3 });
  }
}
export const eyeGlow = (P, o, k = 1) => {
  for (const m of [-1, 1]) {
    const [x, y, s] = onHead(o, 640 + m * EYE_AT[0], EYE_AT[1] + 4 - 6 * (o.pitch ?? 1)), e = [x, y];
    P.fill(ell(e[0], e[1], 40 * s * k, 11 * s * k, 0, 18), { col: [0.1, 0.85, 0.4], add: 1, soft: 14 * s * k, a1: 0.35, wob: 0 });
    P.line([[e[0] - 70 * s * k, e[1]], [e[0], e[1]], [e[0] + 70 * s * k, e[1]]], [0, 2.6 * s, 0], [0.7, 2.2, 1.1], { add: 1, soft: 2, a1: 0.55, wob: 0 });
  }
};
export const lerpHand = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
