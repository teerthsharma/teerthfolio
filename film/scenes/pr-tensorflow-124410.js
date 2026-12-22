// Temporary character sheet for Meridian; the film replaces this file.
import * as M from "../cast/meridian.js";
import { twos } from "../fx.js";

export const dur = 4;
export const fps = 24;

// midnight over the dam: a great clock of a moon, the wall, water pouring down it
const DAM = `
void main() {
  vec2 p = sheet();
  vec3 c = mix(vec3(.008, .03, .024), vec3(.03, .13, .095), smoothstep(0., 520., p.y));
  c *= .8 + .4 * fbm9(p * vec2(.004, .009) + vec2(uT * .03, 0.));
  vec2 m = p - uB.xy; float r = length(m), a = atan(m.x, -m.y), R = uB.z;
  c += vec3(.16, .3, .24) * exp(-max(0., r - R) / 90.);
  float disc = smoothstep(R, R - 2., r);
  c = mix(c, mix(vec3(.55, .7, .64), vec3(.86, .93, .88), smoothstep(.5, .56, fbm(m * .014 + 3.))), disc);
  float tick = step(abs(fract(a / 6.2832 * 12. + .5) - .5) * r, 3.4 * R / 190.) * step(R * .8, r) * step(r, R * .93);
  c = mix(c, vec3(.05, .16, .12), tick * disc);
  float wall = smoothstep(uB.w - 2., uB.w, p.y);
  float fall = fbm(vec2(p.x * .045, p.y * .004 - uT * 2.4)), thin = fbm(vec2(p.x * .2, p.y * .012 - uT * 5.));
  vec3 w = mix(vec3(.004, .022, .018), vec3(.09, .26, .2), smoothstep(.45, .66, fall));
  w = mix(w, vec3(.6, .82, .74), smoothstep(.6, .66, fall * .6 + thin * .4));
  float pier = step(abs(fract(p.x / 330. + .2) - .5), .06);
  w = mix(w, vec3(.006, .02, .017) + vec3(.12, .24, .2) * step(abs(fract(p.x / 330. + .2) - .442), .006), pier);
  w += vec3(.35, .55, .47) * smoothstep(12., 0., abs(p.y - uB.w - 7.)) + vec3(.2, .34, .28) * smoothstep(470., 760., p.y) * fbm9(p * .012 + vec2(0., uT));
  c = mix(c, w, wall);
  o = vec4(c, 1);
}`;
export const load = (F) => F.shader("DAM", DAM);
const dam = (F, t, moon, horizon, cam = {}) => F.sky("DAM", { t, b: [moon[0], moon[1], moon[2], horizon], ...cam });

export function draw(F, t) {
  const d = twos(t);
  F.begin();
  if (t < 1) {
    dam(F, t, [915, 215, 190], 520);
    F.cels((P) => M.bust(P, { t: d, arms: "both" }), { x: 640, y: 372, zoom: 0.96 });
  } else if (t < 2) {
    const cam = { x: 640, y: 214, zoom: 4.1 };
    dam(F, t, [640, 200, 190], 520, { x: 640, y: 214, zoom: 2.2 });
    F.cels((P) => M.bust(P, { t: d, expression: "power", glow: 0.2, aura: 0 }), cam);
  } else if (t < 3) {
    dam(F, t, [560, 250, 215], 560);
    F.cels((P) => {
      M.figure(P, { t: d, x: 520, y: 708, h: 682, arms: "power", expression: "power" });
    });
    // a second flush: two full figures are more points than one holds
    F.cels((P) => M.figure(P, { t: d, x: 1100, y: 690, h: 240, arms: "walk", walk: 0.25 }));
  } else {
    dam(F, t, [300, 200, 170], 540);
    F.cels((P) => M.bust(P, { t: d, arms: "flick", expression: "shout", yaw: 0.34, pitch: 0.04, roll: -0.06, flick: 0.8, wind: 2.4 }), { x: 640, y: 320, zoom: 1.2, roll: 0.04 });
  }
  F.end({ t, bloom: 0.75, vig: 0.5 });
}
