// Gyre, warden of the closed loop. The staff writes one turn round the sky and the end hangs above its start, on the other sheet of
// the world; a second turn closes it, below. A pillar of gold lightning cracks the lens, the crack closes into a loop, the frame falls.
import * as C from "../cast/gyre.js";
import { INK, fist, ribbon, staff } from "../cast/gyre-gear.js";
import { camera } from "../film.js";
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 19;
export const fps = 24;
const PUP = [638, 568]; // the pup's middle in the plates
const FEET = [638, 620];
const GOLD = [2.3, 1.5, 0.4], HOT = [2.6, 2.45, 2.0];

// ---- my own full-frame layers --------------------------------------------------------------------------------------------------------
// thunderheads; uB.xy the break in the cloud, uB.z the sheet of the world (0 violet, 1 persimmon), uB.w lightning inside the cloud
const SKY = `
float heap(vec2 p, float s) { vec2 q = p * vec2(.0021, .0033) + s; vec2 w = vec2(fbm(q * 2.3), fbm(q * 2.3 + 7.)); return fbm9(q + .9 * w) + .1 * (fbm(q * 9.) - .5); }
void main() {
  vec2 s0 = sheet(), p = s0 + vec2(uT * 11., 0.); vec2 c = (s0 - uB.xy) * vec2(1., 1.3);
  float d = length(c) / 640., sh = uB.z;
  vec3 near = mix(vec3(.56, .31, .7), vec3(1.25, .6, .2), sh), far = mix(vec3(.11, .055, .3), vec3(.42, .07, .17), sh);
  vec3 col = mix(near, far, smoothstep(.02, 1.05, d));
  vec2 away = normalize(s0 - uB.xy + .01) * 26.;
  for (int i = 0; i < 3; i++) {
    float f = float(i), edge = .60 - .045 * f + .15 * smoothstep(.75, .1, d), sd = 3.1 + 5.7 * f;
    vec2 q = p * (1. - .18 * f) + vec2(uT * 8. * f, 0.);
    float n = heap(q, sd), m = heap(q - away, sd), a = smoothstep(edge, edge + .01, n);
    vec3 body = mix(mix(vec3(.21, .11, .43), vec3(.62, .15, .2), sh), mix(vec3(.045, .022, .14), vec3(.2, .03, .12), sh), smoothstep(edge + .02, edge + .11, n) * .7 + .22 * f);
    vec3 lit = mix(mix(vec3(.92, .55, .45), vec3(1.5, .95, .35), sh), mix(vec3(.42, .2, .56), vec3(.85, .25, .2), sh), smoothstep(.1, 1., d));
    body = mix(body, lit, smoothstep(.016, .026, n - m));
    body += mix(vec3(1.1, .7, .2), vec3(1.2, .9, .5), sh) * uB.w * smoothstep(.1, 0., abs(n - edge - .05)) * step(.55, noise(q * .006 + floor(uT * 9.) * 3.7));
    col = mix(col, body, a);
  }
  col *= .93 + .14 * fbm(p * vec2(.018, .07));
  o = vec4(col * uK, 1);
}`;
// the sea of cloud under the towers, from the horizon uB.x down, seen in perspective
const DECK = `
void main() {
  vec2 p = sheet(); float y = p.y - uB.x + 26. * (fbm(vec2(p.x * .012 + uT * .1, 3.)) - .5); if (y < 0.) discard;
  float z = 130. / (y + 24.), sh = uB.z; vec2 w = vec2((p.x - 640.) * z * .006 + uT * .09, z * 1.7);
  float n = fbm9(w + .8 * fbm(w * 2.)), m = fbm9(w + .8 * fbm(w * 2.) + vec2(0, .14));
  vec3 base = mix(mix(vec3(.34, .19, .55), vec3(.8, .26, .2), sh), mix(vec3(.05, .025, .17), vec3(.22, .03, .13), sh), smoothstep(0., 240., y));
  vec3 lit = mix(vec3(.95, .56, .5), vec3(1.55, 1., .38), sh);
  vec3 col = mix(base * .7, base * 1.25, smoothstep(.45, .53, n));
  col = mix(col, lit, smoothstep(.035, .05, n - m) * smoothstep(330., 20., y));
  float a = smoothstep(0., 9., y) * uK;
  o = vec4(col * a, a);
}`;
// the pillar: centre uB.x, half width uB.y, foot uB.z
const PILLAR = `
void main() {
  vec2 p = sheet(); float t = floor(uT * 24.) / 24.;
  float wav = 34. * (fbm(vec2(p.y * .011 - t * 21., 1.)) - .5) + 14. * (noise(vec2(p.y * .07 - t * 60., 5.)) - .5);
  float x = abs(p.x - uB.x + wav), w = uB.y * (1. + .35 * smoothstep(uB.z - 130., uB.z, p.y)) * (.9 + .25 * fbm(vec2(p.y * .02 - t * 30., 9.)));
  float below = smoothstep(uB.z + 30., uB.z - 6., p.y);
  float core = smoothstep(w * .5, w * .34, x), body = smoothstep(w, w * .84, x), halo = exp(-x / (w * 1.5));
  float st = noise(vec2((p.x - uB.x) * .09, p.y * .008 - t * 17.));
  vec3 c = vec3(1.7, .55, .07) * halo * .55 + body * mix(vec3(1.5, .62, .08), vec3(2.3, 1.55, .35), smoothstep(.35, .7, st)) + core * vec3(1.3, 1.4, 1.5);
  float fil = 0.; for (int i = 0; i < 4; i++) { float f = float(i); float q = p.x - uB.x - (w * 1.7) * (fbm(vec2(p.y * .009 - t * (9. + f * 4.), f * 11.)) - .5) * 4.; fil += 2.2 / (abs(q) + .8); }
  c += vec3(1.8, 1.1, .35) * fil * smoothstep(w * 5., w, x);
  o = vec4(c * below * uK * .85, 0);
}`;
// the picture as a pane: uB.xy the strike, uB.z how far the cracks have run (0..1 rays, 1..2 the loop), uB.w how far the pieces have fallen
const GLASS = `
uniform sampler2D uTex;
vec3 view(vec2 s) { return textureLod(uTex, vec2(s.x / 1280., 1. - s.y / 720.), 0.).rgb; }
void main() {
  vec2 p = sheet(), c = uB.xy;
  int hit = -1; vec2 q = vec2(0); float u = 0., r = 0., sa = 0.;
  // which piece covers this pixel: undo each one's fall and ask whether the point lands in its own cell
  for (int i = 0; i < 33; i++) {
    int ring = i < 6 ? 0 : i < 17 ? 1 : 2;
    int j = i - (ring == 0 ? 0 : ring == 1 ? 6 : 17);
    float seed = float(i), step_ = 6.28318 / (ring == 0 ? 6. : ring == 1 ? 11. : 16.);
    float rm = ring == 0 ? 60. : ring == 1 ? 190. : 430., am = (float(j) + .5) * step_ - 3.14159;
    vec2 mid = c + rm * vec2(cos(am), sin(am));
    float ui = max(0., uB.w * 2.1 - float(ring) * .22 - .45 * hash(vec2(seed, 3.)));
    vec2 v = (mid - c) * (.35 + .5 * hash(vec2(seed, 8.))) * ui + vec2(0., 760. * ui * ui - 60. * ui);
    float an = (hash(vec2(seed, 5.)) - .5) * 3.2 * ui, sc = 1. / max(.25, 1. - .28 * ui);
    vec2 d = p - mid - v; d = mat2(cos(an), -sin(an), sin(an), cos(an)) * d * sc;
    vec2 qi = mid + d - c;
    float ri = length(qi);
    if (ri < (ring == 0 ? 0. : ring == 1 ? 90. : 250.) || ri > (ring == 0 ? 120. : ring == 1 ? 295. : 3000.)) continue;
    float ang = atan(qi.y, qi.x);
    float rj = ri * (1. + (ri < 190. ? .2 : .035) * (noise(vec2(ang * 3.4, 2.)) - .5));
    if ((rj < 105. ? 0 : rj < 270. ? 1 : 2) != ring) continue;
    float aj = ang + 3.14159 + .2 * (noise(vec2(ri * .012, 4.)) - .5);
    float si = mod(aj + float(ring) * .41, 6.28318) / step_;
    if (int(si) != j) continue;
    hit = i; q = qi; u = ui; r = rj; sa = si; break;
  }
  if (hit < 0) { o = vec4(0); return; }
  int ring = hit < 6 ? 0 : hit < 17 ? 1 : 2;
  float seed = float(hit), step_ = 6.28318 / (ring == 0 ? 6. : ring == 1 ? 11. : 16.);
  vec2 src = c + q;
  float da = min(fract(sa), 1. - fract(sa)) * step_ * length(q);
  float dr = ring == 0 ? 105. - r : ring == 1 ? min(r - 105., 270. - r) : r - 270.;
  // rays run out from the strike; the loop is written from the bottom, one way round, and meets itself there
  float ray = step(length(q), min(uB.z, 1.) * 900.);
  float turn = mod(atan(q.y, q.x) - 1.5708, 6.28318) / 6.28318, loop = step(turn, uB.z - 1.);
  float isLoop = step(abs(r - 270.), 14.);
  float broke = step(.001, u);
  float ea = smoothstep(2.2, .8, da) * max(ray, broke);
  float er = smoothstep(2.2, .8, dr) * max(isLoop > 0. ? loop : ray, broke);
  vec2 refr = (vec2(hash(vec2(seed, 1.)), hash(vec2(seed, 2.))) - .5) * 30. * ray * (1. - broke);
  vec3 col = view(src + refr);
  col *= 1. + .3 * (hash(vec2(seed, 6.)) - .5) * ray;
  col += smoothstep(.93, 1., sin((src.x + src.y * .6) * .011 + seed * 1.7 + u * 9.)) * .22 * ray;
  col *= 1. - .45 * smoothstep(11., 2., min(da, dr)) * max(ray, broke);
  col = mix(col, vec3(1.5, 1.35, 1.9), max(ea, er));
  float gold = isLoop * loop * (1. - broke);
  col = mix(col, vec3(.08, .03, .14), gold * smoothstep(17., 13., abs(r - 270.)));
  col = mix(col, vec3(2.4, 1.55, .35), gold * smoothstep(9., 7., abs(r - 270.)));
  col = mix(col, vec3(2.6, 2.4, 1.9), gold * smoothstep(3.5, 1.5, abs(r - 270.)));
  col += vec3(2., 1.2, .25) * gold * exp(-abs(r - 270.) / 18.) * .4;
  col += broke * vec3(.5, .35, .9) * smoothstep(16., 2., min(da, dr));
  o = vec4(col, 1);
}`;

