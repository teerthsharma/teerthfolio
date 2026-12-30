# The Twelfth Seat

A story that runs under the island, a hidden world it leads to, and things to hunt on the way.

## The story, told by showing

Epsilon-Hollow is a time loop: the seal returns every time, stronger. The hideout holds eleven cloaked stone seals round a red cloud. They are not strangers. Each is one earlier return of the pup, and each left an echo of itself loose on the island. The niche in its north wall is empty. Eleven seats are taken; the twelfth is the visitor's.

1. **The echo.** Soon after the first steps a translucent seal crosses the pup's path and runs. Chasing it is the tutorial. There are eleven, each with its own way of getting away.
2. **The ring wakes.** Every echo caught returns to its statue: its eyes and lantern light. The visitor finds this by walking into the hideout, or by following the caught echo, which streaks off toward it.
3. **The back door.** With three lit, the red cloud on the floor breathes. A seal that sits still on it for a moment sinks through. Superseded on 2026-12-31: the way down is open to everyone, and the head statue asks for it ([how it is built](../architecture/underside-and-hunts.md)).
4. **The Underside.** The other side of the ice. The sky is below: stars, light and whales move under a floor of black glass. Walk far enough in any direction and you come back to where you began, because the world is a flat torus. It is the loop, made into a place. The lab and the papers are here.
5. **The twelfth seat.** With all eleven caught, the empty niche fills: a twelfth statue, gold, wearing the pup's face.

No text explains any of this. Places carry names; panels carry facts.

## What goes where

| Place | Id | Where | What stands there |
|---|---|---|---|
| zstd #4724 | `pr-zstd-4724` | (-98, 14) | a natural press: two ice walls squeeze a stack of snow slabs; the right slab is dropped |
| Warp #2421 | `pr-warp-2421` | (-74, 6), the salt flat | the hexagons colour themselves in waves, no two neighbours alike |
| Asmodeus | `p-asmodeus` | (-55, -5) | a lab building: a carousel of eras that swings back to the one it needs |
| sigmoid | `p-sigmoid` | (-60, 24) | a lab building: an observatory whose instrument runs ahead of the thing it watches |
| The invitation | `ef-letter` | delivered by a news gull | a letter on the snow; it plays its own film |
| Sealvin Labs | `u-lab` | Underside (0, 0) | the headquarters: a glass dome with a seal's profile |
| SameWorld | `u-sameworld` | Underside | a snow globe holding the island |
| Alcyone-W | `u-alcyone` | Underside | a landscape under rain; basins fill and merge |
| Weddell | `u-weddell` | Underside | a breathing hole and a column of light: the way back |
| Baikal | `u-baikal` | Underside | a crystal lakebed that sonar reveals |
| Leopard Guard | `u-leopard` | Underside | a leopard seal at a gate |
| The paper on answer collapse | `u-collapse` | Underside | a pool of light folding to one point; it plays Caustic's second cutscene |
| The paper on latent topology | `u-latent` | Underside | two linked tori that never lose their holes |

Words come verbatim from `data/showcase.json` (island) and `data/underside.json` (Underside). Neither the hidden world nor its places are locked away from readers: `/projects/<id>` and the server-rendered copy carry all of them, and the project list shows them once the door has opened (since 2026-12-31, from the first visit).

## Interfaces

- `lib/world/story.js`: the eleven seats, what is caught, when the door opens. Kept in `localStorage`.
- `lib/world/below.js`: the Underside. The seal walks the universal cover, so its own position never jumps; `follow()` moves every place to the image nearest the seal. Period 132 m, origin (4000, 0), which no walk from the island reaches.
- `ui.below` hides the island and shows the Underside; `ui.crossing` closes and opens the iris between them.
- `live.door` is 0 to 1, how far the red cloud has opened.
- `live.echo` holds the last catch: `{ n, seat, x, z, at }`.

## Hunts and events

One director (`lib/world/events.js`) picks at most one event at a time, never during a scene, a panel, a ride or a throw, and never the same one twice in a row.

| Event | What happens | What the visitor does |
|---|---|---|
| Falling star | a star comes down near the pup | reach it before it fades |
| Fish run | a shoal leaps across the snow | hunt it; each fish is speed |
| The fin | something circles under the ice, then breaks through | be hunted; dodge |
| Penguin stampede | a column runs past, something behind it | ride it or bowl it |
| The stutter | the last seconds run backwards | an echo is left where the pup was |
| News gull | a gull drops the letter | open it |

## The two films

- **The invitation** (`ef-letter`): One Piece. A news gull, a poster, a straw hat.
- **Answer collapse** (`u-collapse`): Naruto, the same war as Caustic's first film. The Infinite Tsukuyomi: everyone dreams one answer, and the seal counts how many of them must be wrong.

## Bars

- `npm run check`, `npm run check:docs` and lint pass.
- The island's first load pays for none of it: the Underside is a chunk of its own, fetched at the hideout.
- Every new view is captured and looked at beside the live site's.
