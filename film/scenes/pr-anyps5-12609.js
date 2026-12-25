// The colosseum duel: Skerry against Brontor. Every blow of the storm is one tally line cut in the arena wall, and the one counter,
// however long it lasts, is one line. The pup becomes the fighter on its own spot, and is given back.
import { back, champion, fist, head, palm, rope, shoulder, SKIN, throwArm } from "../cast/skerry.js";
import { beard, bolt, mane, mask, titan, titanShoulder } from "../cast/skerry-god.js";
import { ARENA, CHASE, CLASH, HAND, HIT, LUNGE, RISE, SKY_AT, SNAP, THRU, column, lightning, rent, sand, shellR, shockR, stones, view, warp } from "../cast/skerry-space.js";
import { local, oval } from "../cast/skerry-parts.js";
import * as STAGE from "../cast/skerry-stage.js";
import { champ, eyeAt, ghost, glint, grit, slowHand, veil } from "../cast/skerry-aura.js";
import { act, burst, clamp, hash, inCubic, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";
import { at, march, space, stand } from "../space.js";
import { strike } from "../strike.js";

export const dur = 19;
export const fps = 24;
const PUP = [648, 540]; // where the plate's pup rests its belly, sheet px
const INK = "#140f18", GOLD = "#ffd36a", VERM = "#e2421f", HAIRS = "#2a2148";

// one time per blow of the storm: five read and slipped, two while the eyes are close, thirteen met fist to fist, ever faster
const BLOWS = [7.1, 7.52, 7.9, 8.24, 8.55, 9.0, 9.32, 9.74, 9.96, 10.16, 10.34, 10.5, 10.65, 10.78, 10.9, 11.01, 11.11, 11.2, 11.28, 11.36];
const COUNTER = 13.45;
const struck = (t) => BLOWS.filter((b) => b <= t).length;
const HITS = [[2.2, 16], [5.3, 9, 0.3], ...BLOWS.slice(0, -1).map((b) => [b, 7, 0.09]), [11.36, 24, 0.25], [12.78, 36, 0.3], [COUNTER, 26, 0.4], [COUNTER + 0.26, 18, 0.3], [14.05, 16, 0.3], [15, 22, 0.22]];
const WALL = 365 / 24; // the wall goes, in the gap between the two shouts
const STRIKES = [
  { t: SKY_AT, x: 660, y: 505, col: GOLD, ink: "#10060c", flat: 0, chips: 10 },
  { t: SNAP, x: 668, y: 448, k: 1.2, col: "#fff4e0", ink: "#10060c", flat: 0, chips: 8 },
  { t: WALL, x: 790, y: 205, k: 1.2, col: GOLD, ink: "#10060c", cut: 0.4 },
];

// ---- the arena, painted per pixel: sky and storm, gallery, six tiers of crowd, the barrier, the raked sand
const BOWL = `
void main() { // uK storm, uA.a lightning; uB: crowd eruption, half width of the split in the storm, floor line, roll
  vec2 p = sheet(); float rc = cos(uB.w), rs = sin(uB.w); p = vec2(640, 360) + mat2(rc, rs, -rs, rc) * (p - vec2(640, 360));
  float u = (p.x - 640.) / 640., hz = uB.z, yf = hz + 92. * u * u, h = 262. * (1. + .78 * u * u), v = (yf - p.y) / h;
  float storm = uK, beat = floor(uT * 12.), ang = atan(u * .9);
  float shadow = smoothstep(-2., 2., (p.x - 640.) - (p.y - hz) * .8 - 190. - 40. * noise(p * .02)) * (1. - .7 * uB.x);
  float hat = step(.62, fract((p.x * .75 + p.y) / 8.5));
  vec3 c;
  if (v > 1.) {
    float up = hz - 250. - p.y;
    c = mix(vec3(1., .88, .5), vec3(.9, .34, .1), smoothstep(-70., 260., up));
    vec2 sd = p - vec2(210., hz - 420.); float r = length(sd), a = atan(sd.y, sd.x);
    c += vec3(.4, .3, .08) * step(.56, noise(vec2(a * 13., uT * .35))) * exp(-r / 520.);
    c = mix(c, vec3(1.3, 1.2, .85), smoothstep(56., 52., r));
    vec2 q = p * vec2(.0052, .011) + vec2(uT * .035, 0.);
    float n = fbm(q) + .22 * smoothstep(60., -90., up);
    c = mix(c, vec3(1., .95, .68), smoothstep(.62, .628, n));
    c = mix(c, vec3(.99, .66, .27), smoothstep(.66, .668, n - .5 * (noise(q * 2.3) - .5) + .02));
    vec2 e = (p - vec2(640., -60.)) * vec2(1., 1.75); float er = length(e), ea = atan(e.y, e.x);
    float sw = fbm(vec2(ea * 3.2 + er * .011 - uT * .55, er * .009 - uT * .12));
    vec3 sc = mix(vec3(.075, .045, .17), vec3(.24, .16, .43), smoothstep(.47, .48, sw));
    sc = mix(sc, vec3(.5, .37, .72), smoothstep(.62, .63, sw));
    sc = mix(sc, sc * .45, hat * step(sw, .47) * .8);
    float vein = 1. - abs(noise(vec2(ea * 9., er * .026) + sw * 5. + mod(beat, 7.) * 3.1) * 2. - 1.);
    sc += vec3(1.5, 1.35, .7) * smoothstep(.86, .97, vein) * (.25 + uA.a * 1.6) * step(.45, hash(vec2(beat, floor(ea * 3.))));
    sc += vec3(.55, .4, .75) * uA.a * .5;
    float d = abs(p.x - 640. - (p.y - 100.) * .3) + 90. * (fbm(p * .018) - .5);
    float hole = (1. - smoothstep(uB.y - 4., uB.y + 4., d)) * step(1., uB.y);
    float lip = (1. - smoothstep(4., 16., abs(d - uB.y - 8.))) * step(1., uB.y);
    c = mix(c, sc, storm * (1. - hole)) + vec3(1.5, .95, .35) * lip * storm;
  } else {
    if (v > .8) {
      float col = ang * 23., f = fract(col) - .5, g = (v - .8) / .2;
      c = mix(vec3(.93, .57, .22), vec3(.8, .42, .17), step(.5, fract(col * .5)));
      float arch = step(abs(f), .31) * step(g, .5 + 1.3 * sqrt(max(0., .0961 - f * f))) * step(.05, g);
      float lin = step(abs(f), .37) * step(g, .56 + 1.3 * sqrt(max(0., .137 - f * f))) * (1. - arch);
      c = mix(c, vec3(1., .8, .4), lin);
      c = mix(c, vec3(.2, .055, .11), arch);
      vec2 who = vec2(f * 1.7, g - .2 - .05 * step(.6, hash(vec2(floor(col), beat * .3))) - .1 * uB.x * abs(sin(uT * 8. + floor(col))));
      c = mix(c, vec3(.98, .6, .22), arch * step(length(who), .17));
      c = mix(c, vec3(.55, .13, .1), arch * step(length((who + vec2(0., .24)) * vec2(.75, 1.)), .21));
      c = mix(c, vec3(.26, .07, .09), step(.84, g)); c = mix(c, vec3(1., .82, .42), step(.9, g));
    } else if (v > .13) {
      float tt = (v - .13) / .67 * 6., ti = floor(tt), tf = fract(tt), th = h * .112, far = ti / 6.;
      float nc = 36. + ti * 5., col = ang * nc + hash(vec2(ti, 3.)) * 7., cw = 640. * (1. + .81 * u * u) / (.9 * nc);
      c = mix(vec3(.5, .2, .14), vec3(.4, .14, .17), far);
      // a wave of the whole tier: up out of the seats, arms high, one tier and one block after another
      float wave = uB.x * smoothstep(-.25, .45, sin(uT * 9. - floor(ang * 5.5) * 1.9 - ti * .7));
      // this tier's people, then those of the tier below who have jumped up into it
      for (float k = 0.; k < 6.; k++) {
        float dt = floor(k / 3.), tn = ti - dt;
        if (tn < 0.) continue;
        float nk = 36. + tn * 5., cn = ang * nk + hash(vec2(tn, 3.)) * 7., ci = floor(cn) + mod(k, 3.) - 1.; vec2 id = vec2(ci, tn);
        float r1 = hash(id), r2 = hash(id + 7.), r3 = hash(id + 19.);
        if (r3 < .05 || noise(vec2(ci * .47, tn * 3.1)) > .7) continue;
        float jump = dt > 0. ? uB.x * smoothstep(-.25, .45, sin(uT * 9. - floor(ang * 5.5) * 1.9 - tn * .7)) : wave;
        float up = jump * (.72 + .3 * r1) + .05 * step(.84, hash(id + mod(floor(uT * 5.), 9.)));
        vec2 q = vec2((cn - ci - .5 - .7 * (r2 - .5)) * cw, (tf + dt - up - .12 * (r3 - .5)) * th);
        if (dt > 0. && (jump < .3 || q.y < th * .05)) continue;
        float clump = hash(vec2(floor((ci + tn * 3.) / 4.), tn));
        vec3 cloth = clump < .26 ? vec3(.74, .24, .14) : clump < .5 ? vec3(.86, .56, .24) : clump < .68 ? vec3(.9, .76, .54) : clump < .85 ? vec3(.46, .16, .28) : vec3(.3, .14, .24);
        cloth = mix(cloth * (.82 + .36 * r1), vec3(1., .86, .52), .34 * jump * step(.5, r2));
        vec3 skin = r2 < .4 ? vec3(.6, .46, .46) : r2 < .7 ? vec3(.8, .6, .46) : vec3(.4, .24, .26);
        vec2 b = q - vec2(0., th * .12); float sh = cw * (.34 + .22 * r1), body = length(b / vec2(sh, th * (.28 + .2 * r3)));
        // both arms up in a V, behind their owner
        float cheer = max(step(.35, jump), step(.8, r2) * step(.1, sin(uT * 3. + r1 * 6.)));
        float ax = abs(q.x) - sh * .7 - (q.y - th * .3) * (.14 + .16 * r3), aw = 1.8 + cw * (.06 + .04 * jump);
        float arm = step(th * .2, q.y) * step(q.y, th * (.66 + .3 * r1 + .3 * jump)) * cheer;
        c = mix(c, vec3(.2, .05, .08), arm * step(abs(ax), aw + 1.2));
        c = mix(c, mix(cloth, vec3(1., .8, .5), .25 * jump), arm * step(abs(ax), aw));
        float top = th * (.66 + .3 * r1 + .3 * jump);
        c = mix(c, skin, cheer * step(length(vec2(ax, q.y - top)), aw * 1.7));
        c = mix(c, vec3(.2, .06, .09), step(body, 1.14) * .7);
        c = mix(c, cloth * (b.x > sh * .2 ? .7 : 1.), step(body, 1.));
        vec2 hd = q - vec2((r1 - .5) * cw * .3, th * (.42 + .24 * r3)); float hr = cw * (.15 + .22 * r2), hl = length(hd * vec2(1., .92 + .2 * r1));
        c = mix(c, vec3(.2, .06, .09), step(hl, hr + 1.2) * .7);
        c = mix(c, skin * (hd.x > hr * .15 ? .7 : 1.), step(hl, hr));
        // hair, hoods and brimmed hats
        c = mix(c, cloth * .6, step(hl, hr) * step(hr * (r1 - .3), hd.y));
        c = mix(c, vec3(.92, .7, .32), step(.86, r1) * step(abs(hd.y - hr * .5), hr * .22) * step(abs(hd.x), hr * 1.7));
      }
      c = mix(c, c * 1.45 + vec3(.12, .06, 0.), wave * .8);
      c = mix(c, vec3(.95, .68, .34), step(tf, .075)); c = mix(c, vec3(.3, .09, .11), step(.075, tf) * step(tf, .15));
      float aisle = step(abs(fract(ang * 3.3 + .5) - .5), .05);
      c = mix(c, mix(vec3(.9, .58, .28), vec3(.5, .2, .14), step(.5, fract(tt * 3.))), aisle);
      // distance flattens the crowd, and heat haze lies along the barrier
      c = mix(c, vec3(.55, .25, .22), (.18 + .55 * far * far) * (1. - .7 * wave));
      c = mix(c, vec3(1., .72, .42), .72 * exp(-(v - .13) * 8.));
    } else if (v > 0.) {
      float g = v / .13, row = floor(g * 2.6), col = ang * 17. + row * .5;
      c = mix(vec3(.78, .44, .22), vec3(.66, .32, .2), hash(vec2(floor(col), row)));
      c = mix(c, vec3(.28, .09, .11), max(step(fract(col), .045), step(fract(g * 2.6), .09)));
      c *= .86 + .3 * fbm(p * .09);
      c = mix(c, vec3(1., .82, .44), step(.84, g)); c = mix(c, vec3(.55, .08, .09), step(.66, g) * step(g, .84));
      c = mix(c, vec3(1., .76, .34), step(.66, g) * step(g, .84) * step(abs(fract(ang * 34.) - .5) + abs(g - .75) * 4., .36));
      c = mix(c, vec3(.2, .06, .1), step(g, .08));
    } else {
      float d = p.y - yf, z = 260. / (d + 46.);
      vec2 w = vec2((p.x - 640.) * z, z * 190.);
      c = mix(vec3(1., .74, .34), vec3(.74, .34, .14), smoothstep(10., 280., d));
      c *= .9 + .2 * fbm(w * vec2(.012, .03));
      c = mix(c, c * 1.18, step(.62, fbm(w * vec2(.004, .012))));
      float ring = length((p - vec2(640., hz + 120.)) * vec2(1., 3.4));
      c = mix(c, vec3(.62, .16, .1), (step(abs(ring - 390.), 9.) + step(abs(ring - 425.), 3.)) * .85);
      c = mix(c, vec3(.45, .14, .12), step(.74, noise(w * vec2(.05, .11))) * .6);
      c = mix(c, vec3(.36, .1, .13), smoothstep(22., 4., d));
    }
    c = mix(c, c * vec3(.5, .34, .62), shadow);
    c = mix(c, c * .6, shadow * hat);
    c = mix(c, vec3(1., .8, .45), .22 * exp(-abs(v) * 9.) * (1. - storm));
    c = mix(c, c * vec3(.5, .42, .82), storm * .72) + vec3(.3, .22, .42) * uA.a * .45;
    // under the storm the tiers fall back, and a pale band of dust lifts whoever stands before the barrier
    float tier = step(.13, v) * step(v, .8);
    c = mix(c, vec3(.17, .1, .27), tier * storm * .3);
    c = mix(c, vec3(.56, .42, .7), storm * .5 * step(0., v) * exp(-abs(v - .17) * 7.));
  }
  c *= .93 + .14 * fbm(p * vec2(.022, .06));
  o = vec4(c, 1);
}`;

export function load(F) {
  F.shader("BOWL", BOWL);
  space(F, "CLASH", ARENA);
  STAGE.load(F);
  return F.loadPlates("pr-anyps5-12609");
}
const bowl = (F, t, cam = {}, { storm = 0, erupt = 0, split = 0, hz = 470, roll = 0, flash = 0 } = {}) =>
  F.sky("BOWL", { t, k: storm, aa: flash, b: [erupt, split, hz, roll], x: cam.x, y: cam.y, zoom: cam.zoom });
const spin = (roll, cx = 640, cy = 360) => (x, y) => { const c = Math.cos(roll), s = Math.sin(roll); return [cx + c * (x - cx) - s * (y - cy), cy + s * (x - cx) + c * (y - cy)]; };
const quad = (P, pts, o) => P.fill(pts.map(([x, y]) => [x, y, 1]), o);

// long vermilion banners off the gallery, a bronze fish on each, and pennants along the rim
function banners(P, t, hz, xs = [150, 420, 860, 1130]) {
  const rim = (x) => { const u = (x - 640) / 640; return hz + 92 * u * u - 262 * (1 + 0.78 * u * u); };
  for (let i = 0; i < 17; i++) {
    const x = -80 + i * 90, y = rim(x), w = 8 * Math.sin(t * 6 + i * 1.7);
    P.line([[x, y + 8], [x, y - 40]], [4, 3], INK);
    P.fill([[x, y - 40, 1], [x + 20, y - 36 + w * 0.4], [x + 42, y - 30 + w, 1], [x + 20, y - 26 + w * 0.4], [x, y - 22, 1]], { col: i % 2 ? VERM : "#ffc24a", ink: INK, inkW: 2 });
  }
  for (const [i, x] of xs.entries()) {
    const u = (x - 640) / 640, k = 1 + 0.45 * u * u, y = rim(x) + 14, L = 150 * k, W = 25 * k;
    const sw = (v) => 9 * k * v * Math.sin(t * 2.6 + i * 2 - v * 3);
    const q = [[x - W, y, 1], [x + W, y, 1], [x + W + sw(0.5), y + L * 0.5], [x + W + sw(1), y + L, 1], [x + sw(1), y + L - 24 * k, 1], [x - W + sw(1), y + L, 1], [x - W + sw(0.5), y + L * 0.5]];
    P.fill(q, { col: VERM, shade: "#8f1a20", shadeW: 22, ink: INK, inkW: 3, rim: GOLD, rimW: 5, tex: 0.3 });
    for (const s of [-1, 1]) P.line([[x + s * W * 0.72, y + 4], [x + s * W * 0.72 + sw(0.5), y + L * 0.5], [x + s * W * 0.72 + sw(1), y + L - 10]], [3, 3, 2], "#ffc24a", { clip: q });
    const f = (dx, dy) => [x + sw(0.45) + dx * k, y + L * 0.42 + dy * k];
    P.fill([f(-4, 24), f(-13, 8), f(-10, -12), f(3, -24), f(13, -14), f(6, -4), f(2, 8), f(9, 18), f(3, 16)], { col: "#ffc24a", ink: INK, inkW: 1.6 });
    P.line([[x - W - 8, y], [x + W + 8, y]], [7, 7], "#ffc24a");
  }
}
// the monument: a bronze fish leaping a granite wave; foot at (x, y), about 200 tall at s = 1
function monument(P, x, y, s, t) {
  local(P, { x, y, s }, (p) => {
    const stone = { col: "#a7968f", shade: "#5a4356", shadeW: 16, ink: INK, inkW: 2.6, rim: GOLD, rimW: 5, tex: 0.4 };
    p.fill(oval(0, -4, 118, 20, 18), { col: "#3b1420", a1: 0.55, soft: 8 });
    quad(p, [[-104, -30], [104, -30], [112, -2], [-112, -2]], stone);
    quad(p, [[-86, -52], [86, -52], [96, -30], [-96, -30]], { ...stone, col: "#c3b2a6" });
    p.fill([[-78, -52, 1], [-46, -74], [-30, -112], [-4, -142], [34, -156], [72, -146], [94, -120], [92, -94, 1], [78, -108], [60, -114], [46, -100], [48, -80], [62, -64], [86, -52, 1]], stone);
    // foam hooks off the lip of the curl
    for (const [x, y, k] of [[94, -100, 1], [88, -126, 0.9], [68, -146, 0.8]]) p.fill([[x - 12 * k, y - 8 * k], [x + 8 * k, y - 10 * k], [x + 18 * k, y + 6 * k], [x + 14 * k, y + 22 * k, 1], [x + 6 * k, y + 6 * k], [x - 8 * k, y + 6 * k]], { col: "#efe6de", shade: "#9a8590", shadeW: 8, ink: INK, inkW: 2.6, rim: GOLD, rimW: 3 });
    for (const q of [[[-62, -56], [-30, -84], [-14, -124], [22, -146]], [[-34, -56], [-4, -76], [6, -112], [34, -134], [68, -128]], [[2, -54], [26, -72], [28, -96]]]) p.line(q, [0, 4.4, 0], "#5a4356");
    const bronze = { col: "#b8761f", col2: "#f2bd52", grad: [0, -160, 0, -240], hard: 0.85, jag: 9, shade: "#6b3a14", shadeW: 18, ink: INK, inkW: 3, rim: "#fff0b8", rimW: 5 };
    p.fill([[-78, -176, 1], [-108, -196], [-146, -206, 1], [-124, -176], [-118, -164, 1], [-134, -148], [-142, -116, 1], [-108, -136], [-74, -156, 1]], bronze);
    for (const q of [[[-92, -170], [-132, -198]], [[-90, -164], [-118, -166]], [[-92, -158], [-130, -126]]]) p.line(q, [3, 0], "#6b3a14");
    p.fill([[-42, -212], [-20, -256, 1], [-4, -236], [16, -252, 1], [26, -232], [46, -238, 1], [46, -214]], bronze);
    p.fill([[-90, -176, 1], [-50, -208], [0, -226], [50, -220], [92, -198], [118, -170], [134, -138, 1], [108, -146], [118, -126, 1], [90, -142], [68, -168], [26, -182], [-22, -176], [-56, -162], [-82, -150, 1]], bronze);
    p.fill([[30, -182], [20, -140, 1], [42, -154], [62, -170]], bronze);
    p.line([[-72, -164], [-28, -188], [26, -194], [70, -178], [100, -148]], [0, 4.5, 4.5, 0], "#ffe09a");
    p.line([[68, -212], [60, -190], [68, -170]], [0, 3.4, 0], INK);
    p.fill(oval(94, -178, 8, 8, 10), { col: "#fff6d8", ink: INK, inkW: 2.4 });
    p.fill(oval(96, -177, 3.6, 3.6, 8), { col: INK });
    for (let i = 0; i < 8; i++) { const x = -56 + i * 15, y = -198 - 10 * Math.sin(i / 2.2); p.line([[x, y], [x + 7, y + 8], [x, y + 16]], [0, 2.4, 0], "#6b3a14"); }
    const g = 0.5 + 0.5 * Math.sin(t * 3);
    p.line([[30, -224], [34, -210]], [0, 2 + 3 * g, 0], "#fffbe0");
    p.line([[24, -217], [40, -217]], [0, 2 + 3 * g, 0], "#fffbe0");
  });
}
// the gong in its red frame, seen a little from the side; age is time since the strike
function gong(P, t, x, y, age) {
  const sway = age > 0 ? 10 * Math.sin(age * 22) * Math.exp(-age * 2.6) : 0;
  const post = { col: "#b52a1c", shade: "#5e0f1c", shadeW: 22, ink: INK, inkW: 4, rim: GOLD, rimW: 7, tex: 0.3 };
  quad(P, [[x - 300, y - 300], [x - 250, y - 300], [x - 236, y + 420], [x - 306, y + 420]], post);
  quad(P, [[x + 232, y - 270], [x + 270, y - 270], [x + 282, y + 420], [x + 226, y + 420]], post);
  P.fill([[x - 380, y - 350, 1], [x - 250, y - 318], [x, y - 306], [x + 230, y - 290], [x + 340, y - 322, 1], [x + 290, y - 252], [x, y - 262], [x - 280, y - 272], [x - 340, y - 290]], post);
  for (const dx of [-110, 100]) rope(P, [[x + dx, y - 270], [x + dx * 0.9 + sway * 0.5, y - 205], [x + dx * 0.8 + sway, y - 170]], 14, { rim: GOLD });
  const e = (r, dx = 0) => oval(x + sway + dx, y, r * 0.86, r, 30);
  P.fill(e(226, 26), { col: "#6d4416", ink: INK, inkW: 5 });
  P.fill(e(226), { col: "#c98d2e", shade: "#7a4a14", shadeW: 58, ink: INK, inkW: 5, rim: "#fff0b8", rimW: 16, tex: 0.45 });
  P.fill(e(184), { col: "#e0a63c", col2: "#9c6420", grad: [x - 120, y - 130, x + 110, y + 150], hard: 0.9, jag: 24, ink: "#6d4416", inkW: 7, tex: 0.45 });
  P.fill(e(92), { col: "#b47a24", shade: "#6d4416", shadeW: 26, ink: "#6d4416", inkW: 6, rim: "#ffe9a0", rimW: 9 });
  P.fill(e(46), { col: "#ffd36a", shade: "#a06a20", shadeW: 24, ink: INK, inkW: 4 });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; P.fill(oval(x + sway + 176 * Math.cos(a), y + 205 * Math.sin(a), 6, 7, 8), { col: "#ffe09a", ink: "#6d4416", inkW: 3 }); }
  P.line([[x - 130, y - 70], [x - 100, y - 140], [x - 40, y - 176]], [0, 16, 0], "#fff6d0", { a1: 0.8 });
  // the mallet swings in from the right and is thrown back
  const k = age < 0 ? inCubic(1 + age / 0.3) : 1 - 0.7 * outCubic(age * 2.5);
  const hx = x + mix(520, 40, k), hy = y + mix(-160, 10, k);
  P.line([[hx + 40, hy + 10], [hx + 1200, hy + 740]], [34, 58], INK);
  P.line([[hx + 40, hy + 10], [hx + 1200, hy + 740]], [24, 46], "#8a5a30");
  P.fill(oval(hx, hy, 66, 74, 16), { col: "#d8c9a6", shade: "#8d7660", shadeW: 30, ink: INK, inkW: 4, rim: GOLD, rimW: 8 });
  for (const v of [-24, 8, 38]) rope(P, [[hx - 62, hy + v], [hx, hy + v + 16], [hx + 62, hy + v - 6]], 13, { rim: GOLD });
  if (age > 0) for (let i = 0; i < 3; i++) {
    const r = 250 + 520 * outCubic(age - i * 0.09), a = 1 - ramp(0.1, 0.6, age - i * 0.09);
    if (age > i * 0.09 && a > 0) P.line([...oval(x, y, r * 0.86, r, 36), oval(x, y, r * 0.86, r, 36)[0]], [14 * a, 14 * a], [2.2, 1.7, 0.7], { a1: a, wob: 3 });
  }
}

