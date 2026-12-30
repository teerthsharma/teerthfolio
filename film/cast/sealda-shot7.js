// Shot 7, 9.0 to 10.5 s: the camera on the floor. His feet and ours: wherever the green tip drags, the tiles wake, four colours,
// no two that touch alike; the red tip strikes among them. Then the lock of shot 6.
import { burst, outCubic, ramp } from "../fx.js";
import { glsl } from "../gl.js";
import { flip } from "./seal-head.js";
import { INK } from "./instinct-seal.js";
import { lock } from "./sealda-shot6.js";
import { beam, dust, GREEN, hall, hash, LOOK, oval, RED, sparks } from "./sealda-kit.js";

const HOR = 250, STRIKE = 0.4; // 9.4 s
const X0 = 1230, X1 = 610, SKID = 0.56;
const tipX = (t) => X0 - (X0 - X1) * outCubic(t / SKID), tipY = (x) => 505 + (X0 - x) * 0.085;
const ground = (x, y) => { const z = 1400 / (y - HOR + 40); return [((x - 640) * z) / 900, z]; };

// uA: tip's path on the floor, from-to. uB: the red blade's mark, the shot's time, the tip's screen x now
const FLOOR = glsl`
const float HOR = ${HOR}., X0 = ${X0}., X1 = ${X1}., SKID = ${SKID};
float wake(vec2 m) {
  vec2 a = uA.xy, b = uA.zw, ab = b - a;
  float h = clamp(dot(m - a, ab) / dot(ab, ab), 0., 1.), d = distance(m, a + ab * h), at = 9.;
  vec2 q = a + ab * h;
  float x = clamp(640. + q.x * 900. / q.y, X1, X0), passed = SKID * (1. - pow(max(0., (x - X1) / (X0 - X1)), 1. / 3.));
  if (d < 3.6) at = passed + max(d - .55, 0.) * .085;
  float r = distance(m, uB.xy);
  if (r < 2.8) at = min(at, ${STRIKE} + r * .07);
  return at;
}
// the tile under a floor point: xy its centre, z how far inside its edge, w which of the four colours
vec4 tile(vec2 w) {
  vec2 g = vec2(1., 1.732), a = mod(w, g) - g * .5, b = mod(w - g * .5, g) - g * .5, h = dot(a, a) < dot(b, b) ? a : b, mid = w - h, id = mid - g * .5;
  float r = floor(id.y / .866 + .5), q = floor(id.x - r * .5 + .5);
  // one tile, one centre: unrounded it differs from pixel to pixel
  return vec4(floor(mid.x * 2. + .5) * .5, floor(mid.y / .866 + .5) * .866, .5 - max(abs(h.x), dot(abs(h), vec2(.5, .866))), mod(q, 2.) + 2. * mod(r, 2.));
}
vec2 floorAt(vec2 p) { float z = 1400. / max(p.y - HOR + 40., 1.); return vec2((p.x - 640.) * z / 900., z); }
vec3 tint(float k) { return k < .5 ? vec3(1., .66, .08) : k < 1.5 ? vec3(.02, .82, .7) : k < 2.5 ? vec3(1., .14, .4) : vec3(.4, .24, 1.); }
float lift(vec4 c, float t) { float age = t - wake(c.xy); if (age < 0.) return 0.; float u = clamp(age / .083, 0., 1.); return (u + .45 * sin(3.1416 * u)) * .16 * 900. / c.y; }
void main() {
  vec2 p = sheet(); float fy = p.y - HOR, t = uB.z;
  if (fy <= 0.) { o = vec4(vec3(.25, .4, .8) * exp(fy / 14.) * .25, 0.); return; }
  float z = 1400. / (fy + 40.), px = z / 900.;
  vec4 base = tile(floorAt(p));
  float L = lift(base, t);
  vec4 top = base; float Lt = 0.;
  for (int i = 2; i >= 0; i--) {
    vec4 c = tile(floorAt(p + vec2(0, (.06 + .06 * float(i)) * 900. / z)));
    float l = lift(c, t);
    if (l > 0.) { vec4 d = tile(floorAt(p + vec2(0, l))); if (distance(d.xy, c.xy) < .1 && d.z > .03) { top = d; Lt = l; } }
  }
  vec3 col;
  if (Lt > 0.) {
    float age = t - wake(top.xy);
    vec3 k = tint(top.w);
    float shine = .8 + .35 * fbm(vec2(p.x * .012, p.y * .025));
    col = k * (.6 + .25 * exp(-age * 5.)) * shine;
    col += k * smoothstep(.19, .06, top.z) * .4 + vec3(.9) * smoothstep(.1, .07, top.z) * smoothstep(.045, .07, top.z) * .35;
    col = mix(col, vec3(1.25, 1.3, 1.2), exp(-age * 17.) * .85);
    col = mix(col, vec3(.012, .01, .03), smoothstep(.052, .032, top.z));
  } else if (L > 0.) {
    col = tint(base.w) * .2 * (1. - smoothstep(.0, .2, -base.z));
    col = mix(col, vec3(.004, .004, .012), smoothstep(.035, .012, base.z));
  } else {
    col = vec3(.022, .028, .068) + .012 * mod(base.w, 3.) * vec3(.6, .7, 1.);
    col = mix(col, vec3(.004, .004, .012), smoothstep(.042 + px, .02, base.z));
    col += vec3(.04, .1, .22) * smoothstep(.078, .048, base.z) * smoothstep(.022, .048, base.z);
  }
  col *= 1. - .5 * smoothstep(7., 24., z);
  col += vec3(.2, .32, .7) * exp(-fy / 16.) * .45;
  o = vec4(col, 1.);
}`;

