// The first way down: one line at the captain's portrait, and the lab's credit over the second world.
export default {
  dur: 11, home: 10.6, still: 4.0, world: 1.85,
  bubbles: [{ t: [2.95, 4.8], text: "There is another sea under this one.", side: "r", y: 0.8 }],
  credit: { t: [10.25, 13.6], text: "Sealvin Labs", sub: "An independent AI research lab.", style: { y: 0.8 } },
  cues: [
    [0.15, "drone", 1.3], [1.0, "reverse", 0.4], [1.82, "impact"], [2.7, "bell"], [3.2, "choir", 1.7], [5.02, "bell"], [5.47, "slash"],
    [6.0, "reverse", 0.85], [6.85, "impact"], [6.91, "drone", 1.4], [8.08, "tritone", 0.85], [8.2, "heartbeat", 0.6], [8.96, "reverse", 0.34], [9.36, "impact"], [10.27, "bell"],
  ],
};
