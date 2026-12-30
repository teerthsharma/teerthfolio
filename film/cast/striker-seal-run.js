// The run, between the last hole and the kick: the camera a hand above the wet turf, two burning eyes far off in the black, then
// three bounds of a seal's gallop at the lens, turf and drops flying, a piece of the puzzle snapping into place at every slap.
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { blaze, BLUE, eyes, head, INK } from "./striker-seal.js";
import { pitch } from "./striker-seal-enemy.js";
import { fire, LOOK, piece, sod } from "./striker-seal-kit.js";

export const SLAPS = [0.27, 0.47, 0.7]; // s into the shot: the flippers hit the turf
// each bound: the head's height on screen, its middle, and the ground under it
const AT = [{ h: 74, x: 640, y: 374, floor: 420, roll: 0 }, { h: 90, x: 634, y: 380, floor: 450, roll: -0.12 }, { h: 220, x: 596, y: 366, floor: 540, roll: 0.14 }, { h: 290, x: 640, y: 300, floor: 610, roll: -0.08 }];
const PIECES = [[[318, 196, 40, -0.4]], [[1010, 226, 52, 0.45]], [[170, 420, 62, 0.25]]];
const LOOKUP = [0, -6]; // pupils up at the lens
const HAIR = 370; // the head's height on seal-head.js's sheet, with its hair

// in the air between two bounds for two frames: where he is (bound index, eased), how smeared
function step(t) {
  let i = 0, smear = 0;
  SLAPS.forEach((s, n) => { const u = ramp(s - 2.5 / 24, s, t); if (u > 0) { i = n + outCubic(u); if (u < 1) smear = 1; } });
  return { i, smear };
}
function place(t) {
  const { i, smear } = step(t), a = AT[Math.floor(i)], b = AT[Math.min(3, Math.floor(i) + 1)], u = i % 1;
  const last = SLAPS.findLast((s) => t >= s - 1e-6), age = last === undefined ? 9 : t - last;
  const q = Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], u)]));
  const squash = 0.16 * Math.exp(-age * 16), creep = 1 + 0.5 * Math.max(0, Math.min(age, 0.14));
  // three poses: left flipper flung forward, both down with the back arched over a low head, right flipper forward
  const n = SLAPS.filter((v) => t >= v - 1e-6).length, air = smear > 0;
  const paws = air ? ["air", "air"] : [["down", "down"], ["far", "rear"], ["down", "down"], ["rear", "far"]][n];
  const arch = !air && n === 2 ? 1 : 0, dip = air ? -34 : arch * 78;
  return { ...q, h: q.h * creep, y: q.y - (air ? Math.min(q.h * 0.45, 70) : 0) + squash * q.h * 0.2, smear, squash, paws, arch, dip };
}