// broken sand: slabs tipped up along a ring that runs outward, dust boiling behind them
function quake(P, age, x, y, n) {
  if (age < 0 || age > 0.9) return;
  const R = 90 + 760 * outCubic(age / 0.55), fade = 1 - ramp(0.45, 0.9, age);
  const items = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + 0.2 * hash(i); return [x + R * Math.cos(a) * (0.9 + 0.2 * hash(i + 2)), y + R * 0.2 * Math.sin(a), i]; }).sort((p, q) => p[1] - q[1]);
  for (const [px, py, i] of items) {
    const h = (26 + 80 * hash(i + 5)) * fade, w = 18 + 40 * hash(i + 9), lean = Math.sign(px - x) * h * 0.55;
    P.fill(oval(px - lean, py - h * 0.2, w * 1.4, w * 0.6), { col: "#f0c890", a1: 0.55 * fade, soft: 10, wob: 12 });
    if (h > 4) P.fill([[px - w, py + 6, 1], [px - w * 0.5 + lean, py - h * 0.75, 1], [px + w * 0.25 + lean, py - h, 1], [px + w, py - h * 0.25, 1], [px + w * 0.8, py + 8, 1]], { col: "#d9955a", shade: "#6a2c30", shadeW: 16, ink: INK, inkW: 3.4, rim: "#ffe0a0", rimW: 5, tex: 0.5 });
  }
}

// ---- the tally wall: 760 x 260 of granite. n lines are cut; each was one blow. great is the age of the counter's one line.
const stroke = (i) => { const x = 70 + 180 * Math.floor(i / 5), k = i % 5; return k < 4 ? [[x + 32 * k + 6 * hash(i), 62 + 8 * hash(i + 9)], [x + 32 * k - 6 + 6 * hash(i + 3), 208 - 10 * hash(i + 5)]] : [[x - 26, 182], [x + 122, 82]]; };
function cut(P, a, b, age, w) {
  if (age < 0) return;
  const g = outCubic(age / 0.06), end = [mix(a[0], b[0], g), mix(a[1], b[1], g)], m = [(a[0] + end[0]) / 2 - 3, (a[1] + end[1]) / 2], q = [a, m, end];
  const down = (dx, dy) => q.map(([x, y]) => [x + dx, y + dy]);
  P.line(down(4, 4), [2, w + 5, 2], "#f3dcc0", { wob: 1.4 });
  P.line(q, [3, w + 2, 3], "#2a1226", { wob: 1.4 });
  const hot = 1 - ramp(0.05, 0.5, age);
  P.line(q, [2, w * (0.4 + 0.5 * hot), 2], [mix(0.66, 2.8, hot), mix(0.16, 2.0, hot), mix(0.1, 0.8, hot)], { wob: 0.6 });
  if (hot > 0) P.line(q, [w, w * 3.4, w], [1.8, 1.0, 0.3], { add: 1, soft: w * 2.4, a1: 0.55 * hot, wob: 0 });
}
// the one great line: the stone split wide, its two lips lit, white-gold inside
function greatCut(P, a, b, age) {
  if (age < 0) return;
  const g = outCubic(age / 0.06), dx = b[0] - a[0], dy = b[1] - a[1];
  const at = (u, k) => [a[0] + dx * u * g, a[1] + dy * u * g + k];
  const jag = (off, amp, seed) => Array.from({ length: 9 }, (_, i) => [...at(i / 8, off + (i % 8 ? amp * (hash(seed + i) - 0.5) : 0)), 1]);
  if (age > 0.4) {
    P.line(jag(3, 3, 3), [2, 8, 8, 2], "#f3dcc0", { wob: 0.6 });
    P.line(jag(0, 3, 3), [2, 9, 9, 2], "#2a1226", { wob: 0.6 });
    return P.line(jag(0, 3, 3), [1, 3, 3, 1], "#c2481f", { wob: 0.4 });
  }
  P.line(jag(2, 7, 3), [5, 44, 44, 5], "#2a1226", { wob: 1 });
  P.line(jag(-20, 8, 11), [0, 7, 7, 0], "#f8e6cc", { wob: 0.6 });
  P.line(jag(23, 8, 23), [0, 7, 7, 0], "#4a2c44", { wob: 0.6 });
  P.line(jag(0, 5, 3), [4, 28, 28, 4], [1.45, 1.08, 0.36], { wob: 0.6 });
  P.line(jag(-2, 4, 3), [1, 11, 11, 1], [2.6, 2.4, 1.8], { wob: 0.4 });
  P.line(jag(0, 3, 3), [14, 72, 72, 14], [1.8, 1.3, 0.4], { add: 1, soft: 40, a1: 0.14 + 0.5 * (1 - ramp(0.1, 0.8, age)), wob: 0 });
}
function tallyWall(P, t, n, great = -1) {
  const stone = { col: "#b9a49a", col2: "#8d7482", grad: [120, 0, 700, 300], hard: 0.75, jag: 46, shade: "#5a4060", shadeW: 24, ink: INK, inkW: 4.5, rim: GOLD, rimW: 9, tex: 0.55 };
  // the barrier curves with the bowl
  const run = (y) => Array.from({ length: 21 }, (_, i) => { const x = -900 + 128 * i; return [x, y + 0.00005 * (x - 380) ** 2]; });
  const band = (a, b) => [...run(a), ...run(b).reverse()];
  const face = band(4, 266);
  // coarse steps: the wall is long and almost straight
  P.fill(face, { ...stone, step: 400 });
  P.fill(band(-34, 6), { ...stone, col: "#d6c0ac", col2: "#a48a90", step: 400 });
  P.fill(band(258, 304), { ...stone, col: "#8d7482", col2: "#6a5270", step: 400 });
  for (const y of [34, 232]) P.line(run(y), [2.6, 2.6], "#4a3450", { step: 60 });
  for (let i = 0; i < 16; i++) { const x = -860 + 148 * i + 30 * hash(i); if (x > -30 && x < 730) continue; P.line([[x, 30 + 0.00005 * (x - 380) ** 2], [x + 5, 234 + 0.00005 * (x - 380) ** 2]], [2.6, 2.6], "#4a3450"); }
  for (const x of [-40, 760]) P.line([[x, 36], [x + 4, 232]], [3.4, 3.4], "#4a3450");
  for (let i = 0; i < 70; i++) { const x = 20 + 730 * hash(i + 500), y = 16 + 236 * hash(i + 700); P.line([[x, y], [x + 5, y + 2]], [0, 2 + 2 * hash(i), 0], i % 3 ? "#6a5068" : "#e6d2c2"); }
  for (const [x, y] of [[-20, 20], [752, 200], [-160, 180], [930, 40]]) P.line([[x, y], [x + 16, y + 18], [x + 10, y + 34], [x + 28, y + 52]], [3.4, 2.6, 2, 0], "#3a2444");
  // a little bronze fish on the capstone marks whose wall this is
  P.fill([[356, -6], [372, -30], [398, -36], [420, -22], [434, -32, 1], [430, -6, 1], [418, -16], [396, -6], [374, -2]], { col: "#c98d2e", ink: INK, inkW: 2.4, rim: "#fff0b8" });
  for (let i = 0; i < n; i++) { const [a, b] = stroke(i); cut(P, a, b, t - BLOWS[i], 13); }
  if (great >= 0) greatCut(P, [-14, 214], [776, 52], great * 0.28);
  // chips and dust where each line was struck
  for (let i = 0; i < n; i++) { const age = t - BLOWS[i], [a, b] = stroke(i), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (age < 0.5) { burst(P, age, ...c, 9, 120, "#cdb6a8", i * 7); P.fill(oval(c[0], c[1] + 60 * age, 30 + 130 * age, 20 + 80 * age), { col: "#f0d8b8", a1: 0.3 * (1 - age * 2), soft: 26, wob: 6 }); } }
}
// place the wall: centre, scale, and a turn in depth (skew > 0: the right end is nearer)
const wallAt = (x, y, k, skew) => (px, py) => { const u = (px - 380) / 380, d = 1 + skew * u; return [x + (px - 380) * k * (1 + skew * u * 0.3), y + (py - 130) * k * d, k * d]; };

// ---- fists
const HIS = { ...SKIN, cord: true, rim: GOLD };
// his are warm grey and gold, the god's violet, so the two sides never merge
const THEIRS = { skin: "#6a55ae", shade: "#463584", deep: "#241a50", ink: "#120c1c", wrap: "#4a3f55", band: "#b27a2e", rim: "#c9b6ff" };
// thrown back around a blow: the head snaps away from it and the feet swing out from under
const recoil = (cx, cy, an) => (x, y) => { const a = an * (1 + 0.9 * clamp((cy - 40 - y) / 150)), c = Math.cos(a), n = Math.sin(a); return [cx + c * (x - cx) - n * (y - cy), cy + n * (x - cx) + c * (y - cy)]; };
// the war mask split, drawn on the god wherever he has been thrown
function cracks(P, x, y, s) {
  local(P, { x, y, s, from: [640, 1100] }, (p) => {
    for (const q of [[[640, 92], [628, 130], [652, 158], [632, 196], [648, 230], [636, 262]], [[652, 158], [684, 172], [700, 204]], [[632, 196], [598, 214], [578, 250]]]) { const j = q.map(([a, b]) => [a, b, 1]); p.line(j, [3, 15, 12, 0], "#12060c", { wob: 0 }); p.line(j, [0, 5, 3, 0], [3, 2.4, 1.2], { wob: 0 }); }
  });
}
// streaks behind something moving from (x0, y0) to (x, y)
function streaks(P, [x0, y0], [x, y], spread, col, seed, n = 9, o = {}) {
  for (let i = 0; i < n; i++) {
    const k = (hash(seed + i) - 0.5) * spread, l = hash(seed + i + 40), dx = x - x0, dy = y - y0, L = Math.hypot(dx, dy) || 1, ox = (-dy / L) * k, oy = (dx / L) * k;
    P.line([[x0 + ox + dx * 0.3 * l, y0 + oy + dy * 0.3 * l], [x - dx * 0.12 + ox * 0.7, y - dy * 0.12 + oy * 0.7]], [0, 9 * hash(seed + i + 80) + 3, 0], col, { a1: 0.9, wob: 0, ...o });
  }
}
// a star of light where two things meet
function star(P, age, x, y, r, col = [2.6, 2.1, 0.9]) {
  if (age < 0 || age > 0.2) return;
  const g = 0.6 + 0.4 * outCubic(age / 0.07), f = 1 - ramp(0.05, 0.2, age), q = [];
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283 + hash(i + x), R = i % 2 ? r * 0.18 : r * (0.55 + 0.75 * hash(i + y)) * g; q.push([x + R * Math.cos(a), y + R * Math.sin(a), 1]); }
  P.fill(q, { col, a1: f, wob: 0 });
  P.fill(oval(x, y, r * 0.14 * f, r * 0.14 * f), { col: [3, 2.8, 2.4], wob: 0 });
  P.fill(oval(x, y, r, r), { col: [1.8, 0.9, 0.2], add: 1, soft: r * 0.5, a1: 0.3 * f, wob: 0 });
}
function petals(P, t, n, k = 1) {
  for (let i = 0; i < n; i++) {
    const s = (6 + 9 * hash(i + 3)) * k, x = ((hash(i) * 1500 + 40 * Math.sin(t * 2 + i) + t * 24) % 1420) - 70, y = ((hash(i + 8) * 840 + t * (90 + 120 * hash(i + 5))) % 820) - 60, a = t * (2 + 4 * hash(i + 2)) + i, w = Math.abs(Math.cos(a * 1.3)) + 0.2;
    const q = [[-s, 0], [0, -s * 0.6 * w], [s, 0], [0, s * 0.6 * w]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a), 1]);
    P.fill(q, { col: i % 3 === 0 ? "#ffd36a" : i % 3 === 1 ? VERM : "#fff0c4", ink: INK, inkW: 1.4, wob: 0 });
  }
}
// the change in three opaque drawings, sole line at (x, y): the pup's own round body and face, then hair and scarf, then legs and arms
function morphling(P, k, x, y, t) {
  const gold = "#fff0b0", skin = { col: SKIN.skin, shade: SKIN.shade, shadeW: 14, ink: INK, inkW: 3.4, rim: gold, rimW: 7, tex: 0.3 };
  P.fill(oval(x, y - 90 - 40 * k, 100 + 30 * k, 110 + 60 * k, 24), { col: [2.0, 1.4, 0.5], add: 0.6, soft: 50, a1: 0.7, wob: 0 });
  if (k === 2) return void P.with((px, py) => [px, y - (y - py) * 0.74, 0.9], () => (t < 10 ? champ(P, { x, y, s: 0.34, t, pose: "idle", lid: 0, upper: 1, rim: gold }) : champion(P, { x, y, s: 0.34, t, pose: "idle", expression: "calm", rim: gold })));
  const s = k ? 1.22 : 1, at = (u, v) => [x + u * s, y + v * s];
  for (const m of [-1, 1]) {
    P.fill([at(m * 22, -16), at(m * 58, -22), at(m * 82, -4), at(m * 66, 4), at(m * 48, -2), at(m * 34, 6), at(m * 14, 0)], skin);
    P.fill([at(m * 40, -78), at(m * 68, -62), at(m * 84, -34), at(m * 66, -30), at(m * 46, -44)], skin);
  }
  const body = [at(-34, -108), at(-52, -76), at(-58, -38), at(-36, -6), at(0, 2), at(36, -6), at(58, -38), at(52, -76), at(34, -108)];
  P.fill(body, skin);
  P.fill(oval(...at(0, -38), 34 * s, 38 * s, 16), { col: "#ddd1c2", clip: body });
  local(P, { x, y: y - 92 * s, s: 0.44 * s, from: [640, 400] }, (p) => head(p, { t, rim: gold, bald: !k, expression: "calm", count: k ? 0.5 : 0 }));
  if (!k) return;
  const scarf = [at(-40, -100), at(0, -88), at(40, -100), at(36, -78), at(4, -62), at(-36, -80)];
  P.fill(scarf, { col: VERM, shade: "#8f1a20", shadeW: 10, ink: INK, inkW: 3, rim: gold, rimW: 4 });
  P.fill([at(28, -92), at(84, -108), at(126, -96), [...at(154, -116), 1], at(122, -76), at(78, -86), at(34, -74)], { col: VERM, shade: "#8f1a20", shadeW: 10, ink: INK, inkW: 3 });
}
// the flare that covers the swap between the plate's pup and the first drawing
function flare(P, age) {
  const a1 = 1 - clamp(Math.abs(age) / 0.075);
  if (a1 > 0) P.fill(oval(PUP[0], 505, 92, 82, 24), { col: [2.2, 1.9, 1.1], soft: 26, a1, wob: 0 });
}
function blaze(P, t, a1) {
  if (a1 <= 0) return;
  const q = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 6.283, R = i % 2 ? 1 : 1.35 + 0.5 * hash(i + Math.floor(t * 12) * 3); return [PUP[0] + 84 * R * Math.cos(a), 494 + 66 * R * Math.sin(a), 1]; });
  P.fill(q, { col: [1.5, 0.55, 0.12], a1, ink: VERM, inkW: 4, inkA: a1, soft: 3 });
  P.fill(oval(PUP[0], 494, 84, 68, 20), { col: [2.0, 1.45, 0.55], a1, soft: 16 });
}
// two hemp lines wound round the changing body, each one unbroken; `front` picks the half that passes before it
function coils(P, t, x, y, h, w, grow, front) {
  if (grow <= 0) return;
  const girth = (u) => 0.86 - 0.22 * u + 0.1 * Math.sin(u * 7);
  for (let j = 0; j < 2; j++) {
    const at = (u) => { const a = u * (j ? 11 : 13.5) + t * 7 + j * 3.14; return [x + w * girth(u) * Math.cos(a), y - h * u + w * 0.24 * Math.sin(a), Math.sin(a) >= 0]; };
    const top = Math.max(0.15, grow) * (j ? 0.84 : 1), pts = Array.from({ length: 61 }, (_, i) => at((i / 60) * top));
    let run = [];
    const flush = () => { if (run.length > 9) rope(P, run, front ? 10 : 8, { rim: GOLD }); run = []; };
    pts.forEach(([px, py, near], i) => {
      if (near === front) { if (!run.length && i) run.push(pts[i - 1].slice(0, 2)); run.push([px, py]); }
      else { if (run.length) run.push([px, py]); flush(); }
    });
    flush();
  }
}

