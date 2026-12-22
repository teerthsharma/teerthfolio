// HALCYON's head: the seal with its sides shaved close, one tall loose pearl-white topknot, and eyes that stay shut.
import { mix } from "../painter.js";
import { CX, SKULL, flip, hash, sealHead, turn } from "./seal-head.js";
import { FUR, GI, HAIR, INK, along, oval, tube } from "./halcyon-rig.js";

const SIDES = [(p) => p, flip];
const PAL = { fur: "#f4ebe6", dark: "#ab9bbb", light: "#fffaf7", pale: "#fffaf7", ink: INK, eye: "#f0509c", eyeDark: "#480d3a", eyeHot: [1.9, 1.25, 1.7], nose: "#3a3248" };
export const EXPR = { calm: { open: 0, grin: 0, brow: -4 }, power: { open: 1, grin: 0, brow: 3 }, shout: { open: 1, grin: 1, brow: 16 } };

const TIE = [650, 68];
// the knot's one tall mass: a bundle that climbs from the cord and falls open into four long points
const PLUME = [[620, 68], [590, 34], [570, -8], [548, -44], [516, -52], [486, -30], [458, 14, 1], [462, -46], [496, -92], [540, -102], [556, -90, 1], [584, -140], [632, -178], [696, -194], [770, -188], [838, -158], [886, -104], [910, -40], [912, 30, 1], [878, -30], [836, -74, 1], [862, -14], [872, 60], [868, 130], [892, 206, 1], [842, 162], [812, 100], [792, 22, 1], [792, 96], [776, 150], [780, 222, 1], [738, 150], [722, 66], [704, 14], [690, 26], [684, 68]];
const PLUME_SHADE = [[684, 68], [690, 26], [704, 14], [722, 66], [738, 150], [780, 222], [776, 150], [792, 96], [792, 22], [812, 100], [842, 162], [892, 206], [868, 130], [866, 60], [838, -16], [800, -60], [742, -74], [694, -52], [664, -6]];
// one long loose length that has slipped the cord and hangs behind
const SPILL = [[672, 62], [752, 34], [826, 78], [852, 160], [840, 250], [856, 310], [896, 366, 1], [838, 344], [808, 286], [806, 200], [786, 130], [730, 80]];
const FLOW = [
  [[640, 56], [588, -30], [540, -76], [490, -66], [468, -10]],
  [[650, 56], [622, -40], [640, -122], [708, -170], [806, -148], [872, -80], [900, 0]],
  [[660, 56], [654, -28], [696, -100], [772, -116], [830, -68], [852, 20], [856, 110], [878, 180]],
  [[668, 56], [682, -16], [724, -52], [770, -28], [774, 50], [766, 150], [776, 204]],
];

// the hair answers the wind more the farther it is from the tie. droop 0..1: it hangs when the body is beaten
const sway = ({ t = 0, wind = 1, droop = 0 }) => (x, y) => {
  const u = Math.min(1.2, Math.hypot(x - TIE[0], y - TIE[1]) / 290), k = u ** 1.7, ph = x * 0.011 + y * 0.008;
  return [x + wind * k * (14 * Math.sin(t * 2.6 - ph * 1.6) + 5 * Math.sin(t * 6.3 - ph * 3)) + droop * k * (x > TIE[0] ? 26 : -26), y + wind * k * 8 * Math.cos(t * 2.1 - ph) + droop * k * (y < 80 ? 150 : 46)];
};

function lockShape(P, spine, W, col, shade, o = {}) {
  const q = tube(spine, W);
  P.fill(q, { z: o.z, col, ink: HAIR.ink, inkW: o.ink ?? 2.4, inkV: 0.6, shade, shadeW: Math.max(...W) * 0.4, rim: o.rim, rimW: 4, step: 40, wob: 0.5 });
  P.line([along(spine, 0.12, 0), along(spine, 0.5, Math.max(...W) * 0.1), along(spine, 0.85, 0)], [0, 1.6, 0], HAIR.deep, { z: o.z, clip: q, a1: 0.8 });
}
const strand = (P, q, w, z, col = HAIR.lit) => { P.line(q, [0.6, w + 2.4, w * 0.8, 0], HAIR.ink, { z }); P.line(q, [0, w, w * 0.5, 0], col, { z }); };

