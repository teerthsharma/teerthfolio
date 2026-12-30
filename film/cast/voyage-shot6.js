// 6: the lens at the water, looking up: one flipper comes straight at us, foreshortened; over it, out of the light, the brim and his eyes.
import { hash, inCubic, outBack, ramp, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";
import { glsl } from "../gl.js";
import { flat, oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import { INK } from "./straw-seal.js";
import { at, LOOK } from "./voyage-kit.js";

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
// his face over it, out of the light: the same head toned to the night, the underside of the brim across the top
function face(P, t) {
  const tone = (c) => c && rgb(c).map((v, i) => v * [0.46, 0.55, 0.86][i] + [0, 0.01, 0.05][i]);
  const D = Object.create(P);
  D.fill = (q, f = {}) => P.fill(q, { ...f, col: tone(f.col), col2: tone(f.col2), shade: tone(f.shade), rim: tone(f.rim) });
  D.line = (q, w, c, f = {}) => P.line(q, w, tone(c), f);
  at(D, { x: 530, y: 232, s: 1.42 }, () => H.head(D, { t, lid: 0.3, shade: 0.5, sure: 1, wear: false, look: [2, 9], rim: "#5ee0ff" }), 640, 208);
  const brim = [[20, -80, 1], [1050, -80, 1], [1012, 70], [930, 152, 1], [760, 160], [530, 172], [300, 160], [130, 148, 1], [56, 66]];
  P.fill(brim, { col: "#4a3414", col2: "#b98a34", grad: [530, 30, 530, 176], hard: 0.3, ink: INK, inkW: 9, tex: 0.3, rim: "#7fe8ff", rimW: 12, rimDir: [0, 1] });
  for (const k of [0.9, 0.74, 0.56]) P.line(Array.from({ length: 15 }, (_, i) => { const g = Math.PI * (i / 14); return [530 - 500 * k * Math.cos(g), -90 + 254 * k * Math.sin(g)]; }), [3, 5, 5, 5, 3], "#2c1c0a", { clip: brim });
  for (let i = 0; i < 23; i++) { const g = Math.PI * ((i + 0.5) / 23); P.line([[530 - 220 * Math.cos(g), -90 + 110 * Math.sin(g)], [530 - 500 * Math.cos(g), -90 + 262 * Math.sin(g)]], [2, 3], "#2c1c0a", { clip: brim, a1: 0.7 }); }
  P.line([[300, -10], [530, 14], [760, -10]], [20, 34, 20], "#7c1420", { clip: brim });
}
const SKINT = { col: "#4c5078", col2: "#bfe4f4", ink: INK, inkW: 11, tex: 0.22, shade: "#2b2e52", shadeW: 40, rim: "#8ff6ff", rimW: 30, rimDir: [-0.2, 0.98], light: [-0.25, 0.97] };
const claw = (P, x, y, w, h) => {
  P.fill([[x - w, y - h * 0.5], [x, y - h * 0.8], [x + w, y - h * 0.5], [x + w * 0.62, y + h * 0.35], [x, y + h, 1], [x - w * 0.62, y + h * 0.35]], { col: "#b8a890", col2: "#fffcf0", grad: [x, y - h, x, y + h], hard: 0.5, ink: INK, inkW: 7 });
  P.line([[x - w * 0.4, y - h * 0.3], [x - w * 0.15, y + h * 0.4]], [0, w * 0.22, 0], "#ffffff");
};
function toe(P, ax, ay, bx, by, w0, w1, k = 1) {
  const l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l, p = (u, v) => [ax + ux * u - uy * v, ay + uy * u + ux * v];
  const q = [p(0, w0), p(l * 0.5, (w0 + w1) * 0.54), p(l, w1), p(l + w1 * 0.72, w1 * 0.6), p(l + w1 * 0.9, 0), p(l + w1 * 0.72, -w1 * 0.6), p(l, -w1), p(l * 0.5, -(w0 + w1) * 0.54), p(0, -w0)];
  P.fill(q, { ...SKINT, grad: [ax, ay, bx, by + w1] });
  P.line([p(l * 0.55, w1 * 0.8), p(l * 0.72, 0), p(l * 0.55, -w1 * 0.8)], [0, 8, 0], INK, { clip: q, a1: 0.8 });
  const c = p(l + w1 * 0.55, 0);
  claw(P, c[0], c[1], w1 * 0.34 * k, w1 * 0.55 * k);
}
function flipper(P, glow) {
  const vest = [[884, 158], [968, 160], [1062, 214], [1130, 310], [1158, 420], [1140, 500, 1], [1206, 470], [1232, 360], [1196, 250], [1100, 164], [990, 128], [900, 130, 1]];
  P.fill(vest, { col: "#d8281f", col2: "#5a0a18", grad: [960, 160, 1200, 380], hard: 0.55, ink: INK, inkW: 11, rim: "#ff9a80", rimW: 18, rimDir: [-0.8, 0.4] });
  P.line([[960, 140], [1088, 196], [1176, 300], [1190, 440]], [2, 12, 12, 3], "#7c1020", { clip: vest });
  for (const [x, y] of [[1076, 190], [1168, 292]]) P.fill(oval(x, y, 14, 14, 14), { col: "#ffdd5c", col2: "#b9670c", grad: [x - 8, y - 8, x + 8, y + 10], hard: 0.6, ink: INK, inkW: 4 });
  const arm = [[902, 182, 1], [1004, 224], [1092, 326], [1116, 436, 1], [960, 500], [820, 590], [650, 570], [520, 500], [560, 420], [690, 370], [790, 290]];
  P.fill(arm, { ...SKINT, grad: [1060, 220, 640, 560], hard: 0.45 });
  P.line([[884, 156], [968, 204], [1076, 318], [1124, 462]], [6, 18, 18, 6], INK); P.line([[886, 156], [970, 205], [1074, 318], [1120, 456]], [2, 8, 8, 2], "#ffd35a");
  for (const [x, y, r] of [[930, 320, 17], [990, 390, 11], [868, 372, 13], [800, 400, 9], [920, 440, 15]]) P.fill(oval(x, y, r, r * 0.8, 11), { clip: arm, col: "#262946", a1: 0.62 });
  toe(P, 590, 440, 462, 508, 52, 58);
  toe(P, 780, 470, 866, 540, 56, 60);
  toe(P, 616, 470, 532, 578, 58, 70);
  toe(P, 752, 490, 786, 592, 60, 70);
  P.fill([[540, 420], [620, 362], [740, 366], [820, 430], [806, 516], [730, 556], [640, 560], [568, 514]], { ...SKINT, grad: [600, 370, 720, 560], inkW: 0, rim: undefined });
  P.line([[548, 424], [622, 372], [738, 374], [812, 432]], [0, 9, 9, 0], INK);
  toe(P, 668, 432, 652, 546, 66, 98, 1.05);
  if (glow > 0) P.fill(oval(652, 668, 170, 90), { col: [0.25 * glow, 0.85 * glow, glow], add: 1, soft: 80, a1: 0.7, wob: 0 });
}
function corners(P, t) {
  for (const m of [-1, 1]) {
    const X = (x) => 640 + m * (x - 640);
    for (const x of [6, 92]) P.line([[X(x), 196 - x * 0.62], [X(x - 6), 344 - x * 0.7]], [34, 26], INK);
    for (const x of [6, 92]) P.line([[X(x), 196 - x * 0.62], [X(x - 6), 344 - x * 0.7]], [22, 15], "#8a5058");
    P.fill([[X(-90), 190, 1], [X(176), 30, 1], [X(214), 66, 1], [X(-90), 256, 1]], { col: "#b06c58", col2: "#4a2434", grad: [X(0), 130, X(60), 220], hard: 0.5, ink: INK, inkW: 9, rim: "#62dcff", rimW: 14, rimDir: [0, 1] });
    const sw = 10 * Math.sin(t * 7 + m);
    P.line([[X(30), -80], [X(56) + sw, 170], [X(36) + sw * 2, 420]], [20, 18, 15], INK); P.line([[X(30), -80], [X(56) + sw, 170], [X(36) + sw * 2, 420]], [11, 10, 8], "#c8a684");
  }
}
const bead = (P, x, y, r) => {
  P.fill([[x, y - r * 0.9], [x + r, y + r * 0.25], [x + r * 0.5, y + r], [x - r * 0.5, y + r], [x - r, y + r * 0.25], [x, y - r * 0.9]], { col: "#2c78d8", col2: "#c8f4ff", grad: [x, y - r, x, y + r], hard: 0.4, ink: "#0c2458", inkW: r * 0.28, wob: 0 });
  P.fill(oval(x - r * 0.3, y + r * 0.1, r * 0.28, r * 0.34, 8), { col: [1.6, 1.7, 1.8], wob: 0 });
};

const CONTACT = 0.21, TIP = [650, 632];
export function shot6(F, t) {
  if (!F.air.V6_WELL) { F.shader("V6_WELL", WELL); F.shader("V6_SKIN", SKIN); }
  const d = twos(t), a = t - CONTACT, k = smooth(CONTACT, 0.75, t), drop = ramp(0.08, CONTACT, t);
  const cam = { x: 640, y: 360 - 10 * k, zoom: 1.0 + 0.045 * k, roll: 0.035 - 0.025 * drop };
  F.sky("V6_WELL", { t, b: [590, 790, 0, 0], ...cam });
  F.cels((P) => { corners(P, d); face(P, d); }, { ...cam, zoom: 1.0 + 0.02 * k, y: 360 });
  // anticipation drawn back, then thrust at the lens: it grows out of the shoulder and overshoots once
  const size = t < 0.08 ? 0.56 - 0.06 * ramp(0, 0.08, t) : mix(0.5, 1, outBack(drop)) * (1 - 0.035 * Math.max(0, 1 - a / 0.08) * (a >= 0 ? 1 : 0));
  const hand = (P, q, D = P) => at(P, { x: 960, y: 280, s: q }, () => flipper(D, a >= 0 ? Math.exp(-a * 3) + 0.25 : 0), 960, 280);
  F.cels((P) => {
    if (t >= 0.08 && t < CONTACT + 0.04) {
      for (const [q, al] of [[0.66, 0.2], [0.82, 0.36]]) hand(P, size * q, flat(P, "#9fe8ff", { a1: al, inkW: 0 }));
      for (let i = 0; i < 22; i++) { const g = 0.9 + 2.0 * hash(i + 2), r = 300 + 260 * hash(i + 9); P.line([[660 + Math.cos(g) * r * 0.5, 440 + Math.sin(g) * r * 0.5], [660 + Math.cos(g) * r, 440 + Math.sin(g) * r]], [0, 6 + 12 * hash(i), 0], "#eaffff", { a1: 0.85, wob: 0 }); }
    }
    hand(P, size);
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 30; i++) {
      const h = hash(i + 61), u = a < 0 ? 0 : a * (1.1 + 1.6 * h) + 0.18 * hash(i + 5), x = 180 + 940 * hash(i + 23) + (hash(i + 7) - 0.5) * 120 * u, y = 690 - 320 * hash(i + 31) - 620 * u, r = 4 + 17 * h ** 3;
      if (a < 0 || (x > 330 && x < 900 && y < 620)) continue;
      P.line([[x, y + r + 60 * h], [x, y + r]], [0, r * 0.5], "#cfeeff", { a1: 0.6, wob: 0 }); bead(P, x, y, r);
    }
    for (const [x, y, r] of [[452, 556, 10], [884, 596, 8], [560, 648, 9], [1010, 520, 8]]) bead(P, x, y - (a > 0 ? 34 * inCubic(Math.min(1, a * 2)) : 0), r);
    if (a >= 0 && a < 0.2) {
      const u = a / 0.2, R = 90 + 480 * (1 - (1 - u) ** 3);
      for (let i = 0; i < 16; i++) { const g = ((i + 0.5 * hash(i)) / 16) * 6.2832, r0 = 90 + R * 0.55, r1 = r0 + (130 + 220 * hash(i + 4)) * (1 - u); P.line([[TIP[0] + Math.cos(g) * r0, TIP[1] - 40 + Math.sin(g) * r0 * 0.6], [TIP[0] + Math.cos(g) * r1, TIP[1] - 40 + Math.sin(g) * r1 * 0.6]], [0, 13 * (1 - u), 0], "#f4ffff", { wob: 0 }); }
      P.line([...oval(TIP[0], TIP[1], R, R * 0.3, 40), [TIP[0] + R, TIP[1]]], [20 * (1 - u), 20 * (1 - u)], [1.0, 1.4, 1.6], { wob: 0 });
    }
  }, cam);
  if (t > 0.3) F.sky("V6_SKIN", { t, b: [TIP[0], TIP[1], 30 + 1100 * ramp(0.3, 0.75, t) ** 1.5, 0], blend: "over", ...cam });
  return { ...LOOK, vig: 0.36, bloom: 0.45, zoomBlur: (a >= 0 ? 0.07 * Math.exp(-a * 16) : 0.04 * drop), zoomAt: [0.42, 0.7] };
}