const clean = { bloom: 0, grain: 0, fringe: 0, vig: 0, sat: 1, knee: 1.2 };

// where his head is before and after each of the five blows he slips, and where each one is cocked
const HEAD = [[0, 0, 0], [-64, 6, -0.11], [16, -4, 0.03], [-68, -10, -0.12], [14, 24, 0.07], [-72, 8, -0.13]];
// and where each fist ends up, from the head: past an ear or over the crest
const MISS = [[218, -6], [-40, -214], [226, 34], [-16, -224], [214, -44]];
const COCK = [[-50, -130], [-90, 30], [0, -200], [-110, -60], [-30, 70], [-50, -120]];

// ---- acting: each body bends about its own soles; wind stays 0 so that hands keep hold of what they hold
const acting = (t, x, foot, tall, keys, o = {}) => act(t, { x, foot, top: foot - tall, keys, wind: 0, snap: 4, ...o });
// where to aim so that a bent body still lands its knuckles on [x, y]
const aim = (f, [x, y]) => { const [X, Y] = f(x, y); return [2 * x - X, 2 * y - Y]; };
const on = (f, [x, y]) => f(x, y).slice(0, 2);
// the counter arm: one straight, tapering limb from the near shoulder to the fist, the elbow just dropped under the line
function drive(P, sh, k, s) {
  const L = Math.hypot(k[0] - sh[0], k[1] - sh[1]) || 1, ux = (k[0] - sh[0]) / L, uy = (k[1] - sh[1]) / L, nx = uy, ny = -ux; // n: the upper side
  const R = L - 170 * s, at = (u, w) => [sh[0] + ux * R * u + nx * w * s, sh[1] + uy * R * u + ny * w * s];
  const fore = [at(0.46, 22), at(0.64, 40), at(0.82, 40), at(1.04, 40), at(1.04, -46), at(0.8, -58), at(0.6, -78), [...at(0.46, -86), 1]];
  const limb = [at(-0.12, 0), at(-0.07, 62), at(0.08, 76), at(0.28, 56), ...fore.slice(0, 4), ...fore.slice(4), at(0.3, -52), at(0.1, -70), at(-0.07, -52)];
  P.fill(limb, { col: HIS.skin, shade: HIS.shade, shadeW: 30, ink: INK, inkW: 4.6, tex: 0.25, rim: GOLD, rimW: 9 });
  P.line([at(0.02, -54), at(0.16, -20), at(0.2, 40), at(0.12, 68)], [0, 6 * s, 5 * s, 0], INK, {});
  P.line([at(0.46, -86), at(0.51, -40), at(0.47, 6)], [6 * s, 4 * s, 0], INK, {});
  for (const u of [0.7, 0.81, 0.92]) rope(P, [at(u - 0.03, 58), at(u + 0.03, -4), at(u - 0.01, -70)], 15 * s, { rim: GOLD, clip: fore });
  fist(P, { x: k[0] - ux * 80 * s, y: k[1] - uy * 80 * s, s, ang: Math.atan2(ux, -uy), ...HIS, back: true, glow: [1.6, 0.7, 0.12] });
}
// an impact drawing: the same figures struck off in two tones, solid shapes with their lines cut in the other one
const twoTone = (P, solid, cut) => {
  const skip = (o) => o.add || (o.a1 ?? 1) < 0.9 || o.soft > 4;
  return {
    fill: (q, o = {}) => { if (!skip(o)) P.fill(q, { col: solid, ink: cut, inkW: o.inkW ? 2.6 : 0, clip: o.clip, cut: o.cut, step: o.step, wob: o.wob }); },
    line: (q, w, col, o = {}) => { if (!skip(o)) P.line(q, w, cut, { clip: o.clip, cut: o.cut, step: o.step, wob: o.wob }); },
    with: (f, d) => P.with(f, d),
  };
};
// a flat field with rays driving in on the point of contact
function field(P, bg, fg, [cx, cy]) {
  quad(P, [[-200, -200], [1480, -200], [1480, 920], [-200, 920]], { col: bg });
  for (let i = 0; i < 40; i++) { const an = i * 0.157 + 0.1 * hash(i), r = 340 + 200 * hash(i + 3); P.line([[cx + 1300 * Math.cos(an), cy + 1300 * Math.sin(an)], [cx + r * Math.cos(an), cy + r * Math.sin(an)]], [30 * hash(i + 7) + 6, 0], fg, { wob: 0 }); }
}
// the barrage behind the two fighters: swept arms and the fists that were just there, new places every drawing
function barrage(P, j, [mx, my], fs, sides, k, v) {
  for (const [dir, sh, col, hot, look] of sides) for (let q = 0; q < (dir > 0 ? 1 : 2); q++) {
    const h = hash(j * 7 + q * 3 + dir), gx = mx - dir * fs * (40 + 190 * hash(j * 5 + q + dir * 2)), gy = my + fs * v * ((dir > 0 ? -190 : [-190, 150][(q + j) % 2]) + 60 * (h - 0.5));
    const path = [sh, [mix(sh[0], gx, 0.5), mix(sh[1], gy, 0.5) + 36 * fs], [gx - dir * 62 * fs, gy]];
    P.line(path, [56 * fs * k, 62 * fs * k, 88 * fs * k], look.ink, { a1: 0.4 * k, wob: 0 });
    P.line(path, [48 * fs * k, 52 * fs * k, 76 * fs * k], col, { a1: 0.7 * k, wob: 0 });
    P.line(path, [0, 0, 76 * fs * k], col, { a1: 0.9 * k, wob: 0 });
    P.line(path, [0, 8 * fs, 22 * fs], hot, { a1: 0.9 * k, wob: 0 });
    fist(P, { x: gx, y: gy, s: fs * (0.62 + 0.14 * h) * k, ang: dir * (1.57 + 0.5 * (gy - my) / (200 * fs)), ...look, cord: true });
  }
}
const GHOST_THEIRS = { skin: "#a48ce8", shade: "#7a5cc0", deep: "#4a3488", ink: "#2c1a58", rim: "#e4d8ff" };
// the flurry, drawing by drawing at 12 a second: the drawing each blow lands on; blows take turns between the two arms
const FLURRY = BLOWS.map((b) => Math.floor((b - 9.55) * 12));
// how far out an arm is on drawing j: 1 contact, 0.55 on its way, 0.4 coming back, 0 cocked at the shoulder
const reachOf = (j, side) => FLURRY.reduce((e, c, i) => (i % 2 !== side ? e : Math.max(e, c === j ? 1 : c === j + 1 ? 0.74 : c === j - 1 ? 0.24 : 0)), 0);

// ---- the clash, 10.5 to 13.45: the duel's beats in their order, inside the real arena (cast/skerry-space.js). The camera flies
// between them, and two things huge enough to fill it cross the lens: a slab of the barrier, and half the war mask
const screen = (V, Q) => { const a = at(V, Q); return [a.x, a.y]; };
const outExpo = (x) => 1 - 2 ** (-9 * clamp(x));
const since = (t) => t - BLOWS[Math.max(0, struck(t) - 1)];
// the arena behind. light: the glow on the fists. dim: how far the stage falls back behind the drawings
function arena(F, t, V, { dim = 0, erupt = 1, light = 0, shell = 0, pillar = column(t) } = {}) {
  march(F, "CLASH", V, { t: warp(t), k: pillar, a: [warp(t), struck(t), since(t), shockR(t)], b: [...CLASH, light], c: [erupt, outCubic((t - HIT) / 0.14), shell, rent(t)], d: [100, 100, 100, dim] });
}
const loose = (F, t, V, near = 0) => F.cels((P) => { lightning(P, V, t); stones(P, V, t, near, 1e4); sand(P, V, t, near, 1e4); });
// tongues of light drawn into a point
function inflow(P, t, [x, y], r, n, a1) {
  for (let i = 0; a1 > 0 && i < n; i++) {
    const a = hash(i + 7) * 6.283, p = (t * (1.8 + 2 * hash(i)) + hash(i + 3)) % 1, d = r * (0.25 + 2.4 * (1 - p) ** 1.5), L = r * 0.7 * p;
    P.line([[x + (d + L) * Math.cos(a), y + (d + L) * Math.sin(a)], [x + d * Math.cos(a), y + d * Math.sin(a)]], [0, 2 + 6 * p], i % 3 ? "#fff0c4" : "#c9b6ff", { a1, wob: 0 });
  }
}

// the exchange: [from, the pup, the god, where the fists meet, the pup's fist, the god's, who is nearer, bank, lens at the start and end]
const EXCHANGE = [
  [10.5, { x: 235, y: 935, s: 0.92 }, { x: 1060, y: 1235, s: 1.14 }, [650, 440], 1.15, 1.2, "pup", -0.05, [0.98, 1.22]],
  [10.78, { x: 390, y: 1305, s: 1.42 }, { x: 1120, y: 950, s: 0.68 }, [900, 510], 1.5, 0.8, "pup", 0.07, [1.02, 1.1]],
  [11.01, { x: 235, y: 935, s: 0.92 }, { x: 1060, y: 1235, s: 1.14 }, [650, 440], 1.2, 1.25, "pup", -0.2, [2.3, 2.0]],
  [11.2, { x: 215, y: 1205, s: 1.22 }, { x: 1090, y: 1420, s: 1.34 }, [645, 520], 1.3, 1.4, "pup", -0.03, [1.02, 1.12]],
];
function exchange(F, t) {
  const i = EXCHANGE.findLastIndex((c) => t >= c[0]), [from, hero, god, meet, hs, gs, front, roll, lens] = EXCHANGE[Math.max(0, i)];
  const end = EXCHANGE[i + 1]?.[0] ?? HIT, n = struck(t), age = since(t), u = outCubic((t - from) / (end - from)), kick = Math.exp(-age * 15);
  const [mx, my] = [meet[0], meet[1] + [0, -46, 40, -28, 48, -38, 26, -10][(n + 4) % 8]];
  // the fist is on the other fist the drawing the blow lands, then drawn back to strike again
  const back_ = 120 * smooth(0.04, 0.1, age);
  const his = [mx + 10 + back_, my - back_ * 0.2];
  const keys = (dir) => [[from - 1, 0, 0, 0], ...BLOWS.filter((b) => b > from - 0.3 && b < HIT).flatMap((b) => [[b - 0.05, dir * 0.055, 0.03, dir * 0.02], [b + 0.05, -dir * 0.02, 0, -dir * 0.01]])];
  const gf = acting(t, god.x, god.y, 1000 * god.s, keys(-1), { snap: 6, breath: 0.4 });
  const gsh = titanShoulder(god);
  // his fist does not draw back: the god's bounces off it
  const pup = (P) => champ(P, { ...hero, t: 0.55 * t, pose: "idle", lid: i === 1 ? 0.44 : 0.52, lit: 0.85 + 0.15 * kick, half: -1, brow: 7, look: [4, 1], yaw: 0.14, pitch: -0.1, roll: -0.03, count: n / 20, glow: 1.2, wind: 3, reach: { to: [mx - 6, my], s: hs, len: 118, back: true, thick: 1.25 } });
  const foe = (P) => {
    streaks(P, gsh, his, 200 * gs, "#c9b6ff", n * 11, 10);
    P.with(gf, () => titan(P, { ...god, t: twos(t), roar: 1, heave: 0, rim: "#c9b6ff", reach: { to: aim(gf, his), s: gs * (1 + 0.16 * kick), bend: -1, ...THEIRS, back: true } }));
  };
  const macro = lens[0] > 2, cam = { x: macro ? mx : 640 + (mx - 640) * 0.06 * u, y: macro ? my : 360, zoom: mix(...lens, u) + 0.07 * kick, roll: roll * (1 - 0.3 * u) };
  F.jolt = shake(t, BLOWS.map((b) => [b, 12, 0.07]));
  arena(F, t, view(t), { dim: 0.62, erupt: smooth(10.4, 11.2, t), light: 0.22 * kick });
  F.sky("SPEED", { t, a: "#fff4e0", aa: 0.3 + 0.45 * kick, b: [mx, my, 0.66, 0], blend: "over" });
  // the world shakes; he does not
  if (macro) F.cels((P) => crown(P, t, [mx, my], 190), cam);
  for (const f of front === "pup" ? [foe, pup] : [pup, foe]) F.cels(f, f === pup ? { ...cam, sx: 0, sy: 0 } : cam);
  F.cels((P) => {
    star(P, age * 0.8, mx, my - 8, macro ? 120 : 190);
    burst(P, age, mx, my, 24, 640, "#fff0c4", n * 5);
  }, cam);
  return { bloom: 0.62, sat: 1.12, vig: 0.5, fringe: 0.008, zoomBlur: 0.03 * kick, zoomAt: [mx / 1280, 1 - my / 720] };
}

// the hit, two hard drawings: the sheet torn down the middle, each fighter on a ground of his own so that neither is lost in the other
const SEAM = [[830, -200, 1], [712, 250, 1], [770, 285, 1], [648, 470, 1], [712, 505, 1], [520, 920, 1]];
function hitCard(F, t) {
  const k = Math.floor((t - HIT) * 24 + 1e-3), [la, lb, ra, rb, his, cut] = k ? ["#10060c", "#fff4e0", "#ffd36a", "#10060c", "#10060c", "#ffd36a"] : ["#fff4e0", "#10060c", "#e2421f", "#fff4e0", "#10060c", "#fff4e0"];
  const hero = { x: 290, y: 1040, s: 1.04 }, god = { x: 1045, y: 1265, s: 1.14 }, C = [660, 470];
  const rays = (P, col, from, to) => { for (let i = from; i < to; i++) { const a = i * 0.157 + 0.1 * hash(i + k), r = 330 + 220 * hash(i + 3); P.line([[C[0] + 1300 * Math.cos(a), C[1] + 1300 * Math.sin(a)], [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]], [8 + 34 * hash(i + 7), 0], col, { wob: 0 }); } };
  F.jolt = [0, 0];
  F.cels((P) => {
    quad(P, [[-200, -200], [1480, -200], [1480, 920], [-200, 920]], { col: la, wob: 0, step: 80 });
    rays(P, lb, 10, 31);
    champ(twoTone(P, lb, la), { ...hero, t: twos(t), pose: "idle", graphic: true, lid: 0.62, brow: 9, smirk: 0, yaw: 0.2, pitch: -0.08, count: 1, wind: 5, lean: 0.03, reach: { to: [C[0] - 14, C[1]], s: 1.2, len: 140, back: true, thick: 1.3 } });
    P.fill([...SEAM, [1480, 920, 1], [1480, -200, 1]], { col: ra, wob: 0, step: 80 });
    rays(P, rb, -9, 11);
    titan(twoTone(P, his, cut), { ...god, t: twos(t), roar: 1, reach: { to: [C[0] + 26, C[1]], s: 1.3, bend: -1, ...THEIRS, back: true } });
    P.line(SEAM, [26, 26], "#10060c", { wob: 0 });
    P.line(SEAM, [11, 11], "#fff4e0", { wob: 0 });
    P.fill(Array.from({ length: 24 }, (_, i) => { const a = i * 0.2618 + 0.3 * k, r = i % 2 ? 40 : 110 + 190 * hash(i + k * 30) ** 2; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), 1]; }), { col: "#fff4e0", ink: "#10060c", inkW: 9, wob: 0 });
  });
  return { bloom: 0, grain: 0.04, vig: 0, fringe: 0.006 };
}

