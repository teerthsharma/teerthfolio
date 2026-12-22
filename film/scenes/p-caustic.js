// Temporary character sheet for the Tidelight Regent; the film replaces this file.
import * as S from "../cast/regent.js";

export const dur = 4;
export const fps = 24;

export const load = (F) => F.shader("DEEP", `
void main() {
  vec2 p = sheet(); vec2 q = p * .005 + vec2(fbm(p * .004 + uT * .1), fbm(p * .004 + 7.)) * 1.7;
  float net = pow(1. - abs(noise(q * 2.3) - noise(q * 3.1 + 4.)), 16.);
  float up = smoothstep(720., 40., p.y);
  float shaft = smoothstep(.45, .8, noise(vec2((p.x + p.y * .28) * .016, uT * .3))) * up;
  vec3 c = vec3(.014, .004, .01) + vec3(.09, .022, .03) * up * up;
  c += vec3(.55, .34, .08) * net * up * .55 + vec3(.3, .18, .08) * shaft * .35;
  c += vec3(.34, .04, .06) * smoothstep(620., 0., length((p - vec2(640, 780)) * vec2(.6, 1.5))) * uK;
  c *= .82 + .36 * fbm9(p * vec2(.012, .03));
  o = vec4(c, 1);
}`);

export function draw(F, t) {
  F.begin();
  const bg = (cam, k = 1) => F.sky("DEEP", { t, k, ...cam });
  if (t < 1) {
    const cam = { x: 620, y: 300, zoom: 0.94 };
    bg(cam);
    F.cels((P) => S.bust(P, { t, pose: "finger", expr: "calm" }), cam);
  } else if (t < 2) {
    const cam = { x: 648, y: 205, zoom: 4.1 };
    bg({ ...cam, zoom: 1.4 }, 0.4);
    F.cels((P) => S.bust(P, { t, expr: "power" }), cam);
  } else if (t < 3) {
    bg({});
    F.cels((P) => S.figure(P, { t, x: 420, y: 712, h: 704, pose: "finger", expr: "power" }));
    F.cels((P) => S.figure(P, { t, x: 990, y: 640, h: 240, pose: "draw", expr: "calm" })); // one whole figure per flush: two overflow the painter
  } else {
    const cam = { x: 600, y: 320, zoom: 1.08 };
    bg(cam);
    F.cels((P) => S.bust(P, { t, pose: "draw", expr: "shout", yaw: -0.3, pitch: 0.05, roll: -0.04 }), cam);
  }
  F.end({ t, bloom: 0.8 });
}
