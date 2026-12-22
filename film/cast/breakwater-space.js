// Breakwater in real space: the titanic wall, the town under it, the sea that stands behind it, the cameras of the blow (8.6 to 11.55),
// the stones it throws and the light it lets out. World: y up, metres, the wall's face at z 0, the lens on the +z side of it.
import { glsl } from "../gl.js";
import { at, basis, march, space } from "../space.js";
import { clamp, hash, outCubic, ramp, smooth } from "../fx.js";
import { INK } from "./breakwater-head.js";

const BL = 5.2, CH = 2.6, TOP = 52; // a stone, and the wall's height
export const C = [-22, 36]; // where the blow lands
export const G = { x: 24, z: 10, h: 96 }; // where the giant stands
export const G2 = { x: 62, z: 14, h: 96 }; // and where he stands in the breach
export const BLOW = 11.15;
export const NOTCH = [G.x - 50, G.x + 50]; // where the first two fists come down on the lip
const CUES = [[10.05, 3.6], [10.42, 6], [10.82, 8.4], [BLOW, 34]]; // the hole's radius after each

const WALL = glsl`
#define STEPS 200
const float BL = 5.2, CH = 2.6, HW = 52., PB = 31.2;
// uA: the hole's radius, the notches' radius, how far the cracks have run, the blow's light · uB: hole centre, how gold the sky is,
// the cracks' heat · uC: the two notches' x, their y, the giant's shadow x · uD: how deep the town goes, the sun (azimuth, height, size)
float jag(vec2 c) { return 2.2 * sin(c.x * .71 + c.y * 1.3) + 1.6 * sin(c.x * .29 - c.y * .83 + 2.); }
float blast(vec2 c) { return max(.1, length((c - uB.xy) * vec2(1.05, .82)) + jag(c)); }
float nick(vec2 c) { return max(.1, min(length(c - uC.xz), length(c - uC.yz)) + .5 * jag(c)); }
bool gone(vec2 c) { return blast(c) < uA.x || nick(c) < uA.y; }
float wall(vec3 p) {
  float env = max(max(p.z - 1.4, -3.7 - p.z), p.y - HW - 2.6);
  if (env > .5) return env;
  float fy = p.y / CH - .5, r0 = floor(fy), best = 1.2;
  bool broken = uA.x > 0. || uA.y > 0.;
  for (int j = 0; j <= 1; j++) {
    float r = r0 + float(j); if (r < 0. || r > 20.) continue;
    float cap = step(19.5, r), w = BL * (1. - .2 * cap), off = mod(r, 2.) * w * .5, c0 = floor((p.x - off) / w - .5);
    for (int i = 0; i <= 1; i++) {
      vec2 cc = vec2((c0 + float(i) + .5) * w + off, (r + .5) * CH);
      if (broken && gone(cc)) continue;
      float h = hash3(vec3(cc, 1.));
      vec3 q = p - vec3(cc, 0.);
      float face = box(q - vec3(0, 0, -.4 + .5 * h + cap * .6), vec3(w * .5 - .12, CH * .5 - .12, .5), .18);
      float core = box(q - vec3(0, 0, -2.1), vec3(w * .5 + .02, CH * .5 + .02, 1.6), 0.);
      best = min(best, min(face, core));
    }
  }
  return best;
}
float piers(vec3 p) {
  // the estimate counts height too: a small one high in the air reads as a near miss and inks straps across the sky
  if (p.z > 5.4) return max(p.z - 4.8, p.y - HW - 4.);
  float qx = mod(p.x - 7.8 + PB * .5, PB) - PB * .5, front = 4.6 - p.y * .056;
  float body = max(max(abs(qx) - (2.8 - p.y * .022), p.y - HW - 1.), max(p.z - front, -3. - p.z));
  body = max(body, -max(abs(mod(p.y + 2.6, 5.2) - 2.6) - .16, front - .35 - p.z)); // its courses
  float cap = box(vec3(qx, p.y - HW - 2.3, p.z - .6), vec3(2.3, 1.4, 2.), .3);
  float d = min(body, cap);
  d = max(d, uA.x - length((p.xy - uB.xy) * vec2(1.05, .82)));
  return max(d, uA.y - min(length(p.xy - uC.xz), length(p.xy - uC.yz)));
}
float ground(vec3 p) { return max(p.y, -p.z - 3.7); }
float rubble(vec3 p) {
  if (p.y > 2.4) return p.y - 1.9;
  vec2 id = floor(p.xz / 4.), f = p.xz - (id + .5) * 4.; float h = hash3(vec3(id, 3.));
  if (h < .4 || p.z < -3.7) return 1.;
  vec3 q = vec3(f.x, p.y - .25 * h, f.y); q.xz *= rot(h * 40.); q.xy *= rot((h - .7) * 1.3);
  return min(box(q, vec3(.35 + .6 * fract(h * 7.), .2 + .5 * fract(h * 13.), .3 + .4 * fract(h * 3.)), .08), 1.2);
}
// the town at the wall's foot: blocks of small roofs with streets between them
float house(vec3 p) {
  float zr = max(2.5 - p.z, p.z - uD.x); if (zr > 0.) return max(zr + .5, p.y - 8.);
  if (p.y > 9.) return p.y - 8.;
  vec2 id = floor(p.xz / 7.), f = p.xz - (id + .5) * 7.; float h = hash3(vec3(id, 7.)), edge = 3.9 - max(abs(f.x), abs(f.y));
  if (h < .14 || mod(id.x + floor(id.y * .5), 6.) == 0. || mod(id.y, 5.) == 4.) return edge;
  float w = 1.5 + 1.3 * fract(h * 7.), ht = 1.6 + 3.6 * fract(h * 13.) * fract(h * 13.), dp = 1.4 + 1.2 * fract(h * 17.);
  vec3 q = vec3(f.x - (fract(h * 23.) - .5), p.y, f.y - (fract(h * 29.) - .5));
  float body = box(q - vec3(0, ht * .5, 0), vec3(w, ht * .5, dp), .05);
  float roof = max(max(abs(q.x) * .66 + (q.y - ht) * .6 - (w + .3) * .66, ht - .05 - q.y), abs(q.z) - dp - .25);
  return min(min(body, roof), edge);
}
float map(vec3 p) { return min(min(wall(p), piers(p)), min(ground(p), min(rubble(p), house(p)))); }

float zig(float x) { return abs(fract(x) - .5) - .25; }
// how near a crack of the star round o is: 0 none, 1 its hot core, in y its dark lips
vec2 crack(vec2 q, vec2 o, float reach, float wide) {
  vec2 d = q - o; float rr = length(d), a = atan(d.y, d.x), core = 0., lip = 0.;
  if (rr > reach || reach <= 0.) return vec2(0);
  for (int i = 0; i < 9; i++) {
    float f = float(i), th = -3.14159 + (f + .2 + .6 * hash3(vec3(f, o))) * .698 + .34 * zig(rr * .13 + f * .7) * min(1., 5. / (rr + 1.)) + .06 * zig(rr * .41 + f);
    float e = abs(mod(a - th + 3.14159, 6.28318) - 3.14159) * rr, w = wide * (1. - rr / reach) + wide * .18;
    core = max(core, step(e, w)); lip = max(lip, step(e, w * 2.4 + .12));
  }
  return vec2(core, lip);
}
// the giant's shape thrown on the wall by the low sun
float shade(vec3 p, vec3 L) {
  vec3 q = p + L * (10. - p.z) / L.z; vec2 u = (q.xy - vec2(uC.w, 0)) / 96.; u.x = abs(u.x) + .018 * zig(u.y * 23.);
  bool body = max(u.x - .27, abs(u.y - .62) - .17) < 0. || length((u - vec2(.27, .74)) * vec2(1., 1.6)) < .2;
  bool low = max(abs(u.x - .15) - .11 - .03 * step(u.y, .09), u.y - .47) < 0. && u.y > 0.;
  return body || low || length(u - vec2(0, .86)) < .13 ? 1. : 0.;
}
// the wall is the cool, dark value of the picture: everything warm stands off it
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec3 L = normalize(vec3(-.74, .42, .52));
  float l = lit(p, n, L), fade = smoothstep(70., 300., t);
  float dw = wall(p), dp = piers(p), dg = ground(p), dh = house(p), dr = rubble(p);
  float m = min(min(dw, dp), min(dg, min(dr, dh)));
  float brush = noise3(p * vec3(.8, 4.5, .8)) - .5, pit = noise3(p * 2.2 + 11.);
  vec3 col;
  if (m == dw || m == dp) {
    float r = floor(p.y / CH), cap = step(19.5, r), w = BL * (1. - .2 * cap), off = mod(r, 2.) * w * .5, c = floor((p.x - off) / w);
    float h = hash3(vec3((c + .5) * w + off, (r + .5) * CH, 1.));
    if (m == dp) h = hash3(vec3(floor(p.x / PB), floor(p.y / 5.2), 4.));
    vec3 tone = h < .25 ? vec3(.21, .105, .19) : h < .5 ? vec3(.165, .085, .17) : h < .75 ? vec3(.245, .12, .195) : vec3(.145, .08, .165);
    vec3 sh = tone * .42 + vec3(.008, 0, .03), hi = tone * 1.28 + vec3(.03, 0, .0);
    if (p.z < 1.5 && uC.w > -500.) l *= 1. - shade(p, L);
    col = l > .5 ? hi : n.z > .5 ? tone * .8 : sh;
    if (n.y > .55) col = l > .5 ? vec3(1.25, .66, .24) : vec3(.5, .2, .18);
    if (n.y < -.55) col = sh * .6;
    if (m == dw && p.z < -.46 && n.z > .6) col = vec3(.05, .018, .05);
    col *= 1. - .25 * step(.74, pit) * (1. - fade);
    col *= 1. - .3 * smoothstep(.52, .55, fbm(p.xy * .065 + 2.));
    col *= mix(.55, 1.15, smoothstep(2., 50., p.y));
    col *= 1. + .22 * brush;
    // the lip catches the sun from behind: one hard line along the top of the whole wall
    if (p.y > HW - .5 && p.z > -1.) col = vec3(1.5, .72, .2);
    float run = noise(vec2(p.x * .55, 3.)) * noise(vec2(p.x * .13, 9.));
    col *= 1. - .3 * step(.3, run - (HW - p.y) * .012) * step(p.z, 1.3);
  } else if (m == dh) {
    vec2 id = floor(p.xz / 7.); float h = hash3(vec3(id, 5.));
    col = l > .5 ? vec3(.24, .075, .09) : vec3(.07, .022, .05);
    if (n.y > .45) col = (l > .5 ? vec3(.46, .15, .10) : vec3(.15, .045, .08)) * (.7 + .6 * h);
    vec2 g = vec2(abs(n.x) > .6 ? p.z : p.x, p.y) * vec2(1.05, .9);
    vec2 f = abs(fract(g) - .5);
    if (abs(n.y) < .3 && f.x < .2 && f.y < .26 && p.y > .5 && hash3(vec3(floor(g) + id, 2.)) > .58) col = vec3(2.3, 1.25, .3);
  } else {
    col = m == dr ? (l > .5 ? vec3(.3, .11, .11) : vec3(.1, .035, .06)) : mix(vec3(.15, .055, .09), vec3(.075, .028, .06), noise(p.xz * .11));
    if (m == dg) { vec2 g = p.xz * .06; float lane = step(abs(fract(g.x + .4 * noise(g.yx * 2.)) - .5), .05); col = mix(col, vec3(.5, .2, .1), lane * step(3., p.z)); col *= l > .5 ? 1.2 : .75; }
    col *= 1. + .35 * brush;
  }
  // the light of the blow on everything round it, the broken edges white with the sea's light
  vec3 toC = vec3(uB.xy, 9.) - p; float dc = length(toC);
  if (uA.w > 0.) col += vec3(.9, .42, .08) * uA.w * max(0., dot(n, toC / dc)) * (dc < uA.x + 14. ? .9 : dc < uA.x + 40. ? .42 : dc < uA.x + 80. ? .16 : 0.);
  if (uA.x > 0. && blast(p.xy) < uA.x + 3.4 && p.z < .3 && abs(n.z) < .7 && (m == dw || m == dp)) col = vec3(2.4, 1.35, .42);
  if (uA.y > 0. && nick(p.xy) < uA.y + 2.6 && p.z < .3 && abs(n.z) < .7 && m == dw) col = vec3(1.9, .8, .2);
  // cracks running from where he has struck, the sea blazing through them; wider when seen from far off
  if ((m == dw || m == dp) && p.z > -.9) {
    float wd = .34 + t * .0032;
    vec2 k = crack(p.xy, uB.xy, uA.z, wd);
    if (uA.y > 0.) k = max(k, max(crack(p.xy, uC.xz, 17., wd * .8), crack(p.xy, uC.yz, 17., wd * .8)));
    col = mix(col, vec3(.04, .008, .025), k.y);
    col = mix(col, vec3(2.7, 1.45, .4) * (.6 + .6 * uB.w), k.x);
  }
  return vec4(col, 1. - .55 * fade);
}
vec3 sunDir() { return vec3(sin(uD.y) * cos(uD.z), sin(uD.z), -cos(uD.y) * cos(uD.z)); }
// evening behind the wall: banded cloud lit from below, and one huge low sun
vec3 dusk(vec3 rd) {
  float az = atan(rd.x, -rd.z), el = asin(clamp(rd.y, -1., 1.));
  vec2 p = vec2(640. + az * 800., 600. - el * 800.);
  float h = clamp(el * 1.15, 0., 1.);
  vec3 c = mix(vec3(1.15, .80, .30), vec3(.93, .30, .07), smoothstep(0., .22, h));
  c = mix(c, vec3(.42, .07, .08), smoothstep(.2, .6, h)); c = mix(c, vec3(.11, .022, .085), smoothstep(.55, 1., h));
  float d = acos(clamp(dot(rd, sunDir()), -1., 1.)) * 800.;
  c += vec3(1., .58, .16) * exp(-d / 240.) * .8 * step(1., uD.w);
  for (int i = 0; i < 2; i++) {
    float f = float(i); vec2 q = p * vec2(.0026 + .0014 * f, .011 + .004 * f) + vec2(uT * (.09 + .08 * f), f * 7.3);
    vec2 w = 1.4 * vec2(fbm(q * 1.7), fbm(q * 1.7 + 4.));
    float m = fbm(q + w), m2 = fbm(q + w - vec2(0., .14));
    float cl = smoothstep(.54, .56, m);
    vec3 cc = mix(vec3(.20, .03, .08), vec3(.48, .09, .08), f);
    cc = mix(cc, vec3(1.35, .60, .14), smoothstep(.56, .5, m2) * cl);
    c = mix(c, cc, cl * .93 * smoothstep(-.02, .1, el) * mix(.35, 1., smoothstep(uD.w * .9, uD.w * 2.4, d)));
  }
  // the disc, its ring and the ring round that
  c = mix(c, vec3(1.75, 1.35, .62), smoothstep(uD.w + 3., uD.w - 3., d) * step(1., uD.w));
  c += vec3(1.3, .72, .2) * (smoothstep(7., 3., abs(d - uD.w * 1.28)) + .5 * smoothstep(5., 2., abs(d - uD.w * 1.62))) * step(1., uD.w);
  return c * (.93 + .12 * fbm(p * vec2(.3, .09)));
}
// the gold of the shot after: what the breach lets in
vec3 goldsky(vec3 rd) {
  float el = asin(clamp(rd.y, -1., 1.));
  float h = clamp(el * 1.3, 0., 1.);
  vec3 c = mix(vec3(1.05, .72, .3), vec3(.82, .36, .11), smoothstep(0., .3, h)); c = mix(c, vec3(.3, .07, .1), smoothstep(.25, .85, h));
  vec2 q = vec2(atan(rd.x, -rd.z) * 2.6 + uT * .08, el * 11.);
  vec2 w = 1.3 * vec2(fbm(q * 2.), fbm(q * 2. + 4.));
  float m = fbm(q + w), m2 = fbm(q + w - vec2(0., .13));
  return mix(c, mix(vec3(.34, .08, .1), vec3(1.35, .85, .32), smoothstep(.57, .5, m2)), smoothstep(.55, .57, m) * smoothstep(0., .1, h) * .9);
}
// through a hole: the sea that stands behind, higher than the town
vec3 through(vec3 rd, vec3 q) {
  float y = q.y;
  float wave = fbm(vec2(q.x * .11 + uT * .4, y * .8)), glint = step(.62, noise(vec2(q.x * .5, y * 2.2 - uT * 5.)) * .55 + wave * .45);
  vec3 sea = mix(vec3(.82, .34, .07), vec3(.34, .09, .09), smoothstep(32., 8., y));
  sea = mix(sea, vec3(1.35, .78, .2), step(.57, wave) * smoothstep(10., 34., y)) + vec3(1.2, .9, .4) * glint * .35;
  sea += vec3(1.7, 1.3, .5) * exp(-pow((q.x - uB.x - 3.) / (4. + max(0., 35. - y) * .46), 2.)) * step(.58, wave + glint * .5);
  vec3 sky = mix(vec3(1.75, 1.3, .48), vec3(1.25, .55, .12), smoothstep(36., 60., y));
  sky = mix(sky, vec3(.46, .1, .12), step(.55, fbm(vec2(q.x * .05 + uT * .1, y * .2))) * smoothstep(40., 49., y)); // bars of cloud
  sky = mix(sky, vec3(2.6, 2.3, 1.4), smoothstep(10.4, 9.6, length(q.xy - vec2(uB.x + 3., 37.)))); // the sun sitting on it
  return mix(sea, sky, smoothstep(34.7, 35.3, y + .7 * noise(vec2(q.x * .3, uT))));
}
// the same sea seen from above the wall, out to the horizon
vec3 sea(vec3 q, vec3 rd) {
  float far = smoothstep(150., 1500., -q.z);
  float r = fbm(q.xz * vec2(.009, .08) + vec2(uT * .25, uT * .9));
  vec3 c = mix(vec3(.3, .07, .13), vec3(.78, .3, .12), smoothstep(.47, .53, r));
  float path = exp(-pow((atan(rd.x, -rd.z) - uD.y) * 3.4, 2.));
  float gl = step(.64, noise(q.xz * vec2(.04, .42) + vec2(0., uT * 3.)) * .65 + r * .4); // long flat dashes of light
  c = mix(c, vec3(1.65, 1.05, .36), path * .8);
  c += vec3(1.6, 1.2, .55) * gl * (.14 + 1.1 * path);
  return mix(c, vec3(1.45, 1.0, .42), far);
}
vec4 air(vec3 rd, float t) {
  if (t >= 1e4) {
    if (uEye.y > HW + 2. && rd.y < 0.) { float ts = (36. - uEye.y) / rd.y; vec3 q = uEye + rd * ts; if (q.z < -5.) return vec4(sea(q, rd), 1); }
    if (rd.z < -.05) { float tw = (-3.7 - uEye.z) / rd.z; vec3 q = uEye + rd * tw; if (q.y < HW + .5 && q.y > -3.) return vec4(through(rd, q), 1); }
    return vec4(mix(dusk(rd), goldsky(rd), uB.z), 1);
  }
  vec3 p = uEye + rd * t;
  float haze = (1. - exp(-max(t - 110., 0.) / 700.)) * .8;
  float mist = smoothstep(16., 0., p.y) * smoothstep(30., 130., t) * .6 * smoothstep(.34, .72, fbm(p.xz * .045 + vec2(uT * .4, p.y * .2)));
  vec3 hc = mix(vec3(.45, .09, .11), vec3(.86, .40, .13), uB.z);
  return vec4(mix(hc, vec3(.98, .40, .09), clamp(mist * 2., 0., 1.)), clamp(haze + mist, 0., .85));
}
`;