// a block of the barrier, torn out with its twenty cuts, turning past the lens: it wipes one shot into the next
const SLAB = [[-30, -6], [70, 14], [180, -2], [262, 8], [420, -26], [506, -4], [610, -12], [668, 14], [790, -12], [766, 62], [792, 104], [758, 150], [802, 262], [676, 246], [560, 270], [430, 252], [330, 286], [214, 262], [120, 272], [40, 248], [-14, 278], [2, 196], [-28, 140], [8, 72]].map((p) => [...p, 1]);
function slab(P, t) {
  const u = ramp(11.79, 12.07, t);
  if (u <= 0 || u >= 1) return;
  const k = mix(0.75, 3.6, u ** 1.3), x = mix(1560, -1100, u), y = mix(60, 500, u), an = mix(-0.66, 0.34, u), c = Math.cos(an) * k, s = Math.sin(an) * k;
  const T = (px, py) => [x + c * (px - 380) - s * (py - 130), y + s * (px - 380) + c * (py - 130), k];
  const rock = (cx, cy, r, i) => P.fill([0, 1.3, 2.4, 3.7, 5].map((a, j) => [cx + r * (0.6 + 0.7 * hash(i * 5 + j)) * Math.cos(a + i + t * 9), cy + r * (0.6 + 0.7 * hash(i * 7 + j)) * Math.sin(a + i + t * 9), 1]), { col: i % 3 ? "#8d6a70" : "#c4a294", shade: "#3a1e34", shadeW: r * 0.7, ink: INK, inkW: 3 + r * 0.03, rim: GOLD, rimW: r * 0.16, wob: 0 });
  // what it drags behind it: air, grit and broken corners
  for (let i = 0; i < 16; i++) { const [ax, ay] = T(700 + 80 * hash(i), -20 + 300 * hash(i + 3)), L = k * (90 + 280 * hash(i + 5)); P.line([[ax, ay], [ax + L, ay - L * 0.34]], [7 * k * hash(i + 9) + 2, 0], i % 3 ? "#ffd9a0" : "#c9b6ff", { a1: 0.65, wob: 0 }); }
  for (let i = 0; i < 22; i++) { const [ax, ay] = T(690 + 420 * hash(i + 20), -90 + 440 * hash(i + 41)); rock(ax, ay, k * (5 + 26 * hash(i + 60) ** 2), i + 1); }
  // its thickness, step by step, then the broken face
  for (let d = 12; d > 0; d--) P.with((px, py) => T(px + 7 * d, py + 10 * d), () => P.fill(SLAB, { col: d > 9 ? "#32162c" : d > 4 ? "#4e2a3c" : "#653a44", ink: INK, inkW: d === 12 ? 8 : 0, tex: 0.9, jag: 16, wob: 1, step: 40 }));
  P.with(T, () => {
    P.fill(SLAB, { col: "#b89a90", col2: "#6a4a62", grad: [60, -40, 700, 330], hard: 0.55, jag: 16, shade: "#4a2c46", shadeW: 34, ink: INK, inkW: 5, rim: GOLD, rimW: 12, tex: 1, wob: 1, step: 40 });
    const face = { clip: SLAB };
    for (let i = 0; i < 9; i++) { const px = 40 + 700 * hash(i + 90), py = i % 2 ? -14 : 274, d = i % 2 ? 1 : -1, q = Array.from({ length: 5 }, (_, j) => [px + 34 * (hash(i * 9 + j) - 0.5) * (j ? 1 : 0) + j * 9, py + d * j * (13 + 12 * hash(i)), 1]); P.line(q, [13, 0], "#2a1024", face); P.line(q.map(([a, b]) => [a + 6, b + 5, 1]), [5, 0], "#e8cbb8", face); }
    for (let i = 0; i < 20; i++) {
      const [a, b] = stroke(i), q = [[a[0], a[1], 1], [b[0], b[1], 1]];
      P.line(q.map(([px, py]) => [px + 5, py + 4, 1]), [16, 9], "#f1d8c4", { wob: 1.2 });
      P.line(q, [19, 11], "#1e0a1c", { wob: 1.2 });
      P.line(q, [6, 2], [2.0, 0.6, 0.2], { wob: 1.2 });
    }
    for (let i = 0; i < 130; i++) { const px = 750 * hash(i + 500), py = 6 + 250 * hash(i + 700); P.line([[px, py], [px + 6, py + 2]], [0, 2 + 4 * hash(i), 0], i % 3 ? "#4a2c46" : "#e6d2c2", face); }
  });
}

// time all but stops: the camera is thrown back from the two fists and swings round them, and the storm is open overhead.
// The pup does not hold the pose: he steps in under it and drives the storm's fist back
function vista(F, t) {
  const V = view(t), u = outExpo((t - SKY_AT) / 0.3), [cx, cy] = screen(V, CLASH), a = t - SKY_AT;
  const side = Math.sin((V.az * Math.PI) / 180), shove = smooth(11.64, 11.74, t); // side: whom the camera has come round to
  const s = mix(1.02, 0.72, u), hs = s * (1.06 - 0.36 * side), gs = s * (1.02 + 0.34 * side);
  const lift = 150 * shove * s, mx = cx + 190 * shove * s, tremble = 5 * s * (Math.floor(t * 24) % 2 ? 1 : -1) * (1 - shove);
  const hero = { x: cx - 700 * hs + 100 * shove * s, y: cy + 505 * hs, s: hs }, god = { x: cx + 735 * gs + 80 * shove * s, y: cy + 665 * gs, s: gs };
  F.jolt = shake(t, [[SKY_AT, 30, 0.14], [11.69, 18, 0.1]]);
  arena(F, t, V, { dim: 0.12, erupt: 1, light: 0.55, shell: shellR(t) });
  loose(F, t, V, 4);
  F.cels((P) => {
    for (const [f, w] of [[hero, 300], [god, 380]]) P.fill(oval(f.x, Math.min(712, f.y), w * f.s, 34 * f.s), { col: "#2a0c14", a1: 0.55, soft: 14 });
    const sway = acting(t, god.x, god.y, 1000 * gs, [[SKY_AT - 1, 0, 0, 0], [SKY_AT + 0.05, 0.08, 0.04, 0.04], [11.6, 0.03, 0.02, 0], [11.72, 0.24, -0.04, 0.1]], { snap: 5 });
    P.with(sway, () => titan(P, { ...god, t: twos(t), roar: 1, heave: 0, rim: "#ffd36a", reach: { to: aim(sway, [mx + 14 + tremble, cy - lift]), s: 1.6 * gs, bend: -1, ...THEIRS, back: true } }));
    // the light stands behind the arms
    if (t < 11.93) crown(P, t, [mx, cy - lift], 105 * s / 0.5);
    // the sand his heels throw up as he is driven back
    if (shove > 0) streaks(P, [god.x - 40, god.y - 40 * s], [god.x + 420 * s * shove, god.y - 150 * s], 180 * s, "#ffd88a", 17, 16);
  });
  F.cels((P) => champ(P, { ...hero, x: hero.x - 100 * shove * s, t: 0.55 * t, pose: "idle", lid: 0.52, lit: 1, half: -1, brow: 8, look: [5, 0], yaw: 0.16, pitch: -0.1, count: 1, glow: 1.3, wind: 4.5, reach: { to: [mx - 8, cy - lift], s: 1.5 * hs, len: 130, back: true, thick: 1.3 } }), { sx: 0, sy: 0 });
  F.cels((P) => {
    star(P, 0.04, mx, cy - lift, 120 * s);
    burst(P, a * 0.5, cx, cy, 40, 900, "#fff0c4", 71);
    burst(P, t - 11.69, mx, cy - lift, 30, 900, "#fff0c4", 72);
    slab(P, t);
  });
  F.sky("EMBERS", { t: warp(t) * 3, a: "#ffd36a", k: 0.5, blend: "add" });
  return { bloom: 0.34, sat: 1.14, vig: 0.38, fringe: 0.01, flash: 0.22 * Math.exp(-a * 40), flashC: [1, 0.93, 0.72], zoomBlur: 0.045 * Math.exp(-a * 14), zoomAt: [cx / 1280, 1 - cy / 720] };
}

// the tyrant lifts the last one: seen from the sand, he climbs into the hole in the storm and the sky's lightning runs into his fist
function riseShot(F, t) {
  const a = t - RISE, u = outCubic(a / 0.29), V = view(t), lift = smooth(RISE, RISE + 0.18, t);
  F.jolt = shake(t, [[RISE + 0.17, 14, 0.12]]);
  arena(F, t, V, { dim: 0.2, erupt: 1, light: 0.3, pillar: 0.35 });
  loose(F, t, V, 5);
  F.cels((P) => {
    const god = { x: mix(830, 785, u), y: mix(960, 1085, u), s: mix(0.76, 0.9, u) };
    const fistAt = [god.x - mix(330, 405, lift) * god.s, god.y - mix(700, 960, lift) * god.s];
    const f = acting(t, god.x, god.y, 1000 * god.s, [[RISE - 1, 0, 0.03, 0], [RISE + 0.04, 0.06, 0.06, 0.03], [RISE + 0.18, -0.05, -0.05, -0.02]], { snap: 4 });
    for (let i = 0; i < 4; i++) bolt(P, [fistAt[0] - 420 + 270 * i + 60 * hash(i + Math.floor(t * 12)), -80], fistAt, 40 + i + Math.floor(t * 12) * 7, 4 + 5 * lift, 8);
    P.with(f, () => titan(P, { ...god, t: twos(t), roar: 1, heave: 2.4, rim: "#ffd36a", reach: { to: aim(f, fistAt), s: god.s * mix(1.3, 1.75, lift), bend: -1, ...THEIRS, back: true } }));
    inflow(P, t, fistAt, 190, 34, lift);
    star(P, t - RISE - 0.17, ...fistAt, 240);
    slab(P, t);
  });
  F.sky("EMBERS", { t: warp(t) * 3, a: "#c9b6ff", k: 0.45, blend: "add" });
  return { bloom: 0.7, sat: 1.14, vig: 0.5, fringe: 0.009 };
}

// under him a hand opens, and closes, and the rope creaks tight
function handShot(F, t) {
  const a = t - HAND, rise = outCubic(a / 0.1), shut = t >= HAND + 0.13, u = outCubic(a / 0.3), V = view(t);
  const j = shut ? 2 * Math.sin(t * 90) * Math.exp(-(t - HAND - 0.13) * 7) : 0;
  F.jolt = shake(t, [[HAND, 14, 0.08], [HAND + 0.13, 26, 0.12]]);
  arena(F, t, V, { dim: 0.5, erupt: 1, light: 0.2, pillar: 0.5 });
  loose(F, t, V, 3.2);
  const hero = { x: mix(330, 392, u), y: mix(1175, 1215, u), s: mix(1.14, 1.26, u), lean: 0.02 }, sh = shoulder(hero);
  F.cels((P) => {
    champ(P, { ...hero, t: 0.55 * t, noArm: true, pose: "idle", lid: shut ? 0.56 : 0.42, lit: shut ? 1 : 0.5, half: -1, brow: 8, smirk: smooth(HAND + 0.17, HAND + 0.25, t), look: [5, 1], yaw: mix(0.42, 0.14, smooth(HAND, HAND + 0.26, t)), pitch: -0.09, wind: 2.5 + u, count: 1, glow: 1.3, rim: GOLD });
  }, { sx: 0, sy: 0 });
  F.cels((P) => {
    const fs = shut ? mix(1.4, 1.22, outCubic((a - 0.13) / 0.08)) : 1.14, x = mix(830, 950, rise) + j, y = mix(700, 440, rise), ang = shut ? 0.36 : 0.72;
    const wr = [x - Math.sin(ang) * 120 * fs, y + Math.cos(ang) * 120 * fs];
    throwArm(P, sh, [sh[0] + 120, Math.max(sh[1], wr[1]) + 120], wr, fs, 0.95);
    if (shut) fist(P, { x, y, s: fs, ang, ...HIS, glow: [1.6, 0.7, 0.12] });
    else palm(P, { x, y, s: fs * 0.95, ang, ...HIS });
    if (shut) {
      for (let i = 0; i < 16; i++) { const an = i * 0.3927 + 0.2, r = mix(520, 210, ramp(HAND + 0.13, HAND + 0.24, t)) + 40 * hash(i); P.line([[x + r * Math.cos(an), y + r * Math.sin(an)], [x + (r + 150) * Math.cos(an), y + (r + 150) * Math.sin(an)]], [0, 9, 0], "#ffe09a", { a1: 0.9, wob: 0 }); }
      inflow(P, t, [x, y - 30], 230, 30, 1);
    }
  });
  F.sky("EMBERS", { t, a: "#ffb648", k: 0.6, blend: "add" });
  return { bloom: 0.75, sat: 1.12, vig: 0.52, fringe: 0.008, zoomBlur: 0.035 * Math.exp(-a * 14) + (shut ? 0.03 * Math.exp(-(t - HAND - 0.13) * 14) : 0), zoomAt: [0.72, 0.47] };
}

// a held breath in the dark, one eye; then the fist comes down the lens
function lungeShot(F, t) {
  const a = t - LUNGE;
  if (a < 0.125) {
    const me = { s: 2.5, t: 0.5 * t, pose: "idle", lid: 0.4 + 0.16 * ramp(0, 0.125, a), lit: 1, half: -1, brow: 9, look: [3, 1], smirk: 1, yaw: 0.14, pitch: -0.06, count: 1, wind: 2, rim: GOLD };
    const [ex, ey] = eyeAt({ ...me, x: 0, y: 0 }, 0), x = 500 - ex - 60 * a, y = 300 - ey;
    F.jolt = [0, 0];
    F.cels((P) => {
      veil(P, 1, "#07030c");
      champ(backlit(P, 0.5), { ...me, x, y, faceP: backlit(P, 0.24) });
      glint(P, 500 - 60 * a, 300, 190, 0.9 * Math.exp(-a * 9));
      grit(P, t, { x: 640, y: 760, w: 640, h: 800, n: 14, speed: 30, size: 1.4, seed: 91 });
    });
    return { bloom: 0.9, vig: 0.75, grain: 0.04 };
  }
  const lunge = ramp(0.125, 0.22, a) ** 1.3, cam = { x: 640, y: 360, zoom: 1.02 + 0.08 * lunge, roll: -0.09 };
  F.jolt = shake(t, [[LUNGE + 0.125, 22, 0.14]]);
  arena(F, t, view(t), { dim: 0.3, erupt: 1, light: 0.3 + 0.5 * lunge, pillar: 0.7 });
  loose(F, t, view(t), 3);
  F.sky("SPEED", { t, a: "#fff4d8", aa: 0.35 + 0.45 * lunge, b: [840, 420, 0.5, 0], blend: "over" });
  F.cels((P) => {
    const x = mix(660, 965, lunge), y = mix(520, 478, lunge), s = mix(1.3, 2.45, lunge);
    const body = { x: mix(350, 318, lunge), y: mix(950, 985, lunge), s: 1.02 }, sh = shoulder({ ...body, lean: 0.05 }), wr = [x - Math.sin(1.02) * 120 * s, y + Math.cos(1.02) * 120 * s];
    streaks(P, [80, 40], [700, 460], 800, GOLD, 77, 16);
    champ(P, { ...body, t: 0.55 * t, pose: "counter", lid: 0.54, lit: 1, half: -1, brow: 9, look: [3, 1], yaw: 0.16, pitch: -0.06, wind: 4, lean: 0.05, noArm: true, count: 1 });
    throwArm(P, sh, [(sh[0] + wr[0]) / 2 - 60 * (1 - lunge), Math.max(sh[1], wr[1]) + 130], wr, s, 1.25);
    fist(P, { x, y, s, ang: 1.02, ...HIS, back: true, glow: [1.5, 0.7, 0.12] });
  }, cam);
  return { bloom: 0.6, sat: 1.12, vig: 0.4, zoomBlur: 0.028 * lunge, zoomAt: [0.76, 0.34] };
}

// the war mask goes through four drawings: touch, crack, split, gone
function impact(P, t, k) {
  const [bg, fg, hot] = [["#fff4e0", "#10060c", VERM], ["#10060c", "#fff4e0", VERM], ["#fff4e0", "#10060c", GOLD], [VERM, "#10060c", "#fff4e0"]][k];
  quad(P, [[-80, -80], [1360, -80], [1360, 800], [-80, 800]], { col: bg });
  const cx = 800, cy = 310;
  for (let i = 0; i < 44; i++) { const an = i * 0.1428 + 0.1 * hash(i + k), r = 330 + 160 * hash(i + 3); P.line([[cx + 1200 * Math.cos(an), cy + 1200 * Math.sin(an)], [cx + r * Math.cos(an), cy + r * Math.sin(an)]], [26 * hash(i + 7 + k) + 5, 0], fg, { wob: 0 }); }
  const part = [0, 34, 80, 180][k], tip = [0, 0.05, 0.16, 0.34][k];
  // two seams cross at the point of the blow; each shard is everything the other three are not
  const up = [[640, -90], [618, 60], [660, 130], [628, 200]], down = [[628, 200], [662, 262], [612, 340], [640, 640]];
  const west = [[80, 226], [430, 180], [530, 228], [628, 200]], east = [[628, 200], [724, 168], [820, 232], [1200, 196]];
  const sharp = (q) => q.map(([x, y]) => [x, y, 1]), rev = (q) => [...q].reverse();
  const shards = [
    [-1, -1, [...up, ...rev(west), [80, 640], [1200, 640], [1200, -90]], [up, west]],
    [1, -1, [...up, ...east, [1200, 640], [80, 640], [80, -90]], [up, east]],
    [-1, 1, [...rev(down), ...rev(west), [80, -90], [1200, -90], [1200, 640]], [down, west]],
    [1, 1, [...rev(down), ...east, [1200, -90], [80, -90], [80, 640]], [down, east]],
  ];
  for (const [side, row, hole, seams] of part ? shards : [[0, 0, null, []]]) {
    const gone = hole && sharp(hole), Q = side ? cutAway(P, gone) : P;
    const c = Math.cos(side * tip), n = Math.sin(side * tip);
    Q.with((x, y) => [cx + side * part + c * (x - cx) - n * (y - cy - 200), cy + 200 + n * (x - cx) + c * (y - cy - 200) + row * part * 0.55], () => local(Q, { x: cx, y: cy, s: 2.15, ang: 0.06, from: [640, 200] }, (p) => {
      godHead(p, t, "#fff0c4");
      // cracks run out from the point of the blow
      for (let i = 0; i < 3 + k * 4; i++) { const an = -2.4 + 0.5 * i + hash(i), L = 34 + 26 * k + 40 * hash(i + 9), q = Array.from({ length: 5 }, (_, j) => [606 + (L * j / 4) * Math.cos(an) + (j ? 16 * (hash(i + j * 7) - 0.5) : 0), 250 + (L * j / 4) * Math.sin(an) + (j ? 16 * (hash(i + j * 11) - 0.5) : 0), 1]); p.line(q, [9, 5, 0], "#12060c", { wob: 0 }); p.line(q, [4, 2, 0], [3, 2.4, 1.2], { wob: 0 }); }
      for (const q of seams) { p.line(sharp(q), [13, 13], "#12060c", { wob: 0 }); p.line(sharp(q), [4, 4], [3, 2.4, 1.2], { wob: 0 }); }
    }));
  }
  const K = [[668, 448], [745, 392], [832, 344], [930, 284]][k], s = [2.0, 2.2, 2.0, 2.3][k], u = [0.84, -0.54];
  const c = [K[0] - u[0] * 80 * s, K[1] - u[1] * 80 * s], wr = [K[0] - u[0] * 200 * s, K[1] - u[1] * 200 * s];
  throwArm(P, [-200, 830], [wr[0] - 260, wr[1] + 240], wr, s, 2.1, hot);
  fist(P, { x: c[0], y: c[1], s, ang: 1.0, ...SKIN, cord: true, rim: hot });
  if (k < 2) star(P, 0.04 + 0.05 * k, K[0] + 10, K[1] - 10, 210 - 60 * k);
  for (let i = 0; i < k * 9; i++) { const an = hash(i + 70) * 6.283, r = (120 + 380 * hash(i + 71)) * (0.6 + 0.25 * k), X = cx + r * Math.cos(an), Y = cy + r * Math.sin(an), z = 14 + 34 * hash(i + 72); P.fill([[X + z, Y, 1], [X - z * 0.4, Y + z * 0.7, 1], [X - z * 0.2, Y - z * 0.8, 1]], { col: i % 3 ? "#c98d2e" : hot, ink: INK, inkW: 2.4, wob: 0 }); }
}
const SPLIT = [[640, -240], [640, 92], [628, 130], [652, 158], [632, 196], [648, 230], [636, 262], [652, 330], [628, 420], [646, 900]].map((p) => [...p, 1]);
const godHead = (P, t, rim) => { mane(P, t, rim); mask(P, t, { rim, roar: 1 }); beard(P, t, rim); mask(P, t, { rim, roar: 1 }); };
const cutAway = (pen, region) => ({ fill: (q, o = {}) => pen.fill(q, { ...o, cut: region }), line: (q, w, c, o = {}) => pen.line(q, w, c, { ...o, cut: region }), with: (f, d) => pen.with(f, d) });
function snapShot(F, t) {
  F.jolt = [0, 0];
  F.cels((P) => impact(P, t, Math.min(3, Math.floor((t - SNAP) * 12 + 1e-4))));
  return { grain: 0.05, bloom: 0, vig: 0.2 };
}

