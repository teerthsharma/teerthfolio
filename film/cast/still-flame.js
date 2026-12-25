// Still Flame: the seal as a silent, beaten fighter. The shared head turned three quarters with the chin down, one key from high
// on the right, two hard tones and one light, a thin rim from the flame on that side only.
//
// Acting, all optional and off by default, the same names in head, eyes, closeUp and (still-flame-hero) torso, hand, bust:
//   lid 0 shut, 1 his own heavy lids, 1.5 wide    pupil 1, 0.5 drawn tight    look [x, y]    brow 1 knit, -1 lifted    glow 1
//   say 0..1 speaking    tight 0..1 lips pressed    yaw pitch roll on top of the portrait's own    breath 0..1
//   t with wind 0..2, drag [x, y]: the tips of hair and cloth    light -1: the key from the left    dim 0..1, the eyes stay lit
//   flat "#rrggbb": silhouette (eyes: true lights them)    hair: false
import { mix, mixc } from "../painter.js";
import { CX, SKULL, both, flip, hash, sealHead, turn } from "./seal-head.js";
import { hairBack, hairFront } from "./still-flame-hair.js";

export const INK = "#0f0a16", SHADE = "#1b1240", RIM = "#63f5e6", KEY = [0.66, -0.75];
const PAL = { fur: "#a39cb4", dark: "#766e8e", light: "#bcb6c8", pale: "#dad5e2", ink: INK, nose: "#33303c", eye: "#d87404", eyeDark: "#3c1402", eyeHot: [2, 1.3, 0.24] };
const same = (p) => p;
const clamp = (x) => Math.max(0, Math.min(1, x));
const oval = (x, y, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// the cheek and the underside of the jaw drawn in from the reference's fullness: a man's head, not a pup's
const lean = (x, y) => { const k = Math.max(0, Math.min(1, (y - 245) / 105)); return CX + (x - CX) * (1 - 0.075 * k * k * (3 - 2 * k)); };
// the portrait's lens: three quarters round, chin down, the far half of the face foreshortened. Every drawing of him uses it
const low = turn({ yaw: -0.3, pitch: 0.17, roll: -0.045 });
export const toHero = (x, y, z = 0) => { const d = lean(x, y) - CX, [X, Y] = low(CX + d * (d < 0 ? 0.89 : 1.05), y, z); return [712 + (X - CX) * 1.22, 264 + (Y - 235) * 1.22, 1.22]; };
export const toSheet = (x, y, z = 0) => { const [X, Y] = toHero(x, y, z); return [600 + (X - 712) / 1.13, 269 + (Y - 264) / 1.13, 1.08]; };

// a pose with his head turned, tilted, lifted by a breath or its jaw let down to speak
export function turned(pose, { yaw = 0, pitch = 0, roll = 0, breath = 0, say = 0 } = {}) {
  if (!yaw && !pitch && !roll && !breath && !say) return pose;
  const r = turn({ yaw, pitch, roll });
  return (x, y, z = 0) => {
    const d = x - CX, [X, Y] = r(CX + d * (1 + (d < 0 ? 0.36 : -0.17) * yaw), y + say * 10 * clamp((y - 296) / 70), z);
    return pose(X, Y - 7 * breath, z);
  };
}

// the hair's tips in the wind, or dragged late behind a turn: nothing that lies on the skull moves
const gust = ({ t = 0, wind = 0, drag = [0, 0] }) => (x, y) => {
  const w = clamp((Math.hypot((x - 650) * 0.85, y - 175) - 112) / 140) * Math.max(clamp((x - 750) / 60), clamp((200 - y) / 60));
  return [x + w * (drag[0] + wind * (12 + 15 * Math.sin(t * 6.3 - x * 0.018))), y + w * (drag[1] + wind * 10 * Math.sin(t * 8.1 - x * 0.025 + y * 0.01))];
};

// the same drawing sunk into the night (lights that burn are left alone), or as one flat shape
export function toned(P, { dim = 0, flat } = {}) {
  if (!dim && !flat) return P;
  const col = (c) => flat || (Array.isArray(c) && Math.max(...c) > 1 ? c : mixc(c, "#0a0620", dim));
  const fit = (o) => flat
    ? { ...o, col: flat, col2: undefined, ink: flat, rim: undefined, shade: undefined, tex: 0, a1: 1 }
    : { ...o, col: o.col && col(o.col), col2: o.col2 && col(o.col2), ink: o.ink && col(o.ink), rim: o.rim && col(o.rim), shade: o.shade && col(o.shade) };
  // in a flat shape what is clipped to a part lies inside it: not drawing it keeps a whole man under the painter's point limit
  const skip = (o) => flat && (o.add || o.soft > 2 || o.clip);
  return {
    strands: P.strands,
    fill: (pts, o = {}) => { if (!skip(o)) P.fill(pts, fit(o)); },
    line: (pts, w, c, o = {}) => { if (!skip(o)) P.line(pts, w, col(c), fit(o)); },
    with: (fn, draw) => P.with(fn, draw),
  };
}

// the shared skull with a man's jaw, one unbroken line from ear to ear through a rounded chin
export const JAW = both([[640, 96], [600, 100], [565, 114], [538, 140], [520, 176], [510, 212], [505, 250], [507, 288], [516, 326, 1], [548, 358], [592, 381], [640, 388]]);
const on = { clip: JAW, clipZ: 0 };

// one hard shape: the far side of the face, into the socket, down the nose, under the cheekbone and the whole underside of the jaw;
// a darker core inside it. m mirrors it when the key crosses over
function shadow(P, m) {
  const o = { ...on, col: SHADE, wob: 0.5 };
  P.fill(m([[600, 80, 1], [590, 134], [570, 160, 1], [552, 176], [598, 190], [628, 208], [632, 232, 1], [616, 250], [606, 264, 1], [588, 270], [568, 284], [562, 304, 1], [576, 326], [598, 348], [630, 362], [668, 361], [702, 349, 1], [728, 323], [742, 290], [756, 250, 1], [756, 296], [800, 308], [800, 430], [470, 430], [470, 80]]), { ...o, a1: 0.74, z: 10 });
  P.fill(m([[548, 118, 1], [540, 170], [532, 214, 1], [552, 250, 1], [528, 278], [534, 318, 1], [560, 348], [604, 374], [656, 382], [706, 368, 1], [742, 342], [764, 316, 1], [800, 296], [800, 430], [470, 430], [470, 118]]), { ...o, col: "#0c0722", a1: 0.6, z: 10 });
  // the hollow under the near cheekbone, cut to the jaw's corner
  P.fill(m([[790, 256, 1], [736, 274, 1], [712, 310, 1], [704, 344, 1], [740, 318, 1], [790, 298, 1]]), { ...o, a1: 0.62, z: 8 });
  // the sockets, under the brow ridge
  for (const s of [same, flip]) P.fill(s([[522, 160, 1], [554, 164], [592, 184], [632, 206, 1], [618, 224], [596, 231], [566, 226, 1], [534, 204]]), { ...o, col: "#120a2a", a1: 0.78, z: 13 });
  // thrown by the nose
  P.fill(m([[604, 260, 1], [624, 272], [640, 282], [658, 274], [674, 260, 1], [664, 284], [646, 294, 1], [634, 290], [614, 300, 1], [610, 280]]), { ...o, a1: 0.8, z: 30 });
}

// the reference head: its soft form planes, smile hooks, lip, chin line and whiskers come off; they are drawn here
function skull(P, { lid = 1, brow = 0, look = [0, 0], glow = 1 }, m) {
  let shaded = false;
  const fix = (o) => ({ ...o, ...(o.clip === SKULL && on), ...(o.soft && { soft: 0.7 }), ...(o.col2 && { hard: 0.97 }), ...(o.tex && { tex: o.tex * 0.6 }) });
  sealHead({
    fill(pts, o) {
      if (pts === SKULL) return P.fill(JAW, { col: PAL.fur, ink: INK, inkW: 3, inkV: 2, tex: 0.22 });
      if (o.add || o.z === undefined || o.z === 8 || o.z === 22 && o.soft === 4 || o.z === 26 && o.soft === 2) return;
      if (o.z === 40 && !shaded) { shadow(P, m); shaded = true; }
      // the brow marks sit low and heavy
      if (o.z === 14 && o.col2 === PAL.pale) pts = pts.map(([x, y, c]) => [x, y + 7 + 4 * brow, c]);
      P.fill(pts, fix(o));
    },
    line(pts, w, col, o = {}) {
      if ([20, 22, 26, 34].includes(o.z)) return;
      if ((o.z === -14 || o.z === -6) && col !== INK && (pts[0][0] - CX) * (m === same ? 1 : -1) < 0) col = mixc(col, SHADE, 0.66);
      P.line(pts, w, col, fix(o));
    },
  }, { four: false, grin: 0, open: lid < 0.08 ? 0 : 0.86 * Math.min(lid, 1.2), brow: 6 + 4 * brow, look, glow, pal: PAL });
}

// the one light: small hard planes on the side that faces the key
function light(P, m) {
  const o = { ...on, col: "#ece8f4", wob: 0.5 };
  // close up it is cut as the bone runs and broken into the fur at its foot
  if (P.strands) P.fill(m([[776, 214, 1], [772, 232], [758, 244, 1], [753, 236], [740, 249, 1], [737, 238], [719, 246, 1], [724, 237], [704, 240, 1], [726, 231], [752, 225]]), { ...o, z: 8, col: "#d8d2e6", step: 1.2 });
  else P.fill(m([[776, 212, 1], [774, 246, 1], [744, 236], [716, 240, 1], [736, 226], [760, 222]]), { ...o, z: 8 });
  P.fill(m([[690, 160, 1], [716, 158], [744, 176, 1], [724, 172], [704, 170]]), { ...o, z: 16, a1: 0.9 });
  P.fill(m([[652, 190, 1], [658, 212], [668, 232], [661, 236, 1], [650, 218], [645, 198]]), { ...o, z: 28 });
  P.fill(m([[672, 249, 1], [694, 254], [710, 268, 1], [692, 262], [676, 259]]), { ...o, z: 28 });
}

// heavy upper lids cut across the iris and the brow ridge is down on them; the far eye is the narrower. Each iris holds a tight hot
// core and one hard point of white. SHUT is where each point of the lid's edge lies when the eye is closed
const SHUT = [178, 196, 205, 211, 218];
function lids(P, { lid = 1, pupil = 1, look = [0, 0], brow = 0, glow = 1 }) {
  const seen = clamp(lid * 1.6) * glow, b = 7 * brow, core = pupil * clamp(lid * 1.4 - 0.3);
  for (const [m, d] of [[same, 3.4], [flip, 0]]) {
    const edge = [[535, 177, 1], [558, 186 + d], [582, 195 + d], [600, 206 + d * 0.6], [613, 218, 1]].map(([x, y, c], i) => [x, mix(SHUT[i], y, lid), c]);
    const at = m([[580, 201]])[0], cx = at[0] + look[0], cy = at[1] + look[1];
    P.fill(oval(cx, cy, 34, 19), { z: 14, col: [1.1, 0.5, 0.03], add: 1, soft: 22, a1: 0.18 * seen, wob: 0 });
    if (core > 0.05) {
      P.fill(oval(cx, cy + 1, 9 * core, 6.4 * core), { z: 14, col: [1.8, 1.05, 0.2], add: 1, soft: 5, a1: Math.min(1, 0.7 * glow), wob: 0 });
      P.fill(oval(cx + 4, cy - 0.5 + d * 0.5, 2.4 * Math.sqrt(core), 1.9 * Math.sqrt(core), 10), { z: 14, col: [2.5, 2.4, 2.1], wob: 0 });
    }
    P.fill(m([...edge, [606, 196], [586, 180], [556, 168], [532, 166]]), { z: 14, col: "#332b4e", wob: 0.3 });
    P.line(m(edge), [2, 7.4, 8.6, 6.4, 1.4], INK, { z: 14 });
    P.line(m([[540, 180], [531, 176], [522, 167]]), [4.6, 3, 0], INK, { z: 14 });
    const ridge = [[522, 157 - 0.3 * b, 1], [552, 163 + 0.2 * b], [584, 177 + d + 0.9 * b], [608, 196 + d * 0.5 + 1.1 * b], [626, 215 + 0.7 * b, 1], [629, 196 + 0.9 * b], [611, 174 + 1.1 * b], [580, 155 + 0.8 * b], [546, 147]];
    P.fill(m(ridge), { z: 16, col: d ? "#3a2e57" : "#5d5279", ink: INK, inkW: 1.8, wob: 0.3 });
    P.line(m(ridge.slice(0, 5)), [0, 3, 6, 6.4, 2], INK, { z: 16 });
  }
  // the crease between them
  const k = Math.max(0.2, 1 + 0.5 * brow);
  P.line([[622, 164], [628, 182 + 0.6 * b], [627, 200 + 0.6 * b]], [0, 3.8 * k, 0], INK, { z: 18 });
  P.line([[660, 162], [653, 180 + 0.6 * b], [654, 196 + 0.6 * b]], [0, 3.8 * k, 0], INK, { z: 18 });
  P.line([[640, 180], [642, 193 + 0.6 * b], [639, 205 + 0.4 * b]], [0, 2.4 * k, 0], INK, { z: 20 });
  P.line([[612, 154], [624, 164 + 0.5 * b], [629, 176 + 0.5 * b]], [0, 2.2 * k, 0], INK, { z: 18 });
}

// shut, long, both corners drawn down; no tooth shows. It presses flat when tight and opens on a dark hollow to speak
function mouth(P, { say = 0, tight = 0 }) {
  const drop = 17 * say, at = (pts) => pts.map(([x, y]) => [x, mix(y, 300, 0.6 * tight)]);
  // under the lower lip
  P.fill([[602, 311, 1], [620, 307], [640, 306], [662, 309], [680, 312, 1], [662, 314], [640, 312], [620, 314]].map(([x, y, c]) => [x, y + 0.8 * drop, c]), { ...on, z: 24, col: "#120a2a", a1: 0.7 });
  if (say > 0.06) {
    const maw = [[582, 302, 1], [598, 297], [620, 295], [640, 290], [660, 296], [682, 298], [697, 305, 1], [678, 303 + 0.75 * drop], [648, 303 + drop], [612, 301 + 0.85 * drop]];
    P.fill(maw, { z: 27, col: "#14050f", ink: INK, inkW: 2.6, wob: 0.3 });
    P.fill([[606, 299 + 0.8 * drop], [640, 296 + 0.6 * drop], [676, 299 + 0.75 * drop], [664, 330], [616, 330]], { z: 27, clip: maw, col: "#2e1630" });
    P.line([[596, 302 + 0.6 * drop], [616, 303 + 0.9 * drop], [648, 305 + drop], [678, 305 + 0.75 * drop], [692, 305 + 0.2 * drop]], [0, 3.4, 4.4, 3.4, 0], INK, { z: 27 });
  }
  P.line(at([[562, 318], [576, 305], [596, 298], [618, 296], [640, 290]]), [1.4, 4.8, 5.2, 3.4, 2.8].map((w) => w * (1 + 0.25 * tight)), INK, { z: 27 });
  P.line(at([[640, 290], [660, 296], [682, 298], [699, 305], [712, 318]]), [2.8, 4, 5.4, 5.8, 1.6].map((w) => w * (1 + 0.25 * tight)), INK, { z: 27 });
  if (tight) P.line([[608, 320], [640, 313], [672, 320]], [0, 4 * tight, 0], INK, { z: 27 });
  // the corner's dimple, the folds that run down to it
  P.line([[566, 316], [559, 324], [550, 327]], [3, 2, 0], INK, { z: 26 });
  P.line([[668, 264], [692, 273], [710, 290], [719, 308]], [0, 2.2, 3, 0], INK, { z: 27 });
  P.line([[716, 252], [732, 262], [740, 280]], [0, 2.6, 0], INK, { z: 24 });
  P.line([[620, 259], [601, 267], [584, 281], [573, 297]], [0, 1.6, 2.4, 0], INK, { z: 27, a1: 0.85 });
}

// one old scar, long healed: pale and raised, from the near corner of the mouth down over the jaw
function scar(P) {
  const q = [[702, 300], [713, 317, 1], [723, 321], [727, 335, 1], [740, 342], [748, 360]], bit = { z: 28, wob: 0.8 };
  P.line(q.map(([x, y, c]) => [x - 3, y + 2.6, c]), [0, 5, 6, 5, 4, 0], "#140c2a", bit);
  P.line(q, [0, 6, 7, 6, 5, 0], "#d6d0e8", bit);
  P.line(q, [0, 1.6, 2.2, 1.8, 1.4, 0], "#6d5c90", bit);
  for (const [a, b] of [[[721, 311], [709, 323]], [[733, 328], [719, 336]], [[745, 342], [732, 353]]]) P.line([a, b], [0, 3, 0], "#2a1c46", bit);
}

// hair-thin, uneven: bright on the side of the flame, lost in the shadow on the other
function whiskers(P, m) {
  for (const [q, w, col] of [
    [[[594, 261], [566, 250], [536, 252], [514, 268]], 1.9, "#a79fc4"],
    [[[588, 270], [552, 272], [520, 288], [502, 320]], 2.2, "#c3bcda"],
    [[[585, 279], [564, 290], [548, 310], [544, 338]], 1.6, "#6f658e"],
    [[[594, 283], [584, 296], [580, 312]], 1.3, "#6f658e"],
    [[[712, 252], [736, 240], [762, 240], [798, 252]], 2.4, "#effdff"],
    [[[714, 270], [744, 268], [774, 282], [796, 314]], 2.6, "#d5f3f8"],
    [[[690, 290], [712, 292], [736, 298], [762, 314]], 2, "#a5d3e0"],
  ]) P.line(m(q), [w, w * 0.8, w * 0.45, 0].map((v) => v * (P.strands ? 0.62 : 1)), col, { z: 34, wob: 0.3 });
}

// the flame's edge: one thin hard strip inside the near side's line
function rim(P, m) {
  P.line(m([[764, 318], [752, 336], [730, 354], [700, 372]]), [0, 4, 3.2, 0], RIM, { z: 3, wob: 0.4 });
}

// the eyes alone, burning out of a silhouette or out of the dark
function coals(P, { lid = 1, look = [0, 0], glow = 1 }) {
  if (lid < 0.15) return;
  for (const [m, d] of [[same, 3], [flip, 0]]) {
    const shape = (pts) => m(pts.map(([x, y, c]) => { const l = 201 + (x - 580) * 0.32; return [x, l + (y - l) * Math.min(lid, 1.3), c]; })).map(([x, y, c]) => [x + look[0], y + look[1], c]);
    P.fill(oval(m([[580, 201]])[0][0] + look[0], 201 + look[1], 34, 19), { z: 14, col: [1.2, 0.55, 0.03], add: 1, soft: 22, a1: 0.36 * glow, wob: 0 });
    P.fill(shape([[553, 188, 1], [568, 190 + d], [586, 197 + d], [602, 209, 1], [587, 209], [570, 204]]), { z: 14, col: [1.7, 0.92, 0.12], wob: 0.2 });
    P.fill(shape([[574, 198], [586, 200], [590, 206], [578, 205]]), { z: 14, col: [2.5, 2, 0.8], wob: 0.2 });
  }
}

export function head(P, pose = toSheet, o = {}) {
  const at = turned(pose, o), m = o.light < 0 ? flip : same, blow = gust(o), Q = toned(P, o), hair = o.hair !== false, mane = o.mane ?? 1;
  // mane below 1: the hair drawn in toward the skull, shorter
  const sway = mane === 1 ? blow : (x, y) => { const [X, Y] = blow(x, y); return [640 + (X - 640) * mane, 190 + (Y - 190) * mane]; };
  Q.with(at, () => {
    if (hair) Q.with(sway, () => hairBack(Q));
    // the heavy outer line: the head laid down fat in ink, and everything drawn over it
    Q.fill(JAW, { col: INK, ink: INK, inkW: 17, inkV: 0.6 });
    skull(Q, o, m);
    light(Q, m);
    lids(Q, o);
    mouth(Q, o);
    rim(Q, m);
    scar(Q);
    whiskers(Q, m);
    if (hair) Q.with(sway, () => hairFront(Q, o.veiled));
    // lit from the left, the hair takes the flame's edge on that side
    if (hair && o.light < 0) Q.with(sway, () => Q.line([[524, 190], [515, 150], [517, 112], [506, 76], [540, 84]], [0, 5, 4.4, 3, 0], RIM, { z: 24 }));
  });
  if (o.flat ? o.eyes : o.dim && o.eyes !== false) P.with(at, () => coals(P, o));
}

export const inHead = (P, draw, o) => P.with(turned(toSheet, o), draw);
// the same head at another size: what the shader measures in px (ink, soft edges, jitter) is scaled with it
export function weighted(P, { ink = 1, width = 1, soft = 1, wob = 1, step, skip = [], bare = [], strands } = {}) {
  const fit = (o = {}) => ({ ...o, step: o.step ?? step, inkW: o.inkW && o.inkW * ink, rimW: o.rimW && o.rimW * ink, shadeW: o.shadeW && o.shadeW * ink, soft: o.soft && o.soft * soft, jag: o.jag && o.jag * soft, wob: (o.wob ?? 0.8) * wob });
  return {
    strands,
    fill: (pts, o) => { if (!skip.includes(o.z)) P.fill(pts, fit(o)); },
    line: (pts, w, col, o) => { if (!bare.includes(o?.z)) P.line(pts, Array.isArray(w) ? w.map((v) => v * width) : w * width, col, fit(o)); },
    with: (fn, draw) => P.with(fn, draw),
  };
}

// the lid's edge when the eye is shut, by x, on the side that is not flipped
const CLOSED = [[522, 165], [535, 179], [549, 187], [564, 197], [582, 205], [594, 209], [603, 212], [615, 220]];
const closed = (x) => { const i = Math.max(1, CLOSED.findIndex(([a]) => a >= x)), [a, p] = CLOSED[i - 1], [b, q] = CLOSED[i]; return mix(p, q, clamp((x - a) / (b - a))); };

// close on both eyes, over the head already drawn: the iris built up ring by ring, the lid's shadow across it, the flame small in each
export function eyes(P, { lid = 1, pupil = 1, look = [0, 0], glow = 1, glint = true } = {}) {
  const step = 0.8, z = 14, lit = clamp(lid * 1.5) * glow, fall = (pts) => pts.map(([x, y, c]) => [x, mix(closed(x), y, lid), c]);
  for (const [side, m] of [[-1, same], [1, flip]]) {
    const open = m([...fall([[549, 182.6, 1], [564, 188], [582, 194], [594, 200]]), [603, 208.6 + 3 * Math.max(0, 1 - lid), 1], [590, 209.6], [574, 207], [561, 199 - 2 * Math.max(0, 1 - lid)]]);
    const [[ex, ey]] = m([[579, 199.5]]), cx = ex + look[0], cy = ey + look[1], r = 10.6, A = { z, clip: open, wob: 0.08, step };
    const at = (a, k) => [cx + r * k * Math.cos(a), cy + r * k * Math.sin(a)];
    if (lid > 0.12) {
      // amber light spilling out of the socket on to the skin
      P.fill(oval(cx, cy + 3, 36, 19), { z, col: [1.1, 0.45, 0.03], add: 1, soft: 19, a1: 0.2 * lit, wob: 0 });
      P.fill(open, { z, col: "#c76406", col2: "#3c1202", grad: [cx, cy + 9, cx, cy - 8], step, wob: 0.1 });
      P.fill(oval(cx, cy, r * 1.04, r * 1.04, 28), { ...A, col: "#5a1f02" });
      P.fill(oval(cx, cy, r * 0.93, r * 0.93, 28), { ...A, col: [1.1, 0.52, 0.02], col2: "#6a2002", grad: [cx, cy + 4, cx, cy - 8] });
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * 6.283 + 0.1 * (i % 3), below = Math.max(0, Math.sin(a));
        P.line([at(a, 0.36 + 0.06 * (i % 4)), at(a + 0.03, 0.66), at(a, 0.9 - 0.04 * (i % 5))], [0.1, 0.72, 0], i % 2 ? [1.7, 1.05 + 0.4 * below, 0.16] : "#762402", A);
      }
      P.line(Array.from({ length: 25 }, (_, i) => at((i / 24) * 6.283, 0.56 + 0.04 * (i % 2))), [0.45, 0.45], "#9a3c02", { ...A, a1: 0.8 });
      // the fire under the pupil, the hot lower crescent
      P.fill(oval(cx, cy + 0.6, r * 0.5, r * 0.6), { ...A, col: [2.1, 1.35, 0.18], soft: 1.5 });
      P.fill([[cx - r * 0.8, cy + r * 0.2, 1], [cx - r * 0.4, cy + r * 0.5], [cx, cy + r * 0.6], [cx + r * 0.4, cy + r * 0.5], [cx + r * 0.8, cy + r * 0.2, 1], [cx + r * 0.55, cy + r * 0.72], [cx, cy + r * 0.9], [cx - r * 0.55, cy + r * 0.72]], { ...A, col: [2.3, 1.7, 0.45], a1: 0.92 });
      // a slit drawn out to a candle's own point, and in the dark of it, small, the flame itself
      const wick = (w, top, foot) => { const y = (k) => cy + r * (top + (foot - top) * k), W = w * pupil; return [[cx, y(0), 1], [cx + r * W * 0.25, y(0.34)], [cx + r * W, y(0.73)], [cx + r * W * 0.7, y(0.94)], [cx, y(1)], [cx - r * W * 0.7, y(0.94)], [cx - r * W, y(0.73)], [cx - r * W * 0.25, y(0.34)]]; };
      P.fill(wick(0.26, -0.86, 0.6), { ...A, col: "#12030a", ink: "#3a0e02", inkW: 0.5 });
      P.fill(wick(0.095, -0.42, 0.4), { ...A, col: [0.16, 0.08, 0.72] });
      P.fill(wick(0.046, -0.1, 0.33), { ...A, col: [0.1, 1.25, 1.2] });
      // what the upper lid throws across the ball: one hard band
      P.fill(m(fall([[540, 176], [566, 186.5], [582, 193], [596, 201], [608, 214], [604, 212], [592, 202.6], [580, 197.6], [564, 191.6], [548, 185]])), { ...A, col: "#2a0b14", a1: 0.72 });
      // two lights off the wet of the ball
      P.fill(oval(cx + 4.3, cy - 1.6, 1.9, 1.5, 12), { ...A, col: [2.4, 2.3, 2.1] });
      P.fill(oval(cx - 4.6, cy + 4, 0.7, 0.6, 8), { ...A, col: [2, 1.9, 1.6] });
    }
    // the lids: heavy over, a thin wet edge under
    const edge = m(fall([[535, 177, 1], [549, 182.8], [564, 188], [582, 194], [594, 200.5], [603, 209], [613, 219, 1]]));
    P.line(edge, [0.4, 3, 4.4, 4.8, 4.2, 2.8, 0.3], INK, { z, step, wob: 0.15 });
    P.line(m([[603, 208.6], [590, 210], [574, 207.4], [561, 199.4], [553, 190]]), [1.6, 1.5, 1.3, 0.8, 0].map((w) => w * clamp(lid * 2)), INK, { z, step, wob: 0.15 });
    P.line(m([[599, 210.6], [589, 211.8], [576, 209.6], [566, 204]]), [0, 0.8, 0.7, 0].map((w) => w * clamp(lid * 2)), side < 0 ? "#7a5c86" : "#e2bc98", { z, step, wob: 0.1 });
    const up = 8 * (1 - lid);
    P.line(m([[545, 172.6], [562, 177], [582, 186], [598, 196], [610, 208]]).map(([x, y]) => [x, y + up]), [0, 1.3, 1.6, 1.2, 0], INK, { z, step, wob: 0.15 });
    P.line(m([[558, 210], [574, 215.6], [592, 216.4], [606, 213]]), [0, 1.1, 0.9, 0], INK, { z, step, wob: 0.15, a1: 0.85 });
    if (lid > 0.5 && glint) {
      // the glint as it lights: one hair-fine stroke out of each iris
      for (const k of [-1, 1]) P.line([[cx + k * 31 * glow, cy + 0.4], [cx + k * 11, cy + 0.5], [cx + k * 3.6, cy + 0.6]], [0, 0.75 * glow, 0.2], [2.2, 1.3, 0.3], { z, add: 1, a1: 0.75, wob: 0, step });
      P.fill(oval(cx, cy + 1, r * 1.5, r * 1.1), { z, col: [0.9, 0.42, 0.02], add: 1, soft: 10, a1: 0.3 * lit, wob: 0 });
    }
  }
}