export async function load(F) {
  await F.loadPlates("p-monodromy");
  F.shader("GSKY", SKY); F.shader("DECK", DECK); F.shader("PILLAR", PILLAR); F.shader("GLASS", GLASS);
  F.pane = F.g.target(F.paint.w, F.paint.h); // the picture the lens shot breaks
}

// ---- the city of the sky: towers on floating rock -------------------------------------------------------------------------------------
const PALE = [
  { // violet sheet: far, mid, near
    far: { wall: "#3d2670", side: "#2b1a57", roof: "#54308a", rock: "#2e1c5c", rim: "#b070c0", ink: "#22123f", win: [1.3, 0.8, 0.45] },
    mid: { wall: "#33206a", side: "#1b1047", roof: "#8a2f66", rock: "#1a0f40", rim: "#ffa860", ink: "#0c0722", win: [1.7, 1.05, 0.3] },
    near: { wall: "#21144a", side: "#100a2e", roof: "#5e1f55", rock: "#0d0826", rim: "#ff9a48", ink: "#05030f", win: [2, 1.2, 0.3] },
  },
  { // persimmon sheet
    far: { wall: "#a8404a", side: "#80283f", roof: "#c95a3c", rock: "#8c2c42", rim: "#ffd27a", ink: "#4a0f2a", win: [0.5, 0.2, 0.6] },
    mid: { wall: "#7a2142", side: "#4d0f34", roof: "#3d2278", rock: "#420c30", rim: "#ffd060", ink: "#22051a", win: [1.8, 1.4, 0.6] },
    near: { wall: "#3d0c30", side: "#240620", roof: "#241452", rock: "#1c041a", rim: "#ffb840", ink: "#0e0210", win: [2, 1.6, 0.6] },
  },
];
const BELOW = { wall: "#54308f", side: "#2e1a62", roof: "#b03c5c", rock: "#1a0f40", rim: "#ffc060", ink: "#0c0722", win: [2, 1.3, 0.35] };
const poly = (pts) => pts.map(([x, y]) => [x, y, 1]);
function tower(P, x, base, w, h, c, o = {}) {
  const { seed = 1, detail = 1, t = 0, rock = true } = o, top = base - h, tw = w * 0.74, ink = { ink: c.ink, inkW: 1.4 + w * 0.018 };
  const xAt = (y, s) => x + s * mix(w, tw, (base - y) / h) / 2;
  if (rock) {
    const q = [[x - w * 1.15, base - 4], [x + w * 1.15, base - 4], [x + w * 0.9, base + w * 0.35]];
    for (let i = 0; i < 7; i++) { const u = 1 - (i + 0.5) / 7, px = x + (u * 2 - 1) * w * 0.85, d = (1 - Math.abs(u * 2 - 1) ** 1.4) * w * 1.5 + w * 0.3; q.push([px + w * 0.09, base + d * (0.55 + 0.5 * hash(seed + i))], [px - w * 0.1, base + d * (0.3 + 0.3 * hash(seed + i + 9))]); }
    q.push([x - w * 0.95, base + w * 0.35]);
    P.fill(poly(q), { col: c.rock, ...ink, rim: c.rim, rimW: w * 0.05, rimDir: [-0.9, -0.3] });
    if (detail > 0.5) {
      for (let i = 0; i < 5; i++) P.line([[x + (hash(seed + i + 3) * 2 - 1) * w * 0.8, base + 4], [x + (hash(seed + i + 5) - 0.5) * w * 1.2, base + w * (0.4 + 0.5 * hash(seed + i))]], [w * 0.07, 0], c.side);
      for (const s of [-1, 1]) P.line([[x + s * w * 0.9, base + 6], [x + s * w * 1.02 + 3 * Math.sin(t * 1.7 + seed), base + w * 0.8], [x + s * w * 0.82 + 7 * Math.sin(t * 1.7 + seed), base + w * 1.6]], [2.4, 2], c.ink);
    }
  }
  P.fill(poly([[x - w / 2, base], [x - tw / 2, top], [x + tw / 2, top], [x + w / 2, base]]), { col: c.wall, ...ink });
  P.fill(poly([[x + w * 0.1, base], [x + tw * 0.1, top], [x + tw / 2, top], [x + w / 2, base]]), { col: c.side });
  P.line([[xAt(base, -1) + 2, base], [xAt(top, -1) + 2, top]], [w * 0.05, w * 0.05], c.rim, { a1: 0.85 });
  const floors = Math.max(2, Math.min(9, Math.round(h / (w * 0.75))));
  for (let k = 0; k < floors; k++) {
    const y = base - (h * (k + 1)) / floors;
    P.fill(poly([[xAt(y, -1) - w * 0.06, y], [xAt(y, 1) + w * 0.06, y], [xAt(y, 1) + w * 0.04, y + w * 0.09], [xAt(y, -1) - w * 0.04, y + w * 0.09]]), { col: c.roof, ink: c.ink, inkW: 1, rim: c.rim, rimW: w * 0.03, rimDir: [0, -1] });
    if (detail < 0.3) continue;
    for (const [i, u] of [-0.52, -0.16, 0.44].entries()) {
      const lit = hash(seed * 7 + k * 3 + i) > 0.55, wx = x + u * tw * 0.56, wy = y + (h / floors) * 0.62, ww = w * 0.065, wh = Math.min(h / floors, w) * 0.24;
      P.fill([[wx - ww, wy + wh, 1], [wx - ww, wy - wh * 0.4], [wx, wy - wh], [wx + ww, wy - wh * 0.4], [wx + ww, wy + wh, 1]], { col: lit ? c.win : c.ink, ink: c.ink, inkW: detail > 0.6 ? 1.2 : 0, wob: 0.2 });
    }
  }
  // the roof: an onion dome or a needle spire, a finial and a pennant
  const dome = hash(seed + 41) > 0.45, rw = tw * 0.66, rh = dome ? tw * 0.95 : tw * 1.7;
  const roof = dome
    ? [[x - rw * 0.8, top, 1], [x - rw, top - rh * 0.34], [x - rw * 0.55, top - rh * 0.66], [x, top - rh, 1], [x + rw * 0.55, top - rh * 0.66], [x + rw, top - rh * 0.34], [x + rw * 0.8, top, 1]]
    : [[x - rw, top, 1], [x - rw * 0.34, top - rh * 0.3], [x, top - rh, 1], [x + rw * 0.34, top - rh * 0.3], [x + rw, top, 1]];
  P.fill(roof, { col: c.roof, ...ink, shade: c.side, shadeW: w * 0.2, rim: c.rim, rimW: w * 0.07, rimDir: [-0.8, -0.6] });
  P.line([[x, top - rh], [x, top - rh - tw * 0.55]], [2 + w * 0.02, 1.5], c.ink);
  if (detail > 0.3) {
    const fy = top - rh - tw * 0.5, f = Math.sin(t * 6 + seed);
    P.fill(poly([[x, fy], [x + tw * 0.34, fy + tw * 0.06 + f * 3], [x + tw * 0.74, fy - f * 4], [x + tw * 0.36, fy + tw * 0.2 + f * 2], [x, fy + tw * 0.2]]), { col: "#ff7a34", ink: c.ink, inkW: 1 });
  }
}
// three depths of city round a horizon; the bridges tie the middle ones
function city(P, t, sheet = 0, hz = 520) {
  const c = PALE[sheet];
  for (let i = 0; i < 17; i++) tower(P, -60 + i * 88 + 36 * hash(i + 2), hz + 22 + 18 * hash(i + 5), 20 + 16 * hash(i), 40 + 120 * hash(i + 8) ** 2, c.far, { seed: i + 3, detail: 0, t });
  const mid = [[60, 610, 66, 250], [250, 575, 46, 150], [398, 640, 38, 110], [905, 600, 52, 200], [1075, 560, 40, 130], [1215, 635, 74, 300]];
  for (let i = 0; i < mid.length - 1; i++) {
    if (i === 2) continue;
    const [a, b] = [mid[i], mid[i + 1]], y0 = a[1] - a[3] * 0.45, y1 = b[1] - b[3] * 0.45, arc = [[a[0], y0], [mix(a[0], b[0], 0.5), Math.min(y0, y1) - 26], [b[0], y1]];
    P.line(arc, [9, 9, 9], c.mid.ink); P.line(arc, [4, 4, 4], c.mid.wall);
    for (let k = 1; k < 8; k++) { const u = k / 8, px = mix(a[0], b[0], u), py = mix(y0, y1, u) - 26 * Math.sin(u * 3.14); P.line([[px, py], [px, py + 15]], [1.6, 1.6], c.mid.ink); }
  }
  mid.forEach(([x, y, w, h], i) => tower(P, x, y, w, h, c.mid, { seed: i * 13 + 5, t }));
}
function frontTowers(P, t, sheet = 0) {
  tower(P, -6, 760, 150, 470, PALE[sheet].near, { seed: 71, t });
  tower(P, 1290, 800, 170, 400, PALE[sheet].near, { seed: 29, t });
}

