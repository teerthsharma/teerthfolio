// 2. A detail: the coat's hem sweeps the lens out of focus; one gold leaf lands and the sea rises as stone from under it.
// Light: the low sun over the mountains, right. Moves: hem and hair ends, leaf, the stone front, the spray it throws. sea() and soft() serve 3 and 8.
import * as H from "./stone-god-seal.js";
import { LOOK, INK, GOLD, oval, sky } from "./stone-god-seal-kit.js";
import { keep } from "./hero-kit.js";
import { burst, hash, inCubic, outCubic, ramp } from "../fx.js";
import { mix } from "../painter.js";
import { glsl } from "../gl.js";

// ground in perspective below the horizon uK: sea with the sky mirrored in it, and hex columns of stone within R of C.
// uB: eye height, R, C (world x, z). uA: pulse radius, pulse strength, sun's screen x, share of cells with gold seams
const SEA = glsl`
uniform sampler2D uTex;
const float F_ = 760., S = .62;
vec3 hexAt(vec2 p) {
  vec2 q = p / S, r = vec2(1., 1.7320508), h = r * .5, a = mod(q, r) - h, b = mod(q - h, r) - h, g = dot(a, a) < dot(b, b) ? a : b, m = abs(g);
  return vec3(g, .5 - max(m.x, dot(m, vec2(.5, .8660254))));
}
vec2 idAt(vec2 p, vec2 gv) { return floor((p / S - gv) * 2. + .5) / 2.; }
float height(vec2 id) {
  vec2 c = id * S; float d = length(c - uB.zw), age = uB.y - d; if (age <= 0.) return 0.;
  float k = min(1., age / 1.1) - 1., pop = 1. + 2.7 * k * k * k + 1.7 * k * k, n = hash(id * 1.37 + 4.);
  float far_ = smoothstep(.9, 3.4, d), lim = uB.x * .66;
  float h = .03 + min(lim, .1 + .75 * n * n * n + (n > .9 ? .5 : 0.)) * far_;
  h += .42 * exp(-pow((age - .5) / .55, 2.)) * far_;
  return min(h * pop, uB.x * .8);
}
void main() {
  vec2 s = sheet(); if (s.y <= uK + .5) discard;
  vec3 rd = vec3((s.x - 640.) / F_, (uK - s.y) / F_, 1.);
  float camH = uB.x, zg = camH / -rd.y, z = max(.6, (camH - camH * .82) / -rd.y), prev = z, h = 0.; bool hit = false;
  vec2 sun = vec2(uA.z, uK - 120.);
  for (int i = 0; i < 320; i++) {
    if (z >= zg || z > 46.) break;
    vec2 p = rd.xz * z; vec3 g = hexAt(p); h = height(idAt(p, g.xy));
    if (camH + rd.y * z < h) { hit = true; break; }
    prev = z; z += max(.012, z * .007);
  }
  if (hit) for (int i = 0; i < 7; i++) { float m = .5 * (prev + z); vec2 p = rd.xz * m; vec3 g = hexAt(p); if (camH + rd.y * m < height(idAt(p, g.xy))) z = m; else prev = m; }
  float zz = min(hit ? z : zg, 60.);
  vec2 p = rd.xz * zz; vec3 g = hexAt(p); vec2 id = idAt(p, g.xy); h = height(id);
  float y = camH + rd.y * zz, dC = length(p - uB.zw), idd = length(id * S - uB.zw), age = uB.y - idd, n = hash(id * 1.37 + 4.), n2 = hash(id * 2.11 + 9.);
  float sunK = exp(-abs(s.x - sun.x) / 280.), px = zz / F_;
  vec3 haze = mix(vec3(.05, .2, .23), vec3(.75, .42, .12), exp(-abs(s.x - sun.x) / 230.));
  vec3 c;
  float seamOn = step(1. - uA.w, n2), fresh = exp(-max(0., age - .2) / 1.6) * step(0., age);
  float pulse = uA.y * exp(-pow((dC - uA.x) / .55, 2.));
  if (h > .001) {
    bool top = y >= h - max(.012, px * 1.5);
    float wsun = smoothstep(.62, .2, n);
    if (top) {
      c = mix(vec3(.035, .065, .085), vec3(.095, .12, .14), n);
      c *= .82 + .36 * step(.5, fbm(p * 2.3 + id * 7.));
      c = mix(c, vec3(.52, .29, .09), step(.14, g.y + .25 * (fbm(p * 5.) - .5)) * (.25 + .75 * sunK));
      float e = g.z * S;
      if (e < .055) c = mix(vec3(.008, .012, .02), c, step(.04, e));
      if (e < .04 && g.y > -.05) c = mix(c, vec3(1.25, .72, .2) * (.35 + .65 * sunK), step(e, .022 + px));
      float line = step(e, max(.022, px * 1.2)) * max(seamOn, step(age, .9));
      c = mix(c, mix(vec3(.75, .42, .09), vec3(2.6, 1.45, .28), max(fresh, sunK * .5)), line);
      if (n2 > .93 && h < .4) c = mix(c, vec3(1.9, 1.05, .18), step(abs(max(abs(g.x), dot(abs(g.xy), vec2(.5, .866))) - .24), .022));
      c += vec3(2.4, 1.4, .3) * pulse * step(e, .06);
      c += vec3(.5, .26, .03) * pulse * .5;
    } else {
      vec2 m = abs(g.xy); vec2 nrm = dot(m, vec2(.5, .866)) > m.x ? sign(g.xy) * vec2(.5, .866) : vec2(sign(g.x), 0.);
      float lit = dot(nrm, normalize(vec2((sun.x - 640.) / F_ - p.x / zz, .55)));
      c = lit > .3 ? vec3(.3, .16, .055) : lit > -.15 ? vec3(.03, .075, .1) : vec3(.012, .028, .045);
      float down = (h - y) / max(h, .05);
      c *= 1. - .55 * step(.55, down + .25 * (noise(vec2(dot(p, vec2(9.)), y * 3.)) - .5));
      c = mix(c, vec3(1.4, .8, .2), step(h - y, .028 + px) * .75);
      float along = dot(g.xy, vec2(-nrm.y, nrm.x)) * S, vein = abs(along + .05 * sign(y - h * (.25 + .5 * n)));
      c = mix(c, vec3(2.5, 1.35, .25), step(vein, .009 + px * .6) * step(.78, n2));
      c += vec3(2.2, 1.2, .25) * fresh * fresh * smoothstep(.1, 0., y) * .8;
      c += vec3(1.6, .9, .2) * pulse * .35;
    }
    c = mix(c, haze, 1. - exp(-max(0., zz - 4.) * .05));
  } else {
    float t = uT;
    vec2 w = vec2(noise(p * vec2(1.3, 4.) + vec2(t * .7, -t)) + .5 * noise(p * vec2(3.1, 9.) - t * 1.3) - .75, noise(p * vec2(1.7, 5.) + 9. + t * .6) - .5);
    float rp = dC - .12; w.y += .9 * sin(dC * 15. - t * 22.) * exp(-dC * 1.7) * step(.001, uB.y);
    vec2 r = vec2(s.x + w.x * 46. / (1. + zz * .12), 2. * uK - s.y + w.y * 70. / (1. + zz * .1));
    vec3 refl = texture(uTex, vec2(r.x / 1280., 1. - r.y / 720.)).rgb;
    float fres = smoothstep(uK + 330., uK, s.y);
    c = mix(vec3(.004, .045, .07), refl * vec3(.62, .9, .92), .25 + .65 * fres);
    float gl = step(.72, noise(vec2(p.x * 5., p.y * 17. - t * 3.)) * .62 + .38 * noise(p * vec2(11., 29.) + t * 2.));
    c += vec3(2.4, 1.35, .35) * gl * exp(-abs(s.x - sun.x - w.x * 90.) / (38. + (s.y - uK) * .28));
    c += vec3(.1, .5, .5) * step(.8, noise(vec2(p.x * 1.6 + t * .3, p.y * 9.))) * .16;
    if (uB.y > 0.) {
      float f = dC - uB.y + .18 * (noise(p * 4. + t * 3.) - .5);
      c += vec3(2.8, 1.8, .55) * exp(-pow(f / (.07 + px * 2.), 2.));
      c += vec3(.9, .5, .08) * exp(-max(0., f) / .5) * step(0., f);
    }
    c = mix(c, haze, 1. - exp(-max(0., zz - 8.) * .06));
  }
  o = vec4(c * (.95 + .1 * noise(s * .45)), 1);
}`;
const BLUR = glsl`#version 300 es
precision highp float; uniform sampler2D uTex; uniform float uR, uSm; in vec2 vUv; out vec4 o;
void main() {
  vec4 c = vec4(0);
  for (int i = 0; i < 48; i++) {
    float f = float(i), r = sqrt((f + .5) / 48.), a = f * 2.39996;
    c += texture(uTex, vUv + vec2(cos(a) * r * uR + uSm * (fract(f * .381966) - .5), sin(a) * r * uR) / vec2(1280., 720.));
  }
  o = c / 48.;
}`;