// half the war mask, thrown off him, comes end over end at the lens and past it
function halfMask(P, t) {
  const u = ramp(THRU, THRU + 0.23, t);
  if (u >= 0.82) return;
  const s = mix(1.1, 5.4, u ** 1.3), x = mix(940, -520, u ** 1.5), y = mix(230, -60, u ** 0.7);
  for (let i = 0; u < 0.5 && i < 9; i++) { const o = (i - 4) * 34 * s; P.line([[x + 80 * s, y + o * 0.6], [x + (150 + 90 * hash(i)) * s, y + o * 0.4 - 20 * s]], [4 * s * hash(i + 3) + 2, 0], i % 2 ? "#ffd36a" : "#fff0c4", { a1: 0.7, wob: 0 }); }
  local(P, { x, y, s, ang: -0.3 - 2.3 * u, from: [590, 190] }, (p) => {
    const half = [...SPLIT, [1700, 900, 1], [1700, -240, 1]];
    mask(cutAway(p, half), twos(t), { rim: "#fff6d0", roar: 1 });
    p.line(SPLIT.slice(1, 7), [11, 11], "#10060c", { wob: 0 });
    p.line(SPLIT.slice(1, 7), [4, 4], [3, 2.5, 1.1], { wob: 0 });
  });
}

// time runs again: the arm goes through to full reach, he is carried off his feet toward the stands, the arena whips round
function thruShot(F, t) {
  const a = t - THRU, g = outCubic(a / 0.17), V = view(t), cam = { x: 770 + 20 * g, y: 320, zoom: 1.3 - 0.08 * g, roll: -0.08 };
  F.jolt = shake(t, [[THRU, 36, 0.14]]);
  arena(F, t, V, { dim: 0.2, erupt: 1, light: 0.25, pillar: 0.6 });
  loose(F, t, V);
  F.sky("SPEED", { t, a: "#fff4d8", aa: 0.55, b: [950, 290, 0.5, 0], blend: "over" });
  F.cels((P) => {
    const god = { x: 1000 + 110 * g, y: 800 - 150 * g, s: 0.62 - 0.14 * g }, mid = god.y - 380 * god.s / 0.62, bent = recoil(god.x, mid, 0.34 + 0.5 * g);
    const hero = { x: 420 + 40 * g, y: 935, s: 0.9 }, f = acting(t, hero.x, hero.y, 880, [[THRU - 0.12, -0.02, 0, 0], [THRU + 0.02, 0.02, 0.01, 0.01]], { snap: 4 });
    const sh = on(f, shoulder({ ...hero, lean: 0.08 })), k = [860 + 50 * g, 330 - 30 * g];
    streaks(P, [sh[0], sh[1]], [god.x, mid], 300 * god.s, "#fff0c4", 41, 14);
    P.with(bent, () => { titan(P, { ...god, t: twos(t), roar: 1, pose: "flung", rim: "#fff0c4" }); cracks(P, god.x, god.y, god.s); });
    streaks(P, [120, 640], k, 420, GOLD, 77, 16);
    P.with(f, () => champ(P, { ...hero, t: 0.55 * t, pose: "strike", noArm: true, lid: 0.52, lit: 1, half: -1, brow: 8, look: [5, 0], yaw: 0.22, pitch: -0.08, wind: 4.5, lean: 0.08, count: 1 }));
    drive(P, [sh[0] + 14, sh[1] + 16], k, 0.98);
    burst(P, a, k[0], k[1], 46, 900, "#fff0c4", 21);
  }, cam);
  F.cels((P) => halfMask(P, t));
  return { bloom: 0.34, sat: 1.14, vig: 0.4, fringe: 0.008, flash: 0.14 * Math.exp(-a * 40), flashC: [1, 0.93, 0.72], zoomBlur: 0.02 * Math.exp(-a * 12), zoomAt: [0.7, 0.55] };
}

// he does not wait for him to land: he throws himself across the sand after him, the last fist cocked over his shoulder
function chaseShot(F, t) {
  const u = ramp(CHASE, 13.45, t), go = u, throw_ = smooth(13.36, 13.45, t), V = view(t);
  F.jolt = shake(t, [[CHASE, 20, 0.1]]);
  arena(F, t, V, { dim: 0.3, erupt: 1, light: 0.2, pillar: 0.5 });
  loose(F, t, V, 4);
  F.sky("SPEED", { t, a: "#fff4d8", aa: 0.85, b: [960, 330, 0.42, 0], blend: "over" });
  F.cels((P) => {
    const god = { x: mix(1100, 1052, go), y: mix(550, 735, go), s: mix(0.27, 0.56, go) }, mid = god.y - 390 * god.s / 0.62;
    P.with(recoil(god.x, mid, 1.1 - 0.7 * go), () => { titan(P, { ...god, t: twos(t), roar: 1, pose: "flung", rim: "#fff0c4" }); cracks(P, god.x, god.y, god.s); });
    const hero = { x: mix(330, 420, go), y: mix(1150, 905, go), s: mix(1.3, 0.82, go) }, fistAt = [hero.x + mix(-215, 500, throw_) * hero.s, hero.y - (mix(850, 500, throw_) + 520 * Math.sin(Math.PI * throw_)) * hero.s];
    // the whole body pitched into the run
    const pitch = mix(0.2, 0.34, u), c = Math.cos(pitch), n = Math.sin(pitch), lean_ = (x, y) => [hero.x + c * (x - hero.x) - n * (y - hero.y + 300), hero.y - 300 + n * (x - hero.x) + c * (y - hero.y + 300)];
    streaks(P, [hero.x - 800, hero.y - 760 * hero.s], [hero.x - 60, hero.y - 420 * hero.s], 620, GOLD, 51 + Math.floor(t * 24), 22);
    for (let i = 0; i < 11; i++) P.fill(oval(hero.x - 90 - 85 * i - 160 * u, 706 - 18 * hash(i) - 5 * i, 56 + 44 * hash(i + 2) - 3 * i, 34 + 22 * hash(i + 4) - 2 * i, 14), { col: i % 2 ? "#f0c890" : "#d89a66", a1: 0.85 - 0.06 * i, soft: 4, jag: 18, wob: 10 });
    P.with(lean_, () => champ(P, { ...hero, t: 0.55 * t, pose: "power", lid: 0.52, lit: 1, half: -1, brow: 9, look: [6, 0], yaw: 0.3, pitch: -0.04, count: 1, glow: 1.4, wind: 5.5, lean: 0.1, reachOff: { to: aim(lean_, fistAt), s: (1.45 + 0.35 * throw_) * hero.s, len: 150, back: true, over: throw_ > 0.6 } }));
    if (throw_ < 0.3) inflow(P, t, [fistAt[0], fistAt[1]], 150 * hero.s, 22, 0.8);
    halfMask(P, t);
  });
  F.sky("EMBERS", { t, a: "#ffb648", k: 0.7, blend: "add" });
  return { bloom: 0.4, sat: 1.12, vig: 0.5, fringe: 0.009, zoomBlur: 0.008 + 0.022 * go, zoomAt: [0.75, 0.55] };
}

const clashShot = (F, t) => (t < HIT ? exchange : t < SKY_AT ? hitCard : t < RISE ? vista : t < HAND ? riseShot : t < LUNGE ? handShot : t < SNAP ? lungeShot : t < THRU ? snapShot : t < CHASE ? thruShot : chaseShot)(F, t);

// the heart of it: a crown of hard light on the two fists
function crown(P, t, [x, y], k) {
  const tw = warp(t), open = outCubic((t - HIT) / 0.12), R = k * 0.74 * open + k * 0.03 * Math.sin(t * 9);
  const spikes = (r, n, turn, seed) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 6.283 + turn, q = i % 2 ? r * 0.2 : r * (0.45 + 1.1 * hash(i + seed) ** 2); return [x + q * Math.cos(a), y + q * Math.sin(a), 1]; });
  P.fill(oval(x, y, R * 1.5, R * 1.5), { col: [1.9, 0.8, 0.15], add: 1, soft: R * 0.9, a1: 0.4, wob: 0 });
  P.fill(spikes(R * 1.25, 11, tw * 1.6, 3), { col: [1.8, 0.62, 0.12], wob: 0 });
  P.fill(spikes(R * 0.85, 9, -tw * 2.2 + 0.4, 21), { col: [2.5, 1.9, 0.6], wob: 0 });
  P.fill(spikes(R * 0.46, 7, tw * 3, 47), { col: [3.2, 3, 2.6], wob: 0 });
  // arcs between the two ropes, caught
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.3 + tw * 0.8, r = R * (1.5 + 1.1 * hash(i + 60));
    bolt(P, [x + R * 0.3 * Math.cos(a), y + R * 0.3 * Math.sin(a)], [x + r * Math.cos(a), y + r * Math.sin(a) * 0.8], 90 + i * 9 + Math.floor(tw * 20), Math.max(1.5, k * 0.03), 6);
  }
}

