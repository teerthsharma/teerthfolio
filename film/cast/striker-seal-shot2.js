// The field from above at night: a relief of hills and lakes under the moon; a slab of black glass slams over the middle.
// Also the land my shots share: each hollow with its own coast, the heights, the camera over it (shots 5 and 7 import these).
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { eyes } from "./striker-seal.js";
import { HOLLOWS, LEVEL, LOOK, loop, pane, WINDOW } from "./striker-seal-kit.js";

export const DROP = 0.95;
export const AMP = 215;

const COAST = [
  [1.08, 0.96, 0.14, 1.0, 0.06, 0.4, -0.4, 1.9, 0.42, 0.05],
  [1.25, 0.8, 0.07, 2.2, 0.05, 4.0, 0.62, 0.55, 0.2, 0.045],
  [0.98, 1.02, 0.05, 0.3, 0.2, 0.7, 0.16, 2.6, 0.3, 0.05],
  [1.14, 0.92, 0.16, 4.2, 0.07, 1.2, -0.46, 4.7, 0.5, 0.05],
  [1, 1, 0, 0, 0, 0, 0, 0, 1, 0], // the last one is round: it is the ball's own outline
  ...HOLLOWS.slice(5).map((_, i) => [1 + 0.45 * (hash(i + 3) - 0.4), 1 - 0.25 * hash(i + 9), 0.2 * hash(i + 1), 6 * hash(i + 2), 0.16 * hash(i + 4), 6 * hash(i + 5), 0.6 * (hash(i + 6) - 0.35), 6 * hash(i + 7), 0.3, 0.06]),
];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function shore(i, k = 1, n = 96) {
  const [x, y, r] = HOLLOWS[i], [sx, sy, h2, p2, h3, p3, bump, ab, wb, det] = COAST[i];
  return Array.from({ length: n }, (_, j) => {
    const a = (j / n) * 6.2832, m = r * k * (1 + h2 * Math.sin(2 * a + p2) + h3 * Math.sin(3 * a + p3) + bump * Math.exp(-((wrap(a - ab) / wb) ** 2)) + det * (0.6 * Math.sin(7 * a + p2) + 0.4 * Math.sin(13 * a + p3)));
    return [x + sx * m * Math.cos(a), y + sy * m * Math.sin(a)];
  });
}

const f = (v) => v.toFixed(3);
const HEIGHT = glsl`
float crest(vec2 p) { float s = 0., a = .55, w = 1.; for (int i = 0; i < 5; i++) { float n = 1. - abs(noise(p) * 2. - 1.); n *= n; s += a * n * w; w = clamp(n * 1.7, 0., 1.); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 5.7; a *= .46; } return s; }
float lake(vec2 g, vec3 h, vec2 st, vec4 w, vec4 b) {
  vec2 q = (g - h.xy) / st; float a = atan(q.y, q.x), e = atan(sin(a - b.y), cos(a - b.y)) / b.z;
  return length(q) / (h.z * (1. + w.x * sin(2. * a + w.y) + w.z * sin(3. * a + w.w) + b.x * exp(-e * e) + b.w * (.6 * sin(7. * a + w.y) + .4 * sin(13. * a + w.w))));
}
void main() {
  vec2 g = vUv * vec2(2680, 1900) - vec2(700, 600);
  float d = 99., id = 15., v;
${HOLLOWS.map(([x, y, r], i) => { const [sx, sy, h2, p2, h3, p3, bump, ab, wb, det] = COAST[i]; return `  v = lake(g, vec3(${f(x)}, ${f(y)}, ${f(r)}), vec2(${f(sx)}, ${f(sy)}), vec4(${f(h2)}, ${f(p2)}, ${f(h3)}, ${f(p3)}), vec4(${f(bump)}, ${f(ab)}, ${f(wb)}, ${f(det)})); if (v < d) { d = v; id = ${i}.; }`; }).join("\n")}
  vec2 w = g + 100. * (vec2(fbm(g * .005), fbm(g * .005 + 31.)) - .5);
  float range = smoothstep(.34, .7, noise(w * .0021 + 4.));
  float peak = crest(w * .0033 + 2.);
  float m = ${f(LEVEL)} + .035 + peak * (.14 + peak) * (.3 + .8 * range) + .09 * noise(w * .0085) * noise(w * .0085) + .03 * noise(g * .016);
  float h = d < 1. ? ${f(LEVEL)} - .012 - (1. - d) * .2 : mix(${f(LEVEL)} + (d - 1.) * .1, m, smoothstep(1.04, 1.85, d));
  o = vec4(h, d, id, 1);
}`;

