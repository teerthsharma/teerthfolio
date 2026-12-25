// Still Flame's inserts of hands: each export paints the whole picture at film time t and returns its grade. plate(F, t) and flats(F, t)
// are the one palm, ribs the held breath, fist and knuckles the floor, touches the two fingers. load(F) once. Heels, knee, the change's
// three cuts and the way back are in still-flame-hands-close-2.js.
import { clamp, hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix, rgb } from "../painter.js";
import { wraps } from "./still-flame-action.js";
import { torso } from "./still-flame-hero.js";
import { at as rigAt, facet, head as rivalHead, zig } from "./still-flame-set.js";

export const INK = "#0d0714";
export const SKIN = { hi: "#f7d6c0", lit: "#d69f8a", base: "#a56f6a", dark: "#673e5e", core: "#3b1d40", deep: "#1f0f2a" };
export const RED = { base: "#6c1321", lit: "#a3262f", hi: "#d4534a", dark: "#300a18", deep: "#19040e" };
export const RIM = "#63f5e6", HOT = "#ff8c3a";
const KEY = [0.66, -0.75];
export const GRADE = { bloom: 0.42, knee: 0.92, vig: 0.55, grain: 0.026, fringe: 0.004 };
export const cels = (F, draw, cam) => F.cels((P) => { P.light = KEY; draw(P); }, cam);
export const oval = (x, y, rx, ry, n = 24, a = 0) => Array.from({ length: n }, (_, i) => { const k = (i / n) * 6.2832, u = rx * Math.cos(k), v = ry * Math.sin(k); return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; });
export const shift = (q, dx, dy) => q.map(([x, y, c]) => [x + dx, y + dy, c]);
export const FULL = [[-400, -300, 1], [1680, -300, 1], [1680, 1020, 1], [-400, 1020, 1]];

// ---- the cel kit ------------------------------------------------------------------------------------------------------------------
// the heavy outer line: every part laid down fat in ink before any of them is painted
export const heavy = (P, q, w = 17) => P.fill(q, { col: INK, ink: INK, inkW: w, inkV: 0.85 });
export const lines = (P, list, w, col, o) => { for (const l of list) P.line(l, l.length > 3 ? [0, w, w * 0.8, 0] : [0, w, 0], col, o); };
// short parallel strokes, thinning to nothing: the hatching in a shadow
export function hatch(P, clip, [x, y], ang, len, n, gap, col = INK, w = 2.2, seed = 1) {
  const c = Math.cos(ang), s = Math.sin(ang);
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * gap, l = len * (0.55 + 0.7 * hash(seed + i)), j = (hash(seed + i + 40) - 0.5) * len * 0.5;
    const ax = x - s * u + c * j, ay = y + c * u + s * j;
    P.line([[ax - (c * l) / 2, ay - (s * l) / 2], [ax + (c * l) / 2, ay + (s * l) / 2]], [w, w * 0.5, 0], col, { clip, wob: 0.2 });
  }
}
// pores and short fur, so the skin is never a flat tone
export function grain(P, clip, [x0, y0, x1, y1], n, seed = 7, a = 0.5) {
  for (let i = 0; i < n; i++) {
    const x = mix(x0, x1, hash(seed + i)), y = mix(y0, y1, hash(seed + i + 500)), l = 5 + 9 * hash(i + 9);
    P.line([[x, y], [x + l * 0.45, y + l]], [0, 1.6, 0], i % 3 ? SKIN.core : SKIN.lit, { clip, a1: a, wob: 0.2 });
  }
}

// a finger from its joints [x, y, width] root to tip: swollen at the joints, pinched between, a pad at the end
export function fingerShape(J) {
  const C = [];
  J.forEach(([x, y, w], i) => {
    C.push([x, y, w * (i && i < J.length - 1 ? 1.07 : 1)]);
    const b = J[i + 1];
    if (b) C.push([(x + b[0]) / 2, (y + b[1]) / 2, ((w + b[2]) / 2) * 0.9]);
  });
  const N = C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const side = (k) => C.map(([x, y, w], i) => [x + (N[i][0] * k * w) / 2, y + (N[i][1] * k * w) / 2]);
  const [tx, ty, tw] = C.at(-1), [nx, ny] = N.at(-1), dx = ny, dy = -nx, at = (u, v) => [tx + (dx * u + nx * v) * tw, ty + (dy * u + ny * v) * tw];
  const q = [...side(1), at(0.32, 0.36), at(0.46, 0), at(0.32, -0.36), ...side(-1).reverse()];
  const m = N[Math.floor(N.length / 2)], lit = m[0] * KEY[0] + m[1] * KEY[1] > 0 ? 1 : -1;
  return { q, C, N, side, lit, dir: [dx, dy], J };
}
// base, a mid shadow, a darker core inside it, a lit plane, hatching where they turn, creases at the joints, a nail, a coloured edge
export function paintFinger(P, f, { nail = true, rim, skin = SKIN, w = 3.2, seed = 3, over = false, up = 1 } = {}) {
  const { q, C, side, lit: s, J } = f, on = { clip: q, wob: 0.3 }, W = J[1][2];
  const band = (a, b) => [...side(a * s), ...side(b * s).reverse()];
  if (over) P.fill(shift(q, -12 * up, 16 * up), { col: skin.deep, a1: 0.62, soft: 3 });
  P.fill(q, { col: skin.base, ink: INK, inkW: w, inkV: 1.6, tex: 0.3, wob: 0.3 });
  P.fill(band(-1.6, -0.08), { ...on, col: skin.dark, tex: 0.3 });
  P.fill(band(-0.88, -0.46), { ...on, col: skin.core });
  P.fill([...side(0.42 * s).slice(1, -1), ...side(0.92 * s).slice(1, -1).reverse()], { ...on, col: skin.lit, tex: 0.25 });
  P.line(side(0.7 * s).slice(2, -2), [0, W * 0.055, W * 0.03, 0], skin.hi, on);
  // hatching from the core's edge into the half tone
  for (let i = 1; i < C.length - 1; i++) {
    const [x, y] = side(-0.12 * s)[i];
    hatch(P, q, [x, y], Math.atan2(f.dir[1], f.dir[0]) + 1.05, W * 0.2, 3, W * 0.09, skin.core, W * 0.022, seed + i);
  }
  // the folds over each joint: three hairs that do not cross the whole finger
  for (let j = 1; j < J.length - 1; j++) {
    const i = 2 * j, [nx, ny] = f.N[i], dx = ny, dy = -nx, [x, y, cw] = C[i];
    for (const [off, a, b, k] of [[-0.09, -0.2, 0.78, 1], [0.04, -0.55, 0.5, 1.25], [0.17, -0.1, 0.42, 0.7]]) {
      const at = (v, bow) => [x + nx * v * s * cw * 0.5 + dx * (off + bow) * cw, y + ny * v * s * cw * 0.5 + dy * (off + bow) * cw];
      P.line([at(a, 0), at((a + b) / 2, 0.06), at(b, 0.01)], [0, W * 0.032 * k, 0], INK, on);
    }
    P.fill([[x + dx * cw * 0.34, y + dy * cw * 0.34], [x + nx * s * cw * 0.3 + dx * cw * 0.12, y + ny * s * cw * 0.3 + dy * cw * 0.12], [x + nx * s * cw * 0.12 + dx * cw * 0.3, y + ny * s * cw * 0.12 + dy * cw * 0.3]], { ...on, col: skin.hi, a1: 0.7 });
  }
  if (nail) {
    const [a, b] = [J.at(-2), J.at(-1)], [nx, ny] = f.N.at(-1), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, T = b[2];
    const at = (u, v) => [b[0] + ux * u * T + nx * (v + 0.1) * s * T, b[1] + uy * u * T + ny * (v + 0.1) * s * T];
    const plate = [at(-0.56, -0.2), at(-0.66, 0), at(-0.56, 0.2), at(-0.15, 0.27), at(0.22, 0.22), at(0.34, 0), at(0.22, -0.22), at(-0.15, -0.27)];
    P.fill(plate, { col: "#dcaea2", ink: INK, inkW: T * 0.04, inkV: 0.9, wob: 0.2 });
    P.fill([at(-0.6, -0.3), at(-0.1, -0.12), at(0.4, -0.1), at(0.4, -0.4), at(-0.5, -0.4)], { clip: plate, col: "#8e5a74", wob: 0.2 });
    P.line([at(-0.34, 0.12), at(0, 0.15), at(0.2, 0.08)], [0, T * 0.06, 0], "#fff1e4", { clip: plate });
    P.line([at(-0.5, -0.3), at(-0.73, 0), at(-0.5, 0.3)], [0, T * 0.04, 0], INK, on);
  }
  if (rim) P.line(side(-0.93 * s).slice(1), [0, W * 0.07, W * 0.06, 0], rim, { ...on, a1: 0.95 });
}
// a mass of skin (back, palm, heel): the same tones, authored as shapes
export function paintMass(P, q, { shade = [], core = [], light = [], hi = [], creases = [], skin = SKIN, w = 3.4 } = {}) {
  const on = { clip: q, wob: 0.4 };
  P.fill(q, { col: skin.base, ink: INK, inkW: w, inkV: 1.6, tex: 0.3, wob: 0.4 });
  for (const s of shade) P.fill(s, { ...on, col: skin.dark, tex: 0.3 });
  for (const s of core) P.fill(s, { ...on, col: skin.core });
  for (const s of light) P.fill(s, { ...on, col: skin.lit, tex: 0.25 });
  for (const s of hi) P.fill(s, { ...on, col: skin.hi, a1: 0.85 });
  lines(P, creases, 3, INK, on);
}

// ---- air ------------------------------------------------------------------------------------------------------------------------------
export function motes(P, t, n, col = "#ffb27a", seed = 90, [x0, y0, x1, y1] = [0, 0, 1280, 720]) {
  for (let i = 0; i < n; i++) {
    const z = hash(seed + i), v = 8 + 46 * z, x = x0 + ((((hash(seed + i + 1) * (x1 - x0) + t * v * 0.6 + 14 * Math.sin(t + i)) % (x1 - x0)) + (x1 - x0)) % (x1 - x0)), y = y0 + ((((hash(seed + i + 2) * (y1 - y0) - t * v) % (y1 - y0)) + (y1 - y0)) % (y1 - y0)), r = 0.8 + 3.2 * z * z * z;
    P.fill(oval(x, y, r, r * 1.5, 8), { col, a1: 0.25 + 0.6 * z, soft: z > 0.85 ? r * 1.6 : 0.6, wob: 0 });
  }
}
export const embers = (F, t, k = 0.7) => F.sky("EMBERS", { t, a: "#ff5a20", k, blend: "add" });
// near the lens: broken black stone, out of focus, one cold edge
export function nearRocks(P, list, rim = "#6f62c8") {
  for (const [x, y, r, seed] of list) {
    const q = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283 + 0.4 * hash(seed + i), d = r * (i % 2 ? 0.45 + 0.4 * hash(seed * 9 + i) : 0.9 + 0.7 * hash(seed * 7 + i)); return [x + d * Math.cos(a) * 1.3, y + d * Math.sin(a), 1]; });
    P.fill(q, { col: "#08060f", soft: 4, wob: 0.3 });
    P.fill(q, { col: "#06040c", rim, rimW: 11, rimDir: [0.3, -0.95], tex: 0.6, soft: 1.6 });
    P.fill([q[0], q[2], q[3], [x, y, 1]], { clip: q, col: "#17122a", soft: 2 });
  }
}

