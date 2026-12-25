// Cast sheet for the Ultra Instinct seal: second n shows drawing n. The portrait, the gathering at the hip, the eyes, the walk.
import { head } from "../cast/instinct-seal.js";
import * as B from "../cast/instinct-seal-2.js";
import { hash } from "../fx.js";
import { glsl } from "../gl.js";

export const dur = 4;
export const fps = 24;

// uB: centre x, foot y, half width at the foot, strength
const AURA = glsl`
float flame(vec2 p, float grow, float seed) {
  float h = (uB.y - p.y) / 900.;                                   // 0 at the foot, 1 near the tip
  vec2 q = vec2((p.x - uB.x) * .011, p.y * .0052 + uT * 2.2);
  float lick = fbm(q * 1.3 + seed) - .5, tear = ridge(vec2(q.x * 1.7, q.y * 1.4) + seed + 9.) - .45;
  float w = uB.z * grow * (1. - .42 * clamp(h, 0., 1.) * clamp(h, 0., 1.) - .1 * h);
  return abs(p.x - uB.x + 90. * lick * (.4 + h)) - w - 150. * tear * (.45 + h);
}
void main() {
  vec2 p = sheet();
  float haze = fbm(p * .004 + vec2(0, uT * .5));
  vec3 col = mix(vec3(.018, .016, .055), vec3(.07, .045, .17), smoothstep(.3, .8, haze) * smoothstep(900., 100., abs(p.x - uB.x)));
  float d2 = flame(p, 1.38, 3.);
  col = mix(col, vec3(.16, .11, .42), smoothstep(2., -2., d2) * uB.w);
  col = mix(col, vec3(.42, .3, .85), smoothstep(7., 3., abs(d2)) * .8 * uB.w);
  float d = flame(p, 1., 0.);
  float streak = fbm(vec2((p.x - uB.x) * .045 + 6. * fbm(p * .006), p.y * .0042 + uT * 3.4));
  vec3 in_ = mix(vec3(.16, .2, .52), vec3(.3, .42, .86), step(.52, streak));
  in_ = mix(in_, vec3(.55, .66, 1.), step(.66, streak) * smoothstep(-170., -20., d));
  in_ = mix(in_, vec3(.62, .72, 1.), smoothstep(-62., -12., d) * step(.44, streak));
  in_ = mix(in_, vec3(.11, .12, .34), smoothstep(-130., -330., d) * .75);        // calm and dark behind the figure
  col = mix(col, in_, smoothstep(1.5, -1.5, d) * uB.w);
  col = mix(col, vec3(.92, .95, 1.), smoothstep(10., 6., abs(d + 3.)) * uB.w);    // the hard silver edge
  col += vec3(.2, .24, .55) * exp(-max(d, 0.) / 60.) * step(0., d) * uB.w;
  col *= .84 + .3 * fbm(p * vec2(.3, .05));                                        // dry brush on paper
  col *= .95 + .1 * noise(p * .7);
  o = vec4(col, 1);
}`;

const SPARKS = glsl`
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int L = 0; L < 3; L++) {
    float s = 74. + 60. * float(L); vec2 q = p + vec2(16. * sin(uT * .9 + float(L) + p.y * .008), uT * (190. + 90. * float(L)));
    vec2 i = floor(q / s), h = hash2(i + float(L) * 37.); if (h.x > .3) continue;
    vec2 r = (q / s - i - .5 - (h - .5) * .5) * s;
    float z = (.8 + 1.4 * hash(i + 4.)) * (1. + .4 * float(L)), len = h.y < .45 ? 1. : 2. + 9. * (h.y - .45), d = length(r * vec2(1., 1. / len));
    if (hash(i + 8.) > .9) z *= 2.6;
    c += smoothstep(z, z * .2, d) * vec3(1.5, 1.7, 2.3) + vec3(.2, .22, .6) * exp(-d / (z * 2.2)) * .5;
  }
  o = vec4(c * uK, 0);
}`;

