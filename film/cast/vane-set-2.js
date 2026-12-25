// The painted glass. Any picture becomes a pane: cracks run over it, it parts, slides, falls, or its pieces turn over to another
// picture. Behind the pieces is whatever was on the paint before. mirrors() is the box that shuts.
import { glsl } from "../gl.js";
import { clamp, hash, outBack, smooth } from "../fx.js";
import { mix } from "../painter.js";

const MAX = 32;
const VS = glsl`#version 300 es
precision highp float; uniform vec4 uV[32]; uniform float uW[32]; uniform vec2 uOff; out vec2 vRest;
void main() { vec4 v = uV[gl_VertexID]; float w = uW[gl_VertexID]; vec2 s = (v.xy + uOff) / vec2(1280, 720); vRest = v.zw; gl_Position = vec4((s.x * 2. - 1.) * w, (1. - s.y * 2.) * w, 0., w); }`;

const FS = glsl`#version 300 es
precision highp float; uniform sampler2D uFront, uBack; uniform vec2 uRes, uOff, uC; uniform vec4 uCrop;
uniform float uTurned, uShade, uLift, uSolid, uSheen; uniform int uN; uniform vec2 uP[32]; uniform vec4 uG[32]; // per edge: the drawn part, its width
in vec2 vRest; out vec4 o;
vec2 st(vec2 p) { return vec2(p.x / 1280., 1. - p.y / 720.); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / max(dot(d, d), 1e-6), 0., 1.)); }
void main() {
  vec2 s = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes * vec2(1280, 720) - uOff;
  if (uSolid > .5) { o = vec4(mix(vec3(.004, .05, .066), vec3(.03, .2, .22), step(.6, fract((s.x + s.y) / 90.))), 1); return; }
  vec3 c;
  if (uTurned > .5) c = texture(uBack, st(mix(vRest, uCrop.xy + (vRest - uC) * uCrop.z, uCrop.w))).rgb;
  else c = texture(uFront, st(vRest)).rgb;
  c *= uShade;
  float u = dot(s - uC, vec2(.83, .56)) - uSheen;
  c += vec3(.05, .17, .18) * uLift * (smoothstep(26., 22., abs(u)) + .5 * smoothstep(7., 5., abs(u - 44.)));
  vec2 mid = vec2(0);
  for (int i = 0; i < uN; i++) mid += uP[i];
  mid /= float(uN);
  float px = 1280. / uRes.x;
  for (int i = 0; i < uN; i++) {
    vec2 a = uP[i], b = uP[(i + 1) % uN];
    vec4 g = uG[i];
    if (g.y <= g.x || distance(a, b) < .5) continue;
    float d = seg(s, mix(a, b, g.x), mix(a, b, g.y)), w = g.z;
    vec2 n = normalize(vec2(b.y - a.y, a.x - b.x)); if (dot(n, a - mid) < 0.) n = -n;
    float lit = dot(n, vec2(-.5, -.866));
    float band = smoothstep(w + 2.6 + px, w + 2.6 - px, d) * smoothstep(w - px, w + px, d);
    c = mix(c, lit > 0. ? vec3(.62, .97, .95) : vec3(.0, .02, .03), band * (lit > 0. ? .35 + .65 * lit : .5 + .3 * -lit));
    c = mix(c, vec3(.003, .016, .024), smoothstep(w + px, w - px, d));
  }
  o = vec4(c, 1);
}`;

const COPY = glsl`#version 300 es
precision highp float; uniform sampler2D uTex; in vec2 vUv; out vec4 o; void main() { o = texture(uTex, vUv); }`;

const SLIDE = glsl`#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec4 uL; uniform vec3 uS; uniform vec2 uJolt; in vec2 vUv; out vec4 o;
void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt, d = normalize(uL.zw - uL.xy), n = vec2(-d.y, d.x);
  float side = dot(s - uL.xy, n), g = side < 0. ? -1. : 1.;
  vec2 p = s + uJolt - g * (d * uS.x + n * uS.y);
  float e = dot(p - uJolt - uL.xy, n) * g;
  vec3 c = e > 0. ? texture(uTex, vec2(p.x / 1280., 1. - p.y / 720.)).rgb : mix(vec3(.0008, .006, .01), vec3(.12, .5, .5), smoothstep(-4.5, 0., e) * uS.z);
  if (uS.y > .5) c = mix(c, vec3(1.2, 1.9, 1.85), smoothstep(3.2, .8, abs(e - 1.6)));
  o = vec4(c, 1);
}`;