// ---- the severed arena, 13.93 to 16.8, one take in real space (cast/skerry-stage.js): the camera skims the sand after him into
// the wall, one hard drawing, stillness while the counter's line runs on up through everything, then all above it slides
const GODAT = [7.1, 0, -12.9];
const SKIM = (t) => { const u = ramp(13.93, 14.08, t) ** 1.15; return { eye: [mix(2.6, 4.9, u), mix(0.5, 0.9, u), mix(-3.4, -8.6, u)], to: [mix(5.0, 6.7, u), mix(2.3, 2.0, u), -13.2], fov: 72, roll: mix(0.04, 0.18, u) }; };
// the stillness: close on him in the hole, then the camera is pulled away as the line runs on, to the one view it is straight in
const CLOSE = [{ eye: [4.0, 1.0, -5.8], to: [6.35, 2.35, -13.2], fov: 54, roll: -0.11 }, { eye: [3.2, 1.2, -4.6], to: [5.5, 2.5, -13.2], fov: 54, roll: -0.075 }, { eye: STAGE.E0, to: STAGE.T0, fov: STAGE.FOV0, roll: 0 }];
const blend = (a, b, u) => ({ eye: a.eye.map((v, i) => mix(v, b.eye[i], u)), to: a.to.map((v, i) => mix(v, b.to[i], u)), fov: mix(a.fov, b.fov, u), roll: mix(a.roll, b.roll, u) });
const stillView = (t) => blend(blend(CLOSE[0], CLOSE[1], outCubic(ramp(14.13, 14.4, t))), CLOSE[2], smooth(14.33, 14.53, t));
const path = (t, keys) => { let i = keys.length - 2; while (i > 0 && keys[i][0] > t) i--; const [a, p] = keys[i], [b, q] = keys[i + 1]; return mix(p, q, ramp(a, b, t)); };
const RUN = [[14.2, 120], [14.29, 640], [14.38, 920], [14.46, 1150], [14.54, 1460]];
// dust as drawn: a low ragged billow with a lit crown, dragged along the sand, chips of stone thrown out of it
function cloud(P, x, y, r, seed, [col, shade] = ["#d9955f", "#8c3f40"]) {
  if (r < 6) return;
  const crown = (w, h, dy, lift) => {
    const q = [], N = 7;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < 5; j++) {
        const u = (i + j / 5) / N, an = Math.PI * (1 + u), swell = 1 + (0.22 + 0.3 * hash(seed + i)) * Math.sin((Math.PI * j) / 5), tall = 0.55 + 0.75 * Math.sin(Math.PI * u) * (0.6 + 0.8 * hash(seed + i + 4));
        q.push([x + r * w * Math.cos(an) * swell, y + r * dy + r * h * tall * Math.sin(an) * swell - r * lift * Math.sin(Math.PI * u)]);
      }
    }
    return q;
  };
  const top = crown(1.6, 0.95, 0.28, 0);
  for (let i = 0; i <= 10; i++) { const u = i / 10, tip = i === 0 || i === 10 ? 0.75 : 0; top.push([x + r * (1.6 + tip) * (1 - 2 * u), y + r * (0.34 + (i % 2 ? 0.02 : 0.22 * hash(seed + i + 30)))]); }
  P.fill(top, { col: shade, ink: "#2a0a1e", inkW: 2.6, wob: 2.5 });
  P.fill(crown(1.3, 0.76, 0.02, 0.02), { col, wob: 3 });
  for (let i = 0; i < 6; i++) {
    const h = hash(seed + i + 50), cx = x + r * 2.1 * (hash(seed + i + 60) - 0.5) * 1.6, cy = y - r * (0.7 + 1.2 * h), k = r * (0.07 + 0.11 * hash(seed + i + 70)), an = 6.283 * hash(seed + i + 80);
    P.fill([0, 1, 2].map((j) => [cx + k * (j ? 1 : 1.7) * Math.cos(an + j * 2.094), cy + k * Math.sin(an + j * 2.094)]), { col: "#33101f", wob: 0 });
  }
}
// him, his middle on a point of the world, `m` metres of him to the whole rig
function quarry(F, V, t, at3, { tilt = 0, m = 3.6, pose = "thrown", roar = 1 } = {}) {
  F.cels((P) => {
    const c = Math.cos(tilt), n = Math.sin(tilt);
    P.with((x, y) => [640 + c * (x - 640) - n * (y - 550), 550 + n * (x - 640) + c * (y - 550)], () => {
      titan(P, { x: 640, y: 700, s: 0.3, t: twos(t), roar, pose, rim: "#fff0c4" });
      cracks(P, 640, 700, 0.3);
    });
  }, stand(F, V, at3, { ax: 640, foot: 550, px: 300, m }));
}
// contact, one hard drawing: him alone, huge, the stone breaking round him; on black, then on paper
function contact(F, t, k) {
  const paper = "#fff4e0", black = "#10060c", [bg, fg] = k ? [paper, black] : [black, paper];
  F.cels((P) => {
    field(P, bg, fg, [640, 380]);
    for (let i = 0; i < 9; i++) {
      const an = (i / 9) * 6.283 + 0.35, q = Array.from({ length: 6 }, (_, j) => { const r = 180 + j * (105 + 30 * hash(i)), o = j ? 90 * (hash(i * 7 + j) - 0.5) : 0; return [640 + r * Math.cos(an) - o * Math.sin(an), 380 + 0.8 * r * Math.sin(an) + o * Math.cos(an), 1]; });
      P.line(q, [60, 30, 0], bg, { wob: 0 });
      P.line(q, [34, 14, 0], fg, { wob: 0 });
    }
    const c = Math.cos(-0.42), n = Math.sin(-0.42);
    P.with((x, y) => [640 + c * (x - 640) - n * (y - 380), 380 + n * (x - 640) + c * (y - 380)], () => {
      titan(outline(P, bg, 26), { x: 640, y: 735, s: 0.63, t: twos(t), roar: 1, pose: "flung" });
      titan(twoTone(P, fg, bg), { x: 640, y: 735, s: 0.63, t: twos(t), roar: 1, pose: "flung" });
    });
  }, { x: 640, y: 360, zoom: 1 + 0.07 * k });
}
// a figure struck off as one flat shape with a fat edge: laid under the drawing, it lifts it off whatever is behind
const outline = (P, col, w) => ({
  fill: (q, o = {}) => { if (!(o.add || o.clip || (o.a1 ?? 1) < 0.9 || o.soft > 4)) P.fill(q, { col, ink: col, inkW: w, wob: 0, step: o.step }); },
  line: () => {},
  with: (f, d) => P.with(f, d),
});
// the sun behind him: every colour of the drawing pulled toward the dusk, the lights left burning, the gold rim widened
const backlit = (P, k) => {
  const dk = (c) => (c === undefined || (Array.isArray(c) && Math.max(...c) > 1.05) ? c : mixc(c, "#1e0830", k));
  return {
    fill: (q, o = {}) => P.fill(q, { ...o, col: dk(o.col), col2: dk(o.col2), shade: dk(o.shade), ...(o.rim && { rimW: (o.rimW ?? 4) * 2.3 }) }),
    line: (q, w, c, o = {}) => P.line(q, w, dk(c), o),
    with: (f, d) => P.with(f, d),
  };
};
// the camera, thrown back from the cut, passes him: he is already standing there, his back to it, and does not look. It comes round:
// the head turns late, one eye opens in the half of the face that is in shadow, the fist opens
function fighter(F, t) {
  if (t < 14.58) return;
  const come = smooth(14.98, 15.72, t), turns = smooth(15.55, 16.12, t), push = ramp(15.6, 16.81, t), eyes = smooth(16.0, 16.18, t), open = smooth(16.22, 16.72, t);
  const H = 262, past = 1 - outCubic((t - 14.58) / 0.36), s = mix(0.8, 0.98, come) + 0.02 * push + 1.1 * past, X = mix(318, 764, come) - 560 * past, Y = H + 741 * s;
  const cam = { x: X, y: H, sx: X - 640, sy: H - 360, zoom: 1 + 0.13 * push, roll: -0.035 };
  const me = { x: X, y: Y, s, t: 0.45 * t, pose: "idle", noArm: true, lid: 0.55 * eyes, lit: [eyes, -1], half: -1, split: 1, hard: 1.15, brow: 8, smirk: 0.55 + 0.45 * smooth(16.36, 16.52, t), look: [-2, 0], yaw: mix(-0.5, 0.03, turns), pitch: mix(0.13, -0.11, turns), roll: mix(-0.07, -0.03, turns), count: 1, glow: 1.25, wind: 4.6, rim: "#ffd45a" };
  // seen from the sand: the higher, the narrower
  const low = (x, y) => [X + (x - X) * (0.9 + 0.00018 * (y - H)), y, 1];
  F.cels((P) => {
    // the light stands round him, so that what is dark is him
    P.fill(oval(X, H + 40, 250 * s, 300 * s), { col: [1.5, 0.66, 0.14], add: 1, soft: 190, a1: 0.4, wob: 0 });
    grit(P, t, { x: X, y: 800, w: 640, h: 720, n: 30, speed: 44, k: smooth(14.9, 16.0, t), seed: 5 });
  }, cam);
  F.cels((P) => P.with(low, () => {
    champ(backlit(P, mix(0.7, 0.54, turns)), { ...me, faceP: backlit(P, mix(0.3, 0.05, turns)) });
    // the arm with the one gesture in it: held close and shut, then opened
    const lift = smooth(16.12, 16.5, t), sh = shoulder({ x: X, y: Y, s }), g = s / 0.82;
    const el = [sh[0] + g * mix(52, 86, lift), sh[1] + g * mix(166, 92, lift)], wr = [sh[0] + g * mix(70, 142, lift), sh[1] + g * mix(296, -36, lift)];
    const palm_ = slowHand(backlit(P, 0.3), sh, el, wr, 0.7 * g, open, { rim: "#ffd45a", ang: mix(2.9, 1.34, lift), flat: mix(1, 0.62, lift) });
    // what is left of the war mask runs out of it as dust, and the wind takes it
    for (let i = 0; i < 70; i++) {
      const age = t - 16.3 - 0.45 * hash(i + 3);
      if (age < 0) continue;
      const x = palm_[0] + (hash(i) - 0.5) * 60 + age * (70 + 240 * hash(i + 1)), y = palm_[1] - age * (50 + 190 * hash(i + 2)) + 14 * Math.sin(age * 9 + i), r = (2 + 5 * hash(i + 4)) * (1 - ramp(0.35, 0.8, age));
      if (r > 0.6) P.fill([[x - r, y, 1], [x, y - r * 1.5, 1], [x + r, y, 1], [x, y + r, 1]], { col: i % 4 ? "#ffd36a" : [2.4, 1.7, 0.6], ink: INK, inkW: 1, wob: 0 });
    }
    if (open < 0.9 && lift > 0.5) P.fill([[palm_[0] - 16, palm_[1] + 8, 1], [palm_[0] + 4, palm_[1] - 20 * open - 8, 1], [palm_[0] + 18, palm_[1] + 6, 1]], { col: "#c98d2e", ink: INK, inkW: 2.4, rim: "#fff0b8" });
  }), cam);
  F.cels((P) => {
    const [ex, ey] = eyeAt(me, 0), [px, py] = low(ex, ey);
    if (t > 16.06) glint(P, px, py, 40 + 150 * Math.exp(-Math.abs(t - 16.14) * 14), ramp(16.06, 16.14, t) * (1 - 0.55 * ramp(16.18, 16.4, t)));
    grit(P, t, { x: X, y: 860, w: 660, h: 520, n: 10, speed: 52, size: 2.2, k: smooth(15.4, 16.2, t), seed: 77 });
  }, cam);
}
// blocks of the wall burst out of the break, tumbling at the lens and past it, clear of him
function blocks(P, t) {
  const a = t - WALL + 0.06;
  if (a < 0 || a > 0.8) return;
  [-1.9, -0.12, -2.15, 0.42, -0.85, 0.85, -1.4, 0.12].forEach((an, i) => {
    const u = a / (0.4 + 0.3 * hash(i + 3));
    if (u > 1.6) return;
    const e = 0.35 * u + 0.65 * u * u, far = e * (0.55 + 0.9 * hash(i + 11)), x = 800 + Math.cos(an) * (90 + 780 * far), y = 210 + Math.sin(an) * (60 + 520 * far) + 160 * a * a, r = 30 + (130 + 110 * hash(i)) * e, spin = 6.283 * hash(i + 5) + a * (5 - 10 * hash(i + 7));
    const q = [0, 1.25, 2.5, 3.6, 4.9].map((v, j) => { const d = r * (0.7 + 0.5 * hash(i * 9 + j)); return [x + d * Math.cos(v + spin), y + d * Math.sin(v + spin), 1]; });
    for (const w of [-0.14, 0.16]) P.line([[x - Math.cos(an + w) * r * 2.1, y - Math.sin(an + w) * r * 2.1], [x - Math.cos(an + w * 2) * r, y - Math.sin(an + w * 2) * r]], [0, 3 + r * 0.05], "#ffd9a8", { wob: 0 });
    P.fill(q.map(([px, py]) => [px + r * 0.3, py + r * 0.34, 1]), { col: "#4a2c3c", ink: INK, inkW: 3 + r * 0.04, wob: 0 });
    P.fill(q, { col: "#b9806a", shade: "#6a3a44", shadeW: r * 0.6, ink: INK, inkW: 3 + r * 0.05, rim: GOLD, rimW: r * 0.16, wob: 0 });
    P.line([q[0], [x + r * 0.1, y - r * 0.08, 1], q[2]], [2 + r * 0.04, 0], INK, { wob: 0 });
  });
}
function ruin(F, t) {
  const b = t - 14.05;
  if (b < 0) {
    // after him, a hand's breadth off the sand
    const V = SKIM(t), u = ramp(13.93, 14.08, t), G = [mix(5.0, 6.8, u), mix(2.0, 1.8, u), mix(-7.4, -12.8, u)], g = at(V, G);
    F.jolt = shake(t, [[13.93, 12, 0.1]]);
    STAGE.paint(F, V, t, { dim: 0.6 });
    F.sky("SPEED", { t, a: "#fff4d8", aa: 0.75, b: [g.x, g.y, 0.5, 0], blend: "over" });
    quarry(F, V, t, G, { tilt: -0.5 - 1.1 * u, m: 5.6 });
    F.cels((P) => {
      for (let i = 0; i < 22; i++) { const h = hash(i + 7 * Math.floor(t * 24)), side = i % 2 ? 1 : -1, x = 640 + side * (130 + 620 * hash(i + 3)), y = 560 + 220 * h; P.line([[g.x + (x - g.x) * 0.55, g.y + (y - g.y) * 0.55], [g.x + (x - g.x) * 1.5, g.y + (y - g.y) * 1.5]], [0, 10 + 40 * hash(i + 9), 0], i % 3 ? "#f0c890" : "#8a3a2a", { a1: 0.75, wob: 0 }); }
    });
    return { bloom: 0.45, sat: 1.1, vig: 0.5, zoomBlur: 0.04 + 0.05 * u, zoomAt: [g.x / 1280, 1 - g.y / 720] };
  }
  if (b < 1 / 12) {
    F.jolt = [0, 0];
    contact(F, t, b < 1 / 24 ? 0 : 1);
    return { bloom: 0, grain: 0.04, vig: 0, fringe: 0 };
  }
  // the world holds its breath (its flags barely move) until the slide
  const still = t < 14.58, V = still ? stillView(t) : STAGE.view(t), tw = still ? 14.13 + (t - 14.13) * 0.12 : t;
  const burst_ = smooth(14.62, 14.95, t), reveal = path(t, RUN), a = t - 14.58;
  F.jolt = shake(t, [[14.13, 26, 0.09], [14.58, 34, 0.16], [WALL, 26, 0.3], [16.15, 18, 0.22]]);
  if (a > 0) { const q = shake(t, [[14.58, 4, 2.5]]); F.jolt = [F.jolt[0] + q[0], F.jolt[1] + q[1]]; }
  STAGE.paint(F, V, tw, { reveal, line: 1 - ramp(14.6, 14.82, t), burst: burst_, crater: 1, heat: a > 0 ? 1 - 0.5 * ramp(14.9, 16.8, t) : 0, blade: outCubic(ramp(14.66, 15.2, t)), dim: 0.3 + 0.9 * ramp(14.22, 14.44, t) - 0.95 * burst_ });
  const dust = (list, k = 1) => F.cels((P) => {
    for (const i of list) { const side = i % 2 ? 1 : -1, s = at(V, [GODAT[0] + side * (0.6 + 2.0 * hash(i + 30)) * (0.5 + outCubic(b / 0.9)), 0.15 + 0.7 * hash(i + 41) ** 2, -12.6 + hash(i + 2)]); cloud(P, s.x, s.y, k * s.k * (0.22 + 0.36 * hash(i + 50)) * (0.7 + 0.8 * outCubic(b / 0.8)), i * 13 + 3); }
  });
  // the wall gives where he hits it: cracks run out over the stone from the hole, on the bowl's own curve
  if (t < 14.7) F.cels((P) => {
    const a0 = Math.atan2(GODAT[0], GODAT[2]), run = outCubic(b / 0.12);
    for (let i = 0; i < 11; i++) {
      const an = (i / 11) * 6.283 + 0.4 * hash(i + 2), L = (2.2 + 2.6 * hash(i + 5)) * run;
      const q = Array.from({ length: 6 }, (_, j) => { const r = 0.9 + (L * j) / 5, o = j ? 0.55 * (hash(i * 9 + j) - 0.5) : 0, u = a0 + (r * Math.cos(an) - o * Math.sin(an)) / 14.9; const s = at(V, [14.9 * Math.sin(u), Math.max(0.05, 1.8 + r * 0.8 * Math.sin(an) + o * Math.cos(an)), 14.9 * Math.cos(u)]); return [s.x, s.y, 1]; });
      const w = at(V, GODAT).k * 0.15;
      P.line(q, [w * 1.25, w * 0.7, 0], "#ffd9a8", { wob: 0.6 });
      P.line(q, [w, w * 0.5, 0], "#200a1c", { wob: 0.6 });
    }
  });
  // him, folded in the hole at the foot of the wall under the line; the dust takes him as the bowl goes
  if (t < 14.7) {
    const slump = 0.03 * Math.exp(-Math.max(0, b) * 5) * Math.sin(b * 40), body = [GODAT[0], 1.8 - 0.45 * inCubic(ramp(14.3, 14.6, t)) - 2.6 * ramp(14.58, 14.7, t), GODAT[2]];
    dust([0, 1, 2, 3]);
    quarry(F, V, t, body, { tilt: -0.55 - 0.45 * smooth(14.3, 14.75, t) + slump, m: 5.6, roar: t < 14.3 ? 1 : 0.15 });
  }
  // the whole weight comes down where he lay, and the dust rolls out both ways along the break
  if (a > 0 && a < 0.6) F.cels((P) => {
    for (let i = 0; i < 6; i++) {
      const way = i % 2 ? 1 : -1, run = outCubic(a / 0.4), s = at(V, [GODAT[0] - 0.6 + way * (0.4 + 1.5 * (i >> 1)) * (0.4 + run), 0.55 + 0.5 * hash(i + 3) + a * 0.9, -12.3]);
      cloud(P, s.x, s.y, s.k * (1.1 - 0.22 * (i >> 1)) * (0.45 + 0.75 * run) * (1 - ramp(0.26, 0.55 + 0.05 * (i % 3), a)), i * 31 + 2, ["#b85a42", "#56203e"]);
    }
  });
  // and again, smaller, as it drops its last step
  const last = t - 16.16;
  if (last > 0 && last < 0.55) F.cels((P) => {
    for (let i = 0; i < 6; i++) {
      const p = STAGE.carried(STAGE.onCut(560 + 95 * i), t), s = at(V, [p[0], Math.max(0.3, p[1] - 0.5 + last * (0.5 + hash(i + 4))), p[2] + 0.6]);
      cloud(P, s.x, s.y, s.k * (0.5 + 0.5 * hash(i + 71)) * (0.4 + outCubic(last / 0.3)) * (1 - ramp(0.25, 0.55, last)), i * 17 + 4, ["#b85a42", "#56203e"]);
    }
  });
  F.cels((P) => {
    for (let i = 0; i < 14 && t < 14.62; i++) { const th = hash(i + 80) * 6.283, s = at(V, [GODAT[0] - 0.3 + (1.7 + 1.8 * hash(i + 81)) * Math.cos(th), 1.8 + (1.3 + 1.4 * hash(i + 82)) * Math.sin(th) + 0.15 * b, -12.3]), r = s.k * (0.08 + 0.2 * hash(i + 83) ** 2), sp = th + b * 1.4; P.fill([0, 1.4, 2.6, 4, 5.2].map((q, j) => [s.x + r * (0.6 + 0.7 * hash(i * 5 + j)) * Math.cos(q + sp), s.y + r * (0.6 + 0.7 * hash(i * 7 + j)) * Math.sin(q + sp), 1]), { col: "#c9a08a", shade: "#4a2c3c", shadeW: r * 0.7, ink: INK, inkW: 2.6, rim: GOLD, rimW: r * 0.3 }); }
    STAGE.rubble(P, V, t);
    STAGE.rubble(P, V, t - 1.55);
    // the point of the line, running
    const head_ = at(V, STAGE.onCut(clamp(reveal, -60, 1300)));
    if (still && t > 14.2 && reveal < 1300 && head_.z > 1) {
      const { x, y } = head_;
      P.fill(oval(x, y, 100, 100), { col: [2.2, 1.8, 1.0], add: 1, soft: 90, a1: 0.55, wob: 0 });
      for (const [an, L, w] of [[-0.45, 210, 11], [1.12, 90, 8]]) P.line([[x - L * Math.cos(an), y - L * Math.sin(an)], [x, y], [x + L * Math.cos(an), y + L * Math.sin(an)]], [0, w, 0], [3, 2.9, 2.6], { wob: 0 });
    }
  });
  // and at the very end the light eats the arena from the sun outward, and carries him home
  const home = ramp(16.57, 16.81, t) ** 1.6;
  if (home > 0) F.cels((P) => {
    const d = STAGE.sunDir(t, V), s = at(V, V.eye.map((v, i) => v + d[i] * 50));
    for (const [r, col, a1] of [[1500, [1.0, 0.42, 0.1], 0.85], [1000, [1.0, 0.7, 0.18], 0.92], [580, [1.08, 0.94, 0.55], 1]]) P.fill(oval(s.x, s.y, r * home, r * home, 40), { col, a1, soft: 12 + r * 0.16 * home, wob: 0 });
  });
  fighter(F, t);
  F.cels((P) => blocks(P, t));
  const flash = 0.18 * Math.exp(-Math.abs(t - 14.6) * 30) + (t > 14.95 ? 0.14 * Math.exp(-(t - 14.95) * 7) : 0) + 0.08 * home;
  return { bloom: (0.4 + 0.15 * burst_) * (1 - 0.8 * home), knee: 0.95, sat: 1.12, vig: 0.5 * (1 - home), fringe: 0.007, grain: 0.035, flash, flashC: [1, 0.9, 0.62], zoomBlur: (t > 14.58 ? 0.035 * Math.exp(-a * 9) : 0), zoomAt: [0.55, 0.6] };
}

