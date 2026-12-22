// Temporary character sheet for Beacon; the film replaces it.
import * as B from "../cast/beacon.js";

export const dur = 4;
export const fps = 24;

const BACK = `
void main() { // black storm: banked cloud, slanting rain, a comic dot screen in the dark
  vec2 p = sheet(); vec2 q = p * vec2(.003, .006);
  float n = fbm9(q + 1.4 * vec2(fbm(q * 2. + uT * .2), fbm(q * 2. + 7.)));
  vec3 c = mix(vec3(.018, .024, .075), vec3(.09, .14, .34), smoothstep(.42, .56, n));
  c = mix(c, vec3(.2, .3, .58), smoothstep(.62, .67, n));
  c += uA.rgb * uA.a * exp(-length((p - uB.xy) * vec2(1., 1.3)) / 300.);
  vec2 d = mat2(.707, -.707, .707, .707) * p / 13.; float r = .46 * smoothstep(250., 760., length(p - vec2(640., 300.)));
  c = mix(c, vec3(.006, .008, .03), smoothstep(.1, -.05, length(fract(d) - .5) - r));
  vec2 w = vec2(p.x + p.y * .32, p.y - uT * 1400.); vec2 cell = floor(w / vec2(17., 170.));
  float drop = step(.62, hash(cell)) * smoothstep(1.3, .3, abs(fract(w.x / 17.) - .5) * 17.) * smoothstep(0., .5, fract(w.y / 170.)) * step(fract(w.y / 170.), .5);
  o = vec4(c + drop * vec3(.16, .22, .4), 1);
}`;
export const load = (F) => F.shader("BEACON_STORM", BACK);

const sky = (F, t, cam, k = 0.3) => F.sky("BEACON_STORM", { t, a: "#ffb020", aa: k, b: [640, 520, 0, 0], ...cam });
export function draw(F, t) {
  F.begin();
  const rim = "#cfe6ff";
  if (t < 1) {
    const cam = { x: 640, y: 335, zoom: 0.9 };
    sky(F, t, cam);
    F.cels((P) => B.bust(P, { t, expr: "power", pose: "hips", rim }), cam);
    return F.end({ t, bloom: 0.8 });
  }
  if (t < 2) {
    const cam = { x: 640, y: 214, zoom: 4.3 };
    sky(F, t, cam);
    F.cels((P) => B.head(P, { t, expr: "power", rim }), cam);
    return F.end({ t, bloom: 0.8, bars: 0.1 });
  }
  if (t < 3) {
    sky(F, t, {}, 0.2);
    F.cels((P) => {
      P.fill([[-40, 660, 1], [400, 644], [900, 656], [1320, 636, 1], [1320, 760, 1], [-40, 760, 1]], { col: "#070a1e", ink: "#04050f", inkW: 4, rim: "#4a66c0", rimW: 6, rimDir: [0, -1] });
      B.figure(P, { t, x: 500, y: 690, h: 550, pose: "raise", expr: "power", rim });
      B.figure(P, { t, x: 1100, y: 680, h: 240, pose: "stand", expr: "calm", rim });
    });
    return F.end({ t, bloom: 0.8 });
  }
  const cam = { x: 640, y: 340, zoom: 1.08, roll: -0.05 };
  sky(F, t, cam);
  F.cels((P) => B.bust(P, { t, expr: "shout", pose: "wind", yaw: -0.5, pitch: 0.04, rim }), cam);
  return F.end({ t, bloom: 0.85 });
}
export default { dur, still: 0.5, bubbles: [], cues: [] };
