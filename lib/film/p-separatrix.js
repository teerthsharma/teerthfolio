// The boy with the golden wind, at the Colosseum. The lines are his; the fact and credit are the card's, word for word.
export default {
  dur: 18.9, home: 18.1, still: 2.9,
  bubbles: [
    { t: [2.5, 3.75], text: "Stand on one side. Or be refused.", side: "r", y: 0.8 },
    { t: [6.85, 7.95], text: "This is Requiem.", side: "r", y: 0.8 },
    { t: [8.5, 10.25], text: "Back to zero. Now choose your side.", side: "r", y: 0.78, tone: "shout" },
    { t: [10.3, 12.45], text: "Top-k, argmin and threshold: certified or refused.", side: "r", y: 0.78 },
    { t: [12.5, 14.15], text: "MUDA MUDA MUDA!", side: "r", y: 0.82, tone: "shout" },
    { t: [14.7, 16.6], text: "Decided by the data, not by rounding.", side: "l", y: 0.8 },
  ],
  credit: { t: [17.1, 21.6], text: "separatrix", sub: "top-k, argmin and threshold · certified or refused" },
  cues: [
    [0.45, "reverse", 0.35], [0.8, "bell"], [1.25, "reverse", 0.7], [1.95, "impact"], [2.5, "choir", 1.6], [3.75, "tritone", 1.0], [4.15, "impact"], [4.8, "slash"], [4.85, "drone", 1.0], [5.65, "reverse", 0.35], [6.0, "impact"], [6.15, "bell"],
    [6.6, "choir", 1.8], [7.95, "heartbeat", 0.5], [8.45, "slash"], [8.5, "reverse", 1.7], [10.2, "bell"], [10.3, "heartbeat", 0.6], [11.1, "reverse", 0.4], [11.5, "impact"], [11.52, "rush", 2.6], [14.2, "impact"],
    [14.5, "drone", 1.2], [15.7, "choir", 1.2], [16.9, "reverse", 0.5], [17.52, "bell"],
  ],
};