// uB: centre x, the floor line, half width of the column, -
const PILLAR = glsl`
void main() {
  vec2 p = sheet(); float x = p.x - uB.x, hz = uB.y;
  float n = fbm(vec2(p.x * .012, p.y * .004 + uT * 2.6)), w = uB.z * (1. + .1 * (fbm(vec2(p.y * .009 + uT * 3., 2.)) - .5) * 3. + .5 * smoothstep(hz - 260., hz, p.y) * smoothstep(hz + 90., hz, p.y));
  float d = abs(x) - w - 46. * (n - .5);
  vec3 col = mix(vec3(.012, .01, .04), vec3(.07, .05, .18), smoothstep(.35, .8, fbm9(p * vec2(.0028, .0046) + vec2(0, uT * .2))));
  col += vec3(.16, .14, .5) * exp(-max(d, 0.) / 150.);
  float s = fbm(vec2(x * .05, p.y * .0035 + uT * 4.));
  vec3 in_ = mix(vec3(.3, .34, .82), vec3(.52, .64, 1.), step(.45, s));
  in_ = mix(in_, vec3(.86, .9, 1.), step(.62, s) + smoothstep(-.55 * w, -.95 * w, d) * .6);
  in_ = mix(in_, vec3(1.), smoothstep(-.82 * w, -w, d));
  col = mix(col, vec3(.42, .26, .86), smoothstep(46., 40., d));
  col = mix(col, in_, smoothstep(2., -2., d));
  col = mix(col, vec3(.95, .97, 1.), smoothstep(8., 4., abs(d)));
  // the arena floor, cracked, lit from the foot of the column, and the shock rings on it
  if (p.y > hz) {
    vec2 g = vec2(x, 190.) / (p.y - hz + 24.);
    float r = length(vec2(x, (p.y - hz) * 4.2));
    vec3 f = mix(vec3(.02, .016, .05), vec3(.2, .2, .5), exp(-r / 520.));
    f = mix(f, vec3(.015, .01, .035), step(.8, ridge(g * 1.3)));
    f += vec3(.4, .5, 1.) * (smoothstep(16., 8., abs(r - w * 1.5)) * .7 + smoothstep(12., 6., abs(r - w * 2.5)) * .4);
    col = mix(f, col, smoothstep(70., 0., p.y - hz) * smoothstep(20., -20., d));
  }
  col *= .84 + .3 * fbm(p * vec2(.3, .05));
  o = vec4(col, 1);
}`;

export const load = async (F) => { for (const [k, v] of Object.entries({ UI_AURA: AURA, UI_SPARKS: SPARKS, UI_PILLAR: PILLAR })) F.shader(k, v); };

// the frame of a fighter: wider than the head by far, and the shoulders up
const broad = (x, y) => [640 + (x - 640) * 1.2, 398 + (y - 478) * 1.05];
// the same chest turned three quarters: the near side full, the far side short
const turned = (x, y) => [676 + (x - 640) * (x < 640 ? 1.04 : 0.74), y];
const LOOK = { bloom: 0.55, knee: 0.93, vig: 0.55, grain: 0.04, fringe: 0.006, bars: 0.085 };

function portrait(F, t) {
  const cam = { x: 640, y: 244, zoom: 1.36 };
  F.sky("UI_AURA", { t, b: [640, 760, 430, 1], ...cam, zoom: 1 });
  F.sky("UI_SPARKS", { t, blend: "add", ...cam });
  F.cels((P) => { P.with(broad, () => { B.neck(P); B.chest(P); B.shoulders(P); }); head(P, { t, pitch: 0.05, dy: 4 }); }, cam);
  return LOOK;
}

function gathering(F, t) {
  const cam = { x: 606, y: 388, zoom: 0.93, roll: 0.03 };
  F.sky("UI_AURA", { t, b: [690, 900, 390, 1], x: 640, y: 360 });
  F.sky("UI_SPARKS", { t, blend: "add", ...cam });
  F.cels((P) => {
    P.with(turned, () => { B.neck(P); B.chest(P); B.shoulders(P, { noArms: true }); });
    // the near shoulder, then the head over both
    B.arm(P, (p) => p.map(([x, y, ...r]) => [x + 22, y, ...r]));
    head(P, { t, yaw: 0.4, pitch: 0.1, roll: 0.04, dx: 8, dy: 6, wind: 1.6 });
    B.gather(P, { t });
  }, cam);
  F.sky("UI_SPARKS", { t: t + 3, k: 0.5, blend: "add", ...cam, zoom: 0.7 });
  return { ...LOOK, bloom: 0.75 };
}