// he has stopped. Seen from the sand at his heels he stands over the storm, which gives him half a step; he does not move
const STOP = 3.9;
function atHeels(F, t) {
  const u = ramp(STOP, 4.6, t), d = twos(t), cam = { x: 640, y: 352 - 10 * u, zoom: 1.02 + 0.08 * u, roll: 0.035 };
  const step = smooth(4.14, 4.34, t), gx = 930 + 58 * step, gy = 534 - 14 * step;
  bowl(F, t, { x: 640, y: 320, zoom: 1.1 }, { hz: 486, roll: 0.035, storm: mix(0.45, 0.8, u) });
  F.cels((P) => {
    banners(P, t, 486, [200, 1130]);
    veil(P, 0.2 * smooth(STOP, 4.3, t));
    // the sand gives under him, and the cracks run out toward the other
    for (let i = 0; i < 7; i++) {
      const an = -0.75 + 0.2 * i + 0.1 * hash(i), L = (330 + 360 * hash(i + 3)) * outCubic((t - STOP) / 0.45);
      P.line(Array.from({ length: 5 }, (_, j) => [380 + (L * j / 4) * Math.cos(an), 714 + (L * j / 4) * Math.sin(an) * 0.55 + (j % 4 ? 16 * (hash(i * 7 + j) - 0.5) : 0), 1]), [13, 7, 0], "#3a0e18", { wob: 0.6 });
    }
    P.fill(oval(gx, gy, 80, 14), { col: "#1c0a22", a1: 0.65, soft: 8 });
    P.with(acting(t, gx, gy, 260, [[STOP, -0.03, 0, 0], [4.14, 0.11, 0.07, 0.04]]), () => titan(P, { x: gx, y: gy, s: 0.23, t: d * 1.5, heave: 1.6, rim: "#ffd36a" }));
    if (step > 0 && step < 1) P.fill(oval(gx - 24, gy, 40 + 60 * step, 8 + 8 * step), { col: "#f0c890", a1: 0.55 * (1 - step), soft: 9, wob: 7 });
    grit(P, t, { x: 700, y: 730, w: 300, h: 330, n: 16, speed: 30, size: 0.7, k: smooth(STOP, 4.3, t), seed: 43 });
  }, cam);
  F.cels((P) => {
    grit(P, t, { x: 420, y: 760, w: 470, h: 700, n: 24, speed: 52, size: 1.3, k: smooth(STOP, 4.25, t), seed: 41 });
    // seen from below: the higher, the narrower
    P.with((x, y) => [430 + (x - 430) * (0.8 + 0.0004 * y), y, 1], () => back(backlit(P, 0.3), { x: 430, y: 1180 - 14 * u, s: 1.22, t: 0.3 * d, wind: 3.6, rim: "#ffd45a" }));
  }, { ...cam, sx: 0, sy: 0 });
  F.sky("EMBERS", { t, a: "#ffb648", k: 0.4, blend: "add" });
  return { bloom: 0.8, vig: 0.62 };
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the island as it is; then ropes wind round the pup, it stands up into the fighter, and the air turns to gold
  [0, (F, t) => {
    const k = smooth(0.95, 1.9, t), cam = { x: mix(640, PUP[0], k), y: mix(360, 372, k), zoom: 1 + 0.62 * k };
    F.sky("PLATE", { t, tex: F.plate(t), a: "#ff8a1c", aa: 0.95 * smooth(1.35, 1.9, t), b: [PUP[0], 420, 0, 0], ...cam });
    if (t < 0.9) return clean;
    const d = twos(t), morph = t < 1.3 ? 0 : t < 1.46 ? 1 : 2;
    F.cels((P) => {
      P.fill(oval(PUP[0], 548, 120 * smooth(0.9, 1.3, t), 26), { col: "#4a1c10", a1: 0.45, soft: 10 });
      blaze(P, t, smooth(1.4, 1.55, t));
      const wind = () => [mix(60, 240, smooth(1.1, 1.6, t)), mix(100, 90, ramp(1.1, 1.7, t)), ramp(0.9, 1.3, t) * (1 - ramp(1.66, 1.84, t))];
      coils(P, t, PUP[0], 558, ...wind(), false);
      const up = acting(t, PUP[0], 556, 370, [[0.9, 0, 0, 0], [1.14, 0, 0.14, 0], [1.3, -0.04, -0.06, -0.02], [1.46, 0.04, 0.1, 0.02], [1.62, 0, -0.07, 0], [1.76, -0.05, 0.08, -0.02]], { snap: 5 });
      P.with(up, () => {
        // he arrives with his eyes shut, and opens them late
        if (t >= 1.62) champ(P, { x: PUP[0], y: 556, s: 0.37, t: d, pose: t < 1.76 ? "idle" : "power", lid: 0.6 * smooth(1.74, 1.86, t), lit: smooth(1.78, 1.9, t), smirk: smooth(1.8, 1.9, t), pitch: -0.04, wind: 1 + 2.5 * smooth(1.66, 1.95, t) });
        if (t >= 1.12 && t < 1.62) morphling(P, morph, PUP[0], 556, d);
      });
      coils(P, t, PUP[0], 558, ...wind(), true);
      flare(P, t - 1.12);
      burst(P, t - 1.62, PUP[0], 400, 30, 520, "#fff0c4", 5);
    }, cam);
    return { bloom: 0.8 * smooth(0.9, 1.5, t), grain: 0.035 * k, vig: 0.45 * k, fringe: 0.012 * k, sat: 1, knee: 1.0 };
  }],
  // the gong
  [1.9, (F, t) => {
    const age = t - 2.2, cam = { x: 640, y: 350 + 6 * (t - 1.9), zoom: mix(1.12, 1.04, outCubic(t - 1.9)) + (age > 0 ? 0.08 * Math.exp(-age * 7) : 0), roll: -0.07 };
    bowl(F, t, { x: 700, y: 300, zoom: 1.25 }, { hz: 520, roll: -0.09, erupt: smooth(2.2, 2.5, t) });
    F.cels((P) => { P.with(spin(-0.09), () => banners(P, t, 520, [170, 1010, 1250])); monument(P, 1010, 596, 1.15, t); gong(P, twos(t, 24), 455, 372, age); petals(P, t, 8); }, cam);
    return { flash: age >= 0 && age < 0.08 ? 0.85 : 0, flashC: [1, 0.93, 0.7], zoomBlur: age > 0 ? 0.09 * Math.exp(-age * 9) : 0, zoomAt: [0.36, 0.5], bloom: 0.8 };
  }],
  // the walk in, from behind: out of the black gate into the gold, the storm already waiting across the sand
  [2.9, (F, t) => {
    if (t >= STOP) return atHeels(F, t);
    const u = ramp(2.9, STOP, t), d = twos(t), cam = { x: 640, y: 360 - 26 * u, zoom: 1 + 0.3 * u };
    bowl(F, t, { x: 640, y: 350, zoom: 1.06 + 0.06 * u }, { hz: 440, storm: 0.4 * u });
    F.cels((P) => {
      banners(P, t, 440, [330, 950]);
      monument(P, 640, 448, 0.62, t);
      const pace = smooth(3.3, 3.7, d);
      const gx = 868 - 16 * pace, gy = 520 + 14 * pace - 30 * Math.sin(Math.PI * pace);
      P.with(acting(t, gx, gy, 220, [[2.9, 0, 0, 0], [3.25, -0.04, 0.12, 0], [3.45, 0.03, -0.08, 0], [3.7, 0, 0.14, 0]]), () => titan(P, { x: gx, y: gy, s: 0.2 + 0.026 * pace, t: d * 1.5, heave: 2.4 }));
      burst(P, t - 3.7, 852, 536, 16, 150, "#ffd88a", 3);
      // the gate: a dark arch with its own stones, the torch light on their edges
      const block = { col: "#2a1230", shade: "#14081c", shadeW: 22, ink: INK, inkW: 4, rim: "#ffb648", rimW: 7, tex: 0.5 };
      for (const s of [-1, 1]) {
        const X = (x) => 640 + s * x;
        for (let i = 0; i < 6; i++) { const y = 215 + i * 112, j = 16 * hash(i + s + 4); quad(P, [[X(428 - j), y], [X(760), y - 4], [X(760), y + 108], [X(436 - j * 0.6), y + 110]], { ...block, rimDir: [-s, 0.15] }); }
        const arch = (a, r) => [X(r * 430 * Math.cos(a)), 225 - r * 250 * Math.sin(a)];
        for (let i = 0; i < 4; i++) { const a0 = i * 0.39, a1 = a0 + 0.38; quad(P, [arch(a0, 1), arch(a0, 1.9), arch(a1, 1.9), arch(a1, 1)], { ...block, rimDir: [-s * Math.cos(a0 + 0.2), Math.sin(a0 + 0.2)] }); }
        P.line([[X(520), 390], [X(490), 330]], [20, 26], "#6d4416");
        const fl = 14 * Math.sin(d * 23 + s);
        P.fill([[X(490), 250 + fl, 1], [X(516), 296], [X(508), 336], [X(486), 344], [X(466), 326], [X(470), 298], [X(484), 304, 1]], { col: [2.4, 1.0, 0.2], col2: [2.6, 2.1, 0.8], grad: [X(490), 270, X(490), 340], ink: "#5e0f1c", inkW: 3, wob: 6 });
        P.fill(oval(X(490), 310, 120, 120), { col: [1.4, 0.55, 0.1], add: 1, soft: 110, a1: 0.45, wob: 0 });
      }
      const s = mix(0.6, 0.47, u), y = mix(668, 640, u), x = 560 + 30 * u, step = 0.42 * Math.sin((d - 2.9) * 4.4);
      for (const [i, side] of [-1, 1].entries()) { const up = Math.max(0, Math.sin(step + i * Math.PI)); P.fill(oval(x + side * 215 * s, y + 2, (150 - 80 * up) * s, (26 - 14 * up) * s), { col: "#1c0610", a1: 0.75 - 0.4 * up, soft: 5 }); }
      // where a foot comes down the sand cracks and lifts
      for (const [i, at_] of [3.61].entries()) {
        const a = t - at_, fx = x + (i ? 1 : -1) * 215 * s;
        if (a < 0) continue;
        for (let j = 0; j < 7; j++) { const an = j * 0.9 + i, L = (60 + 70 * hash(j + i * 9)) * outCubic(a / 0.12); P.line([[fx, y + 2], [fx + L * 0.55 * Math.cos(an) + 9, y + 2 + L * 0.14 * Math.sin(an)], [fx + L * Math.cos(an), y + 2 + L * 0.24 * Math.sin(an)]], [8, 5, 0], "#3a0e18", { wob: 0.6 }); }
        if (a < 0.6) P.fill(oval(fx, y, (60 + 240 * outCubic(a / 0.5)) * s * 1.8, (10 + 50 * a) * s * 1.6), { col: "#f0c890", a1: 0.5 * (1 - a / 0.6), soft: 14, wob: 10 });
      }
      grit(P, t, { x, y: y + 6, w: 260, h: 260, n: 18, speed: 40, size: 0.8, k: smooth(3.2, 4.2, t), seed: 11 });
      back(P, { x, y, s, t: 0.55 * d, step, wind: 2.6, rim: "#ffc24a" });
    }, cam);
    F.sky("EMBERS", { t, a: "#ffb648", k: 0.35, blend: "add" });
    return { bloom: 0.75, vig: 0.55 };
  }],
  // the storm tyrant, over the fighter's shoulder, the camera climbing him
  [4.6, (F, t) => {
    const u = smooth(4.6, 5.7, t), d = twos(t), roar = smooth(5.25, 5.4, d), flash = t >= 5.3 && t < 5.6 ? 1 - ramp(5.3, 5.6, t) : 0;
    const cam = { x: 640, y: mix(428, 348, u), zoom: mix(1.08, 1.0, u), roll: 0.075 };
    bowl(F, t, { x: cam.x, y: cam.y + 20, zoom: 1.05 }, { hz: 500, roll: 0.075, storm: mix(0.55, 1, u), flash });
    F.cels((P) => {
      for (const [i, x] of [180, 1060, 330].entries()) if (t > 5.0 + 0.18 * i && t < 5.34 + 0.18 * i) bolt(P, [x + 60, -140], [x, 520], 7 * i + Math.floor(t * 24), 8);
      // he roars, gets nothing back, and gives ground
      const gx = 868 + 64 * smooth(5.52, 5.78, t);
      P.fill(oval(gx - 10, 640, 230, 42), { col: "#1c0a22", a1: 0.6, soft: 16 });
      // seen from below: the higher, the smaller
      P.with((x, y) => { const k = 0.82 + 0.0006 * y; return [gx + (x - gx) * k, y, k]; }, () => P.with(acting(t, gx, 690, 570, [[4.6, 0, 0.03, 0], [4.95, 0.05, 0.1, 0.03], [5.25, -0.05, -0.05, -0.03], [5.56, 0.1, 0.09, 0.05]]), () => titan(P, { x: gx, y: 690, s: 0.5, t: d, raise: smooth(5.05, 5.34, d) * (1 - smooth(5.5, 5.7, d)), heave: 2.2, roar: roar * (1 - smooth(5.5, 5.68, d)), rim: "#c9b6ff" })));
    }, cam);
    F.cels((P) => {
      grit(P, t, { x: 320, y: 760, w: 420, h: 640, n: 24, speed: 36, size: 1.2, k: smooth(4.9, 5.5, t), seed: 23 });
      back(backlit(P, 0.3), { x: 318 - 24 * u, y: 1270 - 18 * u, s: 1.08, t: 0.3 * d, wind: 3 + 1.4 * u, rim: "#ffd45a" });
    }, { ...cam, sx: 0, sy: 0 });
    F.sky("EMBERS", { t, a: "#9a7cff", k: 0.45, blend: "add" });
    return { bloom: 0.9, tint: [0.96, 0.95, 1.04] };
  }],
  // the stare. Nothing moves but the scarf, the hair and what lifts off the ground; the eyes open late
  [5.9, (F, t) => {
    const u = ramp(5.9, 6.95, t), d = twos(t), cam = { x: mix(752, 768, u), y: 326, zoom: mix(1.42, 1.54, u), roll: -0.04 };
    const lid = 0.56 * smooth(6.14, 6.42, t), open = smooth(6.26, 6.46, t);
    const me = { x: 640, y: 1100, s: 1, t: 0.5 * d, wind: mix(2.2, 3.6, u), pose: "idle", lid, lit: open, half: -1, hard: 1, smirk: smooth(6.56, 6.74, t), brow: 9, count: 0, yaw: mix(0.3, 0.1, smooth(5.9, 6.9, d)), pitch: -0.1, roll: mix(-0.05, 0.02, smooth(6.1, 6.9, d)), rim: GOLD };
    bowl(F, t, { x: 560, y: 330, zoom: 1.7 }, { hz: 520, storm: 0.95 });
    F.cels((P) => { veil(P, 0.42); grit(P, t, { x: 760, y: 640, w: 520, h: 560, n: 34, speed: 34, seed: 31 }); }, cam);
    // seen from below: the higher, the narrower
    F.cels((P) => {
      P.with((x, y) => [640 + (x - 640) * (0.86 + 0.0003 * y), y, 1], () => champ(P, me));
      const [ex, ey] = eyeAt(me, 0);
      glint(P, 640 + (ex - 640) * (0.86 + 0.0003 * ey), ey, 110 * Math.exp(-Math.abs(t - 6.42) * 11), ramp(6.28, 6.36, t));
      grit(P, t, { x: 760, y: 700, w: 420, h: 300, n: 5, speed: 60, size: 1.8, seed: 57 });
    }, cam);
    F.sky("EMBERS", { t, a: "#ffb648", k: 0.3, blend: "add" });
    return { bloom: 0.7, vig: 0.62, bars: 0.09 * smooth(5.9, 6.1, t) };
  }],
  // the first five: each fist goes through where the head just was, and its wind cuts one line in the barrier behind
  [6.95, (F, t) => {
    const d = twos(t), n = struck(t), u = ramp(6.95, 8.8, t), cam = { x: 640, y: 360, zoom: 1.04 + 0.06 * u, roll: -0.07 };
    bowl(F, t, { x: 640 + 30 * u, y: 300, zoom: 1.14 }, { hz: 300, roll: -0.07, storm: 0.8, erupt: n > 2 ? 0.5 : 0 });
    const place = wallAt(884, 330, 0.66, 0), bl = BLOWS.slice(0, 5);
    // just past the head where it has gone
    const LEAN = [0, -0.085, 0.05, -0.09, 0.04, -0.095], spot = (i) => [430 + HEAD[i + 1][0] + 620 * LEAN[i + 1] + MISS[i][0], 296 + HEAD[i + 1][1] + MISS[i][1]];
    let hx = 0, hy = 0, tilt = 0, drag = 0, from = [0, 0];
    bl.forEach((b, i) => {
      const g = outCubic(ramp(b - 0.15, b - 0.04, d));
      if (g <= 0) return;
      const p = HEAD[i], q = HEAD[i + 1];
      hx = mix(p[0], q[0], g); hy = mix(p[1], q[1], g); tilt = mix(p[2], q[2], g); from = [p[0] - q[0], p[1] - q[1]];
      drag = Math.max(drag, Math.exp(-Math.abs(d - b + 0.04) * 12));
    });
    F.cels((P) => {
      P.with(place, () => tallyWall(P, t, n));
      P.fill([[-100, 442, 1], [1380, 456, 1], [1380, 900, 1], [-100, 900, 1]], { col: "#a25026", col2: "#4a1c30", grad: [640, 390, 640, 700], tex: 0.6, ink: INK, inkW: 3 });
      P.fill([[-100, 444, 1], [1380, 458, 1], [1380, 486, 1], [-100, 474, 1]], { col: "#3a1020", a1: 0.55, soft: 8 });
      for (let i = 0; i < 16; i++) { const x = 40 + 1100 * hash(i + 11), y = 420 + 200 * hash(i + 12); P.fill([[x - 14, y], [x - 4, y - 12, 1], [x + 16, y - 3, 1], [x + 8, y + 5]], { col: "#c9a08a", shade: "#5a3450", shadeW: 7, ink: INK, inkW: 2 }); }
      const god = { x: 1165, y: 1150, s: 0.86 }, sh = titanShoulder(god), cock = (i) => [sh[0] + COCK[i][0], sh[1] + COCK[i][1]];
      const j = bl.filter((b) => t > b + 0.07).length, lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
      let k, fs, retract = false;
      if (j < 5 && t >= bl[j] - 0.17) { const a = ramp(bl[j] - 0.17, bl[j] - 0.01, t) ** 1.4; k = lerp(cock(j), spot(j), a); fs = mix(0.72, 0.98, a); }
      else if (j > 0 && t < bl[j - 1] + 0.17) { k = lerp(spot(j - 1), cock(Math.min(j, 5)), 0.55); fs = 0.84; retract = true; }
      else { k = cock(Math.min(j, 5)); fs = 0.72; }
      if (!retract && j < 5 && t >= bl[j] - 0.17) streaks(P, sh, k, 190, "#e4d8ff", j * 31, 12);
      // he winds up, throws his weight in behind the fist, and is left leaning out over the miss
      // after the fifth miss he stops and draws back
      const lunge = acting(t, god.x, god.y, 950, [[6.95, 0, 0, 0], ...bl.flatMap((b, i) => [[b - 0.17, 0.05 + 0.01 * i, 0.03, 0.02], [b - 0.05, -0.09 - 0.008 * i, 0.06, -0.04]]), [8.66, 0.07, 0.02, 0.02]], { snap: 5 });
      const blow = { ...god, t: d, roar: 0.6, heave: 0, rim: "#c9b6ff", reach: { to: aim(lunge, lerp(k, sh, 0.2)), s: fs, bend: -2.1, ...THEIRS } };
      P.with(lunge, () => titan(P, blow));
      P.fill(oval(430, 700, 340, 46), { col: "#1c0a22", a1: 0.6, soft: 18 });
      // what the head leaves behind: itself, one drawing late
      for (let i = 0; i < 6 && drag > 0.3; i++) { const x = 430 + hx + from[0] * (0.3 + 0.6 * hash(i)) + 130 * (hash(i + n) - 0.5), y = 250 + hy + from[1] * 0.7 + 180 * (hash(i + n + 30) - 0.5); P.line([[x + from[0] * 0.8, y + from[1] * 0.8], [x, y], [x - from[0] * 0.5, y - from[1] * 0.5]], [0, 9 * drag, 0], i % 4 ? HAIRS : VERM, { a1: 0.9 }); }
      // he does not even watch the third and the fourth
      const shut = d >= 7.84 && d < 8.44;
      const me = { x: 430, y: 950, s: 0.82, t: 0.55 * d, pose: "idle", lid: shut ? 0 : 0.5, lit: 0.8, half: -1, brow: 7, look: [-5, 1], smirk: shut || d >= 8.62 ? 1 : 0, count: n / 20, roll: tilt, yaw: 0.06, pitch: -0.08, wind: 2.4 + 2 * drag, rim: "#c9b6ff" };
      // the weight goes over from the soles with every slip, and no further than it must
      const weight = (i) => act(t, { x: 430, foot: 950, top: 250, wind: 0, snap: 6, coil: 0.04, keys: [[6.95, 0, 0, 0], ...bl.slice(0, i).map((b, k) => [b - 0.13, LEAN[k + 1], k % 2 ? 0.012 : 0.045, -LEAN[k + 1] * 0.4]), [8.66, 0, 0.01, 0]] });
      const passed = bl.filter((b) => d >= b - 0.09).length;
      // where he was when the fist set out, left standing a moment
      if (passed) P.with(weight(passed - 1), () => ghost(P, { ...me, dx: HEAD[passed - 1][0], dy: HEAD[passed - 1][1], roll: HEAD[passed - 1][2] }, 1 - ramp(0.02, 0.2, t - bl[passed - 1] + 0.05)));
      P.with(weight(5), () => champ(P, { ...me, dx: hx, dy: hy }));
      bl.forEach((b, i) => {
        const out = t - b;
        if (out < 0 || out > 0.2) return;
        const [p0, p1] = stroke(i), hit = place((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2), at = spot(i), f = 1 - ramp(0.02, 0.2, out);
        P.line([at, lerp(at, hit, 0.5), [hit[0], hit[1]]], [30 * f, 9 * f, 0], "#e8dcff", { a1: 0.85 * f, wob: 0 });
        if (out < 0.08) star(P, out, at[0] - 20, at[1], 90, [2.0, 1.7, 2.6]);
        star(P, out, hit[0], hit[1], 62);
      });
    }, cam);
    F.sky("EMBERS", { t, a: "#9a7cff", k: 0.35, blend: "add" });
    return { bloom: 0.75 };
  }],
  // the eyes: the storm so far is read back, one tick igniting for each blow, the irises snapping to it
  [8.8, (F, t) => {
    const times = [8.86, 8.94, 9.02, 9.1, 9.18, 9.26, 9.34], n = times.filter((x) => x <= t).length, age = n ? t - times[n - 1] : 1;
    const d = twos(t), one = t >= 9.16, side = n % 2 ? -1 : 1;
    const me = { t: 0.5 * d, lid: one ? 0.5 : mix(0.14, 0.52, smooth(8.9, 9.02, t)), lit: (one ? 0.6 : smooth(8.9, 9.02, t) * 0.55) + 0.4 * Math.exp(-age * 10) * (t > 8.9), half: -1, brow: 9, ticks: { n, age }, look: one ? [-1, 0] : n ? [3 * side, n % 4 < 2 ? -1 : 1] : [0, 0], wind: 2 };
    const [ex, ey] = eyeAt(me, 1);
    const cam = one ? { x: ex - 4, y: ey + 13, zoom: mix(6.2, 7.3, ramp(9.16, 9.55, t)), roll: -0.05 } : { x: 640, y: 326, zoom: mix(2.75, 3.15, outCubic((t - 8.8) / 0.36)), roll: 0.05 };
    bowl(F, t, { x: 640, y: 260, zoom: 2.2 }, { storm: 0.9 });
    F.cels((P) => {
      champ(P, me);
      // the war mask, small and far down in his eye
      if (one) {
        local(P, { x: ex + 1, y: ey + 0.5, s: 0.052, from: [640, 200] }, (p) => mask(p, twos(t), { rim: "#fff0c4", roar: 1 }));
        P.fill(oval(ex + 6, ey - 4, 1.5, 1.5, 8), { col: [3, 3, 3.2], wob: 0 });
      }
    }, cam);
    // the passing fists are only wind across the lens, and never across the eyes
    F.cels((P) => {
      for (const b of BLOWS.slice(5, 7)) { const a = t - b; if (a > -0.08 && a < 0.1) { const s = BLOWS.indexOf(b) % 2 ? 1 : -1; streaks(P, [640 + s * 900, 40], [640 - s * 600, 680], 420, "#d9ccff", b * 100, 16, { cut: oval(640, 350, 520, 190, 28) }); } }
    });
    F.sky("SPEED", { t, a: "#e8dcff", aa: (one ? 0.1 : 0.22) + 0.3 * Math.exp(-age * 8), b: [640, 340, 0.82, 0], blend: "over" });
    return { bloom: one ? 0.6 : 0.85, bars: 0.12, vig: 0.62 };
  }],
  // fist against fist: the storm is met blow for blow in the middle of the sand, and the barrier keeps the count.
  // At 10.5 the camera comes in close on both; the last clash throws both arms back and splits the sand.
  [9.55, (F, t) => {
    const n = struck(t), d = twos(t), tight = t >= 10.5, u = ramp(9.55, 11.4, t), last = t - BLOWS[19], big = last >= 0;
    const kick = big ? 0.12 * Math.exp(-last * 9) : 0;
    const cam = tight ? { x: 640, y: 366, zoom: mix(1.06, 1.16, ramp(10.5, 11.36, t)) - 0.08 * outCubic(last / 0.19) * big + kick, roll: -0.13 } : { x: 640, y: 360, zoom: mix(1.02, 1.08, ramp(9.55, 10.5, t)), roll: -0.02 };
    bowl(F, t, { x: 640, y: 330, zoom: tight ? 1.45 : 1.12 }, { hz: tight ? 214 : 300, roll: cam.roll, storm: 0.85, erupt: smooth(10.2, 11, t), flash: big ? 0.6 * Math.exp(-last * 10) : 0 });
    F.sky("SPEED", { t, a: "#ffffff", aa: 0.28 * smooth(9.8, 10.8, t), b: [640, 430, 0.6, 0], blend: "over" });
    F.cels((P) => {
      const top = tight ? 294 : 404;
      P.with(tight ? wallAt(640, 200, 0.55, 0) : wallAt(640, 298, 0.62, 0), () => tallyWall(P, t, n));
      P.fill([[-200, top, 1], [1480, top, 1], [1480, 960, 1], [-200, 960, 1]], { col: "#a8542a", col2: "#4a1c30", grad: [640, top + 10, 640, 720], tex: 0.6, ink: INK, inkW: 3 });
      if (big) {
        // the sand splits under the last blow and a ring runs out of it
        const g = outCubic(last / 0.12);
        for (let i = 0; i < 9; i++) { const an = (i / 9) * 6.283 + 0.25, L = (260 + 300 * hash(i)) * g, q = Array.from({ length: 5 }, (_, j) => { const r = (L * j) / 4, k = j % 4 ? 34 * (hash(i * 7 + j) - 0.5) : 0; return [650 + r * Math.cos(an) - k * Math.sin(an), 668 + r * Math.sin(an) * 0.3 + k * 0.4, 1]; }); P.line(q, [16, 11, 0], "#3a0e18"); P.line(q.map(([x, y]) => [x, y - 6, 1]), [5, 3, 0], "#ffd88a"); }
        quake(P, last, 640, 670, 34);
      }
      // he does not give a step; the god is walked backwards
      const hero = { x: 222, y: 792, s: 0.62 }, god = { x: 1052 + 70 * ramp(9.55, 10.5, t), y: 830, s: 0.63 };
      const b = titanShoulder(god);
      for (const x of [hero.x, god.x]) P.fill(oval(x, x < 640 ? 796 - 100 : 832 - 130, 150, 24), { col: "#1c0a22", a1: 0.6, soft: 14 });
      for (let i = 0; i < 5; i++) P.fill(oval(god.x + 60 + 46 * i + 40 * ramp(9.55, 10.5, t) * i, 700 - 9 * i, 40 + 9 * i, 20 + 5 * i), { col: "#f0c890", a1: 0.4 - 0.06 * i, soft: 6, jag: 14, wob: 9 });
      // the live blow, its height changing with every one; the arm that is not landing is coiled or on its way
      const j = Math.floor((twos(t) - 9.55) * 12 + 1e-4), i = Math.max(6, n - 1), age = t - BLOWS[i], end = i === 19;
      const flung = end && age > 0.05 ? outCubic((age - 0.05) / 0.15) : 0;
      const dy = end ? 0 : [0, 48, -44, 22, -20, 62][j % 6];
      const spot = (c) => [640 + 40 * (hash(c * 3) - 0.5) + (end ? 0 : 60 * (hash(j * 11) - 0.5)), (tight ? [505, 405, 560, 445, 535, 395] : [465, 385, 525, 415, 505, 375])[c % 6] + dy];
      const next = FLURRY.findIndex((c) => c >= j), ci = next < 0 ? 19 : next, [x, y] = spot(ci), fs = (tight ? 0.86 : 0.64) * (end ? 1.25 : 1);
      // trunks: square as the near fist lands, turned right in behind the far one
      const twist = (dir, px, foot, tall) => acting(t, px, foot, tall, [[9.55, 0, 0.03, 0], ...BLOWS.slice(6).map((b, m) => [b - 0.1, dir * (m % 2 ? 0.085 : -0.035), m % 2 ? 0.05 : 0.015, dir * (m % 2 ? 0.035 : -0.025)]), [11.36, dir * 0.09, 0.08, dir * 0.04], [11.44, -dir * 0.12, -0.02, -dir * 0.05]], { snap: 5, coil: 0.05 });
      const gf = twist(-1, god.x, god.y, 1000 * god.s);
      const arms = [0, 1].map((side) => {
        const e = end ? 1 : reachOf(j, side), gs = side ? [b[0] + 460 * god.s, b[1]] : b;
        const rest = [gs[0] - fs * (side ? 120 : 190), gs[1] + (side ? 70 : 20)], meetAt = end || e === 1 ? [x, y] : spot(ci);
        const p = [mix(rest[0], meetAt[0] + 6, e), mix(rest[1], meetAt[1], e)];
        return { e, g: [mix(p[0], gs[0] - fs * 150, flung), p[1] - 80 * flung], fs: fs * (side ? 0.9 : 1) * (e > 0.5 && e < 1 ? 1.14 : 1) };
      });
      const [near, far] = arms;
      barrage(P, j, [x, y], fs, [[-1, b, "#7a5cd0", "#e4d8ff", GHOST_THEIRS]], end ? 1 - flung : 1, tight ? 1.3 : 1);
      P.with(gf, () => titan(P, { ...god, t: d, roar: 1, heave: 0, rim: "#c9b6ff", reach: { to: aim(gf, near.g), s: near.fs * 1.08, bend: -1, ...THEIRS, back: true }, reachR: { to: aim(gf, far.g), s: far.fs, bend: -1, ...THEIRS, back: true } }));
      // the one fist is already where the next blow is going; he is not looking at it
      champ(P, { ...hero, t: 0.55 * d, pose: "idle", lid: 0.46, lit: 0.8, half: -1, brow: 5, look: [-5, 1], yaw: 0.02, pitch: -0.12, roll: -0.04, count: n / 20, wind: 3, reach: { to: [spot(ci)[0] - 6, spot(ci)[1]], s: fs * 1.05, len: 92, back: true, thick: 1.2 } });
      if (end || near.e === 1 || far.e === 1) star(P, end ? Math.min(age, 0.13) : 0.04, x, y - 34 * fs, end ? 300 : tight ? 78 : 62);
      burst(P, age, x, y, end ? 46 : 12, end ? 760 : 330, "#fff0c4", i * 5);
    }, cam);
    return { bloom: 0.8, zoomBlur: big ? 0.05 * Math.exp(-last * 8) : 0.012 * u, zoomAt: [0.5, 0.5] };
  }],
  // the clash: one move half way round it, in the real arena
  [10.5, clashShot],
  // the one blow: contact already made. The arm runs unbroken from his shoulder into the god, who is folded round the fist
  [COUNTER, (F, t) => {
    const age = t - COUNTER, cam = { x: 712, y: 360, zoom: mix(1.1, 1.0, outCubic(age / 0.45)), roll: -0.05 };
    bowl(F, t, { x: 640, y: 350, zoom: 1.08 }, { hz: 262, storm: 0.95, split: mix(60, 330, outCubic(ramp(0.05, 0.5, age))) });
    // contact, one hard drawing: black figures on paper
    if (age < 1 / 12) {
      const god = { x: 1052, y: 752, s: 0.6 }, hero = { x: 396, y: 872, s: 0.78 }, lean = 0.13, hit = recoil(1052, 362, 0.36)(1022, 222);
      F.cels((P) => {
        field(P, "#fff4e0", "#10060c", hit);
        const Q = twoTone(P, "#10060c", "#fff4e0"), sh = shoulder({ ...hero, lean });
        Q.with(recoil(god.x, god.y - 378, 0.36), () => titan(Q, { ...god, t: twos(t), roar: 1, pose: "flung" }));
        champ(Q, { ...hero, t: twos(t), pose: "strike", noArm: true, graphic: true, lid: 0.62, brow: 9, yaw: 0.2, pitch: -0.06, wind: 6.5, lean, count: 1 });
        drive(Q, [sh[0] + 14, sh[1] + 16], hit, 0.9);
        P.fill(Array.from({ length: 16 }, (_, i) => { const a = i * 0.3927 + 0.2, r = i % 2 ? 34 : 90 + 90 * hash(i + 5); return [hit[0] + 16 + r * Math.cos(a), hit[1] - 8 + r * Math.sin(a), 1]; }), { col: "#fff4e0", ink: "#10060c", inkW: 7, wob: 0 });
      }, cam);
      return { bloom: 0, grain: 0.04, vig: 0 };
    }
    F.cels((P) => {
      P.with(wallAt(590, 222, 0.54, 0), () => tallyWall(P, t, 20, age));
      P.fill([[-100, 312, 1], [1380, 312, 1], [1380, 900, 1], [-100, 900, 1]], { col: "#b86030", col2: "#4a1c30", grad: [640, 290, 640, 720], tex: 0.6, ink: INK, inkW: 3 });
      // the shock goes out through the sand itself
      quake(P, age, 620, 668, 44);
      const fly = outCubic(ramp(0.15, 0.55, age)), god = { x: 1052 + 56 * fly, y: 752 - 150 * fly, s: 0.6 - 0.15 * fly };
      const turn = 0.36 + 0.75 * fly, core = (dy) => god.y - (dy * god.s) / 0.62, bent = recoil(god.x, core(390), turn);
      // the arm follows through past the contact, then snaps back
      const hit = recoil(1052, 362, 0.36)(1022, 222), past = outCubic(ramp(0.15, 0.25, age)) - 2 * smooth(0.27, 0.45, age);
      const face = [hit[0] + 46 * past, hit[1] - 26 * past];
      P.fill(oval(god.x - 30, 704, 150 - 60 * fly, 22 - 8 * fly), { col: "#2a0c14", a1: 0.45, soft: 10 });
      if (fly > 0) streaks(P, [1052, 420], [god.x, core(420)], 300 * god.s, "#fff0c4", 41, 12);
      P.with(bent, () => { titan(P, { ...god, t: twos(t), roar: 1, pose: "flung", rim: "#fff0c4" }); cracks(P, god.x, god.y, god.s); });
      // three drawings of the body: in at contact, out past it, then drawn back over the front foot
      const n = Math.floor(age * 12 + 1e-4), lean = [0.11, 0.12, 0.1, 0.08][n] ?? 0.07;
      const hero = { x: 396 + ([0, 22, 18, 10][n] ?? 6), y: 872, s: 0.78 }, f = acting(t, hero.x, hero.y, 780, [[13.4, -0.02, 0, 0], [13.47, 0.02, 0.015, 0.01]], { snap: 4 });
      const sh = on(f, shoulder({ ...hero, lean }));
      P.fill(oval(hero.x + 20, 690, 240, 34), { col: "#2a0c14", a1: 0.6, soft: 10 });
      if (n < 2) streaks(P, [sh[0] - 260, sh[1] + 130], face, 200, GOLD, 31 + n, 14);
      // by the last drawing he has stopped looking at what he hit
      const me = { ...hero, t: 0.55 * t, pose: "strike", noArm: true, lid: age < 0.3 ? 0.56 : 0.2, lit: age < 0.3 ? 1 : 0.4, half: -1, brow: age < 0.3 ? 8 : 4, smirk: age < 0.3 ? 0 : 1, look: [age < 0.3 ? 5 : -4, 1], yaw: age < 0.3 ? 0.2 : -0.34, pitch: age < 0.3 ? -0.09 : 0.02, wind: 3 + 2.5 * Math.exp(-Math.max(0, age - 0.15) * 5), lean, count: 1 };
      P.with(f, () => champ(P, me));
      drive(P, [sh[0] + 14, sh[1] + 16], face, ([0.82, 0.96, 0.9, 0.86][n] ?? 0.84));
      star(P, age + 0.03, hit[0] + 30, hit[1] - 14, 165);
      burst(P, age, hit[0], hit[1], 40, 620, "#fff0c4", 31);
    }, cam);
    F.sky("EMBERS", { t, a: "#ffb648", k: smooth(0.1, 0.4, age), blend: "add" });
    return { bloom: 0.55, sat: 1.1 };
  }],
  // and he goes into the stands, and the one line goes on: one take (ruin, below)
  [13.93, (F, t) => ruin(F, t)],
  // the island again. The fighter is drawn down into the pup on its own spot
  [16.8, (F, t) => {
    if (t >= 18.2) { F.sky("PLATE", { t, tex: F.plate(t - 16.8), aa: 0 }); return clean; }
    const a = t - 16.8, d = twos(t), k = smooth(0.35, 1.25, a), cam = { x: mix(PUP[0], 640, k), y: mix(380, 360, k), zoom: mix(1.55, 1, k) };
    F.sky("PLATE", { t, tex: F.plate(a), aa: 0, ...cam });
    // the same drawings in reverse, down to the pup
    F.cels((P) => {
      blaze(P, t, 1 - smooth(0.85, 1.2, a));
      const wind = () => [mix(240, 56, ramp(0.5, 1.1, a)), mix(90, 80, ramp(0.5, 1.1, a)), a > 0.4 && a < 1.3 ? ramp(0.4, 0.65, a) * (1 - ramp(1.05, 1.3, a)) : 0];
      coils(P, t, PUP[0], 558, ...wind(), false);
      P.fill(oval(PUP[0], 556, 100 - 45 * ramp(0.6, 1.0, a), 17), { col: "#31401c", a1: 0.5 * (1 - ramp(1.0, 1.2, a)), soft: 8 });
      P.with(acting(t, PUP[0], 556, 370, [[16.8, 0, 0.1, 0], [16.98, -0.03, -0.04, -0.02], [17.22, 0.05, 0.02, 0.02], [17.4, 0, 0.11, 0], [17.55, -0.04, -0.03, 0], [17.68, 0, 0.12, 0]], { snap: 4 }), () => {
        if (a < 0.6) champion(P, { x: PUP[0], y: 556, s: 0.37, t: d, pose: "idle", expression: "calm", grin: smooth(0.2, 0.3, a), wind: mix(2.4, 1, ramp(0, 0.6, a)) });
        if (a >= 0.6 && a < 1.02) morphling(P, a < 0.74 ? 2 : a < 0.88 ? 1 : 0, PUP[0], 556, d);
      });
      coils(P, t, PUP[0], 558, ...wind(), true);
      flare(P, a - 1.02);
      // the arena comes apart into petals and is gone
      if (a < 0.9) for (let i = 0; i < 70; i++) { const h = hash(i), an = hash(i + 5) * 6.283, v = 260 + 760 * hash(i + 9), dd = outCubic(a * 1.1), X = 640 + Math.cos(an) * v * (0.4 + dd), Y = 330 + Math.sin(an) * v * (0.4 + dd) * 0.6 + 300 * a * a, r = (8 + 44 * h * h) * (1 - ramp(0.2, 0.9, a)), th = an + a * 6 * (h - 0.5); if (r > 1.5) P.fill([[X + r * Math.cos(th), Y + r * Math.sin(th), 1], [X + r * 0.5 * Math.cos(th + 1.7), Y + r * 0.5 * Math.sin(th + 1.7), 1], [X - r * Math.cos(th), Y - r * Math.sin(th), 1], [X + r * 0.4 * Math.cos(th - 1.8), Y + r * 0.4 * Math.sin(th - 1.8), 1]], { col: i % 3 ? "#f29a2e" : VERM, ink: INK, inkW: 2, wob: 0 }); }
    }, cam);
    const fade = 1 - smooth(0.9, 1.4, a);
    return { flash: a < 0.06 ? 0.35 : 0, flashC: [1, 0.95, 0.8], bloom: 0.45 * fade, vig: 0.35 * fade, grain: 0.03 * fade, fringe: 0.01 * fade, sat: 1, knee: 1.05 };
  }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 16.9 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t), ...strike(F, t, STRIKES), ...(t >= SNAP && t < THRU && { zoomBlur: 0 }) }); // the mask drawings stay sharp
}