// ---- the chest plate, filling the frame -------------------------------------------------------------------------------------------------
// uA: centre x, y, dent 0..1, how far the cracks have run 0..1. uB: heat, light
const PLATE = glsl`
void cell(vec2 g, out float border, out vec2 id, out vec2 mr) {
  vec2 n = floor(g), f = fract(g), mg; float md = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(i, j), r = o + .1 + .8 * hash2(n + o) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = o; } }
  border = 8.;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 o = mg + vec2(i, j), r = o + .1 + .8 * hash2(n + o) - f, e = r - mr; if (dot(e, e) > 1e-4) border = min(border, dot(.5 * (mr + r), normalize(e))); }
  id = n + mg;
}
void main() {
  vec2 p = sheet(), d = p - uA.xy; float r = length(d * vec2(1., 1.1)) + 1e-3, a = atan(d.y, d.x), dent = uA.z, reach = uA.w;
  float ragged = 1. + .3 * (noise(vec2(a * 2.6, 4.)) - .5) + .1 * (noise(vec2(a * 11., 9.)) - .5), R = 450. * ragged;
  float k = dent * smoothstep(R, R * .3, r);
  vec2 q = p + d / r * k * 70.;
  float b; vec2 id, mr; cell(q / 230. + vec2(2.3, 5.1) + .22 * (vec2(noise(q * .008), noise(q * .008 + 7.)) - .5), b, id, mr);
  b *= 230.;
  vec2 h = hash2(id + 3.);
  vec3 L = normalize(vec3(.62, -.7, .45)), n = normalize(vec3((h - .5) * 1.3, .72));
  // the facet turns toward the blow inside the dent
  n = normalize(n + vec3(-d / r, 0) * k * 1.5);
  // every facet has its own ridge: two planes
  vec2 ax = vec2(cos(h.x * 6.28), sin(h.x * 6.28));
  n = normalize(n + vec3(ax * (step(0., dot(-mr, vec2(-ax.y, ax.x))) - .5) * .55, 0));
  float l = dot(n, L);
  vec3 col = l > .68 ? vec3(.2, .15, .31) : l > .34 ? vec3(.115, .085, .2) : l > .02 ? vec3(.066, .046, .125) : vec3(.032, .022, .068);
  col *= .8 + .42 * fbm(q * .016) ; col *= .9 + .2 * noise(q * .45);
  col = mix(col, col * .55, smoothstep(.6, .64, fbm(q * .03 + 11.)));
  // hatching in the planes that turn away
  float hat = smoothstep(.62, .8, sin(dot(q, vec2(.82, .57)) * .62 + 2. * noise(q * .03)));
  col = mix(col, col * .45, hat * step(l, .34) * step(.46, noise(q * .012 + 4.)));
  // joints: a black gap, a lit lip where the facet meets it from the light side
  float toL = dot(normalize(mr + 1e-4), L.xy);
  col = mix(col, vec3(.3, .24, .46), smoothstep(15., 9., b) * step(.35, toL) * step(.25, noise(q * .03)));
  col = mix(col, vec3(.012, .006, .022), smoothstep(7.5, 5.5, b + 3. * noise(q * .05)));
  // the heat that lives under the joints
  float live = step(.56, noise(id * .83 + 1.7 + q * .0016));
  col += live * (vec3(1.5, .34, .03) * smoothstep(3.6, 1.2, b + 2.5 * noise(q * .09)) + vec3(.3, .05, 0) * exp(-b / 15.)) * uB.x * .8;
  // the dent: a hollow with its wall in shadow on the side of the light, the far wall catching it, the lip standing
  if (dent > 0.) {
    float side = dot(d / r, normalize(L.xy)), u = r / R;
    col *= 1. - .72 * smoothstep(.98, .72, u) * smoothstep(-.25, .65, side) * min(dent, 1.);
    col += vec3(.13, .1, .24) * smoothstep(.42, .68, u) * smoothstep(1., .82, u) * smoothstep(-.1, -.7, side) * min(dent, 1.);
    float lip = abs(r - R * .97);
    col = mix(col, vec3(.012, .006, .022), smoothstep(10., 7., lip) * step(.3, noise(vec2(a * 6., 1.))));
    col = mix(col, vec3(.5, .4, .75), smoothstep(6., 3., abs(r - R * .97 - 13.)) * smoothstep(-.1, -.6, side));
    col *= 1. - .5 * smoothstep(.5, .1, u) * min(dent, 1.);
  }
  // cracks torn out from under the palm
  if (reach > 0.) {
    float m = 0., core = 0., lip = 0.;
    for (int i = 0; i < 13; i++) {
      float f = float(i), a0 = (f + .7 * hash(vec2(f, 2.))) * 6.2832 / 13. - 3.14159;
      float len = reach * (i % 3 == 0 ? 900. : 420. + 260. * hash(vec2(f, 5.)));
      for (int br = 0; br < 2; br++) {
        float from = br == 0 ? 0. : len * (.4 + .25 * hash(vec2(f, 8.))), tl = br == 0 ? len : len * .9;
        float turn = br == 0 ? 0. : (hash(vec2(f, 9.)) > .5 ? 1. : -1.) * (r - from) / (r + 60.) * .75;
        float wob = (noise(vec2(r * .017, f * 7.)) - .5) * .42 + (noise(vec2(r * .06, f * 3. + float(br))) - .5) * .11;
        float diff = atan(sin(a - a0 - wob - turn), cos(a - a0 - wob - turn)), arc = abs(diff) * r;
        float w = (br == 0 ? 26. : 13.) * pow(max(0., 1. - (r - from) / max(tl - from, 1.)), .75) * step(from, r) * step(r, tl);
        if (w > .3) {
          m = max(m, smoothstep(w + 1., w - 1., arc));
          core = max(core, smoothstep(w * .44 + 1., w * .44 - 1., arc));
          lip = max(lip, smoothstep(w + 8., w + 5., arc) * step(diff, 0.));
        }
      }
    }
    // two broken rings between them
    for (int j = 0; j < 2; j++) {
      float rr = (j == 0 ? 520. : 640.) * ragged * reach + 46. * (noise(vec2(a * 5., float(j) * 3.)) - .5) + 16. * (noise(vec2(a * 22., 2.)) - .5);
      float on = step(.5, noise(vec2(a * 3.2, float(j) * 9. + 2.))), arc = abs(r - rr);
      m = max(m, smoothstep(9., 7., arc) * on); core = max(core, smoothstep(3.4, 2., arc) * on); lip = max(lip, smoothstep(17., 14., arc) * on * step(r, rr));
    }
    col = mix(col, vec3(.44, .36, .68), lip * (1. - m));
    col = mix(col, vec3(.008, .003, .016), m);
    float heat = uB.x * smoothstep(900., 180., r);
    col = mix(col, mix(vec3(.8, .08, .02), vec3(2.6, 1.05, .16), smoothstep(520., 200., r)), core * heat);
    col += vec3(.45, .1, .01) * exp(-abs(r - 330.) / 200.) * heat * m * .4;
  }
  col *= mix(.5, 1., smoothstep(200., 520., length((p - uA.xy + vec2(0, 110)) * vec2(1., .9))));
  // air between: the far top cold, a low furnace glow from below
  col = mix(col, vec3(.05, .035, .14), .45 * smoothstep(420., -40., p.y));
  col += vec3(.16, .035, .02) * smoothstep(420., 760., p.y) * uB.x;
  o = vec4(max(col, 0.), 1);
}`;
export const plateAir = (F, t, { x = 640, y = 400, dent = 0, reach = 0, cam = {} } = {}) => F.sky("SFH_PLATE", { t, a: [x / 255, y / 255, 0], aa: 0, b: [x, y, dent, reach], k: 1, ...cam });

// ---- the floor, close -------------------------------------------------------------------------------------------------------------------
// uA: horizon y, camera height, crack x, crack z (world). uB: crack reach, trench half width, heat, a blue flame's light
const FLOOR = glsl`
void cell(vec2 g, out float border, out vec2 id, out vec2 mr) {
  vec2 n = floor(g), f = fract(g), mg; float md = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(i, j), r = o + .15 + .7 * hash2(n + o) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = o; } }
  border = 8.;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 o = mg + vec2(i, j), r = o + .15 + .7 * hash2(n + o) - f, e = r - mr; if (dot(e, e) > 1e-4) border = min(border, dot(.5 * (mr + r), normalize(e))); }
  id = n + mg;
}
void main() {
  vec2 p = sheet(); float hz = uA.x, T = floor(uT * 12.) / 12.;
  vec3 far = vec3(.11, .075, .27);
  if (p.y < hz) {
    float v = clamp(p.y / hz, 0., 1.);
    vec3 col = mix(vec3(.018, .012, .048), far, v * v);
    float c = fbm9(vec2(p.x * .0038 + T * .03, p.y * .016) + .7 * fbm(p * .006));
    col = mix(col, vec3(.052, .038, .15), step(.54, c)); col = mix(col, vec3(.115, .08, .3), step(.66, c) * v);
    col += vec3(.5, .55, .9) * step(.9975, hash(floor(p / 3.))) * (1. - v);
    // broken pillars of the ring, black against it
    float id = floor(p.x / 150.), w = 16. + 24. * hash(vec2(id, 3.)), top = hz - (16. + 80. * hash(vec2(id, 1.))) - 14. * noise(vec2(p.x * .09, id));
    float pil = step(abs(p.x - (id + .5) * 150. + (hz - p.y) * (hash(vec2(id, 4.)) - .5) * .2), w * (.75 + .25 * noise(vec2(p.y * .06, id)))) * step(top + 34. * noise(vec2(p.x * .07, 3.)), p.y) * step(.74, hash(vec2(id, 7.)));
    col = mix(col, vec3(.04, .028, .1), pil);
    col = mix(col, vec3(.16, .13, .38), pil * step(w * .45, p.x - (id + .5) * 150.));
    o = vec4(col, 1); return;
  }
  float z = uA.y / (p.y - hz + 2.), px = z / 600.;
  vec2 w = vec2((p.x - 640.) * px, z);
  float b; vec2 id, mr; cell(w * 1.25 + .3 * (vec2(noise(w * 2.3), noise(w * 2.3 + 7.)) - .5), b, id, mr);
  b /= 1.25;
  float tone = hash(id);
  vec3 col = tone > .66 ? vec3(.135, .105, .245) : tone > .33 ? vec3(.098, .078, .2) : vec3(.072, .056, .16);
  col *= .72 + .56 * fbm(w * 4.); col *= .9 + .2 * noise(w * 38.) * smoothstep(9., 2., z);
  col = mix(col, col * .5, smoothstep(.62, .66, fbm(w * 6.5 + 3.)));
  col = mix(col, col * 1.5, smoothstep(.36, .33, fbm(w * 5. + 9.)));
  float hl = abs(noise(w * 3.1 + 11.) - .5);
  col = mix(col, vec3(.015, .01, .045), smoothstep(.012, .004, hl) * step(.6, noise(w * 1.7)));
  float jw = max(.022, px * 1.6);
  col = mix(col, vec3(.27, .22, .46), smoothstep(jw * 2.6, jw * 1.8, b) * step(.2, mr.y) * step(.25, noise(w * 7.)));
  col = mix(col, vec3(.01, .006, .028), smoothstep(jw, jw * .5, b + jw * .8 * (noise(w * 9.) - .5)));
  // the trench the heels have cut: two grooves running away, black inside, the stone thrown up along their lips
  if (uB.y > 0.) {
    for (int s = -1; s <= 1; s += 2) {
      float x = w.x - float(s) * uB.y * (1. + .03 * (z - uA.w)) + .09 * (noise(vec2(z * 3., float(s))) - .5) + .05 * (noise(vec2(z * 11., float(s) * 5.)) - .5);
      float on = step(uA.w, z), hw = .21 + .08 * noise(vec2(z * 5., float(s) * 2.));
      float groove = smoothstep(hw + px, hw - px, abs(x)) * on;
      col = mix(col, vec3(.36, .3, .6), smoothstep(hw + .13 + px, hw + .13 - px, abs(x) - .07 * noise(vec2(z * 9., x * 4.))) * on * (1. - groove) * step(.38, noise(vec2(z * 6., float(s)))));
      col = mix(col, vec3(.008, .004, .02), groove);
      col = mix(col, vec3(.06, .042, .12), groove * smoothstep(0., .05, x * float(s)));
      col += vec3(2.2, .62, .06) * smoothstep(.075, 0., abs(x + float(s) * hw * .4)) * groove * uB.z * exp(-(z - uA.w) * .5);
    }
  }
  // cracks from where the weight landed
  if (uB.x > 0.) {
    vec2 d = w - uA.zw; d.y *= 1.; float r = length(d) + 1e-4, a = atan(d.y, d.x), m = 0., lip = 0.;
    for (int i = 0; i < 9; i++) {
      float f = float(i), a0 = (f + .7 * hash(vec2(f, 2.))) * 6.2832 / 9. - 3.14159, len = uB.x * (.5 + .9 * hash(vec2(f, 5.)));
      float wob = (noise(vec2(r * 4., f * 7.)) - .5) * .6 + (noise(vec2(r * 14., f * 3.)) - .5) * .18;
      float diff = atan(sin(a - a0 - wob), cos(a - a0 - wob)), arc = abs(diff) * r, wd = .045 * max(0., 1. - r / len);
      if (wd > 0.) { m = max(m, smoothstep(wd + px, wd - px, arc)); lip = max(lip, smoothstep(wd * 2.4 + px, wd * 2.4 - px, arc) * step(diff, 0.)); }
    }
    float ring = abs(r - uB.x * .34 - .07 * (noise(vec2(a * 7., 1.)) - .5)); m = max(m, smoothstep(.016 + px, .016 - px, ring) * step(.52, noise(vec2(a * 3., 5.))));
    col = mix(col, vec3(.36, .3, .6), lip * (1. - m));
    col = mix(col, vec3(.008, .004, .018), m);
  }
  // the blue of the gathering flame laid across it
  col += vec3(.02, .09, .2) * uB.w * smoothstep(4., 1.2, length(w - vec2(-1.4, 2.6))) * (1. + step(.5, noise(w * 3. + T)));
  col = mix(col, far, smoothstep(hz + 150., hz, p.y));
  o = vec4(col, 1);
}`;
export const floorAir = (F, t, { horizon = 200, high = 800, x = 0, z = 1.9, reach = 0, trench = 0, heat = 0, blue = 0, cam = {} } = {}) =>
  F.sky("SFH_FLOOR", { t, a: [horizon, high, x], aa: z, b: [reach, trench, heat, blue], ...cam });
