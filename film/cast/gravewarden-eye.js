// The giant of the Gravewarden's film: the black hole his dead planet circles, with a lidded eye inside the horizon.
// A full-frame layer, so it is GLSL: a scene compiles it in load(F) and draws it as a sky.
// F.shader("WARDENEYE", EYE);  F.sky("WARDENEYE", { t, a: "#c20d1c", aa: lookX, b: [cx, cy, R, open], k: glow, x, y, zoom })
export const EYE = `
vec3 stars(vec2 p, float cell, float keep) {
  vec2 i = floor(p / cell), h = hash2(i); if (h.x > keep) return vec3(0);
  float d = length(p - (i + .5 + (h - .5) * .8) * cell);
  return vec3(1., .82, .66) * smoothstep(2.6, .3, d) * (.5 + .5 * sin(uT * 3. + h.y * 30.));
}
// the disk seen nearly edge on: bands of bone-hot to blood, swirling, in hard cel steps
vec4 disk(vec2 q, float R) {
  float e = length(vec2(q.x, q.y / .24)) / R, a = atan(q.y / .24, q.x);
  if (e < 1.18 || e > 3.7) return vec4(0);
  float s = a - uT * 1.9 / (e * e * .45);
  float n = fbm9(vec2(e * 5.5, s * 1.6) ) * .65 + fbm(vec2(e * 17., s * 4.)) * .35;
  n = mix(n, fbm9(vec2(e * 5.5, (s + 6.2832) * 1.6)) * .65 + fbm(vec2(e * 17., (s + 6.2832) * 4.)) * .35, smoothstep(2.4, 3.1416, a));
  float heat = smoothstep(3.7, 1.2, e) * (.45 + 1.15 * n) - .12;
  vec3 c = mix(vec3(.13, .008, .02), uA.rgb * .8, smoothstep(.3, .34, heat));
  c = mix(c, vec3(1.05, .3, .14), smoothstep(.62, .65, heat));
  c = mix(c, vec3(1.5, 1.2, .85), smoothstep(.9, .93, heat));
  float al = smoothstep(3.7, 2.9, e + .9 * (n - .5)) * smoothstep(1.18, 1.26, e) * smoothstep(.16, .2, heat);
  return vec4(c, al);
}
void main() {
  vec2 p = sheet(), d = p - uB.xy; float R = max(uB.z, 1.), r = length(d), open = clamp(uB.w, 0., 1.);
  // space, bent round the hole
  vec2 lp = uB.xy + d * (1. - 1.5 * R * R / max(r * r, R * R * .9));
  vec2 nq = lp * .0028; vec2 w = vec2(fbm(nq + uT * .03), fbm(nq + 5.));
  float neb = fbm9(nq * vec2(1.4, 2.4) + 2.4 * w);
  vec3 col = vec3(.018, .003, .008);
  col = mix(col, uA.rgb * .17, smoothstep(.46, .49, neb));
  col = mix(col, uA.rgb * .36, smoothstep(.64, .67, neb));
  col += stars(lp, 31., .09) + stars(lp + 500., 83., .12) * 1.4;
  col += uA.rgb * .5 * uK * exp(-max(r - R, 0.) / (R * .9));
  vec2 q = mat2(cos(.2), sin(.2), -sin(.2), cos(.2)) * (d - vec2(0., R * .24));
  vec4 dk = disk(q, R);
  col = mix(col, dk.rgb, dk.a * step(q.y, 0.));
  // the far side of the disk, lifted over the top by the hole's own gravity
  float a = atan(d.y, d.x), band = (r / R - 1.) / .42;
  float n = fbm9(vec2(a * 3. - uT * .9, band * 3.5)) ;
  float arc = smoothstep(.0, .06, band) * smoothstep(1., .55, band + .8 * (n - .5)) * (.25 + .75 * smoothstep(.3, -.7, sin(a)));
  float heat = arc * (.55 + .9 * n) * (1.25 - band * .7);
  col = mix(col, uA.rgb * .85, smoothstep(.2, .24, heat));
  col = mix(col, vec3(1.1, .34, .16), smoothstep(.52, .55, heat));
  col = mix(col, vec3(1.55, 1.25, .9), smoothstep(.82, .85, heat));
  // the horizon and its thin ring of caught light
  col = mix(col, vec3(.006, .0, .002), smoothstep(R + 1.5, R - 1.5, r));
  col += vec3(2.1, 1.3, .9) * smoothstep(R * .028, 0., abs(r - R * 1.03) - R * .006) * uK;
  // ---- the eye
  float W = R * .86, x = d.x / W, lid = 1. - x * x;
  if (abs(x) < 1. && r < R) {
    float top = -R * .56 * open * pow(lid, .8) - R * .05 * x * sin(3. * x), bot = R * .4 * open * pow(lid, 1.1);
    float inside = smoothstep(-1.5, 1.5, d.y - top) * smoothstep(-1.5, 1.5, bot - d.y);
    vec2 ic = d - vec2(uA.a * R * .24, -R * .06); float ir = length(ic) / (R * .4), ia = atan(ic.y, ic.x);
    float vein = smoothstep(.72, .9, ridge(vec2(atan(d.y, d.x) * 4., r / R * 3.) + fbm(d * .03))) * smoothstep(.3, .9, abs(x));
    vec3 e = mix(vec3(.3, .012, .03), vec3(.07, .0, .012), smoothstep(.35, 1., abs(x))) + uA.rgb * vein * .8;
    // a bone-pale iris counted round with tally strokes, and a pupil cut in the shape of a headstone
    float fib = noise(vec2(ia * 26., ir * 3. - uT * .4));
    vec3 iris = mix(vec3(1.5, 1.34, 1.1), vec3(.66, .54, .44), smoothstep(.56, .6, ir + .22 * (fib - .5)));
    float tick = smoothstep(.62, .72, abs(sin(ia * 24. + uT * .15))) * smoothstep(.7, .73, ir) * smoothstep(.9, .87, ir);
    iris = mix(iris, vec3(.09, .02, .025), tick);
    iris = mix(iris, uA.rgb * .9, smoothstep(.91, .94, ir));
    iris = mix(iris, vec3(.03, .0, .004), smoothstep(.98, 1., ir));
    e = mix(e, iris, smoothstep(1.08, 1.05, ir));
    vec2 g = ic / R; float pw = .105 + .006 * sin(uT * 2.);
    float stn = min(max(abs(g.x) - pw, max(-g.y - .03, g.y - .2)), length(g + vec2(0., .03)) - pw);
    e = mix(e, vec3(.004, .0, .0), smoothstep(1.2 / R, -1.2 / R, stn));
    float cross = min(max(abs(g.x) - .014, abs(g.y + .005) - .085), max(abs(g.x) - .056, abs(g.y + .035) - .014));
    e = mix(e, uA.rgb * 2.6, smoothstep(1.2 / R, -1.2 / R, cross));
    e += vec3(2.4, 2.2, 1.9) * smoothstep(1.5, -1.5, length(ic - vec2(-R * .21, -R * .17)) - R * .045);
    e *= .28 + .72 * smoothstep(0., R * .2, d.y - top);
    col = mix(col, e, inside * step(.02, open));
    float edge = min(abs(d.y - top), abs(d.y - bot));
    col = mix(col, vec3(.0), smoothstep(R * .05 * lid + 2., R * .05 * lid, edge));
    col += uA.rgb * 1.5 * smoothstep(R * .012 + 1.2, R * .012, abs(d.y - top + R * .045 * lid)) * lid;
    col += uA.rgb * .8 * smoothstep(R * .01 + 1., R * .01, abs(d.y - bot - R * .045 * lid)) * lid;
    // folds of the great lid
    for (float i = 1.; i < 3.; i++) col += uA.rgb * (.5 / i) * smoothstep(R * .008 + 1., R * .008, abs(d.y - top + R * (.09 * i + .03) * lid)) * smoothstep(1., .5, abs(x));
  }
  col += uA.rgb * .55 * uK * open * exp(-length(d * vec2(.55, 1.5)) / (R * .42));
  // the near side of the disk passes in front
  col = mix(col, dk.rgb, dk.a * step(0., q.y));
  col *= .92 + .16 * fbm(p * vec2(.5, .22));
  o = vec4(col, 1);
}`;