export function sea(F, t, { yh = 270, camH = 1.7, r = 0, x = 0, z = 4, pulse = 0, amp = 0, sun = 960, gold = 0.3 } = {}) {
  if (!F.air.SG2_SEA) F.shader("SG2_SEA", SEA);
  F.sky("SG2_SEA", { t, k: yh, b: [camH, r, x, z], a: [pulse, amp, sun], aa: gold, tex: keep(F), blend: "alpha" });
}
// paint through a lens that is not focused on it: radius and sideways smear, in sheet units
export function blur(F, tex, rad, smear = 0) {
  if (!F.air.SG2_BLUR) F.air.SG2_BLUR = F.g.pass(BLUR);
  F.g.draw(F.air.SG2_BLUR, F.paint, { uTex: tex, uR: rad, uSm: smear }, "alpha");
}
export function soft(F, rad, smear, draw, cam) {
  F.sg2 ??= F.g.target(F.paint.w, F.paint.h);
  const main = F.paint;
  F.g.clear(F.sg2); F.paint = F.sg2; F.cels(draw, cam); F.paint = main;
  blur(F, F.sg2, rad, smear);
}

const LAND = 0.55, YH = 278, CAMH = 1.7, CX = -0.12, CZ = 4.1, LX = 640 + (760 * CX) / CZ, LY = YH + (760 * CAMH) / CZ;
function hem(P, t) {
  const x = mix(10, -1720, inCubic(ramp(-0.3, 0.56, t)));
  const skirt = (q, edge, lit, dark) => {
    P.fill(q, { col: lit, col2: dark, grad: [1100, 100, 500, 640], hard: 0.55, wob: 0 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 25; i++) { const cx = 100 + i * 62 + (j % 2) * 31, cy = 478 - j * 58 + 70 * Math.sin(cx * 0.0052 + t * 2.4); P.line([[cx - 31, cy], [cx - 22, cy + 27], [cx, cy + 37], [cx + 22, cy + 27], [cx + 31, cy]], [3, 8, 10, 8, 3], GOLD, { clip: q, a1: 0.95 - 0.21 * j }); }
    P.line(edge, edge.map(() => 40), INK); P.line(edge, edge.map(() => 24), [2.0, 1.2, 0.36]); P.line(edge.map(([a, b]) => [a, b - 34]), edge.map(() => 7), GOLD, { clip: q });
  };
  P.with((u, v) => [u + x + 46 * Math.sin(v * 0.006 + t * 5) * (v / 600), v], () => {
    const back = [[760, -120, 1], [1420, -120, 1], [1600, 540, 1], [1360, 660], [1110, 590], [900, 700, 1]];
    skirt(back, [[900, 700], [1110, 590], [1360, 660], [1600, 540]], "#4a2816", "#160b08");
    const front = [[180, -120, 1], [960, -120, 1], [1070, 300], [1140, 556, 1], [870, 650], [580, 516], [310, 650], [60, 566, 1], [130, 260]];
    skirt(front, [[1140, 556], [870, 650], [580, 516], [310, 650], [60, 566]], "#6d3a19", "#1c0d09");
    for (const [a, b, c] of [[340, 230, 170], [520, 470, 470], [700, 730, 780], [860, 950, 1010]]) { P.line([[a, -100], [b, 240], [c, 600]], [0, 48, 6], "#0c0504", { clip: front, a1: 0.85 }); P.line([[a + 62, -100], [b + 68, 240], [c + 66, 600]], [0, 16, 3], "#b06a2c", { clip: front, a1: 0.7 }); }
    P.line([[950, -100], [1070, 300], [1140, 556]], [20, 24, 18], [1.8, 1.05, 0.34], { clip: front });
    // the tail of his hair goes by after the hem, tied in gold, its ends still burning
    const sw = 30 * Math.sin(t * 7), X = (y) => 1360 + sw * Math.max(0, y / 500) + 90 * Math.sin((y - 60) / 260);
    const tail = [[X(-120) - 90, -120, 1], [X(-120) + 90, -120, 1], [X(160) + 130, 160], [X(360) + 120, 360], [X(560) + 70, 540], [X(690) + 40, 690, 1], [X(540) - 6, 540], [X(660) - 70, 650, 1], [X(470) - 70, 470], [X(590) - 170, 580, 1], [X(330) - 118, 330], [X(140) - 76, 140]];
    P.fill(tail, { col: "#4a2a1a", col2: "#1a0d09", grad: [1200, 100, 1500, 400], hard: 0.6 });
    for (const [dx, w] of [[-60, 16], [8, 24], [66, 12]]) P.line([[X(-100) + dx * 0.6, -100], [X(160) + dx, 160], [X(380) + dx * 1.2, 380], [X(580) + dx * 0.8, 600]], [0, w, w, 0], "#100806", { clip: tail });
    P.fill([[800, 500], [1800, 440], [1800, 800], [800, 800]], { clip: tail, col: [0.75, 0.22, 0.02], soft: 60, wob: 0 });
    P.fill([[800, 610], [1800, 560], [1800, 800], [800, 800]], { clip: tail, col: [2.2, 1.0, 0.1], soft: 45, wob: 0 });
    for (let i = 0; i < 9; i++) { const dx = -100 + 26 * i; P.line([[X(130) + dx * 0.7, 130], [X(330) + dx + 20 * hash(i), 330], [X(520) + dx * 1.3, 520], [X(660) + dx, 660]], [0, 5, 6, 0], i % 3 ? "#170a06" : "#a8622c", { clip: tail, a1: 0.9 }); }
    P.line([[X(80) - 96, 80], [X(96), 112], [X(70) + 118, 66]], [40, 46, 40], [2.0, 1.2, 0.36]);
    for (let i = 0; i < 9; i++) { const y = 420 + 300 * ((hash(i) + t) % 1); P.fill(oval(X(y) - 180 + 300 * hash(i + 4), y, 7, 11, 8), { col: [3, 1.6, 0.2], wob: 0 }); }
  });
}
export function shot2(F, t) {
  const u = ramp(0.06, LAND, t), hitA = t - LAND, jolt = hitA > 0 ? 14 * Math.exp(-hitA * 11) * Math.cos(hitA * 75) : 0;
  const yh = YH + jolt, push = 1 + 0.07 * t, r = t < LAND ? 0 : 1.5 * outCubic(ramp(LAND, LAND + 0.1, t)) + 17 * ramp(LAND + 0.05, 1.22, t) ** 1.5;
  sky(F, t, { sun: [968, 330], y: 528 - jolt, zoom: 1 });
  sea(F, t, { yh, r, x: CX, z: CZ, sun: 968 });
  const cam = { x: mix(640, LX, 0.5 * ramp(0, 1.2, t)), y: mix(360, 420, ramp(0, 1.2, t)), zoom: 1 };
  F.cels((P) => {
    P.fill(oval(968, 168, 210), { col: [0.6, 0.34, 0.07], add: 1, soft: 210, wob: 0 });
    for (const [mx, my, w, h] of [[150, 6, 360, 16], [620, -2, 300, 11], [1010, 8, 420, 20]]) P.fill(oval(mx + 14 * t, yh + my, w, h, 24), { col: mx > 900 ? "#e0a050" : "#2e7a78", a1: 0.55, soft: 22, wob: 0 });
    const x = mix(930, LX, u) + 90 * Math.sin(u * 7) * (1 - u), y = mix(40, LY + jolt, u ** 1.15);
    P.fill(oval(LX, LY + 14 + jolt, mix(150, 66, u), mix(40, 16, u)), { col: "#010a0e", a1: 0.55 * u, soft: 14, wob: 0 });
    if (hitA > 0) {
      for (let i = 0; i < 24; i++) {
        const a = hash(i + 3) * 6.283, v = 190 + 330 * hash(i + 8), px = LX + Math.cos(a) * (60 + v * hitA), py = LY + Math.sin(a) * (16 + 0.25 * v * hitA) - (260 + 380 * hash(i + 5)) * hitA + (350 + 150 * hash(i)) * hitA * hitA, k = (4 + 14 * hash(i + 9) ** 2) * (1 - 0.5 * hitA), th = a + hitA * 12 * (hash(i) - 0.5);
        const q = [0, 1.7, 3.0, 4.4].map((d, j) => [px + k * (j % 2 ? 0.7 : 1.3) * Math.cos(th + d), py + k * (j % 2 ? 0.7 : 1.3) * Math.sin(th + d), 1]);
        P.fill(q, i % 3 ? { col: "#1a232c", ink: "#0a0810", inkW: 2, rim: "#ffc050", rimW: 5, rimDir: [0.6, -0.8], wob: 0 } : { col: [2.6, 1.55, 0.3], wob: 0 });
      }
      if (hitA < 0.13) for (let i = 0; i < 11; i++) { const a = -3.14159 * (i + 0.5) / 11, k = outCubic(hitA / 0.09), h0 = 60 + 30 * hash(i), h1 = h0 + (130 + 90 * hash(i + 4)) * k; P.line([[LX + Math.cos(a) * h0 * 1.7, LY + Math.sin(a) * h0], [LX + Math.cos(a) * h1 * 1.7, LY + Math.sin(a) * h1]], [10 * (1 - hitA / 0.13), 0], [2.8, 2.3, 1.2]); }
    }
    P.fill(oval(x, y, 120, t < LAND ? 90 : 50), { col: [0.7, 0.38, 0.03], add: 1, soft: 60, a1: 0.7, wob: 0 });
    const squash = t < LAND ? 1 - 0.35 * Math.abs(Math.sin(u * 9)) * (1 - u) : mix(0.42, 0.66, Math.exp(-hitA * 14));
    P.with((a, b) => [a, y + (b - y) * squash], () => H.leaf(P, x, y, t < LAND ? 4.6 : 6.2, t < LAND ? 0.6 + 2.6 * u + 0.5 * Math.sin(u * 8) : 1.52));
    if (t > LAND) burst(P, hitA, LX, LY, 20, 560, [2.4, 1.4, 0.3], 8);
  }, { ...cam, zoom: 1 });
  if (t < 0.6) soft(F, mix(10, 7, ramp(0, 0.5, t)), 70 * ramp(0, 0.45, t), (P) => hem(P, t), { x: 640, y: 360, zoom: 1.02 * push });
  soft(F, 6, 14, (P) => { H.leaf(P, 1180 - 330 * t, 120 + 250 * t, 4.4, 1 + 2.2 * t); H.leaf(P, 420 - 200 * t, 40 + 170 * t, 2.2, 4 - 3 * t); }, { x: 640, y: 360, zoom: push });
  return { ...LOOK, bloom: 0.55, vig: 0.5, flash: Math.max(0.45 * (1 - ramp(0, 0.14, t)), t >= LAND ? 0.3 * (1 - ramp(LAND, LAND + 0.12, t)) : 0), flashC: [1, 0.86, 0.55] };
}
