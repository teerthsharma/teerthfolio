// Shot 1, 3.2 s. A, HUGE PLACE to pup: the tide leaves, a candle floats past in daylight, night falls behind it. B, FACE: in the night the
// costume arrives on the plain seal (hat, robe, hair, beard, glasses). Light: the day, then the candle. Moves: water, candle, dark, cloth.
import * as K from "./sealburdor-kit.js";
import { hairBack, head, oval, robe, star } from "./sealburdor.js";
import { keep, motes, rays } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";

const [px, py] = K.PUP;
// the tide, over whatever is painted (shot 8 uses it too). uB: the water's edge y, the lowest it has been, how much water, the collar round the pup
const TIDE = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(); float t = uT;
  float edge = uB.x + 24. * sin(p.x * .011 + t * 3.) + 13. * sin(p.x * .031 - t * 5.) + 30. * (fbm(vec2(p.x * .016, t * 1.3)) - .5);
  float d = edge - p.y, deep = smoothstep(0., 300., d);
  vec2 wob = vec2(fbm(p * .018 + vec2(t * 1.2, 0.)), fbm(p * .018 + vec2(7., t * 1.4))) - .5;
  float r = length((p - vec2(650, 606)) * vec2(1., 1.35)), pup = 1. - smoothstep(96., 62., r);
  vec3 c = texture(uTex, vUv).rgb, foam = vec3(.784, 1., .957);
  float wet = smoothstep(-6., 4., -d) * smoothstep(uB.y + 20., uB.y - 50., p.y) * uB.z * mix(1., pup, .8);
  c = mix(c, c * vec3(.80, .70, .58) + vec3(.03, .03, .02), wet * .8);
  float sheen = smoothstep(.6, .86, noise(vec2(p.x * .011 + t * .3, p.y * .13 + wob.x * 4.)));
  c += vec3(.39, .88, .83) * sheen * wet * .11;
  float mark = smoothstep(5., 0., abs(-d - 46. - 16. * noise(vec2(p.x * .03, 3.)))) * smoothstep(.35, .6, noise(p * .06));
  c = mix(c, vec3(1), mark * wet * .9);
  c *= 1. - .3 * smoothstep(-34., -3., d) * step(d, 0.) * uB.z * pup;
  if (d > 0.) {
    vec3 under = texture(uTex, vUv + wob * .024 * (.3 + deep) * pup).rgb;
    vec3 shallow = vec3(.247, .816, .784), dark = vec3(.055, .435, .573);
    vec3 w = mix(under * mix(vec3(1), shallow * 1.3, .85), mix(shallow, dark, deep), .2 + .62 * deep);
    float n1 = noise(p * .028 + vec2(t * .9, t * .4) + wob * 3.), n2 = noise(p * .043 - vec2(t * .7, -t * .5) + wob * 2.);
    w += vec3(.55, .95, 1.) * pow(1. - abs(n1 - n2), 16.) * .3 * (1. - deep * .6);
    vec2 g = floor(p / 11.); float tw = step(.975, hash(g)) * smoothstep(.5, 1., sin(t * 9. + hash(g + 3.) * 20.));
    w += vec3(1.6) * tw * smoothstep(.45, 0., length(fract(p / 11.) - .5));
    float lace = smoothstep(.07, .0, abs(noise(vec2(p.x * .04, -d * .06) + wob * 5.) - .5));
    w = mix(w, foam, lace * smoothstep(110., 10., d) * .85);
    float bub = smoothstep(.62, .8, noise(p * .16 + vec2(0., t * 3.))) * smoothstep(48., 14., d);
    w = mix(w, vec3(1), bub);
    w = mix(w, vec3(1), smoothstep(17. + 12. * noise(vec2(p.x * .07, t * 3.)), 9., d));
    w = mix(w, vec3(.055, .36, .48), smoothstep(3.5, 1., d) * .9);
    c = mix(c, w, uB.z * mix(1., pup, uB.w * .92));
  }
  float ring = smoothstep(6., 1., abs(r - 80. - 9. * sin(t * 7.) - 14. * (noise(p * .05 + t * 2.) - .5))) + .6 * smoothstep(4., 0., abs(r - 108. - 12. * sin(t * 5. + 1.)));
  c = mix(c, vec3(1), clamp(ring, 0., 1.) * uB.w * uB.z * smoothstep(-30., 40., d) * smoothstep(560., 600., p.y));
  o = vec4(c, 1);
}`;
export const tide = (F, t, edge, reach, k, collar, cam) => { if (k <= 0) return; if (!F.air.SB_TIDE) F.shader("SB_TIDE", TIDE); F.sky("SB_TIDE", { t, tex: keep(F), b: [edge, reach, k, collar], ...cam }); };

// night over the daylight picture. uB: the front's x, the candle's foot, how much; uA: the pup on the screen and the camera's zoom
const NIGHT = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(); vec3 c = texture(uTex, vUv).rgb;
  float front = uB.x + 170. * (fbm(p * .005 + vec2(uT * .6, 0.)) - .5) + (p.y - 360.) * .24;
  float n = smoothstep(-80., 110., p.x - front) * uB.w, l = dot(c, vec3(.3, .59, .11));
  vec3 night = c * vec3(.11, .17, .46) + vec3(.008, .012, .055) + l * l * vec3(.02, .045, .12);
  float sky = smoothstep(330., 30., p.y);
  night = mix(night, vec3(.047, .07, .267) * (.55 + .6 * fbm(p * vec2(.004, .012) + vec2(uT * .1, 0.))), sky * .72);
  vec2 st = floor(p / 6.); float star = step(.9945, hash(st)) * smoothstep(350., 90., p.y);
  night += vec3(.9, .95, 1.2) * star * (.6 + .6 * sin(uT * 11. + st.x * 3.));
  float pf = fbm(p * vec2(.0085, .026) + 3.), wet = smoothstep(.56, .575, pf) * smoothstep(380., 470., p.y) * smoothstep(50., 100., length((p - uA.xy - vec2(0, 14. * uA.z)) * vec2(1., 1.4)) / uA.z);
  night = mix(night, vec3(.05, .1, .34) + vec3(.5, .7, 1.) * smoothstep(.75, .9, noise(vec2(p.x * .03 + uT, p.y * .3))) * .5, wet * .55);
  night += vec3(.35, .55, .95) * smoothstep(.011, .0, abs(pf - .565)) * smoothstep(380., 470., p.y) * step(.3, noise(p * .03));
  night += vec3(1.2, 1.3, 1.5) * wet * step(.985, hash(floor(p / 5.))) * (.5 + .5 * sin(uT * 13. + p.x));
  float him = smoothstep(62., 30., length((p - uA.xy) * vec2(1., 1.05)) / uA.z) * smoothstep(.3, .55, l);
  vec3 kissed = mix(vec3(.84, .86, 1.04), vec3(1.14, .94, .72), smoothstep(uA.x + 34. * uA.z, uA.x - 40. * uA.z, p.x));
  night = mix(night, c * kissed + vec3(.03, .02, .04), him);
  vec2 m = p - vec2(1086, 118); float r = length(m), bite = smoothstep(35., 38., length(m - vec2(19, -10)));
  night += vec3(1.3, 1.34, 1.4) * smoothstep(40., 37., r) * bite + vec3(.12, .2, .45) * exp(-r / 80.);
  vec2 e = (p - uB.yz) * vec2(1., 1.7); float pool = exp(-length(e) / 150.);
  night += c * vec3(1.35, .76, .3) * pool * 1.15 + vec3(.1, .05, .01) * pool;
  float streak = exp(-abs(p.x - uB.y + 9. * sin(p.y * .11 + uT * 9.)) / 13.) * smoothstep(0., 30., p.y - uB.z) * smoothstep(230., 40., p.y - uB.z) * step(.45, noise(vec2(p.x * .02, p.y * .18 - uT * 2.)));
  night += vec3(1., .6, .2) * streak * .6;
  c = mix(c + vec3(.09, .045, .0) * pool, night, n);
  float band = exp(-pow((p.x - front + 30.) / 70., 2.)) * uB.w;
  c = mix(c, c * vec3(.55, .45, .88) + vec3(.02, .0, .08), band * .6);
  vec2 g = floor(p / 8.); c += vec3(1.6, 1.3, .7) * step(.985, hash(g + 7.)) * smoothstep(.45, 0., length(fract(p / 8.) - .5)) * exp(-pow((p.x - front) / 55., 2.)) * uB.w;
  o = vec4(c, 1);
}`;

