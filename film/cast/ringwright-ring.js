// The giant form: a loop of written information that turns, closes and freezes. And the air it lives in.
import { glsl } from "../gl.js";
import { hash } from "./seal-head.js";
import { INK } from "./ringwright-hands.js";
import { glyph, GLYPH } from "./ringwright-script.js";

// close 0..1 shuts the gap, freeze 0..1 grows ice off the closed loop. shape 0..1 is how far the loop still is from a circle: its
// lobes crawl with t and are gone at 0. inner: how many loops turn inside it. tilt squashes it into perspective. part: "all",
// "back" | "front" (round a figure) or "left" | "right" (the two half-rings of the clap). Freeze the turning by passing a constant t.
export function ring(P, o = {}) {
  const { x = 640, y = 360, r = 260, t = 0, close = 0, freeze = 0, tilt = 1, roll = 0, w = r * 0.13, part = "all", shape = 0, inner = 0, cut } = o;
  const gap = (1 - close) * 1.5, from = -1.571 + gap / 2 + t * 0.5 * (1 - close), span = 6.283 - gap;
  const c = Math.cos(roll), s = Math.sin(roll);
  const warp = (a) => 1 + shape * (0.17 * Math.sin(3 * a + t * 2.3) + 0.1 * Math.sin(5 * a - t * 3.4));
  const at = (a, rr) => { const k = rr * warp(a), u = k * Math.cos(a), v = k * Math.sin(a) * tilt; return [x + u * c - v * s, y + u * s + v * c]; };
  // part: "back" or "front" halves, so a tilted ring can pass round a figure
  const keep = (a) => (part === "all" ? true : part === "left" || part === "right" ? (Math.cos(a) < 0) === (part === "left") : (Math.sin(a) > 0) === (part === "front"));
  const arc = (rr, width, col, opt = {}) => { let run = []; const flush = () => { if (run.length > 1) P.line(run, [width, width], col, { wob: 0, cut, ...opt }); run = []; }; for (let i = 0; i <= 72; i++) { const a = from + (span * i) / 72; if (keep(a)) run.push(at(a, rr)); else flush(); } flush(); };
  arc(r, w * 2.6, [0.1, 0.9, 0.8], { add: 1, soft: w * 1.4, a1: 0.3 + 0.2 * close });
  arc(r, w + Math.min(7, w), INK);
  arc(r, w, w < 9 ? "#2fc4ae" : "#0b4c52");
  arc(r + w * 0.43, w * 0.14, [0.8, 2, 1.8]);
  arc(r - w * 0.43, w * 0.1, "#e6d2ae");
  // the script set into the band: the loop is made of writing
  const n = Math.min(120, Math.floor((6.283 * r) / (w * 0.68)));
  for (let i = 0; i < n; i++) {
    const a = from + (span * (i + 0.5)) / n, k = hash(i * 3 + 1);
    if (!keep(a) || w < 6) continue;
    const [gx, gy] = at(a, r);
    glyph(P, gx, gy, w * 0.64, a + roll + 1.571, k * 997, k > 0.82 ? [2.3, 1.55, 0.45] : [0.85, 2.0, 1.8], Math.max(1.1, w * 0.085), { cut });
  }
  if (close < 0.98) for (const a of [from, from + span]) if (keep(a)) P.fill(Array.from({ length: 8 }, (_, i) => { const k = i % 2 ? w * 0.3 : w * 1.1; return [...at(a + (Math.cos(i * 0.785) * k) / r, r + Math.sin(i * 0.785) * k), 1]; }), { col: [2.4, 1.9, 0.9], ink: INK, inkW: 2, wob: 0 });
  // counters that ride outside the band, each dragging its own trace
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566 + t * (0.9 + 0.25 * i) * (1 - close), R = r + w * (1.2 + 0.25 * (i % 3));
    if (!keep(a)) continue;
    P.line([0, 1, 2, 3, 4].map((j) => at(a - 0.11 * (4 - j), R)), [0, w * 0.22], [1.2, 2, 1.8], { wob: 0 });
    P.fill([0, 1, 2, 3, 4, 5].map((j) => at(a + (Math.cos(j * 1.047) * w * 0.2) / R, R + Math.sin(j * 1.047) * w * 0.2)), { col: "#d99c31", ink: INK, inkW: 1.8, wob: 0 });
  }
  // loops inside the loop, each turning against the one that holds it
  if (inner > 0) ring(P, { ...o, r: r * 0.68, w: w * 0.7, inner: inner - 1, t: -t * 1.5 - 1, shape: shape * 1.25, freeze: freeze * 0.7 });
  if (freeze > 0) for (let i = 0; i < 44; i++) {
    const a = from + (span * i) / 44 + 0.05 * hash(i), k = hash(i + 60), out = i % 3 ? 1 : -1, L = w * (0.5 + 2.2 * k * k) * freeze * (out > 0 ? 1 : 0.5);
    if (!keep(a)) continue;
    const base = r + out * w * 0.5, lean = 0.06 * (hash(i + 80) - 0.5);
    P.fill([[...at(a - 0.04, base), 1], [...at(a + lean, base + out * L), 1], [...at(a + 0.04, base), 1], [...at(a, base - out * w * 0.25), 1]], { col: "#e8fffb", col2: "#5cc8d8", grad: [...at(a - 0.04, base), ...at(a + 0.04, base)], hard: 1, ink: INK, inkW: 1.6, wob: 0 });
  }
}

