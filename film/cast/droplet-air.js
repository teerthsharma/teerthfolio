// Droplet's full-frame air, each compiled by the scene (GLSL after sky.js's HEAD): the crystal cave, the sky over the dark plain,
// the thousand lenses, the thousand rays, the sphere that swallows the frame, and the island turning to water.

// uB: light shaft x, pool y, glow x, glow y. uA.rgb: ripple x, y, age (s)
export const CAVE = `
float facet(vec2 p, float s, out float edge) {
  vec2 q = p / vec2(s, s * 2.4), i = floor(q), f = fract(q); float a = 8., b = 8., id = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = g + hash2(i + g) - f; float d = abs(r.x) + abs(r.y) * .8; if (d < a) { b = a; a = d; id = hash(i + g + 17.); } else if (d < b) b = d; }
  edge = b - a; return id;
}
void main() {
  vec2 p = sheet(); float fy = uB.y, refl = step(fy, p.y);
  vec2 q = p;
  if (refl > 0.) q = vec2(p.x + 14. * sin(p.y * .16 + uT * 2.) * noise(vec2(p.x * .02, p.y * .1 - uT)), 2. * fy - p.y);
  float y = q.y / 720.;
  vec3 c = mix(vec3(.07, .02, .19), vec3(.34, .07, .40), smoothstep(-.1, .55, y));
  c = mix(c, vec3(.80, .22, .52), smoothstep(.45, .8, y) * smoothstep(620., 80., abs(q.x - uB.z)));
  float e1, e2;
  float h = facet(q + vec2(31., 0.), 120., e1), h2 = facet(q * 1.02 + vec2(7., 90.), 58., e2);
  vec3 tint = h < .34 ? vec3(.30, .95, .74) : h < .67 ? vec3(1., .36, .62) : vec3(.50, .24, .80);
  float lit = step(.5, fract(h * 7.3)) * .2 + .08 * step(.5, fract(h2 * 5.7));
  c = mix(c, tint * .62, lit * (.5 + .5 * fbm(q * .004)));
  c += tint * (.20 * smoothstep(.06, .0, e1) + .08 * smoothstep(.07, .0, e2)) * smoothstep(.25, .75, fbm(q * .006 + 3.));
  float sx = (q.x - uB.x) - (q.y - 100.) * .12;
  float shaft = exp(-sx * sx / (70. * 70. + q.y * q.y * .12));
  float dust = smoothstep(.45, .85, fbm9(vec2(sx * .03, q.y * .006 - uT * .25)));
  c += vec3(1., .86, .50) * shaft * (.30 + .45 * dust) * smoothstep(760., 0., q.y);
  float gd = length(q - uB.zw); c += vec3(.62, .36, 1.) * .55 * exp(-gd / 170.);
  for (int i = 0; i < 3; i++) { float g = 70. + 46. * float(i); vec2 m = q + vec2(float(i) * 53., uT * (9. + 6. * float(i))); vec2 id = floor(m / g), r = hash2(id + float(i) * 5.); if (r.x > .2) continue; float d = length((fract(m / g) - .5 - (r.yx - .5) * .5) * g); c += mix(vec3(.55, 1., .85), vec3(1., .85, .5), r.y) * (smoothstep(3.4, 1., d) + .25 * exp(-d / 9.)) * (.6 + .4 * sin(uT * 3. + r.y * 30.)); }
  if (refl > 0.) {
    float d = p.y - fy;
    c = c * vec3(.52, .50, .72) + vec3(.02, .0, .06);
    float z = 140. / (d + 24.); float ca = ridge(vec2((p.x - 640.) * z * .012, z * 9.) + vec2(uT * .12, -uT * .2));
    c += vec3(.35, 1., .80) * .42 * smoothstep(.66, .92, ca) * smoothstep(0., 30., d);
    c += vec3(1., .8, .55) * .8 * smoothstep(3.5, 0., d);
    c += vec3(1., .75, .55) * .35 * shaft * smoothstep(.5, .9, noise(vec2(p.x * .05, p.y * .4 - uT * 2.)));
    if (uA.b >= 0.) for (int i = 0; i < 4; i++) { float R = (uA.b - float(i) * .13) * 430.; if (R <= 0.) continue; float r = length((p - uA.rg) * vec2(1., 3.4)); c += mix(vec3(.6, 1., .86), vec3(1., .7, .8), float(i) / 3.) * smoothstep(8., 2., abs(r - R)) * exp(-R / 430.); }
  }
  c *= .9 + .2 * fbm(p * vec2(.3, .12));
  o = vec4(c * uK, 1);
}`;

