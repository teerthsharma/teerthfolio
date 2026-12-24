// The quality ladder against made-up frame sequences. Run: node lib/world/quality.check.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { TIERS, TOP, classify, dprFor, judge, judging, recall, remember, settled } from "./quality.js";

const RTX = "ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Laptop GPU (0x000028E0) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const UHD = "ANGLE (Intel, Intel(R) UHD Graphics (0x0000A78B) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const store = new Map();
globalThis.window = { localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } };

// A visit as Look.jsx runs it.
function visit(gpu = RTX) {
  return { gpu, tier: recall(gpu) ?? classify(gpu), cap: TOP, squeeze: 1, lost: null, cpuBound: false, now: 0 };
}
// One verdict of drei's monitor, `after` ms on; fps is its ten samples, or one figure for all ten.
function verdict(v, d, fps, after = 5500) {
  const samples = Array.isArray(fps) ? fps : Array(10).fill(fps);
  const now = v.now + after;
  const next = judge({ ...v, dpr: dprFor(v.tier, ...(v.screen ?? [1440, 900, 2]), v.squeeze) }, d, samples, now);
  if (next.tier !== v.tier || next.cap !== v.cap) remember(v.gpu, next.tier);
  if (next.lost) next.lost.at ??= now + 3000; // Look.jsx starts this clock when the monitor next mounts
  return { ...next, now };
}
const fresh = () => store.clear();

test("a rung is a pixel budget and nothing else, so a change of rung links no program", () => {
  for (const t of TIERS) assert.deepEqual(Object.keys(t), ["name", "mpx", "dpr"]);
  assert.deepEqual(TIERS.map((t) => t.mpx), [0.6, 0.9, 2.2, 3.7, 5.2]);
});

test("a 4060 with one slow spell at 60 Hz starts its next visit on its own rung", () => {
  fresh();
  let v = visit();
  assert.equal(v.tier, 3);
  v = verdict(v, -1, 38);
  assert.equal(v.tier, 2); // this visit pays for the spell; 60 Hz shows no headroom to climb back
  assert.equal(visit().tier, 3);
  v = verdict(v, -1, 47); // and a second spell
  assert.equal(v.tier, 1);
  assert.equal(visit().tier, 3);
});

test("a climb above the guess is remembered, and a failed one is not", () => {
  fresh();
  let v = verdict(visit(UHD), 1, 140);
  assert.equal(visit(UHD).tier, 2);
  v = verdict(v, -1, 40);
  assert.equal(v.tier, 1);
  assert.equal(visit(UHD).tier, 1);
});

test("idle at 30 Hz and a cutscene are not judged", () => {
  fresh();
  let v = visit();
  for (const [loop, cut] of [["demand", false], ["demand", false], ["always", true]]) {
    if (judging(loop, cut)) v = verdict(v, -1, 30);
  }
  assert.deepEqual([v.tier, v.cap, v.cpuBound], [3, TOP, false]);
  assert.equal(judging("always", false), true);
});

test("shader links after ready do not count: the monitor waits for them", () => {
  const list = (n, unlinked = 0) => Array.from({ length: n }, (_, i) => ({ isReady: () => i >= unlinked }));
  assert.equal(settled(list(174), 120, 3000), false); // new programs since the last look
  assert.equal(settled(list(174, 1), 174, 6000), false); // same count, one still linking
  assert.equal(settled(list(174), 174, 9000), true);
  assert.equal(settled(list(200, 5), 120, 30000), true); // capped: a world that never settles is still judged
});

test("a GPU that really is slow steps down and stays down", () => {
  fresh();
  let v = visit();
  for (const fps of [22, 34, 47]) v = verdict(v, -1, fps);
  assert.deepEqual([v.tier, v.cap, v.cpuBound], [0, 0, false]);
  v = verdict(v, 1, 200);
  assert.equal(v.tier, 0);
});

test("on the bottom rung the pixel budget shrinks and stays shrunk", () => {
  fresh();
  let v = { ...visit(), tier: 0, cap: 0 };
  for (const fps of [20, 25, 31, 39, 40, 40]) v = verdict(v, -1, fps);
  assert.ok(v.squeeze < 0.52, `squeeze ${v.squeeze}`);
});

test("a CPU-bound machine gets the rung back and stops stepping down", () => {
  fresh();
  let v = verdict(visit(), -1, 30);
  v = verdict(v, -1, 30);
  assert.deepEqual([v.tier, v.cap, v.cpuBound], [3, 3, true]);
  v = verdict(v, -1, 30);
  assert.equal(v.tier, 3);
});

test("a step that dropped effects but no pixels does not mark a slow GPU CPU-bound", () => {
  fresh();
  let v = { ...visit(), tier: 4, screen: [1920, 1080, 1] }; // T4, T3 and T2 all draw this screen at DPR 1
  for (const fps of [30, 32]) v = verdict(v, -1, fps);
  assert.deepEqual([v.tier, v.cpuBound], [2, false]);
});

test("a slowdown long after a step that bought frames is not read as CPU-bound", () => {
  fresh();
  let v = verdict(visit(), -1, 45); // T3 -> T2, which then holds 70 fps with no verdict
  v = verdict(v, -1, 38, 35000);
  assert.deepEqual([v.tier, v.cpuBound], [1, false]);
});

test("one hitch in the last sample does not mark a GPU-bound machine CPU-bound", () => {
  fresh();
  let v = verdict(visit(), -1, 35);
  v = verdict(v, -1, [45, 45, 45, 45, 45, 45, 45, 45, 45, 12]);
  assert.deepEqual([v.tier, v.cpuBound], [1, false]);
});
