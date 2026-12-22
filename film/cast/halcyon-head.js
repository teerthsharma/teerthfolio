// HALCYON's head: the seal with its sides shaved close, one tall loose pearl-white topknot, and eyes that stay shut.
import { mix } from "../painter.js";
import { CX, SKULL, flip, hash, sealHead, turn } from "./seal-head.js";
import { FUR, GI, HAIR, INK, along, oval, tube } from "./halcyon-rig.js";

const SIDES = [(p) => p, flip];
const PAL = { fur: "#88828f", dark: "#69617a", light: "#b3acba", pale: "#e0d5dc", ink: INK, eye: "#f0509c", eyeDark: "#480d3a", eyeHot: [1.9, 1.25, 1.7], nose: "#3a3248" };
export const EXPR = { calm: { open: 0, grin: 0, brow: -11 }, power: { open: 1, grin: 0, brow: 1 }, shout: { open: 1, grin: 1, brow: 5 } };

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

const edge = (e, y) => { let i = 1; while (i < e.length - 1 && e[i][0] < y) i++; const [a, b] = [e[i - 1], e[i]]; return mix(a[1], b[1], Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])))); };
const OUTER = [[104, 596], [114, 570], [140, 542], [176, 524], [212, 514], [246, 509]], INNER = [[104, 602], [116, 588], [142, 563], [172, 548], [206, 537], [246, 518]];
// the shaved sides: close stubble with a cut edge and two shaved lines
function shaved(P) {
  for (const m of SIDES) {
    const patch = m([[496, 248], [496, 184], [518, 130], [562, 94], [604, 82], [578, 112], [560, 142], [547, 172], [537, 206], [526, 240], [512, 256]]);
    P.fill(patch, { z: 4, clip: SKULL, col: "#63567b", a1: 0.94, tex: 0.5 });
    P.fill(m([[494, 252], [494, 188], [510, 150], [516, 196], [508, 250]]), { z: 4, clip: SKULL, col: "#453958", soft: 5 });
    // stubble: fine strokes all lying the way the hair was drawn up into the knot
    for (let i = 0; i < 110; i++) {
      const y = 108 + 134 * hash(i + 40), x = mix(edge(OUTER, y), edge(INNER, y), hash(i));
      P.line(m([[x - 1, y + 4], [x + 1.5, y - 1], [x + 4, y - 6]]), [0, 1.3, 0], i % 4 ? "#cbbfdd" : "#f4eef8", { z: 5, a1: 0.8 });
    }
    // the razored hairline, and one line cut into the stubble
    P.line(m([[600, 90], [576, 116], [558, 145], [546, 174], [536, 208], [524, 240], [512, 254]]), [0, 3.6, 3, 3, 3, 2, 0], INK, { z: 6 });
    P.line(m([[508, 222], [522, 182], [546, 142], [580, 110]]), [0, 4, 3.4, 0], FUR.pale, { z: 6 });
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
    strand(P, [[576, 120], [534, 136], [526, 190]], 4.5, 12);
    lockShape(P, [[716, 116], [762, 144], [790, 206], [786, 272], [808, 310], [798, 380]], [3, 24, 20, 16, 10, 0], HAIR.lit, HAIR.mid, { z: 12, rim });
    strand(P, [[724, 130], [802, 176], [812, 250]], 3, 12);
    strand(P, [[650, 140], [626, 158], [628, 178]], 3.4, 12);
  });
}

