// Temporary character sheet for MIRAGE; the film replaces it.
import * as M from "../cast/mirage.js";

export const dur = 4;
export const fps = 24;

// the hall: a black sky over a white floor with no edges
const HALL = `
void main() {
  vec2 p = sheet(); float y = p.y - uB.x;
  vec3 sky = vec3(.012, .011, .018) + vec3(.05, .05, .065) * smoothstep(-260., 0., y);
  float z = 120. / (max(y, 0.) + 5.), x = (p.x - 640.) * z;
  float line = smoothstep(.035, .0, abs(fract(x / 62.) - .5) - .47) * smoothstep(0., 90., y) + smoothstep(.06, .0, abs(fract(z * 2.2) - .5) - .45) * smoothstep(8., 90., y);
  vec3 floor_ = mix(vec3(1.0, .99, .97), vec3(.66, .65, .7), smoothstep(0., 330., y)) - .14 * line;
  floor_ *= .97 + .06 * fbm(p * vec2(.02, .09));
  o = vec4(mix(sky, floor_, smoothstep(-1., 1., y)), 1);
}`;

export const load = (F) => F.shader("HALL", HALL);

const hall = (F, t, horizon, cam = {}) => F.sky("HALL", { t, a: "#000000", b: [horizon, 0, 0, 0], ...cam });

export function draw(F, t) {
  F.begin();
  if (t < 1) {
    const cam = { x: 650, y: 340, zoom: 0.96 };
    hall(F, t, 520);
    F.cels((P) => M.bust(P, { t, fan: t < 0.75 ? "chest" : "side" }), cam);
  } else if (t < 2) {
    const cam = { x: 640, y: 215, zoom: 3.1 };
    hall(F, t, 520);
    F.cels((P) => M.bust(P, { t, mood: t < 1.75 ? "calm" : "power" }), cam);
  } else if (t < 3) {
    hall(F, t, 500);
    F.cels((P) => {
      if (t < 2.75) M.figure(P, { t, pose: "power", mood: "power", glow: 1, x: 620, y: 708, h: 660 });
      else {
        M.figure(P, { t, pose: "stand", x: 330, y: 700, h: 660 });
        M.figure(P, { t, pose: "stand", x: 700, y: 640, h: 240 });
        M.figure(P, { t, pose: "power", mood: "power", x: 1010, y: 640, h: 240 });
      }
    });
  } else {
    const cam = { x: 640, y: 290, zoom: 1.45, roll: -0.05 };
    hall(F, t, 560);
    F.cels((P) => M.bust(P, { t, mood: "shout", yaw: 0.5, pitch: 0.04, wind: 2, stream: -0.6, fan: t < 3.75 ? "none" : "veil" }), cam);
  }
  F.end({ t, bloom: 0.45, sat: 1.05, vig: 0.3 });
}
