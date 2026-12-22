// Temporary character sheet for the Ringwright: bust, eyes, full figure, the shout. The film replaces this.
import * as C from "../cast/ringwright.js";
import { ring, RINGSKY } from "../cast/ringwright-ring.js";

export const dur = 4;
export const fps = 24;
const TEAL = "#14a39b";

const air = (F, t, cx, cy, r, close, cam = {}) => F.sky("RINGSKY", { t, a: TEAL, b: [cx, cy, r, close], ...cam });
const place = (x, floor, k) => (px, py) => [x + (px - 640) * k, floor + (py - 1200) * k, k];

export const load = (F) => F.shader("RINGSKY", RINGSKY);
export function draw(F, t) {
  F.begin();
  shot: {
    if (t < 1) {
      const cam = { x: 700, y: 320, zoom: 0.9 };
      air(F, t + 2, 640, 250, 330, 0.6, cam);
      F.cels((P) => { ring(P, { x: 640, y: 250, r: 350, t: t + 2, close: 0.6, shape: 0.3, inner: 1 }); C.bust(P, { t, expression: "calm", yaw: -0.08 }); }, cam);
      break shot;
    }
    if (t < 2) {
      const cam = { x: 640, y: 192, zoom: 5.4, roll: -0.06 };
      air(F, t, 640, 200, 200, 1, { ...cam, zoom: 1.6 });
      F.cels((P) => C.head(P, { t, expression: "power" }), cam);
      break shot;
    }
    if (t < 3) {
      air(F, t, 620, 300, 290, 1);
      F.cels((P) => {
        const at = place(540, 696, 0.54), hand = at(...C.RAISE);
        ring(P, { x: 600, y: 300, r: 300, t, close: 1, freeze: 0.7, part: "back", tilt: 0.92, inner: 1 });
        P.with(at, () => C.figure(P, { t }));
        ring(P, { x: hand[0] + 6, y: hand[1] - 8, r: 66, t: t * 2, close: 0.75, tilt: 0.45, roll: -0.4 });
        P.with(place(1130, 680, 0.2), () => C.figure(P, { t, pose: "sign", expression: "calm" }));
      });
      break shot;
    }
    const cam = { x: 660, y: 340, zoom: 1.2, roll: 0.06 };
    air(F, t, 700, 260, 300, 1, { ...cam, zoom: 1.1 });
    F.cels((P) => { ring(P, { x: 700, y: 260, r: 350, t, close: 1, freeze: 1 }); C.bust(P, { t, expression: "shout", yaw: 0.4, pitch: 0.06, hands: "sign", halves: 1 }); }, cam);
  }
  F.end({ t, bloom: 0.85, vig: 0.4, knee: 0.85 });
}