// light in the air from one point: long rays that turn slowly, a hot heart. uA: colour · uB: centre, how far they reach, the heart's size
const RAYS = `
void main() {
  vec2 p = sheet() - uB.xy; float r = length(p), a = atan(p.y, p.x);
  float n = noise(vec2(a * 9. + 3., uT * 1.3)) * .65 + noise(vec2(a * 23., uT * 2.1 + 7.)) * .35;
  float ray = smoothstep(.46, .66, n) * smoothstep(uB.w * .4, uB.w * 2., r) + .5 * smoothstep(.6, .78, n);
  vec3 c = uA.rgb * (ray * exp(-r / uB.z) + .9 * exp(-r * r / (uB.w * uB.w)));
  o = vec4(c * uK * uA.a, 0);
}`;

export function load(F) {
  space(F, "BW_WALL", WALL);
  F.shader("BW_RAYS", RAYS);
}

// ---- the cameras. [t, eye, to, fov, roll] --------------------------------------------------------------------------------------
const CAMS = {
  WIDE: [ // at the wall's foot: the whole of him, the wall at his waist
    [8.6, [-4, 5, 132], [-7, 52, 10], 62, 0.025],
    [8.79, [-3, 5, 127], [-5, 51, 10], 61, 0.02],
    [8.86, [-2, 4, 112], [-3, 47, 10], 60, 0.07],
    [9.32, [7, 8, 70], [10, 66, 10], 56, -0.06],
  ],
  FIST: [ // after the fist, round to the stones
    [9.73, [12, 14, 74], [-16, 34, 0], 60, 0.19],
    [9.93, [1, 21, 56], [-20, 38, 0], 55, 0.12],
    [10.05, [-4, 25, 47], [-22, 37.5, 0], 52, 0.09],
    [10.1, [-7, 27, 39], [-22, 36, 0], 56, 0.04],
    [10.4, [-13, 30, 35], [-23, 37, 0], 52, -0.02],
  ],
  DIVE: [ // up from the hole over the town, and down again at him
    [10.4, [-16, 36, 86], [-12, 36, 0], 54, -0.03],
    [10.52, [8, 70, 160], [-4, 40, 0], 46, -0.07],
    [10.66, [46, 108, 250], [2, 50, 0], 41, -0.035],
    [10.78, [30, 84, 198], [6, 48, 2], 42, 0.02],
    [10.92, [4, 40, 120], [14, 54, 8], 50, 0.08],
  ],
  BREACH: [ // thrown back by it
    [BLOW, [2, 10, 100], [-4, 44, 0], 66, -0.15],
    [11.3, [9, 9, 140], [-2, 42, 0], 60, -0.1],
    [11.56, [15, 8, 176], [-4, 40, 0], 53, -0.07],
  ],
};
function path(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const k = (j) => keys[clamp(j, 0, keys.length - 1)], a = k(i), b = k(i + 1), h = b[0] - a[0], u = clamp((t - a[0]) / h);
  const u2 = u * u, u3 = u2 * u, w = [2 * u3 - 3 * u2 + 1, (u3 - 2 * u2 + u) * h, -2 * u3 + 3 * u2, (u3 - u2) * h];
  const slope = (j, v) => (j <= 0 || j >= keys.length - 1 ? 0 : (v(k(j + 1)) - v(k(j - 1))) / (k(j + 1)[0] - k(j - 1)[0]));
  const at_ = (v) => w[0] * v(a) + w[1] * slope(i, v) + w[2] * v(b) + w[3] * slope(i + 1, v);
  return { eye: [0, 1, 2].map((c) => at_((q) => q[1][c])), to: [0, 1, 2].map((c) => at_((q) => q[2][c])), fov: at_((q) => q[3]), roll: at_((q) => q[4]) };
}
export const view = (name, t) => path(CAMS[name], t);

