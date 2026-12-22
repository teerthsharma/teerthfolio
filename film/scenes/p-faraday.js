// Temporary character sheet for KITE (film/cast/kite*.js); the dock's film replaces this file.
import * as K from "../cast/kite.js";

export const dur = 10;
export const fps = 24;

// a plain painted night: slate blue, two ranks of roofs with lit windows, sagging lines
const NIGHT = `
float roofs(vec2 p, float base, float w, float h, float s) { float i = floor(p.x / w + s); return step(base - h * hash(vec2(i, s)), p.y); }
void main() {
  vec2 p = sheet();
  float y = p.y / 720.;
  float n = fbm9(p * vec2(.0028, .006) + vec2(uT * .03, 0.));
  vec3 c = mix(vec3(.045, .075, .14), vec3(.27, .38, .52), smoothstep(.0, .85, y));
  c = mix(c, vec3(.09, .13, .23), smoothstep(.5, .56, n) * (1. - y * .5));
  c = mix(c, vec3(.44, .56, .68), smoothstep(.64, .66, n) * smoothstep(.0, .5, y) * .7);
  for (int L = 0; L < 2; L++) {
    float f = float(L), w = 84. + 56. * f, base = 570. + 90. * f;
    if (roofs(p, base, w, 200. - 40. * f, 3.7 + f * 9.) > 0.) {
      c = mix(vec3(.11, .17, .28), vec3(.028, .045, .09), f);
      vec2 g = p / vec2(14., 19.), id = floor(g), r = fract(g);
      float lit = step(.84, hash(id + f * 31.)) * step(.25, r.x) * step(r.x, .7) * step(.3, r.y) * step(r.y, .72);
      c += mix(vec3(1., .74, .28), vec3(.5, .85, 1.), step(.95, hash(id))) * lit * (.7 - .2 * f);
    }
  }
  for (int i = 0; i < 4; i++) {
    float f = float(i), x = p.x / 1280.;
    float ly = 90. + 74. * f + 70. * sin(x * 2.6 + f * 1.3) * (x - .5) + 40. * (f - 1.5) * x;
    c = mix(c, vec3(.02, .03, .07), 1. - smoothstep(1.2, 2.4, abs(p.y - ly)));
  }
  o = vec4(c, 1);
}`;
const RAIN = `
void main() {
  vec2 p = sheet(); float a = 0.;
  for (int L = 0; L < 3; L++) {
    float f = float(L); vec2 q = vec2(p.x + p.y * .28, p.y - uT * (1500. + 500. * f));
    vec2 cell = vec2(15. + 9. * f, 190. + 60. * f), id = floor(q / cell), r = fract(q / cell);
    float h = hash(id + f * 13.);
    a += step(.62, h) * smoothstep(1.2, .2, abs(r.x * cell.x - 3. - 8. * hash(id + 5.))) * smoothstep(.0, .5, r.y) * smoothstep(.75, .5, r.y) * (.2 + .12 * f);
  }
  o = vec4(vec3(.66, .84, 1.) * a * uK, a * uK);
}`;
export const load = (F) => { F.shader("NIGHT", NIGHT); F.shader("RAIN", RAIN); };

export function draw(F, t) {
  F.begin();
  const night = (cam) => F.sky("NIGHT", { t, ...cam });
  const rain = (k = 0.8) => F.sky("RAIN", { t, k, blend: "over" });
  if (t < 1) { // bust
    night({});
    F.cels((P) => K.bust(P, { t, expr: "power", charge: 1 }), { x: 640, y: 340, zoom: 0.98 });
    rain();
  } else if (t < 2) { // the eyes
    night({ x: 640, y: 420, zoom: 2 });
    F.cels((P) => K.head(P, { t, expr: "power" }), { x: 640, y: 205, zoom: 4.1 });
    rain(0.5);
  } else if (t < 3) { // full figure, the power pose
    night({});
    const x = 660, y = 704, h = 650;
    F.cels((P) => K.full(P, { x, y, h, t, pose: "aim", expr: "shout", wind: 1.5 }));
    rain();
  } else if (t < 4) { // turned, shouting
    night({ x: 640, y: 360, zoom: 1.2 });
    F.cels((P) => K.bust(P, { t, expr: "shout", yaw: -0.38, pose: "aim", wind: 2 }), { x: 520, y: 330, zoom: 1.12 });
    rain();
  } else if (t < 5) { // a third of the frame
    night({});
    F.cels((P) => ["rest", "raise", "aim"].forEach((pose, i) => K.full(P, { x: 260 + 390 * i, y: 600, h: 240, t, pose, expr: ["calm", "power", "shout"][i] })));
    rain();
  } else if (t < 6) { // calm bust
    night({});
    F.cels((P) => K.bust(P, { t, pose: "rest", charge: 0, expr: "calm" }), { x: 640, y: 340, zoom: 0.98 });
    rain();
  } else if (t < 7) { // the rail at the lens
    night({});
    F.cels((P) => K.bust(P, { t, pose: "front", expr: "shout", wind: 1.6 }), { x: 620, y: 372, zoom: 1.12 });
    rain();
  } else if (t < 8) { // fields askew round the arm
    night({});
    armShot(F, t, 0);
    rain();
  } else if (t < 9) { // fields locked square
    night({});
    armShot(F, t, 1);
    rain();
  } else { // the flat silhouette, for flashes and shadows (feet at y 1330 in its own coordinates)
    night({});
    F.cels((P) => P.with((x, y) => [640 + (x - 640) * 0.5, 690 + (y - 1330) * 0.5, 0.5], () => { for (const q of K.SILHOUETTE) P.fill(q, { col: "#05070f" }); }));
  }
  F.end({ t, bloom: 0.75 });
}
function armShot(F, t, lock) {
  F.cels((P) => {
    const axis = { a: [236, 668], b: [328, 214], r: 128, lock, t };
    K.armField(P, { ...axis, side: "back" });
    K.bust(P, { t, expr: lock ? "power" : "calm" });
    K.armField(P, { ...axis, side: "front" });
  }, { x: 560, y: 390, zoom: 1.08 });
}
