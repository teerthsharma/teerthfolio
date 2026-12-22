// The colosseum duel: Skerry against Brontor. Every blow of the storm is one tally line cut in the arena wall, and the one counter,
// however long it lasts, is one line. The pup becomes the fighter on its own spot, and is given back.
import { back, champion, fist, flyaways, rope, SILHOUETTE, SKIN } from "../cast/skerry.js";
import { bolt, SKIN as GOD, titan } from "../cast/skerry-god.js";
import { local, oval } from "../cast/skerry-parts.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 19;
export const fps = 24;
const PUP = [648, 540]; // where the plate's pup rests its belly, sheet px
const INK = "#140f18", GOLD = "#ffd36a", VERM = "#e2421f";

// one time per blow of the storm: five read and slipped, two while the eyes are close, thirteen met fist to fist, ever faster
const BLOWS = [7.1, 7.52, 7.9, 8.24, 8.55, 9.0, 9.32, 9.74, 9.96, 10.16, 10.34, 10.5, 10.65, 10.78, 10.9, 11.01, 11.11, 11.2, 11.28, 11.36];
const COUNTER = 13.3;
const struck = (t) => BLOWS.filter((b) => b <= t).length;
const HITS = [[2.2, 16], [5.3, 9, 0.3], ...BLOWS.slice(0, -1).map((b) => [b, 7, 0.09]), [11.36, 24, 0.25], [12.78, 36, 0.3], [COUNTER, 22, 0.5], [14.05, 16, 0.3]];

// ---- the arena, painted per pixel: sky and storm, gallery, six tiers of crowd, the barrier, the raked sand
const BOWL = `
void main() { // uK storm, uA.a lightning; uB: crowd eruption, half width of the split in the storm, floor line, roll
  vec2 p = sheet(); float rc = cos(uB.w), rs = sin(uB.w); p = vec2(640, 360) + mat2(rc, rs, -rs, rc) * (p - vec2(640, 360));
  float u = (p.x - 640.) / 640., hz = uB.z, yf = hz + 62. * u * u, h = 262. * (1. + .42 * u * u), v = (yf - p.y) / h;
  float storm = uK, beat = floor(uT * 12.), ang = atan(u * .9);
  float shadow = smoothstep(-2., 2., (p.x - 640.) - (p.y - hz) * .8 - 190. - 40. * noise(p * .02));
  float hat = step(.62, fract((p.x * .75 + p.y) / 8.5));
  vec3 c;
  if (v > 1.) {
    float up = hz - 250. - p.y;
    c = mix(vec3(1., .88, .5), vec3(.9, .34, .1), smoothstep(-70., 260., up));
    vec2 sd = p - vec2(210., hz - 420.); float r = length(sd), a = atan(sd.y, sd.x);
    c += vec3(.4, .3, .08) * step(.56, noise(vec2(a * 13., uT * .35))) * exp(-r / 520.);
    c = mix(c, vec3(1.3, 1.2, .85), smoothstep(56., 52., r));
    vec2 q = p * vec2(.0052, .011) + vec2(uT * .035, 0.);
    float n = fbm(q) + .22 * smoothstep(60., -90., up);
    c = mix(c, vec3(1., .95, .68), smoothstep(.62, .628, n));
    c = mix(c, vec3(.99, .66, .27), smoothstep(.66, .668, n - .5 * (noise(q * 2.3) - .5) + .02));
    vec2 e = (p - vec2(640., -60.)) * vec2(1., 1.75); float er = length(e), ea = atan(e.y, e.x);
    float sw = fbm(vec2(ea * 3.2 + er * .011 - uT * .55, er * .009 - uT * .12));
    vec3 sc = mix(vec3(.075, .045, .17), vec3(.24, .16, .43), smoothstep(.47, .48, sw));
    sc = mix(sc, vec3(.5, .37, .72), smoothstep(.62, .63, sw));
    sc = mix(sc, sc * .45, hat * step(sw, .47) * .8);
    float vein = 1. - abs(noise(vec2(ea * 9., er * .026) + sw * 5. + mod(beat, 7.) * 3.1) * 2. - 1.);
    sc += vec3(1.5, 1.35, .7) * smoothstep(.86, .97, vein) * (.25 + uA.a * 1.6) * step(.45, hash(vec2(beat, floor(ea * 3.))));
    sc += vec3(.55, .4, .75) * uA.a * .5;
    float d = abs(p.x - 640. - (p.y - 100.) * .3) + 90. * (fbm(p * .018) - .5);
    float hole = (1. - smoothstep(uB.y - 4., uB.y + 4., d)) * step(1., uB.y);
    float lip = (1. - smoothstep(4., 16., abs(d - uB.y - 8.))) * step(1., uB.y);
    c = mix(c, sc, storm * (1. - hole)) + vec3(1.5, .95, .35) * lip * storm;
  } else {
    if (v > .8) {
      float col = ang * 23., f = fract(col) - .5, g = (v - .8) / .2;
      c = mix(vec3(.93, .57, .22), vec3(.8, .42, .17), step(.5, fract(col * .5)));
      float arch = step(abs(f), .31) * step(g, .5 + 1.3 * sqrt(max(0., .0961 - f * f))) * step(.05, g);
      float lin = step(abs(f), .37) * step(g, .56 + 1.3 * sqrt(max(0., .137 - f * f))) * (1. - arch);
      c = mix(c, vec3(1., .8, .4), lin);
      c = mix(c, vec3(.2, .055, .11), arch);
      vec2 who = vec2(f * 1.7, g - .2 - .05 * step(.6, hash(vec2(floor(col), beat * .3))) - .1 * uB.x * abs(sin(uT * 8. + floor(col))));
      c = mix(c, vec3(.98, .6, .22), arch * step(length(who), .17));
      c = mix(c, vec3(.55, .13, .1), arch * step(length((who + vec2(0., .24)) * vec2(.75, 1.)), .21));
      c = mix(c, vec3(.26, .07, .09), step(.84, g)); c = mix(c, vec3(1., .82, .42), step(.9, g));
    } else if (v > .13) {
      float tt = (v - .13) / .67 * 6., ti = floor(tt), tf = fract(tt), th = h * .112;
      float nc = 44. + ti * 6., col = ang * nc + hash(vec2(ti, 3.)), ci = floor(col), cw = 640. * (1. + .81 * u * u) / (.9 * nc);
      vec2 id = vec2(ci, ti); float r1 = hash(id), r2 = hash(id + 7.);
      float jump = uB.x * step(.3, r2) * abs(sin(uT * 7.5 + r1 * 6.28)) * .2 + .05 * step(.82, hash(id + mod(floor(uT * 6.), 9.)));
      vec2 q = vec2((fract(col) - .5) * cw, (tf - jump) * th);
      c = mix(vec3(.5, .18, .13), vec3(.33, .09, .15), ti / 6.);
      vec3 cloth = r1 < .24 ? vec3(.86, .22, .11) : r1 < .46 ? vec3(.97, .63, .2) : r1 < .58 ? vec3(1., .87, .6) : r1 < .82 ? vec3(.42, .12, .3) : vec3(.2, .09, .22);
      vec3 skin = r2 < .4 ? vec3(.62, .5, .52) : r2 < .7 ? vec3(.86, .66, .5) : vec3(.34, .2, .26);
      vec2 b = vec2(q.x / (cw * .5), (q.y - th * .1) / (th * .42));
      float body = step(length(b), 1.);
      c = mix(c, vec3(.13, .03, .08), step(length(b), 1.18));
      c = mix(c, cloth * (b.x > .25 ? .55 : 1.), body);
      vec2 hd = q - vec2((r1 - .5) * cw * .22, th * .62); float hr = cw * .3, hl = length(hd);
      c = mix(c, vec3(.13, .03, .08), step(hl, hr + 1.4));
      c = mix(c, skin * (hd.x > hr * .15 ? .55 : 1.), step(hl, hr));
      c = mix(c, cloth * .8, step(hl, hr) * step(hr * .25, hd.y) * step(.6, r2));
      float arm = step(abs(abs(q.x) - cw * .34 - (q.y - th * .4) * .22), 1.5) * step(th * .32, q.y) * step(q.y, th * .98) * step(.3, r2) * step(.5, uB.x) * step(.3, sin(uT * 7.5 + r1 * 6.28) + .6);
      c = mix(c, skin, arm);
      c = mix(c, vec3(1., .76, .34), step(tf, .085)); c = mix(c, vec3(.27, .07, .1), step(.085, tf) * step(tf, .17));
      float aisle = step(abs(fract(ang * 4.2 + .5) - .5), .055);
      c = mix(c, mix(vec3(.93, .6, .26), vec3(.5, .2, .14), step(.5, fract(tt * 3.))), aisle);
    } else if (v > 0.) {
      float g = v / .13, row = floor(g * 2.6), col = ang * 17. + row * .5;
      c = mix(vec3(.78, .44, .22), vec3(.66, .32, .2), hash(vec2(floor(col), row)));
      c = mix(c, vec3(.28, .09, .11), max(step(fract(col), .045), step(fract(g * 2.6), .09)));
      c *= .86 + .3 * fbm(p * .09);
      c = mix(c, vec3(1., .82, .44), step(.84, g)); c = mix(c, vec3(.55, .08, .09), step(.66, g) * step(g, .84));
      c = mix(c, vec3(1., .76, .34), step(.66, g) * step(g, .84) * step(abs(fract(ang * 34.) - .5) + abs(g - .75) * 4., .36));
      c = mix(c, vec3(.2, .06, .1), step(g, .08));
    } else {
      float d = p.y - yf, z = 260. / (d + 46.);
      vec2 w = vec2((p.x - 640.) * z, z * 190.);
      c = mix(vec3(1., .74, .34), vec3(.74, .34, .14), smoothstep(10., 280., d));
      c *= .9 + .2 * fbm(w * vec2(.012, .03));
      c = mix(c, c * 1.18, step(.62, fbm(w * vec2(.004, .012))));
      float ring = length((p - vec2(640., hz + 120.)) * vec2(1., 3.4));
      c = mix(c, vec3(.62, .16, .1), (step(abs(ring - 390.), 9.) + step(abs(ring - 425.), 3.)) * .85);
      c = mix(c, vec3(.45, .14, .12), step(.74, noise(w * vec2(.05, .11))) * .6);
      c = mix(c, vec3(.36, .1, .13), smoothstep(22., 4., d));
    }
    c = mix(c, c * vec3(.5, .34, .62), shadow);
    c = mix(c, c * .6, shadow * hat);
    c = mix(c, vec3(1., .8, .45), .22 * exp(-abs(v) * 9.) * (1. - storm));
    c = mix(c, c * vec3(.5, .42, .82), storm * .72) + vec3(.3, .22, .42) * uA.a * .45;
  }
  c *= .93 + .14 * fbm(p * vec2(.022, .06));
  o = vec4(c, 1);
}`;

