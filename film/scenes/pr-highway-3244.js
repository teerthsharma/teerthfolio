// ORSK, the Horizon King. The pup plants itself in a rising wind, the walls of the world blow away, and there is a white-hot
// plain with an army to the horizon. 65 shields are compared one by one; one cut, and the answer was already standing.
import { POSES, bust, cloak, figure, hand, legs, sword, torso } from "../cast/orsk-body.js";
import { BRONZE, CRIMSON, HORNS, INK, MANE, RIM, maneBack, bigCam, wide } from "../cast/orsk.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc, rgb } from "../painter.js";

export const dur = 17.5;
export const fps = 24;
const PUP = [629, 593]; // the pup in the plates
const FEET = 910;
const AMBER = "#ffb02e";
const HITS = [[2.45, 12], [3.0, 30, 0.22], [10.0, 40, 0.3], [12.92, 24, 0.3], [13.9, 8, 1.2], [14.9, 22, 0.3]];
const HOME = 16.7;

// ---- the air
// the white-hot plain. uB: horizon y, sun x, sun radius, sun height above the horizon
const PLAIN = `
void main() {
  vec2 p = sheet(); float h = uB.x, up = clamp((h - p.y) / 460., 0., 1.);
  vec3 c = mix(vec3(1.22, 1.08, .8), vec3(1., .5, .13), smoothstep(.01, .24, up));
  c = mix(c, vec3(.7, .07, .07), smoothstep(.2, .55, up));
  c = mix(c, vec3(.2, .012, .075), smoothstep(.52, 1., up));
  vec2 s = p - vec2(uB.y, h - uB.w);
  float r = length(s), an = atan(s.y, s.x);
  c += vec3(1., .62, .25) * smoothstep(.55, .75, noise(vec2(an * 9., uT * .6)) * .6 + noise(vec2(an * 23., -uT * .9)) * .4) * exp(-r / 420.) * .3;
  float w = fbm(p * vec2(.004, .012) + vec2(uT * .04, 0.));
  float cl = fbm9(p * vec2(.0017, .0095) + vec2(uT * .07, 0.) + .8 * w);
  float band = smoothstep(.545, .56, cl) * smoothstep(.03, .16, up);
  c = mix(c, mix(vec3(.93, .3, .1), vec3(.26, .012, .09), smoothstep(.15, .62, up)), band);
  float lip = band * smoothstep(.6, .565, cl);
  c = mix(c, mix(vec3(1.35, 1., .55), vec3(1., .34, .12), smoothstep(.1, .7, up)), lip);
  c += vec3(1.35, 1.05, .66) * (smoothstep(uB.z + 2., uB.z - 2., r) + .45 * exp(-max(0., r - uB.z) / (uB.z * 1.1)));
  c += vec3(1., .7, .35) * smoothstep(5., 0., abs(r - uB.z * 1.28)) * .45;
  for (int L = 0; L < 2; L++) { // flat-topped buttes, hazed by the heat
    float f = float(L), x = p.x * (.0075 - .002 * f) + 13. * f;
    float m = smoothstep(.52, .6, noise(vec2(x, f * 7.))) * (38. + 30. * f) + 7. * noise(vec2(x * 7., 3.)) + 5. + 6. * f;
    if (p.y > h - m && p.y <= h + 1.) {
      c = mix(vec3(.93, .42, .2), vec3(.55, .13, .12), f);
      c = mix(c, c * .68, step(.55, noise(vec2(x * 9., 1.))));
      c = mix(c, vec3(1.2, .8, .45), smoothstep(3.5, 0., p.y - (h - m)));
    }
  }
  if (p.y > h) {
    float d = (p.y - h) / max(720. - h, 1.);
    vec2 q = vec2((p.x - 640.) / (p.y - h + 16.), 260. / (p.y - h + 16.));
    float n = fbm(q * vec2(2.4, 1.6));
    c = mix(vec3(1.3, 1.12, .8), vec3(.98, .52, .22), smoothstep(.03, .42, d));
    c = mix(c, vec3(.62, .2, .13), smoothstep(.4, 1.05, d + (n - .5) * .3));
    c = mix(c, c * vec3(.7, .5, .55), smoothstep(.54, .56, fbm(q * vec2(.9, 3.2))) * smoothstep(.05, .4, d));
    float crack = smoothstep(.9, .97, ridge(q * 2.1 + fbm(q * 1.3))) * smoothstep(.02, .2, d);
    c = mix(c, vec3(.3, .05, .09), crack);
    c += vec3(1., .75, .4) * exp(-abs(p.x - uB.y) / (50. + 240. * d)) * smoothstep(.55, .9, noise(vec2(p.x * .02, p.y * .22 - uT * 2.))) * (1. - d) * .5;
  }
  c += vec3(1., .8, .5) * exp(-abs(p.y - h) / 20.) * .4;
  o = vec4(c * uK, 1);
}`;

// rolling dust in three flat tones. uB: centre x, crest y, half width, swell
const DUST = `
void main() {
  vec2 p = sheet(); float sx = 1. - smoothstep(uB.z * .55, uB.z, abs(p.x - uB.x));
  vec2 q = p * .0085 + vec2(uT * .18, uT * .5);
  float top = uB.y + (1. - sx) * 260. + (1. - fbm(vec2(p.x * .011 - uT * .3, uT * .9))) * uB.w - uB.w * .4;
  float n = fbm(q + 1.4 * vec2(fbm(q * 1.7), fbm(q * 1.7 + 5.)));
  float d = (p.y - top) / 120. + (n - .5) * 2.6;
  if (d <= 0.) discard;
  float l = fbm((p + vec2(14., 26.)) * .0085 + vec2(uT * .18, uT * .5) + .8);
  vec3 c = mix(vec3(1., .5, .2), vec3(.52, .13, .12), smoothstep(.49, .52, l + d * .05));
  c = mix(c, vec3(1.35, 1.05, .66), smoothstep(.34, .3, d + (l - .5) * .5));
  c = mix(c, vec3(.3, .05, .1), smoothstep(.62, .64, fbm(q * 2.3 + 9.) + d * .05) * smoothstep(.6, 1.6, d));
  c = mix(c, c * .9 + vec3(.55, .42, .2), uA.r);
  float a = smoothstep(0., .05, d) * uA.a * uK;
  o = vec4(c * a, a);
}`;

