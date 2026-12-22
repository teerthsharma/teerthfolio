// Temporary character sheet for HOARD: bust, eyes, full figure in the power pose, turned head shouting.
import * as H from "../cast/hoard.js";
import { drawer, greatKey, key, lock } from "../cast/hoard-keys.js";

export const dur = 4;
export const fps = 24;

// the desert observatory at night: black into emerald, gold dust, a dome and dunes along the foot
const SKY_BODY = `
void main() {
  vec2 p = sheet(), d = p - uB.xy;
  float n = fbm9(p * .004 + vec2(uT * .02, 0.)), r = length(d * vec2(1., 1.25));
  vec3 c = mix(vec3(.004, .012, .01), vec3(.012, .09, .06), smoothstep(720., 0., p.y) * .4 + .7 * smoothstep(.45, .85, n));
  c += vec3(.04, .42, .22) * exp(-r * r / 90000.) + vec3(.02, .2, .11) * exp(-r / 250.) + vec3(.16, .12, .03) * exp(-abs(r - 330. - 30. * n) / 7.) * .6;
  float a = atan(d.y, d.x); c += vec3(.16, .11, .02) * smoothstep(.93, 1., sin(a * 36.)) * smoothstep(12., 0., abs(r - 352.)) ;
  for (int i = 0; i < 3; i++) {
    float s = 23. + 31. * float(i); vec2 g = floor(p / s), h = hash2(g + float(i) * 19.), q = (p / s - g - .2 - .6 * h) * s;
    if (hash(g + 3.) < .3) c += vec3(1.5, 1.15, .55) * smoothstep(1.3 + float(i) * .5, .2, length(q)) * (.4 + .6 * h.y);
  }
  float dune = 630. - 46. * fbm(vec2(p.x * .004, 1.)) - 20. * sin(p.x * .006);
  float dome = min(max(length(p - vec2(175., 610.)) - 105., p.y - 610.), max(abs(p.x - 175.) - 118., abs(p.y - 640.) - 36.));
  float slit = max(abs(p.x - 196. - (610. - p.y) * .12) - 9., p.y - 590.);
  if (p.y > dune || dome < 0.) c = vec3(.003, .014, .01) + vec3(.1, .075, .02) * smoothstep(5., 0., abs(p.y - dune));
  if (dome < 0. && slit < 0.) c = vec3(.5, .36, .09);
  o = vec4(c, 1);
}`;
export const load = (F) => F.shader("HOARDSKY", SKY_BODY);

const sky = (F, t, x, y, cam = {}) => F.sky("HOARDSKY", { t, b: [x, y, 0, 0], ...cam });
function cabinet(P) {
  [[150, 130, 96, 1], [330, 76, 60, 0.6], [90, 300, 70, 0.3], [1130, 120, 100, 1], [960, 62, 56, 0.4], [1190, 300, 66, 0.8], [270, 250, 44, 0], [1010, 235, 46, 1]].forEach(([x, y, w, open], i) => drawer(P, { x, y, w, open, kind: i }));
}
export function draw(F, t) {
  F.begin();
  if (t < 1) {
    const cam = { x: 600, y: 268, zoom: 0.98 };
    sky(F, t, 640, 250);
    F.cels((P) => H.bust(P, { t, expression: "calm", arm: "prop" }), cam);
    return F.end({ t, bloom: 0.8 });
  }
  if (t < 2) {
    const cam = { x: 640, y: 196, zoom: 3.5 };
    sky(F, t, 640, 200);
    F.cels((P) => H.head(P, { t, expression: "power" }), cam);
    return F.end({ t, bloom: 0.9, bars: 0.12 });
  }
  if (t < 3) {
    sky(F, t, 640, 300);
    F.cels((P) => {
      cabinet(P);
      greatKey(P, { x: 1085, y: 420, h: 300, ang: -0.12, spin: 0.5, t });
      for (let i = 0; i < 5; i++) key(P, { x: 200 + i * 40, y: 380 + i * 52, len: 80 - i * 6, ang: 0.45, kind: i, glow: 1 });
      lock(P, { x: 330, y: 660, s: 90, open: 0 });
      lock(P, { x: 1010, y: 640, s: 70, open: 1 });
      H.figure(P, { t, x: 640, y: 372, h: 672, expression: "power" });
    });
    return F.end({ t, bloom: 0.9 });
  }
  const cam = { x: 560, y: 250, zoom: 1.45, roll: -0.05 };
  sky(F, t, 640, 230, { zoom: 1.2 });
  F.cels((P) => cabinet(P));
  F.cels((P) => H.bust(P, { t, expression: "shout", arm: "snap", yaw: 0.38, pitch: 0.06 }), cam);
  F.end({ t, bloom: 1 });
}
