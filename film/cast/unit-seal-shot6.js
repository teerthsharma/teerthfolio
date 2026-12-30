// The flower opens, petal past petal, and rains: black spears without a sound, falling slowly because they are far and enormous;
// a few are gold.
import { angel } from "./unit-seal-enemy.js";
import { LOOK, spear } from "./unit-seal-kit.js";
import { glsl } from "../gl.js";
import { hash, outCubic, ramp, smooth } from "../fx.js";

// uK: how far down the rain has come. uB.x: how open the flower is
const RAIN = glsl`
const float HZ = 600.;
void main() {
  vec2 p = sheet(); vec3 col = vec3(0); float al = 0.;
  float e = length((p - vec2(752, 104)) * vec2(1., 1.12)), R = 420. + 620. * uB.x;
  float pulse = (smoothstep(10., 1., abs(e - R)) + .5 * exp(-abs(e - R) / 46.)) * (1. - uB.x) * smoothstep(0., .15, uB.x) * step(p.y, HZ);
  for (int L = 0; L < 3; L++) {
    float l = float(L), deep = l / 3.;
    float cw = L == 0 ? 24. : L == 1 ? 46. : 88., ch = cw * 5.6;
    vec2 q = p + vec2(p.y * -.06 + l * 137., -uT * cw * 1.3 + l * 61.);
    vec2 id = floor(q / vec2(cw, ch)), f = q - (id + .5) * vec2(cw, ch);
    f -= (hash2(id + l * 3.) - .5) * vec2(cw * .5, ch * .24);
    float cy = p.y - f.y, len = ch * .41, v = f.y / len, x = abs(f.x), hw = cw * .14;
    float come = smoothstep(0., 90., uK * (1000. + 260. * deep) - 120. - cy - 260. * hash(id + 5.));
    bool on = hash(id + l * 7.) < .46 - .08 * l && come > 0.;
    float gold = step(hash(id + 31. + l), .07);
    float soft = .7;
    if (on && abs(v) < 1.05) {
      float h = clamp((v - .52) / .48, 0., 1.);
      float blade = hw * pow(max(sin(3.14159 * pow(h, .8)), 0.), .75) * step(.52, v);
      float shaft = max(hw * .16, .55) * smoothstep(-1., -.4, v) * step(v, .6);
      float b = (v - .42) / .1, barb = step(abs(b), 1.) * smoothstep(soft, -soft, abs(x - hw * (.35 + .5 * (1. - b) * .5)) - hw * .13);
      float a = max(smoothstep(soft, -soft, x - max(blade, shaft)) * step(v, 1.), barb) * come;
      vec3 air = vec3(.42, .16, .25);
      vec3 s = mix(vec3(.004, .0, .012), air, pow(1. - deep, 1.7) * .55);
      s += vec3(.75, .35, .45) * smoothstep(1.8, .2, abs(f.x - max(blade, shaft) + 1.4)) * (.2 + .6 * deep) * step(f.x, hw) * step(0., f.x);
      vec3 au = mix(vec3(1.9, 1.15, .24), vec3(.8, .36, .14), 1. - deep);
      au = mix(au, vec3(2.6, 2.2, 1.1), smoothstep(hw * .5, 0., x) * step(.52, v));
      s = mix(s, au, gold);
      col = mix(col, s, a); al = max(al, a);
    }
    if (on && gold > 0.) {
      float gl = (exp(-length(f * vec2(1.6, .28)) / (cw * .17)) * .55 + exp(-x / (hw * .5 + 1.)) * smoothstep(-1.9, -.2, v) * step(v, .5) * .35) * come;
      col += vec3(1., .55, .08) * gl * (.45 + .55 * deep); al = max(al, gl * .35);
    }
    if (L == 1) {
      float keepIt = smoothstep(HZ - 26., HZ - 44., p.y); col *= keepIt; al *= keepIt;
    }
    {
      float fog = (.05 + .12 * smoothstep(.35, .75, fbm(p * vec2(.0035, .009) + vec2(l * 4.1, -uT * .05)))) * smoothstep(120., 560., p.y) * step(p.y, HZ) * smoothstep(0., .5, uK);
      col = mix(col, vec3(.2, .03, .065), fog); al = al + fog * (1. - al);
    }
  }
  if (p.y > HZ) {
    float y = p.y - HZ; vec2 r = vec2(p.x + 5. * (noise(vec2(p.x * .03, y * .3 - uT)) - .5), y);
    float g = step(.86, hash(vec2(floor(r.x / 21.), 3.))) * smoothstep(5., 0., abs(mod(r.x, 21.) - 10.5)) * step(.45, noise(vec2(floor(r.x / 21.), y * .25 - uT * 3.)));
    col = col * .3 + vec3(1.1, .62, .12) * g * exp(-y / 55.) * uK; al *= .3;
  }
  col += vec3(.62, .55, .62) * pulse;
  o = vec4(col, al);
}`;