const sky = (F, t, { sheet = 0, at = [640, 260], glow = 0, k = 1, cam = {} } = {}) => F.sky("GSKY", { t, k, b: [at[0], at[1], sheet, glow], ...cam });
const deck = (F, t, hz = 500, sheet = 0, cam = {}) => F.sky("DECK", { t, b: [hz, 0, sheet, 0], blend: "over", ...cam });
const strikes = (P, t, list, k = 1) => list.forEach(([a, b, w], i) => C.bolt(P, a, b, { t, seed: 9 + i * 53, w, branches: 3, k }));

// ---- the proof, as a thing: one cord of gold round the sky, two turns long. Its height is half a turn's, so one turn ends above the start ----
function loopAt(L, a) {
  const th = a + Math.PI / 2;
  return [L.x + L.rx * Math.cos(th), L.y + L.ry * Math.sin(th) - (L.h * (1 - Math.cos(a / 2))) / 2, Math.sin(th)];
}
// p: how much of the two turns is written (0..1). front: the near half or the far half
function cord(P, L, p, front, t, o = {}) {
  const { w = 14, glow = 1 } = o, N = 220, last = Math.floor(N * clamp(p));
  let run = [];
  const flush = (second) => {
    if (run.length < 2) { run = []; return; }
    const ws = run.map((q) => w * (1 + 0.45 * q[2])), line = run.map(([x, y]) => [x, y, 1]), s = { step: 400, wob: 0 };
    P.line(line, ws.map((v) => v * 3.4), second ? [1.5, 0.35, 0.1] : [1.5, 0.8, 0.1], { ...s, add: 1, soft: w * 2.2, a1: 0.2 * glow });
    P.line(line, ws.map((v) => v + 7), INK, s);
    P.line(line, ws, second ? "#ff7a2c" : "#ffc23c", s);
    P.line(line.map(([x, y]) => [x, y - w * 0.16, 1]), ws.map((v) => v * 0.36), HOT, s);
    run = [];
  };
  let second = false;
  for (let i = 0; i <= last; i++) {
    const a = (i / N) * Math.PI * 4, q = loopAt(L, a), mine = (q[2] >= 0) === front, sec = a > Math.PI * 2;
    if (mine && !run.length) second = sec;
    if (mine) run.push(q);
    if (!mine || run.length > 14 || (run.length && sec !== second)) { const keep = mine ? [q] : []; flush(second); run = keep; second = sec; }
    // the beads that make it an object you could take hold of
    if (mine && i % 11 === 5) { flush(second); run = [q]; second = sec; const r = w * (0.72 + 0.3 * q[2]); P.fill([[q[0], q[1] - r, 1], [q[0] + r * 0.66, q[1], 1], [q[0], q[1] + r, 1], [q[0] - r * 0.66, q[1], 1]], { col: "#fff0b8", col2: "#c8521e", grad: [q[0], q[1] - r, q[0], q[1] + r], hard: 0.9, ink: INK, inkW: 2.4, wob: 0 }); }
  }
  flush(second);
}
// a loose end of the cord: a knot of light throwing sparks
function knot(P, q, r, t, seed, k = 1) {
  P.fill(Array.from({ length: 12 }, (_, i) => [q[0] + r * 3 * Math.cos(i / 1.91), q[1] + r * 3 * Math.sin(i / 1.91)]), { col: GOLD, add: 1, soft: r * 2.4, a1: 0.4 * k, wob: 0 });
  P.fill(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283 + t * 1.3, R = i % 2 ? r * 0.5 : r * (1.25 + 0.4 * hash(i + Math.floor(t * 12))); return [q[0] + R * Math.cos(a), q[1] + R * Math.sin(a), 1]; }), { col: HOT, ink: INK, inkW: 2, wob: 0 });
  for (let i = 0; i < 4; i++) { const a = hash(seed + i + Math.floor(t * 12) * 3) * 6.283, L = r * (2.2 + 2 * hash(seed + i * 5 + Math.floor(t * 12))); C.bolt(P, [q[0], q[1]], [q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L], { t, seed: seed + i * 31, w: r * 0.16, branches: 1, jag: 0.3 }); }
}

