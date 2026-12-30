// Shot 1, 3.2 s. A, HUGE PLACE to pup: the tide leaves, a candle floats past in daylight, night falls behind it. B, FACE: in the night the
// costume arrives on the plain seal (hat, robe, hair, beard, glasses). Light: the day, then the candle. Moves: water, candle, dark, cloth.
import * as K from "./sealburdor-kit.js";
import { hairBack, head, oval, robe } from "./sealburdor.js";
import { motes } from "./hero-kit.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";

const [px, py] = K.PUP;
// uA.rgb the night's colour; uB: the front's x, the pup's x and y (on the sheet), how deep
const NIGHT = glsl`
void main() {
  vec2 p = sheet();
  float front = uB.x + 110. * (fbm(p * .006 + uT * .5) - .5) + (p.y - 360.) * .18;
  float n = smoothstep(-90., 90., p.x - front) * uB.w;
  float kept = 1. - .72 * smoothstep(200., 60., length((p - uB.yz) * vec2(1., 1.25)));
  float a = n * .84 * kept;
  vec2 st = floor(p / 6.); float star = step(.996, hash(st)) * smoothstep(330., 90., p.y) * n;
  o = vec4(uA.rgb * a + vec3(.9, .95, 1.) * star, max(a, star));
}`;

function beach(F, t) {
  const k = smooth(0.05, 1.8, t), cam = { x: mix(640, px, k), y: mix(360, py - 70, k), zoom: mix(1, 1.75, k) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  const out = smooth(0.1, 1.7, t), edge = mix(490, 40, out), wave = (x, o = 0) => edge + o + 22 * Math.sin(x * 0.011 + t * 3) + 12 * Math.sin(x * 0.031 - t * 5);
  const line = (o) => Array.from({ length: 15 }, (_, i) => [-80 + i * 103, wave(-80 + i * 103, o)]);
  F.cels((P) => {
    // the wet sand left behind, then the water drawing away with its foam
    const k = smooth(0.02, 0.35, t);
    P.fill([...line(0), ...line(150).reverse()], { col: "#b8915f", a1: 0.3 * out, soft: 30 });
    P.fill([...line(-190), ...line(0).reverse()], { col: "#3fd0c8", a1: 0.4 * k, soft: 60 });
    P.fill([...line(-85), ...line(0).reverse()], { col: "#0e6f92", col2: "#3fd0c8", grad: [640, edge - 85, 640, edge], a1: 0.82 * k, ink: "#0a4a66", inkW: 3 * k, soft: 6 });
    P.line(line(-4), 15, "#ffffff", { wob: 3, a1: k }); P.line(line(-48), [0, 6, 2, 7, 0], "#c8fff4", { wob: 4, a1: k }); P.line(line(34), [0, 4, 1, 5, 0], "#ffffff", { a1: 0.6 * k, wob: 4 });
  }, cam);
  const u = smooth(0.2, 1.8, t), cx = mix(1330, px - 150, u), cy = 520 - 40 * Math.sin(u * 3.1), sx = 640 + (cx - cam.x) * cam.zoom, sy = 360 + (py - cam.y) * cam.zoom, ex = 640 + (px - cam.x) * cam.zoom;
  if (!F.air.S1_NIGHT) F.shader("S1_NIGHT", NIGHT);
  F.sky("S1_NIGHT", { t, a: "#0c1244", b: [mix(640 + (cx - cam.x) * cam.zoom + 110, -220, smooth(1.3, 1.78, t)), ex, sy, smooth(0.45, 0.9, t)], blend: "over" });
  F.cels((P) => { P.fill(oval(cx, cy, 130), { col: [0.3, 0.14, 0.02], add: 1, a1: smooth(0.5, 1.2, t), soft: 130, wob: 0 }); K.candle(P, cx, cy, 1.45, [cx + 500, cy], t, { wax: ["#fff6dc", "#eab676"] }); }, cam);
  return t < 0.3 ? K.CLEAN : { bloom: 0.4 * k, vig: 0.3 * k, grain: 0.02 * k, fringe: 0, sat: 1.04, knee: 1, bars: 0.06 * smooth(0.6, 1.4, t) };
}

function change(F, t) {
  const u = t - 1.8, d = twos(t), inn = (a, b) => outBack(ramp(a, b, u));
  const wear = { hat: inCubic(ramp(0.22, 0.42, u)), hair: inn(0.55, 0.8), beard: inn(0.68, 0.98), glasses: inn(1.0, 1.18) };
  const coat = inn(0.45, 0.7), squash = u > 0.42 ? Math.exp(-(u - 0.42) * 12) * Math.cos((u - 0.42) * 30) : 0;
  const cam = { x: 640, y: mix(230, 268, smooth(0.3, 1.2, u)), zoom: mix(1.16, 0.95, smooth(0.2, 1.1, u)) + 0.05 * u };
  K.sea(F, t, { h: 560, moon: [1060, 150], cam: { zoom: 1.05 } });
  K.candles(F, t, [640, 300], {}, [[150, 240, 0.9], [300, 130, 0.45], [1130, 440, 0.8], [980, 260, 0.5], [90, 480, 0.55]]);
  motes(F, t, K.GOLD, 30);
  K.light(F, (P) => P.with((x, y) => [640 + (x - 640) * (1 + 0.07 * squash), 620 + (y - 620) * (1 - 0.1 * squash)], () => {
    if (wear.hair > 0.01) P.with((x, y) => [640 + (x - 640) * wear.hair, y], () => hairBack(P, { t: d }));
    // the plain seal's own grey neck and cream belly, until the robe comes up over them
    P.fill([[640, 300], [520, 330], [450, 440], [400, 600], [390, 860], [890, 860], [880, 600], [830, 440], [760, 330]], { col: "#8d8891", col2: "#5f5a68", grad: [600, 400, 760, 700], hard: 0.5, ink: "#17131a", inkW: 5, tex: 0.3 });
    P.fill([[640, 390], [560, 440], [520, 600], [530, 860], [750, 860], [760, 600], [720, 440]], { col: "#f0e6d8", col2: "#b8a898", grad: [640, 440, 700, 700], hard: 0.5, tex: 0.2 });
    if (coat > 0.01) P.with((x, y) => [x, y + 520 * (1 - coat)], () => robe(P));
    head(P, { t: d, shut: true, wear });
  }), cam, { key: [120, 200], edge: 760, deep: 0.85 });
  F.cels((P) => {
    if (u > 0.42) burst(P, u - 0.42, 640, 190, 22, 520, "#ffe9a0", 4);
    if (u > 1.18 && u < 1.4) { const k = Math.sin(Math.PI * ramp(1.18, 1.4, u)); for (const [x, y] of [[546, 262], [676, 262]]) for (const [a, b] of [[1, 0], [0, 1]]) P.line([[x - a * 60 * k, y - b * 44 * k], [x, y], [x + a * 60 * k, y + b * 44 * k]], [0, 7, 0], [2.4, 2.3, 2], { wob: 0 }); }
  }, cam);
  return { ...K.LOOK, flash: 0.45 * (1 - smooth(1.8, 1.92, t)), zoomBlur: u > 0.42 ? 0.06 * Math.exp(-(u - 0.42) * 14) : 0 };
}

export const shot1 = (F, t) => (t < 1.8 ? beach(F, t) : change(F, t));
