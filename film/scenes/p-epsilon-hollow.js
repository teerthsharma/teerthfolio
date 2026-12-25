// The Returner. The hollow opens under the pup; it falls in and lands a sorcerer, alone before a being the size of a galaxy. He is
// struck down, time winds back, he stands there again: day 1, day 2, day 9, then faster and faster. On day 57 all his earlier
// selves stand behind him, and their fifty-seven mandalas are one lens. The giant folds into one small sphere, and he goes home.
import * as H from "../cast/returner.js";
import * as V from "../cast/returner-void.js";
import * as M from "../cast/returner-magic.js";
import { at, basis, stand } from "../space.js";
import { act, burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";
import { strike } from "../strike.js";

export const dur = 20.4;
export const fps = 24;
const TAU = 6.283185, FR = 1 / 24;
const GROUND = [660, 600]; // where the pup touches the sand in the plates
const HITS = [[1.32, 10], [3.42, 7], [3.96, 12, 0.12], [4.5, 9], [5.3, 34, 0.2], [6.76, 18, 0.24], [7.02, 30, 0.12], [7.56, 16, 0.2], [7.82, 22, 0.16], [8.08, 36, 0.16], [8.79, 20, 0.12], [9.13, 16, 0.12], [9.6, 10, 0.1], [9.79, 14, 0.1], [14.2, 14, 0.5], [14.6, 44, 0.2], [15.42, 34, 0.3], [18.02, 6]];
// the two blows that get photography: his first death, and its face giving way
const STRIKES = [{ t: 5.3, x: 330, y: 450, k: 1.1, col: "#e0a4ff", ink: "#0a0220", flat: 0 }, { t: 15.42, x: 790, y: 190, k: 1.4, col: "#ffd9a0", ink: "#0a0220", cut: 0.34 }];

// the dock with its pup painted out: the pad's grey inside the pad, the sand below it
const EMPTY = `
uniform sampler2D uTex;
void main() {
  vec2 q = sheet(), uv = vec2(q.x / 1280., 1. - q.y / 720.);
  vec2 src = mix(vec2(q.x, clamp(q.y + 100., 655., 715.)), vec2(q.x, 436.), smoothstep(1.03, .97, length((q - vec2(657, 471)) / vec2(180, 72))));
  o = vec4(mix(texture(uTex, uv).rgb, texture(uTex, vec2(src.x / 1280., 1. - src.y / 720.)).rgb, smoothstep(1.08, .94, length((q - vec2(655, 540)) / vec2(108, 96)))), 1);
}`;
// the fall: walls of violet streaming away toward the point he came from, uB.xy, with rings of green time in them
const FALL = `
void main() {
  vec2 p = sheet() - uB.xy; float r = length(p), a = atan(p.y, p.x), d = log(max(r, 4.)) * 1.9;
  float z = d - uT * 5.2, tw = a + d * .55 + uT * .5; vec2 c = vec2(cos(tw), sin(tw));
  float n = fbm9(vec2(c * 2.2 + 5.) + vec2(z * .9, -z * .5)), s = noise(vec2(tw * 13., z * .8)) * .6 + noise(vec2(tw * 37., z * .5)) * .4;
  vec3 col = vec3(.035, .012, .12);
  col = mix(col, vec3(.10, .035, .32), smoothstep(.42, .43, n));
  col = mix(col, vec3(.27, .08, .68), smoothstep(.53, .54, n));
  col = mix(col, vec3(.85, .12, .60), smoothstep(.635, .645, n));
  col = mix(col, vec3(.03, .01, .1), smoothstep(.012, .004, abs(n - .53)) + smoothstep(.012, .004, abs(n - .635)));
  col = mix(col, vec3(.95, .75, 1.35), smoothstep(.77, .80, s) * smoothstep(60., 420., r) * .8);
  float ring = abs(fract(z * .33) - .5); col = mix(col, vec3(.30, 1.5, .95), smoothstep(.030, .018, ring) * step(.18, noise(vec2(tw * 5., floor(z * .33) * 9.))) * smoothstep(30., 200., r));
  col = mix(col, vec3(1.3, 1.05, 1.5), exp(-r / 70.) * .9);
  o = vec4(col * (.86 + .28 * fbm(p * vec2(.4, .16))), 1);
}`;

export const load = async (F) => {
  H.load?.(F); V.load(F); M.load(F);
  F.shader("EMPTYDOCK", EMPTY); F.shader("FALLING", FALL);
  await F.loadPlates("p-epsilon-hollow");
};

// ---- small tools ----------------------------------------------------------------------------------------------------------------
// the plate loop orbits the dock; only its first four drawings keep the pup on its spot, so those are played to and fro
const still = (F, t) => F.plates[[0, 1, 2, 3, 2, 1][Math.floor(t * 8 + 1e-6) % 6]];
const plate = (F, t, cam = {}) => F.sky("PLATE", { t, tex: still(F, t), aa: 0, b: [640, 360, 0, 0], ...cam });
const empty = (F, t, cam = {}) => F.sky("EMPTYDOCK", { t, tex: still(F, t), ...cam });
// a smooth path through keys [time, ...values]: each value a cubic that passes its keys without stopping
function path(t, keys) {
  const n = keys.length - 1; let i = 0;
  while (i < n - 1 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], L = b[0] - a[0], u = clamp((t - a[0]) / L), u2 = u * u, u3 = u2 * u;
  return a.slice(1).map((_, k) => {
    const s = (j) => (keys[Math.min(n, j + 1)][k + 1] - keys[Math.max(0, j - 1)][k + 1]) / (keys[Math.min(n, j + 1)][0] - keys[Math.max(0, j - 1)][0]);
    return (2 * u3 - 3 * u2 + 1) * a[k + 1] + (u3 - 2 * u2 + u) * L * (i === 0 ? 0 : s(i)) + (3 * u2 - 2 * u3) * b[k + 1] + (u3 - u2) * L * (i === n - 1 ? 0 : s(i + 1));
  });
}
// a figure moved, turned and squashed about its feet
const moved = ({ x = 0, y = 0, ang = 0, sx = 1, sy = 1, s = 1 } = {}, px = 640, py = 690) => { const c = Math.cos(ang), n = Math.sin(ang); return (qx, qy) => { const u = (qx - px) * sx * s, v = (qy - py) * sy * s; return [px + x + u * c - v * n, py + y + u * n + v * c, s]; }; };
// where a point of a cel camera's sheet lands on the frame, the shake left out
const toFrame = (F, cam, [x, y]) => { const c = Math.cos(cam.roll ?? 0) * cam.zoom, s = Math.sin(cam.roll ?? 0) * cam.zoom, u = x - cam.x, v = y - cam.y; return [640 + (cam.sx ?? 0) - F.jolt[0] + u * c - v * s, 360 + (cam.sy ?? 0) - F.jolt[1] + u * s + v * c]; };
const flood = (P, col, a1 = 1) => P.fill([[-900, -900, 1], [2200, -900, 1], [2200, 1700, 1], [-900, 1700, 1]], { col, a1, wob: 0 });
const oval = (x, y, rx, ry = rx, n = 28) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * rx, y + Math.sin((i / n) * TAU) * ry]);

// the giant as a flat shape: the crowned skull, the horns, the eyes, the jaw
function cutout(P, face, ink, paper) {
  const k = face.k, bl = (a, c, w, h) => h * Math.max(0, 1 - Math.abs(a - c) / w) ** 1.6;
  P.fill(Array.from({ length: 120 }, (_, i) => { const th = (i / 120) * TAU - Math.PI, a = Math.abs(th), R = 2.85 * (1 + bl(a, 0, 0.17, 0.5) + bl(a, 0.4, 0.15, 0.3) + bl(a, 0.75, 0.13, 0.2) + bl(a, 1.3, 0.2, 0.26) + bl(a, 3.14159, 0.55, 0.12) - 0.1 * Math.exp(-(((a - 2.3) / 0.42) ** 2))); return [...face.pt(Math.sin(th) * R, Math.cos(th) * R), 1]; }), { col: ink, wob: 3 });
  for (const m of [1, -1]) {
    const f = (x, y) => face.pt(x * m, y), horn = Array.from({ length: 9 }, (_, i) => { const u = i / 8, v = 1 - u; return f(v * v * 1.62 + 2 * u * v * 4.7 + u * u * 4.15, v * v * 1.9 + 2 * u * v * 1.5 + u * u * 4.5); });
    P.line(horn, Array.from({ length: 9 }, (_, i) => 1.25 * k * (1 - i / 8) ** 0.8), ink, { wob: 2 });
    P.fill([[...f(0.4, 0.3), 1], f(0.95, 0.62), [...f(1.86, 1.02), 1], f(1.5, 0.42), f(0.95, 0.2)], { col: paper, wob: 1 });
    P.line([f(0.1, 0.82), f(1.1, 1.12), f(2.25, 1.62)], [0.03 * k, 0.11 * k, 0], paper, { wob: 1 });
    P.line([f(0.76, -0.3), f(1.4, 0), f(2.3, 0.33)], [0, 0.09 * k, 0], paper, { wob: 1 });
    P.line([f(0.14, -0.5), f(0.36, -0.36)], [0.06 * k, 0.02 * k], paper, { wob: 1 });
  }
  const up = [], lo = [];
  for (let i = 0; i <= 14; i++) { const x = -1.85 + (3.7 * i) / 14, e = 1 - (x / 1.95) ** 2, c = 0.42 * (x / 1.85) ** 2; up.push([...face.pt(x, -1.34 + c + 0.24 * e - (i % 2 ? 0.34 * e : 0)), 1]); lo.push([...face.pt(x, -1.34 + c - 0.95 * e + (i % 2 ? 0 : 0.36 * e)), 1]); }
  P.fill([...up, ...lo.reverse()], { col: paper, wob: 1 });
}
// an impact frame: two flat tones, black fire bursting from the hit, the giant and the seal as cut-outs
function impact(F, { view, hit, sky = {}, paper = "#f6ecff", ink = "#0a0220", seed = 0, hero, lines = 46, giant = true, bolt }) {
  const face = V.faceOn(view, sky);
  F.cels((P) => {
    flood(P, paper);
    if (giant && face.pt) cutout(P, face, ink, paper);
    for (let i = 0; i < lines; i++) {
      const a = ((i + hash(i + seed)) / lines) * TAU, r0 = 120 + 260 * hash(i + seed + 30), w = 0.012 + 0.045 * hash(i + seed + 60) ** 2;
      P.fill([[hit[0] + Math.cos(a) * r0, hit[1] + Math.sin(a) * r0, 1], [hit[0] + Math.cos(a + w) * 1700, hit[1] + Math.sin(a + w) * 1700, 1], [hit[0] + Math.cos(a - w) * 1700, hit[1] + Math.sin(a - w) * 1700, 1]], { col: i % 5 ? ink : "#ff2fa8", wob: 0 });
    }
    P.fill(Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * TAU, r = i % 2 ? 60 + 30 * hash(i + seed) : 120 + 170 * hash(i + seed + 9); return [hit[0] + Math.cos(a) * r, hit[1] + Math.sin(a) * r, 1]; }), { col: paper, ink, inkW: 7, wob: 0 });
    if (bolt) { // it leaves his mandala as a jagged burst, and runs to a point
      const dx = hit[0] - bolt[0], dy = hit[1] - bolt[1], l = Math.hypot(dx, dy), n = [-dy / l, dx / l], side = (v, k) => [bolt[0] + dx * v + n[0] * k, bolt[1] + dy * v + n[1] * k, 1];
      const spear = (w) => [side(0, w), side(0.24, w * 0.5), side(0.2, w * 0.9), side(0.52, w * 0.22), side(0.47, w * 0.6), side(1.04, 0), side(0.56, -w * 0.5), side(0.6, -w * 0.18), side(0.27, -w * 0.85), side(0.31, -w * 0.42), side(0, -w)];
      const jag = (r) => Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * TAU + 0.1, q = r * (i % 2 ? 0.46 : 0.8 + 0.6 * hash(i + seed + 3)); return [bolt[0] + Math.cos(a) * q, bolt[1] + Math.sin(a) * q, 1]; });
      P.fill(jag(150), { col: "#ff9a2e", ink, inkW: 9, wob: 0 }); P.fill(spear(62), { col: "#ff9a2e", ink, inkW: 9, wob: 0 }); P.fill(jag(118), { col: "#ff9a2e", wob: 0 }); P.fill(spear(27), { col: "#fff3dc", wob: 0 }); P.fill(jag(66), { col: "#fff3dc", wob: 0 });
    }
  });
  if (hero) F.cels((P) => { P.with(moved({ s: 1.05, y: 10 }), () => H.silhouette(P, { ...hero.o, col: paper, glow: 0.8 })); H.silhouette(P, { ...hero.o, col: ink, glow: 0 }); }, hero.cam);
  return { bloom: 0.15, vig: 0, grain: 0.05, fringe: 0 };
}

