// Hallvard the Still. The pup on its snow becomes the old sea-raider; a lifetime of war goes by in ink; the knife sinks
// and the sea goes still; an army parts round one open hand; fourteen beacons answer. Then the pup again.
import * as H from "../cast/hallvard.js";
import { raider } from "../cast/hallvard-war.js";
import { beacon, DEEP, FJORD, longship, PAPER, skerry, spray } from "../cast/hallvard-fjord.js";
import { burst, clamp, hash, inCubic, outCubic, ramp, shake, slash, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 18;
export const fps = 24;
const HOME = 17.2;
const BEACONS = 14; // the landed contributions; lib/film/home.js takes the word from the data
const PUP = [633, 588]; // the pup in the plates
const SPOT = [633, 684, 430]; // where the hero stands up out of it: boots, height
const INK = "#1a1128";
const HITS = [[2.2, 24, 0.22], [4.95, 14], [5.45, 9], [5.95, 12], [8.3, 11], [11.3, 40, 0.3], [11.85, 16, 0.3], [14.92, 9]];

const ellipse = (x, y, rx, ry, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const fjord = (F, t, o = {}) => {
  const { h = 505, sun = 1000, reveal = -1, night = 0, calm = 0.15, x = 640, y = 360, zoom = 1 } = o;
  F.sky("FJORD", { t, k: calm, b: [h, sun, reveal, night], x, y, zoom, blend: reveal >= 0 ? "over" : null });
};
const gulls = (P, t, x, y, n, s) => {
  for (let i = 0; i < n; i++) { const X = x + 190 * (hash(i + 3) - 0.5) * n * 0.4 + 26 * (t % 40), Y = y + 70 * (hash(i + 9) - 0.5), w = s * (0.6 + hash(i)), f = Math.sin(twos(t) * 9 + i * 2) * w * 0.45; P.line([[X - w, Y - f], [X - w * 0.45, Y - w * 0.3], [X, Y], [X + w * 0.45, Y - w * 0.3], [X + w, Y - f]], [0, 3, 1.6, 3, 0], INK); }
};
// flakes of dawn light drifting on the wind
function motes(P, t, n, a1 = 1) {
  for (let i = 0; i < n; i++) {
    const x = ((hash(i) * 1400 - t * (30 + 80 * hash(i + 2))) % 1400 + 1400) % 1400 - 60, y = hash(i + 4) * 720 + 16 * Math.sin(t * 2 + i), r = 1 + 2.8 * hash(i + 8) ** 2;
    P.fill(ellipse(x, y, r * 1.7, r, 6), { col: [1.7, 1.35, 0.7], add: 0.5, a1: a1 * (0.4 + 0.6 * hash(i + 6)), wob: 0 });
  }
}

// ---- the change: the pup's round shape, in light, stretching into the hero's silhouette (k 0..1) --------------------------------
const resample = (poly, n) => {
  const L = poly.map((p, i) => Math.hypot(poly[(i + 1) % poly.length][0] - p[0], poly[(i + 1) % poly.length][1] - p[1])), all = L.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, j) => { let d = (j / n) * all, i = 0; while (d > L[i]) d -= L[i++]; const a = poly[i], b = poly[(i + 1) % poly.length], u = d / (L[i] || 1); return [mix(a[0], b[0], u), mix(a[1], b[1], u)]; });
};
function light(P, t, k, a1) {
  if (a1 <= 0.01) return;
  const at = H.place(...SPOT), shapes = H.SILHOUETTE.map((s) => resample(s.map(([x, y]) => at(x, y)), 72));
  const morph = shapes.map((q, s) => {
    const cx = q.reduce((a, p) => a + p[0], 0) / q.length, cy = q.reduce((a, p) => a + p[1], 0) / q.length;
    return q.map(([x, y], i) => {
      const a = Math.atan2(y - cy, x - cx), r = [66, 46, 40][s], e = clamp(k * 1.4 - 0.4 * hash(i + s * 80)), u = e * e * (3 - 2 * e), lick = 16 * Math.sin(t * 17 + i * 1.3) * Math.sin(k * 3.14);
      return [mix(PUP[0] + r * Math.cos(a), x, u) + lick * Math.cos(a), mix(PUP[1] + r * 0.82 * Math.sin(a), y, u) + lick * Math.sin(a), 1];
    });
  });
  P.fill(ellipse(PUP[0], mix(PUP[1], 500, k), 110 + 90 * k, 90 + 170 * k), { col: [1.3, 0.85, 0.25], add: 1, soft: 80, a1: 0.45 * a1, wob: 0 });
  for (const q of morph) P.fill(q, { col: [1.9, 1.45, 0.65], a1, ink: "#c4641c", inkA: a1, inkW: 5, wob: 3 });
  for (const q of morph) P.fill(q, { col: [2.4, 2.25, 1.8], a1: a1 * 0.9, clip: q.map(([x, y]) => [x - 9, y + 7]), wob: 6 });
}
// ribbons of light wound round the spot
function ribbons(P, t, k, a1) {
  if (a1 <= 0.01) return;
  for (let i = 0; i < 7; i++) {
    const a0 = i * 0.9 + t * 7, y0 = PUP[1] + 70 - 300 * k * hash(i + 2), rx = 110 + 90 * hash(i), q = Array.from({ length: 9 }, (_, j) => { const a = a0 + j * 0.34; return [PUP[0] + rx * Math.cos(a), y0 + 26 * Math.sin(a) - j * 9]; });
    P.line(q, [0, 11 * a1, 0], [2.2, 1.55, 0.6], { add: 0.4, a1, wob: 1 });
  }
}

