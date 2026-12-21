// Builds the two geometries that cost the main thread over a second, and hands their buffers over without a copy.
import { buildStone } from "./parts/mujorush-build";
import { buildTerrain } from "./parts/terrain-build";

const pack = (g) => ({
  index: g.index && [g.index.array, 1, false],
  attributes: Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, [a.array, a.itemSize, a.normalized]])),
});

function send(name, value) {
  const buffers = new Set();
  for (const g of Object.values(value).flat()) for (const [a] of [g.index, ...Object.values(g.attributes)].filter(Boolean)) buffers.add(a.buffer);
  self.postMessage({ name, value }, [...buffers]);
}

send("terrain", buildTerrain().map(pack));
const stone = buildStone();
send("stone", { ...Object.fromEntries(["stone", "inlay", "gems"].map((k) => [k, pack(stone[k])])), glows: stone.glows.map(pack) });
