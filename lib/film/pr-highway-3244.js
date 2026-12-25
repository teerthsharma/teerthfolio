// The king of conquerors. The lines are his; the facts and credit are the card's, word for word.
export default {
  dur: 18, home: 17.2, still: 3.2,
  bubbles: [
    { t: [3.9, 5.75], text: "One by one? That is no way to search.", side: "r", y: 0.82 },
    { t: [6.3, 8.15], text: "Walls fall. A king needs the horizon.", side: "r", y: 0.82 },
    { t: [11.2, 12.9], text: "One cut. The answer stood waiting.", side: "r", y: 0.82, tone: "shout" },
    { t: [13.7, 14.9], text: "65.5x fewer comparisons.", side: "r", y: 0.82 },
    { t: [14.95, 16.1], text: "The slice already knew.", side: "r", y: 0.82 },
  ],
  credit: { t: [16.2, 20.7], text: "google/highway #3244 · 65.5x fewer comparisons", sub: "The slice already knew." },
  cues: [
    [0.45, "drone", 1.2], [1.25, "reverse", 0.7], [1.95, "impact"], [2.5, "tritone", 1.0], [3.7, "drone", 1.2], ...[3.8, 3.95, 4.08, 4.2, 4.3, 4.4, 4.5].map((t) => [t, "bell"]), [5.0, "impact"], [5.05, "reverse", 0.95], [6.1, "impact"], [6.15, "choir", 1.6],
    [7.6, "impact"], [8.1, "impact"], [8.6, "rush", 1.2], [8.6, "impact"], [9.8, "drone", 1.2], [9.8, "rush", 1.1], [11.0, "slash"], [11.02, "impact"], [12.3, "impact"], [12.35, "choir", 1.4], [12.9, "slash"], [13.3, "slash"], [13.7, "bell"], [14.9, "choir", 1.0], [16.0, "reverse", 0.5], [16.62, "bell"],
  ],
};