export function load(F) {
  F.air.VANE_SLIDE = F.g.pass(SLIDE);
  F.air.VANE_SHARD = F.g.program(VS, FS);
  F.air.VANE_COPY = F.g.pass(COPY);
  F.air.VANE_BOX = F.g.pass(BOX);
  F.air.VANE_PANE = F.g.pass(PANE);
  F.vanePicture = {};
}
// a picture cut along the line a-b: its halves stand `along` px past each other along it and `gap` px apart
export function slide(F, tex, a, b, { along = 0, gap = 0, glow = 1 } = {}) {
  F.g.draw(F.air.VANE_SLIDE, F.paint, { uTex: tex.tex, uL: [...a, ...b], uS: [along, gap, glow], uJolt: F.jolt });
}
export function keep(F, name) {
  const t = (F.vanePicture[name] ??= F.g.target(F.paint.w, F.paint.h));
  F.g.draw(F.air.VANE_COPY, t, { uTex: F.paint });
  return t;
}

// ---- the fracture: a web of spokes and rings about the blow. ring: the first ring's radius; loop: that ring runs round first and
// what is inside it stays one piece
const webs = new Map();
function clipRect(pts) {
  for (const [axis, lim, sign] of [[0, 0, 1], [0, 1280, -1], [1, 0, 1], [1, 720, -1]]) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], ia = (a.p[axis] - lim) * sign >= 0, ib = (b.p[axis] - lim) * sign >= 0;
      if (ia) out.push(a);
      if (ia !== ib) { const k = (lim - a.p[axis]) / (b.p[axis] - a.p[axis]), p = [mix(a.p[0], b.p[0], k), mix(a.p[1], b.p[1], k)]; out.push({ p, born: mix(a.born, b.born, k) }); }
    }
    pts = out;
    if (!pts.length) break;
  }
  return pts;
}
const onEdge = (a, b) => [[0, 0], [0, 1280], [1, 0], [1, 720]].some(([i, v]) => Math.abs(a[i] - v) < 0.01 && Math.abs(b[i] - v) < 0.01);
export function web(ox, oy, { ring = 70, loop = false, spokes = 13, seed = 0 } = {}) {
  const key = [ox, oy, ring, loop, spokes, seed].join();
  if (webs.has(key)) return webs.get(key);
  const radii = [0, ring, ring * 1.3 + 60, ring * 1.3 + 180, ring * 1.3 + 350, ring * 1.3 + 570, ring * 1.3 + 850, 1900, 2600];
  const far = Math.max(...[[0, 0], [1280, 0], [0, 720], [1280, 720]].map(([x, y]) => Math.hypot(x - ox, y - oy)));
  const h = (i, j, k) => hash(((i + spokes) % spokes) * 31.7 + j * 7.3 + k * 3.1 + seed);
  const born = (i, p) => {
    const d = Math.hypot(p[0] - ox, p[1] - oy);
    if (!loop) return clamp(d / far);
    return d < ring * 1.25 ? (0.36 * (((i % spokes) + spokes) % spokes)) / spokes : 0.4 + 0.6 * clamp((d - ring) / (far - ring));
  };
  const corner = (i, j) => {
    if (!j) return { p: [ox, oy], born: 0 };
    const a = ((i + (h(i, 0, 1) - 0.5) * 0.66 + (h(i, j, 2) - 0.5) * 0.22) / spokes) * 6.2832, r = radii[j] * (j === 1 ? (loop ? 0.9 + 0.2 * h(i, j, 3) : 0.65 + 0.7 * h(i, j, 3)) : 0.78 + 0.42 * h(i, j, 3));
    const p = [ox + r * Math.cos(a), oy + r * Math.sin(a)];
    return { p, born: born(i, p) };
  };
  const kink = (a, b, i, j, k) => { const dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1], s = (h(i, j, k) - 0.5) * 0.3; return { p: [(a.p[0] + b.p[0]) / 2 - dy * s, (a.p[1] + b.p[1]) / 2 + dx * s], born: (a.born + b.born) / 2 }; };
  // shared edges: ringMid(i, j) between spokes i and i+1 on ring j; rayMid(i, j) on spoke i between rings j and j+1
  const ringMid = (i, j) => kink(corner(i, j), corner((i + 1) % spokes, j), i, j, 4);
  const rayMid = (i, j) => kink(corner(i % spokes, j), corner(i % spokes, j + 1), i % spokes, j, 5);
  const cells = [];
  const add = (poly, i, j) => {
    const q = clipRect(poly);
    if (q.length < 3 || q.length > MAX - 2) return;
    let area = 0, cx = 0, cy = 0;
    q.forEach((a, k) => { const b = q[(k + 1) % q.length], cr = a.p[0] * b.p[1] - b.p[0] * a.p[1]; area += cr; cx += (a.p[0] + b.p[0]) * cr; cy += (a.p[1] + b.p[1]) * cr; });
    if (Math.abs(area) < 60) return;
    const c = [cx / (3 * area), cy / (3 * area)], d = Math.hypot(c[0] - ox, c[1] - oy);
    cells.push({ pts: q, c, u: clamp(d / far), h: hash(i * 5.3 + j * 11.9 + seed), disc: loop && j === 0, edges: q.map((a, k) => { const b = q[(k + 1) % q.length]; return onEdge(a.p, b.p) ? null : [a.born, b.born, Math.max(Math.hypot(a.p[0] - ox, a.p[1] - oy), Math.hypot(b.p[0] - ox, b.p[1] - oy)) / far]; }) });
  };
  if (loop) add(Array.from({ length: spokes }, (_, i) => [corner(i, 1), ringMid(i, 1)]).flat(), 0, 0);
  // along a wedge, some rings never ran through: those pieces stay long
  for (let i = 0; i < spokes; i++) for (let j = loop ? 1 : 0; j < radii.length - 1; j++) {
    const k = (i + 1) % spokes, m = j + 2 < radii.length && h(i, j, 6) < 0.4 ? j + 2 : j + 1;
    const out = [corner(k, j)], back = [corner(i, m)];
    for (let n = j; n < m; n++) out.push(rayMid(k, n), corner(k, n + 1));
    for (let n = m - 1; n >= j; n--) back.push(rayMid(i, n), corner(i, n));
    add(j ? [corner(i, j), ringMid(i, j), ...out, ringMid(i, m), ...back.slice(0, -1)] : [...out, ringMid(i, m), ...back.slice(0, -1)], i, j);
    j = m - 1;
  }
  webs.set(key, cells);
  return cells;
}

