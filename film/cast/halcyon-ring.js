// Where HALCYON is tried: a stone ring floating in an empty lilac sky, its broken pillars, and the painted air round it.
import { pen, oval } from "./halcyon-rig.js";
import { hash } from "./seal-head.js";

const INK = "#2e1446";

// uK: the mood (0 beaten dusk, 1 calm). uA.a: the horizon. uB: the sun (xy), then how far the ring of air has run (z) and how much it has cleared (w)
export const SKY = `
void main() {
  vec2 p = sheet(); float hz = uA.a, m = uK;
  vec2 s = p - uB.xy; float r = length(s), an = atan(s.y, s.x);
  float y = clamp((p.y - hz + 640.) / 640., 0., 1.);
  vec3 col = mix(mix(vec3(.11,.05,.22), vec3(.27,.19,.55), m), mix(vec3(.30,.14,.43), vec3(.62,.48,.85), m), smoothstep(0., .55, y));
  col = mix(col, mix(vec3(.72,.31,.52), vec3(1.,.76,.84), m), smoothstep(.55, 1., y));
  // the sun: a hard disc, two flat halos and slow flat rays
  vec3 sun = mix(vec3(1.,.62,.72), vec3(1.,.95,.92), m);
  float ray = smoothstep(.55, .62, noise(vec2(an * 9., uT * .25)) * .65 + noise(vec2(an * 23., 3.)) * .35);
  col = mix(col, sun, ray * .16 * smoothstep(720., 120., r));
  col = mix(col, sun, .16 * smoothstep(236., 232., r) + .2 * smoothstep(156., 152., r));
  col = mix(col, sun, smoothstep(96., 93., r));
  // cel cloud banks, lit on the side that faces the sun
  float wave = uB.w * smoothstep(uB.z + 30., uB.z - 30., r + 90. * (fbm(p * .012) - .5));
  vec2 toSun = normalize(-s + .001) * vec2(.05, .17);
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    vec2 q = p * vec2(.0024, .0080) + vec2(uT * (.022 + .012 * f) + f * 7.3, f * 3.1);
    float band = exp(-pow((p.y - (hz - 540. + 165. * f)) / (58. + 26. * f), 2.));
    float n = fbm(q + .75 * fbm(q * 2.1)) * (.55 + .62 * band);
    float n2 = fbm(q + toSun + .75 * fbm((q + toSun) * 2.1)) * (.55 + .62 * band);
    float c = smoothstep(.505, .515, n);
    vec3 lit = mix(mix(vec3(.62,.30,.60), vec3(.99,.84,.93), m), sun, .25);
    vec3 dk = mix(vec3(.21,.09,.34), vec3(.56,.42,.77), m);
    vec3 cl = mix(dk, lit, smoothstep(.0, .012, n - n2));
    col = mix(col, cl, c * (.9 - .12 * f) * (1. - wave));
  }
  // where the ring of air has passed the sky is empty and clean
  vec3 clean = mix(vec3(1.,.96,.82), vec3(1.,.66,.70), smoothstep(90., 330., r));
  clean = mix(clean, vec3(.66,.36,.76), smoothstep(300., 500., r));
  clean = mix(clean, vec3(.24,.17,.56), smoothstep(470., 800., r));
  clean = mix(clean, vec3(1.,.93,.86), .22 * step(.62, noise(vec2(an * 16., 1.))) * smoothstep(620., 130., r));
  col = mix(col, clean, wave);
  col += uB.w * step(1., uB.z) * vec3(1.) * (smoothstep(16., 11., abs(r - uB.z)) + .5 * smoothstep(5., 3., abs(r - uB.z * .86))) * smoothstep(1500., 500., uB.z);
  // the sea of cloud under the ring: four scalloped rows, nearer ones larger
  for (int i = 0; i < 4; i++) {
    float f = float(i), sc = 1. + .75 * f;
    float x = p.x * .011 / sc + f * 5.3 + uT * .035 * sc;
    float bump = abs(sin(x * 2.3 + 2.5 * noise(vec2(x, f)))) * .55 + abs(sin(x * 5.1 + f)) * .2 + 1.3 * noise(vec2(x * .9, f * 9.));
    float h = hz + 12. + 30. * f + 14. * f * f - bump * 24. * sc;
    float d = p.y - h;
    vec3 body = mix(mix(vec3(.42,.19,.50), vec3(.80,.66,.90), m), mix(vec3(.18,.07,.32), vec3(.50,.36,.72), m), f / 3.);
    vec3 top = mix(mix(vec3(.80,.40,.62), vec3(1.,.91,.95), m), body, f * .12);
    vec3 cl = mix(top, body, smoothstep(9. * sc, 9. * sc + 1.5, d + 5. * sc * noise(p * .03 + f)));
    cl = mix(cl, body * .82, smoothstep(34. * sc, 34. * sc + 1.5, d + 24. * noise(p * .017 + f * 3.)));
    col = mix(col, cl, smoothstep(0., 1.5, d));
  }
  col *= .95 + .1 * fbm(p * vec2(.018, .08));
  o = vec4(col, 1);
}`;

