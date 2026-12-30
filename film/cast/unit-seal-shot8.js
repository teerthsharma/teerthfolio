// Black spears stop and break by the hundred; each gold one is let through and lights the armour. The thing leans down to fill the sky.
import { back } from "./unit-seal.js";
import { angel } from "./unit-seal-enemy.js";
import { LOOK, oval, spear } from "./unit-seal-kit.js";
import { burst, hash, inCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

// the field overhead, its hexagons pressed down toward us by uB.x
const dome = (F, t, bend) => {
  if (!F.air.UL_DOME) F.shader("UL_DOME", `
  void main() {
    vec2 p = sheet(), q = p - vec2(640, 250); float bulge = exp(-dot(q / vec2(420, 260), q / vec2(420, 260)));
    float line = 392. + uB.x * bulge - .00016 * q.x * q.x, over = smoothstep(line + 2., line - 2., p.y);
    vec2 h = (q * (1. - .42 * bulge * uB.x / 120.)) / 46.; vec2 a = mod(h, vec2(1, 1.732)) - vec2(.5, .866), b = mod(h - vec2(.5, .866), vec2(1, 1.732)) - vec2(.5, .866);
    vec2 g = abs(dot(a, a) < dot(b, b) ? a : b); float edge = smoothstep(.44, .5, max(g.x, dot(g, vec2(.5, .866))));
    float near = exp(-abs(p.y - line) / 90.);
    vec3 c = vec3(1.5, .5, .04) * edge * over * (.12 + .75 * near);
    c += vec3(2.4, 1.1, .2) * smoothstep(5., 1., abs(p.y - line)) + vec3(.8, .25, .0) * exp(-abs(p.y - line) / 22.) * .6;
    o = vec4(c * uK, 0);
  }`);
  F.sky("UL_DOME", { t, b: [bend, 0, 0, 0], blend: "add" });
};
const at = (x, bend) => { const u = x - 640; return 392 + bend * Math.exp(-((u / 420) ** 2)) - 0.00016 * u * u; };

export function shot8(F, t) {
  const k = ramp(0, 1.4, t), bend = 118 * smooth(0.2, 1.4, t);
  angel(F, t, { open: 1, cam: { x: mix(690, 752, k), y: mix(300, 190, k), zoom: mix(1.05, 2.05, inCubic(k) * 0.4 + k * 0.6) } });
  dome(F, t, bend);
  F.cels((P) => {
    for (let i = 0; i < 40; i++) {
      const gold = i % 9 === 4, x = 70 + 1140 * ((i * 0.618) % 1), stop = at(x, bend), t0 = -0.15 + 1.45 * hash(i + 21), a = t - t0, s = 0.34 + 0.3 * hash(i + 3);
      const ang = -1.5708 + (x - 640) * 0.00045;
      if (gold) { const y = a < 0 ? stop + 700 * a : stop + 520 * a; if (y < 600) spear(P, x + (640 - x) * Math.max(0, a), y, ang, s * 1.15, true); continue; }
      if (a < 0) { spear(P, x, stop + 1100 * a, ang, s); continue; }
      if (a < 0.1) spear(P, x, stop, ang, s);
      burst(P, a, x, stop, 14, 320, "#06030c", i);
      burst(P, a, x, stop, 9, 420, [2.4, 1, 0.15], i + 40);
      if (a < 0.14) P.fill(oval(x, stop, 46 * (1 - a * 5), 14 * (1 - a * 5)), { col: [2.8, 1.8, 0.6], add: 1, soft: 10, wob: 0 });
    }
    P.with((x, y) => [640 + (x - 640) * 0.78, 720 + (y - 780) * 0.78, 0.78], () => back(P, { t, n: 6, gold: 10 * ramp(0.2, 1.3, t) }));
  });
  return { ...LOOK, vig: 0.4, zoomBlur: 0.02 * k };
}