// ---- figures ---------------------------------------------------------------------------------------------------------------------------
const at = (x, y, k) => (px, py) => [x + (px - 640) * k, y + (py - 1330) * k, k];
const silhouette = (P, x, y, h, col, o = {}) => P.with(at(x, y, h / 1420), () => { for (const q of C.SILHOUETTE) P.fill(q, { col, wob: 5, ...o }); });
const oval = (cx, cy, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * 6.283), cy + ry * Math.sin((i / n) * 6.283)]);
// the playable pup, as the island draws it: feet at (x, y), k 1 is its size in the plate
function pup(P, x, y, k, o = {}) {
  const q = (pts) => pts.map(([u, v, c]) => [x + u * k, y + v * k, ...(c ? [1] : [])]), ink = { ink: "#241c4a", inkW: 2.6 * k };
  const blob = (u, v, rx, ry) => q(oval(u, v, rx, ry));
  P.fill(q([[-30, -30], [-72, -20], [-78, -8], [-52, -8], [-26, -14]]), { col: "#6f86b8", ...ink });
  P.fill(q([[26, -22], [52, -6], [66, 18], [50, 20], [30, 4], [14, -10]]), { col: "#6f86b8", ...ink });
  P.fill(blob(12, -34, 48, 34), { col: "#e6e6f4", ...ink, shade: "#9aa0d0", shadeW: 16 * k });
  P.fill(blob(0, -62, 47, 45), { col: "#f8f4ee", col2: "#dfe4f8", grad: [x, y - 30 * k, x, y - 108 * k], ...ink, shade: "#aab0dc", shadeW: 13 * k, rim: o.rim, rimW: 7 * k });
  for (const s of [-1, 1]) {
    P.fill(blob(s * 24, -62, 9.5, 10.5), { col: "#15101f" }); P.fill(blob(s * 24 - 3, -66, 3, 3), { col: "#ffffff" });
    P.fill(blob(s * 31, -46, 8, 6), { col: "#f4a0b0", a1: 0.85 });
  }
  P.fill(blob(0, -44, 18, 13), { col: "#ecd6b4" });
  P.fill(blob(0, -52, 6, 4.4), { col: "#15101f" });
  P.line(q([[-11, -42], [-5, -37], [0, -44], [5, -37], [11, -42]]), Array(2).fill(2.4 * k), "#241c4a");
}
const flash = (P, x, y, r, a) => P.fill(oval(x, y, r, r, 24), { col: HOT, add: 1, soft: r * 0.9, a1: a, wob: 0 });
const full = (P) => P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#000000" });
const boil = (P, t) => { P.boil = Math.floor(t * 8) % 3; };

// ---- shots ------------------------------------------------------------------------------------------------------------------------------
// the pup on its dock; the violet weather comes in from the edges and a spark finds it
function sDock(F, t) {
  const k = smooth(0.35, 1.3, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 22, k), zoom: 1 + 0.9 * inCubic(k * 0.9) };
  F.sky("PLATE", { t, tex: F.plate(t), a: "#4a2496", aa: 1.1 * smooth(0.4, 1.3, t), b: [PUP[0], PUP[1], 0, 0], ...cam });
  F.cels((P) => {
    if (t > 0.8) strikes(P, t, [[[PUP[0] - 150, -40], [PUP[0] - 120, 610], 4], [[PUP[0] + 190, -40], [PUP[0] + 130, 600], 4]], smooth(0.8, 1, t));
    if (t > 1.08) C.bolt(P, [PUP[0] + 30, -40], [PUP[0], PUP[1] - 46], { t, seed: 5, w: 9, branches: 3 });
  }, cam);
  return { bloom: 0.55 * k, vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: 1.05 - 0.33 * k };
}

// struck: the pup is light, the light is bigger than the pup, the mane tears out of it, the colour arrives
function sChange(F, t) {
  const a = t - 1.3, d = twos(t), cam = { x: 640, y: 372 - 14 * a, zoom: 1 + 0.09 * a, roll: -0.05 + 0.03 * a };
  const grow = outBack(ramp(1.82, 2.2, d)), colour = smooth(2.34, 2.62, t);
  sky(F, t, { at: [640, 330], glow: 1, cam: { ...cam, zoom: 1.2 } });
  const L = { x: 640, y: 470, rx: 330, ry: 84, h: 330 }, p = ramp(1.5, 2.5, t);
  F.cels((P) => {
    boil(P, t);
    strikes(P, t, [[[230, -40], [330, 640], 5], [[1080, -40], [940, 650], 6]], 1 - colour * 0.4);
    if (a < 0.42) C.bolt(P, [700, -60], [640, 470], { t, seed: 31, w: 26 * (1 - a * 1.6), branches: 5 });
    cord(P, L, p, false, t, { w: 10 });
    if (t < 1.82) { pup(P, 640, 596 - 60 * smooth(1.4, 1.8, d), 2 * (1 + 0.08 * Math.sin(t * 40)), { rim: "#ffc457" }); flash(P, 640, 420, 120 + 340 * ramp(1.62, 1.82, t), 0.25 + 0.75 * ramp(1.62, 1.82, t)); }
    else if (t < 2.62) {
      if (colour > 0) { P.with(at(640, 708, 640 / 1420), () => C.figure(P, { t: d, expr: "calm", open: 0.02, wind: 2.4, halo: false })); }
      const h = mix(250, 640, grow), k = 1 - colour;
      const y = mix(640, 708, grow);
      silhouette(P, 640, y, h, [1.2, 0.6, 0.1], { add: 0.8, soft: 34, a1: 0.55 * k });
      silhouette(P, 640, y, h, "#ffc23c", { a1: k, ink: "#3a0f3c", inkW: 9, rim: [1.8, 1.7, 1.4], rimW: 26, rimDir: [-0.6, -0.8] });
      silhouette(P, 640, y - h * 0.05, h * 0.86, "#fff2c4", { a1: k * 0.85 });
      flash(P, 640, 440, 170, (1 - ramp(1.82, 2.0, t)) * 0.75);
    } else P.with(at(640, 708, 640 / 1420), () => C.figure(P, { t: d, expr: "calm", open: outBack(ramp(2.66, 2.82, d)) * 0.7 + 0.02, wind: mix(2.4, 1.2, ramp(2.6, 2.9, t)) }));
    cord(P, L, p, true, t, { w: 10 });
    burst(P, t - 2.34, 640, 420, 34, 700, "#ffb030", 11);
    burst(P, t - 1.35, 640, 480, 26, 520, "#fff0c0", 4);
  }, cam);
  if (t > 2.3) F.sky("SPEED", { t, a: "#ffd070", aa: 0.7 * (1 - ramp(2.4, 2.75, t)), b: [640, 360, 0.3, 0], blend: "over" });
  F.sky("EMBERS", { t, a: "#ffb030", k: 0.7, blend: "add" });
  return { bloom: 1.15, neg: t >= 1.34 && t < 1.43 ? 1 : 0, flash: t >= 1.3 && t < 1.34 ? 0.9 : t >= 2.34 && t < 2.38 ? 0.75 : 0, flashC: [1, 0.95, 0.8], zoomBlur: 0.09 * Math.exp(-Math.max(0, t - 2.34) * 8) * (t >= 2.34), zoomAt: [0.5, 0.45] };
}