// uEye: the point looked at, distance, tilt from straight down. uLens: focal, screen centre, 1 = only what is known.
const LAND = glsl`
uniform sampler2D uTex;
uniform vec4 uEye, uLens, uWin, uLit, uGlow; uniform vec2 uFive;
uniform float uPitch; // 0..1: the markings outside the window stand out as a pitch's
const float A = ${f(AMP)}, LV = ${f(LEVEL)};
const vec4 W = vec4(${WINDOW.map(f).join(", ")});
const vec3 MOON = normalize(vec3(-.66, -.5, .4));
vec4 map(vec2 g) { vec2 uv = (g + vec2(700, 600)) / vec2(2680, 1900); uv = 1. - abs(1. - mod(uv, 2.)); return texture(uTex, uv); }
float hh(vec2 g) { return map(g).r; }
float top(vec2 g) { return max(hh(g), LV) * A; }
vec3 sky(vec3 d, vec2 p) {
  float up = clamp(d.z * 4. + .12, 0., 1.);
  vec3 c = mix(vec3(.02, .09, .3), vec3(.002, .004, .02), up);
  vec2 q = p - vec2(214, 104); float r = length(q);
  c += vec3(.75, .93, 1.15) * smoothstep(34., 32., r) * (.8 + .2 * fbm(q * .07)) + vec3(.05, .2, .55) * exp(-r * .016);
  c += vec3(.6, .8, 1.) * step(.9965, hash(floor(p / 3.))) * up;
  return c + vec3(.01, .05, .16) * smoothstep(.45, .8, fbm(vec2(p.x * .004 - uT * .08, p.y * .016)));
}
vec4 cellEdge(vec2 g) {
  vec2 c = g - vec2(650, 300); float ring = length(c) - 135.;
  float right = step(0., c.x), low = step(0., c.y);
  float k1 = length(g - vec2(668, 128)) - 24., k2 = length(g - vec2(630, 505)) - 28., k3 = length(g - vec2(318, 326)) - 34., k4 = length(g - vec2(985, 274)) - 34.;
  if (k1 < 0.) right = 0.; if (k2 < 0.) right = 1.; if (k3 < 0.) low = 0.; if (k4 < 0.) low = 1.;
  float seam = abs(ring);
  if (ring > 0.) seam = min(seam, min(k1 < 0. || k2 < 0. ? min(abs(k1), abs(k2)) : abs(c.x), k3 < 0. || k4 < 0. ? min(abs(k3), abs(k4)) : abs(c.y)));
  float id = ring < 0. ? 4. : right + 2. * low;
  vec2 mid = id > 3.5 ? vec2(650, 300) : vec2(right > .5 ? 930. : 390., low > .5 ? 440. : 190.);
  return vec4(id, seam, mid);
}
void main() {
  vec2 p = sheet(), q = p - uLens.yz;
  float cs = cos(uEye.w), sn = sin(uEye.w);
  vec3 C = vec3(uEye.x, uEye.y + uEye.z * sn, uEye.z * cs);
  vec3 d = normalize(vec3(0, -sn, -cs) * uLens.x + vec3(q.x, q.y * cs, -q.y * sn));
  if (d.z > -.035) { o = vec4(sky(d, p) * uK, 1); return; }
  float s = max(0., (C.z - A * 1.9) / -d.z), was = s; bool hit = false;
  for (int i = 0; i < 150; i++) {
    vec3 x = C + d * s; float gap = x.z - top(x.xy);
    if (gap < 0.) { hit = true; break; }
    was = s; s += max(2.5 + s * .0022, gap * .34);
    if (s > 7000.) break;
  }
  if (!hit) { o = vec4(sky(d, p) * uK, 1); return; }
  for (int i = 0; i < 6; i++) { float m = .5 * (was + s); vec3 x = C + d * m; if (x.z < top(x.xy)) s = m; else was = m; }
  vec3 P = C + d * s; vec2 g = P.xy;
  vec4 M = map(g); float h = M.r, lakeD = M.g, px = s / uLens.x;
  float e = max(2., px * 1.2);
  float hx0 = hh(g - vec2(e, 0)), hx1 = hh(g + vec2(e, 0)), hy0 = hh(g - vec2(0, e)), hy1 = hh(g + vec2(0, e));
  vec3 n = normalize(vec3((hx0 - hx1) * A / (2. * e), (hy0 - hy1) * A / (2. * e), 1));
  float sh = 1.;
  for (int i = 1; i < 22; i++) { vec3 x = P + MOON * (6. + float(i * i) * .9); sh = min(sh, clamp((x.z - top(x.xy)) * .18 + 1., 0., 1.)); }
  float wet = step(h, LV);
  vec3 c;
  if (wet < .5) {
    float diff = dot(n, MOON) * sh, high = smoothstep(.36, .9, h);
    float round_ = h - .25 * (hh(g - vec2(20, 0)) + hh(g + vec2(20, 0)) + hh(g - vec2(0, 20)) + hh(g + vec2(0, 20)));
    c = mix(vec3(.004, .009, .04), vec3(.012, .04, .16), smoothstep(-.1, .2, dot(n, MOON)));
    c = mix(c, mix(vec3(.018, .085, .34), vec3(.05, .24, .72), high), smoothstep(.24, .31, diff));
    c = mix(c, mix(vec3(.04, .2, .62), vec3(.24, .62, 1.05), high), smoothstep(.56, .62, diff));
    c = mix(c, vec3(.7, .95, 1.15), smoothstep(.76, .81, diff) * high);
    c *= 1. - .55 * smoothstep(.0, .035, -round_);
    c += mix(vec3(.006, .04, .16), vec3(.2, .6, 1.1), sh * high) * smoothstep(.012, .03, round_);
    float band = abs(fract(h * 11.) - .5), wd = max(fwidth(h) * 11., .02);
    c += vec3(.008, .05, .2) * (1. - smoothstep(wd * .6, wd * 1.6, band)) * (.35 + .65 * (1. - high));
    c += vec3(.01, .11, .34) * exp(-max(0., lakeD - 1.) * 9.);
  } else {
    float depth = LV - h;
    vec2 rip = vec2(noise(g * vec2(.035, .09) + vec2(uT * .7, -uT)), noise(g * vec2(.04, .08) - vec2(uT * .6, uT * .4) + 9.)) - .5;
    vec3 rn = normalize(vec3(rip * .2, 1)), rd = reflect(d, rn);
    float seen = 1.;
    for (int i = 1; i < 18; i++) { vec3 x = P + rd * float(i * i) * 1.4; if (x.z < hh(x.xy) * A - 1.) { seen = .15; break; } }
    c = mix(vec3(.03, .3, .72), vec3(.004, .035, .17), smoothstep(.0, .13, depth));
    c = mix(c, vec3(.05, .24, .62), seen * .45 * smoothstep(.25, .9, noise(g * vec2(.006, .022) + vec2(uT * .25, -uT * .12))));
    c = mix(c, c * .45, 1. - seen);
    vec3 ml = normalize(vec3(-.26, -.56, .74));
    float lobe = max(0., dot(rd, ml));
    c += (vec3(.16, .5, 1.) * pow(lobe, 14.) * .5 + vec3(.9, 1.2, 1.4) * pow(lobe, 120.) * step(.5, noise(g * vec2(.09, .2) + vec2(uT * 1.6, uT)))) * seen;
    c += vec3(.02, .16, .5) * step(.86, fract(lakeD * 5.5 + uT * .45)) * smoothstep(.35, .95, lakeD) * .55;
    float w = max(fwidth(lakeD), .004);
    c += vec3(.4, 1., 1.45) * smoothstep(1. - w * 3.5, 1. - w, lakeD) + vec3(.03, .2, .6) * smoothstep(.8, 1., lakeD);
  }
  float mist = smoothstep(.52, .3, h) * smoothstep(.45, .75, fbm(g * .006 + vec2(uT * .22, -uT * .05)));
  c = mix(c, vec3(.02, .1, .3), mist * .42 * (1. - wet * .6));
  c *= .72 + .45 * smoothstep(.32, .68, noise(g * .0022 + vec2(uT * .16, uT * .05)));
  c *= mix(1.55, .62, smoothstep(160., 1300., length((p - vec2(200, 40)) * vec2(1, 1.3))));
  c += vec3(.006, .04, .13) * exp(-length(p - vec2(230, 90)) * .0035);
  vec2 b = abs(g - vec2(640, 325)) - vec2(760, 400) + vec2(20, 55) * uPitch;
  float chalk = abs(max(b.x, b.y));
  if (max(b.x, b.y) < 0.) {
    chalk = min(chalk, min(abs(g.x - 640.), abs(length(g - vec2(640, 325)) - (215. + 105. * uPitch))));
    vec2 bx = vec2(760. - 20. * uPitch - abs(g.x - 640.), abs(g.y - 325.));
    chalk = min(chalk, bx.y < 230. ? abs(bx.x - 250.) : 1e4);
    chalk = min(chalk, bx.x < 250. ? abs(bx.y - 230.) : 1e4);
  }
  c += (vec3(.16, .5, .95) * smoothstep(3.2 + px, 3.2 - px, chalk) + vec3(.01, .09, .3) * exp(-chalk * .09)) * .6;
  c += vec3(.5, .82, 1.) * smoothstep(5.5 + px, 5.5 - px, chalk) * uPitch;
  vec2 mid = .5 * (W.xy + W.zw), half_ = .5 * (W.zw - W.xy);
  if (uWin.y > 0.) {
    vec3 up = P + MOON * max(0., uWin.x - P.z) / MOON.z * vec3(.3, .3, 1);
    vec2 a = abs(up.xy - mid) - half_; float soft = 8. + max(0., uWin.x - A) * .25;
    c *= 1. - .82 * uWin.y * smoothstep(soft, -soft, max(a.x, a.y));
  }
  vec2 a = abs(g - mid) - half_; float sd = length(max(a, 0.)) + min(max(a.x, a.y), 0.);
  if (uWin.z > 0.) {
    float R = 620. * (1. - exp(-uWin.z * 4.)), x = (sd - R) / (13. + 60. * uWin.z), fade = 1. - smoothstep(.1, .65, uWin.z);
    c = c * (1. + 2.2 * exp(-x * x) * fade) + vec3(.2, .65, 1.1) * exp(-x * x * 5.) * fade;
    c += vec3(.02, .2, .6) * exp(-max(sd, 0.) * .03) * exp(-uWin.z * 3.);
  }
  if (uLens.w > .5) {
    float band = abs(fract(h * 11.) - .5), wd = max(fwidth(h) * 11., .025);
    float ln = 1. - smoothstep(wd * .7, wd * 1.7, band);
    vec3 guess = vec3(.002, .008, .034) + c * .13 + vec3(.022, .13, .46) * ln * step(.34, fract((g.x + g.y) * .028 - uT * .5));
    guess += vec3(.02, .12, .4) * smoothstep(4. + px, 4. - px, chalk) * step(.4, fract((g.x - g.y) * .02 + uT * .6));
    if (sd < 0.) {
      vec4 cell = cellEdge(g); int i = int(cell.x + .5);
      float lit = i < 4 ? uLit[i] : uFive.x, glow = i < 4 ? uGlow[i] : uFive.y;
      float far = cell.x > 3.5 ? 140. : 620.;
      float open = lit <= 0. ? 0. : clamp((lit * far * 1.25 - length(g - cell.zw)) / 30., 0., 1.);
      vec2 net = abs(fract(g / 55.) - .5) * 55.;
      float pulse = exp(-abs(fract(length(g - vec2(230, 560)) * .0016 - uT * .7) - .5) * 14.);
      vec3 black = vec3(.006, .02, .08) + vec3(.02, .13, .42) * smoothstep(1.6 + px, 1.6 - px, 27.5 - max(net.x, net.y)) * (.6 + 2.4 * pulse) + vec3(.014, .09, .3) * pulse;
      vec3 seen = c * (.85 + .15 * lit);
      vec3 hue = i == 0 ? vec3(.04, .55, 1.) : i == 1 ? vec3(.22, .88, 1.) : i == 2 ? vec3(.02, .24, 1.) : i == 3 ? vec3(.22, .26, 1.) : vec3(.55, .93, 1.05);
      if (int(M.b + .5) == i) {
        if (wet > .5) seen = mix(seen, hue * (.55 + .5 * smoothstep(.4, 1., lakeD)) + vec3(.3) * step(.82, fract(lakeD * 4. - uT * 1.4)) * glow, glow);
        else seen += hue * exp(-max(0., lakeD - 1.) * 4.5) * glow * .45;
      }
      c = mix(black, seen, open);
      c += mix(vec3(.02, .12, .42), hue * 1.5, lit) * smoothstep(3.4 + px, 3.4 - px, cell.y) * (.55 + .45 * lit);
    } else c = guess;
    c += vec3(.5, 1.3, 1.9) * smoothstep(4. + px, 4. - px, abs(sd)) + vec3(.02, .2, .65) * exp(-abs(sd) * .05);
  }
  c = mix(c, vec3(.012, .055, .19), 1. - exp(-max(0., s - uEye.z * 1.15) * .00085));
  float wisp = smoothstep(.52, .86, fbm(p * vec2(.0022, .0052) + vec2(-uT * .35, uT * .04)));
  c += vec3(.012, .06, .19) * wisp * (.35 + .65 * smoothstep(250., 640., abs(p.x - 640.)));
  o = vec4(c * uK * (1. - uWin.w), 1);
}`;