export function hairBack(P, o = {}) {
  const { rim } = o;
  P.with(sway(o), () => {
    P.fill(SPILL, { z: -34, col: HAIR.mid, ink: HAIR.ink, inkW: 3.2, shade: HAIR.dark, shadeW: 26, rim, rimW: 6 });
    P.line([[690, 62], [778, 70], [826, 150], [818, 250], [878, 352]], [0, 4, 3, 2.4, 0], HAIR.deep, { z: -34, clip: SPILL });
    P.line([[730, 58], [812, 96], [836, 180], [826, 262]], [0, 10, 0], HAIR.lit, { z: -34, clip: SPILL });

    P.fill(PLUME, { z: -34, col: HAIR.lit, ink: HAIR.ink, inkW: 3.6, inkV: 0.7, rim, rimW: 9, rimDir: [0.95, -0.2], tex: 0.07 });
    P.fill(PLUME_SHADE, { z: -34, clip: PLUME, col: HAIR.mid });
    P.fill([[668, 70], [672, 14], [700, -34], [744, -46], [708, 0], [694, 66]], { z: -34, clip: PLUME, col: HAIR.dark });
    P.fill([[556, -90], [580, -20], [616, 40], [590, 50], [540, -30], [500, -50]], { z: -34, clip: PLUME, col: HAIR.mid });
    // the splits between the four lengths
    for (const q of [[[556, -90], [566, -40], [622, 44]], [[836, -74], [770, -96], [690, -58], [656, 48]], [[792, 22], [760, -40], [704, -30], [674, 52]]]) P.line(q, [4.4, 3, 0], HAIR.ink, { z: -34, clip: PLUME });
    FLOW.forEach((f, i) => P.line(f, [0, 4.2 - i * 0.6, 3, 2.4, 0], i ? HAIR.deep : HAIR.ink, { z: -34, clip: PLUME }));
    for (const [a, b, c] of [[[520, -80], [486, -64], [472, -26]], [[604, -126], [650, -164], [716, -178]], [[760, -166], [840, -130], [884, -60]], [[820, -40], [846, 30], [846, 100]], [[730, -30], [762, 20], [758, 110]]]) P.line([a, b, c], [0, 2, 0], HAIR.dark, { z: -34, clip: PLUME });
    P.line([[594, -104], [640, -156], [716, -178]], [0, 22, 0], "#ffffff", { z: -34, clip: PLUME });
    P.line([[486, -82], [504, -88], [536, -82]], [0, 13, 0], "#ffffff", { z: -34, clip: PLUME });
    P.line([[860, -112], [900, -48], [906, 12]], [0, 15, 0], HAIR.pink, { z: -34, clip: PLUME });
    P.line([[866, 70], [868, 140], [886, 196]], [0, 11, 0], HAIR.pink, { z: -34, clip: PLUME });
    // flyaways
    strand(P, [[620, -110], [690, -218], [806, -206]], 2.6, -34);
    strand(P, [[862, -80], [950, 10], [948, 104]], 2.6, -34);
    strand(P, [[554, -40], [498, -20], [486, 42]], 2.4, -34);
  });
}

