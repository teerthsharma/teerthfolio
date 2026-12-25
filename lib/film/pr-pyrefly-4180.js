// The yellow flash. The lines are his; the fact and credit are the card's, word for word.
export default {
  dur: 19, home: 18.2, still: 3.2,
  bubbles: [
    { t: [2.5, 3.85], text: "Every mark I leave, I'm already there.", side: "l", y: 0.8 },
    { t: [7.4, 9.1], text: "Nothing holds you? Let me count.", side: "l", y: 0.8 },
    { t: [9.95, 12.2], text: "208 two-module SCCs chained in one Rust test.", side: "r", y: 0.8 },
    { t: [13.9, 16.45], text: "The failure is pinned at the end with should_panic.", side: "r", y: 0.8 },
  ],
  credit: { t: [17.2, 21.5], text: "facebook/pyrefly #4180", sub: "208 SCCs pinned, chained in one Rust test" },
  cues: [
    [0.45, "bell"], [1.25, "reverse", 0.7], [1.95, "slash"], [1.96, "impact"], [2.5, "choir", 1.3], [3.8, "impact"], [3.85, "drone", 1.8], [4.3, "tritone", 1.0], [4.95, "reverse", 0.75], [5.7, "bell"], [5.75, "choir", 0.9], [6.6, "impact"], [6.65, "drone", 0.8],
    [7.3, "tritone", 0.9], [8.2, "slash"], [8.45, "bell"], [9.15, "reverse", 0.7], [9.85, "impact"], ...[9.95, 10.12, 10.28, 10.42, 10.55, 10.67, 10.78, 10.88, 10.97, 11.05, 11.13, 11.2, 11.27, 11.34, 11.41, 11.48].map((t) => [t, "slash"]),
    [11.6, "impact"], [11.65, "drone", 0.8], [12.35, "impact"], [12.6, "impact"], [13.75, "slash"], [13.88, "impact"], [14.0, "bell"], [15.2, "choir", 1.8], [17.0, "reverse", 0.5], [17.62, "bell"],
  ],
};