const V = new Float32Array(MAX * 4), W = new Float32Array(MAX), Pn = new Float32Array(MAX * 2), Gn = new Float32Array(MAX * 4);

// a few big pieces instead of the web. rays: where each crack meets the frame, clockwise from the top left; chord: [ray, out, ray, out]
// cuts that wedge in two, so that the man goes apart too
export function wedges([ox, oy], rays, chord) {
  const far = Math.max(...rays.map(([x, y]) => Math.hypot(x - ox, y - oy)));
  const pt = (p) => ({ p, born: clamp(Math.hypot(p[0] - ox, p[1] - oy) / far) });
  const jag = (a, b, i, k = 0.09) => { const dx = b[0] - a[0], dy = b[1] - a[1], s = (hash(i * 7.7 + 1.3) - 0.5) * 2 * k; return [mix(a[0], b[0], 0.5) - dy * s, mix(a[1], b[1], 0.5) + dx * s]; };
  const spoke = rays.map((e, i) => [[ox, oy], jag([ox, oy], e, i), e]);
  const along = ([a, m, b], u) => (u < 0.5 ? [mix(a[0], m[0], u * 2), mix(a[1], m[1], u * 2)] : [mix(m[0], b[0], u * 2 - 1), mix(m[1], b[1], u * 2 - 1)]);
  const corner = (a, b) => (a[0] === b[0] || a[1] === b[1] ? [] : [[a[0] === 0 || a[0] === 1280 ? a[0] : b[0], a[1] === 0 || a[1] === 720 ? a[1] : b[1]]]);
  const cell = (pts, i) => {
    let area = 0, cx = 0, cy = 0;
    pts.forEach((a, k) => { const b = pts[(k + 1) % pts.length], cr = a[0] * b[1] - b[0] * a[1]; area += cr; cx += (a[0] + b[0]) * cr; cy += (a[1] + b[1]) * cr; });
    const c = [cx / (3 * area), cy / (3 * area)], q = pts.map(pt);
    return { pts: q, c, u: clamp(Math.hypot(c[0] - ox, c[1] - oy) / far), h: hash(i * 5.3 + 2), edges: q.map((a, k) => { const b = q[(k + 1) % q.length]; return onEdge(a.p, b.p) ? null : [a.born, b.born, Math.max(a.born, b.born)]; }) };
  };
  const out = [];
  rays.forEach((e, i) => {
    const j = (i + 1) % rays.length, mouth = corner(e, rays[j]);
    if (chord && chord[0] === i) {
      const a = along(spoke[i], chord[1]), b = along(spoke[j], chord[3]), m = jag(a, b, 40, 0.06);
      const head = (s, u) => (u > 0.5 ? [s[1]] : []), tail = (s, u) => (u > 0.5 ? [] : [s[1]]);
      out.push(cell([[ox, oy], ...head(spoke[i], chord[1]), a, m, b, ...head(spoke[j], chord[3]).reverse()], out.length));
      out.push(cell([a, ...tail(spoke[i], chord[1]), e, ...mouth, rays[j], ...tail(spoke[j], chord[3]), b, m], out.length));
    } else out.push(cell([...spoke[i], ...mouth, rays[j], spoke[j][1]], out.length));
  });
  return out;
}