// in the air a flipper lies back along the flank, its tip trailing past the top of him
function swept(P, m) {
  const at = (x, y, k = 0) => [640 + m * (x - 640), y, k];
  const q = [at(806, 520), at(918, 516), at(1006, 420), at(1040, 290), at(1074, 126, 1), at(1004, 168), at(1022, 92, 1), at(954, 196), at(920, 320), at(836, 424)];
  P.fill(q, { col: "#8d93b6", col2: "#161e48", grad: [1000, 140, 880, 480], hard: 0.55, ink: INK, inkW: 8, rim: "#8fdcff", rimW: 15, rimDir: [m * 0.9, -0.4] });
  for (const [a, b, c] of [[[1040, 160], [996, 270], [944, 350]], [[1008, 140], [974, 224], [934, 290]]]) P.line([at(...a), at(...b), at(...c)], [0, 7, 0], INK);
  P.line([at(836, 470), at(940, 430), at(986, 320)], [10, 17, 6], BLUE.base); P.line([at(836, 470), at(940, 430), at(986, 320)], [3, 5, 2], "#bfe8ff");
}
// one front flipper from the shoulder; m -1 mirrors it. far: flung at the lens, rear: still behind, air: swept back
const REACH = { down: [1, 1, 0], far: [1.46, 1.24, -0.04], rear: [0.66, 0.52, -0.14] };
function paw(P, m, kind) {
  if (kind === "air") return swept(P, m);
  const [sx, sy, turn] = REACH[kind], c = Math.cos(turn), n = Math.sin(turn);
  const at = (x, y, k = 0) => { const X = (x - 780) * sx, Y = (y - 430) * sy; return [640 + m * (140 + X * c - Y * n), 430 + X * n + Y * c, k]; };
  P.fill([at(760, 372), at(900, 420), at(1002, 520), at(968, 590), at(880, 540), at(770, 496)], { col: "#222a50", col2: "#05070f", grad: [800, 390, 960, 570], hard: 0.6, ink: INK, inkW: 7, rim: "#5fc8ff", rimW: 16, rimDir: [m * 0.5, -0.85] });
  const q = [at(930, 512), at(1010, 500), at(1086, 556), at(1152, 604), at(1190, 642, 1), at(1122, 636), at(1140, 668, 1), at(1064, 650), at(1064, 684, 1), at(996, 650), at(924, 612), at(900, 548)];
  P.fill(q, { col: "#8d93b6", col2: "#1a2250", grad: [1000, 510, 1040, 660], hard: 0.55, ink: INK, inkW: 7, rim: "#8fdcff", rimW: 13, rimDir: [m * 0.6, -0.8] });
  for (const [a, b, c] of [[[990, 540], [1060, 590], [1130, 626]], [[962, 572], [1010, 620], [1060, 650]]]) P.line([at(...a), at(...b), at(...c)], [0, 7, 0], INK);
  P.line([at(902, 448), at(950, 500), at(968, 588)], [10, 16, 8], BLUE.base); P.line([at(902, 448), at(950, 500), at(968, 588)], [3, 5, 2], "#bfe8ff");
}
// the whole seal from dead ahead, chest down: tail flukes kicked up behind, the hump of his back, both flippers, the burning head
function seal(P, t, { paws, arch, dip, stream }) {
  const up = (y) => y - 170 * arch * Math.min(1, Math.max(0, (360 - y) / 250));
  for (const m of [1, -1]) P.fill([[660 + m * 6, 128], [660 + m * 70, 36], [660 + m * 190, -34, 1], [660 + m * 158, 34], [660 + m * 204, 46, 1], [660 + m * 110, 96], [660 + m * 36, 160]].map(([x, y, c]) => [x, y - 170 * arch, c]), { col: "#3a4470", col2: "#070a1c", grad: [660, 140, 660 + m * 160, 0], hard: 0.6, ink: INK, inkW: 8, rim: "#5fc8ff", rimW: 17, rimDir: [m * 0.5, -0.85] });
  const hump = [[640, 108], [800, 138], [902, 232], [952, 372], [932, 496], [820, 566], [640, 590], [460, 566], [348, 496], [328, 372], [378, 232], [480, 138]].map(([x, y]) => [x, up(y)]);
  P.fill(hump, { col: "#1e2648", col2: "#04060f", grad: [640, 150, 640, 520], hard: 0.6, ink: INK, inkW: 9, rim: "#5fc8ff", rimW: 22, rimDir: [0, -1] });
  for (const m of [1, -1]) {
    P.line([[640 + m * 120, up(140)], [640 + m * 240, up(250)], [640 + m * 282, 396], [640 + m * 250, 520]], [8, 28, 30, 12], BLUE.base, { clip: hump });
    P.line([[640 + m * 140, up(152)], [640 + m * 256, up(260)], [640 + m * 298, 396]], [2, 8, 4], "#bfe8ff", { clip: hump });
  }
  P.fill([[520, 366], [640, 340], [760, 366], [744, 480], [640, 556], [536, 480]], { col: "#d8d2cc", col2: "#4c527a", grad: [640, 370, 640, 540], hard: 0.55, ink: INK, inkW: 7 });
  paw(P, -1, paws[0]); paw(P, 1, paws[1]);
  // the hair streams back: whatever stands above the brow is drawn out, up and apart
  P.with((x, y) => { const k = Math.max(0, 190 - y) / 190; return [640 + (x - 640) * (1 + stream * k * 0.75), y + dip - stream * 120 * k + 10 * k * Math.sin(t * 34 + x * 0.05), 1]; }, () => head(P, { t, burn: 1, look: LOOKUP, smooth: true, rim: "#8fe0ff" }));
}

// everything but the eyes falls into shadow and keeps a blue edge. uA.x: how deep, uA.y: smear toward uB.xy
const SHADE = glsl`
uniform sampler2D uTex;
vec4 at(vec2 uv) {
  if (uA.y <= 0.) return texture(uTex, uv);
  vec2 to = vec2(uB.x / 1280., 1. - uB.y / 720.); vec4 s = vec4(0);
  for (int i = 0; i < 14; i++) s += texture(uTex, mix(uv, to, uA.y * float(i) / 13.));
  return s / 14.;
}
void main() {
  vec4 t = at(vUv); if (t.a < .004) discard;
  vec3 c = t.rgb;
  float burning = smoothstep(.55, .85, c.b) * smoothstep(.6, .3, c.r / max(c.b, .01));
  vec3 night = c * vec3(.13, .19, .46) + vec3(.0, .006, .028) * t.a;
  c = mix(c, night, uA.x * (1. - burning));
  // uA.z: nothing of him but what burns and the edge of the hair (above uB.z)
  c = mix(c, vec3(.001, .003, .012) * t.a, uA.z * (1. - burning));
  float top = 1. - at(vUv + vec2(0, 8. / 720.)).a, side = max(1. - at(vUv + vec2(9. / 1280., 0)).a, 1. - at(vUv - vec2(9. / 1280., 0)).a);
  c += vec3(.08, .5, 1.2) * clamp(max(top, side * .6) * t.a, 0., 1.) * uA.x * (1. - uA.z * step(uB.z, (1. - vUv.y) * 720.));
  o = vec4(c, t.a);
}`;

