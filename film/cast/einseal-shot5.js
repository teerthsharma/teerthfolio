// Shot 5, eye then one huge dark place: he shuts his eyes; size, place and angle peel off, and each thing is one loop with one hole.
import { pose } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { clamp, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { curve, mix, mixc } from "../painter.js";

const CUT = 0.8, PEELS = [1.24, 1.52, 1.8], N = 96, FOC = 1000, EL = 0.14, CY = 336;
const n = (v) => v.toFixed(3);
// the three loops: where each was measured (a flat row), where it is once place is gone, its turn once angle is gone, its size
const FLAT = [[-355, 10, 0], [5, 30, 0], [360, 0, 0]], FREE = [[-258, -16, -160], [45, 82, 500], [322, -2, 50]];
const SPIN = [[0.85, 0.45, -0.3], [-0.6, -0.5, 0.2], [0.7, -0.62, 0.42]], RAD = 132, TUBE = [13, 12, 12.5];

// three rings of gold in real space. uA: camera yaw, distance, how far the gold has arrived, radius the floor has peeled to
const VOID = `
const vec3 C[3] = vec3[3](${FREE.map((c) => `vec3(${c.map(n)})`)});
const vec3 S[3] = vec3[3](${SPIN.map((c) => `vec3(${c.map(n)})`)});
const float TU[3] = float[3](${TUBE.map(n)});
vec2 rz(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
mat3 M[3];
vec3 local(int i, vec3 p) {
  vec3 q = p - C[i];
  float f = float(i), tilt = S[i].x + .34 * sin(uT * 2.6 + f * 2.), spin = S[i].y + .48 * sin(uT * 2.1 + f * 2.2), roll = S[i].z + .5 * (uT - 1.6) * (i == 1 ? -1. : 1.);
  q.xy = rz(q.xy, -roll); q.xz = rz(q.xz, spin); q.yz = rz(q.yz, -tilt);
  return q;
}
float torus(int i, vec3 p) { vec3 q = local(i, p); return length(vec2(length(q.xy) - ${n(RAD)}, q.z)) - TU[i]; }
vec2 map(vec3 p) {
  vec2 r = vec2(torus(0, p), 0.);
  for (int i = 1; i < 3; i++) { float d = torus(i, p); if (d < r.x) r = vec2(d, float(i)); }
  return r;
}
vec3 space(vec3 d) {
  vec2 a = vec2(atan(d.x, d.z), d.y);
  vec3 c = vec3(.014, .010, .034) + vec3(.10, .045, .25) * smoothstep(.38, .85, fbm9(a * vec2(2.6, 3.4) + fbm(a * 5.) + vec2(uT * .04, 0.)));
  for (int k = 0; k < 2; k++) {
    float f = float(k);
    vec2 s = a * mix(vec2(230., 260.), vec2(70., 80.), f), g = floor(s); float h = hash(g + f * 31.);
    vec2 at = fract(s) - .5 - .5 * (vec2(hash(g + 3.), hash(g + 5.)) - .5);
    c += mix(vec3(.75, .72, 1.), vec3(1., .86, .62), step(.6, hash(g + 9.))) * step(mix(.982, .985, f), h) * smoothstep(.45, .04, length(at) * mix(1., 1.5 + 2. * hash(g + 11.), f)) * (.45 + .4 * sin(uT * 8. + h * 900.) + .4 * f);
  }
  return c;
}
vec3 gold(vec3 p, vec3 rd, int i) {
  vec2 e = vec2(.6, -.6);
  vec3 nor = normalize(e.xyy * torus(i, p + e.xyy) + e.yyx * torus(i, p + e.yyx) + e.yxy * torus(i, p + e.yxy) + e.xxx * torus(i, p + e.xxx));
  vec3 q = local(i, p);
  float u = atan(q.y, q.x), v = atan(q.z, length(q.xy) - ${n(RAD)});
  float grain = noise(vec2(u * 14., v * 9.)) * .6 + noise(vec2(u * 60., v * 22.)) * .4;
  vec3 L = normalize(vec3(-.55, .65, -.52));
  float lam = dot(nor, L) + (grain - .5) * .7;
  vec3 c = vec3(.30, .135, .075);
  c = mix(c, vec3(.82, .48, .12), smoothstep(-.20, -.14, lam));
  c = mix(c, vec3(1.10, .80, .30), smoothstep(.34, .40, lam));
  vec3 rf = reflect(rd, nor);
  c += vec3(1.3, 1.15, .75) * smoothstep(.90, .93, dot(rf, L));
  c += vec3(.55, .38, 1.15) * smoothstep(.45, .85, dot(nor, normalize(vec3(.8, -.4, .2)))) * (.3 + .7 * pow(1. + dot(rd, nor), 1.5));
  float run = fract(u / 6.2832 - uT * .65 * (i == 1 ? -1. : 1.) + float(i) * .31);
  c += vec3(1.4, 1.05, .5) * pow(run, 9.) * (.5 + .8 * grain);
  float face = max(-dot(rd, nor), 0.), strand = smoothstep(.55, .78, noise(vec2(u * 9. + v * 2.5, v * 5.) - vec2(uT * 3., 0.)));
  c += vec3(1.25, 1.05, .70) * pow(face, 5.) * (.25 + .75 * strand);
  return c * (.72 + .56 * grain);
}
void main() {
  vec2 p = sheet();
  float az = uA.x, D = uA.y, ca = cos(az), sa = sin(az);
  vec3 up = vec3(0., cos(${n(EL)}), sin(${n(EL)})), fw = vec3(0., -sin(${n(EL)}), cos(${n(EL)}));
  vec3 ro = -fw * D, rd = vec3((p.x - 640.) / ${n(FOC)}, 0., 0.) + up * (${n(CY)} - p.y) / ${n(FOC)} + fw;
  ro = vec3(ro.x * ca + ro.z * sa, ro.y, ro.z * ca - ro.x * sa);
  rd = normalize(vec3(rd.x * ca + rd.z * sa, rd.y, rd.z * ca - rd.x * sa));
  vec3 col = space(rd);
  vec2 b = p - vec2(690. - az * 500., 250.);
  float ang = atan(b.y, b.x);
  col += vec3(.20, .11, .50) * exp(-length(b * vec2(.8, 1.2)) / 250.) * (.5 + .7 * fbm(vec2(ang * 6., uT * .7))) * .8;
  if (rd.y < -.01) {
    float s = (-235. - ro.y) / rd.y;
    vec3 q = ro + rd * s;
    vec2 g = q.xz / 92.;
    vec2 w = fwidth(g) + 1e-5, a = abs(fract(g + .5) - .5) / w;
    vec2 ln = (1. - smoothstep(.4, 1.5, a)) * (1. - smoothstep(.18, .42, w));
    float line = max(ln.x, ln.y) * (.45 + .8 * noise(q.xz * .14)), rr = length(q.xz - vec2(0., 60.));
    float left = smoothstep(uA.w - 60., uA.w + 10., rr), edge = exp(-pow((rr - uA.w) / 26., 2.)) * step(1., uA.w) * step(uA.w, 1500.);
    float fade = smoothstep(1800., 500., rr) * smoothstep(-.01, -.09, rd.y);
    col += vec3(.38, .34, .66) * line * left * fade * .65 + vec3(1., .75, .34) * edge * (line * 1.6 + .10) * fade;
    for (int i = 0; i < 3; i++) col += vec3(.75, .42, .10) * uA.z * exp(-dot(q.xz - C[i].xz, q.xz - C[i].xz) / 17000.) * (.32 + .5 * line * left) * fade;
  }
  if (uA.z > 0.) {
    float s = D - 420., prev = 1e5, acc = 0., glow = 0., far = D + 720.;
    vec3 sum = vec3(0.);
    float id = 0., ps = s;
    for (int k = 0; k < 96; k++) {
      vec3 q = ro + rd * s;
      vec2 h = map(q);
      float pix = s / ${n(FOC)}, blur = pix * .8 + max(0., abs(s - D + 40.) - 150.) * .016, ink = pix * 3.2;
      glow = max(glow, exp(-max(h.x, 0.) / 30.) * (h.x < 60. ? 1. : .6));
      if (h.x < blur * .5) {
        float al = clamp(.5 - h.x / blur, 0., 1.) * (1. - acc);
        sum += gold(q - rd * max(-h.x, 0.), rd, int(h.y)) * al; acc += al;
        if (acc > .98) break;
        s += max(blur * .55, abs(h.x)); prev = -1.;
        continue;
      }
      if (h.x > prev && prev > 0. && prev < ink + blur) {
        float al = clamp((ink + blur - prev) / blur, 0., 1.) * (1. - acc);
        sum += vec3(.075, .035, .10) * al; acc += al;
        if (acc > .98) break;
        prev = -1.;
      } else prev = h.x;
      s += max(h.x * .9, pix * .7);
      if (s > far) break;
    }
    float smoke = smoothstep(.34, .80, fbm9(p * .0055 + vec2(uT * .09, -uT * .05) + fbm(p * .011) * 1.4));
    for (int i = 0; i < 3; i++) {
      float along = dot(C[i] - ro, rd), off = length(ro + rd * along - C[i]);
      col += vec3(.95, .50, .14) * exp(-pow((off - ${n(RAD)}) / 95., 2.)) * smoke * .34 * uA.z * (1. - acc);
      col += vec3(.45, .28, .95) * exp(-pow(off / 330., 2.)) * smoke * .09 * uA.z * (1. - acc);
    }
    col += vec3(1., .60, .16) * pow(glow, 1.6) * .58 * uA.z * (1. - acc);
    col = col * (1. - acc * uA.z) + sum * uA.z;
  }
  o = vec4(col, 1);
}`;

const ZETA = curve([[-66, -132], [-12, -152], [76, -144], [14, -108], [-48, -60], [-84, -2], [-76, 46], [-36, 76], [24, 82], [70, 100], [72, 134], [42, 160], [6, 160]], false, 4);
const ring = (f) => Array.from({ length: N + 1 }, (_, i) => f((i % N) / N));
// the zeta as an outlined letter: one closed line down one side and back up the other, BAND wide, with rounded ends
const BAND = 24, M = 144;
const every = (q, n) => { // n points evenly spaced round a closed polygon
  const L = q.map((p, i) => Math.hypot(q[(i + 1) % q.length][0] - p[0], q[(i + 1) % q.length][1] - p[1])), all = L.reduce((a, b) => a + b, 0), out = [];
  for (let k = 0, i = 0, s = 0; k < n; k++) { const d = (k / n) * all; while (s + L[i] < d) s += L[i++]; const v = (d - s) / (L[i] || 1), b = q[(i + 1) % q.length]; out.push([mix(q[i][0], b[0], v), mix(q[i][1], b[1], v)]); }
  return out;
};
const cross = (a, b, c, d) => { const x = b[0] - a[0], y = b[1] - a[1], u = d[0] - c[0], v = d[1] - c[1], k = x * v - y * u, s = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / k, w = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / k; return k && s > 0 && s < 1 && w > 0 && w < 1 ? [a[0] + x * s, a[1] + y * s] : null; };
const outline = () => {
  const N = ZETA.length, dir = (i) => { const a = ZETA[Math.max(0, i - 1)], b = ZETA[Math.min(N - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const at = (i, a) => [ZETA[i][0] + BAND * Math.cos(a), ZETA[i][1] + BAND * Math.sin(a)], cap = (i, a) => Array.from({ length: 9 }, (_, j) => at(i, a - (j / 8) * Math.PI));
  let q = [...ZETA.map((_, i) => at(i, dir(i) + 1.5708)), ...cap(N - 1, dir(N - 1) + 1.5708), ...ZETA.map((_, i) => at(i, dir(i) - 1.5708)).reverse(), ...cap(0, dir(0) - 1.5708)];
  // cut off the little loops the inner side makes at a bend
  for (let i = 0; i < q.length - 2; i++) for (let j = Math.min(q.length - 2, i + 30); j > i + 1; j--) { const x = cross(q[i], q[i + 1], q[j], q[j + 1]); if (x) { q.splice(i + 1, j - i, x); break; } }
  return every(q, M);
};
const size = (q) => { const c = [0, 1].map((k) => q.reduce((s, p) => s + p[k], 0) / q.length); return [c, q.reduce((s, p) => s + Math.hypot(p[0] - c[0], p[1] - c[1]), 0) / q.length]; };
// curve shortening never crosses itself: the ends round first, then the waist opens, and it is a ring
const RELAX = (() => {
  let q = outline(); const [c0, r0] = size(q), out = [q];
  for (let f = 1, done = 0; f <= 24; f++) {
    const upto = Math.round(1800 * (f / 24) ** 2.4);
    for (; done < upto; done++) { q = q.map((p, i) => { const a = q[(i + M - 1) % M], b = q[(i + 1) % M]; return [p[0] + 0.4 * ((a[0] + b[0]) / 2 - p[0]) * 2, p[1] + 0.4 * ((a[1] + b[1]) / 2 - p[1]) * 2]; }); if (done % 12 === 11) q = every(q, M); }
    const m = f / 24, [c, r] = size(q), k = mix(r0, RAD, m) / r;
    out.push(every(q, M).map((p) => [mix(c0[0], 0, m) + (p[0] - c[0]) * k, mix(c0[1], 0, m) + (p[1] - c[1]) * k]));
  }
  const last = out.at(-1), a0 = Math.atan2(last[0][1], last[0][0]), turn = Math.sign(last.reduce((s, p, i) => s + p[0] * last[(i + 1) % M][1] - p[1] * last[(i + 1) % M][0], 0));
  out.push(last.map((_, i) => [RAD * Math.cos(a0 + (turn * i * 6.2832) / M), RAD * Math.sin(a0 + (turn * i * 6.2832) / M)]));
  return out.map((f) => [...f, f[0]].map(([x, y]) => [x, -y]));
})();
const relaxed = (m) => { const f = clamp(m) * (RELAX.length - 1), i = Math.min(RELAX.length - 2, Math.floor(f)), v = f - i; return RELAX[i].map((p, j) => [mix(p[0], RELAX[i + 1][j][0], v), mix(p[1], RELAX[i + 1][j][1], v)]); };
const WAS = [
  ring((u) => { const a = u * 6.2832, x = 178 * Math.cos(a), y = 62 * Math.sin(a); return [x * Math.cos(0.5) - y * Math.sin(0.5), x * Math.sin(0.5) + y * Math.cos(0.5)]; }),
  ring((u) => [82 * Math.cos(u * 6.2832), 82 * Math.sin(u * 6.2832)]),
];
// each loop begins its circle where that shape begins, so nothing knots on the way
const START = [0, 0], WIND = [1, 1];

function lens(t) {
  const az = -0.26 * (1 - smooth(1.3, 2.2, t)) * smooth(0.8, 1.45, t) + mix(0, 0.2, smooth(1.8, 2.75, t)), D = mix(1080, 935, outCubic(ramp(CUT, 2.7, t)));
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(EL), se = Math.sin(EL);
  const at = ([X, Y, Z]) => { const x = X * ca - Z * sa, z = X * sa + Z * ca, zc = Math.max(80, -Y * se + z * ce + D), k = FOC / zc; return [640 + x * k, CY - (Y * ce + z * se) * k, k]; };
  return { az, D, at };
}
const turn = ([x, y, z], tilt, spin, roll) => {
  const c = Math.cos(tilt), s = Math.sin(tilt), y1 = y * c - z * s, z1 = y * s + z * c, cy = Math.cos(spin), sy = Math.sin(spin), x2 = x * cy + z1 * sy, z2 = z1 * cy - x * sy;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  return [x2 * cr - y1 * sr, x2 * sr + y1 * cr, z2];
};
// loop i at time t, in the world: size gone first, then place, then angle
function loop(i, t) {
  const size = outBack(ramp(PEELS[0], PEELS[0] + 0.24, t)), place = outCubic(ramp(PEELS[1], PEELS[1] + 0.3, t)), free = smooth(PEELS[2], PEELS[2] + (i === 2 ? 0.35 : 0.24), t);
  const c = FLAT[i].map((v, k) => mix(v, FREE[i][k], place)), [a, b, r] = SPIN[i];
  const tilt = (a + 0.34 * Math.sin(t * 2.6 + i * 2)) * free, spin = (b + 0.48 * Math.sin(t * 2.1 + i * 2.2)) * free, roll = (r + 0.5 * (t - 1.6) * (i === 1 ? -1 : 1)) * free;
  const sz = mix(1, i === 0 ? 0.85 : i === 1 ? 1.45 : 0.9, size), world = (p) => turn(p, tilt, spin, roll).map((v, k) => v + c[k]);
  if (i === 2) { const m = ramp(PEELS[2] - 0.02, PEELS[2] + 0.37, t), k = mix(sz, 1, m); return { c, size, place, free, m, pts: relaxed(m).map(([x, y]) => world([x * k, y * k, 0])) }; }
  return { c, size, place, free, pts: WAS[i].map(([x, y], j) => { const an = START[i] + WIND[i] * (j / N) * 6.2832; return world([mix(x * sz, RAD * Math.cos(an), free), mix(y * sz, RAD * Math.sin(an), free), 0]); }) };
}

// a layer lifting off a loop: its outline breaks into arcs that swell, tumble toward the lens and are gone
function peel(P, cam, t, k, col) {
  const age = t - PEELS[k];
  if (age < -0.07 || age > 0.55) return;
  for (let i = 0; i < 3; i++) {
    const off = i === 2 ? (k === 2 ? 0 : 1 - smooth(PEELS[2] - 0.1, PEELS[2], t)) : 1;
    if (off <= 0) continue;
    const L = loop(i, PEELS[k]), C = L.c, step = (L.pts.length - 1) / 6;
    if (age < 0) { const q = L.pts.map(cam.at); P.line(q.map(([x, y]) => [x, y]), [22, 22], col, { a1: 0.6 * off * (1 + age / 0.07), soft: 9, add: 0.7, wob: 0 }); continue; }
    const go = outCubic(age / 0.5), fade = off * (1 - smooth(0.18, 0.55, age));
    for (let s = 0; s < 6; s++) {
      const h = (m) => hash(k * 131 + i * 17 + s * 5 + m), seg = L.pts.slice(s * step, s * step + step - 1), mid = seg[step >> 1].map((v, m) => v - C[m]), len = Math.hypot(...mid) || 1;
      const out = 90 + 170 * h(1), toward = -(160 + 560 * h(2)) * (h(7) < 0.7 ? 1 : -0.4), spin = (h(3) - 0.5) * 4.4 * go;
      const q = seg.map((p) => {
        const d = p.map((v, m) => v - C[m] - mid[m]), r = turn(d, spin * (h(4) - 0.5) * 2, spin, spin * 0.6);
        return cam.at([C[0] + mid[0] * (1 + (out / len) * go) + r[0], C[1] + mid[1] * (1 + (out / len) * go) + r[1] - 90 * age * age, C[2] + toward * go + r[2]]);
      });
      const z = q[step >> 1][2], w = 27 * z * (1 - 0.45 * go), soft = Math.max(0, z - 1.3) * 18, line = q.map(([x, y]) => [x, y]);
      if (soft > 2) P.line(line, [w * 0.2, w, w, w * 0.2], col, { a1: fade * 0.6, soft, wob: 2 });
      else {
        P.line(line, [3, w + 7, w + 7, 3], "#140c2a", { a1: fade, wob: 1.5 });
        P.line(line, [0, w, w, 0], col, { a1: fade, tex: 1.3, wob: 1.5 });
        P.line(line.slice(2, -2).map(([x, y]) => [x - w * 0.1, y - w * 0.22]), [0, w * 0.3, 0], "#ffffff", { a1: fade, wob: 1 });
      }
      for (let m = 0; m < 3; m++) {
        const u = go * (1.15 + 0.3 * m), tail = cam.at([C[0] + mid[0] * (1 + (out / len) * u) + 60 * (h(9 + m) - 0.5), C[1] + mid[1] * (1 + (out / len) * u) - 160 * age * age + 60 * (h(12 + m) - 0.5), C[2] + toward * go * 0.6]);
        P.fill(K.oval(tail[0], tail[1], (1.5 + 3.5 * h(5 + m)) * tail[2], undefined, 6), { col, a1: fade, wob: 0.5 });
      }
    }
    const [x, y, z] = cam.at(C), R = (RAD + 260 * go) * z, short = Math.exp(-age * 24);
    P.line(Array.from({ length: 49 }, (_, j) => [x + R * Math.cos((j / 48) * 6.2832), y + R * Math.sin((j / 48) * 6.2832)]), [9 * short, 9 * short], col, { a1: 0.6 * off * short, wob: 0, soft: 3, add: 0.7 });
  }
}

// what a thing was measured by: a ruler (size), axes and a card (place), a protractor (angle). Each flies when its turn comes
function gauges(P, cam, t) {
  const inn = outCubic(ramp(CUT, CUT + 0.3, t));
  for (let i = 0; i < 3; i++) {
    const [fx, fy, fz] = FLAT[i], fly = (k) => outCubic(ramp(PEELS[k], PEELS[k] + 0.42, t)), gone = (k) => 1 - smooth(PEELS[k] + 0.08, PEELS[k] + 0.4, t);
    const line = (pts, w, col, k, a1 = 1) => {
      const f = fly(k), h = (m) => hash(i * 7 + k * 31 + m + Math.round(pts[0][0] * 0.13 + pts[0][1] * 0.29));
      const q = pts.map(([x, y]) => cam.at([fx + x * (1 + 0.5 * f) + (h(1) - 0.5) * 260 * f, fy + y * (1 + 0.5 * f) + (h(2) - 0.4) * 240 * f, fz - 520 * f * h(3)]));
      if (gone(k) > 0) P.line(q.map(([x, y]) => [x, y]), q.map((p) => w * p[2]), col, { a1: a1 * gone(k) * inn, wob: 1, tex: 0.8 });
    };
    const tip = 1.2 * fly(1);
    const card = [[-165, -185], [165, -185], [165, 185], [-165, 185]].map(([x, y]) => cam.at([fx + x + 130 * fly(1) * (i - 1), fy + y * Math.cos(tip) + 260 * fly(1), fz + 14 + y * Math.sin(tip) - 420 * fly(1)]));
    if (gone(1) > 0) P.fill(card.map(([x, y]) => [x, y, 1]), { col: "#8a74e0", a1: 0.13 * gone(1) * inn, ink: "#c9bcff", inkW: 2, inkA: 0.7 * gone(1) * inn, wob: 1.4, tex: 0.6 });
    for (let j = -3; j <= 3; j++) {
      line([[-165, j * 50], [165, j * 50]], 1.2, "#9d92d8", 1, 0.45);
      line([[j * 46, -185], [j * 46, 185]], 1.2, "#9d92d8", 1, 0.45);
    }
    line([[-190, 0], [190, 0]], 3, "#d5ccff", 1);
    line([[0, -205], [0, 205]], 3, "#d5ccff", 1);
    line([[-170, -172], [170, -172]], 3.5, K.GOLD, 0);
    for (let j = 0; j <= 16; j++) line([[-160 + 20 * j, -172], [-160 + 20 * j, j % 4 ? -160 : -146]], 2.5, K.GOLD, 0);
    for (const x of [-170, 170]) line([[x, -194], [x, -140]], 4, "#fff0c8", 0);
    const sp = fly(2) * (i % 2 ? -2.4 : 2.4);
    const arc = (R, a0, a1) => Array.from({ length: 16 }, (_, j) => { const a = mix(a0, a1, j / 15) + sp; return [R * Math.cos(a), R * Math.sin(a)]; });
    line(arc(196, 0.05, 1.95), 3, K.CHALK, 2);
    for (let j = 0; j <= 12; j++) { const a = 0.05 + (j / 12) * 1.9 + sp; line([[184 * Math.cos(a), 184 * Math.sin(a)], [(j % 3 ? 196 : 210) * Math.cos(a), (j % 3 ? 196 : 210) * Math.sin(a)]], 2.5, K.CHALK, 2); }
    line([[0, 0], [215 * Math.cos(0.95 + sp), 215 * Math.sin(0.95 + sp)]], 2.5, K.CHALK, 2, 0.8);
  }
}

function unlit(P, k) {
  if (k <= 0) return P;
  const D = Object.create(P), m = (c) => (c === undefined || (Array.isArray(c) && c[0] >= 1.2) ? c : mixc(c, "#040309", k));
  D.fill = (q, o = {}) => P.fill(q, { ...o, col: m(o.col), col2: m(o.col2), rim: o.rim && "#ffc45a" });
  D.line = (q, w, c, o = {}) => P.line(q, w, m(c), o);
  return D;
}
function eyes(F, t) {
  const dark = 1 - smooth(0.02, 0.15, t);
  const push = outCubic(t / CUT), cam = { x: mix(648, 660, push), y: mix(212, 214, push), zoom: mix(2.75, 3.3, push) + 0.14 * smooth(0.6, CUT, t) };
  K.slate(F, t, cam, { ring: [646, 222, 332, 0.45] });
  const shut = smooth(0.2, 0.54, t), wide = Math.sin(Math.PI * ramp(0.02, 0.22, t));
  if (dark > 0) F.cels((P) => P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#040309", a1: 0.92 * dark, wob: 0 }));
  F.cels((P) => pose(unlit(P, 0.93 * dark), { t: twos(t), hand: false, shut: t > 0.52, lid: shut - 0.25 * wide, brow: 1 + 0.12 * wide - 0.06 * shut }), cam);
  F.cels((P) => {
    const lids = [[[565, 206], [584, 216], [605, 220], [625, 215], [643, 203]], [[690, 196], [707, 205], [725, 209], [743, 204], [761, 192]]];
    const seam = smooth(0.52, CUT, t), sweep = smooth(0.3, 0.6, t);
    for (const [i, q] of lids.entries()) {
      P.line(q.map(([x, y]) => [x + 2, y - 17]), [0, 7, 9, 7, 0], "#b49cff", { add: 0.7, a1: 0.75 * sweep, soft: 6, wob: 0 });
      if (seam > 0) {
        P.line(q, [0, 20 * seam, 28 * seam, 20 * seam, 0], [1.2, 0.75, 0.22], { add: 1, soft: 20 * seam + 0.1, a1: 0.8 * seam, wob: 0 });
        P.line(q, [0, 3.4 * seam, 4.4 * seam, 3.4 * seam, 0], [2.2, 1.9, 1.2], { a1: seam, wob: 0 });
        const [x, y] = q[2], r = 130 * inCubic(ramp(0.62, CUT + 0.04, t)) * (i ? 0.8 : 1);
        P.line([[x - r, y + 1], [x, y], [x + r, y - 1]], [0, 4 * seam, 0], "#fff2cc", { add: 0.7, wob: 0 });
      }
    }
    for (const [x, y] of [[613, 212], [730, 208]]) if (t < 0.36) P.line(Array.from({ length: 25 }, (_, j) => [x + 5 * Math.cos((j / 24) * 6.2832), y + 3.2 * Math.sin((j / 24) * 6.2832)]), [1.1, 1.1], "#ffd98a", { a1: 0.85 * (1 - smooth(0.2, 0.34, t)), wob: 0 });
  }, cam);
  F.cels((P) => K.dust(P, t, { n: 46, big: 12, seed: 33, speed: 1.6, k: 1.2 * (1 - dark), avoid: [640, 330, 300] }));
  return { ...K.LOOK, bloom: 0.45, vig: mix(0.55, 0.92, shut), tint: [mix(1, 0.8, shut), mix(1, 0.76, shut), 1], zoomBlur: 0.05 * smooth(0.68, CUT, t) };
}

export function shot5(F, t) {
  if (t < CUT) return eyes(F, t);
  if (!F.air.EK_VOID) F.shader("EK_VOID", VOID);
  const cam = lens(t), here = smooth(PEELS[2] + 0.37, PEELS[2] + 0.52, t);
  const hit = PEELS.reduce((s, p) => (t >= p ? s + Math.exp(-(t - p) * 11) : s), 0);
  const sheet = { x: 640, y: 360, zoom: 1 + 0.035 * hit };
  F.sky("EK_VOID", { t, a: [cam.az, cam.D, here], aa: t < PEELS[1] ? 0 : 1700 * outCubic(ramp(PEELS[1], PEELS[1] + 0.55, t)), ...sheet });
  F.cels((P) => {
    const dark = 1 - smooth(CUT, CUT + 0.26, t);
    if (dark > 0) P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#020104", a1: dark, wob: 0 });
    gauges(P, cam, t);
    const draw = mix(0.34, 1, outCubic(ramp(CUT, CUT + 0.34, t)));
    if (here < 1) [1, 2, 0].forEach((i) => {
      const L = loop(i, t), q = L.pts.map(cam.at), line = q.map(([x, y]) => [x, y]), k = cam.at(L.c)[2], bare = smooth(PEELS[0], PEELS[2] + 0.2, t);
      const w = (i === 2 ? mix(7.5, TUBE[i] * 2, smooth(0.75, 1, L.m)) : mix(9, TUBE[i] * 2, bare)) * k, a1 = 1 - here;
      // the same faint violet inside all three: three holes
      P.fill(line.slice(0, -1), { col: "#6a42d8", a1: 0.42 * a1 * smooth(CUT, CUT + 0.3, t), wob: 0 });
      K.chalk(P, line, w, { u: draw, col: K.CHALK, glow: 0.35 + 0.65 * bare, taper: false, a1 });
      if (draw < 0.995) { const [x, y] = K.upto(line, draw).at(-1); P.fill(K.oval(x, y, 24 * k), { col: [1.2, 0.8, 0.3], add: 1, soft: 24, wob: 0 }); P.fill(K.oval(x, y, 7 * k), { col: [1.8, 1.55, 1.0], soft: 3, wob: 0 }); }
      if (i === 0 && L.free < 1) { const [x, y] = q[Math.floor(((t * 0.55) % 1) * N)]; K.planet(P, x, y, 30 * k * draw * (1 - L.free)); }
    });
    peel(P, cam, t, 0, "#ffd27a"); peel(P, cam, t, 1, "#b59cff"); peel(P, cam, t, 2, "#f4f1ff");
    if (here > 0) for (let i = 0; i < 3; i++) {
      const L = loop(i, t), dir = i === 1 ? -1 : 1, on = (u) => L.pts[Math.floor((((u % 1) + 1) % 1) * (L.pts.length - 1))];
      for (let j = 0; j < 2; j++) {
        const from = dir * t * (0.34 + 0.13 * j) + 0.5 * j + 0.21 * i, out = 1.24 + 0.2 * j;
        const q = Array.from({ length: 30 }, (_, m) => cam.at(on(from + (m / 29) * (0.6 - 0.14 * j)).map((v, a) => L.c[a] + (v - L.c[a]) * (out + 0.035 * Math.sin(m * 0.55 + j * 3 + i)))));
        P.line(q.map(([x, y]) => [x, y]), [0, 9 * q[14][2], 6 * q[20][2], 0], j ? "#c3b2ff" : "#f6f3ff", { a1: 0.95 * here, tex: 1.5, wob: 4 });
      }
      const head = dir * t * 0.9 + 0.3 * i, run = Array.from({ length: 20 }, (_, m) => cam.at(on(head - dir * (1 - m / 19) * 0.2)));
      P.line(run.map(([x, y]) => [x, y]), run.map((q, m) => (m / 19) ** 2 * 19 * q[2]), [1.7, 1.5, 1.05], { a1: here, add: 0.35, wob: 0 });
      for (let j = 0; j < 30; j++) {
        const h = (m) => hash(i * 61 + j * 7 + m + 400), age = (h(1) + t * (0.8 + 0.5 * h(2))) % 1;
        const [x, y, k] = cam.at(on(h(3)).map((v, a) => v + (a === 1 ? -170 * age * age : 12 * Math.sin(age * 7 + j + a))));
        P.fill(K.oval(x, y, (1.4 + 4.2 * h(4) ** 2) * k, undefined, 6), { col: j % 3 ? "#ffd98a" : "#eeeaff", a1: here * (1 - age), add: 0.4, wob: 0 });
      }
    }
    if (here > 0) for (let i = 0; i < 3; i++) {
      const L = loop(i, t);
      for (let j = 0; j < 22; j++) {
        const h = (m) => hash(i * 97 + j * 3 + m), u = (h(1) + t * (0.18 + 0.2 * h(2)) * (i === 1 ? -1 : 1) + 2) % 1, p = L.pts[Math.floor(u * (L.pts.length - 1))];
        const out = 1.12 + 0.5 * h(3) + 0.5 * (1 - outCubic(ramp(1.9, 2.5, t)));
        const [x, y, k] = cam.at(p.map((v, m) => L.c[m] + (v - L.c[m]) * out + (h(4 + m) - 0.5) * 40));
        P.fill(K.oval(x, y, (0.8 + 4 * h(8) ** 3) * k, undefined, 6), { col: j % 3 ? "#ffd98a" : "#eeeaff", a1: here * (0.5 + 0.5 * Math.sin(t * 9 + j)), add: 0.6, wob: 0 });
      }
    }
    for (let i = 0; i < 3; i++) {
      const age = t - 2.2 - 0.07 * i;
      if (age < 0 || age > 0.6) continue;
      const [x, y, k] = cam.at(loop(i, t).pts[Math.floor(N * (i === 1 ? 0.2 : 0.4))]), r = 90 * k * Math.sin(Math.PI * age / 0.6);
      for (const [dx, dy] of [[1, 0], [0, 1]]) P.line([[x - dx * r, y - dy * r], [x, y], [x + dx * r, y + dy * r]], [0, 5 * k, 0], "#fff6dc", { add: 0.7, wob: 0 });
      P.fill(K.oval(x, y, 9 * k), { col: [1.6, 1.4, 0.9], add: 1, soft: 14 * k, wob: 0 });
    }
  }, sheet);
  F.cels((P) => K.dust(P, t, { n: 90, big: 11, seed: 61, speed: -0.8, k: 0.85 * smooth(CUT, CUT + 0.3, t), avoid: [660, 320, 300] }));
  return { ...K.LOOK, bloom: 0.5, knee: 0.92, vig: 0.6, fringe: 0.002 + 0.006 * hit, zoomBlur: 0.035 * hit, zoomAt: [0.5, 0.46] };
}
