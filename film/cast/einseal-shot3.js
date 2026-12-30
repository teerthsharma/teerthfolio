// Shot 3, hand: a board with no edges. One stroke makes a grid; one tap, and it sinks under a chalk sun, tilts away and is space.
import { flipper, TIP } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { curve, mix, mixc } from "../painter.js";

const TAP = 0.98, FOC = 900, LOW = 0.32, R = [175, 290, 430], SIZE = [27, 38, 52], W = [2.3, -1.5, 1.05], DIP = 17000, PH = [0.6, 3.5, 5.15];
const n = (v) => v.toFixed(3);

// the sheet: a height field under a camera. uA: elevation, azimuth, distance, depth of the well. uB: grid reveal, gold, age of the tap, paths drawn
const SHEET = `
float H(vec2 q) {
  float r = length(q), h = -uA.w / (1. + r * r / ${DIP}.);
  if (uB.z > 0.) { float d = r - 950. * uB.z; h += 30. * exp(-uB.z * 2.4) * sin(d * .075) * exp(-d * d / 5000.); }
  return h;
}
vec3 space(vec3 d) {
  vec2 a = vec2(atan(d.x, d.z), d.y);
  vec3 c = vec3(.017, .013, .040) + vec3(.11, .05, .26) * smoothstep(.40, .82, fbm9(a * vec2(2.2, 4.5) + fbm(a * 6.) + vec2(uT * .03, 0.)));
  c += vec3(.20, .09, .05) * smoothstep(.5, .9, fbm(a * vec2(3., 7.) + 9.)) * smoothstep(.5, -.1, d.y);
  vec2 s = a * vec2(190., 230.), g = floor(s); float h = hash(g);
  c += vec3(.9, .9, 1.) * step(.972, h) * smoothstep(.55, .08, length(fract(s) - .5 - .3 * (vec2(hash(g + 3.), hash(g + 5.)) - .5))) * (.7 + .4 * sin(uT * 7. + h * 90.));
  return c;
}
vec3 turnY(vec3 v) { float c = cos(uA.y), s = sin(uA.y); return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }
void main() {
  vec2 p = sheet();
  float el = uA.x, m = clamp((1.5708 - el) / (1.5708 - ${n(LOW)}), 0., 1.), cy = mix(340., 384., m);
  vec3 up = vec3(0., cos(el), sin(el)), fw = vec3(0., -sin(el), cos(el));
  vec3 ro = turnY(-fw * uA.z) + vec3(0., -uA.w * .4, 0.);
  vec3 rd = normalize(turnY(vec3((p.x - 640.) / ${n(FOC)}, 0., 0.) + up * (cy - p.y) / ${n(FOC)} + fw));
  vec3 sky = space(rd), col = sky;
  float hit = 0., s = 0.;
  if (rd.y < -.002) {
    s = max(0., (ro.y - 34.) / -rd.y);
    float back = s;
    for (int i = 0; i < 110; i++) {
      vec3 q = ro + rd * s; float f = q.y - H(q.xz);
      if (f < 0.) { hit = 1.; break; }
      back = s; s += max(f * .55, 2.5 + s * .003);
    }
    for (int i = 0; i < 7; i++) { float mid = (back + s) * .5; vec3 q = ro + rd * mid; if (q.y - H(q.xz) < 0.) s = mid; else back = mid; }
  }
  if (hit < .5) s = 9000.;
  vec3 q = ro + rd * s;
  vec2 x = q.xz;
  float r = length(x);
  vec3 nor = normalize(vec3(H(x - vec2(3., 0.)) - H(x + vec2(3., 0.)), 6., H(x - vec2(0., 3.)) - H(x + vec2(0., 3.))));
  vec3 board = mix(vec3(.040, .050, .060), vec3(.095, .108, .130), fbm(x * .0045));
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    vec2 e = x - vec2(-480. + 470. * f, -60. + 190. * sin(f * 2.3));
    float swipe = exp(-pow((length(e * vec2(1., 1.5)) - 170. - 30. * f) / 55., 2.)) * smoothstep(-.2, .5, sin(atan(e.y, e.x) * 1. + f * 2.));
    board += vec3(.075, .082, .098) * swipe * smoothstep(.2, .8, fbm(vec2(atan(e.y, e.x) * 3., length(e) * .11)));
  }
  board += vec3(.055, .055, .072) * smoothstep(.50, .80, fbm(vec2(dot(x, vec2(.97, .24)) * .004, dot(x, vec2(-.24, .97)) * .021 + 4.)));
  board += vec3(.10) * exp(-pow((length(x - vec2(430., -170.)) - 110.) / 10., 2.)) * smoothstep(.35, .7, fbm(x * .03));
  board += vec3(.09) * exp(-pow((length((x - vec2(-440., -190.)) * vec2(1., 2.3)) - 120.) / 11., 2.)) * smoothstep(.4, .7, fbm(x * .025 + 7.));
  board *= (2.0 - 1.45 * smoothstep(60., 1000., length(p - vec2(330., 130.)))) * (.88 + .26 * fbm(x * vec2(.5, .45)));
  board += vec3(.5, .5, .62) * step(.985, hash(floor(x * .7))) * fbm(x * .02) * .45;
  board *= .22 + .78 * smoothstep(.05, .5, uT); // opens on near-black slate
  vec3 deep = vec3(.022, .014, .056) + space(reflect(rd, nor)) * .35 + vec3(.14, .07, .40) * pow(1. - nor.y, .7);
  vec3 surf = mix(board, deep, m);
  // the eclipse he stood in front of still lights the slate from the upper left, violet answers from below
  surf += (1. - m) * (vec3(.40, .21, .025) * exp(-length(p - vec2(60., 40.)) / 420.) + vec3(.085, .04, .22) * smoothstep(900., 150., length(p - vec2(1180., 720.))));
  vec3 L = vec3(0., -uA.w + 190., 0.) - q;
  float lit = max(dot(nor, normalize(L)), 0.) * step(.001, uB.z) * smoothstep(0., .5, uB.z) / (1. + dot(L, L) / 30000.);
  surf += vec3(1., .50, .13) * lit * .55;
  surf *= 1. - .45 * m * smoothstep(20., uA.w * .9, -q.y) * (1. - clamp(lit * 1.6, 0., 1.));
  vec2 g = (x + 3.5 * (vec2(noise(x * .028), noise(x * .028 + 9.)) - .5)) / 64.;
  vec2 w = fwidth(g) + 1e-5, a = abs(fract(g + .5) - .5) / w;
  vec2 ln = (1. - smoothstep(.45, 1.55, a)) * (1. - smoothstep(.16, .40, w));
  float line = max(ln.x, ln.y), chalk = .5 + .75 * noise(x * .33);
  vec2 from = x - vec2(-425., 78.); // the chalk's first touch: the lines through it run out ahead of the rest
  float far = length(from) * (.35 + .65 * smoothstep(0., 240., min(abs(from.x), abs(from.y)))), shown = smoothstep(uB.x, uB.x - 40., far), front = exp(-pow((far - uB.x + 30.) / 34., 2.)) * step(uB.x, 1700.);
  vec3 lc = mix(mix(vec3(.74, .72, .84), vec3(.58, .53, .86), m), vec3(1.15, .80, .30), clamp(lit * 1.8, 0., 1.));
  surf = mix(surf, lc, clamp(line * chalk * shown * (.72 + .2 * m), 0., 1.));
  surf += vec3(.85, .80, 1.) * front * (line * 1.3 + .05);
  float wr = fwidth(r) + 1e-4, turn = atan(x.y, x.x) / 6.2832;
  for (int i = 0; i < 3; i++) {
    float Ri = i == 0 ? ${n(R[0])} : i == 1 ? ${n(R[1])} : ${n(R[2])};
    float rp = i == 0 ? ${n(SIZE[0])} : i == 1 ? ${n(SIZE[1])} : ${n(SIZE[2])};
    float wi = i == 0 ? ${n(W[0])} : i == 1 ? ${n(W[1])} : ${n(W[2])};
    float ph = i == 0 ? ${n(PH[0])} : i == 1 ? ${n(PH[1])} : ${n(PH[2])};
    float at = wi * uT + ph, dr = abs(r - Ri), lag = fract((at / 6.2832 - turn) * sign(wi));
    float on = step(fract(turn - float(i) * .31), uB.w);
    float core = 1. - smoothstep(2.2, 2.2 + wr * 1.4, dr);
    float wake = exp(-lag * 7.);
    vec3 pc = mix(vec3(.93, .91, 1.), vec3(1.45, .98, .36), uB.y);
    surf = mix(surf, pc * (.62 + .48 * chalk), core * on);
    surf += vec3(1., .62, .18) * on * uB.y * (exp(-dr / 13.) * .34 + exp(-dr / 6.) * wake * 1.1);
    vec2 pp = Ri * vec2(cos(at), sin(at)) * (1. + rp * 1.5 / Ri);
    vec2 d = x - pp; vec2 o1 = normalize(pp);
    float sh = smoothstep(1.35, .55, length(vec2(dot(d, o1) / 2.2, dot(d, vec2(-o1.y, o1.x))) / rp));
    surf *= 1. - .72 * sh * step(.5, uB.w);
  }
  if (uB.z > 0.) surf += vec3(1., .80, .40) * exp(-pow((r - 950. * uB.z) / (8. + 16. * uB.z), 2.)) * exp(-uB.z * 3.6) * 1.9;
  float fog = smoothstep(1900., 500., r) * exp(-max(s - uA.z, 0.) / 1500.);
  col = mix(sky, surf, hit * mix(1., fog, m));
  col += vec3(.30, .12, .05) * m * exp(-pow((rd.y + .06) / .09, 2.)) * (.4 + .6 * fbm(rd.xz * 7.)) * .55;
  if (uK > 0.) {
    float n1 = fbm(p * vec2(.004, .009) + vec2(-uT * 2.2, uT)), n2 = fbm(p * .012 + n1 * 3. + vec2(uT * 1.5, 0.));
    float st = uK * smoothstep(.45, .85, n2 * .6 + (p.x - 640.) / 1100. - p.y / 520. + .66);
    col = mix(col, vec3(.010, .003, .028), st) + vec3(.62, .46, 1.) * st * (1.1 - st) * smoothstep(.45, .72, fbm(p * vec2(.006, .05) + n2)) * 2.2;
  }
  o = vec4(col, 1);
}`;