// ---- one shot of him before it -----------------------------------------------------------------------------------------------------
const CHEST = [650, 420];
// how high the paw that carries a mandala is held: ahead of the muzzle and below it, so that his face and its eyes stay clear
const HOLD = 0.5;
// where a mandala stands from the paw that holds it, by view: the right paw's, the left paw's
const OFF = { back: [[55, 25], [-30, -24]], front: [[45, 15], [-62, 18]], side: [[84, -10], [60, -40]] };
// view: the camera. kind: how he is drawn. sky: the giant's state. me: his figure { arm, arm2, power, ... } (null: he is not there), move:
// how it is carried about its feet, keys: how it acts. spot: where he stands (m). flip: he is drawn facing left, all of him mirrored.
// held: his mandalas { hand, r, k, on, broken, tilt, off, arm }. ghosts: poses left behind him. blow: { age, kind, to?, on: "held" | "him",
// draw? }. broke: { e, away } the pieces of him, age: seconds since the blow. wind: 0..1 the winding back. rings: bands on his wrists.
// hush: the dark kept round him. dark: the whole space goes out behind him
function stage(F, t, { view, kind = "back", sky = {}, me, move = {}, keys = [[0, 0, 0, 0]], spot = V.ROCK, flip = false, held = [], ghosts = [], blow, broke, wind = 0, rings = 0, under, over, hush = 0.7, dark = 0, far = 5.6 } = {}) {
  const d = twos(t), cam = stand(F, view, spot, V.HERO), put = moved(move), mir = ([x, y]) => [flip ? 1280 - x : x, y], frame = (p) => toFrame(F, cam, mir(p)), chest = frame(put(...CHEST)), home = frame(CHEST);
  const cels = (draw) => F.cels((P) => (flip ? P.with((x, y) => [1280 - x, y, 1], () => draw(P)) : draw(P)), cam), away = Math.hypot(...spot) > 0.01;
  V.back(F, view, { t, shadow: me && !move.y && !away ? 1 : 0, ...sky });
  if (dark > 0) F.cels((P) => flood(P, "#03000c", dark));
  const paws = held.map((h) => { const L = h.hand === "L", p = H.paw(kind, h.arm ?? (L ? me?.arm2 ?? 1 : me?.arm ?? HOLD), L), o = h.off ?? OFF[kind][L ? 1 : 0]; return put(p[0] + o[0], p[1] + o[1]).slice(0, 2); });
  const to = blow && (blow.to ?? (blow.on === "held" && paws.length ? frame(paws[blow.at ?? 0]) : chest)), hit = (P) => (blow.draw ? blow.draw(P, to) : V.strike(F, P, { ...blow, to }));
  const ring = { t, k: smooth(0, 0.18, wind) * (1 - smooth(0.86, 1, wind)) };
  cels((P) => { P.fill(oval(640 + (move.x ?? 0), 400 + (move.y ?? 0), 350, 400), { col: "#04010f", a1: hush, soft: 260, wob: 0 }); if (away && me) P.fill(oval(630, 688, 190, 24), { col: "#04010f", a1: 0.6, soft: 10, wob: 0 }); under?.(P); if (wind > 0) M.timeRings(P, 640, 700, 360, { ...ring, half: "back" }); });
  if (blow?.on === "held") F.cels(hit);
  // seen from behind him a mandala stands beyond his paw, so he is drawn over it; its shards fly at us
  const beyond = (h) => kind === "back" && (h.broken ?? 0) < 0.12, discs = (P, want) => {
    held.forEach((h, i) => beyond(h) === want && (h.broken ?? 0) < 0.12 && P.fill(oval(...paws[i], (h.r ?? 150) * (kind === "side" ? 0.5 : 0.82), (h.r ?? 150) * 0.98), { col: "#12021c", a1: 0.5 * (h.on ?? 1), soft: 8, wob: 0 }));
    held.forEach((h, i) => beyond(h) === want && M.shield(P, ...paws[i], h.r ?? 150, { t, k: h.k ?? 0.6, tilt: h.tilt ?? 0.42, on: h.on ?? 1, broken: h.broken ?? 0, roll: h.roll ?? -0.12, spin: h.spin ?? (i % 2 ? -1 : 1) }));
  };
  cels((P) => {
    discs(P, true);
    for (const g of ghosts) P.with(moved(g.move), () => H.silhouette(P, { view: kind, t: d, ...g }));
    const cuffs = (half) => { if (rings > 0 && kind === "back" && (me.arm ?? 0) > 0.3) { const [px, py] = H.paw(kind, me.arm); M.bands(P, px - 28, py - 4 + 62 * (me.arm - 0.5), 46, { t, k: rings, tilt: 0.7, half }); } };
    if (me) P.with(put, () => P.with(act(t, { x: 640, foot: 690, top: 130, snap: 3.2, keys }), () => { cuffs("back"); H.figure(P, { view: kind, t: d, rim: me.power > 0.5 ? "#e0a4ff" : undefined, ...me }); cuffs("front"); }));
    discs(P, false);
  });
  if (blow && blow.on !== "held") F.cels(hit);
  if (broke) cels((P) => { P.with(put, () => H.shards(P, { view: kind, t: d, ...broke })); if (broke.age != null) M.scatter(P, ...put(...CHEST).slice(0, 2), { age: broke.age, s: 1.1 }); });
  if (wind > 0) cels((P) => { M.timeRings(P, 640, 700, 360, { ...ring, half: "front" }); });
  over?.(view, cam, home, chest);
  V.front(F, view, { t, far });
  if (wind > 0 && wind < 1) F.cels((P) => M.rewind(F, P, { u: wind, t, x: home[0], y: home[1], k: 0.75 }));
  return { view, cam, chest, home, paws: paws.map(frame) };
}
const step = (u) => V.nearer(V.BARGAIN, u); // the bargain framing, u steps nearer
// struck: what becomes of him q seconds after the blow. Two frames he is whole, thrown back, his arms flung wide, the world gone dark;
// then the cracks take him and he flies apart
function struck(q, { power = 0, x = -70, y = -46, ang = -0.42, away = 3.5 } = {}) {
  const whole = q < 2 * FR - 1e-4, e = 0.035 + 0.965 * outCubic((q - 2 * FR) / 0.62), k = whole ? 1 : 1.25;
  const move = { x: x * k, y: y * k, ang: ang * k };
  return { move, me: whole ? { arm: 0.12, arm2: 1, mouth: 1, eye: 0.2, power, glow: 0, rim: "#ffffff" } : null, broke: whole ? null : { e: Math.min(e, 1), away, arm: 0.12, arm2: 1, power, age: q - 2 * FR }, dark: 0.74 * (1 - smooth(0.12, 0.5, q)) };
}
// winding: the same picture run the other way. u 0..1: the pieces fly home, he is whole, the rings let go
function winding(u, { power = 0, arm = 0, arm2 = 0 } = {}) {
  const back = 1 - smooth(0.02, 0.8, u), made = u >= 0.8;
  return { wind: clamp(u, 0.001, 0.999), move: { x: -88 * back, y: -56 * back, ang: -0.52 * back }, me: made ? { power, arm, arm2, eye: 1 } : null, broke: made ? null : { e: Math.max(0.03, back), away: 3.5, arm: mix(arm, 0.12, back), arm2: mix(arm2, 1, back), power, hot: [0.8, 2.5, 1.6], rim: "#52ffb0" }, keys: [[0, 0, 0, 0]] };
}
const GREEN = { tint: [0.80, 1.06, 0.98], bloom: 0.8, bars: 0.045, zoomBlur: 0.02 };
// the giant's breath before a blow: the mouth opens, the light gathers in it, the head comes down at him. at: the moment, L: how long
const breath = (t, blow, L = 0.45) => { const g = smooth(blow - L, blow, t), out = smooth(blow, blow + 0.3, t); return { mouth: 0.95 * smooth(blow - L, blow - 0.08, twos(t)), anger: 0.15 + 0.85 * g, charge: g * (1 - 0.7 * out), loom: 0.16 * g, lean: [-34 * g, 22 * g], tilt: -0.05 * g }; };
// something of its body, drawn across the frame from u = 0 to 1: the swat
function sweep(P, u) {
  if (u <= 0 || u >= 1) return;
  const a = mix(0.55, 3.5, u), ox = 900, oy = -260, L = 980, n = 22;
  const pts = Array.from({ length: n + 1 }, (_, i) => { const v = i / n, b = a - 0.9 * (1 - v) * Math.sin(Math.PI * u) * v * 2, r = L * v; return [ox + Math.cos(b) * r, oy + Math.sin(b) * r]; });
  const w = [190, 170, 150, 170, 120, 0];
  P.line(pts, w.map((x) => x + 60), "#04000f", { soft: 26, a1: 0.7, wob: 0 });
  P.line(pts, w.map((x) => x + 14), "#c22ad0", { wob: 3 });
  P.line(pts, w, "#0d0328", { wob: 3 });
  P.line(pts.map(([x, y]) => [x - 40, y + 8]), w.map((x) => x * 0.1), "#4a1aa8", { wob: 3 });
  for (let i = 5; i < n - 1; i += 2) { const [x, y] = pts[i], q = 30 + 26 * hash(i); P.fill([[x - 60, y - 22, 1], [x - 96 - q, y + 34, 1], [x - 56, y + 24, 1]], { col: "#0d0328", ink: "#c22ad0", inkW: 5 }); }
}

