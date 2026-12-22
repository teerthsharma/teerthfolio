// TEMPORARY character sheet for the Horizon King (cast/orsk.js, cast/orsk-body.js); the film replaces this file.
// t < 1 bust, < 2 eyes, < 3 full figure in the power pose, < 4 head turned, shouting. Past dur: 4.5 small figures and
// silhouette, 5.5 the planted stance and the slice.
import { bust, figure, SILHOUETTE } from "../cast/orsk-body.js";

export const dur = 4;
export const fps = 24;

// the white-hot plain: a crimson sky burning to white at the horizon, a huge sun, cracked pale ground. uB.x: horizon
const PLAIN = `
void main() {
  vec2 p = sheet(); float h = uB.x, up = clamp((h - p.y) / h, 0., 1.);
  vec3 c = mix(vec3(1.25, 1.12, .86), vec3(1., .46, .14), smoothstep(.02, .3, up));
  c = mix(c, vec3(.62, .05, .08), smoothstep(.26, .62, up));
  c = mix(c, vec3(.2, .01, .08), smoothstep(.6, 1., up));
  float cl = fbm9(p * vec2(.0016, .0085) + vec2(uT * .05, 0.) + .6 * fbm(p * .004));
  float band = smoothstep(.55, .57, cl) * smoothstep(.04, .2, up);
  c = mix(c, mix(vec3(1., .66, .28), vec3(.3, .02, .1), smoothstep(.2, .7, up)), band);
  c = mix(c, vec3(1.2, .9, .55), band * smoothstep(.6, .57, cl) * .8);
  vec2 s = p - vec2(330, h - 120.);
  c += vec3(1.3, .95, .55) * (smoothstep(132., 128., length(s)) * .9 + .55 * exp(-length(s) / 190.));
  float ridgeY = h - 16. - 26. * fbm(vec2(p.x * .006, 2.));
  if (p.y > ridgeY) c = vec3(.62, .2, .13);
  if (p.y > h) {
    float d = (p.y - h) / (720. - h);
    vec2 q = vec2((p.x - 640.) / (d + .06), 60. / (d + .06));
    float crack = smoothstep(.93, .99, ridge(q * .012 + fbm(q * .006)));
    c = mix(vec3(1.3, 1.14, .84), vec3(.86, .42, .2), smoothstep(.05, 1., d));
    c = mix(c, vec3(.45, .12, .1), crack * smoothstep(.03, .3, d));
    c = mix(c, vec3(.6, .2, .16), smoothstep(.52, .54, fbm(q * vec2(.004, .011))) * d);
  }
  c += vec3(1., .8, .5) * exp(-abs(p.y - h) / 26.) * .35;
  o = vec4(c, 1);
}`;

export const load = (F) => F.shader("PLAIN", PLAIN);
export function draw(F, t) {
  F.begin();
  const sky = (h, cam = {}) => F.sky("PLAIN", { t, b: [h, 0, 0, 0], ...cam });
  const look = { bloom: 0.5, knee: 0.96, vig: 0.34, sat: 1.12 };
  if (t < 1) {
    sky(540);
    F.cels((P) => bust(P, { t, expression: "power", pose: "raise", glow: 1.4 }), { x: 690, y: 320, zoom: 0.9 });
  } else if (t < 2) {
    sky(560, { zoom: 2 });
    F.cels((P) => bust(P, { t, expression: "power", glow: 2 }), { x: 640, y: 214, zoom: 3.1, roll: -0.03 });
  } else if (t < 3) {
    sky(560);
    F.cels((P) => figure(P, { t, expression: "power", glow: 1.4, k: 0.38, x: 590, y: 700 }));
  } else if (t < 4) {
    sky(600, { zoom: 1.2 });
    F.cels((P) => bust(P, { t, expression: "shout", yaw: 0.3, pitch: -0.08, roll: -0.07, pose: "rally" }), { x: 646, y: 300, zoom: 1.12, roll: 0.04 });
    F.sky("SPEED", { t, a: "#fff1c8", aa: 0.55, b: [640, 300, 0.5, 0], blend: "over" });
  } else if (t < 5) {
    sky(430);
    // one cels call per king: a frame's point budget is per flush
    for (const [x, pose, expression] of [[210, "rest", "calm"], [530, "raise", "shout"], [860, "slice", "power"]]) F.cels((P) => figure(P, { t, pose, expression, x, y: 610, k: 0.17 }));
    F.cels((P) => P.with((x, y) => [1130 + (x - 640) * 0.17, 610 + (y - 1497) * 0.17, 0.17], () => { for (const q of SILHOUETTE) P.fill(q, { col: "#1a0612" }); }));
  } else {
    sky(560);
    for (const [x, pose, expression] of [[340, "rest", "calm"], [920, "slice", "power"]]) F.cels((P) => figure(P, { t, pose, expression, k: 0.4, x, y: 700 }));
  }
  F.end({ t, ...look });
}