// ---- the war, in ink on paper --------------------------------------------------------------------------------------------------
// a brush stroke dragged over the cut from one memory to the next
function brush(P, age) {
  if (age < -0.07 || age > 0.11) return;
  const u = (age + 0.07) / 0.18, a = outCubic(u * 1.7) * 1900 - 300, b = inCubic(u) * 1900 - 300;
  for (let i = 0; i < 9; i++) { const y = -40 + i * 100, j = 140 * (hash(i + 5) - 0.5); if (a > b) P.line([[b + j, y + 90], [mix(b, a, 0.5) + j, y + 30], [a + j, y - 30]], [20, 150, 40], INK, { wob: 7 }); }
}
function sword(P, x0, y0, ang, len, k) {
  const c = Math.cos(ang), s = Math.sin(ang);
  P.with((px, py) => [x0 + px * c - py * s, y0 + px * s + py * c], () => {
    const blade = [[0, -30 * k], [len * 0.82, -20 * k], [len, 0, 1], [len * 0.82, 20 * k], [0, 30 * k]];
    P.fill(blade, { col: "#efe6d2", col2: "#8d8598", grad: [0, -26 * k, 0, 26 * k], hard: 0.97, ink: INK, inkW: 7, inkV: 1.2 });
    P.line([[20, 0], [len * 0.8, 0]], [8 * k, 2], "#5a526c", { clip: blade });
    for (const u of [0.28, 0.33, 0.62]) P.line([[len * u, -34 * k], [len * u - 12, -6 * k], [len * u + 4, 4 * k]], [0, 6, 0], INK, { clip: blade });
    P.fill([[-18, -84 * k], [20, -92 * k], [14, 0], [20, 92 * k], [-18, 84 * k], [-8, 0]], { col: INK, rim: "#d9a94a", rimW: 7 });
    P.fill([[-150, -20 * k], [-10, -22 * k], [-10, 22 * k], [-150, 20 * k]], { col: "#3a1c20", ink: INK, inkW: 5 });
    for (let i = 0; i < 6; i++) P.line([[-140 + i * 22, -20 * k], [-126 + i * 22, 20 * k]], [5, 5], INK);
    P.fill(ellipse(-168, 0, 26, 30 * k, 10), { col: "#b8873a", ink: INK, inkW: 5, shade: "#5a3a18", shadeW: 16 });
  });
}
const paper = (F, t, col, cx, cy, r, seed, cam) => F.sky("PAPER", { t, a: col, b: [cx, cy, r, seed], ...cam });
const WAR = [
  // blades meet
  [4.6, (F, t, a) => {
    const cam = { x: 640, y: 360, zoom: 1.04 + 0.12 * a, roll: -0.05 };
    paper(F, t, "#b3262c", 640, 360, 330 + 700 * a, 2, cam);
    F.cels((P) => {
      const g = outCubic((a - 0.27) / 0.08), in1 = (1 - g) * 330;
      sword(P, 170 - in1, 690 + in1 * 0.6, -0.56, 1020, 1.3);
      sword(P, 1140 + in1, 700 + in1 * 0.6, Math.PI + 0.6, 1020, 1.15);
      slash(P, a - 0.34, 660, 385, 0.05, 1200, 12, [2.2, 1.5, 0.5]);
      burst(P, a - 0.34, 660, 385, 40, 540, "#fff0c0", 11);
      burst(P, a - 0.34, 660, 385, 24, 420, INK, 70);
    }, cam);
  }],
  // ships burning
  [5.3, (F, t, a) => {
    const cam = { x: 620 + 40 * a, y: 360, zoom: 1.02 + 0.08 * a };
    paper(F, t, "#e2661c", 620, 400, 520 + 160 * a, 7, cam);
    const flame = (P, x, y, w, h, seed) => {
      for (const [k, col] of [[1, [1.05, 0.22, 0.06]], [0.68, [1.5, 0.62, 0.08]], [0.36, [1.9, 1.5, 0.5]]]) {
        const f = Math.floor(t * 12) + seed, q = [[x - w * k, y, 1]];
        for (let i = 0; i < 4; i++) { const X = x + (i - 1.5) * w * 0.52 * k; q.push([X - w * 0.2 * k, y - h * k * 0.35], [X + 30 * (hash(f + i) - 0.3), y - h * k * (0.6 + 0.6 * hash(f * 3 + i)) * (i % 3 ? 1.2 : 0.8), 1], [X + w * 0.2 * k, y - h * k * 0.3]); }
        q.push([x + w * k, y, 1], [x, y + 16]);
        P.fill(q, { col, ink: k === 1 ? INK : undefined, inkW: k === 1 ? 5 : 0, wob: 5 });
      }
    };
    F.cels((P) => {
      for (const [x, y, s] of [[300, 300, 1], [640, 210, 1.3], [930, 290, 0.9]]) P.line([[x, y + 120], [x - 60, y - 20], [x - 190, y - 110], [x - 400, y - 150]], [40 * s, 110 * s, 170 * s, 60], "#33202e", { a1: 0.88, soft: 4, wob: 14 });
      flame(P, 1090, 470, 70, 150, 3);
      longship(P, 1070, 500, 0.42, { t, col: "#2a1420", dir: -1 });
      flame(P, 520, 520, 230, 340, 1);
      longship(P, 560, 590, 1.25, { t, col: "#1a0c18" });
      flame(P, 340, 590, 90, 150, 9); flame(P, 720, 586, 120, 190, 17);
      for (let i = 0; i < 5; i++) P.line([[60 + 260 * i, 620 + 22 * (i % 2)], [180 + 260 * i, 612], [300 + 260 * i, 622]], [0, 12, 0], "#e2661c");
      burst(P, a * 0.6, 560, 330, 30, 420, "#ffb23c", 5);
    }, cam);
  }],
  // the charge he led
  [5.85, (F, t, a) => {
    const cam = { x: 640 - 50 * a, y: 370, zoom: 1.06 + 0.1 * a, roll: 0.04 };
    paper(F, t, "#c7891f", 700, 300, 400, 13, cam);
    F.cels((P) => {
      P.fill(ellipse(760, 330, 230, 230, 40), { col: "#a81f2a", tex: 0.7, wob: 9 });
      for (let i = 0; i < 17; i++) raider(P, 40 + i * 82 + 160 * a, 560 + 30 * hash(i), 150 + 60 * hash(i + 4), { t: twos(t), seed: i + 40, col: "#3a2038", lean: 0.3, rim: "#e8b050" });
      for (let i = 0; i < 9; i++) raider(P, -80 + i * 190 + 330 * a + 60 * hash(i), 700 + 40 * hash(i + 2), 270 + 90 * hash(i + 6), { t: twos(t), seed: i + 3, col: "#170c1c", lean: 0.34 });
      for (let i = 0; i < 12; i++) { const x = 90 + 100 * i + 120 * a, y = 110 + 120 * hash(i + 8); P.line([[x - 190, y + 90], [x, y]], [3, 5], INK); P.fill([[x, y - 8], [x + 30, y - 16, 1], [x + 8, y + 6]], { col: INK }); }
    }, cam);
  }],
  // and what was left
  [6.4, (F, t, a) => {
    const cam = { x: 640, y: 350 + 30 * a, zoom: 1.14 - 0.1 * a };
    paper(F, t, "#6c5a80", 560, 300, 470, 21, cam);
    F.cels((P) => {
      for (let i = 0; i < 22; i++) {
        const near = i > 15, x = 40 + 1220 * hash(i + 2), y = near ? 690 + 40 * hash(i) : 520 + 90 * hash(i + 6), L = near ? 420 : 150 + 90 * hash(i + 1), an = (hash(i + 12) - 0.5) * 0.8, tx = x + L * Math.sin(an), ty = y - L * Math.cos(an), s = near ? 2 : 1;
        P.line([[x, y], [tx, ty]], [7 * s, 5 * s], near ? "#140a18" : "#38253c");
        P.fill([[tx - 9 * s, ty + 8 * s], [tx + Math.sin(an) * 44 * s, ty - Math.cos(an) * 44 * s, 1], [tx + 9 * s, ty + 8 * s]], { col: near ? "#140a18" : "#38253c" });
        if (i % 3 === 0) P.line([[tx, ty + 14], [tx - 40 - 10 * Math.sin(t * 5 + i), ty + 30], [tx - 80, ty + 24 + 9 * Math.sin(t * 6 + i)]], [20 * s, 13 * s, 0], "#8a2530");
      }
      for (let i = 0; i < 6; i++) { const x = 130 + 210 * i + 60 * hash(i), y = 640 + 40 * hash(i + 3), r = 46 + 26 * hash(i + 5); P.fill(ellipse(x, y, r, r * 0.45), { col: "#2a1a30", ink: INK, inkW: 5, rim: "#c9b8d0", rimW: 5 }); P.fill(ellipse(x, y - 3, r * 0.25, r * 0.13, 8), { col: "#8a6a3c" }); }
      gulls(P, t * 2, 380, 170, 7, 30);
    }, cam);
  }],
];