// the point of the world under a sheet point, d metres deep
export function under(v, sx, sy, d) {
  const { f, r, u, lens } = basis(v), a = (sx - 640) / (360 * lens), b = (360 - sy) / (360 * lens);
  return v.eye.map((e, i) => e + (f[i] + r[i] * a + u[i] * b) * d);
}

// ---- the hole and what has run from it ------------------------------------------------------------------------------------------
export const hole = (t) => CUES.reduce((r, [t0, R]) => mix(r, R, outCubic(ramp(t0 - 0.01, t0 + (R > 20 ? 0.12 : 0.09), t))), 0);
const mix = (a, b, u) => a + (b - a) * u;
// each shot's sun (azimuth, height, size), how deep its town goes, where the giant's shadow falls, and how far its cracks have run
const SUN = [0.205, 0.565, 122];
const SET = {
  WIDE: { town: 46, sun: SUN, shadow: G.x, reach: () => 0 },
  FIST: { town: 24, sun: SUN, shadow: -1000, reach: (t) => (t < 10.05 ? 0 : 8 + 20 * outCubic(ramp(10.05, 10.3, t))) },
  DIVE: { town: 240, sun: [-0.175, 0.055, 52], shadow: G.x, reach: (t) => mix(mix(24, 52, outCubic(ramp(10.41, 10.62, t))), 92, outCubic(ramp(10.81, 11.02, t))) },
  BREACH: { town: 70, sun: [-0.22, 0.3, 0], shadow: -1000, reach: () => 96 },
};
export function wall(F, v, t, name, o = {}) {
  const s = SET[name];
  march(F, "BW_WALL", v, {
    t, a: [hole(t), 8 * outCubic(ramp(8.79, 8.9, t)), s.reach(t), t < 10.05 ? 0 : t < BLOW ? 0.35 * Math.exp(-((t - (t < 10.42 ? 10.05 : t < 10.82 ? 10.42 : 10.82)) / 0.12)) : 1 - 0.5 * smooth(11.2, 11.55, t)],
    b: [C[0], C[1], name === "BREACH" ? 0.35 + 0.4 * smooth(11.3, 11.55, t) : 0, t < BLOW ? 0.5 + 0.5 * Math.sin(t * 17) * 0.3 : 1], c: [NOTCH[0], NOTCH[1], TOP + 1, s.shadow], d: [s.town, ...s.sun], ...o,
  });
}
// where the sun of a shot stands on the sheet
export const sunAt = (v, name) => {
  const [az, el] = SET[name].sun;
  return at(v, v.eye.map((e, i) => e + 1000 * [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)][i]));
};

