# Thirteen films and a talking island

The new places get their scenes. With the letter (`ef-letter`) that makes fourteen: two papers, three projects, two merged fixes, the way down and the way up between the worlds, the prize of the Loop, three places of the lab, and the invitation.

| Film | Place | Style, one per film | The seal is |
|---|---|---|---|
| `p-sigmoid` | sigmoid | Demon Slayer: the Transparent World | the boy with the earrings |
| `p-asmodeus` | Asmodeus | The Devil Is a Part-Timer! (issue 47) | the demon lord in a crew cap |
| `p-uriel` | Uriel | The Seven Deadly Sins: the sun in the palm | the pride of the morning |
| `u-collapse` | the first paper, painted again | Detective Conan | the small detective whose glasses flash |
| `u-latent` | the second paper | the living blackboard | Sealbert Einseal |
| `crossing` | hideout to Underside | One Piece: the dive | the captain of the letter, on his first voyage |
| `crossing-up` | Underside to hideout | The Misfit of Demon King Academy | Sealnos Voldiseal, whose purple eyes unmake the wall |
| `pr-warp-2421` | Warp #2421, on the NVIDIA moat | Star Wars | Sealda, against Penguin Vader |
| `pr-zstd-4724` | zstd #4724, on the palm coast | Harry Potter | Sealbus Sealburdor |
| `loop-awakening` | the Loop, after three clean rides | Genshin Impact: the Geo Archon | Zhongli, farming aura |
| `u-sameworld` | SameWorld | Psycho-Pass | the enforcer with the judging gun |
| `u-alcyone` | W-JEPA | Blue Lock | the striker who sees the whole field |
| `u-leopard` | Leopard Guard | Evangelion | the armoured giant behind the field |

## Global constraints

1. **Opens and closes on the playable pup.** The first second is the plate of its own place (`F.loadPlates("<dock>")`), pushing in on the pup. The last shot is the pup again, whole and upright, dissolving into the live picture with `homeward` (`film/cast/hero-kit.js`). The change into the hero and the change back both happen on screen.
2. **A seal parody, understood at first sight.** The site's own grey seal with a cream belly dresses up as the character: a handful of broad cues in hair, eyes, clothes and the one prop, each in this site's own drawing. A stranger who knows the show gets the joke from one still. Poses, places and story are the film's own; no frame, emblem, music or dialogue of the show is copied. A hero without the cues fails.
3. **Aura over cheer.** The hero is still, lidded and sure of itself; it is the strongest one there. The enemy is its victim, never the owner of the power.
4. **Close-ups.** Faces, eyes, flippers, the prop, one huge place. The seal is large in frame. A lit full body in a wide shot reads as a doll; a silhouette does not.
5. **Anime language.** Anticipation, smear, impact frames, held poses, cut on action. One hit of the film is the biggest and the rest build to it. Something changes on screen at least every 1.5 s.
6. **Colour.** One saturated signature palette per film, never washed out, light against dark at every beat.
7. **Words.** Bubbles sit in the lower half (`y` 0.78 to 0.84), at most five, each readable at 0.05 s a character. Facts are quoted below and are used as written: no other number, name or claim. No real brand, logo or lettering in the picture.
8. **Hand-written GLSL and JS only.** No image, model or sound files, no generated art. `draw(F, t)` depends on `t` alone.
9. **Files.** A film owns `film/scenes/<dock>.js`, its own new `film/cast/<name>*.js` and `lib/film/<dock>.js`. Kits are imported, never edited. `lib/film/films.js` belongs to the wiring task.
10. **Manifest.** `dur, home, still, bubbles, credit { t, text, sub }, cues`, cues only from `lib/world/cutscene/cues.js`, in order. Length 15 to 19 s, except `crossing` and `crossing-up`, 9 to 11 s.
11. **No anime twice.** A show that another film already uses is not used again; the captain of the letter is the one hero who returns, in `crossing`, because it is his voyage. Gurren Lagann is not used at all.
12. **Jokes.** Any film but `u-leopard` may swap one of its lines that carries no fact for a joke in the hero's own voice, with a seal, fish or penguin in it ("Would you like krill with that?"). The hero says it with a straight face. Facts stay as written.
13. Comments: at most two lines per sixty. Colour encodes the story, not decoration.

A film passes when its contact sheet can stand beside `p-epsilon-hollow` and `spawn-seal` without being the weak one, and all of the above hold.

### Task 1: p-asmodeus, The Devil Is a Part-Timer!

The project: a bank of small models, one per stretch of time. It answers from one while the pattern holds, and switches back to an earlier one when that pattern returns.

