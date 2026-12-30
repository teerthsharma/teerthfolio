// zstd #4724: the dictionary trainer deleted the wrong piece of data; now it deletes the right one. The words and the credit are the brief's.
export default {
  dur: 18, home: 17.75, still: 9.0,
  bubbles: [
    { t: [8.05, 9.38], text: "That one was still needed.", side: "r", y: 0.82 },
    { t: [9.5, 10.5], text: "Take the right one.", side: "r", y: 0.84 },
    { t: [12.98, 14.18], text: "51 wrong deletions → 0.", side: "r", y: 0.82 },
    { t: [14.26, 15.98], text: "49/49 round-trips, byte-identical.", side: "l", y: 0.82 },
  ],
  credit: { t: [16.5, 21], text: "zstd #4724", sub: "51 → 0 wrong deletions" },
  cues: [
    [0.2, "drone", 1.6], [1.0, "reverse", 0.8], [2.22, "impact"], [2.82, "bell"], [3.2, "choir", 1.6], [5.0, "tritone", 1.4], [5.46, "heartbeat", 0.4], [5.9, "heartbeat", 0.4], [6.3, "heartbeat", 0.55],
    [7.2, "drone", 1.2], [7.55, "bell"], [8.0, "choir", 1.4], [8.25, "rush", 0.5], [9.95, "reverse", 0.45], [10.6, "slash"], [11.15, "slash"], [11.16, "impact"],
    [11.6, "reverse", 0.9], [12.8, "impact"], [12.82, "choir", 1.6], [13.75, "bell"], [14.2, "rush", 0.6], [15.0, "reverse", 0.7], [15.76, "bell"], [16.0, "reverse", 0.5], [16.62, "bell"],
  ],
};
