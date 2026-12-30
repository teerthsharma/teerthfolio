// The way up: the two lines, the credit and the sounds of Sealnos Voldiseal's film.
export default {
  dur: 10.8, home: 10.5, still: 3.9, world: 2.3,
  bubbles: [
    { t: [3.1, 4.5], text: "A wall between two worlds?", side: "l", y: 0.8 },
    { t: [5.3, 6.98], text: "Did you think that would hold me?", side: "l", y: 0.8 },
  ],
  credit: { t: [9.6, 13.4], text: "Weddell", sub: "finds the way back.", style: { y: 0.8 } },
  cues: [
    [0.42, "impact"], [0.72, "impact"], [1.02, "impact"], [1.06, "reverse", 0.6], [1.95, "bell"], [2.05, "drone", 2.2], [3.35, "rush", 0.5],
    [4.6, "impact"], [4.74, "impact"], [4.88, "impact"], [5.08, "impact"], [5.8, "heartbeat", 0.55], [6.35, "choir", 0.5], [6.45, "reverse", 0.36],
    [7.0, "impact"], [7.06, "slash"], [7.1, "bell"], [8.38, "slash"], [8.88, "slash"], [9.3, "choir", 1.4], [9.92, "bell"],
  ],
};
