// The letter from Entrepreneurs First: the puffin's call, the captain's two words, and the credit.
export default {
  dur: 18.5, home: 17.6, still: 11.4,
  bubbles: [
    { t: [1.45, 2.4], text: "Extra! Extra!", side: "r", y: 0.8 },
    { t: [13.0, 14.45], text: "Set sail.", side: "r", y: 0.8 },
  ],
  credit: { t: [17.0, 21.6], text: "Entrepreneurs First · invited to join", style: { y: 0.8 } },
  cues: [
    [0.3, "reverse", 0.7], [1.36, "bell"], [2.24, "slash"], [2.5, "impact"], [3.5, "slash"], [3.66, "bell"], [4.3, "reverse", 0.9],
    [5.5, "impact"], [5.56, "choir", 1.4], [7.0, "drone", 1.6], [7.9, "impact"], [8.05, "heartbeat", 0.55], [8.62, "tritone", 0.6], [9.2, "slash"],
    [9.45, "reverse", 0.42], [9.9, "impact"], [9.93, "bell"], [12.45, "choir", 2.0], [14.6, "reverse", 0.35], [14.98, "impact"],
    [15.12, "rush", 0.5], [15.62, "impact"], [15.8, "impact"], [16.4, "reverse", 0.5], [17.02, "bell"],
  ],
};