// a slap: a ring of turf and drops opens from under the flippers and flies past the lens
function spray(P, t, front) {
  SLAPS.forEach((s, n) => {
    const a = t - s;
    if (a < -1e-6 || a > 0.3) return;
    const b = AT[n + 1], k = b.h / HAIR, far = 1 - Math.min(1, a / 0.3);
    if (!front) {
      for (const m of [1, -1]) {
        const x = b.x + m * 470 * k, R = (90 + 1500 * a) * k + 10, e = oval(x, b.floor, R, R * 0.2, 36);
        P.line([...e, e[0]], Array(37).fill(14 * k * far + 2), [0.3, 1.0, 2.0], { a1: far, wob: 6 });
      }
      return;
    }
    for (let i = 0; i < 16; i++) {
      const m = i % 2 ? 1 : -1, j = i + n * 20, ang = -0.15 - 1.5 * hash(j), v = (250 + 1700 * hash(j + 3)) * (0.25 + k);
      const d = v * outCubic(a * 2.2), dx = m * Math.cos(ang), dy = Math.sin(ang) * 0.8, x = b.x + m * 440 * k + dx * d, y = b.floor + dy * d + 1100 * a * a * (0.4 + k);
      const grow = 1 + 7 * a * hash(j + 9);
      if (i % 3) sod(P, x, y, (6 + 30 * k) * grow * (0.5 + hash(j + 5)), a * 9 * (hash(j + 1) - 0.5), j * 5, [dx, dy]);
      else {
        const q = (4 + 14 * k) * grow;
        P.line([[x - dx * q * 7, y - dy * q * 7], [x - dx * q * 2.5, y - dy * q * 2.5], [x, y]], [0, q * 0.4, q * 0.85], "#8fd4ff", { a1: 0.8, wob: 0 });
        P.fill(oval(x, y, q * 0.42, q * 0.42, 8), { col: "#eafaff", wob: 0 });
      }
    }
  });
}
function snapped(P, t) {
  SLAPS.forEach((s, n) => {
    const a = t - s;
    if (a < -1e-6) return;
    for (const [x, y, size, r] of PIECES[n]) {
      const u = outCubic(a / 0.09), k = size * (2.1 - 1.1 * u), glow = 1 - ramp(0.06, 0.2, a);
      piece(P, x, y, k, r * u + (1 - u) * 1.4, { lit: 1.1, tabs: [1, -1, 1, -1], edge: a < 2 / 24 - 1e-6 ? 3 : 0 });
      if (glow > 0) P.fill(oval(x, y, size * 2.4, size * 2.4), { col: [0.5, 1.1, 1.8], add: 1, soft: size * 1.6, a1: 0.35 * glow, wob: 0 });
    }
  });
}
// the last flipper comes up over the lens
function cover(P, t) {
  const u = ramp(0.78, 0.94, t);
  if (u <= 0) return;
  const e = u ** 1.6, x = mix(1180, 620, e), y = mix(900, 380, e), k = 0.7 + 3.4 * e, at = (a, b, c = 0) => [x + a * k, y + b * k, c];
  const q = [at(-130, 290), at(-190, 90), at(-210, -70), at(-196, -190, 1), at(-124, -120), at(-86, -226, 1), at(-20, -138), at(44, -228, 1), at(94, -130), at(172, -184, 1), at(190, -60), at(200, 90), at(130, 290)];
  P.fill(q, { col: "#141a3a", col2: "#01020a", grad: [...at(-60, -200).slice(0, 2), ...at(40, 80).slice(0, 2)], hard: 0.55, ink: "#01020a", inkW: 10, rim: "#5fc8ff", rimW: 26, rimDir: [-0.5, -0.85] });
  for (const [a, b] of [[-124, -110], [-20, -128], [94, -120]]) P.line([at(a, b), at(a * 0.6, b * 0.35), at(a * 0.35, 40)], [0, 14 * k * 0.6, 0], "#1f4fb0", { a1: 0.8 * (1 - ramp(0.84, 0.94, t)), wob: 0 });
  const black = ramp(0.89, 0.97, t);
  if (black > 0) P.fill([[-90, -90, 1], [1370, -90, 1], [1370, 810, 1], [-90, 810, 1]], { col: "#01020a", a1: black, wob: 0 });
}