// ---- the stones ---------------------------------------------------------------------------------------------------------------
const jag = (x, y) => 2.2 * Math.sin(x * 0.71 + y * 1.3) + 1.6 * Math.sin(x * 0.29 - y * 0.83 + 2);
const blast = (x, y) => Math.max(0.1, Math.hypot((x - C[0]) * 1.05, (y - C[1]) * 0.82) + jag(x, y));
const cells = (keep) => {
  const out = [];
  for (let r = 0; r < 21; r++) {
    const w = BL * (r === 20 ? 0.8 : 1), off = (r % 2) * w * 0.5;
    for (let c = -20; c < 24; c++) { const x = (c + 0.5) * w + off, y = (r + 0.5) * CH; if (keep(x, y)) out.push([x, y, w]); }
  }
  return out;
};
const unit = (a) => a.map((q) => q / Math.hypot(...a));

// every stone: where it starts, when it leaves, where the burst carries it, how it turns
let LOOSE;
function stones() {
  const end = view("BREACH", 11.45), seen = at(end, [C[0], C[1], 0]), out = [];
  // a place in the breach's last frame for a thing to be carried to: out along its own ray from the hole, the middle left clear
  const home = (i, near, far) => {
    const d = near + (far - near) * hash(i + 0.13), a = hash(i + 0.57) * 6.283, r = 190 + 620 * hash(i + 0.91) ** 1.3;
    return under(end, seen.x + Math.cos(a) * r * 1.25, seen.y + Math.sin(a) * r * 0.8, d);
  };
  const add = (o) => out.push(o), axis = (i) => unit([hash(i + 1) - 0.5, hash(i + 2) - 0.5, hash(i + 3) - 0.5]);
  cells((x, y) => blast(x, y) < 34).forEach(([x, y, w], n) => {
    const b = blast(x, y), cue = CUES.findIndex(([, R]) => b < R), [t0, R] = CUES[cue], r0 = cue ? CUES[cue - 1][1] : 0, i = n * 2 + 1;
    if (cue === 3 && hash(i + 41) > 0.3) return;
    const T = t0 + (cue === 3 ? 0.1 : 0.06) * ((b - r0) / (R - r0)) ** 2;
    const part = cue === 3 && hash(i + 77) < 0.6 ? 0.4 + 0.35 * hash(i + 78) : 1;
    const dest = cue === 3 ? home(i * 3.7, 50, 112) : [x + (hash(i) - 0.5) * 22, y - 4 + 18 * (hash(i + 4) - 0.4), 7 + 26 * hash(i + 8)];
    add({ p: [x, y, -0.2], T, dest, size: [(w - 0.24) * part, (CH - 0.24) * part ** 0.4, 1.9 * part ** 0.6], axis: axis(i), spin: (hash(i + 6) - 0.5) * 7, tone: Math.floor(hash(i + 9) * 4), fall: cue === 3 ? 0.4 : 1, seed: i });
  });
  // the lip, where the first two fists come down on it
  for (const [s, nx] of NOTCH.entries()) cells((x, y) => Math.hypot(x - nx, y - TOP - 1) + 0.5 * jag(x, y) < 8).forEach(([x, y, w], n) => {
    const i = 700 + s * 40 + n;
    add({ p: [x, y, 0], T: 8.8 + 0.02 * hash(i), dest: [x + (hash(i) - 0.5) * 30, y + 6 + 18 * hash(i + 4), 8 + 40 * hash(i + 8)], size: [w * 0.8, CH * 0.9, 1.7], axis: axis(i), spin: (hash(i + 6) - 0.5) * 6, tone: i % 4, fall: 1.5, slow: 0.22, seed: i });
  });
  // splinters: at every blow on the stones, most of them at the last
  CUES.forEach(([t0], c) => {
    for (let j = 0; j < (c === 3 ? 70 : 14); j++) {
      const i = 900 + c * 100 + j, a = hash(i + 901) * 6.283, r = (c === 3 ? 20 : 4) * Math.sqrt(hash(i + 902)), s = 0.4 + 1.3 * hash(i + 903) ** 2;
      const p = [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), 0];
      const dest = c === 3 ? home(i * 5.3 + 400, 50, 118) : [p[0] + Math.cos(a) * (6 + 12 * hash(i)), p[1] + Math.sin(a) * (5 + 9 * hash(i + 2)), 8 + 22 * hash(i + 7)];
      add({ p, T: t0 + 0.04 * hash(i + 904), dest, size: [s * 1.4, s, s * 0.8], axis: unit([hash(i + 1) - 0.5, hash(i + 2) - 0.5, 0.3]), spin: (hash(i + 6) - 0.5) * 14, tone: i % 4, fall: 0.8, seed: i, chip: true });
    }
  });
  // three that come all the way to the lens: dark slabs at the edge of the last frames
  for (const [i, [sx, sy, d]] of [[1215, 120, 15], [90, 70, 19], [1150, 700, 13]].entries()) {
    add({ p: [C[0], C[1], 0], T: BLOW + 0.015 * i, dest: under(end, sx, sy, d), size: [BL - 0.6, CH - 0.2, 1.9], axis: unit([0.5 - hash(i + 1500), 0.4 + hash(i + 1501), 0.6]), spin: i % 2 ? -3.4 : 3.8, lean: 0.5 + i, tone: i, fall: 0.2, slow: 0.075, seed: 1500 + i });
  }
  return out;
}

