// Warp #2421: Sealda and Penguin Vader. The lines, the credit, and the sound cues of the duel.
export default {
  dur: 18.4, home: 17.7, still: 6.5,
  bubbles: [
    { t: [6.0, 7.2], text: "No two neighbours alike.", side: "r", y: 0.82 },
    { t: [9.7, 10.5], text: "Slow, you are.", side: "r", y: 0.82 },
    { t: [13.1, 13.95], text: "2.36 s → 13.2 ms.", side: "l", y: 0.82 },
    { t: [13.95, 15.1], text: "Finished, the floor is.", side: "l", y: 0.82 },
  ],
  credit: { t: [16.9, 21.4], text: "NVIDIA Warp #2421", sub: "179× faster colouring", style: { y: 0.8 } },
  cues: [
    [0.45, "reverse", 0.8], [1.45, "rush", 0.5], [2.0, "drone", 1.8], [2.7, "slash"], [3.3, "tritone", 0.7], [4.05, "heartbeat", 0.9], [5.92, "bell"],
    [7.3, "reverse", 0.25], [7.55, "slash"], [8.1, "impact"], [8.5, "slash"], [8.92, "impact"], [9.4, "impact"], [9.65, "slash"], [10.2, "impact"], [10.5, "tritone", 0.7],
    [10.75, "impact"], [11.65, "bell"], [12.1, "reverse", 0.45], [12.55, "impact"], [12.6, "choir", 1.8], [13.9, "slash"], [14.95, "bell"],
    [15.28, "rush", 0.4], [16.0, "reverse", 0.5], [17.1, "bell"],
  ],
};
