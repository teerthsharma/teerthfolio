export default {
  dur: 17.5, home: 16.7, still: 5.6,
  bubbles: [
    { t: [3.35, 5.0], text: "Domain Expansion.", side: "r", y: 0.74 },
    { t: [6.3, 8.1], text: "Malevolent Shrine.", side: "r", y: 0.8, tone: "shout" },
    { t: [9.9, 10.85], text: "Only the scheduled blocks survive.", side: "r", y: 0.76 },
  ],
  credit: { t: [15.9, 20.5], text: "triton-lang/kernels #22 · merged · 804 lines added · 17 tests passed", sub: "A topology-derived sparse attention kernel" },
  cues: [
    [0.3, "drone", 3.0], [1.5, "heartbeat", 1.6], [2.1, "reverse", 0.5], [2.62, "impact"], [3.1, "tritone", 1.6], [4.1, "choir", 4.0], [4.75, "bell"], [6.0, "impact"],
    [8.75, "slash"], [9.0, "slash"], [9.25, "slash"], ...[0, 0.12, 0.24, 0.36, 0.5, 0.65].map((d) => [9.5 + d, "slash"]), [9.55, "impact"],
    [11.35, "slash"], [11.6, "slash"], [11.85, "slash"], [12.05, "impact"], ...[0.2, 0.35, 0.5, 0.65, 0.8, 0.95, 1.1].map((d) => [12.05 + d, "slash"]), [13.5, "drone", 1.4], [14.5, "reverse", 0.5], [15.05, "impact"], [15.3, "bell"],
  ],
};