export function load(F) {
  F.shader("BOWL", BOWL);
  return F.loadPlates("pr-anyps5-12609");
}
const bowl = (F, t, cam = {}, { storm = 0, erupt = 0, split = 0, hz = 470, roll = 0, flash = 0 } = {}) =>
  F.sky("BOWL", { t, k: storm, aa: flash, b: [erupt, split, hz, roll], x: cam.x, y: cam.y, zoom: cam.zoom });
const spin = (roll, cx = 640, cy = 360) => (x, y) => { const c = Math.cos(roll), s = Math.sin(roll); return [cx + c * (x - cx) - s * (y - cy), cy + s * (x - cx) + c * (y - cy)]; };
const quad = (P, pts, o) => P.fill(pts.map(([x, y]) => [x, y, 1]), o);

// long vermilion banners off the gallery, a bronze fish on each, and pennants along the rim
function banners(P, t, hz, xs = [150, 420, 860, 1130]) {
  const rim = (x) => { const u = (x - 640) / 640; return hz + 62 * u * u - 262 * (1 + 0.42 * u * u); };
  for (let i = 0; i < 17; i++) {
    const x = -80 + i * 90, y = rim(x), w = 8 * Math.sin(t * 6 + i * 1.7);
    P.line([[x, y + 8], [x, y - 40]], [4, 3], INK);
    P.fill([[x, y - 40, 1], [x + 20, y - 36 + w * 0.4], [x + 42, y - 30 + w, 1], [x + 20, y - 26 + w * 0.4], [x, y - 22, 1]], { col: i % 2 ? VERM : "#ffc24a", ink: INK, inkW: 2 });
  }
  for (const [i, x] of xs.entries()) {
    const u = (x - 640) / 640, k = 1 + 0.45 * u * u, y = rim(x) + 14, L = 150 * k, W = 25 * k;
    const sw = (v) => 9 * k * v * Math.sin(t * 2.6 + i * 2 - v * 3);
    const q = [[x - W, y, 1], [x + W, y, 1], [x + W + sw(0.5), y + L * 0.5], [x + W + sw(1), y + L, 1], [x + sw(1), y + L - 24 * k, 1], [x - W + sw(1), y + L, 1], [x - W + sw(0.5), y + L * 0.5]];
    P.fill(q, { col: VERM, shade: "#8f1a20", shadeW: 22, ink: INK, inkW: 3, rim: GOLD, rimW: 5, tex: 0.3 });
    for (const s of [-1, 1]) P.line([[x + s * W * 0.72, y + 4], [x + s * W * 0.72 + sw(0.5), y + L * 0.5], [x + s * W * 0.72 + sw(1), y + L - 10]], [3, 3, 2], "#ffc24a", { clip: q });
    const f = (dx, dy) => [x + sw(0.45) + dx * k, y + L * 0.42 + dy * k];
    P.fill([f(-4, 24), f(-13, 8), f(-10, -12), f(3, -24), f(13, -14), f(6, -4), f(2, 8), f(9, 18), f(3, 16)], { col: "#ffc24a", ink: INK, inkW: 1.6 });
    P.line([[x - W - 8, y], [x + W + 8, y]], [7, 7], "#ffc24a");
  }
}
// the monument: a bronze fish leaping a granite wave; foot at (x, y), about 200 tall at s = 1
function monument(P, x, y, s, t) {
  local(P, { x, y, s }, (p) => {
    const stone = { col: "#a7968f", shade: "#5a4356", shadeW: 16, ink: INK, inkW: 2.6, rim: GOLD, rimW: 5, tex: 0.4 };
    p.fill(oval(0, -4, 118, 20, 18), { col: "#3b1420", a1: 0.55, soft: 8 });
    quad(p, [[-104, -30], [104, -30], [112, -2], [-112, -2]], stone);
    quad(p, [[-86, -52], [86, -52], [96, -30], [-96, -30]], { ...stone, col: "#c3b2a6" });
    p.fill([[-52, -52, 1], [-22, -84], [-8, -122], [8, -146], [36, -152], [52, -138], [34, -138, 1], [20, -124], [22, -96], [38, -68], [54, -52, 1]], stone);
    for (const q of [[[-34, -58], [-6, -90], [2, -124], [26, -144]], [[-10, -56], [8, -82], [8, -112]]]) p.line(q, [0, 4, 0], "#5a4356");
    const bronze = { col: "#b8761f", col2: "#f2bd52", grad: [0, -130, 0, -212], hard: 0.85, jag: 9, shade: "#6b3a14", shadeW: 18, ink: INK, inkW: 2.8, rim: "#fff0b8", rimW: 5 };
    p.fill([[-104, -128, 1], [-140, -96, 1], [-116, -138], [-148, -170, 1], [-104, -148], [-90, -142, 1]], bronze);
    quad(p, [[-10, -210], [22, -236], [34, -202]], bronze);
    p.fill([[-108, -134, 1], [-70, -184], [-12, -212], [52, -206], [98, -176], [120, -138, 1], [96, -126, 1], [70, -150], [20, -166], [-32, -158], [-84, -130]], bronze);
    p.line([[-90, -140], [-40, -180], [20, -188], [76, -170]], [0, 4, 4, 0], "#ffe09a");
    p.line([[72, -196], [70, -172], [58, -156]], [0, 3, 0], INK);
    p.fill(oval(94, -160, 6, 6, 8), { col: "#fff6d8", ink: INK, inkW: 2 });
    p.fill(oval(96, -160, 2.6, 2.6, 8), { col: INK });
    for (let i = 0; i < 9; i++) p.line([[-60 + i * 14, -166 - 24 * Math.sin(i / 2.6)], [-54 + i * 14, -158 - 22 * Math.sin(i / 2.6)], [-60 + i * 14, -150 - 20 * Math.sin(i / 2.6)]], [0, 2.4, 0], "#6b3a14");
    const g = 0.5 + 0.5 * Math.sin(t * 3);
    p.line([[40, -212], [44, -198]], [0, 2 + 3 * g, 0], "#fffbe0");
    p.line([[34, -205], [50, -205]], [0, 2 + 3 * g, 0], "#fffbe0");
  });
}
// the gong in its red frame, seen a little from the side; age is time since the strike
function gong(P, t, x, y, age) {
  const sway = age > 0 ? 10 * Math.sin(age * 22) * Math.exp(-age * 2.6) : 0;
  const post = { col: "#b52a1c", shade: "#5e0f1c", shadeW: 22, ink: INK, inkW: 4, rim: GOLD, rimW: 7, tex: 0.3 };
  quad(P, [[x - 300, y - 300], [x - 250, y - 300], [x - 236, y + 420], [x - 306, y + 420]], post);
  quad(P, [[x + 232, y - 270], [x + 270, y - 270], [x + 282, y + 420], [x + 226, y + 420]], post);
  P.fill([[x - 380, y - 350, 1], [x - 250, y - 318], [x, y - 306], [x + 230, y - 290], [x + 340, y - 322, 1], [x + 290, y - 252], [x, y - 262], [x - 280, y - 272], [x - 340, y - 290]], post);
  for (const dx of [-110, 100]) rope(P, [[x + dx, y - 270], [x + dx * 0.9 + sway * 0.5, y - 205], [x + dx * 0.8 + sway, y - 170]], 14, { rim: GOLD });
  const e = (r, dx = 0) => oval(x + sway + dx, y, r * 0.86, r, 30);
  P.fill(e(226, 26), { col: "#6d4416", ink: INK, inkW: 5 });
  P.fill(e(226), { col: "#c98d2e", shade: "#7a4a14", shadeW: 58, ink: INK, inkW: 5, rim: "#fff0b8", rimW: 16, tex: 0.45 });
  P.fill(e(184), { col: "#e0a63c", col2: "#9c6420", grad: [x - 120, y - 130, x + 110, y + 150], hard: 0.9, jag: 24, ink: "#6d4416", inkW: 7, tex: 0.45 });
  P.fill(e(92), { col: "#b47a24", shade: "#6d4416", shadeW: 26, ink: "#6d4416", inkW: 6, rim: "#ffe9a0", rimW: 9 });
  P.fill(e(46), { col: "#ffd36a", shade: "#a06a20", shadeW: 24, ink: INK, inkW: 4 });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; P.fill(oval(x + sway + 176 * Math.cos(a), y + 205 * Math.sin(a), 6, 7, 8), { col: "#ffe09a", ink: "#6d4416", inkW: 3 }); }
  P.line([[x - 130, y - 70], [x - 100, y - 140], [x - 40, y - 176]], [0, 16, 0], "#fff6d0", { a1: 0.8 });
  // the mallet swings in from the right and is thrown back
  const k = age < 0 ? inCubic(1 + age / 0.3) : 1 - 0.7 * outCubic(age * 2.5);
  const hx = x + mix(520, 40, k), hy = y + mix(-160, 10, k);
  P.line([[hx + 40, hy + 10], [hx + 420, hy + 250]], [34, 40], INK);
  P.line([[hx + 40, hy + 10], [hx + 420, hy + 250]], [24, 30], "#8a5a30");
  P.fill(oval(hx, hy, 66, 74, 16), { col: "#d8c9a6", shade: "#8d7660", shadeW: 30, ink: INK, inkW: 4, rim: GOLD, rimW: 8 });
  for (const v of [-24, 8, 38]) rope(P, [[hx - 62, hy + v], [hx, hy + v + 16], [hx + 62, hy + v - 6]], 13, { rim: GOLD });
  if (age > 0) for (let i = 0; i < 3; i++) {
    const r = 250 + 520 * outCubic(age - i * 0.09), a = 1 - ramp(0.1, 0.6, age - i * 0.09);
    if (age > i * 0.09 && a > 0) P.line([...oval(x, y, r * 0.86, r, 36), oval(x, y, r * 0.86, r, 36)[0]], [14 * a, 14 * a], [2.2, 1.7, 0.7], { a1: a, wob: 3 });
  }
}

