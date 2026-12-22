// The Tide Knotter. The tide comes in over the island and two cords take the pup up. Dusk on the sea wall: a star splits, two
// run at each other, the cords fly, the loops link, the whole sea pulls and they cannot be parted. Then the tide goes out.
import * as H from "../cast/tide-knotter-harbor.js";
import { flat, linked, outline } from "../cast/tide-knotter-link.js";
import { clasp, HAIR, partner, partnerHead } from "../cast/tide-knotter-partner.js";
import { rear, rearFist } from "../cast/tide-knotter-rear.js";
import * as T from "../cast/tide-knotter.js";
import { act, burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { curve, mix, mixc } from "../painter.js";

export const dur = 18.6;
export const fps = 24;
const PUP = [636, 590]; // the pup in the plates; its belly meets the ground at y 642
const FEET = 642;
const { a: AQUA, b: PINK } = T.ROPE;
const HITS = [[2.25, 14], [7.3, 14], [8.9, 12], [10.33, 30, 0.22], [11.8, 26, 0.3], [12.55, 20, 0.25], [14.96, 34, 0.22]];

// the tide over the island: uB.xy the pup, uB.z the dry ground left round it, uB.w how far the light has turned. uA.r lifts the
// pup off the plate (the keeper is standing on its spot) by laying the bare ground beside it over the place
const TIDE = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y;
  // a ring lying on the ground, foreshortened as the floor is
  vec2 d = (p - uB.xy) * vec2(1., 1.9); float n = fbm(p * .012 + vec2(0., uT * .8));
  float edge = length(d) + 34. * (n - .5) + 4. * sin(atan(d.y, d.x) * 7. + uT * 4.) - uB.z;
  vec2 wob = vec2(fbm(p * .018 + uT * .9), fbm(p * .018 - uT * .9)) - .5;
  float gone = uA.r * smoothstep(1.2, .9, length((p - uB.xy + vec2(0., 26.)) / vec2(108., 80.)));
  vec3 c = mix(texture(uTex, uv).rgb, texture(uTex, uv - vec2(190. / 1280., 0.)).rgb, gone), under = texture(uTex, uv + wob * .06).rgb; float l = dot(under, vec3(.3, .59, .11));
  vec3 dry = c * mix(vec3(1), vec3(.96, .8, .94), uB.w);
  vec3 wet = mix(vec3(.05, .02, .16), vec3(.34, .05, .42), smoothstep(.45, .8, l));
  float band = fbm(vec2(p.x * .006, p.y * .055 - uT * .9));
  wet = mix(wet, vec3(.92, .2, .52), step(.58, band)); wet = mix(wet, vec3(1.35, .72, .4), step(.68, band) * smoothstep(900., 200., p.x));
  vec3 o3 = mix(dry, wet, step(0., edge) * uA.a);
  // the lip of the water: a soft swell with a thin line of foam, and two ripples running out from it
  o3 = mix(o3, o3 * vec3(.62, .5, .9), smoothstep(34., 0., -edge) * step(edge, 0.) * uA.a);
  o3 = mix(o3, vec3(1.25, .95, .95), smoothstep(8., 2., abs(edge - 3.)) * (.6 + .4 * smoothstep(.35, .6, n)) * uA.a);
  o3 = mix(o3, vec3(1.3, .42, .74), smoothstep(5., 1., abs(edge - 26. - 14. * n)) * .85 * uA.a);
  o3 = mix(o3, vec3(.55, .9, 1.1), smoothstep(4., 1., abs(edge - 56. - 20. * n)) * .5 * uA.a);
  o = vec4(o3, 1);
}`;

const dusk = (F, t, cam = {}, o = {}) => {
  const { h = 430, sun = 860, star = -1, pull = 0, dark = 0, roll = cam.roll ?? 0 } = o;
  F.sky("DUSK", { t, ...cam, k: roll, a: "#12031f", aa: dark, b: [h, sun, star, pull] });
};
const frames = (t, at, n) => { const f = Math.round(t * 24) - Math.round(at * 24); return f >= 0 && f < n; };
const disc = (x, y, rx, ry = rx, n = 12) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const spark = (P, x, y, r, col) => { P.fill(disc(x, y, r), { col, add: 0.8, soft: r * 1.8, a1: 0.7, wob: 0 }); P.fill(disc(x, y, r * 0.34), { col: [2.4, 2.3, 2.2], soft: r * 0.3, wob: 0 }); };
// every colour drawn through it is burnt toward white-pink by k, the shape staying solid
function lit(P, k) {
  const f = (c) => c && mixc(c, [1.5, 1.05, 1.35], k);
  return {
    fill: (q, o = {}) => P.fill(q, { ...o, col: f(o.col ?? "#000000"), col2: f(o.col2), shade: f(o.shade), rim: f(o.rim), ink: mixc(o.ink ?? "#120d12", "#4a1040", k) }),
    line: (q, w, c, o) => P.line(q, w, f(c), o),
    with: (g, d) => P.with(g, d),
  };
}
// drifting petals of foam and light across the lens
function motes(P, t, n, seed = 0, k = 1) {
  for (let i = 0; i < n; i++) {
    const x = ((hash(i + seed) * 1500 + t * (40 + 90 * hash(i + seed + 2))) % 1500) - 110, y = ((hash(i + seed + 5) * 820 - t * (16 + 40 * hash(i + 8))) % 820 + 820) % 820 - 50, r = (1.6 + 4 * hash(i + seed + 9) ** 2) * k;
    P.fill(disc(x, y + 8 * Math.sin(t * 3 + i), r, r * 0.8, 7), { col: i % 3 === 0 ? [0.6, 1.9, 2] : i % 3 === 1 ? [2, 0.7, 1.3] : [2, 1.6, 1], add: 0.5, soft: r * 0.6, wob: 0 });
  }
}
// an arm coming into the frame, wrist at (x, y) along angle a: sleeve, turned cuff, braid wrist wrap
function arm(P, x, y, a, k, pal, rim) {
  const c = Math.cos(a), s = Math.sin(a), m = (q) => q.map(([u, v, w]) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k, w]), C = pal.coat;
  const sleeve = m([[-900, -170], [-500, -122], [-240, -92], [-60, -58, 1], [-52, 62, 1], [-230, 112], [-420, 176, 1], [-900, 230]]);
  P.fill(sleeve, { col: C.base, ink: T.PAL.hair.deep, inkW: 5, shade: C.dark, shadeW: 60 * k, rim, rimW: 11, rimDir: [0, -1], tex: 0.35 });
  for (const q of [[[-620, -60], [-420, 20], [-300, 110]], [[-400, -90], [-270, -20], [-240, 90]], [[-230, -80], [-160, 0], [-190, 96]]]) P.line(m(q), [0, 15 * k, 0], C.deep, { clip: sleeve });
  P.line(m([[-700, -110], [-420, -84], [-190, -62]]), [0, 16 * k, 0], C.lit, { clip: sleeve });
  P.fill(m([[-150, -92, 1], [-40, -72, 1], [-20, 70, 1], [-140, 104, 1], [-122, 10]]), { col: pal.lining.base, ink: T.PAL.hair.deep, inkW: 5, shade: pal.lining.dark, shadeW: 26 * k, rim, rimW: 7 });
  P.line(m([[-120, -80], [-96, 6], [-116, 90]]), [6 * k, 7 * k, 6 * k], "#f1e3bd");
  const [[bx, by]] = m([[-84, -46]]);
  T.knot(P, bx, by, 17 * k, "#f1e3bd");
}
// a figure in its own coordinates, bent by act(); keys are [time, lean, crouch, hips]
const BODY = { x: 640, foot: 1310, top: -100 };
const bend = (t, keys, o = {}) => act(t, { ...BODY, keys: [[0, 0, 0, 0], ...keys], snap: 4, ...o });
// key poses on twos: [[time, pose]], a pose any nest of numbers; each change snaps across and overshoots a little
const blend = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => blend(v, b[i], u)) : mix(a, b, u));
const keyed = (t, keys) => { const d = twos(t); let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [at, pose, len = 0.2, ease = outBack] = keys[i]; if (d >= at) v = blend(v, pose, ease(ramp(at - 1 / 12, at + len, d))); } return v; };
// a lip of foam torn into hooks along the bases, every one thrown toward angle a and curling the same way
function claws(P, t, bases, a, s, hook = 1) {
  const off = ([x, y], b, r) => [x + Math.cos(b) * r, y + Math.sin(b) * r], q = [];
  bases.forEach((p, i) => {
    const an = a + 0.14 * Math.sin(t * 9 + i * 2), l = s * (50 + 60 * hash(i + 4));
    q.push(off(p, an - 1.5708 * hook, 12 * s), off(p, an - 0.3 * hook, l * 0.65), [...off(p, an + 0.3 * hook, l), 1], off(p, an + 0.12 * hook, l * 0.62), [...off(p, an + 0.9 * hook, l * 0.2), 1]);
  });
  for (let i = bases.length - 1; i >= 0; i--) q.push(off(bases[i], a + 3.1416, 26 * s));
  if (s > 0.15) P.fill(q, { col: "#ffe4d2", ink: "#1a1020", inkW: 4, shade: "#d98ac0", shadeW: 14 * s });
  bases.forEach((p, i) => { const [x, y] = off(p, a + 0.45 * hook, s * (92 + 40 * hash(i + 9))); P.fill(disc(x, y, 6 * s), { col: "#ffe4d2", ink: "#1a1020", inkW: 2 }); });
}
// a figure on the wall, running or braced
const runner = (P, t, x, y, h, dir, who = T.figure, o = {}) => {
  P.fill(disc(x, y + 3, h * 0.17, h * 0.024), { col: "#12031f", a1: 0.6, soft: 7, wob: 0 });
  P.with(T.place(x, y, h), () => P.with(bend(t, [[4.2, 0.05 * dir, 0.03, 0], [5.2, 0.1 * dir, 0, 0], [6.05, 0.03 * dir, 0.05, 0], [6.3, 0.09 * dir, 0, 0], [6.5, 0.02 * dir, 0.05, 0], [6.72, 0.1 * dir, 0, 0]]), () => who(P, { t: twos(t), pose: "run", dir, expr: "call", phase: twos(t) * 10.5 + (dir < 0 ? 1.4 : 0), k: T.inkFor(h), ...o })));
};
// stood at (x, y) and tipped about the feet
const stand = (P, x, y, lean, draw) => { const c = Math.cos(lean), s = Math.sin(lean); P.with((u, v) => [x + (u - x) * c - (v - y) * s, y + (u - x) * s + (v - y) * c], draw); };
const tip = ([u, v], x, y, lean) => { const c = Math.cos(lean), s = Math.sin(lean); return [x + (u - x) * c - (v - y) * s, y + (u - x) * s + (v - y) * c]; };
const flipX = (x, y) => [1280 - x, y];
// an impact frame: solid shapes on white (or white on black) and speed lines out of the crossing
function impact(P, inverse, x, y, shapes) {
  const fg = inverse ? "#ffffff" : "#0a0410", bg = inverse ? "#0a0410" : "#ffffff";
  P.fill([[-600, -600, 1], [1900, -600, 1], [1900, 1400, 1], [-600, 1400, 1]], { col: bg, wob: 0 });
  for (let i = 0; i < 64; i++) {
    const a = ((i + 0.7 * hash(i)) / 64) * 6.2832, r = 400 + 190 * hash(i + 3), half = 0.008 + 0.02 * hash(i + 7) ** 2;
    P.fill([[x + Math.cos(a) * r, y + Math.sin(a) * r * 0.72, 1], [x + Math.cos(a - half) * 1500, y + Math.sin(a - half) * 1500, 1], [x + Math.cos(a + half) * 1500, y + Math.sin(a + half) * 1500, 1]], { col: fg, wob: 0 });
  }
  shapes(fg, bg);
}
const PLAIN = { vig: 0, grain: 0.02, fringe: 0, bloom: 0, sat: 1, knee: 9 };
const solid = (fg) => ({ skin: { base: fg, dark: fg }, coat: { base: fg, dark: fg, deep: fg, lit: fg }, lining: { base: fg, dark: fg, lit: fg } });
// a braced keeper with its own cord run taut from its closed fist to `to` (the loop's point)
function keep(P, t, x, y, h, lean, to, { mirror = false, w = 9, keys = [], reach = [0, 0], ...o } = {}) {
  const pal = mirror ? T.PARTNER : T.PAL, place = T.place(mirror ? 1280 - x : x, y, h), X = mirror ? 1280 - x : x, goal = mirror ? [1280 - to[0], to[1]] : to;
  const A = bend(t, keys), [rx, ry] = reach;
  const arms = [[[650 + rx / 2, 668 + ry / 2], [916 + rx, 640 + ry]], [[902 + rx / 2, 548 + ry / 2], [994 + rx, 598 + ry]]];
  const draw = () => {
    stand(P, X, y, lean, () => P.with(place, () => P.with(A, () => T.figure(P, { t: twos(t), pose: "haul", arms, expr: "grit", link: false, k: T.inkFor(h), wind: 2.2, pal, ...(mirror && { hair: HAIR, side: -1 }), ...o }))));
    T.braid(P, [tip(place(...A(T.HOLD[0] + rx, T.HOLD[1] + ry)), X, y, lean), goal], w, pal.cord, { glow: 0.8 });
    stand(P, X, y, lean, () => P.with(place, () => P.with(A, () => P.with((u, v) => [u + rx, v + ry], () => T.grip(T.weigh(P, T.inkFor(h)), pal.cord, pal)))));
  };
  if (mirror) P.with(flipX, draw); else draw();
}
// the shore beyond the wall
function shore(P, t, dx = 0) {
  H.lighthouse(P, t, 150 + dx, 436, 0.85);
  H.town(P, t, 1300 + dx, 438, 0.62, -1);
  H.boat(P, t, 330 + dx, 446, 0.55, 1); H.boat(P, t, 1010 + dx, 470, 0.8, 3); H.boat(P, t, 215 + dx, 492, 0.95, 5);
  H.gulls(P, t, 430 + dx, 230, 0.9);
}
// the loop's outline with a lead-in from off the frame: the cord that is about to close it
const loopPath = (side, G) => [[640 + side * 1000, 820], [640 + side * 740, 520], [640 + side * 660, 190], ...outline(side, G)];

// the way home: the keeper's outline (figure coordinates) and the pup's (on the plate), walked at even steps from the crown,
// so one unbroken shape can draw itself from the one into the other
const even = (q, n = 72) => {
  const c = curve([...q, q[0]], false, 4), L = [0];
  for (let i = 1; i < c.length; i++) L.push(L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  let j = 1;
  return Array.from({ length: n }, (_, i) => {
    const d = (i / n) * L[L.length - 1];
    while (L[j] < d) j++;
    const u = (d - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]);
    return [mix(c[j - 1][0], c[j][0], u), mix(c[j - 1][1], c[j][1], u)];
  });
};
const KEEPER = even([[640, -70], [790, -20], [870, 140], [830, 300], [806, 390], [900, 450], [1010, 500], [940, 600], [870, 700], [800, 780], [830, 900], [930, 1050], [850, 1110], [870, 1290], [740, 1310], [690, 1100], [640, 940], [590, 1100], [540, 1310], [410, 1300], [440, 1100], [260, 1070], [380, 900], [500, 760], [420, 640], [290, 610], [300, 500], [450, 440], [470, 330], [420, 240], [390, 90], [480, -30]]);
// the keeper's costume as a few lines, figure coordinates
const FADING = [[[500, 200], [600, 80], [760, 110], [800, 230]], [[560, 250], [590, 266], [620, 250]], [[660, 250], [690, 266], [720, 250]], [[522, 380], [640, 430], [760, 380]], [[574, 420], [606, 540], [628, 724]], [[516, 692], [640, 704], [766, 692]], [[516, 752], [640, 772], [764, 752]], [[640, 780], [620, 900], [560, 1040]], [[660, 780], [730, 900], [800, 1000]]];
const HOME = even([[651, 498], [674, 501], [692, 513], [701, 532], [703, 552], [698, 570], [686, 582], [685, 596], [690, 608], [696, 629], [686, 631], [674, 621], [664, 608], [657, 593], [646, 587], [632, 586], [620, 584], [606, 586], [590, 588], [576, 582], [568, 571], [580, 564], [596, 558], [602, 548], [603, 538], [606, 523], [616, 510], [632, 501]]);

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup on the island. Then the tide comes over the ground, and two cords rise out of it
  [0, (F, t) => {
    const flood = smooth(0.75, 1.5, t), z = mix(1, 2.5, smooth(0.9, 2.25, t)), k = smooth(0.8, 1.9, t);
    const cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 22, k), zoom: z };
    F.sky("TIDE", { t, tex: F.plate(t), a: "#000000", aa: flood, b: [PUP[0], PUP[1] + 26, mix(900, 208, outCubic(ramp(0.75, 1.9, t))), flood], ...cam });
    const rise = ramp(1.05, 2.1, t), tight = 1 - 0.3 * inCubic(ramp(1.7, 2.25, t));
    if (rise > 0) F.cels((P) => {
      // each cord is one unbroken line in from past the frame's edge, round in front of the pup, ending clear of its body
      const drawn = (path) => path.map(([x, y]) => [PUP[0] + (x - PUP[0]) * tight + 5 * Math.sin(y * 0.05 + t * 8), FEET + (y - FEET) * tight]);
      [[[-240, 610], [120, 660], [450, 708], [590, 694], [700, 668], [746, 622], [738, 558], [700, 514]], [[1520, 600], [1160, 660], [830, 710], [690, 704], [574, 672], [532, 620], [540, 556], [578, 510]]].forEach((path, j) => {
        const q = H.upTo(drawn(path), rise), col = j ? PINK : AQUA;
        T.braid(P, q, 8, col, { glow: 1 });
        spark(P, ...q[q.length - 1], 9, col);
      });
      const cocoon = inCubic(ramp(1.95, 2.25, t));
      if (cocoon > 0) P.fill(disc(PUP[0], PUP[1], 40 + 70 * cocoon, 46 + 80 * cocoon), { col: [2.2, 1.9, 2], add: 0.7, soft: 60, a1: cocoon, wob: 6 });
    }, cam);
    return { bloom: 1.2 * ramp(0.8, 2.2, t), vig: 0.45 * flood, grain: 0.028 * flood, fringe: 0.012 * flood, sat: 1 + 0.08 * flood, knee: mix(1.05, 0.72, flood) };
  }],
  // the hero stands in the light as a whole shape; then the lens drops to the boots and climbs it as the cords unwind
  [2.25, (F, t) => {
    const whole = t < 2.66, u = smooth(2.8, 3.3, t);
    const roll = whole ? 0.03 : mix(-0.08, -0.04, u), zoom = whole ? 1.03 + 0.1 * (t - 2.25) : mix(1.9, 1.24, u) * (1 + 0.04 * ramp(3.3, 4.1, t));
    const cam = { x: whole ? 640 : mix(600, 648, u), y: whole ? 350 : mix(590, 322, u), zoom, roll };
    dusk(F, t, { x: cam.x, y: whole ? 350 : mix(440, 340, u), zoom: 1 + (zoom - 1) * 0.3 }, { h: 560, sun: 1010, roll });
    // a low lens: the boots swell, the head draws away
    const low = (x, y) => { const k = 1 + (y - 420) * 0.00042; return [640 + (x - 640) * k, y, k]; };
    const open = ramp(2.3, 2.8, t);
    F.cels((P) => {
      H.lighthouse(P, t, 120, 566, 0.7); H.town(P, t, 1330, 566, 0.5, -1);
      const coil = (front) => {
        if (open > 0.96) return;
        for (let j = 0; j < 2; j++) {
          let run = [], last;
          const flush = () => { if (run.length > 2) T.braid(P, run, 15 * (1 - open), j ? PINK : AQUA, { glow: 0.9 }); run = []; };
          for (let i = 0; i <= 70; i++) {
            const v = i / 70, a = v * 17 + j * Math.PI - t * 7, r = 120 + 90 * Math.sin(v * 3.14) + 190 * open;
            const y = 712 - 640 * v - 70 * open + r * 0.34 * Math.sin(a) + 0.34 * r * Math.cos(a) * (j ? -1 : 1);
            // in front below the chest, behind everywhere else; the two share their end points so the strand never breaks
            const q = [640 + r * Math.cos(a), y], mine = (Math.sin(a) > 0 && y >= 430) === front;
            if (v > open && mine) { if (!run.length && last) run.push(last); run.push(q); }
            else { if (run.length) run.push(q); flush(); }
            last = v > open ? q : null;
          }
          flush();
        }
      };
      coil(false);
      H.wall(P, t, { top: 668, k: 1.3, tide: 790 });
      P.with(low, () => P.with(T.place(640, 690, 560), () => {
        const d = twos(t), o = { t: d, expr: "calm", wind: 1 + 1.6 * Math.exp(-Math.max(0, t - 2.6) * 1.6), yaw: keyed(t, [[0, -0.3], [3.42, -0.42], [3.66, 0.2]]), pitch: keyed(t, [[0, 0.12], [3.42, 0.2], [3.66, -0.04]]), shut: 1 - smooth(3.5, 3.66, d), k: T.inkFor(560),
          // holding the cord loose, drawing the hands in, then snapping it taut
          arms: keyed(t, [[0, [[[318, 610], [402, 596]], [[985, 528], [886, 538]]]], [3.42, [[[350, 700], [520, 640]], [[900, 650], [770, 620]]]], [3.66, [[[230, 560], [310, 540]], [[1060, 500], [990, 505]]], 0.16]]) };
        const burnt = t < 2.333 ? 0.85 : t < 2.417 ? 0.4 : 0;
        const Q = burnt > 0 ? lit(P, burnt) : P;
        Q.with(bend(t, [[2.25, 0, 0.09, 0], [2.6, 0, 0, 0], [3.42, -0.05, 0.07, -0.02], [3.68, 0.05, 0, 0.02]], { snap: 3.5 }), () => T.figure(Q, o));
      }));
      coil(true);
      burst(P, t - 2.25, 640, 420, 38, 700, "#ffe6f2", 4);
      motes(P, t, 34);
    }, cam);
    return { flash: frames(t, 2.25, 2) ? 0.9 : 0, flashC: [1, 0.92, 0.96], zoomBlur: whole ? 0.14 * Math.exp(-(t - 2.25) * 9) : 0, bloom: t < 2.42 ? 0.6 : 1 };
  }],
  // the harbour, huge. The star comes down and splits; two small figures, far apart on the wall, start to run
  [4.1, (F, t) => {
    const u = ramp(4.1, 6.0, t), cam = { x: 640, y: mix(318, 350, outCubic(u)), zoom: mix(1.14, 1.02, outCubic(u)) };
    const star = ramp(4.25, 5.85, t);
    dusk(F, t, cam, { h: 430, sun: 640, star });
    F.cels((P) => {
      shore(P, t);
      const water = smooth(4.3, 6.0, t);
      H.wall(P, t, { top: 566, k: 0.9, tide: mix(668, 590, water) });
      H.lamp(P, t, 236, 568, 0.66); H.lamp(P, t, 1052, 568, 0.66, -1);
      H.bollard(P, 420, 568, 0.45); H.bollard(P, 880, 568, 0.45);
      const go = ramp(4.45, 6.1, t) ** 1.3 * 225, x = 215 + go;
      runner(P, t, x, 590, 430, 1); runner(P, t, 1065 - go, 590, 430, -1, partner);
      H.flood(P, t, mix(626, 578, water), { k: 0.8, feet: water > 0.6 ? [[x, 586, 30], [1065 - go, 586, 30]] : [] });
      motes(P, t, 26, 40);
    }, cam);
    // the lens: a dark post and rope close by
    F.cels((P) => { H.bollard(P, 96, 790, 2.6); H.lamp(P, t, 1352, 800, 1.9, -1); }, { x: 640, y: 360 + (cam.y - 350) * 1.6, zoom: 1 + (cam.zoom - 1) * 1.7 });
    return { bloom: 0.85 };
  }],
  // alongside the keeper, running
  [6.0, (F, t) => {
    const cam = { x: 640, y: 352, zoom: 1.07 + 0.04 * (t - 6), roll: -0.075 };
    dusk(F, t, cam, { h: 440, sun: 1060, star: 0.93 });
    F.cels((P) => {
      H.town(P, t, 1500 - (t - 6) * 260, 448, 0.7, -1);
      H.wall(P, t, { top: 566, scroll: t * 820, k: 1.3, tide: 640 });
      const x = mix(380, 800, ramp(6, 6.45, t));
      runner(P, t, x, 596, 530, 1, T.figure, { yaw: 0.42 });
      H.flood(P, t, 590, { scroll: t * 1500, k: 1, feet: [[x + 48, 592, 74]] });
      motes(P, t * 5, 40, 7, 1.3);
    }, cam);
    F.cels((P) => { for (let i = 0; i < 2; i++) H.bollard(P, 1900 - (((t - 6) * 2500 + i * 1100) % 2300), 770, 2.4); }, { roll: -0.075 });
    F.sky("SPEED", { t, a: "#ffd9e8", aa: 0.42, b: [860, 340, 0.62, 0], blend: "over" });
    return { bloom: 0.8, bars: 0.075 };
  }],
  // alongside the other one, running back the way the keeper came
  [6.45, (F, t) => {
    const cam = { x: 640, y: 352, zoom: 1.07 + 0.04 * (t - 6.45), roll: 0.075 };
    dusk(F, t, cam, { h: 440, sun: 230, star: 0.98 });
    F.cels((P) => {
      H.lighthouse(P, t, 1100 + (t - 6.45) * 250, 448, 0.9);
      H.wall(P, t, { top: 566, scroll: -t * 820, k: 1.3, tide: 640 });
      const x = mix(900, 480, ramp(6.45, 6.9, t));
      runner(P, t, x, 596, 530, -1, partner, { yaw: 0.42 });
      H.flood(P, t, 588, { scroll: -t * 1500, k: 1, feet: [[x - 48, 590, 74]] });
      motes(P, -t * 5 + 90, 40, 70, 1.3);
    }, cam);
    F.cels((P) => { for (let i = 0; i < 2; i++) H.bollard(P, -600 + (((t - 6.45) * 2500 + i * 1100) % 2300), 770, 2.4); }, { roll: 0.075 });
    F.sky("SPEED", { t, a: "#ffd9e8", aa: 0.42, b: [420, 340, 0.62, 0], blend: "over" });
    return { bloom: 0.8, bars: 0.075 };
  }],
  // they reach each other, a hand apart; then the tide gets between them and drags them off
  [6.9, (F, t) => {
    const a = t - 6.9, come = 1 - outCubic(ramp(6.9, 7.2, t)), part = smooth(7.42, 7.72, t), back = 190 * come + 150 * part;
    const cam = { x: 640, y: 360, zoom: 1.0 + 0.07 * a, roll: -0.03 };
    dusk(F, t, { x: 640, y: 350, zoom: 1.2 }, { h: 470, sun: 640, star: 1, pull: part, roll: -0.03 });
    F.cels((P) => {
      shore(P, t);
      H.wall(P, t, { top: 626, k: 1.2, tide: 716 - 70 * part });
      H.surge(P, t, outBack(ramp(7.24, 7.55, t)));
      // not a mirror: the keeper throws its whole weight in and tips its head, the other holds back with a hand trailing
      const xl = 276 - back, xr = 312 - back, ll = 0.13 - 0.24 * part, lr = 0.01 - 0.14 * part;
      const Al = bend(t, [[6.95, 0.07, 0.02, 0.02], [7.32, -0.13, 0.07, -0.04], [7.58, -0.05, 0.02, -0.01]], { snap: 5 }), Ar = bend(t, [[7.0, 0.05, 0.03, 0], [7.36, -0.15, 0.04, -0.03], [7.62, -0.07, 0.02, -0.01]], { snap: 5 });
      const [ax, ay] = T.place(0, 910, 880)(...Al(1032, 548)), [bx, by] = T.place(0, 910, 880)(...Ar(1032, 548));
      const wl = tip([xl + ax, ay], xl, 910, ll), [ux, uy] = tip([xr + bx, by], xr, 910, lr), wr = [1280 - ux, uy];
      const joined = wr[0] - wl[0] < 190;
      const o = { t: twos(t), expr: a < 0.4 ? "call" : "grit", wind: 1.2 + 1.8 * part, clasp: joined, k: T.inkFor(880) };
      stand(P, xl, 910, ll, () => P.with(T.place(xl, 910, 880), () => P.with(Al, () => T.figure(P, { ...o, pose: "meet", yaw: 0.42, roll: 0.14 - 0.2 * part }))));
      P.with(flipX, () => stand(P, xr, 910, lr, () => P.with(T.place(xr, 910, 880), () => P.with(Ar, () => T.figure(P, { ...o, pose: "trail", yaw: 0.22, roll: -0.07, pal: T.PARTNER, hair: HAIR, side: -1 })))));
      if (joined) clasp(P, wl, wr, 1.75);
      H.flood(P, t, mix(668, 606, smooth(6.9, 7.6, t)), { k: 1.2 });
      const crest = outBack(ramp(7.27, 7.55, t));
      if (crest > 0) {
        const cx = (wl[0] + wr[0]) / 2, up = (x, h) => [cx + x * (0.8 + 0.2 * crest), 700 - h * crest, 1];
        // rounded troughs, tips thrown outward: the sea's own colour, with foam along every edge that faces up
        const sheet = [[cx - 230, 720, 1], ...[[-222, 118, 1], [-160, 62], [-132, 96], [-118, 168, 1], [-84, 100], [-52, 72], [-30, 150, 1], [0, 92], [24, 82], [58, 182, 1], [70, 112], [112, 70], [172, 140, 1], [158, 74], [192, 58], [236, 100, 1]].map(([x, h, c]) => { const [X, Y] = up(x, h); return c ? [X, Y, 1] : [X, Y]; }), [cx + 230, 720, 1]];
        P.fill(sheet, { col: "#a23aa6", ink: "#1a1020", inkW: 5, shade: "#4a1670", shadeW: 40, rim: "#ffe4d2", rimW: 20, rimDir: [0, -1] });
      }
      H.spray(P, t - 7.28, 640, 720, 1.5, 60, 17);
      motes(P, t * (1 + 3 * part), 34, 60, 1.3);
    }, cam);
    return { bars: 0.075, bloom: 0.9, zoomBlur: frames(t, 7.3, 2) ? 0.03 : 0, zoomAt: [0.52, 0.36] };
  }],
  // her eyes; then its eyes
  [7.7, (F, t) => {
    const cam = { x: mix(668, 640, outCubic((t - 7.7) / 0.5)), y: 276, zoom: 2.2 + 0.2 * (t - 7.7), roll: 0.06 };
    dusk(F, t, { x: 700 + 60 * (t - 7.7), y: 330, zoom: 1.7 }, { h: 420, sun: 300, roll: 0.06 });
    F.cels((P) => P.with(bend(t, [[7.7, -0.04, 0.05, 0], [7.92, 0.05, 0, 0]], { foot: 560, top: 0, breath: 2, snap: 5 }), () => partnerHead(P, { t: twos(t), expr: "power", wind: 2.4, rim: "#ff8ec0", look: [-3 * smooth(7.85, 7.95, t), 0] })), cam);
    F.cels((P) => motes(P, t * 3, 22, 11, 1.5));
    return { bars: 0.13, bloom: 0.65 };
  }],
  [8.15, (F, t) => {
    const cam = { x: mix(612, 640, outCubic((t - 8.15) / 0.5)), y: 274, zoom: 2.22 + 0.24 * (t - 8.15), roll: -0.06 };
    dusk(F, t, { x: 560 - 60 * (t - 8.15), y: 330, zoom: 1.7 }, { h: 420, sun: 980, roll: -0.06 });
    F.cels((P) => P.with(bend(t, [[8.15, 0.04, 0.05, 0], [8.42, -0.05, 0, 0]], { foot: 560, top: 0, breath: 2, snap: 5 }), () => T.head(P, { t: twos(t), expr: "power", glow: 1 + 0.8 * smooth(8.45, 8.65, t), wind: 2.4, look: [3 * smooth(8.3, 8.4, t), 0] })), cam);
    F.cels((P) => motes(P, -t * 3, 22, 31, 1.5));
    return { bars: 0.13, bloom: 0.75 };
  }],
  // the swing: wound back low across the body, one smeared drawing, the release up and out
  [8.65, (F, t) => {
    const a = t - 8.65, cam = { x: 640 + 50 * smooth(8.86, 9.02, t), y: 360, zoom: 1.02 + 0.08 * a, roll: keyed(t, [[0, 0.03], [8.92, -0.07]]) };
    dusk(F, t, { x: cam.x, y: cam.y, zoom: 1.25 }, { h: 560, sun: 1040, dark: 0.14, roll: cam.roll });
    F.cels((P) => {
      shore(P, t);
      H.wall(P, t, { top: 640, k: 1.2, tide: 730 });
      const h = 820, place = T.place(490, 940, h), smear = frames(t, 8.875, 2), out = t >= 8.958;
      const BACK = [[[320, 470], [260, 330]], [[690, 690], [440, 650]]], HIT = [[[420, 690], [330, 800]], [[1000, 520], [1180, 370]]], PAST = [[[400, 680], [300, 760]], [[1010, 500], [1190, 430]]];
      const arms = out ? keyed(t, [[0, HIT], [9.0, PAST]]) : smear ? HIT : t < 8.708 ? [[[360, 590], [430, 560]], [[950, 540], [880, 560]]] : t < 8.792 ? BACK : [[[330, 440], [300, 290]], [[650, 710], [384, 668]]];
      const A = bend(t, [[8.72, -0.12, 0.09, -0.04], [8.9, 0.15, 0.01, 0.05]], { snap: 5, coil: 0, lag: 0 });
      if (out) {
        // the cords start in the fist, wherever the arm has carried it
        const [e, w] = arms[1], an = Math.atan2(w[1] - e[1], w[0] - e[0]), [hx, hy] = place(...A(w[0] + 40 * Math.cos(an), w[1] + 40 * Math.sin(an))), u = outCubic(ramp(8.94, 9.08, t));
        for (const [col, q] of [[AQUA, [[hx, hy], [hx + 190, hy - 120], [hx + 330, hy - 20], [1500, 120]]], [PINK, [[1450, 640], [1120, 520], [hx + 250, hy + 60], [hx + 130, hy - 90]]]]) { const r = H.upTo(q, u); T.braid(P, r, 26, col); spark(P, ...r[r.length - 1], 30, col); }
        burst(P, t - 8.95, hx, hy, 26, 520, "#e8fdff", 9);
      }
      P.with(place, () => P.with(A, () => {
        T.figure(P, { t: twos(t), pose: "reach", arms, shut2: true, link: t < 8.875, expr: out ? "shout" : "power", glow: 1, yaw: out ? 0.06 : -0.16, pitch: out ? -0.02 : 0.1, wind: out ? 2.6 : 1.4, k: T.inkFor(h) });
        if (smear) {
          // the arc the fist has just travelled
          const arc = [[540, 668], [700, 725], [900, 690], [1070, 560], [1190, 390]];
          P.line(arc, [0, 14, 46, 74, 60], T.PAL.coat.base, { a1: 0.85 });
          for (const [dy, w, c] of [[-44, 13, "#ffd25c"], [-12, 9, "#fff6e6"], [34, 15, "#b0520f"], [56, 8, "#2fe6f2"]]) P.line(arc.map(([x, y]) => [x + dy * 0.4, y + dy]), [0, w * 0.5, w, w, 0], c);
          // where the fist has been: smears with no outline, thinning away
          P.line([[600, 690], [700, 726], [800, 724]], [0, 74, 0], T.PAL.skin.base, { a1: 0.45 });
          P.line([[880, 704], [975, 650], [1050, 578]], [0, 92, 0], T.PAL.skin.base, { a1: 0.7 });
        }
      }));
      H.flood(P, t, 690, { k: 1.1 });
      motes(P, t * 3, 30, 55, 1.4);
    }, cam);
    if (t >= 8.875) F.sky("SPEED", { t, a: "#ffffff", aa: 0.6, b: [780, 400, 0.5, 0], blend: "over" });
    return { bars: 0.075, bloom: 1 };
  }],
  // the hand follows through and the cords leave it
  [9.08, (F, t) => {
    const a = t - 8.65, throwT = ramp(8.9, 9.5, t), push = outBack(ramp(8.65, 8.95, twos(t, 24)));
    const cam = { x: 640 + 40 * throwT, y: 360 - 16 * throwT, zoom: 1.06 + 0.07 * a, roll: -0.04 };
    dusk(F, t, { x: cam.x, y: cam.y, zoom: 1.25 }, { h: 560, sun: 1040, dark: 0.12, roll: -0.04 });
    F.cels((P) => {
      const hx = mix(150, 395, push), hy = mix(700, 418, push), flies = outCubic(throwT);
      // behind the hand: the other one's pink cord sweeps in from their side and round the top of the frame
      if (flies > 0) T.braid(P, H.upTo([[1420, 600], [1110, 580], [870, 480], [770, 310], [850, 140], [1040, 80], [1200, 180], [1200, 350], [1060, 440], [920, 360], [900, 200], [1000, 40], [1140, -80]], flies), 30, PINK);
      // after the release the wrist carries through, snaps back and sags as the fingers come in
      const late = Math.max(0, twos(t) - 8.9), swing = t > 8.9 ? 0.46 * Math.exp(-late * 3) * Math.sin(late * 15) : 0, sag = smooth(9.08, 9.5, twos(t));
      const turn = -0.62 + swing + 0.4 * sag, px = hx + 36 + 46 * sag, py = hy - 24 + 34 * sag, c = Math.cos(turn) * 2.7, n = Math.sin(turn) * 2.7;
      const local = (u, v) => [px + u * c - v * n, py + u * n + v * c], lead = local(86, 34);
      // the cord that has left the hand runs on behind its digits
      if (flies > 0) {
        const path = [local(30, 39), lead, local(132, 10), [890, 410], [1060, 500], [1150, 340], [900, 160], [560, 120], [250, 210], [-90, 90]], q = H.upTo(path, flies);
        T.braid(P, q, 36, AQUA);
        spark(P, ...q[q.length - 1], 40 * (1 - throwT * 0.5), AQUA);
      }
      arm(P, hx - 34 + 30 * sag, hy + 22 + 22 * sag, -0.54 + swing * 0.3 + 0.12 * sag, 1.12, T.PAL, "#ff9a5c");
      const held = () => T.braid(P, [local(-60, 22), local(-24, 40), local(6, 45), local(44, 40), lead], 24, AQUA, { glow: 0.3 });
      T.openHand(P, px, py, turn, 1, 2.7, T.PAL, { curl: 0.2 * smooth(9, 9.15, twos(t)) + 0.7 * smooth(9.12, 9.55, twos(t)), held });
      for (const d of [-40, 6]) T.braid(P, [[hx - 66 + d, hy - 42], [hx - 20 + d, hy + 16], [hx - 4 + d, hy + 92]], 24, AQUA, { glow: 0.6 });
      burst(P, t - 8.9, hx + 70, hy - 50, 30, 620, "#e8fdff", 9);
      motes(P, t * 4, 30, 55, 1.4);
    }, cam);
    if (t > 8.9) F.sky("SPEED", { t, a: "#ffffff", aa: 0.75 * (1 - ramp(9.05, 9.5, t)), b: [720, 330, 0.34, 0], blend: "over" });
    return { bars: 0.075, zoomBlur: 0.12 * Math.exp(-Math.max(0, t - 8.9) * 8) * (t > 8.9), zoomAt: [0.56, 0.55], bloom: 1 };
  }],
  // both cords cross the whole frame, close their loops through one another, and lock
  [9.55, (F, t) => {
    const hit = 10.33, u = ramp(9.55, hit, t) ** 0.75, after = Math.max(0, t - hit), cam = { x: 640, y: 352, zoom: t < hit ? mix(1.0, 1.06, u) : 1.1 - 0.05 * outCubic(after * 4), roll: mix(0.09, -0.05, outCubic(ramp(9.55, 10.6, t))) };
    dusk(F, t, { x: 640, y: 340, zoom: 1.3 }, { h: 600, sun: 640, star: 1, dark: 0.2 * smooth(9.55, 10.2, t), roll: cam.roll });
    const rung = twos(after), kick = Math.exp(-rung * 3.2) * Math.sin(rung * 19);
    const G = { l: [132 - 34 * kick, 366 + 30 * kick], r: [1150 + 34 * kick, 316 - 26 * kick], H: 172 + 34 * kick, d: 90 - 14 * kick, bite: 0.6, w: 30 };
    if (frames(t, hit, 3)) {
      F.cels((P) => impact(P, frames(t, hit + 2 / 24, 1), 640, 341, (fg, bg) => {
        flat(P, { ...G, w: 34, t, hit: 0 }, fg, bg);
        P.line([G.l, [20, 450], [-180, 620]], [30, 30], fg); P.line([G.r, [1270, 240], [1450, 60]], [30, 30], fg);
      }), cam);
      return { ...PLAIN, bars: 0.075 };
    }
    F.cels((P) => {
      // the cords' slack, wound round the edges of the frame
      T.braid(P, H.upTo([[-120, 120], [300, 10], [700, 60], [1100, -10], [1400, 160]], u * 1.4), 22, PINK, { glow: 0.5 });
      T.braid(P, H.upTo([[1400, 610], [1000, 720], [560, 660], [180, 730], [-120, 560]], u * 1.4), 22, AQUA, { glow: 0.5 });
      if (t < hit) {
        for (const [side, col] of [[1, PINK], [-1, AQUA]]) { const q = H.upTo(loopPath(side, G), 0.48 + 0.52 * u); T.braid(P, q, mix(52, 30, u), col); spark(P, ...q[q.length - 1], mix(62, 44, u), col); }
      } else {
        T.braid(P, [G.l, [20, 450], [-180, 620]], 24, AQUA); T.braid(P, [G.r, [1270, 240], [1450, 60]], 24, PINK);
        linked(P, { ...G, w: 34, t, hit: after });
        burst(P, after, 640, 336, 46, 760, "#ffffff", 13);
      }
      motes(P, t * 2, 30, 90, 1.3);
    }, cam);
    if (t < hit) F.sky("SPEED", { t, a: "#ffd0ea", aa: 0.6 * u, b: [640, 336, 0.6, 0], blend: "over" });
    return { flash: frames(t, hit + 3 / 24, 1) ? 0.85 : 0, flashC: [1, 0.9, 0.95], zoomBlur: 0.16 * Math.exp(-after * 9) * (t >= hit), zoomAt: [0.5, 0.53], bloom: 1.05, bars: 0.075 };
  }],
  // one beat of stillness: the knot hangs over the sea, the sun inside it, a keeper at each end
  [10.65, (F, t) => {
    const a = t - 10.65, cam = { x: 640, y: 356 - 6 * a, zoom: 1.02 + 0.025 * a };
    dusk(F, t * 0.3, cam, { h: 505, sun: 640, star: 1 });
    F.cels((P) => {
      shore(P, t * 0.3, 0);
      H.wall(P, t * 0.3, { top: 612, k: 0.8, tide: 690 });
      const G = { l: [352, 306], r: [928, 292], H: 108, d: 56, bite: 0.55, w: 18, t: twos(t), glow: 0.7, hit: t - 10.33 };
      linked(P, G);
      const rest = [[10.75, -0.05, 0.05, -0.02], [11.3, 0.02, 0.01, 0]];
      keep(P, t, 176, 616, 286, -0.17, G.l, { w: 12, expr: "calm", t: 0.02 * a, keys: rest });
      keep(P, t, 1104, 616, 286, -0.17, G.r, { w: 12, expr: "calm", mirror: true, keys: rest, wind: 0.8 });
      H.flood(P, t, mix(586, 572, ramp(10.65, 11.8, t)), { k: 0.7, feet: [[176, mix(586, 572, ramp(10.65, 11.8, t)), 24], [1104, mix(586, 572, ramp(10.65, 11.8, t)), 24]] });
      motes(P, t * 0.4, 30, 120);
    }, cam);
    return { bloom: 0.9, bars: 0.075 * (1 - ramp(11.6, 11.8, t)) };
  }],
  // the sea takes hold. Over the keeper's shoulder: the knot, and past it the other one being dragged away, both cords bar-tight
  [11.8, (F, t) => {
    const a = t - 11.8, up = outBack(ramp(11.8, 12.5, t)), crash = 12.55, away = outCubic(a / 1.7);
    const cam = { x: 640 + 10 * a, y: 356 - 6 * a, zoom: 1.08 - 0.05 * outCubic(a / 1.4), roll: -0.06 + 0.025 * a };
    dusk(F, t, cam, { h: 440, sun: 700, star: 1, pull: ramp(11.8, 12.2, t), dark: 0.14, roll: cam.roll });
    F.cels((P) => {
      H.wave(P, t, 560 - 20 * a, 566, 0.62, 1, up * 0.85, 4); H.wave(P, t, 1400 - 70 * a, 660, 1.5, -1, up, 2);
      H.wall(P, t, { top: 626, k: 0.85, tide: 690 - 50 * up });
      const tug = smooth(11.8, 11.95, t), jerk = outCubic(ramp(crash, crash + 0.3, t)), px = 1040 + 84 * away + 52 * jerk, ph = 430 - 80 * away;
      // the keeper's fist: yanked out, hauled back, yanked again, hauled with all of it
      const hand = keyed(t, [[0, [1008, 410]], [11.88, [1110, 372]], [12.167, [920, 486], 0.17, clamp], [12.56, [1096, 396]], [12.82, [890, 500]], [13.2, [872, 512]]]);
      const tow = hand[0] - 1008, G = { l: [550 + tow * 0.45, 372 + (hand[1] - 410) * 0.3 + 6 * Math.sin(t * 57)], r: [920 + 36 * away, 392], H: 136 - 34 * tug, d: 50, bite: 0.7 + 0.25 * tug, pull: 0.35 + 0.45 * away, w: 23, t: twos(t, 24), glow: 1.1, hit: t >= crash ? t - crash : a };
      // the shadow of the water behind them both, until it breaks on the link and parts; ropes and partner stay lit in front
      const over = up * (1 - smooth(crash, crash + 0.35, t));
      if (over > 0) P.fill([[330, -200], [1500, -200], [1500, 760], [930, 760], [760, 380]], { col: "#14052e", a1: 0.34 * over, soft: 90, wob: 0 });
      if (up > 0.3 && t < crash + 0.1) claws(P, t, [[150, -446], [268, -410], [352, -330], [390, -232]].map(([u, v]) => [1470 - 70 * a - u * 1.5, 626 + v * 1.5 * up]), 2.6, 1.2 * Math.min(1, up), -1);
      linked(P, G);
      keep(P, t, px, 648, ph, -0.22, G.r, { w: 14, mirror: true, rim: "#ffd27a", keys: [[11.9, 0.14, 0, 0.04], [12.2, -0.08, 0.09, -0.03], [12.58, 0.18, 0.04, 0.05], [12.95, -0.04, 0.1, -0.02]], reach: keyed(t, [[0, [0, 0]], [11.92, [90, -40]], [12.167, [-60, 40], 0.17, clamp], [12.58, [120, -50]], [12.95, [-20, 30]]]) });
      H.flood(P, t, 604 - 34 * up, { feet: [[px, 606 - 34 * up, 44]] });
      // the wake its boots leave as it is dragged
      for (const d of [-8, 14, 34]) P.line([[px - 46, 630 + d * 0.5], [px - 120 - 60 * jerk, 628 + d], [px - 210 - 120 * jerk, 636 + d * 1.3]], [8, 5, 0], "#ffe4d2", { a1: tug });
      // the keeper, near: its back to us, the cord going out from its fist
      const x = 214 - 40 * away - 44 * jerk, h = 1040, place = T.place(x, 1130, h);
      const A = bend(t, [[11.86, 0.09, 0, 0.03], [12.06, -0.01, 0.045, 0], [12.22, -0.09, 0.08, -0.04], [12.56, 0.08, 0.01, 0.03], [12.82, -0.12, 0.09, -0.05]], { snap: 5, body: 0.5 });
      stand(P, x, 1130, -0.05, () => P.with(place, () => P.with(A, () => rear(P, { t: twos(t), hand, k: T.inkFor(h), wind: 1.8, nod: keyed(t, [[0, 0], [11.9, 0.12], [12.167, -0.08, 0.17, clamp], [12.58, 0.14], [12.85, -0.06]]), watch: true }))));
      const from = tip(place(...A(hand[0] + 30, hand[1])), x, 1130, -0.05);
      T.braid(P, [from, [(from[0] + G.l[0]) / 2, (from[1] + G.l[1]) / 2 + 11 * Math.sin(twos(t, 24) * 76)], G.l], 19, AQUA, { glow: 0.9 });
      stand(P, x, 1130, -0.05, () => P.with(place, () => P.with(A, () => rearFist(P, { hand, k: T.inkFor(h) }))));
      const broke = t - crash;
      if (broke >= 0 && broke < 0.25) for (let i = 0; i < 22; i++) {
        const an = (i / 22) * 6.2832 + 0.2 * hash(i + 2), r = 215 + 340 * broke + 60 * hash(i + 5), long = (50 + 80 * hash(i + 8)) * (1 - 2 * broke), w = 5 + 5 * hash(i + 3);
        const at = (d) => [735 + Math.cos(an) * d * 1.25, 400 + Math.sin(an) * d * 0.85];
        P.line([at(r), at(r + long * 0.6), at(r + long)], [0, w * 0.6, w], i % 3 ? "#ffe4d2" : "#ff9ad0");
        P.fill(disc(...at(r + long + 24 + 30 * hash(i)), 3 + 4 * hash(i + 11)), { col: "#ffe4d2", wob: 0 });
      }
      H.spray(P, t - crash, 640, 660, 1.15, 40, 3); H.spray(P, t - crash, 1240, 650, 1.15, 40, 60);
      motes(P, t * 6, 50, 150, 1.4);
    }, cam);
    if (a < 0.5) F.sky("SPEED", { t, a: "#ffffff", aa: 0.6 * (1 - ramp(0.1, 0.5, a)), b: [710, 380, 0.6, 0], blend: "over" });
    return { zoomBlur: a < 1 / 12 ? 0.03 : 0, zoomAt: [0.55, 0.55], bloom: 1.05 };
  }],
  // the keeper, hauling with everything it has
  [13.5, (F, t) => {
    const a = t - 13.5, heave = inCubic(ramp(13.5, 14.45, t)), cam = { x: 600, y: 424 + 6 * a, zoom: 0.82 + 0.1 * a, roll: 0.1 };
    dusk(F, t, { x: 640, y: 350, zoom: 1.35 }, { h: 500, sun: 1010, pull: 1, dark: 0.16, roll: 0.1 });
    F.cels((P) => H.wave(P, t, 120, 800, 1.25, 1, 1, 5), { roll: 0.1 });
    F.cels((P) => {
      const GIVE = [[[520, 700], [660, 650]], [[1040, 500], [1110, 520]]], DIP = [[[390, 730], [500, 700]], [[960, 640], [880, 660]]], HEAVE = [[[210, 540], [330, 540]], [[910, 600], [700, 556]]];
      const shiver = (t > 14.05 ? 7 : 0) * Math.sin(twos(t, 24) * 80) * heave;
      const arms = keyed(t, [[0, GIVE], [13.75, DIP], [14.02, HEAVE, 0.18]]).map((arm, i) => arm.map(([x, y]) => [x + (i ? -shiver : shiver), y]));
      // the one smeared drawing, where the fists travel fastest
      if (frames(t, 13.958, 2)) for (const [dy, w] of [[-30, 26], [8, 40], [44, 20]]) P.line([[880, 640 + dy], [640, 580 + dy], [380, 545 + dy]], [0, w, 0], "#fff1da", { a1: 0.85 });
      P.with(bend(t, [[13.35, 0.08, 0.02, 0.02], [13.75, 0.03, 0.09, 0], [14.02, -0.11, 0.03, -0.04], [14.3, -0.13, 0.05, -0.05]], { snap: 4.5 }), () =>
        T.figure(P, { t: twos(t), arms, expr: "shout", glow: 0.75, yaw: keyed(t, [[0, 0.25], [13.75, 0.05], [14.02, -0.3]]), pitch: keyed(t, [[0, -0.04], [13.75, 0.22], [14.02, -0.08]]), roll: keyed(t, [[0, 0.06], [13.75, -0.02], [14.02, -0.13]]), wind: 2.6 }));
      motes(P, t * 7, 46, 200, 1.6);
    }, cam);
    F.sky("SPEED", { t, a: "#ff8ec0", aa: 0.55, b: [600, 300, 0.66, 0], blend: "over" });
    return { bars: 0.11, bloom: 1.05 };
  }],
  // the knot itself, both pulls on it at once, seen from low beside the keeper's fist. Strands go; the link does not
  [14.45, (F, t) => {
    const hit = 14.96, a = t - 14.45, after = Math.max(0, t - hit), strain = inCubic(ramp(14.45, hit, t)), held = smooth(hit + 0.08, hit + 0.4, t);
    const tremble = (1 - held) * 7 * strain * Math.sin(t * 75);
    const cam = { x: 640 + tremble, y: 356, zoom: mix(1.02, 1.1, strain) - 0.07 * outCubic(after * 3) + 0.03 * after, roll: -0.04 };
    const rung = twos(after), kick = Math.exp(-rung * 3) * Math.sin(rung * 17);
    const out = 30 * strain - 16 * outBack(ramp(hit, hit + 0.3, t)) + 10 * after + 24 * kick;
    const G = { l: [236 - out, 540 + 0.5 * out], r: [1086 + out, 226 - 0.4 * out], H: mix(158, 122, strain) + 10 * held + 30 * kick, d: mix(84, 68, strain), bite: mix(0.7, 1, strain), pull: 0.25 * strain, depth: [1.5, 0.6], w: 31, t: twos(t, 24), glow: mix(1.2, 0.6, held), hit: t >= hit ? after : -1, snap: t >= hit ? after : -1 };
    const [lx, ly] = G.l, [rx, ry] = G.r, tilt = Math.atan2(ry - ly, rx - lx);
    const hands = (P, near, far) => {
      arm(P, lx - 34, ly + 20, tilt * 0.8, 1.4, near, "#ff9a5c");
      T.fist(P, lx - 12, ly + 6, tilt, 1, 3.5, near);
      P.with(flipX, () => { arm(P, 1280 - rx - 16, ry + 4, 0.12, 0.46, far, "#ff77b0"); T.fist(P, 1280 - rx - 6, ry, 0.12, 1, 1.25, far); });
    };
    if (frames(t, hit, 2)) {
      F.cels((P) => impact(P, frames(t, hit + 1 / 24, 1), 690, 382, (fg, bg) => { flat(P, G, fg, bg); hands(P, solid(fg), solid(fg)); }), cam);
      return { ...PLAIN, bars: 0.11 };
    }
    dusk(F, t, { x: 640, y: 320, zoom: 1.4 }, { h: 560, sun: 760, star: 1, pull: 1 - held, dark: mix(0.3, 0.05, held), roll: -0.04 });
    F.cels((P) => {
      linked(P, G);
      hands(P, T.PAL, T.PARTNER);
      for (const [p, d, col, k] of [[G.l, -1, AQUA, 1.6], [G.r, 1, PINK, 0.6]]) {
        for (const dx of [-30, 14]) T.braid(P, [[p[0] + (dx - 14) * k, p[1] - 96 * k], [p[0] + (dx + 8) * k, p[1]], [p[0] + (dx - 10) * k, p[1] + 94 * k]], 24 * k, col, { glow: 0.4 });
        const swing = 16 * Math.sin(twos(t) * 8 + d) + 130 * kick * d;
        T.tail(P, [[p[0], p[1] + 74 * k], [p[0] + d * 60 * k + swing * 0.5 * k, p[1] + (180 + 14 * Math.sin(t * 9)) * k], [p[0] + d * 20 + swing * 1.6 * k, p[1] + (300 - Math.abs(swing) * 0.4) * k]], 20 * k, col);
      }
      burst(P, after, 690, 382, 40, 700, "#fff4fb", 21);
      motes(P, t * (held < 0.5 ? 6 : 1), 44, 250, 1.5);
    }, cam);
    if (a > 0.1 && t < hit) F.sky("SPEED", { t, a: "#ffffff", aa: 0.7 * strain, b: [690, 382, 0.62, 0], blend: "over" });
    return { flash: frames(t, hit + 2 / 24, 1) ? 0.8 : 0, flashC: [1, 0.92, 0.96], zoomBlur: 0.12 * Math.exp(-after * 9) * (t >= hit), bloom: 1.1, bars: 0.11 };
  }],
  // after. The sea lies down; seen from behind, two shapes and the knot between them against the sun
  [15.55, (F, t) => {
    const a = t - 15.55, cam = { x: 640, y: mix(368, 346, outCubic(a / 1.2)), zoom: mix(1.13, 1.04, outCubic(a / 1.2)) };
    dusk(F, t, cam, { h: 462, sun: 640, star: 1 });
    F.cels((P) => {
      H.lighthouse(P, t, 132, 468, 0.8); H.town(P, t, 1330, 470, 0.55, -1); H.boat(P, t, 360, 486, 0.7, 2); H.boat(P, t, 935, 500, 0.85, 6);
      H.gulls(P, t, 800, 200, 1);
      H.wall(P, t, { top: 640, k: 1.1, tide: 724 });
      H.lamp(P, t, 92, 644, 1.05); H.lamp(P, t, 1188, 644, 1.05, -1);
      const close = smooth(15.6, 16.34, t), h = 480, y = 652, x = 392, lean = 0.05 + 0.13 * close, hand = [1000, 596], place = T.place(x, y, h), k = T.inkFor(h);
      const grip = tip(place(hand[0] + 34, hand[1]), x, y, lean), bob = 3 * Math.sin(t * 2) + 14 * Math.exp(-a * 2.5) * Math.sin(twos(t) * 13);
      const G = { l: [grip[0] + 16, grip[1] + bob], r: [1264 - grip[0], grip[1] + bob], H: 48 + 7 * Math.sin(twos(t) * 6), d: 28, bite: 0.45, w: 10, t, glow: 0.55 };
      const turned = smooth(15.78, 16.02, twos(t));
      linked(P, G);
      for (const [who, side, col, to] of [[T.PAL, 1, AQUA, G.l], [T.PARTNER, -1, PINK, [1280 - G.r[0], G.r[1]]]]) {
        const A = bend(t, side > 0 ? [[15.55, -0.05, 0.05, -0.02], [16.0, 0.06, 0.01, 0.02]] : [[15.6, -0.04, 0.04, -0.02], [16.1, 0.05, 0.01, 0.02]], { breath: 2.2, snap: 3 });
        const both = () => {
          stand(P, x, y, lean, () => P.with(place, () => P.with(A, () => rear(P, { t: twos(t) + (side < 0 ? 1.4 : 0), who, hand, k, side, wind: 1.9, nod: mix(-0.1, side > 0 ? 0.2 : 0.15, turned), watch: turned > 0.5 && "soft" }))));
          T.braid(P, [tip(place(...A(hand[0] + 34, hand[1])), x, y, lean), to], 7, col, { glow: 0.8 });
          stand(P, x, y, lean, () => P.with(place, () => P.with(A, () => rearFist(P, { hand, who, k }))));
        };
        if (side < 0) P.with(flipX, both); else both();
      }
      motes(P, t, 36, 300);
    }, cam);
    return { bloom: 1, flash: 0.75 * ramp(16.26, 16.35, t), flashC: [1, 0.82, 0.78] };
  }],
  // the tide goes out. The keeper burns down to light on the pup's own spot, the cords slip off, and there is the pup
  [16.35, (F, t) => {
    const a = t - 16.35, ebb = ramp(16.45, 17.45, t), out = smooth(17.0, 17.75, t);
    const cam = { x: mix(PUP[0], 640, out), y: mix(PUP[1] - 118, 360, out), zoom: mix(1.9, 1, out) };
    const wet = 1 - smooth(17.3, 17.75, t);
    F.sky("TIDE", { t, tex: t < 17.45 ? F.plate(t) : F.plates[0], a: t < 17.3 ? "#ff0000" : "#000000", aa: wet, b: [PUP[0], PUP[1] + 26, mix(208, 940, inCubic(ebb)), wet], ...cam });
    if (t < 17.75) F.cels((P) => {
      const h = 268, y = FEET + 4, light = smooth(16.9, 17.02, t), k = smooth(17.0, 17.3, t);
      const reveal = smooth(17.47, 17.72, t), fall = ramp(16.92, 17.45, t);
      // the cords slip off it as two loose turns with tapered ends, riding down the body and sinking with the tide
      const coil = (front) => {
        if (fall <= 0) return;
        for (const [j, col] of [[0, AQUA], [1, PINK]]) {
          const w = 11 * (1 - smooth(0.75, 1, fall)) * clamp(fall * 6), y0 = mix(515 + 22 * j, 662 + 7 * j, smooth(0, 0.7, fall));
          if (w < 1) continue;
          const rx = mix(64, 48, k) + 30 * smooth(0.45, 0.85, fall), run = [];
          for (let i = 0; i <= 18; i++) {
            const u = i / 18, an = (front ? 0.05 : 3.19) + u * 3.04;
            run.push([650 + rx * Math.cos(an), y0 + (j ? -1 : 1) * 10 * Math.cos(an) + (16 + 6 * fall) * Math.sin(an) + 5 * Math.sin(u * 9 + fall * 9 + j)]);
          }
          // the loose ends: the back run is the one that trails off
          if (!front) run.push([650 + rx + 16, y0 + 18 + 30 * fall]);
          P.line(run, front ? [w * 0.5, w * 1.6, w * 1.6, w * 0.5] : [w * 1.4, w * 1.4, w, 0], "#1a1020", { wob: 0.2 });
          P.line(run, front ? [0, w, w, 0] : [w * 0.9, w * 0.9, w * 0.5, 0], col, { wob: 0.2 });
          P.line(run.map(([x, y]) => [x - 1, y - w * 0.2]), [0, w * 0.24, w * 0.2, 0], [1.6, 1.7, 1.8], { a1: 0.6, wob: 0 });
        }
      };
      coil(false);
      const breath = 1 + 0.02 * Math.sin((twos(t) - 16.45) * 9);
      if (light < 1) P.with((u, v) => [u, y - (y - v) * breath], () => P.with(T.place(PUP[0], y, h), () => {
        const d = twos(t), down = smooth(16.5, 16.9, d);
        P.with(bend(t, [[16.45, 0.02, 0, 0], [16.62, -0.03, 0.06, 0]], { snap: 3 }), () => T.figure(P, { t: d, pose: "rest", expr: "calm", wind: 0.8 + 2.4 * Math.exp(-a * 3.5), dy: 44 * down, pitch: 0.24 * down, roll: -0.12 * down, look: [0, 9 * down], shut: d > 16.86 ? 1 : 0.45 * smooth(16.66, 16.86, d), k: T.inkFor(h) }));
      }));
      // one shape of light: the keeper's outline draws itself in to the pup's over nine frames, and the pup shows through it
      if (light > 0 && reveal < 1) {
        const place = T.place(PUP[0], y, h), m = outCubic(ramp(17.0, 17.3, t)), a1 = light * (1 - reveal);
        const shape = KEEPER.map(([u, v], i) => { const [X, Y] = place(u, v), [hx, hy] = HOME[i]; return [mix(X, hx, m), mix(Y, hy, m)]; });
        P.line([...shape, shape[0]], [mix(26, 20, m), mix(26, 20, m)], [1.7, 0.7, 1.3], { add: 1, soft: 22, a1: 0.45 * a1, wob: 1, step: 999 });
        const top = y - h;
        P.fill(shape, { col: [1.12, 0.94, 1.14], col2: [0.72, 0.2, 0.52], grad: [PUP[0], mix(top + 60, 520, m), PUP[0], mix(y, 700, m)], ink: "#ff8ec4", inkW: 2.6, a1, wob: 1.2 * (1 - m), step: 999 });
        // what the keeper wore, going out last: hair, shut eyes, collar, flap, sash, the split of the coat
        const face = a1 * smooth(17.18, 17.34, t);
        if (face > 0.02) {
          for (const x of [611, 659]) P.line([[x - 11, 591], [x, 599], [x + 11, 591]], [2, 6, 2], "#5a1648", { a1: face });
          P.fill(disc(636, 603, 7, 5), { col: "#5a1648", a1: face, wob: 0 });
          for (const d of [-1, 1]) P.line([[636, 607], [636 + d * 7, 614], [636 + d * 15, 611]], [3, 3, 0], "#5a1648", { a1: face });
        }
        const worn = a1 * (1 - smooth(17.06, 17.24, t));
        if (worn > 0.02) for (const q of FADING) P.line(q.map(([u, v]) => place(u, v)), [0, 4.2, 4.2, 0].slice(0, q.length), "#9c2468", { a1: worn, clip: shape });
      }
      coil(true);
      for (let i = 0; i < 40; i++) {
        const q = ramp(17.0 + 0.2 * hash(i), 17.75, t), an = hash(i + 5) * 6.283, d = (30 + 240 * hash(i + 9)) * outCubic(q), r = 5.5 * hash(i + 2) * (1 - q) * clamp(q * 8);
        if (r > 0.7) P.fill(disc(PUP[0] + Math.cos(an) * d, PUP[1] - 40 + Math.sin(an) * d * 0.6 - 60 * q, r, r, 7), { col: i % 3 === 0 ? [0.7, 2, 2.1] : i % 3 === 1 ? [2.1, 0.8, 1.4] : [2.1, 1.8, 1.2], add: 0.5, soft: r * 0.7, wob: 0 });
      }
    }, cam);
    const e = 1 - smooth(17.1, 17.8, t);
    return { flash: 0.75 * (1 - smooth(0, 0.12, a)), flashC: [1, 0.82, 0.78], bloom: 0.9 * e, vig: 0.4 * e, grain: 0.028 * e, fringe: 0.012 * e, sat: 1 + 0.08 * e, knee: mix(1.05, 0.75, e) };
  }],
];

export async function load(F) {
  F.shader("DUSK", H.DUSK);
  F.shader("TIDE", TIDE);
  await F.loadPlates("p-tangle");
}
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t < 16 ? shake(t, HITS) : [0, 0];
  F.end({ t, ...SHOTS[i][1](F, t) });
}
