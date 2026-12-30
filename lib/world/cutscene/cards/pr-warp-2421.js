// Warp #2421: the moat's floes colour themselves. No scene plays here; the landform is the show.
export default {
  id: "pr-warp-2421",
  homage: "The floes colouring themselves",
  why: "Colouring a graph resumes at the last hit instead of starting again.",
  stage: { color: "#a06bff", stars: "none", halftone: 0, sfx: "PING" },
  speaker: "land",
  a: { who: "land", text: "No two neighbours alike." },
  b: { who: "seal", text: "2.36 s → 13.2 ms." },
  move: { pose: "point", note: "The colouring runs out from the seed cell." },
};
