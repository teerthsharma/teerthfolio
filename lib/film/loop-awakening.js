// Three clean rides. He waits, pours, and finishes it without looking.
export default {
  dur: 15.8, home: 15.2, still: 12.7,
  bubbles: [
    { t: [3.35, 4.6], text: "Three clean rides.", side: "r", y: 0.8 },
    { t: [4.8, 6.15], text: "I have waited longer for tea.", side: "l", y: 0.81 },
    { t: [11.85, 13.15], text: "The contract is complete.", side: "r", y: 0.8 },
  ],
  credit: { t: [14.4, 18.8], text: "The Loop · three clean rides", style: { y: 0.8 } },
  cues: [
    [0.25, "rush", 0.5], [0.8, "choir", 1.2], [0.98, "bell"], [1.35, "reverse", 0.65], [1.64, "impact"], [2.0, "slash"], [2.62, "bell"], [3.2, "drone", 1.5], [3.25, "heartbeat", 0.4], [3.75, "heartbeat", 0.4], [4.25, "heartbeat", 0.4],
    [4.7, "drone", 1.5], [4.75, "tritone", 1.0], [5.78, "slash"], [6.48, "bell"], [6.55, "choir", 1.4], [7.95, "reverse", 0.6], [8.58, "impact"], [9.45, "bell"], [9.9, "reverse", 0.5],
    [10.4, "impact"], [10.42, "bell"], [10.5, "choir", 1.5], [10.96, "bell"], [11.6, "drone", 1.6], [12.4, "bell"], [13.5, "bell"], [14.0, "reverse", 0.5], [14.62, "bell"],
  ],
};
