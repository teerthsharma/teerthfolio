// A cel painter in one fragment shader. A layer is a closed curve (fill) or an open one with a width at every point (line). The
// shader measures the signed distance d to the curve and the outward normal n at its nearest point, and what makes it a cel comes from
// (d, n): ink heavier on the side away from the light, a hard shade band, a hard rim, an airbrushed edge.
import { glsl, NOISE } from "./gl.js";

const VERT = glsl`#version 300 es
precision highp float;
uniform vec4 uBox; uniform mat3 uCam; uniform vec2 uSheet; out vec2 vP;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vP = mix(uBox.xy, uBox.zw, q);
  vec2 s = (uCam * vec3(vP, 1.)).xy / uSheet;
  gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.);
}`;

const FRAG = glsl`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec2 vP; out vec4 o;
uniform sampler2D uPts;           // xy, width
uniform ivec2 uA, uClip, uCut;    // start, count: the curve, what it is painted inside of, what it is painted outside of
uniform bool uLine;
uniform float uPx, uSeed;
uniform vec4 uCol, uCol2;         // col2.a: 1 = use the gradient
uniform vec4 uGrad;               // from, to
uniform vec2 uGradK;              // hardness 0..1, jaggedness (px)
uniform vec4 uInk; uniform vec2 uInkW; // colour; width, how much heavier away from the light
uniform vec2 uLight;
uniform vec4 uShade; uniform float uShadeW;
uniform vec4 uRim; uniform vec3 uRimW; // width, direction
uniform float uInkFade, uSoft, uTex, uAdd, uWob, uClipSoft;
${NOISE}
ivec2 at(int i) { return ivec2(i & 1023, i >> 10); }
// signed distance (negative inside), and the way out
vec3 poly(vec2 p, ivec2 r) {
  float best = 1e12, s = 1.; vec2 bv = vec2(0);
  vec2 b = texelFetch(uPts, at(r.x + r.y - 1), 0).xy;
  for (int i = 0; i < r.y; i++) {
    vec2 a = texelFetch(uPts, at(r.x + i), 0).xy;
    vec2 e = b - a, w = p - a;
    vec2 v = w - e * clamp(dot(w, e) / max(dot(e, e), 1e-9), 0., 1.);
    float d = dot(v, v);
    if (d < best) { best = d; bv = v; }
    bvec3 c = bvec3(p.y >= a.y, p.y < b.y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
    b = a;
  }
  float d = sqrt(best);
  return vec3(s * d, s * bv / max(d, 1e-6));
}
vec2 stroke(vec2 p, ivec2 r) {
  float best = 1e9, along = 0.;
  vec3 a = texelFetch(uPts, at(r.x), 0).xyz;
  for (int i = 1; i < r.y; i++) {
    vec3 b = texelFetch(uPts, at(r.x + i), 0).xyz;
    vec2 e = b.xy - a.xy, w = p - a.xy;
    float h = clamp(dot(w, e) / max(dot(e, e), 1e-9), 0., 1.);
    float d = length(w - e * h) - mix(a.z, b.z, h) * .5;
    if (d < best) { best = d; along = (float(i - 1) + h) / float(r.y - 1); }
    a = b;
  }
  return vec2(best, along);
}
float cover(float d) { return clamp(.5 - d / uPx, 0., 1.); }
void main() {
  vec2 p = vP;
  p += uWob * (vec2(fbm(p * .045 + uSeed), fbm(p * .045 + uSeed + 31.7)) - .5);
  float mask = 1.;
  if (uClip.y > 0) mask *= clamp(.5 - poly(p, uClip).x / max(uPx, uClipSoft), 0., 1.);
  if (uCut.y > 0) mask *= clamp(.5 + poly(p, uCut).x / uPx, 0., 1.);
  if (mask <= 0.) discard;
  float g = 0., raw = 1.;
  if (uCol2.a > 0.) {
    vec2 ab = uGrad.zw - uGrad.xy;
    vec2 q = p + uGradK.y * (vec2(noise(p * .11), noise(p * .11 + 9.)) - .5);
    g = clamp(dot(q - uGrad.xy, ab) / dot(ab, ab), 0., 1.);
    raw = g; float w = mix(.5, .004, uGradK.x);
    g = smoothstep(.5 - w, .5 + w, g);
  }
  vec4 col = vec4(mix(uCol.rgb, uCol2.rgb, g), uCol.a);
  if (uTex > 0.) {
    float t = fbm(vec2(dot(p, vec2(.92, .39)) * .05, dot(p, vec2(-.39, .92)) * .35)) * .6 + fbm(p * .7) * .4;
    col.rgb *= 1. + (t - .5) * uTex;
  }
  float a;
  if (uLine) {
    vec2 s = stroke(p, uA);
    a = uSoft > 0. ? 1. - smoothstep(-uSoft, uSoft, s.x) : cover(s.x);
  } else {
    vec3 s = poly(p, uA); float di = -s.x;
    if (uShade.a > 0.) col.rgb = mix(col.rgb, uShade.rgb, uShade.a * cover(di - uShadeW * max(0., -dot(s.yz, uLight)) * (.8 + .4 * noise(p * .06))));
    if (uRim.a > 0.) col.rgb = mix(col.rgb, uRim.rgb, uRim.a * cover(di - uRimW.x * smoothstep(.15, .9, dot(s.yz, uRimW.yz)) * (.65 + .7 * noise(p * .05 + 4.))));
    a = uSoft > 0. ? 1. - smoothstep(-uSoft, uSoft, s.x) : cover(s.x);
    if (uInkW.x > 0.) {
      float w = uInkW.x * (1. + uInkW.y * max(0., -dot(s.yz, uLight))) * (.72 + .56 * noise(p * .035 + 2.));
      if (uInkFade > 0.) w *= smoothstep(0., uInkFade, raw); // a lock has no line where it grows out of the head
      float k = cover(abs(s.x) - w * .5) * uInk.a * step(.02, w);
      col.rgb = mix(col.rgb, uInk.rgb, k); a = max(a, k);
    }
  }
  a *= col.a * mask;
  if (a <= 0.) discard;
  o = vec4(col.rgb * a, a * (1. - uAdd));
}`;

