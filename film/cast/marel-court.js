// The place Marel is weighed in: a ruined courtyard at dusk with its own sky and blossom, the great balance on its plinth, and the floor that breaks.
import { glsl } from "../gl.js";
import { mix, mixc } from "../painter.js";
import { outCubic } from "../fx.js";
import { hash } from "./seal-head.js";
import { balance } from "./marel-balance.js";

// uK: 0 a cold evening under the Claimant .. 1 sunrise gold. uB.x the horizon, uB.yz her sun and uB.w how hard it shoves the cloud.
// uA.rgb: x, y and radius of the hole it opens in whatever is under it (radius 0: the whole frame).
export const DUSK = glsl`
float bank(vec2 p, float i) {
  vec2 q = vec2(p.x * (.0024 + .0007 * i) + uT * (.03 + .012 * i) + i * 7.3, p.y * (.0125 + .002 * i));
  return fbm9(q + .9 * vec2(fbm(q * 1.6), fbm(q * 1.6 + 4.)));
}
void main() {
  vec2 p = sheet(); float y = clamp(p.y / max(uB.x, 1.), 0., 1.), k = uK;
  float al = uA.a;
  float edge = length(p - uA.rg) - uA.b;
  if (uA.b > 0.) al *= smoothstep(2., -2., edge);
  if (al <= 0.) discard;
  vec3 top = mix(vec3(.055, .05, .09), vec3(.13, .17, .07), k), mid = mix(vec3(.2, .15, .2), vec3(.62, .38, .08), k), low = mix(vec3(.62, .4, .3), vec3(1.05, .8, .34), k);
  vec3 c = y < .62 ? mix(top, mid, smoothstep(0., .62, y)) : mix(mid, low, smoothstep(.62, 1., y));
  vec2 d = p - uB.yz; float R = length(d) + 1.;
  vec2 s = p - d / R * uB.w * 150. * exp(-R / 620.);
  for (int j = 0; j < 3; j++) {
    float i = float(j), at = .2 + .27 * i, w = exp(-pow((s.y / max(uB.x, 1.) - at) / (.13 - .02 * i), 2.));
    float n = bank(s, i) + .2 * w - .2, b = bank(s + vec2(0., 13.), i) + .2 * w - .2;
    float m = smoothstep(.535, .545, n), lit = m * (1. - smoothstep(.535, .545, b));
    vec3 body = mix(mix(vec3(.11, .085, .14), vec3(.3, .22, .06), k), mix(vec3(.4, .24, .22), vec3(.8, .42, .08), k), i * .42);
    c = mix(c, body, m * .93);
    c = mix(c, mix(vec3(.85, .55, .42), vec3(1.2, .95, .55), k), lit);
  }
  c += uB.w * vec3(.5, .3, .05) * exp(-R / 420.);
  c *= .94 + .12 * fbm(p * vec2(.012, .11));
  if (uA.b > 0.) c = mix(c, vec3(1.25, 1.02, .6), smoothstep(-22., -19., edge));
  o = vec4(c * al, al);
}`;

// straight-edged shapes need one sample a side
const F = (P, q, o) => P.fill(q.map(([x, y]) => [x, y, 1]), { step: 999, ...o });
const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// a patch of moss: a ragged blot, darker under, never a symbol
function moss(P, x, y, rx, ry, seed, o = {}) {
  const q = (k, dy) => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283, r = 0.55 + 0.75 * hash(seed + i * 3); return [x + Math.cos(a) * rx * r * k, y + dy + Math.sin(a) * ry * r * k]; });
  F(P, q(1, 0), { col: "#3a5218", ink: "#1a2408", inkW: 1.2, ...o });
  F(P, q(0.66, -ry * 0.3), { col: "#64842a", ...o, ink: undefined });
}
// a squared stone lying about: lit top, dark side
function block(P, x, y, s, seed, c, o) {
  const a = (hash(seed) - 0.5) * 0.7, R = (u, v) => [x + (u * Math.cos(a) - v * Math.sin(a)) * s, y + (u * Math.sin(a) + v * Math.cos(a)) * s];
  F(P, [R(-1, -0.35), R(0.7, -0.45), R(1.05, 0.35), R(-0.85, 0.45)], { ...o, col: c.side });
  F(P, [R(-1, -0.35), R(-0.55, -0.8), R(0.95, -0.85), R(0.7, -0.45)], { ...o, col: c.top, ink: c.ink, inkW: 1.6 });
}
const rubble = (P, x, y, w, seed, c, o) => {
  F(P, [[x - w * 1.3, y + 4], [x, y - 2], [x + w * 1.3, y + 4], [x, y + 11]], { col: "#05040a", a1: 0.6, soft: 9 });
  for (let i = 0; i < 6; i++) block(P, x + (hash(seed + i) - 0.5) * w * 2, y - 8 * hash(seed + i + 4) * (i % 2), w * (0.14 + 0.24 * hash(seed + i + 8)), seed + i, c, o);
};