function lens(t) {
  const m = smooth(TAP + 0.04, 2.0, t), el = mix(Math.PI / 2, LOW, m), az = 0.34 * smooth(1.1, 2.9, t), D = mix(900, 700, m) - 40 * smooth(2.0, 2.6, t);
  const u = Math.max(0, t - TAP), A = 330 * (1 - Math.exp(-u * 3.4) * Math.cos(u * 8.2)), ty = -A * 0.4, cy = mix(340, 384, m);
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  const h = (X, Z) => { const r = Math.hypot(X, Z), d = r - 950 * u; return -A / (1 + (r * r) / DIP) + (u > 0 ? 30 * Math.exp(-u * 2.4) * Math.sin(d * 0.075) * Math.exp((-d * d) / 5000) : 0); };
  const at = (X, Y, Z) => {
    const x = X * ca - Z * sa, z = X * sa + Z * ca, y = Y - ty, zc = Math.max(60, -y * se + z * ce + D), k = FOC / zc;
    return [640 + x * k, cy - (y * ce + z * se) * k, k, zc];
  };
  return { m, u, A, el, az, D, h, at };
}

const STROKE = curve([[215, 262], [300, 168], [405, 176], [452, 290], [532, 412], [672, 430], [800, 372], [846, 262], [792, 178], [686, 186], [640, 262], [640, 340]], false, 6);
const along = (u) => { const f = u * (STROKE.length - 1), i = Math.min(STROKE.length - 2, Math.floor(f)), v = f - i; return [mix(STROKE[i][0], STROKE[i + 1][0], v), mix(STROKE[i][1], STROKE[i + 1][1], v)]; };
const drawn = (t) => smooth(0, 0.74, t);
const KEYS = [[0, 215, 262, 1.42, -0.62], [0.74, 640, 340, 1.42, -0.62], [0.9, 815, 170, 2.15, -1.05], [TAP, 640, 340, 1.3, -0.4], [1.12, 646, 348, 1.36, -0.45], [1.24, 690, 318, 1.5, -0.62], [1.62, 1470, 800, 2.5, -1.25]];
function hand(t) {
  if (t < 0.74) { const [x, y] = along(drawn(t)); return [x, y, 1.42 + 0.06 * Math.sin(t * 9), -0.62 + 0.14 * Math.sin((x - 215) / 130)]; }
  const i = Math.max(0, KEYS.findLastIndex(([s]) => t >= s)), a = KEYS[i], b = KEYS[Math.min(KEYS.length - 1, i + 1)];
  const v = b === a ? 0 : (t - a[0]) / (b[0] - a[0]), u = a[0] === 0.9 || a[0] === 1.24 ? inCubic(v) : v * v * (3 - 2 * v);
  return a.slice(1).map((q, j) => mix(q, b[j + 1], u));
}
const rig = ([x, y, k, a]) => { const c = Math.cos(a) * k, s = Math.sin(a) * k; return (px, py) => { const u = px - TIP[0] - 8, v = py - TIP[1] - 10; return [x + u * c - v * s, y + u * s + v * c, k]; }; };
const SHADOW = [[838, 352], [874, 318], [916, 336], [966, 362], [1000, 450], [980, 520], [978, 586], [1000, 720], [1060, 1000], [850, 1000], [850, 566], [864, 482], [856, 428]];