// ---- the tally wall: 760 x 260 of granite. n lines are cut; each was one blow. great is the age of the counter's one line.
const stroke = (i) => { const x = 70 + 180 * Math.floor(i / 5), k = i % 5; return k < 4 ? [[x + 32 * k + 6 * hash(i), 62 + 8 * hash(i + 9)], [x + 32 * k - 6 + 6 * hash(i + 3), 208 - 10 * hash(i + 5)]] : [[x - 26, 182], [x + 122, 82]]; };
function cut(P, a, b, age, w) {
  if (age < 0) return;
  const g = outCubic(age / 0.06), end = [mix(a[0], b[0], g), mix(a[1], b[1], g)], m = [(a[0] + end[0]) / 2 - 3, (a[1] + end[1]) / 2], q = [a, m, end];
  const down = (dx, dy) => q.map(([x, y]) => [x + dx, y + dy]);
  P.line(down(4, 4), [2, w + 5, 2], "#f3dcc0", { wob: 1.4 });
  P.line(q, [3, w + 2, 3], "#2a1226", { wob: 1.4 });
  const hot = 1 - ramp(0.05, 0.5, age);
  P.line(q, [2, w * (0.4 + 0.5 * hot), 2], [mix(1.0, 2.8, hot), mix(0.34, 2.0, hot), mix(0.12, 0.8, hot)], { wob: 0.6 });
  if (hot > 0) P.line(q, [w, w * 3.4, w], [1.8, 1.0, 0.3], { add: 1, soft: w * 2.4, a1: 0.55 * hot, wob: 0 });
}
function tallyWall(P, t, n, great = -1) {
  const stone = { col: "#b9a49a", col2: "#8d7482", grad: [120, 0, 700, 300], hard: 0.75, jag: 46, shade: "#5a4060", shadeW: 24, ink: INK, inkW: 4.5, rim: GOLD, rimW: 9, tex: 0.55 };
  const face = [[-8, 8, 1], [130, 2], [138, 14, 1], [300, 8], [520, 2], [528, -6, 1], [768, 6, 1], [758, 92, 1], [774, 108, 1], [764, 262, 1], [520, 270], [10, 264, 1], [2, 150, 1], [14, 136, 1]];
  P.fill(face, stone);
  quad(P, [[-30, -36], [790, -36], [778, 4], [-18, 4]], { ...stone, col: "#d6c0ac", col2: "#a48a90" });
  quad(P, [[-30, 260], [790, 260], [802, 300], [-42, 300]], { ...stone, col: "#8d7482", col2: "#6a5270" });
  for (const q of [[[0, 34], [380, 30], [762, 38]], [[4, 232], [400, 240], [766, 234]], [[232, 4], [228, 34]], [[596, 4], [600, 36]], [[132, 238], [136, 262]], [[468, 236], [464, 264]]]) P.line(q, [2.6, 2.6, 2], "#4a3450", { clip: face });
  for (let i = 0; i < 70; i++) { const x = 20 + 730 * hash(i + 500), y = 16 + 236 * hash(i + 700); P.line([[x, y], [x + 5, y + 2]], [0, 2 + 2 * hash(i), 0], i % 3 ? "#6a5068" : "#e6d2c2", { clip: face }); }
  for (const [x, y] of [[20, 20], [752, 200], [30, 244]]) P.line([[x, y], [x + 16, y + 18], [x + 10, y + 34], [x + 28, y + 52]], [3.4, 2.6, 2, 0], "#3a2444", { clip: face });
  // a little bronze fish on the capstone marks whose wall this is
  P.fill([[356, -6], [372, -30], [398, -36], [420, -22], [434, -32, 1], [430, -6, 1], [418, -16], [396, -6], [374, -2]], { col: "#c98d2e", ink: INK, inkW: 2.4, rim: "#fff0b8" });
  for (let i = 0; i < n; i++) { const [a, b] = stroke(i); cut(P, a, b, t - BLOWS[i], 13); }
  if (great >= 0) cut(P, [-14, 214], [776, 52], great * 0.28, 24);
  // chips and dust where each line was struck
  for (let i = 0; i < n; i++) { const age = t - BLOWS[i], [a, b] = stroke(i), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (age < 0.5) { burst(P, age, ...c, 9, 120, "#cdb6a8", i * 7); P.fill(oval(c[0], c[1] + 60 * age, 30 + 130 * age, 20 + 80 * age), { col: "#f0d8b8", a1: 0.3 * (1 - age * 2), soft: 26, wob: 6 }); } }
}
// place the wall: centre, scale, and a turn in depth (skew > 0: the right end is nearer)
const wallAt = (x, y, k, skew) => (px, py) => { const u = (px - 380) / 380, d = 1 + skew * u; return [x + (px - 380) * k * (1 + skew * u * 0.3), y + (py - 130) * k * d, k * d]; };