// uB: sun x, sun y, horizon y, dim 0..1. uA.a unused
export const PLAIN = `
void main() {
  vec2 p = sheet(); float hy = uB.z, h = (hy - p.y) / 520.;
  vec3 c = mix(vec3(1., .80, .34), vec3(1., .40, .55), smoothstep(.02, .30, h));
  c = mix(c, vec3(.55, .28, .72), smoothstep(.34, .60, h));
  c = mix(c, vec3(.25, .80, .66), smoothstep(.62, .98, h));
  vec2 s = p - uB.xy; float d = length(s), a = atan(s.y, s.x);
  float ray = step(.0, sin(a * 22. + uT * .25) + .45 * sin(a * 13. - uT * .4) - .35);
  c = mix(c, vec3(1., .90, .62), ray * .30 * smoothstep(60., 130., d) * smoothstep(900., 200., d));
  c += vec3(1., .72, .42) * .55 * exp(-d / 150.);
  c = mix(c, vec3(1., .98, .86), smoothstep(74., 71., d)) + vec3(1., .9, .6) * .7 * smoothstep(9., 0., abs(d - 90.)) * .6;
  // cel clouds: two flat tones and a lit lip
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    vec2 q = vec2(p.x * (.0024 + .0008 * f) + uT * (.02 + .012 * f) + f * 7.3, (p.y - hy) * (.0085 + .002 * f) + f * 3.1);
    q += .55 * vec2(fbm(q * 2.3), fbm(q * 2.3 + 5.));
    float band = smoothstep(.0, .12, h - .06 - .2 * f) * smoothstep(.36, .12, h - .06 - .2 * f);
    float n = fbm(q) + .34 * band - .34, m = fbm(q + vec2((uB.x - p.x) * .00012, .16)) + .34 * band - .34;
    float cl = smoothstep(.50, .515, n);
    vec3 dark = mix(vec3(.66, .20, .52), vec3(.36, .20, .62), f / 2.), lite = mix(vec3(1., .72, .46), vec3(1., .60, .68), f / 2.);
    vec3 col = mix(dark, lite, smoothstep(.01, -.01, m - n + .035));
    col = mix(col, vec3(1., .96, .80), smoothstep(.535, .515, n) * step(.0, n - m) );
    c = mix(c, col, cl);
  }
  if (p.y > hy) {
    float dn = p.y - hy, z = 180. / (dn + 14.); vec2 w = vec2((p.x - 640.) * z, z * 320.);
    vec3 g = mix(vec3(.46, .13, .36), vec3(.09, .025, .17), smoothstep(0., 190., dn));
    float n = fbm(w * .006), cr = ridge(w * .0085 + n);
    g = mix(g, vec3(.17, .05, .27), step(.52, n));
    g += vec3(1., .52, .44) * .55 * smoothstep(.78, .9, cr) * smoothstep(260., 0., dn) * exp(-abs(p.x - uB.x) / 520.);
    g += vec3(1., .80, .40) * .8 * exp(-dn / 9.) + vec3(1., .66, .40) * .28 * exp(-abs(p.x - uB.x) / 90.) * step(.5, noise(vec2(p.x * .02, dn * .3))) * exp(-dn / 120.);
    c = g;
  }
  c *= 1. - .45 * uB.w * smoothstep(120., 620., d);
  c *= .93 + .14 * fbm(p * vec2(.22, .5));
  o = vec4(c * uK, 1);
}`;

