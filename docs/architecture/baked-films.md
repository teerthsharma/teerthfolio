# Baked films

A cutscene that plays as a video. Every frame is painted once, offline, by hand-written GLSL, and the site plays the result over the live island. 39 films. The docks of the island and of the domain play one on the first arrival, 17.5 to 20.8 s each; `ef-letter` plays when the pup picks up the letter and `loop-awakening` when it wins the Loop. `crossing` and `crossing-up` (11 s) carry the pup between the two worlds: the world changes under the film, at the second its manifest calls `world`.

## 1. Problem and measurement

A live cutscene on the anime engine ([anime-engine.md](anime-engine.md)) builds a second WebGL engine at the dock and tears it down afterwards. A film creates no WebGL context in the site: nothing to build, compile or tear down. A dock listed in `lib/film/films.js` starts no engine work and builds no R3F move. `pr-mujoco-3450` and `pr-mujoco-warp-1541` play the film of `pr-mujoco-3396`.

From the message of commit `73e9099`, on an RTX 4060 laptop:

| What | Value |
|---|---|
| Live cutscene: engine set-up task | 7.7 s |
| Live cutscene: teardown frame | 10.7 s |
| First film (`pr-triton-kernels-22`) | 17.5 s, 420 frames painted at 4K and reduced to 1080p |
| Its playback, headless Chrome | median frame 6.1 ms, longest 121 ms |
| The same on Intel UHD (`0cfbebc`) | median frame 6.1 ms, 8 video frames dropped; 24.1 ms and 35 dropped while the island was still drawn underneath |

The 39 films are 144 MB in `public/film/`: 1.1 to 3.4 MB AV1 and 1.1 to 3.1 MB HEVC each. A visitor fetches one file per dock, while the seal walks up to it. At AV1 crf 44 and H.264 crf 28 the first six averaged 8.4 MB a pair; crf 56 and HEVC crf 35 average 5.6 MB, and crops of `pr-anyps5-12609` at crf 57 show no difference from the painted frame at 1:1. AV1's grain synthesis saved 1 % and is not used. `www.evilseal.si` is served by the Vercel project `teerthfolio`, which has no Git connection: it is updated by `vercel deploy --prod` from a clean checkout, and has accepted 138 MB of them. The project the Git connection builds is another one and does not hold the domain.

## 2. The path of a film

| Step | Code | Output |
|---|---|---|
| Plates: screenshots of the live island at the dock | `scripts/film-plates.mjs` | `film/plates/<dock>/NN.jpg`, ignored by git |
| Scene: shots, timing, camera, characters | `film/scenes/`, `film/cast/` | code |
| Stage: paint target, painter, full-frame air, post | `film/film.js`, `film/painter.js`, `film/sky.js`, `film/post.js`, `film/gl.js` | one canvas per time `t` |
| Bake: `film/index.html` in real Chrome, frame by frame | `scripts/film-bake.mjs` | PNG frames |
| Encode | `scripts/film-encode.sh` | `public/film/<dock>.webm` (AV1 10-bit, frame size), `.mp4` (HEVC 10-bit, 1280 x 720) |
| Play | `lib/film/films.js`, `components/film/FilmCut.jsx` | `<video>` over the island |

`film/fx.js` holds easing, camera shake, slashes and debris. `twos(t)` there quantises time to 12 drawings a second; plates step at 8 a second.

`film/strike.js` lays the photography of a blow over a finished picture: up to two flat ink drawings of it on the frame of contact, then a shock that bends the picture, one tapering arc, speed lines and chips, all within 0.7 s. A scene lists its blows in `STRIKES` and calls `strike(F, t, STRIKES)` after the shot has painted. 21 films use it. A film that draws its own impact frames passes `flat: 0` and gets the shock alone.

A scene module exports `dur` (seconds), `fps` (default 24; the encoder assumes 24), an optional async `load(F)` and `draw(F, t)`. A `draw` call does this:

- `F.begin()` clears the paint target, twice the output size on each side by default, `RGBA16F`.
- `F.sky(mode, …)` draws a full-frame shader: one program per export of `film/sky.js`, plus any a scene adds with `F.shader(name, glsl)` (call it in `load`).
- `F.cels(P => …, cam)` queues painter layers and flushes them through a sheet camera `{x, y, zoom, roll}`.
- `F.end(opts)` runs post: bloom from targets at 1/4, 1/12 and 1/36 of the output, lens fringe, saturation and tint, vignette, negative and flash frames, grain, letterbox bars, zoom blur, and the reduction to output size.

## 3. The painter

All drawing is on a sheet of 1280 x 720 units, origin top left, y down. A layer is a closed curve (`fill`) or an open one with a width at every point (`line`). Control points `[x, y, corner?]` become a polyline by Catmull-Rom between corners, tangents limited to 1.1 times the span, 1 to 14 steps a span (`curve`). One quad is drawn over the layer's bounding box and the fragment shader does the rest.

Notation: `clamp01(x)` = clamp(x, 0, 1); `S(a,b,x)` is GLSL `smoothstep`; `ν` is value noise in [0,1] and `fbm` five octaves of it (`film/gl.js`); `mix(a,b,k)` = a + (b − a)k.

### 3.1 Distance and direction

The evaluation point is the fragment's sheet position `p0`, displaced so that outlines are not mechanically smooth (`wob` defaults to 0.8 units, `seed` = 7.31 × `P.boil`):

```
p = p0 + wob · (fbm(0.045 p0 + seed) − 1/2,  fbm(0.045 p0 + seed + 31.7) − 1/2)
```

For each polygon edge `(a, b)`, with `e = b − a`, the closest point is `a + e · clamp01((p − a)·e / (e·e))`. Let `c` be the closest of these over all edges, and `σ = −1` inside the polygon (even-odd crossing test), `+1` outside:

```
d = σ |p − c|              signed distance, negative inside
n = σ (p − c) / |p − c|    outward unit normal at the nearest boundary point
δ = −d                     depth inside the shape
```

`n` points toward the nearest point from inside and away from it from outside.

Antialiasing: `px` = 1280 / (paint target width) / (camera zoom) is one painted pixel in sheet units, and `H(x) = clamp01(1/2 − x/px)` is the coverage of the region `x < 0`.

### 3.2 A fill

`L` is the direction toward the light (default `(−0.5, −0.86)`), and `λ = max(0, −n·L)` measures how far the boundary faces away from it. Steps apply in this order; each is skipped when its colour or width is not set.

Colour. With a second colour, a gradient from point `A` to `B`, then brush texture:

```
p' = p + jag · (ν(0.11 p) − 1/2,  ν(0.11 p + 9) − 1/2)
g0 = clamp01((p' − A)·(B − A) / |B − A|²)
m  = mix(0.5, 0.004, hard)
c  = mix(col, col2, S(1/2 − m, 1/2 + m, g0))
c  = c · (1 + tex · (τ − 1/2))
τ  = 0.6 fbm(0.05 (p·(0.92, 0.39)), 0.35 (p·(−0.39, 0.92))) + 0.4 fbm(0.7 p)
```

Hard shade, a band inside the edge that faces away from the light (`shadeW` default 10):

```
c = mix(c, shade, shadeA · H(δ − shadeW · λ · (0.8 + 0.4 ν(0.06 p))))
```

Rim, a band inside the edge that faces its own direction `R` (`rimDir`, default `(0.7, −0.7)`; `rimW` default 4):

```
c = mix(c, rim, rimA · H(δ − rimW · S(0.15, 0.9, n·R) · (0.65 + 0.7 ν(0.05 p + 4))))
```

Alpha, hard or airbrushed (`soft` = half-width of the fade in sheet units):

```
a = H(d)                        soft = 0
a = 1 − S(−soft, soft, d)       soft > 0
```

Ink, centred on the boundary and heavier away from the light (`inkV` default 0.8):

