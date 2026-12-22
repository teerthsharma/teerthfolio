// The night KITE works in, as full-frame GLSL bodies (they follow sky.js's HEAD): rooftops, the street seen down its
// length, the whole city from above, and the rain.

// uB: moon x, y, radius; uK: lightning; uA.a: share of windows lit
export const ROOFS = `
void main() {
  vec2 p = sheet(); float y = p.y / 720.;
  vec3 c = mix(vec3(.025, .045, .10), vec3(.20, .32, .50), smoothstep(-.1, .85, y));
  vec2 m = p - uB.xy; float d = length(m), R = max(uB.z, 1.);
  c += vec3(.30, .40, .52) * exp(-max(0., d - R) / (R * 1.1)) * step(1., uB.z);
  if (d < R) c = mix(vec3(.93, .93, .80), vec3(.66, .74, .80), step(.56, fbm(p * .018 + 3.)));
  float n = fbm9(p * vec2(.0026, .0068) + vec2(uT * .05, 0.));
  float n2 = fbm9((p - vec2(0., 16.)) * vec2(.0026, .0068) + vec2(uT * .05, 0.));
  if (n > .53) c = mix(vec3(.055, .085, .17), c, .08);
  if (n > .53 && n2 < .53) c = mix(vec3(.38, .52, .70), vec3(.9, .9, .72), step(.001, uB.z) * exp(-d / 330.));
  c += vec3(.55, .70, 1.) * uK * (.15 + .9 * step(.5, n) * step(n2, .56) + .35 * smoothstep(.2, .8, y));
  for (int L = 0; L < 3; L++) {
    float f = float(L), w = 62. + 46. * f, base = 480. + 88. * f;
    float x = p.x + 137. * f, i = floor(x / w), u = fract(x / w) * w;
    float h = base - (30. + 175. * hash(vec2(i, f + 2.))) * (1. - .18 * f);
    float kind = hash(vec2(i, f + 9.));
    float solid = step(h, p.y) * step(1.5, u);
    if (kind > .72) solid = max(solid, step(abs(u - w * .5), w * .2 * (1. - .25 * step(p.y, h - 26.))) * step(h - 34., p.y) * step(p.y, h - 9.));
    if (kind > .72) solid = max(solid, step(abs(abs(u - w * .5) - w * .15), 1.4) * step(h - 10., p.y) * step(p.y, h));
    if (kind < .3) solid = max(solid, step(abs(u - w * .3), 1.1) * step(h - 58., p.y) * step(p.y, h));
    if (kind < .3) solid = max(solid, step(abs(u - w * .3), 9.) * step(abs(p.y - (h - 44.)), 1.) );
    vec3 body = mix(vec3(.12, .19, .33), vec3(.022, .035, .075), f * .5);
    if (solid > 0.) {
      c = body;
      if (p.y > h && u < 6.) c = body * 1.8 + .02;
      if (p.y > h && p.y < h + 4.) c = body * 2.2 + vec3(.03, .05, .09) + uK * .4;
      vec2 g = vec2(u, p.y - h) / (vec2(11., 16.) * (1. + .28 * f)), id = floor(g), r = fract(g);
      float win = step(.22, r.x) * step(r.x, .72) * step(.28, r.y) * step(r.y, .74) * step(h + 8., p.y);
      float on = step(1. - uA.a, hash(id + vec2(i, f) * 7.3));
      c = mix(c, body * .55, win);
      c = mix(c, mix(vec3(1., .78, .22), vec3(1., .95, .62), step(.6, hash(id + i))) * (1.05 - .18 * f), win * on);
    }
    if (solid > 0. && L == 0) c = mix(c, vec3(.17, .27, .45), .35);
    c = mix(c, vec3(.23, .35, .55), smoothstep(base - 130., base + 60., p.y) * (.62 - .22 * f) * (.45 + 1.1 * fbm(p * vec2(.006, .018) + vec2(uT * .12, f * 3.))));
  }
  o = vec4(c, 1);
}`;