// the eyes open
function sEyes(F, t) {
  const d = twos(t), open = outBack(ramp(3.12, 3.34, d)), u = ramp(2.9, 4, t);
  const cam = { x: 640 + 8 * u, y: 224 - 6 * u, zoom: mix(3.5, 4.0, outCubic(u)), roll: -0.1 + 0.03 * u };
  sky(F, t, { at: [640, 220], glow: 0.7, k: 0.75, cam: { x: 640, y: 300, zoom: 1.8, roll: cam.roll } });
  F.cels((P) => { boil(P, t); C.figure(P, { t: d, expr: "power", open: Math.max(0.02, open), grin: smooth(3.5, 3.75, d), glow: 1 + 1.3 * Math.exp(-Math.max(0, t - 3.25) * 4) * (t > 3.2), body: false, halo: false, wind: 1.6 }); }, cam);
  F.cels((P) => { if (t > 3.22) strikes(P, t, [[[-20, 80], [230, 640], 3], [[1300, 40], [1070, 700], 3]], Math.exp(-(t - 3.22) * 2.5)); });
  F.sky("EMBERS", { t, a: "#ffb030", k: 0.6, blend: "add" });
  return { bars: 0.14, bloom: 1.15, fade: 1 - smooth(2.9, 3.06, t), vig: 0.55 };
}

// from below, off to the left: the staff goes up over the towers
function sRaise(F, t) {
  const d = twos(t), u = ramp(4, 5.9, t), arm = outBack(ramp(4.55, 5.0, d));
  const cam = { x: mix(830, 800, u), y: mix(380, 340, u), zoom: mix(0.84, 0.92, u), roll: -0.13 + 0.035 * u };
  sky(F, t, { at: [560, 220], glow: 0.35, cam: { x: 640, y: 360, zoom: 1.05, roll: cam.roll * 0.6 } });
  F.cels((P) => {
    // towers converge overhead, because the lens is below them
    const lean = (cx) => (x, y) => [x + (cx - x) * clamp((720 - y) / 1900), y];
    P.with(lean(640), () => {
      tower(P, 150, 760, 130, 520, PALE[0].mid, { seed: 8, t });
      tower(P, 330, 800, 74, 300, PALE[0].far, { seed: 12, t, detail: 0.4 });
      tower(P, 1010, 810, 90, 420, PALE[0].far, { seed: 15, t, detail: 0.4 });
      tower(P, 1190, 790, 160, 640, PALE[0].mid, { seed: 33, t });
    });
    strikes(P, t, [[[1010, -40], [930, 500], 4], [[240, -40], [330, 420], 3]], 0.9);
  }, { roll: cam.roll, zoom: 1.08 + 0.03 * u });
  F.cels((P) => {
    C.figure(P, { t: d, expr: t < 4.95 ? "calm" : "power", arm, wind: 1.3 + 0.8 * arm, yaw: mix(-0.22, 0.28, smooth(4.3, 4.9, d)), pitch: mix(0.08, -0.08, arm), glow: 0.9 + arm * 0.8, grin: smooth(5.0, 5.2, d) * 0.85, loop: 0.12 });
    if (t > 4.9) C.crackle(P, { t, n: 3 });
  }, cam);
  F.sky("EMBERS", { t, a: "#ff9030", k: 0.7, blend: "add" });
  return { bloom: 0.95, vig: 0.45 };
}

// the wide: the city in the sky, the warden small on its highest tower, and the first turn written round all of it
const SPIRE = [640, 592], SMALL = 232;
const RING = (() => { const tip = C.tip({ arm: 1, at: SPIRE, h: SMALL }); return { x: tip[0] + 8, y: tip[1] - 122, rx: 540, ry: 122, h: 135 }; })();
function wideBack(F, t, cam, sheet, glow = 0.25) {
  sky(F, t, { sheet, at: [640, 250], glow, cam });
  F.cels((P) => city(P, t, sheet, 510), cam);
  deck(F, t, 560, sheet, cam);
}
function sTurn(F, t) {
  const d = twos(t), u = ramp(5.9, 8.0, t), p = 0.5 * smooth(6.15, 7.55, t);
  const cam = { x: 640, y: mix(392, 352, outCubic(u)), zoom: mix(1.2, 1.0, outCubic(u)) };
  wideBack(F, t, cam, 0);
  F.cels((P) => {
    boil(P, t);
    cord(P, RING, p, false, t, { w: 11 });
    tower(P, 640, 700, 92, 100, PALE[0].near, { seed: 3, t, rock: true });
    P.fill(poly([[566, 590], [714, 590], [702, 612], [578, 612]]), { col: "#3a2470", ink: INK, inkW: 2.4, rim: "#ffb050", rimW: 5, rimDir: [0, -1] });
    C.figure(P, { t: d, expr: "power", arm: 1, wind: 2, at: SPIRE, h: SMALL, loop: p });
    cord(P, RING, p, true, t, { w: 11 });
    if (p > 0.001) {
      const head = loopAt(RING, p * Math.PI * 4), tip = C.tip({ arm: 1, at: SPIRE, h: SMALL });
      if (p < 0.495) C.bolt(P, tip, [head[0], head[1]], { t, seed: 61, w: 3.6, branches: 1, jag: 0.08 });
      knot(P, head, 11, t, 3);
      knot(P, loopAt(RING, 0), 9, t, 90);
    }
    frontTowers(P, t, 0);
  }, cam);
  F.sky("EMBERS", { t, a: "#ffb040", k: 0.5, blend: "add" });
  return { bloom: 0.95 };
}