const rotate = ([x, y, z], a) => {
  const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
};
// where a stone is, `age` seconds after it left
function flight(o, age) {
  const e = 1 - Math.exp(-age / (o.slow ?? 0.085));
  return o.p.map((q, i) => q + (o.dest[i] - q) * (e + 0.11 * age) - (i === 1 ? 9 * o.fall * age * age : 0));
}
// what is in the air at t, far to near
export function loose(v, t) {
  LOOSE ??= stones();
  const out = [];
  for (const o of LOOSE) {
    const age = t - o.T;
    if (age < 0) continue;
    const p = flight(o, age), was = flight(o, Math.max(0, age - 1 / 36));
    const turn = (o.lean ?? 0) + o.spin * (0.9 * (1 - Math.exp(-age / 0.12)) + 0.9 * age);
    const q = at(v, p);
    if (q.z < 3.5 || q.x < -500 || q.x > 1780 || q.y < -400 || q.y > 1120) continue;
    out.push({ o, p, was, turn, q, t });
  }
  return out.sort((a, b) => b.q.z - a.q.z);
}

const TONES = [[0.4, 0.2, 0.22], [0.32, 0.16, 0.22], [0.46, 0.24, 0.24], [0.27, 0.14, 0.21]];
const KEY = unit([-0.74, 0.42, 0.52]);
const FACES = [[0, 1, [1, 3, 7, 5]], [0, -1, [0, 2, 6, 4]], [1, 1, [2, 3, 7, 6]], [1, -1, [0, 1, 5, 4]], [2, 1, [4, 5, 7, 6]], [2, -1, [0, 1, 3, 2]]];
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