// uB: sun x, sun y, horizon y, unfold 0..1. uA.rg: where the unfolding starts
export const LENSES = `
void main() {
  vec2 p = sheet(); float h = uB.z - p.y; if (h < 8.) discard;
  float H = h + 70.;
  vec2 q = vec2((p.x - 640.) / H * 8.5, log(H) * 9.2);
  q.x += .5 * mod(floor(q.y), 2.);
  vec2 i = floor(q), r = hash2(i), f = fract(q) - .5 - (r - .5) * .34;
  // far: only sparkle. nearer: a few clear lenses the sky shows through
  float near = smoothstep(130., 320., h);
  if (hash(i + 9.) < mix(.62, .66, near)) discard;
  float born = length(p - uA.rg) / 1100. * .8 + .2 * r.x;
  float k = clamp((uB.w - born) * 7., 0., 1.); if (k <= 0.) discard;
  float R = .34 * (.6 + .6 * r.y) * (k + .35 * sin(k * 3.14159)) * (.4 + .6 * near);
  float d = length(f), px = 8.5 / H * 1.3;
  vec2 n = f / max(R, .001); vec2 sun = normalize(uB.xy - p);
  float body = smoothstep(R, R - px, d), ink = smoothstep(R + px * 1.3, R, d) - body * smoothstep(R - px * 1.6, R - px * .4, d) * 0.;
  float rim = body * smoothstep(R - px * 2., R - px, d);
  // a lens turns the world over: gold ground above, rose and mint sky below
  vec3 col = mix(vec3(.38, .88, .76), vec3(1., .42, .62), smoothstep(.75, -.1, n.y));
  col = mix(col, vec3(1., .82, .40), step(n.y, -.15 + .12 * n.x * n.x));
  col = mix(col, vec3(.36, .08, .36), step(n.y, -.52 + .18 * n.x * n.x));
  col = mix(col, vec3(1., .98, .84), smoothstep(.35, .05, length(n - sun * .48)));
  col += vec3(1., .93, .66) * smoothstep(.55, .95, dot(n, -sun)) * .9;
  col = mix(col, vec3(.20, .05, .26), rim);
  float a = max(body, ink * .9);
  if (body < .5) col = vec3(.20, .05, .26);
  float g = exp(-max(d - R, 0.) / .09) * .28 * k * (1. - body);
  float tw = step(.93, hash(i + floor(uT * 6.) * .37)) * smoothstep(.035, 0., min(abs(f.x - sun.x * R * .5), abs(f.y - sun.y * R * .5))) * smoothstep(R * 1.7, 0., d);
  a *= .4 * near; g *= .6 * near;
  float glim = (1. - near) * k * smoothstep(.1, .015, d) * (.5 + .5 * sin(uT * 6. + r.x * 40.));
  o = vec4(col * a + vec3(1., .86, .58) * g + vec3(1.6) * tw * near + vec3(1.2, 1.1, .85) * glim, max(a, glim * .7)) * uK;
}`;

// uB: horizon y, progress 0..1, sun x, sun y. Sixteen rows of rays, every one ending on its own point of the plain.
// Rows are joined by max, not sum: a thousand rays must stay a thousand rays and not a white wall
export const RAYS = `
void main() {
  vec2 p = sheet(); vec3 glow = vec3(0); float core = 0., hy = uB.x;
  for (int L = 0; L < 16; L++) {
    float f = float(L), u = f / 15., yh = hy + 3. + 200. * u * u, s = 44. + 92. * u * u + 9. * hash(vec2(f, 2.)), off = 640. + s * hash(vec2(f, 5.));
    if (p.y > yh + 16.) continue;
    float t = (yh - p.y) / (yh - uB.w); if (t > .97) continue;
    float xh = (p.x - uB.z * t) / (1. - t), k = floor((xh - off) / s + .5), xk = off + k * s;
    vec2 r = hash2(vec2(k, f * 7.));
    if (hash(vec2(k * 1.7, f + 41.)) > uA.r) continue;
    float ys = hy - 210. - 420. * r.x, run = clamp((uB.y - .14 * r.y) * 2.2, 0., 1.), front = mix(ys, yh, run);
    float dx = abs((xh - xk) * (1. - t)), w = .2 + .5 * u;
    float on = step(ys, p.y) * step(p.y, min(front, yh)) * step(.001, run), thin = .45 + .55 * smoothstep(ys, yh, p.y);
    vec3 hue = r.y < .34 ? vec3(.40, 1., .80) : r.y < .67 ? vec3(1., .42, .66) : vec3(1., .76, .28);
    core = max(core, on * thin * smoothstep(w + .7, w * .4, dx));
    glow = max(glow, on * thin * hue * .5 * exp(-dx / (.9 + 1.2 * u)));
    float ds = length(vec2(p.x - xk, p.y - ys));
    glow = max(glow, step(.001, uB.y) * hue * smoothstep(2.2 + 3. * u, 1., ds));
    if (run >= 1. && uA.g > 0.) { vec2 e = vec2(p.x - xk, (p.y - yh) * 2.8); float de = length(e), R = (3. + 12. * u) * (1. + .4 * sin(uT * 30. + r.x * 30.));
      core = max(core, smoothstep(R * .3, 0., de));
      glow = max(glow, hue * max(smoothstep(1.6, 0., abs(de - R)), smoothstep(1.1, 0., abs(p.y - yh)) * smoothstep(R * 1.7, 0., abs(p.x - xk)))) * uA.g; }
  }
  o = vec4(mix(glow * .8, vec3(1.05, .98, .72), core) * uK, 0);
}`;

