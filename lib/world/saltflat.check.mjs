/* global console */
// node lib/world/saltflat.check.mjs
// The colouring on the Warp flats, from every seed: no two neighbours alike, 3 or 4 colours, and a wave that only moves outward.

import assert from "node:assert/strict";
import { CELLS, NEAR, cellAt, colouring } from "./saltflat.js";

assert.ok(CELLS.length > 40 && CELLS.length < 120, `${CELLS.length} cells`);
CELLS.forEach((c, i) => assert.equal(cellAt(c.x, c.z), i));
assert.equal(cellAt(0, 0), -1);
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
console.log(`saltflat: ${CELLS.length} cells, every seed properly coloured`);
