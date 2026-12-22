import { UPSTREAM_COUNT } from "../world/places.js";

export default {
  dur: 18, home: 17.2, still: 12.3,
  bubbles: [
    { t: [7.0, 8.6], text: "I have carried enough iron.", side: "r", y: 0.78 },
    { t: [11.45, 13.05], text: "Not through me. Go round.", side: "r", y: 0.8 },
    { t: [13.7, 15.6], text: `${UPSTREAM_COUNT} landed contributions.`, side: "r", y: 0.86 },
    { t: [15.8, 17.15], text: "Welcome home.", side: "r", y: 0.8 },
  ],
  credit: { t: [16.5, 21.0], text: "Teerth Sharma · Seal's Topology Land", sub: `${UPSTREAM_COUNT} landed contributions.` },
  cues: [
    [0.2, "drone", 2.0], [1.2, "reverse", 0.95], [2.2, "impact"], [2.45, "bell"], [3.75, "heartbeat", 1.2], [4.6, "tritone", 2.0], [4.95, "slash"], [5.45, "impact"], [5.95, "slash"],
    [7.45, "slash"], [8.3, "bell"], [9.4, "choir", 2.0], [10.45, "reverse", 0.85], [11.3, "impact"], [11.85, "impact"],
    [13.3, "choir", 3.0], [13.3, "bell"], [14.92, "bell"], [16.2, "reverse", 0.5], [17.0, "bell"],
  ],
};
