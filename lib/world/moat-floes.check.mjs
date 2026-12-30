/* global console */
// node lib/world/moat-floes.check.mjs
// Warp's floes: afloat on the moat's west to south-west stretch, north of their dock; from every seed no two neighbours alike and the wave only moves outward.

import assert from "node:assert/strict";
import { LAND_COLLIDERS } from "./land.js";
import { CELLS, NEAR, SIDE, cellAt, colouring } from "./moat-floes.js";
import { MOTION } from "./motion.js";
import { PLACE_BY_ID, SOLID_PLACES, dockPoint } from "./places.js";
import { MOAT, waterGap } from "./river.js";
import { PHYSICS_COLLIDERS } from "./wild.js";

const { x: KX, z: KZ, radius, width, keep } = MOAT.ring;
const place = PLACE_BY_ID["pr-warp-2421"];
assert.equal(place.district.id, "moat");
assert.ok(Math.hypot(place.x - KX, place.z - KZ) > radius + width / 2 && place.x < KX && place.z > KZ, "Warp is not on the outer bank south-west of the ring");

assert.ok(CELLS.length >= 36 && CELLS.length < 120, `${CELLS.length} cells`);
CELLS.forEach((c, i) => {
  const at = `floe ${i} at ${c.x.toFixed(1)}, ${c.z.toFixed(1)}`;
  const turn = ((Math.atan2(c.z - KZ, c.x - KX) * 180) / Math.PI + 360) % 360;
  assert.equal(cellAt(c.x, c.z), i);
  assert.ok(turn > 125 && turn < 210, `${at} is off the west to south-west stretch`);
  assert.ok(waterGap(c.x, c.z) < -SIDE * 0.8 && Math.hypot(c.x - KX, c.z - KZ) > keep + SIDE, `${at} is not wholly on the water`);
  assert.ok(c.z < dockPoint(place).z - 2, `${at} is not north of the dock`);
  assert.ok(c.x > KX - 14.5, `${at} lies on the west shore`);
  for (const ice of LAND_COLLIDERS) if (ice.land === "moat") assert.ok(Math.hypot(c.x - ice.x, c.z - ice.z) > ice.radius + SIDE, `${at} runs into the moat's ice`);
});
assert.equal(cellAt(0, 0), -1);
// the pup swims straight from the dock to the seed floe: nothing solid on the way
const from = dockPoint(place);
const gapTo = (c) => Math.hypot(c.x - from.x, c.z - from.z);
const seed = CELLS.reduce((a, b) => (gapTo(b) < gapTo(a) ? b : a));
const dx = seed.x - from.x, dz = seed.z - from.z;
for (const c of [...SOLID_PLACES, ...PHYSICS_COLLIDERS]) {
  const u = Math.min(1, Math.max(0, ((c.x - from.x) * dx + (c.z - from.z) * dz) / (dx * dx + dz * dz)));
  assert.ok(Math.hypot(c.x - from.x - u * dx, c.z - from.z - u * dz) > c.radius + MOTION.sealRadius, `the collider at ${c.x}, ${c.z} stands between the dock and the seed floe`);
}
const xs = CELLS.map((c) => c.x);
assert.ok(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - dockPoint(place).x) < 1, "the field is not centred north of the dock");
const out = colouring();
for (let seed = 0; seed < CELLS.length; seed++) {
  colouring(seed, out);
  assert.equal(new Set(out.order).size, CELLS.length, "every cell is visited once");
  assert.equal(out.ring[seed], 0);
  out.order.reduce((last, i) => {
    assert.ok(out.ring[i] >= last, `the wave backtracks from seed ${seed}`);
    return out.ring[i];
  }, 0);
  for (let i = 0; i < CELLS.length; i++) {
    assert.ok(out.colour[i] >= 0 && out.colour[i] < 4, `colour ${out.colour[i]} from seed ${seed}`);
    for (const j of NEAR[i]) assert.notEqual(out.colour[i], out.colour[j], `cells ${i} and ${j} match from seed ${seed}`);
  }
}
console.log(`moat floes: ${CELLS.length} cells, every seed properly coloured`);
