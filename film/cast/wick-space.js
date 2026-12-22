// The chain as real space, for film/space.js: 208 interlocked links wound into a tunnel, the same run wound round a heron thirty metres
// tall, a moon behind it, lanterns and cedars at every depth. World: metres, y up, the camera flies toward -z; w = -z is the distance flown.
export const TUN = { y: 4.2, R: 3, rise: 3.6 / 6.2832, S: 0.89, n: 208 };
TUN.arc = Math.hypot(TUN.R, TUN.rise);
TUN.turn = (TUN.n * TUN.S) / TUN.arc; // the whole angle
TUN.len = TUN.rise * TUN.turn; // the mouth, w
export const HZ = 57;
// the colossus: M metres from its feet to its crest, hung by the point ANCH of the way up, at BIRD
export const M = 30, ANCH = 7 / 13, MID = ANCH * M, BIRD = [0.2, MID, -HZ];
const BIG = M / 13;

// the wrap: [centre right of the feet, height, radius, lean], written for a 13 m bird. Five turns with bare bird between them: legs,
// belly, chest and two on the neck. It lives on the drawing's own plane (right, up, toward the lens), so it never slides off the bird.
export const RINGS = [[1.6, 2.2, 2.3, 0.1], [1.35, 4.85, 4.0, -0.13], [-0.35, 7.0, 3.05, 0.16], [-2.55, 8.85, 1.3, -0.22], [-1.0, 10.75, 1.15, 0.2]].map(([x, y, r, lean]) => [x * BIG, y * BIG, r * BIG, lean]);
// DIP: how far the near side of a turn rides above its far side, as a band does that is seen from below
const ZR = 0.5, WS = 1.3, DIP = 0.34;
const NT = RINGS.map((q) => Math.round((4.84 * q[2]) / WS));
const ST = NT.map((_, k) => NT.slice(0, k).reduce((a, b) => a + b, 0));
export const WRAPS = ST[ST.length - 1] + NT[NT.length - 1];
// the index of the link of turn k that stands at angle th (0: the bird's right, PI: its left, PI / 2: nearest the lens)
export const wrapAt = (k, th) => ST[k] + Math.floor(NT[k] * ((((th + Math.PI / 2) / 6.2832) % 1 + 1) % 1));

export const tunnelPoint = (i) => { const th = ((i + 0.5) * TUN.S) / TUN.arc; return [TUN.R * Math.cos(th), TUN.y + TUN.R * Math.sin(th), -TUN.rise * th]; };
// a link of the wrap on the bird's own plane: [right of the feet, above the feet, toward the lens]
export const wrapPoint = (i, loose = 0) => {
  let k = RINGS.length - 1;
  while (k > 0 && ST[k] > i) k--;
  const [x, y, r, lean] = RINGS[k], th = ((i - ST[k] + 0.5) / NT[k]) * 6.2832 - Math.PI / 2, R = r * (1 + loose), u = R * Math.cos(th), v = ZR * R * Math.sin(th);
  return [x + u * Math.cos(lean), y + u * Math.sin(lean) + DIP * v, v];
};

const f = (v) => v.toFixed(5);