Hero: Sadao Maou as a seal. First form: red and dark crew shirt, visor cap, messy dark hair, a tired polite smile. True form: two curved horns (one broken short), long black hair, slit red eyes, a high-collared black cloak lined in deep red with gold clasps, larger than the frame. Studio language: thin clean line, two-tone cel, a saturated night city, sodium orange against cold blue, a hard red key on the demon.

1. The pup on the warm sand of the new coast; its shadow on the ground grows two horns.
2. A burger counter at night, close: the cap, the smile, flippers squaring a tray. The street outside goes red, a tray rattles.
3. The enemy, close: a winged seal with a purple fringe and a smirk, black feathers, over a broken overpass. It has come before.
4. Fear leaves the windows of the city as red motes and runs to the crew seal. The visor's shadow drops over the eyes. They open red.
5. The return, in three drawn steps: horns, hair, cloak. The cap stays on for the first two, then burns off. Portrait, held.
6. Behind him a row of dark thrones, each with an earlier shape of him; one lights and his outline snaps onto it. That is the project: he goes back to the one that already knows.
7. One flipper lifts. The feathers stop in the air. One blow, the biggest hit of the film, and the winged one is gone past the moon.
8. The city mends itself backwards, slab by slab, as he turns away; the cloak folds up into the crew shirt; the cap lands on his head; the pup.

Lines: "Welcome. I will be right with you." / "You again." / "I do not relearn. I remember." / "11× lower regret than the best baseline, 10/10 fresh seeds."
Credit: `Asmodeus`; sub `When an old pattern returns, it remembers instead of relearning.`

### Task 2: p-sigmoid, Demon Slayer

The project: measuring the shape of a trained model's activations as a state, and rolling that state forward with one ridge solve instead of a second network.

Hero: Tanjiro as a seal. Dark burgundy hair swept back, the flame mark on the brow, hanafuda earrings with a rising sun, green and black checked haori, a black blade. Lidded, kind, unstoppable. Studio language: a night forest in snow lit by the moon; the blade's path as a woodblock print, thick black contour round flat bands of water, then of fire, over soft deep air.

1. The pup on the warm sand of the new coast; a wave runs up past it and does not run back: it stands up as a ribbon of drawn water and wraps it.
2. Eyes, close: the mark burns in. Portrait, held, earrings swinging.
3. The enemy, close and huge: a demon of many grasping hands coming through the trees at the lens.
4. The Transparent World: all sound and colour drop out. The demon turns to glass; inside it only its shape is left, a few nested glowing loops and one bright thread.
5. The heart of the film: a pale outline of where the demon will be opens ahead of it, before it has moved. Then it moves, and fits the outline exactly. Twice; the second time the hero is already standing there.
6. One breath. One stroke: water turns to fire along the blade, a dragon's circle that fills the frame, the biggest hit.
7. The demon comes apart into sparks and the snow falls through them. The blade goes home; click.
8. The ribbon unwinds and is a wave again, running back down the sand; the pup.

Lines: "It has not happened yet." / "I only need its shape." / "0.855 read from the shape. 0.469 for the control." / "One solve."
Credit: `sigmoid`; sub `Predicting a neural network's next activations from their shape`

### Task 3: u-leopard, Evangelion, as cosmic horror

The project: Leopard checks every proposed change to an MoE router and keeps it only if it helps more prompts than it hurts. A bad update never reaches the weights.

The owner's word on this one: a bold target, "I want the cosmic horror to etch for real". It has to stay in the head after the site is closed. Dread first, power second. What makes it work: silence and slowness; a thing too large for the frame, never seen whole; beauty that is wrong, symmetry that moves when it should not, geometry that folds the way matter does not; ordinary small things (a power line, a lit window, a stopped railway crossing) under it; the cut held one second longer than is comfortable. No blood, no gore, no jump scare.

Hero: a seal inside Unit-01's armour. Violet plates, acid green panels, the single long horn, eyes lit under a heavy brow, the jaw clamp. A small round leopard-spotted emblem on the shoulder is the lab's own touch. Studio language: hard black shadow, a red sea under a black sky, near-stills with one thing moving, black and orange warning hexagons with no lettering.

The enemy, an Angel of this film's own making: far up, a perfect pale ring from horizon to horizon. Inside it a sphere of black and white bands that turn against each other. The bands are rows of closed eyes. When it looks, it opens like a flower that has no last petal, and every petal is the same face without a mouth.