// one bay of a broken arcade: a pier laid in courses, the arch springing from it in wedge stones, the top fallen away
function arch(P, x, base, w, h, c, seed, broken) {
  const o = { ink: c.ink, inkW: 2.2, rim: c.rim, rimW: 4, rimDir: [-0.5, -0.86] };
  const pw = w * 0.22, top = base - h, spring = top + w * 0.66, r = (w - pw) / 2, cx = x + pw + r;
  // the pier
  for (let j = 0, y = base; y > spring + 4; j++, y -= 24) {
    const y1 = Math.max(spring, y - 24), j0 = 3 * (hash(seed + j) - 0.5);
    F(P, box(x + j0, y1, x + pw + j0, y), { ...o, col: j % 3 ? c.face : c.alt });
  }
  F(P, box(x - 6, spring - 8, x + pw + 6, spring + 2), { ...o, col: c.top });
  // the arch ring, stone by stone, missing from where it broke
  const n = 9, last = broken ? 4 + Math.floor(3 * hash(seed + 40)) : n;
  for (let i = 0; i < last; i++) {
    const a0 = Math.PI * (1 + i / n), a1 = Math.PI * (1 + (i + 1) / n), P0 = (a, q) => [cx + q * Math.cos(a), spring + q * Math.sin(a) * 0.95];
    F(P, [P0(a0, r), P0(a0, r + pw * 0.75), P0(a1, r + pw * 0.75), P0(a1, r)], { ...o, col: i % 2 ? c.face : c.alt });
  }
  // the wall left standing on it, in one piece, its top bitten away stone by stone
  if (!broken) {
    const out = r + pw * 0.7, ringAt = (a) => [cx + out * Math.cos(a), spring + out * Math.sin(a) * 0.95];
    const steps = Array.from({ length: 5 }, (_, i) => [x + (i * (w + 2)) / 5, top - 8 + 34 * hash(seed + i + 20)]);
    const wall = [...steps.flatMap(([u, v], i) => [[u, v], [i < 4 ? steps[i + 1][0] : x + w + 2, v]]), [x + w + 2, spring], ...Array.from({ length: 9 }, (_, i) => ringAt(Math.PI * (2 - i / 8))), [x, spring]];
    F(P, wall, { ...o, col: c.face });
    for (let i = 1; i < 5; i++) P.line([[steps[i][0], steps[i][1] + 4], [steps[i][0] + 3, steps[i][1] + 30]], [2.4, 0], c.ink, { step: 999 });
  }
  if (broken) F(P, [[x - 2, spring - 6], [x + 4, spring - 34 - 20 * hash(seed + 7)], [x + pw * 0.5, spring - 22], [x + pw + 2, spring - 40], [x + pw + 8, spring - 6]], { ...o, col: c.face });
  if (hash(seed + 3) > 0.35) moss(P, x + pw * 0.7, spring - 10, pw * 0.9, 12, seed + 5);
}