// ---- the other cameras ----------------------------------------------------------------------------------------------------------
// from the giant's side, looking back at him: he is alone against the dark, and what comes at him comes from behind us
const FACING = { eye: [0.9, 0.75, -4.7], to: [0.05, 1.12, 0], roll: -0.05, fov: 45 };
const FLANK = { eye: [5.9, 1.05, -1.5], to: [0, 1.15, -1.25], roll: 0.04, fov: 41 }; // from the side: he on the left, the blow from the right
const UNDER = V.aim([1.9, 0.36, 3.4], 960, 300, 58, 0.09); // low at his heels
const OVER = V.aim([1.35, 1.5, 3.2], 870, 250, 44, 0.03); // over his shoulder, near
// the same three from his other side: he on the right, the giant on the left. He is drawn mirrored in them
const LEFT = V.aim([-3.2, 0.7, 5.6], 440, 300, 40, -0.04), LEFT_UNDER = V.aim([-1.9, 0.36, 3.4], 330, 300, 58, -0.09), LEFT_OVER = V.aim([-2.4, 1.5, 2.9], 400, 260, 44, -0.03);
const beside = (view, [x, y, z], k = 1) => ({ ...view, eye: view.eye.map((v, i) => v + [x, y, z][i] * k), to: view.to.map((v, i) => v + [x, y, z][i] * k) }); // a camera that goes with him
const FROM = [[-160, -120], [1420, -160], [1460, 560], [-190, 500], [860, -240]];
const volley = (age, t, fade = 1) => (P, to) => FROM.forEach((a, i) => V.lance(P, a, [to[0] + 60 * (hash(i + 2) - 0.5), to[1] + 60 * (hash(i + 8) - 0.5)], { u: outCubic((age - 0.012 * i) / 0.1), w: 120 * (0.8 + 0.5 * hash(i)), seed: i + 3, age: t, fade, big: "root", sway: 0.7 }));
const torrent = (age, fade = 1) => (P, to) => { const u = outCubic(age / 0.1), from = [1500, 250], tip = [mix(from[0], to[0], u), mix(from[1], to[1], u)]; V.ray(P, from, tip, 250, 170, age, 11, fade); if (u > 0.9) V.star(P, tip, 150, age, fade); };

// the tally, near enough to touch: idx whole cuts, and the next one q of the way under the blade
const notchAt = (i, q) => { const g = Math.floor(i / 5), n = i % 5, a = n < 4 ? [0.075 + n * 0.085, 0.015] : [0.02, 0.135], b = n < 4 ? [a[0] - 0.018, a[1] + 0.15] : [0.4, 0.035]; return [-1.40 + (g % 6) * 0.49 + mix(a[0], b[0], q), -0.085 - Math.floor(g / 6) * 0.23 - mix(a[1], b[1], q), 0.48]; };
function tally(F, t, { idx, q, power = 0.1, wide = 1, sky = {} }) {
  const n = notchAt(idx, 0.5), aside = idx < 3 ? 0.42 : -0.30, view = { eye: [n[0] + aside * wide, 0.02, 0.48 + 1.25 * wide], to: [n[0] + aside * 0.9 * wide, -0.10, 0.4], roll: 0.07, fov: 40 }, d = twos(t);
  V.back(F, view, { t, eyes: 1, wake: 1, rock: false, ...sky });
  F.cels((P) => H.figure(P, { view: "back", t: d, power, arm: 0, eye: 1 }), V.heroCam(F, view));
  V.slab(F, view, { t, notches: idx + q });
  if (q > 0 && q < 1) { const c = at(view, notchAt(idx, q)); F.cels((P) => { M.scatter(P, c.x, c.y, { age: 0.14 + 0.1 * hash(Math.floor(t * 24)), s: 0.5 }); P.fill(oval(c.x, c.y, 13), { col: [1.8, 2.8, 2.2], soft: 5, wob: 0 }); }); }
}
// one eye of it is the whole sky, and he stands before it. he: { x, y, h, ... } his feet on the sheet and his height there. under: drawn beyond him
function before(F, t, { eye, he, under }) {
  const d = twos(t);
  F.cels((P) => V.eye(F, P, { t, ...eye }));
  if (he) F.cels((P) => P.with((x, y) => { const s = he.h / 560, c = Math.cos(he.ang ?? 0) * s, n = Math.sin(he.ang ?? 0) * s; return [he.x + (x - 640) * c - (y - 690) * n, he.y + (x - 640) * n + (y - 690) * c, s]; }, () => {
    under?.(P);
    H.silhouette(P, { view: "back", t: d, col: "#04000f", glow: 0, a1: 0.55, ...he });
    H.figure(P, { view: "back", t: d, rim: "#f4d8ff", ...he });
  }));
}

// ---- the run of returns ---------------------------------------------------------------------------------------------------------
// [the shot, its frames, the day]: he stands up before it, it takes him, time winds back; every return shorter, nearer, stronger, until
// they are one drawing. Sixty frames: two and a half seconds. No shot is framed as its neighbour is, until the last eight, which are one place
const RUN = [["left", 5, 12], ["face", 4, 12], ["wind", 2, 12], ["over", 4, 17], ["flank", 4, 17], ["wind", 2, 17, 1], ["tally", 5, 22], ["under", 4, 22], ["wind", 1, 22], ["eye", 4, 27],
  ["stand", 3, 31], ["wind", 1, 31, 1], ["face", 3, 35], ["over", 3, 38, 1], ["flank", 2, 41], ["stand", 2, 44], ["under", 2, 47, 1], ["wind", 1, 47], ...[49, 50, 51, 52, 53, 54, 55].map((d) => ["stand", 1, d]), ["all", 1, 56]];
