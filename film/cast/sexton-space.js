// The keeper's cathedral opened out: a bottomless round shaft of doors, gallery over gallery, round one platform. On each strike of the
// ring every gallery turns one door; on the great one, the doors bolt in a wave up and down the shaft until only the needed door,
// behind the keeper, stays open. The camera that falls through it is view(t).
import { clamp, outBack, ramp } from "../fx.js";
import { glsl } from "../gl.js";

export const HIT = 12.33, SLAM = 13.5;
const WAVE = HIT + 0.08, BEATS = [11.3, 11.56, 11.82, 12.08];

// [t, distance, yaw, pitch, target x, y, z, roll, fov]: down into the shaft, then from under the keeper's chin, looking up
const PLUNGE = [[11.3, 15, -0.62, 1.08, 0, 0.6, 0.3, -0.62, 64], [11.56, 12.2, -0.36, 0.88, 0, 1.0, 0.3, -0.34, 68], [11.82, 9.6, -0.08, 0.58, 0, 1.3, 0.4, -0.06, 72], [12.08, 6.8, 0.2, 0.08, -0.2, 1.9, 0, 0.12, 74], [12.2, 5.1, 0.24, -0.15, -0.4, 2.35, 0, 0.1, 74], [HIT, 4.9, 0.25, -0.16, -0.4, 2.35, 0, 0.09, 74]];
const AFTER = [[HIT, 6.0, 0.2, -0.2, -0.7, 3.0, 0, -0.08, 70], [12.85, 8.6, 0.06, -0.41, -0.9, 5.0, 0, -0.03, 76], [13.2, 6.8, -0.04, -0.2, -1.5, 3.1, 0.3, 0.0, 62], [13.5, 7.0, -0.09, -0.13, -1.6, 2.7, 0.4, 0.03, 56], [13.8, 6.7, -0.04, -0.14, -1.0, 2.6, 0.2, 0.02, 54], [14.3, 5.7, 0.07, -0.17, -0.45, 2.55, 0, -0.01, 50]];
// Catmull-Rom through the keys, so that speed and direction carry through them
function spline(K, t) {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u;
  const m = (j, c) => { const p = K[Math.max(0, j - 1)], n = K[Math.min(K.length - 1, j + 1)]; return (n[c] - p[c]) / (n[0] - p[0]); };
  return a.slice(1).map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m(i, k + 1) + (-2 * u3 + 3 * u2) * b[k + 1] + (u3 - u2) * h * m(i + 1, k + 1));
}
export function view(t) {
  const [r, yaw, pitch, x, y, z, roll, fov] = spline(t < HIT ? PLUNGE : AFTER, t);
  return { eye: [x + r * Math.sin(yaw) * Math.cos(pitch), y + r * Math.sin(pitch), z - r * Math.cos(yaw) * Math.cos(pitch)], to: [x, y, z], roll, fov };
}

// the scene's numbers at time t: a.x how many doors the galleries have turned, b.w the last bad door, c.x the age of the bolting wave
export function state(t) {
  const turned = BEATS.reduce((v, b) => v + outBack(ramp(b - 0.02, b + 0.19, t)), 0);
  const claw = t < 13.36 ? 1.85 : t < SLAM ? 1.85 * (1 - ramp(13.36, SLAM, t) ** 2.2) : 0.07 * Math.exp(-(t - SLAM) * 14) * Math.abs(Math.sin((t - SLAM) * 34));
  return { t, a: [turned, 0, 0, 0], b: [0, 0, 0, claw], c: [t - WAVE, ramp(SLAM, SLAM + 0.2, t), 0, 0] };
}