// a standing drum column: courses, flutes, one lit flank, and a head that has broken: a tipped capital or bare stone
function column(P, x, base, w, h, c, seed, o = {}) {
  const top = base - h, side = o.side ?? -1, s = { ink: c.ink, inkW: 2.8, rim: c.rim, rimW: 7, rimDir: [side, -0.3], tex: 0.45 };
  F(P, box(x - w * 0.8, base - 18, x + w * 0.8, base + 6), { ...s, col: c.face });
  F(P, box(x - w * 0.66, base - 36, x + w * 0.66, base - 16), { ...s, col: c.top });
  const head = o.capital ? [[x - w * 0.43, top + 16], [x + w * 0.43, top + 16]] : [[x - w * 0.43, top + 30], [x - w * 0.22, top + 50], [x - w * 0.04, top], [x + w * 0.16, top + 26], [x + w * 0.3, top + 4], [x + w * 0.43, top + 36]];
  const shaft = [[x - w / 2, base - 34], ...head, [x + w / 2, base - 34]];
  F(P, shaft, { ...s, col: c.face });
  const C = shaft.map(([u, v]) => [u, v, 1]), X = (u) => x + w * u * -side;
  // the far flank in shade, the near one catching her light
  F(P, box(Math.min(X(0.14), X(0.6)), top - 4, Math.max(X(0.14), X(0.6)), base - 34), { clip: C, col: c.side });
  F(P, box(Math.min(X(-0.6), X(-0.34)), top - 4, Math.max(X(-0.6), X(-0.34)), base - 34), { clip: C, col: c.lit });
  for (const u of [-0.3, -0.1, 0.12, 0.32]) { P.line([[X(u), top + 30], [X(u * 1.08), base - 36]], [2, 4.5], c.ink, { clip: C }); P.line([[X(u) + 6 * side, top + 34], [X(u * 1.08) + 6 * side, base - 38]], [1.4, 3], c.top, { clip: C }); }
  // drums: each course a little out of true, a chip gone here and there
  for (let y = base - 34 - w * 0.72, i = 0; y > top + 34; y -= w * 0.72, i++) {
    const q = [[x - w / 2, y - 3], [x, y + 9 + 3 * hash(seed + i)], [x + w / 2, y - 3]];
    P.line(q, [4, 6, 4], c.ink, { clip: C }); P.line(q.map(([u, v]) => [u, v + 6]), [2, 3, 2], c.top, { clip: C });
    if (hash(seed + i + 3) > 0.5) { const e = x + side * w * 0.47; F(P, [[e + side * 12, y - 16], [e - side * 13, y - 3], [e - side * 3, y + 14], [e + side * 12, y + 20]], { col: c.side, ink: c.ink, inkW: 2 }); }
  }
  P.line([[x - w * 0.1, top + 40], [x + w * 0.08, top + h * 0.3], [x - w * 0.06, top + h * 0.42], [x + w * 0.02, top + h * 0.5]], [3.4, 2.6, 2, 0], c.ink, { clip: C });
  if (o.capital) {
    F(P, [[x - w * 0.46, top + 18], [x - w * 0.68, top - 14], [x + w * 0.68, top - 14], [x + w * 0.46, top + 18]], { ...s, col: c.top });
    F(P, [[x - w * 0.82, top - 14], [x - w * 0.82, top - 42], [x + w * 0.3, top - 46], [x + w * 0.44, top - 30], [x + w * 0.74, top - 36], [x + w * 0.78, top - 14]], { ...s, col: c.face });
    P.line([[x - w * 0.8, top - 30], [x + w * 0.36, top - 34]], [3, 3], c.ink, { step: 999 });
    for (const u of [-0.5, 0.45]) P.line([[x + w * u, top - 10], [x + w * u * 0.8, top + 6], [x + w * u * 0.62, top - 2]], [3, 5, 0], c.ink);
  } else P.line([[x - w * 0.22, top + 52], [x - w * 0.04, top + 8], [x + w * 0.1, top + 32]], [2, 6, 0], c.top, { clip: C });
  moss(P, x - w * 0.14, top + 34, w * 0.4, w * 0.14, seed + 1, { clip: C });
  moss(P, x + w * 0.34, base - 40, w * 0.34, w * 0.2, seed + 2);
}