// where a point of the sheet lies on that floor
export const onFloor = (x, y, horizon = 200, high = 800) => { const z = high / (y - horizon + 2); return [((x - 640) * z) / 600, z]; };

export function load(F) {
  // sky() hands uA over as colour and alpha: bytes over 255, so that any number goes through
  F.shader("SFH_PLATE", PLATE.replace(/uA\.xy/g, "uB.xy").replace("dent = uA.z, reach = uA.w", "dent = uB.z, reach = uB.w").replace(/uB\.x(?!y)/g, "1."));
  F.shader("SFH_FLOOR", FLOOR);
}

// ---- the forearm and the torn sleeve, shared by the big hands ----------------------------------------------------------------------------
export function forearm(P, A, B, r0, r1, { seed = 61, sleeve = true, cut = 0.72, n = 7 } = {}) {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const at = (u, v) => { const r = mix(r0, r1, u); return [A[0] + dx * u + nx * v * r, A[1] + dy * u + ny * v * r]; };
  heavy(P, [at(-0.02, -1.05), at(0.5, -1.12), at(1.1, -1), at(1.1, 1), at(0.5, 1.12), at(-0.02, 1.05)]);
  const q = wraps(P, A, B, r0, r1, n, seed);
  const s = nx * KEY[0] + ny * KEY[1] > 0 ? -1 : 1;
  P.fill([at(-0.1, s * 1.3), at(1.1, s * 1.3), at(1.1, s * 0.56), at(0.55, s * 0.3), at(-0.1, s * 0.62)], { clip: q, col: "#1c0d2c", a1: 0.72 });
  for (let i = 1; i < 9; i++) hatch(P, q, at(i / 9, s * 0.26), Math.atan2(dy, dx) + 1.2, r0 * 0.34, 4, 9, "#2c1c3a", 2.4, i);
  // weave
  for (let i = 0; i < 160; i++) {
    const p = at(hash(seed + i), hash(seed + i + 300) * 2 - 1);
    P.line([p, [p[0] + ux * 9 + nx * 2, p[1] + uy * 9 + ny * 2]], [0, 1.4, 0], i % 2 ? "#5c4560" : "#efe0c4", { clip: q, a1: 0.7 });
  }
  if (!sleeve) return q;
  const rag = Array.from({ length: 9 }, (_, i) => { const v = -1.3 + (2.6 * i) / 8; return [...at(cut + (i % 2 ? -0.09 : 0.03) + 0.03 * hash(i + seed), v), 1]; });
  const coat = [...rag, [...at(1.45, 1.5), 1], [...at(1.45, -1.5), 1]];
  P.fill(shift(coat, -14, 20), { col: "#12040c", a1: 0.6 });
  P.fill(coat, { col: RED.base, ink: INK, inkW: 12, inkV: 0.9, tex: 0.45 });
  const c = { clip: coat };
  P.fill([at(cut - 0.1, -s * 1.6), at(1.5, -s * 1.6), at(1.5, -s * 0.5), at(cut + 0.2, -s * 0.66), at(cut - 0.1, -s * 0.46)], { ...c, col: RED.lit, tex: 0.4 });
  P.fill([at(cut - 0.1, s * 1.6), at(1.5, s * 1.6), at(1.5, s * 0.2), at(cut + 0.24, s * 0.44), at(cut - 0.1, s * 0.16)], { ...c, col: RED.dark });
  P.fill([at(cut, s * 1.5), at(1.5, s * 1.5), at(1.5, s * 0.72), at(cut + 0.1, s * 0.9)], { ...c, col: RED.deep });
  for (const [a, b, d, w] of [[[0.02, -0.5], [0.16, -0.16], [0.34, -0.3], 12], [[0.04, 0.36], [0.14, 0.02], [0.4, 0.1], 10], [[0.1, 0.9], [0.24, 0.44], [0.44, 0.5], 8]]) P.line([a, b, d].map(([u, v]) => at(cut + u, v)), [0, w, 0], INK, c);
  P.line(rag.map(([x, y]) => [x + ux * 16, y + uy * 16, 1]), [2, 7, 2], RED.hi, c);
  for (let i = 0; i < 22; i++) { const p = at(cut + 0.07, -1.1 + i * 0.1); P.line([p, [p[0] + ux * 9, p[1] + uy * 9]], [2.6, 2], "#f0a878", { clip: coat }); }
  return q;
}

// ---- the palm on the chest plate --------------------------------------------------------------------------------------------------------
// the back of his right hand, fingers up and spread, flat on the stone; the heel low on the little finger's side
const FINGERS = [
  [[738, 452, 92], [806, 368, 78], [866, 326, 66], [916, 266, 55]],
  [[674, 410, 108], [716, 276, 92], [744, 182, 78], [782, 112, 66]],
  [[588, 396, 116], [582, 240, 99], [592, 134, 84], [612, 40, 71]],
  [[500, 424, 112], [456, 298, 95], [428, 218, 81], [426, 128, 68]],
];
const THUMB = [[528, 604, 156], [392, 544, 118], [306, 480, 94], [236, 408, 74]];
const BACK = [[456, 668], [446, 580], [438, 500], [448, 420], [476, 374], [516, 372], [540, 394, 1], [554, 350], [592, 332], [630, 350], [640, 378, 1], [660, 360], [696, 362], [722, 392], [728, 420, 1], [752, 412], [786, 432], [798, 476], [786, 530], [752, 580], [700, 622], [662, 686]];
const WEB = [[500, 436], [462, 506], [396, 508], [360, 540], [400, 604], [470, 668], [590, 660], [566, 540], [528, 462]];
export function palmHand(P, { rim = HOT } = {}) {
  const F = FINGERS.map(fingerShape), th = fingerShape(THUMB);
  for (const f of [...F, th]) heavy(P, f.q);
  heavy(P, BACK); heavy(P, WEB);
  for (const [i, f] of F.entries()) paintFinger(P, f, { seed: 10 + i * 9, rim: i === 0 ? rim : undefined });
  paintMass(P, WEB, {
    shade: [[[470, 500], [420, 520], [440, 610], [480, 680], [600, 680], [560, 600], [520, 560]]],
    core: [[[440, 590], [470, 620], [500, 650], [560, 668], [470, 690]]],
    light: [[[462, 492], [420, 494], [396, 526], [430, 522], [470, 516], [500, 468]]],
    creases: [[[506, 470], [486, 520], [500, 590]], [[420, 540], [446, 584], [452, 620]]],
  });
  paintFinger(P, th, { seed: 80, rim: RIM });
  paintMass(P, BACK, {
    shade: [
      [[430, 690], [430, 470], [470, 430], [484, 500], [520, 560], [524, 640], [560, 700]],
      [[690, 700], [640, 620], [700, 560], [740, 500], [744, 430], [800, 420], [820, 560], [760, 660]],
      [[540, 392], [556, 420], [552, 470], [530, 520], [524, 470], [526, 420]], [[640, 378], [660, 412], [650, 472], [628, 530], [620, 470], [626, 420]], [[730, 420], [740, 452], [724, 500], [698, 544], [706, 480], [712, 440]],
    ],
    core: [[[744, 690], [720, 610], [764, 548], [776, 470], [800, 450], [820, 600], [790, 690]], [[430, 690], [438, 560], [466, 600], [492, 690]]],
    light: [
      [[470, 392], [508, 380], [536, 410], [500, 406], [462, 430]], [[558, 356], [596, 340], [634, 368], [594, 364], [556, 392]], [[656, 368], [696, 368], [722, 400], [690, 392], [652, 402]], [[746, 418], [778, 434], [792, 470], [766, 448], [736, 450]],
      // the tendons' lit sides
      [[500, 446], [524, 452], [556, 660], [538, 666]], [[590, 420], [614, 420], [594, 660], [578, 660]], [[672, 430], [694, 436], [632, 664], [618, 660]], [[738, 466], [756, 472], [662, 668], [650, 662]],
    ],
    hi: [[[484, 388], [506, 382], [522, 396], [504, 394]], [[572, 348], [596, 342], [616, 356], [594, 352]], [[668, 370], [690, 370], [706, 386], [688, 380]]],
    creases: [
      [[462, 420], [478, 388], [508, 380], [536, 394], [544, 424]], [[552, 382], [566, 348], [596, 336], [626, 348], [638, 380]], [[648, 396], [662, 368], [692, 364], [718, 380], [726, 412]], [[734, 450], [748, 422], [774, 426], [792, 450]],
      // tendons run back to the wrist
      [[512, 438], [534, 540], [550, 656]], [[598, 412], [594, 520], [586, 652]], [[676, 420], [652, 520], [622, 652]], [[736, 462], [704, 550], [656, 650]],
      [[462, 640], [540, 624], [640, 648]], [[470, 660], [556, 650], [630, 672]],
    ],
  });
  // one vein over the tendons
  P.line([[566, 430], [556, 484], [578, 540], [560, 600], [566, 660]], [0, 9, 11, 9, 6], SKIN.dark, { clip: BACK, a1: 0.75 });
  P.line([[570, 434], [562, 484], [583, 540], [566, 600], [571, 660]], [0, 3, 3.6, 3, 0], SKIN.lit, { clip: BACK, a1: 0.85 });
  hatch(P, BACK, [478, 540], 1.0, 44, 12, 13, SKIN.core, 2.6, 5);
  hatch(P, BACK, [742, 560], -0.7, 50, 12, 12, SKIN.core, 2.6, 25);
  grain(P, BACK, [450, 380, 780, 660], 240, 11);
  for (const f of F) grain(P, f.q, [f.J[0][0] - 60, f.J.at(-1)[1], f.J[0][0] + 60, f.J[0][1]], 26, f.J[0][0], 0.4);
  // the light of the broken plate on his edge: low and right, the flame's cold on the left
  P.line([[786, 440], [798, 484], [786, 532], [752, 580], [700, 622], [664, 686]], [0, 8, 10, 10, 8, 4], rim, { clip: BACK });
  P.line([[470, 382], [448, 420], [440, 500], [448, 600]], [0, 6, 7, 0], RIM, { clip: BACK });
  // the wrapped wrist over the heel of the hand: he is seen along his own arm
  forearm(P, [566, 622], [262, 900], 108, 144, { n: 6, cut: 0.5 });
}

