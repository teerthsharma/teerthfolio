# The domain and the hunts

The island has a second world under it, the domain: a place of block rock and lava, as wide as the island, where the pup wears two red horns. In the code it is `below`, or the Underside. Things run loose on top of the island. The story they tell is in [the design record](../design/2026-12-30-the-twelfth-seat-design.md); this page is how they are built.

## 1. One seal, two worlds

There is one seal, one camera, one physics step and one renderer. `ui.below` says which world they are in.

| Concern | The island | The domain |
|---|---|---|
| Physics (`stepSeal`) | `WORLD`: rim, river, road, loop, colliders | `BELOW_WORLD`: `flat: true`, colliders only |
| Ground (`heightAt`) | terrain | flat rock; the lava lies a block lower and is only drawn so |
| Places | `PLACES` | `BELOW_PLACES` (`data/underside.json`) |
| Sky, fog, lights | `Island.jsx` | the `NIGHT` palette in the same file |
| Map | `ui/Minimap.jsx` | `ui/BelowMap.jsx`, the seal always at its centre |
| Drawn by | `<Above>` in `Scene.jsx`, hidden below | `Below.jsx`, mounted on the first approach, shipped with the world's code |

## 2. Why nobody finds an edge

The domain is a flat torus, 232 m round in both directions: `PERIOD` in `lib/world/below.js` is twice `ISLAND_RADIUS`, and `scripts/check-story.mjs` fails if the two part. The seal does not walk on the torus: it walks on the plane that covers it, and `follow()` in `lib/world/below.js` keeps every place at the copy nearest the seal. When the seal is a whole period out, `setBack` returns it by exactly that period and `live.moved` records the step, so the camera, which adds it, does not move.

Anything that remembers a world position from one frame to the next compares it modulo `PERIOD`.

## 3. Crossing

