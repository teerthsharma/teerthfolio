// Shot 1, 0 to 2 s: the pup by the moat; the water goes still and full of stars, the stars stretch and pull the frame in.
// The pup turns to a dark shape with two long ears; the stars stretch and snap to white, and the shape rushes the lens.
import { mix } from "../painter.js";
import { inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { flat } from "./hero-kit.js";
import { head } from "./sealda.js";
import { dust, LOOK, oval, PUP, place, pool } from "./sealda-kit.js";

const HOT = [0.75, 2.2, 1.0], DARK = "#04100a", FACE = [626, 590], MID = [610, 456]; // FACE in the world, MID on the screen
const SNAP = 37 / 24, TEAR = 40 / 24;

// stars as points that draw out into lines about uB.xy. uA.r: how long (px), uA.g: how dark behind, uA.b: how bright
// uB.z: 1 while the field is white, uB.w: how far (px) the dark has torn open from the middle
const JUMP = glsl`
void main() {
  vec2 c = sheet() - uB.xy; float a = atan(c.y, c.x) / 6.2832 + .5, r = length(c), L = uA.r, v = 0.;
  for (int i = 0; i < 3; i++) {
    float N = 80. + float(i) * 60., cell = floor(a * N), h = hash(vec2(cell, float(i) * 17. + 3.));
    float r0 = 50. + fract(h * 7.3 + uT * (.1 + .1 * h)) * 700., d = abs(fract(a * N) - .5) * 6.2832 / N * r, w = 1.3 + float(i) * .8 + L * .004;
    float tail = r0 - L * (.25 + .2 * h), tip = r0 + L * (.45 + .55 * h);
    v += step(.45, h) * smoothstep(w + .8, w * .35, d) * smoothstep(tail - 3., tail + L * .2, r) * smoothstep(tip + 3., tip, r) * (.6 + 1.2 * h);
  }
  vec3 col = vec3(.008, .012, .04) * uA.g + vec3(.62, .82, 1.35) * v * uA.b;
  float alpha = clamp(uA.g + v * uA.b * .6, 0., 1.);
  if (uB.z > .5) {
    float n = noise(vec2(a * 90., 2.)) * .8 + noise(vec2(a * 23., 7.)) * .7, edge = uB.w * (.25 + n * n);
    float white = smoothstep(edge - 2., edge + 2., r);
    col = mix(col, vec3(.95, 1., .97), white); alpha = max(alpha, white);
    if (uB.w <= 0.) { col = vec3(.95, 1., .97); alpha = 1.; }
  }
  o = vec4(col * (alpha > 0. ? 1. : 0.), alpha);
}`;
// the plate's pup, part for part
function pup(P) {
  P.fill(oval(626, 590, 54, 52, 28), {});
  P.fill([[640, 542], [671, 546], [694, 550], [699, 578], [683, 612], [664, 628], [640, 620]], {});
  P.fill([[660, 624], [683, 612], [708, 628], [727, 648], [725, 655], [700, 650], [676, 638]], {});
  P.fill([[576, 580], [553, 587], [558, 596], [576, 603]], {});
  P.fill([[692, 551], [706, 552], [715, 561], [708, 568], [696, 568]], {});
}
function eared(P, g, k) {
  P.with(place(FACE[0], FACE[1], 0.36 * k, 640, 240), () => P.with((x, y) => { const d = x - 640, a = Math.abs(d); return [a < 92 ? x : 640 + Math.sign(d) * (92 + (a - 92) * (0.2 + 0.8 * g)), y, 1]; }, () => head(P, { t: 0, shut: true, noWhisk: true, droop: 20 * (1 - g) })));
}
function ring(P, x, y, age, R, col) {
  if (age < 0 || age > 0.35) return;
  const r = R * outCubic(age / 0.35), q = oval(x, y, r, r * 0.62, 40);
  P.line([...q, q[0]], new Array(41).fill(16 * (1 - age / 0.35)), col, { add: 0.6, wob: 0 });
}

// L px of streak, how dark, how bright, and the white with the hole torn in it
const jump = (F, t, len, dark, k, white = 0, hole = 0) => F.sky("SD_JUMP", { t, a: [len, dark, k], b: [MID[0], MID[1], white, hole], blend: "over" });
const PLAIN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };

export function shot1(F, t) {
  if (!F.air.SD_JUMP) F.shader("SD_JUMP", JUMP);
  const k = smooth(0.15, 1.9, t), zoom = 1 + 1.1 * k, cam = { x: mix(640, PUP[0], k), y: Math.min(mix(360, PUP[1], k), 720 - 360 / zoom), zoom }; // never past the plate's foot
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (t > 0.45) pool(F, t, PUP, mix(640, 92, smooth(0.45, 1.05, t)) * (1 - smooth(1.2, 1.45, t)), cam);
  // streaks: points at 1.0, 60 px by 1.3, the whole frame by 1.5, and on into the white
  const len = t < 1.3 ? mix(2, 60, ramp(1.0, 1.3, t) ** 2) : mix(60, 1300, inCubic(ramp(1.3, 1.5, t)));
  // the dark shape: the pup's, and from 1.2 on two long ears already part open
  const shape = (Q, s, grow) => Q.with((x, y) => [FACE[0] + (x - FACE[0]) * s, FACE[1] + (y - FACE[1]) * s, s], () => { if (grow < 1) pup(Q); if (grow > 0) eared(Q, mix(0.15, 1, outBack(ramp(1.22, 1.42, t))), 1); });
  const eyes = (P, s) => { for (const d of [-1, 1]) P.line([[FACE[0] + d * 6 * s, FACE[1] - 9 * s], [FACE[0] + d * 17 * s, FACE[1] - 7 * s], [FACE[0] + d * 26 * s, FACE[1] - 13 * s]], [0, 4.6 * s, 0], [2.4, 3, 1.8], { wob: 0 }); };
  if (t > 0.98 && t < SNAP) jump(F, t, len, smooth(1.2, 1.45, t), smooth(0.98, 1.2, t));
  if (t >= 1.02 && t < SNAP) {
    const lit = smooth(1.02, 1.14, t), grow = smooth(1.15, 1.19, t), dark = t >= 1.19, swell = 1 + 0.7 * outCubic(ramp(1.2, 1.55, t));
    F.cels((P) => {
      P.fill(oval(FACE[0], FACE[1], 190 * swell, 130 * swell), { col: [0.12, 0.66, 0.28], add: 1, soft: 90, a1: lit * (1 - 0.6 * ramp(1.3, 1.5, t)), wob: 0 });
      ring(P, FACE[0], FACE[1], t - 1.05, 170, HOT);
    }, cam);
    for (const [col, k] of [[dark ? HOT : [0.3, 1.3, 0.55], 1.07], [[0.3, 1.3, 0.55], 1.03], [dark ? DARK : [1.05, 1.5, 1.15], 1]]) F.cels((P) => shape(flat(P, col, { a1: lit }), swell * k, grow), cam);
    F.cels((P) => { if (dark) eyes(P, swell); dust(P, t, HOT, 40, 3); }, cam);
  }
  if (t >= SNAP - 0.004 && t < TEAR - 0.004) {
    jump(F, t, 0, 1, 0, 1, 0);
    // the first of the three frames still holds him, a thin line in the white
    if (t < SNAP + 0.02) {
      F.cels((P) => shape(flat(P, "#6e8a7a", { inkW: 9 }), 1.7, 1), cam);
      F.cels((P) => shape(flat(P, [0.95, 1, 0.97], { inkW: 0 }), 1.7, 1), cam);
    }
    return { ...PLAIN, bars: 0.085 };
  }
  if (t >= TEAR - 0.004) {
    // the white tears open from the middle, and the same shape comes at the lens until there is only its black
    const s = mix(1.15, 1.75, outCubic(ramp(TEAR, 1.8, t))) * (1 + 7.5 * inCubic(ramp(1.74, 1.96, t)));
    jump(F, t, mix(420, 900, ramp(TEAR, 2, t)), 1, 0.85, 1, 90 + 1900 * ramp(TEAR - 1 / 24, 1.82, t) ** 2);
    F.cels((P) => shape(flat(P, [0.35, 0.55, 0.9], { a1: 0.5 }), s * 1.04, 1), cam);
    F.cels((P) => shape(flat(P, DARK), s, 1), cam);
    F.cels((P) => eyes(P, s), cam);
    return { ...LOOK, bloom: 0.4, vig: 0.45, zoomBlur: 0.12 * smooth(1.76, 1.96, t), zoomAt: [0.5, 0.56], fade: 0, flash: smooth(1.9, 1.96, t), flashC: [0.012, 0.012, 0.03] };
  }
  if (t < 0.3) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
  return { ...LOOK, bars: 0.085 * smooth(0.5, 1.1, t), vig: 0.45 * k, zoomBlur: 0.07 * Math.max(0, 1 - Math.abs(t - 1.42) * 9), zoomAt: [0.5, 0.56] };
}
