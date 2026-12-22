// Wick's ground: a night cedar forest in three depths. Far off, the pointed crowns of a whole hillside in mist; nearer, trunks that
// carry masses of needles; at the edges of the frame two old boles with their bark and roots. A full-frame layer for
// F.shader("WICK_NIGHT", NIGHT) then F.sky("WICK_NIGHT", { t, b: [lightX, lightY, 0, 0], k: haze }).
import { lantern } from "./wick-kit.js";

export const NIGHT = /* glsl */ `
// a row of far cedars: pointed, in tiers of boughs, their tops at about 'top'
float firs(vec2 p, float cell, float top, float seed) {
  float m = 0.;
  for (int k = -1; k <= 1; k++) {
    float i = floor(p.x / cell) + float(k), h = hash(vec2(i, seed));
    float x = p.x - (i + .2 + .6 * h) * cell, down = p.y - top - 170. * hash(vec2(i, seed + 1.));
    float tier = fract(max(down, 0.) / (34. + 16. * h) + h);
    float wide = min(max(down, 0.) * (.13 + .09 * h) * (.55 + .75 * tier), cell * .6);
    m = max(m, smoothstep(1.5, -1.5, abs(x) - wide + 7. * (noise(vec2(p.y * .11, i + p.x * .02)) - .5)) * step(0., down));
  }
  return m;
}
// one mass of needles, flat-topped, its underside hanging in teeth
float mass(vec2 p, vec2 c, vec2 r, float seed) {
  vec2 d = (p - c) / r;
  d.y += .42 * d.x * d.x - .12;
  float under = step(0., d.y);
  float teeth = abs(fract(p.x / 19. + noise(vec2(p.x * .03, seed))) - .5) * 2. * noise(vec2(p.x * .07, seed + 4.));
  float e = length(d * vec2(1., 1. + .35 * (1. - under))) - 1. + under * (teeth - .35) * .75 + (noise(p * .05 + seed) - .5) * .5;
  return smoothstep(.05, -.05, e);
}
void main() {
  vec2 p = sheet(); vec2 q = p * .004;
  float n = fbm9(q * vec2(1.4, 2.) + fbm(q + uT * .04));
  vec2 c = (p - uB.xy) / vec2(380., 300.);
  float k = min(uK, 1.15);
  float haze = smoothstep(1.3, 0., length(c) + .45 * (n - .5)) * k;
  float lit = smoothstep(2.1, .3, length(c)) * k;
  vec3 col = mix(vec3(.002, .009, .008), vec3(.006, .026, .018), smoothstep(.35, .75, n));
  col = mix(col, vec3(.022, .074, .026), smoothstep(.10, .45, haze));
  col = mix(col, vec3(.064, .155, .028), smoothstep(.50, .58, haze + .14 * n));
  col = mix(col, vec3(.17, .30, .045), smoothstep(.90, .96, haze + .12 * n));
  // the mist that stands behind the hillside: everything nearer is seen against it
  float low = exp(-pow((p.y - 400. + 120. * (n - .5)) / 190., 2.));
  col += vec3(.010, .052, .024) * low * (.55 + .45 * k);
  vec3 air = col;
  // far: two ridges of crowns, each paler at its foot where the mist lies
  for (int L = 0; L < 2; L++) {
    float f = float(L);
    vec2 pp = p + vec2(f * 311. - uCam.x * (.3 - .15 * f), 0.);
    float m = firs(pp, L == 0 ? 92. : 148., L == 0 ? 90. : 215., 3. + f * 7.);
    vec3 tree = air * (L == 0 ? .3 : .12) + vec3(.001, .006, .006);
    tree = mix(tree, air * .92 + vec3(.004, .014, .010), smoothstep(330. + 130. * f, 640. + 60. * f, p.y + 90. * (n - .5)));
    col = mix(col, tree, m);
  }
  // middle: boles with their masses of needles
  {
    vec2 pp = p + vec2(83., 0.);
    float cell = 292., i0 = floor(pp.x / cell);
    vec3 dark = vec3(.0009, .0055, .0050);
    for (int j = -1; j <= 1; j++) {
      float i = i0 + float(j), h = hash(vec2(i, 17.));
      float x = pp.x - (i + .25 + .5 * h) * cell - 20. * (h - .5) * (p.y - 360.) / 360.;
      float foot = smoothstep(520., 690., p.y);
      float w = (17. + 19. * hash(vec2(i, 21.))) * (1. + 1.5 * foot * foot * (1. + noise(vec2(x * .08, i))));
      float m = smoothstep(1.2, -1.2, abs(x) - w - 3. * (noise(vec2(p.y * .06, i)) - .5));
      float edge = smoothstep(.35, .6, -x / w * sign(p.x - uB.x) + .5 * (noise(vec2(p.y * .05, i)) - .5));
      vec3 bark = dark + vec3(.004, .020, .012) * smoothstep(.58, .66, noise(vec2(x * .22, p.y * .018)));
      float u = x / w;
      float stroke = smoothstep(.62, .66, noise(vec2(u * 3.5 + i * 7. + .7 * noise(vec2(p.y * .02, i)), p.y * .011)));
      bark += vec3(.014, .052, .018) * stroke * (.4 + .6 * lit);
      bark = mix(bark, dark * .4, smoothstep(.07, .02, abs(noise(vec2(u * 2.6 + i, p.y * .016)) - .5)));
      col = mix(col, mix(bark, vec3(.085, .20, .034), edge * lit), m);
      col = mix(col, vec3(.07, .17, .03), m * smoothstep(5., 2., w - x * sign(uB.x - p.x)) * (.35 + .65 * lit));
      for (int b = 0; b < 4; b++) {
        float g = hash(vec2(i + float(b) * 7., 29.)), side = b % 2 == 0 ? -1. : 1.;
        vec2 at = vec2(side * (34. + 56. * g), 70. + 96. * float(b) + 40. * g), r = vec2(80. + 60. * g - 5. * float(b), 28. + 12. * g);
        float a = mass(vec2(x, p.y), at, r, i + float(b)), top = mass(vec2(x, p.y + 7.), at, r, i + float(b));
        col = mix(col, dark * .8, a);
        col = mix(col, vec3(.05, .15, .03), a * (1. - top) * (.25 + .75 * lit));
      }
    }
  }
  // mist lies between the middle stand and the old boles
  float mist = smoothstep(.45, .85, fbm9(p * vec2(.0035, .013) + vec2(uT * .08, 0.))) * smoothstep(460., 690., p.y);
  col = mix(col, vec3(.014, .056, .036) + vec3(.035, .08, .012) * lit, mist * .8);
  // near: the two old boles that crop the frame, their ridged bark and spreading roots
  for (int s = 0; s < 2; s++) {
    float side = s == 0 ? 1. : -1.;
    float x = (p.x - (s == 0 ? 8. : 1278.) + uCam.x * .5) * side - 14. * sin(p.y * .006 + float(s) * 2.);
    float foot = smoothstep(470., 720., p.y);
    float w = (s == 0 ? 150. : 128.) + foot * foot * (70. + 80. * noise(vec2(p.x * .045, float(s) * 9.)));
    float d = x - w - 7. * (noise(vec2(p.y * .045, float(s) + 2.)) - .5);
    float m = smoothstep(1.5, -1.5, d);
    float u = x / w;
    float ridge_ = noise(vec2(u * 9. + 1.5 * noise(vec2(p.y * .012, u * 3.)), p.y * .006 + float(s) * 5.));
    vec3 bark = vec3(.003, .016, .012);
    bark += vec3(.016, .070, .034) * smoothstep(.52, .58, ridge_);
    bark += vec3(.020, .055, .010) * smoothstep(.66, .70, ridge_) * smoothstep(-.2, .8, u) * lit;
    bark *= 1. - .7 * smoothstep(.10, .0, abs(noise(vec2(u * 6., p.y * .02)) - .5));
    bark = mix(bark, vec3(.17, .36, .05), smoothstep(-26., -20., d + 16. * (noise(vec2(p.y * .07, 3.)) - .5)) * (.75 + .25 * lit));
    col = mix(col, vec3(.0002, .0014, .0012), smoothstep(10., 4., d));
    col = mix(col, bark, m);
    // their lowest boughs hang into the frame
    float a = max(mass(vec2(x, p.y), vec2(130., 118.), vec2(190., 40.), 41. + float(s)), mass(vec2(x, p.y), vec2(70., 282.), vec2(120., 26.), 47. + float(s)));
    col = mix(col, vec3(.0004, .0026, .0024), a);
  }
  // the crowns close over the top
  float needle = fbm(p * vec2(.035, .07)) + .5 * ridge(p * vec2(.018, .06));
  col = mix(col, vec3(.0005, .003, .003), smoothstep(.0, .04, needle - .5 - p.y * .0045 + .38));
  col *= 1. - .4 * smoothstep(.6, 1.25, length((p - vec2(640, 360)) / vec2(700, 420)));
  o = vec4(col * (.92 + .16 * fbm(p * vec2(.4, .09))), 1);
}`;

/** The dark lanterns among the trunks, at the three depths of the forest. lit 0..1 is the share of them that burn. Draw it in the
    painter, behind the cast. */
export function grove(P, { t = 0, lit = 0, n = 130 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 24634.6345, u = a - Math.floor(a), v = b - Math.floor(b), depth = i < n * 0.66 ? 0 : i < n * 0.92 ? 1 : 2;
    const s = [0.06 + 0.05 * v, 0.15 + 0.07 * v, 0.3 + 0.12 * v][depth], x = u * 1400 - 60, y = [150 + 300 * ((i * 0.618) % 1), 60 + 300 * ((i * 0.618) % 1), 50 + 170 * v][depth];
    if (depth) P.line([[x, -40], [x, y - 96 * s]], [0.6 + 3 * s, 0.6 + 3 * s], "#020603");
    lantern(P, { x, y, s, t, seed: i, lit: v < lit ? 1 : 0, rim: v < lit ? undefined : ["#3c6c14", "#66a018", "#8fd020"][depth] });
  }
}