// a broken column standing on (x, y), h tall, w half-wide
export function pillar(P, x, y, h, w, seed = 0, o = {}) {
  const { col = "#6b3d92", shade = "#3d1c62", ink = INK, rim = "#ffd2ea", tilt = 0, far = false } = o;
  const Q = (u, v, c = 1) => [x + u + v * tilt, y - v, c], j = (i) => hash(seed * 7 + i);
  const shaft = [Q(-w, 0), Q(-w * 0.86, h), Q(-w * 0.5, h + w * (0.3 + j(1))), Q(-w * 0.1, h - w * 0.4), Q(w * 0.25, h + w * (0.5 + j(2))), Q(w * 0.5, h + w * 0.1), Q(w * 0.86, h - w * (0.2 + j(3))), Q(w, 0)];
  if (far) return P.fill(shaft, { col, step: 60, wob: 0.4 });
  const skin = { col, ink, inkW: 2.6, shade, shadeW: w * 0.9, rim, rimW: Math.min(9, w * 0.16), tex: 0.4, step: 40 };
  P.fill(shaft, skin);
  for (const [u, sw] of [[-0.42, 0.13], [0.06, 0.11], [0.52, 0.1]]) P.fill([Q(w * (u - sw), w * 0.5), Q(w * (u - sw * 0.7), h * (0.82 + 0.1 * j(u * 9))), Q(w * (u + sw * 0.7), h * (0.86 + 0.1 * j(u * 5))), Q(w * (u + sw), w * 0.5)], { col: shade, clip: shaft, a1: 0.8, step: 60 });
  P.line([Q(-w * 0.9, h * 0.62), Q(-w * 0.2, h * 0.58), Q(w * 0.1, h * 0.66), Q(w * 0.9, h * 0.6)], [0, 3, 2.4, 0], ink);
  for (const [bw, v0, v1] of [[1.42, 0, 0.34], [1.2, 0.34, 0.6]]) P.fill([Q(-w * bw, w * v0), Q(-w * bw, w * v1), Q(w * bw, w * v1), Q(w * bw, w * v0)], skin);
}

export function rock(P, x, y, r, seed = 0, o = {}) {
  const { col = "#62358a", shade = "#341652", top = "#c48ed2", ink = INK } = o;
  const top1 = [[x - r, y, 1], [x - r * 0.55, y - r * 0.28, 1], [x + r * 0.5, y - r * 0.3, 1], [x + r, y - r * 0.02, 1], [x + r * 0.2, y + r * 0.18, 1], [x - r * 0.5, y + r * 0.14, 1]];
  P.fill([[x - r, y, 1], [x - r * 0.5, y + r * (0.5 + hash(seed)), 1], [x - r * 0.1, y + r * (0.4 + hash(seed + 1) * 0.3), 1], [x + r * 0.2, y + r * (0.9 + hash(seed + 2)), 1], [x + r * 0.55, y + r * 0.45, 1], [x + r, y, 1]], { col, shade, shadeW: r * 0.5, ink, inkW: 2, tex: 0.4, step: 60 });
  P.fill(top1, { col: top, ink, inkW: 2, step: 60 });
}