const RUN0 = 8.5, STARTS = RUN.map((_, i) => RUN.slice(0, i).reduce((s, [, n]) => s + n, 0));
// how he stands on each of those days: [metres along the rock, lean, crouch, walking]: braced, pushed back, leaning in, upright, walking at it
const STANCE = { 12: [-0.85, -0.06, 0.18], 17: [-0.6, -0.24, 0.08], 22: [-0.35, 0.2, 0.06], 27: [-0.2, 0, 0], 31: [-0.1, 0.05, 0.02, 1], 35: [0.05, 0.1, 0.1], 38: [0.15, 0.08, 0.02, 1], 41: [0.3, 0.24, 0.07], 44: [0.4, 0, 0], 47: [0.5, 0.18, 0.04] };
function run(F, t) {
  const f = Math.floor((t - RUN0) * 24 + 1e-3); let i = STARTS.length - 1;
  while (i > 0 && STARTS[i] > f) i--;
  const [shot, n, day, side] = RUN[i], q = f - STARTS[i], g = clamp((day - 12) / 44), u = mix(0.35, 1.4, g), power = mix(0.15, 1, g), d = twos(t), light = smooth(0, 1, g);
  const [x, lean, low, walk] = STANCE[day] ?? [0.5 + 0.06 * (day - 48), 0.06, 0.02], spot = [x + (walk ? 0.09 * q : 0), 0, 0], keys = [[0, lean, low, walk ? 0.05 * (q % 2 ? 1 : -1) : 0]];
  // the giant: sure of itself, then angry, then it stops grinning, then it leans away
  const sky = { eyes: 1, notches: day, anger: mix(0.95, 0.3, smooth(0.35, 0.9, g)), sour: smooth(0.2, 0.6, g), fear: 0.42 * smooth(0.6, 1, g), crack: 0.75 * smooth(0.12, 1, g), mouth: mix(0.9, 0.45, g), charge: 0.35, tilt: [0.05, -0.08, 0.03, -0.05][i % 4] * (1 - 0.5 * g), lean: [mix(-20, 125, g), mix(16, -52, g)], loom: 0.12 }, gaze = { gaze: 830, lean: [mix(20, -60, g), mix(16, -30, g)] };
  const R = mix(135, 205, g), k = mix(0.5, 1, g), me = { arm: HOLD, arm2: 1, power, glow: 0.15 + 0.85 * g, eye: 1 };
  const held = [{ hand: "R", r: R, k }, { hand: "L", r: R * 0.72, k }];
  const post = { bloom: 0.7 + 0.3 * light, bars: 0.045 }, warm = (P) => P.fill(oval(660, 420, mix(230, 760, light), mix(230, 700, light)), { col: [0.55, 0.26, 0.06], add: 1, soft: mix(200, 560, light), a1: mix(0.35, 0.9, light), wob: 0 });
  if (shot === "wind") { stage(F, t, { view: side ? beside(LEFT, spot, 0.5) : step(u), flip: !!side, spot, sky: { ...sky, ...(side && gaze), anger: 0.5 }, ...winding(n > 1 ? 0.3 + 0.36 * q : 0.55, { power, arm: HOLD, arm2: 1 }), hush: 0.6 }); return { ...GREEN, bloom: post.bloom }; }
  if (shot === "tally") { tally(F, t, { idx: day - 1, q: ramp(-1, 3, q), power, wide: 1.25, sky }); return post; }
  if (shot === "eye") { // upright, his paw down: it is looking at him, and he looks back
    before(F, t, { eye: { pupil: mix(78, 40, outCubic((q + 1) / n)), open: 1 - 0.32 * outCubic((q + 1) / n), look: [800 - 10 * q, 350], fear: 0.2, lights: 0 }, he: { x: 470, y: 652, h: 350 + 10 * q, arm: HOLD, arm2: 0, power, glow: 0.4 },
      under: (P) => { const p = H.paw("back", HOLD); P.fill(oval(p[0] + 60, p[1] + 25, 131, 157), { col: "#12021c", a1: 0.7, soft: 8, wob: 0 }); M.shield(P, p[0] + 60, p[1] + 25, 160, { t, k: 1, tilt: 0.42, roll: -0.12 }); } });
    return { ...post, zoomBlur: 0.02 };
  }
  if (shot === "face") { // the lances come from behind us. The first time they have him; the second they bend away
    const late = day > 30, hit = late ? 99 : 2, s = q >= hit ? struck((q - hit) * FR, { power, ang: 0.3, x: 40, y: -40, away: 4.9 }) : null;
    stage(F, t, { view: beside(late ? { ...FACING, eye: [0.5, 0.5, -3.3 + 0.1 * q], to: [0.05, 1.2, 0] } : FACING, spot, 0.8), spot, kind: "front", sky: { notches: day }, me: s ? s.me : { ...me, arm: 0.6, arm2: 0.6, mouth: late ? 0.5 : 0, rim: "#ffc890" }, move: s?.move, broke: s?.broke, dark: s ? 0.3 : 0, hush: 0.3, keys,
      held: held.map((h) => ({ ...h, arm: 0.6, r: R * (late ? 0.86 : 0.95), tilt: 0.12, roll: 0, broken: late ? 0 : clamp((q - 0.2) * 0.17) })), under: warm, blow: { on: q < hit ? "held" : "him", to: late ? [640, 120] : undefined, draw: volley(0.05 + q * FR, t) } });
    return { ...post, zoomBlur: 0.03 };
  }
  if (shot === "flank") { // the first time it throws him down the rock; the second he goes into it
    const late = day > 30, dead = !late && q === 3;
    stage(F, t, { view: beside(late ? { ...FLANK, eye: [4.2, 0.8, -1.5] } : FLANK, spot, 0.6), spot, kind: "side", sky: { notches: day }, me: dead ? null : { ...me, arm: 1, arm2: late ? 1 : 0.3, rim: "#ff9af0", mouth: 0.4 }, move: dead ? { x: -90, y: -40, ang: -0.4 } : { x: late ? 30 * q : -26 * q }, broke: dead ? { e: 0.16, away: 3.3, arm: 1, arm2: 1, power, age: 0.03 } : null, hush: 0.25, keys: [[0, lean - (late ? 0 : 0.03 * q), low, 0]],
      held: dead ? [] : [{ ...held[0], arm: 1, off: late ? [178, 74] : [112, 24], r: R, tilt: 0.74, roll: 0, broken: late ? 0 : [0, 0.05, 0.16][q] }], under: warm, blow: { on: "held", draw: torrent(0.06 + q * FR) } });
    return post;
  }
  if (shot === "under") {
    stage(F, t, { view: beside(side ? LEFT_UNDER : UNDER, spot), flip: !!side, spot, sky: { ...sky, ...(side && gaze), loom: 0.4, anger: 0.9 * (1 - g) }, me, held: held.map((h, j) => (j ? h : { ...h, off: [78, 74] })), under: warm, keys, blow: { age: 0.04 + q * FR, kind: side ? "beam" : "spikes", on: "held" }, rings: 0.7, hush: 0.6 });
    return { ...post, zoomBlur: 0.02 };
  }
  if (shot === "over") { // near: the first time the beam drives him back, the second he walks at it with his paw out
    stage(F, t, { view: beside(side ? LEFT_OVER : OVER, spot), flip: !!side, spot, sky: { ...sky, ...(side && gaze), mouth: 0.8, charge: 0.8 }, me: { ...me, arm2: side ? 0.2 : 0.7 }, held: held.slice(0, 1), under: warm, move: side ? {} : { x: -12 * q }, keys, blow: { age: (side ? 0.02 : 0.05) + q * FR, kind: side ? "spikes" : "beam", on: "held" }, rings: side ? 0.8 : 0, hush: 0.6 });
    return { ...post, zoomBlur: 0.02 };
  }
  if (shot === "left") { // day 12: small in the frame, low behind both his shields
    stage(F, t, { view: beside(LEFT, spot, 0.5), flip: true, spot, sky: { ...sky, ...gaze, charge: ramp(0, 3, q) }, me, held: held.map((h) => ({ ...h, on: ramp(-1, 2, q) })), under: warm, keys, blow: q >= 3 ? { age: 0.03 + (q - 3) * FR, kind: "spikes", on: "held" } : null });
    return post;
  }
  // the last returns lie over one another until they are one picture
  const last = shot === "all" ? 7 : day > 48 ? day - 49 : -1, WAYS = [[0.5, 1, {}], [0.62, 0.3, { ang: 0.05 }], [0.25, 0.7, { x: -26 }], [0.45, 0.8, { ang: 0.08, x: 22 }], [0, 0, {}], [0.6, 0.2, { y: -30, ang: -0.04 }], [0.4, 1, { x: 34 }]];
  const ghosts = last < 0 ? [] : WAYS.slice(0, last + 1).map(([arm, arm2, m], j) => ({ arm, arm2, move: { ...m, x: (m.x ?? 0) - 52 * (last - j) }, col: ["#ff9a2e", "#c2122f", "#ffcf6a"][j % 3], a1: 0.34 + 0.08 * Math.max(0, 3 - (last - j)), glow: 0.4, power: 0.6 }));
  if (shot === "all") { // and there it is: all of them in one drawing
    const view = step(u), cam = stand(F, view, spot, V.HERO), hit = toFrame(F, cam, [760, 400]), post = impact(F, { view, sky, hit, paper: "#ffe0a8", ink: "#1a0414", seed: 5, lines: 60 });
    F.cels((P) => {
      M.shield(P, ...H.paw("back", HOLD).map((v, j) => v + [90, 25][j]), 205, { t, k: 1, tilt: 0.42, roll: -0.12 });
      for (const j of [3, 2, 1, 0]) for (const ink of [0, 1]) { const [arm, arm2, m] = WAYS[[0, 2, 3, 1][j]]; P.with(moved({ ...m, x: 30 - 84 * j, s: ink ? 1 : 1.05, y: ink ? 0 : 12 }), () => H.silhouette(P, { view: "back", t: d, arm, arm2, power: 1, col: !ink ? "#ffe0a8" : ["#c2122f", "#7c0f2c", "#4a0a22", "#1a0414"][j], glow: 0 })); }
    }, cam);
    return { ...post, bars: 0.045 };
  }
  const way = last >= 0 ? WAYS[last] : null; // each of them its own drawing: he is seen, one mandala in his paw
  const s = stage(F, t, { view: step(u), spot, sky: { ...sky, charge: n > 2 ? ramp(0, 2, q) : 0.3 }, me: way ? { ...me, arm: way[0], arm2: way[1] } : { ...me, arm2: walk ? 0.25 : 0 }, move: way?.[2], ghosts, rings: 0.4 + 0.6 * g, under: warm, hush: 0.62, keys,
    held: way ? [{ hand: way[0] >= 0.4 ? "R" : "L", r: R, k: 1, on: 0.4 + 0.6 * Math.max(way[0], way[1]) }] : held.slice(0, 1), blow: n > 1 && q === n - 1 ? { age: 0.05, kind: "spikes", on: "held" } : null });
  if (last >= 0) F.sky("SPEED", { t: f / 12, a: "#ffcf8a", aa: 0.3 + 0.04 * last, b: [s.home[0], s.home[1], 0.5, 0], k: 1, blend: "over" });
  return { ...post, zoomBlur: 0.03 * light, zoomAt: [s.home[0] / 1280, 1 - s.home[1] / 720] };
}

