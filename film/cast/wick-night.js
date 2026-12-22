// Wick's ground: a night cedar forest of straight boles in three depths, lime haze where the light is. A full-frame layer for
// F.shader("WICK_NIGHT", NIGHT) then F.sky("WICK_NIGHT", { t, b: [lightX, lightY, 0, 0], k: haze }).
import { lantern } from "./wick-kit.js";

export const NIGHT = /* glsl */ `
// a stand of boles: x is the signed distance in px to the nearest one, y how far across it that is (-1..1)
vec2 boles(vec2 p, float cell, float wide, float seed) {
  float best = 1e4, side = 0.;
  for (int k = -1; k <= 1; k++) {
    float i = floor(p.x / cell) + float(k), h = hash(vec2(i, seed));
    float x = p.x - (i + .2 + .6 * h) * cell - 14. * (h - .5) * (p.y - 360.) / 360.;
    float w = wide * (.45 + 1.1 * hash(vec2(i, seed + 3.))) * (.82 + .18 * smoothstep(0., 560., p.y) + .9 * smoothstep(590., 730., p.y));
    float d = abs(x) - w - 2.5 * (noise(vec2(p.y * .05, i + seed)) - .5);
    if (d < best) { best = d; side = x / w; }
  }
  return vec2(best, side);
}
void main() {
  vec2 p = sheet(); vec2 q = p * .004;
  float n = fbm9(q * vec2(1.4, 2.) + fbm(q + uT * .04));
  vec2 c = (p - uB.xy) / vec2(470., 380.);
  float haze = smoothstep(1.25, 0., length(c) + .4 * (n - .5)) * uK;
  vec3 col = mix(vec3(.003, .01, .011), vec3(.008, .038, .03), smoothstep(.3, .75, n));
  col = mix(col, vec3(.035, .12, .034), smoothstep(.08, .5, haze));
  col = mix(col, vec3(.13, .27, .035), smoothstep(.5, .56, haze + .14 * n));
  col = mix(col, vec3(.34, .52, .07), smoothstep(.84, .88, haze + .12 * n));
  float lit = smoothstep(1.7, .2, length(c)) * uK;
  float away = sign(p.x - uB.x);
  for (int L = 0; L < 3; L++) {
    float f = float(L), cell = L == 0 ? 74. : L == 1 ? 178. : 470.;
    vec2 b = boles(p + vec2(f * 137., 0.), cell, L == 0 ? 7. : L == 1 ? 16. : 40., 1. + f * 4.);
    float m = smoothstep(1.2, -1.2, b.x);
    vec3 bark = L == 0 ? col * .5 + vec3(.001, .012, .011) : L == 1 ? col * .14 + vec3(.004, .022, .019) : vec3(.003, .009, .009);
    bark *= 1. + 1.6 * f * smoothstep(.56, .78, fbm(vec2(p.x * .11 + f * 9., p.y * .008)));
    // one hard band of lantern light on the side that faces it
    float edge = smoothstep(.38, .46, -b.y * away + .25 * (noise(vec2(p.y * .03, f)) - .5));
    bark += vec3(.22, .38, .035) * edge * lit * (.3 + .35 * f);
    col = mix(col, bark, m);
  }
  // the crowns close over the top in ragged needle tiers
  float needle = fbm(p * vec2(.035, .07)) + .5 * ridge(p * vec2(.018, .06));
  col = mix(col, vec3(.002, .009, .008), smoothstep(.0, .04, needle - .5 - p.y * .0045 + .34));
  col = mix(col, vec3(.012, .035, .022), smoothstep(.0, .04, needle - .62 - p.y * .006 + .3) * .8);
  float mist = smoothstep(.36, .8, fbm9(p * vec2(.0035, .013) + vec2(uT * .08, 0.))) * smoothstep(470., 700., p.y);
  col = mix(col, vec3(.04, .11, .075), mist * .9);
  col *= 1. - .5 * smoothstep(.55, 1.25, length((p - vec2(640, 360)) / vec2(700, 420)));
  o = vec4(col * (.92 + .16 * fbm(p * vec2(.4, .09))), 1);
}`;

/** The dark lanterns among the trunks. lit 0..1 is the share of them that burn. Draw it in the painter, behind the cast. */
export function grove(P, { t = 0, lit = 0, n = 130 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 24634.6345, u = a - Math.floor(a), v = b - Math.floor(b), far = i < n * 0.78;
    const s = far ? 0.07 + 0.1 * v : 0.22 + 0.14 * v, x = u * 1400 - 60, y = far ? 40 + 420 * ((i * 0.618) % 1) : 40 + 200 * v;
    if (!far) P.line([[x, -40], [x, y - 96 * s]], [1.5, 1.5], "#020603");
    lantern(P, { x, y, s, t, seed: i, lit: v < lit ? 1 : 0 });
  }
}
