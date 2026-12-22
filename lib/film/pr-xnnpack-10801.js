export default {
  dur: 17.5, home: 16.7, still: 12.9,
  bubbles: [
    { t: [7.35, 8.9], text: "You only cut the screen.", side: "r", y: 0.78 },
    { t: [9.6, 11.2], text: "It was there all along.", side: "r", y: 0.8 },
    { t: [11.4, 12.75], text: "6.42% lower peak.", side: "r", y: 0.8, tone: "shout" },
    { t: [12.8, 14.2], text: "Workspace 144 MiB to 112 MiB.", side: "r", y: 0.8 },
    { t: [14.8, 16.15], text: "Some rooms stay folded.", side: "l", y: 0.64 },
  ],
  credit: { t: [16.15, 20.65], text: "google/XNNPACK #10801 · 6.42% lower peak", sub: "MobileNet V1 peak 23.862980 to 22.331730 MiB. Workspace 144 MiB to 112 MiB." },
  cues: [
    [0.9, "reverse", 0.6], [1.5, "slash"], [2.2, "bell"], [2.4, "drone", 2.2], [3.5, "heartbeat", 2.6], [4.9, "tritone", 1.6], [6.0, "reverse", 0.7], [6.72, "impact"], [6.84, "slash"],
    [8.52, "slash"], [8.6, "bell"], [9.45, "choir", 3.0], [9.46, "slash"], [9.71, "slash"], [9.96, "impact"], [11.55, "reverse", 0.6], [12.25, "slash"], [12.46, "impact"], [13.05, "slash"], [13.3, "drone", 1.2], [14.3, "impact"], [14.46, "impact"], [15.12, "slash"], [15.8, "reverse", 0.5], [16.32, "bell"],
  ],
};