// it comes home to a different world: the other sheet, persimmon, the city hanging overhead, and the end above the start
function sOther(F, t) {
  const a = t - 8.0, d = twos(t), cam = { x: 640 + 12 * a, y: 360, zoom: 1.04 + 0.05 * a, roll: 0.085 - 0.02 * a };
  const flip = (x, y) => [x, 720 - y];
  sky(F, t, { sheet: 1, at: [420, 430], glow: 0.3, cam });
  F.cels((P) => P.with(flip, () => city(P, t, 1, 500)), { ...cam, roll: cam.roll + 0.03 });
  deck(F, t, 610, 1, cam);
  const L = { x: 470, y: 520, rx: 640, ry: 104, h: 310 };
  F.cels((P) => {
    boil(P, t);
    cord(P, L, 0.5, false, t, { w: 13 });
    P.with(flip, () => { tower(P, 1230, 700, 150, 420, PALE[1].near, { seed: 44, t }); });
    C.figure(P, { t: d, expr: "calm", open: 0.95, arm: 0.15, wind: 1.7, yaw: -0.34, pitch: 0.06, at: [965, 752], h: 640, loop: 0.5, grin: smooth(8.7, 8.95, d) * 0.6, look: [-4, 0] });
    cord(P, L, 0.5, true, t, { w: 17 });
    const lo = loopAt(L, 0), hi = loopAt(L, Math.PI * 2), tremble = 5 * Math.sin(t * 31);
    knot(P, lo, 22, t, 7);
    knot(P, [hi[0], hi[1] + tremble], 22, t, 19);
    // they reach for each other and cannot
    for (const [from, to, s] of [[hi, lo, 201], [lo, hi, 301]]) C.bolt(P, [from[0], from[1]], [mix(from[0], to[0], 0.36 + 0.06 * hash(Math.floor(t * 12) + s)), mix(from[1], to[1], 0.36)], { t, seed: s, w: 3.4, branches: 2, jag: 0.22 });
    burst(P, a, lo[0], (lo[1] + hi[1]) / 2, 30, 560, "#fff0c0", 21);
  }, cam);
  F.sky("EMBERS", { t, a: "#ffd060", k: 0.6, blend: "add" });
  return { bloom: 0.8, neg: a >= 0.03 && a < 0.12 ? 1 : 0, flash: a < 0.03 ? 0.85 : 0, flashC: [1, 0.85, 0.55], vig: 0.42, zoomBlur: 0.1 * Math.exp(-a * 9), zoomAt: [0.4, 0.5] };
}

// the hands take a new grip and turn the staff: the second turn
function sHands(F, t) {
  const d = twos(t), u = ramp(9.4, 10.5, t), wrench = outBack(ramp(9.72, 9.98, d));
  const ang = -0.62 - 0.2 * (1 - wrench) + 0.34 * ramp(10.0, 10.5, t), mid = [610, 390], v = [Math.cos(ang), Math.sin(ang)];
  const on = (s) => [mid[0] + v[0] * s, mid[1] + v[1] * s];
  const h1 = on(-105), h2 = on(92);
  const cam = { x: 640 + 30 * u, y: 372 - 10 * u, zoom: mix(1.5, 1.68, outCubic(u)), roll: 0.03 };
  sky(F, t, { at: [720, 300], glow: 0.9, k: 0.9, cam: { x: 640, y: 360, zoom: 1.4, roll: -0.12 * wrench } });
  F.sky("SPEED", { t, a: "#150a34", aa: 0.85, b: [650, 380, 0.34, 0], blend: "over" });
  const L = { x: 640, y: 508, rx: 500, ry: 88, h: 300 }, p = 0.5 + 0.22 * smooth(9.8, 10.5, t);
  F.cels((P) => {
    boil(P, t);
    cord(P, L, p, false, t, { w: 9 });
    staff(P, mid, ang, { t, glow: 0.8 + wrench * 0.6, rim: "#ffc457" });
    // forearms from either side, violet sleeves and silver bracers
    for (const [hand, from, s] of [[h1, [250, 830], 1], [h2, [1180, 720], -1]]) {
      const m = [mix(hand[0], from[0], 0.42), mix(hand[1], from[1], 0.42) + 26];
      const arm = ribbon([hand, m, from], [66, 96, 150]);
      P.fill(arm.poly, { col: "#837e8e", col2: "#565069", grad: [hand[0], hand[1] - 50, hand[0], hand[1] + 140], hard: 0.6, ink: INK, inkW: 4, tex: 0.35, rim: "#ffc457", rimW: 7 });
      const br = ribbon([[mix(hand[0], m[0], 0.22), mix(hand[1], m[1], 0.22)], [mix(hand[0], m[0], 0.62), mix(hand[1], m[1], 0.62)], [mix(hand[0], m[0], 1.02), mix(hand[1], m[1], 1.02)]], [86, 94, 118]);
      P.fill(br.poly, { col: "#cfd5e8", col2: "#66679a", grad: [m[0], m[1] - 70, m[0], m[1] + 60], hard: 0.85, ink: INK, inkW: 3.6, shade: "#2f2c55", shadeW: 20, rim: "#ffc457", rimW: 7 });
      P.line(br.mid.map(([x, y]) => [x, y - 20]), [0, 9, 0], "#ffffff", { clip: br.poly });
      const along = (k, off) => { const x = mix(hand[0], m[0], k), y = mix(hand[1], m[1], k); return [x, y + off]; };
      for (const k of [0.3, 0.55]) P.fill([along(k, -52), [along(k + 0.1, 0)[0], along(k + 0.1, 0)[1]], along(k, 52), [along(k + 0.22, 0)[0], along(k + 0.22, 0)[1]]].map(([x, y]) => [x, y, 1]), { clip: br.poly, col: "#66679a", ink: INK, inkW: 2.4, rim: "#ffffff", rimW: 4 });
      P.line([along(0.24, 34), along(0.6, 44), along(0.98, 52)], [5, 6, 5], "#ffc23c", { clip: br.poly });
      for (const k of [0.36, 0.64, 0.92]) P.fill(oval(along(k, -34)[0], along(k, -34)[1], 7, 7, 10), { col: "#ffffff", ink: INK, inkW: 2.4 });
      for (const k of [0.42, 0.8]) { const c = [mix(hand[0], m[0], k), mix(hand[1], m[1], k)]; P.line([[c[0] - 8 * s, c[1] - 62], [c[0] + 6 * s, c[1]], [c[0] - 8 * s, c[1] + 62]], [13, 15, 13], "#ee5d2c", { clip: br.poly }); }
      const sl = ribbon([[mix(hand[0], from[0], 0.4), mix(hand[1], from[1], 0.4) + 22], [mix(hand[0], from[0], 0.72), mix(hand[1], from[1], 0.72) + 70], [from[0], from[1] + 30]], [128, 230, 330]);
      P.fill(sl.poly, { col: "#5840b0", col2: "#261a62", grad: [hand[0], hand[1], from[0], from[1] + 100], hard: 0.5, jag: 30, ink: INK, inkW: 4.4, tex: 0.25, shade: "#1d1450", shadeW: 40, rim: "#ffc457", rimW: 10 });
      P.line(sl.L.filter((_, i) => i % 3 === 0), [9, 9], "#cfd5e8", { clip: sl.poly });
      P.line(sl.mid, [0, 24, 8], "#0b0822", { clip: sl.poly, a1: 0.8 });
      fist(P, hand, s > 0 ? ang : ang + 0.1, { rim: "#ffc457" });
    }
    cord(P, L, p, true, t, { w: 9 });
    knot(P, loopAt(L, p * Math.PI * 4), 13, t, 41);
    burst(P, t - 9.82, h2[0], h2[1], 26, 420, "#ffe0a0", 31);
  }, cam);
  F.sky("EMBERS", { t, a: "#ffb040", k: 0.9, blend: "add" });
  return { bloom: 0.95, bars: 0.1, vig: 0.5, zoomBlur: t >= 9.8 ? 0.06 * Math.exp(-(t - 9.8) * 9) : 0, zoomAt: [0.55, 0.5] };
}