1. The pup on the black glass. Every star under the glass goes out, one by one, in order, toward it. The last one is an eye.
2. The red sea, dead flat. A small town, one lit window, a railway bar blinking without sound. The reflection in the water shows the ring; the sky does not have it yet. Hold. Then it does.
3. The thing turns. The bands stop. All the eyes open at once and look at the lens. Two full seconds, almost still.
4. Something stands up out of the sea in front of the town with its back to us: shoulders, horn, the lights along the spine coming on one by one. Its eye, close, enters from the edge of the frame.
5. The flower opens and rains: thousands of black spears without a sound, falling slowly because they are far away and enormous; a few are gold.
6. The first one stops a metre from the lens. Octagons of orange light open from the point of contact, ring after ring, to the edges of the frame. Sound comes back here. The greatest frame.
7. Black spears stop and break by the hundred; each gold one is let through and becomes a light on the armour. The thing leans down until its face is the whole sky, and the field bends inward toward us.
8. The jaw clamp breaks. The roar. Both flippers go into the field, tear it into a blade of light and drive it up: the biggest hit. The eyes close in a wave from the wound outward, like lamps in a city going dark. A cross of white light stands on the horizon to the top of the sky.
9. The sea is flat. The window in the town is still lit. The armour's lights dim and it folds down into the pup; the stars under the glass come back, all but one.

Lines: "Halt." / "Each one is judged." / "65,536 updates, gated in 2.8 ms." / "A bad update never reaches the weights."
Credit: `Leopard Guard`; sub `a gate for MoE training stability.`
Length 18 to 21 s.

### Task 4: u-latent, Sealbert Einseal

The paper: "Topology Is All You Need in Latent Spaces: Exact Predictive Shape from Hamiltonian Rollouts to Zeta Arithmetic", with Aman Bhardwaj. The results concern exact task sufficiency, not the performance of a trained model.

Hero: Sealbert Einseal, the seal as Albert Einstein: a storm of white hair standing out from the head, a full grey moustache over the muzzle, heavy soft brows, dark kind eyes with folds under them, a baggy grey sweater, a stub of chalk in the flipper. Named from one still by anyone. Not a cartoon professor: quiet, amused, the strongest mind in the room. Style: chalk on slate that becomes real space. Near-black slate, chalk white with grain and dust, one gold for light, one violet for depth; real glow only where chalk has turned into the thing it drew. No written equation and no invented formula; the letter ζ may appear, because it is in the title.

1. The pup on the black glass; chalk dust falls like snow and a chalk circle draws itself round it.
2. Out of the dark, close: the white hair opens like a corona round an eclipse, then the brows, the moustache, the eyes. Portrait, held, chalk raised.
3. A blackboard with no edges. One stroke makes a grid. He taps it once: the grid sinks under a chalk sun, stops being a board and is space, and chalk planets roll round it on closed paths that go gold.
4. The enemy: a storm of smeared, half-erased scribble pours over the sky, pulling everything out of shape. Paths stretch, planets shear. He has not moved; only the hair has.
5. He shuts his eyes. Size, place and angle peel off everything, layer by layer. What was a planet's path, a ring, a coil of ζ: each is one loop with one hole, turning in the dark. The loops did not break. This is the heart of the film.
6. One stroke of chalk on the storm: anticipation, contact, the biggest hit. The stroke closes into a circle and is a black hole; light bends round it in a gold ring and the storm runs into it as one long thread.
7. Silence. The gold ring lies on his flipper. For eight frames, a flat black and white photograph: the tongue out.
8. The chalk falls as stars under the glass; the hair settles; the pup.

Lines: "Bend it. Stretch it." / "What is left is the shape." / "Topology is all you need." / "Exact predictive shape."
Credit: `Topology Is All You Need in Latent Spaces · arXiv:2612.32411`; sub `with Aman Bhardwaj`

### Task 5: crossing, One Piece

The first time the red cloud in the hideout opens, the pup goes through it. 9 to 11 s, no facts. It opens on the plates of `crossing` (the hall, the pup beside the open cloud) and ends on the plates of `crossing-below` (the pup on the black glass of the second world), so the two worlds join without a cut.

Hero: the captain of `ef-letter`, the same drawing: import `film/cast/straw-seal*.js`. The letter made him a captain; this is his first voyage, and the way down is a dive with a coated ship. Studio language: thick confident ink, sail white and straw yellow over a blue that falls to indigo, huge shapes, spray, speed lines.

1. The eleven statues; the cloud under the pup turns, and is a whirlpool of blue light that lights them all from below.
2. A ship's bow comes up through the cloud with the pup on it, a round seal's head with a mane of sun rays for a figurehead. The straw hat drops onto the head in close-up; the change; portrait, lidded, held.
3. A skin of soap light closes over the whole ship, mast to keel, and rings once.
4. One flipper points straight down. The ship tips over the edge of the world: the biggest hit. The dive: ropes, spray and hat brim streaming up past the lens.
5. The deep, blue to indigo. Something the size of a mountain opens one eye beside the ship, very slowly. He does not look at it.
6. Light ahead: roots of green and violet light, then stars, below. The ship goes through the surface of the second world from underneath; the bubble bursts in one ring.
7. The spray falls as stars; the hat goes up with the wind; the pup on the black glass.