const CENTRE = [606, 440];
const PALM_TIPS = [...FINGERS.map((f) => f.at(-1)), THUMB.at(-1)];
// what the hand throws on the plate, and the flakes that stand off it
const castShadow = (P, dx, dy, a) => { for (const q of [...[...FINGERS, THUMB].map((f) => fingerShape(f).q), BACK, WEB]) P.fill(shift(q, dx, dy), { col: "#03010a", a1: a, soft: 7, wob: 0 }); };
function flakes(P, g, age) {
  for (let i = 0; i < 30; i++) {
    const near = i < 7, a = -3.14 + (i / 30) * 6.283 * 7 + hash(i) * 0.7, v = near ? 520 + 260 * hash(i + 3) : 360 + 300 * hash(i + 3), d = 250 + (v - 250) * g + 60 * age;
    const x = HEEL[0] + Math.cos(a) * d * 1.15, y = HEEL[1] + Math.sin(a) * d * 0.82 + 130 * age * age, r = near ? 16 + 24 * g * hash(i + 6) : 6 + 12 * hash(i + 6), turn = i * 1.9 + age * (hash(i + 8) - 0.5) * 8;
    const c = Math.cos(turn), s = Math.sin(turn), q = [[-1.5, -0.1], [-0.4, -0.8], [0.8, -0.55], [1.5, 0.2], [0.3, 0.7], [-0.9, 0.5]].map(([u, w], j) => { const k = r * (0.75 + 0.5 * hash(i * 7 + j)); return [x + (u * c - w * s) * k, y + (u * s + w * c) * k]; });
    if (g < 1) P.line([[HEEL[0] + Math.cos(a) * d * 0.55, HEEL[1] + Math.sin(a) * d * 0.44], [x - Math.cos(a) * r, y - Math.sin(a) * r]], [0, r * 0.5], i % 2 ? "#ffd2a0" : "#d8d0ff", { a1: 0.55 * (1.1 - g), wob: 0 });
    facet(P, q, { seed: i + 7, ink: clamp(r * 0.12, 2, 7), tones: { dark: "#140e20", base: "#322950", lit: "#64528c", hi: "#cdbcff" } });
    if (i % 3 === 0) P.line([q[0], q[1], q[2]], [0, r * 0.14, 0], [2.2, 0.75, 0.1]);
  }
}
const spark = (P, x, y, r, seed, col) => P.fill(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283 + seed, d = r * (i % 2 ? 0.12 : 0.35 + 0.95 * hash(seed + i)); return [x + Math.cos(a) * d, y + Math.sin(a) * d, 1]; }), { col, wob: 0 });

// the rival's jaw over the top edge: only its bristles and the tusk come into the picture, so the plate is his chest
const jaw = (P, dent, t) => rigAt(P, 1085, -96 - 8 * dent, 1.55, 0.12 + 0.04 * dent, (p) => rivalHead(p, { eye: 1.4, heat: 1.1, gape: 10 + 20 * Math.min(1, dent), neck: false, t }));

// the heel of the hand, where the blow lands and the plate gives
const HEEL = [592, 588];
// three drawings in from beside the lens: size, and how far down and left of the plate
const STRIKE = [[2.5, -250, 250], [1.72, -138, 138], [1.24, -52, 54]];
// after the blow, by drawings: size, spread, flattening, the spring back off the plate
const GIVE = [[1, 1.05, 0.9, 0], [1, 1.06, 0.9, 0], [1.05, 1.01, 0.97, 20], [1.02, 1, 0.98, 6], [1.025, 1, 0.98, 9]];
const poised = (k, sx, sy, dx, dy) => (x, y) => [HEEL[0] + (x - HEEL[0]) * k * sx + dx, HEEL[1] + (y - HEEL[1]) * k * sy + dy, k];
function strike(F, t, f) {
  const i = clamp(Math.floor((f + 6) / 2), 0, 2), [k, dx, dy] = STRIKE[i], cam = { x: 626, y: 376, zoom: 1.03, roll: -0.02 };
  F.begin();
  plateAir(F, t, { x: HEEL[0], y: HEEL[1], cam });
  cels(F, (P) => jaw(P, 0, twos(t)), cam);
  cels(F, (P) => {
    // its shadow closing on it, wide and faint while the hand is far off the stone
    P.with(poised(1, 1, 1, -150 + 55 * i, 130 - 45 * i), () => castShadow(P, 0, 0, 0.35 + 0.18 * i));
    // the air closing on the place it will land, behind the hand
    for (let j = 0; j < 34 - 8 * i; j++) {
      const a = (j / (34 - 8 * i)) * 6.2832 + 0.19 * hash(j + i * 7), r = 430 + 190 * hash(j + 2), l = 260 + 300 * hash(j + 9);
      P.line([[HEEL[0] + Math.cos(a) * (r + l), 420 + Math.sin(a) * (r + l) * 0.8], [HEEL[0] + Math.cos(a) * r, 420 + Math.sin(a) * r * 0.8]], [0, 9 + 17 * hash(j) ** 2, 0], j % 3 ? "#efe6ff" : HOT, { a1: 0.75, wob: 0 });
    }
    P.with(poised(k, 1, 1, dx, dy), () => palmHand(P));
  }, cam);
  embers(F, t, 0.55);
  return { ...GRADE, bloom: 0.45, fringe: 0.008 - 0.002 * i, zoomBlur: 0.012 - 0.004 * i };
}
// the plate driven in round the heel: a broken ring of its own stone standing up, black inside, lit along the lip
function cave(P, g) {
  const at = (an, r) => [HEEL[0] + Math.cos(an) * r * 1.08 * g, HEEL[1] - 20 + Math.sin(an) * r * 0.94 * g, 1];
  P.fill(Array.from({ length: 36 }, (_, i) => at((i / 36) * 6.2832, 405)), { col: "#030108", a1: 0.8, soft: 20, wob: 0 });
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + 0.22 * hash(i + 2), b = a + (6.2832 / n) * (0.88 + 0.1 * hash(i + 5)), up = 30 + 60 * hash(i + 8);
    const q = [at(a, 408), at((a + b) / 2, 384 + 22 * hash(i)), at(b, 414), at(b - 0.03, 450 + up), at(a + 0.06, 442 + up * (0.4 + hash(i + 3)))];
    facet(P, q, { seed: i + 3, ink: 9, ridge: 0.14, tones: { dark: "#140c24", base: "#40305e", lit: "#6e569c", hi: "#e2d6ff" } });
    // the edge that broke, catching the fire under it
    P.line(q.slice(0, 3), [3, 11, 3], Math.sin(a) > -0.2 ? "#ffa24e" : "#cbbcff", { wob: 0.6 });
  }
  // one hard line where the plate folds down into the hollow, broken in three places
  for (const [a0, a1, col] of [[2.3, 4.2, "#d9ceff"], [4.45, 6.0, "#b9a8f0"], [6.3, 8.3, "#ffb060"]]) {
    const q = Array.from({ length: 17 }, (_, i) => at(a0 + ((a1 - a0) * i) / 16, 378 + 16 * hash(i + a0 * 7)));
    P.line(q, [4, 24, 4], "#030108"); P.line(q.map(([x, y, c]) => [x, y + 3, c]), [0, 8, 0], col);
  }
}

// 14.167 contact as one still drawing; three drawings of the hand coming to it before, and after it the plate caving in round the heel
export function plate(F, t) {
  const f = Math.floor(t * 24 + 1e-3) - 340; // frames from contact
  if (f < -6) return ribs(F, t);
  if (f < 0) return strike(F, t, f);
  if (f >= 16) { F.begin([0, 0, 0, 1]); return { bloom: 0, grain: 0.03, vig: 0, fringe: 0 }; }
  if (f >= 12) return flats(F, f < 14 ? 0 : 1);
  const step = f < 2 ? -1 : Math.floor((f - 2) / 2), age = Math.max(0, (f - 2) / 24);
  const dent = step < 0 ? 0 : [0.7, 1.15, 0.95, 1][Math.min(3, step)], reach = step < 0 ? 0 : [0.42, 0.68, 0.86, 1][Math.min(3, step)];
  const [k, sx, sy, back] = step < 0 ? [1, 1, 1, 0] : GIVE[Math.min(4, step)];
  const cam = { x: 626, y: 376, zoom: 1.03 + 0.05 * outCubic(age / 0.5), roll: -0.02 };
  F.begin();
  plateAir(F, t, { x: HEEL[0], y: HEEL[1], dent, reach, cam });
  cels(F, (P) => jaw(P, dent, twos(t)), cam);
  if (step >= 0) cels(F, (P) => { cave(P, [0.86, 1.06, 1, 1, 1][Math.min(4, step)]); flakes(P, [0.45, 0.72, 0.9, 1, 1][Math.min(4, step)], age); }, cam);
  cels(F, (P) => {
    // behind the hand everything sinks, so that its outline stands clear
    P.fill(oval(590, 370, 270, 340, 30), { col: "#04020a", a1: 0.5, soft: 130, wob: 0 });
    castShadow(P, -30, 34, 0.72);
    P.with(poised(k, sx, sy, -back * 0.7, back), () => {
      palmHand(P);
      // where skin meets stone: a hard black line of shadow under each tip and the chips bitten out
      for (const [i, [x, y, w]] of PALM_TIPS.entries()) {
        P.line([[x - w * 0.75, y - w * 0.2], [x - w * 0.3, y - w * 0.78], [x + w * 0.35, y - w * 0.75], [x + w * 0.75, y - w * 0.15]], [0, 9, 8, 0], "#05020c", { a1: step < 0 ? 0.95 : 0.6, wob: 0.5 });
        if (step >= 0) for (let j = 0; j < 4; j++) { const a = -2.6 + j * 0.7, d = w * (0.9 + 0.9 * hash(i * 5 + j) + age * 1.6); facet(P, oval(x + Math.cos(a) * d, y + Math.sin(a) * d + 90 * age * age, 4 + 8 * hash(j + i), 3 + 6 * hash(j + i + 3), 5), { seed: i + j, ink: 2.6, tones: { dark: "#140e20", base: "#40345e", lit: "#7a66a4", hi: "#cdbcff" } }); }
      }
    });
  }, cam);
  cels(F, (P) => {
    motes(P, t, 70, "#ffb27a", 90);
    nearRocks(P, [[30, 90, 100, 1], [1250, 700, 150, 3], [40, 660, 90, 4]], HOT);
  }, cam);
  embers(F, t, 0.55);
  return { ...GRADE, bloom: 0.5, fringe: f >= 2 && f < 6 ? 0.009 : 0.003, flash: f === 2 ? 0.2 : 0, flashC: [1, 0.7, 0.4] };
}