// the knife falling into the fjord
function sinking(F, t) {
  const a = t - 8.1, hit = 0.2, down = outCubic((a - hit) / 1.7), surf = 250, cam = { x: 640, y: 290 + 190 * smooth(0.25, 1.25, a), zoom: 1.12 };
  F.sky("DEEP", { t, k: Math.exp(-Math.max(0, a - hit) * 2.2) * (a > hit), b: [surf, 0, 0, 0], ...cam });
  const y = a < hit ? surf - 30 - 1500 * (hit - a) * (hit - a) - 1600 * (hit - a) : surf - 30 + 430 * down, x = 610 + 46 * down, ang = a < hit ? 0.04 : 0.5 * Math.sin(down * 2.6);
  F.cels((P) => {
    if (a > hit) {
      for (let i = 0; i < 46; i++) { const u = hash(i), born = hit + 0.8 * hash(i + 3), age = a - born; if (age < 0) continue; const bx = x + (hash(i + 7) - 0.5) * 90 + 9 * Math.sin(age * 9 + i), by = surf + 380 * outCubic((born - hit) / 1.7) - 170 * age * (0.5 + u), r = 2 + 9 * u * u; if (by > surf + r) { P.fill(ellipse(bx, by, r, r, 8), { col: "#ffe2a8", a1: 0.16, ink: "#ffd98a", inkW: 1.6, inkA: 0.8, wob: 0 }); P.fill(ellipse(bx - r * 0.35, by - r * 0.35, r * 0.25, r * 0.25, 6), { col: "#fff6dd", wob: 0 }); } }
      for (let i = 0; i < 3; i++) { const R = 420 * outCubic((a - hit - i * 0.14) / 1.1); if (R > 8) for (const s of [-1, 1]) P.line([[610 + s * R * 0.55, surf - 6], [610 + s * R * 0.8, surf + 1], [610 + s * R, surf - 2]], [0, 6, 0], [1.8, 1.45, 0.8], { a1: clamp(1.3 - R / 340) }); }
      P.line([[610, surf], [mix(610, x, 0.6) - 16, mix(surf, y, 0.55)], [x, y - 70]], [16, 7, 0], "#ffe2a8", { a1: 0.4 * clamp(1.6 - a), soft: 5 });
    }
    P.fill(ellipse(x, y + 120, 90, 190), { col: [1, 0.72, 0.3], add: 1, a1: 0.22 * (1 - down * 0.7), soft: 80, wob: 0 });
    H.seax(P, { x, y, ang, k: 0.95, glint: a > 0.9 && a < 1.15 ? 1 - Math.abs(a - 1.02) / 0.13 : 0, a1: 1 - 0.55 * smooth(0.9, 1.2, a) });
    spray(P, 610, surf + 4, 250, 190 * Math.sin(clamp((a - hit) / 0.5) * 3.14), t, 4);
    burst(P, a - hit, 610, surf - 20, 34, 300, "#fff0c8", 33);
  }, cam);
}

