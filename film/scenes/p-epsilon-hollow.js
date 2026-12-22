// Temporary character sheet for the Gravewarden. t<1 bust, t<2 eyes, t<3 the full figure, t<4 the shout; past 4, extra checks:
// 4 figure at one third of the frame, 5 blade poses, 6 the lifting hand, 7 the army and graves.
import * as K from "../cast/gravewarden.js";
import * as D from "../cast/gravewarden-dead.js";
import { EYE } from "../cast/gravewarden-eye.js";

export const dur = 4;
export const fps = 24;

// a blood sky with a bone-white burst behind the head, so the black mane reads, and torn black cloud round it
const HALO = `
void main() {
  vec2 p = sheet(), c = p - uB.xy; float r = length(c * vec2(.8, 1.05)) / 520.;
  vec2 q = p * .0045; q.x -= uT * .5; vec2 w = vec2(fbm(q * vec2(.6, 1.4)), fbm(q + 7.));
  float smoke = fbm9(q * vec2(1.3, 2.6) + 2.2 * w), torn = smoke + .3 * ridge(q * vec2(1.7, 3.) + w + 3.);
  float halo = smoothstep(1.25, 0., r + .6 * (smoke - .5));
  vec3 col = mix(vec3(.07, .004, .012), uA.rgb * .42, smoothstep(0., .42, halo));
  col = mix(col, uA.rgb * .82, smoothstep(.45, .48, halo));
  col = mix(col, vec3(.98, .42, .2), smoothstep(.68, .71, halo));
  col = mix(col, vec3(1., .9, .72), smoothstep(.82, .85, halo));
  col = mix(col, vec3(.028, .003, .007), smoothstep(.66, .685, torn) * (1. - smoothstep(.5, .8, halo)) * .95);
  float a = atan(c.y, c.x), ray = smoothstep(.62, .72, noise(vec2(a * 19., floor(uT * 8.)))) * smoothstep(.45, 1.1, r);
  col = mix(col, vec3(.02, .002, .006), ray * .55 * uK);
  vec2 i = floor(p / 29.), h = hash2(i); if (h.x < .06) col += vec3(1., .8, .62) * smoothstep(2.6, .4, length(p - (i + .5 + (h - .5) * .8) * 29. - vec2(9. * sin(uT + h.y * 6.), 0.))) * (1. - halo);
  o = vec4(col * (.9 + .2 * fbm(p * vec2(.5, .2))), 1);
}`;

export const load = (F) => { F.shader("GRAVEHALO", HALO); F.shader("WARDENEYE", EYE); };

const back = (F, t, b = [640, 250], cam = {}) => F.sky("GRAVEHALO", { t, a: "#c20d1c", b: [b[0], b[1], 0, 0], ...cam });
const ground = (P, y) => {
  P.fill([[-60, y + 34, 1], [240, y + 2], [520, y - 6], [700, y - 10], [900, y + 4], [1340, y + 40, 1], [1340, 800, 1], [-60, 800, 1]], { col: "#14070a", col2: "#050102", grad: [640, y, 640, y + 160], ink: "#030001", inkW: 4, rim: "#e8303a", rimW: 8, rimDir: [0, -1], tex: 0.6 });
};

export function draw(F, t) {
  F.begin();
  if (t < 1) {
    const cam = { x: 640, y: 340, zoom: 0.96 };
    back(F, t);
    F.cels((P) => K.bust(P, { t, raise: 1, glow: 1.25 }), cam);
  } else if (t < 2) {
    const cam = { x: 640, y: 204, zoom: 3.6 };
    back(F, t, [640, 200], cam);
    F.cels((P) => K.head(P, { t, expr: "power", glow: 1.9 }), cam);
  } else if (t < 3) {
    back(F, t, [640, 230]);
    F.cels((P) => { ground(P, 660); K.figure(P, { t, y: 668, s: 0.96, pose: "raise", expr: "power", glow: 1.7 }); });
  } else if (t < 4) {
    const cam = { x: 648, y: 300, zoom: 1.4, roll: -0.05 };
    back(F, t, [660, 260]);
    F.cels((P) => K.bust(P, { t, expr: "shout", yaw: -0.42, pitch: 0.1, roll: 0.07, glow: 1.9, wind: 2.2 }), cam);
  } else if (t < 5) {
    back(F, t, [640, 420]);
    F.cels((P) => { ground(P, 560); K.figure(P, { t, x: 360, y: 566, s: 0.35, pose: "raise" }); K.figure(P, { t, x: 640, y: 560, s: 0.35, pose: "plant" }); K.figure(P, { t, x: 920, y: 566, s: 0.35, pose: "cut", expr: "shout", glow: 1.8 }); });
  } else if (t < 6) {
    back(F, t, [640, 300]);
    F.cels((P) => { ground(P, 670); K.figure(P, { t, x: 330, y: 680, s: 0.82, pose: "plant", expr: "shout", glow: 1.8 }); K.figure(P, { t, x: 920, y: 680, s: 0.82, pose: "cut", expr: "power", glow: 1.6 }); });
  } else if (t < 7) {
    back(F, t, [640, 300]);
    F.cels((P) => { K.wisps(P, 420, 470, 1.6, t); K.placed(P, 420, 600, 1.9, () => K.hand(P)); K.blade(P, { x: 920, y: 610, len: 540, ang: 0.15, form: 1, t }); });
  } else if (t < 8) {
    F.sky("WARDENEYE", { t, a: "#c20d1c", b: [640, 300, 190, 1], k: 1 });
  } else if (t < 9) {
    back(F, t, [640, 420]);
    F.cels((P) => { ground(P, 560); for (const k of [0, 1, 2]) D.horror(P, { x: 220 + 420 * k, y: 580, kind: k, seed: k, lit: 1, t }); for (let i = 0; i < 5; i++) D.shade(P, { x: 130 + 255 * i, y: 690, s: 0.95, seed: i, rise: i ? 1 : 0.6, bow: i > 2 ? 1 : i === 2 ? 0.5 : 0, face: i < 2 ? 1 : -1, t, drain: i === 4 ? 0.55 : 0, pour: [1180, 200] }); });
  } else if (t < 10) {
    F.sky("WARDENEYE", { t, a: "#c20d1c", b: [850, 200, 130, 1], k: 1 });
    F.cels((P) => { D.planet(P, { x: 420, y: 500, r: 200, t, lit: 1 }); K.figure(P, { t, x: 420, y: 306, s: 0.14, pose: "plant", glow: 1.8 }); });
  } else if (t < 11) {
    back(F, t, [700, 260]);
    F.cels((P) => K.bust(P, { t, yaw: 0.45, pitch: -0.06, roll: -0.05, glow: 1 }), { x: 660, y: 270, zoom: 1.55 });
  } else if (t < 12) {
    back(F, t, [640, 330]);
    F.cels((P) => { ground(P, 660); K.figure(P, { t, x: 340, y: 668, s: 0.88, pose: "carry" }); K.figure(P, { t, x: 930, y: 668, s: 0.88, pose: "stand", expr: "shout", glow: 1.6 }); });
  }
  F.end({ t, bloom: 0.85, vig: 0.5 });
}
