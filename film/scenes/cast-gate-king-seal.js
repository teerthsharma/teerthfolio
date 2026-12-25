// Cast sheet for seal Gilgamesh: second n shows drawing n. The portrait, the folded arms, the eyes, the open treasury.
import * as K from "../cast/gate-king-seal.js";
import { lowkey } from "../cast/hoard-aura.js";
import { glsl } from "../gl.js";

export const dur = 4;
export const fps = 24;

// a red sky and the wall of golden ripples running away to the left; the loop counts the gates as GATES does in the cast file
const TREASURY = glsl`
void main() {
  vec2 p = sheet();
  float cloud = fbm(p * vec2(.0016, .0034) + vec2(uT * .02, 0));
  vec3 col = mix(vec3(.2, .012, .03), vec3(.62, .05, .045), smoothstep(.25, .75, cloud));
  col = mix(col, vec3(.95, .22, .08), smoothstep(.62, .82, cloud) * .55);
  for (int n = 71; n >= 0; n--) {
    float i = float(n / 9), j = float(n - 9 * (n / 9)) - 4., s = 1. / (1. + .3 * i);
    vec2 c = vec2(1180. - 1650. * (1. - s) + 60. * s * sin(j * 2.3 + i * 1.7), 330. + j * 300. * s + 90. * s * sin(i * 2.9 + j * 1.1) + mod(i, 2.) * 150. * s);
    vec2 d = (p - c) / (150. * s); if (dot(d, d) > 9.) continue;
    d = mat2(.94, .34, -.34, .94) * d; d.x /= .62;
    float r = length(d), a = atan(d.y, d.x), open = uB.w;
    float w = r + .012 * sin(a * 2. - uT * 4. + i) + .05 * (noise(vec2(a * 1.5, r * 5.) + uT + float(n)) - .5) * smoothstep(3.1, 2.2, abs(a));
    float ring = sin(w * 30. - uT * 9. + a) * .5 + .5, inside = smoothstep(1.04, .96, w) * open;
    vec3 g = mix(vec3(.78, .2, .03), vec3(1.25, .72, .16), smoothstep(.35, .6, ring));
    g = mix(g, vec3(1.7, 1.3, .62), smoothstep(.72, .9, ring) * smoothstep(1.1, .3, w));
    g = mix(g, vec3(2.4, 2.1, 1.35), smoothstep(.34, .06, w));
    col = mix(col, g, inside * smoothstep(1.05, .7, w + .3 * (1. - ring)));
    col += vec3(1., .34, .06) * exp(-max(w - .9, 0.) * 3.6) * .3 * open;
  }
  col = mix(col, col * vec3(.3, .16, .2), uB.z);
  col *= .88 + .24 * fbm(p * vec2(.3, .05));
  o = vec4(col, 1);
}`;
const MOTES = glsl`
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int L = 0; L < 3; L++) {
    float s = 90. + 70. * float(L); vec2 q = p + vec2(uT * 60. + 12. * sin(uT + p.y * .01), uT * (70. + 40. * float(L))), i = floor(q / s), h = hash2(i + float(L) * 19.);
    if (h.x > .34) continue;
    float d = length((q / s - i - .5 - (h - .5) * .5) * s), z = 1. + 2. * hash(i + 3.);
    c += smoothstep(z, z * .2, d) * vec3(2.4, 1.5, .5) + vec3(.6, .24, .05) * exp(-d / (z * 2.4)) * .5;
  }
  o = vec4(c * uK, 0);
}`;
export const load = async (F) => { F.shader("GK_TREASURY", TREASURY); F.shader("GK_MOTES", MOTES); };
const LOOK = { bloom: 0.5, knee: 0.95, vig: 0.5, grain: 0.04, fringe: 0.005, bars: 0.085 };

function portrait(F, t) {
  const cam = { x: 640, y: 262, zoom: 1.22 };
  F.sky("GK_TREASURY", { t, b: [0, 0, 0.35, 1], x: 700, y: 330, zoom: 1.25 });
  F.cels((P) => { K.body(P); K.head(P, { t, pitch: -0.04, dy: 6, rim: K.RIM, open: 0.82 }); }, cam);
  F.sky("GK_MOTES", { t, blend: "add" });
  return LOOK;
}
function arms(F, t) {
  const cam = { x: 600, y: 428, zoom: 0.76, roll: -0.03 };
  F.sky("GK_TREASURY", { t, b: [0, 0, 0.1, 1], x: 560, y: 340 });
  F.cels((P) => K.arsenal(P, (g) => g.s < 0.8), { x: 560, y: 340 });
  F.cels((P) => { K.body(P); K.head(P, { t, yaw: -0.28, pitch: -0.12, dx: -6, dy: 4, rim: K.RIM, open: 0.6, look: [-2, 3], wind: 1.5 }); K.folded(P); }, cam);
  F.sky("GK_MOTES", { t, blend: "add" });
  return LOOK;
}
function eyes(F, t) {
  F.sky("GK_TREASURY", { t, b: [0, 0, 0.3, 1], x: 800, zoom: 2 });
  F.cels((P) => { K.body(P); K.head(P, { t, open: 0.86, glow: 1.3, rim: K.RIM }); }, { x: 640, y: 206, zoom: 3.1 });
  F.sky("GK_MOTES", { t, blend: "add", zoom: 1.6 });
  return { ...LOOK, bars: 0.14 };
}
// seen from below: the legs large, the head far up
const low = (x, y) => { const s = 0.62 + y * 0.00042; return [640 + (x - 640) * s, y * 0.94 + (y * y) * 0.00004]; };
function treasury(F, t) {
  F.sky("GK_TREASURY", { t, b: [0, 0, 0, 1] });
  F.cels((P) => K.arsenal(P));
  F.cels((P) => {
    const D = lowkey(P, [0.56, 0.35, 0.29], [0.82, 0.6, 0.56]);
    D.with(low, () => { K.figure(D, { t }); K.head(D, { t, pitch: 0.06, rim: K.RIM, open: 0.8, glow: 1.6, wind: 2 }); });
  }, { x: 150, y: 700, zoom: 0.43, roll: 0.05 });
  F.sky("GK_MOTES", { t, blend: "add" });
  return { ...LOOK, bloom: 0.6 };
}
export function draw(F, t) {
  F.jolt = [0, 0];
  F.begin([0.1, 0.01, 0.02, 1]);
  F.end({ t, ...[portrait, arms, eyes, treasury][Math.min(3, Math.floor(t))](F, t) });
}
