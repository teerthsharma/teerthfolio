// Full-frame painted air. Every export is one look, compiled as its own program, in sheet coordinates (1280 x 720) so it moves with the camera.
import { glsl, NOISE } from "./gl.js";

export const HEAD = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform float uT, uK; uniform vec4 uA, uB; uniform vec3 uCam;
${NOISE}
vec2 sheet() { vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720); return (s - vec2(640, 360)) / uCam.z + vec2(640, 360) + uCam.xy; }
`;

export const STORM = HEAD + glsl`
// cursed energy: slow smoke, veins of light torn along it, the smoke lit from the veins
float vein(vec2 p, float s, float w) { vec2 q = p + 46. * (vec2(fbm(p * .009 + s), fbm(p * .009 + s + 40.)) - .5) + 11. * (vec2(fbm(p * .05 + s), fbm(p * .05 - s)) - .5); return w / (abs(q.x) + w * .12); }
void main() {
  vec2 p = sheet(), c = (p - vec2(640, 330)) / 640.;
  float t = uT * .12;
  vec2 q = p * .0042; vec2 w = vec2(fbm(q + t * .6), fbm(q + vec2(5.2, 1.3) - t)); vec2 w2 = vec2(fbm(q * 1.8 + 3. * w + t), fbm(q * 1.8 + 3. * w + 8.3));
  float smoke = fbm9(q * vec2(3.4, 1.7) + 1.5 * w2);
  float torn = ridge(q * vec2(4.2, 1.5) + 1.1 * w2 + 7.);
  float edge = smoothstep(.2, 1., abs(c.x));
  float heat = smoothstep(.42, .9, smoke * .72 + torn * .42) * (.12 + .75 * edge) + .5 * smoothstep(.8, -.1, abs(c.x)) * smoothstep(.1, .7, c.y + .3) * smoke;
  float v = 0.;
  for (int i = 0; i < 7; i++) {
    float f = float(i), side = i % 2 == 0 ? -1. : 1.;
    float tw = floor(uT * 12.) / 12.;
    vec2 a = vec2(640. + side * (330. + 95. * f * .75 + 30. * hash(vec2(f, 3.))), 360.);
    float lean = side * (.28 + .3 * hash(vec2(f, 9.)));
    vec2 r = p - a; r.x += r.y * lean * 1.; float fl = .55 + .45 * hash(vec2(f, floor(uT * 8. + f)));
    v += vein(r, f * 13. + tw * .9, 2.4 + 2.6 * hash(vec2(f, 1.))) * fl * smoothstep(1.25, .2, abs(r.y) / 420.);
  }
  float rd = ridge(p * vec2(.009, .0045) + w * 1.2 + t);
  v += 1.6 * smoothstep(.62, .95, rd) * edge * smoothstep(.45, .8, smoke);
  vec3 col = mix(uB.rgb, uA.rgb * .62, clamp(heat, 0., 1.));
  col += uA.rgb * heat * heat * .4;
  col += uA.rgb * min(v, 7.) * .3 * uK * (.35 + smoke) + vec3(1., .5, .42) * smoothstep(3.2, 11., v) * uK;
  col *= .72 + .5 * fbm9(p * vec2(.02, .05));                       // dry brush
  float tex = fbm(p * vec2(.6, .22)); col *= .9 + .2 * tex;
  o = vec4(max(col, 0.), 1);
}`;

export const EMBERS = HEAD + glsl`
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int L = 0; L < 4; L++) {
    float s = 46. + 58. * float(L); vec2 q = p + vec2(26. * sin(uT * .8 + float(L)), uT * (70. + 60. * float(L)));
    q.x += 18. * sin(q.y * .013 + float(L) * 2.);
    vec2 i = floor(q / s), h = hash2(i + float(L) * 37.); if (h.x > .42) continue;
    vec2 r = (q / s - i - .5 - (h - .5) * .6) * s; float a = h.y * 6.28 + uT * 3.; r = mat2(cos(a), sin(a), -sin(a), cos(a)) * r;
    float z = (.9 + 1.5 * hash(i + 4.)) * (1. + .55 * float(L)), d = length(r * vec2(1., 2.2 + h.y * 2.));
    c += (smoothstep(z, z * .35, d) * vec3(2.6, .8, .5) + uA.rgb * .35 * exp(-d / (z * 2.4))) * (.5 + .5 * sin(uT * 14. + h.x * 40.));
  }
  o = vec4(c * uK, 0);
}`;

export const MIST = HEAD + glsl`
void main() { // drifting low smoke in front of things, denser downwards
  vec2 p = sheet(); vec2 q = p * vec2(.0035, .008) + vec2(uT * .05, 0.);
  float n = fbm9(q + 1.6 * vec2(fbm(q * 2. - uT * .07), fbm(q * 2. + 4.)));
  float a = smoothstep(.38, .82, n + uB.w * ((p.y - uB.z) / 360.)) * uA.a * uK;
  o = vec4(uA.rgb * a, a);
}`;

export const SPEED = HEAD + glsl`
void main() { // focus lines toward uB.xy, redrawn on twos
  vec2 p = sheet() - uB.xy; float a = atan(p.y, p.x), r = length(p) / 700., f = floor(uT * 12.);
  float n = noise(vec2(a * 34., f * 7.)) * .6 + noise(vec2(a * 90., f * 3.)) * .4;
  float l = smoothstep(.60, .66, n) * smoothstep(uB.z, uB.z + .5, r + .25 * (n - .5)) * uA.a * uK;
  o = vec4(uA.rgb * l, l);
}`;

export const PLATE = HEAD + glsl`
uniform sampler2D uTex; // a captured frame; uA.a tints it toward uA.rgb from the edges in, torn by smoke
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 c = texture(uTex, uv).rgb; vec2 d = (p - uB.xy) / 700.;
  float n = fbm9(p * .008 + vec2(0., uT * .5)), l = dot(c, vec3(.3, .59, .11));
  float k = smoothstep(1.15 - uA.a * 1.5, 1.45 - uA.a * 1.5, length(d) + .55 * n);
  o = vec4(mix(c, uA.rgb * (.08 + .75 * l * l + .35 * n * n), k * step(.001, uA.a)), 1);
}`;

export const LAKE = HEAD + glsl`
void main() { // a still lake of blood from the horizon uB.x down, rings spreading from uB.yz at age uB.w
  vec2 p = sheet(); float y = p.y - uB.x; if (y < 0.) discard;
  float z = 90. / (y + 6.); vec2 w = vec2((p.x - 640.) * z, z * 260.);
  float n = fbm(vec2(w.x * .012, w.y * .09 - uT * .25)), g = ridge(vec2(w.x * .008, w.y * .05) + .3 * n);
  vec2 r = (p - uB.yz) * vec2(1., 3.6); float d = length(r), ring = 0.;
  for (int i = 0; i < 4; i++) { float R = max(0., uB.w - float(i) * .16) * 620.; ring += step(1., R) * smoothstep(9., 0., abs(d - R + 6. * (n - .5))) * exp(-R / 520.); }
  vec3 c = mix(vec3(.05, .004, .01), uA.rgb * .34, smoothstep(.35, .85, g) * smoothstep(0., 120., y));
  c += uA.rgb * .55 * smoothstep(.72, .9, g) * smoothstep(260., 0., y) + uA.rgb * ring * 1.3 + vec3(1., .6, .5) * ring * ring * .7;
  o = vec4(c, 1);
}`;
