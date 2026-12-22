// HALCYON, the martial artist of stillness. For now a character sheet: bust, eyes, full figure, shout.
import * as C from "../cast/halcyon.js";
let H = C;
import { comet, stone } from "../cast/halcyon-stones.js";
H = { ...H, stone };

export const dur = 4;
export const fps = 24;

const LILAC = `void main() {
  vec2 p = sheet();
  float y = p.y / 720.;
  vec3 col = mix(vec3(.43, .33, .66), vec3(.73, .57, .84), smoothstep(0., .55, y));
  col = mix(col, vec3(.98, .77, .86), smoothstep(.5, .95, y));
  // flat cel clouds with one hard shade
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    vec2 q = p * vec2(.0026, .0085) + vec2(uT * .02 + f * 7.3, f * 3.1);
    float n = fbm(q + .7 * fbm(q * 2.)) , band = exp(-pow((p.y - (150. + 190. * f)) / (70. + 20. * f), 2.));
    float c = smoothstep(.50, .515, n * (.55 + .6 * band));
    float l = smoothstep(.50, .515, fbm(q + vec2(0., .16) + .7 * fbm(q * 2. + vec2(0., .3))) * (.55 + .6 * band));
    col = mix(col, mix(vec3(.93, .80, .93), vec3(.62, .49, .78), l), c * .85);
  }
  col *= .95 + .1 * fbm(p * vec2(.02, .09));
  o = vec4(col, 1);
}`;
export function load(F) { F.shader("LILAC", LILAC); }

// the ring's floor and a few broken pillars, enough to stand him on
function ground(P, y) {
  for (const [x, h, w] of [[150, 300, 46], [330, 170, 34], [1010, 210, 38], [1170, 380, 54]]) {
    const q = [[x - w, y, 1], [x - w * 0.9, y - h, 1], [x - w * 0.3, y - h - 26, 1], [x, y - h + 6, 1], [x + w * 0.5, y - h - 16, 1], [x + w * 0.9, y - h + 8, 1], [x + w, y, 1]];
    P.fill(q, { col: "#a58ab8", ink: "#48295a", inkW: 2, shade: "#7a5d94", shadeW: w, rim: "#ffd0e6", rimW: 4, tex: 0.3 });
    for (const d of [-0.35, 0.3]) P.line([[x + w * d, y - h + 20], [x + w * d, y - 8]], [0, 3, 0], "#5c3e74");
  }
  P.fill([[-60, y - 14], [640, y - 46], [1340, y - 14], [1340, y + 40], [-60, y + 40]], { col: "#c4a9cf", ink: "#48295a", inkW: 3, tex: 0.35 });
  P.fill([[-60, y + 34], [640, y + 12], [1340, y + 34], [1340, 800], [-60, 800]], { col: "#76578c", col2: "#4a2f63", grad: [640, y + 20, 640, 720], ink: "#35194a", inkW: 3, tex: 0.6 });
  for (let i = 0; i < 17; i++) P.line([[i * 82 - 30, y + 34 - 20 * (1 - Math.abs(i / 8 - 1))], [i * 82 - 40, y + 130]], [3, 0], "#35194a");
}

export function draw(F, t) {
  F.begin();
  F.jolt = [0, 0];
  if (t >= 10) {
    F.sky("LILAC", { t });
    F.cels((P) => {
      if (t < 11) { H.hand(P, { x: 260, y: 520, s: 3, grip: "touch" }); H.hand(P, { x: 640, y: 520, s: 3, grip: "open", mirror: true }); H.hand(P, { x: 1020, y: 520, s: 3, grip: "fist" }); }
      else if (t < 12) { H.figure(P, { x: 250, y: 700, k: 0.58, t, pose: H.POSES.kneel, hurt: 1 }); H.aura(P, { x: 250, y: 710, k: 0.01, t }); H.figure(P, { x: 660, y: 700, k: 0.58, t, pose: H.walk(0.15) }); H.figure(P, { x: 990, y: 700, k: 0.58, t, pose: H.POSES.touch, expr: "calm" }); H.stone(P, { x: 1220, y: 270, r: 34, seed: 4, touched: 0.3 }); }
      else { H.aura(P, { x: 330, y: 690, k: 0.45, t, calm: 0 }); H.figure(P, { x: 330, y: 690, k: 0.45, t, pose: H.POSES.stand, yaw: 0.4, expr: "power" }); H.figure(P, { x: 900, y: 690, k: 0.45, t, pose: H.POSES.stand, flip: true, expr: "shout", yaw: -0.2 }); }
    });
    return F.end({ t, bloom: 0.3, grain: 0.02 });
  }
  if (t < 1) {
    const cam = { x: 668, y: 232, zoom: 0.92 };
    F.sky("LILAC", { t, ...cam, zoom: 1 });
    F.cels((P) => { H.aura(P, { t, calm: 1, power: 1 }); H.figure(P, { t, expr: "calm" }); }, cam);
  } else if (t < 2) {
    const cam = { x: 644, y: 204, zoom: 3.5 };
    F.sky("LILAC", { t, ...cam, zoom: 1.6 });
    // left half of the second: shut; the right half: opened
    const open = t < 1.5 ? 0 : 1;
    F.cels((P) => H.figure(P, { t, expr: open ? "power" : "calm", glow: 1.5 }), cam);
  } else if (t < 3) {
    F.sky("LILAC", { t });
    F.cels((P) => {
      ground(P, 610);
      comet(P, { x: 1050, y: 190, r: 34, seed: 2, t });
      comet(P, { x: 170, y: 120, r: 22, seed: 5, t, ang: 1.9, len: 190 });
      stone(P, { x: 930, y: 420, r: 44, seed: 3, touched: 0.5 });
      stone(P, { x: 290, y: 300, r: 26, seed: 8 });
      H.aura(P, { x: 640, y: 646, k: 0.42, t, calm: 1, power: 1 });
      H.figure(P, { x: 640, y: 646, k: 0.42, t, pose: H.POSES.power, expr: "power" });
      // one third of the frame: walking, and the after-image behind it
      H.figure(P, { x: 186, y: 700, k: 0.2, t, pose: H.walk(0.05), flat: "#ffd3ea" });
      H.figure(P, { x: 245, y: 700, k: 0.2, t, pose: H.walk(0.3) });
      H.figure(P, { x: 1110, y: 690, k: 0.2, t, pose: H.POSES.kneel, expr: "calm", hurt: 1 });
    });
  } else {
    const cam = { x: 650, y: 300, zoom: 1.35, roll: -0.05 };
    F.sky("LILAC", { t, ...cam, zoom: 1.2 });
    F.cels((P) => { H.aura(P, { t, calm: 0, power: 1.2 }); H.figure(P, { t, expr: "shout", yaw: -0.34, pitch: -0.05, wind: 2.2, pose: H.POSES.power }); }, cam);
  }
  F.end({ t, bloom: 0.45, vig: 0.28, grain: 0.02, knee: 0.95 });
}
