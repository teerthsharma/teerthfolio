// Shot 11, 13.1 to 15.1 s: back to back. He is behind the tall one, facing us, eyes shut. The red blade parts and falls, the tall one
// sinks, and the colour runs from his feet to every wall.
import { mix } from "../painter.js";
import { burst, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { INK } from "./instinct-seal.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { vaderBack } from "./sealda-enemy.js";
import { dust, DROP, hall, hash, LOOK, oval, place, RED, sparks } from "./sealda-kit.js";

const HOR = 236, FOOT = [370, 520], S = 0.62, LAND = 14.35, SINK = 14.4, OPEN = 14.45;
const ground = (x, y) => { const z = 1700 / (y - HOR + 100); return [((x - 640) * z) / 920, z * 0.55]; };
const TRAIL = [FOOT, [520, 548], [670, 610], [850, 700]].map(([x, y]) => ground(x, y));
const v2 = ([a, b]) => `vec2(${a.toFixed(3)}, ${b.toFixed(3)})`;

// the floor over the hall's. uA.x: the wave's age
const FLOOR = glsl`
float seg(vec2 p, vec2 a, vec2 b) { vec2 e = b - a; return distance(p, a + e * clamp(dot(p - a, e) / dot(e, e), 0., 1.)); }
void main() {
  vec2 p = sheet(); float fy = p.y - ${HOR}., age = uB.x, z = 1700. / (max(fy, 0.) + 100.);
  vec2 w = vec2((p.x - 640.) * z / 920., z * .55);
  float R = max(age, 0.) * 14. + max(age, 0.) * age * 22.;
  if (fy <= 0.) {
    float k = smoothstep(.3, .8, age), up = exp(fy / 110.), a = fbm(vec2(p.x * .004 - uT * .05, 3.)) * 3.;
    vec3 c = .5 + .5 * cos(6.2832 * (a + vec3(0., .33, .66)));
    o = vec4(c * up * k * .2 + vec3(.6, .8, 1.) * exp(fy / 9.) * k * .5, 0.); return;
  }
  vec2 g = vec2(1., 1.732), a = mod(w, g) - g * .5, b = mod(w - g * .5, g) - g * .5, h = dot(a, a) < dot(b, b) ? a : b, id = w - h - g * .5, mid = id + g * .5;
  float hex = max(abs(h.x), dot(abs(h), vec2(.5, .866))), edge = .5 - hex;
  float r_ = floor(id.y / .866 + .5), q_ = floor(id.x - r_ * .5 + .5), k = mod(q_, 2.) + 2. * mod(r_, 2.);
  vec3 tint = k < .5 ? vec3(1., .66, .08) : k < 1.5 ? vec3(.02, .82, .7) : k < 2.5 ? vec3(1., .14, .4) : vec3(.4, .24, 1.);
  float d = distance(mid, ${v2(TRAIL[0])}), on = step(d, R) * step(0., age), front = on * exp(-(R - d) * .5) * (1. - smoothstep(.6, 1., age)), pop = on * exp(-(R - d) * .2);
  float road = step(min(min(seg(mid, ${v2(TRAIL[0])}, ${v2(TRAIL[1])}), seg(mid, ${v2(TRAIL[1])}, ${v2(TRAIL[2])})), seg(mid, ${v2(TRAIL[2])}, ${v2(TRAIL[3])})), .56);
  float shine = .78 + .34 * fbm(vec2(p.x * .012, p.y * .02));
  vec3 base = mix(vec3(.022, .032, .082) + .012 * mod(k, 3.) * vec3(.6, .7, 1.), tint * .44 * shine + tint * smoothstep(.2, .07, edge) * .3, road);
  vec3 lit = tint * (.54 + .26 * pop) * shine + tint * smoothstep(.2, .07, edge) * .3 + vec3(1) * smoothstep(.1, .075, edge) * smoothstep(.05, .075, edge) * .22;
  lit *= 1. - .25 * smoothstep(-.3, .35, h.y);
  vec3 c = mix(base, lit, on) + (tint * 1.4 + .4) * front;
  float joint = smoothstep(.045, .022, edge);
  c = mix(c, mix(vec3(.004, .004, .012), vec3(.02, .05, .12), on), joint);
  c += vec3(.05, .12, .26) * smoothstep(.072, .046, edge) * smoothstep(.022, .046, edge) * (1. - max(on, road));
  c *= 1. - .35 * smoothstep(9., 17., z);
  c += vec3(.3, .42, .8) * exp(-fy / 18.) * .5;
  o = vec4(c, 1.);
}`;

const HAND = [556, 376], AIM = -0.87, MID = 148, LONG = 300;
const along = (r, from = HAND, a = AIM) => [from[0] + r * Math.cos(a), from[1] + r * Math.sin(a)];
function glow(P, a, b, k) {
  P.line([a, b], [96, 96], [0.55, 0.02, 0.01], { add: 1, soft: 48, a1: 0.6 * k, wob: 0 });
  P.line([a, b], [28, 24], RED, { add: 0.5, soft: 7, a1: k, wob: 0 });
  P.line([a, b], [18, 15], [2.8, 0.2, 0.12], { a1: k, wob: 0 });
  P.line([a, b], [7, 6], [3.2, 2.4, 2.2], { a1: k, wob: 0 });
}
// the blade held out to his right; cut at 13.6, from DROP the upper half tips over and falls; at the end the stump dies to the hilt
function sabre(P, now, t) {
  const k = 1 + 0.06 * Math.sin(t * 19), a = now - DROP, f = Math.floor(now * 24 + 1e-3);
  if (a < 0) {
    glow(P, along(0), along(LONG), k * (f === 327 || f === 329 ? 0.25 : 1));
    if (now >= 13.6 - 1e-3) {
      const q = [along(MID - 3, [HAND[0] + 17, HAND[1] + 14]), along(MID + 3, [HAND[0] - 17, HAND[1] - 14])];
      P.line(q, [0, 14, 0], [0.3, 1.6, 0.6], { add: 1, soft: 6, wob: 0 }); P.line(q, [0, 5, 0], [2.8, 3.4, 2.8], { wob: 0 });
    }
  } else {
    const die = ramp(14.8, 15.0, now), sputter = die > 0 && hash(f) > 0.5 ? 0.4 : 1;
    if (die < 1) glow(P, along(0), along((MID - 6) * (1 - die)), k * 0.8 * sputter);
    if (die > 0.5) {
      const tip = along(8), up = ramp(14.9, 15.1, now);
      P.line([0, 1, 2, 3, 4, 5].map((i) => [tip[0] + 10 * Math.sin(i * 1.7 - now * 14) * (i / 5), tip[1] - i * (8 + 22 * up)]), [6, 11, 15, 17, 13, 1], "#c4c8e4", { a1: 0.85, soft: 5, wob: 8 });
      P.line([along(-4), along(4)], [13, 13], "#3a0a10");
    }
    const u = ramp(0, LAND - DROP, a), c = along((MID + LONG) / 2), x = mix(c[0], 690, u), y = mix(c[1], 556, u * u) - 26 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u), ang = mix(AIM, 0.06, u * u * 0.55 + u * 0.45);
    const out = (1 - ramp(LAND, LAND + 0.14, now)) * (now > LAND && hash(Math.floor(now * 24)) > 0.5 ? 0.45 : 1);
    if (out > 0.02) glow(P, along(-72, [x, y], ang), along(72, [x, y], ang), out);
    else P.line([along(-72, [x, y], ang), along(72, [x, y], ang)], [9, 9], "#3a0a10");
    P.fill(oval(...along(MID - 6), 8, 8, 8), { col: [3, 1.8, 0.8], soft: 5, wob: 0 });
    if (now >= LAND) { sparks(P, t, 706, 558, 0.22 * Math.max(0, 1 - (now - LAND) * 4), 22); burst(P, now - LAND, 706, 558, 14, 300, "#ff6a4a", 4); }
  }
}
function arm(P, slump, red) {
  const q = [[470, 330], [506, 334], [544, 362], [576, 372], [574, 398], [540, 398], [488, 388], [452, 372]].map(([x, y]) => [x, y + slump]);
  P.fill(q, { col: "#1c1826", col2: "#05040b", grad: [520, 340 + slump, 500, 400 + slump], hard: 0.55, ink: INK, inkW: 6, rim: "#ff3a2e", rimA: red, rimW: 9, rimDir: [0.2, -1] });
}

