// Gyre, warden of the closed loop. The staff writes one turn round the sky and the end hangs above its start, on the other sheet of
// the world; a second turn closes it, below. A pillar of gold lightning cracks the lens, the crack closes into a loop, the frame falls.
import * as C from "../cast/gyre.js";
import { INK, fist, ribbon, staff } from "../cast/gyre-gear.js";
import { maneBack } from "../cast/gyre-mane.js";
import { BODY, BURST, FLOOR, HIT, PHI, R, TAU, ringAt, ringH, ringR, sparks, view, wave, wp } from "../cast/gyre-space.js";
import { at as project, march, space, stand } from "../space.js";
import { camera } from "../film.js";
import { act, burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc, rgb } from "../painter.js";
import * as G from "../cast/gyre-stage.js";
import { strike } from "../strike.js";

export const dur = 18.7;
export const fps = 24;
const PUP = [638, 568]; // the pup's middle in the plates
const FEET = [638, 620];
const GOLD = [2.3, 1.5, 0.4], HOT = [2.6, 2.45, 2.0];
const LENS = 14.35, CUT2 = 14.8, CLOSE = 15.25, SHAT = 15.8, BACK = 16.45; // the pane breaks, the second look, the crack meets itself, it falls

// ---- my own full-frame layers --------------------------------------------------------------------------------------------------------
// thunderheads; uB.xy the break in the cloud, uB.z the sheet of the world (0 violet, 1 persimmon), uB.w lightning inside the cloud
const SKY = `
float disc(vec2 p, float x, float y, float r) { return length(p - vec2(x, y)) - r; }
// a row of cumulus: round heads heaped over one flat base, each cloud its own size; negative inside
float bank(vec2 p, float S, float sd, float base, float drift) {
  float W = S * mix(1.55, 1.08, uB.z), x = p.x + drift, i = floor(x / W), d = 1e5;
  for (int k = -1; k <= 1; k++) {
    float c = i + float(k); vec2 h = hash2(vec2(c, sd)), g = hash2(vec2(c + 7.3, sd));
    float cx = (c + .25 + .5 * h.x) * W, z = S * (.55 + .6 * h.y) * mix(.55, 1., smoothstep(120., 520., abs(cx - drift - uB.x))) * step(.05, g.x);
    float yb = base + 70. * (g.y - .5); vec2 q = vec2(x - cx, yb - p.y);
    float e = min(min(disc(q, -.85 * z, .06 * z, .3 * z), disc(q, -.45 * z, .25 * z, .45 * z)), min(disc(q, .05 * z, .48 * z, .56 * z), disc(q, .5 * z, .24 * z, .42 * z)));
    e = min(e, min(disc(q, .9 * z, .05 * z, .27 * z), min(disc(q, -.2 * z, .86 * z, .27 * z), disc(q, .32 * z, .82 * z, .22 * z))));
    e = min(e, max(abs(q.x) - 1.3 * z, abs(q.y - .06 * z) - .08 * z));
    d = min(d, max(e, -q.y));
  }
  return d + 3. * (noise(p * .06 + sd) - .5);
}
// the anvil: a column of heads that spreads out, cut flat against the top of the air
float anvil(vec2 p, float ax, float top) {
  float d = 1e5;
  for (int k = -3; k <= 3; k++) { float f = float(k); d = min(d, disc(p, ax + 66. * f, top + 30. + 9. * sin(f * 3.1) - 3. * abs(f), 56. - 8. * abs(f))); }
  for (int k = 0; k < 6; k++) { float f = float(k); d = min(d, disc(p, ax + 30. * sin(f * 2.4), top + 76. + 58. * f, 52. + 15. * f)); }
  // a scalloped crown: small heads along the spread top, no straight edge anywhere
  for (int k = -4; k <= 4; k++) { float f = float(k); d = min(d, disc(p, ax + 47. * f, top + 4. + 3. * abs(f) + 12. * sin(f * 2.3), 27. + 9. * cos(f * 4.1) - 2. * abs(f))); }
  return d + 7. * (noise(p * .035) - .5);
}
void main() {
  vec2 p = sheet(), c = (p - uB.xy) * vec2(1., 1.3);
  float d = length(c) / 640., sh = uB.z;
  vec3 near = mix(vec3(.5, .29, .68), vec3(1.25, .6, .2), sh), far = mix(vec3(.09, .042, .24), vec3(.4, .065, .17), sh);
  vec3 col = mix(near, far, smoothstep(.02, .95, d));
  for (int k = 0; k < 2; k++) {
    float ax = uB.x + (k == 0 ? 520. : -580.) + uT * 5., top = k == 0 ? 80. : 190., a = anvil(p, ax, top);
    if (a < 0.) {
      vec3 body = mix(vec3(.2, .1, .39), vec3(.55, .13, .19), sh);
      if (anvil(p + vec2(k == 0 ? -20. : 20., -15.), ax, top) > 0.) body = mix(vec3(.74, .42, .66), vec3(1.4, .85, .34), sh);
      col = mix(col, body, smoothstep(0., -2., a));
    }
  }
  for (int i = 0; i < 3; i++) {
    float f = float(i), S = 90. + 50. * f, base = 330. + 190. * f - (i == 2 ? 10. : 0.), drift = uT * (6. + 6. * f) + 311. * f, sd = 3. + 7. * f;
    float a = bank(p, S, sd, base, drift);
    if (a >= 0.) continue;
    vec3 body = i == 0 ? mix(vec3(.21, .11, .43), vec3(.66, .17, .2), sh) : i == 1 ? mix(vec3(.12, .056, .29), vec3(.42, .08, .16), sh) : mix(vec3(.055, .027, .16), vec3(.2, .03, .12), sh);
    vec3 lit = i == 0 ? mix(vec3(.55, .29, .66), vec3(1.3, .68, .26), sh) : i == 1 ? mix(vec3(.95, .54, .54), vec3(1.55, .95, .34), sh) : mix(vec3(.66, .3, .54), vec3(1.1, .4, .22), sh);
    float side = p.x < uB.x ? -1. : 1.;
    // one hard shadow under each head, one lit rim round its crown
    if (bank(p + vec2(side * 24., 26.), S, sd, base, drift) < 0.) body *= .68;
    float rim = step(0., bank(p + vec2(-side * (6. + 2. * f), -(10. + 4. * f)), S, sd, base, drift));
    body = mix(body, lit, rim);
    body += mix(vec3(1.2, .75, .2), vec3(1.2, .9, .5), sh) * uB.w * rim * step(.62, noise(vec2(p.x * .012, floor(uT * 9.) * 3.7 + f)));
    col = mix(col, body, smoothstep(0., -2., a));
  }
  col *= .95 + .1 * fbm(p * vec2(.018, .07));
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
// the picture as a pane: uB.xy the strike, uB.z how far the rays have run, uB.w how far the pieces have fallen, uK how far round the
// loop has run; uA.x the loop's radius, uA.yz its middle
const GLASS = `
uniform sampler2D uTex;
vec3 view(vec2 s) { return textureLod(uTex, vec2(s.x / 1280., 1. - s.y / 720.), 0.).rgb; }
// straight segments with corners: linear between hashed knots
float zig(float x, float m, float sd) { float i = floor(x); return mix(hash(vec2(mod(i, m), sd)), hash(vec2(mod(i + 1., m), sd)), x - i) - .5; }
void main() {
  vec2 p = sheet(), c = uB.xy;
  int hit = -1; vec2 q = vec2(0); float u = 0., r = 0., sa = 0.;
  // the loop is a crack of its own, written from the bottom one way round
  vec2 l = p - uA.yz; float dist = length(l), turn = mod(atan(l.y, l.x) - 1.5708, 6.28318) / 6.28318;
  float loop = uA.x + 74. * zig(turn * 9., 9., 13.) + 34. * zig(turn * 31., 31., 9.) + 9. * zig(turn * 110., 110., 4.);
  // the face is left whole until the pane falls
  float clear_ = step(.001, uB.w) + step(1., length((p - vec2(640, 372)) / vec2(250, 190)));
  clear_ = min(clear_, 1.);
  float open = uK >= 1. && uB.w > 0. ? smoothstep(0., .09, uB.w) * (1. - smoothstep(.2, .3, uB.w)) : 0.;
  // the piece inside it lets go first
  if (open > 0.) {
    float in_ = 1. - .07 * open;
    if (dist < loop * in_) p = uA.yz + l / in_;
    else if (dist < loop) { o = vec4(vec3(1.7, 1.55, 2.2) * step(loop - 5., dist), step(loop - 5., dist)); return; }
  }
  // which piece covers this pixel: undo each one's fall and ask whether the point lands in its own cell
  for (int i = 0; i < 33; i++) {
    int ring = i < 6 ? 0 : i < 17 ? 1 : 2;
    int j = i - (ring == 0 ? 0 : ring == 1 ? 6 : 17);
    float seed = float(i), step_ = 6.28318 / (ring == 0 ? 6. : ring == 1 ? 11. : 16.);
    float rm = ring == 0 ? 60. : ring == 1 ? 190. : 430., am = (float(j) + .5) * step_ - 3.14159;
    vec2 mid = c + rm * vec2(cos(am), sin(am));
    float ui = max(0., uB.w * 5.2 - .42 - float(ring) * .14 - .34 * hash(vec2(seed, 3.)));
    vec2 v = (mid - c) * (.35 + .5 * hash(vec2(seed, 8.))) * ui + vec2(0., 760. * ui * ui - 60. * ui);
    float an = (hash(vec2(seed, 5.)) - .5) * 3.2 * ui, sc = 1. / max(.2, 1. - .5 * ui);
    vec2 d = p - mid - v; d = mat2(cos(an), -sin(an), sin(an), cos(an)) * d * sc;
    vec2 qi = mid + d - c, src = c + qi;
    if (src.x < 0. || src.x > 1280. || src.y < 0. || src.y > 720.) continue; // nothing was painted out there
    float ri = length(qi);
    if (ri < (ring == 0 ? 0. : ring == 1 ? 70. : 220.) || ri > (ring == 0 ? 140. : ring == 1 ? 340. : 3000.)) continue;
    float ang = atan(qi.y, qi.x);
    float rj = ri + (ri < 190. ? 44. : 70.) * zig((ang + 3.14159) * 3.5, 22., 2.);
    float wob_ = 1. + .7 * zig((ang + 3.14159) * 1.43, 9., 17.);
    if ((rj < 105. * wob_ ? 0 : rj < 270. * wob_ ? 1 : 2) != ring) continue;
    float aj = ang + 3.14159 + 30. * zig(ri / 62., 997., 4. + float(ring)) / max(ri, 70.);
    float si = mod(aj + float(ring) * .41, 6.28318) / step_;
    if (int(si) != j) continue;
    hit = i; q = qi; u = ui; r = rj; sa = si; break;
  }
  if (hit < 0) { o = vec4(0); return; }
  int ring = hit < 6 ? 0 : hit < 17 ? 1 : 2;
  float seed = float(hit), step_ = 6.28318 / (ring == 0 ? 6. : ring == 1 ? 11. : 16.);
  float da = min(fract(sa), 1. - fract(sa)) * step_ * length(q);
  float wob_ = 1. + .7 * zig((atan(q.y, q.x) + 3.14159) * 1.43, 9., 17.);
  float dr = ring == 0 ? 105. * wob_ - r : ring == 1 ? min(r - 105. * wob_, 270. * wob_ - r) : r - 270. * wob_;
  float run = step(length(q), min(uB.z, 1.) * 1500.) * clear_, broke = step(.001, u), on = max(run, broke);
  // every shard is its own lens: shifted, turned a little, tinted
  float tw = (hash(vec2(seed, 4.)) - .5) * .09 * run * (1. - broke);
  vec2 refr = (vec2(hash(vec2(seed, 1.)), hash(vec2(seed, 2.))) - .5) * uA.a * run * (1. - broke);
  vec3 col = view(c + mat2(cos(tw), sin(tw), -sin(tw), cos(tw)) * q + refr);
  vec3 tint = mix(vec3(1.3, 1.02, .76), vec3(.7, .7, 1.3), step(.5, hash(vec2(seed, 6.))));
  col *= mix(vec3(1), tint * (.82 + .4 * hash(vec2(seed, 9.))), uA.a / 80. * run * step(.3, hash(vec2(seed, 11.))));
  col += smoothstep(.9, 1., sin((q.x + q.y * .6) * .011 + seed * 1.7 + u * 9.)) * .26 * run;
  // heavy where it was struck, a hair further out; a dark bevel on one side of every line
  float w = mix(6., .8, smoothstep(40., 520., length(q))), e = min(da, dr);
  col = mix(col, vec3(.04, .015, .11), smoothstep(w * 2.6 + 2., w, e) * step(.5, fract(sa)) * on);
  col = mix(col, vec3(1.7, 1.55, 2.2), smoothstep(w, w * .4, e) * on);
  col += broke * vec3(.5, .35, .9) * smoothstep(16., 2., e);
  // the same bevel as every other line; gold only at the running tip and where it meets itself
  float written = step(turn, uK) * step(.001, uK) * (1. - broke), dl = dist - loop;
  float tip = max(smoothstep(.09, 0., uK - turn) * (1. - step(1., uK)), exp(-max(0., uT - ${CLOSE}) * 7.) * step(${CLOSE}, uT));
  float thick = .35 + 1.5 * (zig(turn * 17., 17., 21.) + .5);
  col = mix(col, vec3(.04, .015, .11), written * smoothstep(12. * thick + 3., 12. * thick, abs(dl - 5. * thick)));
  col = mix(col, mix(vec3(1.5, 1.4, 1.9), vec3(2.6, 1.7, .4), tip), written * smoothstep(6. * thick + 1., 4. * thick, abs(dl)));
  col += written * vec3(2., 1.2, .25) * tip * exp(-abs(dl) / 22.) * .5;
  o = vec4(col, 1);
}`;

// a figure drawn on its own sheet, then set into the light of the place: a hot rim on the side the loop's light comes from, a cool one on
// the other, the sky's colour in his shadow, a glow where the light wraps round him. uA.rgb the light, uA.a the glow; uB.xy where the
// light is (sheet px), uB.z the sheet of the world
const WRAP = `
uniform sampler2D uTex;
void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), px = vec2(1., -1.) / vec2(1280, 720), L = normalize(uB.xy - s + vec2(.01));
  vec4 c = texture(uTex, vUv);
  float glow = 0.;
  for (int i = 0; i < 12; i++) { float a = float(i) * .5236 + .2; vec2 d = vec2(cos(a), sin(a)) * px; glow += texture(uTex, vUv + d * 9.).a + texture(uTex, vUv + d * 22.).a * .7 + texture(uTex, vUv + d * 46.).a * .4; }
  glow /= 25.2;
  float solid = c.a * texture(uTex, vUv - L * px * 6.).a; // only on a body, so that a whisker does not light up like a blade
  float rim = solid * (1. - texture(uTex, vUv + L * px * 7.).a), hot = solid * (1. - texture(uTex, vUv + L * px * 3.).a);
  float cool = c.a * texture(uTex, vUv + L * px * 6.).a * (1. - texture(uTex, vUv - L * px * 4.).a), shade = 1. - texture(uTex, vUv - L * px * 30.).a;
  vec3 col = c.rgb * mix(vec3(1), mix(vec3(.7, .62, 1.08), vec3(1.04, .66, .72), uB.z), shade * .55);
  col += uA.rgb * (rim * .55 + hot * .75) * uK + mix(vec3(.3, .34, 1.1), vec3(.75, .2, .5), uB.z) * cool * .65;
  col += uA.rgb * glow * uA.a * (1. - c.a);
  o = vec4(col, c.a);
}`;

export async function load(F) {
  await F.loadPlates("p-monodromy");
  space(F, "GY_SPACE", BODY);
  space(F, "GY_CRANE", G.BODY);
  F.shader("WRAPC", WRAPC);
  F.shader("GSKY", SKY); F.shader("DECK", DECK); F.shader("PILLAR", PILLAR); F.shader("GLASS", GLASS); F.shader("WRAP", WRAP);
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
  const { seed = 1, detail = 1, t = 0, rock = true, flag = true } = o, top = base - h, tw = w * 0.74, ink = { ink: c.ink, inkW: 1.4 + w * 0.018 };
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
  if (flag && detail > 0.3) {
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
const HANG = [
  [[105, 196, 30, 92], [300, 150, 22, 66], [452, 214, 28, 100], [720, 186, 32, 90], [925, 150, 22, 62], [1112, 210, 30, 80]],
  [[196, 168, 62, 150], [606, 150, 46, 108], [1196, 184, 70, 170]],
  [[30, 150, 100, 230]],
];
function hanging(P, t) {
  const c = PALE[1];
  HANG.forEach((row, depth) => row.forEach(([x, base, w, h], i) => {
    const bob = 5 * Math.sin(t * 1.4 + i * 2.1 + depth);
    const sd = depth * 40 + i * 7 + 3, col = [c.far, c.mid, c.near][depth], tilt = (hash(sd + 2) - 0.5) * 0.34, side = hash(sd + 8) > 0.5 ? 1 : -1;
    const hang = (lean, dx, ww, hh, seed) => P.with((px, py) => [px + dx + (base + bob - py) * -lean, 2 * (base + bob) - py], () => tower(P, x, base + bob, ww, hh, col, { seed, t, detail: depth ? 1 : 0.4, rock: false, flag: false }));
    hang(tilt * 1.6, side * w * 0.72, w * 0.55, h * (0.3 + 0.5 * hash(sd + 4)), sd + 1);
    hang(tilt, 0, w * (0.8 + 0.45 * hash(sd)), h * (0.7 + 0.65 * hash(sd + 1)), sd);
    // the island each one hangs from, upside down and whole: a jagged keel above, the ground it was built on below
    const y = base + bob, k = [c.far, c.mid, c.near][depth], W = w * 1.35, H = w * 1.05, j = (n) => 0.8 + 0.4 * hash(n + i * 13 + depth * 71);
    const rock = poly([[x - W * 1.1, y + 2], [x - W, y - H * 0.3], [x - W * 0.6, y - H * 0.42 * j(1)], [x - W * 0.5, y - H * j(2)], [x - W * 0.22, y - H * 0.8], [x + W * 0.02, y - H * 1.7 * j(3)], [x + W * 0.2, y - H * 0.85], [x + W * 0.48, y - H * 1.15 * j(4)], [x + W * 0.66, y - H * 0.5], [x + W * 1.05, y - H * 0.28], [x + W, y + 4], [x + W * 0.3, y + H * 0.14]]);
    P.fill(rock, { col: k.rock, ink: k.ink, inkW: 1.6 + w * 0.02, rim: k.rim, rimW: w * 0.09, rimDir: [-0.7, -0.3] });
    P.fill(poly([[x + W * 0.02, y - H * 1.7 * j(3)], [x + W * 0.1, y - H * 0.6], [x - W * 0.05, y - H * 0.2], [x + W * 0.2, y + H * 0.2], [x + W * 1.2, y + H * 0.2], [x + W * 1.2, y - H * 1.9]]), { clip: rock, col: k.side });
    P.line([[x - W * 1.1, y - 2], [x - W * 0.3, y - 5], [x + W * 0.4, y - 1], [x + W, y - 3]], [w * 0.13, w * 0.13], k.roof, { clip: rock });
    for (let n = 0; n < 3; n++) P.line([[x + (n - 1) * W * 0.45, y - H * 0.75], [x + (n - 1) * W * 0.55 + (j(n + 5) - 1) * w, y - H * 0.18]], [w * 0.09, 0], k.ink, { clip: rock });
  }));
}
function frontTowers(P, t, sheet = 0) {
  tower(P, -6, 760, 150, 470, PALE[sheet].near, { seed: 71, t });
  tower(P, 1290, 800, 170, 400, PALE[sheet].near, { seed: 29, t });
}

const sky = (F, t, { sheet = 0, at = [640, 260], glow = 0, k = 1, cam = {} } = {}) => F.sky("GSKY", { t, k, b: [at[0], at[1], sheet, glow], ...cam });
const deck = (F, t, hz = 500, sheet = 0, cam = {}) => F.sky("DECK", { t, b: [hz, 0, sheet, 0], blend: "over", ...cam });
const strikes = (P, t, list, k = 1) => list.forEach(([a, b, w], i) => C.bolt(P, a, b, { t, seed: 9 + i * 53, w, branches: 3, k }));

// ---- the proof, as a thing: one cord of gold round the sky, two turns long. Its height is half a turn's, so one turn ends above the start ----
// L.win: the climb and the descent are crowded into the last radians of each turn, so the two strands cross in one plain X
function loopAt(L, a) {
  const th = a + Math.PI / 2 + (L.ph ?? 0), turn = Math.PI * 2;
  const level = !L.win ? (1 - Math.cos(a / 2)) / 2 : a <= turn ? smooth(turn - L.win, turn, a) : 1 - smooth(2 * turn - L.win, 2 * turn, a);
  return [L.x + L.rx * Math.cos(th), L.y + L.ry * Math.sin(th) - L.h * level, Math.sin(th)];
}
// p: how much of the two turns is written (0..1). front: the near half or the far half. gap: break the under strand at the crossing
function cord(P, L, p, front, t, o = {}) {
  const { w = 14, glow = 1, gap = 0, gapAt = Math.PI } = o, N = 220, last = Math.floor(N * clamp(p)), f = Math.floor(t * 12), closed = smooth(0.9, 1, p);
  // one taper from the head back down its trail; once it has closed, one weight the whole way round
  const weight = (i) => mix(mix(0.5, 1.15, clamp(1 - ((last - i) / N) * 1.3)), 0.9, closed);
  // lim > 0 carries a half a little way past the side, so its colour covers the other half's outline and no joint shows
  const half = (lim) => {
    const runs = [];
    let run = null;
    for (let i = 0; i <= last; i++) {
      const a = (i / N) * Math.PI * 4, q = loopAt(L, a), mine = front ? q[2] >= -lim : q[2] < lim, second = a > Math.PI * 2;
      if (!mine || (gap && !second && Math.abs(a - gapAt) < gap)) { run = null; continue; }
      const pt = [q[0], q[1], 1, w * (1 + 0.5 * q[2]) * weight(i), i];
      if (!run || run.pts.length > 22 || run.second !== second) { run?.pts.push(pt); run = { pts: [], second }; runs.push(run); }
      run.pts.push(pt);
    }
    return runs;
  };
  const runs = half(0), wide = half(0.2), s = { step: 400, wob: 0 };
  // every layer goes down for the whole path before the next
  const layer = (list, width, col, extra = {}, lift = 0) => { for (const r of list) if (r.pts.length > 1) P.line(r.pts.map(([x, y]) => [x, y - lift, 1]), r.pts.map((q) => width(q[3])), typeof col === "function" ? col(r) : col, { ...s, ...extra }); };
  layer(runs, (v) => v * 3.2, (r) => (r.second ? [1.5, 0.35, 0.1] : [1.5, 0.8, 0.1]), { add: 1, soft: w * 2, a1: 0.11 * glow });
  layer(runs, (v) => v + 7, INK);
  layer(wide, (v) => v, (r) => (r.second ? "#ff7a2c" : "#ffc23c"));
  layer(wide, (v) => v * 0.36, HOT, {}, w * 0.14);
  // the ragged edge of it, and the forks that jump off, redrawn twelve times a second
  for (const r of runs) {
    if (r.pts.length < 4) continue;
    const jag = r.pts.filter((_, i) => i % 3 === 0 || i === r.pts.length - 1).map((q) => { const k = (hash(q[4] * 7.3 + f * 13) - 0.5) * q[3] * 2.8; return [q[0] + k * 0.3, q[1] + k, 1]; });
    P.line(jag, [3, 3], GOLD, { ...s, a1: glow });
    for (const q of r.pts) {
      if ((q[4] + f * 7) % 19 !== 0) continue;
      const k = hash(q[4] + f), d = hash(q[4] * 3 + f) > 0.5 ? 1 : -1, L2 = q[3] * (1.4 + 2 * k);
      P.line([[q[0], q[1], 1], [q[0] + L2 * 0.5, q[1] + d * L2 * 0.35, 1], [q[0] + L2 * 0.55, q[1] + d * L2 * 0.8, 1], [q[0] + L2 * 1.1, q[1] + d * L2, 1]], [q[3] * 0.4, 0], HOT, { ...s, a1: glow });
    }
  }
}
// a loose end of the cord: a fork of lightning round a hot point
function knot(P, q, r, t, seed, k = 1) {
  const f = Math.floor(t * 12);
  P.fill(Array.from({ length: 12 }, (_, i) => [q[0] + r * 3 * Math.cos(i / 1.91), q[1] + r * 3 * Math.sin(i / 1.91)]), { col: GOLD, add: 1, soft: r * 2.4, a1: 0.4 * k, wob: 0 });
  for (let i = 0; i < 5; i++) { const a = hash(seed + i + f * 3) * 1.2 + i * 1.2566, L = r * (2 + 2.4 * hash(seed + i * 5 + f)); C.bolt(P, [q[0], q[1]], [q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L], { t, seed: seed + i * 31, w: r * 0.3 * k, branches: 2, jag: 0.34 }); }
  P.fill([[q[0], q[1] - r * 0.8, 1], [q[0] + r * 0.55, q[1], 1], [q[0], q[1] + r * 0.8, 1], [q[0] - r * 0.55, q[1], 1]], { col: HOT, ink: INK, inkW: 2, wob: 0 });
}

// ---- figures ---------------------------------------------------------------------------------------------------------------------------
const at = (x, y, k) => (px, py) => [x + (px - 640) * k, y + (py - C.FEET) * k, k];
const oval = (cx, cy, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * 6.283), cy + ry * Math.sin((i / n) * 6.283)]);
// the playable pup, as the island draws it: feet at (x, y), k 1 is its size in the plate. sy stretches him, fur 0..1 greys him
function pup(P, x, y, k, o = {}) {
  const { sy = 1, fur = 0 } = o;
  const q = (pts) => pts.map(([u, v, c]) => [x + u * k, y + v * k * sy, ...(c ? [1] : [])]), ink = { ink: "#241c4a", inkW: 2.6 * k };
  const blob = (u, v, rx, ry) => q(oval(u, v, rx, ry)), tone = (a, b) => mixc(a, b, fur);
  // the face stays a face while the body under it grows: it rides up, it is not pulled long
  const hy = -62 * sy + 62, face = (u, v, rx, ry) => blob(u, (v + hy) / sy, rx, ry / sy);
  P.fill(q([[-30, -30], [-72, -20], [-78, -8], [-52, -8], [-26, -14]]), { col: tone("#6f86b8", "#76728f"), ...ink });
  P.fill(q([[26, -22], [52, -6], [66, 18], [50, 20], [30, 4], [14, -10]]), { col: tone("#6f86b8", "#76728f"), ...ink });
  P.fill(blob(12, -34, 48, 34), { col: tone("#e6e6f4", "#a5a2b6"), ...ink, shade: tone("#9aa0d0", "#76728f"), shadeW: 16 * k });
  P.fill(face(0, -62, 47, 45), { col: tone("#f8f4ee", "#b1aec2"), col2: tone("#dfe4f8", "#8884a2"), grad: [x, y + (hy - 30) * k, x, y + (hy - 108) * k], ...ink, shade: tone("#aab0dc", "#76728f"), shadeW: 13 * k, rim: o.rim, rimW: 7 * k });
  const grey = o.grey ?? 0;
  if (grey > 0) {
    const edge = -8 - 112 * grey, ring = face(0, -62, 47, 45);
    P.fill(q([[-60, -2], [-60, edge + 8], [-34, edge - 10], [-18, edge + 6], [0, edge - 16], [18, edge + 6], [34, edge - 10], [60, edge + 8], [60, -2]].map(([u, v]) => [u, (v + hy) / sy])), { clip: ring, col: "#8d89a8" });
    for (const s of [-1, 1]) P.fill(face(s * 13, -43, 17 * grey, 13 * grey), { col: "#f7e8d0", ink: "#241c4a", inkW: 2 * k });
  }
  for (const s of [-1, 1]) {
    P.fill(face(s * 24, -62, 9.5 + 2 * fur, 10.5 + 2 * fur), { col: "#15101f" }); P.fill(face(s * 24 - 3, -66, 3.4, 3.4), { col: "#ffffff" });
    P.fill(face(s * 31, -46, 8, 6), { col: "#f4a0b0", a1: 0.85 });
  }
  P.fill(face(0, -44, 18, 13), { col: tone("#ecd6b4", "#f7e8d0") });
  P.fill(face(0, -52, 6, 4.4), { col: "#15101f" });
  P.line(q([[-11, -42], [-5, -37], [0, -44], [5, -37], [11, -42]].map(([u, v]) => [u, (v + hy) / sy])), Array(2).fill(2.4 * k), "#241c4a");
  const g = o.gaze ?? 0;
  if (!g) return;
  const lift = (pts) => q(pts.map(([u, v, c]) => [u, (v + hy) / sy, c]));
  if (g < 1) {
    for (const s of [-1, 1]) {
      P.fill(face(s * 24, -61, 12 * g + 4, 13 * g + 4), { col: [1.5, 1.05, 2.5], col2: "#5a2ec0", grad: [x, y + (hy - 52) * k, x, y + (hy - 72) * k], ink: INK, inkW: 2 * k });
      P.fill(face(s * 24, -61, 3.6, 5), { col: "#12061f" });
      P.fill(face(s * 24 - 4, -65, 3, 3), { col: [2, 1.9, 2] });
      P.fill(lift([[s * 40, -82, 1], [s * 24, -76 + 2 * g], [s * 8, -68 + 6 * g, 1], [s * 24, -76 + 8 * g]]), { col: "#b02c46", col2: "#631640", grad: [x, y + (hy - 80) * k, x, y + (hy - 62) * k], ink: INK, inkW: 1.6 * k });
    }
    return;
  }
  for (const s of [-1, 1]) {
    // the lid comes down on a slant toward the nose, what is left of the eye burns violet
    const eye = lift([[s * 37, -70, 1], [s * 24, -66], [s * 11, -61, 1], [s * 15, -54], [s * 26, -52], [s * 35, -58]]);
    P.fill(lift([[s * 38, -76], [s * 10, -76], [s * 10, -50], [s * 38, -50]]), { col: grey > 0.5 ? "#8d89a8" : tone("#f8f4ee", "#b1aec2") });
    P.fill(eye, { col: [1.5, 1.05, 2.5], col2: "#5a2ec0", grad: [x, y + (hy - 58) * k, x, y + (hy - 70) * k], ink: INK, inkW: 2.2 * k });
    P.fill(face(s * 23, -59, 3.4, 4.6), { col: "#12061f" });
    P.fill(face(s * 26, -61, 1.7, 1.7), { col: [2, 1.9, 2] });
    P.fill(face(s * 23, -59, 16, 11), { col: [0.7, 0.4, 1.3], add: 1, soft: 10 * k, a1: 0.22, wob: 0 });
    P.fill(lift([[s * 40, -82, 1], [s * 26, -79], [s * 14, -72], [s * 6, -62, 1], [s * 17, -69], [s * 29, -73]]), { col: "#b02c46", col2: "#631640", grad: [x, y + (hy - 80) * k, x, y + (hy - 62) * k], ink: INK, inkW: 1.6 * k });
  }
}
// The pup on the way to Gyre, g 0..1: the body draws up, the mane bursts out of the head, his own wrap and collar close round it,
// the fork forms. gaze: the pup's round face takes the warden's brows and the eyes narrow and light
function morph(P, x, y, k, g, t, o = {}) {
  const swept = (u, v) => { const d = u - 640; return d < 0 ? [640 + d * 0.3, v + 30] : [640 + d * 1.15, v - d * 0.42]; };
  const sy = 1 + 0.75 * g, hx = x, hy = y - 62 * k * sy, m = (47 * k) / 150, dress = g > 0.35 && o.cloak !== false;
  // rig point (rx, ry) to (px, py), at z (and zy) times the head's scale
  const to = (rx, ry, px, py, z, zy = z) => (u, v) => [px + (u - rx) * m * z, py + (v - ry) * m * zy, m * zy];
  const part = (fn, draw, w = m) => P.with(fn, () => draw(C.scaled(P, w)));
  const shut = clamp((g - 0.35) / 0.55), wrap = to(640, 440, hx, hy + 38 * k, 1.08 * (1 + 0.75 * (1 - shut)), 0.7);
  if (g > 0.6) C.halo(P, { x: hx, y: hy - 8 * k, r: 110 * k * g, w: 20 * k, tilt: -0.3, t, glow: 1.2, draw: (g - 0.6) / 0.4 });
  if (g > 0.3 && o.cloak !== false) part(to(640, 440, hx, hy + 40 * k, 0.45 + 0.6 * g), (Q) => C.cloak(Q, { t, wind: 2.5 }));
  part(to(640, 260, hx, hy - 6 * k, 0.55 + 0.6 * g), (Q) => P.with(o.sweep ? swept : (u, v) => [u, v], () => maneBack(Q, { t, wind: 1 + 3 * (1 - g), rim: "#ffc457" })));
  if (dress) part(wrap, (Q) => C.collar(Q, { t, wind: 2 }));
  pup(P, x, y, k, { sy, fur: g * 0.85, rim: "#ffc457", gaze: o.gaze, grey: o.gaze ? ramp(1.9, 2.08, t) : 0 });
  if (dress) part(wrap, (Q) => { C.torso(Q, { t, wind: 2 }); C.lip(Q, {}); });
  if (g > 0.45) part(to(640, 300, hx, hy - 4 * k, 0.86 + 0.14 * g), (Q) => C.hair(Q, { t, wind: 1.5 }), m * 1.2);
  if (g > 0.55 && o.cloak !== false) {
    const hand = [x - 66 * k, y - 34 * k], grow = clamp((g - 0.55) / 0.35);
    C.bolt(P, [hand[0] - 30 * k, hand[1] - 210 * k], [hand[0], hand[1]], { t, seed: 131, w: 9 * k * (1.3 - grow), branches: 3 });
    part((u, v) => [hand[0] + u * m * grow, hand[1] + v * m * grow, m * grow], (Q) => staff(Q, [0, 0], -1.66, { t, glow: 1.2, rim: "#ffc457" }));
    part((u, v) => [hand[0] + u * m * 1.3, hand[1] + v * m * 1.3, m * 1.3], (Q) => fist(Q, [0, 0], -1.66, { rim: "#ffc457" }));
  }
}
// big torn pieces of him, flying off
function scraps(P, x, y, u, cols, n, seed) {
  for (let i = 0; i < n; i++) {
    const v = u - 0.09 * hash(i + seed + 5);
    if (v < 0 || v > 0.28) continue;
    const e = outCubic(v / 0.28), stray = hash(i + seed + 3) < 0.2;
    const an = stray ? 2.6 + 1.2 * hash(i + seed) : -1.05 + 1.5 * (hash(i + seed) - 0.5), R = 40 + (stray ? 110 : 90 + 300 * hash(i + seed + 7) ** 1.5) * e;
    const X = x + R * Math.cos(an), Y = y + R * Math.sin(an) + 420 * v * v, r = (14 + 58 * hash(i + seed + 2) ** 2) * (1 - e) ** 0.8, a = an + v * (4 + 9 * hash(i + seed + 9)) * (i % 2 ? 1 : -1);
    const pt = (du, dv, c) => [X + r * (du * Math.cos(a) - dv * Math.sin(a)), Y + r * (du * Math.sin(a) + dv * Math.cos(a)), ...(c ? [1] : [])];
    const q = [pt(1.3, 0, 1), pt(0.2, -0.5), pt(-0.8, -0.55, 1), pt(-0.35, -0.05), pt(-1, 0.5, 1), pt(0.1, 0.42)];
    P.fill(q, { col: cols[i % cols.length], ink: INK, inkW: 3, shade: "#2a1248", shadeW: r * 0.4, rim: "#ffd27a", rimW: r * 0.2 });
  }
}
const flash = (P, x, y, r, a) => P.fill(oval(x, y, r, r, 24), { col: HOT, add: 1, soft: r * 0.9, a1: a, wob: 0 });
const boil = (P, t) => { P.boil = Math.floor(t * 8) % 3; };

// an impact frame: paper, rays from the point of the hit, and the subject in one ink
function impact(P, x, y, paper, ink, subject) {
  P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: paper });
  for (let i = 0; i < 22; i++) { const an = i * 0.2856 + 0.2 * hash(i); P.line([[x + Math.cos(an) * 260, y + Math.sin(an) * 260], [x + Math.cos(an) * 1100, y + Math.sin(an) * 1100]], [2, 20 + 60 * hash(i + 3)], ink, { wob: 0 }); }
  subject(P);
}
const TWO = { grain: 0.05, bloom: 0.15, vig: 0 };

// a heavy rim of ink round him: every solid part once more, fat and dark, underneath
const under = (P, w = 34, col = "#190b40") => ({ fill: (q, o = {}) => { if (!o.clip && !o.add && !o.soft) P.fill(q, { col, ink: col, inkW: w, wob: 1 }); }, line: () => {}, with: (fn, draw) => P.with(fn, draw) });
// the one drawing at the fastest point of a swing: a crescent the fork leaves behind it, pts from old to new, inner toward the hand
function smear(P, pts, hub, k = 0.42) {
  const inner = [...pts].reverse().map(([x, y], i) => { const u = k * (1 - i / (pts.length - 1)) + 0.04; return [mix(x, hub[0], u), mix(y, hub[1], u)]; });
  const q = [[...pts[0], 1], ...pts.slice(1, -1), [...pts.at(-1), 1], ...inner.slice(0, -1)];
  P.fill(q, { col: "#fff3c8", col2: "#ff9a2c", grad: [...pts.at(-1), ...pts[0]], a1: 0.62, wob: 2 });
  for (const [u, w] of [[-0.06, 7], [0.1, 12], [0.26, 8], [0.42, 5]]) P.line(pts.map(([x, y]) => [mix(x, hub[0], u), mix(y, hub[1], u)]), [0, w, 1], u < 0.2 ? HOT : GOLD);
}
const armSmear = (P, from, to, o = {}) => smear(P, Array.from({ length: 8 }, (_, i) => C.tip({ ...o, arm: mix(from, to, i / 7), swing: (o.swing ?? 0) * (i / 7) })), o.at ? [o.at[0] + (492 - 640) * (o.h / 1420), o.at[1] + (500 - C.FEET) * (o.h / 1420)] : [492, 500]);

// a key pose of the staff arm, part way from one to another: the fist travels, it does not jump
const between = (a, b, u) => ({ shoulder: a.shoulder, elbow: [mix(a.elbow[0], b.elbow[0], u), mix(a.elbow[1], b.elbow[1], u)], hand: [mix(a.hand[0], b.hand[0], u), mix(a.hand[1], b.hand[1], u)], angle: mix(a.angle, b.angle, u) });
const COCK = { shoulder: [492, 500], elbow: [378, 650], hand: [324, 518], angle: -1.84 };
const SLAM = { shoulder: [492, 500], elbow: [318, 612], hand: [186, 702], angle: C.staffArm(-0.15).angle };
// ---- shots ------------------------------------------------------------------------------------------------------------------------------
// the pup on its dock; the violet weather comes in from the edges and a spark finds it
function sDock(F, t) {
  const k = smooth(0.35, 1.3, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 22, k), zoom: 1 + 0.9 * inCubic(k * 0.9) };
  F.sky("PLATE", { t, tex: F.plate(t), a: "#502498", aa: 1.08 * smooth(0.4, 1.3, t), b: [PUP[0], PUP[1], 0, 0], ...cam });
  F.cels((P) => {
    // the strikes throw a hard pool of light on the dock, so the dark has a centre
    if (t > 0.8) for (const [rx, a1] of [[170, 0.07], [90, 0.1]]) P.fill(oval(PUP[0], PUP[1] + 56, rx, rx * 0.26, 28), { col: GOLD, add: 1, soft: 30, a1: a1 * smooth(0.8, 1.1, t), wob: 4 });
    if (t > 0.8) strikes(P, t, [[[PUP[0] - 150, -40], [PUP[0] - 120, 610], 4], [[PUP[0] + 190, -40], [PUP[0] + 130, 600], 4]], smooth(0.8, 1, t));
    if (t > 1.08) C.bolt(P, [PUP[0] + 30, -40], [PUP[0], PUP[1] - 46], { t, seed: 5, w: 9, branches: 3 });
  }, cam);
  return { bloom: 0.55 * k, vig: 0.8 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: 1.05 - 0.33 * k };
}

// struck: the pup is light, then three keys: he stretches and the mane tears out, the cloak wraps him, the fork comes down
function sChange(F, t) {
  const a = t - 1.3, d = twos(t), cam = { x: 640, y: 372 - 14 * a, zoom: 1 + 0.09 * a, roll: -0.05 + 0.03 * a };
  if (t >= 1.34 && t < 1.42) {
    F.cels((P) => impact(P, 640, 500, "#fff0c0", "#160a30", () => {
      for (const [u, v, rx, ry] of [[0, -62, 47, 45], [12, -34, 48, 34], [-52, -16, 30, 9], [42, 0, 30, 10]]) P.fill(oval(640 + u * 3, 650 + v * 3, rx * 3, ry * 3), { col: "#160a30" });
      for (const s of [-1, 1]) P.fill(oval(640 + s * 72, 464, 24, 28), { col: "#fff0c0" });
      C.bolt(P, [700, -60], [640, 330], { t, seed: 31, w: 22, branches: 5 });
    }), cam);
    return TWO;
  }
  if (t >= 2.18 && t < 2.34) return cutIn(F, t);
  sky(F, t, { at: [640, 330], glow: 1, cam: { ...cam, zoom: 1.2 } });
  const L = { x: 640, y: 596, rx: 360, ry: 64, h: 90 }, p = ramp(1.5, 2.5, t); // kept under the chin
  const key = d < 1.66 ? 0 : d < 1.84 ? 1 : d < 2.0 ? 2 : 3;
  F.cels((P) => {
    boil(P, t);
    strikes(P, t, [[[230, -40], [330, 640], 5], [[1080, -40], [940, 650], 6]], 0.7);
    if (a < 0.42) C.bolt(P, [700, -60], [640, 470], { t, seed: 31, w: 26 * (1 - a * 1.6), branches: 5 });
    cord(P, L, p, false, t, { w: 10 });
    if (t < 2.34) {
      if (key === 0) { P.with(act(t, { foot: 600, top: 330, snap: 5, keys: [[0, 0, 0.1, 0], [1.5, 0.07, -0.09, 0]] }), () => pup(P, 640, 596 - 30 * ramp(1.42, 1.66, d), 2 * (1 + 0.08 * Math.sin(t * 40)), { rim: "#ffc457" })); flash(P, 640, 420, 150, 0.3); }
      else {
        const [k, g] = [[2.1, 0.3], [2.25, 0.7], [2.5, 0.96]][key - 1];
        flash(P, 640, 420, 330, 0.3);
        P.with(act(t, { foot: 650, top: 250, snap: 5, keys: [[0, 0, 0, 0], [1.66, -0.11, 0.09, 0], [1.84, 0.11, 0.02, 0], [2.0, -0.05, -0.06, 0]] }), () => morph(P, 640, 650, k, g, d, { gaze: key === 3 ? 1 : 0 }));
      }
      for (const at0 of [1.66, 1.84, 2.0]) flash(P, 640, 440, 200, 0.8 * (t >= at0 && t < at0 + 0.04));
    } else {
      // he lands deep, draws the fork back and throws it up as the eyes open
      const up = outBack(ramp(2.62, 2.78, d)), arm = -0.35 * smooth(2.36, 2.55, d) * (1 - up) + 0.9 * up;
      P.with(at(640, 708, 640 / 1420), () => P.with(act(t, { foot: C.FEET, top: 60, snap: 5, keys: [[0, 0, 0.11, 0], [2.42, -0.07, 0.06, -0.02], [2.66, 0.07, -0.05, 0.02]] }), () => {
        C.figure(P, { t: d, expr: d < 2.66 ? "calm" : "power", arm, open: outBack(ramp(2.66, 2.82, d)) * 0.9 + 0.02, grin: 0, wind: mix(2.8, 1.2, ramp(2.6, 2.9, t)), pitch: 0.18 * (1 - up) - 0.1 * up, roll: -0.08 * (1 - up) });
        if (d >= 2.62 && d < 2.7) armSmear(P, -0.35, 0.8);
      }));
    }
    cord(P, L, p, true, t, { w: 10 });
    burst(P, t - 2.34, 640, 420, 34, 700, "#ffb030", 11);
    burst(P, t - 1.35, 640, 480, 26, 520, "#fff0c0", 4);
  }, cam);
  if (t > 2.3) F.sky("SPEED", { t, a: "#ffd070", aa: 0.7 * (1 - ramp(2.4, 2.75, t)), b: [640, 360, 0.3, 0], blend: "over" });
  F.sky("EMBERS", { t, a: "#ffb030", k: 0.7, blend: "add" });
  return { bloom: 1.05, flash: t >= 1.3 && t < 1.34 ? 0.9 : t >= 2.34 && t < 2.38 ? 0.75 : 0, flashC: [1, 0.95, 0.8], zoomBlur: 0.09 * Math.exp(-Math.max(0, t - 2.34) * 8) * (t >= 2.34), zoomAt: [0.5, 0.45] };
}

// one close look before he stands: the eyes still shut, the halo writing itself
function cutIn(F, t) {
  const d = twos(t), a = t - 2.18, e = outCubic(a / 0.14), cam = { x: 640, y: 262, zoom: 1.7 + 0.2 * e, roll: 0.14 - 0.05 * e };
  sky(F, t, { at: [640, 360], glow: 1, cam: { x: 640, y: 360, zoom: 1.5 } });
  F.sky("SPEED", { t, a: "#2a0f52", aa: 0.85, b: [640, 360, 0.36, 0], blend: "over" });
  F.cels((P) => {
    boil(P, t);
    C.figure(P, { t: d, expr: "calm", open: 0.02, wind: 3, loop: ramp(2.18, 2.34, t), glow: 1.4, pitch: 0.1 });
    C.crackle(P, { t, n: 4 });
  }, cam);
  F.sky("EMBERS", { t, a: "#ffb030", k: 1, blend: "add" });
  return { bloom: 1, zoomBlur: 0.07 * Math.exp(-a * 16), zoomAt: [0.5, 0.5], vig: 0.45 };
}

// the eyes open
function sEyes(F, t) {
  const d = twos(t), open = outBack(ramp(3.12, 3.34, d)), u = ramp(2.9, 4, t);
  const cam = { x: 640 + 8 * u, y: 300 - 6 * u, zoom: mix(3.5, 4.0, outCubic(u)), roll: -0.1 + 0.03 * u };
  sky(F, t, { at: [640, 220], glow: 0.7, k: 0.75, cam: { x: 640, y: 300, zoom: 1.8, roll: cam.roll } });
  // three drawings: the head bowed and shut, the chin thrown up as they open, then cocked over with the grin
  const lift = outBack(ramp(3.08, 3.3, d)), cock = outBack(ramp(3.5, 3.72, d));
  const head = { pitch: mix(0.3, -0.1, lift) + 0.08 * cock, roll: mix(0.02, -0.03, lift) + 0.14 * cock, yaw: -0.14 * (1 - lift) + 0.2 * cock, look: [-6 * (1 - cock), 5 * (1 - lift)] };
  F.cels((P) => { boil(P, t); P.with(act(t, { foot: 700, top: 60, snap: 4, keys: [[0, 0, 0.05, 0], [3.12, -0.04, -0.04, 0], [3.55, 0.06, 0.01, 0]] }), () => C.figure(P, { t: d, expr: "power", open: Math.max(0.02, open), grin: smooth(3.5, 3.75, d), glow: 1 + 1.3 * Math.exp(-Math.max(0, t - 3.25) * 4) * (t > 3.2), body: false, halo: false, wind: 1.6 + 2 * lift * (1 - cock), ...head })); }, cam);
  F.cels((P) => { if (t > 3.22) strikes(P, t, [[[-20, 80], [230, 640], 3], [[1300, 40], [1070, 700], 3]], Math.exp(-(t - 3.22) * 2.5)); });
  F.sky("EMBERS", { t, a: "#ffb030", k: 0.6, blend: "add" });
  return { bars: 0.14, bloom: 1.15, fade: 1 - smooth(2.9, 3.06, t), vig: 0.55 };
}

// from below, off to the left: the staff goes up over the towers
function sRaise(F, t) {
  // drawn down, swung up, hauled back over a long gather, loosed
  const d = twos(t), u = ramp(4, 5.9, t), dip = smooth(4.22, 4.46, d), up = outBack(ramp(4.55, 4.78, d)), gather = smooth(5.12, 5.5, d), loose = outBack(ramp(5.62, 5.76, d));
  const arm = -0.4 * dip * (1 - up) + up + 0.12 * loose;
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
    const tense = gather * (1 - loose);
    P.with(act(t, { foot: 900, top: 60, snap: 4, keys: [[0, 0, 0, 0], [4.3, -0.06, 0.07, -0.02], [4.6, 0.06, -0.04, 0.02], [5.18, -0.035, 0.05, -0.015], [5.64, 0.08, -0.05, 0.03]] }), () => {
      C.figure(P, { t: d, expr: loose > 0 ? "shout" : d < 4.55 ? "calm" : "power", jaw: 0.5 + 0.6 * loose, arm, hold: between(C.staffArm(arm), COCK, tense), open: 1 - 0.45 * tense - 0.3 * dip * (1 - up), wind: 1.3 + 0.8 * arm + 2.6 * gather, yaw: mix(-0.22, 0.28, smooth(4.3, 4.9, d)) - 0.3 * tense, pitch: mix(0.08, -0.08, arm) + 0.12 * tense + 0.14 * dip * (1 - up) - 0.12 * loose, roll: -0.11 * tense + 0.07 * loose, look: [-7 * tense, 0], glow: 0.9 + arm * 0.8 + loose, grin: smooth(5.0, 5.2, d) * 0.85 * (1 - gather), loop: 0.12 });
      if (d >= 4.54 && d < 4.62) armSmear(P, -0.4, 0.85);
      if (d >= 5.6 && d < 5.7) { const to = C.staffArm(1.12); smear(P, Array.from({ length: 8 }, (_, i) => { const a = between(COCK, to, i / 7); return [a.hand[0] + 500 * Math.cos(a.angle), a.hand[1] + 500 * Math.sin(a.angle)]; }), [492, 500]); }
      if (t > 4.9) C.crackle(P, { t, n: 3 });
    });
  }, cam);
  F.sky("EMBERS", { t, a: "#ff9030", k: 0.7, blend: "add" });
  return { bloom: 0.95, vig: 0.45 };
}

// ---- the first turn, one crane move (cast/gyre-stage.js holds the place, the camera and the line's path) --------------------------------
const CRANE = 4.95, TALL = 3.4, TK = 600 / 1420; // he is TALL metres for 1420 units of his drawing
const toStand = (x, y) => [640 + (x - 640) * TK, 700 + (y - C.FEET) * TK, TK];
const flipX = (x, y) => [1280 - x, y];
const world = ([x, y], flipped) => [((flipped ? 1280 - x : x) - 640) * (TALL / 1420), (C.FEET - y) * (TALL / 1420), 0];
const HIGH = { ...C.staffArm(1.22), angle: -1.42 };
const WIND = { shoulder: [492, 500], elbow: [345, 548], hand: [228, 452], angle: -2.3 };
const CAST = { ...C.staffArm(1.14), angle: -1.3 };
const FOLLOW = { shoulder: [492, 500], elbow: [334, 476], hand: [234, 378], angle: -1.13 };
const WATCH = { shoulder: [492, 500], elbow: [362, 642], hand: [262, 560], angle: -1.95 };
const CRANE_HITS = [[5.0, 9], [G.LOOSE, 32, 0.2], [G.OUT, 24, 0.24]];
// him as two inks: for the frames of the hit
const twoInk = (P, ink, paper) => {
  const pick = (c, at) => { const [r, g, b] = rgb(c ?? "#000000"); return 0.3 * r + 0.59 * g + 0.11 * b > at ? paper : ink; };
  return {
    fill: (q, f = {}) => { if (f.add || (f.soft ?? 0) > 1.5 || (f.a1 ?? 1) < 0.9) return; const col = pick(f.col, 0.72); P.fill(q, { z: f.z, clip: f.clip, col, ink: col === ink ? paper : ink, inkW: f.inkW ? 2.8 : 0, inkV: 0.5, wob: 1 }); },
    line: (q, w, c, f = {}) => { if (!f.add && !f.soft && (f.a1 ?? 1) > 0.5) P.line(q, w, pick(c, 0.6), { z: f.z, clip: f.clip, step: f.step, wob: 0 }); },
    with: (fn, d) => P.with(fn, d),
  };
};
// the written line, projected: far or near of him, and never through the axis
function written(P, v, t, u1, split, far) {
  const runs = [];
  let run = null;
  const n = Math.ceil(u1 / 0.035);
  for (let i = 0; i <= n; i++) {
    const u = (u1 * i) / n, p = G.linePt(u), q = project(v, p);
    if (q.z < 0.6 || q.z > split !== far || G.hidden(v.eye, p)) { if (run && q.z > 0.6 && !G.hidden(v.eye, p)) run.push(point(q, u, u1)); run = null; continue; }
    if (!run) runs.push((run = []));
    run.push(point(q, u, u1));
  }
  const s = { step: 400, wob: 0 }, all = runs.filter((r) => r.length > 1);
  const layer = (m, add, col, o = {}, lift = 0) => { for (const r of all) P.line(r.map(([x, y, w]) => [x, y - lift * w, 1]), r.map((q) => q[2] * m + add), col, { ...s, ...o }); };
  layer(3.2, 10, [1.5, 0.62, 0.08], { add: 1, soft: 22, a1: 0.26 });
  layer(1, 8, INK);
  layer(1, 1, "#ffb22c");
  layer(0.5, 0, HOT, {}, 0.12);
  const f = Math.floor(t * 12);
  for (const r of all) {
    if (r.length < 6) continue;
    const jag = r.filter((_, i) => i % 3 === 0).map(([x, y, w], i) => { const k = (hash(i * 7.3 + f * 13) - 0.5) * w * 2.6; return [x + k * 0.4, y + k, 1]; });
    P.line(jag, [3.4, 3.4], GOLD, s);
    for (let i = 4; i < r.length - 2; i += 7) { const [x, y, w] = r[i], an = hash(i + f) * 6.283, L = w * (2 + 3 * hash(i * 3 + f)); P.line([[x, y, 1], [x + Math.cos(an) * L * 0.5 - 6, y + Math.sin(an) * L * 0.5 + 5, 1], [x + Math.cos(an) * L, y + Math.sin(an) * L, 1]], [w * 0.4, 0], HOT, s); }
  }
}
const point = (q, u, u1) => [q.x, q.y, clamp(q.k * 0.72, 8, 96) * mix(0.5, 1.15, clamp(1 - (u1 - u) / 3))];

// the head of the line: a white heat, its own light dragged out behind it, forks jumping off
function comet(P, x, y, r, t, dx, dy) {
  const f = Math.floor(t * 12), l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const back = (d, side = 0) => [x - ux * r * d - uy * r * side, y - uy * r * d + ux * r * side];
  flash(P, x, y, r * 2.2, 0.4 * Math.min(1, 34 / r));
  for (const [side, len, k] of [[0.55, 4.6, 0.55], [-0.6, 3.6, 0.45], [0, 6.2, 1]]) {
    const q = [back(len, side * 2.1), back(len * 0.45, side * 1.1), back(0, side * 0.5)];
    if (r > 40) P.line(q, [0, r * 1.1 * k + 12, r * 1.7 * k + 14], INK, { wob: 3 });
    P.line(q, [0, r * 1.1 * k, r * 1.7 * k], GOLD, { wob: 3 });
    P.line(q, [0, r * 0.45 * k, r * 0.95 * k], [2.5, 2.1, 1.0], { wob: 2 });
  }
  for (let i = 0; i < 6; i++) { const an = hash(i + f * 3) * 1.1 + i * 1.047, L = r * (1.7 + 2.2 * hash(i * 5 + f)); C.bolt(P, [x, y], [x + Math.cos(an) * L, y + Math.sin(an) * L], { t, seed: 31 + i * 17, w: r * 0.18, branches: 2, jag: 0.3 }); }
  if (r > 40) {
    // close past the lens: a round nose and torn tongues of flame behind, in three heats, redrawn twelve times a second
    const flame = (k, shove) => [[0, 1, 0], [0.72, 0.72, 0], [1, 0, 0], [0.72, -0.72, 0], [0, -1, 0], [-1.2, -0.95, 0], [-3.6, -1.35, 1], [-1.9, -0.7, 1], [-4.4, -0.66, 1], [-2.1, -0.26, 1], [-5.6, -0.04, 1], [-2.0, 0.2, 1], [-3.9, 0.68, 1], [-1.8, 0.62, 1], [-3.0, 1.3, 1], [-0.9, 0.92, 0]].map(([a, b, c], i) => {
      const A = (a * (a < -2 ? 1 + 0.4 * (hash(i + f * 3) - 0.5) : 1) * k + shove) * r, B = b * k * r;
      return [x + ux * A - uy * B, y + uy * A + ux * B, ...(c ? [1] : [])];
    });
    P.fill(flame(1.14, 0), { col: [1.5, 0.36, 0.05], ink: "#5a0e2a", inkW: 4, wob: 3 });
    P.fill(flame(0.88, 0.12), { col: [1.9, 1.05, 0.1], wob: 3 });
    P.fill(flame(0.58, 0.3), { col: [2.2, 1.9, 0.85], wob: 2 });
    P.fill(oval(x + ux * r * 0.2, y + uy * r * 0.2, r * 0.34, r * 0.34, 14), { col: HOT, wob: 2 });
    for (const [side, from, to] of [[1.5, 0.6, 5.2], [-1.6, 1.4, 6.4], [0.9, 3.2, 7.4], [-0.8, 4.4, 8.2]]) P.line([back(from, side), back(to, side * 1.12)], [r * 0.12, 0], HOT, { wob: 0 });
  } else {
    P.fill(oval(x, y, r * 0.95, r * 0.95, 20), { col: [2.6, 2.3, 1.4], soft: r * 0.3, wob: 2 });
    P.fill(oval(x, y, r * 0.55, r * 0.55, 16), { col: HOT, wob: 1 });
  }
}

// WRAP, and uB.w of eclipse: he falls to a violet silhouette with only the hot edge while the light is behind the axis
const WRAPC = WRAP.replace("col += uA.rgb * (rim", "col = mix(col, col * vec3(.3, .2, .52), uB.w);\n  col += uA.rgb * (rim");
// him and what he stands on, ink on the sheet: a hard contact shadow lying on the deck in real perspective
function footing(P, v, rx, rz, col, a1, soft = 0) {
  P.fill(Array.from({ length: 28 }, (_, i) => { const an = (i / 28) * 6.283, q = project(v, [rx * Math.cos(an), 0.02, rz * Math.sin(an) + 0.05]); return [q.x, q.y]; }), { col, a1, soft, wob: 2 });
}

function sCrane(F, t) {
  const v = G.view(t), d = twos(t), a = t - G.LOOSE, beat = Math.floor(a * 24 + 0.01), mode = beat === 0 ? 1 : beat === 1 ? 2 : 0, loosed = t >= G.LOOSE;
  F.jolt = shake(t, CRANE_HITS);
  const gather = smooth(5.04, 5.42, d), burstA = t - G.OUT, out = burstA >= 0, hit2 = out && burstA < 0.04, turned = d >= G.OUT + 0.05; // he whips round to meet it
  const u = loosed ? G.headU(t) : 0, head = loosed ? G.linePt(u) : G.KNOT;
  // ---- him: the pose ----
  let hold = d < 5.04 ? HIGH : between(HIGH, WIND, outBack(ramp(5.04, 5.4, d)));
  if (loosed) hold = between(CAST, between(FOLLOW, WATCH, 0.75 * smooth(6.22, 6.5, d)), outBack(ramp(5.8, 6.06, d)));
  if (turned) hold = between(between(FOLLOW, WATCH, 0.55), WATCH, outBack(ramp(G.OUT + 0.08, G.OUT + 0.34, d)));
  const grow = !loosed ? 1.0 + 0.2 * gather : turned ? 0.12 : mix(0.75, 0.2, ramp(5.7, 6.2, d));
  const lift = turned ? -0.22 - 0.56 * outBack(ramp(7.12, 7.5, d)) : loosed ? -0.2 * outBack(ramp(5.7, 5.86, d)) - 0.02 + 0.3 * smooth(6.2, 6.45, d) - 0.4 * outBack(ramp(6.62, 6.86, d)) : 0.3 * gather - 0.1;
  const bend = act(t, { foot: C.FEET, top: 60, snap: 4, wind: 1.3, keys: [[0, 0.02, -0.02, 0], [5.1, 0.085, 0.1, 0.03], [5.42, 0.11, 0.13, 0.035], [5.66, -0.14, -0.075, -0.035], [5.95, -0.05, 0.02, 0], [6.3, 0.07, 0.075, 0.02], [6.68, -0.085, -0.025, -0.02], [G.OUT, 0.08, 0.09, 0.015], [7.12, -0.02, -0.04, 0], [7.55, -0.035, -0.055, 0]] });
  const mouth = !loosed ? null : a < 0.62 ? "shout" : !out ? null : d < 7.66 ? "awe" : "grin";
  const squint = !loosed ? 0.85 * gather : out ? 0 : 0.45 * smooth(6.2, 6.45, d);
  const pose = { t: d, hold, lift, grow, mouth, squint, glow: 0.45 + 0.3 * gather * (loosed ? 0 : 1) + (beat >= 2 && a < 0.4 ? 0.8 : 0), wind: 1.3 + 2.2 * gather + (loosed ? 1.6 * Math.exp(-a * 2) - 1.2 * smooth(5.7, 6.4, t) : 0) + (out ? 2.6 * Math.exp(-burstA * 2.5) : 0), loop: 0.12 + 0.38 * smooth(G.LOOSE, 7.6, t) };
  const flipped = !turned;
  const drawHim = (P) => P.with(toStand, () => P.with(bend, () => (flipped ? P.with(flipX, () => G.warden(P, pose)) : G.warden(P, pose))));
  const s = stand(F, v, [0, 0, 0], { ax: 640, foot: 700, px: 600, m: TALL }), m = camera(s);
  const onScreen = ([x, y]) => [m[0] * x + m[3] * y + m[6] - F.jolt[0], m[1] * x + m[4] * y + m[7] - F.jolt[1]]; // drawn layers get the jolt back
  const inPlace = ([x, y]) => onScreen(toStand(...bend(flipped ? 1280 - x : x, y)));
  const forkPt = G.forkAt(hold, 0, grow), fork = world(forkPt, flipped), [fx, fy] = inPlace(forkPt);
  // ---- the place ----
  const strike = t >= 5.0 ? Math.exp(-(t - 5.0) * 7) : 0;
  const headOn = loosed ? mix(0.35, 1, smooth(5.85, 6.25, t)) * (1 + (out ? 0.5 * Math.exp(-burstA * 4) : 0)) * (1 - 0.5 * smooth(7.15, 7.6, t)) : 0;
  const front = !out ? 4 : mix(0.44, -1.32, outCubic(ramp(G.OUT, 7.7, t)));
  const hush = loosed ? 0 : smooth(5.16, 5.5, t) * 0.8;
  const behind = loosed ? smooth(2.55, 3.3, u) * (1 - smooth(4.75, 5.15, u)) : 0; // the axis is between: its corona, and the long shadows
  march(F, "GY_CRANE", v, {
    t, ink: 3, k: hit2 ? 0 : Math.max(hush, 0.66 * behind), a: [front, hit2 ? 3 : mode, loosed ? Math.exp(-a * 2.4) * 0.4 + 0.2 : gather, headOn], b: [...head, loosed ? mix(0.055, 0.26, behind) * Math.min(1, v.fov / 66) : 0.01],
    c: [...G.KNOT, loosed ? 0.3 * Math.exp(-a * 3) + 0.2 : 0], d: [...fork, loosed ? 0.5 * Math.exp(-a * 5) : 0.18 + 0.15 * gather + 0.9 * strike],
  });
  if (hit2) {
    F.cels((P) => { const Q = C.scaled(P, TK); drawHim(under(Q, 30, "#ffb02c")); drawHim(twoInk(Q, "#34062a", "#ff9a20")); }, s);
    const e = project(v, head), back = project(v, G.linePt(u - 0.12));
    F.cels((P) => { written(P, v, t, u, 0, true); comet(P, e.x, e.y, 62, t, e.x - back.x, e.y - back.y); });
    return TWO;
  }
  if (mode) {
    const [ink, paper] = mode === 1 ? ["#ffe9b0", "#160a30"] : ["#160a30", "#ffe9b0"];
    F.cels((P) => { const Q = C.scaled(P, TK); drawHim(under(Q, 30, paper)); drawHim(twoInk(Q, ink, paper)); }, s);
    F.cels((P) => {
      for (let i = 0; i < 9; i++) { const an = 2.9 + ((i + 0.6 * hash(i + 3)) / 9) * 3.6, L = 500 + 600 * hash(i); C.bolt(P, [fx, fy], [fx + Math.cos(an) * L, fy + Math.sin(an) * L], { t, seed: i * 41, w: mode === 1 ? 12 : 9, branches: 2 }); }
      knot(P, [fx, fy], 30, t, 5);
    });
    return TWO;
  }
  const q = project(v, head), seen = loosed && q.z > 0.6 && !G.hidden(v.eye, head), lo = project(v, G.KNOT);
  // where it began: a small quiet knot, so that the head is never taken for it
  const knotAt = (P) => {
    if (lo.z <= 0.6) return;
    const r = clamp(lo.k * 0.17, 11, 30), coil = Array.from({ length: 34 }, (_, i) => { const an = i * 0.42 + t * 4, k = r * (1 - i / 38); return [lo.x + Math.cos(an) * k, lo.y + Math.sin(an) * k]; });
    flash(P, lo.x, lo.y, r * 1.7, 0.45);
    P.line(coil, [7, 5.5, 1.5], "#ffb22c", { wob: 1 }); P.line(coil, [2, 1.6, 0], HOT, { wob: 0 });
    for (let i = 0; i < 4; i++) { const an = t * 5 + i * 1.571; C.bolt(P, [lo.x, lo.y], [lo.x + Math.cos(an) * r * 2.3, lo.y + Math.sin(an) * r * 2.3], { t, seed: 90 + i * 13, w: r * 0.14, branches: 1, jag: 0.3 }); }
  };
  const headAt = (P) => { const back = project(v, G.linePt(u - 0.12)); comet(P, q.x, q.y, clamp(q.k * 0.72, 15, 100), t, q.x - back.x, q.y - back.y); };
  F.cels((P) => {
    boil(P, t);
    if (loosed) { written(P, v, t, u, s.z, true); if (lo.z >= s.z) knotAt(P); if (seen && q.z >= s.z) headAt(P); return; }
    // the storm runs into the fork from behind it, so the prongs stay a dark shape against the light
    if (strike > 0.08) C.bolt(P, [fx - 250, -40], [fx, fy], { t, seed: 17, w: 14 * strike + 3, branches: 5 });
    for (let i = 0; i < 26; i++) {
      const k = (t * (1.6 + hash(i)) + hash(i + 5)) % 1, an = hash(i + 9) * 6.283, r = mix(360, 52, k * k), L = 24 + 90 * k * gather;
      P.line([[fx + Math.cos(an) * (r + L), fy + Math.sin(an) * (r + L)], [fx + Math.cos(an) * r, fy + Math.sin(an) * r]], [0, (2 + 5 * gather) * k], i % 3 ? GOLD : HOT, { wob: 0 });
    }
    flash(P, fx, fy, 34 + 14 * gather, 0.1 + 0.05 * gather);
  });
  // ---- him, on his feet on the stone, set into the light of the place ----
  const sheet = out ? smooth(0.2, -0.6, front) : 0, lightAt = loosed ? [q.x, q.y] : [fx, fy];
  F.cels((P) => { footing(P, v, 1.35, 0.75, "#0b0420", 0.5, 16); footing(P, v, 0.72, 0.38, "#07021a", 0.85, 3); });
  liftedC(F, t, () => F.cels((P) => { boil(P, t); const Q = C.scaled(P, TK); drawHim(under(Q, 24)); drawHim(Q); }, s), sheet ? [1.9, 1.15, 0.4] : [1.7, 1.05, 0.32], lightAt, 0.1 + (loosed ? 0 : 0.08 * gather) + 0.15 * strike + 0.12 * behind, sheet, 1.1 + 0.8 * behind, behind * 0.34);
  // ---- what burns in the air ----
  F.cels((P) => {
    boil(P, t);
    if (!loosed) { knot(P, [fx, fy], 3 + 3 * gather, t, 3); return; }
    written(P, v, t, u, s.z, false);
    if (lo.z < s.z) knotAt(P);
    if (a < 0.3) { C.bolt(P, [fx, fy], [lo.x, lo.y], { t, seed: 61, w: 12 * (1 - a * 3) + 2, branches: 3, jag: 0.12 }); burst(P, a - 2 / 24, fx, fy, 34, 620, "#ffd860", 15); }
    if (a >= 0.08 && a < 0.17) smear(P, Array.from({ length: 8 }, (_, i) => inPlace(G.forkAt(between(WIND, CAST, i / 7), 0, 0.7))), inPlace([492, 500]));
    if (seen && q.z < s.z) headAt(P);
    if (out) {
      const e = project(v, G.linePt(G.headU(G.OUT)));
      flash(P, e.x, e.y, 30 + 120 * outCubic(burstA * 3), 0.4 * Math.exp(-burstA * 9));
      burst(P, burstA, e.x, e.y, 46, 900, "#ffe9b0", 71);
      if (burstA < 0.5) for (let i = 0; i < 14; i++) { const an = (i / 14) * 6.283 + hash(i), r0 = 30 + 900 * outCubic(burstA * 1.6), L = 180 * (1 - burstA * 2); P.line([[e.x + Math.cos(an) * r0, e.y + Math.sin(an) * r0], [e.x + Math.cos(an) * (r0 + L), e.y + Math.sin(an) * (r0 + L)]], [0, 7 * (1 - burstA * 2), 0], HOT, { wob: 0 }); }
    }
  });
  const rays = beat >= 2 && a < 0.2 ? 0.14 * (1 - a / 0.2) : out && burstA < 0.12 ? 0.08 * (1 - burstA / 0.12) : 0;
  if (rays > 0.03) { const at0 = out ? project(v, G.linePt(G.headU(G.OUT))) : { x: fx, y: fy }; F.sky("SPEED", { t, a: "#ffd890", aa: 0.75 * rays, b: [at0.x, at0.y, 0.48, 0], blend: "add" }); }
  F.sky("EMBERS", { t, a: "#ffb040", k: 0.25 + 0.35 * gather + (out ? 0.3 : 0), blend: "add" });
  const c = beat >= 2 && a < 0.5 ? project(v, G.KNOT) : q;
  return {
    bloom: 0.55, vig: 0.5, sat: 1.08, fringe: 0.008 + 0.014 * (loosed ? Math.exp(-a * 5) : 0),
    flash: (beat >= 2 && a < 0.09 ? 0.12 : 0) + (out && !hit2 && burstA < 0.05 ? 0.07 : 0) + (t >= 5.0 && t < 5.04 ? 0.1 : 0), flashC: [1, 0.62, 0.16],
    zoomBlur: (beat >= 2 ? 0.006 * Math.exp(-(a - 2 / 24) * 14) : 0) + (out ? 0.005 * Math.exp(-burstA * 14) : 0), zoomAt: [clamp(c.x / 1280, 0.15, 0.85), clamp(1 - c.y / 720, 0.15, 0.85)],
  };
}

// the staff let down, the face turned up to the city overhead; he finds it, then grins
const otherPose = (d) => {
  const up = outCubic(ramp(8.12, 8.7, d));
  return { low: true, reach: true, open: 0.95, wind: 1.7 + 1.6 * (1 - up), yaw: mix(0.1, -0.56, up), pitch: mix(0, -0.34, up), roll: mix(0, -0.13, up), look: [-6 * up, -6 * up], grin: smooth(8.95, 9.15, d) * 0.7 };
};

// it comes home to a different world: the other sheet, persimmon, the city hanging overhead, and the end above the start
function sOther(F, t) {
  const a = t - 8.0, d = twos(t), cam = { x: 640 + 12 * a, y: 360, zoom: 1.04 + 0.05 * a, roll: 0.085 - 0.02 * a };
  const flip = (x, y) => [x, 720 - y];
  if (a >= 0.04 && a < 0.12) {
    F.cels((P) => impact(P, 965, 330, "#ffe9b0", "#7a1430", () => {
      for (const [cy, ry] of [[600, 150], [430, 110]]) { const ring = oval(560, cy, 760, ry, 40).concat([[1320, cy]]); P.line(ring, [30, 30], "#ffe9b0", { wob: 0 }); P.line(ring, [18, 18], "#160a30", { wob: 0 }); }
      P.with(at(930, 930, 920 / 1420), () => C.card(P, "#160a30", "#ffe9b0", { expr: "calm", ...otherPose(8.1), loop: 0.5, k: 920 / 1420 }));
    }), cam);
    return TWO;
  }
  sky(F, t, { sheet: 1, at: [420, 430], glow: 0.3, cam });
  F.cels((P) => hanging(P, t), { ...cam, roll: cam.roll + 0.03 });
  deck(F, t, 610, 1, cam);
  const L = { x: 470, y: 604, rx: 640, ry: 104, h: 172 }; // below his chin
  F.cels((P) => {
    boil(P, t);
    cord(P, L, 0.5, false, t, { w: 13 });
    P.with(flip, () => { tower(P, 1230, 700, 150, 420, PALE[1].near, { seed: 44, t }); });
    if (d < 8.78) {
      // he drops into the new world, straightens, and only then looks up and reaches
      const pose = { t: d, expr: "calm", ...otherPose(d), at: [965, 752], h: 640, loop: 0.5 };
      P.with(act(t, { x: 965, foot: 790, top: 130, snap: 4, keys: [[0, 0.03, 0.11, 0], [8.16, 0.05, 0.08, 0], [8.34, -0.08, -0.03, -0.02], [8.62, -0.03, 0.01, 0]] }), () => { C.figure(under(P, 22), { ...pose, halo: false }); C.figure(P, pose); });
    }
    else {
      // he turns his back on us and looks up at it over his shoulder
      const e = outCubic(ramp(8.75, 9.2, d)), k = 0.66, lean = -0.12 * e, c = Math.cos(lean), s = Math.sin(lean);
      const place = (x, y) => { const u = (640 - x) * k, v = (y - 700) * k; return [920 + u * c - v * s, 610 + u * s + v * c, k]; }, bk = { t: d, low: true, wind: 4.2 - 2 * e, glow: 1, loop: 0.5, rim: "#ffd27a" };
      P.with(act(t, { x: 920, foot: 920, top: 200, snap: 4, keys: [[0, 0.09, 0.07, 0], [8.82, -0.06, -0.02, 0], [9.14, 0.02, 0.02, 0]] }), () => P.with(place, () => C.back(C.scaled(P, k), bk)));
    }
    cord(P, L, 0.5, true, t, { w: 17 });
    const lo = loopAt(L, 0), hi = loopAt(L, Math.PI * 2), tremble = 5 * Math.sin(t * 31);
    knot(P, lo, 22, t, 7);
    knot(P, [hi[0], hi[1] + tremble], 22, t, 19);
    // they reach for each other and cannot
    for (const [from, to, s] of [[hi, lo, 201], [lo, hi, 301]]) C.bolt(P, [from[0], from[1]], [mix(from[0], to[0], 0.36 + 0.06 * hash(Math.floor(t * 12) + s)), mix(from[1], to[1], 0.36)], { t, seed: s, w: 3.4, branches: 2, jag: 0.22 });
    burst(P, a, lo[0], (lo[1] + hi[1]) / 2, 30, 560, "#fff0c0", 21);
  }, cam);
  F.sky("EMBERS", { t, a: "#ffd060", k: 0.6, blend: "add" });
  return { bloom: 0.8, flash: a < 0.04 ? 0.6 : 0, flashC: [1, 0.85, 0.55], vig: 0.42, zoomBlur: 0.1 * Math.exp(-a * 9), zoomAt: [0.4, 0.5] };
}

// twice round, truly (gyre-space.js): he stands on the spire at the branch point while one camera rides the light round him, is shown
// the end hanging over the start, comes round again; on the hit the closed loop rises into the sky the size of the city and wakes it,
// and the lens falls into his face
const LOW = wp(0);
function liftedC(F, t, draw, light, at_, glow, sheet, rim, dim) {
  const main = F.paint;
  F.paint = F.pane; F.g.clear(F.pane, [0, 0, 0, 0]);
  draw();
  F.paint = main;
  F.sky("WRAPC", { t, tex: F.pane, a: light, aa: glow, b: [at_[0], at_[1], sheet, dim], k: rim, blend: "over" });
}
function lifted(F, t, draw, light, at_, glow, sheet, rim = 1) {
  const main = F.paint;
  F.paint = F.pane; F.g.clear(F.pane, [0, 0, 0, 0]);
  draw();
  F.paint = main;
  F.sky("WRAP", { t, tex: F.pane, a: light, aa: glow, b: [at_[0], at_[1], sheet, 0], k: rim, blend: "over" });
}
function sTwice(F, t) {
  const d = twos(t), v = view(t), beat = Math.floor((t - HIT) * 24 + 0.01), mode = beat === 0 || beat === 1 ? beat + 1 : 0;
  const phi = PHI(t), head = wp(phi, R, 0.22), h = project(v, head), after = t >= HIT;
  const burn = smooth(9.42, 9.52, t) * (after ? Math.exp(-(t - HIT) * 6) : 1), hit = after ? Math.exp(-(t - HIT) * 2.6) : 0;
  const sheet = after ? 0 : smooth(2.2, 4.2, phi) * (1 - smooth(8.8, 10.6, phi));
  const hush = smooth(10.48, 10.62, t) * (1 - smooth(10.84, 10.98, t));
  const world = { t, k: hush, a: [after ? TAU * 2 + 1 : phi, sheet, mode, after ? ramp(11.7, 12.2, t) * TAU * 2 : 0], b: [...head, burn], c: [...LOW, 0.3 * hit], d: [after ? mix(0.72, 1, smooth(BURST, 11.74, t)) : 0, ringR(t), wave(t), ringH(t)] };
  march(F, "GY_SPACE", v, world);

  // he stands on the dais and always shows his face: the world goes round him and he turns his head after the light
  const tall = 7.3, s = stand(F, v, [0, FLOOR + 0.05, 0], { ax: 640, foot: 700, px: 600, m: tall });
  const mid = project(v, [0, 0.6, 0]), look = after || h.z < 0.8 ? 0 : clamp((h.x - mid.x) / 500, -1, 1);
  const whip = outBack(ramp(9.56, 9.72, d)), apex = smooth(10.45, 10.62, d) * (1 - smooth(10.9, 11.0, d)), coil = smooth(11.9, 12.1, d);
  // the fork comes down on the hit and is flung at the sky as the ring lets go
  const fling = outBack(ramp(11.6, 11.76, d)), slam = outBack(ramp(11.42, 11.5, d)) * (1 - fling), raise = fling * (1 - coil);
  const arm = mix(mix(mix(mix(0.12, 0.72 + 0.24 * Math.cos(phi), whip), 1.08, apex), 1.16, fling), 0.45, coil), swing = mix(mix(-0.95, 0.42 * Math.sin(phi), whip), 0.05, apex) * (1 - slam) * (1 - raise) - 1.9 * slam - 0.35 * coil;
  const hold = between(C.staffArm(arm), SLAM, slam), shut = (d >= 10.6 && d < 10.82) || (d >= 11.86 && d < 11.98);
  const fig = {
    t: d, expr: d < 9.56 || (apex > 0.5 && d < 10.82) ? "calm" : (d > 10.98 && d < 11.5) || (d > 11.62 && d < 11.86) || d > 12.14 ? "shout" : "power", jaw: 0.9 + 0.3 * raise, open: d < 9.5 ? 0.45 : shut ? 0.03 : 1,
    grin: d < 9.66 || shut ? 0 : 0.8, arm, swing, hold, wind: 1.7 + 1.5 * whip * (1 - apex) + 2.6 * raise, at: [640, 700], h: 600,
    loop: 0.12 + 0.88 * clamp(phi / (TAU * 2)), glow: 1.1 + 0.8 * apex + raise + (d >= 11.98 && d < 12.1 ? 1.4 : 0), rim: "#ffc457", reach: raise > 0.5,
    yaw: look * 0.4, pitch: mix(0.06, -0.2, apex) + 0.14 * slam - 0.22 * raise * (1 - smooth(11.82, 11.9, d)), roll: 0.08 * Math.sin(phi / 2) * (1 - slam) - 0.06 * raise + 0.07 * look,
  };
  const bend = act(t, { foot: 700, top: 100, snap: 5, wind: 0.8, keys: [[0, 0, 0, 0], [9.42, 0, 0.06, 0], [9.54, -0.08, 0.12, 0], [9.68, 0.12, -0.06, 0], [10.0, -0.07, 0.03, 0.02], [10.3, 0.08, 0.02, -0.02], [10.56, 0, -0.06, 0], [10.98, -0.11, 0.09, 0], [11.2, 0.08, -0.02, 0], [11.42, 0.11, 0.15, 0], [11.6, -0.09, -0.08, -0.03], [11.9, -0.04, -0.03, 0], [12.08, -0.03, 0.11, 0]] });
  const k = 600 / 1420;
  const onSheet = (x, y) => [640 + (x - 640) * k, 700 + (y - C.FEET) * k];
  const forkEnd = () => onSheet(hold.hand[0] + 500 * Math.cos(hold.angle + swing), hold.hand[1] + 500 * Math.sin(hold.angle + swing));
  const sm = camera(s), onScreen = (x, y) => [sm[0] * x + sm[3] * y + sm[6], sm[1] * x + sm[4] * y + sm[7]];
  const [fx_, fy_] = (() => { const [x, y] = bend(...forkEnd()); return onScreen(x, y); })();

  const sparkCol = ["#ffc23c", "#ff7a2c", [2.2, 1.7, 0.7], "#8a6cf0", "#ff9ac0"];
  if (mode) {
    const [ink, paper] = mode === 1 ? ["#160a30", "#ffe9b0"] : ["#ffe9b0", "#160a30"];
    F.cels((P) => P.with((x, y) => [...onSheet(x, y), k], () => C.card(P, ink, paper, { ...fig, at: undefined, h: undefined, k })), s);
    return TWO;
  }

  // the point he began from and the line of light behind its head are laid down before him: they never cross his face
  const lo = project(v, wp(0, R, 0.25)), hi = project(v, wp(TAU, R, 0.25));
  const mark = (P, q, r) => P.fill([[q.x, q.y - r * 1.5, 1], [q.x + r, q.y, 1], [q.x, q.y + r * 1.5, 1], [q.x - r, q.y, 1]], { col: HOT, ink: INK, inkW: 2.4, wob: 0 });
  const tail = [];
  if (!after) for (let i = 0; i <= 36; i++) tail.push(project(v, wp(Math.max(0, phi - 1.1 * (1 - i / 36)), R, 0.22)));
  const line = (P) => {
    boil(P, t);
    if (t > 9.46 && lo.z > 1 && !after) mark(P, lo, clamp(lo.k * 0.15, 5, 16));
    // one turn alone stops here, over its own start: they reach and cannot
    if (t > 10.5 && t < 11.02 && lo.z > 1 && hi.z > 1) {
      for (const [q, sd] of [[hi, 19], [lo, 7]]) knot(P, [q.x, q.y], clamp(q.k * 0.17, 9, 22) * smooth(10.5, 10.62, t), t, sd);
      for (const [a, b, sd] of [[hi, lo, 201], [lo, hi, 301]]) { const u = (0.2 + 0.07 * hash(Math.floor(t * 12) + sd)) * smooth(10.5, 10.7, t); C.bolt(P, [a.x, a.y], [mix(a.x, b.x, u), mix(a.y, b.y, u)], { t, seed: sd, w: 5, branches: 2, jag: 0.2 }); }
    }
    if (after || h.z < 0.8) return;
    const w = clamp(h.k * 0.09, 4, 16) * smooth(9.46, 9.6, t), s0 = { wob: 0, step: 400 };
    let run = [];
    const flush = () => {
      if (run.length > 3 && phi > 0.15) {
        const wid = (m, add = 0) => run.map((q) => q.u * m + add * Math.min(1, q.u * 8));
        const pts = run.map((q) => [q.x, q.y, 1]);
        P.line(pts, wid(w * 2.2), GOLD, { ...s0, add: 1, soft: w, a1: 0.3 });
        P.line(pts, wid(w, 5), INK, s0);
        P.line(pts, wid(w), phi > TAU ? "#ff7a2c" : "#ffc23c", s0);
        P.line(pts, wid(w * 0.42), HOT, s0);
      }
      run = [];
    };
    tail.forEach((q, i) => { if (q.z < 0.9) flush(); else run.push({ x: q.x, y: q.y, u: i / 36 }); });
    flush();
    knot(P, [h.x, h.y], clamp(h.k * 0.11, 5, 20) * smooth(9.4, 9.56, t), t, 3);
  };
  const rays = after ? Math.max(t >= BURST ? Math.exp(-(t - BURST) * 4) : 0, t >= 11.98 ? Math.exp(-(t - 11.98) * 4) : 0) : 0;
  if (rays > 0.03) { const [x, y] = onScreen(640, 420); F.sky("SPEED", { t, a: "#ffd890", aa: 0.7 * rays, b: [x, y, 0.46, 0], blend: "add" }); }
  F.cels((P) => {
    sparks(P, t, v, mid.z, false, sparkCol);
    line(P);
    if (!after && t > 9.57 && t < 11.12 && h.z > 0.8) C.bolt(P, [fx_, fy_], [h.x, h.y], { t, seed: 61, w: 2.6, branches: 2, jag: 0.09, k: 0.85 });
  });
  const lightAt = after ? [640, -500] : [h.x, h.y];
  lifted(F, t, () => F.cels((P) => {
    P.with(bend, () => {
      C.figure(under(P, 16), { ...fig, halo: false });
      C.figure(P, fig);
      if (d >= 9.56 && d < 9.66) armSmear(P, 0.1, 0.95, { at: fig.at, h: fig.h });
      if (d >= 11.6 && d < 11.68) armSmear(P, -0.2, 1.15, { at: fig.at, h: fig.h });
      if (d >= 11.45 && d < 11.55) smear(P, Array.from({ length: 8 }, (_, i) => { const u = i / 7, a = between(C.staffArm(mix(1.1, -0.1, u)), SLAM, u), an = a.angle + mix(-0.45, -1.9, u); return onSheet(a.hand[0] + 500 * Math.cos(an), a.hand[1] + 500 * Math.sin(an)); }), onSheet(492, 500));
    });
  }, s), after ? [1.9, 1.15, 0.32] : [1.7, 1.05, 0.3], lightAt, after ? 0.3 + 0.14 * hit : 0.16, sheet, after ? 1.15 : 1);

  // over him only the sparks and what the hit throws
  F.cels((P) => {
    const c = ringAt(t), q = project(v, [0, c[1] - ringH(t) + 0.25, c[2] + ringR(t)]); // the closing point, riding the ring away
    if (after && t < 11.75 && q.z > 1) { flash(P, q.x, q.y, 14 + 28 * hit, 0.3 * hit); knot(P, [q.x, q.y], 5 + 6 * hit, t, 5); }
    if (after) {
      const [x, y] = onScreen(640, 700);
      burst(P, t - BURST, x, y - 10, 40, 1000, "#ffd860", 15);
      // the light goes back up into the fork: the next thing it does is come at the lens
      if (coil > 0) knot(P, [fx_, fy_], 5 + 17 * coil, t, 33);
    }
    const face = project(v, [0, FLOOR + 4.1, 0]);
    sparks(P, t, v, mid.z, true, sparkCol, { x: face.x, y: face.y, r: face.k * 1.8 });
  });
  F.sky("EMBERS", { t, a: "#ffb040", k: 0.25 + 0.4 * hit, blend: "add" });

  const spin = after ? 0 : Math.abs(view(t + 0.01).th - view(t - 0.01).th) / 0.02, rush = clamp((spin - 7) * 0.0022, 0, 0.022);
  const kick = t >= BURST ? Math.exp(-(t - BURST) * 11) : 0, ctr = onScreen(640, 400);
  return { bloom: after ? 0.5 : 0.52, vig: 0.55, sat: 1.1, fringe: 0.01 + 0.008 * kick, flash: 0.12 * kick, flashC: [1, 0.9, 0.65], zoomBlur: rush + 0.01 * kick, zoomAt: [clamp(ctr[0] / 1280, 0.15, 0.85), clamp(1 - ctr[1] / 720, 0.15, 0.85)] };
}

// at this size the card's fork closes up into one crescent: it is cut again, two prongs with bare paper between
function cardFork(P, push, ink, paper) {
  const T = C.thrustArm(push), cs = Math.cos(T.angle), sn = Math.sin(T.angle);
  const q = (pts) => pts.map(([u, v, c]) => [...T.lens(T.hand[0] + cs * u - sn * v, T.hand[1] + sn * u + cs * v).slice(0, 2), ...(c ? [1] : [])]);
  // two straight prongs that stay apart to the points, each cut from what is behind it by a fat line of paper
  const parts = [
    ...[-1, 1].map((s) => [[288, 0, 1], [296, s * 40], [330, s * 70], [400, s * 66], [548, s * 48, 1], [410, s * 36], [350, s * 38], [326, s * 24], [322, 0, 1]]),
    [[240, -13, 1], [296, -26, 1], [330, 0, 1], [296, 26, 1], [240, 13, 1]],
  ];
  P.fill(q([[322, -22, 1], [350, -36], [525, -36, 1], [455, 0], [525, 36, 1], [350, 36], [322, 22, 1]]), { col: paper, wob: 0 });
  for (const part of parts) P.fill(q(part), { col: paper, ink: paper, inkW: 24, wob: 0 });
  for (const part of parts) P.fill(q(part), { col: ink, ink, inkW: 2, wob: 0 });
  P.fill(q([[268, 0, 1], [286, -9, 1], [306, 0, 1], [286, 9, 1]]), { col: paper, wob: 0 });
}

// the release, close: both fists, the fork driven at the lens, a column of gold off it
function sShout(F, t) {
  const a = t - 12.3, d = twos(t), da = d - 12.3, coil = smooth(0.13, 0.22, da), go = outBack(ramp(0.24, 0.34, da)), recoil = Math.exp(-Math.max(0, da - 0.34) * 5) * (da > 0.3);
  const cam = { x: mix(745, 762, a), y: mix(440, 425, a), zoom: 0.9 + 0.09 * outCubic(a * 1.4), roll: 0.09 - 0.04 * a };
  const push = mix(mix(0.55, 0.0, coil), 1, go);
  const fig = { t: d, expr: "shout", pose: "thrust", push, jaw: 0.3 + 0.8 * outBack(ramp(0.2, 0.34, da)), wind: 2.2 + 2.6 * recoil, yaw: -0.16 + 0.2 * coil * (1 - go) - 0.14 * recoil, pitch: -0.1 + 0.2 * coil * (1 - go) - 0.14 * recoil, roll: 0.05 - 0.12 * recoil, glow: 2, loop: 1 };
  const acting = act(t, { foot: 1000, top: 60, snap: 5, keys: [[0, 0, 0, 0], [12.45, -0.07, 0.05, -0.02], [12.56, 0.06, -0.03, 0.02], [12.78, 0.01, 0.01, 0]] });
  const tip = acting(...C.tip(fig)), m = camera(cam), sx = (q) => [m[0] * q[0] + m[3] * q[1] + m[6], m[1] * q[0] + m[4] * q[1] + m[7]];
  const [tx, ty] = sx(tip), face = sx([640, 270]);
  if (a < 0.125) { // two tones: paper and ink, then the reverse
    const dark = a < 0.083, ink = dark ? "#160a30" : "#ffe9b0", paper = dark ? "#ffe9b0" : "#140a2c";
    F.cels((P) => {
      P.fill([[-500, -400, 1], [1800, -400, 1], [1800, 1200, 1], [-500, 1200, 1]], { col: paper });
      for (let i = 0; i < 18; i++) { const an = i * 0.349 + hash(i), L = 1500; P.line([[tip[0] + Math.cos(an) * 150, tip[1] + Math.sin(an) * 150], [tip[0] + Math.cos(an) * L, tip[1] + Math.sin(an) * L]], [2, 30 + 70 * hash(i + 3)], dark ? "#2a0f52" : "#ff8a20", { wob: 0 }); }
      C.card(P, ink, paper, { ...fig, k: 1 });
      cardFork(P, fig.push, ink, paper);
    }, { x: 800, y: 455, zoom: 0.73, roll: cam.roll });
    return { grain: 0.05, bloom: 0.2, vig: 0 };
  }
  sky(F, t, { at: [520, 200], glow: 0.8, cam: { x: 640, y: 360, zoom: 1.3, roll: cam.roll } });
  F.sky("PILLAR", { t, b: [tx + 40, 70 * outBack(ramp(0.14, 0.36, a)), ty - 60, 0], k: 0.8, blend: "add" });
  F.sky("SPEED", { t, a: "#1a0a44", aa: 0.85, b: [tx, ty, 0.36, 0], blend: "over" });
  F.cels((P) => {
    boil(P, t);
    P.with(acting, () => {
      C.figure(P, fig);
      // the fork at its fastest: its own line drawn out behind it
      if (d >= 12.53 && d < 12.62) { const th = C.thrustArm(push); for (const s of [-70, -20, 34, 76]) P.line([th.lens(...th.along(-160)).slice(0, 2), [tip[0] - 40, tip[1] + s]], [0, 30, 4], HOT); }
      C.crackle(P, { t, n: 5, k: 1.4 });
    });
  }, cam);
  F.cels((P) => { flash(P, tx, ty, 55, 0.35); burst(P, a - 0.12, tx, ty, 40, 800, "#ffd860", 61); strikes(P, t, [[[tx, ty], [120, 760], 4], [[tx, ty], [1340, 300], 5]]); });
  F.sky("EMBERS", { t, a: "#ffb040", k: 1.4, blend: "add" });
  return { bloom: 1.1, fringe: 0.022, zoomBlur: 0.09 * (1 - smooth(0.125, 0.2, a)), zoomAt: [face[0] / 1280, 1 - face[1] / 720] };
}

// the release, far: the column splits the sky over the whole city, and everything leans away from it
function sPillar(F, t) {
  const a = t - 13.0, d = twos(t), cam = { x: 640, y: mix(384, 352, outCubic(a)), zoom: mix(1.14, 1.0, outCubic(a)) };
  const blow = outBack(ramp(0.04, 0.4, a)) + 0.7 * outBack(ramp(0.64, 0.86, a)), lean = 0.1 * blow + 0.01 * Math.sin(t * 31) * blow;
  const away = (base) => (x, y) => [x + Math.sign(x - 640) * (base - y) * lean, y];
  const W = 150 * outBack(ramp(0, 0.22, a)) * (1 + 0.36 * outBack(ramp(0.64, 0.8, a))); // it surges a second time
  sky(F, t, { at: [640, 330], glow: 1, cam });
  F.cels((P) => { P.with(away(625), () => city(P, t, 0, 590)); P.fill([[-90, -90, 1], [1370, -90, 1], [1370, 810, 1], [-90, 810, 1]], { col: "#180a40", a1: 0.36, wob: 0 }); }, cam);
  deck(F, t, 640, 0, cam);
  const L = { x: 640, y: 330 - 40 * a, rx: 250 + 700 * outCubic(a * 1.1), ry: 60 + 150 * outCubic(a * 1.1), h: 0 };
  F.cels((P) => { boil(P, t); cord(P, L, 1, false, t, { w: 6, glow: 0.5 }); }, cam);
  F.sky("PILLAR", { t, b: [640, W * 0.8, 668, 0], k: 0.7, ...cam, blend: "add" });
  // the water thrown up round the foot: a crown of sheets that curl over, the far ones first, drops flung off their lips
  const crown = (P, front) => {
    const h = Math.sin(Math.PI * clamp(0.14 + a * 0.6));
    for (let i = 0; i < 11; i++) {
      const an = (i / 11) * 6.283 + 0.14, sn = Math.sin(an), cs = Math.cos(an);
      if (sn > 0 !== front) continue;
      const R = 150 + 220 * outCubic(a * 1.2), x = 640 + cs * R, y = 668 + sn * R * 0.17, tall = (80 + 100 * hash(i)) * h * (front ? 0.55 : 1), side = cs < 0 ? -1 : 1, out = side * (0.25 + 0.6 * Math.abs(cs)) * tall, b = 58 + 34 * hash(i + 4);
      // a sheet of water: wide at the foot, bowed outward, its lip torn into points
      const at0 = (u, v, c) => [x + u * b * (side > 0 ? 1 : -1) + out * v * v, y - tall * v * (1 + 0.1 * hash(i * 9 + Math.round(u * 8))), ...(c ? [1] : [])];
      const q = [at0(-1.25, -0.04, 1), at0(-0.6, 0.24), at0(-0.42, 0.66), at0(-0.5, 0.96), at0(-0.16, 0.86), at0(0.3, 0.98), at0(0.82, 1.16, 1), at0(0.66, 0.86), at0(0.84, 0.56), at0(0.8, 0.26), at0(1.3, -0.04, 1)];
      P.fill(q, { col: "#ffe2d2", col2: "#7a48a8", grad: [x + out * 0.6, y - tall, x, y], hard: 0.7, ink: "#54308f", inkW: 2, rim: "#fff6da", rimW: 6 });
      P.fill([at0(-1.4, -0.1), at0(-0.62, 0.3), at0(-0.3, 0.72), at0(-0.1, 0.56), at0(-0.2, 0.3), at0(0.1, -0.1)], { clip: q, col: "#54308f" });
      for (const [u, v] of [[-0.02, 0.9], [0.56, 1.06]]) P.line([at0(u * 0.5, 0.12), at0(u * 0.8, v * 0.5), at0(u, v * 0.88)], [0, 6, 0], "#fff6da", { clip: q });
      for (let k = 0; k < 3; k++) {
        const go = 0.5 + 0.9 * hash(i * 7 + k) + a * 0.9, px = x + out * (0.9 + go * 0.55) + side * 16 * k, py = y - tall * (1.34 - go * 0.42 + go * go * 0.4) - 18 * k * h;
        const vx = out * 0.55, vy = -tall * (go - 0.42), n = Math.hypot(vx, vy) || 1, r = (13 - 2.5 * k) * h, len = r * 3.6;
        const tail = (m) => [px - (vx / n) * len * m, py - (vy / n) * len * m];
        const drop = ribbon([tail(1.3), tail(0.5), tail(0.12), tail(-0.12)], [0, r * 0.8, r * 1.3, 0], 6);
        P.fill(drop.poly, { col: "#ffdccb", col2: "#8a4ea6", grad: [px - r, py - r, px + r, py + r], hard: 0.7, ink: INK, inkW: 1.8 });
      }
    }
  };
  const ring = (P, u, front) => {
    if (u <= 0 || u >= 1) return;
    const R = 90 + 700 * outCubic(u), half = Array.from({ length: 24 }, (_, i) => { const an = (front ? 0 : Math.PI) + (i / 23) * Math.PI, j = 1 + 0.06 * (hash(i + Math.floor(t * 12)) - 0.5); return [640 + Math.cos(an) * R * j, 668 + Math.sin(an) * R * 0.17 * j]; });
    P.line(half, [34 * (1 - u), 34 * (1 - u)], INK, { wob: 0 }); P.line(half, [24 * (1 - u), 24 * (1 - u)], "#ffc23c", { wob: 0 }); P.line(half, [9 * (1 - u), 9 * (1 - u)], HOT, { wob: 0 });
  };
  // the column: tongues of flame that climb it, a dark orange layer behind a bright one, round a white core
  const tongues = (P, w, col, rise, n, seed, out, inkW) => {
    for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
      const k = i * 2 + (side > 0 ? 1 : 0) + seed, run = 860 / n, y = 700 - ((i * run + twos(t) * rise + hash(k) * run * 0.7) % 860), L = 120 + 110 * hash(k + 3);
      const flare = 1 + 0.5 * Math.max(0, (y - 420) / 250) ** 2, x = 640 + side * w * flare, reach = w * out * (0.5 + 0.8 * hash(k + 9));
      const q = ribbon([[x - side * w * 0.5, Math.min(668, y + L * 0.6)], [x + side * reach * 0.15, y], [x + side * reach * 0.75, y - L * 0.42], [x + side * reach * 0.6, y - L]], [0, w * 0.62, w * 0.3, 0], 14);
      P.fill(q.poly, { col, ink: "#3a0f3c", inkW, wob: 2 });
    }
  };
  const column = (P, w, col, inkW) => {
    const side = (s) => Array.from({ length: 27 }, (_, i) => { const y = -90 + i * 30; return [640 + s * w * (1 + 0.7 * Math.max(0, (y - 420) / 250) ** 2 + 0.3 * Math.max(0, (260 - y) / 350) + 0.11 * Math.sin(y * 0.043 + twos(t) * 26 + s)), Math.min(668, y)]; });
    P.fill([...side(-1), ...side(1).reverse()], { col, ink: "#3a0f3c", inkW, wob: 2 });
  };
  // the deck's own stones, torn up and hung in the pull of the column, never across him
  const stones = (P, front) => {
    for (let i = 0; i < 18; i++) {
      if ((i % 3 === 0) !== front) continue;
      const side = i % 2 ? 1 : -1, up = outCubic(clamp(a * 1.1 - 0.3 * hash(i + 5))), r = (20 + 34 * hash(i + 7)) * (front ? 1.35 : 1) * ramp(0, 0.12, a);
      if (r < 1) continue;
      const x = 640 + side * (245 + 350 * hash(i + 1) + 30 * a), y = 690 - (50 + (front ? 170 : 470) * hash(i + 2)) * up - 45 * a, spin = 6 * hash(i) + a * (hash(i + 4) - 0.5) * 3;
      // broken paving: no two sides alike, the face toward the column burning, crumbs falling off it
      const q = Array.from({ length: 7 }, (_, j) => { const an = spin + j * 0.898 + 0.5 * hash(i * 3 + j), k = r * (0.5 + 0.95 * hash(i * 7 + j)); return [x + Math.cos(an) * k * 1.35, y + Math.sin(an) * k * 0.8, 1]; });
      P.fill(q, { col: "#3b2270", ink: INK, inkW: 3.4, rim: "#ffd27a", rimW: 7, rimDir: [-side, 0.5], wob: 0 });
      P.fill([[x - side * r * 2, y - r * 0.1, 1], [x + side * r * 0.2, y + r * 0.15, 1], [x - side * r * 0.3, y + r * 2, 1], [x - side * r * 2, y + r * 2, 1]], { clip: q, col: "#c85c3c" });
      P.line([q[1], [x, y, 1], q[4]], [0, 3, 0], INK, { clip: q, wob: 0 });
      for (let j = 0; j < 3; j++) { const cx = x + (j - 1) * r * 0.8, cy = y + r * (1.2 + 1.5 * hash(i + j * 5)), m = r * (0.24 - 0.05 * j); P.fill([[cx - m, cy, 1], [cx + m * 0.4, cy - m, 1], [cx + m, cy + m * 0.6, 1]], { col: "#e8763a", ink: INK, inkW: 1.8, wob: 0 }); }
    }
  };
  F.cels((P) => {
    boil(P, t);
    const jag = (s) => [[640, 120 + 60 * s], [640 + s * 210, 40], [640 + s * 300, 190], [640 + s * 520, 60]];
    for (const s of [-1, 1]) strikes(P, t, [[jag(s)[0], jag(s)[1], 6], [jag(s)[1], jag(s)[2], 4], [jag(s)[2], jag(s)[3], 3]], 0.65);
    cord(P, L, 1, true, t, { w: 7, glow: 0.6 });
    ring(P, a * 0.95, false); ring(P, (a - 0.45) * 1.1, false);
    if (W > 4) {
      tongues(P, W, "#d84a1a", 760, 6, 1, 1.5, 0);
      column(P, W, "#f8761c", 3);
      tongues(P, W * 0.7, "#ffa81e", 1150, 6, 41, 0.9, 0);
      column(P, W * 0.64, "#ffd85a", 0);
      column(P, W * 0.3, [1.6, 1.5, 1.25], 0);
      for (let i = 0; i < 30; i++) {
        const x = 640 + (hash(i + 11) - 0.5) * 1.8 * W, y = 760 - ((hash(i + 2) * 920 + twos(t) * 1700) % 920), L = 80 + 150 * hash(i + 6);
        P.line([[x, y], [x, y - L]], [0, 6, 0], i % 3 ? "#c2410f" : HOT, { wob: 0 });
      }
    }
    stones(P, false);
    crown(P, false);
    P.with(away(760), () => frontTowers(P, t, 0));
    P.fill(poly([[430, 690], [540, 664], [720, 668], [850, 692], [790, 734], [690, 722], [646, 790], [590, 728], [486, 736]]), { col: "#0c0824", ink: INK, inkW: 3, rim: "#ffc457", rimW: 8, rimDir: [0, -1] });
    ring(P, a * 0.95, true); ring(P, (a - 0.45) * 1.1, true);
  }, cam);
  F.cels((P) => {
    const gather = smooth(13.36, 13.56, d), surge = outBack(ramp(13.63, 13.75, d));
    const fig = { t: d, expr: "shout", arm: mix(mix(0.9, 0.1, gather), 1.12, surge), swing: -0.12 * surge, reach: surge > 0.5 || gather < 0.5, wind: 2.6 + 1.5 * Math.exp(-a * 3) - 1.2 * gather + 3 * surge, at: [640, 752], h: 660, loop: 1, rim: "#fff0c0", jaw: mix(mix(1.1, 0.35, gather), 1.2, surge), open: 1 - 0.95 * gather * (1 - surge), yaw: mix(mix(-0.3, 0.18, gather), -0.12, surge), pitch: mix(mix(-0.26, 0.26, gather), -0.22, surge), roll: 0.1 * gather * (1 - surge) };
    // every solid part once more in fat ink underneath: a heavy rim round him, so the light stays behind
    // the whole body tips about his feet: back from the blast, down under it, then up into it
    const tip = mix(mix(-0.13, 0.02, gather), 0.06, surge), c = Math.cos(tip), sn = Math.sin(tip);
    P.with((x, y) => [640 + (x - 640) * c - (y - 752) * sn, 752 + (x - 640) * sn + (y - 752) * c], () => P.with(act(t, { foot: 752, top: 150, snap: 4, wind: 0, keys: [[0, -0.07, 0.07, 0], [13.14, -0.03, 0.01, 0], [13.42, -0.07, 0.13, -0.03], [13.66, 0.08, -0.08, 0.03], [13.98, 0.02, 0, 0]] }), () => {
      C.figure(under(P), { ...fig, halo: false });
      boil(P, t);
      C.figure(P, fig);
      if (d >= 13.62 && d < 13.71) armSmear(P, 0.1, 1.05, { at: fig.at, h: fig.h, swing: -0.12 });
    }));
    crown(P, true);
    stones(P, true);
    burst(P, a, 640, 660, 44, 800, "#ffd860", 81);
    burst(P, a - 0.5, 640, 660, 30, 700, "#fff0c0", 33);
  }, cam);
  F.sky("EMBERS", { t, a: "#ffb040", k: 1.3, blend: "add" });
  return { bloom: 0.72, flash: a < 0.02 ? 0.8 : 0, flashC: [1, 0.93, 0.7], fringe: 0.018 };
}

// the lens itself gives: rays from the strike, then one crack runs all the way round and closes, at the bottom
// two looks: the staff coming down as he turns to face it, then from below and to the side, the loop closing round his whole head
const VIEW = [{ strike: [1010, 200], c: [1000, 235], r: 190, bend: 40 }, { strike: [1150, 80], c: [640, 372], r: 334, bend: 26 }];
const viewAt = (t) => VIEW[t < CUT2 ? 0 : 1];
const raysRun = (t) => (t < CUT2 ? 0.55 * outCubic(ramp(LENS, CUT2, t)) : mix(0.4, 1, ramp(CUT2, CLOSE + 0.2, t)));
const loopRun = (t) => smooth(CUT2 + 0.04, CLOSE, t);
const glass = (F, t, v, rays, loop, fall, blend) => F.sky("GLASS", { t, tex: F.pane, a: [v.r, v.c[0], v.c[1]], aa: v.bend, b: [v.strike[0], v.strike[1], rays, fall], k: loop, ...(blend && { blend }) });
const HOOP = { x: 640, y: 500, rx: 470, ry: 190, h: 0 };
function lensBack(F, t) {
  const a = t - LENS, near = t >= CUT2;
  sky(F, t, { at: near ? [640, 200] : [430, 260], glow: 0.55 * Math.exp(-a * 0.8) + 0.15, cam: { x: 640, y: 360, zoom: near ? 1.6 : 1.15, roll: near ? 0.12 : -0.05 } });
  F.cels((P) => { tower(P, 1090, 820, 130, 420, PALE[0].mid, { seed: 91, t }); tower(P, near ? 140 : 1240, 780, near ? 130 : 60, near ? 380 : 260, PALE[0].far, { seed: 17, t, detail: 0.4 }); }, { roll: -0.05 });
  if (!near) F.sky("PILLAR", { t, b: [930, 46 * (1 - smooth(0, 0.8, a)) + 6, 800, 0], k: 1 - 0.8 * smooth(0.1, 0.8, a), blend: "add" });
}
function lensHero(F, t) {
  const d = twos(t), near = t >= CUT2;
  if (near) {
    // low and three quarters: a gather with the eyes shut while the line comes round, they snap open as it meets itself
    const u = ramp(CUT2, SHAT, t), snap = outBack(ramp(CLOSE, CLOSE + 0.14, d)), shut = d >= CLOSE - 0.2 && d < CLOSE, hold = smooth(CUT2 + 0.05, CLOSE - 0.1, d);
    const back = smooth(CUT2 + 0.1, CLOSE - 0.1, t);
    const cam = { x: mix(700, 656, back), y: mix(300, 344, back), zoom: mix(2.0, 1.02, back) + 0.12 * snap - 0.04 * u, roll: mix(0.14, 0.07, back) };
    const p = 0.5 * loopRun(t), flat = (front) => F.cels((P) => { boil(P, t); cord(P, HOOP, p, front, t, { w: 15 }); });
    flat(false);
    F.cels((P) => { boil(P, t); P.with(act(t, { foot: 820, top: 60, snap: 5, keys: [[0, 0.04, 0, 0], [14.9, -0.05, 0.06, 0], [15.27, 0.07, -0.04, 0], [15.55, 0.01, 0.01, 0]] }), () => C.figure(P, { t: d, expr: t < CLOSE ? "calm" : "power", open: shut ? 0.03 : t < CLOSE ? 0.7 : mix(0.4, 1, snap), grin: smooth(CLOSE + 0.1, CLOSE + 0.3, d), look: [-3, -1], body: true, halo: false, arm: mix(0.1, 0.4, snap), wind: 2.2 + 1.6 * snap, glow: 1 + 0.8 * Math.exp(-Math.max(0, t - CLOSE) * 4) * (t >= CLOSE), yaw: mix(0.36, 0.06, snap), pitch: mix(0.16 * hold, -0.14, snap), roll: mix(-0.1 * hold, 0.06, snap) })); }, cam);
    flat(true);
  } else {
    // the fork comes down from the sky as his face comes round to the lens
    const u = outCubic(ramp(LENS + 0.04, CUT2, d)), cam = { x: mix(690, 775, u), y: mix(290, 345, u), zoom: mix(0.94, 1.16, u), roll: mix(-0.13, -0.04, u) };
    F.cels((P) => {
      boil(P, t);
      P.with(act(t, { foot: C.FEET, top: 60, snap: 5, keys: [[0, -0.07, -0.02, 0], [14.5, 0.06, 0.07, 0], [14.68, -0.01, 0.02, 0]] }), () => C.figure(P, { t: d, expr: u < 0.45 ? "shout" : "calm", jaw: 1 - 1.4 * u, open: 0.95, arm: mix(1, 0.12, u), wind: mix(4.2, 2, u), yaw: mix(0.44, 0, u), pitch: mix(-0.16, 0.1, u), roll: mix(-0.14, 0.03, u), loop: 1, glow: mix(1.8, 1.1, u) }));
    }, cam);
  }
  F.sky("EMBERS", { t, a: "#ffb040", k: 0.8, blend: "add" });
}
// the biggest pieces come away and go past the lens, outward from his face
function flung(P, a) {
  const u = ramp(0.08, 0.47, a);
  if (a < 0.084 || u >= 1) return;
  for (let i = 0; i < 11; i++) {
    const an = i * 0.571 + 0.35 * hash(i + 3), r = 370 + 90 * hash(i) + 520 * u * u * (0.6 + 0.8 * hash(i + 9)), k = (0.55 + 0.75 * hash(i + 5)) * (0.75 + 2.1 * u);
    const x = 640 + Math.cos(an) * r * 1.3, y = 372 + Math.sin(an) * r * 0.82, spin = 6 * hash(i + 1) + u * (hash(i + 7) - 0.5) * 5, c = Math.cos(spin) * k, s = Math.sin(spin) * k;
    const q = [[-62, -30], [18, -58], [74, 8], [6, 16], [-28, 52]].map(([px, py]) => [x + px * c - py * s, y + px * s + py * c, 1]);
    P.fill(q, { col: "#2c1766", col2: i % 2 ? "#8d6ce0" : "#d8683c", grad: [q[0][0], q[0][1], q[2][0], q[2][1]], hard: 0.6, a1: 0.88, ink: INK, inkW: 4, rim: "#f4ecff", rimW: 4 + 3 * k, wob: 0 });
    P.line([q[0], q[2]], [0, 3 * k, 0], "#cbb8ff", { clip: q, wob: 0 });
  }
}
function intoPane(F, paint) {
  const main = F.paint, jolt = F.jolt;
  F.paint = F.pane; F.jolt = [0, 0]; F.g.clear(F.pane, [0, 0, 0, 1]);
  paint();
  F.paint = main; F.jolt = jolt;
}
function sLens(F, t) {
  const a = t - LENS, v = viewAt(t), turn = loopRun(t), bottom = [HOOP.x, HOOP.y + HOOP.ry];
  if (a < 0.084) { // the hit, drawn: ink on paper and then reversed, with the cracks already in it
    const [ink, paper] = a < 0.042 ? ["#120a26", "#f6efff"] : ["#f6efff", "#120a26"];
    F.cels((P) => {
      P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: paper });
      const [x, y] = v.strike;
      for (let i = 0; i < 17; i++) {
        const an = (i / 17) * 6.283 + 0.75 * (hash(i + 40) - 0.5), L = 600 + 700 * hash(i + 2), pts = [0, 0.14, 0.3, 0.55, 1].map((u, j) => [x + Math.cos(an) * L * u + (hash(i * 9 + j) - 0.5) * 70 * u, y + Math.sin(an) * L * u + (hash(i * 5 + j) - 0.5) * 70 * u, 1]);
        P.line(pts, [30, 1], paper, { wob: 0 }); P.line(pts, [18, 0], ink, { wob: 0 });
      }
      // broken rings, no two chords the same length or the same way out
      for (const [R, n] of [[62, 7], [150, 9], [310, 11]]) for (let i = 0; i < n; i++) {
        if (hash(i * 3 + R) < 0.25) continue;
        const end = (j) => { const an = ((j + 0.7 * (hash(j + R) - 0.5)) / n) * 6.283, r = R * (0.6 + 0.9 * hash(j * 7 + R)); return [x + Math.cos(an) * r, y + Math.sin(an) * r, 1]; };
        const chord = [end(i), end(i + 1)];
        P.line(chord, [15, 9], paper, { wob: 0 }); P.line(chord, [7, 4], ink, { wob: 0 });
      }
      P.with(at(420, 1010, 1100 / 1420), () => C.card(P, ink, paper, { expr: "shout", arm: 1, wind: 2.4, jaw: 1.1, loop: 1, k: 1100 / 1420 }));
    });
    return { grain: 0.05, bloom: 0.1, vig: 0 };
  }
  intoPane(F, () => lensBack(F, t));
  glass(F, t, v, raysRun(t), 0, 0);
  lensHero(F, t);
  F.cels((P) => {
    flash(P, v.strike[0], v.strike[1], 90 * Math.exp(-a * 3) + 10, Math.exp(-a * 2.4));
    const head = loopAt(HOOP, turn * Math.PI * 2);
    if (turn > 0 && turn < 0.999) knot(P, head, 13, t, 111);
    if (t > CLOSE) { flash(P, bottom[0], bottom[1], 90, Math.exp(-(t - CLOSE) * 4)); burst(P, t - CLOSE, bottom[0], bottom[1], 30, 420, "#ffe0a0", 7); knot(P, bottom, 14 + 16 * Math.exp(-(t - CLOSE) * 6), t, 17); }
    burst(P, a, v.strike[0], v.strike[1], 30, 640, "#e8e0ff", 71);
    flung(P, a);
  });
  const two = t - CUT2;
  return { bloom: 0.95, flash: (a >= 0.084 && a < 0.12) || (two >= 0 && two < 0.042) ? 0.5 : 0, fringe: 0.014 + 0.03 * Math.exp(-a * 4), zoomBlur: two >= 0 ? 0.08 * Math.exp(-two * 14) : 0, zoomAt: [0.5, 0.55] };
}

// daylight: the pane falls in pieces and the island is behind it, with the warden standing where the pup sat
const hero = (P, t, o = {}) => P.with(at(FEET[0], FEET[1] + 6, 330 / 1420), () => {
  const e = outBack(ramp(SHAT + 0.2, SHAT + 0.48, twos(t)));
  P.with(act(t, { foot: C.FEET, top: 60, snap: 4, keys: [[0, -0.05, -0.04, 0], [SHAT + 0.18, 0.03, 0.12, 0], [SHAT + 0.4, -0.02, -0.02, 0]] }), () => C.figure(P, { t: twos(t), expr: "calm", arm: mix(0.5, 0, e), swing: mix(-0.3, 0, e), wind: mix(3.2, 1, e), roll: mix(-0.14, 0.03, e), loop: 1, ...o }));
});
function sShatter(F, t) {
  const a = t - SHAT;
  if (a < 0.8) intoPane(F, () => { lensBack(F, SHAT); lensHero(F, SHAT); });
  const v = VIEW[1];
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
  F.cels((P) => hero(P, t, { grin: smooth(SHAT + 0.5, SHAT + 0.7, twos(t)) * 0.8 }));
  if (a < 0.8) glass(F, t, { ...v, bend: 0 }, 1, 0, a, "over");
  const k = 1 - smooth(0.2, 0.9, a);
  return { bloom: 0.5 * k, vig: 0.4 * k, grain: 0.03 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: 1.05 - 0.3 * k, flash: a < 0.042 ? 0.55 : 0, flashC: [0.95, 0.92, 1] };
}

// back: the cloak tears off in big scraps, the mane draws in, the pup's round head comes up under it, and a ring closes
function sBack(F, t) {
  const a = t - BACK, d = twos(t), shrink = inCubic(ramp(0.12, 0.45, a)), gone = smooth(0.34, 0.47, a), b = d - BACK;
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
  const L = { x: FEET[0], y: FEET[1] - 46, rx: 170 - 90 * shrink, ry: 44 - 20 * shrink, h: 0 };
  const ring = (P, front) => cord(P, L, ramp(-0.1, 0.3, a), front, t, { w: 5 * (1 - gone), glow: 1 - gone });
  F.cels((P) => {
    boil(P, t);
    if (gone < 1) ring(P, false);
    if (b < 0.1) hero(P, t, { grin: 0.8 });
    else if (b < 0.22) morph(P, FEET[0], FEET[1] + 4, 1.45, 0.9, d, { cloak: false, sweep: true });
    else if (b < 0.34) morph(P, FEET[0], FEET[1] + 2, 1.25, 0.45, d, { cloak: false, sweep: true });
    else if (b < 0.46) morph(P, FEET[0], FEET[1], 1.12, 0.12, d, { sweep: true });
    if (gone < 1) ring(P, true);
    scraps(P, FEET[0], PUP[1] - 20, a - 0.1, ["#5840b0", "#43309c", "#b32e56"], 9, 3);
    scraps(P, FEET[0], PUP[1] - 40, a - 0.34, ["#ee5d2c", "#ff9038", "#ffc23c"], 10, 40);
    // one thin ring runs out from his feet: the loop letting go, never over him
    const out = ramp(0.54, 0.74, a);
    if (out > 0 && out < 1) { const R = 70 + 220 * outCubic(out), ringOut = oval(FEET[0], FEET[1] - 12, R, R * 0.28, 48); P.line(ringOut.concat([ringOut[0]]), [7 * (1 - out), 7 * (1 - out)], "#ffc23c", { wob: 0, cut: oval(PUP[0], PUP[1], 52, 46, 24) }); }
  });
  const k = 1 - smooth(0.4, 0.82, a);
  return { bloom: 0.5 * k, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 - 0.25 * k };
}

const sClean = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 }; };

const SHOTS = [[0, sDock], [1.3, sChange], [2.9, sEyes], [4.0, sRaise], [CRANE, sCrane], [8.0, sOther], [9.4, sTwice], [12.3, sShout], [13.0, sPillar], [LENS, sLens], [SHAT, sShatter], [BACK, sBack], [BACK + 0.85, sClean]];
const HITS = [[1.3, 30, 0.2], [2.34, 16], [3.25, 7], [8.0, 26, 0.2], [9.62, 9], [11.5, 28, 0.2], [12.1, 14], [12.42, 34, 0.25], [13.0, 26, 0.3], [13.64, 22], [LENS, 36, 0.2], [CUT2, 12], [CLOSE, 14], [SHAT, 20]];
// the meteor's two drawings end as the world turns at 8.0; the pane has its own drawn frames, so it only gets the shock
const STRIKES = [
  { t: 8.0 - 2 / 24, x: 650, y: 110, k: 1.15, col: "#ffc23c", ink: "#160a30", cut: 0.42 },
  { t: LENS, x: 1010, y: 200, k: 1.25, col: "#e8e0ff", ink: "#120a26", flat: 0, chips: 22, lines: 0 },
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  // the stillness and the return are unshaken
  F.jolt = (t > 12.2 && t < 12.3) || t >= SHAT + 0.6 ? [0, 0] : shake(t, HITS);
  // the shot keeps its own radial blur: the one a strike adds would smear the drawn frames
  const look = SHOTS[i][1](F, t);
  F.end({ t, ...look, ...strike(F, t, STRIKES), zoomBlur: look.zoomBlur ?? 0 });
}
