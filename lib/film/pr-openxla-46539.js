export default {
  dur: 18, home: 17.2, still: 14.7,
  bubbles: [
    { t: [8.4, 9.8], text: "The lamp is lit. Look up!", side: "l", y: 0.74, tone: "shout" },
    { t: [9.9, 11.25], text: "Two answers? Let's make them one.", side: "l", y: 0.78 },
    { t: [12.65, 14.0], text: "Same program, two outputs before,", side: "r", y: 0.76 },
    { t: [14.05, 15.4], text: "one stable output after.", side: "l", y: 0.72 },
  ],
  credit: { t: [15.5, 20], text: "openxla/xla #46539 · 5 lines, deterministic", sub: "Same program, two outputs before, one stable output after." },
  cues: [
    [0.9, "drone", 2.0], [1.6, "reverse", 0.65], [2.29, "impact"], [3.0, "drone", 3.0], [3.45, "tritone", 1.0], [3.98, "impact"], [4.65, "tritone", 0.9], [5.15, "impact"],
    [5.9, "bell"], [6.7, "choir", 3.0], [7.65, "heartbeat", 0.8], [8.4, "impact"], [9.8, "reverse", 0.95], [10.83, "heartbeat", 0.5], [11.3, "slash"], [11.58, "impact"],
    [12.5, "impact"], [12.7, "choir", 2.6], [14.45, "bell"], [15.9, "reverse", 0.6], [16.65, "bell"],
  ],
};