// the hero standing on still water, with his own image under him
function mirrored(P, x, y, h, o) {
  P.with((px, py) => [px + 2.6 * Math.sin(py * 0.16 + o.t * 3) * o.ripple, 2 * y - py - 2], () => H.figure(P, x, y, h, o));
  P.fill([[x - h, y + 2], [x + h, y + 2], [x + h, y + h * 1.3], [x - h, y + h * 1.3]], { col: "#8a5a68", col2: "#22163c", grad: [x, y, x, y + h], a1: 0.55, wob: 0 });
  for (let i = 0; i < 14; i++) { const Y = y + 10 + i * i * 1.2 + i * 6, w = h * (0.15 + 0.3 * hash(i)), X = x + h * 0.5 * (hash(i + 3) - 0.5) + 9 * Math.sin(o.t + i); P.line([[X - w, Y], [X, Y], [X + w, Y]], [0, 2 + i * 0.16, 0], "#ffdca0", { a1: 0.5 }); }
  H.figure(P, x, y, h, o);
}

// ---- the army ------------------------------------------------------------------------------------------------------------------
// seen from above and ahead of him: k is how far the wave has been driven apart
function host(P, t, adv, k, front) {
  const men = Array.from({ length: 56 }, (_, i) => {
    const d = hash(i + 100), y0 = 215 + 520 * d * d * 0.92 + 40 * d, x0 = 640 + (hash(i + 200) - 0.5) * 1500;
    const y = y0 + adv * (y0 - 170) * 0.22, side = x0 < 640 ? -1 : 1, clear = 40 + (y - 170) * 1.0 + 60 * hash(i + 7);
    const X = 640 + (x0 - 640) * (1 + adv * 0.1), x = mix(X, side * Math.max(Math.abs(X - 640) + 90, clear) + 640, k);
    return { i, x, y, side, h: (y - 170) * 0.36 + 16 };
  }).filter((m) => (front ? m.y >= 512 : m.y < 512)).sort((a, b) => a.y - b.y);
  for (const m of men) {
    const sink = smooth(0.35, 1.25, t - 11.95 - 0.3 * hash(m.i));
    if (sink < 1) raider(P, m.x, m.y + sink * m.h * 0.5, m.h, { t: twos(t), seed: m.i, dir: -m.side, col: m.y > 400 ? "#2c1c40" : "#574070", rim: "#ffc868", lean: mix(0.3, -0.42, k), a1: 1 - sink * 0.9 });
    const hurl = Math.sin(clamp((t - 11.75) / 0.8 + 0.1 * hash(m.i)) * 3.14);
    spray(P, m.x + (k > 0 ? -m.side * m.h * 0.45 : 0), m.y + sink * m.h * 0.45, m.h * (0.9 + hurl), m.h * (0.22 + 0.7 * hurl) * (1 - sink * 0.7), t, m.i, 1 - sink);
  }
}

// ---- beacons -------------------------------------------------------------------------------------------------------------------
const site = (i) => {
  const z = i / (BEACONS - 1), side = i % 2 ? 1 : -1;
  return [640 + side * (545 - 475 * z ** 0.8) + 12 * Math.sin(i * 3), 326 + 262 * (1 - z) ** 1.8 + 5, 0.2 + 0.92 * (1 - z) ** 1.5];
};
const lightsAt = (i) => 13.3 + i * 0.125;

