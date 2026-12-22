/* global console, setImmediate, URL, window */
// node lib/world/cutscene/prewarm-engine.check.mjs : the shared prewarm run in Node (film fetches and engine prepares work one dock
// near the seal, a film dock builds no R3F move), plus the source contracts of the two providers that only a browser can run.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

registerHooks({
  resolve(spec, ctx, next) {
    if (spec === "./Stage") return { url: "data:text/javascript,export const stageWarmObjects = () => null;", shortCircuit: true };
    try { return next(spec, ctx); } catch (e) {
      if (!spec.startsWith(".")) throw e;
      try { return next(`${spec}.js`, ctx); } catch { return next(`${spec}/index.js`, ctx); }
    }
  },
});
globalThis.window = {};
const root = new URL("../../../", import.meta.url);
const load = (p) => import(new URL(p, root));
const { registerEngineProvider, registerLoader, registerWarm, warmTick } = await load("components/world/cutscene/prewarm.js");
const { FILMS } = await load("lib/film/films.js");
const { PLACE_BY_ID } = await load("lib/world/places.js");
const { live, setUi } = await load("lib/world/store.js");

const gl = { getRenderTarget: () => null, setRenderTarget() {}, compileAsync: async () => {} };
const log = [];
const tick = (x, z) => { log.length = 0; live.seal.x = x; live.seal.z = z; warmTick(gl, {}, null); return log.join(); };
for (const id of ["a", "b", "far"]) FILMS[id] = {};
let jobs = [{ id: "a", x: 0, z: 0, radius: 5 }, { id: "b", x: 40, z: 0, radius: 5 }, { id: "far", x: 500, z: 0, radius: 5 }];
registerEngineProvider({ jobs: () => jobs, step: (id) => { log.push(id); }, drop: (id) => log.push(`drop ${id}`) });

assert.equal(tick(0, 0), "", "nothing is fetched or prepared before ready");
setUi({ ready: true });
assert.equal(tick(0, 0), "a", "only the nearest dock is worked");
assert.equal(tick(21, 0), "a", "a dock only 2 m closer does not take over");
assert.equal(tick(30, 0), "drop a,b", "walking on drops the old pick and works the new one");
assert.equal(tick(250, 0), "", "no dock within the lead: nothing is worked or dropped");
live.target = { x: 500, z: 0 };
assert.equal(tick(0, 0), "drop b,far", "the dock travelled to goes first, however far");
live.target = null;
live.seen.add("a");
assert.equal(tick(0, 0), "drop far,b", "a seen dock is skipped");
live.travelTo = "a";
assert.equal(tick(0, 0), "drop b,a", "a list trip replays a seen dock, so it is worked again");
live.travelTo = null;
live.seen.clear();
jobs = [];

// a dock with a film never has its R3F world built or its move loaded; a dock without one is the control
const made = [];
for (const id of ["p-nerve", "p-faraday"]) {
  registerWarm(id, () => { made.push(`world ${id}`); return {}; });
  registerLoader(id, () => { made.push(`move ${id}`); });
}
delete FILMS["p-faraday"]; // a dock with no film
const settle = () => new Promise((r) => setImmediate(r));
const nerve = PLACE_BY_ID["p-nerve"], faraday = PLACE_BY_ID["p-faraday"];
for (const ready of [false, true]) {
  setUi({ ready });
  for (let i = 0; i < 3; i++) tick(nerve.x, nerve.z);
  await settle();
}
assert.deepEqual(made.filter((m) => m.endsWith("p-nerve")), [], "no world and no move for a film dock");
tick(faraday.x, faraday.z);
await settle();
assert.deepEqual(made.filter((m) => m.endsWith("p-faraday")).sort(), ["move p-faraday", "world p-faraday"], "control: a dock without a film is built");
assert.ok(window.__warm, "capture probes still find the warm map");

const read = (p) => readFileSync(new URL(p, root), "utf8");
const film = read("components/film/FilmCut.jsx");
assert.match(film, /if \(!navigator\.connection\?\.saveData\) prefetch\(place\);/, "no film is prefetched under Save-Data");
assert.match(film, /Promise\.race\(\[srcs\.get\(dock\) \?\? source\(dock\)/, "an arrival with no prefetch, or half of one, streams the file instead of waiting for all of it");
assert.match(film, /PLACE_BY_ID\[SPAWN_PLAY\]/, "the spawn statue's film has a job too");
assert.match(film, /if \(!still\) return void play\(\);\s+v\.onloadeddata = \(\) => \{[^}]*t = Math\.max\(0, film\.home - 4\);/, "reduced motion does not hold one frame for the whole film");
assert.match(film, /if \(!over && !still\) live\.film = /, "the skipped-over cues do not fire in a burst");

const res = read("components/world/cutscene/moves/p-resolvent.jsx");
const warm = res.slice(res.indexOf("function warmCourt"), res.indexOf("function takeCourt"));
assert.equal(warm.match(/w\.gl\.render\(/g)?.length, 1, "one warm-up draw site");
assert.equal(warm.match(/\bdraw\(\)/g)?.length, 1, "called from one place");
assert.match(warm, /w\.gl\.compileAsync\([\s\S]*linked\.then\(\(\) => \{[\s\S]*\bdraw\(\);/, "the warm-up links without blocking and draws after the link");
assert.match(res, /h\?\.stop\(\);/, "an arrival takes the court off the warm-up layer at once, not when a link resolves");

console.log("prewarm-engine.check: ok");
