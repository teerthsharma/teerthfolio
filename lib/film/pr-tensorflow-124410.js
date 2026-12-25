// The vampire who stops time, under Cairo's moon. The lines are his; the fact and credit are the card's, word for word.
export default {
  dur: 20, home: 19.2, still: 2.9,
  bubbles: [
    { t: [2.7, 3.55], text: "No hurry.", side: "r", y: 0.78 },
    { t: [5.45, 6.4], text: "The world is mine.", side: "r", y: 0.8 },
    { t: [7.6, 8.9], text: "Noon waits for me.", side: "l", y: 0.78 },
    { t: [11.05, 12.15], text: "You were never needed.", side: "r", y: 0.78 },
    { t: [12.2, 13.5], text: "Four control edges emitted", side: "r", y: 0.78 },
    { t: [14.75, 16.4], text: "MUDA MUDA MUDA!", side: "r", y: 0.82, tone: "shout" },
    { t: [16.7, 18.4], text: "where the unique transitive reduction is three.", side: "r", y: 0.8 },
  ],
  credit: { t: [18.2, 22.7], text: "tensorflow/tensorflow #124410 · 4 edges to 3", sub: "Four control edges emitted where the unique transitive reduction is three." },
  cues: [
    [0.45, "bell"], [1.25, "reverse", 0.7], [1.95, "impact"], [2.5, "choir", 1.6], [2.5, "drone", 2.4], [3.6, "heartbeat", 0.4], [4.05, "heartbeat", 0.4], [4.5, "tritone", 0.8], [5.45, "impact"], [5.7, "reverse", 0.7],
    [6.42, "impact"], [6.6, "bell"], [7.5, "choir", 2.0], [9.25, "slash"], [9.4, "slash"], [9.55, "bell"], [10.0, "heartbeat", 1.6], [11.1, "tritone", 0.9], [12.12, "slash"], [12.13, "impact"], [12.8, "reverse", 0.6],
    [13.4, "impact"], [13.52, "rush", 2.9], [16.45, "reverse", 0.3], [16.75, "impact"], [17.1, "drone", 0.9], [18.0, "reverse", 0.5], [18.62, "bell"],
  ],
};