// the shaved sides: a close dark nap on the upper corners of the skull, two lines cut into it
// inside the skull's own outline, so no stubble floats in the air
const NAP = [[506, 240, 1], [511, 205], [521, 175], [539, 141], [565, 116], [601, 101], [614, 94, 1], [603, 122], [582, 142], [556, 150, 1], [536, 160], [527, 186], [522, 212]];
const inside = (x, y) => NAP.reduce((c, [ax, ay], i) => { const [bx, by] = NAP[(i + 1) % NAP.length]; return (ay > y) !== (by > y) && x < ax + ((y - ay) / (by - ay)) * (bx - ax) ? !c : c; }, false);
// picked once: clipping each stroke would copy the outline a hundred times a frame
const STUBBLE = Array.from({ length: 300 }, (_, i) => [508 + 104 * hash(i), 98 + 122 * hash(i + 40)]).filter(([x, y]) => inside(x, y) && inside(x + 2, y - 3));
function shaved(P) {
  for (const m of SIDES) {
    P.fill(m(NAP), { z: 4, col: "#a290b8" });
    STUBBLE.forEach(([x, y], i) => P.line(m([[x, y], [x + 1.2, y - 2.2]]), [1.3, 0.3], i % 3 ? "#6d5a8c" : "#d8cce4", { z: 4 }));
    P.line(m([[520, 196], [533, 162], [558, 130], [598, 106]]), [0, 5.5, 5.5, 0], "#efe6f6", { z: 5, clip: m(NAP) });
    P.line(m([[540, 165], [552, 144], [576, 128], [596, 120]]), [0, 4, 3.4, 0], "#efe6f6", { z: 5, clip: m(NAP) });
  }
}

// the hair pulled tight up into the knot, its cord, and a few loose strands round the face
export function hairFront(P, o = {}) {
  const { rim } = o;
  const cap = [[560, 138, 1], [564, 106], [590, 78], [626, 60], [670, 60], [706, 78], [728, 108], [732, 142, 1], [714, 122], [688, 114], [668, 122], [650, 150, 1], [632, 122], [610, 114], [580, 122]];
  P.fill(cap, { z: 8, col: HAIR.lit, ink: HAIR.ink, inkW: 3, shade: HAIR.mid, shadeW: 26, rim, rimW: 5, tex: 0.07 });
  P.fill([[684, 66], [716, 90], [732, 120], [732, 146], [712, 126], [694, 116], [696, 92]], { z: 8, clip: cap, col: HAIR.mid });
  [[566, 128], [580, 106], [602, 112], [628, 116], [650, 146], [674, 116], [698, 112], [722, 126], [594, 84], [706, 88]].forEach(([x, y], i) => {
    const mid = [mix(x, TIE[0], 0.45) + (x < TIE[0] ? -10 : 10), mix(y, TIE[1], 0.5)];
    P.line([[x, y], mid, [TIE[0] + (x - TIE[0]) * 0.1, TIE[1] + 6]], [0, i % 2 ? 2.8 : 1.8, 0.6], i % 3 ? HAIR.deep : HAIR.ink, { z: 9, clip: cap });
  });
  P.line([[578, 110], [592, 90], [620, 74]], [0, 8, 0], "#ffffff", { z: 9, clip: cap });
  // the cord round the knot and its two ends
  const s = Math.sin((o.t ?? 0) * 2.4) * 8 * (o.wind ?? 1);
  P.line([[624, 80], [592, 96 + s * 0.3], [574 - s, 134]], [12, 11, 0], HAIR.ink, { z: 10 });
  P.line([[624, 80], [592, 96 + s * 0.3], [574 - s, 134]], [8, 7, 0], GI.edge, { z: 10 });
  const band = [[616, 58, 1], [650, 50], [686, 56, 1], [690, 84, 1], [652, 80], [614, 86, 1]];
  P.fill(band, { z: 10, col: GI.base, ink: INK, inkW: 3, shade: GI.dark, shadeW: 12 });
  for (const x of [630, 648, 666]) { P.line([[x - 4, 52], [x + 3, 68], [x - 2, 86]], [6, 7, 6], HAIR.lit, { z: 10, clip: band }); P.line([[x + 2, 52], [x + 9, 68], [x + 4, 86]], [1.8, 2, 1.8], INK, { z: 10, clip: band }); }
  P.with(sway(o), () => {
    lockShape(P, [[716, 116], [762, 144], [790, 206], [786, 272], [808, 310], [798, 380]], [3, 24, 20, 16, 10, 0], HAIR.lit, HAIR.mid, { z: 12, rim });
    strand(P, [[724, 130], [802, 176], [812, 250]], 3, 12);
    strand(P, [[650, 140], [626, 158], [628, 178]], 3.4, 12);
  });
}