`lib/world/crossing.js` runs inside the controller. The way down is open from the first second: within 4.6 m of the head statue in the hideout (which covers the red cloud) the pup is asked "Will you sell your soul?" (`ui.ask`, drawn by `components/world/ui/Soul.jsx`; the statue's eyes burn red). Yes, or Y, E or Enter, crosses at once. So does SEAL typed within 30 m of the hall (`spell`); a tap on that statue from inside the hall opens a field for it, which brings up a tablet's keyboard (`ui.word`). No, or N or Escape, is answered for 2 s, and the statue asks again only after the pup has been more than 7 m from the hall's centre. Walking away closes the question unanswered; coming up onto the cloud does not raise it until the pup has stepped away and back. It is not asked over a film or its credit card, a panel, the list, the Display popover, a trip or the finale. A place below picked from the Projects list is gone to without a question.

The way up is a seal that sits still for 1.1 s on Weddell's breathing hole. Either way `ui.crossing` shuts the iris (CSS, `.crossing`), the seal is carried, and the iris opens when `live.belowReady` says every material below has compiled, or after 12 s. `Below.jsx` builds the domain when the pup first comes within 30 m of the hall.

The story is kept in `localStorage` under `seal:story` and nowhere else. Three echoes home wake the statues' tongues (`lib/world/banter.js`); all eleven give the finale.

## 4. The hunts

`lib/world/echoes.js` moves eleven echoes; each has its own rule for getting away. `scripts/check-story.mjs` plays a pup against every one of them and fails if any cannot be caught, or is caught before it has done anything. An echo farther than 45 m from the pup is not simulated.

The first minute, for a visitor with no echo home. 3 s after the pup first moves, `greet` brings the first echo across the picture to a spot 10 to 14 m ahead that the screen shows and no building hides; where there is none (a phone, with the pup against the igloo) it waits. It looks, hops and calls, twice lets the pup within 7 m (or waits 6 s) and bolts 12 m, and then gets away in its own way from where it stands. No other echo is out meanwhile. After the first catch it runs to its seat along `planPath` and lights a lantern every 5 m; they stay until the pup has stood in the hall (`hall` in the stored story). No proximity film starts until the pup has once been 20 m from where it woke, within 14 m of that first echo, or while it greets or leads (`filmsHeld` in `lib/world/travel.js`); a trip from the list and the statue's play are not held.

The eleventh catch plays the finale once (`stepFinale` in `lib/world/story.js`, drawn by `components/world/life/Finale.jsx`): it waits for a free pup, holds through a panel, film or crossing, and leaves a trail of the eleven colours behind the pup. A reload shows the trail only.

`lib/world/events.js` is the director: one event at a time, never in a scene, a panel, a ride, the water or a crossing, and never the same one twice running. One already running holds its phase under a panel, a film or a crossing. The gull drops its letter only where the pup can swim straight to it. Both files are pure; `components/world/Hunt.jsx` applies what they return to the live seal, and `components/world/life/` draws them.

`scripts/check-story.mjs` also walks a seeded visitor who only wanders (from the spawn, place to place, chasing an echo for up to 12 s when one is ahead within 14 m) and holds the pacing to bars: an echo within 14 m by 25 s in 90% of visits, an event by 60 s in 95%, a first catch by 3 min and a third by 10 min in 60%, no 2 minutes of walking with neither in 90%, five of the six events in 15 min in 80%. `npm run check` runs 32 visits and `PACE_SEEDS=200` prints the medians. At 200 visits (node 25, on `3786e33` plus this check) the first event came by 60 s in 87.5% with 34 s of walking before it, and 97.5% with 30 s (median 50 s to 44 s). With Uriel on the island the wait is 29 s: 96.9% of 2,048 visits, against 95.5% with Uriel at 30 s and 95.4% without Uriel at 30 s (`f6381fc`), too near the bar for 32 visits to tell.

`lib/world/banter.js` is the talk: bystanders say the lines of `data/banter.json` as the pup goes by, one bubble at a time, never during a film, a panel, a crossing, an event or a chase, and after three catches a lit statue mutters its echo's line to a sitting pup. `components/world/life/Banter.jsx` draws it over one of the two who stand at every place, penguins on the island and small seals in the Underside (`components/world/below/Gossips.jsx`), keeps the bubble off the pup and the HUD, and starts nothing until both are in the picture. A place that has said everything is silent until the pup has been out of its reach.

## 5. The ground

`lib/world/hell.js` is the map: one cell a square metre, 232 x 232, four bytes each (lava, kind of rock, tone, distance to the shore). The floor, the props, the map in the corner and the checks all read it, so they cannot disagree. No lava lies under a place, a causeway or the arrival, and 20 to 45 % of the domain is lava; both are checked.

The floor is one plane and one shader (`components/world/below/Floor.jsx`), and it fills the screen, so its cost is the domain's cost. Over lava the view ray is walked down one block, to the wall or the surface it meets. `Scatter.jsx` stands the braziers, basalt, amber, fungus trees and lava falls, `Air.jsx` the embers, `components/world/seal/Horns.jsx` the horns.

Measured at `d7965b22` in Chrome on Intel UHD Graphics, 1440 x 900 at full resolution, High quality pinned (`look=3`), lowest and highest mean of six runs of 2 s:

| At | Frame |
|---|---|
| the arrival, `below&at=0,17` | 8.8 to 9.2 ms |
| the π₀ paper, `below&spawn=u-collapse` | 8.6 to 9.1 ms |
| open lava, `below&at=-60,60` | 7.5 to 8.1 ms |
| the island's start, `at=10,40` | 7.9 to 8.8 ms |
| the palm coast, `spawn=p-asmodeus` | 12.2 to 12.7 ms |
| the lighthouse, `spawn=p-uriel` | 15.6 to 18.2 ms |

The lighthouse is seen whole, from far back: 405 draw calls against about 160 elsewhere, and on Auto the game steps its look down there. A probe has to keep the pointer moving: after 30 s without input the game draws at half pace and `requestAnimationFrame` still fires at the display's rate, so an idle page reads 6 ms anywhere.

`Scatter.jsx` plants the same garden on every visit. `u-collapse`'s film was shot in it, so a new seed needs new plates.

## 6. What the domain does

Lava is the pup's: `seal.surf` (0 on rock, 1 out on the lava, `lavaAt` in `lib/world/hell.js`, smoothed in `stepSeal`) raises its top speed by 40 %, lengthens its glide and drives the rest: it sits a block low, its horns burn, it throws two breaking waves and a wake that crusts over to black (`components/world/below/surf.js`, one mesh bent along the pup's path in the vertex shader), and it leaps out at the shore (`stepRide`).

Five vents (`lib/world/vents.js`) are found by code on dry rock at the edge of lava lakes, outside the maze's square. They go off every 9 s, out of step, and throw a pup that is on one to a dry, clear spot by the next vent or a place, through `world.geyser`, which takes a list. `lib/world/hell-events.js` is a second director with the rules of `events.js`: a soul comet, a stampede of imps with a ball of magma, and a claw of basalt. The first comes after about 20 s of walking. `components/world/below/Hell.jsx` draws all of it in four instanced meshes. `scripts/check-story.mjs` plays the surf, every throw and the three events.

## 7. Addresses for a capture

| Address | What it does |
|---|---|
| `?play&below` | starts in the Underside; `&at=x,z` counts from its centre |
| `?play&echoes=n` | the first `n` seats are lit, for this page only |
| `?spawn=u-lab` | starts at a place, in whichever world it stands |
| `?play&debug` | adds `window.__event("fin")`: `star`, `shoal`, `fin`, `stampede`, `stutter` or `gull`; below, `comet`, `imps` or `claw` |

## 8. The maze

A 25 m walled maze, PAC-SEAL, stands 30 m east and 27 m south of the domain's centre, once per period, on rock kept dry and bare. Its rules are pure numbers in `lib/world/maze.js` (layout, walls, embers, imps, routing) and `components/world/below/Maze.jsx` draws them in four draw calls, hidden beyond 44.5 m. Inside it `stepSeal` takes a lower top speed and more grip (`MAZE_WORLD`). The walls are 0.85 m, and the pup is held 0.45 m further back from a wall between it and the lens, or the wall hides it. A clear is kept as `maze` in the story's saved key and puts a burning crown between the horns. `scripts/check-story.mjs` holds the rules.