// looking straight up between the towers: the second turn comes down and meets the first, below. Then nothing moves
function sClose(F, t) {
  const still = 11.55, tt = Math.min(t, still), pulse = t - 11.5, d = twos(tt);
  const u = ramp(10.5, 11.55, t), cam = { x: 640, y: 360, zoom: 1.0 + 0.07 * outCubic(ramp(10.5, 12.3, t)), roll: -0.12 + 0.12 * outCubic(u) };
  const L = { x: 640, y: 318, rx: 430, ry: 250, h: 170 }, p = mix(0.62, 1, outCubic(ramp(10.5, 11.5, t)));
  sky(F, tt, { at: [640, 300], glow: 0.2, cam: { ...cam, zoom: 1.35 } });
  F.cels((P) => {
    boil(P, tt);
    // towers ring the frame and lean in to the zenith
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 360 + 14 + 9 * hash(i), r = a * (Math.PI / 180), c = Math.cos(r), s = Math.sin(r), R = 640 + 90 * hash(i + 4);
      const base = [640 + c * R * 1.12, 318 + s * R * 0.8];
      P.with((x, y) => { const h = 700 - y, k = clamp(1 - h / 900, 0.3, 1.1), dx = (x - 640) * k, rr = h * 0.82; return [base[0] - c * rr - s * dx, base[1] - s * rr * 0.86 + c * dx, k]; }, () => tower(P, 640, 700, 70 + 40 * hash(i + 2), 280 + 150 * hash(i + 7), i % 3 ? BELOW : PALE[0].mid, { seed: i * 9 + 1, t: tt, rock: false, detail: 0.8 }));
    }
    cord(P, L, p, false, tt, { w: 12 });
    C.figure(P, { t: d, expr: "power", open: t > still + 0.25 ? 0.05 : 1, grin: 0.5, arm: 1, wind: 1.2, at: [640, 505], h: 320, loop: p, pitch: 0.16 });
    cord(P, L, p, true, tt, { w: 16 });
    const start = loopAt(L, 0), head = loopAt(L, p * Math.PI * 4);
    if (t < 11.5) { knot(P, start, 20, t, 5); knot(P, head, 20, t, 15); }
    else {
      knot(P, start, 26 + 10 * Math.exp(-pulse * 8), still, 5);
      if (pulse < 0.5) P.line(oval(start[0], start[1], 40 + 900 * outCubic(pulse * 2), 16 + 330 * outCubic(pulse * 2), 40).concat([[start[0] + 40 + 900 * outCubic(pulse * 2), start[1]]]), Array(2).fill(9 * (1 - pulse * 2)), HOT, { wob: 0 });
    }
    burst(P, pulse, start[0], start[1], 36, 620, "#fff0c0", 51);
  }, cam);
  F.sky("EMBERS", { t: tt, a: "#ffb040", k: 0.55, blend: "add" });
  return { bloom: 1 + 0.6 * Math.exp(-Math.abs(pulse) * 5), flash: pulse >= 0 && pulse < 0.042 ? 0.6 : 0, flashC: [1, 0.92, 0.7], vig: 0.5, sat: 1.05 - 0.25 * smooth(11.6, 11.9, t) };
}

// the release, close: a column of gold through the fork
function sShout(F, t) {
  const a = t - 12.3, d = twos(t), cam = { x: mix(565, 585, a), y: mix(285, 270, a), zoom: 1.05 + 0.1 * outCubic(a * 1.4), roll: 0.13 - 0.04 * a };
  const fig = { t: d, expr: "shout", arm: 1, wind: 2.4, yaw: -0.24, pitch: -0.08, roll: 0.05, glow: 2, loop: 1 };
  const tip = C.tip({ arm: 1 });
  if (a < 0.125) { // two tones: paper and ink, then the reverse
    const dark = a < 0.083;
    F.cels((P) => {
      full(P);
      P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: dark ? "#ffe9b0" : "#140a2c" });
      for (let i = 0; i < 18; i++) { const an = i * 0.349 + hash(i), L = 900; P.line([[tip[0], tip[1]], [tip[0] + Math.cos(an) * L, tip[1] + Math.sin(an) * L]], [2, 26 + 60 * hash(i + 3)], dark ? "#2a0f52" : "#ff8a20", { wob: 0 }); }
      for (const q of C.SILHOUETTE) P.with((x, y) => [x, y], () => P.fill(q, { col: dark ? "#160a30" : "#ffe9b0", wob: 3 }));
    }, cam);
    return { grain: 0.05, bloom: 0.2, vig: 0 };
  }
  sky(F, t, { at: [520, 140], glow: 1, cam: { x: 640, y: 360, zoom: 1.3, roll: cam.roll } });
  // the column stands on the fork
  const m = camera(cam), tx = m[0] * tip[0] + m[3] * tip[1] + m[6], ty = m[1] * tip[0] + m[4] * tip[1] + m[7];
  F.sky("PILLAR", { t, b: [tx, 92 * outBack(ramp(0.1, 0.3, a)), ty + 30, 0], k: 1, blend: "add" });
  F.sky("SPEED", { t, a: "#1a0a44", aa: 0.85, b: [tx, ty, 0.36, 0], blend: "over" });
  F.cels((P) => { boil(P, t); C.figure(P, fig); C.crackle(P, { t, n: 5, k: 1.4 }); }, cam);
  F.cels((P) => { flash(P, tx, ty, 130, 0.55); burst(P, a - 0.12, tx, ty, 40, 800, "#ffd860", 61); strikes(P, t, [[[tx, ty], [-60, 560], 6], [[tx, ty], [1340, 330], 7]]); });
  F.sky("EMBERS", { t, a: "#ffb040", k: 1.4, blend: "add" });
  return { bloom: 1.15, fringe: 0.022, zoomBlur: 0.1 * Math.exp(-(a - 0.125) * 6), zoomAt: [tx / 1280, 1 - ty / 720] };
}

// the release, far: the column splits the sky over the whole city, and the one who called it is very small
function sPillar(F, t) {
  const a = t - 13.0, d = twos(t), cam = { x: 640, y: mix(372, 346, outCubic(a)), zoom: mix(1.14, 1.0, outCubic(a * 1.3)) };
  wideBack(F, t, cam, 0, 1);
  const L = { x: 640, y: 330 - 40 * a, rx: 250 + 700 * outCubic(a * 1.1), ry: 60 + 150 * outCubic(a * 1.1), h: 0 };
  F.cels((P) => { boil(P, t); cord(P, L, 1, false, t, { w: 9 }); }, cam);
  F.sky("PILLAR", { t, b: [640, 56 + 8 * Math.sin(t * 17), 562, 0], k: 0.95, ...cam, blend: "add" });
  F.cels((P) => {
    const jag = (s) => [[640, 120 + 60 * s], [640 + s * 210, 40], [640 + s * 300, 190], [640 + s * 520, 60]];
    for (const s of [-1, 1]) strikes(P, t, [[jag(s)[0], jag(s)[1], 9], [jag(s)[1], jag(s)[2], 6], [jag(s)[2], jag(s)[3], 4]]);
    cord(P, L, 1, true, t, { w: 11 });
    frontTowers(P, t, 0);
    P.fill(poly([[500, 604], [586, 578], [700, 582], [786, 606], [742, 640], [668, 632], [640, 690], [606, 636], [540, 642]]), { col: "#0c0824", ink: INK, inkW: 3, rim: "#ffc457", rimW: 7, rimDir: [0, -1] });
    flash(P, 640, 570, 150, 0.45);
    C.figure(P, { t: d, expr: "shout", arm: 1, wind: 2.4, at: [640, 590], h: 205, loop: 1, rim: "#fff0c0" });
    burst(P, a, 640, 580, 44, 700, "#ffd860", 81);
  }, cam);
  F.sky("EMBERS", { t, a: "#ffb040", k: 1.3, blend: "add" });
  return { bloom: 0.95, flash: a < 0.042 ? 0.8 : 0, flashC: [1, 0.93, 0.7], fringe: 0.018 };
}

