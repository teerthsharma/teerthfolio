export default {
  dur: 18, home: 17.2, still: 9.7,
  bubbles: [
    { t: [3.9, 5.45], text: "Stand on one side. Or be refused.", side: "r", y: 0.8 },
    { t: [8.7, 10.25], text: "Back to zero. Now choose your side.", side: "r", y: 0.78, tone: "shout" },
    { t: [10.45, 12.3], text: "Top-k, argmin and threshold: certified or refused.", side: "r", y: 0.78 },
    { t: [14.2, 15.9], text: "Decided by the data, not by rounding.", side: "l", y: 0.8 },
  ],
  credit: { t: [16.3, 20.8], text: "separatrix", sub: "top-k, argmin and threshold · certified or refused" },
  cues: [
    [0.2, "drone", 2.6], [0.45, "reverse", 0.5], [0.958, "impact"], [1.5, "tritone", 1.4], [2.3, "heartbeat", 1.4], [2.875, "bell"],
    [3.75, "drone", 2.4], [5.6, "reverse", 0.7], [6.333, "impact"], [6.333, "slash"], [6.75, "heartbeat", 1.1], [7.29, "slash"], [7.75, "impact"],
    [8.35, "reverse", 1.6], [8.4, "choir", 3.6], [10.0, "bell"], ...[10.875, 11.083, 11.292, 11.5, 11.708, 11.917].map((t) => [t, "slash"]),
    ...[12.625, 12.875, 13.125, 13.417, 13.625, 13.875].map((t) => [t, "impact"]), [14.2, "heartbeat", 1.1], [14.958, "slash"], [14.958, "impact"],
    [15.3, "choir", 1.6], [16.2, "impact"], [16.95, "bell"],
  ].sort((a, b) => a[0] - b[0]),
};
