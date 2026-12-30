// The demon lord who works a burger counter. The lines are his; the fact and credit are the card's, word for word.
export default {
  dur: 18.75, home: 17.95, still: 9.4,
  bubbles: [
    { t: [1.6, 3.4], text: "Welcome. I will be right with you.", side: "r", y: 0.8 },
    { t: [6.75, 7.6], text: "You again.", side: "l", y: 0.82 },
    { t: [10.0, 11.9], text: "I do not relearn. I remember.", side: "r", y: 0.82 },
    { t: [13.95, 16.95], text: "11× lower regret than the best baseline, 10/10 fresh seeds.", side: "r", y: 0.8 },
  ],
  credit: { t: [17.1, 21.6], text: "Asmodeus", sub: "When an old pattern returns, it remembers instead of relearning.", style: { y: 0.8 } },
  cues: [
    [0.5, "tritone", 0.8], [0.9, "drone", 0.8], [1.5, "bell"], [1.9, "slash"], [2.72, "impact"], [2.75, "tritone", 0.8], [3.55, "rush", 0.4], [3.78, "impact"], [4.12, "slash"], [4.75, "reverse", 0.9], [5.7, "heartbeat", 0.8], [6.05, "drone", 0.6], [6.62, "impact"], [6.64, "choir", 0.8],
    [7.3, "impact"], [7.66, "impact"], [8.02, "impact"], [8.1, "choir", 1.8], [9.9, "bell"], [10.0, "drone", 1.4], [10.86, "slash"], [11.24, "slash"], [11.5, "impact"], [11.52, "choir", 0.8], [12.3, "rush", 0.4], [12.74, "heartbeat", 0.5], [13.05, "reverse", 0.25],
    [13.3, "impact"], [13.47, "impact"], [13.48, "drone", 1.0], [14.05, "rush", 0.5], [14.56, "bell"], [14.7, "reverse", 0.9], [15.65, "choir", 0.8], [16.12, "slash"], [16.75, "bell"], [17.3, "bell"],
  ],
};