// the lens itself gives: rays from the strike, then one crack runs all the way round and closes, at the bottom
const STRIKE = [760, 250];
function lensPicture(F, t) {
  const a = t - 13.85, d = twos(t), cam = { x: mix(790, 800, ramp(13.85, 16.4, t)), y: 296, zoom: mix(1.16, 1.22, ramp(13.85, 16.4, t)), roll: -0.07 };
  sky(F, t, { at: [430, 260], glow: 0.55 * Math.exp(-a * 0.8) + 0.15, cam: { x: 640, y: 360, zoom: 1.15, roll: -0.05 } });
  F.cels((P) => { tower(P, 1060, 800, 130, 420, PALE[0].mid, { seed: 91, t }); tower(P, 1220, 760, 60, 260, PALE[0].far, { seed: 17, t, detail: 0.4 }); }, { roll: -0.05 });
  F.sky("PILLAR", { t, b: [1010, 46 * (1 - smooth(0, 1.3, a)) + 8, 800, 0], k: 1 - 0.75 * smooth(0.2, 1.6, a), blend: "add" });
  F.cels((P) => {
    boil(P, t);
    C.figure(P, { t: d, expr: "calm", open: mix(0.95, 0.7, smooth(15.0, 15.4, d)), grin: smooth(14.9, 15.2, d) * 0.9, arm: 0.25, wind: mix(2, 1, smooth(13.9, 15.5, t)), yaw: mix(0.3, -0.06, smooth(14.2, 15.0, d)), pitch: 0.04, roll: -0.03, loop: 1, glow: 1.1 });
  }, cam);
  F.sky("EMBERS", { t, a: "#ffb040", k: 0.8, blend: "add" });
}
function intoPane(F, paint) {
  const main = F.paint, jolt = F.jolt;
  F.paint = F.pane; F.jolt = [0, 0]; F.g.clear(F.pane, [0, 0, 0, 1]);
  paint();
  F.paint = main; F.jolt = jolt;
}
function sLens(F, t) {
  const a = t - 13.85, run = outCubic(ramp(13.85, 14.2, t)) + smooth(14.35, 15.35, t);
  intoPane(F, () => lensPicture(F, t));
  F.sky("GLASS", { t, tex: F.pane, b: [STRIKE[0], STRIKE[1], run, 0] });
  F.cels((P) => {
    flash(P, STRIKE[0], STRIKE[1], 90 * Math.exp(-a * 3) + 10, Math.exp(-a * 2.4));
    const turn = clamp(run - 1), th = Math.PI / 2 + turn * 6.283;
    if (turn > 0 && turn < 0.999) knot(P, [STRIKE[0] + 270 * Math.cos(th), STRIKE[1] + 270 * Math.sin(th)], 13, t, 111);
    if (t > 15.35) { flash(P, STRIKE[0], STRIKE[1] + 270, 70, Math.exp(-(t - 15.35) * 4)); burst(P, t - 15.35, STRIKE[0], STRIKE[1] + 270, 26, 380, "#ffe0a0", 7); }
    burst(P, a, STRIKE[0], STRIKE[1], 30, 640, "#e8e0ff", 71);
  });
  return { bloom: 0.95, neg: a >= 0 && a < 0.084 ? 1 : 0, flash: a >= 0.084 && a < 0.12 ? 0.5 : 0, fringe: 0.014 + 0.03 * Math.exp(-a * 4) };
}

// daylight: the pane falls in pieces and the island is behind it, with the warden standing where the pup sat
const hero = (P, t, o = {}) => P.with(at(FEET[0], FEET[1] + 6, 330 / 1420), () => C.figure(P, { t: twos(t), expr: "calm", arm: 0, wind: 1, loop: 1, ...o }));
function sShatter(F, t) {
  const a = t - 16.4;
  if (a < 1.0) intoPane(F, () => { lensPicture(F, 16.4); });
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
  F.cels((P) => hero(P, t, { grin: smooth(16.9, 17.1, twos(t)) * 0.8 }));
  if (a < 1.0) F.sky("GLASS", { t, tex: F.pane, b: [STRIKE[0], STRIKE[1], 2, a * 0.95], blend: "over" });
  const k = 1 - smooth(0.2, 0.9, a);
  return { bloom: 0.5 * k, vig: 0.4 * k, grain: 0.03 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: 1.05 - 0.3 * k, flash: a < 0.042 ? 0.55 : 0, flashC: [0.95, 0.92, 1] };
}

// back: a ring closes round him from below, the shape burns gold, shrinks to the pup, and the world is the world
function sBack(F, t) {
  const a = t - 17.35, shrink = inCubic(ramp(0.18, 0.62, a)), gone = smooth(0.62, 0.84, a);
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
  const L = { x: FEET[0], y: FEET[1] - 46, rx: 170 - 80 * shrink, ry: 44 - 20 * shrink, h: 0 };
  F.cels((P) => {
    boil(P, t);
    cord(P, L, ramp(-0.1, 0.3, a), false, t, { w: 5 * (1 - gone), glow: 1 - gone });
    if (a < 0.18) hero(P, t, { grin: 0.8, open: 0.05 });
    if (a >= 0.02 && gone < 1) {
      const h = mix(330, 118, shrink), k = smooth(0.02, 0.18, a) * (1 - gone);
      if (h > 190) silhouette(P, FEET[0], FEET[1] + 6, h, [2, 1.6, 0.7], { a1: k });
      else { flash(P, PUP[0], PUP[1], 90, 0.6 * k); P.fill(oval(PUP[0], PUP[1] - 15, 50, 46), { col: [2.2, 1.9, 1.2], soft: 8, a1: k }); P.fill(oval(PUP[0] + 10, PUP[1] + 20, 60, 34), { col: [2.2, 1.9, 1.2], soft: 8, a1: k }); }
    }
    if (gone < 1) cord(P, L, ramp(-0.1, 0.3, a), true, t, { w: 5 * (1 - gone), glow: 1 - gone });
    burst(P, a - 0.55, PUP[0], PUP[1], 22, 260, "#ffd860", 95);
  });
  const k = 1 - smooth(0.4, 0.85, a);
  return { bloom: 0.6 * k, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 - 0.25 * k };
}

const sClean = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 }; };

const SHOTS = [[0, sDock], [1.3, sChange], [2.9, sEyes], [4.0, sRaise], [5.9, sTurn], [8.0, sOther], [9.4, sHands], [10.5, sClose], [12.3, sShout], [13.0, sPillar], [13.85, sLens], [16.4, sShatter], [17.35, sBack], [18.2, sClean]];
const HITS = [[1.3, 30, 0.2], [2.34, 16], [3.25, 7], [8.0, 26, 0.2], [9.82, 14], [11.5, 16], [12.42, 34, 0.25], [13.0, 26, 0.3], [13.85, 36, 0.2], [15.35, 14], [16.4, 20]];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  // the stillness and the return are unshaken
  F.jolt = (t > 12.0 && t < 12.3) || t >= 17.0 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
