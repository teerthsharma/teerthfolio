// The Horizon King's host as real things: ranks ringed round his rock to the horizon, twelve avenues running out of it like the rays
// of the sun on his chest, and the file of 65 shields running from behind him into the red sun. The crane move over them lives here too.
import { glsl } from "../gl.js";

export const GY = -1.45; // the plain, below the top of his rock
export const Z0 = 5, DZ = 3; // the file of 65
export const fileX = (z) => 7 + 0.155 * z; // it runs past his shoulder into the sun
export const SHIELD_Y = GY + 3.1;

// uA: near pass (no ground), shield being weighed, wave radius, wave age. uC: the sun's radius, the open ground before him
export const HOST = glsl`
#define STEPS 250
const float GY = -1.45, DR = 1.55, DS = 1.25, R0 = 5.4, Z0 = 5., DZ = 3.;
const vec3 SUN = vec3(.1525, .0780, .9852), FACE = vec3(-.42, .16, -.893);   // the sun; the way the 65 are turned
float fileX(float z) { return 7. + .155 * z; }
float cone(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(r1, r2, h); }
void put(inout vec2 r, float d, float m) { if (d < r.x) r = vec2(d, m); }
// materials: 1 bronze, 2 cloth, 3 shield, 4 haft, 5 steel, 6 rock, 7 ground, 8 the compared shields, 9 standard
vec2 o_(float a) { return vec2(sin(a), cos(a)); }
float spoke(vec2 c) { return abs(mod(atan(c.x, c.y) + .2618, .5236) - .2618) * length(c); }
float width(vec2 c) { return .75 + .02 * length(c); }
// rings of cohorts and twelve rays of open ground, the one toward the sun left to the 65
bool lane(vec2 c, float i) { return c.y > 1. && abs(c.x - fileX(c.y)) < 2.4 || spoke(c) < width(c) || mod(i, 7.) > 5.5; }
float drop_(float ri) { float d = clamp((uA.z - ri) / 3.2, 0., 1.); return 1. - pow(1. - d, 3.) + .14 * sin(d * 3.14159) * d; }
float passed(float R) { return uA.z > 0. ? 1. - smoothstep(-1.5, 1.5, R - uA.z) : 0.; }
// q: x across, y up from his feet, z away from the king
// a levelled spear lies across his own cell and the next one along, never further: see the ring loop
vec3 knee(vec3 q, float drop, float h) { q.y = q.y / (.9 + .2 * fract(h * 7.3)) + .5 * clamp(drop, 0., 1.); return q; }
void spear(inout vec2 r, vec3 q, float drop, float sx, float h, float fat) {
  float dk = clamp(drop, 0., 1.);
  vec3 g = vec3(mix(sx * .38, -.3, dk), 1.0 + .66 * dk, -.36 * dk);
  vec3 dir = normalize(mix(vec3(sx * .07 * h, 1, (h - .5) * .14), vec3(.96, .05 + .09 * h, -.14), drop));
  fat *= 1. + .8 * dk;
  put(r, capsule(q, g - dir * mix(.9, .3, dk), g + dir * 1.45, max(.033 + .012 * dk, fat)), 4.);
  put(r, cone(q, g + dir * 1.45, g + dir * 1.9, max(.1 + .03 * dk, fat * 2.2), .006), 5.);
}
// when the order reaches him the shield goes up over his head and takes the sun
void man(inout vec2 r, vec3 q, float drop, float h, float fat, float far) {
  float sx = h > .5 ? 1. : -1., up = clamp(drop, 0., 1.);
  q = knee(q, drop, h);                                                          // down on one knee
  if (far > .5) {
    put(r, cone(q, vec3(0, .25, 0), vec3(0, 1.15, 0), .2, .3), 2.); put(r, length(q - vec3(0, 1.48, 0)) - .21, 1.);
    if (up > .3) put(r, max(length(q.xz - vec2(0, -.1)) - .52 * up, abs(q.y - 2.) - .07), 3.);
  } else {
    put(r, cone(q, vec3(0, .12, 0), vec3(0, .7, 0), .15, .27), 2.);
    put(r, cone(q, vec3(0, .82, 0), vec3(0, 1.17, 0), .22, .28), 1.);
    put(r, length(q - vec3(0, 1.47, 0)) - .19, 1.);
    put(r, box(q - vec3(0, 1.7, .03), sx > 0. ? vec3(.22, .08 + .05 * fract(h * 13.), .04) : vec3(.04, .11 + .07 * fract(h * 13.), .21), .03), 2.);
    vec3 s = q - mix(vec3(-sx * .17, .96, -.32), vec3(0, 2.02, -.12), up);
    s.yz = rot(up * .8) * s.yz;
    put(r, max(length(s.xy) - mix(.44, .52, up), abs(s.z + dot(s.xy, s.xy) * .3 * (1. - up)) - .045), 3.);
  }
  spear(r, q, drop, sx, h, fat);
}
// id: the man's hash, the shield's number, the radius of his rank, how far the order has taken him
vec2 scene(vec3 p, out vec4 id) {
  vec2 r = vec2(1e5, 0); id = vec4(0);
  float R = length(p.xz), ground = uA.x < .5 ? 1. : 0.;
  if (ground > .5) {
    put(r, p.y - GY, 7.);
    float an = atan(p.x, p.z), rim = 2.45 + .16 * sin(an * 7.) + .1 * sin(an * 17. + 1.) + .07 * sin(an * 31.);
    float q = R - rim - max(0., -p.y) * .3 - .06 * sin(p.y * 9. + an * 5.);
    put(r, max(q, p.y + .025 * sin(p.x * 6.) * sin(p.z * 7.)) * .8, 6.);
    if (R < 2.6 && p.y < .3) {
      vec2 cell = floor(p.xz / .34), f = p.xz - (cell + .5) * .34; float h = hash(cell + 5.);
      if (h > .45 && R > .9 && R < 2.3) {
        vec3 v = vec3(f.x + .08 * sin(h * 40.), p.y - .01, f.y + .08 * cos(h * 70.)); v.xz *= rot(h * 6.);
        float sz = .035 + .06 * fract(h * 9.);
        put(r, max(box(v, vec3(sz, sz * .6, sz * .8), .01), dot(abs(v), vec3(.55, .65, .52)) - sz * .8) * .8, 6.);
      }
      r.x = min(r.x, max(.17 - max(abs(f.x), abs(f.y)), 0.) + .05);
    }
  }
  // the 65, one behind the other, into the sun, each held high by its bearer
  float file = max(max(abs(p.x - fileX(p.z)) - 1.9, p.y - GY - 7.), max(Z0 - 1.4 - p.z, p.z - Z0 - DZ * 64.6));
  if (file < .5) {
    float i = clamp(floor((p.z - Z0) / DZ + .5), 0., 64.), zc = Z0 + DZ * i, a = uA.y - i;
    float lift = a >= 0. && a < 3. && uA.y > .01 && uA.y < 63.9 ? .8 * (1. - a / 3.) : 0.;
    vec3 q = p - vec3(fileX(zc), GY + 3.1 + lift, zc);
    float along = dot(q, FACE), out_ = length(q - FACE * along);
    float d = max(out_ - 1.12, abs(along - .18 * (1. - out_ * out_ * .7)) - .07);
    if (d < r.x) { r = vec2(d, 8.); id = vec4(0, i, 0, lift); }
    float s = capsule(q, vec3(.3, -3.1 - lift, .16), vec3(.3, 2.1, .16), .09);
    if (s < r.x) { r = vec2(s, 4.); id.y = i; }
    float t = cone(q, vec3(.3, 2.1, .16), vec3(.3, 2.75, .16), .16, .006);
    if (t < r.x) { r = vec2(t, 5.); id.y = i; }
    float f = box(q - vec3(.82, 1.82 - .1 * sin(uT * 7. + i) * (q.x - .3), .16), vec3(.5, .26, .02), .01);
    if (f < r.x) { r = vec2(f, 2.); id.y = i; }
    float body = cone(q, vec3(.3, -2.9 - lift, .4), vec3(.3, -1.9 - lift, .4), .22, .34);
    if (body < r.x) { r = vec2(body, 2.); id.y = i; }
    float helm = length(q - vec3(.3, -1.55 - lift, .4)) - .23;
    if (helm < r.x) { r = vec2(helm, 1.); id.y = i; }
    r.x = min(r.x, DZ * .5 - abs(p.z - zc) + .45);
  } else r.x = min(r.x, file);
  float camd = length(p.xz - uEye.xz);
  if (p.y > GY + 3.9) { r.x = min(r.x, p.y - GY - 3.6); return r; }
  if (R < R0 - 2. || camd > 125.) { if (R < R0 - 2.) r.x = min(r.x, R0 - 1.2 - R); return r; }
  float i0 = floor((R - R0) / DR + .5), th = atan(p.x, p.z), fat = camd * .0007, far = step(52., camd);
  vec2 court = vec2(0, -1);
  for (float k = 0.; k <= 1.; k++) {
    float i = i0; if (i < 0.) continue;
    float ri = R0 + i * DR;
    if (k != 0. && drop_(ri) < .02) continue;                                             // only a levelled spear reaches the next man
    float n = floor(6.2831853 * ri / DS), da = 6.2831853 / n, off = mod(i, 2.) * .5;
    float j = floor(th / da - off + .5) - k, tc = (j + off) * da;
    vec2 o = vec2(sin(tc), cos(tc)), c = o * ri;
    if (lane(c, i)) continue;                                                             // the avenues
    if (ri < uC.y && dot(o, court) > .72) continue;                                       // the open ground before him
    float h = hash(vec2(j, i) + 17.);
    c += o * (h - .5) * .16;
    vec2 d = p.xz - c;
    vec3 q = vec3(d.x * o.y - d.y * o.x, p.y - GY, dot(d, o));
    vec2 was = r;
    if (k == 0.) {
      man(r, q, drop_(ri), h, fat, far);
      if (h > .975 && i > 2.) {                                                            // a standard among them
        put(r, capsule(q, vec3(0, 0, .2), vec3(0, 3.3, .2), max(.04, fat)), 4.);
        put(r, box(q - vec3(.34, 2.85 + .05 * sin(uT * 7. + h * 90.) * q.x, .2), vec3(.34, .42, .03), .01), 9.);
      }
      // never step past the edge of his own cell
      r.x = min(r.x, max((da * .5 - abs(th - tc)) * R, 0.) + .2 + .004 * camd);
    } else spear(r, knee(q, drop_(ri), h), drop_(ri), h > .5 ? 1. : -1., h, fat);
    if (r.y != was.y || r.x < was.x) if (r.y < 6. || r.y > 8.5) id = vec4(h, -1, ri, drop_(ri));
  }
  r.x = min(r.x, max(DR * .5 - abs(R - R0 - i0 * DR), 0.) + .28 + .004 * camd);
  return r;
}
float map(vec3 p) { vec4 id; return scene(p, id).x; }

float hatch(float a) { return step(.55, fract((gl_FragCoord.x * cos(a) + gl_FragCoord.y * sin(a)) / 13. + .35 * noise(gl_FragCoord.xy * .03))); }
vec3 horizon(vec3 rd) { float s = max(dot(normalize(vec3(rd.x, 0, rd.z)), normalize(vec3(SUN.x, 0, SUN.z))), 0.); return mix(vec3(.8, .24, .14), vec3(1.3, .86, .4), pow(s, 6.)); }
float unit(vec2 q) { float i = floor((length(q) - R0) / DR + .5); return hash(vec2(floor(i / 7.), floor((atan(q.x, q.y) + .2618) / .5236)) + 3.); }
// a man's own frame, for what is painted on him
vec3 local(vec3 p, vec4 id) {
  float ri = id.z, da = 6.2831853 / floor(6.2831853 * ri / DS), off = mod(floor((ri - R0) / DR + .5), 2.) * .5;
  float tc = (floor(atan(p.x, p.z) / da - off + .5) + off) * da; vec2 o = vec2(sin(tc), cos(tc)), d = p.xz - o * ri;
  return vec3(d.x * o.y - d.y * o.x, (p.y - GY) / (.9 + .2 * fract(id.x * 7.3)) + .5 * clamp(id.w, 0., 1.), dot(d, o));
}
// the ranks past where they can be built: the same cells, painted on the ground
vec3 painted(vec3 c, vec3 p, float t) {
  float R = length(p.xz), i = floor((R - R0) / DR + .5), ri = R0 + i * DR, n = floor(6.2831853 * ri / DS), da = 6.2831853 / n, off = mod(i, 2.) * .5;
  float th = atan(p.x, p.z), j = floor(th / da - off + .5), tc = (j + off) * da;
  if (lane(o_(tc) * ri, i)) return c;
  float h = hash(vec2(j, i) + 17.), down = drop_(ri), on = passed(ri);
  vec2 q = vec2((th - tc) * R, R - ri);
  float a = 1. - smoothstep(.34, .5, length(q * vec2(1., .9)));
  vec3 m = mix(vec3(.18, .015, .07), vec3(.34, .035, .08), step(.55, h));
  m = mix(m, mix(vec3(1.5, .85, .2), vec3(2.2, 1.7, .65), step(.6, h)), on);
  float soft = smoothstep(150., 320., t);
  c = mix(c, m, a * (1. - soft));
  return mix(c, mix(c, mix(vec3(.34, .06, .1), vec3(1.05, .48, .14), on), .55 + .3 * step(.5, noise(vec2(th * 90., i * 1.7)))), soft);
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec4 id; vec2 r = scene(p, id); float m = r.y;
  vec3 key = normalize(vec3(.5, .55, .66)), fill = normalize(vec3(-.55, .62, -.56));
  float wob = .24 * (noise(p.xy * 9. + p.z * 5.) - .5), lk = dot(n, key) + wob, lf = dot(n, fill) + wob;
  float graze = 1. + dot(n, rd), rim = step(.5, graze + wob * .6) * step(-.12, dot(n, normalize(vec3(SUN.x, .35, SUN.z))));
  float on = passed(length(p.xz));
  vec3 lit, mid, dark; float ink = 1. - .75 * smoothstep(14., 75., t);
  if (m < 1.5) { lit = vec3(.93, .6, .26); mid = vec3(.56, .28, .13); dark = vec3(.21, .06, .06); }
  else if (m < 2.5) { lit = vec3(.93, .19, .14); mid = vec3(.62, .05, .1); dark = vec3(.26, .012, .09); }
  else if (m < 3.5) { lit = vec3(.93, .25, .18); mid = vec3(.7, .08, .11); dark = vec3(.32, .02, .09); }
  else if (m < 4.5) { lit = vec3(.55, .27, .13); mid = vec3(.24, .07, .08); dark = vec3(.1, .02, .05); }
  else if (m < 5.5) { lit = vec3(.98, .84, .68); mid = vec3(.68, .42, .4); dark = vec3(.3, .14, .26); ink *= .8; }
  else if (m < 6.5) { lit = vec3(.93, .46, .22); mid = vec3(.52, .15, .12); dark = vec3(.24, .035, .09); }
  else if (m < 7.5) { lit = mid = dark = vec3(0); }
  else if (m < 8.5) { lit = vec3(1., .26, .17); mid = vec3(.8, .09, .1); dark = vec3(.45, .03, .09); }
  else { lit = vec3(.95, .2, .14); mid = vec3(.68, .06, .1); dark = vec3(.36, .015, .09); }
  vec3 c = lk > .5 || lf > .6 ? lit : lf > .05 || lk > .05 ? mid : dark;
  if (id.z > 0. && m < 3.5) { float u = unit(p.xz); if (u > .7 && m > 1.5) c = vec3(c.r, c.r * .48, c.g * .4); else if (u < .28 && m < 2.5) c *= vec3(.66, .5, .62); }
  if (m < 1.5 && id.z > 0.) {                                                                 // a face in the helmet
    vec3 q = local(p, id) - vec3(0, 1.47, 0);
    if (q.y > -.2 && length(q) < .24) {
      c = lf > .25 || lk > .5 ? vec3(1.08, .76, .34) : lf > -.2 ? vec3(.74, .42, .17) : vec3(.3, .09, .07);
      if (q.z < -.09 && (abs(q.y + .005) < .038 && abs(q.x) < .135 || q.y < 0. && abs(q.x) < .032)) c = vec3(.14, .015, .05);
      if (q.z < -.09 && abs(q.y + .005) < .024 && abs(abs(q.x) - .068) < .028) c = vec3(1.9, 1.3, .45);
      if (q.y > .085 && q.y < .11) c = vec3(.2, .04, .06);
    }
  }
  if (m > 2.5 && m < 3.5 && id.z > 0. && id.w < .5) {                                        // a shield's own drawing
    vec3 q = local(p, id); float rad = length(vec2(q.x + (id.x > .5 ? .17 : -.17), q.y - .96)) / .44;
    if (rad > .76) c = lf > .1 ? vec3(.96, .62, .27) : vec3(.5, .22, .11);
    if (rad > .72 && rad < .8) c = vec3(.17, .03, .05);
    if (rad < .27) c = lf > .1 ? vec3(1.15, .75, .24) : vec3(.66, .33, .1);
  }
  if (m > 7.5 && m < 8.5) {
    float i = id.y; vec3 q = p - vec3(fileX(Z0 + DZ * i), GY + 3.1 + id.w, Z0 + DZ * i);
    vec2 e = vec2(dot(q, normalize(vec3(-FACE.z, 0, FACE.x))), q.y) / 1.12; float rad = length(e), an = atan(e.x, e.y);
    bool done = uA.y > .01 && i <= uA.y, high = e.y - e.x * .5 > 0.;
    c = high ? vec3(.98, .2, .13) : vec3(.6, .045, .09);
    if (rad > .62 && rad < .68) c = high ? vec3(1.2, .78, .28) : vec3(.66, .32, .1);
    if (rad > .8) c = high ? (done ? vec3(1.6, 1.15, .45) : vec3(1.02, .66, .24)) : vec3(.6, .28, .1);
    if (rad > .76 && rad < .82 || rad > .97) c = vec3(.15, .02, .05);
    if (rad > .85 && rad < .93 && abs(fract(an * 1.91) - .5) < .13) c = vec3(1.7, 1.3, .7);
    if (rad < .3) c = high ? vec3(1.2, .8, .26) : vec3(.62, .3, .1);
    if (rad > .27 && rad < .32) c = vec3(.15, .02, .05);
    if (length(e - vec2(-.08, .1)) < .065) c = vec3(2.3, 2., 1.4);
    if (i == 4.) {                                                                           // the answer wears the sun
      vec2 w = vec2(e.x * .9, e.y + .16); float a = atan(w.x, w.y), ray = .36 + .32 * step(.5, fract(a * 3.2));
      if (w.y > 0. && length(w) < ray) c = vec3(1.7, 1.15, .42);
      if (w.y <= 0. && w.y > -.13 && abs(w.x) < .56) c = vec3(1.55, 1., .35);
    }
    if (!done && i != 4.) c *= vec3(.76, .62, .76);
    if (uA.y - i >= 0. && id.w > 0.) c = mix(c, vec3(2.4, 1.9, .9), .3 * id.w);
  }
  if (id.z > 0.) c *= mix(vec3(.5, .34, .48), vec3(.66, .4, .5), on);                        // backlit and waiting, until the word reaches them
  if (m > 2.5 && m < 3.5 && id.z > 0. && id.w >= .5) {                                       // the raised shield: a gold disc with a crimson boss
    vec3 q = local(p, id); float rad = length(q.xz - vec2(0, -.12)) / .5;
    bool high = q.x * .5 + q.z + .12 > 0.;
    c = rad < .22 ? vec3(.9, .1, .07) : rad < .8 ? (high ? vec3(2.0, 1.4, .48) : vec3(1.35, .72, .18)) : vec3(.55, .2, .08);
  }
  if (m == 5.) c = mix(c, vec3(.9, .55, .26), .7 * smoothstep(18., 55., length(p - uEye)));
  if (m > 5.5 && m < 7.5) {
    float camd = length(p - uEye), sh = 1.;
    if (camd < 45.) sh = shadow(p + n * .03, normalize(vec3(.2, .42, .89)), 14.);
    if (m > 6.5) {                                                                            // the plain
      float d = smoothstep(6., 120., camd), f = fbm(p.xz * .19 + 3.), R = length(p.xz);
      c = mix(vec3(.66, .2, .12), vec3(1.0, .44, .17), smoothstep(.02, .3, d));
      c = mix(c, vec3(1.3, .9, .45), smoothstep(.4, .95, d));
      c = mix(c, c * vec3(.74, .55, .62), step(.55, f) * (1. - d));
      c = mix(c, vec3(.36, .05, .09), smoothstep(.9, .95, ridge(p.xz * .7 + fbm(p.xz * .5))) * (1. - smoothstep(.0, .5, d)));
      float road = 1. - smoothstep(2.0, 2.2, abs(p.x - fileX(p.z)) + .2 * noise(p.xz * 1.7));
      if (p.z > 3.) c = mix(c, mix(vec3(1.05, .6, .24), vec3(1.4, 1.08, .6), d), road * .8);
      if (camd > 110.) c = mix(c, painted(c, p, t), smoothstep(110., 124., camd));
      c = mix(c, vec3(.24, .02, .1) + .12 * vec3(1., .4, .2) * d, (1. - sh) * .88);
      c *= mix(mix(vec3(.68, .48, .62), vec3(.88, .72, .72), d), mix(vec3(.56, .3, .42), vec3(.92, .66, .5), d), on);
      // the word runs out: the avenues take fire, twelve rays and the rings between the cohorts
      float ray = 1. - smoothstep(.45, 1., spoke(p.xz) / width(p.xz));
      float ring = step(5.5, mod(floor((R - R0) / DR + .5), 7.)) * step(R0, R);
      float lick = noise(vec2(R * .55 - uT * 22., atan(p.x, p.z) * 40.));
      c = mix(c, mix(vec3(1.35, .5, .08), vec3(1.9, 1.15, .28), step(.45, lick)), max(ray, ring * .8) * on);
      c = mix(c, vec3(2.8, 2.35, 1.35), smoothstep(.8, 1., ray + .3 * (lick - .5)) * on);
    } else {                                                                                  // his rock
      float an = atan(p.x, p.z);
      if (n.y > .75) {
        c = mix(vec3(.34, .07, .1), vec3(.52, .16, .12), step(.52, fbm(p.xz * 1.6)));
        float a2 = an * 5. + 2.2 * fbm(p.xz * 1.3); c = mix(c, vec3(.16, .01, .07), step(abs(fract(a2) - .5), .035 * smoothstep(.6, 1.8, length(p.xz))) * step(.45, noise(p.xz * 2.3)));
        c = mix(c, vec3(2.2, 1.6, .6), on * step(abs(mod(an + .2618, .5236) - .2618), .05) * step(.9, length(p.xz)));
        if (length(p.xz) > 2.15) c = mix(c, vec3(1.3, .72, .3), .8);
      } else { c = mix(c, c * .62, step(.55, noise(vec2(an * 14., p.y * 2.)))); if (p.y > -.12 && length(p.xz) > 2.3) c = vec3(1.4, .84, .36); }
      float his = length((p.xz - vec2(-.12, -.28)) / vec2(1.25, .72));
      c = mix(c, vec3(.14, .008, .07), (1. - smoothstep(.82, 1., his + .1 * noise(p.xz * 9.))) * .92);
      c = mix(c, c * vec3(.55, .4, .55), 1. - sh);
      rim *= step(n.y, .6);
    }
    c *= 1. - .16 * hatch(.8) * step(sh, .5);
    ink *= m > 6.5 ? 0. : 1.;
  } else {
    c = mix(c, c * .68, hatch(.9) * step(lf, .05) * step(lk, .05) * (1. - smoothstep(18., 50., t)));
    if (m != 9. && rim > 0.) c = mix(c, m > 4.5 && m < 5.5 ? vec3(1.7, 1.3, .7) : vec3(1.5, .72, .22), id.z > 0. ? .5 + .4 * on : .9);
  }
  if (m != 9.) c *= .93 + .14 * fbm(vec2(dot(p, vec3(3.1, 1.2, 2.2)), dot(p, vec3(-2., 9., 1.4))));
  if (m > 3.5 && m < 5.5 && id.w > .03 && id.w < .96) c = m > 4.5 ? vec3(2.8, 2.2, 1.1) : vec3(1.5, .85, .25);
  if (uA.z > 0.) {                                                                            // the crest of the order
    float e = length(p.xz) - uA.z, w = .7 + uA.z * .022;
    c += vec3(2.4, 1.9, 1.) * exp(-e * e / (w * w)) * (1. - smoothstep(.3, .6, uA.w));
  }
  return vec4(c, ink);
}
// the dust the order throws up: a standing ring of gold, thickest at its foot
float wall(vec3 rd, float t) {
  if (uA.z <= 0. || uA.w > .6) return 0.;
  vec2 o = uEye.xz, d = rd.xz; float a = dot(d, d), b = dot(o, d), h = b * b - a * (dot(o, o) - uA.z * uA.z), sum = 0.;
  if (h <= 0.) return 0.;
  for (float k = -1.; k <= 1.; k += 2.) {
    float s = (-b + k * sqrt(h)) / a; if (s <= 0. || s >= t) continue;
    vec3 q = uEye + rd * s; float y = q.y - GY, H = 1.3 + uA.z * .045, an = atan(q.x, q.z);
    float n = fbm(vec2(an * 34., y / H * 1.6 - uT * 5.));
    sum += smoothstep(1.55, .2, y / H + (.62 - n) * 3.) * smoothstep(-.2, .1, y) * .85;
  }
  return clamp(sum, 0., 1.) * (1. - smoothstep(.3, .6, uA.w));
}
vec4 air(vec3 rd, float t) {
  float az = atan(rd.x, rd.z), el = rd.y / max(length(rd.xz), 1e-3);
  float ang = acos(clamp(dot(rd, SUN), -1., 1.)), sr = uC.x, w_ = wall(rd, t);
  vec3 dust = mix(vec3(1.1, .45, .16), vec3(2.0, 1.55, .75), smoothstep(.35, .8, w_));
  if (t > 1e4) {
    float up = clamp(el * 2.3, 0., 1.);
    vec3 c = mix(vec3(1.3, 1.0, .58), vec3(1., .42, .1), smoothstep(.0, .2, up));
    c = mix(c, vec3(.72, .06, .07), smoothstep(.14, .5, up));
    c = mix(c, vec3(.2, .012, .075), smoothstep(.45, 1., up));
    vec2 s = (rd - SUN * dot(rd, SUN)).xy; float a = atan(s.y, s.x);
    c += vec3(1., .5, .16) * smoothstep(.52, .72, noise(vec2(a * 7., uT * .6)) * .6 + noise(vec2(a * 17., -uT * .9)) * .4) * exp(-ang * mix(2.6, 1.2, uC.z)) * (.6 + .7 * uC.z);   // shafts
    float w = fbm(vec2(az * 2.5 + uT * .04, el * 9.));
    float cl = fbm9(vec2(az * 1.5 + uT * .05, el * 13.) + .8 * w);
    float band = smoothstep(.53, .545, cl) * smoothstep(.02, .1, el);
    c = mix(c, mix(vec3(.9, .26, .09), vec3(.24, .01, .09), smoothstep(.06, .34, el)), band);
    c = mix(c, mix(vec3(1.4, .98, .5), vec3(1., .3, .11), smoothstep(.05, .35, el)), band * smoothstep(.6, .556, cl));
    // a red sun, its halo, the clouds that cross it
    float disc = 1. - smoothstep(sr - .0015, sr + .0015, ang), bars = step(.6, fract(el * 78. + .2)) * step(el, SUN.y - .006);
    c = mix(c, mix(vec3(2.1, 1.45, .6), mix(vec3(1.3, .2, .05), vec3(2.0, .95, .22), smoothstep(.11, .3, sr)), smoothstep(sr * .35, sr, ang)), disc * (1. - .65 * bars) * (1. - .45 * band * step(.15, sr)));
    c += vec3(1., .34 + sr, .08) * exp(-max(0., ang - sr) * 9.) * (.6 + 1.6 * max(0., sr - .1)) * (1. - disc) + vec3(1.3, .8, .32) * (1. - smoothstep(.003, .007, abs(ang - sr - .03))) * .6;
    // flat-topped buttes on the rim of the world
    for (int L = 0; L < 2; L++) {
      float f = float(L), x = az * (11. - 3. * f) + 13. * f, h = smoothstep(.54, .6, noise(vec2(x, f * 7.))) * (.028 + .02 * f) + .004 * noise(vec2(x * 7., 3.)) + .004 + .004 * f;
      if (el < h) { c = mix(vec3(.9, .36, .2), vec3(.5, .08, .12), f); c = mix(c, c * .66, step(.55, noise(vec2(x * 9., 1.)))); c = mix(c, vec3(1.3, .8, .42), step(h - .0025, el)); }
    }
    c += vec3(1., .75, .45) * exp(-abs(el) * 55.) * .35;
    return vec4(mix(c, dust, w_), 1);
  }
  float f = min(1. - exp(-max(t - 26., 0.) / 150.), .9);
  vec3 h = horizon(rd);
  h += vec3(.8, .45, .15) * exp(-ang * 7.) * .6;
  float A = 1. - (1. - f) * (1. - w_);
  return vec4((h * f * (1. - w_) + dust * w_) / max(A, 1e-4), A);
}
`;
// ---- the crane. It opens on his face with the sun behind it, swings out under him so the sun slides away and the 65 stand
// clear of him, climbs, and swings back until the sun is behind him again.
// It climbs to the whole host, drops on him while everything waits, and is thrown back by the word.
// Monotone cubic through the keys, so it never overshoots or stalls between them
// [time, degrees round him (8.8: the sun dead behind), distance, height, how far past him it looks, at what height, fov, roll,
//  how far to his left of him it looks, which puts him right of centre]
const orbit = ([t, deg, d, h, past, ty, fov, roll, side]) => { const a = (deg * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a); return [t, [-d * s, h, -d * c], [past * s + side * c, ty, past * c - side * s], fov, roll]; };
const KEYS = [
  [6.0, 8.8, 4.0, 2.86, 0, 3.08, 42, -0.04, 0],
  [6.36, 1, 5.9, 2.5, 0, 2.9, 43, -0.09, 0.25],
  [6.92, -13, 7.5, 1.0, 0, 2.42, 47, -0.12, 0.9],
  [7.55, -15, 10.6, 4.4, 2.5, 2.2, 51, -0.04, 2.1],
  [8.08, -7, 14.8, 10.6, 10, 1.9, 54, 0.07, 1.9],    // the whole host, banked, and the file running to the sun
  [8.74, 8.8, 6.8, 2.96, 0, 3.4, 46, 0.025, 0],      // down on him while everything waits: the sun crowns him
  [8.958, 8.8, 6.3, 2.88, 0, 3.4, 45, 0.045, 0],
  [9.04, 8.8, 19.6, 12.4, 19, 0.5, 60, -0.035, 0],   // thrown back by the word
  [9.28, 8.8, 21.7, 13.8, 19, 1.0, 61, -0.03, 0],
  [9.47, 8.8, 4.05, 2.6, 0, 2.76, 44, -0.1, 0],      // arrived a frame early, so the cut to the bust lands on the same face
].map(orbit);
function spline(t, get) {
  const n = KEYS.length, T = KEYS.map((k) => k[0]), V = KEYS.map(get);
  const slope = (i) => (V[i + 1] - V[i]) / (T[i + 1] - T[i]);
  const m = (i) => { if (i === 0) return slope(0) * 0.3; if (i === n - 1) return slope(n - 2) * 0.5; const a = slope(i - 1), b = slope(i); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  let i = 0;
  while (i < n - 2 && t >= T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = Math.min(1, Math.max(0, (t - T[i]) / h)), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m(i + 1);
}
export function crane(t, hit) {
  const eye = [0, 1, 2].map((j) => spline(t, (k) => k[1][j])), to = [0, 1, 2].map((j) => spline(t, (k) => k[2][j]));
  let fov = spline(t, (k) => k[3]), roll = spline(t, (k) => k[4]);
  const a = t - hit;
  if (a >= -1e-6) roll += -0.07 * Math.min(1, (a + 1 / 24) * 8) * Math.exp(-a * 7); // the hit knocks the frame over
  return { eye, to, fov, roll };
}