// the shared head printed flat: only its outline, muzzle, nose, mouth and whiskers, so it is cel like the body
const cel = (P, hurt) => ({
  with: (fn, draw) => P.with(fn, draw),
  fill(pts, o = {}) {
    const z = o.z ?? 0;
    if (pts === SKULL) P.fill(pts, { col: FUR.base, ink: INK, inkW: 4.6, inkV: 0.7 });
    else if (z === 26) P.fill(pts, o.col2 ? { z, col: FUR.lit, ink: INK, inkW: 2.2, inkV: 0.4 } : { z, col: "#cdbdd0" });
    else if (z === 30) P.fill(pts, o);
    else if (z === 40) P.fill(pts, { ...o, col2: undefined, tex: 0, jag: 0 });
  },
  line(pts, w, col, o = {}) {
    const z = o.z ?? 0;
    if (z === 34) P.line(pts, [2.8, 2.2, 0], INK, { z });
    else if ([20, 22, 26, 30, 40].includes(z) && !(hurt && (z === 22 || z === 26))) P.line(pts, w, col, o);
  },
});
// a seal's head is widest at the jowl and runs into the neck
const jowl = (x, y) => { const u = Math.min(1, Math.max(0, (y - 200) / 130)), v = Math.min(1, Math.max(0, (y - 320) / 70)); return [CX + (x - CX) * (1 + 0.1 * u * u * (3 - 2 * u) - 0.14 * v), y]; };
// one hard shadow down the far side and the cap's cast shadow
function shading(P) {
  const on = { clip: SKULL, z: 16, col: FUR.shade };
  P.fill([[718, 96], [728, 148], [722, 200], [736, 246], [724, 296], [690, 340], [640, 362], [582, 364], [640, 420], [800, 420], [800, 96]], on);
  P.fill([[556, 108], [556, 150], [584, 134], [612, 130], [634, 142], [650, 172], [668, 138], [692, 128], [716, 138], [736, 160], [736, 108], [650, 74]], on);
}
// knotted brows, squeezed lids and clenched teeth
function pain(P) {
  for (const m of SIDES) {
    P.line(m([[530, 196], [556, 195], [586, 203], [610, 214]]), [2, 8, 10, 3], INK, { z: 17.5 });
    P.line(m([[544, 218], [570, 219], [600, 227]]), [0, 4.5, 0], INK, { z: 17.5 });
    P.line(m([[526, 180], [558, 176], [590, 164], [616, 141]]), [1, 10, 13, 2], "#3c3150", { z: 18 });
    P.line(m([[628, 148], [622, 164], [630, 178]]), [0, 3.4, 0], INK, { z: 18 });
  }
  const q = [[598, 334, 1], [616, 312], [640, 305], [664, 312], [682, 334, 1], [662, 327], [640, 323], [618, 327]];
  P.fill(q, { z: 30, col: "#fff6f2", ink: INK, inkW: 4 });
  for (const x of [620, 640, 660]) P.line([[x, 300], [x, 336]], [2, 2], INK, { z: 30, clip: q, clipZ: 30 });
}