Lines: "There is another sea under this one."
Credit: `Sealvin Labs`; sub `An independent AI research lab.`

### Task 6: u-sameworld, Psycho-Pass

The project: a world model evaluation benchmark. It flags objects that vanish, merge or split and answers CERTIFIED, VIOLATION or REFUSED.

Hero: Kogami as a seal. Untidy black hair over one eye, black suit, loosened tie, white shirt, tired grey eyes, and the judging gun: a heavy dark pistol whose shell slides apart to show cold teal light. Studio language: wet night city, teal and black with one warm window, rain in every shot, holographic rings in the gun's sight.

1. The pup on the black glass; rain begins; a neon street is reflected in the glass before it exists above it.
2. Rain on the suit shoulder, the hair, the eye. He lifts the gun; the sight's ring turns over the iris.
3. A film screen hangs in the street and plays a small world: a toy penguin sliding behind a pillar and coming out. Same penguin. The ring closes green: CERTIFIED.
4. Again: it goes behind the pillar and two come out. The ring goes red: VIOLATION. The gun unfolds, plate over plate, held on the muzzle.
5. The shot: the biggest hit. The false world swells and bursts into drops of light, and the rain stops in the air for one second.
6. A third screen, all fog, a shape that might be anything. He looks. He lowers the gun: REFUSED. This stillness is what makes him the strongest one there.
7. He walks off through frames that are all green, his back to us; the coat becomes the pup's back.

The three verdict words are drawn in the gun's ring, crisp and spelled as here.
Lines: "Same world?" / "It split." / "I do not guess." / "5,134 real frames certified, 0 wrong."
Credit: `SameWorld`; sub `World model evaluation benchmark`

### Task 7: u-alcyone, Blue Lock

The project, W-JEPA: hide a window of a landscape and it predicts the shape of what it cannot see: how many basins the window holds, how long each survives as the water rises, and how much each one holds.

Hero: Isagi as a seal. Short dark blue hair with the two-leaf cowlick, wide blue eyes that go flat and burning, black and electric blue suit. Studio language: black field, electric blue flame, faces cut into jagged panels, puzzle pieces of light.

1. The pup on the black glass; a ball rolls into frame and stops against it.
2. The field from above at night: not grass but a relief of hills and hollows with water standing in them. A black window drops over the middle.
3. The enemy: a wall of faceless keepers in front of the window, close, arms out.
4. Eyes, close: the pupils narrow, blue fire. The world goes black but for puzzle pieces of light; around the window the slopes run on past its edge as lines.
5. The water rises. In the dark of the window, hollows he cannot see light up one at a time, each its own blue, and one by one brim over and go out; the last holds longest. Every piece turns and locks.
6. The kick: anticipation, smear, contact, the biggest hit. The ball threads the wall as a line of blue fire.
7. The window shatters. Behind it is exactly the shape that he drew. Portrait, held, one line.
8. Water settles over the field and is the black glass; the pup with the ball.

Lines: "Hide it. I still know its shape." / "Count the basins." / "0.945 in the hidden window. 0.572 for the majority class." / "Found it."
Credit: `W-JEPA`; sub `Predict the watershed.`

### Task 8: p-uriel, The Seven Deadly Sins

The project: a model reads a small, well-lit view of everything it knows, and can zoom to the exact line. Three claims from its README, as written: "Fewest tokens in, same information out."; recall at 5 of 1.000 on 100 frozen queries; a server peak of 52.7 MiB.

Hero: Escanor as a seal. By night a thin stooped seal with round glasses and a drooping moustache, in a barman's waistcoat. By day broad past the edges of the frame, golden hair and moustache, bare chest, a huge moon-bladed axe carried in one flipper. Studio language: storybook night indigo against white-gold noon, heavy ink.

1. The pup on the sand by the lighthouse at dusk; every window of the tower is dark.
2. Night, inside: a library with no top. The thin seal under a falling heap of paper, one candle, glasses sliding. A page is taller than he is.
3. The enemy is the heap: it rises like a wave, thousands of sheets, and closes over him. The candle goes out.
4. One line of light under the paper. The clock hand. The sun comes up inside the pile.
5. The change: glasses off, close; the flipper that closes on the axe is four times the size. Portrait, held, looking down at the lens.
6. He opens one palm. A small sun stands in it, not large; it lights only what it is turned to. In the dark round him the pages are a graph of points joined by threads.
7. He closes the palm: the biggest hit. The heap is gone in one white breath. One page is left, one line on it burning gold, and a thread runs from it back into the dark to where it came from.
8. Dusk falls down him; he shrinks into the glasses, polite; the pup. One window of the tower stays lit.