// a flower of five round petals
function bloom(P, x, y, r, col, a) {
  P.fill(Array.from({ length: 15 }, (_, i) => { const th = a + (i / 15) * 6.283, q = r * [0.42, 1, 1][i % 3]; return [x + Math.cos(th) * q, y + Math.sin(th) * q, i % 3 ? 0 : 1]; }), { col, wob: 0 });
}
// the tree the petals come from
function blossom(P, x, base, s, t, cold) {
  const X = (u, v) => [x + u * s, base + v * s], ink = "#150a10";
  F(P, [X(-60, 8), X(0, -6), X(66, 10), X(0, 22)], { col: "#05040a", a1: 0.6, soft: 10 });
  const limbs = [[[0, 0], [-10, -90], [8, -170], [-6, -250]], [[-4, -110], [-58, -170], [-104, -188]], [[4, -150], [58, -196], [112, -200]], [[2, -200], [34, -262], [66, -290]], [[-4, -220], [-44, -276], [-58, -306]]];
  limbs.forEach((l, i) => P.line(l.map(([u, v]) => X(u, v)), i ? [15 * s, 9 * s, 3 * s] : [42 * s, 26 * s, 18 * s, 6 * s], "#33180f", { ink, inkW: 2.4, rim: "#e8a060", rimW: 3, rimDir: [-1, -0.3] }));
  P.line([X(-8, -6), X(-14, -70), X(-2, -130)], [0, 5 * s, 0], ink);
  const tone = (a, b) => mixc(a, b, cold);
  const heads = [[-112, -200, 62], [120, -212, 58], [-64, -310, 66], [70, -298, 74], [2, -350, 62], [6, -252, 56], [-150, -168, 36], [156, -180, 38]];
  heads.forEach(([u, v, r], i) => {
    // a cloud of round lobes: a sharp notch between each pair
    const sway = 3 * Math.sin(t * 1.7 + i), puff = (k, du, dv, n) => Array.from({ length: n * 4 }, (_, j) => { const a = (j / (n * 4)) * 6.283 + i, q = r * k * [0.84, 1.06, 1.14, 1.06][j % 4] * (0.9 + 0.2 * hash(i * 31 + (j >> 2))); return [...X(u + du + sway + Math.cos(a) * q, v + dv + Math.sin(a) * q * 0.76), j % 4 ? 0 : 1]; });
    P.fill(puff(1, 0, 0, 9), { col: tone("#c4627a", "#5c3458"), ink: tone("#4c1a2a", "#1e0e22"), inkW: 2.6 });
    P.fill(puff(0.7, -r * 0.14, -r * 0.18, 7), { col: tone("#f2a49c", "#8a5a82") });
    P.fill(puff(0.38, -r * 0.3, -r * 0.3, 5), { col: tone("#ffdccc", "#c08ab0") });
    for (let j = 0; j < 7; j++) {
      const a = 6.283 * hash(i + j * 7), d = r * 0.95 * hash(j + i * 5), p = X(u + sway + Math.cos(a) * d, v + Math.sin(a) * d * 0.72), R = (5 + 4 * hash(j + i)) * s;
      bloom(P, ...p, R, j % 2 ? tone("#fff1e4", "#d8a8c8") : tone("#9c3c58", "#3c2040"), a);
      if (j % 2) P.fill([[p[0] - 1.6, p[1]], [p[0], p[1] - 1.6], [p[0] + 1.6, p[1]], [p[0], p[1] + 1.6]], { col: tone("#c4627a", "#5c3458"), wob: 0, step: 9 });
    }
  });
}

