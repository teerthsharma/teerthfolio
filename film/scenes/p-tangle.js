// Character sheet for the Tide Knotter (film/cast/tide-knotter.js), to be replaced by the film: bust, eyes, full figure, turned shout.
import { partner } from "../cast/tide-knotter-partner.js";
import * as T from "../cast/tide-knotter.js";

export const dur = 4;
export const fps = 24;

// the hour between: deep blue to plum to gold over an open sea, banked cloud, one low sun
const DUSK = `
void main() {
  vec2 p = sheet(); float h = 500., y = (h - p.y) / h;
  vec3 c = mix(vec3(1., .72, .32), vec3(.93, .25, .5), smoothstep(.02, .3, y));
  c = mix(c, vec3(.3, .12, .5), smoothstep(.24, .58, y)); c = mix(c, vec3(.03, .07, .26), smoothstep(.52, 1., y));
  vec2 q = p * vec2(.0026, .0062) + vec2(uT * .02, 0.);
  float n = fbm9(q + 1.3 * vec2(fbm(q * 2.), fbm(q * 2. + 7.))), m = smoothstep(.5, .56, n + .12 * smoothstep(.1, .5, y) - .2 * smoothstep(.62, .9, y));
  float lit = smoothstep(.02, .09, n - fbm9(q + vec2(-.03, .09) + 1.3 * vec2(fbm(q * 2.), fbm(q * 2. + 7.))));
  c = mix(c, mix(vec3(.2, .08, .34), vec3(1., .5, .44), lit), m * step(0., y) * .92);
  vec2 s = p - vec2(1010, 470); float d = length(s);
  c += vec3(1., .75, .4) * (1.6 * smoothstep(34., 30., d) + .5 * exp(-d / 90.) + .35 * exp(-abs(s.y) / 3.) * exp(-abs(s.x) / 300.));
  vec2 st = floor(p / 9.); c += step(.986, hash(st)) * smoothstep(.55, .85, y) * smoothstep(2.2, .4, length(p - st * 9. - 4.5)) * .9;
  if (p.y > h) {
    float z = 70. / (p.y - h + 5.), w = fbm(vec2((p.x - 640.) * z * .03, z * 18. - uT * .4));
    c = mix(vec3(.24, .09, .3), vec3(.02, .05, .17), smoothstep(h, 720., p.y));
    c += vec3(1., .55, .3) * smoothstep(.55, .7, w) * (exp(-abs(p.x - 1010.) / 90.) + .1);
  }
  o = vec4(c, 1);
}`;

export const load = (F) => F.shader("DUSK", DUSK);

const SHOTS = [
  (t) => ({ cam: { x: 640, y: 258, zoom: 0.8 }, o: { expr: t < 0.4 ? "calm" : "power" } }),
  () => ({ cam: { x: 640, y: 196, zoom: 3.2, roll: -0.05 }, o: { expr: "power", glow: 2 } }),
  () => ({ cam: {}, o: { expr: "power", wind: 1.3 }, full: true }),
  () => ({ cam: { x: 610, y: 150, zoom: 1.2, roll: 0.05 }, o: { expr: "shout", yaw: -0.34, pitch: 0.04, wind: 2 } }),
];

export function draw(F, t) {
  const i = Math.min(3, Math.floor(t)), { cam, o, full } = SHOTS[i](t);
  F.begin();
  F.sky("DUSK", { t, x: 640, y: full ? 360 : 300, zoom: full ? 1 : 1.1 });
  F.cels((P) => {
    if (full) {
      // a sea wall under the boots, the seal large, and two more at one third height running to each other
      P.fill([[-40, 668, 1], [1320, 650, 1], [1320, 760, 1], [-40, 760, 1]], { col: "#1a0f2c", ink: "#0a0514", inkW: 3, rim: "#ff9a5c", rimW: 6, rimDir: [0, -1], tex: 0.5 });
      P.with(T.place(350, 680, 570), () => T.figure(P, { t, ...o, k: T.inkFor(570) }));
      P.with(T.place(820, 660, 240), () => T.figure(P, { t, pose: "run", expr: "shout", k: T.inkFor(240) }));
      P.with(T.place(1120, 660, 240), () => partner(P, { t, pose: "run", dir: -1, phase: t * 9.4 + 1.4, k: T.inkFor(240) }));
    } else T.figure(P, { t, ...o });
  }, cam);
  F.end({ t, bloom: 0.7, vig: 0.35, grain: 0.028 });
}
