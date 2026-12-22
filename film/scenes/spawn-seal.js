// Temporary character sheet for Droplet: bust, eyes, full figure, turned shout; from t = 4 the hands, the props and the small figure.
import * as D from "../cast/droplet.js";

export const dur = 4;
export const fps = 24;

const BG = `
void main() {
  vec2 p = sheet(); float y = p.y / 720.;
  vec3 c = mix(vec3(.24, .05, .33), vec3(.86, .2, .48), smoothstep(-.05, .55, y));
  c = mix(c, vec3(1., .72, .36), smoothstep(.5, .86, y));
  vec2 s = p - uB.xy; float d = length(s), a = atan(s.y, s.x);
  c += vec3(1., .82, .5) * (.75 * exp(-d / 230.) + .14 * smoothstep(.52, .8, fbm(vec2(a * 9., uT * .2))) * smoothstep(90., 420., d));
  c = mix(c, vec3(.5, 1., .8), .35 * smoothstep(.55, .85, fbm9(p * vec2(.0022, .006) + uT * .03)) * smoothstep(.7, .2, y));
  for (int i = 0; i < 3; i++) { float g = 90. + 70. * float(i); vec2 q = p + vec2(float(i) * 37., uT * 14.); vec2 id = floor(q / g), h = hash2(id + float(i) * 9.); if (h.x > .3) continue; float r = g * (.08 + .14 * h.y), e = length((fract(q / g) - .5 - (h - .15) * .4) * g); c += mix(vec3(.45, 1., .8), vec3(1., .6, .75), h.y) * (.22 * smoothstep(r, r - 3., e) + .4 * smoothstep(3., 0., abs(e - r))); }
  float plain = smoothstep(0., 2., p.y - uB.z);
  c = mix(c, mix(vec3(.36, .08, .34), vec3(.1, .02, .16), smoothstep(uB.z, 720., p.y)) + vec3(1., .5, .5) * .3 * exp(-(p.y - uB.z) / 14.), plain);
  o = vec4(c, 1);
}`;

export const load = (F) => F.shader("DROPSKY", BG);
const sky = (F, t, cam, horizon = 900, sun = [640, 260]) => F.sky("DROPSKY", { t, b: [sun[0], sun[1], horizon, 0], ...cam });
const LOOK = { bloom: 0.55, knee: 0.92, vig: 0.28, grain: 0.02, fringe: 0.006, sat: 1.08 };

const SHOTS = [
  [0, (F, t) => { const cam = { x: 660, y: 318, zoom: 0.98 }; sky(F, t, cam); F.cels((P) => D.droplet(P, { t, glow: 1 }), cam); }],
  [1, (F, t) => { const cam = { x: 640, y: 214, zoom: 3.5 }; sky(F, t, { ...cam, zoom: 1.6 }); F.cels((P) => D.droplet(P, { t, expr: "power", glow: 1.5, legs: false }), cam); }],
  [2, (F, t) => {
    const cam = { x: 640, y: 360, zoom: 1 };
    sky(F, t, cam, 570, [520, 300]);
    F.cels((P) => { for (let i = 0; i < 70; i++) { const h = (i * 0.618) % 1, k = (i * 0.377) % 1; D.lens(P, 30 + 1230 * h, 30 + 300 * k, 4 + 13 * ((i * 0.237) % 1), { tint: ["mint", "rose", "gold"][i % 3], glow: 0.4 }); } D.full(P, { t, x: 600, y: 702, k: 0.55, pose: "raise", expr: "power", glow: 1.4, flare: 0.8, wind: 2, lift: 0.7 }); }, cam);
  }],
  [3, (F, t) => { const cam = { x: 650, y: 262, zoom: 1.75, roll: -0.08 }; sky(F, t, { ...cam, zoom: 1.2 }); F.cels((P) => D.droplet(P, { t, expr: "shout", yaw: 0.34, pitch: -0.06, roll: 0.05, glow: 1.2, wind: 2.2, lift: 0.5 }), cam); F.sky("SPEED", { t, a: "#ffffff", aa: 0.6, b: [640, 340, 0.55, 0], blend: "over" }); }],
  [4, (F, t) => { sky(F, t, {}, 900, [640, 320]); F.cels((P) => D.newHands(P, { t })); }],
  [5, (F, t) => { sky(F, t, {}); F.cels((P) => { D.stormSphere(P, { t, x: 270, y: 250, r: 200 }); D.stormSphere(P, { t, x: 720, y: 250, r: 200, mood: "laugh" }); D.stormSphere(P, { t, x: 1110, y: 200, r: 130, mood: "glare" }); D.dropling(P, { t, x: 170, y: 590, r: 85, laugh: 0.8 }); D.threeDrops(P, { t, x: 500, y: 600, r: 45 }); D.threeDrops(P, { t, x: 790, y: 600, r: 45, merge: 0.65 }); D.threeDrops(P, { t, x: 1080, y: 580, r: 65, merge: 1 }); }); }],
  [6, (F, t) => { sky(F, t, {}, 560); F.cels((P) => { D.full(P, { t, x: 270, y: 690, k: 0.2 }); D.full(P, { t, x: 560, y: 690, k: 0.2, pose: "raise", expr: "power" }); D.full(P, { t, x: 860, y: 690, k: 0.2, pose: "look" }); for (const q of D.SILHOUETTE) P.with(D.place(1110, 690, 0.3), () => P.fill(q, { col: "#1a0828" })); D.full(P, { t, x: 640, y: 390, k: 0.2, pose: "raise", expr: "shout" }); }); }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  SHOTS[i][1](F, t);
  F.end({ t, ...LOOK });
}