// o: t, horizon, cold (the Claimant's light), lit 0..1 (hers), open (no wall across the middle), low (keep the middle bare), side (seen along it)
export function courtyard(P, o = {}) {
  const { t = 0, horizon: H = 500, cold = 0, lit = 0, open = 0, low = 0, side = 0 } = o;
  const rim = cold ? "#b78ad8" : "#ffc466", hi = (a, b) => mixc(a, b, cold);
  const tone = (a, b, l = a) => mixc(mixc(a, l, lit), b, cold);
  // far: broken walls and tower stumps in the haze
  const haze = { col: tone("#8c6c34", "#453250", "#6a4a14"), ink: hi("#3a2a10", "#22162e"), inkW: 1.3, rim, rimW: 2.4, rimDir: [0, -1] };
  for (let i = 0; i < 15; i++) {
    const x = -340 + i * 130 + 60 * hash(i), w = 50 + 80 * hash(i + 2), h = (26 + 120 * hash(i + 5) ** 2) * (open && x > 180 && x < 1000 ? 0.55 : 1);
    // broken masonry: a slanting, bitten top, never a level one
    F(P, [[x, H + 12], [x + 3, H - h * 0.5], [x + w * 0.12, H - h], [x + w * 0.3, H - h * (0.6 + 0.4 * hash(i + 9))], [x + w * 0.44, H - h * 0.82], [x + w * 0.55, H - h * 0.34], [x + w * 0.74, H - h * 0.5 * hash(i + 11) - 8], [x + w, H - h * 0.18], [x + w + 14, H + 12]], haze);
    if (h > 60) F(P, [[x + w * 0.18, H - 4], [x + w * 0.18, H - h * 0.42], [x + w * 0.27, H - h * 0.56], [x + w * 0.36, H - h * 0.42], [x + w * 0.36, H - 4]], { col: tone("#e8b45a", "#84586e") });
  }
  // the second rank of arches, small and pale
  const far = { face: tone("#75602c", "#3a2c4a", "#54420e"), alt: tone("#66541f", "#322642", "#48380c"), top: tone("#8c7436", "#4a3858"), ink: hi("#241a08", "#140c20"), rim };
  for (let i = 0; i < 7; i++) {
    const x = -250 + i * 250 + 40 * hash(i + 70), mid = x > 130 && x < 940;
    // across an open court some bays still stand whole, others are a pier and half a ring
    arch(P, x, H + 12, 96 + 70 * hash(i + 74), 120 + 70 * hash(i + 71), far, 300 + i * 41, hash(i + 72) > (mid ? 0.55 : 0.4));
    rubble(P, x + 130 + 60 * hash(i + 73), H + 14, 30, 900 + i * 7, { top: far.top, side: far.alt, ink: far.ink }, { ink: far.ink, inkW: 1.2 });
  }
  // the near arcade, broken where the wall fell
  const stone = { face: tone("#5e4e26", "#2e2440", "#40340c"), alt: tone("#4c4020", "#261d36", "#342a08"), top: tone("#86703a", "#48385a"), side: tone("#2c240e", "#171024"), ink: hi("#120e04", "#0b0712"), rim };
  for (let i = 0; i < 8; i++) {
    const x = -330 + i * 250, mid = x > 120 && x < 960;
    if ((open || side || low) && mid) continue;
    if (!mid || i % 2) arch(P, x, H + 34, 168, (mid ? 165 : 218) + 30 * hash(i + 3), stone, 100 + i * 17, mid || hash(i + 12) > 0.6);
    rubble(P, x + 40 + 120 * hash(i + 4), H + 36 + 8 * hash(i), 44, 500 + i * 9, { top: stone.top, side: stone.side, ink: stone.ink }, { ink: stone.ink, inkW: 1.6 });
  }
  blossom(P, side ? 40 : 128, H + 40, open ? 0.82 : 0.92, t, cold);
  // the floor: dark joints first, then cracked flagstones laid back to the horizon
  F(P, box(-520, H + 14, 1800, 1100), { col: tone("#4a3a18", "#1c1428", "#4c2e08"), ink: hi("#141a0a", "#0b0712"), inkW: 2.4 });
  const flagA = tone("#8c6e34", "#54405e", "#a06a1e"), flagB = tone("#64501f", "#3c2c4a", "#7c5012"), flagC = tone("#2e2610", "#1c1430", "#4a2c08");
  const row = (i) => H + 16 + 4.2 * i * i + 3 * i, slant = (x, y) => [x + (x - 640) * (y - H) * 0.0022 - side * (y - H) * 0.7, y];
  for (let i = 0; i < 9; i++) {
    const y0 = row(i), y1 = row(i + 1), g = 1 + i * 0.55, w = 62 + 22 * i, depth = Math.min(1, i / 7);
    let x = -760 + w * hash(i + 200);
    for (let j = 0; x < 2000; j++) {
      const s = i * 97 + j, next = x + w * (0.7 + 0.8 * hash(s)), J = (k) => (hash(s + k) - 0.5) * (y1 - y0) * 0.24;
      const q = [slant(x + g + J(1), y0 + g * 0.6 + J(2)), slant((x + next) / 2, y0 + g * 0.6 + J(3) * 0.6), slant(next - g + J(4), y0 + g * 0.6 + J(5)), slant(next - g + J(6), y1 - g * 0.6 + J(7)), slant(x + g + J(8), y1 - g * 0.6 + J(9))];
      x = next;
      if (q[2][0] < -420 || q[0][0] > 1700 || (hash(s + 11) > 0.95 && i > 1)) continue;
      const col = mixc(hash(s + 12) > 0.5 ? flagA : flagB, flagC, depth * 0.75 + 0.2 * hash(s + 13));
      F(P, q, { col, shade: flagC, shadeW: 3 + i, rim, rimW: 1 + i * 0.4, rimA: 0.55, rimDir: [-0.3, -0.95], tex: 0.45 });
      if (i > 0 && hash(s + 15) > 0.8) {
        // moss creeping along the joint above this flag, in small uneven tufts
        const [a, b] = [q[0], q[2]], u0 = 0.4 * hash(s + 16), u1 = u0 + 0.35 + 0.3 * hash(s + 17), n = 7;
        const edge = (k, dy) => [mix(a[0], b[0], mix(u0, u1, k / n)), mix(a[1], b[1], mix(u0, u1, k / n)) + dy];
        const fat = (k) => (1.6 + g * 1.5) * Math.sin(Math.PI * (k + 0.3) / (n + 0.6)) * (0.5 + 1.1 * hash(s + k + 21));
        P.fill([...Array.from({ length: n + 1 }, (_, k) => edge(k, -fat(k))), ...Array.from({ length: n + 1 }, (_, k) => edge(n - k, fat(n - k) * 0.7))], { col: mixc("#62802a", "#2c3a2c", cold), ink: mixc("#1a2408", "#0b0f12", cold), inkW: 1.2 });
        for (let k = 1; k < n; k += 2) { const [px, py] = edge(k, -fat(k) * 0.4); P.line([[px - 3, py - 1], [px, py - 2 - fat(k) * 0.3], [px + 4, py - 1]], [0, 2.4, 0], mixc("#a4bc48", "#5c6a5c", cold), { step: 999 }); }
      }
      if (hash(s + 14) > 0.72) { const [a, b] = [q[1], q[3]]; P.line([a, [mix(a[0], b[0], 0.4) + J(15) * 2, mix(a[1], b[1], 0.45)], [mix(a[0], b[0], 0.6) - J(16) * 2, mix(a[1], b[1], 0.62)], b], [0.5, g * 0.9, g * 0.7, 0], stone.ink, { step: 999, a1: 0.9 }); }
    }
  }
  // moss in the joints, stones shed by the walls, fallen petals
  for (let i = 0; i < 46; i++) {
    const v = hash(i + 61), y = H + 22 + v * v * 290, x = -200 + 1680 * hash(i + 90), s = 0.3 + v * 1.1;
    if (low && x > 330 && x < 950) continue;
    if (i % 3 === 0) continue;
    if (i % 6 === 1) block(P, x, y, 15 * s, i, { top: stone.top, side: stone.side, ink: stone.ink }, { ink: stone.ink, inkW: 1.6 });
    else P.fill([[x - 7 * s, y], [x, y - 3 * s], [x + 8 * s, y], [x, y + 3 * s]], { col: hi("#f4c8a0", "#9c7a94"), wob: 0 });
  }
  if (low) return;
  // near: the columns that frame the court
  const near = { face: tone("#665628", "#2c2442", "#6c5418"), side: tone("#30280e", "#140f24"), top: tone("#8c7a3a", "#483a66"), lit: tone("#b89848", "#66528a", "#d8a840"), ink: "#0c0a04", rim };
  column(P, 66, 760, 112, 500, near, 1, { side: 1, capital: true });
  column(P, 1224, 776, 104, 390, near, 2);
  for (const [x, i] of [[168, 3], [1140, 4]]) rubble(P, x, 728, 64, 800 + i, { top: near.top, side: near.side, ink: near.ink }, { ink: near.ink, inkW: 2.4 });
}

