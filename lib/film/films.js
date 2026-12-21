// The cutscenes that play as baked film: public/film/<dock>.webm (AV1, 1080p) and .mp4 (H.264, 720p), painted by film/ and encoded by
// scripts/film-encode.sh. One manifest per dock (lib/film/<dock>.js); a dock plays its film once it is listed here. Times are seconds of the film.
//   home     from here to the end the film dissolves into the live island, whose picture its last shot matches
//   still    the frame shown, unmoving, to a visitor who asked for reduced motion
//   bubbles, credit    lib/anime/cutscenes/framework/overlay.js; the credit runs on over the island once the film is gone
//   cues     lib/world/cutscene/cues.js
import tritonKernels22 from "./pr-triton-kernels-22.js";

export const FILMS = {
  "pr-triton-kernels-22": tritonKernels22,
};

// one card look for every credit, above the pup and clear of the HUD's prompt
export const CREDIT_STYLE = { size: 0.026, subSize: 0.019, y: 0.6, card: { bg: "rgba(255,253,244,.96)", border: "#17141f", w: 2, radius: 12, pad: "12px 26px" } };