// F.shader("RINGSKY", RINGSKY); F.sky("RINGSKY", { t, a: "#11a39c", b: [cx, cy, radius, close], k })
export const RINGSKY = GLYPH + glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x), R = max(uB.z, 1.), n = fbm(p * .006 + vec2(uT * .04, 0.));
  vec3 col = mix(uA.rgb * .42, vec3(.008, .035, .024), smoothstep(R * .7, R * 2.5, r + 200. * (n - .5)));   // green-black void
  col = mix(col, vec3(.006, .030, .026), smoothstep(R * 1.05, R * .55, r));                 // the dark heart, for whatever stands in it
  float v = ridge(vec2(abs(a) * 2.2 + 1.4 * fbm(p * .004), r * .0045 - uT * .05));              // torn light streaming inward
  col += uA.rgb * smoothstep(.55, .95, v) * smoothstep(R * .9, R * 1.8, r) * .5;
  float band = floor(r / 24.), h = hash(vec2(band, 4.));                                   // the flood: rows of writing on circles
  float cnt = floor((band + .5) * 8.6), cell = (a / 6.2832 + .5) * cnt + uT * (h - .5) * 5.;
  vec2 q = vec2((fract(cell) - .5) * 1.25, (fract(r / 24.) - .5) * 1.3);
  float on = glyph(q, mod(floor(cell), cnt) * 7.1 + band) * step(.3, hash(vec2(floor(cell / 5.), band)));
  col += mix(vec3(.55, 1., .92), vec3(1., .72, .3), step(.76, h)) * on * step(.4, h) * smoothstep(R * 1.04, R * 1.3, r) * (.14 + .45 * n) * uK;
  float shut = step(fract((a + 1.5708) / 6.2832), .76 + .24 * uB.w);
  col += vec3(.5, 1., .9) * (exp(-abs(r - R) / 5.) * .9 + exp(-abs(r - R) / 46.) * .35) * shut * uK;
  col += vec3(.7, 1., .95) * exp(-abs(r - R * 1.42) / 2.) * .35 * uK;
  for (int l = 0; l < 2; l++) {                                                            // lines of writing racing outward
    float N = l == 0 ? 34. : 18., sec = floor(a * N / 6.2832), k = hash(vec2(sec, 11. + float(l)));
    float depth = log(r + 40.) * (l == 0 ? 9. : 6.) - uT * (6. + 8. * k) * (1. + float(l));
    vec2 q2 = vec2((fract(a * N / 6.2832) - .5) * 1.5, (fract(depth) - .5) * 1.25);
    float run = step(.55, fract(depth * .09 + k * 7.)), g2 = glyph(q2.yx, floor(depth) * 3.7 + sec);
    float trail = smoothstep(.07, 0., abs(q2.x)) * step(.45, fract(depth * .09 + k * 7.)) * (1. - run) * .5;
    col += mix(vec3(1., .62, .28), vec3(.45, 1., .85), step(.5, hash(vec2(sec, 2.)))) * (g2 * run + trail) * smoothstep(R * 1.2, R * 2., r) * (l == 0 ? .45 : .8) * uK;
  }
  vec2 g = floor(p / 23.); vec2 s = (p / 23. - g - .5 - (hash2(g) - .5) * .7) * 23.;       // stars, four-pointed
  if (hash(g + 3.) > .9) col += vec3(.9, 1., .95) * max(0., 1. - (abs(s.x) + abs(s.y)) / (2. + 5. * hash(g))) * (.4 + .6 * sin(uT * 3. + hash(g) * 30.));
  col *= .86 + .28 * fbm9(p * vec2(.012, .045));                                           // dry brush
  o = vec4(col, 1);
}`;