Lines: "S-so much to read..." / "And who decided that?" / "Fewest tokens in, same information out." / "Recall at 5: 1.000, on 100 frozen queries."
Credit: `Uriel`; sub `Fewest tokens in, same information out.`

### Task 9: the wiring

Starts when the coast (Task 12) stands and the safety fixes are in.

- `p-uriel` gets its card and its page at `/projects/p-uriel`; the films of all places are listed in `lib/film/films.js`, each fires on arrival, and `FilmCut.jsx` finds places that lie in the Underside.
- `crossing` plays the first time the pup goes down and `crossing-up` the first time it comes back, each in place of the iris; the world changes under the film while it covers the screen. Later crossings keep the iris. Skip and reduced motion work, a film that cannot play falls back to the iris, and the pup can never be left between the worlds.
- `scripts/check-world.mjs` and `scripts/check-story.mjs` cover the new entries.

### Task 10: u-collapse, Detective Conan

This film was first painted as the Infinite Tsukuyomi. Caustic's own film already has that hero, so it is painted again from nothing: no red moon, no rings and marks in eyes, no red armour.

The paper: "π₀ Does Not Lie: Caustic and Kernel-Checked Hallucination Certificates from the Topology of Answer Collapse". Ask a model about n entities whose answers must all differ. If it gives only m distinct answers, at least n − m of them are wrong, and no answer key was needed. In the story: a row of suspects is asked a row of different questions, and too many of them give the same answer.

Hero: Conan as a seal. Big round-cornered glasses that flash solid white, dark hair with the one cowlick at the back, blue blazer, white shirt, large red bow tie. Small, still, and the one person in the room who knows. Enemy: the culprit of that show, a figure of flat black with only two white eyes and a white grin. Studio language: a mansion at night, lightning through tall windows, warm lamp against deep blue, the thought that crosses the dark behind his head as one white spark, the slam of a great door between scenes.

1. The pup before the ring of little seals; one beam of lamplight sweeps across them and stops on it.
2. The hall. Lightning. A line of small seals on a long carpet, each holding a card with a different picture.
3. The glasses, close, sliding up the muzzle; they flash white. Portrait, held.
4. The answers. One opens a bubble: a star. The next: a star. Then star, star, star, faster, down the whole line. Behind them, leaning to each ear in turn, the black figure, grinning. The greatest frame is all of them, one star, and it.
5. Everything drops to black; the white spark goes through behind his eyes.
6. The count, seen from above: he sets one seal on each answer there is. The seals left over have nowhere to stand. No digits.
7. The great door slams; the flipper points at the lens: the biggest hit. The lamp turns full on the black figure and there is nobody in it; the black falls empty like a coat.
8. The false stars go out. The seals that told the truth keep their own pictures, lit. The glasses clear; the pup.

Lines: "Different questions. One answer." / "Then at least n − m of you are wrong." / "And I needed no answer key."
Credit: `π₀ Does Not Lie · arXiv:2612.32432`; sub `At least n − m answers are wrong, with no answer key.`

The place in the Underside follows: the red moon over the ring of sleeping seals becomes one large brass magnifying glass hung over them, its lens lit from within, the light falling on the ring; the seals and the pictures over their heads stay. The card in `lib/world/cutscene/cards/u-collapse.js` names the new homage.

### Task 11: crossing-up, Sealnos Voldiseal

The first time the pup leaves the second world, through Weddell's breathing hole. 9 to 11 s, no facts. It opens on the plates of `crossing-up` (the pup on the black glass beside the hole) and ends on the plates of `crossing-hall` (the pup on the cloud in the hideout's hall), so the two worlds join without a cut.

Hero: Anos Voldigoad as a seal, from The Misfit of Demon King Academy. Short tousled black hair falling over the brow, a sharp calm face with half a smile, the high-collared black coat with white and gold edging and a long cape moving by itself. The power is the eyes: the purple Magic Eyes of Destruction, a violet iris that burns, with a black cross-shaped sigil turning in it and rings of violet script-like marks (invented shapes, no letters) opening round the pupil. He never hurries and never raises his voice; what he looks at comes apart. Studio language: deep black and violet, white rim light, magic circles stacked in depth, glass and stone breaking into clean flakes that burn away from the edge.

