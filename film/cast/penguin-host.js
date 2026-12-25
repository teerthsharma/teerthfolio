// The army Gilgamesh looks down on: penguins. penguin(P, o) is one, standing 1000 tall on y 0 and centred on x 0, facing the lens or
// turned; captain(P, o) is their old champion's bust on the sheet; HOST is thousands of them, in ranks that run to the horizon.
import { hash } from "../fx.js";
import { mix } from "../painter.js";

export const INK = "#0b0610";
export const COAT = { base: "#1c1a2c", lit: "#3c3b5c", deep: "#0c0a16" };
export const BELLY = { base: "#e6d3c4", lit: "#fff3e2", dark: "#a07a80" };
export const GOLD = { base: "#e08a1c", lit: "#ffc04a", dark: "#8c4210" };
const STEEL = { lit: "#8d93ac", base: "#565b78", dark: "#262840" };
const HOT = [1.5, 0.55, 0.16];
const oval = (x, y, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// o: x, y (the feet), h height, lean, step (walk phase), arms 0 down .. 1 raised, beak open 0..1, seed, spear, helm, dim 0..1, slide: on his belly
export function penguin(P, { x, y, h, lean = 0, step = 0, arms = 0, beak = 0, seed = 1, spear = true, helm = true, rim = HOT, mir = 1, detail = 1, ink = 1 } = {}) {
  const s = h / 1000, c = Math.cos(lean), n = Math.sin(lean), W = (w) => Math.max(1, w * s * 7 * ink);
  const at = (u, v) => { const a = u * mir * s, b = v * s; return [x + a * c - b * n, y + a * n + b * c]; };
  P.with(at, () => {
    const o = { ink: INK, inkW: W(1), wob: 2 }, waddle = 26 * Math.sin(step);
    // feet
    for (const k of [-1, 1]) { const up = Math.max(0, k * Math.sin(step)) * 60; P.fill([[k * 120 - 90, -30 - up], [k * 120, -74 - up], [k * 120 + 90, -30 - up], [k * 120 + 110, 0 - up, 1], [k * 120 - 110, 0 - up, 1]], { ...o, col: GOLD.base, shade: GOLD.dark, shadeW: 20 * s * 4 }); }
    if (spear) { const g = [mix(300, 360, arms), mix(-420, -640, arms)]; P.line([[g[0] + 40, g[1] + 520], [g[0] - 30, g[1] - 620]], [W(4), W(4)], "#4a2a1e", { wob: 1 }); P.fill([[g[0] - 76, g[1] - 600, 1], [g[0] - 36, g[1] - 650], [g[0] - 48, g[1] - 860, 1], [g[0] + 26, g[1] - 660], [g[0] + 10, g[1] - 600, 1]], { ...o, col: STEEL.lit, shade: STEEL.dark, shadeW: 14 * s * 4, rim, rimW: 5 }); }
    // the coat: shoulders sloping straight out of the neck
    const body = [[waddle, -960], [130 + waddle, -920], [176 + waddle, -800], [210, -680], [300, -500], [318, -300], [262, -110], [120, -40], [-120, -40], [-262, -110], [-318, -300], [-300, -500], [-210, -680], [-176 + waddle, -800], [-130 + waddle, -920]];
    P.fill(body, { ...o, inkW: W(1.5), col: COAT.lit, col2: COAT.base, grad: [-200, -700, 120, -400], hard: 0.9, shade: COAT.deep, shadeW: 60 * s * 3, rim, rimW: 26 * s, rimDir: [0.9, -0.3] });
    const front = [[20 + waddle * 0.6, -700], [140, -640], [220, -470], [230, -280], [180, -120], [60, -70], [-100, -76], [-190, -150], [-226, -300], [-204, -480], [-120, -640]];
    P.fill(front, { clip: body, col: BELLY.base, col2: BELLY.dark, grad: [-60, -500, 220, -260], hard: 0.92, wob: 3 });
    if (detail > 0.6) for (let i = 0; i < 16; i++) { const a = -180 + 360 * hash(i + seed), b = -600 + 480 * hash(i + seed + 9); P.line([[a, b], [a + 6, b + 26], [a + 2, b + 54]], [0, W(0.7), 0], BELLY.dark, { clip: front }); }
    // cuirass straps and the breast disc
    if (detail > 0.3) { P.line([[-250, -640], [0, -420], [260, -200]], [W(6), W(7), W(6)], "#5a2320", { clip: body }); P.fill(oval(-10, -430, 74, 74), { ...o, col: STEEL.lit, col2: STEEL.base, grad: [-50, -480, 30, -400], hard: 0.9, rim, rimW: 20 * s }); }
    // flippers
    for (const k of [-1, 1]) {
      const a = mix(1.36, -0.85, k > 0 ? arms : arms * 0.86), c0 = Math.cos(a), s0 = Math.sin(a), f = (u, v, m) => [k * (196 + u * c0 - v * s0), -640 + u * s0 + v * c0, m];
      P.fill([f(-30, -70), f(120, -86), f(300, -60), f(450, 6, 1), f(330, 56), f(150, 74), f(-30, 66)], { ...o, col: COAT.lit, col2: COAT.deep, grad: [...f(60, -60), ...f(120, 60)], hard: 0.86, rim, rimW: 22 * s, rimDir: [0.9, -0.5] });
      if (detail > 0.6) for (const v of [-30, 4, 34]) P.line([f(150, v), f(280, v * 0.8), f(380, v * 0.4)], [0, W(0.8), 0], "#54537a");
    }
    // the head's gold cheeks, the hard white eye, the beak
    for (const k of [-1, 1]) {
      P.fill([[k * 96 + waddle, -880], [k * 160 + waddle, -800], [k * 130 + waddle, -700], [k * 70 + waddle, -730], [k * 86 + waddle, -800]], { clip: body, col: GOLD.lit, col2: GOLD.base, grad: [0, -880, 0, -720], hard: 0.6 });
      P.fill([[k * 26 + waddle, -826, 1], [k * 96 + waddle, -868, 1], [k * 84 + waddle, -818], [k * 48 + waddle, -806]], { col: "#fff0dc", ink: INK, inkW: W(0.8) });
      P.fill(oval(k * 62 + waddle, -832, 11, 14, 8), { col: [1.4, 0.2, 0.06] });
      P.line([[k * 14 + waddle, -826], [k * 60 + waddle, -866], [k * 116 + waddle, -896]], [W(2), W(5), 0], INK);
    }
    if (beak > 0.05) P.fill([[-46 + waddle, -770], [46 + waddle, -770], [26 + waddle, -720 + 90 * beak], [waddle, -696 + 110 * beak, 1], [-26 + waddle, -720 + 90 * beak]], { ...o, col: "#5a0c16" });
    P.fill([[-52 + waddle, -790], [waddle, -822], [52 + waddle, -790], [30 + waddle, -748], [waddle, -716, 1], [-30 + waddle, -748]], { ...o, col: GOLD.base, col2: GOLD.dark, grad: [-20, -800, 30, -740], hard: 0.9 });
    if (helm) {
      const kind = Math.floor(hash(seed + 4) * 3);
      if (kind === 0) P.fill([[-20 + waddle, -980], [-70 + waddle, -1110], [30 + waddle, -1150], [110 + waddle, -1090, 1], [60 + waddle, -1060], [40 + waddle, -980]], { ...o, col: "#b3202a", shade: "#4c0a14", shadeW: 12 });
      if (kind === 1) for (const k of [-1, 1]) P.fill([[k * 110 + waddle, -930], [k * 220 + waddle, -960], [k * 250 + waddle, -1100, 1], [k * 170 + waddle, -1010], [k * 96 + waddle, -986]], { ...o, col: "#d8c0a0", shade: "#6d4a44", shadeW: 12 });
      P.fill([[-158 + waddle, -856, 1], [-150 + waddle, -950], [-80 + waddle, -1016], [waddle, -1034], [80 + waddle, -1016], [150 + waddle, -950], [158 + waddle, -856, 1], [60 + waddle, -890], [16 + waddle, -790, 1], [-16 + waddle, -790, 1], [-60 + waddle, -890]], { ...o, col: STEEL.lit, col2: STEEL.dark, grad: [-80, -1000, 90, -880], hard: 0.92, rim, rimW: 20 * s });
    }
  });
}

// thousands of them. uA: horizon y, ranks a second toward us, slope, surge. uB: sideways px a second, height of the nearest, of the
// farthest, how far the nearest stand below the horizon. The same march as the old host, but every man is a penguin
export const HOST = `
#define N 30
float el(vec2 q, vec2 c, vec2 r) { vec2 e = (q - c) / r; return (length(e) - 1.) * min(r.x, r.y); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 e = b - a, w = p - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0., 1.)); }
float bird(vec2 q, vec2 h) {
  float d = min(el(q, vec2(0., .42), vec2(.3, .46)), el(q, vec2(0., .84), vec2(.165, .2)));
  d = min(d, seg(vec2(abs(q.x), q.y), vec2(.24, .66), vec2(.37, .3)) - .05);
  if (h.x < .3) d = min(d, seg(q, vec2(0., 1.), vec2(-.08, 1.22)) - .035);
  else if (h.x < .45) d = min(d, seg(vec2(abs(q.x), q.y), vec2(.12, .96), vec2(.25, 1.14)) - .028);
  return d;
}
float arm(vec2 q, vec2 h, float px, out float tip) {
  tip = 1e3; if (h.y > .55) return 1e3;
  float side = h.x > .5 ? 1. : -1.;
  vec2 a = vec2(.37 * side, .1), b = vec2(.37 * side + (fract(h.x * 17.) - .5) * .5, 1.5 + fract(h.y * 9.) * .7), u = normalize(b - a), w = q - b;
  tip = (abs(dot(w, vec2(u.y, -u.x))) * 2.8 + abs(dot(w, u)) - .15) * .34;
  return min(seg(q, a, b) - max(.02, .6 * px), tip);
}
void main() {
  vec2 p = sheet();
  float H = uA.x, sy = p.y - uA.z * (p.x - 640.), far = abs(uB.z), deep = uB.w;
  if (sy < H - 60.) discard;
  vec4 acc = vec4(0);
  float f = fract(uT * uA.y), base = floor(uT * uA.y);
  for (int j = 0; j < N; j++) {
    float i = float(N - 1 - j), u = (i + f) / float(N), id = i - base;
    float yb = H + deep * u * u * (.3 + .7 * u), m = mix(far, uB.y, u * u), w = .82 * m, px = 1. / m;
    if (j % 3 == 1 && acc.a < .97) {
      float n = fbm(vec2((p.x + uT * (26. + 80. * uA.y)) / (90. + m * 3.) + id * 3.7, sy / (26. + m * .8)));
      float a = smoothstep(.46, .82, n) * exp(-abs(sy - yb + .35 * m) / (m * .55 + 5.)) * uK * (.85 - .35 * u);
      acc += (1. - acc.a) * a * vec4(mix(vec3(.36, .055, .035), vec3(.9, .32, .1), smoothstep(.6, .85, n)), 1.);
    }
    if (sy < yb - 2.6 * m || acc.a > .985) continue;
    float drift = uT * uB.x * (.25 + .75 * u) + id * 17.3, cell = floor((p.x + drift) / w);
    for (int c = -1; c < 2; c++) {
      float k = cell + float(c); vec2 h = hash2(vec2(k, id * 13.7 + 5.));
      float cx = (k + .5 + (h.x - .5) * .4) * w - drift, ph = uT * 8. * max(uA.w, .3) + h.x * 6.283;
      float cy = yb + (h.y - .5) * .24 * m - abs(sin(ph)) * .08 * m * uA.w, s = m * (.86 + .28 * h.y);
      vec2 q = vec2(p.x - cx, cy - sy) / s; q.x -= q.y * .13 * sin(ph) * uA.w;                         // the waddle
      float tip, d = bird(q, h), g = arm(q, h, 1. / s, tip), a = clamp(.5 - min(d, g) * s, 0., 1.);
      if (a <= 0.) continue;
      float light = .55 + .9 * smoothstep(.36, .64, fbm(vec2((cx + uT * 46.) * .0042, yb * .021)));
      vec3 coat = mix(vec3(.24, .05, .07), vec3(.045, .03, .075), smoothstep(0., .5, u)), white = mix(vec3(.7, .26, .16), vec3(.8, .52, .42), smoothstep(0., .6, u));
      vec3 col = coat * light;
      if (d < g) {
        float belly = el(q, vec2(-.02, .42), vec2(.2, .34)); col = mix(col, white * light * (q.x > .07 ? .55 : 1.), smoothstep(.02, -.02, belly));
        col = mix(col, vec3(1., .42, .06) * light, smoothstep(.012, -.012, el(q, vec2(0., .8), vec2(.062, .045))));       // the beak
        col = mix(col, vec3(.95, .55, .1) * light, smoothstep(.01, -.01, el(vec2(abs(q.x), q.y), vec2(.115, .76), vec2(.028, .06))));
        vec2 e = vec2(abs(q.x) - .06, q.y - .885); col = mix(col, vec3(2.2, .7, .2), smoothstep(.026, .01, length(e)) * smoothstep(.1, .3, u));
        col += vec3(1.1, .34, .08) * step(-.035, d) * step(.05, q.x + q.y * .2) * smoothstep(.02, .3, u);               // the fire behind them on one edge
      } else col = mix(vec3(.16, .05, .05), vec3(1.7, .9, .4), step(tip, .0) * step(.6, fract(h.y * 31. + uT * .7)));
      acc += (1. - acc.a) * a * vec4(col, 1.);
    }
  }
  if (sy > H && uB.z > 0.) {
    float d = (sy - H) / deep; vec3 land = mix(vec3(.3, .05, .05), vec3(.05, .02, .035), smoothstep(0., .55, d));
    land *= .6 + .8 * fbm(vec2((p.x - 640.) / (sy - H + 30.) * 5., 90. / (sy - H + 12.) - uT * uA.y));
    acc += (1. - acc.a) * vec4(land, 1.);
  }
  if (uB.z > 0.) acc += (1. - acc.a) * exp(-abs(sy - H + 3.) / 7.) * .5 * vec4(.95, .3, .08, 1.);
  o = acc;
}`;
export const host = (F, t, { horizon = 360, approach = 0, slope = 0, surge = 0.35, drift = 9, near = 62, far = 3.2, deep = 420, dust = 0.8, cam = {} } = {}) =>
  F.sky("PENGUIN_HOST", { t, a: [horizon, approach, slope], aa: surge, b: [drift, near, far, deep], k: dust, blend: "over", ...cam });
export const load = (F) => F.shader("PENGUIN_HOST", HOST);