export function shot11(F, t) {
  if (!F.air.SD_S11) F.shader("SD_S11", FLOOR);
  const now = 13.1 + t, age = now - DROP, push = smooth(0, 2, t);
  const cam = { x: mix(646, 634, push), y: 360, zoom: mix(1.0, 1.042, push), roll: mix(0.012, 0.004, push) };
  const nod = smooth(SINK, SINK + 0.34, now), slump = smooth(SINK + 0.09, SINK + 0.5, now), settle = smooth(SINK + 0.16, SINK + 0.68, now);
  const spent = smooth(14.8, 15.05, now), sink = 30 * slump + 25 * spent, red = 1 - spent;
  hall(F, now, { foe: 0.15, hor: HOR, R: 248, win: [372, 196], broke: 1, cam });
  F.sky("SD_S11", { t: now, b: [age, 0, 0, 0], blend: "over", ...cam });
  F.cels((P) => {
    // cold light behind the helmet so that its outline is all there from the first frame
    P.fill(oval(372, 190, 250, 190), { col: [0.1, 0.2, 0.42], add: 1, soft: 130, a1: 0.8, wob: 0 });
    P.fill(oval(FOOT[0], FOOT[1] + 6, 250, 30), { col: "#000004", a1: 0.8, soft: 18 });
    P.with((x, y) => [FOOT[0] + (x - 640) * S, FOOT[1] + (y - 736) * S, S], () => vaderBack(P, { t, nod: (48 / S) * nod, slump: (30 / S) * slump, settle, swing: 74 * Math.sin(Math.PI * ramp(13.1, 13.75, now)), red, flare: age >= 0 && age < 0.3 ? 1 - age / 0.3 : 0 }));
    arm(P, sink, red);
    P.with((x, y) => (age < 0 ? [x, y] : [x, y + sink]), () => sabre(P, now, t));
    if (settle > 0 && settle < 1) for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; P.fill(oval(FOOT[0] + s * (150 + 110 * hash(i) * settle), FOOT[1] - 6 - 26 * hash(i + 3) * settle, 22 + 30 * settle, 9 + 12 * settle, 12), { col: "#8a94b8", a1: 0.4 * Math.sin(Math.PI * settle), soft: 14, wob: 14 }); }
  }, cam);
  F.cels((P) => {
    const [x, y] = along(MID);
    if (age > -0.09 && age < 0.05) P.line([[x - 130, y - 92], [x + 130, y + 92]], [0, 12, 0], [2.4, 3.2, 2.6], { wob: 0 });
    if (age >= 0 && age < 0.3) {
      // the light of the cut stays where it falls: on the helmet's red edge (flare, below) and on the small one's near tuft
      const k = 1 - age / 0.3;
      P.fill(oval(850, 436, 110, 110), { col: [0.75, 0.3, 0.24], add: 1, soft: 82, a1: 0.3 * k, wob: 0 });
      sparks(P, t, x, y, 0.3 * k, 34); burst(P, age, x, y, 18, 420, "#ff6a4a", 9);
    }
  }, cam);
  const slit = ramp(OPEN, OPEN + 0.1, now);
  F.cels((P) => {
    P.fill(oval(970, 716, 300, 50), { col: "#000000", a1: 0.7, soft: 30 });
    P.fill(oval(975, 640, 330, 190), { col: [0.1, 0.32, 0.18], add: 1, soft: 150, a1: 0.55, wob: 0 });
    // mirrored: his own blade hangs at the right, far from the lower left
    P.with(place(975, 434, 0.95, 602, 422), () => P.with((x, y) => [1204 - x, y], () => bust(P, { t: twos(t), droop: -100 * (1 - smooth(13.1, 13.5, now)), shut: now < OPEN, open: 0.17 * slit, stick: false, arm: false }, turn({ yaw: -0.2, pitch: 0.07, roll: -0.03 }))));
    const g = Math.max(0, 1 - Math.abs(now - OPEN - 0.14) * 9);
    if (g > 0) P.fill([[1036 - 66 * g, 410], [1036, 407], [1036 + 66 * g, 410], [1036, 413]].map((q) => [...q, 1]), { col: [2.6, 3.2, 2.4], wob: 0 });
    dust(P, t, [0.7, 1.4, 1.0], 36, 37);
  }, cam);
  return { ...LOOK, bloom: 0.46 + 0.14 * ramp(0, 0.2, age) * (1 - ramp(0.4, 1.1, age)), zoomBlur: age >= 0 ? 0.035 * Math.max(0, 1 - age * 6) : 0, zoomAt: [0.3, 0.6] };
}
