// Wick's ground: a night cedar forest, three stands of shaggy boles with roots and boughs, black but for a pool of lime. A full-frame layer for
// F.shader("WICK_NIGHT", NIGHT) then F.sky("WICK_NIGHT", { t, b: [lightX, lightY, 0, 0], k: haze }).
import { lantern } from "./wick-kit.js";

export const NIGHT = /* glsl */ `
// a stand of boles: x is the signed distance in px to the nearest one, y how far across it that is (-1..1), z its number
vec3 boles(vec2 p, float cell, float wide, float seed) {
  float best = 1e4, side = 0., id = 0.;
  for (int k = -1; k <= 1; k++) {
    float i = floor(p.x / cell) + float(k), h = hash(vec2(i, seed));
    float x = p.x - (i + .2 + .6 * h) * cell - 22. * (h - .5) * (p.y - 360.) / 360. - 6. * sin(p.y * .012 + i * 3.);
    float w = wide * (.55 + .9 * hash(vec2(i, seed + 3.))) * (.86 + .14 * smoothstep(0., 560., p.y));
    // the roots spread in tongues
    float foot = smoothstep(540., 720., p.y);
    w += wide * foot * foot * (1.6 + 1.6 * noise(vec2(x * .09, i + seed)));
    float d = abs(x) - w - 3. * (noise(vec2(p.y * .06, i + seed)) - .5);
    if (d < best) { best = d; side = x / w; id = i; }
  }
  return vec3(best, side, id);
}
// hanging boughs: ragged needle tiers, 1 where there is foliage
float boughs(vec2 p, float cell, float seed, float droop) {
  float m = 0.;
  for (int k = -1; k <= 1; k++) {
    float i = floor(p.x / cell) + float(k), h = hash(vec2(i, seed));
    vec2 c = vec2((i + h) * cell, droop * (.3 + .9 * hash(vec2(i, seed + 1.))));
    vec2 r = p - c; r.y -= r.x * r.x / cell * .55;
    float teeth = abs(fract(r.x / 17. + h) - .5) * 30. * noise(vec2(r.x * .05, i));
    float d = max(abs(r.x) / cell - .72, (r.y - teeth * step(0., r.y)) / 26. - 1. + abs(r.x) / cell);
    m = max(m, smoothstep(.04, -.04, d) * step(-30., r.y));
  }
  return m;
}
void main() {
  vec2 p = sheet(); vec2 q = p * .004;
  float n = fbm9(q * vec2(1.4, 2.) + fbm(q + uT * .04));
  vec2 c = (p - uB.xy) / vec2(330., 270.);
  float haze = smoothstep(1.2, 0., length(c) + .5 * (n - .5)) * min(uK, 1.15);
  vec3 col = mix(vec3(.001, .004, .004), vec3(.003, .014, .011), smoothstep(.35, .75, n));
  col = mix(col, vec3(.012, .046, .018), smoothstep(.12, .42, haze));
  col = mix(col, vec3(.052, .13, .022), smoothstep(.52, .58, haze + .14 * n));
  col = mix(col, vec3(.17, .30, .04), smoothstep(.90, .95, haze + .12 * n));
  float lit = smoothstep(1.9, .3, length(c)) * min(uK, 1.15);
  float away = sign(p.x - uB.x);
  for (int L = 0; L < 3; L++) {
    float f = float(L), cell = L == 0 ? 96. : L == 1 ? 232. : 540.;
    // nearer stands slide more under the camera
    vec2 pp = p + vec2(f * 137. + uCam.x * (f - 1.) * .35, 0.);
    float wide = L == 0 ? 8. : L == 1 ? 21. : 54.;
    vec3 b = boles(pp, cell, wide, 1. + f * 4.);
    float m = smoothstep(1.2, -1.2, b.x);
    vec3 bark = L == 0 ? col * .42 + vec3(.0006, .006, .005) : L == 1 ? col * .14 + vec3(.0008, .007, .006) : vec3(.0006, .0022, .0022);
    // shaggy bark: long broken ridges that follow the bole
    float ridges = smoothstep(.60, .66, noise(vec2(b.y * wide * .22 + b.z * 7., p.y * .016 + b.y * 2.)) * .7 + .3 * noise(vec2(pp.x * .3, p.y * .05)));
    bark += ridges * f * (vec3(.004, .020, .012) + vec3(.022, .052, .008) * lit * smoothstep(.2, -.7, b.y * away));
    // one hard band of lantern light on the side that faces it
    float edge = smoothstep(.56, .64, -b.y * away + .36 * (noise(vec2(p.y * .045, f + b.z)) - .5));
    bark = mix(bark, vec3(.16, .30, .035) * (.45 + .28 * f), edge * lit);
    col = mix(col, bark, m);
    // boughs hang between one stand and the next
    float leaf = boughs(pp + vec2(61., 0.), cell * 1.35, 11. + f, L == 0 ? 250. : L == 1 ? 180. : 110.);
    col = mix(col, L == 0 ? col * .35 : L == 1 ? vec3(.001, .009, .007) : vec3(.0004, .002, .002), leaf);
  }
  // the crowns close over the top
  float needle = fbm(p * vec2(.035, .07)) + .5 * ridge(p * vec2(.018, .06));
  col = mix(col, vec3(.0005, .003, .003), smoothstep(.0, .04, needle - .5 - p.y * .0045 + .38));
  float mist = smoothstep(.45, .85, fbm9(p * vec2(.0035, .013) + vec2(uT * .08, 0.))) * smoothstep(490., 700., p.y);
  col = mix(col, vec3(.012, .046, .032) + vec3(.03, .07, .01) * lit, mist * .75);
  col *= 1. - .6 * smoothstep(.5, 1.2, length((p - vec2(640, 360)) / vec2(700, 420)));
  o = vec4(col * (.92 + .16 * fbm(p * vec2(.4, .09))), 1);
}`;

/** The dark lanterns among the trunks. lit 0..1 is the share of them that burn. Draw it in the painter, behind the cast. */
export function grove(P, { t = 0, lit = 0, n = 130 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 24634.6345, u = a - Math.floor(a), v = b - Math.floor(b), far = i < n * 0.78;
    const s = far ? 0.07 + 0.1 * v : 0.22 + 0.14 * v, x = u * 1400 - 60, y = far ? 40 + 420 * ((i * 0.618) % 1) : 40 + 200 * v;
    if (!far) P.line([[x, -40], [x, y - 96 * s]], [1.5, 1.5], "#020603");
    lantern(P, { x, y, s, t, seed: i, lit: v < lit ? 1 : 0, rim: v < lit ? undefined : far ? "#4f8a14" : "#8fd020" });
  }
}
