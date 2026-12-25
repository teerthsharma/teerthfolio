// The overlord of the great tomb. The lines are his; the facts and credit are the card's, word for word.
export default {
  dur: 18, home: 17.2, still: 3.2,
  bubbles: [
    { t: [2.7, 4.2], text: "Every door answers to my ring.", side: "r", y: 0.82 },
    { t: [8.4, 9.9], text: "Your time is up.", side: "r", y: 0.82 },
    { t: [11.4, 13.05], text: "145 lines changed across 4 files.", side: "r", y: 0.82, tone: "shout" },
    { t: [13.1, 14.9], text: "pods, nodes and daemonsets access no longer granted cluster wide.", side: "r", y: 0.8 },
    { t: [14.95, 16.15], text: "Only the needed door stays open.", side: "r", y: 0.8 },
  ],
  credit: { t: [16.2, 20.7], text: "dsx-ai-factory/topograph #432", sub: "145 lines gated" },
  cues: [
    [0.45, "bell"], [1.25, "reverse", 0.7], [1.95, "impact"], [2.5, "choir", 1.3], [3.8, "drone", 1.2], [5.0, "tritone", 0.8], [5.95, "impact"], [6.7, "heartbeat", 0.8], [7.5, "impact"], [7.52, "slash"], [8.2, "bell"], [8.9, "bell"], [9.0, "reverse", 1.0], [9.35, "bell"], [9.6, "bell"], [9.8, "bell"],
    [10.0, "impact"], [10.05, "choir", 1.4], ...[11.55, 11.75, 11.95, 12.12, 12.28, 12.42, 12.55, 12.68, 12.8, 12.9].map((t) => [t, "slash"]), [13.0, "impact"], [13.1, "drone", 1.6], [15.1, "bell"], [16.0, "reverse", 0.5], [16.62, "bell"],
  ],
};
