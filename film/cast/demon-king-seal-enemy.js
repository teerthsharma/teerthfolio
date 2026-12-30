// The enemy of crossing-up: the second world itself, slabs of black glass slamming shut one behind another toward the lens,
// with the film's magic circles set between them. One hard light from the upper left.
import { glsl } from "../gl.js";

// uK: the slam, far pairs first and the nearest last, 0..1. uB: vanishing point, screen half-gap of the nearest pair, strength of the circles
const WALLS = glsl`
// a circle of invented marks: rims, a turning band of strokes, a star
float sigil(vec2 q, float R, float turnBy) {
  float r = length(q) / R, a = atan(q.y, q.x) + turnBy, px = 1.4 / R;
  float l = smoothstep(px * 2.2, 0., abs(r - 1.)) + smoothstep(px, 0., abs(r - .955)) + smoothstep(px * 1.4, 0., abs(r - .80)) + smoothstep(px, 0., abs(r - .55));
  float n = 64., u = (a / 6.28318 + .5) * n, i = floor(u), v = (r - .815) / .125; vec2 g = vec2(fract(u), v);
  if (v > 0. && v < 1.) {
    float h = hash(vec2(i, R)), k = floor(hash(vec2(i, R + 7.)) * 4.);
    vec2 w = vec2(abs(g.x - .5), g.y - .5);                          // mirrored marks, so that none reads as a letter
    float m = 0.;
    if (k == 0.) m = smoothstep(.09, .03, abs(w.x * .9 + abs(w.y) * .8 - .26)) + smoothstep(.1, .05, length(w * vec2(1.4, 1.)));
    else if (k == 1.) m = smoothstep(.1, .04, abs(w.y + w.x * 1.1 - .2 * h - .05)) * step(w.x, .3) + smoothstep(.1, .04, abs(w.y + w.x * 1.1 + .26)) * step(w.x, .3);
    else if (k == 2.) m = smoothstep(.09, .04, w.x) * step(abs(w.y), .38) + smoothstep(.13, .06, length(w - vec2(.27, .3 * h - .1)));
    else m = smoothstep(.09, .03, abs(length(w - vec2(0., .1)) - .24)) * step(w.y, .12) + smoothstep(.08, .03, abs(w.y + .28)) * step(w.x, .28);
    l += min(m, 1.) * .9;
  }
  for (int j = 0; j < 2; j++) { float b = a + float(j) * .5236 - turnBy * 2.; float s = mod(b, 1.0472) - .5236; l += smoothstep(px * 1.2, 0., abs(r * cos(s) - .8 * .866)) * step(r, .8); }
  return l;
}
float slam(float f) { return smoothstep(0., 1., clamp((uK - (.74 - .082 * min(f, 9.))) / .24, 0., 1.)); }
float shutAt(float f) { return mix(1., f < .5 ? .14 : f < 1.5 ? .34 : .46 + .055 * f, slam(f)); }
// a broken edge: straight runs between random depths, in screen px at z = 1
float jag(float y, float seed) { float u = y * 9. + seed * 17., i = floor(u), v = y * 27. + seed * 5., j = floor(v);
  return mix(hash(vec2(i, seed)), hash(vec2(i + 1., seed)), fract(u)) * 46. + mix(hash(vec2(j, seed)), hash(vec2(j + 1., seed)), fract(v)) * 17.; }
void main() {
  const float S = 560., T = .24;
  vec2 p = sheet(), v = uB.xy, c = (p - v) / S;
  float r = length(c * vec2(1., 1.15)) * S;
  vec3 col = mix(vec3(.17, .065, .38), vec3(.012, .006, .032), smoothstep(30., 560., r)) + vec3(.30, .16, .60) * exp(-r * r / 26000.) + vec3(.75, .55, .9) * exp(-r * r / 2600.) * (1. - step(.5, uB.w - .5));
  float depth = 99., glint = 0.;
  // five near slabs, then ever thinner and closer ones down to the vanishing point
  for (int i = 0; i < 30; i++) {
    float f = float(i), z = pow(1.34, min(f, 5.)) * pow(1.11, max(f - 5., 0.));
    float near = pow(.75, min(f, 5.)) * pow(.895, max(f - 5., 0.)), far = smoothstep(4., 9., f);
    float roll = .028 * sin(f * 2.4 + .6);
    vec2 q = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * c;
    float side = sign(q.x), ax = abs(q.x), h = hash(vec2(f, side + 3.));
    float shut = shutAt(f);
    float g = uB.z * near * mix(.93 + .14 * h, 1., far) * shut * z / S;    // world half-gap: narrowest at the lens
    float H = .5 + .035 * sin(f * 1.9 + side) * (1. - far);
    float fog = 1. - exp(-f * .2);
    float lit = .55 + .45 * smoothstep(.45, -.55, c.x + c.y);
    float torn = f < 1.5 ? jag(q.y * z, h) / S : 0.;
    if (ax * z >= g + torn * z && abs(q.y) * z <= H) {               // the front face: black glass
      float din = (ax * z - g - torn * z) * S / z, dtop = (H - abs(q.y) * z) * S / z;
      col = mix(vec3(.003, .001, .009), vec3(.075, .032, .19), fog);
      
      float band = (q.x + q.y * .7) * z * 1.15 + h * 3.;
      col += vec3(.095, .07, .21) * (smoothstep(.20, .14, abs(fract(band) - .5)) + .6 * smoothstep(.035, .012, abs(fract(band) - .8))) * lit * (1. - .5 * fog);
      if (f < 1.5) col += vec3(2.6, 2.1, 3.0) * exp(-din / 4.5) + vec3(.8, .3, 2.0) * exp(-din / 24.) * .8;
      else col += vec3(.85, .58, 1.7) * (exp(-din / mix(3., .9, far)) + .24 * (1. - far) * exp(-din / 18.)) * lit * (1. - .4 * fog) * mix(1., .55 + .5 * mod(f, 2.), far);
      col += vec3(.55, .36, 1.2) * exp(-dtop / mix(1.8, .8, far)) * lit * (1. - .5 * fog);
      // the slam: streaks torn off behind the moving edge
      col += vec3(.30, .16, .72) * smoothstep(.62, .9, noise(vec2(q.y * z * 46. + f * 7., din * .006 - uT * 4.))) * exp(-din / 110.) * uK * step(f, 2.);
      depth = f; break;
    }
    float zs = g / max(ax, 1e-4);
    if (zs > z && zs < z + T * (1. + .12 * f) && abs(q.y) * zs <= H) {  // the thickness, seen along the gap
      float u = (zs - z) / (T * (1. + .12 * f));
      col = mix(vec3(.25, .13, .60), vec3(.035, .015, .11), u) * (side > 0. ? 1. : .68) * (1.15 - .5 * smoothstep(-.4, .5, c.y));
      col = mix(col, vec3(.13, .06, .30), fog * .6);
      float du = min(u, 1. - u) * (ax * T * (1. + .12 * f)) * S / z;
      col += vec3(.6, .45, 1.35) * exp(-du / 1.1) * (u < .5 ? 1. : .45) * (1. - .5 * fog);
      col += vec3(.16, .09, .34) * smoothstep(.06, .02, abs(fract(q.y * zs * 2.2 + h) - .5)) * (1. - u);
      depth = f; break;
    }
  }
  // the nearest pair is moving: its broken edge drags light across the gap it is about to shut
  { float roll = .028 * sin(.6); vec2 q = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * c; float h = hash(vec2(0., sign(q.x) + 3.));
    float d = uB.z * (.93 + .14 * h) * shutAt(0.) + jag(q.y, h) - abs(q.x) * S, reach = 30. + 150. * sin(3.14159 * slam(0.));
    if (d > 0. && d < reach && abs(q.y) <= .5) col += vec3(.75, .4, 1.9) * pow(1. - d / reach, 2.) * smoothstep(.34, .8, noise(vec2(q.y * 120., d * .008))) * 1.3; }
  // circles one behind another, set into the walls: a nearer slab shows them only dimly through its black glass
  vec3 ring = vec3(1.1, .34, 2.4) * sigil(c * S, 236., uT * .25) * .40 * (depth > 3. ? 1. : .14)
            + vec3(.7, .2, 1.8) * sigil((c * S + vec2(0, 14)) * vec2(1., 1.06), 368., -uT * .16) * .34 * (depth > 1. ? 1. : .14)
            + vec3(.45, .12, 1.3) * sigil((c * S + vec2(0, 30)) * vec2(1., 1.1), 560., uT * .1) * .30 * (depth > 0. ? 1. : .16);
  col += ring * uB.w;
  // the one light: a hard shaft from the upper left
  vec2 a = p - vec2(120, -90); float along = dot(a, normalize(vec2(1., .82))), across = dot(a, normalize(vec2(-.82, 1.)));
  float w = 40. + along * .19, sh = smoothstep(w, w * .72, abs(across + 46.)) + .45 * smoothstep(9., 2., abs(across - w * 1.35));
  col += vec3(.16, .14, .33) * sh * smoothstep(900., 0., along) * (.7 + .3 * fbm(vec2(across * .05, along * .006 - uT * .2)));
  float n = fbm(p * vec2(.004, .009) + vec2(uT * .06, -uT * .04) + 1.6 * fbm(p * .006));
  col = mix(col, vec3(.09, .032, .20) * (.5 + n), smoothstep(520., 820., p.y + 140. * (n - .5)) * (depth < 2. ? .2 : .6));
  col *= .93 + .14 * fbm(p * vec2(.5, .12));
  o = vec4(col, 1);
}`;

export const load = (F) => F.shader("DKE_WALLS", WALLS);
export const walls = (F, t, { shut = 0, vp = [640, 270], gap = 330, circles = 0.09 } = {}, cam) => F.sky("DKE_WALLS", { t, k: shut, b: [...vp, gap, circles], ...cam });
