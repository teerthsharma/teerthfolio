// Shot 2, one huge place. The long gallery in perspective, lightning behind its tall windows; nine island pups down the carpet turn up their
// cards one by one; his head dark in the foreground. Also exports the gallery and the pups (witness), which shot 4 plays with.
import { burst, outBack, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { bowtie } from "./bowtie-seal.js";
import { drapes, dust, FILM, flood, glow, lamp, lightning, PAPER, pic, place, ROW } from "./bowtie-seal-kit.js";
import { oval } from "./hero-kit.js";

// uA: camera x, height, z, the carpet's angle. uB: horizon, lightning, focal length. A pup stands 1 high; the window wall is 4.6 behind the line.
const GALLERY = glsl`
float arch(vec2 q, float w, float h) { float y = q.y - h; return y > 0. ? length(vec2(q.x, y)) - w : max(abs(q.x) - w, .5 - q.y); }
float jag(vec2 q) { float d = abs(q.x - .7 * (fbm(vec2(q.y * 1.3, 3.)) - .5) - .16 * (noise(vec2(q.y * 8., 1.)) - .5)); return exp(-d * 60.) + .25 * exp(-d * 7.); }
vec3 night(vec2 q, vec2 w, float flash, float strike) {
  vec3 c = mix(vec3(.12, .20, .50), vec3(.36, .58, 1.0), smoothstep(.3, .85, fbm(q * vec2(.7, 1.1) + vec2(uT * .12, 0.))));
  c += flash * vec3(.34, .44, .7);
  c = mix(c, c * .35, strike * flash) + strike * flash * (jag(w) + .6 * jag(vec2(w.x - (w.y - 2.6) * .5, w.y * 2.3)) * step(w.y, 2.6)) * vec3(2.2, 2.5, 3.0);
  return c + .25 * smoothstep(.72, .97, noise(vec2((q.x + q.y * .22) * 22., q.y * 2.2 + uT * 14.)));
}
vec3 bay(float s, float y, float flash, vec3 c) {
  float n = floor((s + .5) / 3.), x = s + .5 - 3. * n - 1.5;
  float d = arch(vec2(x, y), .66, 3.0);
  c = mix(c, vec3(.30, .17, .07), smoothstep(.1, .07, d));
  if (d < 0.) {
    float bar = min(min(abs(x), abs(abs(x) - .33)), abs(mod(y - .5, .68) - .34));
    c = mix(vec3(.015, .012, .04), night(vec2(x + n * 2.3, y), vec2(x, y), flash, n == (uT < 1. ? 1. : 0.) ? 1. : 0.), smoothstep(.018, .03, bar) * smoothstep(0., -.02, d));
  }
  c += vec3(.07, .13, .32) * exp(-max(d, 0.) * 2.6) * (.7 + 2.2 * flash) * step(0., d);
  float ax = abs(x), tie = .2 * exp(-pow((y - 1.3) * 1.9, 2.)), fold = sin((ax + tie * .6) * 34. + y * .7);
  if (y < 4.1 && ax > .62 - .14 * smoothstep(1.3, 3.8, y) + tie && ax < 1.12 - tie * .4) c = vec3(.17, .018, .05) * (.62 + .38 * fold) * (1. + 1.4 * flash) + vec3(.03, .05, .14) * smoothstep(.8, .62, ax);
  c = mix(c, vec3(.9, .6, .15), smoothstep(.04, .02, abs(y - 1.3 - .06 * x * x)) * step(.66, ax) * step(ax, .96));
  float px = abs(ax - 1.5);
  if (px < .26) c = mix(vec3(.030, .034, .10), vec3(.13, .15, .34), smoothstep(.26, -.2, px * sign(ax - 1.5) + (ax - 1.5))) * (1. + .8 * flash) + vec3(.2, .11, .02) * smoothstep(.02, .0, abs(px - .19));
  return c;
}
void main() {
  vec2 p = sheet(); float flash = uB.y, ca = cos(uA.w), sa = sin(uA.w);
  vec3 rd = vec3((p.x - 640.) / uB.z, (uB.x - p.y) / uB.z, 1.);
  vec2 o2 = uA.xz - vec2(-2.17, 4.2), ou = vec2(dot(o2, vec2(ca, sa)), dot(o2, vec2(-sa, ca))), du = vec2(dot(rd.xz, vec2(ca, sa)), dot(rd.xz, vec2(-sa, ca)));
  float tf = rd.y < 0. ? -uA.y / rd.y : 1e9, tw = (4.6 - ou.y) / max(du.y, .02), te = (11.5 - ou.x) / max(du.x, .02), t = min(tf, min(tw, te));
  vec2 g = ou + du * t; float y = uA.y + rd.y * t; vec3 c;
  if (t == tf) {
    float u = g.x, v = g.y, plank = floor(v * 3.2), tone = hash(vec2(plank, floor(u * .7 + plank * .37)));
    c = vec3(.040, .022, .050) * (.7 + .6 * tone) * (.85 + .3 * noise(vec2(u * 3., v * 40.)));
    float tr = (4.6 - ou.y) / max(du.y, .02), yr = -(uA.y + rd.y * tr); vec2 gr = ou + du * tr;
    c += .45 * bay(gr.x + .05 * (noise(p * .08) - .5), yr, flash, vec3(.02, .025, .09)) * exp(-(4.6 - v) * .22);
    float a = abs(v);
    if (a < .95) {
      vec2 k = vec2(u * 1.6, v * 2.4); float dia = abs(fract(k.x) - .5) + abs(fract(k.y) - .5);
      c = vec3(.19, .020, .065) * (.85 + .3 * fbm(vec2(u, v) * 9.)) + vec3(.05, .006, .02) * smoothstep(.34, .3, dia);
      c = mix(c, vec3(.62, .38, .07), smoothstep(.022, .012, abs(a - .82)) + .7 * smoothstep(.014, .006, abs(a - .72)));
    }
    float h = (4.6 - v) * .55, s = u + (4.6 - v) * .42, wx = s + .5 - 3. * floor((s + .5) / 3.) - 1.5;
    float lit = smoothstep(.05, -.05, arch(vec2(wx, h), .66, 3.0)) * smoothstep(.02, .05, min(abs(wx), abs(mod(h - .5, .68) - .34)));
    c += lit * vec3(.16, .26, .55) * (.22 + 1.5 * flash) * (.5 + c * 4.);
  } else if (t == tw) {
    float s = g.x; vec2 k = vec2(s, y) * 2.2;
    c = vec3(.026, .034, .11) * (1. + .5 * smoothstep(.13, .1, abs(abs(fract(k.x) - .5) + abs(fract(k.y * .7) - .5) - .3))) * (1. + 1.6 * flash);
    if (y < .5) c = vec3(.045, .022, .040) * (1. - .4 * step(.42, abs(fract(s * 1.6) - .5))) * (1. + flash) + vec3(.22, .13, .02) * smoothstep(.025, .01, abs(y - .47));
    c = bay(s, y, flash, c);
  } else {
    float v = g.y - 1.2;
    c = vec3(.022, .028, .095) * (1. + 1.5 * flash) * (1. - .3 * smoothstep(.42, .5, abs(fract(v * .8) - .5)));
    float d = arch(vec2(v, y), 1.35, 3.1);
    c = mix(c, vec3(.34, .2, .08), smoothstep(.16, .12, d));
    if (d < 0.) c = mix(vec3(.015, .012, .04), night(vec2(v + 7., y), vec2(v, y), flash, 1.), smoothstep(.03, .05, min(abs(abs(v) - .45), abs(mod(y - .5, .8) - .4))) * smoothstep(0., -.03, d));
    c += vec3(.08, .14, .34) * exp(-max(d, 0.) * 1.8) * (.6 + 2. * flash) * step(0., d);
  }
  if (t == tw) { float x = mod(g.x + .5, 3.); vec2 q = vec2(min(x, 3. - x), y - 1.9); c += vec3(1.3, .72, .2) * exp(-dot(q, q) * 260.) + vec3(.34, .15, .03) * exp(-length(q) * 3.2); }
  c = mix(c, vec3(.045, .07, .2) * (1. + 2. * flash), smoothstep(6., 17., t) * .7);
  c += vec3(.13, .055, .01) * exp(-length((p - vec2(120., 330.)) * vec2(1., .8)) / 170.);
  vec2 m = p * .006 + vec2(uT * .04, -uT * .03); c += vec3(.05, .07, .15) * smoothstep(.45, .85, fbm(m + fbm(m * 1.7)));
  o = vec4(c, 1);
}`;

const F0 = 900, HOR = 130, ANG = 0.46, CA = Math.cos(ANG), SA = Math.sin(ANG);
export function gallery(F, t, { cam = [0, 2.33, 0], ang = ANG, horizon = HOR, bolt = 0, focal = F0, view = {} } = {}) {
  if (!F.air.UC2_HALL) F.shader("UC2_HALL", GALLERY);
  F.sky("UC2_HALL", { t, a: cam, aa: ang, b: [horizon, bolt, focal, 0], ...view });
}

// ---- the witnesses: island pups, each with one thing of its own, about 250 tall, the foot at (0, 0) ------------------------------------------------
const LINE = "#2a1228", CREAM = "#fff4e4";
const FUR = [["#f6f2f4", "#aca4ca"], ["#d5d2e2", "#7f79a4"], ["#f8ede0", "#bda8b6"]];
const BODY = [[0, -238], [52, -227], [86, -192], [95, -148], [85, -110], [92, -84], [106, -48], [96, -14], [58, 0], [0, 2], [-58, 0], [-96, -14], [-106, -48], [-92, -84], [-85, -110], [-95, -148], [-86, -192], [-52, -227]];
export const starPts = (x, y, r, a0 = -1.5708) => Array.from({ length: 10 }, (_, i) => { const a = a0 + i * 0.6283, q = i % 2 ? r * 0.46 : r; return [x + q * Math.cos(a), y + q * Math.sin(a), 1]; });

// o: i, t, card (a picture name), flip 0..1, high (the card held over its head), look -1..1, mood calm|shock|daze|shut|sleep|glad, say 0..1 the open mouth, key and dir: the light
export function witness(P, o = {}) {
  const { i = 0, t = 0, card, flip = 1, look = 0, lookY = 0, mood = "calm", say = 0, key = "#ffbe6a", dir = [-0.85, -0.4], ink = 5.5, fine = false, shadow = true, high = false } = o;
  const [lit, base] = FUR[i % 3], kind = i % 9, T = twos(t), m0 = kind % 2 ? 1 : -1, on = { clip: BODY };
  const sleeping = mood === "sleep", E = (x, y, rx, ry, n = 18) => oval(x, y, rx, ry, n), dot = (x, y, r, col) => P.fill(E(x, y, r, r, 10), { col, wob: 0 });
  if (shadow) P.fill(E(0, -2, 118, 18), { col: "#06021a", a1: 0.55, soft: 9, wob: 0 });
  P.fill([[m0 * 62, -40], [m0 * 118, -44], [m0 * 150, -66, 1], [m0 * 138, -34], [m0 * 156, -14, 1], [m0 * 112, -8], [m0 * 70, -2]], { col: base, ink: LINE, inkW: ink });
  P.fill(BODY, { col: lit, col2: base, grad: [-62, -150, 92, -40], hard: 0.62, tex: 0.12, ink: LINE, inkW: ink, rim: key, rimW: 11, rimDir: dir });
  P.fill(E(look * 8, -52, 68, 66, 24), { ...on, col: CREAM, col2: "#cdb9cc", grad: [-20, -60, 60, -20], hard: 0.55, soft: 5 });
  [[-52, -206, 15, 11], [-74, -184, 7, 6], [56, -200, 9, 8], [88, -60, 14, 18], [-90, -52, 9, 12], [76, -84, 7, 7], [34, -218, 6, 5]].forEach(([x, y, rx, ry], k) => { if ((k + kind) % 7 > 1) P.fill(E(x * m0, y, rx, ry, 12), { ...on, col: "#6d648f", a1: 0.55, soft: 1.5 }); });
  const lx = look * 13, ly = lookY * 6;
  if (kind === 6) { // a plaster
    const c = Math.cos(-0.45), s = Math.sin(-0.45), R = (x, y) => [-34 + x * c - y * s, -206 + x * s + y * c, 1];
    P.fill([R(-24, -9), R(24, -9), R(24, 9), R(-24, 9)], { col: "#f2b98c", ink: LINE, inkW: ink * 0.6 });
    P.fill([R(-8, -9), R(8, -9), R(8, 9), R(-8, 9)], { col: "#fbe0c4", wob: 0 });
  }
  for (const m of [-1, 1]) {
    const x = m * 37 + lx, y = -160 + ly;
    if (mood === "shut" || sleeping || mood === "glad") {
      const up = mood === "glad" ? -1 : 1;
      P.line([[x - 17, y - 1], [x, y + 9 * up], [x + 17, y - 1]], [2.5, ink * 1.3, 2.5], LINE);
    } else if (mood === "shock" || mood === "daze") {
      P.fill(E(x, y, 21, 22, 22), { col: "#fffdf8", col2: "#c9c2e4", grad: [x, y + 4, x, y - 20], hard: 0.4, ink: LINE, inkW: ink * 0.8, wob: 0 });
      if (mood === "daze") { P.fill(E(x, y, 16, 17), { col: "#3a1850", wob: 0 }); P.fill(starPts(x, y + 1, 14, -1.5708 + T * 5 * m), { col: [2.4, 1.6, 0.25], wob: 0 }); }
      else { dot(x + look * 6, y + lookY * 5, 8, "#140a24"); dot(x + look * 6 - 2.5, y + lookY * 5 - 3, 2.8, [1.9, 1.9, 2]); }
    } else {
      const eye = E(x, y, 17, 20, 22), cl = { clip: eye, wob: 0 };
      P.fill(eye, { col: "#1a0c2a", ink: LINE, inkW: ink * 0.5, wob: 0 });
      P.fill(E(x + look * 2, y + 11, 15, 11), { ...cl, col: "#4a4fae", a1: 0.85, soft: 3 });
      P.fill(E(x - 6 + look * 4, y - 7 + lookY * 3, 6.5, 7.5, 12), { col: [1.8, 1.8, 1.95], wob: 0 });
      dot(x + 6 + look * 3, y + 7, 3.2, [1.6, 1.6, 1.9]);
      if (fine) { dot(x + 8, y - 11, 1.8, [1.5, 1.5, 1.8]); P.line([[x - 18, y - 12], [x, y - 22], [x + 18, y - 12]], [1, ink * 0.9, 1], LINE); }
    }
    if (mood === "shock") P.line([[x - m * 18, y - 40], [x, y - 33], [x + m * 14, y - 27]], [2, ink, 3], LINE);
    const bx = m * 65 + look * 9, by = -130 + ly;
    P.fill(E(bx, by, 19, 11), { ...on, col: "#ff6f8e", a1: 0.62, soft: 5 });
    for (const k of [-7, 2, 11]) P.line([[bx + k + 3, by - 5], [bx + k - 3, by + 5]], [0, 2.6, 0], "#d8385e", { a1: 0.75 });
  }
  const nx = look * 17;
  if (say > 0.05) {
    const mouth = E(nx, -104 + 6 * say, 13 + 6 * say, 6 + 13 * say);
    P.fill(mouth, { col: "#4a0a24", ink: LINE, inkW: ink * 0.7 });
    P.fill(E(nx, -92 + 12 * say, 12, 9), { clip: mouth, col: "#ff7d8e", wob: 0 });
  }
  for (const m of [-1, 1]) P.fill(E(nx + m * 17, -125 + ly * 0.5, 21, 16), { col: CREAM, col2: "#d9c2cc", grad: [nx, -130, nx + 14, -108], hard: 0.6, ink: LINE, inkW: ink * 0.55 });
  P.fill([[nx - 11, -141], [nx, -144], [nx + 11, -141], [nx + 5, -132], [nx, -129], [nx - 5, -132]], { col: "#2c1830", wob: 0 });
  dot(nx - 3.5, -139, 2.6, [1.4, 1.3, 1.5]);
  for (const m of [-1, 1]) {
    for (const [a, b] of [[10, -127], [20, -123], [14, -118]]) dot(nx + m * a, b, 1.9, "#6a4668");
    for (let k = 0; k < 2; k++) P.line([[nx + m * 30, -125 + 7 * k], [nx + m * 64, -130 + 13 * k], [nx + m * (98 - 6 * k), -123 + 22 * k]], [ink * 0.45, 1.6, 0], "#fff6ec");
  }
  if (kind === 2) P.fill([[nx - 8, -113, 1], [nx + 8, -113, 1], [nx + 7, -96], [nx - 7, -96]], { col: "#ffffff", col2: "#cfd0ee", grad: [nx - 4, -108, nx + 6, -100], hard: 0.6, ink: LINE, inkW: ink * 0.55, wob: 0 });
  if (kind === 6 && say < 0.05) P.fill([[nx - 10, -111, 1], [nx + 10, -111, 1], [nx + 8, -98], [nx, -93], [nx - 8, -98]], { col: "#ff7488", ink: LINE, inkW: ink * 0.55 });
  if (kind === 3) { pic(P, "fish", nx + 6, -106, 27); P.line([[nx - 12, -112], [nx + 4, -115]], [2, 4, 2], LINE); }
  if (mood === "shock") { const sx = m0 * 74 + lx; P.fill([[sx, -214, 1], [sx + 11, -190], [sx + 7, -178], [sx - 7, -178], [sx - 11, -190]], { col: "#cfeaff", col2: "#5c98e0", grad: [sx - 6, -196, sx + 8, -180], hard: 0.6, ink: LINE, inkW: ink * 0.6 }); }
  if (sleeping) {
    const r = 12 + 11 * (0.5 + 0.5 * Math.sin(t * 4.2));
    P.fill(E(nx + 20 + r, -122 + r * 0.3, r, r), { col: "#bfe4ff", a1: 0.55, ink: "#4a70b8", inkW: ink * 0.5 });
    dot(nx + 20 + r * 0.6, -122 + r * 0.3 - r * 0.45, r * 0.18, [1.8, 1.8, 2]);
  }
  if (card) {
    const k = Math.max(0.07, Math.abs(Math.cos(Math.PI * flip))), face = flip > 0.5, cw = 53 * k, up = (high ? 262 : 0) + 9 * Math.sin(Math.PI * flip);
    if (high) for (const m of [-1, 1]) P.fill([[m * 90, -120], [m * 100, -190], [m * (cw + 22), -282], [m * (cw - 12), -296], [m * (cw - 4), -262], [m * 70, -196], [m * 66, -132]], { col: base, col2: lit, grad: [m * 60, -130, m * 100, -260], hard: 0.6, ink: LINE, inkW: ink });
    const Q = [[-cw, -99 - up, 1], [cw, -99 - up, 1], [cw * 1.07, -14 - up, 1], [-cw * 1.07, -14 - up, 1]];
    P.fill(Q, { col: face ? PAPER : "#8c1436", col2: face ? "#cbbba0" : "#3a0620", grad: [-30, -70 - up, 60, -10 - up], hard: 0.6, ink: LINE, inkW: ink, wob: 0.3 });
    if (face) P.with((x, y) => [x * k, y - up], () => pic(P, card, 0, -56, 34));
    else P.fill(starPts(0, -56 - up, 15), { col: "#d8a038", wob: 0, clip: Q });
    for (const m of [-1, 1]) P.fill(high ? E(m * (cw + 2), -22 - up, 16, 14, 12) : [[m * (cw + 40), -82], [m * (cw + 12), -76], [m * (cw - 8), -56 - up], [m * (cw - 8), -40 - up], [m * (cw + 10), -36], [m * (cw + 42), -44]], { col: base, col2: lit, grad: [m * 40, -40 - up, m * 90, -76 - up], hard: 0.6, ink: LINE, inkW: ink });
  } else for (const m of [-1, 1]) P.fill([[m * 82, -86], [m * 56, -76], [m * 28, -42], [m * 32, -22], [m * 56, -26], [m * 90, -46]], { col: base, col2: lit, grad: [m * 30, -30, m * 90, -70], hard: 0.6, ink: LINE, inkW: ink });
  if (kind === 0) {
    const flap = 7 * Math.sin(T * 7);
    P.fill([[-88, -108], [-44, -97], [0, -93], [44, -97], [88, -108], [92, -88], [46, -76], [0, -72], [-46, -76], [-92, -88]], { col: "#2fd0b8", col2: "#0d6a78", grad: [-30, -100, 60, -74], hard: 0.6, ink: LINE, inkW: ink });
    P.fill([[52, -84], [90, -82], [112, -30 + flap], [96, -34 + flap], [88, -20 + flap], [70, -26 + flap]], { col: "#2fd0b8", col2: "#0d6a78", grad: [60, -80, 110, -30], hard: 0.6, ink: LINE, inkW: ink });
    for (const x of [-50, -4, 44]) P.line([[x, -96], [x + 8, -74]], [6, 6], CREAM, { a1: 0.9 });
  } else if (kind === 1) {
    P.fill([[-74, -205, 1], [-58, -250], [-18, -274], [26, -272], [62, -248], [76, -205, 1], [0, -222]], { col: "#ffc53a", col2: "#c96a10", grad: [-30, -250, 60, -210], hard: 0.6, ink: LINE, inkW: ink });
    P.fill([[-80, -204], [-40, -222], [0, -228], [40, -222], [80, -204], [76, -186], [38, -202], [0, -208], [-38, -202], [-76, -186]], { col: "#ff9a2a", col2: "#a84a08", grad: [-30, -215, 60, -190], hard: 0.6, ink: LINE, inkW: ink });
    for (const x of [-52, -26, 0, 26, 52]) P.line([[x, -222 + x * x * 0.008], [x * 1.04, -206 + x * x * 0.007]], [3, 3], "#8a3a08", { a1: 0.8 });
    P.fill(E(8 + 4 * Math.sin(T * 6), -282, 20, 19, 12), { col: CREAM, col2: "#c8aac0", grad: [0, -290, 20, -274], hard: 0.6, ink: LINE, inkW: ink, wob: 6 });
  } else if (kind === 5) {
    P.fill([[-58, -222, 1], [-66, -262], [-10, -278], [52, -270], [50, -230, 1], [0, -238]], { col: "#ffffff", col2: "#b4b8e4", grad: [-30, -260, 50, -230], hard: 0.6, ink: LINE, inkW: ink });
    P.fill([[-60, -238], [-20, -248], [20, -247], [52, -240], [50, -226], [0, -236], [-58, -222]], { col: "#2a3f9a", ink: LINE, inkW: ink * 0.7 });
    dot(-6, -256, 6, "#ffc22e");
  } else if (kind === 7) {
    P.line([[-92, -178], [-66, -228], [0, -250], [66, -228], [92, -178]], [ink * 2.2, ink * 2.2], "#5a2a88");
    for (const m of [-1, 1]) P.fill(E(m * 96, -166, 25, 31, 14), { col: "#d98cff", col2: "#6a2aa8", grad: [m * 80, -185, m * 110, -145], hard: 0.6, ink: LINE, inkW: ink, wob: 7 });
  } else if (kind === 8) {
    P.fill([[2, -232, 1], [66, -212, 1], [62, -296, 1]], { col: "#ff8a2a", col2: "#c02a50", grad: [20, -240, 70, -270], hard: 0.6, ink: LINE, inkW: ink });
    P.line([[20, -247], [63, -236]], [9, 9], "#ffe25a"); P.line([[42, -271], [62, -265]], [8, 8], "#ffe25a");
    P.fill(E(62, -298, 11, 11, 10), { col: "#ffe9a0", ink: LINE, inkW: ink * 0.8, wob: 4 });
  } else if (kind === 4) P.line([[-6, -236], [-16, -258], [-34, -262]], [9, 6, 0], LINE);
}

const TILT = [-0.06, 0.07, -0.12, 0.03, 0.2, -0.05, 0.11, -0.13, 0.07];
const world = (u, v) => [-2.17 + u * CA - v * SA, 4.2 + u * SA + v * CA];
const rank = (i) => [0.585 * i - 0.012 * i * (8 - i), (i % 2 ? 0.42 : -0.2)];
const project = (cam, X, Y, Z) => { const d = Z - cam[2]; return [640 + (F0 * (X - cam[0])) / d, HOR + (F0 * (cam[1] - Y)) / d, d]; };

const GLINT = ["#3fbf4a", "#ff3f78", "#ff8a5c", "#14b8a0", "#2a80ff", "#f0a000", "#a050f0", "#8c80e0", "#ff6a00"];
// the back of his head: a black shape with a warm edge and a cold one, only the glasses drawn
function sleuth(P, x, y, s, t, { bolt, seen, white }) {
  const one = (col) => { const D = Object.create(P); D.fill = (q, f = {}) => { if (!f.add) P.fill(q, { z: f.z, clip: f.clip, col, ink: col, inkW: f.inkW, wob: f.wob }); }; D.line = (q, w, c, f = {}) => P.line(q, w, col, { z: f.z, clip: f.clip }); return D; };
  const bust = (col, dx, dy) => place(P, x + dx, y + dy, s, () => P.with((px, py) => [px - 640, py - 240], () => bowtie(one(col), { t, pose: "rest", flash: [0, 0], yaw: -0.5 })));
  bust(bolt > 0.3 ? [1.5, 1.8, 2.3] : "#5a86e0", 8, -5);
  bust(bolt > 0.3 ? "#d8ecff" : "#ffb45a", -8, -6);
  bust("#08041c", 0, 0);
  place(P, x, y, s, () => {
    for (const m of [-1, 1]) { P.fill([[m * 14 - 30, 158], [m * 120 - 30, 124, 1], [m * 134 - 30, 170], [m * 120 - 30, 216, 1], [m * 14 - 30, 184]], { col: "#5c0618", col2: "#2a0210", grad: [0, 140, 0, 200], hard: 0.6, ink: "#d8182e", inkW: 3 }); P.line([[m * 26 - 30, 168], [m * 94 - 30, 150]], [5, 0], "#d8182e"); }
    P.fill(oval(-30, 171, 24, 22, 12), { col: "#7a0a20", ink: "#ff5a48", inkW: 3 });
    for (const l of [[[-20, -150], [-90, -130], [-150, -64]], [[0, -146], [-30, -112], [-62, -84]], [[30, -148], [80, -120], [122, -62]], [[34, -140], [20, -100], [30, -70]]]) P.line(l, [0, 5, 0], "#4a3a6a");
    P.line([[40, -134], [-30, -190], [-106, -200]], [0, 7, 0], "#ffb45a", { a1: 0.8 });
    [-118, 30].forEach((cx, k) => {
      const q = oval(cx, -2, 62, 50, 24);
      P.fill(q, { col: "#17285e", a1: 0.85, wob: 0 });
      for (let i = 0; i < seen; i++) if (i % 2 === k) { const n = i >> 1, X = cx - 40 + n * 20, Y = 22 - 30 * Math.sin((n + 0.5) * 0.62); P.fill([[X - 8, Y - 10, 1], [X + 8, Y - 10, 1], [X + 8, Y + 10, 1], [X - 8, Y + 10, 1]], { col: "#fff0cc", clip: q, wob: 0 }); P.fill(oval(X, Y, 4.5, 4.5, 8), { col: GLINT[i], clip: q, wob: 0 }); }
      if (white > 0) P.fill(q, { col: [1.25, 1.3, 1.45], a1: white, wob: 0 });
      P.line([...q, q[0], q[1]], [8, 8], "#ffb45a");
      P.line(q.slice(11, 19), [0, 9, 0], "#ffffff", { a1: 0.95 });
      P.line([[cx - 40, 14], [cx - 26, -24], [cx + 4, -36]], [0, 7, 0], "#bfe4ff", { clip: q, a1: 0.8 });
    });
    P.line([[-56, -12], [-44, -20], [-32, -12]], [6, 6, 6], "#ffb45a");
    if (white > 0) { const X = 88, Y = -44, g = 60 * white; P.fill([[X, Y - g * 1.4, 1], [X + 6, Y - 6], [X + g * 1.4, Y, 1], [X + 6, Y + 6], [X, Y + g * 1.4, 1], [X - 6, Y + 6], [X - g * 1.4, Y, 1], [X - 6, Y - 6]], { col: [2.4, 2.5, 2.8], wob: 0 }); }
  });
}

export function shot2(F, t) {
  const bolt = Math.max(lightning(t, 0.12), lightning(t, 1.45)), walk = smooth(0, 2, t) * 0.8 + 0.1 * t, d = twos(t);
  const cam = [mix(-0.12, 0.04, walk), 2.33 + 0.018 * Math.abs(Math.sin(t * 7.5)), mix(-0.1, 0.2, walk)];
  gallery(F, t, { cam, bolt });
  F.cels((P) => lamp(P, t, 135, 236, 0.7));
  const popAt = (i) => 0.26 + 0.11 * i;
  let seen = 0;
  F.cels((P) => {
    for (let i = ROW.length - 1; i >= 0; i--) {
      const [u, v] = rank(i), [X, Z] = world(u, v), [x, y, dist] = project(cam, X, 0, Z), s = F0 / (dist * 272), k = ramp(popAt(i), popAt(i) + 0.16, t), hop = Math.sin(Math.PI * ramp(popAt(i), popAt(i) + 0.24, t));
      if (k > 0.5) seen++;
      const floor = (du, dv) => { const [a, b] = world(u + du, v + dv), q = project(cam, a, 0, b); return [q[0], q[1]]; };
      P.fill([floor(-0.34, 0), floor(0.3, 0.05), floor(-0.2, -1.0), floor(-0.55, -1.35), floor(-0.85, -1.2), floor(-0.62, -0.8)], { col: "#05011a", a1: 0.28 + 0.5 * bolt, soft: 5, wob: 0 });
      glow(P, x, y - 120 * s, 150 * s, 160 * s, [1.0, 0.6, 0.15], 0.16 * k + 0.6 * hop * (1 - 0.3 * bolt));
      const startled = (t > 0.14 && t < 0.42 && i !== 4) || (t > 1.47 && t < 1.8), sleep = i === 4 && t < 1.47 && !(t > popAt(4) && t < popAt(4) + 0.34);
      const mood = startled ? "shock" : sleep ? "sleep" : t > popAt(i) && t < popAt(i) + 0.4 ? "glad" : "calm";
      const jump = (t > 1.45 && t < 1.75 ? 26 * Math.sin(Math.PI * ramp(1.45, 1.75, t)) * (0.5 + 0.5 * (i % 2)) : 0) + 34 * hop;
      place(P, x, y - jump * s, s * (1 + 0.07 * hop), () => witness(P, { i, t: d, card: ROW[i].pic, high: i % 2 === 1, flip: k, mood, look: 0.55, lookY: mood === "glad" ? 0 : 0.3, key: bolt > 0.3 ? "#eaf6ff" : "#ffbe6a", dir: bolt > 0.3 ? [0.6, -0.8] : [-0.85, -0.4] }), TILT[i] + (sleep ? 0.05 * Math.sin(t * 4.2) : 0));
      burst(P, t - popAt(i) - 0.07, x, y - (i % 2 ? 320 : 70) * s, 9, 165 * s, [1.9, 1.45, 0.45], i);
      if (sleep && t > 0.45) for (let n = 0; n < 2; n++) { const a = (t * 0.9 + n * 0.5) % 1, zx = x + (44 + 44 * a) * s, zy = y - (228 + 76 * a) * s, r = (9 + 10 * a) * s; P.line([[zx - r, zy - r, 1], [zx + r, zy - r, 1], [zx - r, zy + r, 1], [zx + r, zy + r, 1]], [4, 4], "#d8e8ff", { a1: 1 - a }); }
    }
  });
  F.cels((P) => { drapes(P); if (bolt > 0.5) flood(P, "#cfe4ff", 0.05); });
  F.cels((P) => sleuth(P, 1198 - 28 * walk, 458 + 8 * walk, 1.0 + 0.08 * walk, d, { bolt, seen, white: smooth(1.72, 1.8, t) }));
  dust(F, t);
  return { ...FILM, bloom: 0.46, flash: Math.max(0.3 * Math.max(0, 1 - Math.abs(t - 0.12) * 20), 0.24 * Math.max(0, 1 - Math.abs(t - 1.45) * 20)), flashC: [0.8, 0.9, 1], zoomBlur: 0.08 * outBack(1 - ramp(0, 0.2, t)) };
}