// ---- two flat drawings of palm and plate ------------------------------------------------------------------------------------------------
const lum = (c) => { const [r, g, b] = rgb(c ?? "#000000"); return 0.3 * r + 0.6 * g + 0.1 * b; };
// the same drawing in two tones: what is lit goes to `lit`, the rest to `dark`; inner lines show as `lit` inside the dark
const duo = (P, dark, lit) => ({
  fill: (q, o = {}) => { if (!o.add && !(o.soft > 2) && (o.a1 ?? 1) > 0.6) P.fill(q, { col: lum(o.col) > 0.56 ? lit : dark, ink: o.inkW > 10 ? dark : lit, inkW: o.inkW > 10 ? o.inkW : o.inkW && 2.4, clip: o.clip, wob: o.wob }); },
  line: (q, w, col, o = {}) => { if (!o.add && !o.soft) P.line(q, w, lum(col) > 0.56 || lum(col) < 0.1 ? lit : dark, { clip: o.clip, wob: o.wob }); },
  with: (fn, draw) => P.with(fn, draw),
});
// the hand in two tones: its outlined forms, the shadow planes and the pen, never the thin lit strips
const inked = (P, fg, bg) => ({
  fill: (q, o = {}) => { if (o.inkW) P.fill(q, { col: fg, ink: bg, inkW: Math.max(3, o.inkW), clip: o.clip, wob: o.wob }); else if (o.col === SKIN.core) P.fill(q, { col: bg, clip: o.clip, wob: o.wob }); },
  line: (q, w, col, o = {}) => { if (col === INK) P.line(q, w, bg, { clip: o.clip, wob: o.wob }); },
  with: (fn, draw) => P.with(fn, draw),
});
export function flats(F, k) {
  const dark = "#0c0616", pale = "#f1ecff", bg = k ? dark : pale, fg = k ? pale : dark;
  F.begin();
  cels(F, (P) => {
    P.fill(FULL, { col: bg, wob: 0 });
    // the plate is only its cracks
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * 6.283 + 0.3 * hash(i + k), q = zig([CENTRE[0] + Math.cos(a) * 120, CENTRE[1] + Math.sin(a) * 100], [CENTRE[0] + Math.cos(a) * (700 + 300 * hash(i)), CENTRE[1] + Math.sin(a) * (560 + 200 * hash(i + 2))], 8, 34, 300 + i);
      P.line(q, [46, 26, 13, 2], fg, { wob: 0 });
      P.line(zig(q[3], [q[3][0] + Math.cos(a + 0.8) * 240, q[3][1] + Math.sin(a + 0.8) * 240], 5, 20, 40 + i), [15, 7, 0], fg, { wob: 0 });
    }
    spark(P, CENTRE[0] + 30, CENTRE[1] + 30, k ? 430 : 380, 2 + k * 5, fg);
    spark(P, CENTRE[0] + 30, CENTRE[1] + 30, k ? 340 : 300, 3 + k * 5, bg);
    // a rim of the background round him so he never runs into the burst
    const figure = (Q) => Q.with((x, y) => [606 + (x - 606) * (k ? 1.1 : 1), 440 + (y - 440) * (k ? 1.1 : 1), 1], () => palmHand(Q, {}));
    P.with((x, y) => [606 + (x - 606) * 1.035, 440 + (y - 440) * 1.035, 2], () => figure({ fill: (q, o = {}) => { if (o.inkW > 10) P.fill(q, { col: bg, ink: bg, inkW: 22 }); }, line: () => {}, with: (fn, d) => P.with(fn, d) }));
    jaw(duo(P, k ? pale : "#2a1c46", k ? dark : pale), 1, 0);
    figure(inked(P, k ? pale : dark, k ? dark : pale));
    for (const d of [0, 74]) P.line([[408 - d, 603 + d * 0.92], [496 - d, 690 + d * 0.92], [572 - d, 781 + d * 0.92]], [0, 10, 0], k ? dark : pale, { wob: 0 });
  }, { x: 640, y: 372, zoom: k ? 1.02 : 1.08, roll: k ? -0.07 : -0.02 });
  return { bloom: 0, grain: 0.045, vig: 0, fringe: 0.006 };
}

// ---- 13.00 the open palm drawing back beside his ribs -----------------------------------------------------------------------------------
// seen from the thumb's side: the palm faces forward (right), the fingers curled a little, the thumb standing over them
const SIDE_F = [
  [[190, 92, 68], [292, 120, 58], [344, 158, 50], [372, 206, 40]],
  [[200, 56, 74], [316, 76, 63], [380, 108, 54], [418, 156, 43]],
  [[198, 16, 78], [326, 20, 66], [400, 40, 56], [456, 78, 45]],
  [[180, -30, 82], [312, -44, 68], [394, -36, 57], [464, -12, 46]],
];
const SIDE_THUMB = [[30, -10, 126], [112, -104, 82], [196, -134, 64], [272, -140, 50]];
const SIDE_PALM = [[-22, -62], [58, -74], [130, -60], [196, -62], [222, -20], [228, 44], [216, 98], [188, 132], [128, 150], [70, 134], [20, 100], [-22, 72]];
// the same hand with everything in it pulled tight: the fingers spread and clawed, the thumb cocked back
const TENSE_F = [
  [[190, 92, 68], [298, 140, 56], [340, 200, 46], [322, 250, 36]],
  [[200, 50, 74], [326, 72, 62], [404, 108, 52], [418, 176, 41]],
  [[198, 8, 78], [334, -8, 64], [424, 8, 54], [468, 68, 43]],
  [[180, -38, 82], [306, -88, 66], [398, -110, 55], [476, -80, 44]],
];
const TENSE_THUMB = [[30, -10, 126], [70, -120, 82], [130, -184, 64], [208, -208, 50]];
export function openPalm(P, { rim = HOT, tense = false } = {}) {
  const F = (tense ? TENSE_F : SIDE_F).map(fingerShape), th = fingerShape(tense ? TENSE_THUMB : SIDE_THUMB);
  forearm(P, [6, 6], [-420, 40], 70, 120, { n: 8, cut: 0.52, seed: 33 });
  for (const f of [...F, th]) heavy(P, f.q, 14);
  heavy(P, SIDE_PALM, 14);
  F.slice(0, 3).forEach((f, i) => paintFinger(P, f, { seed: 20 + i * 7, nail: false, rim, over: true, up: 0.6 }));
  paintMass(P, SIDE_PALM, {
    shade: [[[-40, -90], [200, -80], [190, -30], [120, -26], [60, 10], [-40, 0]], [[-40, 60], [40, 80], [120, 120], [200, 100], [240, 60], [240, 180], [-40, 180]]],
    core: [[[-40, -90], [150, -76], [100, -46], [-40, -30]], [[150, 160], [200, 110], [232, 50], [250, 160]]],
    light: [[[120, 40], [190, 20], [216, 60], [196, 118], [140, 140], [150, 90]], [[40, -40], [110, -30], [160, -44], [130, -10], [60, 6]]],
    hi: [[[178, 62], [204, 66], [198, 96], [170, 120], [184, 90]]],
    creases: [[[190, -40], [140, 20], [132, 92], [150, 144]], [[210, 4], [170, 30], [150, 70]], [[40, 84], [90, 108], [140, 120]], [[-10, -20], [30, 30], [30, 70]], [[10, -34], [56, 14], [62, 60]]],
  });
  paintFinger(P, F[3], { seed: 50, rim, over: true, up: 0.6, nail: false });
  paintFinger(P, th, { seed: 70, rim: tense ? rim : RIM, over: true });
  hatch(P, SIDE_PALM, [70, 90], -0.9, 36, 9, 12, SKIN.core, 2.2, 3);
  grain(P, SIDE_PALM, [-20, -70, 220, 140], 90, 41);
  P.line([[216, 98], [188, 132], [128, 150], [70, 136]], [0, 6, 6, 0], rim, { clip: SIDE_PALM });
}
const PULL = [0.2, 0.44, 0.64, 0.8, 0.92, 1];
export function ribs(F, t, smear = false) {
  // six drawings of drawing back, then held with a tremor in it; the smear is the one drawing that crosses to the plate
  const d = twos(t), u = PULL[clamp(Math.floor((d - 13) * 12 + 1e-3), 0, 5)], cam = { x: 640, y: 370, zoom: 1.04 + 0.05 * ramp(13, 13.5, t), roll: -0.03 };
  const breath = 3 * Math.sin((d - 13) * 2.6), tremor = u > 0.95 ? (hash(Math.floor(t * 13) + 2) - 0.5) * 7 : 0;
  F.begin([0.008, 0.005, 0.02, 1]);
  // behind: the furnace of BASALT's chest, far and out of focus
  cels(F, (P) => {
    P.fill(oval(1140, 300, 300, 420), { col: "#2a0b14", soft: 190, a1: 0.95, wob: 0 });
    for (let i = 0; i < 9; i++) P.line(zig([980 + 340 * hash(i), 40 + 640 * hash(i + 3)], [1080 + 300 * hash(i + 5), 90 + 600 * hash(i + 7)], 5, 26, i + 3), [0, 18, 0], [1.1, 0.26, 0.03], { soft: 13, a1: 0.55 });
  }, cam);
  // his side: the wrapped ribs and the torn jacket, nearly black
  cels(F, (P) => {
    const k = 2.1;
    P.with((x, y) => [430 + (x - 712) * k, 770 + (y - 800) * k + breath * clamp((760 - y) / 200), 1], () => torso(dark(P, 0.42), { wind: 0.35, t: d }));
    for (let i = 0; i < 26; i++) hatch(P, null, [210 + 500 * hash(i + 4), 150 + 500 * hash(i + 14)], 1.1, 40, 4, 10, "#0b0512", 2.2, i);
  }, cam);
  if (smear) cels(F, (P) => {
    // the air torn off it, and where it was on the way
    for (let i = 0; i < 30; i++) { const y = 210 + 500 * hash(i + 2), x = 1360 - 260 * hash(i + 5); P.line([[x - 900 - 500 * hash(i), y + 70], [x, y - 20]], [0, 8 + 26 * hash(i + 9) ** 2, 0], i % 4 === 0 ? RIM : i % 4 === 1 ? HOT : i % 4 === 2 ? "#efeaff" : SKIN.base, { a1: 0.85, wob: 0 }); }
    // the hand itself drawn out long, the fingers most
    P.with((x, y) => [560 + (x > 120 ? 150 + (x - 120) * 1.9 : x * 1.25), 472 + y * 0.9 - 0.04 * x, 1.05], () => openPalm(P, { tense: true }));
  }, cam);
  else cels(F, (P) => {
    const x = mix(830, 590, u) + tremor, y = mix(452, 488, u), a = -0.06 - 0.18 * u;
    const place = (px, py) => { const c = Math.cos(a), s = Math.sin(a); return [x + (px * c - py * s) * 1.12, y + (px * s + py * c) * 1.12, 1.12]; };
    P.fill(oval(x + 40, y + 30, 330, 190), { col: "#04020a", a1: 0.62, soft: 110, wob: 0 });
    // where the hand was a drawing ago
    if (u > 0.05 && u < 0.9) for (let i = 0; i < 5; i++) P.line([[x + 430 + 20 * i, y - 130 + 62 * i], [x + 640 + 90 * hash(i), y - 140 + 62 * i]], [6, 0], HOT, { a1: 0.7, wob: 0 });
    P.with(place, () => {
      openPalm(dark(P, 0.16), { tense: true });
      // the sleeve dragging into the elbow: loose waves at first, drawn out taut and hard as it goes back
      const sleeve = [[-228, -82], [-452, -96], [-458, 172], [-232, 108]];
      for (let i = 0; i < 7; i++) {
        const q = zig([-432, 52 + 9 * (i - 3)], [-232 + 26 * Math.sin(i * 2.1), -72 + 29 * i], 7, mix(20, 3, u), i + 5), w = (i % 2 ? 9 : 15) * (0.4 + 0.8 * u);
        P.line(q, [w, w * 0.45, 0], "#07030d", { clip: sleeve });
        P.line(q.map(([p, r, c]) => [p, r - w * 0.62, c]), [w * 0.28, w * 0.2, 0], i % 3 ? "#6a3a3c" : "#c8703c", { clip: sleeve, a1: 0.5 + 0.5 * u });
      }
      // one hard key edge the length of the arm
      P.line([[-440, -86], [-300, -88], [-160, -82], [0, -66], [52, -68]], [3, 9, 11, 7, 0], HOT);
      P.line([[-440, -86], [-160, -82], [52, -68]], [2, 4, 0], [2.4, 1.5, 0.7]);
    });
  }, cam);
  cels(F, (P) => { motes(P, t, 46, "#ff9a5a", 140); nearRocks(P, [[1230, 720, 130, 6], [30, 740, 110, 8]], HOT); }, cam);
  return { ...GRADE, vig: 0.66 };
}
// the same drawing sunk toward black; lines of light are left to burn
export const dark = (P, a) => {
  const k = (c) => (c === undefined || (Array.isArray(c) && Math.max(...c) > 1) || c === HOT || c === RIM ? c : rgb(c).map((v, i) => mix(v, [0.03, 0.012, 0.06][i], a)));
  return {
    strands: P.strands,
    fill: (q, o = {}) => P.fill(q, { ...o, col: k(o.col), col2: k(o.col2), shade: k(o.shade), rim: k(o.rim) }),
    line: (q, w, col, o) => P.line(q, w, k(col), o),
    with: (fn, draw) => P.with(fn, draw),
  };
};