// one-point street. uB: vanishing x, y, eye height; uK: how far down the street the current has passed (world units)
export const STREET = `
const float F = 640.;
vec3 windows(vec3 base, float z, float Y, float seed, float side) {
  vec2 g = vec2(z / 1.35, Y / 1.7), id = floor(g), r = fract(g);
  float aa = smoothstep(130., 60., z);
  float win = step(.2, r.x) * step(r.x, .82) * step(.24, r.y) * step(r.y, .82);
  float h = hash(id + vec2(seed, side * 31.));
  vec3 c = mix(base, vec3(.015, .025, .055), win * aa);
  c = mix(c, vec3(.16, .27, .46), win * step(.5, r.x + r.y * .6 - .5) * .55 * aa);
  float passed = smoothstep(0., 3., uK - z - 5. * h);
  vec3 warm = mix(vec3(1., .72, .12), vec3(1., .95, .55), step(.62, h));
  c = mix(c, warm * 1.15, win * passed * step(.22, h));
  float edge = exp(-pow((uK - z - 2.) / 3.5, 2.)) * step(.5, uK);
  c += vec3(2.0, 1.7, .7) * edge * win;
  return c;
}
void main() {
  vec2 p = sheet(); float shock = 0.;
  if (uA.a > 0.) {
    vec2 u = normalize(uB.xy - uA.xy), q = p - uA.xy;
    float d = (length(vec2(dot(q, vec2(-u.y, u.x)), dot(q, u) / .32)) - uA.z) / 36.;
    shock = uA.a * exp(-d * d);
    p += normalize(q + 1e-3) * shock * 30. * clamp(d * 2., -1., 1.);
  }
  vec2 r = p - uB.xy; float camH = uB.z;
  float zf = r.y > 0. ? camH * F / r.y : 1e5;
  float side = sign(r.x), ax = max(abs(r.x), .5);
  float lit = step(.5, uK);
  vec3 haze = mix(vec3(.17, .27, .45), vec3(.62, .56, .34), lit * smoothstep(20., 160., uK));
  float y = p.y / 720.;
  vec3 c = mix(vec3(.02, .04, .09), vec3(.2, .31, .5), smoothstep(-.1, .55, y));
  float n = fbm9(p * vec2(.003, .007) + vec2(uT * .05, 0.));
  if (n > .52) c = vec3(.05, .08, .16);
  if (n > .52 && n < .55) c = vec3(.34, .46, .64);
  c = mix(c, haze, exp(-length(r * vec2(1., 2.2)) / 190.));
  bool hit = false;
  for (int row = 0; row < 2 && !hit; row++) {
    float W = row == 0 ? 8.5 : 17.;
    float z = W * F / ax, Y = camH - r.y * z / F;
    if (z > zf) continue;
    float len = row == 0 ? 6.5 : 11., seg = floor(z / len), u = fract(z / len);
    float H = (row == 0 ? 3. : 11.) + (row == 0 ? 11. : 26.) * hash(vec2(seg, side + float(row) * 5.));
    float cap = step(.85, u) * step(.55, hash(vec2(seg, side + 3.))) * 1.6;
    if (Y > H + cap || Y < 0.) continue;
    hit = true;
    float tone = hash(vec2(seg, side + 11.));
    vec3 base = mix(vec3(.05, .085, .17), vec3(.10, .16, .29), tone) * (side < 0. ? 1.15 : .72);
    if (u < .06) base *= 1.7;
    if (Y > H - .45) base = vec3(.2, .31, .5);
    if (row == 0 && Y < 3.2) base = vec3(.025, .035, .07);
    c = windows(base, z, Y, seg * 3.1 + float(row) * 17., side);
    if (row == 0 && Y < 2.6 && u > .18 && u < .82) c = mix(c, hash(vec2(seg, side)) > .6 ? vec3(1., .82, .2) : vec3(.3, .7, .95), lit * smoothstep(0., 4., uK - z) * .9);
    c = mix(c, haze, 1. - exp(-z / (row == 0 ? 130. : 80.)));
  }
  if (!hit && r.y > 0.) {
    float z = zf, x = r.x * z / F;
    vec3 base = abs(x) > 6. ? vec3(.085, .13, .24) : vec3(.028, .045, .095);
    if (abs(x) > 6. && fract(z / 1.6) < .06) base *= .6;
    if (abs(abs(x) - 6.) < .14) base = vec3(.3, .42, .6);
    if (abs(x) < .16 && fract(z / 4.) < .55) base = vec3(.6, .55, .25);
    float st = noise(vec2(x * 2.4, z * .09 - uT * .3)) * noise(vec2(x * 7., z * .02));
    base += vec3(.16, .26, .46) * smoothstep(.22, .5, st);
    float passed = smoothstep(0., 6., uK - z);
    base += vec3(1., .72, .14) * passed * (smoothstep(.2, .45, st) * smoothstep(2.5, 7., abs(x)) * 1.1 + exp(-abs(x) * .9) * (.55 + st));
    float puddle = step(.55, fbm(vec2(x * .35, z * .12)));
    base = mix(base, base * 1.6 + vec3(.02, .035, .07), puddle);
    c = mix(base, haze, 1. - exp(-z / 130.));
  }
  c += vec3(.35, .5, .75) * shock;
  o = vec4(c, 1);
}`;

