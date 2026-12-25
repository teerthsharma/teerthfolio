// XNNPACK #10801: bound seal Aizen. The island cracks round the pup and turns over to his one eye. He sits; a swordsman comes, first in
// that eye, and the point stops at his collar. That was glass too: the chair is empty and he is behind the man. The straps go, one line
// opens the sky, a tower of glass drawers drops into the one it counted as full, and the black coffin shuts on the swordsman; the chair
// breaks back into the island. His shots are in cast/mirror-lord-film.js, the rest in cast/vane-*; this file times and shakes them.
import * as A from "../cast/mirror-lord-film.js";
import { load as loadChange, plate } from "../cast/vane-change.js";
import { EYE, PANE, PANE_END, load as loadGlass } from "../cast/vane-glass-close.js";
import { back, crack, load as loadPlace, towerShake } from "../cast/vane-glass-close-2.js";
import * as Glass from "../cast/vane-set-2.js";
import * as Out from "../cast/vane-set-3.js";
import * as Hall from "../cast/vane-set.js";
import { shake, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 17.5;
export const fps = 24;
const CRACK = 0.9, SEAT = 2.2, EYES = 3.35, CHARGE = 4.9, HIT = 6.72, SNAP = 9.65, HARBOUR = 10.25, FACE = 11.583, TOWER = 12.167, COFFIN = 13.417, AGAIN = 14.917, BACK = 15.5, HOME = 16.7;
const STILL = HIT + 6 / 24; // the impact drawings are over: nothing but his lid and the other man's arms until the pane breaks
const CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };

// the picture as paper and ink: uA over the level uK, uB under it
const STAMP = `uniform sampler2D uTex;
void main() { float l = dot(texture(uTex, vUv).rgb, vec3(.3, .59, .11)); o = vec4(mix(uB.rgb, uA.rgb, smoothstep(uK - .012, uK + .012, l)), 1); }`;

export async function load(F) {
  await F.loadPlates("pr-xnnpack-10801");
  Hall.load(F);
  Glass.load(F);
  Out.load(F);
  loadChange(F);
  loadGlass(F);
  loadPlace(F);
  A.load(F);
  F.shader("VANE_STAMP", STAMP);
}

// ---- the dock: the lens goes in to the pup ------------------------------------------------------------------------------------------
const WIDE = { x: 640, y: 360, zoom: 1 }, CLOSE = { x: 640, y: 614, zoom: 3.6 };
const lens = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), zoom: a.zoom * (b.zoom / a.zoom) ** k });
function dock(F, t) {
  if (t < 0.2 - 1e-6) { plate(F, t, false); return CLEAN; }
  const k = smooth(0.2, 0.78, t);
  plate(F, t, false, lens(WIDE, CLOSE, k));
  return { bloom: 0.3 * k, vig: 0.25 * k, grain: 0.018 * k, fringe: 0, sat: 1 };
}

// ---- 15.50: the chair breaks and turns over to the island. The picture is the one again() ends on ------------------------------------------
const again = (F, t) => A.chair(F, t, { u: 1 - 0.7 * smooth(AGAIN, BACK, t), open: 0.62 - 0.12 * smooth(AGAIN, BACK, t) });
const home = (F, t) => back(F, t, { seat: (G) => again(G, BACK - 1 / 24) });

// ---- the shots, in order: [start, draw] ---------------------------------------------------------------------------------------------
const SHOTS = [
  [0, dock], [CRACK, (F, t) => crack(F, t, { eye: A.eyeSide })], [SEAT, (F, t) => A.chair(F, t, { lost: 0.3 * (1 - smooth(SEAT, SEAT + 0.4, t)) })], [EYES, A.eye], [CHARGE, A.charge],
  [HIT, A.hit], [PANE, A.breaking], [PANE_END, A.behind], [SNAP, A.snap], [HARBOUR, A.harbour], [FACE, A.face], [TOWER, A.tower],
  [COFFIN, A.coffin], [AGAIN, again], [BACK, home], [HOME, (F, t) => { plate(F, t, false); return CLEAN; }],
];

// shakes on the hits; the tower's fall is its own
const HITS = [[SEAT, 12, 0.3], [CHARGE, 16], [5.275, 8], [6.65, 10], [PANE, 16], [PANE + 4 / 24, 14], [9.817, 30, 0.35], [10.333, 14, 0.14], [10.917, 12, 0.3], towerShake, [COFFIN, 16, 0.4], [14.2, 22, 0.2], [14.25, 16, 0.25], [14.5, 34, 0.3], [14.75, 18, 0.2], [BACK, 10]];
const within = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
// the holds that hold: the point in the air, the breath after the line, the glass home between his fingers, the plate at the end
const HOLDS = [[STILL, PANE], [PANE + 9 / 24, EYE], [10.417, 10.917], [BACK + 19 / 24, dur + 1]];

export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = within(t, HIT, STILL) ? shake(t, [[HIT, 24]]) : HOLDS.some(([a, b]) => within(t, a, b)) ? [0, 0] : shake(t, HITS);
  const look = shot(F, t);
  F.end({ t, bloom: 0.52, vig: 0.45, grain: 0.022, fringe: 0.004, ...look, ...(t >= SEAT && t < BACK && { grain: Math.max(look.grain ?? 0, 0.03) }) });
}