const hex = (c) => {
  if (Array.isArray(c)) return c;
  const n = parseInt(c.slice(1, 7), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
export const rgb = hex;
export const mix = (a, b, t) => a + (b - a) * t;
export const mixc = (a, b, t) => hex(a).map((v, i) => mix(v, hex(b)[i], t));
export const scale = (c, k) => hex(c).map((v) => v * k);

// Control points [x, y, corner?] to a polyline: Catmull-Rom between corners. Width for lines travels with the point.
export function curve(pts, closed, step = 4) {
  const n = pts.length, out = [];
  const P = (i) => (closed ? pts[(i + n) % n] : pts[Math.min(n - 1, Math.max(0, i))]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const b = P(i), c = P(i + 1);
    const a = b[2] ? b : P(i - 1), d = c[2] ? c : P(i + 2);
    const len = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.max(1, Math.min(14, Math.ceil(len / step)));
    const wb = b.w ?? 1, wc = c.w ?? 1;
    // tangents limited by this span, so a long neighbour cannot make a short span loop
    const t = (p, q, r) => { const m = [(r[0] - p[0]) / 2, (r[1] - p[1]) / 2], l = Math.hypot(...m) || 1, s = Math.min(1, (len * 1.1) / l); return [m[0] * s, m[1] * s]; };
    const m0 = t(a, b, c), m1 = t(b, c, d);
    for (let j = 0; j < k; j++) {
      const u = j / k, u2 = u * u, u3 = u2 * u;
      const h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = -2 * u3 + 3 * u2, h3 = u3 - u2;
      out.push([h0 * b[0] + h1 * m0[0] + h2 * c[0] + h3 * m1[0], h0 * b[1] + h1 * m0[1] + h2 * c[1] + h3 * m1[1], mix(wb, wc, u)]);
    }
  }
  if (!closed) { const e = pts[n - 1]; out.push([e[0], e[1], e.w ?? 1]); }
  return out;
}

const CAP = 1024 * 256;

export class Painter {
  constructor(g) {
    this.g = g;
    this.prog = g.program(VERT, FRAG);
    this.data = new Float32Array(CAP * 4);
    this.tex = g.dataTexture(1024, CAP / 1024);
    this.queue = [];
    this.n = 0;
    this.stack = [];
    this.light = [-0.5, -0.86];
    this.boil = 0;
  }
  // points pass through every function on the stack, innermost first: a rig is a list of such functions
  with(fn, draw) { this.stack.push(fn); try { draw(); } finally { this.stack.pop(); } }
  put(pts) {
    const start = this.n;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) {
      this.data.set([q[0], q[1], q[2] ?? 1, 0], this.n++ * 4);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    if (this.n > CAP) throw new Error("painter: too many points in one frame");
    return { r: [start, pts.length], box: [x0, y0, x1, y1] };
  }
  bend(pts, z) {
    let q = pts;
    for (let i = this.stack.length - 1; i >= 0; i--) { const f = this.stack[i]; q = q.map((p) => { const s = f(p[0], p[1], z); return [s[0], s[1], (p[2] ?? 1) * (s[2] ?? 1)]; }); }
    return q;
  }
  fill(pts, o = {}) {
    const z = o.z ?? 0, a = this.put(this.bend(curve(pts, true, o.step), z));
    this.queue.push({ ...o, a: a.r, box: a.box, clip: o.clip && this.put(this.bend(curve(o.clip, true), o.clipZ ?? z)).r, cut: o.cut && this.put(this.bend(curve(o.cut, true), o.clipZ ?? z)).r, grad: o.grad && this.bend([[o.grad[0], o.grad[1]], [o.grad[2], o.grad[3]]], z).flatMap((p) => [p[0], p[1]]) });
  }
  // w: one width, or several spread along the line (0 at an end is a taper)
  line(pts, w, col, o = {}) {
    const W = Array.isArray(w) ? w : [0, w, 0];
    const c = curve(pts, false, o.step), z = o.z ?? 0;
    c.forEach((p, i) => { const u = (i / Math.max(1, c.length - 1)) * (W.length - 1), k = Math.min(W.length - 2, Math.floor(u)); p[2] = mix(W[k], W[k + 1], u - k); });
    const a = this.put(this.bend(c, z)), m = Math.max(...W);
    this.queue.push({ ...o, line: true, col, a: a.r, box: [a.box[0] - m, a.box[1] - m, a.box[2] + m, a.box[3] + m], clip: o.clip && this.put(this.bend(curve(o.clip, true), o.clipZ ?? z)).r, cut: o.cut && this.put(this.bend(curve(o.cut, true), o.clipZ ?? z)).r });
  }
  // cam: 3x3 column-major, sheet px to sheet px
  flush(target, cam = [1, 0, 0, 0, 1, 0, 0, 0, 1]) {
    const { g } = this, gl = g.gl;
    g.upload(this.tex, this.data, 1024, Math.ceil(this.n / 1024) || 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
    gl.viewport(0, 0, target.w, target.h);
    gl.useProgram(this.prog.p);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = this.prog.u, zoom = Math.hypot(cam[0], cam[1]);
    g.bind(0, this.tex); gl.uniform1i(u.uPts, 0);
    gl.uniformMatrix3fv(u.uCam, false, cam);
    gl.uniform2f(u.uSheet, 1280, 720);
    const px = 1280 / target.w / zoom;
    gl.uniform1f(u.uPx, px);
    for (const d of this.queue) {
      const m = (d.inkW ?? 0) * 2 + (d.soft ?? 0) + (d.wob ?? 0.8) + 2 * px;
      const l = d.light ?? this.light;
      gl.uniform4f(u.uBox, d.box[0] - m, d.box[1] - m, d.box[2] + m, d.box[3] + m);
      gl.uniform2iv(u.uA, d.a);
      gl.uniform2iv(u.uClip, d.clip ?? [0, 0]);
      gl.uniform2iv(u.uCut, d.cut ?? [0, 0]);
      gl.uniform1i(u.uLine, d.line ? 1 : 0);
      gl.uniform4f(u.uCol, ...hex(d.col ?? "#000000"), d.a1 ?? 1);
      gl.uniform4f(u.uCol2, ...hex(d.col2 ?? "#000000"), d.col2 ? 1 : 0);
      gl.uniform4fv(u.uGrad, d.grad ?? [0, 0, 0, 1]);
      gl.uniform2f(u.uGradK, d.hard ?? 0, d.jag ?? 0);
      gl.uniform4f(u.uInk, ...hex(d.ink ?? "#120d12"), d.inkA ?? 1);
      gl.uniform2f(u.uInkW, d.inkW ?? 0, d.inkV ?? 0.8);
      gl.uniform2fv(u.uLight, l);
      gl.uniform4f(u.uShade, ...hex(d.shade ?? "#000000"), d.shade ? d.shadeA ?? 1 : 0);
      gl.uniform1f(u.uShadeW, d.shadeW ?? 10);
      gl.uniform4f(u.uRim, ...hex(d.rim ?? "#000000"), d.rim ? d.rimA ?? 1 : 0);
      gl.uniform3f(u.uRimW, d.rimW ?? 4, ...(d.rimDir ?? [0.7, -0.7]));
      gl.uniform1f(u.uInkFade, d.inkFade ?? 0);
      gl.uniform1f(u.uSoft, d.soft ?? 0);
      gl.uniform1f(u.uTex, d.tex ?? 0);
      gl.uniform1f(u.uAdd, d.add ?? 0);
      gl.uniform1f(u.uWob, d.wob ?? 0.8);
      gl.uniform1f(u.uClipSoft, d.clipSoft ?? 0);
      gl.uniform1f(u.uSeed, this.boil * 7.31);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
    this.queue.length = 0;
    this.n = 0;
  }
}
