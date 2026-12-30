// Shot 7, 9.4 to 10.5 s: from above. The small one leaps and spins over a slow red arc; three blows, and the floor takes colour.
// Every tile wakes where the green blade has passed or a blow has landed: four colours, and no two that touch are alike.
import { mix } from "../painter.js";
import { burst, clamp, hash, outBack, ramp, smooth } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { head } from "./sealda.js";
import { dust, GREEN, LOOK, oval, RED } from "./sealda-kit.js";

const S = 118;
const BLOWS = [[0.2, 364, 486], [0.5, 918, 236], [0.8, 668, 330]];
const OLD = [[436, 250, 130], [842, 508, 150]];
const VADER = [694, 400];
const KEYS = [[-0.12, 206, 590, 0], [0.2, 364, 486, 0.3], [0.5, 918, 236, 1], [0.8, 668, 318, 0.8], [1.12, 340, 270, 0.7]];
function path(t) {
  let i = 1; while (i < KEYS.length - 1 && t > KEYS[i][0]) i++;
  const [t0, x0, y0] = KEYS[i - 1], [t1, x1, y1, high] = KEYS[i], u = ramp(t0, t1, t), e = mix(u, u * u * (3 - 2 * u), 0.8);
  const h = Math.sin(Math.PI * e) * high, bend = Math.sin(Math.PI * e) * (i % 2 ? 90 : -90), l = Math.hypot(x1 - x0, y1 - y0), fly = Math.sin(Math.PI * u);
  return { x: mix(x0, x1, e) - ((y1 - y0) / l) * bend, y: mix(y0, y1, e) + ((x1 - x0) / l) * bend - 70 * h, h, fly, i, u, tumble: fly > 0.74, lean: (i % 2 ? 1 : -1) * 0.7 * (u > 0.5 ? u - 1 : u) };
}
// the blade's angle: flung out in a pose at each blow, a wheel between: tip, grip
const STRIKE = [2.5, 2.5, 2.55, 0.35, 3.7];
function bladeAt(t) {
  const p = path(t), a = p.tumble ? t * 40 + 1 : STRIKE[p.u < 0.5 ? p.i - 1 : p.i] - p.lean, k = 1 + 0.35 * p.h, c = Math.cos(a) * k, n = Math.sin(a) * k;
  return [p.x + 290 * c, p.y + 18 + 260 * n, p.x + 128 * c, p.y + 18 + 112 * n];
}

