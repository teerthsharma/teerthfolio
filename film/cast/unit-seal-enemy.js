// The Leopard film's Angel: rows of eyes on turning bands, opened into a flower with no last petal, under a ring from horizon to horizon.
// SKYLINE is the place every shot stands in: the sky, the ring, the dead flat red sea and the small town.
import { glsl } from "../gl.js";

export const SKYLINE = glsl`
float ringD(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; float l = length(q); return (l - 1.) * length(p - c) / max(l, 1e-3); }
float box(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return max(d.x, d.y); }
vec3 sky(vec2 p, float hz, vec2 rc, vec2 rr) {
  float h = clamp((hz - p.y) / hz, 0., 1.);
  vec3 c = mix(vec3(.30, .025, .045), vec3(.004, .002, .012), smoothstep(0., .5, h));
  c += vec3(.05, .008, .02) * smoothstep(.45, .75, fbm(p * vec2(.004, .02))) * (1. - h) * step(p.y, hz);
  float d = ringD(p, rc, rr), a = atan((p.y - rc.y) / rr.y, (p.x - rc.x) / rr.x);
  c += vec3(.86, .9, .84) * smoothstep(3.6, 2.2, abs(d));
  c += vec3(.2, .23, .25) * exp(-abs(d) / 16.) * (.85 + .15 * sin(a * 90. + uT));
  c += vec3(.5, .55, .55) * smoothstep(1.4, .4, abs(d - 17.));
  return c;
}
vec3 town(vec2 p, vec3 c, float hz, float k) {
  vec2 q = vec2(p.x, hz - p.y) / k;
  float id = floor(q.x / 23.), h = 7. + 24. * pow(hash(vec2(id, 3.)), 2.) * step(.25, hash(vec2(id, 9.)));
  float roof = h + 6. * max(0., 1. - abs(fract(q.x / 23.) - .5) * 2.) * step(.55, hash(vec2(id, 5.)));
  float m = step(0., q.y) * step(q.y, roof);
  float px = mod(q.x, 190.) - 95., pole = step(abs(px), 1.3) * step(0., q.y) * step(q.y, 62.) + step(abs(px), 9.) * step(abs(q.y - 57.), 1.2);
  float u = fract(q.x / 190. + .5), wire = step(abs(q.y - (58. - 17. * 4. * u * (1. - u))), .7) + step(abs(q.y - (50. - 14. * 4. * u * (1. - u))), .6);
  c = mix(c, vec3(.012, .002, .012), clamp(m + pole + wire * .9, 0., 1.));
  vec2 w = p - vec2(1010., hz - 13. * k);
  c = mix(c, vec3(1.9, 1.25, .5), step(box(w, vec2(0), vec2(3.2, 4.2) * k), 0.));
  c += vec3(.5, .24, .05) * exp(-length(w) / (16. * k));
  for (int i = 0; i < 2; i++) { vec2 l = p - vec2(236. + 17. * float(i) * k, hz - 30. * k); c = mix(c, fract(uT * 1.1 + .5 * float(i)) < .5 ? vec3(2.2, .12, .08) : vec3(.12, .01, .01), smoothstep(3.6 * k, 2.4 * k, length(l))); if (fract(uT * 1.1 + .5 * float(i)) < .5) c += vec3(.4, .02, .02) * exp(-length(l) / (12. * k)); }
  float post = step(box(p, vec2(236. + 8.5 * k, hz - 15. * k), vec2(1.4, 16.) * k), 0.);
  vec2 b = p - vec2(236. + 24. * k, hz - 12. * k);
  float bar = step(box(b, vec2(36. * k, 0.), vec2(36., 1.8) * k), 0.);
  c = mix(c, vec3(.012, .002, .012), post);
  c = mix(c, mix(vec3(.012), vec3(.9, .5, .05), step(.5, fract(b.x / (16. * k)))), bar * .8);
  return c;
}
vec3 eyeAt(vec2 e, float open, vec2 look) {
  float lidY = (1. - e.x * e.x) * .56;
  float inside = step(abs(e.x), 1.) * smoothstep(.04, -.02, abs(e.y) - lidY * open);
  float iris = inside * smoothstep(.32, .27, length((e - look) * vec2(1., 1.)));
  float line = step(abs(e.x), 1.05) * smoothstep(.13, .06, abs(abs(e.y) - lidY * open - .03)) + step(abs(e.x), .95) * smoothstep(.09, .03, abs(e.y + lidY * .9 + .34)) * .5;
  return vec3(inside, iris, clamp(line, 0., 1.));
}
// spin: how far the bands have turned. first: the one yellow eye
vec3 orb(vec2 d, float R, float r, float open, float spin, float first) {
    vec3 n = vec3(d / R, sqrt(max(0., 1. - r * r / (R * R))));
    float tl = -.42, ro = -.16;
    n.xy = mat2(cos(ro), sin(ro), -sin(ro), cos(ro)) * n.xy;
    n.yz = mat2(cos(tl), sin(tl), -sin(tl), cos(tl)) * n.yz;
    float lat = asin(clamp(n.y, -1., 1.)), lon = atan(n.x, n.z);
    float bands = 7., bv = (lat / 3.14159 + .5) * bands, band = floor(bv), dir = mod(band, 2.) < 1. ? 1. : -1.;
    float cnt = max(5., floor(17. * cos((band + .5) / bands * 3.14159 - 1.5708) + .5));
    float lv = (lon / 6.28318) * cnt + dir * spin + .5 * mod(band, 2.);
    vec2 e = vec2((fract(lv) - .5) * 2.25, (fract(bv) - .5) * 2.3);
    bool white = mod(band, 2.) < 1.;
    vec3 base = white ? vec3(.88, .86, .80) : vec3(.018, .008, .035);
    vec3 ball = base;
    vec3 look = normalize(vec3(0, 0, 1) - n * 0.);
    vec2 toLens = -d / R * vec2(.34, .3);
    float one = step(abs(band - 4.), .1) * step(abs(floor(lv) - floor(spin)), .1);
    float op = max(open, first * one);
    vec3 ey = eyeAt(e, op, toLens);
    vec3 sclera = white ? vec3(.99, .97, .9) : vec3(.82, .8, .76);
    ball = mix(ball, sclera * (.34 + .6 * smoothstep(.34, -.2, -e.y * 0. + abs(e.y + .12))), ey.x);
    float ir = length(e - toLens);
    ball = mix(ball, mix(vec3(.9, .06, .08), vec3(.28, .0, .05), smoothstep(.1, .36, ir)), ey.y);
    ball = mix(ball, vec3(2.4, 1.6, .3), ey.y * one * step(open, .5));
    ball = mix(ball, vec3(.01, .0, .01), ey.y * smoothstep(.17, .13, ir));
    ball = mix(ball, vec3(1.1, .9, .9), ey.x * smoothstep(.045, .02, length(e - toLens - vec2(.1, -.1))));
    vec3 lidInk = white ? vec3(.02, .0, .03) : vec3(.9, .88, .84);
    if (op > .12) ball = mix(ball, lidInk, ey.z);
    else { // shut: one heavy lid curving down, its lashes, a crease above
      float x = e.x, cur = .2 * (1. - x * x) - .06, in_ = step(abs(x), 1.);
      float lid = in_ * smoothstep(.12, .06, abs(e.y - cur));
      float lash = in_ * step(cur, e.y) * step(e.y, cur + .26 * (1. - .5 * x * x)) * smoothstep(.22, .1, abs(fract((x - (e.y - cur) * x * .9) * 4.2) - .5));
      float crease = step(abs(x), .9) * smoothstep(.08, .03, abs(e.y + .42 * (1. - x * x) - .06));
      ball = mix(ball, lidInk, max(max(lid, lash * .9), crease * .5));
    }
    float seam = smoothstep(.07, .03, min(fract(bv), 1. - fract(bv)));
    ball = mix(ball, vec3(.0), seam);
    ball = mix(ball, vec3(.016, .006, .03), smoothstep(.8, .86, abs(n.y))); // no star where the bands would meet
    float ld = dot(vec3(d / R, sqrt(max(0., 1. - r * r / (R * R)))), normalize(vec3(.75, -.4, .45)));
    float cel = mix(.2, 1., smoothstep(-.02, .06, ld));
    ball *= cel * mix(vec3(.75, .68, 1.), vec3(1.), smoothstep(.0, .1, ld));
    ball += vec3(.55, .04, .07) * smoothstep(.8, .99, r / R) * smoothstep(-.1, .7, d.y / R);
    ball += vec3(.3, .36, .4) * smoothstep(.93, .995, r / R) * smoothstep(.0, .8, dot(d / R, vec2(.8, -.5)));
  return ball;
}
`;