```
w = inkW · (1 + inkV · λ) · (0.72 + 0.56 ν(0.035 p + 2))
w = w · S(0, inkFade, g0)                  only when inkFade > 0; g0 = 1 without a gradient
k = H(|d| − w/2) · inkA · [w ≥ 0.02]
c = mix(c, ink, k),   a = max(a, k)
```

### 3.3 A line

Over the polyline's segments, with `h` the clamped projection of `p` on the segment and `w_a`, `w_b` the widths at its ends:

```
d = min ( |p − (a + h e)| − mix(w_a, w_b, h) / 2 )
```

Alpha is as for a fill. A line has no `n`, so no shade, rim or ink.

### 3.4 Masks and compositing

`clip` paints inside another closed curve and `cut` outside one:

```
M = clamp01(1/2 − d_clip / max(px, clipSoft)) · clamp01(1/2 + d_cut / px)
α = a · a1 · M
dst' = c α + dst · (1 − α (1 − add))
```

`a1` is the layer opacity. `add` = 0 is ordinary premultiplied "over"; `add` = 1 is pure light.

The shader visits every point of the curve for every pixel of the box, so cost grows with area times points. One flush holds at most 262,144 points and throws beyond that.

### 3.5 Turning a flat head

A character is a list of layers, each with a depth `z`. A rig is a function `(x, y, z) → [x, y, widthScale?]` applied to every sampled point by `P.with(fn, draw)`; nested rigs run innermost first. The distance field is computed on the moved points, so ink, shade and rim follow the new shape. `turn({yaw, pitch, roll, dx, dy})` in `film/cast/seal-head.js`, angles in radians:

```
u = (x − 640) / 150,   v = (y − 235) / 150
D = 60 · sqrt(max(0, 1 − 0.55 u²)) + z
X = 640 + (x − 640) cos(yaw)   + sin(yaw) · D
Y = 235 + (y − 235) cos(pitch) + sin(pitch) · (D − 20 v)
```

followed by a rotation by `roll` about the neck `(640, 350)` and a shift by `(dx, dy)`. `D` is a dome plus the part's depth: a nose at `z = 40` slides further than a brow at `z = 14`, and fur at `z < 0` lags behind. A `clip` curve is moved with the layer's `z` unless `clipZ` is set, so set `clipZ` to the depth of the shape clipped to.

### 3.6 Real space

A drawn backdrop can slide and scale, but it has no parallax, so a camera cannot travel through it. `film/space.js` gives a shot a world. A scene writes `map(p)`, the distance from a point to the nearest surface, and each pixel's ray steps by that distance until it lands. Repeating the domain, `p - s * round(p / s)`, makes hundreds of links, shields or windows cost one evaluation each step.

The result is drawn as a cel, not rendered as CG: light and cast shadow are 0 or 1, the scene's `skin()` returns two or three flat tones, and ink falls in two places: where a ray grazes past a surface by less than a line's width (silhouettes) and where the normal turns within that width (creases). The width is set in pixels, so a line does not thicken as the camera nears.

Most films have at least one shot in such a world, and each keeps its geometry in `film/cast/<name>-space.js` or `<name>-stage.js`.

The figures stay flat drawings. `stand()` projects a point of the world through the same camera and returns where the drawing goes, how large, and its depth `z`. The space is painted twice, once whole behind the figure and once with `far: z` over it, so a pillar or a chain nearer than the figure crosses in front of it. Because the drawings have no thickness, the camera stays within about 50 degrees of facing them, or the scene swaps to a side or back drawing.

One 1080p frame of the heaviest scenes takes from about 35 seconds to over four minutes on the box's processors while other films paint, which only an offline bake can spend.

### 3.7 The still hero