// memory, files, scheduler as water: three drops that neck, stream their colours round each other and round into one.
// uA.r: one drop's radius, uA.g: merge 0..1. uB: centre x, y, alpha
export const DROPS = `
vec2 centre(int i, float r, float m) {
  float f = float(i), a = 1.5708 + f * 2.0944 + 4.2 * m * m + .08 * sin(uT * 1.3), d = r * 2.2 * (1. - m * .92);
  return uB.xy + vec2(cos(a), sin(a)) * d + vec2(0., 5. * sin(uT * 2.4 + f * 2.) * (1. - m));
}
float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float field(vec2 p) {
  float r = uA.r, m = uA.g, d = 1e5;
  for (int i = 0; i < 3; i++) d = smin(d, length(p - centre(i, r, m)) - r * (1. + .12 * m), r * (.1 + 2.2 * m));
  // no hole in the middle and no clean threes: a core swells early and the skin heaves unevenly
  d = smin(d, length(p - uB.xy - vec2(.18, -.1) * r * (1. - m)) - r * 1.6 * smoothstep(.2, .75, m), r * .5);
  vec2 v = p - uB.xy;
  d += (sin(p.x * .05 + uT * 9.) * sin(p.y * .05 - uT * 7.) * .03 + .11 * sin(v.x / r * 2.3 + v.y / r * 1.1 + uT * 7.)) * r * sin(m * 3.14159);
  return mix(d, length(p - uB.xy) - r * 1.75, smoothstep(.78, 1., m));
}
void main() {
  vec2 p = sheet(); float r = uA.r, m = uA.g, d = field(p);
  if (d > 50.) discard;
  vec3 ink = vec3(.17, .07, .22);
  if (d > 4.) { float g = exp(-(d - 4.) / 16.) * .5 * uB.z; o = vec4(vec3(1., .88, .9) * g, 0); return; }
  // twist the plane about the middle: the colours trail round each other as they close
  vec2 s = p - uB.xy; float L = length(s) / (r * 1.75), sw = smoothstep(.15, .6, m) * (sin(m * 3.14159 * .8) * 2.6 * (1.2 - min(L, 1.2)) + 1.6 * m * (1. - L));
  vec2 q = uB.xy + mat2(cos(sw), sin(sw), -sin(sw), cos(sw)) * s;
  float a0 = 1e5, a1 = 1e5; int id = 0;
  for (int i = 0; i < 3; i++) { float v = length(q - centre(i, r, m)); if (v < a0) { a1 = a0; a0 = v; id = i; } else a1 = min(a1, v); }
  vec3 hue = id == 0 ? vec3(.30, .90, .70) : id == 1 ? vec3(1., .40, .64) : vec3(1., .76, .26);
  // one water: a shared normal from the field
  vec2 nr = normalize(vec2(field(p + vec2(2, 0)) - field(p - vec2(2, 0)), field(p + vec2(0, 2)) - field(p - vec2(0, 2))) + 1e-5);
  float depth = clamp(-d / (r * .9), 0., 1.), lit = dot(nr, vec2(-.6, -.8));
  vec3 c = mix(hue, hue * vec3(.62, .48, .78), smoothstep(.0, .06, dot(nr, vec2(.4, .9)) - depth * .9));
  c = mix(c, vec3(1., .97, .9), smoothstep(.35, .75, dot(nr, vec2(.1, 1.)) * (1. - depth) * 1.3) * .75);
  float seam = smoothstep(.05, .2, m) * (1. - smoothstep(.3, .5, m));
  c = mix(c, vec3(1., .99, .95), smoothstep(5., 2., a1 - a0) * seam);
  c = mix(c, ink, smoothstep(9., 6., a1 - a0) * smoothstep(3.5, 6., a1 - a0) * .7 * seam);
  c = mix(c, vec3(1.), smoothstep(5., 2., abs(-d - r * .14) - 6. * smoothstep(.5, 1., lit)) * step(.55, lit));
  vec2 w = -s / (r * 1.75);
  float h = .1 - w.y, clear = smoothstep(.72, 1., m) * smoothstep(.15, .5, depth);
  vec3 see = mix(vec3(1., .82, .40), vec3(1., .46, .60), smoothstep(.02, .34, h));
  see = mix(see, vec3(.56, .28, .72), smoothstep(.34, .66, h));
  see = mix(see, vec3(.32, .80, .70), smoothstep(.70, 1.05, h));
  see = mix(see, vec3(.28, .08, .34), smoothstep(.02, -.02, h));
  see = mix(see, vec3(1., .98, .86), smoothstep(.17, .15, length(vec2(w.x - .1, h - .18))));
  c = mix(c, see, clear * .7);
  // one water: the three run into uneven braided streams, the sky bending through them
  float one = smoothstep(.18, .55, m);
  if (one > 0.) {
    vec2 u = w * 1.05 + .9 * vec2(fbm(w * 1.7 + vec2(uT * .8, 0.)), fbm(w * 1.7 + vec2(5., -uT * .7))) - .45;
    u = mat2(cos(sw * .5), sin(sw * .5), -sin(sw * .5), cos(sw * .5)) * u;
    float v = u.y * 1.25 + u.x * .45 + .32 * sin(u.x * 3.4 + uT * 3.) + uT * .35, k = fract(v) * 3.;
    float id3 = floor(k), f = fract(k);
    vec3 h0 = id3 < 1. ? vec3(.30, .92, .72) : id3 < 2. ? vec3(1., .40, .64) : vec3(1., .77, .27);
    vec3 h1 = id3 < 1. ? vec3(1., .40, .64) : id3 < 2. ? vec3(1., .77, .27) : vec3(.30, .92, .72);
    vec3 b = mix(h0, h1, smoothstep(.62, 1., f));
    b = mix(b, b * vec3(.62, .46, .80), smoothstep(.0, .5, dot(nr, vec2(.4, .9)) - depth * .6));
    b = mix(b, see, .38 * smoothstep(.25, .8, depth));
    b = mix(b, vec3(1., .98, .92), smoothstep(.07, .02, abs(f - .24 - .2 * noise(u * 3.))) * step(.45, noise(u * 2.3 + 7.)));
    b += vec3(.55, 1., .86) * .45 * smoothstep(.68, .92, ridge(w * 2.6 + vec2(uT * .5, -uT * .4))) * smoothstep(-.1, .6, w.y);
    b = mix(b, vec3(.86, 1., .95), smoothstep(.45, .1, depth) * smoothstep(-.1, .6, dot(nr, vec2(.5, .85))));
    b = mix(b, vec3(1.), smoothstep(.045, .02, length((w - vec2(-.34, -.46)) * vec2(1., 1.6)) - .09));
    b = mix(b, vec3(1.), smoothstep(5., 2., abs(-d - r * .15)) * smoothstep(.3, .8, lit));
    c = mix(c, b, one);
  }
  // while apart each is a ball: a core shadow away from the sun, a soft bloom toward it
  vec2 ball = (p - centre(id, r, m)) / r;
  float form = dot(vec3(ball, sqrt(max(0., 1. - dot(ball, ball)))), normalize(vec3(-.5, -.65, .55))), apart = 1. - smoothstep(.15, .45, m);
  c = mix(c, hue * vec3(.42, .26, .62), apart * .8 * smoothstep(.6, -.15, form));
  c = mix(c, vec3(1., .97, .92), apart * .6 * smoothstep(.72, 1., form));
  // each drop carries its own window of light
  for (int i = 0; i < 3; i++) {
    vec2 g = (p - centre(i, r, m) - vec2(-.36, -.42) * r) / r;
    float k = 1. - smoothstep(.45, .8, m);
    c = mix(c, vec3(1., .99, .95), k * smoothstep(.02, .0, length(g * vec2(1.2, 1.7)) - .2));
    c = mix(c, vec3(1., .97, .88), k * smoothstep(.015, .0, length(g - vec2(.68, .72)) - .07));
  }
  float thick = 4.5 + 6. * one * smoothstep(-.5, .9, dot(nr, vec2(.5, .85)));
  c = mix(c, ink, smoothstep(thick + 2., thick, abs(d + thick - 3.5)));
  float al = smoothstep(5., 3., d) * .97 * uB.z;
  o = vec4(c * al, al);
}`;

