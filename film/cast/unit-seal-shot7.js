// The first one stops a metre from the lens. Octagons of orange light open from the point, ring after ring, to the edges of the frame.
import { embers, field, HIT, LOOK, oval, portrait, ROSETTE, sea, spears } from "./unit-seal-kit.js";
import { flipper } from "./unit-seal.js";
import { hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const CONTACT = 0.16;
const TIP = [HIT[0] - 92, HIT[1] + 26];

// the outer rings, big enough to fill the left half: octagons, leopard rosettes riding them, lit cells behind the wave. uB: point, radius
const OUTER = `
float oct(vec2 q) { q = abs(q); return max(max(q.x, q.y), (q.x + q.y) * .7071); }
void main() {
  vec2 p = sheet(), q = p - uB.xy; float d = oct(q), an = atan(q.y, q.x);
  vec3 c = vec3(0);
  float clear = smoothstep(.85, 1.25, length((p - vec2(625, 385)) / vec2(345, 335)));
  for (int k = 0; k < 5; k++) {
    float fk = float(k), r = 455. + 132. * fk + 6. * fk * fk;
    if (r > uB.z) break;
    float fresh = exp(-(uB.z - r) / 190.), e = d - r;
    c += vec3(1.5, .5, .04) * smoothstep(5. + fk, 2., abs(e)) * (.5 + 1.6 * fresh);
    c += vec3(.9, .2, .0) * exp(-abs(e) / 22.) * (.16 + .5 * fresh);
    c += vec3(1.1, .5, .05) * smoothstep(2.2, .6, abs(e + 17.)) * .8;
    float st = 6.28318 / (16. + 4. * fk), a = (floor(an / st + .5 * mod(fk, 2.)) + .5 - .5 * mod(fk, 2.)) * st;
    vec2 dir = vec2(cos(a), sin(a)), h = q - dir * (r + 52.) / oct(dir);
    vec2 spot = rosette(h, (23. + 3. * fk) * .68, floor(an / st + .5 * mod(fk, 2.)) + fk * 41.);
    float on = (.55 + 1.3 * fresh) * step(.02, ramp(r + 52.)) * step(mod(fk, 2.), .5);
    c += (vec3(1.9, 1.2, .14) * spot.x + vec3(.75, .28, .0) * spot.y) * on;
  }
  vec2 h = q / 52.; vec2 a = mod(h, vec2(1, 1.732)) - vec2(.5, .866), b = mod(h - vec2(.5, .866), vec2(1, 1.732)) - vec2(.5, .866);
  vec2 g = dot(a, a) < dot(b, b) ? a : b, id = floor((h - g) * 2. + .5); vec2 ag = abs(g);
  float m = max(ag.x, dot(ag, vec2(.5, .866))), wave = exp(-pow((d - uB.z + 210.) / 190., 2.)) + .22 * smoothstep(300., 700., d) * step(d, uB.z);
  c += vec3(1.3, .42, .02) * wave * (smoothstep(.43, .49, m) * .75 + .3 * step(.83, hash(id)) * step(m, .42));
  o = vec4(c * clear * uK, 1);
}`;

// the spear coming at the lens, foreshortened: a broad black head, back-swept barbs, one fin toward us, the shaft running away up right
const AXIS = [0.955, -0.297], TILT = 0.29, VAN = [TIP[0] + AXIS[0] * 620, TIP[1] + AXIS[1] * 620];
function lance(P, near, shudder, hot) {
  const at = (u, v, c = 1) => { const x = u * Math.cos(TILT) - v * Math.sin(TILT), y = u * Math.sin(TILT) + v * Math.cos(TILT), k = Math.min(1, Math.hypot(x, y) / 200) * shudder; return [VAN[0] + (TIP[0] + x * 1.12 + 0.3 * k - VAN[0]) * near, VAN[1] + (TIP[1] + y * 1.12 + 0.95 * k - VAN[1]) * near, c]; };
  const up = (d, w) => at(0.83 * d + 0.558 * w, -0.558 * d + 0.83 * w);
  const ink = { ink: "#000000", inkW: 7 * near, wob: 0.3 }, g = (a, b) => [a[0], a[1], b[0], b[1]];
  const face = (q, col, col2, a, b) => P.fill(q.map(([x, y, c]) => at(x, y, c ?? 1)), { col, col2, grad: g(at(...a), at(...b)), hard: 0.6, ...ink });
  P.fill([up(150, -54), up(360, -34), up(900, -20), up(2600, -16), up(2600, 16), up(900, 20), up(360, 34), up(150, 54)], { col: "#07020c", col2: "#300914", grad: g(up(220, 44), up(220, -44)), hard: 0.82, ...ink });
  P.line([up(190, -38), up(420, -22), up(1400, -11)], [9 * near, 5 * near, 0], [2.4, 0.9, 0.14], { wob: 0 });
  for (const d of [255, 330, 392]) P.line([up(d, 52), up(d + 30, 0), up(d, -52)], [4 * near, 15 * near, 4 * near], "#000000", { wob: 0 });
  face([[58, -96], [52, -214, 1], [96, -150], [176, -148, 1], [128, -92]], "#220616", "#07010a", [60, -100], [60, -210]);
  face([[128, 34], [258, 74, 1], [186, 2], [224, -72, 1], [150, -60]], "#10030f", "#030106", [130, 30], [250, 70]);
  face([[0, 0, 1], [24, -72], [58, -112, 1], [164, -118, 1], [170, -98, 1]], "#4a0a12", "#0c020a", [20, -80], [120, -100]);
  face([[0, 0, 1], [170, -98, 1], [182, -46, 1], [128, 48, 1], [64, 46]], "#07020a", "#010004", [60, 10], [130, 50]);
  face([[0, 0, 1], [64, 24], [52, 156, 1], [88, 66], [140, -6, 1], [92, -50]], "#741408", "#14030a", [30, 0], [70, 140]);
  const edge = (q, w, c) => P.line(q.map(([x, y]) => at(x, y)), w.map((v) => v * near), c, { wob: 0 });
  edge([[0, 0], [24, -72], [58, -112], [52, -214]], [3, 8 * hot, 6, 2], [2.6, 1.3, 0.3]);
  edge([[0, 0], [92, -50], [170, -98]], [3, 9 * hot, 3], [2.8, 1.9, 0.8]);
  edge([[0, 0], [64, 24], [52, 156]], [3, 7 * hot, 1], [2.4, 0.9, 0.18]);
  edge([[0, 0], [64, 46], [128, 48], [258, 74]], [3, 6, 5, 0], [1.6, 0.4, 0.1]);
  edge([[88, 66], [140, -6]], [5, 0], [1.6, 0.5, 0.1]);
}

export function shot7(F, t) {
  if (!F.air.UL7_OUTER) F.shader("UL7_OUTER", ROSETTE + "float ramp(float r) { return clamp((uB.z - r - 20.) / 60., 0., 1.); }" + OUTER);
  const hit = t - CONTACT, inn = inCubic(ramp(0, CONTACT, t)), push = 0.035 * ramp(CONTACT, 1.1, t);
  const front = hit < 0 ? 0 : 90 + 1750 * outCubic(ramp(0, 0.8, hit));
  const flare = hit < 0 ? 0 : Math.exp(-hit * 5), lit = smooth(0, 0.1, hit);
  const key = [mix(1, 1.45, lit) + flare, mix(0.6, 0.72, lit) + 0.7 * flare, 0.17 + 0.35 * flare];
  sea(F, t, { hz: 520, rain: 1, glow: lit * (1 + 0.6 * flare) });
  spears(F, 3 + Math.min(t, CONTACT), 0.45);
  if (hit >= 0) F.sky("UL7_OUTER", { t, b: [...TIP, front, 0], k: 0.85 + 0.5 * flare, blend: "add" });
  portrait(F, t, { lid: mix(0.55, 0.72, smooth(0.45, 0.75, t)), glow: 1 + 0.55 * flare, key, tremble: flare }, { paw: false, push });
  if (hit >= 0) field(F, t, { at: TIP, r: front, face: 1, k: 0.95 + 0.7 * flare });
  F.cels((P) => {
    const up = outBack(ramp(0, CONTACT + 0.07, t));
    flipper(P, mix(1230, 1130, up) + 3 * Math.sin(t * 40) * flare, mix(1040, 760, up) - 14 * ramp(CONTACT, 1.1, t), 1.35 * (1 + push), mix(0.35, -0.24, up), key);
    const near = mix(0.6, 1, inn), oct = (r, i) => [TIP[0] + r * Math.cos((i + 0.5) * 0.7854), TIP[1] + r * Math.sin((i + 0.5) * 0.7854), 1];
    if (hit < 0) P.line([VAN, [mix(VAN[0], TIP[0], near * 0.7), mix(VAN[1], TIP[1], near * 0.7)], [mix(VAN[0], TIP[0], near), mix(VAN[1], TIP[1], near)]], [0, 60 * near, 200 * near], [0.6, 0.2, 0.12], { a1: 0.6, soft: 24, wob: 0 });
    else {
      const R = 108 + 36 * outCubic(ramp(0, 0.2, hit));
      P.fill(Array.from({ length: 8 }, (_, i) => oct(R, i)), { col: [1.3 + flare, 0.45 + 0.6 * flare, 0.03], add: 1, a1: 0.45, soft: 3, wob: 0 });
      P.fill(oval(TIP[0], TIP[1], 40 + 60 * flare), { col: [1.3, 0.8, 0.25], add: 1, soft: 44, wob: 0 });
      for (const [r, w, c] of [[R, 8, [2.6, 1.4, 0.3]], [R * 1.22, 3, [2.2, 0.9, 0.08]]]) P.line(Array.from({ length: 9 }, (_, i) => oct(r, i)), [w, w], c, { wob: 0 });
      for (let i = 0; i < 18; i++) {
        const a = hash(i + 3) * 6.283, over = Math.cos(a) < 0.1 && Math.sin(a) > -0.2;
        if (over) continue;
        const r0 = 130 + 110 * outCubic(ramp(0, 0.3, hit)), r1 = r0 + (70 + 300 * hash(i + 8)) * (0.35 + 0.65 * Math.exp(-hit * 4));
        P.line([[TIP[0] + r0 * Math.cos(a), TIP[1] + r0 * Math.sin(a)], [TIP[0] + r1 * Math.cos(a), TIP[1] + r1 * Math.sin(a)]], [4 + 8 * hash(i) * flare, 0], [2.6, 1.7, 0.6], { wob: 0 });
      }
    }
    lance(P, near, 12 * Math.sin(hit * 70) * Math.exp(-Math.max(0, hit) * 6), 1 + 0.8 * flare);
    if (hit < 0) return;
    const blink = 22 + 60 * flare + 5 * Math.sin(hit * 40);
    for (const [dx, dy] of [[1, 0.1], [-0.1, 1]]) P.line([[TIP[0] - 2 - dx * blink * 2, TIP[1] + 2 - dy * blink * 2], [TIP[0] - 2, TIP[1] + 2], [TIP[0] - 2 + dx * blink * 2, TIP[1] + 2 + dy * blink * 2]], [0, 11, 0], [3, 2.6, 1.8], { wob: 0 });
    embers(P, hit, TIP);
    for (let i = 0; i < 7; i++) {
      const a = 1.7 + 0.62 * i + hash(i), r = 260 + 640 * outCubic(ramp(0, 1.3, hit)) * (0.6 + 0.6 * hash(i + 2)), x = TIP[0] + r * Math.cos(a), y = TIP[1] + r * Math.sin(a) * 0.8, s = 12 + 26 * hash(i + 5), rot = hit * (2 + 3 * hash(i)) + i, flat = 0.35 + 0.65 * Math.abs(Math.cos(rot * 1.3));
      const hex = Array.from({ length: 6 }, (_, k) => [x + s * Math.cos(rot + k * 1.047), y + s * flat * Math.sin(rot + k * 1.047), 1]);
      if (y > 525 || Math.hypot(x - 630, (y - 370) * 1.1) < 330) continue;
      P.fill(hex, { col: [1.2, 0.45, 0.03], a1: 0.3, wob: 0 });
      P.line([...hex, hex[0]], [3, 3], [2.4, 1.1, 0.15], { wob: 0 });
    }
  });
  // under 'Halt.' the armour falls into one hard black shadow, one thin orange edge on the collar
  const collar = [[-60, 640], [150, 600], [236, 546], [370, 540], [520, 556], [640, 578], [760, 556], [920, 540], [1190, 546], [1340, 590]].map(([x, y]) => [x, y, 1]);
  if (hit >= 0) F.cels((P) => {
    P.fill([...collar, [1340, 800, 1], [-60, 800, 1]], { col: "#0a0208", a1: smooth(0, 0.04, hit), wob: 0 });
    P.line(collar.slice(3, 8), [0, 4, 5, 4, 0], [1.3, 0.55, 0.08], { wob: 0 });
  });
  return { ...LOOK, bloom: 0.62, flash: hit < 0 ? 0 : 0.45 * Math.exp(-hit * 14), flashC: [1, 0.7, 0.3] };
}