// eyes shut: the sockets are smoothed over, then one calm arc with three lashes
function shutEyes(P) {
  for (const m of SIDES) {
    P.fill(m([[534, 174], [556, 162], [590, 166], [622, 196], [626, 232], [604, 248], [566, 250], [540, 228]]), { z: 16, col: "#938c9c", soft: 9, tex: 0.25 });
    P.fill(m([[538, 190], [554, 176], [580, 178], [604, 192], [618, 206], [598, 213], [572, 213], [552, 205]]), { z: 16, col: "#9d96a6", soft: 3, tex: 0.3 });
    P.line(m([[546, 183], [568, 178], [592, 188], [608, 200]]), [0, 4.5, 0], FUR.lit, { z: 16.5 });
    P.line(m([[536, 188], [552, 205], [574, 214], [598, 212], [618, 202]]), [1.5, 7, 8.5, 5.5, 1], INK, { z: 17 });
    P.line(m([[540, 196], [531, 202], [519, 203]]), [5, 3.2, 0], INK, { z: 17 });
    P.line(m([[549, 205], [542, 215], [532, 220]]), [4, 2.4, 0], INK, { z: 17 });
    P.line(m([[563, 212], [560, 221], [553, 229]]), [3, 1.8, 0], INK, { z: 17 });
    P.line(m([[552, 180], [576, 180], [600, 192]]), [0, 2.2, 0], INK, { z: 17, a1: 0.6 });
    P.line(m([[534, 164], [560, 156], [592, 160], [612, 170]]), [0, 4.6, 6, 0.6], "#3c3150", { z: 18 });
  }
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

function wounds(P, hurt, t) {
  const a1 = hurt;
  for (const [x, y] of [[716, 258], [724, 268]]) P.line([[x, y], [x + 16, y - 8], [x + 32, y - 9]], [0, 5.5, 0], "#8d1f4c", { z: 20, a1 });
  P.line([[544, 142], [556, 152], [560, 162]], [0, 3.4, 0], "#8d1f4c", { z: 20, a1 });
  P.fill([[552, 282], [566, 274], [576, 290], [562, 300]], { z: 20, col: "#5b4a6c", a1: 0.55 * a1, soft: 6 });
  const y = 170 + ((t * 26) % 40);
  P.fill([[746, y - 16, 1], [753, y], [746, y + 7], [739, y]], { z: 20, col: "#dfe9ff", ink: INK, inkW: 1.6, a1 });
}

// o: expr ("calm" | "power" | "shout"), open, grin, brow (each overrides the expression), glow, rim, t, wind, droop, hurt, yaw, pitch, roll
export function head(P, o = {}) {
  const e = { ...EXPR[o.expr ?? "calm"] };
  for (const k of ["open", "grin", "brow"]) if (o[k] !== undefined) e[k] = o[k];
  const { glow = 1, t = 0 } = o, open = Math.max(0.02, e.open);
  P.with(turn(o), () => {
    if (!o.noTail) hairBack(P, o);
    sealHead(P, { t, pal: PAL, four: false, open, grin: 0, brow: e.brow, glow, rim: o.rim });
    if (open < 0.04) shutEyes(P);
    else for (const m of SIDES) {
      P.line(m([[534, 163], [562, 160 + e.brow * 0.3], [590, 170 + e.brow], [610, 184 + e.brow]]), [0, 6, 8, 1], "#3c3150", { z: 18 });
      if (glow > 1.2) P.fill(oval(m([[576, 200]])[0][0], 200, 52, 24), { z: 18, col: [1.2, 0.45, 0.85], add: 1, soft: 30, a1: Math.min(0.8, (glow - 1.2) * 0.8), wob: 0 });
    }
    shaved(P);
    if (e.grin > 0.02) shout(P, Math.min(1, e.grin));
    if (o.hurt) wounds(P, o.hurt, t);
    hairFront(P, o);
  });
}
// only the knot's tail, for a figure that draws it behind the body
export const tail = (P, o = {}) => P.with(turn(o), () => hairBack(P, o));
// the head and its hair as flat shapes, for silhouettes
export const headShapes = (o = {}) => [SKULL, ...[PLUME, SPILL].map((q) => q.map(([x, y, c]) => [...sway(o)(x, y), c])), [[558, 142], [590, 78], [650, 58], [706, 78], [732, 144], [640, 140]]];
