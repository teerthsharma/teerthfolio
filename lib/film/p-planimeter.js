// The boy at the back of the class. The lines are his; the facts and credit are the card's, word for word.
export default {
  dur: 18, home: 17.2, still: 9.0,
  bubbles: [
    { t: [4.2, 5.25], text: "Fifty. Again. Every time.", side: "l", y: 0.82 },
    { t: [7.1, 8.05], text: "Get him!", side: "l", y: 0.82, tone: "shout" },
    { t: [8.2, 9.75], text: "I do not guess. I measure.", side: "r", y: 0.82 },
    { t: [12.4, 13.65], text: "Every mark, exactly where I meant it.", side: "r", y: 0.82 },
  ],
  credit: { t: [16.2, 20.7], text: "teerthsharma/planimeter · 495 exact · 33 refused · 0 wrong", sub: "the same 528 files" },
  cues: [
    [0.5, "bell"], [1.25, "reverse", 0.7], [1.95, "impact"], [2.5, "drone", 1.1], ...[0, 1, 2, 3, 4].map((i) => [3.88 + 0.24 * i, "bell"]), [5.3, "impact"], [5.35, "choir", 1.6], [6.6, "heartbeat", 0.4], [7.0, "impact"], [7.05, "drone", 1.0],
    [8.12, "slash"], [8.68, "slash"], [9.24, "slash"], [9.78, "heartbeat", 0.6], [10.4, "impact"], [11.1, "impact"], [11.36, "rush", 0.8], [12.2, "bell"], [12.85, "impact"], [13.25, "bell"], [13.7, "impact"], [13.75, "drone", 1.1], [14.9, "choir", 1.0], [16.0, "reverse", 0.5], [16.62, "bell"],
  ],
};