// the ring itself: a round stone floor seen from above the lip, its wall, and the rock that hangs under it
export function ringFloor(P, o = {}) {
  const { cx = 640, cy = 590, rx = 560, ry = 120, thick = 56, dim = false, shadows = [] } = o, N = 26;
  const c = dim ? { top: "#38205a", top2: "#6d4383", wall: "#2a1446", dk: "#170829", under: "#120621", line: "#1f0c36", hi: "#b4679f" } : { top: "#3f1f66", top2: "#7d4c96", wall: "#3a1e60", dk: "#22103e", under: "#1a0a30", line: "#2a1248", hi: "#f0a8d8" };
  const pt = (a, k = 1, dy = 0) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k + dy];
  const edge = Array.from({ length: N }, (_, i) => pt((i / N) * 6.2832, 1 + 0.035 * (hash(i * 7) - 0.5)));
  const under = [[cx - rx * 0.98, cy + thick * 0.5, 1]];
  for (let i = 1; i < 18; i++) { const u = -1 + i / 9, s = Math.sqrt(1 - u * u); under.push([cx + u * rx * 0.94 + 24 * (hash(i + 3) - 0.5), cy + ry * s + thick + (i % 2 ? 110 + 130 * hash(i + 11) : 24) * s, 1]); }
  under.push([cx + rx * 0.98, cy + thick * 0.5, 1]);
  P.fill(under, { col: c.under, col2: c.dk, grad: [cx, cy + ry + 240, cx, cy + ry], ink: INK, inkW: 3, tex: 0.6, step: 60 });
  for (let i = 2; i < 17; i += 2) P.line([under[i], [under[i][0] + 14 * (hash(i) - 0.5), under[i][1] - 90], [under[i][0] - 10, cy + ry * 0.6]], [0, 5, 0], c.dk, { clip: under });
  const half = Array.from({ length: 15 }, (_, i) => pt((i / 14) * 3.1416));
  const wall = [...half.map(([x, y], i) => [x, y, i === 0 || i === 14 ? 1 : 0]), ...half.map(([x, y], i) => [x, y + thick, i === 0 || i === 14 ? 1 : 0]).reverse()];
  P.fill(wall, { col: c.wall, ink: INK, inkW: 3, shade: c.dk, shadeW: thick, tex: 0.45, step: 40 });
  for (let i = 1; i < 18; i++) { const a = (i / 18) * 3.1416; P.line([pt(a, 1, 3), pt(a + 0.012, 1, thick - 3)], [3, 2], INK, { a1: 0.7 }); }
  P.line(half.map(([x, y]) => [x, y + thick * 0.55]), [3, 3], INK, { a1: 0.6 });
  P.fill(edge, { col: c.top, col2: c.top2, grad: [cx - rx * 0.45, cy + ry * 0.9, cx + rx * 0.25, cy - ry * 0.5], hard: 0.93, jag: 26, ink: INK, inkW: 3, tex: 0.45, step: 40 });
  // shadows run down and left, away from the sun
  for (const [x, y, w, len] of shadows) P.fill([[x - w, y, 1], [x + w, y, 1], [x + w * 0.5 - len, y + len * 0.3, 1], [x - w * 0.2 - len * 0.82, y + len * 0.34, 1], [x - w * 1.3 - len * 0.9, y + len * 0.27, 1]], { col: c.dk, a1: 0.72, clip: edge });
  for (const k of [0.86, 0.62, 0.3]) { const q = Array.from({ length: 25 }, (_, i) => pt((i / 24) * 6.2832, k)); P.line(q, [3.2, 3.2], c.line); P.line(q.map(([x, y]) => [x, y + 3.5]), [1.4, 1.4], c.hi, { a1: 0.6 }); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832 + 0.2; P.line([pt(a, 0.62), pt(a + 0.01, 0.86)], [2.4, 3], c.line); if (i % 2) P.line([pt(a, 0.3), pt(a + 0.02, 0.62)], [1.6, 2.4], c.line); }
  // a lotus cut into the middle
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832; P.line([pt(a - 0.3, 0.1), pt(a - 0.12, 0.24), pt(a, 0.29, 0), pt(a + 0.12, 0.24), pt(a + 0.3, 0.1)], [0, 3, 3.4, 3, 0], c.line); }
  P.line(half.map(([x, y]) => [x, y - 3]), [0, 4, 4, 4, 0], c.hi, { a1: 0.85 });
}