/* front, back: targets from keep(). cells: wedges() instead of the web, and move(cell, i) says where each one is. origin: the blow, sheet px. crack 0..1: how far the cracks have run. split 0..1: the pieces stand
   apart. slide: px the two halves shear along slideAng. fall 0..1: they drop out. turn 0..1: each rolls over to `back`, outward from
   the blow. close 0..1: a turned piece's close-up settles into its place. crops: [{ at, show, zoom }] the piece nearest `at` shows the
   picture about `show`, zoom times larger, until close. wide: crack width. */
export function glass(F, { front, back = front, origin = [640, 360], ring, loop, spokes, seed, crack = 1, split = 0, slide = 0, slideAng = -0.42, fall = 0, turn = 0, close = 1, crops = [], wide = 1, cells = web(origin[0], origin[1], { ring, loop, spokes, seed }), move }) {
  const { g } = F, gl = g.gl, prog = F.air.VANE_SHARD, u = prog.u;
  const cropOf = new Map();
  for (const c of crops) {
    let best, bd = 1e9;
    for (const cell of cells) { const d = Math.hypot(cell.c[0] - c.at[0], cell.c[1] - c.at[1]); if (d < bd && !cropOf.has(cell)) { bd = d; best = cell; } }
    if (best) cropOf.set(best, c);
  }
  const list = cells.map((cell, i) => {
    if (move) return { cell, ox: 0, oy: 0, rot: 0, phi: 0, lift: 0, turned: false, falling: false, ...move(cell, i) };
    const { c, h, u: far, disc } = cell;
    const dx = c[0] - origin[0], dy = c[1] - origin[1], d = Math.hypot(dx, dy) || 1;
    const k = disc ? 0 : split * mix(34, 13, far) * (0.5 + h);
    let ox = (dx / d) * k, oy = (dy / d) * k, rot = disc ? 0 : split * (h - 0.5) * 0.15;
    if (slide) { const side = -dx * Math.sin(slideAng) + dy * Math.cos(slideAng) > 0 ? 1 : -0.22; ox += Math.cos(slideAng) * slide * side; oy += Math.sin(slideAng) * slide * side; }
    const fd = far * 0.5 + h * 0.14, f = fall ? clamp((fall - fd) / (1 - fd)) : 0;
    ox += dx * 0.22 * f; oy += f * f * 1250; rot += f * (h - 0.5) * 3;
    const td = far * 0.44 + h * 0.1, ti = smooth(0, 1, clamp((turn - td) / 0.44)), phi = ti * Math.PI + f * (1 + 2.4 * h);
    return { cell, ox, oy, rot, phi, lift: Math.max(split, Math.sin(ti * Math.PI), Math.min(1, f * 4), Math.min(1, Math.abs(slide) / 40)), turned: ti > 0.5, falling: f > 0 };
  }).filter((s) => s.oy + s.cell.c[1] < 1250).sort((a, b) => a.lift - b.lift || b.cell.u - a.cell.u);

  gl.bindFramebuffer(gl.FRAMEBUFFER, F.paint.fb);
  gl.viewport(0, 0, F.paint.w, F.paint.h);
  gl.useProgram(prog.p);
  g.bind(0, front.tex); gl.uniform1i(u.uFront, 0);
  g.bind(1, back.tex); gl.uniform1i(u.uBack, 1);
  gl.uniform2f(u.uRes, F.paint.w, F.paint.h);
  for (const s of list) {
    const { cell, ox, oy, rot, phi, lift } = s, { pts, c, h } = cell, n = pts.length;
    const sq = Math.max(0.04, Math.abs(Math.cos(phi))), axis = 1.5708 + (h - 0.5) * 1.3, ax = Math.cos(axis), ay = Math.sin(axis), cr = Math.cos(rot), sr = Math.sin(rot), grow = 1 + 0.12 * Math.abs(Math.sin(phi));
    const put = (i, p) => {
      const x = p[0] - c[0], y = p[1] - c[1], X = x * cr - y * sr, Y = x * sr + y * cr, a = X * ax + Y * ay, b = -X * ay + Y * ax;
      const w = clamp(1 - (b * Math.sin(phi)) / 1100, 0.6, 1.5), sx = c[0] + ox + ((a * ax - b * sq * ay) * grow) / w, sy = c[1] + oy + ((a * ay + b * sq * ax) * grow) / w;
      V.set([sx, sy, p[0], p[1]], i * 4); W[i] = w;
      return [sx, sy];
    };
    put(0, c);
    pts.forEach((p, i) => { const q = put(i + 1, p.p); Pn.set(q, i * 2); });
    put(n + 1, pts[0].p);
    cell.edges.forEach((e, i) => {
      if (!e) return Gn.set([0, 0, 0, 0], i * 4);
      const [a, b, d] = e, lo = Math.min(a, b), hi = Math.max(a, b), grown = lift > 0.02 ? 1 : clamp((crack - lo) / Math.max(hi - lo, 0.02));
      const w = mix(2.2, 0.55, d) * wide * (lift > 0.02 ? 0.8 : 1);
      Gn.set(a <= b ? [0, grown, w, 0] : [1 - grown, 1, w, 0], i * 4);
    });
    const crop = cropOf.get(cell), centre = [c[0], c[1]];
    gl.uniform4fv(u.uV, V); gl.uniform1fv(u.uW, W); gl.uniform2fv(u.uP, Pn); gl.uniform4fv(u.uG, Gn);
    gl.uniform1i(u.uN, n);
    gl.uniform2fv(u.uC, centre);
    gl.uniform4f(u.uCrop, ...(crop ? [...crop.show, 1 / crop.zoom, 1 - close] : [0, 0, 1, 0]));
    gl.uniform1f(u.uTurned, s.turned && !s.falling ? 1 : 0);
    gl.uniform1f(u.uLift, lift);
    gl.uniform1f(u.uShade, 1 + lift * (h - 0.55) * 0.55 - 0.35 * Math.abs(Math.sin(phi)) - (s.falling && Math.cos(phi) < 0 ? 0.45 : 0));
    gl.uniform1f(u.uSheen, (h - 0.5) * 120 + 260 * Math.sin(phi) - 90 * split);
    if (lift > 0.02) { // its thickness, seen under the lower edge
      const t = Math.min(1, lift * 2.5) * (3 + 6 * h);
      gl.uniform2f(u.uOff, t * 0.5, t); gl.uniform1f(u.uSolid, 1);
      gl.drawArrays(gl.TRIANGLE_FAN, 0, n + 2);
    }
    gl.uniform2f(u.uOff, 0, 0); gl.uniform1f(u.uSolid, 0);
    gl.drawArrays(gl.TRIANGLE_FAN, 0, n + 2);
  }
}

