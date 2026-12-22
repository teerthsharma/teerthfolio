// Character sheet for the Sexton (stage 1). The film replaces this file.
import * as S from "../cast/sexton.js";

export const dur = 4;
export const fps = 24;

const VAULT = /* glsl */ `
void main() {
  vec2 p = sheet(), c = p - vec2(640, 470);
  float y = p.y / 720., n = fbm9(p * .004 + vec2(uT * .03, 0.)), m = fbm(p * vec2(.02, .006));
  vec3 col = mix(vec3(.045, .025, .085), vec3(.19, .13, .28), smoothstep(-.1, .85, y + .3 * (n - .5)));
  col += vec3(.95, .62, .26) * .55 * exp(-dot(c * vec2(1.3, 2.), c * vec2(1.3, 2.)) / 90000.);
  float a = atan(c.x, -c.y + 260.), ray = smoothstep(.45, .8, noise(vec2(a * 16., uT * .4)));
  col += vec3(.55, .38, .62) * ray * .14 * smoothstep(900., 100., length(c));
  col *= .84 + .3 * n + .08 * m;
  o = vec4(col, 1);
}`;

// pointed doorways receding on both sides, each standing open on the dark
function doors(P, t) {
  for (const s of [-1, 1]) for (let i = 5; i >= 0; i--) {
    const k = 1 / (1 + i * 0.42), x = 640 + s * 800 * k, floor = 470 + 330 * k, w = 130 * k, h = 640 * k, haze = i / 6;
    const arch = (g) => [[x - w - g, floor, 1], [x - w - g, floor - h * 0.62], [x - w * 0.7 - g * 0.8, floor - h * 0.85], [x, floor - h - g, 1], [x + w * 0.7 + g * 0.8, floor - h * 0.85], [x + w + g, floor - h * 0.62], [x + w + g, floor, 1]];
    const stone = [0.2 + 0.08 * haze, 0.135 + 0.07 * haze, 0.3 + 0.09 * haze];
    P.fill(arch(34 * k), { col: stone, ink: "#0c0716", inkW: 3 * k + 0.6, rim: "#e0a95a", rimW: 7 * k, rimDir: [-s, -0.3], tex: 0.5 });
    P.fill(arch(14 * k), { col: stone.map((v) => v * 0.62), ink: "#0c0716", inkW: 2 * k + 0.5 });
    P.fill(arch(0), { col: "#07030d", col2: "#20102f", grad: [x, floor - h * 0.6, x, floor], ink: "#0c0716", inkW: 2 });
    const leaf = [[x + s * w, floor, 1], [x + s * w, floor - h * 0.62], [x + s * w * 0.72, floor - h * 0.82], [x + s * w * 0.42, floor - h * 0.74, 1], [x + s * w * 0.42, floor - 26 * k, 1]];
    P.fill(leaf, { col: stone.map((v) => v * 1.15), ink: "#0c0716", inkW: 2 * k + 0.6, tex: 0.6, rim: "#e0a95a", rimW: 5 * k, rimDir: [-s, 0] });
    for (const u of [0.3, 0.55]) P.line([[x + s * w, floor - h * u], [x + s * w * 0.43, floor - h * u - 8 * k]], [8 * k, 8 * k], "#150c22");
  }
  P.fill([[-200, 700, 1], [640, 640], [1480, 700, 1], [1480, 1100, 1], [-200, 1100, 1]], { col: "#2a1b3d", col2: "#100920", grad: [640, 650, 640, 900], tex: 0.5 });
  for (let i = 0; i < 4; i++) P.line(Array.from({ length: 13 }, (_, j) => { const a = (j / 12) * 6.283; return [640 + (190 + i * 130) * Math.cos(a), 706 + (26 + i * 18) * Math.sin(a)]; }), [3, 3], [1.1, 0.74, 0.3], { a1: 0.6 - 0.1 * i + 0.1 * Math.sin(t * 3 + i) });
}

function backdrop(F, t, cam) {
  F.sky("VAULT", { t, ...cam });
  F.cels((P) => doors(P, t), cam);
}

const SHOTS = [
  // bust, with the ring
  [0, (F, t) => {
    const cam = { x: 700, y: 318, zoom: 0.88 };
    backdrop(F, t, { x: 640, y: 380, zoom: 1 });
    F.cels((P) => S.bust(P, { t, staff: true }), cam);
    return { bloom: 0.8 };
  }],
  // the eyes
  [1, (F, t) => {
    const cam = { x: 640, y: 196, zoom: 5.2 };
    backdrop(F, t, { x: 640, y: 300, zoom: 2 });
    F.cels((P) => S.head(P, { t, expression: "power" }), cam);
    return { bloom: 0.85, bars: 0.12 };
  }],
  // the whole figure, the ring raised
  [2, (F, t) => {
    const cam = { x: 670, y: 350, zoom: 0.93 };
    backdrop(F, t, { x: 640, y: 360, zoom: 1 });
    F.cels((P) => S.full(P, { t, expression: "power", lift: 1, burst: 0.55 }), cam);
    return { bloom: 0.9 };
  }],
  // the head turned, shouting
  [3, (F, t) => {
    const cam = { x: 640, y: 260, zoom: 1.75, roll: -0.05 };
    backdrop(F, t, { x: 640, y: 330, zoom: 1.3 });
    F.cels((P) => S.bust(P, { t, expression: "shout", yaw: -0.34, pitch: 0.08, wind: 2, burst: 0.35 }), cam);
    return { bloom: 1.1, bars: 0.08 };
  }],
];

export const load = (F) => F.shader("VAULT", VAULT);
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.end({ t, ...SHOTS[i][1](F, t) });
}