// the great balance on its post. o: balance()'s options, plus ground (y of the foot)
export function greatBalance(P, o) {
  const { x, y, s, ground, rim, neg } = o, ink = Math.max(1.6, 2.6 * s), k = (c) => (neg ? "#0a0604" : c);
  const step = (w, y0, h) => P.fill([[x - w, y0 + h, 1], [x - w * 0.86, y0, 1], [x + w * 0.86, y0, 1], [x + w, y0 + h, 1]], { col: k("#6c5a2e"), col2: k("#2c2a12"), grad: [x, y0, x, y0 + h], hard: 0.6, ink: "#12100a", inkW: ink, rim: neg ? null : rim, rimW: 6 * s, rimDir: [-0.5, -0.86], tex: 0.4 });
  F(P, [[x - 170 * s, ground + 30 * s], [x, ground + 14 * s], [x + 170 * s, ground + 30 * s], [x, ground + 48 * s]], { col: "#05040a", a1: 0.55, soft: 12 * s });
  step(110 * s, ground - 4 * s, 34 * s); step(78 * s, ground - 30 * s, 28 * s);
  const post = [[x - 13 * s, y, 1], [x + 13 * s, y, 1], [x + 19 * s, ground - 30 * s, 1], [x - 19 * s, ground - 30 * s, 1]];
  P.fill(post, { col: k("#b8782c"), col2: k("#4a280e"), grad: [x, y, x, ground], ink: "#1a0d0c", inkW: ink, shade: k("#6a3a14"), shadeW: 16 * s, rim: neg ? null : rim, rimW: 6 * s, rimDir: [-1, 0] });
  for (const v of [0.22, 0.5, 0.82]) { const Y = mix(y, ground - 30 * s, v); F(P, box(x - 25 * s, Y - 6 * s, x + 25 * s, Y + 6 * s), { col: k("#d08a35"), ink: "#1a0d0c", inkW: ink * 0.7, shade: k("#80441c"), shadeW: 12 * s }); }
  balance(P, { ...o, ink });
}