export function flare(P, x, y, k = 1) {
  if (k <= 0) return;
  P.fill(Array.from({ length: 12 }, (_, i) => [x + 26 * k * Math.cos(i * 0.5236), y + 26 * k * Math.sin(i * 0.5236)]), { col: [0.6, 1.2, 1.2], add: 1, soft: 24 * k, a1: 0.8, wob: 0 });
  for (const [a, l, w] of [[0.08, 190, 5], [1.62, 120, 4], [0.86, 60, 3], [2.4, 54, 3]]) {
    const c = Math.cos(a) * l * k, s = Math.sin(a) * l * k;
    P.line([[x - c, y - s], [x, y], [x + c, y + s]], [0, w * k, 0], [1.5, 2.3, 2.25], { wob: 0 });
  }
}

// ---- the box of mirrors: six panes come in from the edges and fold the picture back on itself -----------------------------------------
const BOX = glsl`#version 300 es
precision highp float; uniform sampler2D uTex; uniform float uK, uT, uOne; uniform vec4 uA; uniform vec3 uRa, uRb; in vec2 vUv; out vec4 o;
float R(int i) { return i < 3 ? uRa[i] : uRb[i - 3]; }
vec2 st(vec2 p) { vec2 q = vec2(p.x / 1280., 1. - p.y / 720.); return 1. - abs(mod(q, 2.) - 1.); }
vec2 way(int i) { float a = float(i) * 1.0472 + .2; return vec2(cos(a), sin(a)); }
void main() {
  vec2 p0 = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), p = p0, C = uA.xy;
  int first = -1, folds = 0; float e0 = 0., seam = 1e4;
  for (int it = 0; it < 6; it++) {
    float best = 0., next = -1e4; int who = -1;
    for (int i = 0; i < 6; i++) {
      float d = dot(p - C, way(i)) - R(i);
      if (d > best) { next = max(next, who < 0 ? -1e4 : best); best = d; who = i; } else next = max(next, d);
    }
    if (who < 0) break;
    if (it == 0) { first = who; e0 = best; seam = best - max(next, 0.); }
    p -= 2. * best * way(who);
    folds++;
  }
  vec3 c = texture(uTex, st(p)).rgb;
  if (first == 4) c = texture(uTex, st(uA.zw + (p0 - C - way(4) * (R(4) + 150.)) / 2.3)).rgb; // one of them has caught his face
  if (first >= 0) {
    float l = dot(c, vec3(.3, .59, .11)), k = float(min(folds, 3));
    c = mix(c, vec3(l) * vec3(.45, 1.05, 1.1), .18 * k) * (first == 4 ? .92 : 1. - .17 * k) + vec3(.004, .03, .038) * k;
    float u = dot(p0, way(first).yx * vec2(1, -1)) + float(first) * 137.;
    c += vec3(.08, .24, .25) * (smoothstep(34., 30., abs(mod(u, 520.) - 180.)) * .6 + smoothstep(8., 6., abs(mod(u, 520.) - 244.)));
    c = mix(c, vec3(.004, .03, .042), smoothstep(5.5, 4., seam));
    c = mix(c, vec3(.5, .9, .9), smoothstep(2., .8, abs(seam - 6.5)));
    c = mix(c, vec3(.01, .09, .11), smoothstep(19., 17., e0));
    c = mix(c, vec3(.1, .43, .45), smoothstep(12., 10.5, e0) * step(3., e0));
    c = mix(c, vec3(.78, 1.05, 1.02), smoothstep(4.5, 3., e0));
    c = mix(c, vec3(.002, .012, .018), smoothstep(2., .8, abs(e0 - 20.)));
  }
  if (first >= 0) c = mix(c, c * .06 + vec3(.001, .008, .012), uOne * smoothstep(12., 15., e0)); // the lights go out in every pane: one cell holds him
  o = vec4(c, 1);
}`;

