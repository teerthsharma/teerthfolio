// node film/fx.check.mjs: the laws of act(): planted feet, a held pose reached, a wind-up the other way, far parts late
/* global console */
import assert from "node:assert/strict";
import { act } from "./fx.js";
const o = { x: 0, foot: 100, top: 0, breath: 0, wind: 0, keys: [[0, 0, 0, 0], [1, 0.2, 0, 0]] }, at = (t, x, y) => act(t, o)(x, y);
assert.deepEqual(at(0.5, 5, 40).slice(0, 2), [5, 40], "nothing moves before a key");
for (const t of [0.9, 1.1, 3]) assert.deepEqual(at(t, 10, 100).slice(0, 2), [10, 100], "the feet stay planted");
assert.ok(Math.abs(at(4, 0, 0)[0] - 20) < 0.1, "the pose is reached");
assert.ok(at(0.93, 0, 0)[0] < -1, "it winds up the other way");
assert.ok(Math.max(...[1.1, 1.2, 1.3, 1.4].map((t) => at(t, 0, 0)[0])) > 21, "it overshoots");
assert.ok(at(1.09, 60, 50)[0] - 60 < at(1.09, 0, 50)[0], "what is far from the body arrives late");
console.log("fx.check: ok");