// his two feet, huge, and the hem of the cloak over them
const FOOT = [[600, 676], [560, 684], [506, 698], [488, 716], [520, 712], [536, 724], [560, 710], [584, 724], [600, 706], [622, 696]];
function tall(P, t) {
  const sway = 7 * Math.sin(t * 5);
  P.fill(oval(250, 592, 360, 46), { col: "#000004", a1: 0.75, soft: 30 });
  for (const [x, y, s, m] of [[170, 590, 2.3, false], [404, 536, 1.8, true]]) {
    const q = (m ? flip(FOOT).map(([a, b]) => [a - 170, b]) : FOOT).map(([a, b]) => [x + (a - 555) * s, y + (b - 702) * s]);
    P.fill(q, { col: "#e0701c", col2: "#5a1a0a", grad: [x, y - 55, x - 40, y + 50], hard: 0.55, jag: 8, tex: 0.3, ink: INK, inkW: 9, rim: "#ffb46a", rimW: 11, rimDir: [0.4, -0.9] });
    for (const d of [-48, 0, 48]) P.line([[x + d * 0.3, y - 34 * s * 0.5], [x + d * 0.8, y - 6], [x + d * 1.15, y + 20]], [2, 7, 0], "#7a2a0c", { clip: q });
  }
  const hem = [[-120, -80, 1], [300, -80], [344, 150], [408, 320], [500 + sway, 462, 1], [424, 458], [366 + sway, 508, 1], [296, 478], [226 + sway, 534, 1], [146, 492], [62 + sway, 556, 1], [-120, 540, 1]];
  P.fill(hem, { col: "#17131f", col2: "#04030a", grad: [330, 200, 80, 500], hard: 0.45, jag: 12, tex: 0.3, ink: INK, inkW: 9, rim: "#ff3a2e", rimW: 14, rimDir: [1, -0.2] });
  for (const [x, w] of [[60, 34], [190, 46], [300, 30]]) {
    const l = [[x * 0.5, -40], [x * 0.8, 240], [x + sway, 492]];
    P.line(l, [2, w, 6], "#010104", { clip: hem }); P.line(l.map(([a, b]) => [a + w * 0.6, b]), [0, 8, 2], "#6a2a3c", { clip: hem });
  }
}
// our robe's hem, skidding in above the drag so that nothing covers the waking tiles, the moss flipper round the hilt
function small(P, t, x, y) {
  const hx = x + 300, hy = y - 218, flap = 12 * Math.sin(t * 31);
  const q = [[hx + 110, -90, 1], [hx + 300, -90, 1], [hx + 300, hy - 150], [hx + 390, hy + 4], [hx + 344 + flap, hy + 70, 1], [hx + 268, hy + 24], [hx + 204, hy + 92 + flap, 1], [hx + 142, hy + 34], [hx + 66, hy + 94, 1], [hx + 22, hy + 30], [hx - 62, hy + 50 - flap, 1], [hx - 6, hy - 62], [hx + 74, hy - 190]];
  P.fill(q, { col: "#b08f5e", col2: "#2f241e", grad: [hx - 40, hy + 20, hx + 280, hy - 160], hard: 0.5, jag: 16, tex: 0.6, ink: INK, inkW: 8, rim: "#b6ffb0", rimW: 18, rimDir: [-0.7, 0.7] });
  for (const d of [20, 130, 236]) { const l = [[hx + 150 + d * 0.3, hy - 260], [hx + d + 30, hy - 60], [hx + d + flap, hy + 68]]; P.line(l, [0, 16, 4], "#1a100c", { clip: q }); P.line(l.map(([a, b]) => [a - 17, b]), [0, 6, 2], "#e8c993", { clip: q }); }
  P.line([[hx + 10, hy - 34], [hx + 180, hy - 62], [hx + 356, hy - 22]], [30, 34, 30], INK, { clip: q }); P.line([[hx + 10, hy - 34], [hx + 180, hy - 62], [hx + 356, hy - 22]], [18, 22, 18], "#4a3324", { clip: q });
  const g = Math.atan2(y - hy, x - (x + 300)), c = Math.cos(g), n = Math.sin(g), m = (u, v) => [x + 262 + c * u - n * v, y - 190 + n * u + c * v];
  P.line([m(-76, 0), m(24, 0)], [30, 30], INK); P.line([m(-74, 0), m(22, 0)], [21, 21], "#3d3a48"); P.line([m(24, -18), m(24, 18)], [13, 13], "#d9c38c");
  P.fill([m(-64, -26), m(-30, -38), m(6, -30), m(18, -6), m(6, 24), m(-34, 32), m(-66, 18), m(-108, -2), m(-104, -34)], { col: "#a5b27a", col2: "#35472a", grad: [...m(-10, -36), ...m(-50, 30)], hard: 0.55, jag: 6, tex: 0.3, ink: INK, inkW: 6, rim: "#b6ffb0", rimW: 9 });
  for (const u of [-44, -26, -8]) P.line([m(u, 2), m(u + 4, 18), m(u - 2, 30)], [0, 4, 0], INK);
}

