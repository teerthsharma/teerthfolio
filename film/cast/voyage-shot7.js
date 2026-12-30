// 7: aboard, over the captain's shoulder: the sea ends under the bow, one weightless breath, the tip (0.85). Then the bow straight at us,
// and straight down the fall as the ship drops away into the dark.
import { hash, inCubic, ramp, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";
import { glsl } from "../gl.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { figurehead } from "./voyage.js";
import { at, falls, LOOK, soap, updraft } from "./voyage-kit.js";

export const TIP = 0.85;
const { INK, SAILW, CORAL, SUN, NAVY, rose } = H;

// uB: horizon y, lip y, how far the ship has run, roll. The sea lies below the lip; between lip and horizon there is nothing to stand on
const AHEAD = glsl`
void main() {
  vec2 p = sheet() - vec2(640, 360); float cs = cos(uB.w), sn = sin(uB.w); p = mat2(cs, -sn, sn, cs) * p + vec2(640, 360);
  float H = uB.x, y = p.y - H;
  vec3 c = mix(vec3(.66, .9, 1.), vec3(.16, .52, .95), smoothstep(0., -170., y)); c = mix(c, vec3(.04, .17, .62), smoothstep(-160., -420., y));
  float cl = fbm(vec2(p.x * .005 + uT * .04, y * .017)), cy = smoothstep(-200., -30., y);
  c = mix(c, vec3(.72, .83, 1.), smoothstep(.56, .57, cl + .1 * cy)); c = mix(c, vec3(1.06, 1.04, 1.), smoothstep(.62, .63, fbm(vec2(p.x * .005 + uT * .04, y * .017 + .12)) + .1 * cy) * step(y, 0.));
  if (y > 0.) {
    c = mix(vec3(.62, .9, 1.), vec3(.05, .24, .72), smoothstep(0., 40., y));
    c = mix(c, vec3(.012, .04, .24), smoothstep(30., 130., y)); c = mix(c, vec3(.006, .003, .048), smoothstep(120., 380., y));
    vec2 q = p - vec2(690, H - 240.); float a = atan(q.x, q.y);
    float ray = smoothstep(.5, .82, noise(vec2(a * 17. + uT * .25, uT * .2))) * .65 + smoothstep(.6, .9, noise(vec2(a * 47. - uT * .4, 3.))) * .4;
    c += vec3(.2, .7, 1.05) * ray * smoothstep(0., 90., y) * (1. - smoothstep(130., 520., y));
    vec2 g = vec2(p.x, p.y - uT * 130.) / 46., gi = floor(g), h = hash2(gi); float d = length((fract(g) - .5 - (h - .5) * .7) * vec2(46., 24.));
    c += vec3(.5, .9, 1.3) * smoothstep(2.4, .6, d) * step(.8, h.x) * smoothstep(60., 200., y);
  }
  float edge = uB.y + 18. * (noise(vec2(p.x * .024, uT * 7.)) - .5) + 9. * (noise(vec2(p.x * .09, uT * 11.)) - .5);
  if (y > 0. && p.y > edge) {
    float z = 170. / (y + 6.); vec2 w = vec2((p.x - 640.) * z * .02, z * 4. + uB.z);
    vec3 sea = mix(vec3(.4, .8, .98), vec3(.03, .3, .72), smoothstep(10., 260., y));
    float n = noise(w * vec2(1.3, 1.9)) * .65 + noise(w * vec2(3.6, 3.)) * .35;
    sea = mix(sea, vec3(.02, .16, .5), smoothstep(.4, .37, n));
    sea = mix(sea, vec3(.16, .66, .94), smoothstep(.58, .6, n));
    sea = mix(sea, vec3(1.05, 1.12, 1.16), smoothstep(.72, .735, n));
    float run = noise(vec2((p.x - 640.) * z * .11, z * .7 + uB.z * .5));
    sea = mix(sea, vec3(1.1, 1.16, 1.2), smoothstep(.7, .72, run) * .8);
    c = mix(sea, vec3(1.3, 1.38, 1.45), smoothstep(30., 8., p.y - edge));
  }
  float spill = smoothstep(.45, .75, noise(vec2(p.x * .06, p.y * .012 + uT * -6.)));
  float past = edge - p.y;
  if (y > 0. && past >= 0.) {
    c *= 1. - .5 * smoothstep(110., 10., past) * smoothstep(20., 80., y);
    c = mix(c, vec3(.7, .94, 1.05), spill * smoothstep(34., 0., past) * .9);
    c = mix(c, vec3(1.25, 1.32, 1.4), smoothstep(10., 3., past));
  }
  o = vec4(c, 1);
}`;
const RUSH = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x);
  vec3 c = mix(vec3(.1, .34, .82), vec3(.012, .03, .2), smoothstep(150., 800., r));
  float s = noise(vec2(a * 26., r * .004 - uT * 9.)) * .6 + noise(vec2(a * 67., r * .008 - uT * 15.)) * .4;
  c = mix(c, vec3(.22, .66, .98), smoothstep(.56, .6, s) * smoothstep(150., 420., r));
  c = mix(c, vec3(.9, 1.1, 1.2), smoothstep(.69, .72, s) * smoothstep(260., 560., r));
  c += vec3(.4, .7, .9) * exp(-r / 260.) * .45;
  o = vec4(c, 1);
}`;
const WOOD = { col: "#d8924a", col2: "#6e3418", ink: INK, tex: 0.3 };

// the deck running away to the bow, the figurehead's back at its end
function deck(P, t, float_) {
  const bx = 800, by = 505;
  const floor = [[-160, 800, 1], [bx - 130, by + 6, 1], [bx, by - 20], [bx + 130, by + 6, 1], [1500, 800, 1]];
  P.fill(floor, { col: "#8a5030", col2: "#e8a860", grad: [bx, 760, bx, 500], hard: 0.35, ink: INK, inkW: 7, tex: 0.3 });
  for (let i = -8; i <= 8; i++) P.line([[bx + i * 13, by - 6], [bx + i * 118, 800]], [2, 8], "#4a2214", { clip: floor, a1: 0.85 });
  for (const [u, k] of [[0.18, 1], [0.34, -2], [0.55, 3], [0.8, -1]]) { const y = by + (800 - by) * u, w = 13 + 105 * u; P.line([[bx + k * w, y], [bx + (k + 1) * w, y + 2]], [2 + 6 * u, 2 + 6 * u], "#3c1a10", { clip: floor }); }
  for (const m of [-1, 1]) {
    const run = (u) => [bx + m * (130 + 700 * u * u + 130 * u), by + 6 + 260 * u * u + 30 * u];
    const lift = (u) => 24 + 92 * u;
    for (const u of [0.02, 0.2, 0.42, 0.68, 0.95]) { const [x, y] = run(u), h = lift(u), w = 6 + 15 * u; P.fill([[x - w, y - h, 1], [x + w, y - h, 1], [x + w * 1.3, y + 10, 1], [x - w * 1.3, y + 10, 1]], { ...WOOD, grad: [x - w, y, x + w, y], hard: 0.5, inkW: 4 + 3 * u, rim: "#a8f0ff", rimW: w * 0.6, rimDir: [-m, -0.4] }); }
    const top = [0, 0.2, 0.42, 0.68, 0.95, 1.15].map((u) => { const [x, y] = run(u); return [x, y - lift(u)]; });
    P.line(top, [14, 22, 32, 44, 58], INK); P.line(top, [8, 14, 22, 31, 42], "#c87c3c"); P.line(top.map(([x, y], i) => [x, y - 3 - i * 2.4]), [2, 3, 5, 7, 9], "#ffdf9a");
  }
  const hx = bx, hy = by - 62 - 12 * float_;
  P.fill([[hx - 30, hy + 20, 1], [hx + 30, hy + 20, 1], [hx + 44, by + 24, 1], [hx - 44, by + 24, 1]], { ...WOOD, grad: [hx - 40, hy, hx + 40, hy], hard: 0.5, inkW: 6 });
  const petal = (a, r0, r1, w, col, col2) => { const c = Math.cos(a), s = Math.sin(a), q = (r, v, k) => [hx + r * c - v * s, hy + r * s + v * c, ...(k ? [k] : [])]; P.fill([q(r0, -w), q((r0 + r1) * 0.52, -w * 0.86), q(r1, 7 * Math.sin(t * 7 + a * 3), 1), q((r0 + r1) * 0.55, w * 0.7), q(r0, w)], { col, col2, grad: [...q(r0, 0), ...q(r1, 0)], hard: 0.5, ink: INK, inkW: 5, rim: "#fff6c8", rimW: 8, rimDir: [0.1, -1] }); };
  for (let i = 0; i < 14; i++) petal(((i + 0.5) / 14) * 6.2832, 48, 144, 26, "#c8420e", "#f08a1c");
  for (let i = 0; i < 14; i++) petal((i / 14) * 6.2832, 48, 118, 24, SUN.base, SUN.lit);
  const skull = oval(hx, hy + 2, 68, 66, 26);
  P.fill(skull, { col: "#59607e", col2: "#aab0c8", grad: [hx - 20, hy + 50, hx + 20, hy - 50], hard: 0.5, ink: INK, inkW: 7, rim: "#e8fcff", rimW: 16, rimDir: [0.2, -1] });
  for (const [x, y, r] of [[-28, -18, 9], [-6, -2, 6], [-20, -40, 7]]) P.fill(oval(hx + x, hy + y, r, r * 0.8, 10), { col: "#434a68", a1: 0.8, clip: skull });
  P.fill(oval(hx + 62, hy + 20, 38, 30, 18), { col: "#e4d8c4", col2: "#fff6e4", grad: [hx + 40, hy + 46, hx + 90, hy], hard: 0.5, ink: INK, inkW: 6 });
  P.fill(oval(hx + 88, hy + 4, 13, 10, 10), { col: "#1c1630", ink: INK, inkW: 3 });
  P.line([[hx + 16, hy - 14], [hx + 32, hy - 24], [hx + 48, hy - 12]], [3, 9, 3], INK);
  for (const [dy, ey] of [[14, 0], [24, 30], [34, 60]]) { const q = [[hx + 78, hy + dy], [hx + 130, hy + dy - 4], [hx + 176, hy + ey]]; P.line(q, [7, 5, 0], INK); P.line(q.map(([x, y]) => [x, y - 3]), [3, 2, 0], "#f4fbff"); }
}

// the captain from behind, his cheek and whiskers turned to the bow. lift: the hat coming off his head
function back(P, t, lift) {
  const X = 286, Y = 420, rim = "#9fe8ff";
  for (const m of [-1, 1]) P.fill([[X + m * 110, 566], [X + m * 232, 612], [X + m * 292, 700], [X + m * 300, 820], [X + m * 120, 820]], { col: "#3e435e", col2: "#8a90ac", grad: [X, 800, X + m * 260, 600], hard: 0.55, tex: 0.25, ink: INK, inkW: 8, rim, rimW: 14, rimDir: [m * 0.9, -0.5] });
  const vest = [[X - 108, 530, 1], [X, 560], [X + 108, 530, 1], [X + 196, 590], [X + 214, 700], [X + 206, 820, 1], [X - 206, 820, 1], [X - 214, 700], [X - 196, 590]];
  P.fill(vest, { col: "#a8161c", col2: "#ee4430", grad: [X - 200, 760, X + 200, 560], hard: 0.55, ink: INK, inkW: 9, rim: "#ffb0a0", rimW: 16, rimDir: [0.8, -0.6], tex: 0.12 });
  P.line([[X, 562], [X + 4, 700], [X, 820]], [6, 8, 8], "#6a0a14", { clip: vest });
  for (const m of [-1, 1]) P.line([[X + m * 108, 536], [X + m * 150, 640], [X + m * 140, 760]], [4, 13, 3], "#6a0a14", { clip: vest });
  P.line([[X - 112, 528], [X - 50, 556], [X, 566], [X + 50, 556], [X + 112, 528]], [10, 20, 20, 20, 10], INK); P.line([[X - 108, 527], [X - 50, 553], [X, 562], [X + 50, 553], [X + 108, 527]], [5, 11, 11, 11, 5], "#d8301c");
  P.fill([[X + 96, 402], [X + 142, 412], [X + 170, 444], [X + 168, 478], [X + 138, 494], [X + 92, 498]], { col: "#e4d8c4", col2: "#fff6e4", grad: [X + 100, 490, X + 170, 420], hard: 0.5, ink: INK, inkW: 7 });
  P.fill(oval(X + 170, 440, 13, 10, 12), { col: "#1c1630", ink: INK, inkW: 4 });
  const head = [[X - 116, 370], [X - 70, 316], [X, 300], [X + 80, 318], [X + 122, 384], [X + 132, 452], [X + 104, 524], [X + 40, 560], [X - 50, 556], [X - 112, 516], [X - 132, 444]];
  P.fill(head, { col: "#4a5068", col2: "#9298ae", grad: [X - 80, 540, X + 100, 360], hard: 0.55, tex: 0.25, ink: INK, inkW: 9, rim, rimW: 18, rimDir: [0.95, -0.2] });
  for (const [x, y, r] of [[-50, 512, 11], [-22, 532, 7], [44, 508, 9]]) P.fill(oval(X + x, y, r, r * 0.8, 10), { col: "#343a52", clip: head });
  for (const [a, b, c] of [[[140, 462], [206, 452], [262, 470]], [[140, 478], [198, 486], [244, 520]], [[132, 448], [190, 420], [246, 420]]]) { P.line([[X + a[0], a[1]], [X + b[0], b[1]], [X + c[0], c[1]]], [8, 6, 0], INK); P.line([[X + a[0], a[1] - 3], [X + b[0], b[1] - 3], [X + c[0], c[1] - 3]], [3, 2, 0], "#f4fbff"); }
  P.line([[X + 98, 396], [X + 116, 404], [X + 134, 398]], [3, 9, 3], INK);
  const locks = [[-128, 372, -176, 476, 34], [-96, 396, -124, 522, 36], [-44, 410, -62, 548, 40], [16, 414, 8, 534, 42], [68, 404, 82, 520, 36], [104, 378, 142, 460, 28]];
  P.fill([[X - 128, 330], [X + 112, 330], [X + 116, 420], [X + 40, 452], [X - 60, 456], [X - 136, 424]], { col: "#1c1a26", ink: INK, inkW: 0 });
  locks.forEach(([x0, y0, x1, y1, w], i) => { const s = 7 * Math.sin(t * 6 + i) - 30 * lift, yy = y1 - 46 * lift; P.fill([[X + x0 - w, y0 - 30], [X + x0 + w, y0 - 30], [X + (x0 + x1) / 2 + w * 0.7, (y0 + yy) / 2 + 8], [X + x1 + s * 0.4, yy, 1], [X + (x0 + x1) / 2 - w * 0.75, (y0 + yy) / 2]], { col: "#3f4466", col2: "#14121e", grad: [X + x0 + 30, y0 - 30, X + x1, yy], hard: 0.6, ink: INK, inkW: 6, inkFade: 0.2 }); P.line([[X + x0 + w * 0.4, y0], [X + (x0 + x1) / 2 + w * 0.35, (y0 + yy) / 2]], [0, 7, 0], "#7a86b8"); });
  const crest = [[X - 124, 392], [X - 122, 342], [X - 134, 326 - 14 * lift, 1], [X - 92, 314], [X - 88, 284 - 22 * lift, 1], [X - 44, 298], [X - 14, 272 - 26 * lift, 1], [X + 14, 298], [X + 54, 278 - 22 * lift, 1], [X + 62, 304], [X + 112, 304 - 16 * lift, 1], [X + 108, 344], [X + 124, 390], [X + 40, 366], [X - 50, 372]];
  P.fill(crest, { col: "#3f4466", col2: "#171522", grad: [X - 60, 260, X + 20, 390], hard: 0.55, ink: INK, inkW: 8, rim: "#9fb4e8", rimW: 9, rimDir: [0.6, -0.8] });
  for (const [a, b] of [[[-60, 318], [-28, 296]], [[24, 320], [52, 298]], [[-96, 336], [-116, 326]]]) P.line([[X + a[0], a[1]], [X + b[0], b[1] - 16 * lift]], [0, 9, 0], "#7a86b8");
  at(P, { x: X - 4 + 34 * lift, y: 338 - 72 * lift, s: 0.66, ang: -0.04 - 0.16 * lift }, () => H.hat(P, { t, rim }), 640, 150);
}

function hung(P, t, k) {
  for (let i = 0; i < 46; i++) {
    const h = hash(i + 201), x = 60 + 1180 * hash(i + 211), y = 90 + 540 * hash(i + 223) - 26 * k * (0.4 + h) - 5 * Math.sin(t * 3 + i), r = (3 + 20 * h ** 4) * smooth(0, 0.5, k + 0.25 * hash(i));
    if (r < 1.5) continue;
    P.fill(oval(x, y, r, r * (1 + 0.12 * Math.sin(t * 9 + i)), 14), { col: "#1c64c8", col2: "#bff0ff", grad: [x, y - r, x, y + r], hard: 0.35, ink: "#0a1e52", inkW: Math.max(1.5, r * 0.2), wob: 0 });
    P.fill(oval(x - r * 0.34, y - r * 0.36, r * 0.3, r * 0.22, 8), { col: [1.8, 1.85, 1.9], wob: 0 });
    P.fill(oval(x + r * 0.16, y + r * 0.56, r * 0.42, r * 0.16, 8), { col: [1.2, 1.5, 1.7], wob: 0 });
  }
}

function aboard(F, t) {
  const run = ramp(0, 0.5, t), over = smooth(0.34, 0.54, t), breath = smooth(0.46, 0.72, t), coil = smooth(0.74, TIP, t);
  const H0 = 330 - 140 * over + 34 * coil;
  const lip = H0 + 52 + 200 * inCubic(run) + 700 * over;
  const roll = 0.012 * Math.sin(t * 9) * (1 - over) + 0.13 * over + 0.02 * breath;
  const d = twos(t);
  F.sky("V7_AHEAD", { t, b: [H0, lip, 16 * t + 8 * t * t, roll] });
  const cam = { x: 640, y: 360 - 4 * breath, zoom: 1.02 + 0.06 * breath + 0.03 * over, roll: 0 };
  const dip = 96 * over - 30 * breath + 16 * coil;
  F.cels((P) => { const c = Math.cos(-roll * 0.5), n = Math.sin(-roll * 0.5); P.with((x, y) => [640 + (x - 640) * c - (y - 500) * n, 500 + dip + (x - 640) * n + (y - 500) * c], () => deck(P, d, breath)); }, cam);
  F.cels((P) => {
    for (const [a, b, sag] of [[[1330, 40], [930, 560], 1], [[1180, -40], [860, 470], 0.6], [[-40, 120], [96, 700], 0.8]]) {
      const q = [a, [(a[0] + b[0]) / 2 + 80 * breath * sag * Math.sin(t * 5 + a[0]), (a[1] + b[1]) / 2 - 60 * breath * sag], b];
      P.line(q, [22, 18, 14], INK); P.line(q, [13, 11, 8], "#e8cb8c"); P.line(q, [4, 3, 3], "#a87c44");
    }
    if (breath > 0) hung(P, t, breath);
  }, cam);
  F.cels((P) => at(P, { x: 270, y: 704, s: 1.1 }, () => back(P, d, breath * (1 - 0.4 * coil)), 286, 690), { ...cam, y: cam.y - 10 * coil, zoom: cam.zoom + 0.02 * breath });
  if (run < 1 && over < 0.5) F.cels((P) => S.gusts(P, t * 1.6, { k: 0.8 * (1 - over * 2), n: 10, seed: 5 }));
  soap(F, t * 0.4, 640, 410, 780, 560);
  return { ...LOOK, bars: 0.085 + 0.04 * breath, vig: 0.24 + 0.22 * breath, bloom: 0.42, zoomBlur: 0.035 * (1 - smooth(0.2, 0.5, t)) + 0.02 * coil, zoomAt: [0.62, 0.45], sat: 1.08 + 0.08 * breath };
}

// the bow seen from below and ahead: keel and stem coming at the lens, the figurehead over them, the sail full above
export function bowOn(P, { t = 0 } = {}) {
  const sail = [[258, -6, 1], [640, -44], [1022, -6, 1], [1100, 110], [1052, 244, 1], [640, 196], [228, 244, 1], [180, 110]];
  P.line([[640, -240], [640, 260]], [30, 42], INK); P.line([[640, -240], [640, 260]], [18, 28], "#a4622e");
  P.fill(sail, { col: SAILW.lit, col2: SAILW.base, grad: [400, 0, 820, 220], hard: 0.55, ink: INK, inkW: 8, shade: "#8fa0d0", shadeW: 46, rim: "#fff3c0", rimW: 14, rimDir: [-0.5, -0.8] });
  for (const x of [380, 500, 780, 900]) P.line([[640 + (x - 640) * 0.72, -36], [x, 100], [640 + (x - 640) * 1.02, 228]], [2, 7, 2], "#8d9ac6", { clip: sail });
  P.fill(oval(640, 70, 96, 88, 28), { col: SUN.lit, col2: SUN.base, grad: [600, 0, 690, 150], hard: 0.55, ink: INK, inkW: 6, clip: sail });
  rose(P, 640, 70, 68, { col: CORAL.lit, back: NAVY.base, eye: SUN.lit });
  P.line([[226, -16], [640, -52], [1054, -16]], [24, 30, 24], INK); P.line([[232, -16], [640, -52], [1048, -16]], [13, 18, 13], "#a4622e");
  for (const m of [-1, 1]) { const q = [[640, -90], [640 + m * 380, 268]]; P.line(q, [10, 14], INK); P.line(q, [5, 8], "#e8cb8c"); }
  const hull = [[190, 214, 1], [420, 284], [640, 300], [860, 284], [1090, 214, 1], [1058, 364], [952, 508], [804, 630], [640, 712, 1], [476, 630], [328, 508], [222, 364]];
  P.fill(hull, { ...WOOD, grad: [520, 260, 700, 640], hard: 0.45, inkW: 11, rim: "#9fecff", rimW: 26, rimDir: [0, 1] });
  for (const m of [-1, 1]) {
    const X = (x) => 640 + m * x;
    P.fill([[640, 300, 1], [X(216), 286], [X(410), 244, 1], [X(372), 392], [X(252), 522], [X(128), 632], [640, 712, 1]], { clip: hull, col: m < 0 ? "#f0b066" : "#3a1608", a1: m < 0 ? 0.3 : 0.34 });
    for (const [k, w] of [[1, 11], [2, 9], [3, 8]]) P.line([[X(14), 712 - k * 96], [X(150), 672 - k * 100], [X(300), 570 - k * 100], [X(440), 444 - k * 92]], [w * 1.2, w, w * 0.8, 4], "#4a2210", { clip: hull });
    for (const [x, y, r] of [[154, 446, 27], [272, 390, 21], [362, 326, 15]]) { P.fill(oval(X(x), y, r * 0.8, r, 18), { col: "#3a1c10", ink: INK, inkW: 6 }); P.fill(oval(X(x), y, r * 0.5, r * 0.66, 14), { col: "#ffe08a", col2: "#e8901c", grad: [X(x), y - r, X(x), y + r], hard: 0.5, ink: INK, inkW: 3 }); }
  }
  P.line([[196, 250], [420, 322], [640, 340], [860, 322], [1084, 250]], [30, 36, 38, 36, 30], CORAL.base, { clip: hull });
  P.line([[640, 330], [640, 520], [640, 712]], [40, 34, 8], INK); P.line([[640, 330], [640, 520], [640, 700]], [24, 20, 2], "#e0a058"); P.line([[632, 334], [634, 600]], [7, 4], "#ffe0a8");
  const rim = [[174, 196, 1], [420, 268], [640, 286], [860, 268], [1106, 196, 1], [1094, 238, 1], [860, 314], [640, 332], [420, 314], [186, 238, 1]];
  P.fill(rim, { col: SAILW.lit, col2: SAILW.base, grad: [640, 236, 640, 326], hard: 0.6, ink: INK, inkW: 9 });
  for (let i = 0; i < 24; i++) { const x = 196 + i * 38.6, y = 216 + 66 * (1 - ((x - 640) / 468) ** 2); P.fill([[x - 22, y + 4], [x - 8 + 6 * hash(i), y - 22 - 14 * hash(i + 3), 1], [x + 2, y - 6], [x + 14, y - 18 - 10 * hash(i + 9), 1], [x + 24, y + 4]], { col: "#62c257", col2: "#24703a", grad: [x, y - 30, x, y + 4], ink: INK, inkW: 4 }); }
  at(P, { x: 640, y: 318, s: 0.82 }, () => figurehead(P, { t, rim: "#9fecff" }), 640, 360);
}
export function wings(P, t, { y = 520, k = 1 } = {}) {
  for (const m of [-1, 1]) for (const [dx, dy, reach, lift, col] of [[240, 40, 620, 330, "#3f9ae8"], [190, 90, 520, 200, "#bfeaff"], [110, 130, 380, 90, "#ffffff"]]) {
    const X = (x) => 640 + m * x, w = (i) => 22 * Math.sin(t * 40 + i * 2.1);
    P.fill([[X(dx - 90), y + dy + 40, 1], [X(dx + reach * 0.3), y - lift * 0.3 * k], [X(dx + reach * 0.62), y - lift * 0.86 * k + w(1)], [X(dx + reach * k), y - lift * k + w(2), 1], [X(dx + reach * 0.7), y - lift * 0.5 * k], [X(dx + reach * 0.92), y - lift * 0.42 * k + w(3), 1], [X(dx + reach * 0.55), y - lift * 0.18 * k], [X(dx + reach * 0.72), y + 20 + w(4), 1], [X(dx + reach * 0.34), y + dy * 0.4], [X(dx + 40), y + dy + 80, 1]], { col, col2: "#dff6ff", grad: [X(dx), y + dy, X(dx + reach), y - lift], hard: 0.4, ink: "#123a78", inkW: 6 });
  }
}

function coming(F, t, a) {
  const u = ramp(0, 0.27, a), s = mix(0.74, 1.16, u * u), y = mix(300, 420, u), d = twos(t);
  const cam = { x: 640, y: 360, zoom: 1.0 + 0.05 * u, roll: 0.07 - 0.12 * u };
  F.sky("V7_RUSH", { t, b: [660, 300, 0, 0], ...cam });
  F.cels((P) => at(P, { x: 650, y, s }, () => { wings(P, t, { y: 470, k: 0.8 + 0.5 * u }); bowOn(P, { t: d }); }), cam);
  F.cels((P) => { S.spray(P, t, { x: 180, y: 720, n: 30, k: 1.1, seed: 8 }); S.spray(P, t + 0.3, { x: 1120, y: 720, n: 30, k: 1.1, seed: 29 }); updraft(P, t * 2, { n: 14, k: 1.4, seed: 17 }); });
  soap(F, t, 650, y - 20, 640 * s + 110, 500 * s + 90);
  return { ...LOOK, vig: 0.34, bloom: 0.4, zoomBlur: 0.02 + 0.1 * Math.exp(-a * 14) + 0.05 * u * u, zoomAt: [0.5, 0.5], sat: 1.12 };
}

// the ship from above and astern, bow up the page: what falls away from us
export function fromAbove(P, { t = 0 } = {}) {
  const deck = [[640, -70, 1], [720, 30], [792, 170], [820, 380], [792, 560], [752, 660, 1], [528, 660, 1], [488, 560], [460, 380], [488, 170], [560, 30]];
  const side = deck.map(([x, y, c]) => [x + (x - 640) * 0.12, y + 92, c]);
  P.fill(side, { ...WOOD, grad: [470, 400, 812, 500], hard: 0.4, inkW: 10, rim: "#8fe8ff", rimW: 22, rimDir: [0.3, 1] });
  for (const x of [530, 594, 660, 724]) P.fill(oval(x + 8, 706, 17, 20, 14), { col: "#ffe08a", col2: "#e8901c", grad: [x, 686, x, 726], hard: 0.5, ink: INK, inkW: 7 });
  P.line(side.slice(2, 10).map(([x, y]) => [x, y - 26]), [20, 20, 20, 20], CORAL.base, { clip: side });
  P.fill(deck, { col: "#f0b466", col2: "#b86c34", grad: [520, 60, 760, 600], hard: 0.45, ink: INK, inkW: 10, tex: 0.3 });
  for (let i = -5; i <= 5; i++) P.line([[640 + i * 16, -6], [640 + i * 32, 200], [640 + i * 30, 640]], [2, 4, 4], "#6a3416", { clip: deck });
  P.line([...deck, deck[0]].map(([x, y]) => [640 + (x - 640) * 0.93, 320 + (y - 320) * 0.95]), [13, 13, 13, 13], "#62c257");
  P.line([...deck, deck[0]], [13, 13, 13, 13], "#fff2d8"); P.line([...deck, deck[0]], [3, 3, 3, 3], INK);
  const cabin = [[556, 470, 1], [724, 470, 1], [736, 590, 1], [544, 590, 1]];
  P.fill(cabin.map(([x, y]) => [x, y + 34, 1]), { col: "#c9d0e8", ink: INK, inkW: 7 });
  P.fill(cabin, { col: CORAL.lit, col2: CORAL.base, grad: [560, 470, 720, 590], hard: 0.6, ink: INK, inkW: 8 });
  P.fill(oval(640, 134, 52, 46, 22), { col: "#d8382c", ink: INK, inkW: 8 }); P.fill(oval(640, 108, 68, 58, 26), { col: "#ffe08a", col2: "#eeb548", grad: [610, 70, 680, 150], hard: 0.55, ink: INK, inkW: 7 });
  P.fill(oval(640, 102, 36, 31, 18), { col: "#ffe9a8", ink: "#a86c1e", inkW: 4 }); P.line([...oval(640, 102, 42, 36, 24), [682, 102]], [11, 11], "#d8382c", { wob: 0 });
  const b = 12 * Math.sin(t * 9);
  const sail = [[300, 236, 1], [640, 168 - b], [980, 236, 1], [1000, 312], [958, 392, 1], [640, 318 - b], [322, 392, 1], [280, 312]];
  P.fill(sail.map(([x, y, c]) => [x, y + 44, c]), { col: "#0a0c28", a1: 0.35, soft: 12 });
  P.fill(sail, { col: SAILW.lit, col2: SAILW.base, grad: [500, 220, 780, 360], hard: 0.55, ink: INK, inkW: 9, shade: "#8fa0d0", shadeW: 30 });
  for (const x of [460, 820]) P.line([[640 + (x - 640) * 0.8, 200], [x, 280], [640 + (x - 640) * 0.9, 352]], [2, 8, 2], "#8d9ac6", { clip: sail });
  P.line([[288, 236], [640, 160 - b], [992, 236]], [26, 34, 26], INK); P.line([[296, 236], [640, 160 - b], [984, 236]], [14, 20, 14], "#a4622e");
  P.fill(oval(640, 250 - b * 0.6, 82, 70, 24), { col: SUN.lit, col2: SUN.base, grad: [600, 200, 690, 310], hard: 0.55, ink: INK, inkW: 6 });
  rose(P, 640, 250 - b * 0.6, 60, { col: CORAL.lit, back: NAVY.base, eye: SUN.lit });
  at(P, { x: 640, y: -96, s: 0.5 }, () => figurehead(P, { t }), 640, 360);
}

function away(F, t, a) {
  const u = ramp(0.27, 0.65, a), d = twos(t), vp = [730, 430];
  const k = 1 - (1 - u) ** 1.6, x = mix(610, vp[0], k), y = mix(330, vp[1], k), s = 1.05 * (0.17 / 1.05) ** (u ** 1.3), ang = -0.4 + 1.25 * u;
  const cam = { x: 640, y: 360, zoom: 1.04 + 0.1 * u, roll: -0.08 - 0.42 * u };
  falls(F, t, vp, cam);
  F.sky("V7_DARK", { t, b: [vp[0], vp[1], 130 + 120 * u, 0], blend: "over", ...cam });
  F.cels((P) => {
    for (let i = 0; i < 16; i++) { const g = (i / 16) * 6.2832 + 0.3, r0 = 170 * s, r1 = r0 + (260 + 300 * hash(i + 3)) * (0.3 + s); P.line([[x + Math.cos(g) * r0, y + Math.sin(g) * r0 * 1.3], [mix(x, vp[0], -1.2) + Math.cos(g) * r1, mix(y, vp[1], -1.2) + Math.sin(g) * r1]], [3 * s, 26 * s, 0], i % 3 ? "#bfeaff" : "#ffffff", { a1: 0.8, wob: 0 }); }
    const lost = smooth(0.35, 1, u), tone = (c) => c && rgb(c).map((v, i) => mix(v, [0.02, 0.08, 0.28][i], 0.6 * lost));
    const D = Object.create(P);
    D.fill = (q, f = {}) => P.fill(q, { ...f, col: tone(f.col), col2: tone(f.col2), rim: tone(f.rim), shade: tone(f.shade) }); D.line = (q, w, c, f) => P.line(q, w, tone(c), f);
    at(D, { x, y, s, ang }, () => fromAbove(D, { t: d }), 640, 320);
    const R = 470 * s, arc = (a0, a1, r, w, col) => P.line(Array.from({ length: 12 }, (_, i) => { const g = mix(a0, a1, i / 11); return [x + Math.cos(g) * r, y + Math.sin(g) * r]; }), [0, w, 0], col, { wob: 0 });
    arc(2.6, 4.9, R, 20 * s, "#d8faff"); arc(2.9, 4.4, R * 0.95, 9 * s, "#ff9ae0"); arc(-0.5, 1.5, R, 14 * s, "#9fffd0"); arc(-0.2, 1.1, R * 0.95, 7 * s, "#b8a0ff");
  }, cam);
  F.cels((P) => {
    for (const [ex, ey, w] of [[110, -40, 26], [430, -60, 14], [1210, 120, 20]]) {
      const q = Array.from({ length: 9 }, (_, j) => { const v = j / 8; return [mix(x, ex, v) + 46 * Math.sin(v * 8 - t * 22 + ex) * v, mix(y - 40 * s, ey, v ** 0.8)]; });
      P.line(q, [3 * s, w * 0.6, w * 1.2], INK); P.line(q, [1, w * 0.34, w * 0.72], "#e8cb8c");
    }
    for (let i = 0; i < 40; i++) {
      const h = (i * 0.618) % 1, v = (i * 0.382 + a * (2.6 + 2 * h)) % 1, th = i * 2.4, r0 = 90 + 800 * v * v, r1 = r0 + 40 + 260 * v;
      P.line([[vp[0] + Math.cos(th) * r0, vp[1] + Math.sin(th) * r0], [vp[0] + Math.cos(th) * r1, vp[1] + Math.sin(th) * r1]], [0, 2 + 10 * v], "#eaf8ff", { a1: 0.75, wob: 0 });
    }
  }, cam);
  F.cels((P) => { updraft(P, t * 1.3, { n: 14, k: 1.4, seed: 7 }); });
  return { ...LOOK, vig: 0.44, bloom: 0.42, zoomBlur: 0.03 + 0.12 * Math.exp(-(a - 0.27) * 12), zoomAt: [vp[0] / 1280, 1 - vp[1] / 720], sat: 1.1 };
}
// the well the ship drops into. uB: centre, radius
const DARK = glsl`
void main() {
  vec2 d = sheet() - uB.xy; float r = length(d), a = atan(d.y, d.x), k = 1. - smoothstep(uB.z * .3, uB.z * 2.6, r);
  float side = smoothstep(.1, .9, dot(d / max(r, 1.), vec2(.8, .6))) * smoothstep(150., 420., r) * .9;
  vec3 deep = mix(vec3(.02, .12, .42), vec3(.08, .36, .82), smoothstep(.5, .56, noise(vec2(a * 30., r * .006 - uT * 8.))));
  float al = k * .92 + side * (1. - k * .92);
  o = vec4(vec3(.008, .006, .06) * k * .92 + deep * side * (1. - k * .92), al);
}`;

export function shot7(F, t) {
  if (!F.air.V7_AHEAD) { F.shader("V7_AHEAD", AHEAD); F.shader("V7_RUSH", RUSH); F.shader("V7_DARK", DARK); }
  if (t < TIP) return aboard(F, t);
  const a = t - TIP;
  return a < 0.27 ? coming(F, t, a) : away(F, t, a);
}