function world(P, x, y, r, sx, sy, i) {
  const d = Math.hypot(sx - x, sy - y) || 1, lx = (sx - x) / d, ly = (sy - y) / d, q = K.oval(x, y, r, r, 30);
  const ring = (a0, a1) => Array.from({ length: 17 }, (_, j) => { const a = mix(a0, a1, j / 16); return [x + r * 2.05 * Math.cos(a), y + r * (0.55 * Math.sin(a) - 0.3 * Math.cos(a))]; });
  if (i === 2) P.line(ring(Math.PI, 6.2832), [0, r * 0.16, 0], "#8f7cc8", { wob: 0.4 });
  P.fill(q, { col: ["#e7ddff", "#f2d6a8", "#cfc4f2"][i], col2: "#1d1440", grad: [x + lx * r * 0.55, y + ly * r * 0.55, x - lx * r * 0.75, y - ly * r * 0.75], hard: 0.5, tex: 0.7, ink: "#100a22", inkW: Math.max(2, r * 0.09), rim: "#ffd27a", rimW: r * 0.2, rimDir: [lx, ly] });
  for (const k of [-0.42, 0.06, 0.5]) P.line([[x - r, y + k * r], [x - r * 0.35, y + (k + 0.2) * r], [x + r * 0.4, y + (k + 0.14) * r], [x + r, y + (k - 0.16) * r]], [0, r * 0.13, r * 0.1, 0], "#6d58a8", { clip: q, a1: 0.65, tex: 1 });
  P.fill(K.oval(x - lx * r * 0.62, y - ly * r * 0.62, r, r, 24), { col: "#140c30", a1: 0.55, soft: r * 0.3, clip: q });
  P.line([[x - r * 0.1 + lx * r * 0.6, y - r * 0.2 + ly * r * 0.6], [x + lx * r * 0.72, y + ly * r * 0.72], [x + r * 0.2 + lx * r * 0.5, y + r * 0.1 + ly * r * 0.5]], [0, r * 0.13, 0], "#fff8e6");
  if (i === 2) P.line(ring(0, Math.PI), [0, r * 0.2, 0], "#c9b8ff", { wob: 0.4 });
}
function sun(P, x, y, r, t, born) {
  P.fill(K.oval(x, y, r * 2.6), { col: [0.8, 0.42, 0.08], add: 1, soft: r * 2.2, a1: 0.36 * born, wob: 0 });
  P.fill(K.oval(x, y, r * 1.35), { col: [1.0, 0.65, 0.2], add: 1, soft: r * 0.5, a1: 0.45 * born, wob: 0 });
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * 6.2832 + t * 0.5 + 0.1 * hash(i), l = 1.45 + 0.7 * hash(i + 3 + Math.floor(t * 12) * 7) + (i % 3 ? 0 : 0.5);
    P.line([[x + r * 1.15 * Math.cos(a), y + r * 1.15 * Math.sin(a)], [x + r * l * Math.cos(a + 0.09), y + r * l * Math.sin(a + 0.09)]], [r * 0.085, 0], "#ffd470", { tex: 0.8, wob: 1.6 });
  }
  P.fill(K.oval(x, y, r, r, 34), { col: [1.35, 1.1, 0.55], col2: [0.88, 0.42, 0.08], grad: [x - r * 0.3, y - r * 0.45, x + r * 0.55, y + r * 0.75], hard: 0.35, tex: 0.6, jag: 8, ink: "#fff2cc", inkW: 3 });
  P.line(Array.from({ length: 70 }, (_, i) => { const u = i / 69, a = u * 23 + t * 2; return [x + r * 0.92 * u * Math.cos(a), y + r * 0.92 * u * Math.sin(a)]; }), [2, r * 0.07, 2], "#fff6d8", { a1: 0.6, tex: 1.3, wob: 3 });
}