// a tall candle with runs of wax, its foot at (x, y + 70 s); lean: which way the flame trails
export function taper(P, x, y, s, lean, t, { soft = 0, wax = ["#fff6dc", "#eab676"] } = {}) {
  const at = (u, v) => [x + u * s, y + v * s], blur = soft || undefined, ink = soft ? {} : { ink: INK, inkW: Math.max(2, 1.5 * s) };
  P.fill(oval(x, y - 26 * s, 74 * s), { col: [0.55, 0.3, 0.07], add: 1, soft: 74 * s, wob: 0 });
  P.fill([at(-13, 2), at(-6, -2), at(5, 3), at(13, 0), at(12, 66), at(5, 72), at(-7, 71), at(-12, 64)], { col: wax[0], col2: wax[1], grad: [...at(-12, 20), ...at(15, 40)], hard: 0.6, soft: blur, tex: 0.12, ...ink });
  P.fill(oval(...at(0, 0), 13 * s, 4.4 * s), { col: "#ffe3a8", col2: "#fffdf0", grad: [...at(0, -4), ...at(0, 5)], soft: blur, ...ink });
  for (const [u, L, w] of [[-9, 34, 3.8], [1, 17, 3], [9, 47, 3.4]]) { P.line([at(u, 1), at(u + 0.6, L * 0.55), at(u, L)], [w * s, w * 0.8 * s, w * 1.5 * s], "#fffaea", { soft: blur }); P.line([at(u + w * 0.5, 4), at(u + w * 0.6, L)], [0, w * 0.4 * s, 0], "#d9a05c", { soft: blur }); }
  P.line([at(-9, 8), at(-10, 56)], [0, 3.4 * s, 0], "#ffffff", { soft: blur });
  P.line([at(0, 0), at(lean * 3, -9)], [2.6 * s, 1.8 * s], "#2a1410");
  const f = 1 + 0.14 * Math.sin(t * 17), F = (u, v) => [x + (lean * u * u * 26 + v * 11 + 2.5 * Math.sin(t * 23 + u * 5) * u) * s, y - (6 + u * 40 * f) * s];
  P.fill([F(0, 0), F(0.14, -0.85), F(0.42, -0.72), F(0.75, -0.3), [...F(1.18, 0), 1], F(0.7, 0.45), F(0.36, 0.82), F(0.12, 0.78)], { col: [2.5, 1.05, 0.18], soft: blur ?? 1, wob: 0.8 });
  P.fill([F(0.04, 0), F(0.2, -0.42), F(0.48, -0.22), F(0.82, 0.02), F(0.45, 0.34), F(0.18, 0.4)], { col: [3, 2.4, 0.9], soft: blur ?? 1.5, wob: 0 });
  P.fill(oval(...F(0.18, 0), 3.6 * s, 6 * s), { col: [3.2, 3.1, 2.8], soft: 2, wob: 0 });
  P.fill(oval(...F(0, 0), 4 * s, 3 * s), { col: [0.3, 0.6, 2.2], add: 1, soft: 3 * s, wob: 0 });
}