// tex: the picture, from keep(). k 0..1: the panes close. at: what they close on. face: the point of the picture one pane catches.
// hold: how far in from `at` the panes stop. one 0..1: all but the cell he stands in go dark. It paints the whole frame
export function mirrors(F, tex, { k, at = [640, 360], face = at, hold = 215, t = 0, one = 0 }) {
  const r = [0, 1, 2, 3, 4, 5].map((i) => mix(940, hold * (0.92 + 0.3 * hash(i + 3)), outBack(clamp((k - [0.05, 0.3, 0, 0.22, 0.12, 0.38][i]) / 0.6) * 0.999)));
  F.g.draw(F.air.VANE_BOX, F.paint, { uTex: tex.tex, uK: k, uT: t, uOne: one, uA: [...at, ...face], uRa: r.slice(0, 3), uRb: r.slice(3) });
}

// ---- one pane of the box: a slab of dark glass with a bevelled edge, its glints, and a dim mirrored likeness inside it --------------
const PANE = glsl`#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec4 uQa, uQb, uAt, uK; in vec2 vUv; out vec4 o;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  vec2 Q[4] = vec2[4](uQa.xy, uQa.zw, uQb.xy, uQb.zw);
  float d = -1e4;
  for (int i = 0; i < 4; i++) { vec2 a = Q[i], e = Q[(i + 1) % 4] - a; d = max(d, dot(p - a, normalize(vec2(e.y, -e.x)))); }
  float al = smoothstep(.9, -.9, d), in_ = -d;
  if (al <= 0.) discard;
  vec3 c = mix(vec3(.012, .066, .082), vec3(.002, .018, .028), clamp((p.y - uAt.y) / 700. + .5 + (p.x - uAt.x) / 1500., 0., 1.));
  vec2 q = uAt.zw + (p - uAt.xy) * vec2(uK.x, 1.) / uK.y;
  if (q.x > 0. && q.x < 1280. && q.y > 0. && q.y < 720.) { vec4 r = texture(uTex, vec2(q.x / 1280., 1. - q.y / 720.)); c = c * (1. - r.a * uK.z) + r.rgb * vec3(.42, .9, .95) * uK.z; }
  float g = dot(p - uAt.xy, normalize(vec2(1., .5)));
  c += vec3(.03, .12, .13) * (smoothstep(46., 40., abs(mod(g, 610.) - 140.)) * .7 + smoothstep(8., 6., abs(mod(g, 610.) - 212.)));
  c = mix(c, vec3(.05, .24, .27), smoothstep(26., 24., in_));
  c = mix(c, vec3(.002, .012, .018), smoothstep(2.2, .8, abs(in_ - 26.)));
  c = mix(c, vec3(.75, 1.05, 1.), smoothstep(10., 8., in_));
  c = mix(c, vec3(.002, .01, .016), smoothstep(4.5, 3., in_));
  c = mix(c, c * .1, uK.w * smoothstep(8., 14., in_));
  o = vec4(c * al, al);
}`;
// quad: four corners clockwise in sheet px. src: the point of tex shown at the pane's middle, mirrored unless flip is -1
export function pane(F, tex, quad, { src = [640, 360], scale = 1, flip = -1, show = 0.6, dark = 0 } = {}) {
  const c = [0, 1].map((k) => quad.reduce((v, q) => v + q[k], 0) / 4);
  F.g.draw(F.air.VANE_PANE, F.paint, { uTex: tex.tex, uQa: quad.slice(0, 2).flatMap(([x, y]) => [x + F.jolt[0], y + F.jolt[1]]), uQb: quad.slice(2).flatMap(([x, y]) => [x + F.jolt[0], y + F.jolt[1]]), uAt: [c[0] + F.jolt[0], c[1] + F.jolt[1], ...src], uK: [flip, scale, show, dark] }, "over");
}