// the lines the floor breaks along from (x, y), g 0..1 how far they have run
export const fissures = (x, y, g) => Array.from({ length: 11 }, (_, i) => {
  let X = x, Y = y;
  const q = [[X, Y]];
  for (let k = 0; k < 9; k++) { const L = (30 + 60 * hash(i * 9 + k)) * g, th = i * 0.571 + (hash(i * 7 + k * 3) - 0.5) * (k % 2 ? 2.1 : 1.1); X += Math.cos(th) * L * 1.5; Y += Math.sin(th) * L * 0.42; q.push([X, Y]); }
  return q;
});

// a broken stone in the air or on the ground: no two the same, one face lit
export function chip(P, x, y, r, seed, rot = 0, o = {}) {
  const n = 5 + Math.floor(3 * hash(seed)), q = Array.from({ length: n }, (_, i) => { const a = rot + ((i + 0.6 * hash(seed + i + 3)) / n) * 6.283, d = r * (0.55 + 0.75 * hash(seed * 3 + i)); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8]; });
  F(P, q, { col: o.side ?? "#4c3612", ink: o.ink ?? "#140c04", inkW: Math.max(1.2, Math.min(2.6, r * 0.14)) });
  const lit = q.filter(([, v]) => v < y + r * 0.1);
  if (lit.length > 1) F(P, [...lit, [x + r * 0.15, y + r * 0.12]], { col: o.top ?? "#d0a44c", clip: q.map(([u, v]) => [u, v, 1]) });
}

// dust thrown out in a ring from (x, y), b seconds after the blow; front picks the near or the far half
export function dustRing(P, x, y, b, front) {
  if (b < 0) return;
  const R = 80 + 520 * outCubic(b / 0.55), grow = 24 + 56 * Math.min(1, b * 2.4), fade = 1 - Math.min(1, Math.max(0, b - 0.3) / 0.7);
  for (let i = 0; i < 24; i++) {
    const th = (i / 24) * 6.283 + hash(i) * 0.3;
    if (Math.sin(th) > 0 !== front) continue;
    const u = x + Math.cos(th) * R * (0.9 + 0.2 * hash(i + 8)), v = y + Math.sin(th) * R * 0.17, r = grow * (0.35 + 1.3 * hash(i + 4) ** 1.5) * (0.75 + 0.25 * Math.sin(th));
    // a billow: a few unequal heads, flat along the ground
    const puff = (k, dy) => Array.from({ length: 20 }, (_, j) => { const a = (j / 20) * 6.283, q = r * k * (j % 4 ? 0.9 + 0.5 * hash(i * 7 + (j >> 2)) : 0.66); return [u + Math.cos(a) * q * 1.25, v - r * 0.3 + dy + Math.sin(a) * q * (Math.sin(a) < 0 ? 0.62 : 0.24), j % 4 ? 0 : 1]; });
    P.fill(puff(1, 0), { col: "#a87a2c", a1: 0.8 * fade, ink: "#4a3410", inkW: 2, inkA: 0.75 * fade });
    P.fill(puff(0.66, -r * 0.14), { col: "#eccb7c", a1: 0.85 * fade, soft: 3 });
  }
}