1. The pup beside the hole; the black glass closes over it, and closes again, layer on layer. The light above goes out. The whole second world leans in to keep it.
2. In the black, one violet eye opens; the frame is only that. The sigil turns once. The greatest frame.
3. Portrait: the hair, the half smile, the cape lifting. He stands with his flippers at his sides.
4. The world's answer: walls of black glass, a hundred deep, slam shut one behind another toward the lens.
5. He looks up. Both eyes burn; violet circles open one behind another through all the walls. For a moment nothing. Then every wall at once is cracks, and the cracks are light: the biggest hit. It is unmade, without a touch.
6. He walks up through the falling flakes as if they were a stair, each one burning out under him; the red cloud opens above.
7. The hall. The cape settles round the pup and is smoke; the last violet fades out of the pup's eyes, last of all; the eleven round it.

Lines: "A wall between two worlds?" / "Did you think that would hold me?"
Credit: `Weddell`; sub `finds the way back.`

### Task 12: the palm coast, with sigmoid, Asmodeus, Uriel and zstd #4724

The three projects and one merged fix stand together on a new coast that looks like Palm Beach. It is the one warm place on a cold island, and it is warm because of Uriel: its flame is the lighthouse.

**Where.** The empty south-west, about x -65 to -10, z 72 to 116. The camera looks north from the south and never sees the sky, so water has to lie north of the pup to be seen. The real place solves this: a strip of sand between a lagoon and the ocean. From north to south: a shallow turquoise lagoon (behind the buildings, seen past them from every dock), a strip with the buildings on it, a promenade, open pale sand with the docks, then the ocean running up the beach with a foam line in place of the snow bank and the ice cliff. One low bridge or causeway joins it to the trails.

**What makes it Palm Beach at a glance.** Pale warm sand; water that goes from clear to turquoise to blue in three steps; tall leaning palms in rows with their shade on the ground; clipped green hedges; a promenade in coral and cream tile; striped cabanas and umbrellas in coral, mint and lemon; low Mediterranean villas in shell pink and cream with terracotta tops and arches; a few sun loungers, one flamingo float, a small pier with a sail boat. All of it chunky and toy-like, like the rest of the island. Snow meets sand in a soft melting edge with small streams, never a hard line.

**The buildings.** sigmoid keeps its observatory (dome, rings, the ball that rolls ahead) on a coral terrace. Asmodeus keeps its carousel of four seasons, as a beach carousel under a striped top. Uriel is new, `components/world/monuments/Uriel.jsx`: a slim cream lighthouse with a warm flame in its lantern, a small graph of lit points inside the flame, and dark windows of which one is lit; its beam passes slowly and lights one thing at a time, never the whole beach. Each keeps its own colour. The zstd #4724 landform moves here from the open west (`lib/world/places.js`, its builder `components/world/land/Press.jsx`): the same press that drops the right slab, now a beach one, coral stone and brass at the west end beside the pier. sigmoid, Asmodeus and zstd #4724 leave their old sites, which go back to clean snow; no trail, sign, prop or echo may still point there.

**Uriel's entry** in `data/showcase.json`, in the words of its public README: name `Uriel`; tagline `Fewest tokens in, same information out.`; claim `A model should read a small, well-lit view of everything it knows, and be able to zoom to the exact line.`; specs `1.000` recall at 5 on 100 frozen queries, `52.7 MiB` server peak; language Rust; link `https://github.com/teerthsharma/uriel`.

**Bars.** `npm run check` passes (flat where the seal walks, docks dry and clear, trails connected); the coast is inside the light bake; at most 50 draw calls and 90,000 triangles for all of it, palms and umbrellas instanced; no full-screen or animated ground shader; frame time at the promenade no worse than at the busiest existing dock on the same tier. The map shows the coast. A seal sliding on sand leaves a sand trail, not a snow one.

### Task 13: pr-warp-2421, Star Wars

The fix, merged into NVIDIA/warp: colouring a simulation's graph, so that no two neighbours have the same colour, took seconds and now takes milliseconds. The colouring resumes at the last hit instead of starting again.

Heroes and enemy: Sealda, the seal as the old green master: very small, moss green and wrinkled, enormous pointed ears, a few white hairs, heavy-lidded eyes, a rough brown robe, a knotted stick, a short blade of green light. Penguin Vader: a tall penguin in a black flared helmet with a triangular grille over the beak, a chest plate with three small lights, a cape to the floor, breath that fogs the frame, a red blade. He is menacing and played straight; he loses. Style: a space opera of the seventies: black polished halls, one huge window of stars, hard light from the blades alone, wipes between scenes. No logo, no title crawl, no real names in the picture.

