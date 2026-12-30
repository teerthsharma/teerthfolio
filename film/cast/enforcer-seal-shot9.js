// 9, one huge place: he walks away from us down a wet street through film frames that certify green one by one. Light: the frames.
import { back, GREEN, LOOK, rain } from "./enforcer-seal-kit.js";
import { oval, TEAL } from "./enforcer-seal.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { glsl } from "../gl.js";
import { outBack, ramp, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

const VX = 640, VY = 262, GY = 330, SPEED = 1.35, GAP = 0.62;
// the street in one-point perspective: two walls at +-600, a wet floor GY below the eye. uB.x: metres walked, uB.y: green on the floor
export const STREET = glsl`
vec3 wall(vec2 q, float walked, float soft) {
  float z = 600. / max(abs(q.x), 1.), a = z + walked, side = step(0., q.x), blk = floor(a * 1.15) + side * 37., wy = q.y * z;
  float roof = -(300. + 560. * hash(vec2(blk, 2.)));
  vec3 sky = mix(vec3(.01, .03, .05), vec3(.05, .23, .26), smoothstep(-300., 20., q.y));
  sky += vec3(.02, .1, .11) * fbm(q * vec2(.004, .011) + vec2(walked * .1, 0.));
  vec2 g = vec2(a * 9., wy / 46.), id = floor(g) + vec2(side * 91., 0.), f = fract(g);
  float win = step(.76, hash(id + blk)) * step(.22, f.x) * step(f.x, .78) * step(.28, f.y) * step(f.y, .72);
  vec3 b = mix(vec3(.012, .045, .062), vec3(.02, .085, .1), hash(vec2(blk, 5.)));
  b *= .6 + .4 * smoothstep(.0, .06, fract(a * 1.15));
  b += win * mix(vec3(.06, .5, .55), vec3(.45, .85, .8), hash(id + 3.)) * (.25 + .6 * hash(id + 9.));
  float u = fract(a * 1.15), sign_ = step(.55, hash(vec2(blk, 8.))) * step(.42, u) * step(u, .5) * step(-230., wy) * step(wy, 60.);
  float cells = step(.2, fract(wy / 58.)) * (.55 + .45 * step(.3, hash(vec2(floor(wy / 58.), blk))));
  b += sign_ * cells * mix(vec3(.1, 1.1, 1.0), vec3(.15, .45, 1.1), step(.7, hash(vec2(blk, 9.))));
  b += exp(-abs(wy - 150.) / 14.) * vec3(.05, .5, .5) * step(.3, fract(a * 2.3));
  float in_ = smoothstep(roof - soft * z, roof + soft * z, wy);
  vec3 c = mix(sky, b, in_);
  return mix(c, vec3(.05, .24, .25), smoothstep(1.6, 9., z) * .85);
}
void main() {
  vec2 p = sheet(), q = p - vec2(640, 262); float walked = uB.x;
  float base = 330. * abs(q.x) / 600.;
  vec3 c;
  if (q.y < base) c = wall(q, walked, 2.);
  else {
    float z = 330. / max(q.y, 1.); vec2 w = vec2(q.x * z, z + walked);
    float rip = noise(vec2(w.x * .05, w.y * 14.)) - .5;
    vec2 m = vec2(q.x + 26. * rip * q.y / 300., 2. * base - q.y);
    m.y += 14. * (noise(vec2(q.x * .05, q.y * .3 - uT * 4.)) - .5);
    c = wall(m, walked, 14.) * vec3(.42, .55, .55) * smoothstep(620., 100., q.y - base);
    c += vec3(.004, .02, .026);
    float puddle = smoothstep(.45, .7, fbm(w * vec2(.008, 2.2)));
    c = mix(c, c * .55, puddle * .6);
    c += vec3(.02, .16, .1) * uB.y * exp(-abs(q.x) / 420.) * (.4 + .6 * smoothstep(.4, .9, noise(vec2(q.x * .008, w.y * 7.))));
    float line = smoothstep(14., 4., abs(abs(w.x) - 250.)) * step(.5, fract(w.y * 1.6)); c += vec3(.05, .3, .26) * line * .6;
    for (int i = 0; i < 2; i++) { vec2 g = vec2(w.x / 90., w.y * 3.) * (1. + float(i) * .6), id = floor(g); float ph = fract(uT * 1.7 + hash(id));
      vec2 r = (fract(g) - .5 - (hash2(id + 7.) - .5) * .5) * vec2(1., 1.1); float d = length(r);
      c += vec3(.3, .75, .7) * smoothstep(.05, .0, abs(d - ph * .42)) * (1. - ph) * step(.55, hash(id + 2.)) * .35 * smoothstep(20., 120., q.y); }
  }
  c += vec3(.05, .3, .26) * exp(-length(q * vec2(.8, 1.5)) / 150.);
  vec2 wv = p - vec2(1150, 118); float pane = max(abs(wv.x) - 30., abs(wv.y) - 42.);
  c = mix(c, vec3(1.25, .66, .2) * mix(.4, 1., smoothstep(1., 3.5, abs(wv.x)) * smoothstep(1., 3.5, abs(wv.y + 8.))), smoothstep(2., -2., pane));
  c += vec3(.5, .22, .04) * exp(-max(pane, 0.) / 36.) * step(0., pane);
  for (int l = 0; l < 2; l++) { float s = l == 0 ? 1. : .55; vec2 r = vec2(p.x + p.y * .16, p.y) * vec2(.16, .011) / s; float col = floor(r.x);
    r.y -= uT * (9. + 4. * hash(vec2(col, 7.))) / s + hash(vec2(col, 1.)) * 20.;
    c += vec3(.25, .6, .66) * step(.72, hash(vec2(col, floor(r.y)))) * smoothstep(.0, .9, fract(r.y)) * smoothstep(.16, .02, abs(fract(r.x) - .5)) * (l == 0 ? .2 : .3); }
  o = vec4(c, 1);
}`;

const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
// one frame of film standing across the street: sprocket holes up both posts, a tick on the rail. lit 0..1, pop: the tick's age
function gate(P, z, lit, pop) {
  const s = 1 / z, at = (u, v) => [VX + u * s, VY + v * s], fade = 1 - smooth(3.4, 4.8, z);
  const W = 540, T = -310, B = GY, w = 62, rect = (x0, y0, x1, y1) => box(...at(x0, y0), ...at(x1, y1));
  const a = fade, dark = { col: "#03131a", a1: 0.92 * a, wob: 0 }, glow = mixc("#1c4a52", GREEN, lit);
  for (const [x0, y0, x1, y1] of [[-W - w, T - w, -W, B], [W, T - w, W + w, B], [-W, T - w, W, T]]) P.fill(rect(x0, y0, x1, y1), dark);
  for (const u of [-W, W]) for (let i = 0; i < 9; i++) {
    const v = T + 30 + i * 68, x = u < 0 ? u - w + 14 : u + 14;
    P.fill(rect(x, v, x + 34, v + 38), { col: glow, a1: a * (0.4 + 0.6 * lit), wob: 0 });
  }
  const frame = [[...at(-W, B), 1], [...at(-W, T), 1], [...at(W, T), 1], [...at(W, B), 1]];
  P.line(frame, Array(4).fill(Math.min(30, 9 * s)), glow, { a1: a, wob: 0 });
  P.line(frame, Array(4).fill(Math.min(70, 46 * s)), GREEN, { a1: 0.22 * lit * a, add: 1, soft: Math.min(40, 24 * s), wob: 0 });
  P.line([[...at(-W - w, B), 1], [...at(-W - w, T - w), 1], [...at(W + w, T - w), 1], [...at(W + w, B), 1]], Array(4).fill(Math.min(10, 4 * s)), glow, { a1: 0.6 * a, wob: 0 });
  if (lit > 0) {
    const k = outBack(ramp(0, 0.22, pop)), c = at(W - 130, T + 90), r = 58 * s * k, ring = r * (1.3 + 2.4 * ramp(0, 0.4, pop));
    P.line([...oval(c[0], c[1], ring), [c[0] + ring, c[1]]], [3, 3], GREEN, { a1: a * (1 - ramp(0.1, 0.4, pop)), wob: 0 });
    const tick = [[c[0] - r * 0.85, c[1], 1], [c[0] - r * 0.2, c[1] + r * 0.65, 1], [c[0] + r, c[1] - r * 0.75, 1]];
    P.line(tick, [22 * s, 26 * s, 12 * s], "#03131a", { a1: a, wob: 0 });
    P.line(tick, [11 * s, 15 * s, 6 * s], "#eafff2", { a1: a, wob: 0 });
    for (let i = 0; i < 6; i++) { const u = -W + 60 + i * 44; P.line([at(u, T - w / 2), at(u + 22, T - w / 2)], [Math.min(18, 10 * s), Math.min(18, 10 * s)], GREEN, { a1: a * ramp(i * 0.025, i * 0.025 + 0.05, pop), wob: 0 }); }
  }
}

// the long coat below the kit's shoulders, two hind flippers that step, and two sleeves that swing
function legs(P, step, rim) {
  const sway = 30 * Math.sin(step * Math.PI);
  for (const m of [-1, 1]) {
    const up = Math.max(0, m * Math.sin(step * Math.PI)), x = 640 + m * 120, y = 1150 - 84 * up;
    P.fill([[x - 46, y - 130], [x + 46, y - 130], [x + 40, y + 6], [x + m * 150, y + 44 - 20 * up, 1], [x + m * 84, y + 56], [x + m * 116, y + 92 - 20 * up, 1], [x - m * 24, y + 66], [x - 44, y + 4]],
      { col: "#6a7182", col2: "#20232f", grad: [x, y - 60, x, y + 60], hard: 0.55, ink: INK, inkW: 6 });
    P.line([[x + m * 30, y + 10], [x + m * 116, y + 44 - 20 * up]], [0, 10, 0], "#c9fff0", { a1: 0.9 });
    P.line([[x + m * 14, y + 34], [x + m * 80, y + 76 - 20 * up]], [0, 6, 0], INK);
  }
  const coat = [[356, 700], [924, 700], [904, 850], [922, 940], [986 + sway, 1112], [826 + sway * 1.3, 1082, 1], [728 + sway, 1124], [650 + sway * 0.6, 966, 1], [556 + sway, 1122], [426 + sway * 1.3, 1086, 1], [294 + sway, 1114], [358, 940], [376, 850]];
  P.fill(coat, { col: "#171e2e", col2: "#04060c", grad: [460, 760, 760, 1060], hard: 0.55, tex: 0.22, ink: INK, inkW: 6 });
  P.line([[378, 790], [376, 860], [358, 940], [298 + sway, 1108]], [9, 12, 10, 3], rim);
  P.line([[902, 790], [904, 860], [922, 940], [982 + sway, 1108]], [6, 8, 7, 2], rim, { a1: 0.8 });
  for (const q of [[[500, 860], [470, 960], [446 + sway, 1070]], [[780, 860], [812, 960], [840 + sway, 1070]], [[584, 900], [576, 990], [546 + sway, 1080]], [[700, 900], [712, 990], [754 + sway, 1080]]]) P.line(q, [0, 11, 0], "#000207", { a1: 0.85 });
}
function arms(P, step, rim) {
  for (const m of [-1, 1]) {
    const sw = m * Math.sin(step * Math.PI), at = (dx, y) => [640 + m * (dx + 16 * sw * ((y - 480) / 400)), y - 26 * Math.max(0, sw) * ((y - 480) / 400)];
    P.fill([at(280, 462), at(378, 500), at(408, 640), at(414, 790), at(402, 884), at(318, 892), at(306, 760), at(288, 640), at(246, 540)], { col: "#1b2335", col2: "#05070e", grad: [640 + m * 260, 480, 640 + m * 400, 800], hard: 0.55, tex: 0.22, ink: INK, inkW: 6 });
    P.line([at(290, 470), at(374, 510), at(406, 640), at(412, 790), at(402, 872)], [4, 10, 10, 8, 3], rim, { a1: m < 0 ? 1 : 0.85 });
    P.fill([at(320, 880), at(400, 876), at(406, 894), at(318, 906)], { col: "#e8f2f4", col2: "#61728a", grad: [...at(320, 880), ...at(400, 900)], hard: 0.6, ink: INK, inkW: 4 });
    P.fill([at(326, 900), at(396, 892), at(418, 946), [...at(440, 1016), 1], at(384, 990), at(356, 1004), at(330, 960)], { col: "#8a909d", col2: "#2a2d3a", grad: [...at(330, 900), ...at(430, 1000)], hard: 0.55, ink: INK, inkW: 5 });
    for (const q of [[at(366, 952), at(380, 986)], [at(390, 946), at(420, 992)]]) P.line(q, [0, 6, 0], INK);
  }
}
// from behind he is still a seal: the whiskers stand out past the hair, and the rain hangs on them
function whiskers(P, t) {
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++) {
    const sw = 6 * Math.sin(t * 5 + i + m), tip = [640 + m * (268 - 14 * i), 322 + 34 * i + sw];
    P.line([[640 + m * 128, 322 + 14 * i], [640 + m * 196, 304 + 24 * i], tip], [6, 4, 1], "#e8fff8", { a1: 0.95 });
    const fall = (t * 1.6 + i * 0.37 + (m > 0 ? 0.5 : 0)) % 1, x = tip[0] - m * 6, y = tip[1] + 12 + 70 * fall * fall;
    P.fill([[x, y - 18, 1], [x + 8, y], [x, y + 8], [x - 8, y]], { col: "#dcfffa", a1: 1 - fall * 0.6, wob: 0 });
  }
}