export function shot3(F, t) {
  if (!F.air.EK_SHEET) F.shader("EK_SHEET", SHEET);
  const c = lens(t), gold = smooth(1.72, 2.08, t), up = smooth(1.18, 1.75, t), born = outBack(ramp(TAP + 0.02, 1.42, t));
  const punch = t < TAP ? 1 + 0.05 * smooth(0.78, 0.96, t) : 1 + 0.09 * Math.exp(-(t - TAP) * 7);
  const cam = { x: 640, y: 360, zoom: punch };
  F.sky("EK_SHEET", { t, a: [c.el, c.az, c.D], aa: c.A, b: [1700 * outCubic(ramp(0, 0.4, t)), gold, c.u, up], k: smooth(2.22, 2.6, t), ...cam });

  F.cels((P) => {
    // the stroke is chalk on the sheet: it rides it down and winds itself up into the sun
    const wind = smooth(TAP + 0.04, 1.46, t), fade = 1 - smooth(1.34, 1.5, t);
    if (fade > 0 && t > 0.02) {
      const pts = K.upto(STROKE, drawn(t)).map(([x, y]) => {
        const X0 = x - 640, Z0 = 340 - y, r0 = Math.hypot(X0, Z0), a = Math.atan2(Z0, X0) + 6 * wind * wind * (1 - Math.min(0.8, r0 / 600)), r = r0 * (1 - wind ** 1.6), X = r * Math.cos(a), Z = r * Math.sin(a);
        return c.at(X, c.h(X, Z), Z);
      });
      const hot = smooth(1.05, 1.35, t), k = 1 - 0.6 * wind;
      if (pts.length > 1) {
        P.line(pts.map(([x, y]) => [x + 10, y + 16]), [3, 16, 8], "#05030c", { a1: 0.5 * fade * (1 - wind), soft: 6, wob: 0 });
        P.line(pts.map(([x, y]) => [x, y]), [8 * k, 17 * k, 17 * k, 14 * k], mixc("#f4f1ff", "#ffd27a", hot), { a1: fade, tex: 1.25, wob: 3.4 });
        P.line(pts.map(([x, y]) => [x + 7 * k, y + 9 * k]), [0, 5 * k, 3 * k, 0], "#d8d2f2", { a1: 0.55 * fade, tex: 1.4, wob: 5 });
      }
    }
    if (t < TAP) for (let i = 0; i < 90; i++) {
      const from = 0.74 * (i / 90), age = t - from;
      if (age < 0 || age > 0.55) continue;
      const [x, y] = along(drawn(from)), a = 6.2832 * hash(i + 11), v = 30 + 170 * hash(i + 12);
      P.fill(K.oval(x + Math.cos(a) * v * age, y + Math.sin(a) * v * age * 0.7 + 420 * age * age, 1.2 + 4 * hash(i + 13) ** 3, undefined, 7), { col: "#efeaff", a1: 0.9 * (1 - age / 0.55), wob: 0 });
    }
  }, cam);

  if (t < TAP) F.cels((P) => {
    const k = smooth(0, 0.25, t) * (1 - smooth(0.8, TAP, t));
    for (const [y, w, a1] of [[60, 70, 0.2], [250, 36, 0.14], [430, 90, 0.11]]) P.fill([[-60, y, 1], [1180, y + 330, 1], [1180, y + 330 + w * 2.4, 1], [-60, y + w, 1]], { col: [0.75, 0.48, 0.14], add: 1, soft: 30, a1: a1 * k, wob: 0 });
    for (let i = 0; i < 170; i++) {
      const born = 0.05 + 0.55 * hash(i + 61), age = t - born;
      if (age < 0) continue;
      const x = 1280 * hash(i + 62) ** 1.4, y = 340 - 64 * (Math.floor(11 * hash(i + 63)) - 5) + 130 * age * age + 30 * age, r = (1 + 3.4 * hash(i + 64) ** 3) * (1 - 0.4 * age);
      P.fill(K.oval(x, y, r, r, 6), { col: [1.5, 1.1, 0.45], a1: k * (1 - 0.65 * (x / 1280)), wob: 0 });
      if (i % 3 === 0) P.line([[x, y - 8 - 40 * age], [x, y]], [0, r], "#ffd58a", { a1: 0.6 * k * (1 - x / 1280), wob: 0 });
    }
  });

  if (c.u > 0) F.cels((P) => {
    const sy = -c.A + 76 + 82 * smooth(1.3, 2.0, t), [sx, sY, k, sz] = c.at(0, sy, 0), bodies = [{ z: sz, draw: () => sun(P, sx, sY, 52 * born * k, twos(t), Math.min(1, born)) }];
    R.forEach((r, i) => {
      const a = W[i] * t + PH[i], X = r * Math.cos(a), Z = r * Math.sin(a), [x, y, s, z] = c.at(X, c.h(X, Z) + SIZE[i] * 1.5, Z), size = SIZE[i] * s * outBack(ramp(1.34 + 0.07 * i, 1.72 + 0.07 * i, t));
      if (size > 1) bodies.push({ z, draw: () => {
        const tail = Array.from({ length: 12 }, (_, j) => { const b = a - Math.sign(W[i]) * ((j * SIZE[i] * 0.16) / r) * 2.2, U = r * Math.cos(b), V = r * Math.sin(b); return c.at(U, c.h(U, V) + SIZE[i] * 1.5 * (1 - j / 14), V); });
        P.line(tail.map(([u, v]) => [u, v]), [size * 1.3, size * 0.6, 0], gold > 0.4 ? "#ffcf72" : "#d9d2ff", { a1: 0.42, soft: size * 0.25, tex: 1.2, wob: 3 });
        world(P, x, y, size, sx, sY, i);
      } });
    });
    for (let i = 0; i < 280; i++) {
      const j = i % 3, f = hash(i + 50), u = (hash(i + 70) + t * (0.5 + 0.5 * hash(i + 90))) % 1;
      if ((((f - j * 0.31) % 1) + 1) % 1 > up) continue;
      const a = f * 6.2832, X = R[j] * Math.cos(a) * (1 + 0.04 * hash(i)), Z = R[j] * Math.sin(a) * (1 + 0.04 * hash(i)), [x, y, s] = c.at(X, c.h(X, Z) - 120 * u * u, Z);
      P.fill(K.oval(x + 9 * Math.sin(u * 9 + i), y, (0.9 + 3.6 * hash(i + 5) ** 3) * s, undefined, 6), { col: gold > 0.5 ? "#ffd98a" : "#eeeaff", a1: 0.95 * (1 - u), wob: 0, add: 0.5 });
    }
    bodies.sort((p, q) => q.z - p.z).forEach((b) => b.draw());
  }, cam);

  if (t < 1.62) F.cels((P) => {
    const h = hand(t), to = rig(h), lift = t < TAP ? 16 + 90 * smooth(0.74, 0.9, t) * (1 - smooth(0.92, TAP, t)) : 16 + 300 * smooth(1.04, 1.5, t);
    P.with((x, y) => { const [a, b] = to(x, y); return [a + lift * 1.1, b + lift * 1.3]; }, () => P.fill(SHADOW, { col: "#03020a", a1: 0.5 * (1 - smooth(1.02, 1.3, t)), soft: 10 + lift * 0.3, wob: 0 }));
    const [px, py] = h;
    if (t < 0.74) {
      P.fill(K.oval(px, py, 46), { col: [1.1, 1.05, 1.25], add: 1, soft: 44, a1: 0.8, wob: 0 });
      for (let i = 0; i < 9; i++) { const a = hash(i + Math.floor(t * 24) * 13) * 6.2832, l = 18 + 46 * hash(i + 5 + Math.floor(t * 24)); P.line([[px, py], [px + l * Math.cos(a), py + l * Math.sin(a)]], [4, 0], "#fffaf0", { wob: 0 }); }
    }
    // smear: where the flipper has just been, in two fading chalk blades
    for (const [back, a1] of [[0.035, 0.45], [0.07, 0.2]]) {
      const g = hand(Math.max(0, t - back));
      if (Math.hypot(g[0] - px, g[1] - py) > 55) P.with(rig(g), () => P.fill(SHADOW, { col: "#d9d3f4", a1, soft: 14, tex: 1.2 }));
    }
    P.with(to, () => flipper(P, { t: twos(t), stroke: 0 }));
    const spark = 1 - smooth(0.12, 0.45, t);
    if (spark > 0) {
      P.fill(K.oval(px, py, 70), { col: [1.5, 1.05, 0.4], add: 1, soft: 66, a1: 0.8 * spark, wob: 0 });
      P.fill(K.oval(px, py, 11), { col: [2.2, 2, 1.5], soft: 5, a1: spark, wob: 0 });
      for (const [dx, dy] of [[1, 0], [0, 1], [0.6, 0.6], [0.6, -0.6]]) P.line([[px - dx * 120 * spark, py - dy * 120 * spark], [px, py], [px + dx * 120 * spark, py + dy * 120 * spark]], [0, 7 * spark, 0], "#fff2cc", { add: 0.7, wob: 0 });
    }
  }, cam);

  if (c.u > 0 && c.u < 0.9) F.cels((P) => {
    const [x, y] = c.at(0, c.h(0, 0) * ramp(TAP, 1.3, t), 0);
    if (c.u > 0.05) P.fill(K.oval(x, y, 30 + 300 * outCubic(c.u * 4)), { col: [1.4, 1.05, 0.55], add: 1, soft: 140, a1: 0.7 * Math.exp(-c.u * 10), wob: 0 });
    for (let i = 0; i < 46 && c.u < 0.34; i++) {
      const a = (i / 46) * 6.2832 + 0.2 * hash(i), r0 = 90 + 1500 * c.u + 90 * hash(i + 2), r1 = r0 + (90 + 260 * hash(i + 4)) * (1 - c.u * 2.6);
      P.line([[x + r0 * Math.cos(a), y + r0 * 0.7 * Math.sin(a)], [x + r1 * Math.cos(a), y + r1 * 0.7 * Math.sin(a)]], [0, 7 * (1 - c.u * 2.5), 0], i % 4 ? "#f6f3ff" : "#ffd470", { wob: 1 });
    }
    burst(P, c.u, x, y, 40, 720, "#f1edff", 3); burst(P, c.u - 0.05, x, y, 18, 480, [1.7, 1.25, 0.5], 41);
  }, cam);

  const pass = ramp(1.6, 2.64, t);
  if (pass > 0 && pass < 1) F.cels((P) => {
    const x = mix(1545, 800, pass), y = mix(330, 960, pass * pass), r = 225, q = K.oval(x, y, r, r, 48);
    P.fill(K.oval(x, y, r * 1.08, r * 1.08, 40), { col: "#ffb446", a1: 0.3, soft: 46, wob: 0, add: 0.6 });
    P.fill(q, { col: "#3a2a72", col2: "#0b0620", grad: [x - r * 0.6, y - r, x + r * 0.2, y + r * 0.4], hard: 0.3, soft: 22, tex: 0.3 });
    for (const [k, w] of [[-0.55, 34], [-0.18, 52], [0.3, 30]]) P.line([[x - r, y + k * r], [x - r * 0.3, y + (k + 0.2) * r], [x + r * 0.45, y + (k + 0.12) * r], [x + r, y + (k - 0.14) * r]], [0, w, w * 0.8, 0], "#6a54a8", { clip: q, a1: 0.55, soft: 16 });
    P.line(Array.from({ length: 17 }, (_, j) => { const a = -2.75 + 2.1 * (j / 16); return [x + r * 0.95 * Math.cos(a), y + r * 0.95 * Math.sin(a)]; }), [0, 26, 34, 26, 0], "#ffd58a", { soft: 14, wob: 0 });
  }, cam);

  F.cels((P) => K.dust(P, t, { n: 90, big: 9, seed: 21, speed: 1.4, avoid: [640, 340, 320] }));
  const hitting = t >= TAP && t < TAP + 1 / 22;
  return {
    ...K.LOOK, bloom: hitting ? 0 : 0.36, knee: 0.93, neg: hitting ? 1 : 0, vig: 0.5, fringe: 0.002 + 0.012 * Math.exp(-Math.abs(t - TAP) * 14),
    zoomBlur: t >= TAP ? 0.11 * Math.exp(-(t - TAP) * 10) : 0.03 * smooth(0.9, 0.97, t), zoomAt: [0.5, 0.53],
    flash: t >= TAP + 0.04 ? 0.22 * Math.exp(-(t - TAP - 0.04) * 20) : 0, flashC: [1, 0.93, 0.76],
  };
}