Five films stage the seal as the one the world reacts to: `p-topological-ml-toolkit`, `pr-anyps5-12609`, `pr-openxla-46539`, `pr-pyrefly-4180` and `spawn-seal`. The mouth is shut or lifts at one corner, the lids are half down, the upper face lies in one hard shadow with the eyes lit inside it, and a shot carries one slow gesture. The movement goes to the cloth, the grit, the light and the opponent. There is no blush, no open grin and no wave while the seal is the hero. The faces and poses are in `film/cast/<name>-aura.js` for three of them, and in the scene or stage file for `p-topological-ml-toolkit` and `pr-pyrefly-4180`.

## 4. The player

`components/film/FilmCut.jsx` renders one muted `<video>` and the DOM bubble overlay (`lib/anime/cutscenes/framework/overlay.js`). It takes the `.webm` when the browser reports it can play AV1, else the `.mp4` (Safari on hardware without AV1), and fetches the whole file as a blob through the prewarm queue while the seal walks up.

The join to the island: the first shot draws the plates, and the video fades in over 0.25 s. From `home` to `dur` it fades out over the live island, whose picture the last shot is painted to match. Opacity is `min(1, t/0.25, max(0, (dur − t)/(dur − home)))`. The video's own time is the clock while it runs, until Skip; `live.film = {id, t}` drives the sound cues from it, and `live.arrival.len = Infinity` holds the arrival until the film ends. While the video is fully opaque `live.engineCover` is set and `components/world/Look.jsx` skips the island's draw. Skip jumps to `home`. If the arrival ends early (the visitor walks on), the video stops and only the credit finishes. With reduced motion, the frame at `still` is shown unmoving under the credit.

Manifest, `lib/film/<dock>.js`, listed in `FILMS`; all times are seconds of film:

| Field | Meaning |
|---|---|
| `dur` | Length of the film; keep equal to the scene's `dur` |
| `home` | Start of the dissolve back to the island |
| `still` | Frame shown under reduced motion |
| `bubbles` | `{t: [t0, t1], text, side: "l"\|"c"\|"r", y, tone, who}`, one at a time, `y` a fraction of the height in the lower half |
| `credit` | `{t: [t0, t1], text, sub}`, styled by `CREDIT_STYLE`; `t1` may exceed `dur` |
| `cues` | `[t, name, duration?]`, sorted; names are `CUE_NAMES` in `lib/world/cutscene/cues.js` |

The island's own sounds make room for a cutscene (`components/world/Sound.jsx`): the meditation chord and its chimes stop, wind and sea drop to 15 %, the crackle pauses. Up to `a5aaaa7` the chord, which belongs to a seal that sits still, played under every film at -25 dBFS. The output of the site was recorded for all 25 films in headless Chromium before and after:

| Per film, range over the 25 | `a5aaaa7` | Now |
|---|---|---|
| Rise of a strike (impact, slash, bell) over the 0.4 s before it, median | 1.2 to 8.6 dB | 5.3 to 21.3 dB |
| Loudness range | 2.3 to 4.7 LU | 4.2 to 9.1 LU |
| Integrated loudness | -20.7 to -19.2 LUFS | -22.9 to -20.0 LUFS |
| True peak, loudest film | -5.8 dBFS | -6.0 dBFS |

`engineOwns(id)` (`lib/anime/live.js`) answers for every film dock, so the R3F move and the live engine stand down. `?engine=none` turns films off too.

## 5. Adding a film

Prerequisites: the dock already has a first-arrival cutscene (it is in `APPROVED` in `lib/world/cutscene/timeline.js` and has a card, or the arrival never fires); Chrome at the default Windows path or in `CHROME`; an NVIDIA adapter (`film-plates.mjs` requires one; `film-bake.mjs` takes `--gpu`, and `--gpu cpu` paints in software); `ffmpeg` with `libaom-av1` and `libx265`. `<work>` is any directory outside the repository.