// lids: shut is the calm arc, wide the open upper lid; `open` slides between them
const SHUT = [[532, 190], [550, 207], [575, 214], [599, 211], [619, 199]];
const WIDE = [[531, 187], [547, 171], [573, 166], [600, 176], [619, 199]];
function eyes(P, open, brow, glow) {
  const tip = [0, 0.2, 0.5, 0.75, 1];
  for (const m of SIDES) {
    const top = SHUT.map(([x, y], i) => [x, mix(y, WIDE[i][1] + brow * 0.7 * tip[i] * (i < 4), open), i % 4 ? 0 : 1]);
    const c = m([[576, 193]])[0];
    if (open > 0.04) {
      const eye = m([...top, SHUT[3], SHUT[2], SHUT[1]]), cl = { z: 17, clip: eye, wob: 0 };
      P.fill(eye, { z: 17, col: "#fbeaf6", ink: INK, inkW: 2.4 });
      P.fill(oval(c[0], c[1], 21, 23, 14), { ...cl, col: "#6d1259", col2: "#ff86c4", grad: [c[0], c[1] - 12, c[0], c[1] + 20], ink: "#3a0830", inkW: 3 });
      // the lotus in the iris
      for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832, x = Math.sin(a), y = -Math.cos(a); P.fill(tube([[c[0], c[1]], [c[0] + x * 6, c[1] + y * 6], [c[0] + x * 13, c[1] + y * 13]], [3, 7.5, 0]), { ...cl, col: "#2c0526" }); }
      P.fill(oval(c[0], c[1], 3.4), { ...cl, col: [2, 1.5, 1.9] });
      P.fill(oval(c[0], c[1] + 17, 13, 5.5), { ...cl, col: [1.7, 1.1, 1.55], soft: 3 });
      P.fill(m([[520, 150], [630, 150], ...top.map(([x, y]) => [x, y + 9]).reverse()]), { ...cl, col: "#7d3f8e", a1: 0.42 });
      P.fill(oval(c[0] - 9, c[1] - 6, 6.5, 6), { ...cl, col: [2.2, 2.1, 2.2] });
      P.fill(oval(c[0] + 8, c[1] + 8, 2.6), { ...cl, col: [2.2, 2.1, 2.2] });
      P.line(m([SHUT[1], SHUT[2], SHUT[3]]), [0, 2.6, 0], INK, { z: 17.5 });
      P.line(m([[540, 175 - 14 * open], [568, 162 - 8 * open], [598, 172 - 6 * open + brow * 0.5]]), [0, 2.2, 0], INK, { z: 17.5, a1: 0.6 });
      if (glow > 1) P.fill(oval(c[0], c[1], 58, 30), { z: 18, col: [1.1, 0.4, 0.85], add: 1, soft: 30, a1: Math.min(0.85, (glow - 1) * 0.7) * open, wob: 0 });
    } else P.line(m([[546, 185], [568, 180], [592, 188], [608, 199]]), [0, 4.5, 0], FUR.lit, { z: 16.5 });
    P.line(m(top), [1.5, 7.5, 9.5, 7.5, 1.5], INK, { z: 17.5 });
    // three lashes at the outer corner: down when shut, flicked up when open
    const d = 1 - 2 * open;
    for (const [i, dx, dy, w] of [[0, -15, 10, 5], [1, -12, 12, 3.6], [2, -8, 15, 3]]) { const [x, y] = top[i]; P.line(m([[x + 6, y + 2 * d], [x + dx * 0.4, y + dy * 0.6 * d], [x + dx, y + dy * d]]), [w, w * 0.6, 0], INK, { z: 17.5 }); }
    P.line(m([[532, 160 - brow * 0.2], [561, 152 + brow * 0.15], [592, 156 + brow], [615, 167 + brow * 1.3]]), [0, 6, 8.5, 1], "#3c3150", { z: 18 });
  }
  if (brow > 6) for (const m of SIDES) P.line(m([[628, 164], [624, 178], [630, 190]]), [0, 3, 0], INK, { z: 18 });
}
// the shout: the jaw thrown wide, fangs top and bottom
function shout(P, k) {
  const jaw = mix(312, 368, k), maw = [[578, 292, 1], [602, 298], [640, 291, 1], [678, 298], [702, 292, 1], [698, jaw - 30], [672, jaw - 4], [640, jaw + 2], [608, jaw - 4], [582, jaw - 30]];
  P.fill(maw, { z: 30, col: "#3a0b30", ink: INK, inkW: 4 });
  P.fill([[598, jaw - 16], [620, jaw - 34], [640, jaw - 24], [660, jaw - 34], [682, jaw - 16], [664, jaw + 4], [616, jaw + 4]], { z: 30, clip: maw, col: "#e0578c", ink: "#7a1d52", inkW: 2, shade: "#a92c6a", shadeW: 12 });
  P.line([[640, jaw - 24], [640, jaw - 6]], [3, 0], "#7a1d52", { z: 30 });
  for (const m of SIDES) {
    P.fill(m([[586, 290], [612, 294], [604, 326, 1]]), { z: 31, col: "#f8eef2", ink: INK, inkW: 2.2 });
    P.fill(m([[612, 294], [638, 290], [636, 301], [620, 303]]), { z: 31, col: "#f8eef2", ink: INK, inkW: 1.8 });
    P.fill(m([[592, jaw - 10], [610, jaw - 1], [600, jaw - 30, 1]]), { z: 31, col: "#ead9e2", ink: INK, inkW: 2 });
    P.fill(m([[612, jaw - 1], [640, jaw + 1], [638, jaw - 9], [618, jaw - 11]]), { z: 31, col: "#ead9e2", ink: INK, inkW: 1.6 });
  }
}

