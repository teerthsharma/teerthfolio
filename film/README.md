# film

The offline cutscene renderer. Every frame of a cutscene film is painted here by hand-written GLSL, once, at a quality no visitor's GPU could reach live; the site plays the result as video.

Belongs here: the painter and its shaders, the drawn characters (`cast/`), the shot lists (`scenes/`), and the page `scripts/film-bake.mjs` opens to bake them. Does not belong here: anything the site imports at run time (that is `components/film/`) and the baked files (`public/film/`).

- `painter.js`: a cel painter. A layer is a drawn curve; one fragment shader takes the signed distance to it and derives ink of varying weight, hard two-tone shade, rim light, brush texture and airbrush from that distance.
- `fx.js`: shared effects and timing, and `act()`, which bends a drawn figure into its poses with a wind-up, an overshoot and late hair and cloth (`node film/fx.check.mjs`).
- `space.js`: real space for a shot: a scene of signed distances, ray marched under a free camera and drawn as a cel, with the drawn figures standing in it.
- `sky.js`: full-frame painted air: smoke, lightning, embers, light rays, speed lines.
- `post.js`: the photography stage: bloom, lens fringe, grade, grain, impact frames.
- `cast/`: one file per character, drawn on a 1280 x 720 sheet. `seal-head.js` is the head they share.
- `scenes/`: one file per dock: shots, timing, camera.

Preview a frame: `node scripts/film-bake.mjs <dock> --still 6.5 --out <dir>`. On another machine, without a browser here: `scripts/film-remote.mjs`, same options ([how](../docs/architecture/baked-films.md#7-painting-on-another-machine)).