function beach(F, t) {
  const k = smooth(0.05, 1.75, t), cam = { x: mix(640, px, k), y: mix(360, 588, k), zoom: 1 + 0.22 * smooth(0, 1.2, t) + 0.82 * inCubic(ramp(1.0, 1.8, t)) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  const go = smooth(0.18, 1.55, t), edge = mix(668, -70, go);
  tide(F, t, edge, 690, smooth(0.02, 0.28, t), 1, cam);
  F.cels((P) => [[322, 560, 21, 0.3], [968, 604, 25, -0.5], [860, 470, 15, 1], [455, 420, 13, 0.2], [742, 668, 17, 0.8], [540, 310, 9, 1.4]].forEach(([x, y, r, a], i) => {
    const shown = outBack(ramp(y - 6, y - 70, edge)); if (shown <= 0) return;
    P.fill(oval(x + 4, y + r * 0.55, r * 1.15 * shown, r * 0.4 * shown), { col: "#5a3f28", a1: 0.35, soft: 6 });
    star(P, x, y, r * shown, { a: a + 0.2 * Math.sin(t * 3 + i) * (1 - smooth(0.6, 1.4, t)) });
  }), cam);
  const toScreen = (x, y) => [640 + (x - cam.x) * cam.zoom, 360 + (y - cam.y) * cam.zoom], [ex, ey] = toScreen(px, py);
  const KEYS = [[0.22, 1500, 300, 4.4], [0.6, 1030, 372, 3.3], [1.02, 832, 446, 2.25], [1.45, ex - 196, ey - 96, 2.0], [1.62, ex - 150, ey - 110, 2.5]];
  const path = (u) => { const i = Math.max(0, KEYS.findLastIndex(([s]) => u >= s)), a = KEYS[i], b = KEYS[Math.min(KEYS.length - 1, i + 1)], q = b === a ? 0 : ramp(a[0], b[0], u); return [mix(a[1], b[1], q), mix(a[2], b[2], q) + 9 * Math.sin(u * 7), mix(a[3], b[3], q)]; };
  const [cx, cy, s] = path(t), inNight = smooth(0.34, 0.6, t);
  if (!F.air.S1_NIGHT) F.shader("S1_NIGHT", NIGHT);
  const front = mix(cx + 190, -340, smooth(1.22, 1.72, t));
  F.sky("S1_NIGHT", { t, tex: keep(F), a: [ex, ey, cam.zoom], b: [front, cx, cy + 78 * s, inNight] });
  F.cels((P) => {
    [[1180, 250, 0.55], [1000, 190, 0.34], [858, 262, 0.42], [1110, 370, 0.3], [700, 150, 0.3], [540, 232, 0.38], [360, 170, 0.5], [190, 292, 0.34], [96, 130, 0.44], [430, 96, 0.26]].forEach(([x, y, z], i) => {
      const on = outBack(ramp(x - 40, x - 190, front + (y - 360) * 0.24)); if (on <= 0 || inNight < 1) return;
      K.candle(P, x, y - 20 * (t - 0.6), z * on, [cx, cy], t, { i, wax: ["#f4ddae", "#6d4a5a"] });
    });
  });
  if (t > 0.22) F.cels((P) => {
    for (let i = 1; i < 16; i++) { const u = t - i * 0.028; if (u < 0.22) break; const [x, y, z] = path(u), r = (1 - i / 16) * z * 2.6 * (0.5 + hash(i)); const a = x + 14 * z * hash(i + 4) + i * 5, b = y - 30 * z + 30 * (hash(i + 9) - 0.5) * z - i * 3; P.fill([[a - r, b], [a, b - r * 1.8], [a + r, b], [a, b + r * 1.8]], { col: [2.4, 1.5, 0.4], wob: 0 }); }
    taper(P, cx, cy, s, 0.85 - 0.5 * smooth(1.3, 1.6, t), t, { soft: s > 3.6 ? 5 : 0 });
  });
  const fill = inCubic(ramp(1.6, 1.79, t));
  if (fill > 0) F.cels((P) => {
    const x = mix(cx, 640, fill), y = mix(cy - 24 * s, 440, fill), R = mix(18, 900, fill);
    for (const [k, col, soft] of [[1.5, [1.0, 0.36, 0.06], R * 0.5], [1.0, [2.2, 1.0, 0.2], R * 0.16], [0.6, [3, 2.6, 1.5], R * 0.14]]) P.fill([[x + 0.2 * R * k + 0.05 * R * Math.sin(t * 29), y - 2.1 * R * k], [x - 0.32 * R * k, y - 1.15 * R * k], [x - 0.82 * R * k, y - 0.3 * R * k], [x - 0.8 * R * k, y + 0.45 * R * k], [x, y + 0.9 * R * k], [x + 0.8 * R * k, y + 0.45 * R * k], [x + 0.78 * R * k, y - 0.36 * R * k], [x + 0.4 * R * k, y - 1.2 * R * k]], { col, soft, wob: 3 });
  });
  return t < 0.25 ? K.CLEAN : { bloom: 0.45 * k + 0.3 * fill, vig: 0.34 * k, grain: 0.022 * k, fringe: 0.004 * fill, sat: 1.05, knee: 0.97, bars: 0.06 * smooth(0.5, 1.3, t), zoomBlur: 0.07 * fill };
}

// the plum cloth that whips across the lens, star-strewn; k 0..1 across
function sweep(P, k, t) {
  if (k <= 0 || k >= 1) return;
  const x = mix(1800, -760, k), wave = (y, o) => [x + o + 70 * Math.sin(y * 0.011 + t * 13) + (360 - y) * 0.34, y];
  const rows = [-90, 90, 270, 450, 630, 810], q = [...rows.map((y) => wave(y, 0)), ...[...rows].reverse().map((y) => wave(y + 3, 520 + 120 * Math.sin(y * 0.008)))];
  for (const [d, a] of [[190, 0.22], [95, 0.4]]) P.fill(q.map(([u, v]) => [u + d, v]), { col: "#8a2f86", a1: a, soft: 40 });
  P.fill(q, { col: "#8a2f86", col2: "#1d0727", grad: [x, 200, x + 520, 420], hard: 0.55, ink: INK, inkW: 9, jag: 14, tex: 0.3 });
  for (const o of [120, 250, 390]) P.line(rows.map((y) => wave(y, o)), [0, 34, 26, 40, 22, 0], "#35103f");
  P.line(rows.map((y) => wave(y, 26)), 26, "#d8a237"); P.line(rows.map((y) => wave(y, 18)), 7, "#fff0b4");
  [[190, 140, 44], [330, 420, 62], [150, 570, 30], [440, 250, 26], [420, 650, 40], [250, 20, 22]].forEach(([u, y, r], i) => { const [a, b] = wave(y, u); star(P, a, b, r, { a: i + k * 5 }); });
}

function change(F, t) {
  const u = t - 1.8, d = twos(t), inn = (a, b) => outBack(ramp(a, b, u));
  const wear = { hat: inCubic(ramp(0.2, 0.42, u)), hair: u < 0.42 ? 0 : mix(0.55, 1, outBack(ramp(0.42, 0.55, u))), beard: inn(0.66, 0.94), glasses: inCubic(ramp(0.92, 1.02, u)) };
  const coat = inn(0.5, 0.66), since = (a) => (u > a ? u - a : -1), squash = u > 0.42 ? Math.exp(-(u - 0.42) * 12) * Math.cos((u - 0.42) * 30) : 0, clink = since(1.02), nod = clink >= 0 ? Math.exp(-clink * 14) * Math.sin(clink * 34) : 0;
  const KEYS = [[0, 262, 1.58], [0.2, 250, 1.66], [0.4, 232, 1.12], [0.64, 262, 1.1], [0.92, 388, 1.0], [1.04, 250, 1.16], [1.4, 252, 1.22]];
  const i = Math.max(0, KEYS.findLastIndex(([s]) => u >= s)), a = KEYS[i], b = KEYS[Math.min(KEYS.length - 1, i + 1)], q = b === a ? 0 : smooth(a[0], b[0], u);
  const cam = { x: 640, y: mix(a[1], b[1], q), zoom: mix(a[2], b[2], q), roll: -0.035 * (1 - smooth(0.2, 0.5, u)) };
  const back = { x: 640, y: 360 + (cam.y - 300) * 0.3, zoom: 0.92 + 0.14 * cam.zoom, roll: cam.roll };
  K.sea(F, t, { h: 545, moon: [960, 160], ...back });
  F.cels((P) => {
    P.fill(oval(960, 160, 175), { col: [0.07, 0.12, 0.32], add: 1, soft: 130, wob: 0 });
    P.fill([[60, 552, 1], [130, 512], [172, 516], [180, 420], [196, 398], [212, 420], [222, 514], [276, 522], [340, 552, 1]], { col: "#060a1f", ink: "#31498c", inkW: 2.4 });
    for (let j = 0; j < 4; j++) P.fill(oval(196, 434 + 21 * j, 2.6, 5), { col: [1.3, 1.6, 2.4], wob: 0 });
  }, back);
  K.candles(F, t, [640, 300], back, [[260, 250, 0.45], [380, 420, 0.3], [1040, 440, 0.62], [900, 330, 0.3], [1140, 260, 0.4], [150, 120, 0.34]]);
  motes(F, t, K.GOLD, 44);
  if (u >= 0.42) F.cels((P) => { const f = Math.exp(-(u - 0.42) * 5); P.fill(oval(640, 200, 430), { col: [0.55 * f, 0.33 * f, 0.08 * f], add: 1, soft: 380, wob: 0 }); if (u < 0.62) rays(P, 640, 190, 30, 250 + (u - 0.42) * 900, [1.5 * f, 1.0 * f, 0.3 * f], 3, 0.013); }, cam);
  const wind = (P, front) => { for (let j = 0; j < 3; j++) { const q = Array.from({ length: 34 }, (_, m) => { const v = m / 33, ang = v * 6.5 + t * 8 + j * 2.1, rise = ramp(0.16 + j * 0.08, 0.9 + j * 0.08, u); return [640 + (340 - 110 * v + 30 * j) * Math.cos(ang), 900 - 1150 * rise + v * 430 + 46 * Math.sin(ang), Math.sin(ang)]; }); const fade = smooth(0.14, 0.3, u) * (1 - smooth(0.88, 1.1, u)); if (fade <= 0) continue;
    let run = []; const out = (r) => { if (r.length > 3) { P.line(r, [0, 9 * fade, 0], [0.45, 0.26, 0.05], { add: 1, soft: 8, wob: 0 }); P.line(r, [0, 2.4 * fade, 0], [2.4, 1.8, 0.8], { wob: 0 }); } };
    for (const [x, y, z] of q) { if (z > 0 === front) run.push([x, y]); else { out(run); run = []; } } out(run); } };
  F.cels((P) => wind(P, false), cam);
  const lit = 1 + 0.04 * Math.sin(t * 19) * Math.sin(t * 7);
  K.light(F, (P) => P.with((x, y) => [640 + (x - 640) * (1 + 0.08 * squash), 620 + (y - 620) * (1 - 0.11 * squash) + 5 * nod], () => {
    if (wear.hair > 0.01) P.with((x, y) => [x, 150 + (y - 150) * wear.hair], () => hairBack(P, { t: d }));
    P.fill([[640, 300], [520, 330], [450, 440], [400, 600], [390, 860], [890, 860], [880, 600], [830, 440], [760, 330]], { col: "#8d8891", col2: "#5f5a68", grad: [600, 400, 760, 700], hard: 0.5, ink: INK, inkW: 5, tex: 0.3 });
    P.fill([[640, 390], [560, 440], [520, 600], [530, 860], [750, 860], [760, 600], [720, 440]], { col: "#f0e6d8", col2: "#b8a898", grad: [640, 440, 700, 700], hard: 0.5, tex: 0.2 });
    if (coat > 0.01) P.with((x, y) => [x, y + 520 * (1 - coat)], () => robe(P));
    head(P, { t: d, shut: true, wear, tall: 4 / 3 });
  }), cam, { key: [110, 470], edge: 700, deep: 0.92, rim: lit });
  F.cels((P) => wind(P, true), cam);
  F.cels((P) => {
    if (since(0.42) >= 0) { burst(P, since(0.42), 640, 150, 30, 560, "#ffe9a0", 4); for (let j = 0; j < 7; j++) { const g = outCubic(since(0.42) * 2.4), x = 640 + (j - 3) * 62 * (1 + g); if (since(0.42) < 0.4) star(P, x, 150 - 150 * g * (0.4 + hash(j)) + 420 * since(0.42) ** 2, 17 * (1 - ramp(0.2, 0.4, since(0.42))), { a: j + 9 * since(0.42) }); } }
    if (u > 0.26 && u < 0.42) for (const x of [500, 560, 640, 730, 800]) P.line([[x, -90], [x, 40 - 420 * (1 - wear.hat) + 60]], [0, 7, 0], [2.2, 1.9, 1.2], { wob: 0 });
    if (clink >= 0 && clink < 0.38) {
      const k = Math.sin(Math.PI * ramp(0, 0.38, clink));
      for (const [x, y] of [[548, 250], [732, 250]]) { for (const [a, b, L] of [[1, 0, 58], [0, 1, 40]]) P.line([[x - a * L * k, y - b * L * k], [x, y], [x + a * L * k, y + b * L * k]], [0, 4.6 * k, 0], [2.6, 2.5, 2.2], { wob: 0 }); P.fill(oval(x, y, 16 * k), { col: [0.4, 0.55, 1.0], add: 1, soft: 14, wob: 0 }); }
    }
  }, cam);
  F.cels((P) => { sweep(P, ramp(0.38, 0.66, u), t); taper(P, 96, 596 + 40 * smooth(0.3, 1, u), 2.9, -0.3, t, { soft: 7, wax: ["#f4ddae", "#8a5a5a"] }); });
  motes(F, t + 3, K.GOLD, 14);
  return { ...K.LOOK, flash: 0.45 * (1 - smooth(1.8, 1.9, t)), flashC: [1, 0.66, 0.24], vig: 0.46, zoomBlur: (u > 0.42 ? 0.07 * Math.exp(-(u - 0.42) * 14) : 0) + 0.04 * Math.sin(Math.PI * ramp(0.92, 1.06, u)) };
}

export const shot1 = (F, t) => (t < 1.8 ? beach(F, t) : change(F, t));
