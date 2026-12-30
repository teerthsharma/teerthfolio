// Shot 2: hair opens round an eclipse, the face backlit; brows, moustache, then gold light lands, eyes open, chalk rises.
import { keep, oval } from "./hero-kit.js";
import { pose, TIP } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { star } from "./einseal-shot1.js";
import { SKULL } from "./seal-head.js";
import { glsl } from "../gl.js";
import { hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

// the kept picture laid back over this one behind a front of light. uB: how far the front has come, its direction. uA.a: its edge
const WIPE = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet();
  float d = dot(p - vec2(640, 290), uB.yz) - uB.x + 30. * (fbm(p * .018 + uT) - .5);
  float m = smoothstep(2., -2., d);
  vec3 c = texture(uTex, vUv).rgb * m + uA.a * (vec3(1.9, 1.45, .7) * exp(-pow(d / 7., 2.)) + vec3(.55, .34, .12) * exp(-abs(d) / 55.));
  o = vec4(c, m);
}`;
export function sweep(F, t, lit, dark, at, dir, edge = 1) {
  if (!F.air.E_WIPE) F.shader("E_WIPE", WIPE);
  lit(); const kept = keep(F); dark();
  F.sky("E_WIPE", { t, tex: kept, b: [at, dir[0], dir[1], 0], aa: edge, blend: "over" });
}
// what the eclipse finds of a face with no light in front: its two edges, the nose, the shut lids. In the face's own space
function rim(P, k, bare) {
  const on = { clip: SKULL, wob: 0.4 };
  if (bare) { P.fill(oval(640, 295, 88, 17), { z: 26, col: "#565064", soft: 6 }); P.line([[624, 300], [640, 298], [656, 300]], [0, 3.6, 0], "#15111f", { z: 26 }); }
  for (const [m, col, hot] of [[(x) => x, "#ffb640", "#fff0c4"], [(x) => 1280 - x, "#7d5cff", "#cdbcff"]]) {
    const edge = [[590, 108], [538, 144], [512, 200], [505, 262], [508, 312], [526, 348], [568, 378]].map(([x, y]) => [m(x), y]);
    P.line(edge, [0, 28, 48, 54, 44, 30, 0], col, { ...on, z: 2, add: 0.5, soft: 20, a1: 0.8 * k });
    P.line(edge, [0, 1, 6, 11, 7, 2, 0], hot, { ...on, z: 2, a1: 0.75 * k });
    P.line([[566, 228], [580, 231], [594, 228]].map(([x, y]) => [m(x), y]), [0, 2.6, 2.2, 0], hot, { z: 18, a1: 0.8 * k });
    P.line([[628, 196], [622, 218], [612, 240], [588, 256]].map(([x, y]) => [m(x), y]), [0, 4.4, 4, 0], col, { z: 22, a1: 0.7 * k });
  }
  for (const [m, col] of [[(x) => x, "#ffca70"], [(x) => 1280 - x, "#a58cff"]]) {
    P.line([[572, 276], [584, 258], [604, 249], [626, 254]].map(([x, y]) => [m(x), y]), [0, 5, 6, 0], col, { z: 26, a1: 0.75 * k });
    P.line([[558, 160], [584, 150], [616, 160]].map(([x, y]) => [m(x), y]), [0, 9, 0], col, { z: 14, soft: 6, add: 0.5, a1: 0.5 * k });
  }
  P.line([[624, 243], [640, 237], [657, 243]], [0, 5, 0], "#e8dcff", { z: 42, a1: k });
  P.line([[566, 128], [604, 116], [640, 121], [672, 114]], [0, 6, 4, 0], "#ffd58a", { ...on, z: 12, a1: 0.7 * k });
}
export const backlit = (P, k, bare) => { if (k <= 0) return P; const D = Object.create(P); D.fill = (q, o) => P.fill(q, o); D.line = (q, w, c, o) => { P.line(q, w, c, o); if (c === "#ffe9c4" && o?.z === 42) rim(P, k, bare); }; return D; };

function orrery(P, t, k) {
  for (const [R, tilt, roll, w, v] of [[356, 1.2, -0.32, 2.6, 0.22], [440, 1.32, 0.2, 2, -0.16], [540, 1.4, -0.08, 1.6, 0.1]]) {
    const q = K.loop3(646, 236, R, tilt, 0, roll);
    K.chalk(P, q, w, { u: k, col: "#b9a8f0", a1: 0.55, taper: false });
    const i = (((Math.floor((t * v + R * 0.013) * 72) % 72) + 72) % 72), [x, y] = q[i];
    if (k > 0.9) { P.fill(oval(x, y, 8), { col: "#d9ccff", col2: "#584898", grad: [x - 4, y - 5, x + 5, y + 6], hard: 0.5 }); P.fill(oval(x, y, 17), { col: [0.3, 0.22, 0.6], add: 1, soft: 14, wob: 0 }); }
  }
}
export function shot2(F, t) {
  const open = outCubic(ramp(0, 0.7, t)), hit = outCubic(ramp(1.3, 1.52, t));
  const cam = { x: 650, y: mix(226, 240, smooth(0, 2.8, t)) + 8 * hit, zoom: mix(1.1, 1.2, outCubic(t / 1.3)) + 0.13 * hit + 0.06 * ramp(1.5, 2.8, t) + 0.035 * Math.exp(-Math.max(0, t - 0.66) * 14) * (t >= 0.66 && t < 1.3) };
  const up = outBack(ramp(1.72, 2.1, t));
  const o = {
    t: twos(t), grow: mix(0.45, 1, outBack(ramp(0.02, 0.75, t))) + 0.05 * Math.exp(-Math.max(0, t - 1.46) * 8) * (t >= 1.46), brow: outBack(ramp(0.4, 0.64, t)), stache: outBack(ramp(0.66, 0.94, t)),
    shut: t < 1.46, lid: 1 - smooth(1.46, 1.68, t), lift: -330 * (1 - up), hand: t > 1.72, stroke: smooth(2.06, 2.5, t),
    pitch: mix(-0.05, 0.025, smooth(1.3, 1.7, t)),
  };
  const air = (lit) => {
    K.slate(F, t, cam, { ring: [646, 222, mix(130, 332, open), open * (1 + 0.55 * lit + 0.9 * Math.exp(-((t - 1.5) ** 2) * 40))] });
    F.cels((P) => orrery(P, t, smooth(0.1, 1.5, t)), cam);
  };
  const dark = () => { air(0); F.cels((P) => pose(backlit(P, smooth(0.05, 0.5, t), t < 0.67), { ...o, dim: 0.52, shut: true }), cam); };
  const light = () => { air(1); F.cels((P) => pose(P, o), cam); };
  if (t < 1.3) dark();
  else if (t < 1.56) sweep(F, t, light, dark, mix(-520, 560, ramp(1.3, 1.56, t) ** 1.4), [0.86, 0.5]);
  else light();
  F.cels((P) => {
    for (const [t0, r0] of [[0.06, 190], [1.34, 260]]) {
      const u = (t - t0) / 0.55; if (u < 0 || u > 1) continue;
      for (let i = 0; i < 60; i++) { const a = hash(i + r0) * 6.2832, r = r0 + 420 * outCubic(u) * (0.4 + hash(i + 3)), x = 646 + r * Math.cos(a), y = 236 + r * 0.8 * Math.sin(a); P.line([[x, y], [x + 34 * (1 - u) * Math.cos(a), y + 27 * (1 - u) * Math.sin(a)]], [0, 3.4 * (1 - u) + 0.6, 0], i % 3 ? "#f6f2ff" : "#ffd27a", { a1: 1 - u * u, wob: 0.3 }); }
    }
    for (const [t0, x, y, s] of [[1.66, 590, 214, 10], [2.5, TIP[0] + 226, TIP[1] - 100, 13]]) { const g = t - t0; if (g < 0 || g > 0.42) continue; const k = Math.sin(3.14 * Math.min(1, g / 0.42)); star(P, x, y, s * k, k, [2.3, 2.0, 1.4]); P.line([[x - 120 * k, y], [x, y], [x + 120 * k, y]], [0, 1.8, 0], "#ffeec4", { add: 0.9, a1: 0.8 * k, wob: 0 }); }
  }, cam);
  F.cels((P) => K.dust(P, t + 4, { n: 110, big: 16, speed: 1.2 + 2 * ramp(1.3, 1.6, t), avoid: [640, 320, 340] }));
  return { ...K.LOOK, flash: t < 1 / 24 - 1e-3 ? 1 : 0, flashC: [1, 0.98, 0.95], fade: 0, zoomBlur: 0.012 * Math.exp(-t * 7) + 0.045 * Math.exp(-Math.abs(t - 1.42) * 16), vig: mix(0.62, 0.46, smooth(1.3, 1.6, t)) };
}
