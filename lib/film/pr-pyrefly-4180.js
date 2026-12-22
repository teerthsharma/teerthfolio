// Wick against the smoke heron. The fact and the credit are the card's, word for word.
export default {
  dur: 18, home: 17.2, still: 9.7,
  bubbles: [
    { t: [2.85, 4.4], text: "Every lamp I light, I'm already there.", side: "r", y: 0.8 },
    { t: [4.9, 6.5], text: "Nothing holds you? Let me count.", side: "r", y: 0.78 },
    { t: [10.6, 12.9], text: "208 two-module SCCs chained in one Rust test.", side: "r", y: 0.8 },
    { t: [13.15, 15.6], text: "The failure is pinned at the end with should_panic.", side: "l", y: 0.8 },
  ],
  credit: { t: [16.0, 20.5], text: "facebook/pyrefly #4180", sub: "208 SCCs pinned · the paper stage folds and the island is behind it" },
  cues: [
    [0.3, "drone", 2.0], [0.95, "bell"], [1.45, "reverse", 0.88], [2.33, "impact"], [2.8, "heartbeat", 1.4], [3.35, "tritone", 1.0], [4.3, "drone", 1.6], [5.05, "impact"], [6.5, "bell"],
    ...[7.25, 7.62, 7.95, 8.22, 8.45, 8.64, 8.8, 8.94].map((t) => [t, "slash"]), [9.2, "impact"], [10.3, "choir", 3.0], [10.6, "slash"], [11.85, "impact"], [12.4, "slash"],
    [13.0, "heartbeat", 1.0], [13.25, "reverse", 0.9], [13.8, "slash"], [14.17, "impact"], [14.2, "bell"], [15.25, "impact"], [15.9, "bell"],
  ],
};