// the walls of the world: the plate cracks white, then eighty splinters are taken by the wind, nearest the pup first. uB: pup x, pup y, age
const BLOW = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), sz = vec2(160., 144.); vec3 col = vec3(0); float a = 0.;
  for (int i = 0; i < 80; i++) {
    int n = i / 2; vec2 id = vec2(n % 8, n / 8), cell = (id + .5) * sz;
    float half_ = i % 2 == 0 ? -1. : 1., sg = hash(id + 11.) > .5 ? 1. : -1.;
    vec2 c = cell + vec2(sg, 1.) * half_ * sz / 6., out_ = c - uB.xy;
    float go = length(out_) / 1500. + .14 * hash(id + half_), e = max(0., uB.z - go);
    vec2 off = (normalize(out_) + vec2(.6, -.4)) * e * e * 2400.;
    float an = e * e * (hash(id + 3. + half_) - .5) * 22., s = 1. + e * 1.6 * hash(id + 7. - half_);
    vec2 q = mat2(cos(an), -sin(an), sin(an), cos(an)) * (p - c - off) / s;
    vec2 j = q + c, l = j - cell + 26. * vec2(noise(j * .024) - .5, noise(j * .024 + 4.) - .5);
    vec2 h = abs(l) - sz * .5 - .8;
    float side = (l.x * sg / sz.x + l.y / sz.y) * half_, d = max(max(h.x, h.y), -side * 105.);
    if (d > 0.) continue;
    vec2 uv = j / vec2(1280, 720); uv.y = 1. - uv.y;
    vec3 t = texture(uTex, uv).rgb;
    float lum = dot(t, vec3(.3, .59, .11)), crack = smoothstep(go * .5, go * .5 + .08, uB.z);
    if (e > 0.) {
      t = mix(t, mix(vec3(.3, .02, .08), vec3(1.15, .42, .1), smoothstep(.25, .75, lum)), min(1., e * 3.2));
      t = mix(t, vec3(2., 1.5, .75), smoothstep(-9., -5., d));
      t = mix(t, vec3(.14, .01, .05), smoothstep(-4., -2., d));
    } else t = mix(t, vec3(2.2, 1.7, .9), smoothstep(-5. * crack, -1., d) * crack);
    t = mix(t, vec3(1.5, 1.05, .45), smoothstep(1.25, .8, length((j - vec2(642, 612)) / vec2(120, 105))));
    col = t; a = 1.;
  }
  o = vec4(col, a);
}`;

// the pup cut out of its plate. uB: where its middle goes, its size, how far it has turned to gold. uA.r: solid flash
const PUPCUT = `
uniform sampler2D uTex;
float blob(vec2 q, vec2 c, vec2 r) { return length((q - c) / r); }
void main() {
  vec2 q = vec2(629, 605) + (sheet() - uB.xy) / uB.z;
  float d = min(min(blob(q, vec2(629, 595), vec2(77, 70)), blob(q, vec2(690, 620), vec2(38, 58))), min(blob(q, vec2(548, 628), vec2(30, 13)), blob(q, vec2(704, 668), vec2(32, 19))));
  if (d > 1.03) discard;
  vec2 uv = q / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 t = texture(uTex, uv).rgb;
  float l = dot(t, vec3(.3, .59, .11));
  vec3 g = mix(vec3(.35, .05, .02), vec3(1.25, .55, .08), smoothstep(.12, .45, l));
  g = mix(g, vec3(1.75, 1.3, .55), smoothstep(.62, .68, l));
  t = mix(t, g, uB.w);
  t = mix(t, vec3(2.2, 1.9, 1.1), uA.r);
  t = mix(t, vec3(.4, .07, .02), smoothstep(.93, .97, d) * uB.w);
  float a = smoothstep(1.03, .99, d) * uA.a;
  o = vec4(t * a, a);
}`;

// ---- drawing helpers
// draw, then scale every ink, rim, shade and softness by f (the pen of a small figure is thinner)
function inked(P, f, draw) {
  const n = P.queue.length;
  draw();
  for (const d of P.queue.slice(n)) { d.inkW = (d.inkW ?? 0) * f; d.rimW = (d.rimW ?? 4) * f; d.shadeW = (d.shadeW ?? 10) * f; d.soft = (d.soft ?? 0) * f; d.wob = (d.wob ?? 0.8) * f; }
}
// everything `draw` queues, in one flat colour
function flat(P, col, draw, line = col) {
  const n = P.queue.length;
  draw();
  for (const d of P.queue.slice(n)) { d.col = col; d.ink = line; d.col2 = d.shade = d.rim = undefined; d.add = 0; d.soft = 0; d.a1 = 1; }
}
const rect = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
const oval = (x, y, rx, ry, n = 14, a0 = 0, a1 = 6.283) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / (a1 - a0 < 6 ? n - 1 : n)) * (a1 - a0); return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
const lerpPt = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
// a pose between two poses, registered so torso() and figure() can take it by name
function pose(a, b, k) {
  const A = POSES[a], B = POSES[b];
  POSES.film = { l: A.l.map((p, i) => lerpPt(p, B.l[i], k)), r: A.r.map((p, i) => lerpPt(p, B.r[i], k)), blade: mix(A.blade, B.blade, k), k: mix(A.k, B.k, k) };
  return "film";
}
POSES.drawn = { l: [[388, 488], [280, 590], [350, 660]], r: [[900, 488], [640, 760], [486, 500]], blade: 1.45, k: 1 };

// scraps of crimson and gold leaf on the wind
function motes(P, t, n, seed, speed = 900, k = 1) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), v = speed * (0.4 + hash(i + seed + 7));
    const x = ((hash(i + seed + 3) * 1600 + v * t) % 1600) - 160, y = 720 * hash(i + seed + 11) + 30 * Math.sin(t * 3 + i) - ((v * t * 0.08) % 90);
    const r = k * (3 + 12 * h * h), th = t * 9 * (h - 0.5) + i;
    P.line([[x - r * 4, y + r * 0.5], [x, y]], [0, r * 0.45], h > 0.6 ? "#ffe2a0" : CRIMSON.deep, { a1: 0.7, wob: 0 });
    P.fill([[x + r * Math.cos(th), y + r * Math.sin(th) * 0.6, 1], [x + r * 0.5 * Math.cos(th + 2), y + r * 0.5 * Math.sin(th + 2), 1], [x + r * Math.cos(th + 3.3), y + r * 0.7 * Math.sin(th + 3.3), 1], [x + r * 0.4 * Math.cos(th - 1.4), y + r * 0.4 * Math.sin(th - 1.4), 1]], { col: h > 0.6 ? [1.6, 1.15, 0.5] : h > 0.3 ? CRIMSON.base : "#5a0c1c", wob: 0 });
  }
}

// one soldier facing the lens. (x, y): between his feet. s: 1 = 300 px tall. haze: 0 near .. 1 lost in the heat
// four kinds (helm, shield, spear), and when he runs four drawings, each man on his own beat
function man(P, x, y, s, i, t, haze, run = 0) {
  const c = (near, far = "#f08a42") => mixc(near, far, haze);
  const kind = Math.floor(hash(i + 31) * 4), beat = run ? (Math.floor(t * 12 + 1e-6) + Math.floor(hash(i + 8) * 4)) % 4 : -1;
  const sx = hash(i + 2) > 0.5 ? 1 : -1, tall = 0.9 + 0.22 * hash(i + 21), bob = run ? (beat % 2 ? 4 : 26) : 0;
  const lean = (hash(i + 4) - 0.5) * 0.14, q = (pts) => pts.map(([u, v, h]) => [x + s * (u + lean * -v), y + s * (v * tall - bob), h]);
  const ink = c(INK, "#a8401e"), o = { ink, inkW: Math.max(0.6, 3.6 * s), wob: 0.3, rim: c("#ffd88a", "#ffd9a0"), rimW: 9 * s, rimDir: [-0.55, -0.85] };
  const limb = (pts, w, col) => { P.line(q(pts), w.map((v) => (v + 7) * s), ink, { wob: 0 }); P.line(q(pts), w.map((v) => v * s), col, { wob: 0 }); };
  // legs: a bent knee drives at the lens; the lifted boot is bigger
  for (const m of [-1, 1]) {
    const up = run ? (beat === (m < 0 ? 0 : 2) ? 1 : beat % 2 ? 0.35 : 0) : m === sx ? 0.3 : 0;
    const foot = [m * (30 + 8 * up), -62 * up * (run ? 1 : 0.1)], knee = [m * (26 + 30 * up), -66 - 14 * up];
    limb([[m * 22, -120], knee, foot], [34, 30, 22], c("#4a1420"));
    P.fill(q(oval(foot[0] + m * 4, foot[1] - 4, 20 + 12 * up, 12 + 7 * up, 8)), { col: c("#2a0a12"), ink, inkW: o.inkW * 0.6, wob: 0 });
    if (s > 0.16 && up > 0.2) P.fill(q(oval(knee[0], knee[1], 17, 21, 7)), { col: c(BRONZE.base), ink, inkW: o.inkW * 0.7, wob: 0 });
  }
  // the spear: upright at rest, levelled at the lens on the run
  const hx = sx * 70, L = 340 + 60 * hash(i), tilt = (hash(i + 13) - 0.5) * 70;
  const butt = run ? [sx * 128, -316 - 20 * (beat % 2)] : [hx - tilt * 0.4, -20], head = run ? [sx * 6 - sx * 50 * hash(i + 3), -96] : [hx + tilt, -L - 20];
  limb([butt, head], [7, 6], c("#2a0a12", "#b04c22"));
  const dx = head[0] - butt[0], dy = head[1] - butt[1], l = Math.hypot(dx, dy), ax = dx / l, ay = dy / l, big = run ? 1.7 : 1;
  const tip = (u, v) => [head[0] + (ax * u - ay * v) * big, head[1] + (ay * u + ax * v) * big, 1];
  P.fill(q([tip(-4, -12), tip(52, 0), tip(-4, 12), tip(-16, 0)]), { col: c("#e8efff", "#f49a50"), ink, inkW: 1.6 * s + 0.4, wob: 0 });
  P.fill(q([[-60, -212], [-34, -232], [34, -232], [60, -212], [48, -104, 1], [0, -116, 1], [-48, -104, 1]]), { ...o, col: c(i % 3 ? CRIMSON.dark : CRIMSON.base) });
  // the helmet, four crests
  P.fill(q([[-34, -224], [-36, -268], [-18, -292], [0, -298], [18, -292], [36, -268], [34, -224], [12, -214], [0, -248, 1], [-12, -214]]), { ...o, col: c(kind === 2 ? BRONZE.lit : BRONZE.base) });
  if (kind % 2) for (const m of [-1, 1]) P.fill(q([[m * 20, -250, 1], [m * 4, -244], [m * 5, -234], [m * 22, -242, 1]]), { col: c("#1a050c", "#8a3016"), wob: 0 });
  else P.fill(q([[-22, -250, 1], [22, -250, 1], [7, -238], [0, -222, 1], [-7, -238]]), { col: c("#1a050c", "#8a3016"), wob: 0 });
  const crest = [
    [[-8, -296], [-26, -330], [6, -344], [44, -328], [58, -292, 1], [26, -312], [8, -292]],
    [[-12, -294], [-20, -352], [0, -376, 1], [20, -352], [12, -294]],
    [[-12, -292, 1], [0, -354, 1], [12, -292, 1]],
    [[-28, -282, 1], [-64, -306], [-62, -350, 1], [-44, -316], [-14, -298], [14, -298], [44, -316], [62, -350, 1], [64, -306], [28, -282, 1]],
  ][kind];
  P.fill(q(sx > 0 ? crest : crest.map(([u, v, h]) => [-u, v, h])), { ...o, col: c(kind > 1 ? BRONZE.lit : CRIMSON.lit) });
  const near = s > 0.55, pen = (pts, w, col) => P.line(q(pts), w.map((v) => v * s), col, { wob: 0 });
  if (near) { // close to the lens: eyes in the slot, a shouting mouth, crest hairs, breastplate and belt
    for (const m of [-1, 1]) {
      P.fill(q(oval(m * 11, -243, 5, 3.5, 6)), { col: [2.2, 1.6, 0.5], wob: 0 });
      pen([[m * 30, -262], [m * 24, -228], [m * 12, -218]], [0, 5, 0], ink);
      pen([[m * 6, -208], [m * 34, -196], [m * 38, -166]], [0, 6, 0], ink);
      pen([[m * 8, -200], [m * 24, -194], [m * 30, -176]], [0, 6, 0], c("#e8a13c"));
    }
    P.fill(q([[-9, -222, 1], [0, -226], [9, -222, 1], [5, -211], [-5, -211]]), { col: c("#2a040c"), ink, inkW: 2 * s, wob: 0 });
    pen([[-30, -272], [-16, -290], [4, -295]], [0, 6, 0], c("#ffe6b0"));
    for (const k of [-1, 0, 1]) pen([[k * 8, -300], [sx * (10 + k * 12), -326], [sx * (30 + k * 10), -336 + 8 * k]], [0, 3.5, 0], ink);
    pen([[-50, -132], [0, -138], [50, -132]], [10, 10, 10], c(BRONZE.base));
    for (const u of [-34, -12, 10, 32]) pen([[u, -128], [u * 1.15, -110]], [8, 5], c(BRONZE.dark));
  }
  // the far arm: pauldron to fist on the shaft
  const grip = run ? [butt[0] + dx * 0.34, butt[1] + dy * 0.34] : [butt[0] + dx * 0.5, butt[1] + dy * 0.5];
  limb([[sx * 48, -208], [sx * 90, -168], grip], [30, 24, 18], c("#8a5446"));
  P.fill(q(oval(grip[0], grip[1], 18, 16, 8)), { col: c("#d89c74"), ink, inkW: o.inkW * 0.8, wob: 0 });
  if (near) {
    for (const v of [-7, 1, 9]) pen([[grip[0] - 14, grip[1] + v], [grip[0] - 2, grip[1] + v + 2], [grip[0] + 8, grip[1] + v]], [0, 3.5, 0], ink);
    const wrist = [mix(sx * 90, grip[0], 0.62), mix(-168, grip[1], 0.62)];
    pen([wrist, [mix(sx * 90, grip[0], 0.82), mix(-168, grip[1], 0.82)]], [28, 26], c(BRONZE.base));
  }
  P.fill(q(oval(sx * 50, -212, 24, 20, 8)), { ...o, col: c(BRONZE.base) });
  // the shield, on the other arm: round, tall, buckler or oval, each at its own tilt
  const bx = -sx * (36 + 12 * hash(i + 17)), by = -146 - (kind === 2 ? 14 : 0) - 12 * hash(i + 19), th = (hash(i + 23) - 0.5) * 0.5;
  const [rx, ry] = [[58, 66], [44, 86], [40, 42], [50, 74]][kind], cs = Math.cos(th), sn = Math.sin(th);
  const turned = (pts) => q(pts.map(([u, v, h]) => [bx + u * cs - v * sn, by + u * sn + v * cs, h]));
  const face = (k) => turned(kind === 1 ? [[-rx * k, -ry * k, 1], [0, -ry * k * 1.12], [rx * k, -ry * k, 1], [rx * k, ry * k * 0.8, 1], [0, ry * k * 1.05], [-rx * k, ry * k * 0.8, 1]] : oval(0, 0, rx * k, ry * k, 12));
  P.fill(face(1), { ...o, col: c(BRONZE.dark), inkW: o.inkW * 1.2 });
  P.fill(face(0.72), { col: c(i % 4 ? "#8e1220" : BRONZE.base), ink, inkW: o.inkW * 0.6, wob: 0 });
  if (s > 0.16) {
    if (kind < 2) P.fill(turned(oval(0, 4, 24, 28, 7, Math.PI, 2 * Math.PI)), { col: c("#e8a13c"), ink, inkW: o.inkW * 0.6, wob: 0 });
    else P.fill(turned([[0, -30, 1], [9, -8], [30, 0, 1], [9, 8], [0, 30, 1], [-9, 8], [-30, 0, 1], [-9, -8]]), { col: c("#e8a13c"), ink, inkW: o.inkW * 0.5, wob: 0 });
  }
}

// a rank too far off to count: one toothed band of helmets and spears
function rank(P, y, s, seed, col, t = 0) {
  const top = [];
  for (let x = -40, i = 0; x < 1330; i++) {
    const w = Math.max(9, (60 + 50 * hash(i + seed)) * s) * (0.6 + 1.3 * hash(i + seed + 5)), h = Math.max(6, (210 + 90 * hash(i + seed + 1)) * s) * (0.55 + 0.75 * hash(i * 3 + seed)) + 60 * s * Math.sin(t * 6 + i);
    top.push([x, y - h * 0.55, 1], [x + w * 0.25, y - h, 1], [x + w * 0.5, y - h * 0.62, 1], [x + w * 0.62, y - h * 1.7, 1], [x + w * 0.68, y - h * 0.6, 1]);
    x += w;
  }
  P.fill([...top, [1340, y + 6, 1], [-50, y + 6, 1]], { col, rim: "#ffc778", rimW: Math.max(0.6, 5 * s), rimDir: [-0.4, -0.9], wob: 0 });
}

function banner(P, x, y, h, t, seed, haze) {
  const c = (near) => mixc(near, "#ee8038", haze), w = h * 0.34, s = Math.sin(t * 5 + seed) * h * 0.04;
  P.line([[x, y], [x, y - h]], [h * 0.024, h * 0.018], c("#2a0810"), { wob: 0 });
  const q = [[x, y - h * 0.96, 1], [x + w * 0.55, y - h * 0.93 + s], [x + w * 1.5, y - h * 0.99 - s, 1], [x + w * 0.95, y - h * 0.8 + s], [x + w * 1.35, y - h * 0.62 + s, 1], [x + w * 0.5, y - h * 0.66 - s], [x, y - h * 0.62, 1]];
  P.fill(q, { col: c(CRIMSON.base), col2: c(CRIMSON.dark), grad: [x, y - h, x + w, y - h * 0.65], hard: 0.6, ink: c(INK), inkW: Math.max(0.8, h * 0.008), rim: c("#ffb060"), rimW: h * 0.018, rimDir: [0, -1], wob: 0.3 });
  P.fill(oval(x + w * 0.5, y - h * 0.79, w * 0.22, w * 0.22, 9, Math.PI, 2 * Math.PI), { clip: q, col: c("#ffc14a"), wob: 0 });
  P.line([[x + w * 0.2, y - h * 0.79], [x + w * 0.82, y - h * 0.79]], [h * 0.012, h * 0.012], c("#ffc14a"), { clip: q, wob: 0 });
  P.fill(oval(x, y - h * 1.02, h * 0.025, h * 0.04, 6), { col: c("#ffd47a"), ink: c(INK), inkW: 1, wob: 0 });
}

// the host, from the horizon down. z: depth (1 = the nearest rank). rush: how far it has run at the lens (depth shrinks by
// exp(-rush)); only rows with depth in [from, to) are drawn
function host(P, t, { hz = 300, floor = 430, unit = 1, run = 0, near = 1.25, mist = 0, rush = 0, from = 0.27, to = 99 } = {}) {
  const k = Math.exp(-rush), rows = [];
  for (let z = near, r = 0; z * k < 28; z *= 1.27, r++) rows.push({ z: z * k, r });
  for (const { z, r } of rows.reverse()) {
    if (z < from || z >= to) continue;
    const s = unit / z, y = hz + floor / z, haze = Math.min(0.92, Math.max(mist, (z - 1.4) / 9));
    if (s < 0.085) { rank(P, y, s, r * 31, mixc("#4a0f18", "#f79a50", haze), run ? t : 0); continue; }
    const gap = 158 * s, off = ((r % 2) * 0.5 + 0.2 * hash(r * 7)) * gap;
    for (let j = -1; j * gap < 1360; j++) {
      const id = r * 97 + j + 5, x = j * gap + off + (hash(id) - 0.5) * gap * 0.24, Y = y + (hash(id + 1) - 0.5) * 26 * s;
      if (hash(id + 2) > 0.93) banner(P, x, Y, 620 * s, t, id, haze);
      else man(P, x, Y, s * (0.88 + 0.24 * hash(id + 3)), id, t, haze, run);
    }
  }
}

// a bank of dust as cel shapes: round lobes under one outline, each with a white lip. Opaque, so it hides what it covers
function puffs(P, y, r, seed, t, { x0 = -80, x1 = 1360, col = "#c8522c", shade = "#8a2a26", lip = "#ffe6b0", bottom = 780 } = {}) {
  const lobes = [];
  for (let x = x0, i = 0; x < x1; i++) { // a big head of dust with two smaller ones boiling off it
    const R = r * (0.4 + 1.3 * hash(i + seed) ** 1.5), Y = y + r * 1.2 * (hash(i + seed + 5) - 0.5) + 5 * Math.sin(t * 7 + i * 1.9);
    lobes.push([x - R * 0.55, Y - R * 0.5, R * 0.5], [x + R * 0.6, Y - R * 0.32 * (1 + hash(i + seed + 9)), R * 0.4], [x, Y, R]);
    x += R * 1.15;
  }
  for (const [x, Y, R] of lobes) P.fill(oval(x, Y, R, R * 0.86, 14), { col, ink: "#3a0a14", inkW: 4.5, wob: 1.2 });
  P.fill(rect(x0, y + r * 0.1, x1, bottom), { col, wob: 0 });
  for (const [x, Y, R] of lobes) {
    const c = oval(x, Y, R, R * 0.86, 14);
    P.fill(oval(x - R * 0.12, Y - R * 0.18, R * 0.82, R * 0.7, 12), { clip: c, col: lip, wob: 1 });
    P.fill(oval(x, Y + R * 0.02, R * 0.86, R * 0.74, 12), { clip: c, col, wob: 1 });
    P.fill(oval(x + R * 0.2, Y + R * 0.86, R * 0.95, R * 0.38, 12), { clip: c, col: shade, wob: 1 });
  }
}

// the king from behind: his cloak, mane and horns against the light, mirrored
function king(P, t, x, y, k) {
  const m = (px, py) => [x - (px - 640) * k, y + (py - FEET) * k, k], o = { t, wind: 1.6, rim: "#ffdc92" };
  inked(P, Math.min(1, Math.max(0.35, k ** 0.6)), () => P.with(m, () => {
    legs(P, o);
    torso(P, { ...o, pose: "raise" });
    cloak(P, o);
    maneBack(P, o);
    P.with(wide, () => {
    for (const h of HORNS) P.fill(h, { col: "#d3a064", col2: "#6a3420", grad: [640, 80, 640, 300], hard: 0.7, ink: INK, inkW: 5, rim: RIM, rimW: 9 });
    P.fill([[512, 160], [552, 108], [640, 86], [728, 108], [768, 160], [800, 250], [900, 300, 1], [810, 330], [880, 450, 1], [760, 400], [736, 500, 1], [690, 410], [646, 540, 1], [606, 420], [540, 510, 1], [530, 390], [408, 468, 1], [474, 340], [396, 318, 1], [490, 260]], { col: MANE.dark, col2: MANE.deep, grad: [640, 100, 640, 440], hard: 0.6, ink: INK, inkW: 5, rim: "#ffdc92", rimW: 10, rimDir: [-0.2, -1] });
    for (const [a, b, c] of [[[590, 110], [556, 250], [520, 420]], [[640, 100], [640, 270], [620, 420]], [[690, 110], [724, 250], [770, 410]]]) { P.line([a, b, c], [0, 18, 0], MANE.mid); P.line([a, [b[0] - 14, b[1]], c], [0, 6, 0], MANE.hi); }
    });
  }));
}
// the king's back, horns and raised sword across the near corner of a shot, in screen space
const fore = (P, t) => king(P, t, 1180, 1040, 0.86);

// ---- the column: 65 shields from the near left to the far right, and the one that already held the answer
const N = 65, VP = [1300, 238], ANSWER = 4, CUT = 10.0, CHORD = -0.12;
const spot = (i) => { const k = 1 / (1 + 0.14 * i); return [VP[0] + (105 - VP[0]) * k, VP[1] + (560 - VP[1]) * k, 134 * k, k]; };
// one shield, whole (part 0), or its top (1) or bottom (-1) half; m moves a half that has been cut away
function shield(P, i, { part = 0, lit = 0, m = null, blaze = 0, dim = 0 } = {}) {
  const [x, y, r, k] = spot(i), answer = i === ANSWER, haze = Math.min(0.8, Math.max(0, 0.55 - k) * 1.4);
  const c = (near) => mixc(mixc(near, "#ffa258", haze), "#3a0a18", dim);
  const th = (s) => Math.asin(Math.max(-1, Math.min(1, CHORD / s)));
  const disc = (s, dx = 0) => {
    const q = part === 0 ? oval(x + dx, y, r * 0.74 * s, r * s, 20) : part > 0 ? oval(x + dx, y, r * 0.74 * s, r * s, 14, Math.PI - th(s), 2 * Math.PI + th(s)) : oval(x + dx, y, r * 0.74 * s, r * s, 14, th(s), Math.PI - th(s));
    return part ? q.map((p, j) => (j === 0 || j === q.length - 1 ? [...p, 1] : p)) : q;
  };
  const draw = () => {
    const ink = { ink: c(INK), inkW: Math.max(0.6, 4.6 * k), wob: 0.3 };
    P.fill(disc(1, 13 * k), { ...ink, col: c(BRONZE.deep) });
    P.fill(disc(1), { ...ink, col: c(BRONZE.base), col2: c(BRONZE.lit), grad: [x + r * 0.2, y + r * 0.4, x - r * 0.5, y - r * 0.7], hard: 0.94, jag: 7 * k, shade: c(BRONZE.dark), shadeW: 20 * k, rim: c(lit ? "#fff6d0" : "#ffb860"), rimW: (lit ? 14 : 7) * k, rimDir: [-0.6, -0.8] });
    P.fill(disc(0.74), { ...ink, col: c(lit ? CRIMSON.lit : CRIMSON.base), col2: c(lit ? CRIMSON.base : CRIMSON.dark), grad: [x - r * 0.4, y - r * 0.4, x + r * 0.4, y + r * 0.5], hard: 0.95 });
    if (answer) {
      const rays = [];
      for (let j = 0; j <= 14; j++) { const a = Math.PI + (j / 14) * Math.PI, R = r * (j % 2 ? 0.36 : 0.66); rays.push([x + R * 0.8 * Math.cos(a), y + r * 0.16 + R * Math.sin(a), 1]); }
      P.fill(rays, { ...ink, col: blaze ? [1.9, 1.5, 0.8] : c("#ffd14a"), col2: blaze ? [2.4, 2.2, 1.7] : c("#ff9a20"), grad: [x, y - r * 0.5, x, y + r * 0.2], hard: 0.6 });
      P.fill([...oval(x, y + r * 0.2, r * 0.27, r * 0.3, 10, Math.PI, 2 * Math.PI)].map(([u, v], j) => (j % 9 ? [u, v] : [u, v, 1])), { col: c("#ffb02e"), ink: c(INK), inkW: 4 * k, wob: 0 });
      P.line([[x - r * 0.5, y + r * 0.26], [x + r * 0.5, y + r * 0.26]], [r * 0.09, r * 0.09], blaze ? [2.2, 1.9, 1.2] : c("#ffd14a"), { clip: disc(0.74) });
    } else if (part >= 0) {
      P.fill(disc(0.3).map(([u, v, h]) => [u, Math.min(v, y - r * 0.02), h]), { ...ink, col: c(lit ? "#fff0c0" : BRONZE.lit), col2: c(BRONZE.base), grad: [x - r * 0.2, y - r * 0.3, x + r * 0.2, y], hard: 0.7 });
    }
    if (part <= 0) for (const s of [-1, 1]) P.line([[x + s * r * 0.12, y + r * 0.2], [x + s * r * 0.3, y + r * 0.66]], [r * 0.07, 0], c(BRONZE.lit), { wob: 0 });
    if (k > 0.2) for (let j = 0; j < 12; j++) { const a = (j / 12) * 6.283 + 0.26; if (part === 0 || part * (Math.sin(a) - CHORD) < -0.12) P.fill(oval(x + r * 0.64 * Math.cos(a), y + r * 0.87 * Math.sin(a), 5.5 * k, 6.5 * k, 6), { col: c("#ffe2a0"), ink: c(INK), inkW: 1.6 * k, wob: 0 }); }
  };
  if (m) P.with(m, draw); else draw();
}
// the spear and its long shadow behind a shield
function post(P, i, t, cut) {
  const [x, y, r, k] = spot(i), top = cut ? y + CHORD * r : y - r * 1.9;
  P.fill([[x - r * 0.6, y + r, 1], [x + r * 0.6, y + r, 1], [x - r * 1.5, y + r * 1.34, 1], [x - r * 2.4, y + r * 1.26, 1]], { col: "#6a1620", a1: 0.55, wob: 0 });
  P.line([[x + r * 0.2, y + r], [x + r * 0.2, top]], [7 * k + 0.6, 6 * k + 0.6], "#2a0a12", { wob: 0 });
  if (!cut) {
    P.fill([[x + r * 0.2 - 12 * k, top, 1], [x + r * 0.2, top - 52 * k, 1], [x + r * 0.2 + 12 * k, top, 1]], { col: "#ffd47a", ink: INK, inkW: 2 * k, wob: 0 });
    const s = Math.sin(t * 6 + i) * 9 * k;
    P.fill([[x + r * 0.2, top + 8 * k, 1], [x + r * 0.2 + 76 * k, top + 20 * k + s, 1], [x + r * 0.2 + 40 * k, top + 28 * k], [x + r * 0.2 + 66 * k, top + 52 * k - s, 1], [x + r * 0.2, top + 42 * k, 1]], { col: CRIMSON.base, ink: INK, inkW: 2 * k, wob: 0 });
  }
}
// the whole column at time t; `now` is how many shields have been compared
function column(P, t, now) {
  for (let i = N - 1; i >= 0; i--) {
    const [x, y, r, k] = spot(i), age = t - CUT - 0.0035 * i, cut = age > 0 && i !== ANSWER;
    post(P, i, t, cut);
    if (!cut) {
      const lift = t < CUT && i <= now && i > now - 3 ? r * 0.34 * (1 - (now - i) / 3) : 0;
      shield(P, i, { lit: lift ? 1 : 0, blaze: i === ANSWER && t > CUT + 0.3 ? 1 : 0, m: lift ? (px, py) => [px, py - lift] : null });
      continue;
    }
    const w = r * 0.74 * 0.99, base = [x, y + r], lean = (hash(i + 11) - 0.5) * 0.5 * smooth(0.05, 0.5, age);
    shield(P, i, { part: -1, dim: 0.55 * smooth(0.1, 0.8, age), m: (px, py) => { const u = px - base[0], v = py - base[1]; return [base[0] + u * Math.cos(lean) - v * Math.sin(lean), base[1] + u * Math.sin(lean) + v * Math.cos(lean)]; } });
    if (age < 0.25) { // the bright bevel of the fresh cut, gone in six frames
      const Y = y + CHORD * r;
      P.fill([[x - w, Y, 1], [x, Y - 5 * k], [x + w, Y - 3 * k, 1], [x, Y + 4 * k]], { col: [2.0, 1.35, 0.6], ink: INK, inkW: 1.6 * k, wob: 0 });
    }
    // the top half slides along the cut, tips and drops, each in its own time
    const dl = Math.hypot(VP[0] - x, VP[1] - y), ux = (VP[0] - x) / dl, uy = (VP[1] - y) / dl;
    const slide = 46 * k * outCubic(age * 7), a = Math.max(0, age - 0.08 - 0.34 * hash(i + 14)), fall = (2100 * a * a - (260 + 500 * hash(i + 8)) * a) * k, th = (hash(i + 3) - 0.3) * (1.2 * smooth(0, 0.2, age) + 7 * a);
    const cx = x, cy = y - r * 0.55, m = (px, py) => { const u = px - cx, v = py - cy; return [cx + u * Math.cos(th) - v * Math.sin(th) + ux * slide + (hash(i + 5) - 0.6) * 620 * k * a, cy + u * Math.sin(th) + v * Math.cos(th) + Math.min(uy * slide + fall, y + r * 1.0 - cy)]; };
    shield(P, i, { part: 1, m, dim: 0.55 * smooth(0.1, 0.8, age) });
    if (age < 0.2) P.line([[x - r * 0.74, y + CHORD * r], [x + r * 0.74, y + CHORD * r]], [0, 10 * k * (1 - age * 5), 0], [2.6, 2.1, 1.2], { wob: 0 });
  }
}
// the comparisons: a spark hops down the column and throws a thread back to every shield it was weighed against
function threads(P, t, now) {
  const head = Math.floor(now);
  if (head < 1) return;
  const top = (i) => { const [x, y, r] = spot(i); return [x, y - r * 1.02]; };
  const arc = (a, b, w, al) => { const A = top(a), B = top(b), lift = Math.hypot(A[0] - B[0], A[1] - B[1]) * 0.42; P.line([A, [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - lift], B], [0.6, w, 0.6], [2.2, 1.5, 0.55], { a1: al, wob: 0 }); };
  for (let i = Math.max(0, head - 30); i < head; i++) arc(i, head, 4.2, 0.85);
  for (let h = 3; h < head - 1; h += 4) for (let i = 0; i < h; i += 3) arc(i, h, 2.2, 0.4);
  const [x, y] = top(head), r = spot(head)[2];
  const R = 8 + r * 0.3 * (1 - (now - head));
  P.fill([[x - R * 2.4, y, 1], [x - R * 0.3, y - R * 0.3, 1], [x, y - R * 2.4, 1], [x + R * 0.3, y - R * 0.3, 1], [x + R * 2.4, y, 1], [x + R * 0.3, y + R * 0.3, 1], [x, y + R * 2.4, 1], [x - R * 0.3, y + R * 0.3, 1]], { col: [2.6, 2.2, 1.3], wob: 0 });
}

// everything `draw` queues, recast in three tones of gold; the ink turns a deep red-brown
const GOLD = [[0, [0.42, 0.06, 0.02]], [0.1, [0.62, 0.13, 0.02]], [0.3, [1.15, 0.45, 0.05]], [0.55, [1.6, 1.0, 0.24]], [0.85, [1.85, 1.6, 0.95]], [9, [2.3, 2.1, 1.5]]];
function gold(c) {
  const v = rgb(c), l = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2];
  let i = 1;
  while (l > GOLD[i][0]) i++;
  const [a, b] = [GOLD[i - 1], GOLD[i]];
  return mixc(a[1], b[1], (l - a[0]) / (b[0] - a[0]));
}
function gilded(P, draw) {
  const n = P.queue.length;
  draw();
  for (const d of P.queue.slice(n)) {
    for (const key of ["col", "col2", "shade"]) if (d[key]) d[key] = gold(d[key]);
    d.ink = "#5a1004";
    if (d.rim) d.rim = [2.3, 2.0, 1.3];
  }
}
// the pup's spot holds the king: the same figure in the same pose, made of light
function lightForm(P, t, x, y, k, a1 = 1) {
  P.fill([[x - 340 * k, y - 6], [x - 280 * k, y - 520 * k], [x - 80 * k, y - 1100 * k], [x + 80 * k, y - 1100 * k], [x + 280 * k, y - 520 * k], [x + 340 * k, y - 6]], { col: [1.7, 1.15, 0.45], add: 0.7, soft: 90 * k + 24, a1: a1 * 0.6, wob: 0 });
  gilded(P, () => figure(P, { t, pose: "rest", expression: "calm", x, y, k, wind: 2.2 }));
}
// side: -1 the arc behind a figure standing at the centre, 1 the arc in front of him, 0 the whole ring
function ring(P, x, y, rx, w, col, a1, side = 0) {
  const pts = side ? oval(x, y, rx, rx * 0.24, 16, side > 0 ? 0 : Math.PI, side > 0 ? Math.PI : 2 * Math.PI) : [...oval(x, y, rx, rx * 0.24, 26), [x + rx, y]];
  P.line(pts, [w, w], col, { a1, wob: 0 });
}
// dark crimson cloud streaks: the value that keeps the armour off the white horizon. s: size
function cloud(P, y, s, t, a1 = 1) {
  [[640, y + 12, 520, 46], [210, y - 30, 300, 24], [1100, y - 8, 330, 30], [420, y - 70, 170, 13]].forEach(([cx, cy, w, h], n) => {
    const x = cx + 16 * Math.sin(t * 0.8 + n * 2), top = [], under = [];
    for (let i = 1; i < 6; i++) {
      const u = i / 6, env = Math.sin(Math.PI * u), R = h * s * env * (0.6 + 0.8 * hash(n * 9 + i));
      top.push([x - w + 2 * w * (u - 0.07), cy - R * 0.6], [x - w + 2 * w * u, cy - R], [x - w + 2 * w * (u + 0.08), cy - R * 0.35, 1]);
      under.unshift([x - w + 2 * w * u, cy + h * s * env * (0.25 + 0.3 * hash(n * 5 + i))]);
    }
    P.fill([[x - w * 1.12, cy, 1], ...top, [x + w * 1.12, cy + 4, 1], ...under], { col: "#8a1426", col2: "#46061c", grad: [x, cy - h, x, cy + h * 0.5], hard: 0.55, rim: "#ffb050", rimW: 7, rimDir: [0, 1], a1, wob: 1.5 });
  });
}

// ---- the shots, in order: [start, draw]
const sky = (F, t, hz, cam = {}, { sun = 640, r = 90, lift = 90, k = 1 } = {}) => F.sky("PLAIN", { t, b: [hz, sun, r, lift], k, ...cam });
const dust = (F, t, x, y, w, swell, k = 1, cam = {}, lit = 0) => F.sky("DUST", { t, a: [Math.round(lit * 255), 0, 0].reduce((h, v) => h + v.toString(16).padStart(2, "0"), "#"), b: [x, y, w, swell], k, blend: "over", ...cam });
const LOOK = { bloom: 0.55, knee: 0.97, vig: 0.34, sat: 1.12, grain: 0.035 };
const CLEAN = { bloom: 0, knee: 1.05, vig: 0, grain: 0, fringe: 0, sat: 1 };

const SHOTS = [
  // the pup on its island; the wind rises, the ground answers
  [0, (F, t) => {
    const k = smooth(0.1, 1.15, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 70, k), zoom: mix(1, 1.75, k) };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    if (t > 0.5) for (const [x, s] of [[-40, 0], [1320, 7]]) dust(F, t * 2 + s, x, mix(900, 470, outCubic(ramp(0.5, 1.15, t))), 520, 150, 0.92);
    F.cels((P) => {
      for (let i = 0; i < 3; i++) { const a = t - 0.45 - i * 0.22; if (a > 0 && a < 0.6) ring(P, PUP[0], PUP[1] + 56, 70 + 260 * outCubic(a / 0.6), 6 * (1 - a / 0.6), [2.2, 1.4, 0.4], 1 - a / 0.6); }
      if (t > 0.3) motes(P, t, Math.round(60 * ramp(0.3, 1.1, t)), 5, 1100);
    }, cam);
    if (t > 0.55) F.sky("SPEED", { t, a: "#ffe2b0", aa: 0.5 * ramp(0.55, 1.1, t), b: [PUP[0], PUP[1], 0.45, 0], blend: "over" });
    return t < 0.15 ? CLEAN : { ...LOOK, vig: 0.62 * k, grain: 0.03 * k, bloom: 0.5 * k, knee: 1, tint: [1, 1 - 0.2 * k, 1 - 0.34 * k], sat: 1 + 0.15 * k };
  }],
  // the walls of the world blow away, and the pup stands up as a king of light
  [1.1, (F, t) => {
    const a = t - 1.1, k = smooth(0, 0.9, a), cam = { x: mix(PUP[0], 640, k), y: mix(PUP[1] - 70, 360, k), zoom: mix(1.75, 1.0, outCubic(k)) };
    sky(F, t, 470, cam, { sun: 640, r: 130, lift: 120 });
    F.sky("BLOW", { t, tex: F.plate(t), b: [PUP[0], PUP[1], Math.max(0, a - 0.12) * 0.95, 0], blend: "over", ...cam });
    if (a < 0.35) for (const [x, s] of [[-40, 0], [1320, 7]]) dust(F, t * 2 + s, x, 470 + 1300 * a, 520, 150, 0.92 * (1 - a / 0.35), cam);
    const d = twos(t), grow = outBack(ramp(1.6, 2.35, d)), x = PUP[0], y = PUP[1] + 52, s = mix(0.2, 0.56, grow);
    const hit = t - 2.45;
    const rings = (P, side) => { for (let i = 0; i < 2; i++) { const b = hit - i * 0.09; if (b > 0 && b < 0.4) ring(P, x, y, 90 + 1500 * outCubic(b / 0.4), 16 * (1 - b / 0.4), [2.4, 1.8, 0.8], 1 - b / 0.4, side); } };
    F.cels((P) => {
      if (hit >= 0) { cloud(P, 418, 0.95, t, ramp(2.5, 2.62, t)); rings(P, -1); }
    }, cam);
    // the pup, whole, above the breaking wall: it swells and turns to gold where it lies
    if (t < 1.55) {
      const g = smooth(1.2, 1.5, t);
      F.cels((P) => P.fill(oval(x, PUP[1] + 8, 130 + 60 * g, 110 + 70 * g, 20), { col: [1.6, 1.05, 0.4], add: 1, soft: 70, a1: 0.55 * g, wob: 0 }), cam);
      F.sky("PUPCUT", { t, tex: F.plate(t), a: t >= 1.5 ? "#ff0000" : "#000000", b: [PUP[0], PUP[1] + 2 - 14 * g, 1 + 0.16 * g + 0.012 * Math.sin(t * 40) * g, ramp(1.15, 1.45, t)], blend: "over", ...cam });
    }
    F.cels((P) => {
      if (t >= 1.55 && hit < 0) lightForm(P, d, x, y, s);
      else if (hit >= 0 && hit < 3 / 24) flat(P, hit < 1 / 24 ? "#7a1a06" : "#fff1c8", () => figure(P, { t: d, expression: "calm", pose: "rest", x, y, k: 0.58, wind: 2.2 }));
      else if (hit >= 0) {
        P.fill(oval(x, y + 4, 150, 20, 20), { col: "#5a0a18", a1: 0.7, soft: 8, wob: 0 });
        figure(P, { t: d, expression: "calm", pose: "rest", x, y, k: 0.58, wind: 2.2, glow: 1.6 });
      }
      rings(P, 1);
      burst(P, hit, x, y - 260, 46, 800, "#ffe2a0", 17);
      motes(P, t, 56, 5, 1400);
    }, cam);
    if (t >= 2.45) dust(F, t, x, 712, 760, 60, ramp(2.45, 2.62, t), cam);
    F.sky("SPEED", { t, a: "#fff1c8", aa: 0.6 * ramp(1.2, 1.6, t) * (1 - ramp(2.5, 2.75, t)), b: [x, y - 160, 0.4, 0], blend: "over" });
    const warm = 1 - ramp(0, 0.5, a);
    return { ...LOOK, vig: mix(0.34, 0.62, warm), tint: [1, 1 - 0.2 * warm, 1 - 0.34 * warm], flash: t >= 2.45 && t < 2.49 ? 0.7 : 0, flashC: [1, 0.93, 0.76], zoomBlur: 0.1 * Math.exp(-Math.max(0, t - 2.45) * 9) * (t >= 2.45), bars: 0.07 * k };
  }],
  // he plants his feet
  [2.75, (F, t) => {
    const hit = 3.0, a = t - hit, d = twos(t, 24), drop = -130 * (1 - ramp(2.75, hit, d) ** 2), squash = 26 * Math.exp(-Math.max(0, a) * 9) * (a >= 0);
    const cam = { x: 643, y: 800 + 8 * outCubic(a), zoom: 1.82 + 0.12 * outCubic(a / 1.2), roll: -0.07 };
    if (a >= -1e-6 && a < 2 / 24 - 1e-6) { // two drawings: ink on white heat
      F.cels((P) => {
        P.fill(rect(-200, -200, 1500, 900), { col: a < 1 / 24 ? "#fff3d8" : "#1a0410" });
        for (let i = 0; i < 26; i++) { const an = (i / 26) * 6.283 + hash(i), L = 300 + 700 * hash(i + 3); P.line([[640 + 130 * Math.cos(an), 610 + 40 * Math.sin(an)], [640 + L * Math.cos(an), 610 + L * 0.5 * Math.sin(an)]], [26 * hash(i + 9) + 4, 0], a < 1 / 24 ? "#1a0410" : i % 2 ? "#ff3a20" : "#fff3d8", { wob: 0 }); }
      });
      F.cels((P) => flat(P, a < 1 / 24 ? "#1a0410" : "#fff3d8", () => { legs(P, { t }); torso(P, { t, pose: "rest" }); }, a < 1 / 24 ? "#fff3d8" : "#1a0410"), { x: 643, y: 640, zoom: 1.2, roll: -0.07 });
      return { bloom: 0, grain: 0.06, vig: 0.2 };
    }
    sky(F, t, 440, {}, { sun: 290, r: 120, lift: 66 });
    F.cels((P) => {
      cloud(P, 250, 0.8, t);
      if (a >= 0) { // the ground splits from under both soles
        const g = outCubic(a * 5);
        for (let i = 0; i < 18; i++) { let x = i % 2 ? 850 : 436, y = 540 - (i % 2) * 24; const an = (i % 2 ? 0 : Math.PI) + (Math.floor(i / 2) - 4) * 0.46, pts = [[x, y, 1]]; for (let j = 0; j < 5; j++) { x += 78 * g * Math.cos(an + (hash(i * 7 + j) - 0.5) * 1.3); y += 34 * g * Math.sin(an + (hash(i * 7 + j) - 0.5) * 1.3); pts.push([x, y, 1]); } P.line(pts, [17, 9, 0], "#3a0614", { wob: 0 }); P.line(pts.map(([u, v]) => [u, v + 4, 1]), [6, 3, 0], [1.8, 1.2, 0.5], { wob: 0 }); }
      }
    });
    F.cels((P) => P.with((x, y) => [x, y + drop + squash * Math.max(0, (FEET - y) / 300)], () => {
      cloak(P, { t: d, wind: 1.8 });
      maneBack(P, { t: d, wind: 1.8 });
      legs(P, { t: d, wind: 2, rim: "#ffdc92" });
      torso(P, { t: d, wind: 2, pose: "rest", rim: "#ffdc92" });
    }), cam);
    if (a >= 0) dust(F, t, 640, mix(780, 690, outCubic(a * 3)), 900, 70, 0.95);
    if (a >= 0) dust(F, t + 4, 80, 680 - 80 * outCubic(a * 2), 400, 80);
    if (a >= 0) dust(F, t + 9, 1220, 670 - 80 * outCubic(a * 2), 400, 80);
    F.cels((P) => {
      burst(P, a, 470, 650, 26, 520, "#5a1220", 31);
      burst(P, a, 830, 640, 26, 560, "#ffe2a0", 57);
      motes(P, t, 30, 9, 900);
    });
    return { ...LOOK, zoomBlur: a >= 0 ? 0.08 * Math.exp(-a * 10) : 0.05, zoomAt: [0.5, 0.15], bars: 0.07 };
  }],
  // the eyes open
  [4.0, (F, t) => {
    const d = twos(t), open = outBack(ramp(4.3, 4.55, d)), cam = { x: 640 + 8 * (t - 4), y: 214, zoom: mix(2.95, 3.3, outCubic((t - 4) / 1.1)), roll: -0.05 };
    sky(F, t, 640, { zoom: 1.5 }, { sun: 200, r: 150, lift: 180 });
    F.cels((P) => bust(P, { t: d, wind: 2.2, expression: t < 4.55 ? "calm" : "power", open: Math.max(0.03, open), glow: 0.8 + 1.4 * smooth(4.35, 4.6, t) + 1.2 * Math.exp(-Math.max(0, t - 4.55) * 6) * (t > 4.55), pose: "rest", arms: false }), bigCam(cam));
    F.cels((P) => motes(P, t, 26, 21, 1300, 1.6));
    if (t > 4.55) F.sky("SPEED", { t, a: "#3a0614", aa: 0.6, b: [640, 340, 0.62, 0], blend: "over" });
    return { ...LOOK, bars: 0.13, bloom: 0.7 };
  }],
  // the plain, and the host to the horizon; he stands small before it, seen from behind
  [5.1, (F, t) => {
    const u = outCubic(ramp(5.1, 6.9, t)), d = twos(t), cam = { x: 640, y: mix(420, 360, u), zoom: mix(1.3, 1.0, u) };
    sky(F, t, 262, cam, { sun: 760, r: 100, lift: 74 });
    F.cels((P) => {
      host(P, t, { hz: 262, floor: 520, unit: 0.62, near: 1.45 });
      puffs(P, 650, 46, 3, t * 0.3, { col: "#a83a26", shade: "#6a1a22", lip: "#ffd88a" });
    }, cam);
    F.cels((P) => {
      // the ledge: a lit top, a turned face and a dark foot
      P.fill([[-140, 608, 1], [60, 588, 1], [250, 592], [470, 586, 1], [545, 604, 1], [640, 668, 1], [830, 700, 1], [1040, 790, 1], [-140, 800, 1]], { col: "#56121c", col2: "#2c0814", grad: [300, 590, 300, 760], hard: 0.5, ink: INK, inkW: 4.5, rim: "#ffcc7a", rimW: 7, rimDir: [0.2, -1], tex: 0.6 });
      P.fill([[-140, 608, 1], [60, 588, 1], [250, 592], [470, 586, 1], [545, 604, 1], [500, 622, 1], [300, 614], [180, 626, 1], [-140, 640, 1]], { col: "#b4402a", col2: "#e8844a", grad: [200, 634, 240, 590], hard: 0.6, ink: INK, inkW: 3.4 });
      P.fill([[500, 622, 1], [545, 604, 1], [640, 668, 1], [830, 700, 1], [1040, 790, 1], [760, 790, 1], [640, 716, 1], [560, 690, 1]], { col: "#801e22", ink: INK, inkW: 3.4 });
      P.fill([[180, 626, 1], [300, 614, 1], [330, 690, 1], [250, 800, 1], [130, 800, 1], [214, 690, 1]], { col: "#1e0510", wob: 1 });
      P.line([[-140, 607], [60, 588], [250, 592], [470, 586], [545, 604]], [4, 5, 4], "#ffd88a", { wob: 0.6 });
      for (const run of [[[300, 614], [336, 652], [326, 700]], [[640, 668], [622, 712], [656, 760]], [[90, 634], [120, 668], [96, 720]]]) P.line(run, [5, 3, 0], INK);
      P.fill(oval(352, 597, 120, 10, 16), { col: "#3a0a12", a1: 0.75, soft: 4, wob: 0 });
      king(P, d, 352, 596, 0.45);
    }, cam);
    F.cels((P) => motes(P, t, 36, 33, 700));
    return { ...LOOK, bars: 0.05, flash: t < 5.14 ? 0.5 : 0, flashC: [1, 0.93, 0.76] };
  }],
  // the column of 65, weighed one against every one before it
  [6.9, (F, t) => {
    const now = (N - 1) * ramp(7.05, 8.9, t) ** 2.2, u = ramp(6.9, 9.0, t), cam = { x: mix(560, 690, smooth(0, 1, u)), y: mix(390, 350, u), zoom: mix(1.18, 1.0, outCubic(u)), roll: -0.025 };
    sky(F, t, VP[1], cam, { sun: VP[0], r: 82, lift: 34 });
    F.cels((P) => {
      host(P, t, { hz: VP[1], floor: 62, unit: 0.07, near: 1.3, mist: 0.78 });
      column(P, t, now);
    }, cam);
    F.cels((P) => threads(P, t, now), cam);
    F.cels((P) => { fore(P, twos(t)); motes(P, t, 22, 41, 500); });
    return { ...LOOK, bars: 0.08 };
  }],
  // the blade drawn back; everything holds its breath
  [9.0, (F, t) => {
    const d = twos(Math.min(t, 9.45)), k = outCubic(ramp(9.0, 9.4, d)), cam = { x: mix(664, 650, ramp(9, 9.85, t)), y: 378, zoom: mix(1.22, 1.34, ramp(9, 9.85, t)), roll: -0.1 };
    sky(F, t, 560, { zoom: 1.3 }, { sun: 330, r: 130, lift: 190, k: mix(1, 0.62, smooth(9.3, 9.6, t)) });
    F.cels((P) => bust(P, { t: d, expression: "power", pose: pose("rest", "drawn", k), arms: false, wind: mix(2, 0.5, k), glow: 1.2 + smooth(9.4, 9.8, t) }), bigCam(cam));
    F.cels((P) => {
      const p = POSES.film, [, E, H] = p.r; // the elbow is under the frame, so the forearm comes up out of it
      P.line([E, H], [124, 96], INK, { wob: 0 });
      P.line([E, H], [112, 84], "#8c7c90", { wob: 0 });
      P.line([[E[0] - 6, E[1] - 22], [H[0], H[1] - 18]], [30, 26], "#d9cfc8", { wob: 0 });
      P.line([lerpPt(E, H, 0.25), lerpPt(E, H, 0.68)], [128, 108], INK, { wob: 0 });
      P.line([lerpPt(E, H, 0.27), lerpPt(E, H, 0.66)], [116, 96], BRONZE.base, { wob: 0 });
      P.line([lerpPt(E, H, 0.34), lerpPt(E, H, 0.6)], [30, 24], BRONZE.lit, { wob: 0 });
      sword(P, H, p.blade, { t: d, glow: 0.5 + smooth(9.4, 9.8, t), wind: 0.6 });
      hand(P, H, p.blade, E, { k: 1.14 });
    }, cam);
    F.cels((P) => { // one glint runs up the edge
      const g = ramp(9.5, 9.82, t), [hx, hy] = POSES.film.r[2], an = POSES.film.blade, x = hx + Math.sin(an) * 480 * g + 40 * g * g, y = hy - Math.cos(an) * 480 * g, R = 70 * Math.sin(Math.PI * g);
      if (R > 2) P.fill([[x - R, y, 1], [x - R * 0.12, y - R * 0.12, 1], [x, y - R, 1], [x + R * 0.12, y - R * 0.12, 1], [x + R, y, 1], [x + R * 0.12, y + R * 0.12, 1], [x, y + R, 1], [x - R * 0.12, y + R * 0.12, 1]], { col: [3, 2.8, 2.2], wob: 0 });
    }, cam);
    return { ...LOOK, bars: 0.13, vig: 0.34 + 0.3 * smooth(9.3, 9.7, t), sat: 1.12 };
  }],
  // the arm and the curved blade come across the lens: the arc they draw is the cut
  [9.8333, (F, t) => {
    const n = Math.floor((t - 9.8333) * 24 + 1e-6), th = [0.72, 1.18, 1.75, 2.32][Math.min(3, n)];
    const cam = { x: 690, y: 352, zoom: 1.0, roll: -0.025 }, R = 720, C = [700, -20];
    const at = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
    sky(F, t, VP[1], cam, { sun: VP[0], r: 82, lift: 34, k: 0.55 });
    F.cels((P) => { host(P, t, { hz: VP[1], floor: 62, unit: 0.07, near: 1.3, mist: 0.78 }); column(P, t, N); P.fill(rect(-200, -200, 1500, 900), { col: "#3a0414", a1: 0.3, wob: 0 }); }, cam);
    F.cels((P) => {
      // the crescent smear behind the edge, tapered to nothing at its tail
      const tail = Math.max(0.15, th - [0.5, 0.8, 1.15, 1.6][Math.min(3, n)]), arc = (r0, w, col, o) => {
        const u = Array.from({ length: 12 }, (_, i) => i / 11);
        P.fill([...u.map((v) => at(mix(tail, th, v), r0)), [...at(th + 0.07, r0 - w * 0.4), 1], ...[...u].reverse().map((v) => at(mix(tail, th, v), r0 - w * v ** 1.6))], { col, wob: 0, ...o });
      };
      arc(R + 14, 250, "#c8140c");
      arc(R, 190, [2.3, 1.2, 0.35]);
      arc(R - 16, 110, [2.9, 2.75, 2.3]);
      if (n === 3) { const [x, y] = spot(0), p = [x, y + CHORD * spot(0)[2]]; P.line([[p[0] - 120, p[1] + 32], p, [VP[0], VP[1]]], [20, 34, 2], [3, 2.8, 2.3], { wob: 0 }); }
      const k = 0.98, H = at(th, 180), S = at(th - 0.6, -190), E = at(th - 0.2, 40), blade = th + Math.PI / 2;
      P.line([S, E, H], [250, 190, 122], INK, { wob: 0 });
      P.line([S, E, H], [234, 176, 108], "#b3a6a8", { wob: 0 });
      P.line([S, [E[0] - 34, E[1] - 20], H], [0, 70, 30], "#d9cfc8", { wob: 0 });
      P.line([lerpPt(E, H, 0.25), lerpPt(E, H, 0.72)], [182, 148], INK, { wob: 0 });
      P.line([lerpPt(E, H, 0.27), lerpPt(E, H, 0.7)], [166, 132], BRONZE.base, { wob: 0 });
      for (const u of [0.34, 0.62]) P.line([lerpPt(E, H, u), lerpPt(E, H, u + 0.05)], [164 - 34 * u, 164 - 34 * u], CRIMSON.base, { wob: 0 });
      sword(P, H, blade, { t, k, rim: "#ffdc92" });
      hand(P, H, blade, E, { k: 1.6 });
    });
    F.sky("SPEED", { t, a: "#fff1c8", aa: 0.35 + 0.2 * n, b: [700, 300, 0.45, 0], blend: "over" });
    return { ...LOOK, bars: 0.08, vig: 0.45, zoomBlur: 0.012 * n, zoomAt: [0.5, 0.2] };
  }],
  // one cut
  [10.0, (F, t) => {
    const a = t - CUT, cam = { x: 690 - 20 * a, y: 352, zoom: 1.0 + 0.05 * outCubic(a) + 0.12 * Math.exp(-Math.max(0, a) * 7) * (a >= 0), roll: -0.025 };
    const line = (u) => { const [x, y, r] = spot(0), p = [x, y + CHORD * r]; return [VP[0] + (p[0] - VP[0]) * u, VP[1] + (p[1] - VP[1]) * u]; };
    if (a >= -1e-6 && a < 2 / 24 - 1e-6) { // two drawings: the column in silhouette, the cut through it
      const first = a < 1 / 24 - 1e-6, [paper, body, edge] = first ? ["#fff3d8", "#2a0410", "#e0180c"] : ["#1a0410", "#c81810", "#fff3d8"];
      F.cels((P) => {
        P.fill(rect(-200, -200, 1500, 900), { col: paper });
        for (let i = 0; i < 30; i++) { const v = hash(i + 4), [x, y] = line(0.15 + 1.6 * hash(i)); const an = (hash(i + 9) - 0.5) * 0.5 + (i % 2 ? 0.34 : 3.48); P.line([[x, y], [x + 900 * v * Math.cos(an), y + 900 * v * Math.sin(an) + (hash(i + 2) - 0.5) * 300]], [14 * hash(i + 7) + 2, 0], body, { wob: 0 }); }
      }, cam);
      F.cels((P) => flat(P, body, () => column(P, t, N)), cam);
      F.cels((P) => { const q = [line(1.8), line(1.0), line(0.5), line(0.02)]; P.line(q, [0, 120, 60, 0], edge, { wob: 0 }); P.line(q, [0, 54, 26, 0], first ? "#fff3d8" : "#ffc14a", { wob: 0 }); }, cam);
      return { bloom: 0, grain: 0.06, vig: 0.2, bars: 0.08 };
    }
    sky(F, t, VP[1], cam, { sun: VP[0], r: 82, lift: 34 });
    F.cels((P) => { host(P, t, { hz: VP[1], floor: 62, unit: 0.07, near: 1.3, mist: 0.78 }); column(P, t, N); }, cam);
    F.cels((P) => {
      if (a >= -0.06 && a < 0.5) {
        const g = outCubic(ramp(-0.06, 0.05, a)), f = 1 - smooth(0.12, 0.5, a);
        const q = [line(1.7), line(1.7 - 0.9 * g), line(1.7 - 1.45 * g), line(1.7 - 1.7 * g)];
        P.line(q, [0, 110 * f, 70 * f, 0], [2.4, 0.9, 0.2], { add: 1, soft: 40, a1: 0.55 * f, wob: 0 });
        P.line(q, [0, 40 * f, 24 * f, 0], [2.6, 1.3, 0.35], { wob: 0 });
        P.line(q, [0, 22 * f, 13 * f, 0], [3, 2.8, 2.3], { wob: 0 });
      }
      burst(P, a, 250, 520, 34, 760, "#fff0c0", 71);
      burst(P, a - 0.05, 640, 390, 30, 520, "#ffd070", 83);
    }, cam);
    F.cels((P) => fore(P, twos(t)));
    F.cels((P) => motes(P, t, 30, 47, a < 0 ? 100 : 900));
    if (a >= 0) F.sky("SPEED", { t, a: "#fff1c8", aa: 0.8 * (1 - ramp(0.1, 0.5, a)), b: [250, 500, 0.35, 0], blend: "over" });
    return { ...LOOK, bars: 0.08, flash: a >= 2 / 24 - 1e-6 && a < 3 / 24 - 1e-6 ? 0.6 : 0, flashC: [1, 0.92, 0.7], zoomBlur: a >= 0 ? 0.07 * Math.exp(-a * 8) : 0, zoomAt: [0.2, 0.3] };
  }],
  // the answer, already standing
  [11.2, (F, t) => {
    const u = outCubic(ramp(11.2, 12.3, t)), [x, y] = spot(ANSWER), cam = { x: x + mix(70, 56, u), y: y - 58, zoom: mix(2.2, 2.6, u), roll: 0.045 };
    sky(F, t, VP[1], cam, { sun: VP[0], r: 82, lift: 34 });
    F.cels((P) => { host(P, t, { hz: VP[1], floor: 62, unit: 0.07, near: 1.3, mist: 0.78 }); }, cam);
    F.cels((P) => column(P, t, N), cam);
    F.cels((P) => {
      P.fill(oval(x + 208, y + 10, 74, 10, 18), { col: "#4a0a14", a1: 0.8, soft: 3, wob: 0 });
      P.fill(oval(x + 176, y + 13, 110, 6, 16), { col: "#4a0a14", a1: 0.45, soft: 3, wob: 0 });
      figure(P, { t: twos(t), pose: "rest", expression: "power", x: x + 206, y: y + 10, k: 0.22, wind: 2.4, glow: 1.4, rim: "#ffdc92" });
    }, cam);
    F.cels((P) => { // light stands on it
      const [X, Y, r] = spot(ANSWER);
      P.fill([[X - r * 0.5, Y - r * 4, 1], [X + r * 0.5, Y - r * 4, 1], [X + r * 0.95, Y + r * 0.2, 1], [X - r * 0.95, Y + r * 0.2, 1]], { col: [1.5, 1.05, 0.4], add: 1, soft: 46, a1: 0.22 + 0.04 * Math.sin(t * 5), wob: 0 });
      for (let i = 0; i < 22; i++) { const h = hash(i + 90), Y1 = Y + r - ((h * 400 + t * (60 + 90 * hash(i))) % 340), X1 = X + (hash(i + 4) - 0.5) * r * 2.4; P.fill(oval(X1, Y1, 2.2 + 2 * h, 3 + 3 * h, 6), { col: [2.4, 1.9, 0.9], wob: 0 }); }
    }, cam);
    F.cels((P) => motes(P, t, 18, 53, 380, 1.4));
    return { ...LOOK, bars: 0.1, bloom: 0.7 };
  }],
  // the sword goes up
  [12.3, (F, t) => {
    const d = twos(t), k = outBack(ramp(12.38, 12.8, d)), cam = { x: 640, y: mix(392, 356, ramp(12.3, 12.95, t)), zoom: mix(1.1, 1.0, ramp(12.3, 12.95, t)), roll: -0.09 };
    sky(F, t, 600, cam, { sun: 660, r: 190, lift: 200 });
    F.cels((P) => host(P, t, { hz: 596, floor: 100, unit: 0.22, near: 1.3, mist: 0.3 }), cam);
    dust(F, t, 640, 640, 1200, 60, 0.8, cam);
    F.cels((P) => { cloud(P, 520, 0.9, t, 0.95); figure(P, { t: d, pose: pose("rest", "raise", k), expression: t < 12.62 ? "power" : "shout", jaw: 0.35, glow: 1 + k, x: 560, y: 668, k: 0.52, wind: 2 + k, rim: "#ffdc92" }); }, cam);
    dust(F, t + 2, 640, 668, 900, 60, 0.95, cam);
    F.cels((P) => motes(P, t, 44, 61, 1200));
    return { ...LOOK, bars: 0.07 };
  }],
  // and he roars: the breath in, the jaw thrown open past its mark, then it works on twos
  [12.92, (F, t) => {
    const a = t - 12.92, d = twos(t), beat = a < 2 / 24 ? 0 : a < 6 / 24 ? 2 : 1 + (Math.floor((a - 6 / 24) * 6 + 1e-6) % 2);
    const R = [{ jaw: 0.3, pitch: 0.1, roll: -0.02, dy: 10, wind: 1.6 }, { jaw: 1.0, pitch: -0.08, roll: -0.08, dy: -2, wind: 3.4 }, { jaw: 1.22, pitch: -0.16, roll: -0.11, dy: -14, wind: 5 }][beat];
    const cam = { x: 668, y: 292, zoom: mix(1.2, 1.08, outCubic(a * 3)) + 0.05 * a, roll: 0.06 };
    sky(F, t, 600, { zoom: 1.2 }, { sun: 300, r: 170, lift: 210 });
    F.sky("SPEED", { t, a: "#fff1c8", aa: beat ? 0.9 : 0.3, b: [640, 320, 0.4, 0], blend: "over" });
    F.cels((P) => { for (let i = 0; i < 3; i++) { const b = a - i * 0.16; if (b > 0 && b < 0.45) ring(P, 645, 330, 120 + 900 * outCubic(b / 0.45), 16 * (1 - b / 0.45), [2.2, 1.8, 1.1], 0.8 * (1 - b / 0.45)); } }, cam);
    F.cels((P) => bust(P, { t: d, expression: "shout", jaw: R.jaw, open: beat ? 0.74 : 1, yaw: 0.22, pitch: R.pitch, roll: R.roll, dy: R.dy, pose: "rally", wind: R.wind, glow: beat ? 1.8 : 1.2, rim: "#ffdc92" }), bigCam(cam));
    F.cels((P) => motes(P, t, 40, 67, 1700, 1.3), cam);
    return { ...LOOK, bars: 0.1, zoomBlur: a >= 2 / 24 && a < 5 / 24 ? 0.026 : 0, zoomAt: [0.5, 0.4] };
  }],
  // the whole host charges the lens
  [13.85, (F, t) => {
    const a = t - 13.85, rush = 1.5 * a + 0.55 * a * a, cam = { x: 640, y: 356 + 6 * Math.sin(twos(t, 24) * 30), zoom: 1.04 + 0.08 * inCubic(a / 1.5), roll: 0.02 * Math.sin(a * 3) };
    const men = { hz: 250, floor: 340, unit: 1.0, run: 1, near: 2.3, rush };
    sky(F, t, 250, cam, { sun: 640, r: 150 + 60 * a, lift: 60, k: 1 + 0.15 * a });
    F.cels((P) => {
      host(P, t, { ...men, from: 2.1 });
      // the dust they raise climbs behind the front ranks
      puffs(P, 420 - 90 * a - 70 * a * a, 58 + 40 * a, 11, t, { col: "#d9642e", shade: "#9a3424", lip: "#fff1c8", bottom: 540 - 90 * a });
      host(P, t, { ...men, to: 2.1 });
    }, cam);
    F.cels((P) => {
      for (const [x, s] of [[-60, 21], [1060, 33]]) puffs(P, 740 - 170 * inCubic(a / 1.3), 70, s, t * 1.4, { x0: x, x1: x + 290, col: "#b8462a", shade: "#70202a", lip: "#ffe6b0" });
      // the dust bank rolls over the lens
      if (t > 14.7) puffs(P, 900 - 800 * ramp(14.7, 15.22, t), 150, 47, t * 2, { col: "#e88038", shade: "#a84026", lip: "#fff6d8", bottom: 1400 });
    }, cam);
    F.cels((P) => { // shapes still running inside the light
      [[14.9, 250, 4], [14.96, 1010, 9], [15.02, 640, 2], [15.06, 430, 6], [15.1, 860, 11]].forEach(([t0, X, id]) => { const u = ramp(t0, t0 + 0.45, t); if (u > 0) man(P, 640 + (X - 640) * (1 + 0.4 * u), 800 + 300 * u, 1.5 + 1.3 * u, id, t, 0, 1); });
      if (t >= 15.22) { P.fill(rect(-200, -200, 1500, 900), { col: "#fff0c8", a1: 0.7, wob: 0 }); flat(P, "#4a0a12", () => { man(P, 250, 930, 2.3, 5, t, 0, 1); man(P, 1040, 990, 2.6, 12, t, 0, 1); man(P, 660, 760, 1.25, 3, t, 0, 1); }, "#ffd88a"); }
    }, cam);
    F.cels((P) => motes(P, t, 70, 73, 1900, 1.8));
    F.sky("SPEED", { t, a: "#fff1c8", aa: 0.5 + 0.4 * ramp(14.4, 15.2, t), b: [640, 290, 0.42, 0], blend: "over" });
    return { ...LOOK, bars: 0.06, zoomBlur: 0.012 + 0.04 * ramp(14.5, 15.2, t), zoomAt: [0.5, 0.45], bloom: 0.55 };
  }],
  // daylight. The king stands on the pup's spot, burns to light, and is the pup
  [15.35, (F, t) => {
    const a = t - 15.35, k = smooth(0.38, 0.87, a), back = smooth(0.55, 1.3, a), d = twos(t);
    const cam = { x: mix(PUP[0], 640, back), y: mix(PUP[1] - 110, 360, back), zoom: mix(1.6, 1, back) };
    F.sky("PLATE", { t, tex: F.plate(Math.max(0, t - HOME)), aa: 0, ...cam });
    const x = PUP[0], y = PUP[1] + 92, swap = 0.875;
    // two frames of solid light over the pup's whole shape, so the two are never seen through each other
    const solid = a >= swap - 1e-6 && a < swap + 2 / 24 - 1e-6;
    const halo = (P, side) => { const b = a - 0.38; if (b > 0 && b < 0.6) ring(P, x, y - 10, 60 + 330 * outCubic(b / 0.6), 10 * (1 - b / 0.6), [2.3, 1.6, 0.5], 1 - b / 0.6, side); };
    F.cels((P) => {
      if (a < swap) {
        const g = 1 - smooth(0.5, swap, a);
        P.fill(oval(x, PUP[1] + 24, 150 + 40 * g, 98 + 10 * g, 22), { col: [1.5, 0.85, 0.22], a1: 0.7 * g, soft: 60, wob: 0 });
        P.fill(oval(x, PUP[1] + 12, 116, 98, 22), { col: [2.0, 1.55, 0.7], soft: 8, wob: 0 });
      }
      halo(P, -1);
      if (a < 0.38) figure(P, { t: d, pose: "rest", expression: "calm", x, y, k: 0.44, glow: 1, wind: mix(1.6, 0.4, a * 2.6) });
      else if (a < swap) lightForm(P, d, x, mix(y, PUP[1] + 76, k), mix(0.44, 0.16, k));
      else if (solid) for (const q of [oval(x, PUP[1] + 2, 88, 80), oval(689, 616, 46, 66), oval(548, 628, 36, 18), oval(704, 668, 40, 24)]) P.fill(q, { col: [2.3, 1.9, 1.0], wob: 0 });
      if (a >= 0.38) {
        const b = a - 0.38;
        halo(P, 1);
        for (let i = 0; i < 40; i++) { // his colours leave him as scraps on the wind
          const h = hash(i + 120), v = 160 + 520 * h, an = -2.9 + 2.7 * hash(i + 140), dist = v * outCubic(b * 1.1), X = x + Math.cos(an) * dist + 260 * b * b, Y = y - 150 + Math.sin(an) * dist * 0.8 + 130 * b * b, r = (4 + 13 * hash(i + 160)) * (1 - ramp(0.35, 0.92, b)), th = an + b * 8 * (h - 0.5);
          if (r > 1) P.fill([[X + r * Math.cos(th), Y + r * Math.sin(th), 1], [X + r * 0.5 * Math.cos(th + 1.6), Y + r * 0.5 * Math.sin(th + 1.6), 1], [X - r * Math.cos(th + 0.3), Y - r * Math.sin(th + 0.3), 1], [X + r * 0.4 * Math.cos(th - 1.8), Y + r * 0.4 * Math.sin(th - 1.8), 1]], { col: i % 3 === 0 ? "#ffc14a" : i % 3 === 1 ? CRIMSON.base : MANE.mid, ink: INK, inkW: r > 9 ? 1.2 : 0, wob: 0 });
        }
      }
      // the solid light breaks into sparks off the pup
      burst(P, (a - swap - 2 / 24) * 2.3, x, PUP[1] + 6, 34, 300, "#fff0b0", 131);
    }, cam);
    const clear = 1 - smooth(0.9, 1.3, a);
    return { ...CLEAN, bloom: 0.8 * clear, grain: 0.03 * clear, flash: a < 1 / 24 ? 0.6 : 0, flashC: [1, 0.93, 0.74], knee: 1.05 };
  }],
  // the world as it was
  [HOME, (F, t) => { F.sky("PLATE", { t, tex: F.plate(t - HOME), aa: 0 }); return CLEAN; }],
];

export const load = async (F) => {
  await F.loadPlates("pr-highway-3244");
  F.shader("PLAIN", PLAIN);
  F.shader("DUST", DUST);
  F.shader("BLOW", BLOW);
  F.shader("PUPCUT", PUPCUT);
};
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.3 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
