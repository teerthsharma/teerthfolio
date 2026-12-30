// 9, one huge place: his coat sweeps past the lens and opens on the green street; then low behind him as the certified frames pass over.
import { BACK, GREEN, LOOK, rain, sealBack } from "./enforcer-seal-kit.js";
import { oval, TEAL } from "./enforcer-seal.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { glsl } from "../gl.js";
import { outBack, ramp, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

const VX = 640, VY = 262, GY = 330, SPEED = 1.35, CUT = 0.8;
// the street in one-point perspective: two walls at +-600, a wet floor GY below the eye. uB.x: metres walked, uB.y: green on the floor,
// uB.z: the floor gives back straight upright smears and nothing else, uB.w: the line under which it is dark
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
  else if (uB.z > .5) {
    vec2 m = vec2(q.x, 2. * base - q.y);
    c = (wall(m, walked, 30.) + wall(m + vec2(0, 50), walked, 30.) + wall(m + vec2(0, 120), walked, 30.)) * vec3(.14, .2, .2) * smoothstep(620., 60., q.y - base);
    c += vec3(.004, .02, .026) + vec3(.012, .1, .062) * uB.y * exp(-abs(q.x) / 380.) * (.3 + .9 * smoothstep(.45, .8, noise(vec2(q.x * .035, 3.))));
  } else {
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
  if (uB.w > 0.) c *= 1. - .82 * smoothstep(uB.w - 40., uB.w + 30., p.y);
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

// from behind he is still a seal: the whiskers stand out past the hair, and the rain hangs on them
export function whiskers(P, t) {
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++) {
    const sw = 6 * Math.sin(t * 5 + i + m), tip = [640 + m * (268 - 14 * i), 322 + 34 * i + sw];
    P.line([[640 + m * 128, 322 + 14 * i], [640 + m * 196, 304 + 24 * i], tip], [6, 4, 1], "#e8fff8", { a1: 0.95 });
    const fall = (t * 1.6 + i * 0.37 + (m > 0 ? 0.5 : 0)) % 1, x = tip[0] - m * 6, y = tip[1] + 12 + 70 * fall * fall;
    P.fill([[x, y - 18, 1], [x + 8, y], [x, y + 8], [x - 8, y]], { col: "#dcfffa", a1: 1 - fall * 0.6, wob: 0 });
  }
}

// his coat, close enough to fill the lens, going by from left to right. x: its leading edge
function sweep(P, x) {
  const at = (u, v, k) => [x + u, v, ...(k ? [k] : [])], q = (l) => l.map(([u, v, k]) => at(u, v, k));
  const body = q([[-1900, -90, 1], [-70, -90], [40, 150], [96, 390], [30, 620], [130, 820, 1], [-1780, 820, 1], [-1960, 500], [-1850, 220]]);
  P.fill(body, { col: "#121b2b", col2: "#03050a", grad: [x - 1100, 0, x - 500, 700], hard: 0.3, tex: 0.35, ink: INK, inkW: 10 });
  const on = { clip: body, wob: 0 };
  // folds pulled by the throw, no two alike
  for (const [l, w] of [[[[-1620, -60], [-1500, 260], [-1700, 780]], 130], [[[-1240, -60], [-1420, 420], [-1300, 780]], 60], [[[-520, 300], [-300, 520], [-250, 780]], 150], [[[-240, -60], [-90, 220], [-120, 560]], 80]]) {
    P.line(q(l), [0, w, 0], "#010308", { ...on, soft: 24 });
    P.line(q(l.map(([u, v]) => [u - w * 0.55, v])), [0, 16, 0], "#1f4a52", on);
  }
  // the lapel, notched, its edge lit, and the pin of two linked rings on it
  const lapel = [[-1180, -80, 1], [-860, 40], [-540, 330], [-460, 470, 1], [-600, 450, 1], [-540, 570, 1], [-820, 800, 1], [-960, 420], [-1090, 160]];
  P.fill(q(lapel), { col: "#26314a", col2: "#070b14", grad: [x - 1100, 60, x - 640, 600], hard: 0.55, tex: 0.3, ink: INK, inkW: 10 });
  P.line(q(lapel.slice(0, 7)), [0, 12, 14, 12, 10, 9, 4], GREEN);
  for (const u of [-800, -728]) { const o = oval(...at(u, 300), 52, 52, 28); o.push(o[0]); P.line(o, [22, 22], INK, { wob: 0 }); P.line(o, [13, 13], "#e9c878", { wob: 0 }); }
  P.fill(q([[-1520, 440, 1], [-1190, 470, 1], [-1210, 540], [-1530, 512]]), { col: "#1b2436", col2: "#060a12", grad: [x - 1400, 440, x - 1350, 540], hard: 0.5, ink: INK, inkW: 8 });
  for (const v of [120, 330]) { P.fill(oval(...at(-330 - v * 0.2, v), 30), { col: "#8493a6", col2: "#141b29", grad: [x - 380, v - 30, x - 300, v + 30], hard: 0.6, ink: INK, inkW: 7 }); }
  P.line(q([[-70, -90], [40, 150], [96, 390], [30, 620], [130, 820]]), [8, 22, 30, 22, 8], GREEN);
  P.line(q([[-108, -90], [2, 150], [56, 390], [-8, 620], [88, 820]]), [3, 6, 8, 6, 3], "#e8fff2", { a1: 0.8 });
  P.line(q([[-1850, 220], [-1960, 500], [-1780, 820]]), [6, 18, 6], GREEN, { a1: 0.8 });
  for (let i = 0; i < 70; i++) { const [a, b] = at(-1800 * hash(i + 2), 720 * hash(i + 8)), r = 3 + 8 * hash(i + 4) ** 2; P.fill([[a, b - r * 2, 1], [a + r, b], [a, b + r], [a - r, b]], { col: "#c8fff0", a1: 0.55, wob: 0 }); }
}

// the street the frames cross: a frame comes at us every third of a second and lights as it comes near
const frames = (t, z0, step, speed, from) => Array.from({ length: 10 }, (_, i) => { const z = z0 + step * i - speed * (t - from); return { z, lit: smooth(1.62, 1.36, z), pop: (1.56 - z) / speed }; }).filter((g) => g.z > 0.3 && g.z < 4.8).reverse();

// 9a: far down the street, waddling away, while the coat that was at the lens goes by
function away(F, t) {
  const gates = frames(t, 1.75, 0.55, 1.35, 0), green = Math.min(1, gates.reduce((a, g) => a + g.lit, 0) / 3);
  const step = twos(t) * 2.3, k = 0.4 - 0.05 * t, foot = 600 - 18 * t, rock = 0.05 * Math.sin(step * Math.PI), bob = 9 * Math.abs(Math.sin(step * Math.PI));
  const cam = { x: 640, y: 350, zoom: 1.04 + 0.04 * t, roll: 0.012 };
  F.sky("US9_STREET", { t, b: [SPEED * t, green, 1, 575], ...cam });
  const rim = mixc(TEAL, GREEN, 0.5 + 0.5 * green);
  F.cels((P) => {
    P.fill(oval(VX, VY + 30, 190, 150), { col: [0.08, 0.42, 0.28], add: 1, soft: 140, a1: 0.6, wob: 0 });
    for (const g of gates) if (g.z >= 1) gate(P, g.z, g.lit, g.pop);
    // him in the wet floor: upright streaks only
    for (let i = 0; i < 9; i++) { const x = 640 + (i - 4) * 30, len = 50 + 70 * hash(i + 3); P.line([[x, foot + 4], [x, foot + len]], [9, 0], i % 3 ? "#010409" : rim, { a1: i % 3 ? 0.8 : 0.3, wob: 0 }); }
    P.with((x, y) => { const dx = (x - 640) * k, dy = (y - 1200) * k; return [640 + dx * Math.cos(rock) - dy * Math.sin(rock), foot - bob + dx * Math.sin(rock) + dy * Math.cos(rock), k]; }, () => { sealBack(P, { t, rim, sway: Math.sin(step * Math.PI) }); whiskers(P, t); });
    for (const g of gates) if (g.z < 1) gate(P, g.z, g.lit, g.pop);
  }, cam);
  F.cels((P) => { rain(P, t, 60, 0.34, { seed: 13 }); if (t < 0.6) sweep(P, 300 + 3700 * t); });
  return { ...LOOK, bloom: 0.55 };
}

// 9b: low behind him, cut at the hip; each frame passes overhead, lights his back from the crown down and shows its tick
function under(F, t) {
  const u = t - CUT, gates = frames(u, 1.72, 0.6, 1.5, 0), push = smooth(0, 1.2, u);
  const green = Math.min(1, gates.reduce((a, g) => a + g.lit, 0) / 3), pulse = Math.max(0, ...gates.map((g) => g.lit * Math.max(0, 1 - Math.abs(g.z - 1) * 2.4)));
  const cam = { x: 640, y: mix(206, 190, push), zoom: 1.02 + 0.03 * push, roll: -0.01 };
  F.sky("US9_STREET", { t, b: [SPEED * t, green, 1, cam.y + 205], ...cam });
  F.cels((P) => {
    P.fill(oval(VX, VY + 20, 220, 170), { col: [0.08, 0.42, 0.28], add: 1, soft: 160, a1: 0.6, wob: 0 });
    for (const g of gates) if (g.z >= 1.05) gate(P, g.z, g.lit, g.pop);
  }, cam);
  const k = 0.63 + 0.04 * push, breath = 4 * Math.sin(t * 4);
  const place = (x, y) => [640 + (x - 640) * k, 150 - 16 * push + (y - 48) * k + breath * (1 - y / 900), k];
  F.cels((P) => P.with(place, () => {
    const rim = mixc(TEAL, GREEN, 0.5 + 0.5 * green);
    sealBack(P, { t, rim, sway: 0.4 * Math.sin(t * 3) });
    whiskers(P, t);
    // the light of the frame going over, travelling down his back
    for (const g of gates) {
      const q = ramp(1.5, 0.55, g.z); if (q <= 0 || q >= 1) continue;
      const y = mix(40, 900, q), a = Math.sin(Math.PI * q);
      for (const clip of [BACK, [[640, 70], [520, 130], [480, 260], [508, 340], [772, 340], [800, 260], [760, 130]]])
        P.line([[330, y + 70], [640, y - 20], [950, y + 70]], [46, 70, 46], [0.2, 0.9, 0.5], { clip, add: 0.9, soft: 44, a1: 0.55 * a, wob: 0 });
    }
    for (const q of [BACK.slice(0, 6), BACK.slice(14).reverse()]) if (pulse > 0) P.line(q, [0, 22, 24, 22, 14, 0], [0.5, 1.5, 0.9], { add: 0.8, a1: pulse, soft: 8, wob: 0 });
  }));
  F.cels((P) => { for (const g of gates) if (g.z < 1.05) gate(P, g.z, g.lit, g.pop); }, cam);
  F.cels((P) => rain(P, t, 45, 0.28, { seed: 13 }));
  return { ...LOOK, bloom: 0.55 };
}

export function shot9(F, t) {
  if (!F.air.US9_STREET) F.shader("US9_STREET", STREET);
  return t < CUT ? away(F, t) : under(F, t);
}