const ANGEL = SKYLINE + glsl`
// too large for the frame: never seen whole. uB: the yellow eye, the bands' turn, the petals' opening, the radius gone dark from the wound
const vec2 O = vec2(752, 104), WOUND = vec2(700, 470);
const float R = 410., HZ = 600.;
void main() {
  vec2 p = sheet();
  vec3 c = sky(p, HZ, vec2(640, 640), vec2(664, 560));
  vec2 d = p - O; float r = length(d), a = atan(d.y, d.x);
  if (r > R * .9 && p.y < HZ) {
    float u = log(r / R), du = .31, N = 13.;
    float shadow = 1.;
    int hit = 0;
    for (int k0 = 0; k0 < 3 && hit == 0; k0++) {
      float k = float(k0);
      float v = a / 6.28318 * N + (mod(k, 2.) < 1. ? 1. : -1.) * uT * .02 + .5 * mod(k, 2.);
      float s = (u - k * du + .03) / (du * 1.95 * max(uB.z, .04)), w = (fract(v) - .5) * 2.;
      if (s < 0. || s > 1.1) continue;
      float wide = sin(3.14159 * clamp(s * .8 + .14, 0., 1.)) * (1. - .7 * smoothstep(.68, 1., s));
      float edge = min(wide * 1.14 - abs(w), (1. - s) * 2.2);
      if (edge <= 0.) { shadow *= 1. - .6 * smoothstep(.25, 0., -edge) * step(s, 1.); continue; }
      hit = 1;
      float lit = smoothstep(-.03, .03, .55 + dot(d / r, vec2(.8, -.6)) * .8 - w * .35 * sin(a));
      vec3 bone = mix(vec3(.07, .035, .11), vec3(.33, .23, .33), lit);
      bone *= .8 + .35 * smoothstep(.5, .9, noise(vec2(w * 9. / max(wide, .2), s * 3.)));
      vec2 f = vec2(w / .7, (s - .55) / .34);
      float jawW = 1. - .42 * smoothstep(0., 1., f.y);
      float fd = length(vec2(f.x / jawW, f.y)) - 1.;
      if (fd < 0.) {
        float side = smoothstep(-.03, .03, .62 + dot(d / r, vec2(.8, -.6)) - f.x * sin(a) * .45);
        vec3 skin = mix(vec3(.46, .38, .52), vec3(.9, .86, .8), side);
        skin *= 1. - .22 * smoothstep(-.3, -.02, fd);
        skin *= 1. - .85 * step(length(p - WOUND), uB.w);
        for (int m = -1; m <= 1; m += 2) {
          vec2 e = (f - vec2(float(m) * .42, -.2)) / vec2(.34, .3);
          skin *= 1. - .62 * smoothstep(1.35, .55, length(e * vec2(.9, 1.)));
          float lid = abs(e.y - .32 * (1. - e.x * e.x) + .06);
          skin = mix(skin, vec3(.04, .0, .06), smoothstep(.2, .09, lid) * step(abs(e.x), 1.));
          skin += .2 * smoothstep(.3, .1, abs(e.y + .25 - .3 * e.x * e.x)) * step(abs(e.x), .8) * side;
        }
        float nw = .045 + .1 * smoothstep(-.3, .35, f.y), nose = step(-.3, f.y) * step(f.y, .38);
        skin *= 1. - .34 * nose * smoothstep(.07, 0., abs(f.x - nw) - .03);
        skin *= 1. - .4 * smoothstep(.07, .02, length((f - vec2(0, .4)) * vec2(.8, 1.5)));
        skin *= 1. - .55 * smoothstep(.09, .03, length((f - vec2(0, .41)) * vec2(.55, 1.6)));
        bone = mix(skin, vec3(.05, .0, .07), smoothstep(-.07, -.01, fd));
      }
      bone = mix(vec3(.01, .0, .018), bone, smoothstep(.02, .07, edge));
      bone += vec3(.6, .05, .09) * smoothstep(.17, .06, edge) * smoothstep(.0, .9, sin(a)) * .9;
      bone *= shadow * (1. - .2 * k);
      c = mix(bone, c, smoothstep(1.55, 2.75, k + s * .9));
    }
    if (hit == 0) c *= shadow;
  }
  if (r < R) {
    float shutBy = smoothstep(-70., 0., uB.w - length(p - WOUND));
    vec3 ball = orb(d, R, r, uK * (1. - shutBy), uB.y, uB.x * (1. - shutBy)) * (1. - .7 * shutBy);
    c = mix(ball, vec3(.0), smoothstep(R - 5., R - 2.5, r));
  } else c += vec3(.0) * r;
  c *= 1. - .85 * smoothstep(20., 0., abs(r - R - 8.)) * step(R, r);
  if (p.y > HZ) {
    float y = p.y - HZ;
    vec2 m = vec2(p.x + 2.5 * (noise(vec2(p.x * .03, y * .35)) - .5), HZ - y * 3.2);
    vec3 s = sky(m, HZ, vec2(640, 640), vec2(664, 560));
    float rr = length(m - O);
    s += vec3(.55, .42, .40) * smoothstep(R, R - 30., rr) * (.55 + .45 * step(.5, fract((m.y - O.y) / 56.))) + vec3(.2, .1, .12) * smoothstep(R * 2.3, R, rr);
    c = mix(vec3(.19, .008, .022), vec3(.03, .0, .008), smoothstep(0., 130., y)) + s * vec3(.8, .16, .18) * .85;
    c += vec3(.5, .07, .08) * smoothstep(.72, .8, noise(vec2(p.x * .012, y * .5))) * exp(-y / 50.);
    c += vec3(.9, .2, .18) * smoothstep(1.6, .2, abs(y - 1.));
  }
  c = town(p, c, HZ, .9);
  c *= 1. - .25 * smoothstep(400., 900., abs(p.x - 640.) + abs(p.y - 300.));
  o = vec4(c, 1);
}`;

export function loadEnemy(F) { F.shader("UE_ANGEL", ANGEL); }
// open: the eyes on the bands, 0..1. first: the yellow one. spin: the bands' turn (0.5 puts the yellow eye dead ahead). bloom: petals. wave: px gone dark
export function angel(F, t, { open = 1, first = 0, spin = 0.5, bloom = 1, wave = 0, cam } = {}) { F.sky("UE_ANGEL", { t, k: open, b: [first, spin, bloom, wave], aa: 0, ...cam }); }