// ---- fists
const HIS = { ...SKIN, cord: true, rim: GOLD };
const THEIRS = { ...GOD, ink: "#120c1c", wrap: "#4a3f55", band: "#b27a2e", rim: "#c9b6ff" };
// a forearm from off the frame to the wrist of a fist that points along ang (0 is up)
function forearm(P, [x0, y0], x, y, s, ang, mine) {
  const wx = x - Math.sin(ang) * 130 * s, wy = y + Math.cos(ang) * 130 * s, dx = wx - x0, dy = wy - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const w = (u, k) => [x0 + dx * u + nx * k * s, y0 + dy * u + ny * k * s];
  const q = [w(0, 96), w(0.5, 82), w(1, 58), w(1.04, -58), w(0.5, -88), w(0, -96)];
  P.fill(q, { col: mine ? SKIN.skin : GOD.skin, shade: mine ? SKIN.shade : GOD.shade, shadeW: 50 * s, ink: INK, inkW: 4, rim: mine ? GOLD : "#c9b6ff", rimW: 9, tex: 0.3 });
  P.line([w(0.15, 34), w(0.5, 22), w(0.8, 30)], [0, 4, 0], INK, { clip: q });
  if (mine) for (const u of [0.84, 0.92, 1]) rope(P, [w(u - 0.03, -66), w(u, 0), w(u + 0.02, 66)], 17 * Math.min(1.3, s), { clip: q, rim: GOLD });
  else P.fill([w(0.78, 90), w(0.95, 80), w(0.95, -80), w(0.78, -90)], { col: "#b27a2e", shade: "#62391a", shadeW: 20, clip: q, ink: INK, inkW: 3, rim: "#f4cb6c" });
}
// streaks behind something moving from (x0, y0) to (x, y)
function streaks(P, [x0, y0], [x, y], spread, col, seed, n = 9) {
  for (let i = 0; i < n; i++) {
    const k = (hash(seed + i) - 0.5) * spread, l = hash(seed + i + 40), dx = x - x0, dy = y - y0, L = Math.hypot(dx, dy) || 1, ox = (-dy / L) * k, oy = (dx / L) * k;
    P.line([[x0 + ox + dx * 0.3 * l, y0 + oy + dy * 0.3 * l], [x - dx * 0.12 + ox * 0.7, y - dy * 0.12 + oy * 0.7]], [0, 9 * hash(seed + i + 80) + 3, 0], col, { a1: 0.9, wob: 0 });
  }
}
// a star of light where two things meet
function star(P, age, x, y, r, col = [2.6, 2.1, 0.9]) {
  if (age < 0 || age > 0.2) return;
  const g = outCubic(age / 0.07), f = 1 - ramp(0.05, 0.2, age), q = [];
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283 + hash(i + x), R = i % 2 ? r * 0.18 : r * (0.55 + 0.75 * hash(i + y)) * g; q.push([x + R * Math.cos(a), y + R * Math.sin(a), 1]); }
  P.fill(q, { col, a1: f, wob: 0 });
  P.fill(oval(x, y, r * 0.3 * f, r * 0.3 * f), { col: [3, 2.8, 2.4], wob: 0 });
  P.fill(oval(x, y, r, r), { col: [1.8, 0.9, 0.2], add: 1, soft: r * 0.7, a1: 0.5 * f, wob: 0 });
}
function petals(P, t, n, k = 1) {
  for (let i = 0; i < n; i++) {
    const s = (6 + 9 * hash(i + 3)) * k, x = ((hash(i) * 1500 + 40 * Math.sin(t * 2 + i) + t * 24) % 1420) - 70, y = ((hash(i + 8) * 840 + t * (90 + 120 * hash(i + 5))) % 820) - 60, a = t * (2 + 4 * hash(i + 2)) + i, w = Math.abs(Math.cos(a * 1.3)) + 0.2;
    const q = [[-s, 0], [0, -s * 0.6 * w], [s, 0], [0, s * 0.6 * w]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a), 1]);
    P.fill(q, { col: i % 3 === 0 ? "#ffd36a" : i % 3 === 1 ? VERM : "#fff0c4", ink: INK, inkW: 1.4, wob: 0 });
  }
}
// the fighter as light: flat shapes, for the change
function light(P, x, y, s, a1, col = [1.9, 1.6, 1.1]) {
  local(P, { x, y, s, from: [640, 1100] }, (p) => { for (const q of SILHOUETTE) p.fill(q, { col, a1, wob: 6 }); });
}
// two turns of hemp that wind round the changing body
function coils(P, t, x, y, h, w, grow) {
  for (let j = 0; j < 2; j++) {
    const n = Math.max(2, Math.round(26 * grow));
    const q = Array.from({ length: n }, (_, i) => { const u = (i / 26), a = u * 13 + t * 7 + j * 3.14; return [x + w * (1 - 0.3 * u) * Math.cos(a), y - h * u + w * 0.22 * Math.sin(a)]; });
    rope(P, q, 11, { rim: GOLD });
    P.line(q, [6, 6], j ? VERM : "#ffd36a", { add: 1, soft: 12, a1: 0.35, wob: 0 });
  }
}