// the one sphere of water. uB: centre x, y, radius, alpha. Everything is drawn from the offset to the centre, never from its angle,
// so nothing pinches in the middle
export const SPHERE = `
void main() {
  vec2 p = sheet(), d = p - uB.xy; float R = max(uB.z, 1.), tt = floor(uT * 12.) / 12.;
  vec2 n = d / R;
  float wob = .028 * sin(n.x * 6. + tt * 11.) + .024 * sin(n.y * 7. - tt * 13.) + .016 * sin((n.x + n.y) * 11. + tt * 7.);
  float r = length(n) - wob, e = (r - 1.) * R;
  if (e > 60.) discard;
  vec3 ink = vec3(.17, .07, .22);
  if (e > 6.) { float g = exp(-(e - 6.) / 18.) * .6 * uB.w; o = vec4(vec3(1., .86, .92) * g, 0); return; }
  // the plain seen through it, turned over: sky below, ground and standing stones above
  vec2 w = -n * (1. + .7 * dot(n, n));
  float h = .1 - w.y;
  vec3 c = mix(vec3(1., .82, .40), vec3(1., .46, .60), smoothstep(.02, .34, h));
  c = mix(c, vec3(.56, .28, .72), smoothstep(.34, .66, h));
  c = mix(c, vec3(.32, .80, .70), smoothstep(.70, 1.05, h));
  c = mix(c, vec3(1., .98, .86), smoothstep(.17, .15, length(vec2(w.x - .1, h - .18))));
  // a low smooth range: no steps and no spikes to tear the picture
  float ridgeline = .09 + .045 * sin(w.x * 4.2 + 1.) + .025 * sin(w.x * 9.7);
  c = mix(c, mix(vec3(.45, .13, .38), vec3(.13, .03, .22), smoothstep(0., -.6, h)), smoothstep(.012, -.012, h - ridgeline));
  // memory, files, scheduler: three broad waters wrapped round the ball, tipped so each one curves
  vec2 g = n / max(1., length(n) * 1.02);
  float z = sqrt(max(0., 1. - dot(g, g)));
  vec3 q = vec3(g, z);
  q.yz = mat2(cos(.75), sin(.75), -sin(.75), cos(.75)) * q.yz;
  q.xy = mat2(cos(.35), sin(.35), -sin(.35), cos(.35)) * q.xy;
  float lon = atan(q.x, q.z), lat = asin(clamp(q.y, -1., 1.));
  for (int i = 0; i < 3; i++) {
    float f = float(i), y = lat - (.16 * sin(lon * 2.4 + tt * 4.5 + f * 2.1) + .5 * (f - 1.) + .12), half_ = .15 + .05 * sin(lon * 1.3 - tt * 3. + f);
    float a = (abs(y) - half_) * max(z, .25), px = 1.6 / R;
    vec3 hue = i == 0 ? vec3(.36, .95, .74) : i == 1 ? vec3(1., .40, .64) : vec3(1., .78, .28);
    vec3 band = mix(hue, hue * vec3(.66, .56, .82), step(.04, y));
    band = mix(band, vec3(1., .98, .92), step(y, -.07) * step(-.11, y));
    float far = smoothstep(350., 900., R);
    c = mix(c, band, smoothstep(px, -px, a) * (.82 - .35 * far));
    c = mix(c, ink, smoothstep(px * 3., px, abs(a)) * .75 * (1. - far));
  }
  c += vec3(.4, 1., .85) * .3 * smoothstep(.7, .9, ridge(w * 3. + vec2(tt * .7, -tt))) * smoothstep(300., 800., R);
  c = mix(c, vec3(.62, 1., .86), smoothstep(.74, 1., r) * .55);
  float lit = dot(n / max(length(n), .001), vec2(-.6, -.8));
  c = mix(c, vec3(1.), smoothstep(.03, .0, abs(r - .87) - .035 * smoothstep(.55, 1., lit)) * step(.55, lit));
  c = mix(c, vec3(1., .80, .90), smoothstep(.03, .0, abs(r - .91) - .012) * step(.6, -lit) * .9);
  c = mix(c, vec3(1., .99, .95), smoothstep(1.6, .4, length((n - vec2(-.3, -.42)) * vec2(1., 1.5)) * 9.));
  c = mix(c, vec3(1., .99, .95), smoothstep(26., 8., -e) * .8);
  float rim = mix(9.5, 30., smoothstep(200., 900., R));
  c = mix(c, vec3(.86, 1., .95), smoothstep(rim * 2.6, rim * 1.6, -e) * smoothstep(200., 600., R));
  c = mix(c, ink, smoothstep(rim + 1.5, rim - 1.5, abs(e + 2.)));
  float al = smoothstep(7., 4., e) * mix(.95, 1., smoothstep(200., 600., R)) * uB.w;
  o = vec4(c * al, al);
}`;