const make = (F) => {
  if (F.tlMap) return;
  F.shader("TL_HEIGHT", HEIGHT); F.shader("TL_LAND", LAND);
  F.tlMap = F.g.target(2048, 1452); F.g.draw(F.air.TL_HEIGHT, F.tlMap);
};
export function land(F, t, eye, { k = 1, known = 0, zw = 0, shadow = 0, shock = 0, dim = 0, lit = [0, 0, 0, 0, 0], glow = [0, 0, 0, 0, 0], pitch = 0 } = {}) {
  make(F);
  const { tx = 640, ty = 325, D = 1000, tilt = 0.6, f: fl = 900, cx = 640, cy = 360 } = eye;
  F.g.draw(F.air.TL_LAND, F.paint, { uTex: F.tlMap, uT: t, uK: k, uCam: [-F.jolt[0], -F.jolt[1], 1], uEye: [tx, ty, D, tilt], uLens: [fl, cx, cy, known], uWin: [zw, shadow, shock, dim], uPitch: pitch, uLit: lit.slice(0, 4), uGlow: glow.slice(0, 4), uFive: [lit[4], glow[4]] });
}
export function at(eye, x, y, z = 0) {
  const { tx = 640, ty = 325, D = 1000, tilt = 0.6, f: fl = 900, cx = 640, cy = 360 } = eye, cs = Math.cos(tilt), sn = Math.sin(tilt);
  const X = x - tx, Y = y - ty - D * sn, Z = z - D * cs, depth = Math.max(1, -Y * sn - Z * cs);
  return [cx + (fl * X) / depth, cy + (fl * (Y * cs - Z * sn)) / depth, fl / depth];
}

