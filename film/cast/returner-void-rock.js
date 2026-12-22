// The landing rock, a small broken slab, marched as real space (film/space.js). Its top is y = 0 and flat where he stands; its
// front face is where the returns are tallied. uK: how many notches, uA.x: the shadow under him.
import { glsl } from "../gl.js";

export const rock = (face) => `const vec3 FACE = vec3(${face.map((n) => n.toFixed(3)).join(",")});\n` + glsl`
#define STEPS 150
const vec4 PEB[6] = vec4[6](vec4(-2.75, -.55, -.35, .26), vec4(-2.45, -1.45, -1.1, .15), vec4(2.95, -.35, -.9, .30), vec4(2.60, -1.30, .10, .13), vec4(.95, -2.55, -.35, .17), vec4(-.70, -2.30, .20, .10));
float slab(vec3 p) {
  vec3 q = p - vec3(.10, -.40, -.55);
  float d = box(q, vec3(2.02, .42, 1.02), .04);
  d = max(d, dot(q, normalize(vec3(1., .42, .55))) - 1.78);
  d = max(d, dot(q, normalize(vec3(-1., .50, .50))) - 1.74);
  d = max(d, dot(q, normalize(vec3(-.85, -.35, -.55))) - 1.62);
  d = max(d, dot(q, normalize(vec3(.70, -.62, .30))) - 1.38);
  // the root torn out under it: two teeth of rock
  vec3 w = p - vec3(.45, -1.05, -.62);
  d = smin(d, max(box(w, vec3(1.0, .95, .66), .03), dot(vec3(abs(w.x), -w.y, abs(w.z)), normalize(vec3(.80, .46, .38))) - .52), .10);
  vec3 w2 = p - vec3(-1.0, -.90, -.55);
  d = min(d, max(box(w2, vec3(.6, .62, .50), .03), dot(vec3(abs(w2.x), -w2.y, abs(w2.z)), normalize(vec3(.80, .48, .36))) - .34));
  float n = (noise3(p * 2.1) - .5) * .26 + (noise3(p * 5.3 + 7.) - .5) * .10;
  float calm = mix(1., .34, smoothstep(.18, .42, p.z) * smoothstep(-.80, -.55, p.y)); // the tally face stays readable
  d += n * calm * smoothstep(.0, -.22, p.y);
  d = max(d, p.y - .0 - (noise3(p * 3.7) - .5) * .05 * smoothstep(.5, 1.1, length(p.xz)));
  return d;
}
float pebbles(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < 6; i++) {
    vec3 w = p - PEB[i].xyz; float z = PEB[i].w, fi = float(i);
    w.y -= .09 * sin(uT * .9 + fi * 2.1);
    float bound = length(w) - z * 1.9; if (bound > .15) { d = min(d, bound); continue; }
    w.xy = rot(fi * 1.7 + uT * .12 * (fi - 2.5)) * w.xy; w.yz = rot(fi * .9 + uT * .09) * w.yz;
    d = min(d, max(box(w, vec3(z * 1.2, z * .75, z * .8), z * .08), (abs(w.x) + abs(w.y) + abs(w.z) - z * 1.55) * .577) + (noise3(w * 6. / z * .5) - .5) * z * .22);
  }
  return d;
}
float map(vec3 p) {
  float b = length(p - vec3(0, -.9, -.4)) - 3.6; if (b > .5) return b;
  return min(slab(p), pebbles(p)) * .85;
}
// the tally: groups of four cuts struck through by a fifth, two rows of six
vec2 notches(vec3 p) {
  float x = p.x + 1.40, y = -p.y - .085;
  if (x < 0. || x >= 2.94 || y < 0. || y >= .46) return vec2(1e3, 0);
  float gx = floor(x / .49), row = floor(y / .23), g = row * 6. + gx;
  vec2 c = vec2(x - gx * .49, y - row * .23);
  float d = 1e3, newest = 0.;
  for (int i = 0; i < 5; i++) {
    float idx = g * 5. + float(i);
    if (idx >= uK) break;
    vec2 a = i < 4 ? vec2(.075 + float(i) * .085, .015) : vec2(.02, .135), b = i < 4 ? a + vec2(-.018, .15) : vec2(.40, .035);
    a.x += .016 * (hash(vec2(idx, 3.)) - .5); b.x += .020 * (hash(vec2(idx, 9.)) - .5);
    vec2 mid = (a + b) * .5; a = mid + (a - mid) * 1.12; b = mid + (b - mid) * 1.12;
    b = mix(a, b, clamp(uK - idx, 0., 1.)); // the newest one may still be under the blade
    vec2 q = c - a, e = b - a; float h = clamp(dot(q, e) / dot(e, e), 0., 1.);
    float s = length(q - e * h) - .0200 * (1. - pow(abs(h * 2. - 1.), 3.) * .6);
    if (s < d) { d = s; newest = step(ceil(uK) - 1.5, idx); }
  }
  return vec2(d, newest);
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec3 Lb = normalize(FACE - p), Lk = normalize(vec3(-.52, .72, .46));
  float nz = noise3(p * 3.1), k = dot(n, Lk) + .22 * (nz - .5);
  vec3 c = vec3(.034, .020, .098);
  c = mix(c, vec3(.084, .050, .205), step(.12, k));
  c = mix(c, vec3(.150, .094, .340), step(.62, k));
  // strata down its sides
  float st = sin(p.y * 24. + noise3(p * 1.7) * 7.);
  if (n.y < .6) c *= 1. - .30 * step(.66, st) + .22 * step(.93, -st);
  if (n.y > .62 && p.y > -.09) { // the worn top, lit by the giant
    c = mix(vec3(.135, .090, .310), vec3(.190, .128, .395), step(.56, noise3(p * 2.4 + 3.)));
    float cr = abs(noise3(p * vec3(2.6, 1., 2.6) + 9.) - .5);
    c = mix(c, vec3(.030, .010, .100), smoothstep(.030, .018, cr));
    vec2 sh = (p.xz - vec2(0., -.05)) * vec2(1., 1.9);
    c = mix(c, vec3(.030, .008, .095), uA.x * step(length(sh), .78) * .92);
    c = mix(c, vec3(.24, .24, .60), step(p.z, -1.30) * .55);
  }
  c *= .90 + .20 * noise3(p * vec3(7., 26., 7.));
  // cold veins of light in it
  float vn = abs(noise3(p * vec3(3.4, 1.1, 3.4) + 31.) - .5);
  c = mix(c, vec3(.08, .46, .74), smoothstep(.022, .008, vn) * step(.52, noise3(p * .9 + 2.)) * step(p.y, -.62) * step(n.z, .3) * (.7 + .3 * sin(uT * 3. + p.x * 4.)));
  c = mix(c, vec3(.026, .012, .072), .72 * smoothstep(.30, .55, n.z) * step(.18, p.z) * step(-.62, p.y)); // the cut face
  // the giant's light on every edge turned to it, a violet breath from below
  float edge = 1. - max(dot(n, -rd), 0.);
  c = mix(c, vec3(.27, .29, .70), step(.66 + .14 * noise3(p * 4.), edge) * step(-.10, dot(n, Lb + vec3(0, .85, 0))) * step(n.y, .72));
  // the lip the light catches
  c = mix(c, vec3(.48, .50, .98), step(-.032 - .024 * noise3(p * 6.), p.y) * step(.3, n.z) * step(p.y, .06));
  c += vec3(.16, .03, .42) * smoothstep(.2, .9, -n.y) * smoothstep(-.2, -2.0, p.y);
  if (p.z > .18 && n.z > .35 && uK > 0.) {
    vec2 nt = notches(p);
    c = mix(c, vec3(.008, .000, .024), step(nt.x, .014));
    vec3 hot = mix(vec3(1.80, 1.05, .30), vec3(.55, 2.2, 1.25), nt.y);
    c = mix(c, hot, step(nt.x, .0));
    c += hot * exp(-max(nt.x, 0.) * 40.) * .16 * (1. + nt.y);
  }
  return vec4(c, 1);
}
vec4 air(vec3 rd, float t) { return vec4(0); }
`;