// uA: x links of the tunnel locked, y tunnel on, z links of the wrap present, w light in the air 0..1
// uB: x links of the wrap drawn tight, y how loose the rest hang, z radius of the wave that lights the lanterns, w the crush 0..1
// uC: the run's end at the courier (w: on). uD: its end at the bird (w: sag). uK 1: the impact drawing, black on white
export const SPACE = /* glsl */ `
#define STEPS 170
const float TY = ${f(TUN.y)}, TR = ${f(TUN.R)}, TC = ${f(TUN.rise)}, TARC = ${f(TUN.arc)}, TS = ${f(TUN.S)}, TN = ${f(TUN.n)}, TTH = ${f(TUN.turn)};
const float MID = ${f(MID)}, HZ = ${f(HZ)}, ZR = ${f(ZR)}, DIP = ${f(DIP)}, BIG = ${f(BIG)}, CELL = 5.5;
const vec3 BIRD = vec3(${BIRD.map(f).join(",")});
const vec4 RING[${RINGS.length}] = vec4[${RINGS.length}](${RINGS.map((q) => `vec4(${q.map(f).join(",")})`).join(",")});
const float NT[${RINGS.length}] = float[${RINGS.length}](${NT.map(f).join(",")});
const float ST[${RINGS.length}] = float[${RINGS.length}](${ST.map(f).join(",")});
const vec3 KEY = normalize(vec3(-.55, .68, .48));
float gI, gAge; vec3 gQ;   // the link nearest the last point asked: its number, links since it locked, its own coordinates

float ring_(vec3 q, float le, float r1, float r2) { vec3 o = vec3(max(abs(q.x) - le, 0.), q.y, q.z); return length(vec2(length(o.xy) - r1, o.z)) - r2; }

vec3 tunAt(float i) { float th = (i + .5) * TS / TARC; return vec3(TR * cos(th), TY + TR * sin(th), -TC * th); }
float tunnel(vec3 p) {
  if (uA.y < .5) return 1e5;
  vec2 q = vec2(p.x, p.y - TY);
  float w = -p.z, bound = max(abs(length(q) - TR) - 1.4, max(-w - 1.6, w - TC * TTH - 1.6));
  if (bound > .35) return bound;
  float ph = atan(q.y, q.x), th = ph + 6.28318 * floor((w / TC - ph) / 6.28318 + .5);
  if (th < 0.) th += 6.28318;
  if (th > TTH) th -= 6.28318;
  float i0 = floor(th * TARC / TS), best = 1e5;
  for (int k = -1; k <= 1; k++) {
    float i = clamp(i0 + float(k), 0., TN - 1.), a = (i + .5) * TS / TARC, c = cos(a), s = sin(a);
    float open = clamp((i - uA.x + 1.) / 6., 0., 1.), h = hash(vec2(i, 3.)), h2 = hash(vec2(i, 9.));
    float r = TR + open * (.05 + .55 * h) * (1. + .12 * sin(uT * 7. + i));
    vec3 d = p - vec3(r * c, TY + r * s, -TC * a), T = vec3(-TR * s, TR * c, -TC) / TARC, N = vec3(c, s, 0.), B = cross(T, N);
    vec3 l = vec3(dot(d, T), dot(d, N), dot(d, B));
    l.yz = rot((mod(i, 2.) < .5 ? .785 : -.785) + open * (h2 - .5) * 2.2) * l.yz;
    l.xy = rot(open * (h - .5) * .8) * l.xy;
    float v = ring_(l, .27, .27, .105);
    if (open > 0.) v = max(v, -max(abs(l.x - .54) - .22, abs(l.y) - .2 * open));
    if (v < best) { best = v; gI = i; gAge = uA.x - i; gQ = l; }
  }
  return best;
}

vec3 birdOf(vec3 p) { vec3 d = p - BIRD; return vec3(dot(d, uRight), dot(d, uUp) + MID, -dot(d, uFwd)); }
vec3 worldOf(vec3 q) { return BIRD + uRight * q.x + uUp * (q.y - MID) - uFwd * q.z; }
vec3 ringAt(int k, float th, float i) { // a link's middle in its turn's own axes
  float R = RING[k].z * (1. + uB.y * clamp((i - uB.x + 1.) / 8., 0., 1.) - .12 * uB.w);
  return vec3(R * cos(th), 0., ZR * R * sin(th));
}
vec3 wrapLink(float i) { // a link's middle in the world
  int k = 0; for (int n = 1; n < ${RINGS.length}; n++) if (i >= ST[n]) k = n;
  vec3 l = ringAt(k, (i - ST[k] + .5) / NT[k] * 6.28318 - 1.5708, i);
  return worldOf(vec3(RING[k].x + l.x * cos(RING[k].w), RING[k].y + l.x * sin(RING[k].w) + DIP * l.z, l.z));
}
float wrap(vec3 p) {
  if (uA.z < .5) return 1e5;
  vec3 q = birdOf(p);
  float bound = max(max(abs(q.z) - 5. * BIG, abs(q.x) - 10. * BIG), max(.2 - q.y, q.y - 13.5 * BIG));
  if (bound > .35) return bound;
  float best = 1e5;
  for (int k = 0; k < ${RINGS.length}; k++) {
    if (ST[k] >= uA.z) break;
    vec4 R = RING[k];
    vec3 d = q - vec3(R.x, R.y, 0);
    d.y -= DIP * d.z;
    d.xy = rot(-R.w) * d.xy;
    float wide = R.z * (1. + uB.y) + 1.2;
    float away = max(abs(d.y) - .75, length(vec2(d.x, d.z / ZR)) * ZR - wide) * .8;
    if (away > .3) { best = min(best, away); continue; }
    float fr = fract((atan(d.z / ZR, d.x) + 1.5708) / 6.28318), j0 = floor(fr * NT[k]);
    for (int n = -1; n <= 1; n++) {
      float j = mod(j0 + float(n), NT[k]), i = ST[k] + j;
      if (i >= uA.z) continue;
      float th = (j + .5) / NT[k] * 6.28318 - 1.5708, c = cos(th), s = sin(th), h = hash(vec2(i, 5.));
      float open = clamp((i - uB.x + 1.) / 8., 0., 1.);
      vec3 T = normalize(vec3(-s, 0., ZR * c)), N = normalize(vec3(c * ZR, 0., s)), B = cross(T, N), e = d - ringAt(k, th, i);
      vec3 l = vec3(dot(e, T), dot(e, N), dot(e, B));
      l.yz = rot((mod(j, 2.) < .5 ? .785 : -.785) + open * (h - .5) * 1.1) * l.yz;
      float v = ring_(l, .42, .40, .17) * .9;
      if (v < best) { best = v; gI = i; gAge = uB.x - i; gQ = l; }
    }
  }
  return best;
}

float run(vec3 p) { // the straight end of the same chain, from the courier's flipper to the bird
  if (uC.w < .5) return 1e5;
  vec3 e = uD.xyz - uC.xyz; float L = length(e); vec3 T = e / L;
  float n = max(1., floor(L / .5)), s = clamp(dot(p - uC.xyz, T), 0., L), i0 = floor(s / L * n), best = 1e5;
  vec3 N0 = normalize(cross(T, vec3(0, 1, 0))), B0 = cross(T, N0);
  for (int k = -1; k <= 1; k++) {
    float i = clamp(i0 + float(k), 0., n - 1.), u = (i + .5) / n;
    vec3 C = mix(uC.xyz, uD.xyz, u) - vec3(0, uD.w * 4. * u * (1. - u), 0), d = p - C;
    vec3 l = vec3(dot(d, T), dot(d, N0), dot(d, B0));
    l.yz = rot(mod(i, 2.) < .5 ? .785 : -.785) * l.yz;
    float v = ring_(l, .17, .18, .075);
    if (v < best) { best = v; gI = i; gAge = 99.; gQ = l; }
  }
  return best;
}

vec3 lampPos(vec2 id) { // the lantern of a cell; y < 0: none
  float h = hash(id + 11.), h2 = hash(id + 47.);
  vec2 c = (id + .5) * CELL + (vec2(h, h2) - .5) * 1.9;
  float y = 1.4 + 13. * pow(hash(id + 83.), 1.3);
  if (abs(c.x) < 7.5 && c.y < TC * TTH + 3.) return vec3(0, -1, 0);      // the tunnel's own air
  if (abs(c.x) < 24. && c.y > TC * TTH - 2. && c.y < HZ + 6.) return vec3(0, -1, 0); // the bird's
  if (hash(id + 5.) < .12) return vec3(0, -1, 0);
  return vec3(c.x, y + .12 * sin(uT * 2.2 + h * 40.), -c.y);
}
const vec3 NEAR[9] = vec3[9](vec3(-17., 5.6, -52.), vec3(16., 2.4, -50.), vec3(22., 12.6, -54.), vec3(-21., 17., -58.), vec3(26., 24., -61.), vec3(-14., 1.6, -61.), vec3(9., 1.4, -64.), vec3(-25., 29., -66.), vec3(19., 33., -70.));
float lantern_(vec3 q) {
  float r = length(q.xz);
  float body = max(r - .5 + .26 * q.y * q.y, abs(q.y) - .62) * .8;
  float caps = max(r - .3, abs(abs(q.y) - .66) - .07);
  float cord = max(r - .022, max(.66 - q.y, q.y - 3.2));
  float tassel = max(r - .06 - .1 * max(0., -q.y - .8), max(q.y + .7, -q.y - 1.15));
  return min(min(body, caps), min(cord, tassel));
}
float lampLit(vec2 id, vec3 c) { return max(step(hash(id + 29.), .34), smoothstep(0., 2.5, uB.z - length(c - vec3(0, 6, -HZ)))); }
float lamps_(vec3 p) {
  vec2 pw = vec2(p.x, -p.z), id = floor(pw / CELL), fr = pw - (id + .5) * CELL;
  float d = min(CELL * .5 - abs(fr.x), CELL * .5 - abs(fr.y)) + .9;
  vec3 c = lampPos(id);
  if (c.y >= 0.) d = min(d, lantern_(p - c));
  d = max(d, max(p.y - 16., -p.z - 95.)); // nothing stands higher or farther: a ray that gets there goes on to the sky
  if (-p.z > 46. && -p.z < 73.) for (int i = 0; i < 9; i++) d = min(d, lantern_(p - NEAR[i]));
  return d;
}

float trunks(vec3 p) {
  vec2 pw = vec2(p.x, -p.z), id = floor(pw / 13.), fr = pw - (id + .5) * 13.;
  float border = min(6.5 - abs(fr.x), 6.5 - abs(fr.y)) + 1.2, out_ = step(.001, uB.z), clear_ = mix(16., 30., out_);
  vec2 c = (id + .5) * 13. + (vec2(hash(id + 61.), hash(id + 67.)) - .5) * 4.;
  float past = max(p.y - 16., pw.y - 95.); // as for the lanterns: the wood has a far edge and a top
  if (abs(c.x) < clear_) return max(max(border, clear_ - abs(p.x) - 6.), past);
  float a = atan(pw.y - c.y, pw.x - c.x), r = .7 + .7 * hash(id + 71.) + .09 * sin(a * 13. + noise(vec2(a * 4., p.y * .5)) * 5.) + .9 * exp(-p.y * .9);
  float top = mix(400., 9. + 6. * hash(id + 3.), out_); // under the bird they are young cedars: it stands far over the wood
  r = mix(r, max(0., (top - p.y) * .26) * (.75 + .25 * fract(p.y * .45)), out_);
  return max(min(max((length(pw - c) - r) * .7, p.y - top), border), past);
}

float map(vec3 p) {
  float d = min(min(tunnel(p), wrap(p)), run(p));
  if (uK > .5) return d; // the impact drawing is the chain alone
  d = min(d, p.y > .8 ? p.y - .22 : p.y - .22 * noise(p.xz * .65));
  d = min(d, lamps_(p)); d = min(d, trunks(p));
  return d;
}

vec3 frontLight() { return uA.y > .5 && uA.z < .5 ? tunAt(clamp(uA.x, 0., TN - 1.)) * vec3(.82, 1., 1.) + vec3(0, TY * .18, 0) : wrapLink(clamp(uB.x, 0., ${f(WRAPS - 1)})); }

float keyLit(vec3 p, vec3 n) { // the hard terminator, and the shadow the chain alone throws
  if (dot(n, KEY) < .12) return 0.;
  float t = .08;
  for (int i = 0; i < 14; i++) { vec3 q = p + n * .03 + KEY * t; float d = min(tunnel(q), wrap(q)); if (d < .004) return 0.; t += max(d, .06); if (t > 7.) break; }
  return 1.;
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  if (uK > .5) return vec4(.012, .02, .012, 1.);
  float ink = smoothstep(90., 25., t) * .9 + .1;
  float d = p.y - .22 * noise(p.xz * .65); int m = 0;
  float I = 0., age = 0.; vec3 Q = vec3(0);
  float v = tunnel(p); if (v < d) { d = v; m = 1; I = gI; age = gAge; Q = gQ; }
  v = wrap(p); if (v < d) { d = v; m = 2; I = gI; age = gAge; Q = gQ; }
  v = run(p); if (v < d) { d = v; m = 3; I = gI; age = gAge; Q = gQ; }
  v = lamps_(p); if (v < d) { d = v; m = 4; }
  v = trunks(p); if (v < d) { d = v; m = 5; }
  float key = keyLit(p, n), fres = 1. - max(dot(n, -rd), 0.);
  vec3 F = frontLight(), toF = F - p; float df = length(toF);
  float nearF = smoothstep(8., 1.5, df), facing = step(.15, dot(n, toF / max(df, .01)));
  vec3 c;
  if (m >= 1 && m <= 3) {
    float open = m == 1 ? clamp((1. - age) / 6., 0., 1.) : 0.;
    float brush = step(.5, noise3(vec3(Q.x * 3.2 + I, Q.y * 17., Q.z * 17.)));
    vec3 hi = mix(vec3(.56, .86, .09), vec3(.05, .15, .09), open), lo = mix(vec3(.13, .27, .025), vec3(.008, .03, .03), open);
    float cool = m == 1 ? smoothstep(9., 42., age) : 0.;
    hi = mix(hi, vec3(.06, .33, .22), cool); lo = mix(lo, vec3(.008, .055, .058), cool);
    c = mix(lo, hi, key);
    c *= .86 + .24 * brush;
    c = mix(c, mix(vec3(1.25, 1.7, .5), vec3(.14, .3, .07), open), step(.9, dot(reflect(rd, n), KEY)) * key * (1. - .8 * cool));
    c = mix(c, mix(mix(vec3(.98, 1.45, .3), vec3(.24, .5, .08), open), vec3(.12, .55, .42), cool), smoothstep(.6, .66, fres) * step(dot(n, vec3(.3, .2, -.9)), .9) * step(-.15, dot(n, vec3(.6, -.2, -.5))));
    c += vec3(.55, .8, .2) * nearF * facing * (.35 + .65 * open);
    float hot = age > -1. && open < .9 ? exp(-max(age, 0.) / (m == 1 ? 5. : 6.)) * step(-.5, age) : 0.;
    c = mix(c, vec3(2.2, 2.6, 1.3), clamp(hot * 1.4, 0., 1.));
    ink = max(ink, .75);
  } else if (m == 4) {
    vec2 pw = vec2(p.x, -p.z), id = floor(pw / CELL); vec3 C = lampPos(id);
    float on = lampLit(id, C);
    for (int i = 0; i < 9; i++) if (length((p - NEAR[i]).xz) < .8) { C = NEAR[i]; on = smoothstep(0., 6., uB.z); }
    vec3 q = p - C;
    bool paper = abs(q.y) < .61 && length(q.xz) > .12;
    if (paper) {
      float ribs = smoothstep(.028, .012, abs(fract(q.y / .2 + .5) - .5) * .2);
      vec3 warm = mix(vec3(.34, .62, .045), vec3(.9, 1.12, .2), smoothstep(-.34, -.22, q.y + .06 * noise(q.xz * 9.)));
      warm = mix(warm, vec3(1.9, 2.3, 1.05), step(.8, dot(n, -rd)) * step(abs(q.y - .05), .33));
      warm = mix(warm, vec3(.3, .5, .03), ribs);
      vec3 cold = mix(vec3(.003, .01, .006), vec3(.012, .04, .018), key) ;
      cold = mix(cold, vec3(.2, .42, .06), smoothstep(.55, .62, fres));
      c = mix(cold, warm * (1. + .5 * smoothstep(12., 40., t)), on);
      // the mark: a wick under a flame
      vec3 fw = normalize(vec3(uEye.x - C.x, 0., uEye.z - C.z)); vec2 mk = vec2(dot(q, vec3(fw.z, 0., -fw.x)), q.y);
      float flame = max(abs(mk.x) * 2.3 + mk.y - .2, -.13 - mk.y + abs(mk.x) * .7);
      if (dot(q.xz, fw.xz) > 0. && (flame < 0. || (abs(mk.x) < .016 && mk.y < -.14 && mk.y > -.32))) c = mix(vec3(.05, .12, .02), vec3(.015, .03, .008), on);
    } else c = q.y > .75 ? vec3(.004, .012, .006) : mix(vec3(.004, .012, .008), vec3(.24, .42, .05), smoothstep(.5, .56, fres) * (.3 + .7 * on));
    ink *= .9;
  } else if (m == 5) {
    float bark = step(.54, noise(vec2(atan(n.z, n.x) * 9., p.y * .55)));
    c = mix(vec3(.002, .011, .009), vec3(.012, .05, .024), bark);
    c = mix(c, vec3(.1, .22, .03), smoothstep(.55, .6, fres + .15 * bark) * step(0., dot(n, normalize(vec3(0, 6, -HZ) - p))));
    ink *= .5;
  } else {
    float nz = fbm(p.xz * vec2(1.3, .5)), r = length(p.xz - vec2(.5, -HZ));
    c = mix(vec3(.003, .014, .01), vec3(.01, .042, .022), step(.52, nz));
    float pool = smoothstep(34., 6., r + 7. * (nz - .5));
    c = mix(c, vec3(.035, .11, .03), step(.45, pool) * (.4 + .6 * key) * uA.w);
    c = mix(c, vec3(.09, .21, .035), step(.8, pool) * key * uA.w);
    // long reflections lying on the wet ground
    c += vec3(.06, .15, .02) * step(.66, noise(vec2(p.x * 2.6, p.z * .22))) * step(.55, noise(vec2(p.x * .4, p.z * 3.))) * uA.w;
    c += vec3(.14, .3, .04) * nearF;
    ink = 0.;
  }
  return vec4(c, ink);
}

float firs_(vec2 p, float cell, float top, float seed) {
  float m = 0.;
  for (int k = -1; k <= 1; k++) {
    float i = floor(p.x / cell) + float(k), h = hash(vec2(i, seed));
    float x = p.x - (i + .2 + .6 * h) * cell, down = p.y - top - 80. * hash(vec2(i, seed + 1.));
    float tier = fract(max(down, 0.) / (20. + 9. * h) + h), wide = min(max(down, 0.) * (.17 + .1 * h) * (.55 + .75 * tier), cell * .6);
    m = max(m, smoothstep(1.5, -1.5, abs(x) - wide + 5. * (noise(vec2(p.y * .11, i + p.x * .02)) - .5)) * step(0., down));
  }
  return m;
}
// the moon: while the lens is in the chain it fills the far mouth round a small bird; outside it is the size of the colossus's chest
vec3 moon(vec3 col, vec3 rd) {
  bool in_ = uB.z <= 0.;
  vec3 C = (in_ ? vec3(.2, 6.0, -HZ - 8.) : worldOf(vec3(-1.7 * BIG, 9.9 * BIG, -9.))) - uEye;
  float cz = dot(C, uFwd), rz = dot(rd, uFwd);
  if (cz < 1. || rz < .2) return col;
  vec2 ab = vec2(dot(rd, uRight), dot(rd, uUp)) / rz - vec2(dot(C, uRight), dot(C, uUp)) / cz; // on the sheet, so that it stays round
  float R = (in_ ? 13.5 : 7.2 * BIG) / cz, r = length(ab) / R, ph = atan(ab.y, ab.x);
  vec2 q = ab / R;
  float out_ = max(r - 1., 0.);
  col += (vec3(.05, .19, .14) * exp(-out_ * 1.7) + vec3(.10, .20, .08) * exp(-out_ * 11.)) * uA.w * step(1., r);
  col += vec3(.035, .11, .08) * step(.6, noise(vec2(ph * 11. + uT * .5, uT * .2))) * smoothstep(2.9, 1.1, r) * step(1.08, r) * uA.w;
  if (r < 1.01) {
    vec3 m = mix(vec3(.70, .93, .66), vec3(.46, .76, .52), smoothstep(.50, .55, fbm(q * 2.3 + 7.)));
    m = mix(m, vec3(.34, .66, .48), smoothstep(.60, .64, fbm(q * 4.1 + 2.)) * .7);
    m = mix(m, vec3(.95, 1.10, .86), smoothstep(.95, .975, r));
    // two torn bands of cloud lie across its lower half
    float band = smoothstep(.56, .60, fbm(vec2(q.x * 1.6 + uT * .09, q.y * 7.5))) * smoothstep(.0, -.3, q.y);
    m = mix(m, vec3(.05, .20, .15), band);
    col = mix(col, m * mix(.3, in_ ? 1.12 : 1., uA.w), smoothstep(1.006, .994, r));
  }
  return col;
}
vec3 sky(vec3 rd) {
  vec2 s = vec2(atan(rd.x, -rd.z) * 620., 360. - rd.y / max(length(rd.xz), .05) * 620.);
  float n = fbm9(s * vec2(.0056, .008) + fbm(s * .004 + uT * .04));
  float haze = smoothstep(420., 120., 620. - s.y + 90. * (n - .5) - 260.) * uA.w;
  vec3 col = mix(vec3(.001, .006, .012), vec3(.004, .022, .034), smoothstep(.35, .75, n));
  col = mix(col, vec3(.008, .050, .056), smoothstep(.56, .6, n + .25 * haze));
  col = mix(col, vec3(.020, .095, .072), smoothstep(.55, .62, haze * (.6 + .6 * n)));
  vec3 air_ = col;
  col += vec3(.45, .7, .5) * step(.9972, hash(floor(s * .45))) * step(s.y, 250.) * (.4 + .6 * sin(uT * 5. + s.x));
  if (uB.z > 0.) col = moon(col, rd);
  for (int L = 0; L < 2; L++) {
    float fl = float(L), m = firs_(s + vec2(fl * 311., 0.), L == 0 ? 62. : 104., L == 0 ? 232. : 286., 3. + fl * 7.);
    vec3 tree = air_ * (L == 0 ? .42 : .18) + vec3(.001, .006, .007);
    tree = mix(tree, air_ * .9 + vec3(.004, .016, .016), smoothstep(345. + 30. * fl, 420. + 20. * fl, s.y + 60. * (n - .5)));
    col = mix(col, tree, m);
  }
  if (uB.z <= 0.) col = moon(col, rd); // down the tunnel it stands clear of the wood
  return col;
}

vec3 glows(vec3 rd, float tmax) {
  vec2 o = vec2(uEye.x, -uEye.z) / CELL, dir = vec2(rd.x, -rd.z), id = floor(o), st = sign(dir + 1e-6), inv = CELL / max(abs(dir), vec2(1e-4));
  vec2 next = (st * (id + .5 - o) + .5) * inv;
  vec3 g = vec3(0);
  for (int i = 0; i < 30; i++) {
    vec3 c = lampPos(id);
    if (c.y > 0.) {
      float tc = clamp(dot(c - uEye, rd), 0., tmax); vec3 d = uEye + rd * tc - c; float d2 = dot(d, d), on = lampLit(id, c);
      g += vec3(.2, .4, .03) * on * (exp(-d2 * 1.7) + .5 * step(d2, 1.1) * .4 + .12 * exp(-d2 * .22)) * exp(-tc * .011) * (uB.z > 0. ? .7 : 1.);
    }
    if (next.x < next.y) { if (next.x > tmax) break; next.x += inv.x; id.x += st.x; }
    else { if (next.y > tmax) break; next.y += inv.y; id.y += st.y; }
  }
  for (int i = 0; i < 9; i++) { float tc = clamp(dot(NEAR[i] - uEye, rd), 0., tmax); vec3 d = uEye + rd * tc - NEAR[i]; float d2 = dot(d, d); g += vec3(.2, .4, .03) * smoothstep(0., 6., uB.z) * (exp(-d2 * 1.6) + .12 * exp(-d2 * .25)); }
  return g;
}

vec4 air(vec3 rd, float t) {
  if (uK > .5) return vec4(.93, .96, .86, t >= 1e4 ? 1. : 0.);
  vec3 g = glows(rd, min(t, 140.));
  // the light at the lock in the tunnel: it spills into the air round it
  if (uA.y > .5 && uA.z < .5 && uA.x < TN) {
    vec3 F = frontLight(); float tc = clamp(dot(F - uEye, rd), 0., t); vec3 d = uEye + rd * tc - F; float d2 = dot(d, d);
    g += vec3(.4, .66, .12) * (.4 * exp(-d2 * 1.5) + .1 * exp(-d2 * .1)) * step(.5, uA.x);
  }
  if (t >= 1e4) return vec4(sky(rd) + g, 1.);
  float fog = max(1. - exp(-max(t - 8., 0.) * .0105), .02);
  // ground mist, thick round the bird's feet
  vec3 p = uEye + rd * t;
  float mist = smoothstep(3.6, 0., p.y) * smoothstep(12., 34., t) * (.4 + .6 * step(.5, fbm(p.xz * .22 + vec2(uT * .25, 0.))));
  vec3 low = normalize(vec3(rd.x, abs(rd.y) * .3 + .02, rd.z));
  vec3 fc = mix(sky(low), vec3(.02, .11, .07) * uA.w, mist);
  float a = max(fog * .8, mist * .8);
  return vec4(fc + g / a, a);
}
`;
