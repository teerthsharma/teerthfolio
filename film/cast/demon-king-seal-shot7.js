// 7, one huge place: the hall. He turns to light and it is the pup; his cape falls over it, lands, and goes up as smoke;
// the violet leaves the pup last. It opens on a plain light, and at 1.2 s nothing is left over the plate.
import { inCubic, outBack, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { homeward, oval } from "./hero-kit.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";
import { hash } from "./seal-head.js";

export const DUR = 1.5;
const AT = [K.HALL[0] + 4, K.HALL[1] + 4];

// cel smoke: puffs thrown off the cape, hard light from the upper left, ink round them, eaten into holes as they age. uB: seconds, pup x, y
const SMOKE = glsl`
void main() {
  vec2 p = sheet(); float a = uB.x;
  vec2 warp = vec2(fbm(p * .034 + vec2(0, a * 3.)), fbm(p * .034 + vec2(9, a * 3.))) - .5;
  float grain = fbm(p * .055 + vec2(a * .8, a * 2.4));
  vec4 acc = vec4(0);
  for (int i = 0; i < 32; i++) {
    float f = float(i), born = .84 + .0035 * f, k = (a - born) / (.22 + .12 * hash(vec2(f, 1.)));
    if (k <= 0. || k >= 1.) continue;
    float side = hash(vec2(f, 2.)) * 2. - 1., up = 1. - exp(-k * 3.2);
    vec2 c = uB.yz + vec2(side * (44. + 130. * up) + 22. * sin(k * 5. + f), 40. * hash(vec2(f, 3.)) - up * (20. + 230. * hash(vec2(f, 4.)) * hash(vec2(f, 4.))) * (1. - .45 * abs(side)));
    float r = (14. + 36. * hash(vec2(f, 5.))) * (.62 + .75 * up) * (1. - .3 * k * k);
    vec2 q = (p - c) * vec2(1.5, .7) + warp * (70. + 110. * k) + vec2(18. * sin((p.y - c.y) * .06 + f - a * 9.), 0);
    float e = length(q) - r; if (e > 1.) continue;
    vec2 n = q / r;
    float lit = smoothstep(.04, -.04, length(n - vec2(-.30, -.42)) - .72), hot = smoothstep(.03, -.03, length(n - vec2(-.44, -.60)) - .24);
    float low = smoothstep(-.04, .04, length(n - vec2(-.22, -.34)) - 1.08);
    vec3 col = vec3(.20, .070, .50);
    col = mix(col, vec3(.060, .018, .19), low);
    col = mix(col, vec3(.40, .19, .88), lit);
    col = mix(col, vec3(.80, .56, 1.42), hot);
    col = mix(col, vec3(.030, .006, .10), smoothstep(-2., -.6, e) * (.6 - .5 * lit));
    float eaten = fbm(p * vec2(.07, .028) + vec2(f * .3, a * 3.)) * .6 + grain * .4 - mix(.3, .76, smoothstep(.05, .95, k));
    col += vec3(1.1, .45, 2.4) * smoothstep(.05, .012, eaten) * smoothstep(.45, .7, k);
    float al = smoothstep(1., -1., e) * smoothstep(-.012, .012, eaten);
    acc = vec4(col * al, al) + acc * (1. - al);
  }
  o = acc * (1. - smoothstep(1.06, 1.18, a)) * .88;
}`;

// the cape by itself, round the pup: collar points, a scalloped hem with white and gold on it, and a seal's tail for its end.
function cloak(P, [x, y], s, spread, flat, t, a1) {
  const at = (u, v, c) => { const wave = Math.min(1, Math.hypot(u, v) / 110); return [x + s * u * (1 + 0.55 * spread * wave + 0.22 * flat) + s * 4 * wave * Math.sin(t * 17 + v * 0.08), y + s * (v * (1 - 0.45 * flat) + wave * (7 * Math.sin(t * 21 + u * 0.07) - 62 * spread * (Math.abs(u) / 100) ** 2) + 24 * flat), ...(c ? [c] : [])]; };
  const hem = [at(96, 30, 1), at(66, 20), at(46, 42, 1), at(20, 28), at(-2, 48, 1), at(-26, 30), at(-50, 44, 1), at(-72, 24), at(-102, 34, 1)];
  const left = [at(-102, 34, 1), at(-72, 2), at(-50, -36), at(-44, -58, 1)], right = [at(44, -58, 1), at(52, -36), at(70, 0), at(96, 30, 1)];
  const all = [...left.slice(0, -1), at(-44, -58, 1), at(-54, -92, 1), at(-22, -68), at(0, -62, 1), at(22, -68), at(54, -92, 1), ...right.slice(0, -1), ...hem.slice(0, -1)];
  const ink = "#08030f", W = s * 1;
  const tail = [at(74, 8), at(104, -2), at(122, -30), at(112, -68, 1), at(128, -50), at(136, -38, 1), at(150, -54), at(176, -60, 1), at(158, -28), at(134, -6), at(112, 26), at(86, 30)];
  P.fill(tail, { col: "#7b45e0", col2: "#2a0d6a", grad: [...at(120, -60), ...at(96, 28)], hard: 0.3, ink, inkW: 4.5 * W, rim: "#d9c2ff", rimW: 6 * W, a1 });
  for (const [u, v] of [[118, -60], [164, -54], [132, -40]]) P.line([at(100, 14), at(118, -12), at(u, v)], [6 * W, 3 * W, 0], "#1a0845", { a1 });
  P.fill(all, { col: "#2e1570", col2: "#0b0420", grad: [...at(-60, -60), ...at(40, 40)], hard: 0.35, ink, inkW: 5 * W, rim: "#b99bff", rimW: 9 * W, rimDir: [-0.6, -0.8], a1 });
  P.fill([at(-44, -56, 1), at(-24, -40), at(-44, 0), at(-66, 30), at(-102, 34, 1), at(-72, 2), at(-50, -36)], { col: "#5a2fb8", clip: all, a1 });
  for (const [u, v, b] of [[-50, 44, -16], [-2, 48, -4], [46, 42, 12], [-78, 30, -26], [78, 28, 26]]) {
    P.line([at(u * 0.18, -60), at(u * 0.55 + b * 0.4, -6), at(u, v)], [1, 13 * W, 2], "#070212", { a1, clip: all });
    P.line([at(u * 0.18 - 6, -58), at(u * 0.55 + b * 0.4 - 8, -6), at(u - 9, v - 6)], [0, 4 * W, 0], "#8d62e8", { a1, clip: all });
  }
  for (const q of [hem, left, right, [at(-54, -92, 1), at(-22, -68), at(0, -62, 1)], [at(0, -62, 1), at(22, -68), at(54, -92, 1)]]) {
    P.line(q, q.map(() => 9.5 * W), ink, { a1 }); P.line(q, q.map(() => 6 * W), "#f7f3ff", { a1 }); P.line(q, q.map(() => 2.2 * W), "#f0ae2c", { a1 });
  }
}

export function shot7(F, t) {
  if (!F.air.DK7_SMOKE) F.shader("DK7_SMOKE", SMOKE);
  F.plates = F.hall;
  const out = homeward(F, t, {
    t0: 0, pup: K.HALL, tint: [0.2, 0.06, 0.42], light: [1.06, 0.94, 1.14], glow: [0.5, 0.18, 1.1], spark: "#d7c0ff",
    draw: (D, o) => H.bust(D, { t: o.t, glow: 1.2 }),
    extra: (G, a, cam) => {
      const fall = inCubic(ramp(0.46, 0.73, a)), land = a - 0.73, gone = smooth(0.9, 1.04, a);
      const hold = smooth(0.46, 0.6, a) * (1 - smooth(0.9, 1.15, a));
      if (hold > 0) G.cels((P) => {
        P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: "#07021a", a1: 0.5 * hold, cut: oval(AT[0], AT[1], 190, 130, 30), wob: 0 });
        P.fill(oval(AT[0], AT[1] - 6, 150, 105, 30), { col: [0.4, 0.13, 1.0], add: 1, soft: 46, a1: 0.85 * hold, wob: 0 });
      }, cam);
      G.cels((P) => {
        if (land > 0 && land < 0.4) {
          const k = land / 0.4, floor = AT[1] + 38;
          P.with((x, y) => [x, floor + (y - floor) * 0.46], () => {
            K.circle(P, AT[0], floor, 90 + 260 * (1 - (1 - k) ** 3), a * 1.4, 1 - 0.9 * smooth(0.55, 1, k), [0.85, 0.42, 2.0]);
            K.circle(P, AT[0], floor, 50 + 190 * (1 - (1 - k) ** 2), -a * 2, 1 - smooth(0.3, 0.8, k), [0.6, 0.22, 1.5]);
          });
        }
        if (a > 0.46 && gone < 1) {
          const squash = land > 0 ? Math.exp(-land * 14) * Math.cos(land * 30) : 0;
          cloak(P, [AT[0] - 4, AT[1] - 230 * (1 - fall) - 4 + 8 * gone], 1.18 + 0.12 * fall, 1 - fall, squash + 0.15 * gone, a, 1 - gone);
          if (a < 0.76) for (let i = -3; i <= 3; i++) P.line([[AT[0] + i * 34, AT[1] - 250 * (1 - fall) - 150 - 14 * Math.abs(i)], [AT[0] + i * 30, AT[1] - 210 * (1 - fall) - 84]], [0, 4, 0], [1.3, 0.85, 2.4], { add: 1, a1: fall * (1 - smooth(0.71, 0.76, a)), wob: 0 });
        }
      }, cam);
      if (a > 0.84 && a < 1.19) G.sky("DK7_SMOKE", { b: [a, AT[0], AT[1] + 8, 0], blend: "over", ...cam });
      G.cels((P) => {
        // thin tendrils curling up off the cape, so that the round of it reads as smoke
        const up = ramp(0.86, 1.18, a), fade = Math.sin(Math.PI * up);
        if (fade > 0.02) for (let i = 0; i < 9; i++) {
          const x = AT[0] + (hash(i + 61) - 0.5) * 230, h = (90 + 150 * hash(i + 67)) * up, y = AT[1] + 20 - 70 * up * hash(i + 71);
          const q = Array.from({ length: 8 }, (_, j) => { const u = j / 7; return [x + (8 + 26 * u) * Math.sin(u * 5 + i * 2.1 - a * 11) + (x - AT[0]) * 0.3 * u, y - h * u]; });
          P.line(q, [0, 11, 14, 12, 9, 6, 3, 0], i % 3 ? "#3a1c86" : "#8a5ce0", { a1: 0.6 * fade, soft: 3, wob: 5 });
          P.line(q, [0, 2, 3, 2.4, 2, 1.4, 1, 0], [0.9, 0.55, 1.8], { a1: 0.8 * fade, wob: 5 });
        }
        for (let i = 0; i < 18; i++) {
          const h = hash(i + 3), k = ramp(0.76 + 0.1 * h, 1.02 + 0.1 * h, a), x = AT[0] + (hash(i + 17) - 0.5) * 280 + 26 * Math.sin(k * 6 + i), y = AT[1] + 40 * hash(i + 29) - (60 + 150 * hash(i + 41)) * k, r = (0.8 + 2.4 * h) * Math.sin(Math.PI * k);
          if (r > 0.25) P.fill([[x - r, y, 1], [x, y - 2.8 * r, 1], [x + r, y, 1], [x, y + 2.8 * r, 1]], { col: h > 0.7 ? [2.2, 1.8, 3.0] : [1.0, 0.45, 2.1], wob: 0 });
        }
        const eyes = outBack(ramp(0.84, 0.94, a)) * (1 - smooth(1.11, 1.2, a));
        if (eyes > 0) {
          const [x, y] = [AT[0] + 12, AT[1] - 12];
          P.fill(oval(x, y, 46 * eyes, 30 * eyes), { col: [0.5, 0.13, 1.2], add: 1, soft: 30, a1: 0.8, wob: 0 });
          P.fill(Array.from({ length: 12 }, (_, j) => { const an = j * 0.5236 + 2.4 * a, r = (j % 2 ? 2.4 : 17) * eyes; return [x + r * Math.cos(an), y + r * Math.sin(an), 1]; }), { col: [2.6, 2.1, 3.2], wob: 0 });
          P.line([[x - 56 * eyes, y], [x, y], [x + 56 * eyes, y]], [0, 2.4, 0], [1.6, 1.0, 2.7], { add: 1, wob: 0 });
        }
      }, cam);
    },
  });
  const land = t - 0.73;
  if (land > 0 && land < 0.12) out.fringe = mix(0.02, 0, land / 0.12);
  return out;
}
