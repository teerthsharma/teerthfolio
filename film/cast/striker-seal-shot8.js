// Water rises over the grinning portrait and settles into the black glass; the striker turns to light and there is the pup, and the ball comes home.
import { outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { homeward, keep, oval } from "./hero-kit.js";
import { ball, held } from "./striker-seal.js";
import { night, PUP, ripple, ROLLED, START } from "./striker-seal-kit.js";
import { drawn, shot7 } from "./striker-seal-shot7.js";
import { HERO, onGlass, ping, radiant } from "./striker-seal-shot1.js";

export const TURN = 0.5; // s into the shot: the change back starts
const LINE = 574; // where he stands in the water
const GLINTS = [[140, 470, 0.02], [1108, 505, 0.1], [352, 446, 0.16], [930, 452, 0.22], [1190, 600, 0.3], [70, 590, 0.34], [820, 640, 0.28], [470, 650, 0.4]];

// the last picture stays above the water's edge; the edge itself is foam and light. uA.x: its height on the sheet
const TIDE = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  float edge = uA.x + 26. * sin(p.x * .011 + uT * 14.) + 44. * (fbm(vec2(p.x * .012, uT * 6.)) - .5), d = edge - p.y;
  float a = smoothstep(-1.5, 1.5, d);
  vec2 bend = vec2(0, exp(-max(d, 0.) / 46.) * .035 * sin(p.x * .03 + uT * 20.));
  vec3 c = texture(uTex, vUv + bend).rgb * a;
  float crest = exp(-abs(d) / 5.), sheen = exp(-abs(d + 26.) / 22.) * step(d, 0.);
  c += vec3(.75, 1.45, 1.9) * crest + vec3(.05, .34, .9) * sheen + vec3(.02, .14, .5) * exp(-abs(d) / 60.);
  c += vec3(.8, 1.5, 2.) * step(.93, noise(vec2(p.x * .09, p.y * .09 - uT * 9.))) * exp(-abs(d) / 34.);
  o = vec4(c, a);
}`;

function flood(F, t, T) {
  const v = smooth(0, TURN, t), edge = mix(790, -90, smooth(0.02, 0.34, t));
  if (!F.air.WJ_TIDE) F.shader("WJ_TIDE", TIDE);
  shot7(F, START[8] - START[7] + t);
  const was = keep(F);
  night(F, t, 430);
  F.cels((P) => {
    P.with((x, y) => [640 + (x - 640) * (1 + 0.22 * v), 500 + (y - 325) * mix(0.5, 0.24, v) + 46 * v], () => drawn(P, 0.62 * (1 - 0.6 * v)));
  });
  radiant(F, (P) => held(P, { t: T, burn: 0.5 * (1 - v), yaw: -0.28 }), { t, fill: 1, line: LINE, cam: { x: mix(HERO.x, 640, v), y: mix(HERO.y, 312, v), zoom: mix(HERO.zoom, 0.874, v) } });
  F.g.draw(F.air.WJ_TIDE, F.paint, { uTex: was, uT: t, uA: [edge, 0, 0, 1] }, "over");
  F.cels((P) => {
    P.fill(oval(640, 330, 330, 290), { col: [0.02, 0.16, 0.6], add: 1, soft: 130, a1: 0.75 * v, wob: 0 });
    for (let i = 0; i < 4; i++) {
      const u = (t * 2.1 + i / 4) % 1, rx = 210 + 620 * u;
      P.line(oval(640, LINE, rx, rx * 0.13, 48).concat([[640 + rx, LINE]]), Array(49).fill(4.5 * (1 - u) + 0.6), [0.25, 0.9, 1.9], { a1: (1 - u) * smooth(0.2, 0.34, t), wob: 0 });
    }
  });
  F.cels((P) => { for (const [x, y, t0] of GLINTS) ping(P, x, y, 34 + (x % 26), t > t0 ? Math.sin(Math.PI * ramp(t0, t0 + 0.24, t)) : 0); });
}

export function shot8(F, t) {
  const T = START[8] + t;
  if (t < TURN) {
    flood(F, t, T);
    return { bloom: 0.55, knee: 0.97, vig: 0.4, grain: 0.026, fringe: 0.003, bars: 0.075 };
  }
  const a = t - TURN, at = [PUP[0], PUP[1] + 6];
  const look = homeward(F, T, {
    t0: START[8] + TURN, pup: at, tint: [0.05, 0.1, 0.34], light: [0.8, 1.05, 1.35], draw: () => {},
    extra: (G, _, cam, s, pop) => {
      const [bx, by, r] = ROLLED;
      if (pop < 0) {
        const k = mix(0.46, 0.09, s), rig = (x, y) => [at[0] + (x - 640) * k, at[1] + mix(118, 44, s) + (y - 700) * k, k];
        radiant(G, (P) => P.with(rig, () => held(P, { t: T, burn: 0.2 * (1 - smooth(0, 0.2, a)), ball: false })), { t: a, fill: 1 - smooth(0.02, 0.24, a), cam });
      }
      G.cels((P) => {
        ripple(P, PUP[0], PUP[1] + 52, a - 0.55, 300);
        ripple(P, PUP[0], PUP[1] + 52, a - 0.8, 420);
        ripple(P, bx, by + r, a - 0.62, 140);
        ripple(P, bx, by + r, a - 0.9, 90);
        for (let i = 0; i < 22 && pop >= 0 && pop < 0.55; i++) {
          const q = i * 2.399, d = 34 + 120 * outCubic(pop * 2) * (0.4 + (i % 5) / 6), x = PUP[0] + d * Math.cos(q), y = PUP[1] + 10 + d * 0.5 * Math.sin(q) - 90 * pop, w = 4.5 * (1 - pop / 0.55);
          P.fill([[x - w * 0.5, y], [x, y - w * 2], [x + w * 0.5, y], [x, y + w]], { col: [0.6, 1.5, 2.2], wob: 0 });
        }
        const u = smooth(0.08, 0.6, a), from = [at[0] - 444 * 0.46, at[1] + 118 - 354 * 0.46], rr = mix(84 * 0.46, r, u);
        const way = (w) => [(1 - w) ** 2 * from[0] + 2 * w * (1 - w) * 566 + w * w * bx, (1 - w) ** 2 * from[1] + 2 * w * (1 - w) * 668 + w * w * by];
        const [x, y0] = way(u), y = y0 - 14 * Math.sin(Math.PI * ramp(0.6, 0.78, a));
        if (u > 0.02 && u < 1) {
          const tail = [0.2, 0.1, 0].map((d) => way(Math.max(0, u - d)));
          P.line(tail, [0, rr * 0.9, rr * 1.3], [0.04, 0.3, 0.9], { add: 1, soft: 8, wob: 0 });
          P.line(tail, [0, 3, 5], [1.0, 1.8, 2.3], { wob: 0 });
        }
        if (u < 1) ball(P, x, y, rr, x / rr + u * 6.2832); else onGlass(P, x, y, rr, x / rr);
        ping(P, bx, by + r - 4, 46, a > 0.6 ? 1 - ramp(0.6, 0.76, a) : 0);
      }, cam);
    },
  });
  return { ...look, sat: 1 };
}