const TINT = [["#ffcf3f", "#d9790a"], ["#35eacb", "#077f8c"], ["#ff5288", "#a80f54"], ["#9672ff", "#3f22b4"]];
const TRAIL = Array.from({ length: 40 }, (_, i) => { const t = -0.1 + i * 0.03, p = path(t); return [t, p.x, p.y]; });
function wakes(x, y) {
  let at = 9;
  for (const [a, bx, by, r] of OLD.map(([bx, by, r]) => [-1, bx, by, r])) if (Math.hypot(x - bx, y - by) < r) at = a;
  for (const [a, bx, by] of BLOWS) { const d = Math.hypot(x - bx, y - by); if (d < 280) at = Math.min(at, a + d / 1250); }
  for (const [a, bx, by] of TRAIL) if (Math.hypot(x - bx, y - by) < 84) { at = Math.min(at, a); break; }
  return at;
}
const TILES = [];
for (let r = -5; r < 13; r++) for (let q = -10; q < 18; q++) {
  const x = (q + r * 0.5) * S + 40, y = r * 0.866 * S + 30;
  if (x > -120 && x < 1400 && y > -110 && y < 830) TILES.push([x, y, (((q % 2) + 2) % 2) + 2 * (((r % 2) + 2) % 2), wakes(x, y), TILES.length]);
}
const hex = (x, y, r) => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 6.2832 + 0.5236; return [x + r * Math.cos(a), y + r * Math.sin(a), 1]; });
function floor(P, t) {
  P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: "#050615", wob: 0 });
  const R = S / 1.732 - 4;
  for (const [x, y, k, at, i] of TILES) {
    const age = t - at;
    if (age < 0) {
      P.fill(hex(x, y, R), { col: "#1b2150", col2: "#0a0c26", grad: [x - 30, y - 50, x + 30, y + 50], hard: 0.3, wob: 0, step: 24, rim: "#3f7fd8", rimW: 3.5, rimDir: [-0.5, -0.86] });
      continue;
    }
    const up = age > 0.6 ? 1 : outBack(ramp(0, 0.16, age)), r = R * (0.82 + 0.18 * up), lift = 9 * up, [c, d] = TINT[k], hot = Math.exp(-age * 16);
    P.fill(hex(x, y + 6, r), { col: d, wob: 0, step: 24, ink: "#04040c", inkW: 3 });
    P.fill(hex(x, y - lift, r), { col: c, col2: d, grad: [x - 20, y - 60, x + 30, y + 66], hard: 0.35, wob: 0, step: 24, tex: 0.12, rim: "#fff6e0", rimW: 6, rimDir: [-0.5, -0.86], ink: d, inkW: 2 });
    P.line([[x - r * 0.55, y - lift - r * 0.28], [x - r * 0.1, y - lift - r * 0.62]], [0, 7, 0], "#ffffff", { a1: 0.75, wob: 0 });
    if (hot > 0.04) P.fill(hex(x, y - lift, r * 1.04), { col: [2.2, 2.3, 2], a1: hot, wob: 0, step: 24 });
    else if (age < 2 && hash(i + Math.floor(t * 12)) > 0.93) P.fill(oval(x + 30 * (hash(i) - 0.5), y - lift + 24 * (hash(i + 1) - 0.5), 5, 5, 6), { col: [2.4, 2.4, 2.4], wob: 0 });
  }
}
function vader(P, a, t) {
  const c = Math.cos(a), n = Math.sin(a), at = ([x, y, k]) => [VADER[0] + x * c - y * n, VADER[1] + x * n + y * c, k];
  const q = (pts) => pts.map(at), both = (half) => [...half, ...half.slice().reverse().filter((p) => p[1]).map(([x, y, k]) => [x, -y, k])];
  const sway = 12 * Math.sin(t * 9);
  P.fill(oval(VADER[0] + 26, VADER[1] + 30, 215, 200, 24), { col: "#01010a", a1: 0.6, soft: 34 });
  P.fill(oval(VADER[0], VADER[1], 290, 290, 24), { col: [0.34, 0.01, 0.02], add: 1, a1: 0.7, soft: 90, wob: 0 });
  const cape = both([[60, 0], [52, 118], [-4, 176], [-70, 214], [-104, 190], [-166, 210 + sway], [-188, 150], [-252, 122 + sway], [-238, 66], [-282 - sway, 0, 1]]);
  P.fill(q(cape), { col: "#1a1424", col2: "#05040b", grad: [...at([40, 0]), ...at([-270, 0])], hard: 0.4, jag: 8, tex: 0.3, ink: INK, inkW: 8, rim: "#ff3a2e", rimW: 11, rimDir: [-c, -n] });
  for (const s of [1, -1]) for (const [l, w] of [[[[-20, 60], [-60, 130], [-58, 214]], 13], [[[-50, 40], [-130, 100], [-162, 206]], 16], [[[-66, 20], [-160, 56], [-244, 122]], 12]]) {
    const p = l.map(([x, y]) => at([x, y * s]));
    P.line(p, [0, w, 2], "#000000", { a1: 0.95 }); P.line(l.map(([x, y]) => at([x, (y + 11) * s])), [0, w * 0.34, 0], "#c2262a", { a1: 0.9 });
  }
  for (const s of [1, -1]) P.fill(q([[92, 34], [150, 26], [184, 40, 1], [160, 50], [178, 70, 1], [146, 70], [150, 92, 1], [108, 80], [84, 62]].map(([x, y, k]) => [x, y * s, k])), { col: "#c8601c", col2: "#4a1606", grad: [...at([170, 50 * s]), ...at([90, 50 * s])], hard: 0.5, ink: INK, inkW: 5 });
  P.fill(q(both([[86, 0], [70, 90], [18, 138], [-60, 126], [-96, 0]])), { col: "#2a2436", col2: "#0a0812", grad: [...at([60, -60]), ...at([-60, 60])], hard: 0.5, ink: INK, inkW: 6, rim: "#ff3a2e", rimW: 9 });
  P.fill(q(both([[70, 0], [62, 74], [12, 104], [-44, 134, 1], [-70, 96], [-98, 56], [-108, 0]])), { col: "#161020", col2: "#06040c", grad: [...at([40, -80]), ...at([-70, 80])], hard: 0.5, ink: INK, inkW: 7, rim: "#ff4a36", rimW: 10, rimDir: [-c, -n] });
  P.fill(q(both([[58, 0], [52, 34], [128, 18, 1], [132, 0]])), { col: "#8a809c", col2: "#1a1626", grad: [...at([128, -20]), ...at([60, 20])], hard: 0.5, ink: INK, inkW: 5 });
  for (const u of [74, 90, 106]) P.line(q([[u, 30 - (u - 74) * 0.36], [u + 10, 0], [u, -30 + (u - 74) * 0.36]]), [3, 6, 3], "#05040a");
  for (const s of [1, -1]) {
    const [x, y] = at([60, 48 * s]);
    P.fill(oval(x, y, 24, 24, 14), { col: "#0b0d22", ink: "#8a809c", inkW: 8 });
    P.fill(oval(x + 7 * c, y + 7 * n, 7, 7, 8), { col: [3, 0.5, 0.35], wob: 0 });
    P.fill(oval(x - 6, y - 7, 4, 4, 6), { col: [2.4, 2.5, 2.8], wob: 0 });
  }
  ["#ff3a2a", "#e8f4ff", "#ffb13a"].forEach((col, i) => {
    const [x, y] = at([6 + 28 * i, -116 + 9 * i]);
    P.fill(oval(x, y, 11, 11, 10), { col, ink: INK, inkW: 5 });
    P.fill(oval(x, y, 24, 24, 10), { col, add: 1, a1: 0.35, soft: 14, wob: 0 });
  });
  const dome = oval(...at([-22, 0]), 82, 82, 30);
  P.fill(dome, { col: "#4c4464", col2: "#0b0914", grad: [VADER[0] - 70, VADER[1] - 80, VADER[0] + 30, VADER[1] + 40], hard: 0.3, ink: INK, inkW: 6, rim: "#ff5040", rimW: 9, rimDir: [-c, -n] });
  P.line(q([[58, 0], [-20, 0], [-102, 0]]), [3, 12, 3], "#181424"); P.line(q([[54, -5], [-20, -6], [-96, -5]]), [0, 4, 0], "#a99ac8");
  P.line([[VADER[0] - 66, VADER[1] - 6], [VADER[0] - 52, VADER[1] - 46], [VADER[0] - 12, VADER[1] - 66]], [0, 17, 0], [1.7, 1.6, 1.9]);
  P.fill(oval(VADER[0] + 6, VADER[1] - 56, 7, 7, 8), { col: [2.2, 2.2, 2.5], wob: 0 });
}
function redSword(P, a, t) {
  const ang = (u) => a + mix(-1.25, 1.35, smooth(-0.1, 1.2, u)), pt = (u, r) => [VADER[0] + r * Math.cos(ang(u)), VADER[1] + r * Math.sin(ang(u))];
  const out = Array.from({ length: 14 }, (_, i) => pt(t - 0.42 + (0.42 * i) / 13, 366)), mid = out.map((_, i) => pt(t - 0.42 + (0.42 * i) / 13, 274));
  P.line(mid, [0, 90, 170], [0.75, 0.02, 0.02], { add: 1, soft: 30, a1: 0.7, wob: 0 });
  P.line(out, [0, 6, 18], [2.4, 0.2, 0.1], { add: 0.5, wob: 0 });
  const g = pt(t, 150), e = pt(t, 392), arm = [pt(t, 56), pt(t, 120), g];
  P.line(arm, [86, 62, 46], INK); P.line(arm, [70, 48, 34], "#1c1628"); P.line(arm, [0, 9, 0], "#e0342a");
  P.line([pt(t, 128), pt(t, 176)], [26, 26], INK); P.line([pt(t, 130), pt(t, 174)], [16, 16], "#6a6478");
  P.line([pt(t, 180), e], [86, 70], [0.6, 0.02, 0.01], { add: 1, soft: 40, a1: 0.7, wob: 0 });
  P.line([pt(t, 180), e], [26, 20], RED, { wob: 0 }); P.line([pt(t, 182), pt(t, 386)], [9, 7], [3.2, 2.4, 2.2], { wob: 0 });
}
function pose(P, p, t, arm) {
  const sq = 0.14 * Math.exp(-p.u * 14), k = 0.5 * (1 + 0.3 * p.h), c = Math.cos(p.lean), n = Math.sin(p.lean);
  const at = (x, y) => [p.x + (x * c - y * n) * (1 + sq), p.y + (x * n + y * c) * (1 - sq)];
  P.fill(oval(p.x, p.y + 10, 130, 110), { col: "#03020c", a1: 0.7, soft: 44 });
  const robe = [[-44, 30], [-92, 74], [-118, 132, 1], [-62, 118], [-30, 148, 1], [6, 122], [46, 150, 1], [70, 116], [120, 128, 1], [90, 70], [44, 30]].map(([x, y, h]) => [...at(x * k * 2.3, y * k * 2.3), h]);
  P.fill(robe, { col: "#c49a62", col2: "#3a2418", grad: [p.x - 50, p.y + 30, p.x + 70, p.y + 140], hard: 0.5, tex: 0.4, ink: INK, inkW: 7, rim: "#b6ffb0", rimW: 9, rimDir: [-0.7, -0.5] });
  const [, , gx, gy] = arm, limb = [at(0, 62), [(p.x + gx) / 2 + 6, (p.y + gy) / 2 + 30], [gx, gy]];
  P.line(limb, [52, 40, 30], INK); P.line(limb, [40, 30, 21], "#9a744a");
  P.with((x, y) => [...at((x - 640) * k, (y - 250) * k), k], () => head(P, { t, open: 0.52, droop: -46 * p.fly }));
}
// the tumble keeps his face: the same pose turning over, the blade a ring round it
function wheel(P, p, t, grip) {
  const k = 1 + 0.25 * p.h, turn = t * 27, at = (r, a) => [p.x + r * k * Math.cos(a), p.y + r * k * Math.sin(a)];
  const arc = (r, a, span) => Array.from({ length: 14 }, (_, i) => at(r, a - span * (1 - i / 13)));
  P.fill(oval(p.x, p.y, 190 * k, 180 * k), { col: "#03020c", a1: 0.65, soft: 46 });
  P.fill(oval(p.x, p.y, 170 * k, 170 * k), { col: [0.04, 0.36, 0.12], add: 1, soft: 50, wob: 0 });
  for (const [r, q, w, col, a1] of [[150, 1.6, 30, "#8ea55c", 0.6], [172, 4.4, 24, "#8ea55c", 0.45], [128, 3.2, 12, "#f4fccd", 0.8], [208, 0.2, 8, "#d8ffe0", 0.85]]) P.line(arc(r, turn * 0.8 + q, 1.9), [0, w, 0], col, { a1 });
  pose(P, { ...p, lean: (p.u - 0.5) * 4.2, fly: 1 }, t, [0, 0, ...grip]);
}