// the swallow: the sphere's water closing in from all four edges. uB: centre x, y, hole radius, alpha
export const WALL = `
void main() {
  vec2 p = sheet(), s = (p - uB.xy) * vec2(.69, 1.); float L = length(s), a = atan(s.y, s.x), R = uB.z, tt = floor(uT * 12.) / 12.;
  float wob = (24. * sin(a * 5. + tt * 9.) + 13. * sin(a * 9. - tt * 13.) + 8. * sin(a * 14. + tt * 7.)) * smoothstep(0., 190., R);
  float e = L - R - wob;
  vec3 ink = vec3(.17, .07, .22);
  float pin = exp(-L / 34.) * smoothstep(170., 0., R);
  if (e < 0.) { float g = exp(e / 26.) * .55 * uB.w; o = vec4(vec3(1., .9, .94) * g + vec3(1.6, 1.5, 1.3) * pin * uB.w, pin * uB.w); return; }
  // bands of the three waters, running round the mouth of it
  float v = e / 210. + .16 * sin(a * 3. + tt * 4.) + .2 * fbm(p * .006 + tt) - tt * .8, k = fract(v) * 3., id = floor(k), f = fract(k);
  vec3 c = id < 1. ? vec3(.36, .93, .74) : id < 2. ? vec3(1., .42, .65) : vec3(1., .77, .29);
  c = mix(c, c * vec3(.68, .52, .84), smoothstep(.5, .54, f));
  c = mix(c, vec3(1., .98, .92), smoothstep(.05, .0, abs(f - .14)) * step(.35, noise(vec2(a * 4., id * 3.))));
  c += vec3(.5, 1., .85) * .4 * smoothstep(.7, .93, ridge(p * .011 + vec2(tt * .9, -tt * .7)));
  c = mix(c, vec3(.45, .14, .50), smoothstep(160., 520., e) * .55);
  c = mix(c, vec3(.80, 1., .93), smoothstep(64., 46., e));
  c = mix(c, vec3(1.), smoothstep(7., 3., abs(e - 30.)) * step(-.3, sin(a * 2. - 2.)));
  c = mix(c, ink, smoothstep(17., 13., e));
  c += vec3(1.6, 1.5, 1.3) * pin;
  o = vec4(c * uB.w, uB.w);
}`;