1. The pup on the bank of the moat; the water goes still and is full of stars; the stars stretch into lines and pull the frame in: warp speed.
2. A black hall over the stars. Breathing. The red blade opens and draws Penguin Vader out of the dark, grille first.
3. Far below his chin, two ears. Sealda, close, eyes shut. They open. Portrait, held, leaning on the stick.
4. The stick is dropped. The green blade snaps on; he is gone from the frame before it lands.
5. The duel, all in close-ups: blades locked, sparks across the grille, the small shape spinning over a slow red arc. The floor is hexagons; each place a blow lands takes a colour, and the colours run out from it, and no two that touch are alike.
6. The enemy tears the hall apart with one raised wing: columns, plates, glass, all of it thrown. Sealda lifts one flipper. Everything stops in the air.
7. Warp: the stars outside stretch, he stretches with them, one green line through the whole hall: the biggest hit. He stands behind the enemy. The red blade falls in two. The whole floor is coloured.
8. The helmet's face plate slides: a small, astonished penguin. The lines shorten into stars, the stars are the moat; the pup.

Lines: "No two neighbours alike." / "Slow, you are." / "2.36 s → 13.2 ms." / "Finished, the floor is."
Credit: `NVIDIA Warp #2421`; sub `179× faster colouring`

### Task 14: pr-zstd-4724, Harry Potter

The fix, merged into zstd: the dictionary trainer deleted the wrong piece of data; now it deletes the right one. 51 wrong deletions to 0.

Hero: Sealbus Sealburdor, the seal as the old headmaster: a silver beard to the belt, long silver hair, half-moon glasses low on the muzzle, very bright blue eyes over them, plum robes with small gold stars, a tall soft hat, a thin knotted wand. Gentle, and then suddenly the most dangerous one there. Enemy: a serpent of black smoke. Style: candle gold and midnight blue, stone and old books, drifting candles, magic as fine threads and heavy light. No school crest, no names or lettering from the books or the films.

1. The pup on the sand; the tide goes out and keeps going; a candle floats past, lit, in daylight. Night falls behind it.
2. A round library on a rock in the sea, shelves up into the dark, on every shelf a small glass with a thread of silver light in it.
3. The serpent slides along the shelves, close, and swallows lights. It takes the bright ones. It leaves the dead grey ones. Glass after glass goes out.
4. The glasses, the eyes over them; the beard; portrait, held. The candles all lean toward him.
5. He draws one thread from his own temple with the wand; it shows which light belongs to which glass. The duel: smoke strikes, he turns it aside with one small move, then a larger one.
6. The sea stands up round the rock at his call and closes on the serpent in a sphere: the biggest hit. It shrinks, and shrinks, and is a black marble; he sets it down among the dead grey ones, which go out with it.
7. Every swallowed light flies back to its glass. The whole library folds, shelf into shelf, smaller and smaller, into one small book; the clasp closes.
8. The tide comes in over the sand; the hat settles; the pup beside a small book that the water takes.

Lines: "That one was still needed." / "Take the right one." / "51 wrong deletions → 0." / "49/49 round-trips, byte-identical."
Credit: `zstd #4724`; sub `51 → 0 wrong deletions`

### Task 15: Warp #2421 moves to the NVIDIA moat

Starts when the coast (Task 12) is merged: both edit `lib/world/places.js` and `lib/world/land.js`. The salt flat on the open west goes. Its idea stays (hexagons that colour themselves outward from a seed, no two neighbours alike, `lib/world/saltflat.js`), now as hexagonal floes of pale ice on the moat round the NVIDIA keep (`MOAT` in `lib/world/river.js`), on a stretch of the ring that NeMo-Relay and topograph do not use, with its dock on the outer bank so that the water and the keep lie north of the pup. The current still runs between and around the floes; swimming, riding and the bridge are unchanged. The colours glow a little at night-dark water, in the four the flat has now. The open west goes back to clean snow, and no trail, sign or prop points there. `npm run check` passes with its salt-flat test moved to the floes.

### Task 16: loop-awakening, Zhongli

