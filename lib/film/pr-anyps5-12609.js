import { PLACE_BY_ID } from "../world/places.js";

// The arena duel. The fact and credit are the card's, word for word.
export default {
  dur: 19, home: 18.2, still: 16.4,
  bubbles: [
    { t: [5.95, 7.35], text: "Every blow you throw, I cut into stone.", side: "r", y: 0.8 },
    { t: [9.6, 11.1], text: "Count them, storm. I already have.", side: "r", y: 0.8 },
    { t: [13.4, 15.2], text: "0 differences from a brute-force oracle on 60,000 random series.", side: "r", y: 0.8, tone: "shout" },
    { t: [15.3, 16.7], text: "79 tests passing.", side: "r", y: 0.8, tone: "shout" },
  ],
  credit: { t: [16.8, 21.3], text: "boykopovar/AnyPS5 #12609", sub: `${PLACE_BY_ID["pr-anyps5-12609"].district.name}: 0 diffs in 60,000` },
  cues: [
    [0.9, "reverse", 0.7], [1.6, "impact"], [2.2, "bell"], [2.9, "drone", 2.4], [5.3, "tritone", 1.2], [6.2, "heartbeat", 0.8],
    ...[7.1, 7.52, 7.9, 8.24, 8.55, 9.0, 9.32, 9.74, 9.96, 10.16, 10.34, 10.5, 10.65, 10.78, 10.9, 11.01, 11.11, 11.2, 11.28].map((t) => [t, "slash"]),
    [11.36, "impact"], [11.6, "heartbeat", 0.6], [12.25, "reverse", 0.5], [12.78, "impact"], [13.45, "impact"], [14.05, "bell"], [14.95, "choir", 2.0], [15.21, "impact"], [16.8, "bell"],
  ],
};