// ---- day 57 -----------------------------------------------------------------------------------------------------------------------
const T57 = 12.4, PULL = 12.62, SEEN = 13.9, BLAST = 14.6, BREAK = 15.42, HERO = [0, 0, 0];
// he alone, near. Then the camera is thrown back from him, fourteen frames, until every one of them is in the frame
const ALONE = { eye: [0, 1.0, -2.6], to: [0, 1.62, 0.5], roll: 0.07, fov: 44 }, MEET = { eye: [0.5, 2.5, -9.2], to: [0.155, 2.81, 0], roll: -0.03, fov: 44 };
function thrown(t) {
  const s = 1 - (1 - smooth(PULL, PULL + 14 * FR, t)) ** 2.2, z = -2.6 * (9.2 / 2.6) ** s, k = (z + 2.6) / -6.6, go = (a, b) => a.map((v, i) => mix(v, b[i], k)), eye = go(ALONE.eye, MEET.eye);
  eye[2] += 0.35 * Math.min(t, PULL) - 0.35 * T57 - 0.4 * Math.max(0, t - PULL - 14 * FR); // a breath in before it, a drift after
  return { eye, to: go(ALONE.to, MEET.to), roll: mix(0.07, -0.03, s), fov: 44 };
}
// and from behind him: degrees round him, metres, height, what it looks at, lens, roll
const ORBIT = [[14.08, 24, 5.7, 0.75, 1.55, 2.0, -1, 46, 0.03], [14.6, 13, 5.2, 0.5, 1.7, 1.95, -1, 43, 0]];
const orbit = (t) => { const [az, r, h, x, y, z, fov, roll] = path(t, ORBIT), a = (az * Math.PI) / 180; return { eye: [Math.sin(a) * r, h, Math.cos(a) * r], to: [x, y, z], fov, roll }; };
const FIREPAL = [[0.9, 0.3, 0.03], "#a8340c", "#2a0604", [1.6, 0.62, 0.08], [2.2, 1.6, 0.5], [3, 2.8, 2.3]];
const AIM = [V.FACE[0], V.FACE[1] - 330, V.FACE[2]]; // the lens stands before its mouth and leaves its eyes clear
// how each of the earlier selves stands: view, his arms, his lean, his crouch
const POSES = [["front", 0, 0, 0, 0], ["front", 1, 0.05, -0.1, 0], ["kneel", 0, 0, 0, 0], ["front", 0.1, 1, 0.1, 0], ["side", 0.85, 0.3, 0.05, 0], ["front", 0.75, 0.8, 0, 0.1], ["front", 0.3, 0.45, -0.16, 0]];
// one of them, from the ground up: a shape of green light on one knee, himself on one knee, then on his feet; when the paws rise they stand as he stands
function self(P, d, i, { up, raise, fog }) {
  const [view, a, b, lean, low] = POSES[i % 7], v = up < 0.6 ? "kneel" : raise > 0.3 ? "front" : view, spring = up < 0.6 ? 0 : Math.sin(Math.PI * ramp(0.6, 1, up)), k = 1 - raise;
  const o = { view: v, t: d + i * 0.37, arm: mix(a, 1, raise), arm2: mix(b, 0.9, raise), power: 0, eye: 1, glow: 0, rim: up < 1 ? "#7dffd0" : mixc("#ffa24a", "#7fa4ff", smooth(0.05, 0.6, fog)) };
  const draw = () => P.with(moved({ ang: lean * k, sy: 1 + 0.1 * spring - low * k }), () => H.figure(P, o));
  if (up < 0.3) M.tinted(P, 0.62, "#1fc08a", 1, () => { o.rim = "#d8fff0"; draw(); }); else draw();
}
function day57(F, t) {
  if (t >= BLAST) return kill(F, t);
  if (t >= SEEN && t < 14.08) { // for the first time it counts them
    const q = ramp(SEEN, 14.08, t);
    F.cels((P) => V.eye(F, P, { t, pupil: mix(168, 150, q), open: mix(0.9, 1.04, outCubic(q)), look: [640, 352], fear: 0.35 + 0.65 * q, lights: 0.2 + 0.8 * outCubic(q * 1.5) }));
    return { bloom: 0.9, bars: 0.075, zoomBlur: 0.02 };
  }
  const d = twos(t), back = t >= SEEN, kind = back ? "back" : "front", view = back ? orbit(t) : thrown(t), beam = t - 14.16;
  const on = ramp(12.68, 13.16, t) ** 0.85, raise = back ? 1 : smooth(13.25, 13.45, t), light = back ? 1 : ramp(13.34, 13.76, t), all = smooth(13.62, 13.78, t); // they rise, the paws go up, the lights catch from the far end to him
  const near = smooth(13.9, 14.2, t), sky = { eyes: 1, wake: 1, mouth: 0.95 * smooth(13.95, 14.14, t), charge: near, anger: 0.9 * near, sour: 0.6, fear: 0.15, crack: 0.5, notches: 57, loom: 0.6, gaze: 430, lean: [70, -50] };
  const cam = V.heroCam(F, view), me = { view: kind, t: d, power: 1, glow: 0.8 + 0.2 * all, eye: 1, arm: back ? HOLD : raise, arm2: 0.9 * raise, mouth: 0, rim: back ? "#e0a4ff" : "#ffc890" }, paw = H.paw(kind, back ? HOLD : 1);
  const say = { t, on, raise, light, lens: smooth(13.9, 14.2, t), at: HERO, face: AIM, size: 2, scale: 0.86, paw, gap: GAP, wide: 0.6, meet: MEET, bare: back, draw: (P, i, e) => self(P, d, i, e) };
  V.back(F, view, { t, ...sky, rock: false });
  M.echoes(F, view, { ...say, layer: "behind" });
  V.slab(F, view, { t, notches: 57 });
  F.cels((P) => { P.fill(oval(640, 420, 300, 360), { col: "#04010f", a1: 0.45, soft: 200, wob: 0 }); if (!back) P.fill(oval(640, 380, mix(560, 900, all), mix(480, 720, all)), { col: [0.62, 0.26, 0.05], add: 1, soft: mix(420, 640, all), a1: 0.4 + 0.2 * light, wob: 0 }); P.with(act(t, { x: 640, foot: 690, top: 130, keys: [[0, 0, 0, 0], [13.24, 0.03, 0.02, 0], [14.2, -0.05, 0.05, -0.02]] }), () => H.figure(P, me)); }, cam);
  M.echoes(F, view, { ...say, layer: "before" });
  if (beam > 0) { // it comes, and is split
    const c = at(view, ahead(view, paw, 0.75 + GAP));
    F.cels((P) => { V.strike(F, P, { age: beam, kind: "beam", to: [c.x, c.y], split: ramp(0.12, 0.3, beam), apart: [1.85, 2.3] }); if (beam > 0.1) knot(P, [c.x, c.y], F.giant.mouth, beam); });
  }
  V.front(F, view, { t, far: 3 });
  const press = beam > 0 ? smooth(0, 0.3, beam) : 0, rush = back ? 0 : 0.055 * Math.sin(Math.PI * ramp(PULL, PULL + 11 * FR, t));
  return { bloom: 0.8 + 0.15 * press + 0.12 * (back ? 0 : all), bars: 0.075, zoomBlur: 0.01 * press + rush, zoomAt: back ? [0.36, 0.55] : [0.51, 0.35] };
}
// the point `m` metres from his raised paw toward the giant's mouth, where the lens stands
const GAP = 2.6;
function ahead(view, paw, m) {
  const { r, u } = basis(view), hand = [0, 1, 2].map((i) => (r[i] * (paw[0] - 640) * 2) / 560 + (u[i] * (690 - paw[1]) * 2) / 560), L = Math.hypot(...AIM.map((v, i) => v - hand[i]));
  return hand.map((v, i) => v + ((AIM[i] - v) / L) * m);
}
// where the two lights meet: it swells as they push, and throws sparks out to both sides
function knot(P, [x, y], from, age) {
  const g = outCubic((age - 0.1) / 0.3), R = 58 + 66 * g;
  V.ray(P, [mix(x, from[0], 0.42), mix(y, from[1], 0.42)], [x, y], 40, 130 + 170 * g, age, 29, 1);
  V.star(P, [x, y], R * 1.25, age, 1);
  for (let i = 0; i < 26; i++) {
    const u = (age * (2.6 + 1.4 * hash(i)) + hash(i + 40)) % 1, a = (i % 2 ? 0 : Math.PI) + (hash(i + 7) - 0.62) * (i % 2 ? 1.3 : -1.3), r = R * 0.7 + 430 * g * u;
    const on = (q) => [x + Math.cos(a) * q, y + Math.sin(a) * q + 90 * (q / 500) ** 2], tail = [on(r), on(r + 45 + 90 * g * (1 - u)), on(r + 90 + 150 * g * (1 - u))], w = (12 + 14 * hash(i + 3)) * (1 - 0.6 * u);
    P.line(tail, [0, w + 7, 0], "#14002e", { wob: 0 }); P.line(tail, [0, w, 0], i % 3 ? [2.6, 2.2, 3.0] : [2.6, 1.5, 0.4], { wob: 0 });
  }
  const jag = (r) => Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * TAU + Math.floor(age * 12) * 0.4, q = r * (i % 2 ? 0.5 : 0.85 + 0.5 * hash(i + Math.floor(age * 12))); return [x + Math.cos(a) * q * 1.2, y + Math.sin(a) * q, 1]; });
  P.fill(jag(R), { col: [0.9, 0.16, 1.05], ink: "#14002e", inkW: 8, wob: 0 }); P.fill(jag(R * 0.72), { col: [1.5, 0.95, 2.0], ink: "#4a0f9a", inkW: 4, wob: 0 }); P.fill(jag(R * 0.4), { col: [2.9, 2.8, 3.2], wob: 0 });
}
// pieces of its face thrown past the lens, each growing as it comes: [heading, late by (s), size, what is on it]
const PIECES = [[-2.75, 0.05, 1.0, "eye"], [-0.25, 0.02, 1.2, "teeth"], [-1.45, 0.08, 0.8], [0.55, 0.1, 1.05, "eye"], [-0.75, 0.13, 0.9], [0.15, 0.17, 0.65], [-2.2, 0.16, 0.7, "teeth"], [1.05, 0.03, 0.75]];
function pieces(P, [bx, by], age) {
  PIECES.forEach(([way, late, size, on], i) => {
    const u = (age - late) / 0.74; if (u <= 0 || u >= 1) return;
    const r = 60 + 660 * u ** 1.15, k = size * (48 + 330 * u ** 1.6), x = bx + Math.cos(way) * r, y = by + Math.sin(way) * r, turn = way + (i % 2 ? 2.4 : -2.4) * u;
    const f = (a, b, c = 1) => [x + (Math.cos(turn) * a - Math.sin(turn) * b) * k, y + (Math.sin(turn) * a + Math.cos(turn) * b) * k, c];
    const body = Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * TAU, q = 0.62 + 0.65 * hash(i * 11 + j); return f(Math.cos(a) * q * 1.15, Math.sin(a) * q * 0.85); });
    P.fill(body, { col: "#1d0850", ink: "#0a0220", inkW: 6 + k * 0.07, rim: "#ffd9a0", rimW: k * 0.13, rimDir: [-Math.cos(way), -Math.sin(way)], wob: 1 });
    P.line([body[0], body[1], body[2], body[3]], [k * 0.05, k * 0.05], [1.5, 0.5, 2.2], { wob: 1 });
    P.line([f(-0.6, -0.3), f(-0.1, 0.02), f(-0.25, 0.25), f(0.2, 0.5)], [k * 0.05, k * 0.02], "#c22ad0", { wob: 1 });
    if (on === "eye") P.fill([f(-0.45, -0.05), f(0, -0.3, 0), f(0.6, -0.36), f(0.36, 0.04, 0), f(-0.05, 0.12, 0)], { col: [2.4, 2.1, 2.8], ink: "#0a0220", inkW: 3 + k * 0.03, wob: 0 });
    if (on === "teeth") P.fill([f(-0.7, 0), ...[0, 1, 2, 3].flatMap((j) => [f(-0.52 + j * 0.32, 0.42), f(-0.36 + j * 0.32, 0.03)]), f(0.66, -0.14), f(-0.66, -0.16)], { col: "#f6ecff", ink: "#0a0220", inkW: 3 + k * 0.03, wob: 0 });
  });
}
// the front rank of them, at our end of the rock: a back at each edge of the frame, all but black against the light, cut out by its rim.
// feet on the sheet, height, mirrored
const RANK = [[0, 962, 460, 0], [1256, 950, 480, 1]];
const rankPaw = ([x, y, h, m], k, dip) => { const [px, py] = H.paw("back", k); return [x + ((m ? -1 : 1) * (px - 640) * h) / 560, y + dip * h + ((py - 690) * h) / 560]; };
function rank(P, t, d, k, dip = 0, light = 0) {
  const edge = mixc("#a45cff", "#ff8c28", light);
  RANK.forEach((who, i) => {
    const [x, y, h, m] = who, s = h / 560;
    if (light > 0) M.shield(P, ...rankPaw(who, k, dip), 0.17 * h, { t, k: 0.5, on: light, tilt: m ? -0.3 : 0.3, sparks: false });
    P.with((qx, qy) => [x + (m ? -1 : 1) * (qx - 640) * s, y + dip * h + (qy - 690) * s, s], () => {
      const o = { view: "back", t: d + i, arm: k, arm2: 0.9 * k, power: 0, glow: 0 };
      P.with((qx, qy) => [qx + 7, qy - 8, 1], () => M.tinted(P, 1, edge, s, () => H.figure(P, { ...o, rim: edge }), 0)); // the side the light comes from
      M.tinted(P, 0.95, "#070219", s, () => H.figure(P, { ...o, rim: edge }), 0);
    });
  });
}
// their light: a thread from every one of them, those we see and those behind us, closing on the mandala he holds. past: only those that go
// behind him; k 0..1 their strength, go 0..1 how far they have come
const FEED = [[-40, 300], [-40, 540], [90, 780], [250, 780], [420, 780], [600, 780], [790, 780], [980, 780], [1320, 560]];
function feed(P, to, t, { k, go, past }) {
  [...FEED, ...RANK.map((w) => rankPaw(w, 1, 0))].forEach(([x, y], i) => {
    if ((x < 60 && y < 600) !== past) return;
    const on = (v) => [mix(x, to[0], v), mix(y, to[1], v)], u = (t * 2.8 + hash(i + 4)) % 1, tip = on(go);
    P.line([[x, y], on(go / 2), tip], [20 * k, 13 * k, 7 * k], "#ff5a10", { add: 1, soft: 11, a1: 0.45 * k, wob: 0 });
    P.line([[x, y], on(go / 2), tip], [8 * k, 5.5 * k, 3.4 * k], "#ffa02c", { wob: 0.6 });
    P.line([[x, y], on(go / 2), tip], [3.4 * k, 2.4 * k, 1.5 * k], [2.8, 2.3, 1.3], { wob: 0 });
    if (u < go) P.line([on(Math.max(0, u - 0.12)), on(u)], [0, 11 * k], [3, 2.5, 1.4], { wob: 0 }); // it runs toward him
  });
}
// the bargain framing for the last time. The light goes through; the giant is wound backwards like the dial of a clock, cracks, breaks, and
// all of it, plates, disk and dark, goes round and down into his paw. One shot, no cut
function kill(F, t) {
  const hit = t - BLAST, d = twos(t), view = step(1.25), cam = V.heroCam(F, view), arm = mix(0.58, 1, smooth(15.42, 15.86, d)), low = H.paw("back", 0.58), lens = [low[0] + 55, low[1] + 10], from = toFrame(F, cam, lens);
  const ticks = Math.floor(Math.max(0, hit - 0.1) * 8), turn = hit > 0.1 ? -(ticks + outBack((hit - 0.1) * 8 - ticks)) * 0.42 : 0, gone = t - BREAK, blowback = Math.exp(-Math.max(0, hit - 0.1) * 5);
  const split = gone > 0 ? 0.10 * outCubic(gone / 0.05) + 0.62 * outCubic((gone - 0.12) / 0.7) : 0, fold = smooth(15.9, 16.82, t), out = smooth(BREAK + 0.12, BREAK + 0.5, d);
  const sky = { t, eyes: 1 - 0.94 * out, wake: 1, mouth: mix(0.75, 0.35, smooth(0.2, 0.7, hit)), fear: smooth(0, 0.2, hit), sour: 1, crack: 0.5 + 0.5 * outCubic((hit - 0.08) / 0.45), turn: Math.max(turn, -3.4), dial: 1 - out, split, lit: 1 - 0.2 * out, fold, notches: 57, loom: 0.10, lean: [60 * blowback, -34 * blowback], tilt: 0.16 * blowback };
  if (hit < 2 * FR - 1e-4) {
    const n = Math.floor(hit * 24 + 1e-3), h = V.faceOn(view, sky).pt(0, 1);
    return impact(F, { view, sky, hit: h, paper: ["#fff3dc", "#0a0220"][n], ink: ["#0a0220", "#ffd9a0"][n], seed: n * 17, hero: { cam, o: { view: "back", t: d, arm: 0.58, arm2: 1, power: 1 } }, bolt: from });
  }
  const paw = H.paw("back", 1), ball = toFrame(F, cam, [paw[0] + 24, paw[1] - 128]), beam = 1 - smooth(15.16, 15.3, t), arm2 = 1 - smooth(15.5, 15.9, d);
  V.back(F, view, { ...sky, at: ball });
  const brow = F.giant.pt(0, 1.0), go = outCubic((hit - 2 * FR + 0.03) / 0.08), end = [mix(from[0], brow[0], go), mix(from[1], brow[1], go)], fed = { k: beam, go: outCubic((hit - 2 * FR + 0.05) / 0.12) }, swell = smooth(0.12, 0.55, hit), grow = beam * mix(0.75, 1.3, swell); // it grows as they feed it
  F.cels((P) => {
    if (gone > 0) { V.star(P, brow, 300 * Math.exp(-gone * 7), t, Math.exp(-gone * 5)); burst(P, gone, ...brow, 40, 900, "#1a0640", 41); }
    if (beam > 0) { feed(P, from, t, { ...fed, past: true }); V.ray(P, from, end, 125 * grow, 165 * grow, hit, 5, beam, FIREPAL); V.star(P, end, 160 * beam * (1 + 0.3 * blowback), hit, beam); }
  });
  F.cels((P) => { P.fill(oval(640, 420, 350, 400), { col: "#04010f", a1: 0.5, soft: 260, wob: 0 }); if (beam > 0) P.fill(oval(...lens, 420), { col: [0.6, 0.24, 0.05], add: 1, soft: 330, a1: 0.45 * beam, wob: 0 }); }, cam);
  F.cels((P) => {
    if (beam > 0) M.shield(P, ...lens, mix(150, 185, swell), { t, k: 1, tilt: 0.42, roll: -0.12, on: beam });
    P.with(act(t, { x: 640, foot: 690, top: 130, snap: 3, keys: [[0, 0, 0, 0], [14.66, -0.07, 0.05, -0.03], [15.3, 0, 0, 0], [15.95, 0.02, 0.01, 0]] }), () => H.figure(P, { view: "back", t: d, power: mix(1, 0.4, fold), glow: 0.8 * beam, eye: 1, arm, arm2, rim: beam > 0 ? "#ffd08a" : "#e0a4ff" }));
  }, cam);
  if (beam > 0) F.cels((P) => { feed(P, from, t, { ...fed, past: false }); V.star(P, from, 70 * beam, hit + 0.4, beam); });
  if (fold > 0.55) F.cels((P) => { const k = smooth(0.55, 1, fold); M.sphere(P, ...ball, 50 * k, { t, k, wind: 1 - smooth(0.9, 1, fold) }); looking(P, ball, 50 * k, k); });
  V.front(F, view, { t, far: 5.6 });
  const lower = smooth(15.95, 16.5, t);
  if (lower < 1) F.cels((P) => rank(P, t, d, 1 - 0.75 * smooth(15.45, 15.8, d), 0.75 * lower * lower, beam));
  if (gone > 0 && gone < 0.8) F.cels((P) => pieces(P, brow, gone));
  return { bloom: 0.85, bars: 0.045, zoomBlur: 0.05 * Math.exp(-(hit - 2 * FR) * 16) + (gone > 0 ? 0.06 * Math.exp(-gone * 12) : 0), zoomAt: [brow[0] / 1280, 1 - brow[1] / 720] };
}
// it is still in there: two small slanted eyes in the ball, going out
function looking(P, [x, y], r, k) {
  if (k <= 0) return;
  for (const m of [1, -1]) {
    const f = (u, v, c) => [x + m * u * r, y + v * r, c], q = [f(0.12, 0.02, 1), f(0.34, -0.14), f(0.62, -0.2, 1), f(0.5, 0.06), f(0.3, 0.12)];
    P.fill(q, { col: [0.6, 0.2, 1.2], add: 1, soft: r * 0.14, a1: 0.8 * k, wob: 0 }); P.fill(q, { col: [2.4, 2.1, 2.8], ink: "#12042c", inkW: Math.max(1.5, r * 0.03), a1: k, wob: 0 });
  }
}