1. Serve the site: `npm run build`, then `npx next start -p 3114`.
2. Capture the plates: `node scripts/film-plates.mjs <dock>`. Keep the default 24 (a 3 s loop); `loadPlates` reads exactly 24. The page's clock is stepped, so a slow machine takes the same pictures as a fast one. Take them again when the island's look or its camera changes, then check everything a film draws on the pup (a cut round it, its eyes, the shape of light that closes onto it) against the new picture.
3. Write `film/scenes/<dock>.js`, with `export const load = (F) => F.loadPlates("<dock>");`, and any characters in `film/cast/`. Make `draw(F, t)` depend on `t` only, so stills and frame ranges match a full bake.
4. Look at stills (`--out` is a directory): `node scripts/film-bake.mjs <dock> --still 1,6.5,12 --out <work>/stills --sheet <work>/sheet.jpg`. `node scripts/film-bake.mjs --serve`, left running in another terminal, keeps one Chrome open for later bakes: two stills fell from 9.7 s to 2.9 s (`2721ca2`; RTX 4060 laptop, 1280 x 720, 2x oversampling). Passing `--gpu` bypasses it; the default adapter is `nvidia`.
5. Bake every frame: `node scripts/film-bake.mjs <dock> --frames <work>/<dock>`. `--from` and `--to` (frame numbers) bake a part. The last path segment must be the dock id.
6. Encode: `bash scripts/film-encode.sh <work> public/film <dock> <home>`. `CRF` (default 56) and `CRF265` (default 35) set quality; `<home>`, the manifest's value, puts a keyframe where Skip lands.
7. Write `lib/film/<dock>.js` and add it to `FILMS` in `lib/film/films.js`.
8. Rebuild and restart the server, open `http://localhost:3114/?play&spawn=<dock>&debug`, and run `__replay("<dock>")` in the console. Check the dissolve at both ends, Skip, reduced motion, and a tall screen: there the film is a 4:3 picture on black with its bubbles beneath (`.film` in `app/globals.css`), so keep what matters in the middle three quarters.

## 6. Failure

The dock falls back to its live R3F move when the video raises an error, `play()` is rejected, or no frame has loaded 8 s after the player starts. A failed download is retried as a plain URL on the video element first. The player logs `[film <dock>]`, sets `ui.engineFail[dock]`, clears its hold on the arrival and unmounts; `engineActive` then answers false and `components/world/cutscene/Cutscene.jsx` mounts the move; a dock with no move ends the arrival. It does not fall back to the live engine. The arrival clock is not restarted, so the move begins at the time already elapsed.

An error after playback has started ends the film the way Skip does: the clock leaves the video, jumps to `home` and runs on by itself, so the film fades out and the hold ends even if the picture has stalled.

## 7. Painting on another machine

`scripts/film-server.mjs` paints and encodes on a machine with many cores and no display adapter; `scripts/film-remote.mjs` sends it the film's source and writes the pictures back, so nothing is rendered where it is called.

- The server needs a base directory with `film/` (including the plates), `scripts/`, `package.json` and `node_modules` with `playwright` and `sharp`, a Chrome in `CHROME`, and `ffmpeg`. Start it with `node scripts/film-server.mjs <base> 3130`. It listens on 127.0.0.1 only; reach it through `ssh -N -L 3130:127.0.0.1:3130 <host>`.
- Each request gets its own workspace, overlaid with the files sent: `film/`, `film/cast/`, `lib/film/` and the one scene. Stills are split three to a painter; a film is split into runs of 12 frames. One pool of painters, 16 threads each, serves every request and leaves a tenth of the cores free.
- Painting is Mesa's software rasteriser through ANGLE. Three stills took 5.1 s with it and 18.0 s with SwiftShader (1280 x 720, 2x oversampling, 180-thread AMD EPYC 9B14).
- A still of the triton film differs from the RTX 4060's by 0.5 to 0.7 of 255 per channel on average. The whole film, 420 frames at 1920 x 1080 with 2x oversampling, was painted, encoded twice and returned in 669 s while other stills were being painted.

`node scripts/film-remote.mjs <dock> --still 1,6.5,12 --out <dir> --sheet <file.jpg>` previews; `node scripts/film-remote.mjs <dock> --film public/film` replaces steps 5 and 6 of section 5.