function wounds(P, hurt) {
  if (hurt < 0.5) return;
  const cut = (a, b, c) => {
    const low = ([x, y]) => [x + 3, y + 10];
    P.fill(tube([low(a), low(b), low(c)], [0, 18, 0]), { z: 20, col: FUR.shade });
    P.fill(tube([a, b, c], [0, 9.5, 0]), { z: 20, col: "#d8356f", ink: INK, inkW: 3, inkV: 0.3 });
    P.line([a, b, c], [0, 2.6, 0], "#ffa3c4", { z: 20 });
  };
  cut([708, 264], [730, 248], [756, 248]);
  cut([716, 282], [734, 268], [752, 269]);
  cut([538, 134], [556, 148], [562, 172]);
}

// o: expr ("calm" | "power" | "shout"), open, grin, brow (each overrides the expression), glow, rim, t, wind, droop, hurt, yaw, pitch, roll
export function head(P, o = {}) {
  const e = { ...EXPR[o.expr ?? "calm"] };
  for (const k of ["open", "grin", "brow"]) if (o[k] !== undefined) e[k] = o[k];
  const { glow = 1, t = 0, hair = 1 } = o, open = Math.min(1, Math.max(0, e.open)), hurt = (o.hurt ?? 0) > 0.5;
  P.with(turn(o), () => {
    // a growing knot swells out of the crown, where the cord will be
    if (!o.noTail && hair > 0) P.with((x, y) => [TIE[0] + (x - TIE[0]) * hair, TIE[1] + 40 * (1 - hair) + (y - TIE[1]) * hair, hair], () => hairBack(P, o));
    P.with(jowl, () => {
      sealHead(cel(P, hurt), { t, pal: PAL, four: false, open: 0.02, grin: 0 });
      shading(P);
      // cheek tufts
      for (const m of SIDES) for (const y of [272, 296, 318]) P.line(m([[520, y - 14], [503, y - 2], [492, y + 12]]), [7, 5, 0], INK, { z: -4 });
    });
    if (hurt) pain(P);
    else eyes(P, open, e.brow, glow);
    if (hair > 0.6) shaved(P);
    if (e.grin > 0.02) shout(P, Math.min(1, e.grin));
    if (o.hurt) wounds(P, o.hurt);
    if (hair > 0.6) hairFront(P, o);
  });
}
// the neck behind the head, narrowing into the collar; no points for the vest to show
export const neckBack = (P, o, rim) => P.with(turn(o), () => P.fill([[520, 270], [640, 260], [760, 270], [768, 340], [754, 398], [752, 438], [706, 462], [640, 474], [574, 462], [528, 438], [526, 398], [512, 340]], { col: FUR.base, ink: INK, inkW: 4.2, shade: FUR.shade, shadeW: 30, rim, rimW: 6 }));
// painted over the chin's outline, which would close the head into a ball
export const neckFront = (P, o) => P.with(turn(o), () => {
  P.fill([[556, 356], [596, 366], [640, 372], [684, 366], [724, 356], [726, 396], [704, 424], [640, 436], [576, 424], [554, 396]], { col: FUR.base, wob: 0 });
  P.fill([[724, 356], [726, 396], [704, 424], [640, 436], [652, 402], [696, 382]], { col: FUR.shade, wob: 0 });
  P.line([[600, 362], [640, 376], [680, 362]], [0, 3, 0], INK, { a1: 0.6 });
});
// only the knot's tail, for a figure that draws it behind the body
export const tail = (P, o = {}) => P.with(turn(o), () => hairBack(P, o));
