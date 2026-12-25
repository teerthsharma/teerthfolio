// The symbol of peace. The lines are his; the fact and credit are the card's, word for word.
export default {
  dur: 18.8, home: 18, still: 3.3,
  bubbles: [
    { t: [3.95, 5.4], text: "One program. Two answers.", side: "l", y: 0.8 },
    { t: [5.6, 6.7], text: "Is that all of it?", side: "r", y: 0.8 },
    { t: [9.1, 10.35], text: "Same program, two outputs before,", side: "r", y: 0.8 },
    { t: [10.4, 11.5], text: "UNITED STATES OF...", side: "l", y: 0.8, tone: "shout" },
    { t: [14.25, 15.45], text: "one stable output after.", side: "l", y: 0.8 },
    { t: [15.5, 16.75], text: "Next, it's your turn.", side: "r", y: 0.8 },
  ],
  credit: { t: [17.0, 21.5], text: "openxla/xla #46539 · 5 lines, deterministic", sub: "Same program, two outputs before, one stable output after." },
  cues: [
    [0.45, "bell"], [1.25, "reverse", 0.7], [1.95, "impact"], [2.5, "choir", 1.4], [2.75, "impact"], [3.9, "tritone", 1.0], [4.9, "reverse", 0.6], [5.5, "impact"], [5.55, "drone", 1.2], [6.8, "choir", 1.2], [7.9, "heartbeat", 1.0],
    [8.6, "reverse", 0.75], [9.35, "impact"], [9.4, "tritone", 0.9], [10.3, "choir", 1.2], [10.9, "reverse", 0.95], [11.85, "impact"], [12.1, "impact"], [12.7, "impact"], [12.75, "drone", 1.6], [14.3, "bell"], [14.4, "choir", 2.0], [16.8, "reverse", 0.5], [17.42, "bell"],
  ],
};