export const PALACE = glsl`
#define STEPS 200
#define WAVE_T ${WAVE.toFixed(2)}
#define SLAM_T ${SLAM.toFixed(2)}
#define SPEED 31.
const float R = 17., FH = 5., Y0 = 2.6, DA = 6.2831853 / 28.;
const vec3 CLAWDOOR = vec3(-5.35, 2.55, 3.6);
float gM, gShut, gFlash, gOp, gH; vec3 gQ;

float arch(vec2 p, float w, float spring, float sill) { float k = w * .5; float o = p.y > spring ? length(vec2(abs(p.x) + k, p.y - spring)) - (w + k) : abs(p.x) - w; return max(o, sill - p.y); }
#define PUT(e, m) { float _e = (e); if (_e < d) { d = _e; gM = m; } }

// the round wall: 28 doorways a gallery, each with two leaves that swing to and three brass bolts that shoot
float shaft(vec3 p) {
  float r = length(p.xz);
  if (r < R - 1.75) return R - 1.5 - r;
  float j = floor((p.y + Y0) / FH), v = p.y + Y0 - FH * (j + .5);
  float turn = (mod(j, 2.) < 1. ? 1. : -1.) * (uA.x * DA + .025 * uT) + j * .11;
  float a = atan(p.x, p.z) + turn, i = floor(a / DA + .5), la = a - i * DA;
  float u = r * sin(la), w = r * cos(la) - R, hb = R * DA * .5;
  float h = hash3(vec3(mod(i, 28.) + 2., j + 40., 1.));
  float op = arch(vec2(u, v), 1.3, .5, -2.2);
  float d = max(-w, min(-op, 1.3 - w)); gM = 1.;
  PUT(max(abs(v + 2.38) - .17, abs(w + .52) - .62), 5.)
  PUT(max(abs(v - 2.62) - .17, abs(w + .52) - .62), 5.)
  PUT(length(vec2(w + 1.06, v + 1.35)) - .07, 3.)
  PUT(max(length(vec2(abs(u) - hb, w)) - .34, abs(v) - 2.5), 8.)
  PUT(max(abs(op - .17) - .13, max(abs(w) - .16, -2.2 - v)), 8.)
  float yc = FH * j + FH * .5 - Y0, aw = mod(i * DA - turn + 3.14159, 6.28318) - 3.14159;
  float tl = WAVE_T + abs(yc - 1.) / SPEED + .09 * abs(aw) / 3.14159;
  float shut = clamp((uT - tl) / .1, 0., 1.), bolt = clamp((uT - tl - .06) / .12, 0., 1.); shut *= shut;
  vec2 l = rot(-(1. - shut) * 1.42) * vec2(1.3 - abs(u), w - .12);
  PUT(max(max(abs(l.x - .66) - .66, abs(l.y) - .09), op - .02), 2.)
  if (bolt > 0.) { float k = clamp(floor((v + 1.35) / .95 + .5), 0., 2.); PUT(box(vec3(abs(u) - 1.5 + .76 * bolt, v + 1.35 - .95 * k, w), vec3(.76 * bolt, .12, .12), .03), 3.) }
  gShut = shut; gFlash = uT < tl ? 0. : exp(-(uT - tl) * 5.); gOp = op; gH = h; gQ = vec3(u, v, w);
  return d;
}

float map(vec3 p) {
  float d = shaft(p);
  // the needed door, three galleries high, cut out of the wall behind the keeper
  if (p.z > 8.) {
    float gop = arch(p.xy, 5.2, 6., -3.2);
    d = max(d, -max(gop, R - 3.4 - p.z));
    PUT(max(max(abs(gop - .7) - .7, abs(p.z - (R - 1.1)) - .65), -3.2 - p.y), 11.)
    PUT(max(abs(gop - .04) - .14, max(abs(p.z - (R - 1.8)) - .14, -3.2 - p.y)), 12.)
    PUT(max(gop, abs(p.z - (R + 1.2)) - .05), 9.)
    vec2 l = rot(-1.22) * vec2(5.2 - abs(p.x), p.z - (R - .8));
    PUT(max(max(abs(l.x - 2.3) - 2.3, abs(l.y) - .18), gop), 13.)
  } else d = min(d, R - 3.6 - p.z);
  // the one still platform, on a shaft that goes down out of sight
  PUT(cyl(p - vec3(0, -.3, 0), 3.2, .3) - .02, 6.)
  PUT(torus(p - vec3(0, -.06, 0), 3.22, .08), 3.)
  PUT(cyl(p - vec3(0, -.9, 0), 2.5, .3), 7.)
  PUT(cyl(p - vec3(0, -1.7, 0), 1.5, .5), 7.)
  PUT(cyl(p - vec3(0, -40, 0), .75, 38.), 7.)
  // the last door the things still come through; it slams
  { vec3 q = p - CLAWDOOR; float bb = box(q - vec3(0, .3, -.4), vec3(3., 3.6, 2.2), 0.);
    if (bb > .5) d = min(d, bb);
    else {
      float op = arch(q.xy, 1.7, .9, -1.9);
      PUT(max(max(abs(op - .42) - .42, abs(q.z) - .36), -1.9 - q.y), 11.)
      PUT(max(abs(op - .03) - .09, max(abs(q.z) - .45, -1.9 - q.y)), 12.)
      if (uB.w > .12) PUT(max(op, abs(q.z - .34) - .02), 10.)
      vec3 l = q - vec3(-1.7, 0, -.24); l.xz = rot(uB.w) * l.xz;
      float leaf = arch(vec2(l.x - 1.7, l.y), 1.7, .9, -1.9);
      PUT(max(leaf, abs(l.z) - .11), 14.)
      for (int k = 0; k < 4; k++) PUT(box(l - vec3(1.75 - .5 * (1. - uC.y), -1.4 + .82 * float(k), -.19), vec3(.7 + .95 * uC.y, .12, .1), .04), 12.)
      PUT(box(q - vec3(0, -2.35, 0), vec3(2.5, .42, .9), .06), 7.)
    } }
  return d;
}

vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  map(p);
  float m = gM, shut = gShut, flash = gFlash, op = gOp, h = gH; vec3 q = gQ;
  vec3 L = normalize(vec3(0, 4, R - 2.) - p);
  float lt = step(.3, dot(n, L)), fill = step(.35, n.y);
  bool wall = m < 9. && m != 6. && m != 7.;
  vec3 hi = vec3(.42, .30, .62), mid = vec3(.19, .12, .34), lo = vec3(.070, .042, .150);                           // 1 wall
  if (m == 2.) { hi = vec3(.44, .21, .33); mid = vec3(.22, .10, .21); lo = vec3(.10, .040, .12); }                  // door wood
  if (m == 3. || m == 12.) { hi = vec3(1.25, .90, .40); mid = vec3(.62, .40, .16); lo = vec3(.25, .14, .075); }     // brass
  if (m == 5.) { hi = vec3(.64, .48, .72); mid = vec3(.33, .22, .46); lo = vec3(.085, .052, .17); }                 // gallery
  if (m == 8. || m == 11.) { hi = vec3(.78, .64, .80); mid = vec3(.33, .24, .50); lo = vec3(.13, .085, .25); }      // stone
  if (m == 6.) { hi = vec3(.34, .25, .48); mid = vec3(.24, .17, .38); lo = vec3(.08, .05, .17); }                   // platform
  if (m == 7.) { hi = vec3(.36, .26, .50); mid = vec3(.14, .09, .24); lo = vec3(.040, .025, .085); }
  if (m == 13. || m == 14.) { hi = vec3(.62, .30, .34); mid = vec3(.24, .11, .22); lo = vec3(.11, .045, .13); }     // great doors
  vec3 c = lt > .5 ? hi : fill > .5 ? mid : lo;
  float emis = 0.;
  if (m == 9.) {
    vec2 sun = p.xy - vec2(0, -1.5); float d = length(sun);
    c = mix(vec3(2.0, 1.55, .85), vec3(.95, .42, .26), smoothstep(1.5, 11., d)); c = mix(c, vec3(.55, .24, .40), smoothstep(8., 15., d));
    c *= .74 + .34 * step(.52, noise(vec2(atan(sun.x, sun.y) * 17., uT * 1.6))); emis = 1.;
  } else if (m == 10.) {
    float f = fbm(p.xy * 1.5 + vec2(0, -uT * 1.4)); c = mix(vec3(.012, .004, .03), vec3(.30, .08, .60), smoothstep(.48, .74, f)); emis = 1.;
  } else if (wall) {
    bool dark = h < .2, gone = h > .93;
    if (m == 1. && op < .04 && q.z > .1) {
      float lamp = smoothstep(2.4, .2, length(vec2(q.x, (q.y + .6) * .8)));
      if (dark) {
        c = vec3(.028, .006, .06) + vec3(.09, .02, .18) * lamp;
        vec2 e = vec2(abs(q.x) - .3, q.y - .1 - 2. * h);
        if (q.z > 1. && length(e * vec2(1., 2.4) + vec2(0, e.x * .9)) < .25) c = vec3(2.6, 1.7, 3.2);
      } else {
        c = mix(vec3(.62, .17, .07), vec3(1.75, .98, .36), lamp) * (.2 + 1.05 * fract(h * 7.31)) * (q.z > 1. ? 1. : .7);
        if (q.z > 1. && (abs(q.x) < .06 || abs(q.y - .35) < .06)) c *= .35;
      }
      emis = 1.;
    } else {
      // the lamp light of an open door on the stone round it
      if (m != 3. && m != 2. && !dark && !gone) c += vec3(.62, .28, .07) * (1. - shut) * exp(-max(op, 0.) * 2.1);
      if (m == 2.) c = mix(c, vec3(.060, .040, .150) * (lt > .5 ? 1.8 : 1.), shut) * (1. - .4 * step(.9, fract(q.x * 2.3)));
      else if (m != 3.) c *= mix(vec3(1.), vec3(.24, .27, .46), shut);
      else c = mix(c, c * vec3(.15, .14, .30), shut) + vec3(2.0, 1.45, .6) * flash;
      if (m == 2.) c += vec3(.9, .5, .14) * flash * flash;
      c *= mix(vec3(.84, .9, 1.14), vec3(1.14, .96, .88), h);
    }
    // the wave of bolting, a band of gold going up the wall and down it
    if (uC.x > 0.) c += vec3(1.5, 1.0, .45) * exp(-abs(abs(p.y - 1.) - uC.x * SPEED) * .8) * (emis > 0. ? .4 : 1.) * smoothstep(.03, .3, uC.x);
    // galleries catch the needed door's light along their edges
    if (m == 5. && n.y < -.5) c = mix(c, vec3(.05, .02, .10), .6);
  }
  else if (m == 13. || m == 14.) {
    c *= 1. - .45 * step(.9, fract((p.x + p.z) * 1.5));
    if (abs(fract(p.y * .45) - .5) < .05) c = lt > .5 ? vec3(1.25, .9, .40) : vec3(.34, .2, .1);
  }
  else if (m == 6.) {
    float r = length(p.xz), an = atan(p.z, p.x);
    if (n.y > .7) {
      // the brass seal cut into the platform: rings, a star and keyholes, pulsing with each strike
      float ln = step(abs(r - 2.85), .05) + step(abs(r - 2.45), .025) + step(abs(r - 1.55), .04);
      for (int k = 0; k < 2; k++) { float g = cos(mod(an + float(k) * 1.047 + uT * .25, 2.094) - 1.047) * r; ln += step(abs(g - 1.22), .03) * step(r, 2.45); }
      ln += step(abs(r - 2.65), .08) * step(.66, fract(an * 3.8197 - uT * .4));
      float beat = 0.; float bt[5] = float[5](11.3, 11.56, 11.82, 12.08, ${HIT.toFixed(2)}); for (int i = 0; i < 5; i++) if (uT >= bt[i]) beat = max(beat, exp(-(uT - bt[i]) * 6.));
      if (uT >= SLAM_T) beat = max(beat, exp(-(uT - SLAM_T) * 5.));
      if (ln > 0.) { c = vec3(.92, .60, .23) * (1. + 1.1 * beat); emis = 1.; }
      else if (r < 3.2) c += vec3(.34, .17, .04) * exp(-abs(r - 2.) * 1.6) * (.5 + beat);
      c *= 1. - .65 * smoothstep(1.6, .3, length(p.xz * vec2(1., 1.5)));
    }
  }
  // a hard rim from the needed door, and hatching in the shadows, on what is near
  if (emis == 0. && t < 24. && dot(n, -rd) < .27 && dot(n, L) > .02 && abs(n.y) < .7) c = mix(c, vec3(1.45, .98, .45), .8);
  if (emis == 0.) {
    c *= .9 + .2 * noise3(p * vec3(1.4, 5., 1.4));
    if (lt < .5) c *= 1. - .25 * step(.6, fract((gl_FragCoord.x - gl_FragCoord.y) / 11.)) * smoothstep(24., 7., t);
  }
  return vec4(c, emis > .5 ? .25 : mix(1., .18, smoothstep(14., 46., t)));
}

vec4 air(vec3 rd, float t) {
  // below, the drop into black violet; above, the pale top of a shaft with no end
  vec3 haze = mix(vec3(.010, .003, .034), vec3(.10, .045, .23), smoothstep(-.8, .15, rd.y));
  haze = mix(haze, vec3(.36, .27, .66), smoothstep(.3, .95, rd.y));
  vec3 G = normalize(vec3(0, 3.5, R) - uEye);
  float s = max(dot(rd, G), 0.);
  haze += vec3(1.1, .66, .28) * pow(s, 40.) * .45 + vec3(.40, .18, .26) * pow(s, 7.) * .22;
  float f = 1. - exp(-max(t - 14., 0.) * (.021 + .032 * smoothstep(-.1, -.85, rd.y)));
  if (t >= 1e4) return vec4(haze + vec3(1.4, 1.25, 1.6) * smoothstep(.96, .995, rd.y), 1);
  // shafts of the needed door's morning
  vec3 side = normalize(cross(G, vec3(0, 1, 0))), up = cross(side, G);
  float ray = smoothstep(.52, .75, noise(vec2(atan(dot(rd, side), dot(rd, up)) * 9., uT * .6))) * pow(s, 11.) * .22 * smoothstep(6., 18., t);
  vec3 glow = vec3(1.0, .70, .40); float g = ray;
  // the ring of bolting light, climbing the shaft and falling down it
  if (uC.x > 0. && uC.x < 1.6) for (int k = 0; k < 2; k++) {
    float th = (1. + (k == 0 ? 1. : -1.) * uC.x * SPEED - uEye.y) / rd.y;
    if (th > 0. && th < t) {
      float rr = length(uEye.xz + rd.xz * th), e = (exp(-abs(rr - (R - 1.5)) * 2.) + .5 * exp(-abs(rr - (R - 3.4)) * 6.)) * smoothstep(1.6, .9, uC.x) * smoothstep(1.5, 6., abs(th * rd.y));
      if (e > g) { g = min(e, 1.); glow = vec3(2.4, 1.75, .85); }
    }
  }
  float a = 1. - (1. - f) * (1. - g);
  return vec4((haze * f * (1. - g) + glow * g) / max(a, 1e-3), a);
}
`;