// all of him from behind, in the kit's sheet coordinates: crown near y 66, soles near 1220. step: the walk's phase
export function walker(P, t, step, rim) {
  legs(P, step, rim);
  P.with((x, y) => [640 + (x - 640) * (1 - 0.3 * smooth(470, 800, y)), y, 1], () => back(P, { t, rim }));
  P.line([[452, 806], [546, 822], [640, 826], [734, 822], [828, 806]], [6, 14, 14, 14, 6], "#242f48", { wob: 0 });
  P.line([[456, 798], [640, 816], [824, 798]], [1, 4, 1], rim, { a1: 0.6 });
  for (const x of [566, 714]) P.fill(oval(x, 822, 11), { col: "#8493a6", col2: "#1c2433", grad: [x - 8, 814, x + 8, 830], hard: 0.6, ink: INK, inkW: 3 });
  arms(P, step, rim);
  whiskers(P, t);
}

export function shot9(F, t) {
  if (!F.air.US9_STREET) F.shader("US9_STREET", STREET);
  const walked = SPEED * t, out = smooth(-0.1, 1.6, t), step = twos(t) * 2.1, bob = Math.abs(Math.sin(step * Math.PI));
  // his size, and where his hind flippers meet the street
  const k = mix(0.96, 0.41, out), foot = mix(1215, 540, out), zh = GY / Math.max(40, foot - VY);
  const cam = { x: 640 + 6 * Math.sin(step * Math.PI), y: 360 - 5 * bob, zoom: 1.04, roll: mix(-0.035, 0.012, smooth(0, 2, t)) };
  // the frames come toward us, and each lights in its turn: one every third of a second
  const gates = Array.from({ length: 12 }, (_, i) => {
    const at = -0.16 + i * 0.34, z = 1.4 + GAP * i - walked;
    return { z, lit: smooth(at, at + 0.07, t), pop: t - at };
  }).filter((g) => g.z > 0.3 && g.z < 4.8).reverse();
  const green = Math.min(1, gates.reduce((a, g) => a + g.lit, 0) / 4);
  const pulse = Math.max(0, ...gates.map((g) => g.lit * Math.max(0, 1 - Math.abs(g.z - zh) * 4.5)));
  F.sky("US9_STREET", { t, b: [walked, green, 0, 0], ...cam });
  F.cels((P) => {
    P.fill(oval(VX, VY + 30, 190, 150), { col: [0.08, 0.42, 0.28], add: 1, soft: 140, a1: 0.6, wob: 0 });
    for (const g of gates) if (g.z >= zh) gate(P, g.z, g.lit, g.pop);
  }, cam);
  const rim = mixc(TEAL, GREEN, 0.5 + 0.5 * green);
  const place = (x, y) => [640 + (x - 640) * k + 9 * k * Math.sin(step * Math.PI), foot + (y - 1220) * k - 22 * bob * k, k];
  // him in the wet floor
  F.cels((P) => {
    P.fill(oval(640, foot - 520 * k, 560 * k, 600 * k), { col: [0.05, 0.3, 0.2], add: 1, soft: 300 * k, a1: 0.45 + 0.55 * pulse, wob: 0 });
    P.fill(oval(640, foot + 2, 340 * k, 30 * k), { col: "#000000", a1: 0.75, soft: 24 * k, wob: 0 });
    for (let i = 0; i < 14; i++) { const y = foot + 6 + i * 13, w = (170 - i * 8) * k * 1.8, x = 640 + 16 * Math.sin(t * 7 + i * 1.7); P.line([[x - w, y], [x + w, y]], [0, 8 * k, 0], "#010409", { a1: 0.8 * (1 - i / 15), wob: 0 }); if (i % 3 === 1) for (const m of [-1, 1]) P.line([[x + m * w * 0.7, y + 4], [x + m * w * 1.15, y + 4]], [0, 4 * k, 0], rim, { a1: 0.5 * (1 - i / 15), wob: 0 }); }
  });
  F.cels((P) => P.with(place, () => {
    walker(P, t, step, rim);
    for (const q of [[[552, 396], [470, 432], [360, 462]], [[552, 48, 1], [568, 90], [524, 116], [488, 170], [476, 232], [438, 324, 1]]]) P.line(q, [0, 9, 0], "#dfffee", { a1: 0.35 + 0.65 * pulse });
    if (pulse > 0) for (const q of [[[552, 396], [470, 432], [360, 462]], [[728, 396], [810, 432], [920, 462]], [[552, 48, 1], [568, 90], [524, 116], [488, 170], [476, 232], [438, 324, 1]], [[736, 52, 1], [734, 98], [780, 130], [802, 186], [810, 244], [848, 322, 1]]]) P.line(q, [0, 26, 0], [0.5, 1.5, 0.9], { add: 0.8, a1: pulse, soft: 7, wob: 0 });
  }));
  F.cels((P) => { for (const g of gates) if (g.z < zh) gate(P, g.z, g.lit, g.pop); }, cam);
  F.cels((P) => {
    rain(P, t, 80, 0.38, { seed: 13 });
    for (let i = 0; i < 7; i++) { const u = (hash(i + 8) + t * (0.35 + 0.3 * hash(i))) % 1, x = i % 2 ? 1300 - 260 * hash(i + 2) : -20 + 260 * hash(i + 3), y = -60 + 640 * u, r = 10 + 24 * hash(i + 5); P.fill(oval(x, y, r * 0.8, r), { col: i % 3 ? "#7fe8d8" : "#ffd29a", a1: 0.14, soft: 4, add: 0.6, wob: 0 }); }
  });
  return { ...LOOK, bloom: 0.55 };
}