const clean = { bloom: 0, grain: 0, fringe: 0, vig: 0, sat: 1, knee: 1.2 };

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the island as it is; then ropes wind round the pup, it stands up into the fighter, and the air turns to gold
  [0, (F, t) => {
    const k = smooth(0.95, 1.9, t), cam = { x: mix(640, PUP[0], k), y: mix(360, 372, k), zoom: 1 + 0.62 * k };
    F.sky("PLATE", { t, tex: F.plate(t), a: "#ff8a1c", aa: 0.95 * smooth(1.35, 1.9, t), b: [PUP[0], 420, 0, 0], ...cam });
    if (t < 0.9) return clean;
    const d = twos(t), rise = outBack(ramp(1.3, 1.62, t)), solid = smooth(1.55, 1.68, t);
    F.cels((P) => {
      P.fill(oval(PUP[0], 548, 120 * smooth(0.9, 1.3, t), 26), { col: "#4a1c10", a1: 0.45, soft: 10 });
      if (t >= 1.55) champion(P, { x: PUP[0], y: 556, s: 0.37, t: d, pose: t < 1.72 ? "idle" : "power", expression: t < 1.72 ? "calm" : "power", wind: 1 + 2.5 * smooth(1.6, 1.9, t) });
      const glow = smooth(1.05, 1.25, t) * (1 - solid);
      if (glow > 0) { P.fill(oval(PUP[0], mix(500, 380, rise), mix(66, 130, rise), mix(56, 210, rise)), { col: [1.8, 1.3, 0.6], add: 0.5, soft: 34, a1: glow }); if (rise > 0.02) light(P, PUP[0], 556, 0.37 * Math.max(0.2, rise), glow); }
      if (t < 1.8) coils(P, t, PUP[0], 558, mix(60, 330, smooth(1.1, 1.6, t)), mix(120, 90, ramp(1.1, 1.7, t)), ramp(0.9, 1.3, t) * (1 - ramp(1.62, 1.8, t)));
      burst(P, t - 1.6, PUP[0], 400, 30, 520, "#fff0c4", 5);
    }, cam);
    return { bloom: 0.8 * smooth(0.9, 1.5, t), grain: 0.035 * k, vig: 0.45 * k, fringe: 0.012 * k, sat: 1, knee: 1.0 };
  }],
  // the gong
  [1.9, (F, t) => {
    const age = t - 2.2, cam = { x: 640, y: 350 + 6 * (t - 1.9), zoom: mix(1.12, 1.04, outCubic(t - 1.9)) + (age > 0 ? 0.08 * Math.exp(-age * 7) : 0), roll: -0.07 };
    bowl(F, t, { x: 700, y: 300, zoom: 1.25 }, { hz: 520, roll: -0.09, erupt: smooth(2.2, 2.5, t) });
    F.cels((P) => { P.with(spin(-0.09), () => banners(P, t, 520, [170, 1010, 1250])); monument(P, 1010, 596, 1.15, t); gong(P, twos(t, 24), 455, 372, age); petals(P, t, age > 0 ? 46 : 8); }, cam);
    return { flash: age >= 0 && age < 0.08 ? 0.85 : 0, flashC: [1, 0.93, 0.7], zoomBlur: age > 0 ? 0.09 * Math.exp(-age * 9) : 0, zoomAt: [0.36, 0.5], bloom: 0.8 };
  }],
  // the walk in, from behind: out of the black gate into the gold, the storm already waiting across the sand
  [2.9, (F, t) => {
    const u = ramp(2.9, 4.6, t), d = twos(t), cam = { x: 640, y: 360 - 20 * u, zoom: 1 + 0.12 * u };
    bowl(F, t, { x: 640, y: 350, zoom: 1.06 + 0.06 * u }, { hz: 440, erupt: 0.35, storm: 0.4 * u });
    F.cels((P) => {
      banners(P, t, 440, [330, 950]);
      monument(P, 640, 448, 0.62, t);
      titan(P, { x: 868, y: 520, s: 0.2, t: d });
      // the gate: a dark arch with its own stones, the torch light on their edges
      const block = { col: "#2a1230", shade: "#14081c", shadeW: 22, ink: INK, inkW: 4, rim: "#ffb648", rimW: 7, tex: 0.5 };
      for (const s of [-1, 1]) {
        const X = (x) => 640 + s * x;
        for (let i = 0; i < 6; i++) { const y = 215 + i * 112, j = 16 * hash(i + s + 4); quad(P, [[X(428 - j), y], [X(760), y - 4], [X(760), y + 108], [X(436 - j * 0.6), y + 110]], { ...block, rimDir: [-s, 0.15] }); }
        const arch = (a, r) => [X(r * 430 * Math.cos(a)), 225 - r * 250 * Math.sin(a)];
        for (let i = 0; i < 4; i++) { const a0 = i * 0.39, a1 = a0 + 0.38; quad(P, [arch(a0, 1), arch(a0, 1.9), arch(a1, 1.9), arch(a1, 1)], { ...block, rimDir: [-s * Math.cos(a0 + 0.2), Math.sin(a0 + 0.2)] }); }
        P.line([[X(520), 390], [X(490), 330]], [20, 26], "#6d4416");
        const fl = 14 * Math.sin(d * 23 + s);
        P.fill([[X(490), 250 + fl, 1], [X(516), 296], [X(508), 336], [X(486), 344], [X(466), 326], [X(470), 298], [X(484), 304, 1]], { col: [2.4, 1.0, 0.2], col2: [2.6, 2.1, 0.8], grad: [X(490), 270, X(490), 340], ink: "#5e0f1c", inkW: 3, wob: 6 });
        P.fill(oval(X(490), 310, 120, 120), { col: [1.4, 0.55, 0.1], add: 1, soft: 110, a1: 0.45, wob: 0 });
      }
      const s = mix(0.66, 0.47, u), y = mix(792, 668, u), x = 560 + 30 * u;
      P.fill(oval(x - 40, y, 260 * s, 30 * s), { col: "#2a0c14", a1: 0.6, soft: 10 });
      back(P, { x, y, s, t: d, step: twos(t, 12) * 7.2, wind: 1.6, rim: "#ffc24a" });
      petals(P, t, 14, 0.8);
    }, cam);
    F.sky("EMBERS", { t, a: "#ffb648", k: 0.35, blend: "add" });
    return { bloom: 0.75, vig: 0.55 };
  }],
  // the storm tyrant, over the fighter's shoulder, the camera climbing him
  [4.6, (F, t) => {
    const u = smooth(4.6, 5.7, t), d = twos(t), roar = smooth(5.25, 5.4, d), flash = t >= 5.3 && t < 5.6 ? 1 - ramp(5.3, 5.6, t) : 0;
    const cam = { x: 640, y: mix(470, 300, u), zoom: mix(1.14, 1.0, u), roll: 0.075 };
    bowl(F, t, { x: cam.x, y: cam.y + 20, zoom: 1.05 }, { hz: 500, roll: 0.075, storm: mix(0.55, 1, u), flash });
    F.cels((P) => {
      for (const [i, x] of [180, 1060, 330].entries()) if (t > 5.0 + 0.18 * i && t < 5.34 + 0.18 * i) bolt(P, [x + 60, -140], [x, 520], 7 * i + Math.floor(t * 24), 8);
      P.fill(oval(800, 640, 260, 46), { col: "#1c0a22", a1: 0.6, soft: 16 });
      // seen from below: the higher, the smaller
      P.with((x, y) => { const k = 0.82 + 0.0006 * y; return [800 + (x - 800) * k, y, k]; }, () => titan(P, { x: 800, y: 660, s: 0.73, t: d, pose: d < 5.2 ? "stand" : "wind", roar, rim: "#c9b6ff" }));
      back(P, { x: 250 - 20 * u, y: 1190, s: 0.92, t: d, wind: 2 + u, rim: GOLD });
    }, cam);
    F.sky("EMBERS", { t, a: "#9a7cff", k: 0.45, blend: "add" });
    return { bloom: 0.9, tint: [0.96, 0.95, 1.04] };
  }],
  // the stare. Everything holds but the scarf and the hair
  [5.9, (F, t) => {
    const u = ramp(5.9, 6.95, t), d = twos(t), cam = { x: mix(752, 768, u), y: 262, zoom: mix(1.55, 1.72, u), roll: -0.04 };
    bowl(F, t, { x: 560, y: 330, zoom: 1.7 }, { hz: 520, storm: 0.85 });
    F.cels((P) => champion(P, { x: 640, y: 1100, t: d, wind: 1.7, pose: "guard", expression: "calm", open: mix(0.5, 0.82, smooth(6.45, 6.55, d)), count: 0, yaw: 0.22, rim: GOLD }), cam);
    F.sky("EMBERS", { t, a: "#ffb648", k: 0.3, blend: "add" });
    return { bloom: 0.65, bars: 0.09 * smooth(5.9, 6.1, t) };
  }],
  // the first five: each is read, slipped, and lands in the wall behind
  [6.95, (F, t) => {
    const d = twos(t), n = struck(t), u = ramp(6.95, 8.8, t), cam = { x: 640, y: 360, zoom: 1.02 + 0.07 * u, roll: 0.015 };
    bowl(F, t, { x: 640 + 30 * u, y: 320, zoom: 1.3 }, { hz: 560, storm: 0.8, erupt: n > 2 ? 0.5 : 0 });
    // he sways away from the side the blow comes from
    let sway = 0;
    BLOWS.slice(0, 5).forEach((b, i) => { sway += (i % 2 ? -1 : 1) * outCubic(ramp(b - 0.22, b - 0.08, d)) * (1 - smooth(b + 0.02, b + 0.22, d)); });
    F.cels((P) => {
      P.fill([[-100, 540, 1], [1380, 610, 1], [1380, 900, 1], [-100, 900, 1]], { col: "#a25026", col2: "#5a2230", grad: [640, 560, 640, 760], tex: 0.6, ink: INK, inkW: 3 });
      P.with(wallAt(785, 300, 1.2, -0.13), () => tallyWall(P, t, n));
      for (let i = 0; i < 16; i++) { const x = 330 + 900 * hash(i + 11), y = 560 + 130 * hash(i + 12); P.fill([[x - 14, y], [x - 4, y - 12, 1], [x + 16, y - 3, 1], [x + 8, y + 5]], { col: "#c9a08a", shade: "#5a3450", shadeW: 7, ink: INK, inkW: 2 }); }
      champion(P, { x: 236 + 74 * sway, y: 1010, s: 0.84, t: d, pose: "guard", expression: "power", count: n / 20, lean: 0.13 * sway, roll: 0.1 * sway, yaw: 0.3 - 0.1 * sway, wind: 2 });
      BLOWS.slice(0, 5).forEach((b, i) => {
        const a = ramp(b - 0.17, b, t), out = t - b;
        if (t < b - 0.17 || out > 0.12) return;
        const [p0, p1] = stroke(i), hit = wallAt(785, 300, 1.2, -0.13)((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2);
        const from = [i % 2 ? 1500 : 60 + 120 * i, i % 2 ? 640 : 880], k = out > 0 ? 1 : a ** 1.4, x = mix(from[0], hit[0], k), y = mix(from[1], hit[1], k), s = out > 0 ? 0.55 : mix(2.3, 0.62, k), ang = Math.atan2(hit[0] - from[0], from[1] - hit[1]);
        streaks(P, from, [x, y], 190 * s, "#d9ccff", i * 31, 10);
        forearm(P, from, x, y, s, ang, false);
        fist(P, { x, y, s, ang, ...THEIRS });
        star(P, out, hit[0], hit[1], 190);
      });
    }, cam);
    F.sky("EMBERS", { t, a: "#9a7cff", k: 0.35, blend: "add" });
    return { bloom: 0.75 };
  }],
  // the eyes: every blow is read, and the ticks light in turn
  [8.8, (F, t) => {
    const d = twos(t), n = struck(t), age = Math.min(...BLOWS.filter((b) => b <= t).map((b) => t - b)), cam = { x: 640, y: 204, zoom: mix(4.5, 5.3, outCubic((t - 8.8) / 0.9)), roll: 0.05 };
    bowl(F, t, { x: 640, y: 260, zoom: 2.2 }, { storm: 0.9 });
    const side = n % 2 ? 1 : -1;
    F.cels((P) => { champion(P, { t: d, expression: "power", count: n / 20, glow: 1.15 + 0.9 * Math.exp(-age * 12), look: [5 * side, age < 0.1 ? -1 : 1], wind: 2.6 }); flyaways(P, { t: d, wind: 2.4 }); }, cam);
    F.cels((P) => { // the passing fists, only as wind across the lens
      for (const b of BLOWS.slice(5, 7)) { const a = t - b; if (a > -0.08 && a < 0.1) { const s = BLOWS.indexOf(b) % 2 ? 1 : -1; streaks(P, [640 + s * 900, 60], [640 - s * 600, 620], 380, "#d9ccff", b * 100, 14); } }
    });
    F.sky("SPEED", { t, a: "#e8dcff", aa: 0.35 + 0.4 * Math.exp(-age * 8), b: [640, 340, 0.62, 0], blend: "over" });
    return { bloom: 1.0, bars: 0.12, vig: 0.6 };
  }],
  // fist against fist: the storm is met blow for blow in the middle of the sand, and the wall keeps the count
  [9.55, (F, t) => {
    const n = struck(t), d = twos(t), u = ramp(9.55, 11.4, t), big = t >= BLOWS[19], cam = { x: 640, y: 360 - 10 * u, zoom: mix(1.0, 1.13, inCubic(u)) + (big ? 0.1 * Math.exp(-(t - BLOWS[19]) * 9) : 0), roll: -0.02 };
    bowl(F, t, { x: 640, y: 330, zoom: 1.12 }, { hz: 520, storm: 0.85, erupt: smooth(10.2, 11, t), flash: big ? Math.exp(-(t - BLOWS[19]) * 8) : 0 });
    F.cels((P) => {
      P.fill([[-100, 512, 1], [1380, 512, 1], [1380, 900, 1], [-100, 900, 1]], { col: "#a8542a", col2: "#4a1c30", grad: [640, 520, 640, 720], tex: 0.6, ink: INK, inkW: 3 });
      P.with(wallAt(640, 196, 0.9, 0), () => tallyWall(P, t, n));
      champion(P, { x: 110, y: 1010, s: 0.72, t: d, pose: "idle", expression: "shout", yaw: 0.4, count: n / 20, wind: 3 });
      titan(P, { x: 1200, y: 1020, s: 0.72, t: d, roar: 1, rim: "#c9b6ff" });
      // the fists already thrown hang in the air as afterimages: a wall of them
      for (let i = 7; i < n; i++) {
        const k = i - 7, age = t - BLOWS[i], y = 400 + 250 * (hash(i * 3) - 0.35), a = 0.75 * (1 - ramp(0.25, 0.8, age));
        if (a <= 0 || age < 0.06) continue;
        for (const s of [-1, 1]) {
          const x = 640 + s * (60 + 190 * hash(i + s + 8));
          P.fill(oval(x, y + 40 * s, 70, 56), { col: s < 0 ? SKIN.skin : GOD.skin, a1: a * 0.75, ink: INK, inkW: 3, inkA: a });
          for (let j = 0; j < 4; j++) P.line([[x - s * 52, y + 40 * s - 34 + j * 23], [x - s * 74, y + 40 * s - 34 + j * 23]], [20, 18], s < 0 ? SKIN.skin : GOD.skin, { a1: a });
          P.line([[x + s * 90, y + 40 * s - 30 + k % 3 * 10], [x + s * 300, y + 40 * s]], [14, 0], s < 0 ? GOLD : "#c9b6ff", { a1: a });
        }
      }
      for (let i = 7; i < 20; i++) {
        const b = BLOWS[i], gap = b - BLOWS[i - 1], age = t - b;
        if (age < -gap * 0.9 || age > (i === 19 ? 0.2 : gap * 0.5)) continue;
        const k = age < 0 ? 1 - (-age / (gap * 0.9)) ** 1.6 : 1, y = i === 19 ? 440 : 430 + 210 * (hash(i * 3) - 0.4), s = i === 19 ? 1.5 : 0.95;
        for (const side of [-1, 1]) {
          const mine = side < 0, sz = s * (mine ? 1 : 1.18), x = 640 + side * (mix(470, 92 * sz, k)), ang = (-side * Math.PI) / 2 + side * 0.06 * (hash(i) - 0.5), from = [640 + side * 900, y + 260 * (hash(i + side) - 0.3)];
          streaks(P, from, [x, y], 180 * sz, mine ? GOLD : "#c9b6ff", i * 13 + side, 6);
          forearm(P, from, x, y, sz, ang, mine);
          fist(P, { x, y, s: sz, ang, mirror: !mine, ...(mine ? HIS : THEIRS) });
        }
        star(P, age, 640, y, i === 19 ? 460 : 190);
        burst(P, age, 640, y, i === 19 ? 46 : 12, i === 19 ? 760 : 330, "#fff0c4", i * 5);
      }
    }, cam);
    F.sky("SPEED", { t, a: "#ffffff", aa: 0.28 * smooth(9.8, 10.8, t), b: [640, 430, 0.6, 0], blend: "over" });
    return { bloom: 0.8, zoomBlur: big ? 0.1 * Math.exp(-(t - BLOWS[19]) * 8) : 0.012 * u, zoomAt: [0.5, 0.45] };
  }],
  // stillness: the tyrant lifts the last one, and nobody breathes
  [11.55, (F, t) => {
    const u = ramp(11.55, 12.05, t), cam = { x: 640, y: 300, zoom: mix(1.0, 1.05, u), roll: -0.1 };
    bowl(F, 11.55, { x: 640, y: 300, zoom: 1.1 }, { hz: 560, storm: 1, roll: -0.1 });
    F.cels((P) => { P.with((x, y) => { const k = 0.84 + 0.0005 * y; return [640 + (x - 640) * k, y, k]; }, () => titan(P, { x: 640, y: 790, s: 0.82, t: 11.55, pose: "wind", rim: "#c9b6ff" })); }, cam);
    return { sat: 0.45, bloom: 0.5, bars: 0.13, vig: 0.7 };
  }],
  // the hand closes: the rope creaks tight
  [12.05, (F, t) => {
    const a = t - 12.05, d = twos(t), tight = smooth(0.1, 0.35, a), j = a > 0.3 ? 4 * Math.sin(t * 90) : 0, cam = { x: 640, y: 360, zoom: mix(1.0, 1.16, outCubic(a / 0.6)), roll: 0.12 };
    bowl(F, t, { x: 500, y: 320, zoom: 2 }, { hz: 560, storm: 0.55 });
    F.cels((P) => {
      champion(P, { x: 250, y: 1340, s: 1.15, t: d, pose: "idle", expression: "power", yaw: 0.36, wind: 1.4 });
      forearm(P, [1500, 860], 800 + j, 380, 2.0, mix(-0.72, -0.82, tight), true);
      fist(P, { x: 800 + j, y: 380, s: mix(2.15, 2.0, tight), ang: mix(-0.72, -0.82, tight), ...HIS, glow: tight > 0.5 ? [1.5, 0.7, 0.15] : undefined });
      for (let i = 0; i < 14; i++) { const an = i * 0.449 + 0.2, r = mix(520, 300, ramp(0.1 + 0.02 * (i % 4), 0.5, a)); if (a > 0.1) P.line([[800 + r * Math.cos(an), 380 + r * Math.sin(an)], [800 + (r + 130) * Math.cos(an), 380 + (r + 130) * Math.sin(an)]], [0, 6, 0], "#ffe09a", { a1: 0.9 }); }
    }, cam);
    F.sky("EMBERS", { t, a: "#ffb648", k: 0.5, blend: "add" });
    return { sat: mix(0.6, 1.1, tight), bloom: 0.9, bars: 0.13 };
  }],
  // the one counter, straight down the lens; two drawn impact frames
  [12.55, (F, t) => {
    const a = t - 12.55, hit = 12.78;
    if (t >= hit && t < hit + 4 / 24) {
      const inv = t >= hit + 2 / 24, bg = inv ? "#10060c" : "#fff4e0", fg = inv ? VERM : "#10060c";
      F.cels((P) => {
        quad(P, [[-80, -80], [1360, -80], [1360, 800], [-80, 800]], { col: bg });
        for (let i = 0; i < 44; i++) { const an = i * 0.1428 + 0.1 * hash(i), r = 260 + 120 * hash(i + 3); P.line([[640 + 1100 * Math.cos(an), 380 + 1100 * Math.sin(an)], [640 + r * Math.cos(an), 380 + r * Math.sin(an)]], [26 * hash(i + 7) + 5, 0], fg, { wob: 0 }); }
        fist(P, { x: 640, y: 390, s: 2.5, ang: 0.5, skin: fg, shade: fg, deep: fg, ink: bg, rim: bg, cord: false, wrap: fg, band: fg });
      });
      return { grain: 0.05, bloom: 0, vig: 0.2 };
    }
    const lunge = inCubic(ramp(0, 0.23, a)), after = t > hit ? outCubic((t - hit) * 3) : 0, cam = { x: 640, y: 360, zoom: 1.02 + 0.1 * lunge, roll: -0.09 };
    bowl(F, t, { x: 640, y: 330, zoom: 1.3 }, { hz: 520, storm: 0.7, erupt: after, split: 260 * after });
    F.cels((P) => {
      const s = mix(0.72, 1.06, lunge) + 0.05 * after;
      if (t < hit) streaks(P, [80, 40], [600, 500], 700, GOLD, 77, 14);
      champion(P, { x: mix(430, 600, lunge), y: mix(900, 1070, lunge), s, t: twos(t), pose: "counter", expression: "shout", wind: 4, lean: 0.05 });
      star(P, t - hit - 4 / 24, 690, 470, 620);
      burst(P, t - hit, 690, 470, 60, 900, "#fff0c4", 21);
    }, cam);
    F.sky("SPEED", { t, a: "#fff4d8", aa: 0.75, b: [690, 470, 0.45, 0], blend: "over" });
    return { bloom: 1.0, zoomBlur: t < hit ? 0.12 * lunge : 0.09 * Math.exp(-(t - hit) * 6), zoomAt: [0.54, 0.35] };
  }],
  // the wide: the seal is a mark on the sand, and its one blow takes the god out of the sky
  [13.2, (F, t) => {
    const a = t - 13.2, age = t - COUNTER, g = outCubic(ramp(0, 0.55, age)), cam = { x: 640, y: mix(372, 352, ramp(0, 1.8, a)), zoom: mix(1.14, 1.0, outCubic(a / 1.4)) };
    bowl(F, t, cam, { hz: 500, storm: 0.95, split: mix(20, 330, outCubic(ramp(0, 1.1, age))), erupt: smooth(0.1, 0.5, age) });
    F.cels((P) => {
      banners(P, t, 500, [180, 1100]);
      P.with(wallAt(318, 452, 0.52, 0.1), () => tallyWall(P, t, 20, age));
      monument(P, 1010, 512, 0.6, t);
      // the god, flung away end over end
      const fly = outCubic(ramp(0, 1.5, age)), gx = mix(830, 1035, fly), gy = mix(330, 92, fly), gs = mix(0.34, 0.13, fly), an = 0.3 + 2.6 * fly;
      P.with((x, y) => { const c = Math.cos(an), s = Math.sin(an); return [gx + c * (x - gx) - s * (y - gy), gy + s * (x - gx) + c * (y - gy)]; }, () => titan(P, { x: gx, y: gy + 560 * gs, s: gs, t: twos(t), roar: 1, pose: "stand", rim: "#fff0c4" }));
      // the blow itself: a column from the fighter's hand and a fist as large as the gate
      const x0 = 640, y0 = 598, fx = mix(640, 800, g), fy = mix(560, 290, g), fs = mix(0.3, 1.45, g), ang = 0.56, live = 1 - ramp(0.9, 1.5, age);
      if (age > 0 && live > 0) {
        const beam = (w0, w1) => [[x0 - w0, y0], [fx - w1 * 0.83, fy - w1 * 0.55], [fx + w1 * 0.83, fy + w1 * 0.55], [x0 + w0, y0]];
        quad(P, beam(34, 130 * fs * live), { col: [2.0, 0.5, 0.12], a1: 0.92 * live, soft: 8, wob: 7 });
        quad(P, beam(18, 82 * fs * live), { col: [2.6, 1.5, 0.35], a1: live, soft: 6, wob: 6 });
        quad(P, beam(6, 34 * fs * live), { col: [2.8, 2.6, 1.9], a1: live, soft: 4, wob: 4 });
        for (let i = 0; i < 14; i++) { const u = (hash(i) + t * 2.6) % 1, s = (hash(i + 3) - 0.5) * 260 * u; P.line([[mix(x0, fx, u) + s, mix(y0, fy, u) + s * 0.6], [mix(x0, fx, u + 0.14) + s, mix(y0, fy, u + 0.14) + s * 0.6]], [0, 7, 0], [2.6, 1.9, 0.6], { a1: live }); }
        fist(P, { x: fx, y: fy, s: fs, ang, skin: "#ffb03a", shade: "#e2421f", deep: "#8f1a20", ink: "#5e0f1c", cord: true, rim: "#fff6d0", glow: live > 0.6 ? [2.0, 0.7, 0.1] : undefined });
      }
      for (let i = 0; i < 4; i++) { const r = 640 * outCubic(ramp(i * 0.12, i * 0.12 + 0.9, age)), k = 1 - ramp(0.3 + i * 0.12, 1.1 + i * 0.12, age); if (r > 30 && k > 0) P.line([...oval(640, 602, r, r * 0.2, 40), [640 + r, 602]], [13 * k, 13 * k], [2.4, 1.7, 0.6], { a1: k, wob: 4 }); }
      for (let i = 0; i < 11; i++) { const an2 = (i / 11) * 6.283 + 0.3, L = (150 + 170 * hash(i)) * g; if (age > 0) P.line([[640, 602, 1], [640 + L * 0.5 * Math.cos(an2) + 18 * (hash(i + 2) - 0.5), 602 + L * 0.1 * Math.sin(an2), 1], [640 + L * Math.cos(an2), 602 + L * 0.22 * Math.sin(an2)]], [7, 4, 0], "#4a1420"); }
      champion(P, { x: 640, y: 660, s: 0.17, t: twos(t), pose: "counter", expression: "shout", wind: 3.5 });
      burst(P, age, 640, 590, 44, 560, "#c9713c", 9);
    }, cam);
    F.sky("EMBERS", { t, a: "#ffb648", k: smooth(0.2, 0.8, a), blend: "add" });
    return { bloom: 1.05, sat: 1.1, zoomBlur: age > 0 ? 0.07 * Math.exp(-age * 7) : 0, zoomAt: [0.5, 0.2] };
  }],
  // the arena erupts. The fighter turns its head to the wall: twenty lines, and one through them
  [14.95, (F, t) => {
    const u = ramp(14.95, 16.8, t), d = twos(t), cam = { x: mix(662, 640, smooth(14.95, 16.2, t)), y: 356, zoom: mix(1.1, 1.0, outCubic(u)) };
    bowl(F, t, { x: 640 + 24 * u, y: 340, zoom: 1.08 }, { hz: 500, erupt: 1, split: mix(330, 1500, smooth(14.95, 16.3, t)), storm: 1 - smooth(15.4, 16.5, t) });
    F.cels((P) => {
      banners(P, t, 500, [90, 400, 640, 880, 1190]);
      P.with(wallAt(838, 420, 0.93, -0.07), () => tallyWall(P, t, 20, 3));
      P.fill(oval(282, 706, 190, 24), { col: "#3a1020", a1: 0.6, soft: 10 });
      champion(P, { x: 282, y: 708, s: 0.57, t: d, pose: "idle", expression: "calm", yaw: mix(-0.1, 0.34, smooth(15.3, 15.9, d)), open: mix(0.7, 0.5, ramp(16, 16.4, d)), grin: smooth(15.9, 16.1, d), count: 1, glow: 1, wind: 2 });
      petals(P, t, 90);
    }, cam);
    return { bloom: 0.8, sat: 1.1 };
  }],
  // the island again. The fighter is drawn down into the pup on its own spot
  [16.8, (F, t) => {
    if (t >= 18.2) { F.sky("PLATE", { t, tex: F.plate(t - 16.8), aa: 0 }); return clean; }
    const a = t - 16.8, d = twos(t), pull = smooth(0.95, 1.4, a), k = smooth(0.35, 1.25, a), cam = { x: mix(PUP[0], 640, k), y: mix(380, 360, k), zoom: mix(1.55, 1, k) };
    F.sky("PLATE", { t, tex: F.plate(a), aa: 0, ...cam });
    const change = smooth(0.45, 0.75, a), shrink = inCubic(ramp(0.75, 1.25, a));
    F.cels((P) => {
      if (change < 1) champion(P, { x: PUP[0], y: 556, s: 0.37, t: d, pose: "idle", expression: "calm", grin: smooth(0.2, 0.3, a), wind: mix(2.4, 1, ramp(0, 0.6, a)) });
      if (change > 0 && pull < 1) {
        P.fill(oval(PUP[0], mix(390, 505, shrink), mix(130, 60, shrink), mix(210, 52, shrink)), { col: [1.8, 1.35, 0.7], add: 0.5, soft: 34, a1: change * (1 - pull) });
        if (shrink < 0.9) light(P, PUP[0], 556, mix(0.37, 0.09, shrink), change * (1 - pull));
      }
      if (a > 0.45 && a < 1.3) coils(P, t, PUP[0], 558, mix(330, 56, shrink), mix(100, 82, shrink), ramp(0.45, 0.7, a) * (1 - ramp(1.05, 1.3, a)));
      // the last of the scarf goes off on the wind
      const s = ramp(0.8, 1.38, a);
      if (s > 0 && s < 1) { const x = PUP[0] + 520 * s * s, y = 390 - 260 * s, w = (i) => 22 * Math.sin(t * 9 - i); P.fill([[x, y + w(0)], [x + 50, y - 14 + w(1)], [x + 110, y - 2 + w(2)], [x + 160, y - 16 + w(3), 1], [x + 112, y + 16 + w(2)], [x + 52, y + 8 + w(1)]], { col: VERM, shade: "#8f1a20", shadeW: 8, ink: INK, inkW: 2.4, a1: 1 - ramp(0.7, 1, s), inkA: 1 - ramp(0.7, 1, s) }); }
      // the arena comes apart into petals and is gone
      if (a < 0.9) for (let i = 0; i < 70; i++) { const h = hash(i), an = hash(i + 5) * 6.283, v = 260 + 760 * hash(i + 9), dd = outCubic(a * 1.1), X = 640 + Math.cos(an) * v * dd, Y = 330 + Math.sin(an) * v * dd * 0.6 + 300 * a * a, r = (8 + 44 * h * h) * (1 - ramp(0.2, 0.9, a)), th = an + a * 6 * (h - 0.5); if (r > 1.5) P.fill([[X + r * Math.cos(th), Y + r * Math.sin(th), 1], [X + r * 0.5 * Math.cos(th + 1.7), Y + r * 0.5 * Math.sin(th + 1.7), 1], [X - r * Math.cos(th), Y - r * Math.sin(th), 1], [X + r * 0.4 * Math.cos(th - 1.8), Y + r * 0.4 * Math.sin(th - 1.8), 1]], { col: i % 3 ? "#f29a2e" : VERM, ink: INK, inkW: 2, wob: 0 }); }
    }, cam);
    const fade = 1 - smooth(0.9, 1.4, a);
    return { flash: a < 0.08 ? 0.8 : 0, flashC: [1, 0.95, 0.8], bloom: 0.8 * fade, vig: 0.35 * fade, grain: 0.03 * fade, fringe: 0.01 * fade, sat: 1, knee: 1.05 };
  }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 16.9 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