// a broken stone as a cel: the faces the lens can see in flat tones, ink thinning with distance. against: it is between the lens and
// the blaze, a dark shape with a burning edge
function stone(P, v, it, seen, against) {
  const { o, p, q, was } = it, M = rotate(o.axis, it.turn), half = o.size.map((s) => s / 2);
  if (against && o.size[0] * q.k < 26) return; // against the blaze the crumbs are only noise
  const corners = Array.from({ length: 8 }, (_, i) => {
    const l = [0, 1, 2].map((a) => (i & (1 << a) ? 1 : -1) * half[a] * (o.chip ? 0.45 + 1.1 * hash(o.seed * 8 + i + a) : 0.66 + 0.68 * hash(o.seed * 8 + i * 3 + a)));
    return at(v, p.map((c, a) => c + M[a][0] * l[0] + M[a][1] * l[1] + M[a][2] * l[2]));
  });
  if (corners.some((c) => c.z < 1.5)) return;
  const k = q.k, ink = clamp(k * 0.1, 0.9, 6);
  const w = at(v, was), speed = Math.hypot(q.x - w.x, q.y - w.y);
  if (speed > 26 && speed < 130) P.line( // a longer one reads as a strap across the sky, not as speed
    [[w.x - (q.x - w.x) * 0.8, w.y - (q.y - w.y) * 0.8], [q.x, q.y]], [0, o.size[1] * k * 0.7], against ? [1.9, 0.95, 0.25] : "#5a1c14", { a1: against ? 0.3 : 0.45, soft: 3 });
  const toFire = unit([seen.x - q.x, seen.y - q.y]);
  for (const [axis, sign, ids] of FACES) {
    const n = [0, 1, 2].map((a) => M[a][axis] * sign), mid = p.map((c, a) => c + n[a] * half[axis]);
    if (n.reduce((s, c, a) => s + c * (v.eye[a] - mid[a]), 0) <= 0) continue;
    const quad = ids.map((i) => [corners[i].x, corners[i].y, 1]);
    const l = n.reduce((s, c, a) => s + c * KEY[a], 0), base = TONES[o.tone % 4];
    let col = l > 0.45 ? [base[0] * 1.75, base[1] * 1.6, base[2] * 1.2] : l > -0.05 ? base : [base[0] * 0.42, base[1] * 0.38, base[2] * 0.42];
    if (against) col = col.map((c, i) => c * [0.3, 0.22, 0.4][i]);
    P.fill(quad, { col, ink: INK, inkW: ink, step: against ? 24 : 80, tex: 0.5, ...(against && { jag: clamp(o.size[0] * k * 0.09, 2, 16) }), wob: clamp(k * 0.02, 0.3, 1.4), ...(k > 5 && { rim: against ? [2.6, 1.45, 0.4] : [1.2, 0.55, 0.18], rimW: clamp(k * (against ? 0.3 : 0.14), 2, 11), rimDir: against ? toFire : [-0.6, -0.8] }) });
    if (k < 9 || o.chip) continue;
    // a shadowed lower lip, a crack
    const [a, b, c, d] = quad, at2 = (u, s) => lerp(lerp(a, b, u), lerp(d, c, u), s), pts = (...q) => q.map(([u, s]) => [...at2(u, s), 1]);
    const tint = (m) => col.map((v) => v * m), g = hash(o.seed + axis);
    P.fill(pts([0.96, 0.07], [0.96, 0.95], [0.05, 0.95], [0.11, 0.8], [0.88, 0.82], [0.9, 0.2]), { col: tint(0.62), step: 80 });
    P.line([at2(0.2 + 0.4 * g, 0), at2(0.45, 0.4 + 0.2 * g), at2(0.3 + 0.3 * g, 0.75)], [0, ink * 0.9, 0], INK);
  }
}
// draw the part of what is loose that lies between two depths
export function throwing(P, v, items, near = 0, far = 1e9, against) {
  const seen = at(v, [C[0], C[1], 0]);
  for (const it of items) if (it.q.z >= near && it.q.z < far) stone(P, v, it, seen, against);
}