// his back: the silhouette against the dawn
function fromBehind(P, t, x, y, h, rimCol = H.GOLD) {
  const k = h / 1385, at = H.place(x, y, h), sway = (i, a) => a * Math.sin(twos(t) * 4 + i * 1.3);
  P.with((px, py) => at(px + sway(py * 0.01, 14) * clamp((px - 700) / 300), py), () => {
    const [cloak, mane, legs] = H.SILHOUETTE, o = { ink: "#0d0718", inkW: 4, rim: rimCol, rimW: 22 * k, rimDir: [0.25, -0.97] };
    P.fill(legs, { ...o, col: "#1a0f2a" });
    P.fill(cloak, { ...o, col: "#33204a", col2: "#130a22", grad: [640, 440, 640, 1200], hard: 0.4, jag: 80 * k, tex: 0.5 });
    for (const [a, b, c] of [[[520, 470], [440, 800], [420, 1270]], [[610, 480], [600, 860], [600, 1280]], [[700, 480], [760, 860], [830, 1290]], [[780, 470], [950, 760], [1180, 1000]], [[810, 440], [1040, 620], [1310, 750]]]) {
      P.line([a, b, c], [0, 30 * k, 0], "#0d0718", { clip: cloak });
      P.line([[a[0] + 34, a[1]], [b[0] + 44, b[1]], [c[0] + 20, c[1] - 30]], [0, 16 * k, 0], "#7a4a62", { clip: cloak });
    }
    P.fill(mane, { ...o, col: "#8d84a6", col2: "#3a2c5a", grad: [640, 60, 640, 560], hard: 0.6, jag: 90 * k });
    for (let i = 0; i < 26; i++) { const u = i / 25, a = [640 + 120 * (u - 0.5), 70], b = [480 + 340 * u, 260 + 60 * hash(i)], c = [430 + 560 * u + sway(i, 20), 430 + 140 * hash(i + 4)]; P.line([a, b, c], [0, (6 + 12 * hash(i + 1)) * k, 0], i % 3 ? "#2c1f46" : "#e8d2c0", { clip: mane }); }
    P.line([[508, 230], [570, 262], [640, 272], [712, 260], [778, 224]], [20 * k, 34 * k, 40 * k, 34 * k, 20 * k], "#4a2c20", { clip: mane });
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) P.fill(ellipse(640 + s * (168 + i * 4 + sway(i, i * 1.4)), 300 + i * 38, 26 - i, 27, 8), { col: i % 2 ? "#6a608a" : "#544a74", ink: "#0d0718", inkW: 3, rim: rimCol, rimW: 8 * k, rimDir: [s, -0.6] });
  });
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the live island: the pup at rest
  [0, (F, t) => {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  }],
  // the world turns: paint bleeds out from the pup, and the pup stands up as light
  [0.95, (F, t) => {
    const u = smooth(0.95, 2.2, t), cam = { x: mix(640, 660, u), y: mix(360, 476, u), zoom: mix(1, 1.62, u) };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    fjord(F, t, { h: 505, sun: 850, reveal: 1250 * inCubic(ramp(1.05, 2.15, t)), ...cam });
    const k = smooth(1.2, 2.0, twos(t, 24)), show = t >= 2.05, shine = smooth(0.95, 1.25, t) * (1 - smooth(2.2, 2.42, t));
    F.cels((P) => {
      if (show) { skerry(P, SPOT[0], SPOT[1] - 6, 420, 170, { seed: 3 }); H.figure(P, ...SPOT, { t: twos(t), rim: H.GOLD, expr: "power", wind: 1.6, pose: "knife" }); }
      light(P, t, k, shine);
      ribbons(P, t, k, shine);
      burst(P, t - 2.2, PUP[0], 450, 60, 620, "#ffe2a0", 9);
      burst(P, t - 1.25, PUP[0], PUP[1], 26, 260, "#ffd27a", 90);
      motes(P, t, 40, u);
    }, cam);
    return { bloom: 0.5 + 0.5 * u, vig: 0.35 * u, grain: 0.04 * u, fringe: 0.006, neg: t >= 2.2 && t < 2.28 ? 1 : 0, flash: t >= 2.16 && t < 2.2 ? 0.9 : 0, flashC: [1, 0.93, 0.7], zoomBlur: t > 2.28 ? 0.12 * Math.exp(-(t - 2.28) * 12) : 0, zoomAt: [0.49, 0.45] };
  }],
  // Hallvard on his rock, the dragon ship behind him, the wind in the cloak
  [2.4, (F, t) => {
    const u = outCubic((t - 2.4) / 1.3), cam = { x: 640, y: mix(420, 352, u), zoom: mix(1.14, 1.02, u), roll: -0.035 };
    fjord(F, t, { h: 535, sun: 1060, calm: 0.2, x: 640, y: mix(392, 356, u), zoom: cam.zoom });
    F.cels((P) => {
      gulls(P, t, 850, 130, 6, 17);
      longship(P, 985 - 14 * (t - 2.4), 590 + 4 * Math.sin(t * 2), 0.86, { t, dir: -1 });
      for (let i = 0; i < 5; i++) P.line([[760 + i * 90, 618 + 9 * (i % 2)], [850 + i * 90, 612], [940 + i * 90, 620]], [0, 4, 0], "#ffe0a0", { a1: 0.8 });
      skerry(P, 390, 668, 800, 200, { seed: 11 });
      H.figure(P, 372, 700, 668, { t: twos(t), rim: H.GOLD, pose: "knife", wind: 1.6, yaw: -0.24, pitch: -0.05, brow: -2 });
      skerry(P, 80, 708, 460, 170, { seed: 31 });
      motes(P, t, 60);
    }, cam);
    return { bloom: 0.55, vig: 0.34, grain: 0.045, fringe: 0.006, flash: 0.75 * (1 - ramp(2.4, 2.48, t)), flashC: [1, 0.9, 0.62] };
  }],
  // his eyes. The fires are still in them
  [3.7, (F, t) => {
    const u = ramp(3.7, 4.6, t), cam = { x: 640 + 5 * u, y: 206, zoom: mix(4.1, 4.75, outCubic(u)), roll: 0.03 };
    fjord(F, t, { h: 505, sun: 760, night: 0.45 * u, x: 700, y: 330, zoom: 2.2 });
    const war = smooth(3.98, 4.35, t);
    F.cels((P) => {
      H.hallvard(P, { t: twos(t), rim: war > 0.5 ? "#ff8a3c" : H.GOLD, expr: "calm", open: 0.62 + 0.28 * outCubic((t - 3.95) / 0.2), brow: mix(-12, 9, war), glow: 0.6, pose: "knife" });
      if (war > 0) for (const x of [580, 700]) for (const [w, h, col] of [[7, 19, [1.5, 0.3, 0.06]], [4, 12, [2.1, 1.1, 0.2]], [2, 6, [2.4, 2.1, 1]]]) {
        const s = 1.6 * (hash(Math.floor(t * 12) + x + w) - 0.5);
        P.fill([[x - w, 204], [x - w * 0.6, 204 - h * 0.5], [x + s * 2, 204 - h, 1], [x + w * 0.3, 204 - h * 0.45], [x + w * 0.9, 204 - h * 0.6, 1], [x + w, 203], [x, 208]], { col, a1: war, wob: 0.3 });
      }
    }, cam);
    return { bloom: 0.8, vig: 0.55, grain: 0.05, fringe: 0.01, bars: 0.12, tint: [1, 1 - 0.14 * war, 1 - 0.24 * war] };
  }],
  // a lifetime of war
  [4.6, (F, t) => {
    let i = WAR.length - 1;
    while (i > 0 && WAR[i][0] > t + 1e-6) i--;
    WAR[i][1](F, t, t - WAR[i][0]);
    F.cels((P) => { for (const [at] of WAR.slice(1)) brush(P, t - at); brush(P, t - 6.86); });
    return { bloom: 0.25, vig: 0.4, grain: 0.085, fringe: 0.008, sat: 1.02 };
  }],
  // the hand. The knife. He lets go
  [6.9, (F, t) => {
    const open = 7.45, f = ramp(open, 8.3, t) * 0.96, q = f * f;
    const cam = t < open ? { x: 470, y: 672 - 14 * ramp(6.9, open, t), zoom: mix(1.86, 2.06, ramp(6.9, open, t)) } : { x: mix(370, 210, smooth(0, 0.5, f)), y: mix(668, 1130, q), zoom: mix(1.75, 1.6, q), roll: -0.04 * f };
    fjord(F, t, { h: 505, sun: 250, calm: 0.45, x: 560, y: mix(420, 560, q), zoom: 1.5 + 0.2 * q });
    const tremble = t < 7.25 ? 2.2 * (hash(Math.floor(t * 12)) - 0.5) : 0;
    F.cels((P) => {
      if (t >= open) { // the water waiting under him
        P.fill([[-500, 1392], [0, 1384], [500, 1398], [1400, 1388], [1400, 1900], [-500, 1900]], { col: "#7a4a62", col2: "#1a1034", grad: [0, 1390, 0, 1700], rim: "#ffd27a", rimW: 16, rimDir: [0, -1], tex: 0.5, wob: 3 });
        for (let i = 0; i < 16; i++) { const x = -300 + 1200 * hash(i), y = 1415 + i * 22; P.line([[x, y], [x + 110, y + 3], [x + 220, y]], [0, 6, 0], "#ffd9a0", { a1: 0.55 }); }
      }
      P.with((x, y) => [x + tremble, y + tremble * 0.6], () => H.hallvard(P, { t: twos(t), rim: H.GOLD, expr: t < 7.15 ? "calm" : "closed", wind: mix(1.2, 0.4, ramp(6.9, 8, t)), pose: t < open ? "knife" : "drop", fall: f }));
      motes(P, t, 26, 0.7);
    }, cam);
    return { bloom: 0.55, vig: 0.45, grain: 0.045, fringe: 0.006, bars: 0.08 };
  }],
  // it sinks
  [8.1, (F, t) => {
    sinking(F, t);
    return { bloom: 0.75, vig: 0.5, grain: 0.04, fringe: 0.009, fade: 0.5 * smooth(9.22, 9.33, t) };
  }],
  // and the sea goes still
  [9.35, (F, t) => {
    const u = ramp(9.35, 10.45, t), calm = smooth(9.35, 10.05, t), cam = { x: 640, y: 368, zoom: mix(1.0, 1.06, u) };
    fjord(F, t, { h: 432, sun: 900, calm: mix(0.35, 1, calm), ...cam });
    F.cels((P) => {
      for (let i = 0; i < 5; i++) { const R = 70 + 640 * outCubic((t - 9.0 - 0.17 * i) / 2), a1 = clamp(1.15 - R / 540) * (1 - calm * 0.5); if (a1 > 0.03 && t > 9 + 0.17 * i) { P.line([...ellipse(800, 590, R, R * 0.2, 28), [800 + R, 590]], [1, 4, 1.5, 4.5, 1], "#ffe2ac", { a1, wob: 0 }); P.line([...ellipse(800, 594, R, R * 0.2, 28), [800 + R, 594]], [2, 2], "#3a2048", { a1: a1 * 0.7, wob: 0 }); } }
      P.fill(ellipse(420, 562, 150, 16), { col: "#1c1030", ink: INK, inkW: 3, rim: H.GOLD, rimW: 5, rimDir: [0.3, -1] });
      mirrored(P, 420, 558, 262, { t: twos(t) * (1 - calm * 0.95), rim: H.GOLD, expr: t < 10.22 ? "closed" : "calm", wind: 0.9 * (1 - calm), ripple: 1 - calm });
    }, cam);
    return { bloom: 0.5, vig: 0.3, grain: 0.04, fringe: 0.004 };
  }],
  // behind him: the whole host he once led, coming over the water
  [10.45, (F, t) => {
    const a = t - 10.45, cam = { x: 640, y: 360 - 12 * a, zoom: 1.04 + 0.14 * inCubic(a / 0.85), roll: 0.05 };
    fjord(F, t, { h: 318, sun: 760, calm: 0.1, night: 0.18, ...cam });
    F.cels((P) => {
      for (let r = 0; r < 4; r++) {
        const y = 344 + r * r * 17 + r * 14 + a * (16 + r * 30), h = 34 + r * 30 + a * (7 + r * 14), n = 24 - r * 4;
        for (let i = 0; i < n; i++) {
          const x = (i / (n - 1)) * 1500 - 110 + 60 * (hash(i + r * 40) - 0.5), bob = Math.abs(Math.sin(twos(t) * 11 + i + r)) * h * 0.09;
          raider(P, x, y - bob + 16 * hash(i + r), h * (0.85 + 0.35 * hash(i + r * 9)), { t: twos(t), seed: i + r * 31, dir: x < 640 ? 1 : -1, col: ["#6a4a78", "#4c3460", "#302046", "#1c1230"][r], rim: "#ffc868", lean: 0.34 });
        }
        for (let i = 0; i < 9 - r; i++) spray(P, (i + 0.5 * hash(i + r)) * (1400 / (9 - r)) - 40, y + 12, 90 + r * 40, h * (0.5 + 0.4 * hash(i + r * 3)), t, i + r * 20, 0.9);
      }
      skerry(P, 400, 672, 700, 160, { seed: 5 });
      fromBehind(P, t, 396, 1188, 962);
      motes(P, t * 3, 40);
    }, cam);
    return { bloom: 0.55, vig: 0.5, grain: 0.05, fringe: 0.006, bars: 0.07 };
  }],
  // one open hand
  [11.3, (F, t) => {
    const a = t - 11.3, g = outCubic(a / 0.12), cam = { x: mix(760, 792, g), y: mix(500, 540, g), zoom: mix(1.12, 1.52, g) + 0.1 * a, roll: -0.05 };
    fjord(F, t, { h: 505, sun: 1010, calm: 0.3, x: 690, y: 340, zoom: 1.25 });
    F.cels((P) => {
      for (let i = 0; i < 3; i++) { const R = 190 + 1000 * outCubic((a - i * 0.07) / 0.55); if (a > i * 0.07) P.line([...ellipse(880, 530, R, R * 0.92, 40), [880 + R, 530]], [4, 26 * clamp(1 - a * 1.6), 4], [2.2, 1.7, 0.8], { a1: clamp(1 - a * 1.5), add: 0.3, wob: 0 }); }
      H.hallvard(P, { t: twos(t), rim: H.GOLD, expr: "power", pose: "still", wind: 2, yaw: 0.14 });
      burst(P, a - 0.05, 880, 520, 46, 700, "#fff0c8", 51);
      motes(P, t * 4, 40);
    }, cam);
    if (a > 0.1) F.sky("SPEED", { t, a: "#fff2cc", aa: 0.8 * (1 - ramp(0.1, 0.45, a)), b: [720, 360, 0.5, 0], blend: "over" });
    return { bloom: 0.6, vig: 0.35, grain: 0.05, fringe: 0.012, neg: a >= 0.042 && a < 0.125 ? 1 : 0, flash: a < 0.042 ? 0.85 : 0, flashC: [1, 0.94, 0.72], zoomBlur: a > 0.125 ? 0.1 * Math.exp(-(a - 0.125) * 10) : 0, zoomAt: [0.6, 0.55] };
  }],
  // the wave breaks on him and goes round
  [11.75, (F, t) => {
    const a = t - 11.75, k = outCubic(a / 0.6), cam = { x: 640, y: 372 - 14 * smooth(0, 1.4, a), zoom: mix(1.16, 1.0, outCubic(a / 1.3)) };
    fjord(F, t, { h: 170, sun: 640, calm: mix(0.1, 1, smooth(0.2, 1.3, a)), ...cam });
    F.cels((P) => {
      // the still road the hand leaves in the water
      P.fill([[640 - 30, 190], [640 + 30, 190], [640 + 620 * k, 800], [640 - 620 * k, 800]], { col: "#ffd890", col2: "#6a4a80", grad: [640, 190, 640, 720], a1: 0.34 * k, soft: 16, wob: 6 });
      for (const s of [-1, 1]) P.line([[640 + s * 26, 196], [640 + s * 230 * k, 420], [640 + s * 620 * k, 800]], [1, 12, 30], "#fff1cf", { a1: k * (1 - 0.6 * smooth(0.7, 1.5, a)), wob: 10 });
      host(P, t, 0.55, k, false);
      for (let i = 0; i < 3; i++) { const R = 80 + 900 * outCubic((a - i * 0.18) / 1.4); if (a > i * 0.18) P.line([...ellipse(640, 540, R, R * 0.26, 36), [640 + R, 540]], [3, 13 * clamp(1.2 - a), 3], "#fff1cf", { a1: clamp(1.1 - R / 900), wob: 0 }); }
      P.fill(ellipse(640, 546, 110, 16), { col: "#1c1030", ink: INK, inkW: 3, rim: H.GOLD, rimW: 5, rimDir: [0.3, -1] });
      H.figure(P, 640, 542, 252, { t: twos(t), rim: H.GOLD, expr: "power", pose: "still", wind: mix(1.8, 0.5, k) });
      host(P, t, 0.55, k, true);
    }, cam);
    return { bloom: 0.55, vig: 0.4, grain: 0.045, fringe: 0.006 };
  }],
  // fourteen beacons, one after another, down the fjord
  [13.15, (F, t) => {
    const u = smooth(13.15, 15.1, t), cam = { x: 640, y: mix(430, 362, u), zoom: mix(1.3, 1.01, u) };
    fjord(F, t, { h: 326, sun: 640, calm: 0.93, night: 0.82 - 0.14 * smooth(14.6, 15.6, t), ...cam });
    F.cels((P) => {
      for (let i = BEACONS - 1; i >= 0; i--) { const [x, y, s] = site(i); beacon(P, x, y, s, t - lightsAt(i), t, i); }
      longship(P, 800 - 8 * (t - 13), 470, 0.2, { t, col: "#120b22", dir: -1 });
      skerry(P, 640, 660, 520, 130, { seed: 23, rim: "#ffa84a" });
      fromBehind(P, t, 640, 700, 268, "#ffb254");
      motes(P, t, 30, 0.6);
    }, cam);
    return { bloom: 0.95, vig: 0.42, grain: 0.04, fringe: 0.006 };
  }],
  // day. He stands in it, at peace; the paint draws back into the snow, and the light into the pup
  [15.7, (F, t) => {
    const a = t - 15.7, u = smooth(0.35, 1.4, a), cam = { x: mix(650, 640, u), y: mix(440, 360, u), zoom: mix(1.55, 1, u) };
    const reveal = a < 0.45 ? -1 : 1150 * (1 - smooth(0.45, 1.05, a));
    if (reveal >= 0) F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    if (reveal !== 0) fjord(F, t, { h: 505, sun: 850, calm: 0.85, reveal, ...cam });
    const k = 1 - smooth(0.95, 1.38, a), shine = smooth(0.72, 0.95, a) * (1 - smooth(1.26, 1.48, a));
    F.cels((P) => {
      if (a < 0.96) {
        if (reveal >= 0) P.fill(ellipse(SPOT[0], SPOT[1] - 4, 150, 20), { col: "#5a5a9a", a1: 0.35, soft: 8 });
        if (reveal < 0) skerry(P, SPOT[0], SPOT[1] - 6, 420, 170, { seed: 3 });
        H.figure(P, ...SPOT, { t: twos(t), rim: H.GOLD, expr: "closed", wind: 0.55, roll: -0.05 * smooth(0.2, 0.6, a) });
      }
      light(P, t, k, shine);
      ribbons(P, t, k, shine);
      burst(P, a - 1.3, PUP[0], PUP[1], 34, 330, "#ffd27a", 120);
      motes(P, t, 40, 1 - smooth(0.6, 1.35, a));
    }, cam);
    const g = 1 - smooth(0.8, 1.45, a);
    return { flash: 0.95 * (1 - smooth(0, 0.3, a)), flashC: [1, 0.93, 0.72], bloom: 0.75 * g, vig: 0.3 * g, grain: 0.04 * g, fringe: 0.006 * g, sat: 1 + 0.05 * g };
  }],
  // the island, untouched
  [HOME, (F, t) => {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  }],
];

export async function load(F) {
  F.shader("FJORD", FJORD);
  F.shader("DEEP", DEEP);
  F.shader("PAPER", PAPER);
  await F.loadPlates("home");
}
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t < HOME - 0.8 ? shake(t, HITS) : [0, 0];
  F.end({ t, ...SHOTS[i][1](F, t) });
}
