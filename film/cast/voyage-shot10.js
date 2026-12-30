// 10: light ahead. The ship falls into a throat of green and violet roots and stars; then (0.34) it breaks up through the second
// world's black glass, bow first, straight at us, and the soap skin goes in one ring.
import { burst, hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { curve, mix } from "../painter.js";
import { glsl } from "../gl.js";
import { flat, oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import { CORAL, SAILW } from "./straw-seal.js";
import { figurehead } from "./voyage.js";
import { fromAbove } from "./voyage-shot7.js";
import { at, LOOK, star, updraft } from "./voyage-kit.js";

export const CUT = 0.34;
// uB: where the roots meet. uK: how fast we go into them
const THROAT = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d) + 1., a = atan(d.y, d.x), l = log(r);
  vec3 c = mix(vec3(.02, .05, .14), vec3(.008, .006, .05), smoothstep(60., 700., r));
  for (int L = 0; L < 2; L++) {
    vec2 g = vec2(a * (19. + 12. * float(L)), l * 7. - uK * (3. + 2. * float(L))), i = floor(g), h = hash2(i + float(L) * 31.);
    float e = length((fract(g) - .5 - (h - .5) * .6) * vec2(r / (19. + 12. * float(L)), r / 7.));
    c += vec3(1.2, 1.35, 1.7) * smoothstep(2.8, .6, e) * step(.72, h.x) * smoothstep(20., 120., r) * (.6 + .4 * sin(uT * 11. + h.y * 30.));
  }
  c += vec3(.3, 1., .95) * exp(-r / 120.) * 1.1 + vec3(.35, .12, .8) * exp(-r / 320.) * .55;
  for (int i = 0; i < 17; i++) {
    float f = float(i), base = f * 6.2832 / 11. + .9 * hash(vec2(f, 3.)) + (i > 10 ? .3 : 0.);
    float w = base + .34 * sin(l * 2.3 + f * 2.1) + .5 * (noise(vec2(l * 2.6 - uK * .6, f * 7.)) - .5);
    float da = abs(mod(a - w + 3.14159, 6.2832) - 3.14159) * r;
    float from = i > 10 ? smoothstep(150. + 30. * f, 420. + 30. * f, r) : 1.;
    float wide = (3. + r * (i > 10 ? .022 : .06) * (.5 + hash(vec2(f, 8.)))) * from * (.82 + .4 * noise(vec2(l * 9. - uK, f * 5.)));
    if (wide < .5) continue;
    vec3 col = hash(vec2(f, 5.)) > .5 ? vec3(.06, .9, .55) : vec3(.62, .16, 1.);
    float body = smoothstep(wide + 1.5, wide - 1.5, da);
    vec3 bark = mix(col * .2, col * .85, smoothstep(wide * .35, wide * .85, da));
    bark = mix(bark, col + vec3(.75), smoothstep(.62, .66, noise(vec2(l * 9. - uK * 3., f * 3.))) * smoothstep(wide * .4, wide * .1, da));
    bark = mix(bark, col * .12, smoothstep(.09, .03, abs(noise(vec2(da / wide * 2.2 + f, l * 3. - uK * .7)) - .5)) * step(.25, da / wide));
    bark *= .45 + .55 * smoothstep(900., 260., r);
    c = mix(c, bark, body);
    c += col * exp(-max(0., da - wide) / (6. + wide * .5)) * .22 * (1. - body) * from;
  }
  o = vec4(c.bgr * vec3(1.1, .55, .4), 1); // drawn cold, turned to the domain's lava, crimson and embers
}`;
const HORIZON = 322, BREACH = [520, 446];
// the second world seen from just over its glass. uB.x: age of the breach
const GLASS = glsl`
vec2 cell(vec2 g) { vec2 i = floor(g), f = fract(g); float a = 9., b = 9.; for (int u = -1; u <= 1; u++) for (int v = -1; v <= 1; v++) { vec2 n = vec2(u, v); float e = length(n + hash2(i + n) - f); if (e < a) { b = a; a = e; } else b = min(b, e); } return vec2(a, b - a); }
float lights(vec2 p, float s, float t) { vec2 g = p / s, i = floor(g), h = hash2(i); return smoothstep(2.6, .5, length((fract(g) - .5 - (h - .5) * .7) * s)) * step(.68, h.x) * (.6 + .4 * sin(t * 9. + h.y * 30.)); }
void main() {
  vec2 p = sheet(); float y = p.y - uB.y, age = uB.x; vec3 c;
  if (y < 0.) {
    c = mix(vec3(.04, .2, .3), vec3(.012, .014, .08), smoothstep(0., -200., y));
    float x = p.x * .011 + .7 * fbm(vec2(p.x * .008, p.y * .01 - uT));
    float tree = 1. - abs(noise(vec2(x, p.y * .006)) - .5) * 2.;
    vec3 col = mix(vec3(.08, 1., .62), vec3(.7, .2, 1.2), smoothstep(.4, .6, noise(vec2(p.x * .004, 5.))));
    c += col * (pow(tree, 16.) * .9 + pow(tree, 3.) * .08) * smoothstep(-230., -10., y);
    c += vec3(1.2, 1.35, 1.7) * lights(p, 38., uT) + vec3(.5, 1., 1.3) * exp(y / 16.) * .8;
  } else {
    float z = 260. / (y + 12.); vec2 w = vec2((p.x - 640.) * z * .02, z);
    c = mix(vec3(.03, .12, .2), vec3(.004, .006, .028), smoothstep(0., 190., y));
    float r1 = 1. - abs(noise(w * vec2(.55, .38) + 2. * fbm(w * .2)) - .5) * 2.;
    c += mix(vec3(.04, .7, .5), vec3(.5, .12, .95), smoothstep(.35, .65, noise(w * .16 + 9.))) * (pow(r1, 9.) * 1.15 + pow(r1, 3.) * .13) * smoothstep(8., 60., y);
    c += vec3(1.1, 1.2, 1.5) * lights(vec2(p.x, p.y * 2.6 - uT * 40.), 46., uT) * .7;
    c += vec3(.1, .5, .65) * smoothstep(.6, .68, noise(vec2(w.x * .5, w.y * 2.6))) * .35 * smoothstep(20., 160., y);
    vec2 q = w - vec2(0, 260. / (${BREACH[1] - HORIZON}. + 12.)); q.y *= 3.4;
    float r = length(q), a = atan(q.y, q.x), reach = 17. * (1. - exp(-age * 16.));
    float ray = abs(fract(a * 2.1 + .22 * noise(vec2(r * 1.3, a * 3.))) - .5);
    c += vec3(.55, 1.2, 1.35) * smoothstep(.06 / (r * .22 + .4), .008 / (r * .22 + .4), ray) * smoothstep(reach, reach * .5, r) * step(.5, r);
    c += vec3(.35, .9, 1.) * smoothstep(.09, .02, cell(q * .55)[1]) * smoothstep(reach * .55, reach * .2, r);
    c += vec3(.8, 1.3, 1.4) * exp(-abs(r - reach * .8) * 2.6) * exp(-age * 7.);
    c = mix(c, vec3(.3, .9, .9), exp(-y / 7.) * .6);
  }
  o = vec4(c.bgr * vec3(1.1, .55, .4), 1); // drawn cold, turned to the domain's lava, crimson and embers
}`;

function shard(P, x, y, r, turn, i) {
  const q = [0, 1, 2, 3].map((j) => { const g = turn + j * 1.5708 + 0.9 * (hash(i * 5 + j) - 0.5), k = r * (j % 2 ? 0.34 + 0.3 * hash(i + j) : 0.8 + 0.6 * hash(i + j)); return [x + Math.cos(g) * k, y + Math.sin(g) * k * 0.8, 1]; });
  P.fill(q.map(([a, b]) => [a + r * 0.09, b + r * 0.12, 1]), { col: "#2f9ab8", ink: "#02040e", inkW: 5, wob: 0 });
  P.fill(q, { col: "#0a1230", col2: "#1c4670", grad: [x - r, y - r, x + r, y + r], hard: 0.85, ink: "#9ff4ff", inkW: Math.max(2.5, r * 0.07), wob: 0 });
  P.line([q[0], [x, y], q[2]], [0, r * 0.07, 0], "#d8fcff", { a1: 0.7, wob: 0 });
}
function crown(P, a, from, to, cols) {
  const n = 9, R = 270 + 260 * outCubic(ramp(0, 0.34, a)), lift = 150 * Math.sin(Math.PI * Math.min(1, 0.22 + a * 1.9));
  const ring = (g, k = 1) => [BREACH[0] + Math.cos(g) * R * k, BREACH[1] + 30 + Math.sin(g) * R * 0.24 * k];
  const q = [[...ring(from, 0.84), 1]];
  for (let i = 0; i < n; i++) {
    const g = mix(from, to, (i + 0.5) / n), h = 0.35 + 0.65 * hash(i * 7 + (from > 0 ? 3 : 0)), [bx, by] = ring(g), lean = Math.cos(g) * 130;
    const lo = ring(mix(from, to, i / n), 0.94), hi = ring(mix(from, to, (i + 1) / n), 0.94);
    q.push([...lo, 1], [mix(lo[0], bx, 0.6) + lean * h * 0.25, by - lift * h * 0.42], [bx + lean * h, by - lift * h, 1], [mix(hi[0], bx, 0.5) + lean * h * 0.3, by - lift * h * 0.34], [...hi, 1]);
  }
  q.push([...ring(to, 0.84), 1]);
  for (let i = 4; i >= 0; i--) { const [x, y] = ring(mix(from, to, i / 4), 0.8); q.push([x, y + 26]); }
  P.fill(q, { col: cols[0], col2: cols[1], grad: [640, BREACH[1] - lift, 640, BREACH[1] + 60], hard: 0.5, ink: "#08283e", inkW: 6, wob: 0 });
  for (let i = 0; i < n; i++) {
    const g = mix(from, to, (i + 0.5) / n), h = 0.35 + 0.65 * hash(i * 7 + (from > 0 ? 3 : 0)), [bx, by] = ring(g), lean = Math.cos(g) * 130;
    P.line([[bx - 6, by - 4], [bx + lean * h * 0.3, by - lift * h * 0.5], [bx + lean * h, by - lift * h]], [9, 5, 0], "#ffffff", { wob: 0 });
    star(P, bx + lean * h * 1.3, by - lift * h * 1.3 - 16, (10 + 14 * hash(i + 2)) * (1 - a * 1.6), [1.4, 1.8, 1.9]);
  }
}
const crescents = (P, x, y, r, w) => { const arc = (a0, a1, k, ww, col) => P.line(Array.from({ length: 14 }, (_, i) => { const g = mix(a0, a1, i / 13); return [x + Math.cos(g) * r * k, y + Math.sin(g) * r * k * 0.9]; }), [0, ww, 0], col, { wob: 0 }); arc(2.6, 5, 1, w, "#e4fcff"); arc(2.9, 4.4, 0.95, w * 0.45, "#ff9ae0"); arc(-0.6, 1.5, 1, w * 0.7, "#9fffd0"); arc(-0.2, 1.1, 0.95, w * 0.4, "#c0a8ff"); };

// the bow standing up out of the hole, its keel turned to us: the figurehead at the top left, the hull running down into the dark
function standing(P) {
  const hull = [[96, 148, 1], [330, 176], [600, 292], [850, 430], [1070, 640, 1], [1010, 860, 1], [380, 860, 1], [300, 640], [170, 440], [60, 268], [50, 190]];
  P.fill(hull, { col: "#c87c3c", col2: "#4a1c1c", grad: [240, 220, 640, 640], hard: 0.4, ink: H.INK, inkW: 11, tex: 0.32, rim: "#8ff4ff", rimW: 30, rimDir: [0.3, 0.95] });
  const on = { clip: hull }, keel = [[120, 185], [262, 340], [386, 500], [478, 660], [540, 860]];
  P.fill([...keel, [380, 860, 1], [300, 640], [170, 440], [60, 268], [50, 190]], { ...on, col: "#f0b066", col2: "#8a4a5a", grad: [80, 220, 420, 700], hard: 0.4, wob: 0 });
  for (const [k, w] of [[0.24, 6], [0.46, 8], [0.7, 10]]) P.line([[130, 180], [320 + 130 * (1 - k), 250 + 190 * k], [560 + 110 * (1 - k), 390 + 250 * k], [720 + 300 * (1 - k), 640 + 230 * k]], [3, w, w * 1.3, w * 1.6], "#3a1408", on);
  P.line([[124, 172], [334, 218], [590, 336], [830, 478], [1040, 690]], [10, 34, 44, 52, 60], CORAL.base, on);
  for (const [x, y, r] of [[352, 326, 22], [494, 418, 30], [652, 522, 39]]) { P.fill(oval(x, y, r, r * 1.08, 20), { col: "#3a1c10", ink: H.INK, inkW: 7 }); P.fill(oval(x, y, r * 0.62, r * 0.68, 16), { col: "#ffe08a", col2: "#e8901c", grad: [x, y - r, x, y + r], hard: 0.5, ink: H.INK, inkW: 4 }); }
  P.line(keel, [24, 40, 50, 58, 70], H.INK); P.line(keel, [13, 23, 30, 36, 44], "#e0a058"); P.line(keel.map(([x, y]) => [x - 9, y - 4]), [3, 6, 8, 10, 12], "#ffe0a8");
  const edge = [[96, 146], [330, 174], [600, 290], [850, 428], [1070, 640]];
  P.line(edge, [20, 34, 42, 48, 54], H.INK); P.line(edge, [10, 22, 28, 33, 38], SAILW.lit);
  for (let i = 1; i < 17; i++) { const u = (i / 17) * 4, j = Math.floor(u), x = mix(edge[j][0], edge[j + 1][0], u - j), y = mix(edge[j][1], edge[j + 1][1], u - j), r = 11 + 17 * (u / 4); P.fill([[x - r, y - 8], [x - r * 0.3, y - r * 1.6, 1], [x + r * 0.1, y - r * 0.7], [x + r * 0.8, y - r * 1.2, 1], [x + r, y - 6]], { col: "#62c257", col2: "#24703a", grad: [x, y - r * 1.4, x, y], ink: H.INK, inkW: 4 }); }
}
function aboard(P, t, back) {
  const me = { t, lid: 0.3, shade: 0.7, sure: 1, rim: "#7ff4ff" };
  at(P, { x: 932, y: 290, s: 0.95, ang: -0.14 }, () => {
    if (back) {
    P.with((x, y) => [x + 17, y + 6], () => H.bust(flat(P, [0.62, 0.3, 1.25]), me));
    P.with((x, y) => [x - 4, y + 13], () => H.bust(flat(P, [0.25, 1.25, 1.5]), me));
      return;
    }
    H.bust(P, me);
    // the paw alone: no straight arm (the flipper's first fill) and no soft wrist patch; raised() draws a jointed arm
    const D = Object.create(P); let n = 0; D.fill = (q, f) => { if (n++ && !f.soft) P.fill(q, f); };
    at(D, { x: 864, y: 140, s: 0.62, ang: -0.62 }, () => H.flipper(D, { rim: "#7ff4ff" }), 640, 430);
  }, 640, 250);
}
function raised(P) {
  const q = [[1208, 172, 1], [1194, 266], [1194, 356], [1174, 412], [1122, 428], [1068, 402], [1026, 352], [1022, 296], [1058, 270], [1090, 296], [1112, 326, 1], [1128, 262], [1142, 230, 1]];
  P.fill(q, { col: "#c6c7d0", col2: "#666a7c", grad: [1120, 250, 1190, 420], hard: 0.6, ink: H.INK, inkW: 8, tex: 0.25, rim: "#7ff4ff", rimW: 14, rimDir: [0.8, 0.6] });
  P.line([[1112, 326], [1134, 356], [1140, 386]], [8, 6, 0], H.INK, { clip: q });
  for (const [x, y, r] of [[1164, 276, 9], [1090, 362, 7], [1170, 340, 5]]) P.fill(oval(x, y, r, r * 0.8, 10), { col: "#434a68", a1: 0.7, clip: q });
}
function runoff(P, t) {
  const keel = [[120, 185], [262, 340], [386, 500], [478, 660]];
  for (let i = 0; i < 24; i++) {
    const u = hash(i + 301) * 2.999, j = Math.floor(u), f = u - j, x = mix(keel[j][0], keel[j + 1][0], f) - 8, y = mix(keel[j][1], keel[j + 1][1], f) + 14;
    const d = (t * (2.2 + hash(i)) + hash(i + 7)) % 1, L = 30 + 60 * hash(i + 3);
    P.line([[x, y + d * 90], [x - 6 * d, y + d * 90 + L * 0.5], [x - 10 * d, y + d * 90 + L]], [1, 9 * (1 - d) + 2, 0], i % 3 ? "#bdf4ff" : "#ffffff", { a1: 0.9, wob: 1.2 });
  }
}

function falling(F, t) {
  const k = ramp(0, CUT, t), vp = [690, 420], d = twos(t);
  const cam = { x: 640, y: 360, zoom: 1 + 0.16 * k * k, roll: 0.08 + 0.3 * k };
  F.sky("V10_THROAT", { t, k: t * 3 + 5 * t * t, b: [vp[0], vp[1], 0, 0], ...cam });
  const x = mix(530, vp[0] - 20, outCubic(k)), y = mix(300, vp[1] - 16, outCubic(k)), s = 0.74 * (0.18 / 0.74) ** (k ** 1.2), ang = 2.0 + 0.45 * k;
  F.cels((P) => {
    for (let i = 0; i < 34; i++) { const g = i * 2.4, u = (i * 0.382 + t * (3 + 2 * ((i * 0.618) % 1))) % 1, r0 = 130 + 760 * u * u, r1 = r0 + 40 + 220 * u; P.line([[vp[0] + Math.cos(g) * r0, vp[1] + Math.sin(g) * r0], [vp[0] + Math.cos(g) * r1, vp[1] + Math.sin(g) * r1]], [0, 2 + 7 * u], i % 3 ? "#baffe4" : "#e0c4ff", { a1: 0.7, wob: 0 }); }
    P.fill(oval(x, y, 420 * s, 420 * s), { col: "#02030c", a1: 0.4, soft: 130 * s, wob: 0 });
    at(P, { x, y, s, ang }, () => fromAbove(P, { t: d }), 640, 320);
    crescents(P, x, y, 480 * s, 22 * s);
  }, cam);
  return { ...LOOK, bloom: 0.6, vig: 0.4, zoomBlur: 0.02 + 0.12 * inCubic(k), zoomAt: [vp[0] / 1280, 1 - vp[1] / 720], sat: 1.1 };
}

function breaking(F, t) {
  const a = t - CUT, d = twos(t), up = outCubic(ramp(0, 0.26, a)), rise = 250 * (1 - up);
  const cam = { x: 640, y: 372 - 12 * up, zoom: 1.0 + 0.07 * up, roll: -0.05 + 0.02 * up };
  F.sky("V10_GLASS", { t, b: [a, HORIZON, 0, 0], ...cam });
  F.cels((P) => {
    for (let i = 0; i < 18; i++) {
      const m = i % 2 ? 1 : -1, x = 640 + m * (330 + 400 * hash(i + 3)), h = 36 + 150 * hash(i + 9) ** 2, b = HORIZON + 4 + h * 0.16, col = i % 3 ? "#1fd8a0" : "#a648ff";
      P.fill(oval(x, b - h * 0.6, h * 0.5, h * 0.8), { col: i % 3 ? [0.04, 0.3, 0.22] : [0.2, 0.06, 0.36], add: 1, soft: h * 0.4, wob: 0 });
      for (const [dx, k] of [[0, 1], [-0.24, 0.6], [0.22, 0.72]]) { const q = [[x + dx * h * 0.3, b], [x + dx * h + 5 * Math.sin(t * 3 + i), b - h * k * 0.6], [x + dx * h * 1.5, b - h * k]]; P.line(q, [h * 0.11, h * 0.06, 0], "#050b1c"); P.line(q.map(([a, c]) => [a - 2, c]), [h * 0.03, h * 0.022, 0], col); P.fill(oval(x + dx * h * 1.5, b - h * k, 2.5 + h * 0.022), { col: [1.3, 1.6, 1.6], wob: 0 }); }
      P.line([[x, b + 3], [x, b + 3 + h * 0.55]], [h * 0.1, 0], col, { a1: 0.3, wob: 0 });
    }
  }, cam);
  const flying = (P, front) => {
    for (let i = front ? 0 : 1; i < 26; i += 2) {
      const g = -3.14159 * hash(i + 11) + (front ? 0.5 * (hash(i) - 0.5) : 0), v = 0.45 + hash(i + 23), out = 170 + 640 * v * outCubic(ramp(0, 0.45, a));
      const x = BREACH[0] + Math.cos(g) * out * (front ? 1.15 : 0.95), sy = BREACH[1] + Math.sin(g) * out * 0.62 + (front ? 60 : 0) + 420 * a * a;
      if (front && ((Math.abs(x - 930) < 220 && sy < 480) || Math.hypot(x - 136, sy - 214 - rise - climb) < 150)) continue;
      shard(P, x, sy, (front ? 26 + 40 * hash(i + 4) ** 2 : 18 + 30 * hash(i + 4)) * (0.7 + up * 0.5), g + a * 9 * (hash(i) - 0.5), i);
    }
  };
  const ringAt = [932, 270], lip = BREACH[1] + 34, climb = -25 * smooth(0.16, 0.36, a);
  // the hole's near rim: the same nine points bound the dark, cut what rises out of it, and are drawn as its lit edge
  const near = Array.from({ length: 9 }, (_, i) => { const g = (i / 8) * Math.PI, k = (i % 2 ? 0.92 : 1.06) + 0.1 * hash(i + 71); return [620 + Math.cos(g) * 640 * k, lip + Math.sin(g) * 140 * k, i % 8 ? 0 : 1]; });
  const under = [...near, [-400, lip, 1], [-400, 2000, 1], [1700, 2000, 1], [1700, lip, 1]];
  F.cels((P) => {
    const far = Array.from({ length: 17 }, (_, i) => { const g = Math.PI * (1 + (i + 0.5) / 17), k = (i % 2 ? 0.8 : 1) + 0.3 * hash(i + 71); return [620 + Math.cos(g) * 640 * k, lip + Math.sin(g) * 144 * k, 1]; });
    const hole = [...near, ...far];
    P.fill(oval(BREACH[0], lip, 650, 180, 30), { col: [0.2, 0.85, 1.0], add: 1, soft: 90, a1: 0.6, wob: 0 });
    P.fill(hole, { col: "#01030c", col2: "#0a2c48", grad: [640, BREACH[1], 640, BREACH[1] + 90], hard: 0.3, ink: "#9ff4ff", inkW: 8, wob: 0 });
    const u = Math.max(0, a - 0.04), R = 250 + 760 * outCubic(ramp(0, 0.45, u)), w = 40 * Math.exp(-u * 3);
    if (a >= 0.04) {
      burst(P, u, ringAt[0], ringAt[1], 34, 1100, "#dffcff", 8);
      for (const [dr, col, k] of [[16, "#ff9ae0", 0.5], [0, "#ffffff", 1], [-17, "#8ff8ff", 0.6], [-32, "#b8a0ff", 0.35]]) P.line(Array.from({ length: 41 }, (_, i) => { const g = (i / 40) * 6.2832; return [ringAt[0] + Math.cos(g) * (R + dr), ringAt[1] + Math.sin(g) * (R + dr) * 0.86]; }), [w * k, w * k], col, { wob: 0 });
      for (let i = 0; i < 16; i++) { const g = (i / 16) * 6.2832; star(P, ringAt[0] + Math.cos(g) * (R + 40), ringAt[1] + Math.sin(g) * (R + 40) * 0.86, 22 * Math.max(0, 1 - u * 3)); }
    }
    flying(P, false);
    crown(P, a, -3.14, 0, ["#bff8ff", "#1c6a92"]);
  }, cam);
  // the captain and the bow are layers of their own: every cut costs points, and one layer holds only so many
  const layer = (dy, draw) => F.cels((P) => {
    // a cut passed to fill() is bent along with the drawing; the rim has to stay where it is, so it is set on the queued shape
    const R = P.put(curve(under, true)).r, D = Object.create(P), keep = () => { P.queue.at(-1).cut ||= R; };
    D.fill = (q, f) => { P.fill(q, f); keep(); }; D.line = (q, w, c, f) => { P.line(q, w, c, f); keep(); };
    D.with((x, yy) => [x, yy + dy, 1], () => draw(D));
  }, cam);
  layer(rise * 0.6 + climb + 55, (D) => { D.fill(oval(940, 380, 300, 250, 30), { col: [0.1, 0.55, 0.9], add: 1, soft: 150, a1: 0.6, wob: 0 }); aboard(D, d, true); });
  layer(rise * 0.6 + climb + 55, (D) => { raised(D); aboard(D, d, false); });
  layer(rise + climb, (D) => { standing(D); runoff(D, t); at(D, { x: 136, y: 214, s: 0.7, ang: -0.42 }, () => figurehead(D, { t: d, lid: 0.55, rim: "#9fecff" }), 640, 360); });
  F.cels((P) => {
    P.line(near, near.map(() => 26), "#0a2c48", { wob: 0 }); P.line(near, near.map(() => 13), "#5cd8f4", { wob: 0 }); P.line(near.map(([x, y]) => [x, y - 4]), near.map(() => 4), "#f0feff", { wob: 0 });
    flying(P, true);
    for (const [x, y, r, g, v] of [[40, 590, 130, 0.6, -90], [1270, 610, 150, 2.2, 120], [1010, 668, 92, 4.0, 40], [1262, 96, 70, 1.1, 150], [330, 650, 74, 3.1, -30]]) shard(P, x + v * a, y + 90 * a * a - 40 * a, r, g + a * 3, 4);
  }, cam);
  F.cels((P) => updraft(P, t * 1.4, { n: 10, k: 1.2, seed: 33, drop: false, col: "#b8ffe0" }));
  return { ...LOOK, bloom: 0.5, vig: 0.3, zoomBlur: 0.07 * Math.exp(-a * 18), zoomAt: [0.42, 0.18], flash: 0.16 * (1 - smooth(CUT, CUT + 0.1, t)), flashC: [0.8, 1, 0.95], sat: 1.1 };
}

export function shot10(F, t) {
  if (!F.air.V10_THROAT) { F.shader("V10_THROAT", THROAT); F.shader("V10_GLASS", GLASS); }
  return t < CUT ? falling(F, t) : breaking(F, t);
}