// the floor breaking from (x, y): g 0..1 how far the breaks have run, a the seconds since
export function cracks(P, { x, y, g, a }) {
  const slabs = [], lines = fissures(x, y, g);
  for (let i = 0; i < 11; i++) {
    const q = lines[i];
    // a fissure has width and depth: a black gap, its far wall, and light only down inside
    const wid = (k) => (34 + 20 * hash(i + k)) * g * (1 - k / 9) * (0.5 + (q[k][1] - y) / 500 + 0.5);
    const gap = [...q.map(([u, v], k) => [u, v - wid(k) * 0.4]), ...q.map(([u, v], k) => [u, v + wid(k) * 0.4]).reverse()];
    F(P, gap, { col: "#0c0702", ink: "#140c04", inkW: 3 });
    const C = gap.map(([u, v]) => [u, v, 1]);
    F(P, gap.map(([u, v]) => [u, v + 9]), { clip: C, col: "#5a3008" });
    P.line(q.map(([u, v]) => [u, v + 9]), [13 * g, 8 * g, 0], [2.0, 1.2, 0.25], { clip: C, step: 999, soft: 5 });
    P.line(q.map(([u, v], k) => [u, v - wid(k) * 0.4]), [3, 2.4, 0], "#d8b268", { step: 999 });
    if (i % 2 === 0) slabs.push([q[3 + (i % 3)], i]);
  }
  // slabs heaved up out of the floor, each with a thickness and a shadow under it
  slabs.sort((p, q) => p[0][1] - q[0][1]);
  for (const [[bx, by], i] of slabs) {
    const s = (30 + 46 * hash(i + 4)) * (0.4 + 0.6 * g) * (0.7 + (by - y) / 400 + 0.3), up = (26 + 60 * hash(i + 8)) * g + 14 * a, r = (hash(i + 2) - 0.5) * (0.9 + 0.5 * a), th = s * 0.42;
    const R = (u, v, d = 0) => [bx + (u * Math.cos(r) - v * Math.sin(r)) * s, by - up + (u * Math.sin(r) + v * Math.cos(r)) * s + d];
    F(P, [[bx - s, by + 5], [bx, by - s * 0.26], [bx + s, by + 5], [bx, by + s * 0.3]], { col: "#05030a", a1: 0.7, soft: 6 });
    const top = [R(-1, -0.1), R(-0.4, -0.45), R(0.55, -0.38), R(1, 0.02), R(0.35, 0.36), R(-0.5, 0.3)];
    F(P, [top[0], top[5], top[4], top[3], R(1, 0.02, th), R(0.35, 0.36, th), R(-0.5, 0.3, th), R(-1, -0.1, th)], { col: "#4c3612", ink: "#140c04", inkW: 2.6, rim: "#ffc24a", rimW: 5, rimDir: [0, 1] });
    F(P, top, { col: "#a87c32", col2: "#6c4e1c", grad: [...R(-0.5, -0.4), ...R(0.5, 0.4)], hard: 0.7, ink: "#140c04", inkW: 2.6, rim: "#fff0b8", rimW: 4, rimDir: [-0.4, -0.9], tex: 0.5 });
    for (let k = 0; k < 3; k++) { const u = bx + (hash(i * 3 + k) - 0.5) * s * 2.4, v = by - up * (1.2 + hash(i + k)) - 20 * a; chip(P, u, v, 3 + 12 * hash(i * 5 + k) ** 2, i * 11 + k, a * 4 * (hash(k + i) - 0.5)); }
  }
  // dust rolling off the breaks
  for (let i = 0; i < 16; i++) {
    const [bx, by] = slabs[i % slabs.length][0], grow = 20 + 90 * Math.min(1, a) * (0.5 + hash(i + 30)), u = bx + (hash(i + 31) - 0.5) * 120, v = by - 10 - 50 * a * hash(i + 32);
    P.fill(Array.from({ length: 9 }, (_, k) => { const t = (k / 9) * 6.283, r = grow * (0.75 + 0.5 * hash(i * 11 + k)); return [u + Math.cos(t) * r, v + Math.sin(t) * r * 0.45]; }), { col: i % 2 ? "#e8c884" : "#a8843c", a1: 0.5 * g * (1 - Math.min(1, a / 1.8)), soft: grow * 0.3, step: 999 });
  }
}