The prize of the Loop minigame: three clean rides in a row. Today a violet awakening plays (`lib/world/awakening.js`, `components/world/LoopAwakening.jsx`); this film takes its place and that scene stays as what plays when the film cannot. 13 to 16 s. It opens and ends on the plates of `loop-awakening` (the pup at the loop's exit by the water).

It is an aura farm: he does almost nothing, and that is the whole joke and the whole power. The world does the work. Every shot is held longer than it needs to be.

Hero: Zhongli as a seal. Long dark brown hair tied low, its ends fading to glowing amber, one long lock over the brow; amber eyes with a bright diamond in them and a red line at the corner; one tassel earring; a long dark brown coat with gold trim and a pattern of dragon scales, high collar, black gloves; a gold and black spear held behind the back. Composed, ancient, never in a hurry. Studio language: clean painted cel with soft gradients, amber and gold against deep teal, stone that carries lines of gold light, drifting gold leaves, tall mountains in mist, slow motion.

1. The pup slides out of the loop; the spray hangs in the air and does not fall. It turns amber.
2. The hem of a long coat passes the lens in slow motion, out of focus; a gold leaf lands on the water and the water is stone.
3. From below, walking toward us and not looking at us: coat, hair and tassel moving in a wind nobody else feels. Every step lights a gold line.
4. The enemy: a wave as high as a mountain, the river's own, rises behind him. He is pouring tea.
5. The eyes, very close, half shut. The diamonds light. Held for a full second and a half.
6. The wave falls. He lifts one flipper, back still turned. The whole wave is stone, drops and all: the greatest frame, held in silence.
7. He takes a sip. Far above something the size of a city comes down through the clouds, gold; he does not look up. It lands behind him: the biggest hit. The wave is gone in one ring of gold squares. His hair moves a little.
8. Portrait, spear behind the back, gold leaves, the mountains. He looks at us at last, for the first time. Held.
9. The cup is set down; the ring it leaves on the stone is the loop. The spray falls; the pup.

Lines: "Three clean rides." / "I have waited longer for tea." / "The contract is complete."
Credit: `The Loop · three clean rides`; no sub.

### Task 17: the island talks

Bystanders say things as the pup goes by: the lines in `data/banter.json`, by place, as written. Two lines are two speakers in turn, three are A, B, A.

- The speaker is the nearest penguin to that place when one is within 14 m, else the place itself; in the Underside the small seals of the place. The last line of an exchange may be the pup's own.
- Small comic bubbles over the speaker's head, in the look of the site's own bubbles, one at a time, each up for 0.06 s a character and at least 1.4 s, never over the pup, never under the bars and buttons, never during a film, a panel, a crossing or a chase. The first exchange of a place comes after the pup has been near it for 3 s and is not opening it; the next not before 25 s; none repeats until all of a place's have been said.
- A penguin that speaks hops once. A soft two-note voice from the sounds the site already has, off with the sound.
- Read out to screen readers at most once each, politely. Under reduced motion they appear without a pop.
- Three catches make the echoes chatty: a woken statue in the hideout mutters one line to a pup that sits near it.
- A pure `stepBanter` in `lib/world/banter.js` holds the rules, with a check in `scripts/check-story.mjs` seen failing first.
- The film of `p-aether-lang` gains the first exchange about the strongest, if its manifest has room for it without overlapping another line (`lib/film/p-aether-lang.js`; the picture is not painted again).

### Task 18: the first minute

A stranger who only presses W should be inside the story within a minute. In the playtest nobody took an echo for something to chase, the first key press drove the pup into the igloo's film, and an idle pup under its halo looked dead.

- **No film on the first key press.** No film starts until the pup has once been 20 m from where it woke. The spawn film and a place opened on purpose are not touched.
- **The first echo comes to the visitor.** For a visitor who has met none: 3 s after the pup first moves, one echo runs across the picture 10 to 14 m ahead of the pup, on the side the camera sees. It stops, turns, looks at the pup for 1.2 s, gives one hop and the two-note call. It waits until the pup is within 7 m or 6 s have passed, bolts 12 m, stops, looks back. After the second bolt its own way of getting away takes over where it stands. Pure rules in `lib/world/echoes.js`, a check in `scripts/check-story.mjs` seen failing first; the rule holds for 200 seeded walks.
- **It is easy to see.** Until the first catch that echo carries a brighter rim and a short tail of light on the snow, in its own ghost colour, on every look of the island.
- **The ring of seats shows from the first sighting,** dim, with one place slowly breathing, so that a catch has somewhere to go. Unlit places have a contrast of at least 3 : 1 against the snow.
- **After the first catch the way is lit.** The echo runs to its seat along the trail to the hideout and small lanterns of its colour light behind it, one after the other, and stay until the pup has been there.
- **The twelfth cushion.** In the hall one cushion is empty and warm; the red cloud leans a little toward the pup and pulls single flakes to itself, more with every echo that is home.
- **An idle pup sleeps.** Instead of the halo a small bubble grows and shrinks at its nose and pops when it wakes. The halo stays for whatever else uses it.
- **The title** stands clear of the hideout's mouth on a 1280 x 720 screen and leaves when the pup moves.
- No text explains any of it. Reduced motion: the echo is there and looks, without the hop and the tail.
