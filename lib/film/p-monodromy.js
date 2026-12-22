export default {
  dur: 19, home: 18.2, still: 7.7,
  bubbles: [
    { t: [4.2, 5.85], text: "Walk it round once. You come back changed.", side: "r", y: 0.76 },
    { t: [10.6, 12.2], text: "Above, it stays open. Below, it closes.", side: "r", y: 0.78 },
    { t: [12.45, 13.8], text: "Can it be undone? Topology answers:", side: "r", y: 0.78, tone: "shout" },
    { t: [13.9, 15.25], text: "it closed below, not above.", side: "l", y: 0.78 },
    { t: [15.3, 16.65], text: "5 dependencies, torch not required.", side: "l", y: 0.78 },
  ],
  credit: { t: [16.7, 21.2], text: "teerthsharma/monodromy · 5 dependencies · torch not required", sub: "No Jacobian required: the loop closes below, not above." },
  cues: [
    [0.3, "drone", 1.2], [0.9, "reverse", 0.4], [1.3, "impact"], [2.34, "bell"], [3.2, "tritone", 1.4], [4.2, "choir", 3.6], [6.15, "drone", 1.8],
    [8.0, "impact"], [9.0, "heartbeat", 1.6], [9.82, "slash"], [10.6, "reverse", 0.9], [11.5, "bell"], [12.3, "impact"], [13.0, "impact"],
    [13.85, "slash"], [13.95, "impact"], [15.35, "bell"], [16.4, "slash"], [16.55, "slash"], [16.7, "slash"], [17.35, "reverse", 0.55], [17.95, "bell"],
  ],
};
