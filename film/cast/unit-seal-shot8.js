// Refused spears stop dead and break black into the sea; each of three gold ones is let through and lights the armour. The thing leans down to fill the sky.
import { back } from "./unit-seal.js";
import { angel, SKYLINE } from "./unit-seal-enemy.js";
import { keep } from "./hero-kit.js";
import { LOOK, oval } from "./unit-seal-kit.js";
import { burst, hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const HZ = 590; // the sea's horizon on screen: it stays while the face comes down behind it
const CY = 650, FOC = 600, ZC = 1.9, RAD = 1.0; // the ceiling: its vanishing line, the lens, where it is pressed down
const press = (x, z, b) => 1 - b * Math.exp(-(x * x + (z - ZC) * (z - ZC)) / (RAD * RAD));
const proj = (x, z, b) => [640 + (FOC * x) / z, CY - (FOC * press(x, z, b)) / z];

// uTex: the angel as painted. It tips forward over us: the higher a point, the nearer and larger. uB.x lean, uB.y roll, uB.z drop
const LEAN = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), piv = vec2(660, 760), d = p - piv - vec2(0, uB.z);
  float c = cos(uB.y), s = sin(uB.y); d = mat2(c, s, -s, c) * d;
  float up = clamp(-d.y / 720., 0., 1.4);
  d.x /= 1. + uB.x * up; d.y /= 1. + .45 * uB.x * up;
  vec2 uv = (piv + d) / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 col = texture(uTex, uv).rgb;
  col *= (1. - .5 * uB.x * smoothstep(250., HZ_, p.y)) * (.78 - .12 * smoothstep(420., 40., p.y));
  col *= 1. - .25 * smoothstep(.2, .55, dot(col, vec3(.3, .55, .15)));
  o = vec4(col, 1);
}`;
const SHORE = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet();
  if (p.y < HZ_) {
    vec3 a = town(p, vec3(0), HZ_, .9), b = town(p, vec3(1), HZ_, .9);
    o = vec4(a, 1. - clamp(b.g - a.g, 0., 1.)); return;
  }
  float y = p.y - HZ_;
  vec2 m = vec2(p.x + 14. * (noise(vec2(p.x * .012, y * .16 - uT * .8)) - .5) * min(y / 30., 2.), HZ_ - 6. - y * 2.6);
  vec2 uv = m / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 refl = texture(uTex, uv).rgb;
  vec3 c = mix(vec3(.17, .006, .02), vec3(.022, .0, .008), smoothstep(0., 130., y)) + refl * vec3(.55, .07, .09) * exp(-y / 170.);
  c += vec3(.75, .12, .08) * smoothstep(.73, .84, noise(vec2(p.x * .011 + uT * .2, pow(y, .62) * 3.3))) * exp(-y / 62.);
  c += vec3(1.1, .5, .08) * smoothstep(.62, .9, noise(vec2(p.x * .009, y * .22 - uT * 2.))) * exp(-pow((p.x - 640.) / 430., 2.)) * uK * exp(-y / 90.);
  c += vec3(.9, .2, .18) * smoothstep(1.6, .2, abs(y - 1.));
  o = vec4(c, 1);
}`;
// an opened cell is a real hole: the sky as painted before the field and the spears, a fifth brighter. uA uB uC: its corners on screen
const HOLE = `
uniform sampler2D uTex; uniform vec4 uV0, uV1, uV2;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), v[6] = vec2[6](uV0.xy, uV0.zw, uV1.xy, uV1.zw, uV2.xy, uV2.zw);
  float in_ = 0.;
  for (int i = 0, j = 5; i < 6; j = i++) if ((v[i].y > p.y) != (v[j].y > p.y) && p.x < (v[j].x - v[i].x) * (p.y - v[i].y) / (v[j].y - v[i].y) + v[i].x) in_ = 1. - in_;
  o = vec4(texture(uTex, vUv).rgb * 1.2, 1) * in_;
}`;
// the field overhead: hexagons on a ceiling seen from below, sagging toward us by uB.x
const DOME = `
float H(vec2 w) { return 1. - uB.x * exp(-dot(w - vec2(0, ${ZC}), w - vec2(0, ${ZC})) / ${(RAD * RAD).toFixed(2)}); }
void main() {
  vec2 p = sheet(); float hy = ${CY}. - p.y; if (hy < 12.) discard;
  float z = ${FOC}. / hy, x = 0.;
  for (int i = 0; i < 9; i++) { x = (p.x - 640.) * z / ${FOC}.; z = mix(z, ${FOC}. * H(vec2(x, z)) / hy, .62); }
  vec2 w = vec2(x, z), h = w * 4.3; vec2 a = mod(h, vec2(1, 1.732)) - vec2(.5, .866), b = mod(h - vec2(.5, .866), vec2(1, 1.732)) - vec2(.5, .866);
  vec2 g = dot(a, a) < dot(b, b) ? a : b, id = floor((h - g) * 2. + .5); vec2 ag = abs(g);
  float m = max(ag.x, dot(ag, vec2(.5, .866))), fw = fwidth(m) + 1e-4;
  float edge = 1. - smoothstep(.022, .022 + fw * 1.4, .5 - m);
  float sag = 1. - H(w), far = smoothstep(6.4, 2.6, z);
  vec3 c = vec3(1.2, .3, .01) * edge * (.2 + 2.3 * sag * sag) * far;
  c += vec3(.3, .05, .0) * sag * far * (.03 + .5 * smoothstep(.3, .5, m));
  c += vec3(1.1, .4, .04) * step(.965, hash(id + floor(uT * 9.) * 13.)) * step(m, .42) * far * (.08 + .6 * sag);
  float d = length((w - vec2(0, ${ZC})) * vec2(1., 1.));
  float ring = abs(fract(d / .34 + .5) - .5) * .34, fr = fwidth(d) + 1e-4;
  c += vec3(1.7, .62, .04) * (1. - smoothstep(fr * 1.2, fr * 2.8, ring)) * smoothstep(1.55, .5, d) * step(.2, d) * min(1., uB.x * 2.6) * far;
  o = vec4(c * uK * .4, 0);
}`;

