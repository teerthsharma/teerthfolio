// The giant form: a loop of written information that turns, closes and freezes. And the air it lives in.
import { glsl } from "../gl.js";
import { hash } from "./seal-head.js";
import { INK } from "./ringwright-hands.js";

// close 0..1 shuts the gap, freeze 0..1 grows ice off the closed loop. shape 0..1 is how far the loop still is from a circle: its
// lobes crawl with t and are gone at 0. inner: how many loops turn inside it. tilt squashes it into perspective. part: "all",
// "back" | "front" (round a figure) or "left" | "right" (the two half-rings of the clap). Freeze the turning by passing a constant t.
export function ring(P, o = {}) {
  const { x = 640, y = 360, r = 260, t = 0, close = 0, freeze = 0, tilt = 1, roll = 0, w = r * 0.13, part = "all", shape = 0, inner = 0 } = o;
  const gap = (1 - close) * 1.5, from = -1.571 + gap / 2 + t * 0.5 * (1 - close), span = 6.283 - gap;
  const c = Math.cos(roll), s = Math.sin(roll);
  const warp = (a) => 1 + shape * (0.17 * Math.sin(3 * a + t * 2.3) + 0.1 * Math.sin(5 * a - t * 3.4));
  const at = (a, rr) => { const k = rr * warp(a), u = k * Math.cos(a), v = k * Math.sin(a) * tilt; return [x + u * c - v * s, y + u * s + v * c]; };
  // part: "back" or "front" halves, so a tilted ring can pass round a figure
  const keep = (a) => (part === "all" ? true : part === "left" || part === "right" ? (Math.cos(a) < 0) === (part === "left") : (Math.sin(a) > 0) === (part === "front"));
  const arc = (rr, width, col, opt = {}) => { let run = []; const flush = () => { if (run.length > 1) P.line(run, [width, width], col, { wob: 0, ...opt }); run = []; }; for (let i = 0; i <= 72; i++) { const a = from + (span * i) / 72; if (keep(a)) run.push(at(a, rr)); else flush(); } flush(); };
  arc(r, w * 2.6, [0.1, 0.9, 0.8], { add: 1, soft: w * 1.4, a1: 0.3 + 0.2 * close });
  arc(r, w + 7, INK);
  arc(r, w, "#14808a");
  arc(r + w * 0.34, w * 0.2, [0.8, 2, 1.8]);
  arc(r - w * 0.38, w * 0.12, "#e6d2ae");
  // the script: blocks of unequal length set into the band
  for (let i = 0; i < 96; i++) {
    const a = from + (span * (i + 0.5)) / 96, k = hash(i * 3 + 1);
    if (!keep(a) || k < 0.18) continue;
    const da = (span / 96) * (0.25 + 0.5 * hash(i + 9)), r0 = r - w * 0.22 + w * 0.2 * hash(i + 5), h = w * (0.14 + 0.3 * k);
    P.fill([[...at(a - da / 2, r0), 1], [...at(a + da / 2, r0), 1], [...at(a + da / 2, r0 + h), 1], [...at(a - da / 2, r0 + h), 1]], { col: k > 0.8 ? [2.2, 1.6, 0.5] : [0.8, 1.9, 1.7], wob: 0 });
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
export const RINGSKY = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x), R = max(uB.z, 1.), n = fbm(p * .006 + vec2(uT * .04, 0.));
  vec3 col = mix(uA.rgb * .42, vec3(.008, .035, .024), smoothstep(R * .7, R * 2.5, r + 200. * (n - .5)));   // green-black void
  col = mix(col, vec3(.006, .030, .026), smoothstep(R * 1.05, R * .55, r));                 // the dark heart, for whatever stands in it
  float v = ridge(vec2(a * 2.2 + 1.4 * fbm(p * .004), r * .0045 - uT * .05));              // torn light streaming inward
  col += uA.rgb * smoothstep(.55, .95, v) * smoothstep(R * .9, R * 1.8, r) * .5;
  float band = floor(r / 17.), h = hash(vec2(band, 4.));                                   // the flood: rows of dashes on circles
  float cell = (a / 6.2832 + .5) * floor(14. + r * .09) + uT * (h - .5) * 3.;
  float on = step(.62, hash(vec2(floor(cell), band))) * step(fract(cell), .25 + .6 * hash(vec2(floor(cell), band + 7.)));
  float row = smoothstep(.34, .22, abs(fract(r / 17.) - .5));
  col += mix(vec3(.55, 1., .92), vec3(1., .72, .3), step(.76, h)) * on * row * step(.45, h) * smoothstep(R * 1.04, R * 1.3, r) * (.18 + .5 * n) * uK;
  float shut = step(fract((a + 1.5708) / 6.2832), .76 + .24 * uB.w);
  col += vec3(.5, 1., .9) * (exp(-abs(r - R) / 5.) * .9 + exp(-abs(r - R) / 46.) * .35) * shut * uK;
  col += vec3(.7, 1., .95) * exp(-abs(r - R * 1.42) / 2.) * .35 * uK;
  float sec = floor(a * 14. / 6.2832), k = hash(vec2(sec, 11.));                          // lines of writing racing outward
  float rr = r * .02 - uT * (3. + 5. * k) + k * 40., glyph = step(.45, hash(vec2(sec, floor(rr * 3.)))) * step(fract(rr * 3.), .7);
  float lane = smoothstep(.2, .1, abs(fract(a * 14. / 6.2832) - .5) * (.4 + r / 900.));
  col += mix(vec3(1., .62, .28), vec3(.45, 1., .85), step(.5, hash(vec2(sec, 2.)))) * glyph * lane * step(.55, fract(rr * .11 + k)) * smoothstep(R * 1.2, R * 2., r) * .75 * uK;
  vec2 g = floor(p / 23.); vec2 s = (p / 23. - g - .5 - (hash2(g) - .5) * .7) * 23.;       // stars, four-pointed
  if (hash(g + 3.) > .9) col += vec3(.9, 1., .95) * max(0., 1. - (abs(s.x) + abs(s.y)) / (2. + 5. * hash(g))) * (.4 + .6 * sin(uT * 3. + hash(g) * 30.));
  col *= .86 + .28 * fbm9(p * vec2(.012, .045));                                           // dry brush
  o = vec4(col, 1);
}`;
