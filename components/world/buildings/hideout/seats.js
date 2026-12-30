// Who sits where: the eleven members' own colours and where each seat and its lantern are, in hall-local metres
// (x east, z south, origin at the hall's centre; lib/world/hideout.js STATUES is the ring).

import { Color } from "three";
import { HIDEOUT, STATUES } from "../../../../lib/world/hideout";

export const GLOW = ["#b98cff", "#72b4ff", "#ff2f3c", "#25e6e0", "#ffd028", "#ff7648", "#ff4aa8", "#3dff86", "#ff9614", "#b4ff30", "#ecea70"];

// drawn turned most of the way to the lens (collision is a circle), so every face is seen
export const SEATS = STATUES.map(([x, z, face], i) => ({ x: x - HIDEOUT.hall.x, z: z - HIDEOUT.hall.z, face: face * 0.3, s: i === 0 ? 1.14 : 1, glow: new Color(GLOW[i]) }));

export const NORTH = -Math.PI / 2;
export const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
// seats run 0, +1, -1, +2, ... from the head; each lantern hangs in the gap on the far side of its seat from the head
export const sideStep = (i) => (i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2));
// the southern ones stand on the floor: hung, their bulbs would cross the faces behind them
export const LAMPS = SEATS.map((_, i) => {
  const k = sideStep(i);
  const d = k === 0 ? -0.25 : k * 0.5 + Math.sign(k) * 0.25;
  const [x, z] = polar(NORTH + d, 4.78);
  const stands = Math.abs(d) > 2;
  return { x, z, stands, y: stands ? 0.62 : Math.abs(d) > 1.6 ? 2.7 : 2.95 };
});
export const RING_R = 2.72; // the channel of red light round the floor