// the city from a height, rank behind rank. uB: x, y the current started from; uK: radius it has reached
export const CITY = `
void main() {
  vec2 p = sheet(); float y = p.y / 720.;
  vec3 c = mix(vec3(.02, .04, .10), vec3(.22, .35, .55), smoothstep(-.05, .36, y));
  float n = fbm9(p * vec2(.0025, .008) + vec2(uT * .04, 0.));
  if (n > .52) c = vec3(.05, .08, .17);
  if (n > .52 && n < .545) c = vec3(.38, .5, .68);
  float wave = smoothstep(0., 140., uK - 120.);
  c = mix(c, vec3(.55, .5, .3), wave * exp(-abs(p.y - 262.) / 46.) * .8);
  for (int L = 0; L < 9; L++) {
    float f = float(L), s = .22 + .125 * f * (1. + f * .12), w = 74. * s, base = 262. + 9. * f + 5.6 * f * f;
    float x = p.x + 311. * f, i = floor(x / w), u = fract(x / w);
    float tall = hash(vec2(i, f + 4.));
    float h = base - (20. + 105. * tall * tall + 90. * step(.93, tall)) * s;
    float top = h - 12. * s * step(.6, hash(vec2(i, f))) * step(.3, u) * step(u, .62);
    float spire = step(.9, tall) * step(abs(u - .5) * w, 1.1) * step(h - 44. * s, p.y) * step(p.y, h);
    if ((p.y > top && u > .04) || spire > 0.) {
      vec3 body = mix(vec3(.15, .24, .42), vec3(.015, .025, .06), f / 8.);
      c = body * (u < .34 ? 1.35 : 1.);
      if (p.y < top + 2.5) c = vec3(.3, .45, .68) * (1. - f * .07);
      float cx = (i + .5) * w - 311. * f;
      float d = length(vec2(cx - uB.x, (base - uB.y) * 2.4));
      float on = smoothstep(-10., 30., uK - d - 40. * hash(vec2(i, f + 1.)));
      vec2 g = vec2(u * w / (8.5 * s + 1.5), (p.y - h) / (12. * s + 2.)), id = floor(g), r = fract(g);
      float win = step(.25, r.x) * step(r.x, .75) * step(.3, r.y) * step(r.y, .74) * step(top + 4., p.y);
      float q = hash(id + vec2(i * 3., f * 7.));
      c += vec3(.04, .07, .12) * win;
      c = mix(c, mix(vec3(1., .7, .08), vec3(1., .96, .6), step(.7, q)) * 1.2, win * on * step(.3, q));
      c += vec3(1.6, 1.35, .5) * win * exp(-pow((uK - d - 20.) / 45., 2.)) * step(1., uK);
    }
    float cell = 46. * s + 8., li = floor((p.x + 97. * f) / cell), lx = (li + .5) * cell - 97. * f;
    float lon = smoothstep(-10., 30., uK - length(vec2(lx - uB.x, (base - uB.y) * 2.4)));
    float ld = length((p - vec2(lx, base + 2.)) * vec2(1., 1.6));
    c += vec3(1., .74, .16) * lon * (smoothstep(2.6 * s + .8, 0., ld) * 2.2 + exp(-ld / (7. * s + 1.)) * .35);
  }
  o = vec4(c, 1);
}`;

export const RAIN = `
void main() {
  vec2 p = sheet(); float a = 0.;
  for (int L = 0; L < 3; L++) {
    float f = float(L); vec2 q = vec2(p.x + p.y * .28, p.y - uT * (1500. + 500. * f));
    vec2 cell = vec2(19. + 13. * f, 200. + 70. * f), id = floor(q / cell), r = fract(q / cell);
    float h = hash(id + f * 13.);
    a += step(.66, h) * smoothstep(.9 + .5 * f, .2, abs(r.x * cell.x - 4. - 9. * hash(id + 5.))) * smoothstep(.0, .5, r.y) * smoothstep(.75, .5, r.y) * (.2 + .13 * f);
  }
  o = vec4(mix(vec3(.62, .8, 1.), uA.rgb, uA.a) * a * uK, a * uK);
}`;