// cracks running out from a blow, and the chips it lifts
export function cracks(P, x, y, s, g, seed = 0) {
  if (g <= 0) return;
  for (let i = 0; i < 9; i++) {
    let a = i * 0.7 + hash(i + seed), px = x, py = y;
    const q = [[px, py, 1]];
    for (let k = 0; k < 4; k++) { const L = (34 + 30 * hash(i * 5 + k)) * s * g; a += (hash(i * 9 + k + seed) - 0.5) * 1.1; px += Math.cos(a) * L; py += Math.sin(a) * L * 0.28; q.push([px, py, 1]); }
    P.line(q, [7 * s, 4 * s, 0], INK);
    P.line(q.map(([u, v]) => [u, v + 3 * s, 1]), [2.4 * s, 1.4 * s, 0], "#ffd9ee", { a1: 0.7 });
  }
}
export function chips(P, x, y, s, t) {
  for (let i = 0; i < 14; i++) {
    const u = hash(i + 30), px = x + (i % 2 ? 1 : -1) * (60 + 330 * u) * s, py = y - (20 + 150 * hash(i + 60)) * s - 14 * Math.sin(t * 1.6 + i), r = (5 + 15 * hash(i + 90)) * s, a = t * (hash(i) - 0.5) * 2 + i;
    P.fill([0, 2.1, 3.6, 5].map((d, j) => [px + r * Math.cos(a + d) * (j % 2 ? 0.7 : 1), py + r * Math.sin(a + d) * 0.7, 1]), { col: "#8d6fa6", ink: INK, inkW: 2, shade: "#4f346c", shadeW: r * 0.6, rim: "#ffc4e4", rimW: 3 });
  }
}

// pearl petals loose on the air
export function petals(P, t, n, o = {}) {
  const { x = 640, y = 360, rx = 700, ry = 420, rise = 60, s = 1, a1 = 1, avoid } = o, Q = pen(P, { alpha: a1 });
  for (let i = 0; i < n; i++) {
    const u = (hash(i + 7) + (t * rise * (0.5 + hash(i))) / (ry * 2)) % 1, px = x + (hash(i + 17) - 0.5) * 2 * rx + 30 * Math.sin(t * 1.7 + i), py = y + ry - u * ry * 2, r = (6 + 9 * hash(i + 27)) * s, a = t * 2 * (hash(i + 3) - 0.3) + i * 2;
    if (avoid && Math.hypot(px - avoid[0], py - avoid[1]) < avoid[2] + r) continue;
    const c = Math.cos(a), sn = Math.sin(a), q = (dx, dy, k) => [px + dx * c - dy * sn, py + dx * sn + dy * c, k];
    Q.fill([q(0, -r * 1.3, 1), q(r * 0.65, 0), q(0, r, 0), q(-r * 0.65, 0)], { col: i % 3 ? "#ffc0e2" : "#fff5fb", ink: "#c2448c", inkW: 1.4 });
  }
}
// a flat ring of air or light lying round a point
export const hoop = (P, x, y, rx, ry, w, col, o = {}) => { const q = oval(x, y, rx, ry, 24); P.line(o.front ? q.slice(0, 13) : [...q, q[0]], o.front ? [0, w, w, w, 0] : [w, w], col, o); };