export function shot7(F, t) {
  const u = smooth(0, 1.1, t), punch = BLOWS.reduce((v, [a]) => v + (t >= a ? 0.07 * Math.exp(-(t - a) * 14) : 0), 0);
  const cam = { x: mix(622, 668, u), y: mix(372, 344, u), zoom: mix(1.04, 1.16, u) + punch, roll: mix(-0.1, 0.08, u) };
  const p = path(t), a = Math.atan2(path(t - 0.16).y - VADER[1], path(t - 0.16).x - VADER[0]);
  F.cels((P) => floor(P, t), cam);
  F.cels((P) => {
    for (const [at, x, y] of BLOWS) {
      const age = t - at; if (age < 0 || age > 0.13) continue;
      const R = 250 * (1 - age / 0.13) + 40, star = Array.from({ length: 16 }, (_, i) => { const u = (i / 16) * 6.2832 + at * 7, r = i % 2 ? R * 0.2 : R * (i % 4 ? 0.6 : 1); return [x + r * Math.cos(u), y + r * Math.sin(u), 1]; });
      P.fill(star, { col: [2.8, 2.7, 2.1], wob: 0 });
    }
    P.with((x, y) => [VADER[0] + (x - VADER[0]) * 1.12, VADER[1] + (y - VADER[1]) * 1.12, 1.12], () => { redSword(P, a, t); vader(P, a, t); });
    P.fill(oval(p.x + 60 * p.h, p.y + 40 + 160 * p.h, 78 - 20 * p.h, 46 - 12 * p.h), { col: "#000008", a1: 0.65, soft: 16 });
  }, cam);
  F.cels((P) => {
    const lead = Math.atan2(bladeAt(t)[1] - p.y, bladeAt(t)[0] - p.x), span = p.tumble ? 3.6 : 2.1 * Math.max(0, 1 - Math.abs(p.u < 0.5 ? p.u : p.u - 1) * 4.5);
    if (span > 0.1) {
      const sweep = (r) => Array.from({ length: 22 }, (_, i) => { const q = lead - span * (1 - i / 21); return [p.x + r * Math.cos(q), p.y + 18 + r * 0.9 * Math.sin(q)]; });
      P.line(sweep(196), [0, 46, 92], [0.03, 0.5, 0.16], { add: 1, soft: 18, a1: 0.8, wob: 0 });
      P.line(sweep(264), [0, 14, 32], GREEN, { add: 0.5, wob: 0 });
      P.line(sweep(264).slice(7), [0, 4, 10], [2.8, 3.2, 2.8], { wob: 0 });
    }
    const arm = bladeAt(t), [ex, ey, gx, gy] = arm;
    const from = p.tumble ? [p.x + (gx - p.x) * 0.7, p.y + (gy - p.y) * 0.7] : [gx, gy];
    if (p.tumble) wheel(P, p, t, from);
    else pose(P, p, t, arm);
    P.line([from, [ex, ey]], [50, 46], [0.05, 0.5, 0.15], { add: 1, soft: 24, wob: 0 });
    P.line([from, [ex, ey]], [19, 15], GREEN, { wob: 0 }); P.line([from, [ex, ey]], [8, 6], [3, 3.2, 3], { wob: 0 });
    if (!p.tumble) P.fill(oval(gx, gy, 23, 23, 14), { col: "#b8ca82", col2: "#55653f", grad: [gx - 16, gy - 16, gx + 16, gy + 16], hard: 0.55, ink: INK, inkW: 6 });
    for (const [at, x, y] of BLOWS) {
      const age = t - at; if (age < 0) continue;
      burst(P, age, x, y, 26, 430, "#fff4c0", x); burst(P, age * 1.2, x, y, 14, 300, "#8affb0", y);
    }
    dust(P, t, [0.9, 1, 1.5], 30, 17);
  }, cam);
  const hot = BLOWS.reduce((v, [at]) => Math.max(v, t >= at ? Math.exp(-(t - at) * 18) : 0), 0);
  return { ...LOOK, bloom: 0.3 + 0.18 * hot, vig: 0.42, sat: 1.1, knee: 1.08, flash: 0.06 * clamp(hot * 1.6 - 0.6), flashC: [1, 0.97, 0.85], zoomBlur: 0.022 * hot };
}