// the island turning: uTex the plate, uB: centre x, y, age (s), strength
export const TURN = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), s = p - uB.xy; float d = length(s * vec2(1., 1.5)), R = max(uB.z, 0.) * 1700.;
  float w = sin((d - R) * .07) * exp(-abs(d - R) / 70.) * 24. * step(.001, uB.z) + sin(d * .045 - uT * 14.) * 5. * step(d, R) * uB.w;
  vec2 q = p + s / max(length(s), 1.) * w, uv = q / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 c = texture(uTex, uv).rgb; float l = dot(c, vec3(.3, .59, .11));
  float m = smoothstep(R + 40., R - 120., d) * uB.w;
  vec3 g = l < .55 ? mix(vec3(.08, .02, .20), vec3(.42, .10, .48), smoothstep(.1, .55, l)) : mix(vec3(.42, .10, .48), vec3(1., .46, .66), smoothstep(.55, .8, l));
  g = mix(g, vec3(.62, 1., .85), smoothstep(.82, .97, l));
  float ca = ridge(p * .012 + vec2(uT * .2, -uT * .3));
  g += vec3(.4, 1., .8) * .35 * smoothstep(.68, .9, ca);
  c = mix(c, g, m);
  c += vec3(.8, 1., .93) * smoothstep(9., 1., abs(d - R)) * step(.001, uB.z) + vec3(1., .7, .82) * smoothstep(6., 0., abs(d - R * .62)) * step(.001, uB.z) * .7;
  o = vec4(c, 1);
}`;