// his eyes open in the black glass as it lands, lids half down, and on the last three frames look right, at the wall
function reflection(P, t, age, top) {
  const mid = [0, 1].map((k) => (top[0][k] + top[1][k] + top[2][k] + top[3][k]) / 4);
  const open = 0.56 * outCubic(ramp(0.02, 0.2, age)), look = t >= 1.7 - 3.5 / 24 ? 24 : 0;
  if (age < 0.02) return;
  // eyes() draws both about x 640, a hundred wide: doubled, and each pushed out from the middle
  const fill = P.fill;
  P.fill = (q, f = {}) => (f.z === 13 ? null : fill.call(P, q, f)); // the fur round the sockets is not in the glass
  try { P.with((x, y) => [mid[0] + (x - 640) * 2.3 + Math.sign(x - 640) * 48, mid[1] - 8 + (y - 204) * 2.3, 2.3], () => eyes(P, { open, burn: 0.8, look: [look, 0] })); } finally { P.fill = fill; }
  P.fill(top, { col: "#041a58", a1: 0.34, wob: 0 });
}

const [x0, y0, x1, y1] = WINDOW, FOUR = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export function shot2(F, t) {
  const u = t / 1.7, eye = { tx: mix(560, 650, u), ty: mix(250, 345, smooth(0, 1, u)), D: mix(1330, 1040, u) - 30 * smooth(DROP, DROP + 0.15, t), tilt: mix(0.8, 0.62, smooth(0, 0.8, u)), f: 900 };
  const d = ramp(DROP - 0.4, DROP, t) ** 2.4, here = t > DROP - 0.4, age = t - DROP;
  const zw = mix(640, AMP * 0.62, d);
  land(F, t, eye, { zw, shadow: here ? mix(0.35, 1, d) : 0, shock: Math.max(0, age), pitch: 1 });
  if (here) F.cels((P) => {
    const on = (z, dx = 0, dy = 0) => FOUR.map(([x, y]) => { const s = at(eye, x, y, z); return [s[0] + dx, s[1] + dy, 1]; });
    const top = on(zw, 0, -90 * (1 - d)), low = top.map(([x, y]) => [x, y + 24, 1]);
    if (d < 1) for (let i = 3; i > 0; i--) loop(P, top.map(([x, y]) => [x, y - 70 * i * (1 - d), 1]), 6, "#2a86ff", { a1: 0.55 - i * 0.13 });
    for (const [a, b] of [[0, 3], [1, 2], [3, 2]]) P.fill([top[a], top[b], low[b], low[a]], { col: "#06123c", col2: "#1256c8", grad: [top[a][0], top[a][1], low[b][0], low[b][1]], hard: 0.5, ink: "#7fd8ff", inkW: 2, wob: 0 });
    pane(P, top, { fill: 0.97 });
    const lerp = (a, b, v) => [mix(top[a][0], top[b][0], v), mix(top[a][1], top[b][1], v), 1];
    if (age > 0) reflection(P, t, age, [0, 1, 2, 3].map((i) => top[i]));
    for (const [v, w, a1] of [[0.14, 0.09, 0.5], [0.28, 0.025, 0.7], [0.86, 0.04, 0.35]]) {
      const s = v + 0.05 * Math.max(0, age);
      P.fill([lerp(0, 1, s + 0.14), lerp(0, 1, s + 0.14 + w), lerp(3, 2, s + w), lerp(3, 2, s)], { col: [0.02, 0.12, 0.42], add: 1, a1, wob: 0, clip: top });
    }
    const sweep = ((t * 0.55) % 1.4) - 0.2;
    P.fill([lerp(0, 1, sweep), lerp(0, 1, sweep + 0.05), lerp(3, 2, sweep - 0.08), lerp(3, 2, sweep - 0.13)], { col: [0.03, 0.2, 0.6], add: 1, a1: 0.5 * d, soft: 10, wob: 0, clip: top });
    for (let i = 0; i < 26; i++) { const a = lerp(0, 1, hash(i + 40)), b = lerp(3, 2, hash(i + 40)), v = hash(i + 71), x = mix(a[0], b[0], v), y = mix(a[1], b[1], v), r = (0.8 + 2.6 * hash(i + 5) ** 3) * (0.6 + 0.4 * Math.sin(t * 7 + i * 2)); P.fill([[x - r * 2.2, y, 1], [x, y - r * 0.6, 1], [x + r * 2.2, y, 1], [x, y + r * 0.6, 1]], { col: [0.5, 1.0, 1.6], add: 1, a1: 0.8 * d, wob: 0 }); }
    const moon = lerp(0, 1, 0.16);
    P.fill(Array.from({ length: 16 }, (_, i) => [moon[0] + 26 * Math.cos(i * 0.393), moon[1] + 74 + 16 * Math.sin(i * 0.393)]), { col: [0.5, 0.75, 1.0], add: 1, soft: 12, a1: 0.55 * d, wob: 0, clip: top });
    if (age > 0) {
      // the net is drawn into the glass, line by line: the window is the goal of the next shot
      const draw_ = (n, at_, dir) => { for (let i = 1; i < n; i++) { const g = ramp(0.04 + 0.022 * (dir ? i : n - i), 0.3 + 0.022 * (dir ? i : n - i), age); if (g > 0) { const [a, b] = at_(i / n, g); P.line([a, b], [2.2, 2.2], [0.05, 0.36, 0.95], { add: 1, a1: 0.75, wob: 0 }); } } };
      draw_(14, (v, g) => [lerp(0, 1, v), [mix(lerp(0, 1, v)[0], lerp(3, 2, v)[0], g), mix(lerp(0, 1, v)[1], lerp(3, 2, v)[1], g), 1]], true);
      draw_(8, (v, g) => { const a = [mix(top[0][0], top[3][0], v), mix(top[0][1], top[3][1], v), 1], b = [mix(top[1][0], top[2][0], v), mix(top[1][1], top[2][1], v), 1]; return [a, [mix(a[0], b[0], g), mix(a[1], b[1], g), 1]]; }, false);
      const scan = ramp(0.12, 0.72, age);
      if (scan > 0 && scan < 1) P.fill([lerp(0, 1, scan * 1.2 - 0.2), lerp(0, 1, scan * 1.2 - 0.08), lerp(3, 2, scan * 1.2 - 0.14), lerp(3, 2, scan * 1.2 - 0.26)], { col: [0.1, 0.6, 1.5], add: 1, soft: 14, a1: 0.8, wob: 0, clip: top });
      for (const k of [0.34, 0.16]) if (age < 0.5) { const c = at(eye, 640, 325, zw); loop(P, top.map(([x, y]) => [c[0] + (x - c[0]) * (1 + k * age * 1.8), c[1] + (y - c[1]) * (1 + k * age * 1.8), 1]), 8 * (1 - age * 2), [0.5, 1.4, 2.2], { a1: 1 - age * 2 }); }
      for (const [o, dir] of [[0, 1], [0.5, -1]]) {
        const rim = (u) => { const w = (((u % 1) + 1) % 1) * 4, i = Math.floor(w); return lerp(i, (i + 1) % 4, w - i); };
        const head = o + dir * age * 0.9, tail = Array.from({ length: 9 }, (_, j) => rim(head - dir * j * 0.022));
        P.line(tail, [13, 9, 0], [0.6, 1.6, 2.4], { add: 1, soft: 5, wob: 0 });
        P.line(tail, [5, 3, 0], [2.2, 2.5, 2.7], { wob: 0 });
      }
      for (let i = 0; i < 90; i++) {
        const e = i % 4, v = hash(i + 4), [ax, ay] = FOUR[e], [bx, by] = FOUR[(e + 1) % 4], nx = (by - ay) / Math.hypot(bx - ax, by - ay), ny = -(bx - ax) / Math.hypot(bx - ax, by - ay);
        const life = 0.3 + 0.5 * hash(i + 8), a = age / life; if (a > 1) continue;
        const go = (40 + 230 * hash(i + 15)) * (1 - (1 - a) ** 3), up = (90 + 190 * hash(i + 23)) * Math.sin(Math.PI * Math.min(1, a));
        const q = at(eye, mix(ax, bx, v) + nx * go, mix(ay, by, v) + ny * go, AMP * 0.45 + up), q0 = at(eye, mix(ax, bx, v) + nx * go * 0.8, mix(ay, by, v) + ny * go * 0.8, AMP * 0.45 + up * 0.85);
        P.line([q0, [mix(q0[0], q[0], 0.6), mix(q0[1], q[1], 0.6)], q], [0, (3 + 7 * hash(i + 31)) * (1 - a), 1], i % 3 ? [0.5, 1.2, 1.9] : "#1f7cff", { a1: 1 - a * a, wob: 0 });
      }
    }
  });
  return { ...LOOK, bloom: 0.62, zoomBlur: age > 0 ? 0.07 * Math.exp(-age * 12) : 0.025 * d };
}