// ---- the shots ------------------------------------------------------------------------------------------------------------------
const DOOR = [402, 262]; // the lab's open door in the plates
const SHOTS = [
  // A: the dock. Green light under the pup, a ring of time round it; the hollow opens and it is gone
  [0, (F, t) => {
    const d = twos(t), dive = inCubic(ramp(1.02, 1.32, t)), zoom = 1 + 0.62 * smooth(0.2, 0.95, t) + 6.0 * dive ** 1.3, cam = { x: 664 - mix(24, 0, smooth(0.2, 1.1, t)) / zoom, y: Math.min(720 - 360 / zoom, 604 - mix(244, 60, smooth(0.2, 1.0, t)) * (1 - dive) / zoom), zoom };
    if (t < 0.5) { plate(F, t, cam); }
    else empty(F, t, cam);
    const calm = 1 - smooth(0.4, 0.9, t);
    F.cels((P) => {
      const up = smooth(0.38, 0.6, t), wide = outBack(ramp(0.66, 1.0, t));
      if (t > 0.38) P.fill(oval(664, 602, 130 + 60 * up, 34 + 16 * up), { col: [0.1, 0.9, 0.55], add: 1, soft: 40, a1: 0.7 * up, wob: 0 });
      if (wide > 0) {
        P.fill(oval(664, 604, 190 * wide, 64 * wide), { col: [0.42, 0.12, 1.0], add: 1, soft: 26, a1: 0.7, wob: 0 });
        const lip = oval(664, 604, 178 * wide, 59 * wide, 40); P.line([...lip, lip[0]], [9, 9], "#1a0636", { wob: 3 }); P.line([...lip, lip[0]], [3.6, 3.6], [1.5, 1.0, 2.2], { wob: 3 });
      }
    }, cam);
    const whirl = outBack(ramp(0.66, 1.0, t)); // over the floor of the dock, under its lip
    if (whirl > 0) F.cels((P) => M.gate(F, P, { x: 664, y: 604, r: 59 * whirl, squash: 3, open: 1, t: t * 3, hole: 0, lip: "#7a2cff", part: "inside", cam }), cam);
    if (t >= 0.38) F.cels((P) => { // the pup: startled up off the sand, held for a breath, then down
      const jump = 26 * outCubic(ramp(0.66, 0.84, d)), sink = inCubic(ramp(1.0, 1.24, d)), k = smooth(0.38, 0.62, t), ring = { t: t * 2, k: 0.34 * k, tilt: 0.9, roll: -0.06 }, by = 572 - jump + 42 * sink, rr = 88 * (1 - 0.9 * sink);
      M.bands(P, 660, by, rr, { ...ring, half: "back" });
      if (t >= 0.5) { const s = 1 / H.PLATE_K, c = Math.cos(sink * 2.4) * s * (1 - sink), n = Math.sin(sink * 2.4) * s * (1 - sink); P.with((x, y) => { const u = x - 640, v = y - 590; return [mix(660, 664, sink) + u * c - v * n, 560 - jump + 46 * sink + u * n + v * c, s * (1 - sink)]; }, () => H.change(P, { u: 0, t: d })); }
      M.bands(P, 660, by, rr, { ...ring, half: "front" });
    }, cam);
    const go = ramp(1.1, 1.32, t);
    return { bloom: 0.5 * (1 - calm), vig: 0.35 * (1 - calm), grain: 0.03 * (1 - calm), fringe: 0.01 * (1 - calm), sat: 1, knee: 1.0, zoomBlur: 0.3 * go * go, zoomAt: [0.51, 0.3], flash: 0.6 * smooth(1.24, 1.33, t), flashC: [0.12, 0.04, 0.34] };
  }],
  // the fall: the island is a coin of daylight above; paws lengthen, the robe wraps, the cape flies in and claps on
  [1.33, (F, t) => {
    const a = t - 1.33, d = twos(t), u = path(t, [[1.33, 0.04], [1.5, 0.2], [1.72, 0.54], [1.92, 0.82], [2.06, 1], [2.2, 1]])[0], day = mix(190, 26, outCubic(a / 0.8));
    const top = [760 - 30 * a, 150], cam = { x: 640, y: mix(560, 420, smooth(0.05, 0.4, a)), zoom: mix(1.04, 0.92, smooth(0, 0.6, a)), roll: 0.16 * Math.cos(a * 2.4) };
    F.sky("FALLING", { t, b: [...top, 0, 0], roll: 0 });
    F.cels((P) => { M.gate(F, P, { x: top[0], y: top[1], r: day, open: 1, t, tex: still(F, t), part: "inside" }); const c = oval(...top, day * 0.92, day, 36); P.line([...c, c[0]], [day * 0.09 + 3, day * 0.09 + 3], "#12042c", { wob: 3 }); P.line([...c, c[0]], [day * 0.03 + 2, day * 0.03 + 2], [0.5, 2.3, 1.5], { wob: 3 }); });
    F.cels((P) => { P.fill(oval(640, 480, 330, 330), { col: "#07021c", a1: 0.7, soft: 220, wob: 0 }); P.with(moved({ ang: 0.1 * Math.sin(a * 5), y: 20 * Math.sin(a * 7) }, 640, 430), () => H.change(P, { u, t: d, rim: "#d8b8ff", power: 0.05 })); }, cam);
    F.sky("SPEED", { t, a: "#e8d4ff", aa: 0.4, b: [...top, 0.7, 0], k: 1, blend: "over" });
    return { bloom: 0.8, flash: 0.4 * (1 - ramp(0, 0.08, a)), flashC: [0.12, 0.04, 0.34], zoomBlur: 0.5 * inCubic(ramp(0.76, 0.88, a)), zoomAt: [top[0] / 1280, 1 - top[1] / 720] };
  }],
  // B: the scale. He goes by the lens and is a spark; a ringed world slides past; the black hole turns, and its ring is the outline of a face
  [2.2, (F, t) => {
    const [ex, ey, ez, sx, sy, fov, roll, loom] = path(t, [[2.2, 4, 62, 452, 930, 190, 66, 0.34, 0.6], [2.7, 22, 46, 330, 860, 240, 60, 0.16, 0.85], [3.1, 10, 26, 200, 780, 300, 54, 0.02, 1.15], [3.55, -2, 14, 100, 740, 322, 49, -0.03, 1.4], [3.96, -4, 9, 58, 730, 326, 46, -0.02, 1.62]]);
    const view = V.aim([ex, ey, ez], sx, sy, fov, roll), d = twos(t), wake = smooth(2.78, 3.3, t), open = outBack(ramp(3.38, 3.52, d));
    V.back(F, view, { t, wake, eyes: clamp(open, 0, 1.05), mouth: 0.7 * smooth(3.62, 3.86, d), anger: 0.55 * smooth(3.5, 3.9, t), charge: 0.2, loom, notches: 0, gaze: 560, tilt: 0.10 * (1 - smooth(3.0, 3.6, t)) });
    const WAY = [[2.2, 170, 620, 0.75], [2.42, 440, 490, -0.35], [2.75, 610, 452, -1.2], [3.2, 716, 356, -1.8], [3.96, 730, 366, -2.05]]; // into the middle of the dark, where the face will be
    const [x, y, ls] = path(t, WAY), s = Math.exp(ls);
    // his light: a thread of crimson and gold that says where he is
    const tail = Array.from({ length: 12 }, (_, i) => { const [px, py, q] = path(Math.max(2.2, t - i * 0.055), WAY); return [px - i * (3 + 6 * Math.exp(q)), py + i * 5]; });
    F.cels((P) => {
      P.fill(oval(x, y, 90 + 200 * s), { col: "#04010f", a1: 0.6 * smooth(2.6, 3.1, t), soft: 90, wob: 0 });
      P.fill(oval(x, y, 60 + 120 * s), { col: [0.7, 0.3, 0.1], add: 1, soft: 60 + 60 * s, a1: 0.5, wob: 0 });
      P.line(tail, [Math.max(11, 50 * s), 0], [1.3, 0.1, 0.16], { a1: 0.9, wob: 0 }); P.line(tail, [Math.max(4.4, 16 * s), 0], [2.6, 1.5, 0.4], { wob: 0 });
    });
    F.cels((P) => P.with((px, py) => { const c = Math.cos(-0.34 - 0.2 * (t - 2.2)) * s, n = Math.sin(-0.34 - 0.2 * (t - 2.2)) * s, u = px - 680, v = py - 400; return [x + u * c - v * n, y + u * n + v * c, s]; }, () => H.figure(P, { view: "fly", t: d, power: 0.05, glow: 0.4, arm: 0.6, rim: "#ff9ad8", wind: 1.8 })));
    V.front(F, view, { t, far: 40 });
    return { bloom: 0.85, bars: 0.075, zoomBlur: 0.10 * (1 - smooth(2.2, 2.6, t)) + 0.05 * Math.exp(-Math.max(0, t - 3.42) * 9) * (t > 3.42 ? 1 : 0), zoomAt: [0.55, 0.5], flash: t < 2.24 ? 0.4 : 0, flashC: [0.2, 0.08, 0.45] };
  }],
  // one eye of it is a sky with a hole in it, and it has seen him
  [3.96, (F, t) => {
    const a = t - 3.96, q = outCubic(a / 0.2);
    before(F, t, { eye: { pupil: mix(190, 62, q), open: mix(0.72, 1, outCubic(a / 0.1)), look: [mix(700, 646, q), 352], fear: 0, lights: 0 },
      he: { x: 640, y: 470 - 26 * a, h: 128 + 34 * a, arm: 0, power: 0.02, glow: 0.7, wind: 2 } });
    return { bloom: 0.95, bars: 0.075, zoomBlur: 0.05 * Math.exp(-a * 12) };
  }],
  // C: day 1. He lands alone before it. It strikes, and he breaks
  [4.4, (F, t) => {
    const hit = 5.3, fall = 1 - inCubic(ramp(4.36, 4.5, t)), s = t >= hit ? struck(t - hit) : null;
    stage(F, t, {
      view: V.BARGAIN, sky: { eyes: mix(0.72, 1, smooth(4.8, 5.1, t)), notches: 0, ...breath(t, 5.22, 0.5) },
      me: s ? s.me : { power: 0, eye: 1, arm: 0, arm2: 0, mouth: 0 }, move: s?.move ?? { y: -760 * fall, ang: -0.1 * fall }, broke: s?.broke, dark: s?.dark,
      keys: [[0, 0, 0, 0], [4.5, 0.05, 0.16, 0], [4.72, 0, 0, 0], [5.0, -0.05, 0.02, -0.02]],
      blow: t >= 5.2 ? { age: t - 5.2, kind: "spikes" } : null,
      over: (view, cam, home) => F.cels((P) => burst(P, t - 4.5, home[0], home[1] + 140, 14, 190, "#3a1a86", 5)),
    });
    const go = t - hit;
    return { bloom: 0.85, bars: 0.045, zoomBlur: go > 0 ? 0.08 * Math.exp(-go * 10) : 0 };
  }],
  // D: time winds back: the lances go home, the pieces fly together, green rings turn the wrong way round him
  [5.6, (F, t) => {
    const u = ramp(5.56, 6.02, t), v = 1 - smooth(0, 0.5, u);
    stage(F, t, { view: V.BARGAIN, sky: { eyes: 1, ...breath(5.22 - 0.5 * (1 - v), 5.22, 0.5) }, ...winding(u), blow: v > 0.02 ? { age: 0.40 * v, kind: "spikes" } : null, hush: 0.6 });
    return GREEN;
  }],
  // E: day 2. The first cut in the rock; the same rock, the same mouth. One small shield; it holds for a breath
  [6.0, (F, t) => { tally(F, t, { idx: 0, q: ramp(6.05, 6.22, t), power: 0.05, wide: 0.86, sky: { mouth: 0.2 } }); return { bloom: 0.8, bars: 0.045 }; }],
  [6.36, (F, t) => {
    const d = twos(t), one = 6.76, hit = 7.02, s = t >= hit ? struck(t - hit, { power: 0.1 }) : null, wind = ramp(7.16, 7.33, t);
    if (wind > 0.02) { stage(F, t, { view: V.BARGAIN, sky: { eyes: 1, notches: 1, anger: 0.6, mouth: 0.4 }, ...winding(0.12 + 0.86 * wind, { power: 0.1 }), hush: 0.6 }); return GREEN; }
    stage(F, t, {
      view: V.BARGAIN, sky: { eyes: 1, notches: 1, ...breath(t, one - 0.06, 0.34) },
      me: s ? s.me : { power: 0.1, eye: 1, arm: HOLD * outBack(ramp(6.4, 6.54, d)) }, move: s?.move, broke: s?.broke, dark: s?.dark, keys: [[0, 0, 0, 0], [6.4, 0.05, 0.03, 0.01], [one, -0.1, 0.07, -0.05], [6.95, -0.16, 0.1, -0.07]],
      held: t > 6.44 && t < hit + 0.05 ? [{ arm: HOLD, r: 165, k: 0.5, on: ramp(6.44, 6.6, t), broken: ramp(6.93, 7.3, t) }] : [],
      blow: t >= one - 0.08 ? { age: Math.min(t - one + 0.08, t < hit ? 0.3 : 0.3 + t - hit), kind: "spikes", on: t < hit ? "held" : "him" } : null,
    });
    return { bloom: 0.85, bars: 0.045 };
  }],
  // F: day 9. One step nearer, and it has stopped smiling. Two shields, a dodge; then the arm he did not see
  [7.33, (F, t) => {
    const one = 7.48, two = 7.74, swat = 8.08, u = 0.35, under = smooth(7.64, 7.74, t) * (1 - smooth(7.94, 8.02, t)), paw = HOLD - 0.42 * under;
    const hop = Math.sin(Math.PI * ramp(7.66, 7.98, t)), away = ramp(swat, swat + 0.16, t), rew = ramp(8.24, 8.5, t), far = rew > 0 ? 1 - outCubic(rew) : away;
    const move = t < swat ? { x: 150 * smooth(7.66, 7.96, t), y: -250 * hop, ang: 0.3 * hop } : { x: 150 * far - 1500 * far, y: -260 * far, ang: -3 * far };
    const g = Math.max(smooth(7.34, 7.46, t) * (1 - smooth(7.56, 7.68, t)), smooth(7.64, 7.76, t) * (1 - smooth(7.95, 8.1, t)));
    stage(F, t, {
      view: step(u), sky: { eyes: 1, notches: 8, anger: 0.45 + 0.5 * g, sour: 0.45, mouth: 0.9 * g, charge: g, crack: 0.12, loom: 0.1 + 0.1 * g, tilt: -0.08 + 0.05 * g },
      me: t < swat + 0.16 || rew > 0.1 ? { power: 0.22, glow: 0.2, eye: 1, arm: t < swat ? paw : 0.4, arm2: 1, mouth: t > swat && rew <= 0 ? 1 : 0 } : null, move,
      keys: [[0, 0, 0, 0], [7.36, 0.04, 0.02, 0], [7.56, -0.08, 0.05, -0.03], [7.64, 0.05, 0.12, 0], [7.98, 0.03, 0.1, 0], [8.04, -0.04, 0, 0]],
      held: t < swat + 0.02 ? [{ hand: "R", arm: paw, off: [68 + 12 * under, 52 + 18 * under], r: 178 - 8 * under, k: 0.75, on: ramp(7.3, 7.42, t) }, { hand: "L", arm: 1, r: 135, k: 0.65, on: ramp(7.33, 7.46, t) }] : [],
      blow: t >= one && t < two ? { age: t - one, kind: "spikes", on: "held" } : t >= two && t < 8.06 ? { age: t - two + 0.06, kind: "beam", to: [440, 588] } : null,
      over: () => F.cels((P) => { sweep(P, rew > 0 ? 0 : ramp(7.94, 8.24, t)); if (t >= swat) burst(P, t - swat, 500, 440, 20, 480, [2.4, 1.2, 0.5], 9); }), wind: rew > 0 ? clamp(0.1 + 0.88 * rew, 0, 0.99) : 0,
    });
    return rew > 0 ? GREEN : { bloom: 0.85, bars: 0.045, zoomBlur: t > swat && t < 8.2 ? 0.05 : 0 };
  }],
  // G: the run of returns
  [RUN0, run],
  // H: silence. His eyes open
  [11.0, (F, t) => {
    const a = t - 11, d = twos(t), eye = outCubic(ramp(11.24, 11.36, d)), smile = smooth(11.7, 11.95, d), pull = smooth(11.62, 12.3, t), seen = smooth(11.66, 11.95, t);
    const z = mix(1.34, 0.42, pull) + 0.02 * a, view = V.aim([0, 1, 9], 640, 262, 40);
    V.back(F, view, { t, eyes: 1, fear: 1, crack: 0.62, mouth: 0.4, loom: 1.2, rock: false, gaze: 640, wake: 1 });
    F.cels((P) => { flood(P, "#04010d", 1 - 0.97 * seen); P.fill(oval(640, 330, 520, 300), { col: [0.02, 0.28, 0.17], add: 1, soft: 300, a1: eye * (1 - 0.8 * seen), wob: 0 }); P.fill(oval(640, 620, 420, 330), { col: "#070216", a1: 0.75 * seen, soft: 150, wob: 0 }); });
    F.cels((P) => H.closeup(P, { t: d, eye, power: 1, smile: 0.15 + 0.85 * smile, rim: "#caa8ff" }), { x: 640, y: 322, zoom: z, sy: mix(0, 166, pull) });
    F.cels((P) => { if (eye < 1) flood(P, "#04010d", 0.62 * (1 - eye)); });
    return { bloom: 0.7, bars: mix(0.11, 0.075, pull), vig: 0.6, fade: a < FR ? 0.8 : 0 };
  }],
  // I: day 57, and the end of it (kill)
  [T57, day57],
  // J: all of it in one small sphere over his paw. He looks at it, not at us
  [16.92, (F, t) => {
    const a = t - 16.92, d = twos(t), view = step(1), cam = { x: 740 + 10 * a, y: 330, zoom: 1.02 + 0.2 * outCubic(a / 0.95) }, [px, py] = H.paw("side", 1), by = py - 92 + 5 * Math.sin(t * 2.4);
    V.back(F, view, { t, fold: 1, at: [830, 300], eyes: 0, rock: false });
    F.cels((P) => {
      P.fill(oval(px + 16, py - 96, 260), { col: [0.5, 0.2, 0.5], add: 1, soft: 240, a1: 0.5, wob: 0 });
      for (let i = 0; i < 9; i++) { const u = i * 0.7 + t * 0.5, R = 200 + 46 * (i % 4), x = px + 14 + Math.cos(u) * R, y = by + Math.sin(u) * R * 0.42 - 20, r = 7 + 9 * hash(i + 3), q = Array.from({ length: 5 }, (_, j) => { const b = j * 1.257 + u * 3 + hash(i * 5 + j) * 0.6; return [x + Math.cos(b) * r, y + Math.sin(b) * r, 1]; }); if (Math.sin(u) < 0) P.fill(q, { col: "#2a1466", ink: "#0a0320", inkW: 2, rim: "#ffc08a", rimW: 4, rimDir: [Math.sign(px + 14 - x), 0.2] }); } // what is still falling in
      P.with(act(t, { x: 640, foot: 690, top: 130, keys: [[0, 0, 0, 0], [17.3, 0.02, 0.01, 0]] }), () => H.figure(P, { view: "side", t: d, power: 0.05, eye: 0.8, arm: 1, arm2: 0, rim: "#ffc08a", wind: 0.4 }));
      M.sphere(P, px + 14, by, 78, { t, k: 1 }); looking(P, [px + 14, by], 78, 1 - smooth(17.2, 17.5, t));
    }, cam);
    return { bloom: 0.75, bars: 0.075 };
  }],
  // K: home. A ring of sparks on the island; he steps out with it in his paw and sends it in at the door. The cape spins shut, and there is the pup
  [17.8, (F, t) => {
    const d = twos(t), in_ = smooth(17.8, 18.3, t) * (1 - smooth(18.95, 19.42, t)), zoom = mix(1, 1.52, in_), cam = { x: mix(640, 566, in_), y: mix(360, 432, in_), zoom };
    const open = Math.min(ramp(17.82, 18.04, t), 1 - ramp(18.62, 18.8, t)), G = { x: 540, y: 486, r: 124, t, ground: 606, squash: 0.86, lip: "#ff580e", cam };
    const shut = ramp(18.5, 18.66, d), drop = ramp(18.7, 18.96, d), pup = t >= 18.96, done = t >= 19.4;
    if (done) plate(F, t, cam); else empty(F, t, cam);
    const calm = smooth(19.05, 19.42, t);
    if (open > 0) { F.cels((P) => M.gate(F, P, { ...G, open, part: "inside" }), cam); F.cels((P) => M.gate(F, P, { ...G, open, part: "rim" }), cam); }
    if (t >= 18.02 && !done) F.cels((P) => {
      const go = outCubic(ramp(18.02, 18.4, d)), s = mix(0.27, 1 / H.PLATE_K, go), x = mix(546, GROUND[0], go), y = mix(588, GROUND[1], go) - 20 * Math.sin(Math.PI * go), arm = 1 - smooth(18.44, 18.56, d);
      const place = (o) => moved({ x: x - 640, y: y - 690, s, ...o }), land = pup ? Math.sin(Math.PI * ramp(18.96, 19.2, d)) : 0;
      P.fill(oval(x + 8, y + 2, 62 * s / 0.385, 11 * s / 0.385), { col: "#5a2a70", a1: 0.34, soft: 8, wob: 0 });
      if (pup) { burst(P, t - 18.96, x, y - 40, 14, 170, "#c2122f", 4); burst(P, t - 18.96, x, y - 40, 14, 210, [2.4, 1.3, 0.4], 21); } // the cape is gone in embers, behind the pup
      if (pup) P.with(place({ y: y - 690 - 16 * land, sx: 1 - 0.05 * land, sy: 1 + 0.08 * land }), () => H.change(P, { u: 0, t: d }));
      else if (shut < 1) P.with(place(), () => P.with(act(t, { x: 640, foot: 690, top: 130, keys: [[0, 0.1, 0.05, 0.04], [18.4, 0, 0.04, 0], [18.52, 0, 0.1, 0]] }), () => H.figure(P, { view: "front", t: d, power: 0, arm, rim: "#ff9fb8", eye: 1 })));
      if (shut > 0 && !pup) P.with(place(), () => H.whirl(P, { t: d, h: mix(620, 250, outCubic(drop)) * mix(0.55, 1, shut), w: mix(230, 190, drop), rim: "#ff9fb8" }));
      // the sphere: on his paw, then home
      const [bx, by] = place()(...H.paw("front", 1)), u = smooth(18.42, 19.0, t), r = mix(20, 7, u), q = [mix(bx + 4, DOOR[0], u), mix(by - 26, DOOR[1], u) - 46 * Math.sin(Math.PI * u)];
      if (t < 19.02) {
        const trail = Array.from({ length: 7 }, (_, i) => { const w = Math.max(0, u - i * 0.05); return [mix(bx + 4, DOOR[0], w), mix(by - 26, DOOR[1], w) - 46 * Math.sin(Math.PI * w)]; });
        if (u > 0.02) { P.line(trail, [r * 1.5, 0], "#ff2fa8", { a1: 0.55, wob: 0 }); P.line(trail, [r * 0.6, 0], [1.4, 1.7, 2.4], { wob: 0 }); }
        M.sphere(P, ...q, r, { t, k: 1 });
      } else { const g = 1 - ramp(19.02, 19.34, t); P.fill(oval(...DOOR, 90, 110), { col: [0.35, 0.5, 1.0], add: 1, soft: 90, a1: 0.8 * g, wob: 0 }); for (const [ax, ay] of [[1, 0], [0, 1.3]]) P.line([[DOOR[0] - 60 * ax * g, DOOR[1] - 60 * ay * g], DOOR, [DOOR[0] + 60 * ax * g, DOOR[1] + 60 * ay * g]], [0, 9 * g, 0], [2, 2.3, 2.9], { wob: 0 }); }
    }, cam);
    return { bloom: 0.55 * (1 - calm), vig: 0.3 * (1 - calm), grain: 0.03 * (1 - calm), fringe: 0.01 * (1 - calm), sat: 1, knee: 1.05 };
  }],
  // the dock, untouched
  [19.45, (F, t) => { plate(F, t); return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 }; }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 18.3 ? [0, 0] : shake(t, HITS);
  F.end({ t, bloom: 0.85, vig: 0.5, ...SHOTS[i][1](F, t), ...strike(F, t, STRIKES) });
}