// ---- the fist on the stone --------------------------------------------------------------------------------------------------------------
// planted knuckles down, seen from in front and above: the back of the hand, the first joints folding under, the thumb locked along it
const UNDER = [
  [[800, 500, 90], [834, 566, 74], [800, 596, 58]],
  [[694, 540, 108], [718, 612, 90], [672, 638, 68]],
  [[578, 536, 114], [590, 616, 96], [540, 640, 72]],
  [[468, 492, 104], [462, 582, 88], [420, 610, 66]],
];
const HANDBACK = [[716, 206], [620, 250], [520, 322], [444, 402], [412, 466], [422, 512], [466, 534], [514, 518], [526, 500, 1], [534, 552], [578, 578], [628, 564], [642, 532, 1], [654, 566], [700, 582], [744, 564], [752, 530, 1], [776, 548], [820, 542], [848, 506], [870, 430], [892, 350], [870, 280]];
const FTHUMB = [[738, 288, 142], [606, 318, 102], [474, 352, 82], [368, 438, 62]];
export function fistHand(P, { rim = HOT, press = 0 } = {}) {
  const U = UNDER.map(fingerShape), th = fingerShape(FTHUMB);
  forearm(P, [790, 266], [1130, -130], 104, 146, { n: 8, cut: 0.46, seed: 12 });
  for (const f of U) heavy(P, f.q);
  heavy(P, HANDBACK); heavy(P, th.q);
  U.forEach((f, i) => paintFinger(P, f, { seed: 30 + i * 5, nail: false, rim: i === 0 ? rim : undefined }));
  paintMass(P, HANDBACK, {
    shade: [
      [[380, 470], [460, 476], [500, 460], [540, 500], [600, 520], [650, 506], [704, 524], [766, 500], [820, 484], [880, 460], [860, 620], [380, 620]],
      [[900, 270], [860, 330], [820, 420], [820, 500], [920, 520], [940, 280]],
      [[492, 420], [530, 430], [620, 330], [700, 262], [640, 300], [540, 384]], [[590, 462], [630, 470], [690, 360], [750, 290], [700, 320], [622, 420]], [[700, 478], [736, 470], [770, 380], [800, 310], [750, 360], [716, 430]],
    ],
    core: [[[380, 520], [480, 500], [540, 540], [640, 540], [700, 556], [760, 530], [870, 500], [860, 640], [380, 640]], [[900, 320], [858, 420], [856, 500], [930, 490]]],
    light: [
      [[432, 448], [470, 434], [516, 458], [524, 486], [492, 468], [448, 474]], [[540, 470], [580, 454], [628, 478], [640, 510], [600, 490], [548, 500]], [[656, 488], [696, 474], [738, 494], [750, 524], [712, 504], [662, 514]], [[768, 478], [804, 466], [840, 480], [842, 508], [812, 494], [774, 500]],
      // tendons standing from each knuckle back to the wrist
      [[470, 438], [494, 430], [712, 218], [700, 214]], [[574, 456], [600, 452], [760, 238], [744, 232]], [[686, 474], [708, 472], [814, 256], [800, 250]], [[790, 466], [810, 466], [862, 290], [850, 282]],
    ],
    hi: [[[446, 448], [474, 440], [502, 456], [476, 454]], [[556, 468], [582, 462], [610, 478], [582, 476]], [[668, 486], [696, 482], [722, 496], [694, 494]], [[778, 476], [802, 472], [826, 482], [802, 482]]],
    creases: [
      [[414, 486], [430, 446], [468, 430], [508, 448], [528, 490]], [[528, 508], [540, 468], [580, 450], [626, 466], [642, 520]], [[644, 530], [656, 488], [696, 470], [740, 486], [754, 528]], [[756, 520], [766, 478], [802, 462], [840, 472], [852, 500]],
      [[490, 428], [580, 334], [700, 232]], [[590, 450], [668, 344], [752, 248]], [[696, 470], [746, 372], [806, 268]], [[798, 462], [830, 380], [854, 296]],
      [[452, 500], [478, 508], [506, 496]], [[566, 530], [590, 540], [618, 528]], [[678, 540], [702, 548], [730, 534]], [[786, 522], [806, 530], [832, 516]],
      [[760, 236], [830, 268], [874, 330]],
    ],
  });
  P.fill(shift(th.q, -10, 22), { col: SKIN.deep, a1: 0.6, soft: 5 });
  paintFinger(P, th, { seed: 70, rim: RIM });
  hatch(P, HANDBACK, [510, 530], -1.0, 40, 9, 13, SKIN.deep, 2.8, 4);
  hatch(P, HANDBACK, [722, 556], -1.0, 40, 9, 13, SKIN.deep, 2.8, 14);
  hatch(P, HANDBACK, [846, 420], 0.5, 46, 10, 12, SKIN.core, 2.4, 24);
  grain(P, HANDBACK, [430, 250, 880, 560], 300, 77);
  // the knuckles flatten and the skin splits where the weight is on them
  for (const [x, y] of [[470, 462], [588, 486], [700, 504], [806, 494]]) lines(P, [[[x - 22, y + 2], [x - 4, y - 4 - 3 * press], [x + 24, y + 4]], [[x - 10, y + 12], [x + 4, y + 8], [x + 14, y + 14]]], 3, INK, { clip: HANDBACK });
  P.line([[870, 282], [890, 350], [868, 432], [846, 506], [820, 540]], [0, 7, 9, 8, 0], rim, { clip: HANDBACK });
}
// the floor under a fist: the dark it throws, the stone crushed round each knuckle, grit
function planted(P, press, age, grit = 1) {
  P.fill(oval(628, 632, 330, 56), { col: "#03010a", a1: 0.8 + 0.15 * press, soft: 30, wob: 0 });
  P.fill(oval(628, 634, 250, 30), { col: "#02010a", a1: 0.85 * press + 0.1, soft: 10, wob: 0 });
  for (const [i, [x, y]] of [[420, 622], [540, 652], [672, 650], [800, 608]].entries()) for (let j = 0; j < 4; j++) {
    const a = -3.1 + j * 1.05 + hash(i * 5 + j) * 0.5, d = (60 + 90 * hash(i + j)) * press * grit + age * 90;
    facet(P, oval(x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * 0.34, 9 + 15 * hash(i * 3 + j), 6 + 9 * hash(j + i), 5, j), { seed: i * 4 + j, ink: 3, tones: { dark: "#100b1e", base: "#2e2550", lit: "#5a4a86", hi: "#b4a4ec" } });
  }
}
const dustPuff = (P, x, y, r, g, seed) => {
  if (g <= 0 || g >= 1) return;
  const R = r * (0.5 + 0.8 * outCubic(g)), fade = 1 - smooth(0.35, 1, g);
  for (const [tone, k, dy, a, soft] of [["#1b1534", 1.1, 0, 0.8, 9], ["#362d62", 0.84, -0.13, 0.65, 6], ["#665896", 0.46, -0.27, 0.45, 4]]) for (let j = 0; j < 8; j++) {
    const rr = R * k * (0.18 + 0.22 * hash(seed + j)), cx = x + (j - 3.5) * R * 0.31, cy = y + (hash(seed + j + 9) - 0.6) * R * 0.4 - R * (0.2 + 0.5 * hash(j + seed)) * g + dy * R;
    P.fill(Array.from({ length: 11 }, (_, i) => { const an = (i / 11) * 6.283, q = rr * (0.75 + 0.55 * hash(seed + j * 13 + i)); return [cx + Math.cos(an) * q * 1.25, cy + Math.sin(an) * q * 0.66]; }), { col: tone, a1: a * fade, soft, wob: 4 });
  }
};
export { dustPuff };

