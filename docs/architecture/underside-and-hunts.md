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

`lib/world/crossing.js` runs inside the controller. A seal that sits still for 1.1 s on the open cloud in the hideout, or on Weddell's breathing hole, crosses: `ui.crossing` shuts the iris (CSS, `.crossing`), the seal is carried, and the iris opens when `live.belowReady` says every material below has compiled, or after 12 s. On the island the cloud waits while the finale is due or playing.

The cloud opens at three echoes (`OPEN_AT` in `lib/world/story.js`). The story is kept in `localStorage` under `seal:story` and nowhere else.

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

Measured in Chrome on Intel UHD Graphics at 1440 x 900, High quality pinned, mean of 4 s:

| At | Before the textures | Now | Without the floor |
|---|---|---|---|
| Sealvin Labs, `at=0,20` | 25.8 ms | 11.2 to 12.0 ms | 6.2 ms |
| the paper, `at=-40,24` | not measured | 9.8 to 10.0 ms | 6.1 ms |

On Auto the first version fell to tier 1 at 0.83 of the resolution; now it stays on High at full resolution. The island itself runs at a median 6.1 ms there, the same as the live site at `b7e8e35`. The display refreshes at 165 Hz, so 6.1 ms is the floor of the measurement.

`Scatter.jsx` plants the same garden on every visit. `u-collapse`'s film was shot in it, so a new seed needs new plates.

## 6. Addresses for a capture

| Address | What it does |
|---|---|
| `?play&below` | starts in the Underside; `&at=x,z` counts from its centre |
| `?play&echoes=n` | the first `n` seats are lit, for this page only |
| `?spawn=u-lab` | starts at a place, in whichever world it stands |
| `?play&debug` | adds `window.__event("fin")`: `star`, `shoal`, `fin`, `stampede`, `stutter` or `gull` |