function eyes(F, t) {
  const cam = { x: 640, y: 200, zoom: 3.3 };
  F.sky("UI_AURA", { t, b: [640, 760, 430, 1], zoom: 2.2, y: 220 });
  F.cels((P) => head(P, { t, wind: 0.8, whisk: 0.55 }), cam);
  F.cels((P) => {
    // the light catching the eyes
    const star = (x, y, r) => P.fill(Array.from({ length: 8 }, (_, i) => { const d = i % 2 ? r * 0.14 : r * (i % 4 ? 0.55 : 1); return [x + d * Math.cos(i * 0.785), y + d * Math.sin(i * 0.785), 1]; }), { col: [1.5, 1.7, 2.4], add: 0.8, wob: 0 });
    star(562, 195, 17); star(718, 195, 17);
  }, cam);
  F.sky("UI_SPARKS", { t, k: 0.8, blend: "add", x: 640, y: 360, zoom: 0.9 });
  return { ...LOOK, bars: 0.14, bloom: 0.5, vig: 0.7 };
}

// seen whole, his trunk is shorter than the bust draws it
const short = (x, y) => [x, y > 420 ? 420 + (y - 420) * 0.84 : y];
function walk(F, t) {
  const cam = { x: 748, y: 474, zoom: 0.69 };
  F.sky("UI_PILLAR", { t, b: [640, 800, 300, 0], ...cam });
  F.sky("UI_SPARKS", { t, blend: "add", zoom: 1.3 });
  F.cels((P) => {
    // slabs of the broken ring thrown up round him, lit by the pillar
    const stone = (x, y, r, i) => {
      const a = hash(i + 2) * 6, s = x < 640 ? 1 : -1, q = [0, 1.2, 2.3, 3.5, 4.9].map((v, k) => [x + r * (0.7 + 0.6 * hash(i * 5 + k)) * Math.cos(v + a), y + r * 0.8 * (0.7 + 0.6 * hash(i * 7 + k)) * Math.sin(v + a), 1]);
      P.fill(q, { col: "#342a6e", ink: "#06040c", inkW: 4.5, rim: "#b4d0ff", rimW: Math.max(5, r * 0.16), rimDir: [s * 0.8, -0.6] });
      P.fill([q[0], q[1], [x, y, 1], q[4]], { clip: q, col: "#130c34", a1: 0.85 });
      P.line([q[1], [x, y], q[3]], [0, 3, 0], "#5a58b0", { clip: q });
    };
    [[150, 850, 130], [360, 900, 60], [1160, 860, 150], [990, 900, 58], [180, 620, 46], [300, 380, 22], [1110, 660, 34], [250, 700, 34], [1040, 760, 46], [110, 330, 18], [1230, 540, 24], [400, 820, 26]].forEach(([x, y, r], i) => stone(x, y, r, i));
    // cracks running out from under him
    for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5, x = 640 + u * 420; P.line([[x, 800], [x + u * 300 + 40 * (hash(i) - 0.5), 850 + 30 * hash(i + 1)], [x + u * 800, 930]], [0, 7, 0], "#8fa8ff", { a1: 0.7 }); }
    // mid-step: the near knee forward and low, the hips and shoulders turned against each other
    P.with(short, () => {
      const twist = (x, y) => [640 + (x - 640) * 1.08, y + (x - 640) * 0.06];
      P.with(twist, () => { B.neck(P); B.chest(P); B.shoulders(P); });
      B.legs(P);
      P.with(twist, () => B.forearms(P));
    });
    head(P, { t, open: 0.4, pitch: 0.12, roll: -0.11, dx: -16, dy: 8, wind: 1.8 });
  }, cam);
  F.cels((P) => B.fist(P));
  F.sky("UI_SPARKS", { t: t + 5, k: 0.45, blend: "add", zoom: 0.8 });
  return { ...LOOK, bloom: 0.7, knee: 0.95 };
}

export function draw(F, t) {
  F.jolt = [0, 0];
  F.begin([0.02, 0.02, 0.06, 1]);
  F.end({ t, ...[portrait, gathering, eyes, walk][Math.min(3, Math.floor(t))](F, t) });
}