// refused spears: where on the screen their tip meets the field, when, three to five round each one let through
const REFUSED = [
  [160, 165, 0.02], [500, 262, 0.1], [1150, 140, 0.16],
  [190, 320, 0.24], [455, 130, 0.3], [330, 350, 0.4],
  [1130, 282, 0.55, 1.5], [830, 290, 0.64], [1080, 100, 0.72], [760, 150, 0.8], [1210, 340, 0.86],
  [560, 120, 0.98], [260, 110, 1.04], [700, 270, 1.12], [960, 120, 1.2],
];
// let through: when its hexagon opens, where on the screen, and the place on the armour it lands
const GOLD = [[0.2, 320, 262, 468, 540], [0.65, 958, 254, 822, 530], [1.1, 540, 190, 572, 470]];
const SLIDE = 0.27, THRU = [-0.08, 0.15], LEN = 240;
const FALL = 1700;
const VP = [640, -1100];
const toward = (x, y) => Math.atan2(VP[1] - y, VP[0] - x);
const under = (px, py, b) => { let z = 1.6, x = 0; for (let i = 0; i < 12; i++) { x = ((px - 640) * z) / FOC; z = mix(z, (FOC * press(x, z, b)) / (CY - py), 0.6); } return [x, z]; };

function black(P, x, y, ang, s) {
  const c = Math.cos(ang) * s, sn = Math.sin(ang) * s, at = (a) => a.map(([d, w, k]) => [x + c * d - sn * w, y + sn * d + c * w, k ?? 1]);
  const head = at([[0, 0], [96, -17], [196, -34], [318, -66], [262, -22], [330, -13], [1500, -5], [1500, 5], [330, 13], [262, 22], [318, 66], [196, 34], [96, 17]]);
  P.fill(head, { col: "#060209", ink: "#000000", inkW: 6 * s, wob: 0.3 });
  P.line(at([[318, -66], [196, -34], [96, -17], [4, 0]]), [s, 5 * s, 4 * s, s], "#6e101c", { wob: 0 });
}