// short fur that follows the form, only seen this close: drawn in small fans, gathered where one plane turns into the next
const TUFTS = [[560, 164, 9], [604, 156, 6], [646, 150, 6], [690, 160, 8], [722, 170, 6], [530, 196, 6], [526, 228, 7], [548, 246, 7], [590, 240, 5], [612, 224, 3], [668, 226, 3], [690, 243, 6], [724, 240, 7], [752, 222, 7], [752, 190, 5], [640, 178, 4], [566, 268, 5], [722, 268, 6], [748, 254, 6]];
export function pelt(P) {
  TUFTS.forEach(([tx, ty, n], j) => {
    for (let i = 0; i < n; i++) {
      const a = hash(j * 31 + i), b = hash(j * 17 + i + 900), x = tx + 22 * (a - 0.5), y = ty + 13 * (b - 0.5);
      const ang = Math.atan2(y - 252, (x - 640) * 0.9) + (i % 3 - 1) * 0.16, L = 6 + 7 * hash(j + i * 13), lit = x > 668 && y > 214;
      P.line([[x, y], [x + Math.cos(ang) * L * 0.5 + 0.8, y + Math.sin(ang) * L * 0.5], [x + Math.cos(ang) * L, y + Math.sin(ang) * L]], [0, 1.05, 0], lit ? (i % 3 ? "#f4f0fa" : "#857d9e") : i % 3 ? "#241b40" : "#584c7a", { z: 10, ...on, a1: 0.75, wob: 0.15, step: 2 });
    }
  });
}

// the close-up whole, on the sheet: camera near { x: 577, y: 250, zoom: 3.65 }
export function closeUp(P, o = {}) {
  head(weighted(P, { ink: 0.42, width: 0.56, soft: 0.45, wob: 0.3, step: 1.2, skip: [28], bare: [8], strands: true }), toSheet, { ...o, eyes: false });
  if (o.flat) { if (o.eyes) inHead(P, () => coals(P, o), o); return; }
  inHead(P, () => { pelt(toned(P, o)); eyes(o.dim && o.eyes !== false ? P : toned(P, o), o); }, o);
}

// the eyes from far off: no more than two coals
export function embers(P, { glow = 1 } = {}) {
  for (const [x, y] of [[578, 199], [702, 199]]) P.fill(oval(x, y, 30, 17), { z: 14, col: [1.3, 0.6, 0.04], add: 1, soft: 20, a1: 0.34 * glow, wob: 0 });
}