const VEIL = glsl`
void main() {
  vec2 p = sheet();
  float a = uK * (.55 + .45 * smoothstep(.3, .7, fbm(p * vec2(.003, .008) - vec2(uT * .04, uT * .09)))) * smoothstep(700., 380., p.y);
  o = vec4(vec3(.16, .028, .07) * a, a);
}`;

// the nearer ranks, in the shape that will stop a metre from the lens: [x, y at the start, size, how far in the air]
const RANKS = [[118, 330, 0.2, 2], [262, 500, 0.14, 2], [446, 250, 0.22, 2], [590, 455, 0.12, 2], [872, 385, 0.19, 2], [1018, 520, 0.13, 2], [1196, 300, 0.21, 2], [336, 190, 0.38, 1], [1096, 372, 0.34, 1], [812, 130, 0.3, 1]];
const point = (P, x, y, s, gold) => spear(P, x, y, -Math.PI / 2 + 0.06, s, gold);

export function shot6(F, t) {
  if (!F.air.U6_RAIN) { F.shader("U6_RAIN", RAIN); F.shader("U6_VEIL", VEIL); }
  const k = ramp(0, 1.1, t), o = ramp(0, 0.95, t), bloom = 0.05 + 1.05 * (o * o * (3 - 2 * o));
  const cam = { x: 672, y: 318 + 36 * outCubic(k), zoom: 1.08 - 0.25 * outCubic(ramp(0, 1.25, t)) };
  // cut by three sides of the frame, its lowest point just over the roofs, and only ever growing
  const Rs = 678 + 66 * ramp(0, 1.1, t), foot = (580 - cam.y) * cam.zoom + 360 - 40;
  const O = [cam.x, cam.y + (foot - Rs - 360) / cam.zoom], size = [Rs / cam.zoom / 410, O[0] - 752, O[1] - 104];
  angel(F, t + 2.6 * bloom, { open: 1, bloom, size, roll: 0.36, cam });
  F.sky("U6_RAIN", { t: 2 + t, k: smooth(0.12, 1.05, t), b: [o, 0, 0, 0], blend: "over", ...cam });
  const come = smooth(0.1, 0.7, t);
  for (const depth of [2, 1]) {
    F.cels((P) => RANKS.forEach(([x, y, s, d], i) => { if (d === depth) point(P, x + 4 * t, y - 640 * (1 - come) * (0.6 + 0.7 * hash(i)) + (t - 0.6) * s * 330, s, i === 4 || i === 7); }));
    F.sky("U6_VEIL", { t, k: depth === 2 ? 0.3 : 0.08, blend: "over" });
  }
  F.cels((P) => point(P, 176 + 14 * t, -120 + 700 * outCubic(ramp(0.15, 1.5, t)), 0.9));
  return { ...LOOK, vig: 0.42, bloom: 0.6 };
}