function shatter(P, x, y, ang, s, a, seed) {
  const c = Math.cos(ang), sn = Math.sin(ang);
  const piece = (d, shape, i) => {
    const side = hash(seed + i * 7) - 0.5, v = 130 + 230 * hash(seed + i), th = Math.PI * 1.5 + side * 3.6 + (i % 2 ? 0.5 : -0.5), out = v * s * outCubic(Math.min(1, a * 2.4));
    const fall = (u) => y + sn * d * s + Math.sin(th) * out * 0.6 + FALL * (0.7 + 0.5 * hash(seed + i + 4)) * u * u;
    const X = x + c * d * s + Math.cos(th) * out, sea = HZ + 16 + 60 * hash(seed + i + 9), Y = fall(a), r = ang + side * 12 * a, cr = Math.cos(r) * s, sr = Math.sin(r) * s;
    if (Y < sea) {
      const q = shape.map(([u, w]) => [X + u * cr - w * sr, Y + u * sr + w * cr, 1]);
      P.fill(q, { col: "#08030a", ink: "#000000", inkW: 4 * s, wob: 0.4 });
      P.line([q[0], q[1], q[2]], [0, 2.6 * s, 0], "#5a0c16", { wob: 0 });
      return;
    }
    let hit = a;
    while (hit > 0 && fall(hit) > sea) hit -= 1 / 48;
    const u = (a - hit) / 0.3;
    if (u < 0 || u > 1) return;
    const k = 1 - u, R = (14 + 70 * u) * s;
    P.line(Array.from({ length: 13 }, (_, j) => [X + R * Math.cos(j * 0.5236), sea + R * 0.2 * Math.sin(j * 0.5236)]), [2.6 * k, 2.6 * k], "#7a1420", { a1: k, wob: 0 });
    for (const m of [-1, 0, 1]) P.line([[X + m * 9 * s, sea], [X + m * 22 * s * (1 + u), sea - 70 * s * Math.sin(u * 3) * (m ? 0.7 : 1)]], [9 * s * k, 0], "#08030a", { wob: 0 });
  };
  piece(20, [[-70, 0], [20, -34], [52, 4], [8, 22]], 0);
  piece(150, [[-60, -20], [44, -52], [20, 0], [-30, 16]], 1);
  piece(170, [[-48, 30], [58, 46], [40, 4], [-10, -4]], 2);
  piece(330, [[-95, -9], [80, -13], [62, 12], [-70, 14]], 3);
  piece(540, [[-110, -10], [100, -7], [120, 8], [-90, 11]], 4);
}
// the accepted spear, the only gold in the shot, its middle at (x, y) heading along (dx, dy). What has passed the hole's
// plane (`plane` px from the tail) is on our side and drawn larger; side picks that part (1), the rest (-1) or all (0)
function lance(P, x, y, dx, dy, k, plane, side = 0) {
  const lo = side > 0 ? Math.max(0, plane) : 0, hi = side < 0 ? Math.min(LEN, plane) : LEN;
  if (hi - lo < 2 || k < 0.03) return;
  const us = [...new Set([lo, ...[0, 40, 80, 120, 146, 160, 178, 202, 224, LEN].filter((u) => u > lo && u < hi), hi])].sort((a, b) => a - b);
  const half = (u) => (u <= 40 ? mix(13, 5, u / 40) : u <= 146 ? 5 + 3 * ((u - 40) / 106) : u <= 160 ? mix(8, 25, (u - 146) / 14) : 25 * (1 - (u - 160) / (LEN - 160))) * (1 + 0.95 * smooth(0, 90, u - plane));
  const at = (u, w) => { const d = (u - LEN / 2) * k; return [x + dx * d - dy * w * k, y + dy * d + dx * w * k, 1]; };
  P.line(us.map((u) => at(u, 0)), us.map((u) => half(u) * 2.2 * k), [1.1, 0.66, 0.03], { add: 1, soft: 16 * k + 2, a1: 0.7, wob: 0 });
  const q = [...us.map((u) => at(u, -half(u))), ...us.slice().reverse().map((u) => at(u, half(u)))];
  P.fill(q, { col: [2.6, 1.6, 0.16], col2: [1.3, 0.7, 0.02], grad: [...at(LEN, 0).slice(0, 2), ...at(0, 0).slice(0, 2)], hard: 0.3, ink: "#1a0c02", inkW: 3.4 * k, wob: 0 });
  if (hi - lo > 30) P.line(us.map((u) => at(u, 0)), us.map((u, i) => (i && i < us.length - 1 ? 6 * k : 0)), [3, 2.9, 1.8], { wob: 0 });
}
const round = (q, f) => { const n = q.length - 1, u = (((f % 1) + 1) % 1) * n, i = Math.floor(u); return [mix(q[i][0], q[i + 1][0], u - i), mix(q[i][1], q[i + 1][1], u - i), 1]; };
const hexOn = (x, z, r, b, rot = 0) => Array.from({ length: 7 }, (_, i) => [...proj(x + r * Math.cos(rot + i * 1.0472), z + r * Math.sin(rot + i * 1.0472), b), 1]);
export function shot8(F, t) {
  if (!F.air.UL8_DOME) {
    const fix = (s) => s.replaceAll("HZ_", `${HZ}.`);
    F.shader("UL8_LEAN", fix(LEAN)); F.shader("UL8_SHORE", SKYLINE + fix(SHORE)); F.shader("UL8_DOME", DOME); F.shader("UL8_HOLE", HOLE);
  }
  const lean = smooth(0.0, 1.35, t), heave = smooth(0.15, 1.4, t) ** 1.2;
  const bend = 0.16 + 0.34 * heave + 0.07 * REFUSED.reduce((v, [, , t0]) => v + (t > t0 ? Math.exp(-(t - t0) * 9) * 0.25 : 0), 0);
  for (const [, , t0] of REFUSED) if (t >= t0 && t < t0 + 0.25) { const k = 6 * Math.exp(-(t - t0) * 22); F.jolt = [F.jolt[0] + k * (hash(t0 * 50 + t * 24) - 0.5), F.jolt[1] + k * (hash(t0 * 90 + t * 24) * 2)]; }
  angel(F, t, { open: 1, size: [750 / 410, -32, -309], roll: 0.36, cam: { x: mix(700, 748, lean), y: mix(345, 205, lean), zoom: mix(1.0, 1.42, lean) } });
  F.sky("UL8_LEAN", { t, tex: keep(F).tex, b: [0.55 * lean, -0.085 * lean, 46 * lean, 0] });
  const sky = keep(F);
  F.sky("UL8_SHORE", { t, tex: sky.tex, k: 0.45 + 0.55 * ramp(0.1, 1.2, t), blend: "over" });
  F.sky("UL8_DOME", { t, b: [bend, 0, 0, 0], k: 0.95, blend: "add" });
  const gates = GOLD.map(([t0, gx, gy, lx, ly]) => {
    const a = t - t0, [x, z] = under(gx, gy, 0.4), h = proj(x, z, bend), open = outCubic(ramp(-0.2, -0.06, a)) * (1 - smooth(SLIDE, SLIDE + 0.18, a));
    return { a, h, lx, ly, open, out: hexOn(x, z, 0.27, bend), hole: hexOn(x, z, 0.21 * open, bend, open * 1.0472) };
  });
  for (const { open, hole } of gates) {
    if (open <= 0.01) continue;
    const v = hole.slice(0, 6).flatMap(([x, y]) => [x + F.jolt[0], y + F.jolt[1]]);
    F.g.draw(F.air.UL8_HOLE, F.paint, { uTex: sky.tex, uV0: v.slice(0, 4), uV1: v.slice(4, 8), uV2: v.slice(8) }, "over");
  }

  F.cels((P) => {
    for (let i = 0; i < 130; i++) {
      const x = 7 * hash(i + 2) - 3.5, z = 2.7 + 2.6 * hash(i + 41), t0 = -0.2 + 1.7 * hash(i + 77), a = t - t0, [px, py] = proj(x, z, bend), s = 1 / z;
      if (a < 0) { if (a > -0.3) P.line([[px, py + 900 * a * s - 120 * s], [px, py + 900 * a * s]], [0, 9 * s], "#06020a", { wob: 0 }); continue; }
      if (a < 0.3) {
        const r = (16 + 60 * a) * s, f = 1 - a / 0.3;
        P.fill(oval(px, py, r * 1.6, r * 0.5, 6), { col: "#4a060e", a1: f, wob: 0 });
        for (let j = 0; j < 3; j++) { const th = -0.4 - 1.2 * j + hash(i + j), d = r * 2 + 260 * a * s; P.line([[px + Math.cos(th) * d * 0.5, py + Math.sin(th) * d * 0.5 + 500 * a * a], [px + Math.cos(th) * d, py + Math.sin(th) * d + 500 * a * a]], [8 * s * f, 0], "#06020a", { wob: 0 }); }
      }
    }
    REFUSED.forEach(([sx, sy, t0, k = 1], i) => {
      const a = t - t0, [x, z] = under(sx, sy, 0.4), [px, py] = proj(x, z, bend), s = (1.22 * k) / z, ang = toward(px, py);
      if (a < 0) {
        if (a < -0.62) return;
        const d = -a * 960 * (0.6 + 0.4 * s), bx = px + Math.cos(ang) * d, by = py + Math.sin(ang) * d;
        black(P, bx, by, ang, s);
        return;
      }
      const f = 1 - smooth(0.3, 0.6, a);
      if (f > 0) {
        P.fill(hexOn(x, z, 0.15 * k, bend, i).slice(0, 6), { col: "#4e0710", a1: 0.92 * f, wob: 0 });
        P.line(hexOn(x, z, 0.15 * k, bend, i), [3.4 * s, 3.4 * s], "#8a1620", { a1: f, wob: 0 });
        P.fill(hexOn(x, z, 0.068 * k, bend, i).slice(0, 6), { col: "#030004", a1: f, wob: 0 });
      }
      // the one that breaks beside an open cell is struck white at the point
      const hit = a - 2.5 / 24;
      if (k > 1 && hit >= 0 && hit < 0.17) { const f = 1 - hit / 0.17; burst(P, hit, px, py, 14, 700, [2.8, 0.5, 0.2], 7); P.fill(oval(px, py, 70 - 20 * f), { col: [1.6 * f, 0.5 * f, 0.3 * f], add: 1, soft: 34, wob: 0 }); }
      if (a < 2.5 / 24) black(P, px, py, ang, s * 1.05);
      else shatter(P, px, py, ang, s * 1.1, a - 2.5 / 24, i * 31);
    });
    const hot = GOLD.reduce((v, [t0]) => v + (t >= t0 + SLIDE ? Math.exp(-(t - t0 - SLIDE) * 7) : 0), 0);
    const lit = GOLD.filter(([t0]) => t >= t0 + SLIDE).length / 3;
    P.with((x, y) => [640 + (x - 640) * 0.78, 720 + (y - 780) * 0.78, 0.78], () => {
      back(P, { t, n: 6 });
      const rim = (q, w, k) => { for (const m of [1, -1]) P.line(q.map(([x, y]) => [640 + (x - 640) * m, y]), [0, w, w, 0], [1.6 * k, (m < 0 ? 0.75 : 0.95) * k, 0.12 * k], { wob: 0 }); };
      const k = 0.22 + 0.2 * lit + 0.25 * Math.min(1, hot);
      rim([[356, 300], [376, 196], [446, 232], [500, 340]], 9, k);
      rim([[262, 608], [300, 500], [430, 446], [552, 452]], 8, k);
      rim([[544, 300], [524, 270], [590, 226], [640, 214]], 6, k);
    });
    gates.forEach(({ a, h: [hx, hy], lx, ly, open, out, hole }) => {
      const d = Math.hypot(lx - hx, ly - hy), dx = (lx - hx) / d, dy = (ly - hy) / d;
      const off = a < THRU[0] ? -55 - (THRU[0] - a) * 900 : mix(-55, 62, ramp(...THRU, a)), plane = LEN / 2 - off;
      const x = hx + dx * off, y = hy + dy * off, passing = a > -0.42 && a < THRU[1];
      if (passing) lance(P, x, y, dx, dy, 1, plane, -1);
      if (open > 0.01) {
        for (let j = 0; j < 6; j++) P.line([out[j], hole[(j + 5) % 6]], [2.4, 2.4], [1.5, 0.9, 0.08], { a1: open, wob: 0 });
        P.line(hole, [5, 5], [2.1, 1.2, 0.06], { a1: open, wob: 0 });
        P.line(out, [6, 6], [1.9, 1.05, 0.04], { a1: open, wob: 0 });
        const run = ramp(THRU[0] - 0.03, THRU[1] + 0.05, a);
        if (run > 0 && run < 1) P.line([0, 0.04, 0.08, 0.12, 0.16].map((v) => round(hole, run - v)), [0, 6, 8, 5, 0], [3, 2.7, 1.3], { wob: 0 });
      }
      if (passing) lance(P, x, y, dx, dy, 1, plane, 1);
      else if (a >= THRU[1] && a < SLIDE) {
        const u = outCubic((a - THRU[1]) / (SLIDE - THRU[1])), at = [mix(x, lx, u), mix(y, ly, u)];
        lance(P, ...at, dx, dy, 1 - u, plane);
        P.fill(oval(...at, 6 + 6 * u), { col: [3, 2.4, 0.9], wob: 0 });
      }
      const b = a - SLIDE;
      if (b < 0) return;
      const f = Math.exp(-b * 9), R = 16 + 110 * outCubic(b * 2), k = 1 - smooth(0.1, 0.5, b);
      P.fill(oval(lx, ly, 34 + 60 * f), { col: [1.0 + f, 0.6 + 0.6 * f, 0.04], add: 1, soft: 44, a1: 0.45 + 0.55 * f, wob: 0 });
      P.fill(oval(lx, ly, 11 + 8 * f), { col: [3, 2.4, 0.8], wob: 0 });
      if (k > 0) P.line(Array.from({ length: 33 }, (_, j) => [lx + R * Math.cos(j * 0.19635), ly + R * 0.55 * Math.sin(j * 0.19635)]), [4.4 * k, 4.4 * k], [2.4, 1.6, 0.3], { a1: k, soft: 2, wob: 0 });
    });
    const u = t - 0.62;
    if (u > 0 && u < 0.8) {
      const x = 1180 + 120 * u, y = -130 + 1000 * u, r = 2.2 + 2.6 * u, c = Math.cos(r), s = Math.sin(r);
      const q = [[-190, -10], [40, -84], [170, -20], [60, 8], [110, 70], [-30, 34]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c, 1]);
      P.fill(q, { col: "#06020a", ink: "#000000", inkW: 5, soft: 5, wob: 1 });
      P.line(q.slice(0, 3), [0, 5, 0], "#5a0c16", { soft: 3, wob: 0 });
    }
  });
  return { ...LOOK, bloom: 0.5, vig: 0.44, zoomBlur: 0.012 * inCubic(lean) };
}
