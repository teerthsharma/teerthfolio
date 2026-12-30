// 6: one flipper, huge, thrust straight down past the rail into the dark. Light: from far below, on its underside. It drops, hits, holds.
import { hash, inCubic, outBack, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { flat, oval } from "./hero-kit.js";
import { INK } from "./straw-seal.js";
import { LOOK } from "./voyage-kit.js";

// the deep far under the ship: one bright well of turning water, its light standing up in shafts
const WELL = glsl`
void main() {
  vec2 p = sheet(); vec2 d = (p - uB.xy) * vec2(1., 2.3); float r = length(d), a = atan(d.y, d.x), l = log(r + 20.);
  vec3 c = mix(vec3(.012, .012, .075), vec3(.02, .08, .3), smoothstep(0., 760., p.y));
  float arm = .5 + .5 * sin(a * 3. + l * 6. - uT * 9. + 2.5 * noise(vec2(cos(a), sin(a)) * 2.5 + l * 2.));
  float near = smoothstep(820., 200., r);
  c = mix(c, vec3(.04, .25, .7), smoothstep(.5, .56, arm) * near);
  c = mix(c, vec3(.15, .7, 1.05), smoothstep(.82, .85, arm) * near);
  c += vec3(.25, .9, 1.2) * exp(-r / 190.) * .9;
  vec2 q = p - vec2(uB.x, uB.y + 120.); float b = atan(q.x, -q.y);
  c += vec3(.1, .45, .9) * smoothstep(.52, .8, noise(vec2(b * 13. + uT * .7, uT * .4))) * smoothstep(1000., 200., length(q)) * .55;
  o = vec4(c, 1);
}`;
const SKIN = glsl`
void main() {
  vec2 p = sheet(), d = (p - uB.xy) * vec2(1., 1.12); float r = length(d), R = uB.z, a = atan(d.y, d.x), x = (r - R) / (14. + R * .07);
  float wob = .25 * fbm(vec2(a * 3., r * .006 - uT));
  vec3 film = .62 + .5 * cos(6.2832 * (a * .32 + x * .28 + wob * 2.) + vec3(0., 2.1, 4.2));
  float band = x < 0. ? exp(x * 1.1) : exp(-x * x * 9.), edge = smoothstep(.2, .02, abs(x + .03));
  float al = clamp(band * .55 + edge + step(r, R) * .06, 0., 1.);
  vec3 c = film * al + vec3(.9, 1., 1.1) * edge * .7;
  c += vec3(1.5) * smoothstep(.1, .02, abs(x + .55)) * smoothstep(.5, .8, noise(vec2(a * 4. + uT * 3., 2.)));
  o = vec4(c, al * .92);
}`;
const WOOD = { col: "#35203a", col2: "#70402e", ink: INK, inkW: 7, tex: 0.35 };
const lineY = (x) => 300 - 0.07 * x;

function ship(P, t) {
  const hull = [[-90, 410, 1], [380, 384], [900, 350], [1360, 306, 1], [1360, 470], [1100, 540], [760, 560], [380, 590], [120, 650], [-90, 720, 1]];
  P.fill(hull, { ...WOOD, grad: [500, 330, 560, 640], hard: 0.45, rim: "#5ee0ff", rimW: 22, rimDir: [0.1, 1] });
  for (const k of [52, 108, 168]) P.line([[-90, 414 + k * 1.25], [380, 386 + k], [900, 352 + k * 0.9], [1360, 308 + k * 0.8]], [6, 6, 5, 4], "#1a0e22", { clip: hull });
  P.line([[-90, 440], [380, 412], [900, 376], [1360, 330]], [34, 30, 26, 22], "#b0303a", { clip: hull });
  for (const [x, y, r] of [[170, 512, 34], [388, 494, 31], [1010, 450, 25], [1186, 434, 22]]) {
    P.fill(oval(x, y, r, r * 1.06, 22), { col: "#2a1830", ink: INK, inkW: 8 });
    P.fill(oval(x, y, r * 0.66, r * 0.7, 18), { col: "#f2c868", col2: "#c8661a", grad: [x, y - r, x, y + r], hard: 0.5, ink: INK, inkW: 4 });
    P.fill(oval(x, y, r * 1.9, r * 1.9), { col: [0.34, 0.18, 0.03], add: 1, soft: r, wob: 0 });
  }
  for (const [a, b] of [[[60, -80], [250, lineY(250)]], [[250, -80], [330, lineY(330)]], [[1210, -80], [1040, lineY(1040)]], [[1340, -20], [1130, lineY(1130)]]]) { P.line([a, b], [18, 18], INK); P.line([a, b], [10, 10], "#9a7a66"); P.line([[a[0] + 3, a[1]], [b[0] + 3, b[1]]], [3, 3], "#7fe0ff", { a1: 0.6 }); }
  for (let x = -20; x < 1340; x += 132) {
    const y0 = lineY(x), y1 = y0 + 106, q = [[x - 17, y0, 1], [x + 17, y0, 1], [x + 12, y0 + 24], [x + 27, y0 + 62], [x + 13, y0 + 86], [x + 20, y1, 1], [x - 20, y1, 1], [x - 13, y0 + 86], [x - 27, y0 + 62], [x - 12, y0 + 24]];
    P.fill(q, { ...WOOD, col: "#5a3448", col2: "#b06c44", grad: [x, y0, x, y1], hard: 0.4, inkW: 6, rim: "#62dcff", rimW: 9, rimDir: [-0.4, 0.9] });
  }
  P.line([[-90, lineY(-90) + 116], [640, lineY(640) + 116], [1360, lineY(1360) + 116]], [40, 36, 32], INK);
  P.line([[-90, lineY(-90) + 114], [640, lineY(640) + 114], [1360, lineY(1360) + 114]], [28, 25, 22], "#a06038");
  const top = [[-90, lineY(-90) - 12], [640, lineY(640) - 8], [1360, lineY(1360) - 12]];
  P.line(top, [62, 54, 46], INK);
  P.line(top, [48, 41, 34], "#b8743a");
  P.line(top.map(([x, y]) => [x, y - 11]), [9, 8, 7], "#e8a868");
  P.line(top.map(([x, y]) => [x, y + 18]), [8, 7, 6], "#6fe6ff");
  for (let i = 0; i < 5; i++) { const x = 176 + i * 17, y = lineY(x) - 10; P.line([[x - 6, y - 34], [x + 8, y], [x - 4, y + 32]], [19, 19, 19], INK); P.line([[x - 6, y - 32], [x + 8, y], [x - 4, y + 30]], [11, 12, 11], "#dcbc80"); }
  const sw = 22 * Math.sin(t * 7), tail = [[244, lineY(244) + 16], [262 + sw * 0.4, lineY(262) + 90], [236 + sw, lineY(262) + 176]];
  P.line(tail, [17, 16, 14], INK); P.line(tail, [10, 9, 7], "#dcbc80");
}

const PAW = [[674, 172, 1], [856, 196, 1], [892, 262], [896, 348], [876, 414], [894, 458], [866, 500], [820, 492, 1], [830, 536], [798, 566], [754, 540, 1], [750, 580], [724, 602], [700, 578, 1],
  [696, 640], [678, 700], [640, 722], [606, 704], [592, 652], [598, 560], [588, 488], [548, 468], [528, 430], [546, 392], [590, 340], [640, 244]];
const ARM = [[716, -300, 1], [1080, -300, 1], [934, -20], [876, 120], [864, 196], [674, 174], [668, 100], [680, 0]];
function flipper(P, t, glow) {
  const lit = { light: [-0.35, 0.94], ink: INK };
  P.fill(ARM, { ...lit, col: "#3a3d60", col2: "#8d96b8", grad: [900, -160, 700, 200], hard: 0.5, inkW: 12, tex: 0.25, shade: "#20223e", shadeW: 46, rim: "#6fe0ff", rimW: 24, rimDir: [-0.9, 0.45] });
  P.fill(PAW, { ...lit, col: "#4a4e74", col2: "#c3d0e6", grad: [800, 220, 620, 560], hard: 0.55, inkW: 12, tex: 0.2, shade: "#2b2e52", shadeW: 44, rim: "#8ff0ff", rimW: 30, rimDir: [-0.45, 0.9] });
  const on = { clip: PAW };
  P.fill([[640, 250], [712, 330], [700, 450], [648, 520], [630, 620], [650, 720], [540, 720], [500, 380]], { ...on, col: "#dff4ff", a1: 0.5 });
  for (const [x, y, r] of [[792, 268, 26], [830, 322, 15], [756, 316, 11], [806, 388, 19], [760, 250, 9], [842, 254, 10], [736, 372, 7]]) P.fill(oval(x, y, r, r * 0.76, 11), { ...on, col: "#262946", a1: 0.62 });
  for (const q of [[[824, 494], [760, 470], [700, 420]], [[756, 542], [710, 500], [668, 452]], [[702, 580], [670, 530], [644, 490]]]) { P.line(q, [12, 8, 0], INK, on); P.line(q.map(([x, y]) => [x - 10, y + 4]), [8, 5, 0], "#eafaff", { ...on, a1: 0.8 }); }
  P.line([[590, 342], [610, 410], [588, 486]], [0, 9, 8], INK, on);
  for (let i = 0; i < 70; i++) { const x = 560 + 320 * hash(i + 3), y = 210 + 420 * hash(i + 17), k = 14 + 20 * hash(i + 5), dark = hash(i + 8) > 0.45; P.line([[x, y], [x - k * 0.25, y + k * 0.6], [x - k * 0.7, y + k]], [0, 4.5, 0], dark ? "#3c4068" : "#eef8ff", { ...on, a1: dark ? 0.7 : 0.8 }); }
  P.line([[606, 390], [588, 430], [604, 470], [620, 560], [616, 640], [634, 690]], [0, 15, 10, 15, 11, 0], "#f4ffff", on);
  P.line([[650, 260], [606, 330], [578, 380]], [0, 11, 0], "#f4ffff", on);
  for (const [x, y, dx, dy, k] of [[646, 712, -6, 62, 1.5], [890, 462, 30, 24, 0.9], [820, 560, 22, 30, 0.8], [740, 602, 14, 34, 0.7], [530, 444, -34, 20, 0.8]]) P.fill([[x - 15 * k, y - 16 * k], [x + dx, y + dy, 1], [x + 17 * k, y - 6 * k], [x, y - 24 * k]], { col: "#fff8e8", col2: "#b8a890", grad: [x, y - 20, x + dx, y + dy], hard: 0.5, ink: INK, inkW: 7 });
  // the vest's cuff: a red flare at the wrist, its lining seen from below, gold on the hem
  const w = 7 * Math.sin(t * 30);
  const lining = [[622, 196, 1], [700, 156], [830, 172], [918, 236, 1], [830, 246], [704, 230]];
  P.fill(lining, { col: "#5a0a18", col2: "#2a0410", grad: [700, 160, 800, 250], ink: INK, inkW: 8 });
  P.fill([[690, 180], [846, 198], [842, 228], [700, 214]], { col: "#3a3d60", ink: INK, inkW: 5 });
  const cuff = [[668, 20, 1], [760, 34], [894, 62, 1], [912, 150], [944 + w, 244, 1], [884, 224], [838, 262 - w, 1], [782, 218], [722, 244 + w, 1], [680, 200], [610 - w, 208, 1], [650, 120]];
  P.fill(cuff, { col: "#ff5a3c", col2: "#96101c", grad: [650, 190, 920, 60], hard: 0.6, ink: INK, inkW: 11, light: [-0.35, 0.94], shade: "#66081a", shadeW: 40, rim: "#ffb08a", rimW: 16, rimDir: [-0.7, 0.7], tex: 0.12 });
  for (const q of [[[736, 40], [724, 130], [736, 226]], [[826, 56], [846, 140], [836, 240]]]) P.line(q, [0, 13, 6], "#6a0a16", { clip: cuff });
  P.line([[622, 186], [692, 164], [780, 186], [850, 196], [928, 220]], [8, 13, 13, 13, 8], INK, { clip: cuff });
  P.line([[622, 184], [692, 162], [780, 184], [850, 194], [928, 218]], [4, 7, 7, 7, 4], "#ffd35a", { clip: cuff });
  for (const [x, y] of [[686, 96], [690, 144]]) { P.fill(oval(x, y, 15, 15, 16), { col: "#ffe27a", col2: "#b9670c", grad: [x - 8, y - 10, x + 8, y + 12], hard: 0.6, ink: INK, inkW: 5 }); P.fill(oval(x - 5, y - 5, 4, 4, 8), { col: [1.5, 1.4, 1], wob: 0 }); }
  if (glow > 0) P.fill(oval(636, 700, 120, 100), { col: [0.25 * glow, 0.85 * glow, glow], add: 1, soft: 80, a1: 0.75, wob: 0 });
}
const bead = (P, x, y, r) => {
  P.fill([[x, y - r * 0.9], [x + r, y + r * 0.25], [x + r * 0.5, y + r], [x - r * 0.5, y + r], [x - r, y + r * 0.25], [x, y - r * 0.9]], { col: "#2c78d8", col2: "#c8f4ff", grad: [x, y - r, x, y + r], hard: 0.4, ink: "#0c2458", inkW: r * 0.28, wob: 0 });
  P.fill(oval(x - r * 0.3, y + r * 0.1, r * 0.28, r * 0.34, 8), { col: [1.6, 1.7, 1.8], wob: 0 });
};

const CONTACT = 0.21, TIP = [650, 632];
export function shot6(F, t) {
  if (!F.air.V6_WELL) { F.shader("V6_WELL", WELL); F.shader("V6_SKIN", SKIN); }
  const d = twos(t), a = t - CONTACT, k = smooth(CONTACT, 0.75, t), drop = ramp(0.08, CONTACT, t);
  const cam = { x: 640, y: 372 + 30 * k - 24 * (1 - drop), zoom: 1.02 + 0.09 * k, roll: 0.055 - 0.035 * drop };
  F.sky("V6_WELL", { t, b: [590, 790, 0, 0], ...cam });
  F.cels((P) => {
    P.with((x, y) => [x, 318 + (y - 318) * (1.06 + (0.3 * (640 - x)) / 700) + 0.02 * (x - 640), 1], () => ship(P, d));
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: "#070a2a", a1: 0.34, wob: 0 });
    P.fill(oval(660, 380, 330, 380), { col: "#02030e", a1: 0.42, soft: 190, wob: 0 });
  }, { ...cam, zoom: 1.0 + 0.04 * k });
  // anticipation high, then the slam: stretched on the way down, squashed for two frames where it stops
  const lift = t < 0.08 ? -340 - 60 * ramp(0, 0.08, t) : -400 * (1 - outBack(drop)), stretch = t >= 0.08 && t < CONTACT ? 1.18 : 1 - 0.07 * Math.max(0, 1 - a / 0.08) * (a >= 0 ? 1 : 0);
  const hand = (P, dy, D = P) => P.with((x, y) => [650 + ((x - 650) * 0.86) / Math.sqrt(stretch), 632 + (400 + (y - 400) * 0.86 - 34 - 632) * stretch + lift + dy, 0.9], () => flipper(D, d, a >= 0 ? Math.exp(-a * 3) + 0.25 : 0));
  F.cels((P) => {
    if (t >= 0.08 && t < CONTACT + 0.04) {
      for (const [dy, al] of [[-170, 0.22], [-90, 0.4]]) hand(P, dy, flat(P, "#9fe8ff", { a1: al, inkW: 0 }));
      for (let i = 0; i < 22; i++) { const x = 470 + 560 * hash(i + 2), y = 60 + lift + 700 * hash(i + 9); P.line([[x + 30, y - 300], [x, y + 60]], [0, 6 + 12 * hash(i)], "#eaffff", { a1: 0.85, wob: 0 }); }
    }
    hand(P, 0);
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 30; i++) {
      const h = hash(i + 61), u = a < 0 ? 0 : a * (1.1 + 1.6 * h) + 0.18 * hash(i + 5), x = 330 + 690 * hash(i + 23) + (hash(i + 7) - 0.5) * 120 * u, y = 660 - 560 * hash(i + 31) - 620 * u, r = 4 + 17 * h ** 3;
      if (a < 0 || (x > 610 && x < 850 && y > 40 && y < 560)) continue;
      P.line([[x, y + r + 60 * h], [x, y + r]], [0, r * 0.5], "#cfeeff", { a1: 0.6, wob: 0 }); bead(P, x, y, r);
    }
    for (const [x, y, r] of [[706, 318, 10], [850, 350, 7], [660, 520, 9], [780, 150, 8]]) bead(P, x, y - (a > 0 ? 34 * inCubic(Math.min(1, a * 2)) : 0) + lift, r);
    if (a >= 0 && a < 0.2) {
      const u = a / 0.2, R = 60 + 420 * (1 - (1 - u) ** 3);
      for (let i = 0; i < 16; i++) { const g = ((i + 0.5 * hash(i)) / 16) * 6.2832, r0 = 60 + R * 0.5, r1 = r0 + (130 + 220 * hash(i + 4)) * (1 - u); P.line([[TIP[0] + Math.cos(g) * r0, TIP[1] - 80 + Math.sin(g) * r0 * 0.7], [TIP[0] + Math.cos(g) * r1, TIP[1] - 80 + Math.sin(g) * r1 * 0.7]], [0, 13 * (1 - u), 0], "#f4ffff", { wob: 0 }); }
      P.line([...oval(TIP[0], TIP[1] - 80, R, R * 0.3, 40), [TIP[0] + R, TIP[1] - 80]], [20 * (1 - u), 20 * (1 - u)], [1.0, 1.4, 1.6], { wob: 0 });
    }
  }, cam);
  if (t > 0.3) F.sky("V6_SKIN", { t, b: [TIP[0], TIP[1], 30 + 1100 * ramp(0.3, 0.75, t) ** 1.5, 0], blend: "over", ...cam });
  return { ...LOOK, vig: 0.36, bloom: 0.45, zoomBlur: (a >= 0 ? 0.09 * Math.exp(-a * 16) : 0.05 * drop), zoomAt: [0.5, 0.1] };
}