// the split skin: blood thin and ragged along the creases of the knuckles, down between two fingers and into the cracks. g how far
const RUNS = [
  [[[562, 478], [574, 488], [588, 484], [597, 494], [611, 495], [620, 510], [634, 522], [641, 538], [638, 562], [648, 584], [643, 604], [652, 628], [646, 646], [628, 656], [618, 672], [590, 676], [574, 690], [548, 688]], 7.5],
  [[[588, 486], [584, 506], [590, 522], [582, 544], [588, 566], [583, 578]], 4.5],
  [[[690, 498], [704, 506], [716, 502], [730, 514], [746, 520], [752, 538]], 4.6],
  [[[646, 646], [666, 660], [690, 658], [706, 672], [732, 674]], 4.2],
];
function split(P, g) {
  if (g <= 0) return;
  for (const [pts, w] of RUNS) {
    const n = Math.max(2, Math.ceil(pts.length * g)), q = pts.slice(0, n).map(([x, y], i) => [x, y, i % 3 === 0]);
    const width = q.map((_, i) => (i === 0 || i === q.length - 1 ? 0.6 : w * (0.55 + 0.9 * hash(i * 3 + w))));
    P.line(q, width.map((v) => v + 2.6), "#14020a", { wob: 1.2 });
    P.line(q, width, "#7a0c1c", { wob: 1.2 });
    P.line(q.map(([x, y, c]) => [x + 1.6, y - 1.4, c]), width.map((v) => v * 0.26), "#f0606a", { wob: 1.2 });
  }
}
// near the lens: the torn end of a bandage lying over the stones, and rubble
function litter(P) {
  const top = [[-60, 612], [60, 630], [150, 620], [236, 646], [318, 638]], tail = [[352, 650, 1], [316, 664, 1], [368, 682, 1], [304, 690, 1], [330, 716, 1]];
  const q = [...top, ...tail, [226, 708], [130, 686], [40, 700], [-60, 682]];
  P.fill(shift(q, 14, 26), { col: "#030108", a1: 0.75, soft: 8, wob: 0 });
  P.fill(q, { col: "#b7a08e", ink: INK, inkW: 9, inkV: 1.4, tex: 0.55 });
  const on = { clip: q, wob: 0.6 };
  P.fill([[-60, 660], [100, 654], [230, 686], [380, 674], [360, 740], [-60, 740]], { ...on, col: "#5c4560" });
  P.fill([[-60, 612], [100, 620], [236, 644], [330, 640], [200, 652], [60, 640], [-60, 634]], { ...on, col: "#efe0c4" });
  lines(P, [[[70, 626], [96, 660], [92, 696]], [[196, 634], [216, 672], [204, 710]]], 7, INK, on);
  for (let i = 0; i < 46; i++) { const x = -40 + 380 * hash(i + 4), y = 626 + 76 * hash(i + 90); P.line([[x, y], [x + 16, y + 4]], [0, 2.2, 0], i % 2 ? "#4a3450" : "#f6ead0", on); }
  for (const [a, b, c] of [[[318, 640], [356, 624], [388, 632]], [[316, 664], [362, 662], [396, 676]], [[304, 690], [338, 706], [346, 732]]]) P.line([a, b, c], [4, 2.6, 0], "#d8c6ae");
  for (const [x, y, r, seed] of [[1080, 668, 46, 3], [1160, 624, 26, 5], [1010, 706, 30, 7], [416, 706, 34, 9], [1226, 668, 62, 11], [470, 730, 22, 13]]) {
    P.fill(oval(x + 8, y + r * 0.7, r * 1.4, r * 0.45), { col: "#030108", a1: 0.8, soft: 7, wob: 0 });
    facet(P, Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 6.283 + seed, d = r * (0.7 + 0.55 * hash(seed * 9 + i)); return [x + d * Math.cos(a) * 1.25, y + d * Math.sin(a) * 0.8, 1]; }), { seed, ink: 6, tones: { dark: "#0e0a1c", base: "#2a2150", lit: "#54448a", hi: "#c4b4ff" } });
  }
}

// 3.25 the fist lands beside the knee, trembles; the skin of the knuckles opens
export function fist(F, t) {
  const a = t - 3.25, n = Math.floor(a * 12 + 1e-3), d = twos(t);
  const drop = [-70, -14, 0, 0, 0][clamp(n, 0, 4)], shake = n >= 2 ? (hash(Math.floor(d * 12)) - 0.5) * 7 : 0;
  const press = n < 2 ? 0 : 1, cam = { x: 640, y: 392, zoom: 1.1 + 0.05 * ramp(3.25, 3.6, t), roll: 0.05, sy: n === 2 ? 14 : n === 3 ? -5 : 0 };
  F.begin();
  floorAir(F, t, { horizon: 150, high: 840, x: onFloor(620, 620, 150, 840)[0], z: onFloor(620, 620, 150, 840)[1], reach: n < 2 ? 0 : [1.1, 1.5][Math.min(1, n - 2)], cam });
  cels(F, (P) => { planted(P, press, Math.max(0, a - 0.17)); dustPuff(P, 330, 640, 110, ramp(0.16, 0.62, a), 3); dustPuff(P, 920, 620, 90, ramp(0.16, 0.62, a), 9); }, cam);
  cels(F, (P) => {
    if (n < 2) for (let i = 0; i < 10; i++) P.line([[470 + 52 * i, 60 + drop * 2], [460 + 50 * i, 240 + 60 * hash(i) + drop]], [0, 6 + 8 * hash(i + 2), 0], i % 3 ? "#d8d0ff" : HOT, { a1: 0.7, wob: 0 });
    P.with((x, y) => [x + shake + drop * 0.35, y + drop + shake * 0.3, 1], () => {
      fistHand(P, { press });
      // the dark driven up between the curled fingers
      for (const [q, w] of [[[[752, 534], [762, 560], [766, 590], [756, 632]], 17], [[[642, 536], [652, 572], [648, 606], [626, 648]], 19], [[[526, 504], [536, 548], [528, 590], [502, 632]], 19]]) P.line(q, [2, w, w * 0.8, 4], "#070310", { wob: 1.2 });
      split(P, ramp(3.34, 3.56, t));
    });
  }, cam);
  cels(F, (P) => { motes(P, t, 40, "#c8b8ff", 7); nearRocks(P, [[60, 730, 150, 11], [1220, 740, 160, 13]]); litter(P); }, cam);
  return { ...GRADE, vig: 0.62 };
}

// 6.50 the knuckles press into the stone and leave it, the gathering flame's blue coming up on them
export function knuckles(F, t) {
  const n = Math.floor((t - 6.5) * 12 + 1e-3), lift = [-4, 8, 6, -46, -170][clamp(n, 0, 4)], press = [0.5, 1, 1, 0.2, 0][clamp(n, 0, 4)];
  const blue = ramp(6.55, 6.85, t), cam = { x: 626, y: 436, zoom: 1.26 + 0.07 * ramp(6.5, 6.85, t), roll: -0.04 };
  F.begin();
  floorAir(F, t, { horizon: 130, high: 860, x: onFloor(620, 626, 130, 860)[0], z: onFloor(620, 626, 130, 860)[1], reach: 1.5 + 0.2 * press, blue, cam });
  cels(F, (P) => {
    planted(P, press, 0, 1);
    // the print they leave
    if (n >= 3) for (const [x, y] of [[420, 618], [540, 650], [672, 648], [800, 606]]) { P.fill(oval(x, y, 46, 14), { col: "#05020e", soft: 3 }); P.line([[x - 40, y + 12], [x, y + 20], [x + 40, y + 10]], [0, 5, 0], RIM, { a1: blue }); }
    // the flame's light off the floor to the left
    P.fill(oval(160, 520, 420, 300), { col: [0.05, 0.4, 0.85], add: 1, soft: 260, a1: 0.34 * blue, wob: 0 });
  }, cam);
  cels(F, (P) => {
    P.with((x, y) => [x + lift * 0.2, y + lift * (1 - 0.3 * clamp((500 - y) / 400)), 1], () => fistHand(P, { rim: blue > 0.3 ? RIM : "#8a7ad0", press }));
    // grit coming off the skin as they lift
    if (n >= 3) for (let i = 0; i < 26; i++) { const x = 420 + 400 * hash(i + 3), y = 560 + lift * 0.4 + 90 * hash(i + 9) * (n - 2); P.fill(oval(x, y, 3 + 5 * hash(i), 3 + 4 * hash(i + 1), 5, i), { col: "#4a3f74", ink: INK, inkW: 1.6 }); }
    dustPuff(P, 350, 640, 90, ramp(6.55, 6.95, t), 21); dustPuff(P, 900, 630, 80, ramp(6.55, 6.95, t), 29);
  }, cam);
  cels(F, (P) => {
    for (let i = 0; i < 30; i++) { const k = (t * (0.5 + hash(i)) + hash(i + 4)) % 1, x = 40 + 420 * hash(i + 8), y = 720 - 520 * k; P.line([[x, y], [x + 6 * Math.sin(t * 5 + i), y - 14 - 26 * hash(i)]], [0, 4, 0], i % 3 ? [0.2, 1.4, 1.5] : [0.6, 0.45, 2], { a1: blue * (1 - k), wob: 0 }); }
    nearRocks(P, [[1230, 740, 150, 17], [20, 750, 120, 19]], RIM);
  }, cam);
  return { ...GRADE, bloom: 0.5, vig: 0.6 };
}