export function run(F, t) {
  if (!F.air.WJ_RUN) { F.shader("WJ_RUN", SHADE); F.runner = F.g.target(F.paint.w, F.paint.h); }
  const q = place(t), dark = 1 - smooth(0.19, 0.29, t), k = q.h / HAIR;
  const near = smooth(0.15, 0.85, t), cam = { x: 640, y: 360, zoom: 1.02 + 0.06 * near };
  pitch(F, t, { hz: 392, glow: [q.x, q.floor], size: 90 + 420 * near, k: 1 - 0.45 * dark }, cam);
  F.cels((P) => {
    for (const x of [176, 1104]) {
      P.line([[x, 396], [x, 150]], [6, 3], "#0d1c55", { wob: 0 });
      P.fill([[x - 8, 150, 1], [x + 8, 150, 1], [x + (640 - x) * 0.3 + 120, 500], [x + (640 - x) * 0.3 - 120, 500]], { col: [0.02, 0.09, 0.3], add: 1, soft: 44, a1: 0.55, wob: 0 });
      for (let i = 0; i < 6; i++) P.fill(oval(x - 18 + 18 * (i % 3), 136 + 15 * Math.floor(i / 3), 6.5), { col: [0.9, 1.6, 2.2], wob: 0 });
      P.fill(oval(x, 143, 56, 34), { col: [0.08, 0.35, 0.95], add: 1, soft: 50, wob: 0 });
    }
    spray(P, t, false);
  }, cam);
  if (dark < 1) fire(F, t, q.x, q.y - q.h * 0.2, 0.2 + k * 0.95, 0.72 * (1 - dark), cam);
  // he rocks from one shoulder to the other, bound by bound
  const rc = Math.cos(q.roll), rs = Math.sin(q.roll);
  const rig = (x, y) => { const X = (x - 640) * k * (1 + q.squash * 0.5), Y = (y - 230) * k * (1 - q.squash * 0.5); return [q.x + X * rc - Y * rs, q.y + X * rs + Y * rc, k]; };
  // off the turf: his shadow stays on it, apart from him
  if (q.smear) F.cels((P) => P.fill(oval(q.x, q.floor, q.h * 1.05, q.h * 0.15), { col: "#000004", a1: 0.92, soft: q.h * 0.05, wob: 0 }), cam);
  const main = F.paint;
  F.paint = F.runner; F.g.clear(F.paint, [0, 0, 0, 0]);
  F.cels((P) => P.with(rig, () => seal(P, t, { ...q, stream: 0.35 + 0.65 * Math.max(q.smear, ramp(0.15, 0.75, t)) })), cam);
  F.paint = main;
  F.g.draw(F.air.WJ_RUN, F.paint, { uTex: F.runner, uT: t, uA: [mix(0.74, 1, dark), 0.07 * q.smear, dark, 0], uB: [q.x, q.floor - q.h * 1.1, q.y - q.h * 0.06, 0] }, "over");
  F.cels((P) => {
    // the two eyes burn over the shade: all there is of him at first
    P.with((x, y) => rig(x, y + q.dip), () => {
      for (const x of [575, 705]) P.fill(oval(x, 202, 78, 50), { col: [0.02, 0.24, 0.85], add: 1, soft: 44, a1: 0.55 + 0.35 * dark, wob: 0 });
      eyes(P, { burn: 1, look: LOOKUP });
      blaze(P, { t, burn: 1 });
    });
    if (dark > 0) for (const x of [575, 705]) { const [X, Y] = rig(x, 202 + q.dip); P.line([[X - 9, Y], [X, Y], [X + 9, Y]], [0, 5, 0], [0.9, 1.8, 2.5], { add: 1, soft: 3, a1: dark, wob: 0 }); }
    spray(P, t, true);
    snapped(P, t);
  }, cam);
  F.cels((P) => cover(P, t));
  const jab = SLAPS.reduce((v, s) => v + (t >= s - 1e-6 ? Math.exp(-(t - s) * 20) : 0), 0);
  return { ...LOOK, bloom: 0.62, vig: 0.5, zoomBlur: 0.02 * jab, zoomAt: [q.x / 1280, 1 - q.y / 720] };
}
