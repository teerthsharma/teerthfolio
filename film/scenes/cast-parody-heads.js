// Cast sheet for parody-heads.js: second n shows hero n.
import { HEROES } from "../cast/parody-heads.js";
import { glsl } from "../gl.js";
import { turn } from "../cast/seal-head.js";
import { rgb } from "../painter.js";

const all = Object.values(HEROES);
export const dur = all.length;
export const fps = 24;
const SKY = glsl`
void main() {
  vec2 p = sheet(), q = p - vec2(640, 330); float a = atan(q.y, q.x), r = length(q) / 620.;
  float n = fbm(vec2(cos(a), sin(a)) * 3.2 + vec2(r * .9 - uT * .25, 7.)), streak = smoothstep(.48, .62, n) * smoothstep(.12, .7, r);
  vec3 c = mix(uB.xyz, uA.xyz, smoothstep(.1, 1.05, r + .35 * (fbm(p * .006) - .5)));
  c = mix(c, uB.xyz * 1.25, streak * .7);
  o = vec4(c * (.9 + .2 * fbm(p * vec2(.3, .05))), 1);
}`;
export const load = async (F) => { F.shader("PH_SKY", SKY); };
export function draw(F, t) {
  const h = all[Math.min(all.length - 1, Math.floor(t))], [dark, hot] = h.sky;
  F.jolt = [0, 0]; F.begin([0, 0, 0, 1]);
  F.sky("PH_SKY", { t, a: dark, b: [...rgb(hot).slice(0, 3), 0] });
  F.cels((P) => { h.body(P); P.with(turn({ pitch: -0.03 }), () => h.head(P, { t, rim: h.rim })); }, { x: 640, y: 300, zoom: 1.16 });
  F.end({ t, bloom: 0.4, knee: 1, vig: 0.4, grain: 0.03, fringe: 0.003 });
}
