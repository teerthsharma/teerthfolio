// 1, one huge place: the pup beside the hole. The second world stands up round it in black glass and leans in, three rings,
// each closer. The light above goes out, and in the dark the Demon King stands up out of the pup, eyes shut.
import { burst, outBack, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";
import { flat, oval } from "./hero-kit.js";

export const DUR = 1.6;
const LAND = [0.42, 0.72, 1.02];

// The camera that took the plate, near enough: 8 up, tipped 38 degrees down, so that sheet (650, 472) is the ice under the pup.
const GLASS = glsl`
uniform sampler2D uTex;
const float ST = .61566, CT = .78801, H0 = 8.;
const vec3 P0 = vec3(.112, 0., 8.17);
vec3 plate(vec2 p) { vec2 uv = p / vec2(1280, 720); uv.y = 1. - uv.y; return texture(uTex, clamp(uv, 0., 1.)).rgb; }
struct Hit { float t, de, side, ring, v, u, inner, top; vec3 x; };
Hit slabs(vec3 d, float time) {
  Hit h = Hit(1e9, 0., 0., 0., 0., 0., 0., 0., vec3(0));
  vec3 C = vec3(0, H0, 0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i), R = i == 0 ? 4.5 : i == 1 ? 3.0 : 1.95, N = 10. - fi;
    float Hh = i == 0 ? 4.6 : i == 1 ? 3.1 : 1.9, W = i == 0 ? 1.34 : i == 1 ? .95 : .64;
    float lean = i == 0 ? .26 : i == 1 ? .46 : .66, land = i == 0 ? .42 : i == 1 ? .72 : 1.02;
    if (time < land - .17) continue;
    for (int j = 0; j < 10; j++) {
      float fj = float(j); if (fj >= N) break;
      vec2 id = vec2(fi * 17. + fj, fi);
      float al = 6.28318 * (fj + .5 * mod(fi, 2.) + .22 * (hash(id) - .5)) / N + .14;
      float st = land - .14 + .035 * (hash(id + 3.) - .5);
      float k = clamp((time - st) / .14, 0., 1.); if (k <= 0.) continue;
      float since = max(time - st - .14, 0.);
      float ph = mix(-1.45, lean * (.8 + .4 * hash(id + 5.)), k * k * k) - .16 * exp(-since * 16.) * sin(since * 34.);
      vec3 e = vec3(sin(al), 0., cos(al));
      float front = smoothstep(.05, .8, -e.z);
      float hh = Hh * (.72 + .56 * hash(id + 8.)) * mix(1., .27, front) * smoothstep(0., .45, k), w = W * (.8 + .4 * hash(id + 2.));
      vec3 B = P0 + e * R, U = vec3(cos(al), 0., -sin(al)), V = vec3(0, cos(ph), 0) - e * sin(ph), Nn = cross(U, V);
      float den = dot(d, Nn); if (abs(den) < 1e-4) continue;
      for (int face = 0; face < 2; face++) {
        float tt = dot(B + e * (.3 * float(face)) - C, Nn) / den; if (tt <= 0. || tt >= h.t) continue;
        vec3 X = C + d * tt, q = X - B - e * (.3 * float(face));
        float u = dot(q, U), v = dot(q, V);
        float ww = w * (1. - .34 * clamp(v / hh, 0., 1.));
        float sk = (hash(id + 11.) - .5) * 1.1;
        float top = hh * (1. - .42 * abs(u / w - sk)) - .10 * hh * noise(vec2(u * 7., fj + fi * 9.));
        if (v > 0. && v < top && abs(u) < ww && X.y > 0.) {
          float de = min(min(ww - abs(u), (top - v) * .85), v + .02) * 1000. / tt;
          h = Hit(tt, de, float(face), fi, v / hh, u / w, step(0., den), (top - v) * 1000. / tt, X);
          break;
        }
      }
    }
  }
  return h;
}
void main() {
  vec2 p = sheet(); float time = uT;
  float a = (p.x - 640.) / 1000., b = (360. - p.y) / 1000.;
  vec3 d = vec3(a, -ST + b * CT, CT + b * ST);
  float tg = d.y < -1e-3 ? H0 / -d.y : 1e9;
  vec3 G = vec3(0, H0, 0) + d * min(tg, 200.);
  float rg = length(G.xz - P0.xz), ag = atan(G.x - P0.x, G.z - P0.z);
  float dark = smoothstep(.34, 1.02, time), gone = smoothstep(.74, 1.02, time);
  vec3 bg = plate(p);
  bg *= mix(vec3(1), vec3(.52, .42, .78), dark);
  float beam = exp(-pow((p.x - 650.) / mix(120., 26., gone), 2.)) * smoothstep(470., 400., p.y);
  float flick = 1. + .7 * step(.55, noise(vec2(time * 38., 3.))) * smoothstep(.72, .86, time) * (1. - smoothstep(.95, 1.02, time));
  bg *= 1. - .93 * gone * smoothstep(.0, .5, 1. - beam * .0) * (1. - beam * (1. - smoothstep(.94, 1.04, time)));
  bg += vec3(.45, .75, 1.3) * beam * flick * .35 * smoothstep(.5, .8, time) * (1. - smoothstep(.96, 1.05, time));
  float kept = exp(-dot((p - vec2(650, 474)) / vec2(50, 40), (p - vec2(650, 474)) / vec2(50, 40)));
  bg = mix(bg, plate(p) * vec3(.62, .46, .95), kept * gone);
  float crack = 0.;
  for (int i = 0; i < 3; i++) {
    float R = i == 0 ? 4.5 : i == 1 ? 3.0 : 1.95, land = i == 0 ? .42 : i == 1 ? .72 : 1.02;
    float s = time - land + .1; if (s <= 0. || tg > 60.) continue;
    float jag = .35 * (noise(vec2(ag * 9., float(i))) - .5) + .12 * (noise(vec2(ag * 31., float(i) * 5.)) - .5);
    float ring = exp(-abs(rg - R - jag) / .045);
    float spoke = smoothstep(.035, .0, abs(noise(vec2(ag * 11. + float(i) * 3. + .5 * noise(vec2(rg * 6., ag * 4.)), rg * .5)) - .5)) * smoothstep(1.7, .2, abs(rg - R));
    float burst = exp(-max(time - land, 0.) * 5.);
    crack += (ring * (.35 + 1.4 * burst) + spoke * (.05 + .5 * burst)) * smoothstep(0., .1, s);
    crack += exp(-pow((rg - R - max(time - land, 0.) * 9.) / .22, 2.)) * step(land, time) * exp(-(time - land) * 9.) * 1.3;
  }
  bg += vec3(.75, .36, 1.7) * crack;
  float swing = 0.;
  for (int i = 0; i < 3; i++) { float land = i == 0 ? .42 : i == 1 ? .72 : 1.02; swing = max(swing, step(land - .14, time) * step(time, land)); }
  int n = swing > .5 ? 8 : 1;
  vec3 col = vec3(0);
  for (int s = 0; s < 8; s++) {
    if (s >= n) break;
    float ts = time - float(s) * .0052;
    Hit h = slabs(d, ts);
    vec3 c = bg;
    if (h.t < min(tg + .05, 1e8)) {
      float fog = smoothstep(9., 17., h.t);
      vec3 see = plate(p + vec2(14. * h.u, -9. * h.v)) * vec3(.10, .06, .22);
      c = vec3(.004, .001, .013) + see * (1. - dark * .6);
      vec3 refl = plate(vec2(p.x + 90. * h.u, 640. - p.y * .75 + 60. * h.ring));
      c += refl * vec3(.12, .08, .27) * (.2 + .8 * h.v * h.v) * (1. - .7 * dark);
      float band = h.u * .55 + h.v * .9 + h.ring * .31 + hash(vec2(h.ring, floor(h.u * .5))) - ts * .35;
      c += vec3(.085, .055, .21) * (smoothstep(.17, .15, abs(fract(band) - .5)) + .9 * smoothstep(.035, .025, abs(fract(band) - .82))) * (1. - .45 * fog);
      vec3 lamp = P0 + vec3(0, .8, 0), tl = lamp - h.x;
      vec3 lc = mix(vec3(.16, .55, 1.05), vec3(.42, .10, 1.05), smoothstep(.7, 1.04, ts));
      c += lc * h.inner * exp(-length(tl) * .55) * smoothstep(.85, .0, h.v) * mix(1.1, .55, smoothstep(.7, 1.0, ts));
      if (h.side > .5) c = vec3(.13, .055, .37) * (.55 + .7 * smoothstep(.3, -.6, h.u)) + lc * .14;
      float lit = 1. - .55 * fog;
      c += vec3(.95, .62, 1.9) * exp(-h.de / 1.6) * lit + vec3(.36, .10, .95) * exp(-h.de / 13.) * lit;
      c += vec3(1.9, 1.5, 2.8) * exp(-h.top / 2.2) * lit;
      c = mix(c, vec3(.055, .022, .15), fog * .55);
    }
    col += c;
  }
  col /= float(n);
  float after = smoothstep(1.0, 1.1, time);
  float l = max(col.r, max(col.g, col.b));
  col = mix(col, col * mix(vec3(.16, .07, .36), vec3(.72, .5, .95), smoothstep(.35, .9, l)), after);
  col *= 1. - .35 * dark * smoothstep(260., 760., length((p - vec2(650, 450)) * vec2(1., 1.3)));
  o = vec4(col, 1);
}`;

const PROJECT = (x, y, z) => { const ry = y - 8, zc = -ry * 0.61566 + z * 0.78801; return [640 + (1000 * x) / zc, 360 - (1000 * (ry * 0.78801 + z * 0.61566)) / zc]; };

export function shot1(F, t) {
  if (!F.air.DK1_GLASS) F.shader("DK1_GLASS", GLASS);
  const k = smooth(0.05, 1.2, t), push = smooth(1.1, 1.6, t);
  const cam = { x: mix(640, K.PUP[0], k), y: mix(360, K.PUP[1] - 12, k), zoom: 1 + 0.9 * k + 0.14 * push };
  F.sky("DK1_GLASS", { t, tex: F.up[Math.floor(t * 8) % F.up.length], ...cam });
  F.cels((P) => {
    LAND.forEach((land, i) => {
      const R = [4.5, 3, 1.95][i];
      for (let j = 0; j < 6; j++) {
        const al = j * 1.047 + i * 0.6, [x, y] = PROJECT(0.112 + R * Math.sin(al), 0, 8.17 + R * Math.cos(al));
        burst(P, t - land, x, y, 7, 190 - 30 * i, j % 2 ? "#cfe8ff" : "#b58cff", i * 20 + j);
      }
    });
  }, cam);
  if (t >= 1.04) risen(F, t, cam);
  const card = t >= 1.06 && t < 1.19, clean = t < 0.2, v = smooth(0.2, 0.8, t), hit = LAND.reduce((s, l) => s + (t >= l ? Math.max(0, 1 - (t - l) / 0.09) : 0), 0);
  return {
    ...K.LOOK, bloom: clean ? 0 : 0.6 * v, vig: 0.5 * v, grain: 0.028 * v, fringe: 0.0035 * v + 0.012 * hit, knee: 1.05 - 0.1 * v, sat: 1 + 0.05 * v, bars: 0.085 * smooth(0.3, 0.9, t),
    zoomBlur: t >= 1.19 ? 0.06 * (1 - ramp(1.19, 1.34, t)) : 0, zoomAt: [0.5, 0.55], ...(card && { bloom: 0.1, vig: 0 }),
  };
}

function risen(F, t, cam) {
  const up = outBack(ramp(1.06, 1.34, t)), [px, py] = K.PUP, T = twos(t, 24);
  F.cels((P) => {
    const col = smooth(1.04, 1.1, t) * (1 - 0.55 * smooth(1.2, 1.5, t));
    P.fill(oval(px, py - 130, 60 + 150 * up, 330), { col: [0.3, 0.06, 0.8], add: 1, soft: 90, a1: 0.75 * col, wob: 0 });
    for (let i = 0; i < 15; i++) {
      const u = (i - 7) / 7, x = px + u * 235 + 12 * Math.sin(i * 5), h = (150 + 150 * Math.abs(Math.sin(i * 2.7))) * up * (1 - 0.35 * Math.abs(u)), sway = 20 * Math.sin(T * 9 + i * 1.9), w = 24 + 14 * Math.abs(Math.cos(i * 3));
      if (h > 4) P.fill([[x - w, py + 80, 1], [x - w * 0.7 + sway * 0.4, py - h * 0.45], [x + sway + u * 40, py - h, 1], [x + w * 0.35 + sway * 0.3, py - h * 0.5], [x + w, py + 80, 1]], { col: i % 3 ? "#2a0a66" : "#4a14a8", col2: "#0c0222", grad: [x, py - h, x, py + 40], hard: 0.3, ink: "#a35cff", inkW: 2.4, a1: 0.95 * col + 0.3 * up });
    }
    const out = ramp(1.04, 1.36, t);
    for (let i = 0; i < 24; i++) {
      const a = i * 0.2618 + 0.1, r0 = 40 + 330 * out, r1 = r0 + 60 + 90 * (i % 3);
      if (out < 1) P.line([[px + r0 * Math.cos(a), py - 40 + r0 * Math.sin(a) * 0.7], [px + r1 * Math.cos(a), py - 40 + r1 * Math.sin(a) * 0.7]], [0, 4 * (1 - out), 0], [1.5, 1.0, 2.7], { wob: 0 });
    }
  }, cam);
  if (t < 1.06) return;
  if (t < 1.11) F.cels((P) => {
    P.fill(K.SHEET, { col: "#efe4ff", wob: 0 });
    for (let i = 0; i < 28; i++) { const a = i * 0.2244 + 0.06, r = 300 + 90 * ((i * 0.618) % 1), c = Math.cos(a), n = Math.sin(a); P.line([[640 + r * c, 360 + r * n], [640 + 900 * c, 360 + 900 * n]], [0, 16 + 22 * ((i * 0.377) % 1)], "#14062e", { wob: 0 }); }
  });
  const s = mix(0.15, 0.5, up), at = [px, mix(py - 6, py - 40, up)], o = { t: T * 2, shut: true, lift: 1.1 * (1 - smooth(1.14, 1.5, t)) };
  F.cels((P) => {
    const draw = (Q, dx = 0, dy = 0) => K.scaled(P, [at[0] + dx, at[1] + dy], s, [640, 250], () => H.bust(Q, o));
    if (t < 1.11) draw(flat(P, "#0b0420"));
    else if (t < 1.19) { P.fill(K.SHEET, { col: "#0b0420", wob: 0 }); draw(flat(P, "#efe4ff")); }
    else { for (const [dx, dy] of [[-3.5, -3], [3.5, -3]]) draw(flat(P, [0.62, 0.26, 1.5]), dx, dy); draw(P); }
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 40; i++) {
      const h = (i * 0.618) % 1, q = ((t - 1.04) * (0.8 + 1.4 * h) + h * 3) % 1, x = px + 330 * (((i * 0.377) % 1) - 0.5) * 2, y = py + 110 - 330 * q, r = (0.8 + 3 * h * h) * Math.sin(Math.PI * q) * smooth(1.04, 1.14, t);
      if (r > 0.2) P.fill([[x - r, y, 1], [x, y - 3 * r, 1], [x + r, y, 1], [x, y + 3 * r, 1]], { col: h > 0.75 ? [2.2, 1.8, 3.0] : [0.9, 0.38, 2.0], wob: 0 });
    }
  }, cam);
}