export function shot7(F, t) {
  if (t >= 0.65 - 0.004) return lock(F, t - 0.65);
  if (!F.air.SD_S7) F.shader("SD_S7", FLOOR);
  const x = tipX(t), y = tipY(x), hit = t - STRIKE, jolt = hit >= 0 ? Math.exp(-hit * 12) : 0, mark = [500, 588];
  const cam = { x: 640 + 8 * t, y: 360, zoom: 1.02 + 0.05 * outCubic(t / 0.65) + 0.04 * jolt, roll: 0.012 };
  hall(F, 9.0 + t, { foe: 0.5, hor: HOR, R: 210, win: [720, 130], cam });
  F.sky("SD_S7", { t, a: [...ground(X0, tipY(X0)), ground(X1, tipY(X1))[0]], aa: ground(X1, tipY(X1))[1], b: [...ground(...mark), t, x], blend: "over", ...cam });
  F.cels((P) => {
    tall(P, t);
    small(P, t, x, y);
    const grip = [x + 262, y - 190];
    for (let i = 0; i < 5; i++) { const v = y - 320 + 62 * i + 14 * hash(i + 3), from = x + 560 + 90 * hash(i); P.line([[from, v], [from + 300, v - 18]], [0, 9, 0], "#c8ffd8", { a1: 0.7 * (1 - ramp(0.18, 0.4, t)), wob: 0 }); }
    beam(P, grip, [x, y], GREEN, 24);
    sparks(P, t, x, y, 0.2 + 0.12 * Math.max(0, 1 - t / SKID), 26);
    // the red one comes down among the colours
    if (t > 0.26) {
      const k = ramp(0.29, STRIKE, t) ** 2, end = [820 + (mark[0] - 820) * k, 130 + (mark[1] - 130) * k], from = [200 + 40 * k, -130 + 90 * k];
      if (k > 0.05 && hit < 0.08) P.line([[from[0] + 330, from[1] + 50], [end[0] + 250, end[1] - 210], end], [0, 70, 30], [0.8, 0.03, 0.02], { add: 1, soft: 30, a1: 0.8, wob: 0 });
      beam(P, from, end, RED, 26);
    }
    if (hit >= 0) {
      sparks(P, t, mark[0], mark[1], 0.55 * Math.max(0.25, 1 - hit * 3), 46);
      burst(P, hit, mark[0], mark[1], 26, 620, "#ff8a4a", 5);
      const r = 60 + 1500 * hit, ring = oval(mark[0], mark[1], r, r * 0.22, 40);
      if (hit < 0.2) P.line([...ring, ring[0]], new Array(41).fill(14 * (1 - hit * 5)), [3, 1.4, 0.9], { wob: 0 });
    }
    dust(P, t, [0.9, 1.1, 1.6], 26, 17);
  }, cam);
  return { ...LOOK, bloom: 0.36 + 0.16 * jolt, vig: 0.4, sat: 1.1, knee: 1.08, flash: 0.05 * jolt, flashC: [1, 0.9, 0.8], zoomBlur: 0.025 * jolt, zoomAt: [mark[0] / 1280, 1 - mark[1] / 720] };
}
