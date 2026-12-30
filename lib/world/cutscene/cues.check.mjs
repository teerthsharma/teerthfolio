/* global console, process */
// node lib/world/cutscene/cues.check.mjs: every cue of every film starts a source and opens its bus. Exit 0 when all do.
import { FILMS } from "../../film/films.js";
import { createVillains } from "./cues.js";

console.debug = () => {};
const fails = [];
let cues = 0, buses = [];
const param = () => ({ value: 1, peak: 0, ...Object.fromEntries(["setValueAtTime", "linearRampToValueAtTime", "exponentialRampToValueAtTime", "setTargetAtTime"].map((k) => [k, function (v) { this.peak = Math.max(this.peak, v); }])), cancelScheduledValues() {} });
const node = () => ({ gain: param(), frequency: param(), Q: param(), detune: param(), playbackRate: param(), connect() {}, disconnect() {}, start() {}, stop() {}, addEventListener() {} });
const ctx = { currentTime: 0, createGain: () => { const n = node(); buses.push(n); return n; }, createOscillator: node, createBufferSource: node, createBiquadFilter: node, createWaveShaper: node };

for (const [id, film] of Object.entries(FILMS)) for (const cue of film.cues ?? []) {
  cues += 1;
  const player = createVillains();
  player.attach(ctx, node(), {});
  buses = [];
  try { player.step(id, cue[0], true, () => ({ cues: [cue] })); } catch (e) { fails.push(`${id} ${cue.join(" ")}: ${e.message}`); continue; }
  if (!(buses[0].gain.peak > 0 || buses[0].gain.value > 0)) fails.push(`${id} ${cue.join(" ")}: silent, nothing opens its bus`);
}
for (const f of fails) console.log("FAIL", f);
console.log(`${cues - fails.length}/${cues} cues of ${Object.keys(FILMS).length} films sound`);
process.exit(fails.length ? 1 : 0);
