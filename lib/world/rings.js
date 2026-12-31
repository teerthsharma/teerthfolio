// RIVER RINGS: seven ice rings over the glacier river. The current carries the pup through them; all seven in one ride and the
// last one throws it out over the moat. Pure: components/world/life/Rings.jsx draws it.

import { GLACIER, RIVER, waterGap } from "./river.js";

export const PASS = 1.35;
const POOL = [62.6, 73], END = [46, -12];
export const LAND = [46, -19.5];

const P = GLACIER.points;
const LEG = P.slice(1).map(([bx, bz], i) => {
  const [ax, az] = P[i], len = Math.hypot(bx - ax, bz - az);
  return { ax, az, ux: (bx - ax) / len, uz: (bz - az) / len, len };
});
let total = 0;
for (const l of LEG) { l.s = total; total += l.len; }

// how far down the river (x, z) is, and how far to the side of its middle, into `out`
export function along(px, pz, out = {}) {
  let best = Infinity;
  for (const l of LEG) {
    const dx = px - l.ax, dz = pz - l.az, t = Math.max(0, Math.min(l.len, dx * l.ux + dz * l.uz));
    const d = Math.hypot(dx - l.ux * t, dz - l.uz * t);
    if (d < best) {
      best = d;
      out.s = l.s + t;
      out.lat = dz * l.ux - dx * l.uz;
      out.ux = l.ux;
      out.uz = l.uz;
    }
  }
  out.gap = best;
  return out;
}

function at(s) {
  const l = LEG.findLast((leg) => leg.s <= s) ?? LEG[0], t = Math.min(l.len, s - l.s);
  return { s, x: l.ax + l.ux * t, z: l.az + l.uz * t, ux: l.ux, uz: l.uz };
}

export const RINGS = (() => {
  const free = [], last = along(...END).s + 0.5;
  for (let s = along(...POOL).s + 3; s <= last; s += 0.25) {
    const p = at(s);
    if (RIVER.bridges.every((b) => Math.hypot(p.x - b.x, p.z - b.z) >= 7.05)) free.push(p);
  }
  const from = free[0].s, to = free[free.length - 1].s;
  return Array.from({ length: 7 }, (_, i) => {
    const want = from + ((to - from) * i) / 6;
    const p = free.reduce((a, b) => (Math.abs(b.s - want) < Math.abs(a.s - want) ? b : a));
    return { ...p, off: i % 2 ? -0.35 : 0.35 };
  });
})();

export const BANK = [-1, 1].flatMap((side) =>
  [-13.6, -12.1, -10.6, -9.1].map((z) => {
    let x = END[0] + side * 5.2;
    while (waterGap(x, z) < 0.8) x += side * 0.25;
    return { x: x + side * 0.2 * (z % 2), z, side };
  }),
);

export const sway = (i, t) => 0.25 * Math.sin(t * 1.3 + i * 1.7);

export function makeRings() {
  return { rings: RINGS.map((r) => ({ ...r })), lit: 0, now: 0, s: null, dry: 0, on: false, burstAt: -9, passAt: -9, here: {} };
}

function out(R, L) {
  R.lit = 0;
  L.ring.miss += 1;
}

export function tickRings(R, dt, world, L) {
  if (world.hold) return;
  const seal = L.seal, here = along(seal.x, seal.z, R.here);
  R.now += dt;
  if (R.lit === 7 && R.now - R.burstAt > 2.6) R.lit = 0;
  R.on = seal.water > 0 && here.gap < 5;
  // a ride under way draws an idle pup in toward the middle, so the bend cannot beach it; a held key steers free
  if (R.lit && R.lit < 7 && (seal.water > 0 || R.dry < 0.3) && !seal.throttle && !seal.flight && Math.abs(here.lat) > 0.6 && here.gap < 6) {
    const step = Math.sign(here.lat) * Math.min(Math.abs(here.lat) - 0.6, 8 * dt);
    seal.x += here.uz * step;
    seal.z -= here.ux * step;
  }
  if (seal.flight > 0 || here.gap > 6) {
    if (R.lit && R.lit < 7 && !seal.flight) out(R, L);
    R.s = null;
    return;
  }
  R.dry = seal.water > 0 ? 0 : R.dry + dt;
  if (R.dry > 1.2 && R.lit && R.lit < 7) out(R, L);
  const before = R.s;
  R.s = here.s;
  if (before === null || here.s - before > 8 || R.lit === 7) return;
  for (let i = 0; i < 7; i++) {
    const r = R.rings[i];
    if (!(before < r.s && here.s >= r.s)) continue;
    const through = seal.water > 0 && Math.abs(here.lat - r.off - sway(i, R.now)) < PASS;
    if (!(through && i === R.lit)) {
      if (R.lit) out(R, L);
      if (!(through && i === 0)) continue;
    }
    R.lit += 1;
    R.passAt = R.now;
    L.ring.n += 1;
    L.ring.k = i;
    if (R.lit === 7) {
      R.burstAt = R.now;
      const T = 1.6;
      Object.assign(seal, { vx: (LAND[0] - seal.x) / T, vz: (LAND[1] - seal.z) / T, airHeight: 5.5, flight: T, flightTime: T });
      L.cheer.n += 1;
      L.cheer.x = r.x;
      L.cheer.z = r.z;
    }
  }
}
