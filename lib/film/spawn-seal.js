// The slime that became a lord. The lines are his; the fact and credit are the card's, word for word.
export default {
  dur: 18, home: 17.2, still: 3.1,
  bubbles: [
    { t: [3.75, 5.0], text: "Come here, little storm.", side: "l", y: 0.8 },
    { t: [6.9, 8.8], text: "Hold still. Every ray knows its place.", side: "l", y: 0.82 },
    { t: [8.9, 10.75], text: "Bare metal x86_64. No POSIX. No libc.", side: "r", y: 0.82, tone: "shout" },
    { t: [13.7, 15.85], text: "Memory, files and scheduler, on one sphere.", side: "r", y: 0.8 },
  ],
  credit: { t: [15.9, 20.4], text: "Epsilon-Hollow · lab", sub: "Memory, files and scheduler, on one sphere. · Rust · bare metal x86_64 · no POSIX · no libc", style: { y: 0.8 } },
  cues: [
    [0.75, "bell"], [1.25, "reverse", 0.7], [1.95, "impact"], [2.5, "choir", 1.2], [3.7, "drone", 1.3], [4.2, "impact"], [4.21, "tritone", 0.9], [5.0, "reverse", 0.8], [5.8, "impact"], [5.85, "drone", 1.0], [6.9, "bell"], [7.1, "choir", 1.6], [7.8, "bell"], [8.1, "reverse", 0.7],
    [8.8, "impact"], ...[8.97, 9.14, 9.3, 9.47, 9.64, 9.8, 9.97, 10.14, 10.3].map((t) => [t, "slash"]), [10.4, "heartbeat", 0.9], [10.8, "bell"], [11.4, "impact"], [11.45, "choir", 1.6], [12.4, "tritone", 0.6], [13.0, "reverse", 0.9], [13.9, "impact"], [14.0, "bell"], [15.0, "choir", 1.0], [16.0, "reverse", 0.5], [16.62, "bell"],
  ],
};