// ---- two fingers touch one, two, three ----------------------------------------------------------------------------------------------------
// fingertips at 0, 0, the hand to +x: index over middle, ring and little curled into the palm as one mass, the thumb over them
const TWO = {
  middle: [[356, 58, 104], [222, 66, 84], [128, 70, 72], [34, 72, 58]],
  index: [[340, -26, 114], [206, -30, 90], [108, -18, 76], [8, -4, 62]],
  thumb: [[520, 108, 132], [410, 146, 94], [322, 156, 76], [246, 146, 56]],
};
const CURL = [[420, 90], [330, 100], [262, 124], [234, 164], [246, 204], [286, 224], [284, 256], [318, 280], [376, 274], [440, 240], [500, 196], [480, 110]];
const TWO_BACK = [[320, -58], [384, -80], [478, -72], [566, -50], [610, 0], [614, 96], [580, 170], [500, 200], [420, 196], [386, 170], [372, 100], [352, 40], [312, 16]];
export function twoFingers(P, { bend = 0, rim = "#7dffc8" } = {}) {
  // the two thrown back off the stone at their joints
  const bent = (J) => J.map(([x, y, w], i) => { const k = i / (J.length - 1); return [x + bend * 30 * k * k, y - bend * 96 * k * k, w]; });
  const F = Object.fromEntries(Object.entries(TWO).map(([k, J]) => [k, fingerShape(k === "index" || k === "middle" ? bent(J) : J)]));
  forearm(P, [586, 56], [1100, 170], 90, 140, { n: 9, cut: 0.22, seed: 51 });
  for (const f of Object.values(F)) heavy(P, f.q, 15);
  heavy(P, CURL, 15);
  heavy(P, TWO_BACK, 15);
  paintMass(P, CURL, {
    shade: [[[220, 190], [300, 200], [380, 196], [520, 170], [520, 300], [260, 300], [220, 240]]],
    core: [[[280, 250], [360, 254], [440, 224], [520, 170], [520, 300], [290, 300]], [[244, 196], [300, 200], [370, 208], [300, 216]]],
    light: [[[262, 130], [330, 106], [388, 108], [330, 128], [272, 152]], [[292, 228], [340, 224], [370, 234], [320, 242], [296, 252]]],
    creases: [[[240, 196], [290, 206], [350, 210], [420, 196]], [[292, 252], [330, 244], [372, 240]], [[336, 104], [300, 140], [296, 176]], [[368, 226], [398, 240], [420, 232]]],
  });
  paintFinger(P, F.middle, { seed: 25, rim, over: true });
  paintMass(P, TWO_BACK, {
    shade: [[[300, 60], [380, 80], [470, 110], [640, 60], [640, 220], [300, 220]], [[320, 0], [400, -6], [520, 30], [620, 20], [620, 60], [470, 60], [360, 30]]],
    core: [[[360, 150], [460, 160], [600, 110], [640, 220], [360, 220]]],
    light: [[[336, -54], [390, -72], [440, -56], [392, -52], [344, -30]], [[430, -40], [580, -24], [590, -6], [440, -20]], [[420, 20], [590, 34], [586, 50], [430, 42]]],
    hi: [[[352, -58], [386, -68], [412, -60], [384, -58]]],
    creases: [[[318, -26], [340, -62], [384, -74], [422, -56], [430, -24]], [[414, -46], [500, -40], [592, -18]], [[418, 6], [500, 20], [594, 34]], [[380, 60], [420, 90], [470, 100]], [[566, -30], [590, 30], [582, 100]]],
  });
  paintFinger(P, F.index, { seed: 35, rim: RIM, over: true });
  P.fill(shift(F.thumb.q, -8, 18), { col: SKIN.deep, a1: 0.6, soft: 4 });
  paintFinger(P, F.thumb, { seed: 45, rim });
  hatch(P, TWO_BACK, [520, 140], -0.9, 44, 10, 13, SKIN.deep, 2.6, 8);
  grain(P, TWO_BACK, [320, -70, 610, 190], 150, 17);
}
// a slab of the floor standing in the air, 23 of them: jade once it has been touched, its count cut into it
const SLAB = [[-130, -250, 1], [20, -292, 1], [150, -214, 1], [178, -30, 1], [134, 190, 1], [8, 274, 1], [-150, 222, 1], [-184, 40, 1]];
const JADE = { dark: "#06301f", base: "#14875e", lit: "#35d69a", hi: "#c4ffe2" }, DULL = { dark: "#0e0b26", base: "#2a2460", lit: "#453c8e", hi: "#9a8ee0" };
function slab(P, x, y, count, { lit, k = 1, rot = 0 }) {
  const tone = lit ? JADE : DULL, c = Math.cos(rot), s = Math.sin(rot);
  P.with((u, v) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k, k], () => {
    if (lit) P.fill(oval(0, 0, 340, 420), { col: [0.05, 0.75, 0.45], add: 1, soft: 260, a1: 0.34, wob: 0 });
    const depth = shift(SLAB, -96, 62);
    heavy(P, depth, 16); heavy(P, SLAB, 16);
    P.fill(depth, { col: tone.dark, ink: INK, inkW: 4, tex: 0.5 });
    SLAB.forEach((p, i) => { const q = SLAB[(i + 1) % SLAB.length]; P.fill([p, q, depth[(i + 1) % SLAB.length], depth[i]], { col: i > 3 && i < 7 ? tone.dark : tone.base, ink: INK, inkW: 3, tex: 0.5 }); });
    facet(P, SLAB, { seed: 40 + count, ink: 5, ridge: 0.1, tones: tone, key: [-0.3, -0.95] });
    // the core of the shadow toward the foot of it, the pen's hatching, chips knocked out of the edge
    P.fill([[178, -30], [134, 190], [8, 274], [-150, 222], [-70, 150], [40, 90], [90, -20]], { col: tone.dark, a1: 0.72, clip: SLAB });
    hatch(P, SLAB, [-90, 120], -0.7, 90, 13, 15, tone.dark, 3.2, count);
    hatch(P, SLAB, [60, 170], 0.5, 76, 12, 13, INK, 3, count + 3);
    for (const [x, y, r, a] of [[-130, -250, 44, 0.8], [150, -214, 30, 2.4], [134, 190, 50, 3.9], [-184, 40, 34, 0], [20, -292, 24, 1.6], [-150, 222, 30, 5.4]]) {
      const q = [[x + r * Math.cos(a - 1.5), y + r * Math.sin(a - 1.5), 1], [x + r * Math.cos(a) * 1.15, y + r * Math.sin(a) * 1.15, 1], [x + r * Math.cos(a + 1.3), y + r * Math.sin(a + 1.3), 1], [x - r * 0.2 * Math.cos(a), y - r * 0.2 * Math.sin(a), 1]];
      P.fill(q, { col: tone.dark, ink: INK, inkW: 5, wob: 0.3 });
      P.line(q.slice(0, 3), [0, 4, 0], tone.hi);
    }
    for (let i = 0; i < 90; i++) { const px = -180 + 360 * hash(i + count), py = -270 + 540 * hash(i + 60); P.fill(oval(px, py, 1.5 + 4 * hash(i + 3), 1 + 3 * hash(i + 5), 6), { col: i % 3 ? tone.dark : tone.lit, clip: SLAB, a1: 0.8 }); }
    lines(P, [[[-130, -250], [-60, -150], [-90, -60], [-40, 30]], [[178, -30], [80, -10], [40, 60]], [[8, 274], [30, 170], [-20, 110]]], 5, INK, { clip: SLAB });
    // the tally cut deep under the line
    for (let i = 0; i < count; i++) { const px = -40 + (i - (count - 1) / 2) * 46, q = [[px + 8, 88], [px - 8, 196]]; P.line(shift(q, 5, -3), [6, 12, 3], tone.hi, { clip: SLAB }); P.line(q, [8, 17, 4], INK, { clip: SLAB }); }
    if (lit) { const l = [[-260, 92], [300, -190]]; P.line(l, [52, 52], "#032a20", { clip: SLAB }); P.line(l, [34, 34], "#4fe8a8", { clip: SLAB }); P.line(l, [12, 12], [1.7, 2.7, 2.3], { clip: SLAB }); }
  });
}
// by touch: where the tips land, the angle the hand comes in at, the slab there
const TOUCH = [254 / 24, 260 / 24, 266 / 24];
const SHOT = [
  { tip: [446, 352], rot: 0.06, k: 0.92, at: [268, 346], slab: [1.1, -0.05], cam: { x: 640, y: 368, zoom: 1.02, roll: -0.04 } },
  { tip: [460, 420], rot: -0.24, k: 0.94, at: [280, 434], slab: [1.14, 0.2], cam: { x: 648, y: 370, zoom: 1.05, roll: 0.05 } },
  { tip: [430, 316], rot: 0.26, k: 0.96, at: [246, 292], slab: [1.2, -0.24], cam: { x: 626, y: 362, zoom: 1.05, roll: -0.06 } },
];
// the line going away overhead, and each stone's place in it: x, y, size
const PLACES = [[966, 92, 0.2], [820, 122, 0.25], [650, 158, 0.31]];
const SEAM = [[1340, 40], [966, 92], [820, 122], [650, 158], [430, 214], [-80, 390]];
// pull back, bend back: by frames from the contact
const KEYS = { "-4": [250, 0.45], "-3": [190, 0.3], "-2": [84, 0.05], "-1": [0, 0], 0: [-84, -0.1], 1: [-90, -0.14], 2: [56, 1], 3: [74, 1.15], 4: [40, 0.55], 5: [30, 0.4] };
export function touches(F, t) {
  const i = t < TOUCH[1] - 2 / 24 ? 0 : t < TOUCH[2] - 2 / 24 ? 1 : 2, h = SHOT[i], frame = Math.floor((t - TOUCH[i]) * 24 + 1e-3);
  const f = clamp(frame, -4, 5), [pull, bend] = KEYS[f], lit = frame >= 0, age = Math.max(0, t - TOUCH[i]);
  // the stone wakes where it is touched, then goes to its place: u the way there
  const u = [0, 0, 0.62, 1][clamp(frame, 0, 3)], to = PLACES[i];
  const cam = { ...h.cam, zoom: h.cam.zoom * (1 + 0.06 * clamp(age * 3)) };
  F.begin([0.014, 0.012, 0.05, 1]);
  floorAir(F, t, { horizon: 500 - 60 * i, high: 520, x: 0, z: 2, cam: { ...cam, zoom: 1 + (cam.zoom - 1) * 0.4 } });
  cels(F, (P) => {
    P.fill(FULL, { col: "#0c0a30", a1: 0.45, wob: 0 });
    // the other stones, far and out of focus
    for (let j = 0; j < 9; j++) { const x = 80 + 1150 * hash(j + i * 11 + 2), y = 40 + 500 * hash(j + i * 7 + 5) + 8 * Math.sin(t * 3 + j), r = 18 + 40 * hash(j + 1); P.fill(SLAB.map(([u, v]) => [x + (u * r) / 190, y + (v * r) / 190, 1]), { col: j % 2 ? "#1c1850" : "#272068", soft: 4, rim: "#6f62c8", rimW: 6, rimDir: [-0.5, -0.8] }); }
    const set = i > 0 || u === 1;
    P.line(SEAM, [6, 14, 17, 22, 30, 44], set ? "#35d69a" : "#2a2460", { a1: set ? 1 : 0.7 });
    if (set) P.line(SEAM, [2, 4, 5, 7, 10, 14], [1.7, 2.7, 2.3]);
    for (let j = 0; j < i; j++) slab(P, PLACES[j][0], PLACES[j][1], j + 1, { lit: true, k: PLACES[j][2], rot: 0.08 * j });
  }, cam);
  cels(F, (P) => {
    const x = mix(h.at[0] - (frame === 0 ? 20 : frame === 1 ? 10 : 0), to[0], u), y = mix(h.at[1], to[1], u);
    // the way it went, drawn behind it
    if (u > 0) for (const [d, w, col] of [[-46, 30, "#35d69a"], [0, 74, [1.5, 2.5, 2.1]], [52, 24, "#c4ffe2"]]) P.line([[h.at[0], h.at[1] + d * 1.6], [x, y + d * to[2]]], [0, w * (u < 1 ? 1 : 0.4)], col, { a1: u < 1 ? 0.9 : 0.55, wob: 0 });
    slab(P, x, y, i + 1, { lit, k: mix(h.slab[0], to[2], u), rot: mix(h.slab[1], 0.08 * i, u) });
    if (u === 1) spark(P, x, y, 96, i + 3, [2.2, 3, 2.6]);
  }, cam);
  cels(F, (P) => {
    const c = Math.cos(h.rot), s = Math.sin(h.rot), place = (x, y) => [h.tip[0] + pull * c + (x * c - y * s) * h.k, h.tip[1] + pull * s + (x * s + y * c) * h.k, h.k];
    if (f < -1) for (let j = 0; j < 9; j++) P.with(place, () => P.line([[300 + 90 * j, -70 + 34 * j], [760 + 60 * j, -66 + 34 * j]], [8, 0], j % 3 ? "#eafff6" : "#4fe8a8", { a1: 0.6, wob: 0 }));
    // the stone's light thrown back on him
    P.with(place, () => twoFingers(P, { bend, rim: lit ? "#7dffc8" : "#6f62c8" }));
    // the tip on the stone: the pad pressed to it, a hard shadow round where they meet
    if (frame === 0 || frame === 1) P.with(place, () => P.line([[-4, -40], [-14, -6], [2, 26]], [0, 10, 0], "#04020c"));
    if (lit && frame < 2) {
      // out of the point they met at
      const tip = [h.tip[0] - 84 * c, h.tip[1] - 84 * s], grow = frame > 0 ? 1 : 0.55;
      for (const [a, len, w] of [[3.14, 330, 1.4], [2.45, 250, 1], [-2.6, 270, 1.1], [-1.9, 180, 0.7], [1.8, 150, 0.6]]) {
        const q = zig(tip, [tip[0] + Math.cos(a) * len * grow, tip[1] + Math.sin(a) * len * grow], 7, 26 * w, i * 9 + len);
        P.line(q, [30 * w, 16 * w, 0], "#021a12"); P.line(q, [12 * w, 6 * w, 0], [1.4, 2.6, 2]); P.line(q.map(([x, y, c]) => [x + 7, y + 10, c]), [4, 3, 0], JADE.hi);
      }
      const R = frame === 0 ? 120 : 92;
      for (const [k, col] of [[1.18, "#021a12"], [1, "#35d69a"], [0.52, [2.4, 3, 2.6]]]) P.fill(Array.from({ length: 20 }, (_, j) => { const a = (j / 20) * 6.283 + i, r = R * k * (j % 2 ? 0.36 : 0.4 + 0.9 * hash(j + i * 7)); return [tip[0] + Math.cos(a) * r, tip[1] + Math.sin(a) * r, 1]; }), { col, wob: 0 });
    }
    if (lit) for (let j = 0; j < 14; j++) { const a = hash(i * 30 + j) * 6.283, d = 90 + 420 * age * (0.5 + hash(j)); facet(P, oval(h.tip[0] + Math.cos(a) * d, h.tip[1] + Math.sin(a) * d + 300 * age * age, 5 + 14 * hash(j + i), 4 + 9 * hash(j + 2), 5, j + age * 9), { seed: j, ink: 3, tones: JADE }); }
  }, cam);
  cels(F, (P) => { motes(P, t, 56, "#9dffd4", 40 + i); nearRocks(P, [[120, 760, 150, 21 + i], [1200, 20, 90, 25 + i]], "#35b98c"); }, cam);
  return { ...GRADE, bloom: 0.5, flash: frame === 0 ? 0.1 : 0, flashC: [0.65, 1, 0.82], fringe: frame === 0 ? 0.009 : 0.003 };
}
