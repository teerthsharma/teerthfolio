// The five bridges (RIVER.bridges) as low arches: one height profile, read by the drawing, the pup and whatever else walks
// there. `a` is metres across the water from the deck's middle, `s` metres along the flow. Also the troll under one of them.

import { RIVER, riverAt } from "./river.js";

export const ARCH = { high: 1.5, dive: 1.9, tall: 1.65, half: 1.1, run: 2.4, rail: 0.6, low: 0.25, hop: 0.7, hopTime: 0.45, hopSpeed: 11.5, leap: 1, leapTime: 0.6, notes: 8, sink: 9 };

export const SPANS = RIVER.bridges.map((b) => {
  const r = riverAt(b.x, b.z), f = Math.hypot(r.flowX, r.flowZ);
  return { ...b, fx: r.flowX / f, fz: r.flowZ / f, half: r.half, span: r.half * 2 + 2.4 };
});

export const along = (b, x, z) => (x - b.x) * b.fx + (z - b.z) * b.fz;
export const across = (b, x, z) => (x - b.x) * b.fz - (z - b.z) * b.fx;
export const xAt = (b, a, s) => b.x + a * b.fz + s * b.fx;
export const zAt = (b, a, s) => b.z - a * b.fx + s * b.fz;

const smooth = (v) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
export function profile(span, a) {
  const u = (2 * a) / span;
  return u * u < 1 ? ARCH.high * (1 - u * u) ** 2 : 0;
}
export function slopeAt(span, a) {
  const u = (2 * a) / span;
  return u * u < 1 ? (-8 * ARCH.high * u * (1 - u * u)) / span : 0;
}

export const railEnd = (span) => (span / 2) * Math.sqrt(1 - Math.sqrt(ARCH.low / ARCH.high)); // past it the deck is low: step off

export function atRail(x, z) { // the outside of a rail, where a route must not cross
  return SPANS.some((b) => {
    const s = Math.abs(along(b, x, z)) - b.width / 2;
    return s > -0.4 && s < 0.9 && Math.abs(across(b, x, z)) < railEnd(b.span);
  });
}

export function deckY(x, z) { // 0 off every deck, fading over half a metre past a side
  let y = 0;
  for (const b of SPANS) {
    if (Math.abs(x - b.x) + Math.abs(z - b.z) > b.span) continue;
    const side = Math.abs(along(b, x, z)) - b.width / 2;
    if (side < 0.5) y = Math.max(y, profile(b.span, across(b, x, z)) * (1 - smooth(side / 0.5)));
  }
  return y;
}
export function standY(ground, x, z) {
  const d = deckY(x, z);
  return d > 0 ? Math.max(ground, d) : ground;
}

function moveAlong(seal, b, by) {
  const v = seal.vx * b.fx + seal.vz * b.fz;
  seal.x += by * b.fx;
  seal.z += by * b.fz;
  seal.vx -= v * b.fx;
  seal.vz -= v * b.fz;
}
function moveAcross(seal, b, by) {
  const v = seal.vx * b.fz - seal.vz * b.fx;
  seal.x += by * b.fz;
  seal.z -= by * b.fx;
  seal.vx -= v * b.fz;
  seal.vz += v * b.fx;
}

// Thrown, ridden or whirled off: whatever the pup was doing at a bridge is over.
export function dropBridge(seal) {
  seal.leap = seal.hop = seal.jump = seal.pitch = seal.roll = seal.lift = seal.duck = seal.from = 0;
  seal.deck = null;
}

// The pup at a bridge, one physics step (lib/world/motion.js): dry it rides the arch between the rails, swimming it ducks
// under and leaps out the far side. Writes seal.lift and seal.jump (m), pitch and roll, and the note and splash counters.
export function stepBridge(seal, dt, flat, ox, oz) {
  let b = null, a = 0, s = 0;
  if (!flat) {
    for (const c of SPANS) {
      s = along(c, seal.x, seal.z);
      a = across(c, seal.x, seal.z);
      if (Math.abs(s) < c.width / 2 + ARCH.half + ARCH.run && Math.abs(a) < c.span / 2) {
        b = c;
        break;
      }
    }
  }
  const wet = seal.water > 0;
  seal.swim = wet && (seal.water >= 0.35 || Boolean(seal.swim));
  let on = null;
  if (b && !wet && !(seal.duck > 0)) {
    const h = profile(b.span, a), was = seal.deck === b.name, half = b.width / 2, before = along(b, ox, oz);
    if (!was && h > 0.35 && Math.abs(before) > half) { // from the side the rail is a wall
      if (Math.abs(s) < half + 0.6) moveAlong(seal, b, Math.sign(before) * Math.min(half + 0.6, Math.abs(before) + ARCH.sink * dt) - s);
    } else if (was || Math.abs(s) <= half) {
      const limit = half - ARCH.rail * smooth((h - ARCH.low) / 0.5);
      if (h > ARCH.low && Math.abs(s) > limit) {
        moveAlong(seal, b, Math.sign(s) * limit - s);
        s = Math.sign(s) * limit;
        a = across(b, seal.x, seal.z);
      }
      if (Math.abs(s) <= half) on = b;
    }
  }
  const out = b && b.width / 2 + ARCH.half; // a pup that has ducked stays in the channel until it is past, never up through the deck
  const under = b && (seal.swim || (seal.duck > 0 && Math.abs(s) < out)) && !(seal.leap > 0 && seal.left === b.name) && Math.abs(a) < b.half + 0.3; // a long leap dives under the next one
  if (under) {
    const was = seal.duck > 0;
    if (!was) seal.from = Math.abs(s) > b.width / 2 ? Math.sign(s) : -Math.sign(seal.vx * b.fx + seal.vz * b.fz);
    seal.duck = Math.min(smooth(1 - (Math.abs(s) - out) / ARCH.run), (seal.duck || 0) + ARCH.sink * dt); // in from a bank: a dive, not a drop
    // the stone feet keep a swimmer in the channel
    const limit = b.half + 0.3 - (0.3 + 0.4 * b.half) * seal.duck;
    if (Math.abs(s) < out && Math.abs(a) > limit) moveAcross(seal, b, -Math.sign(a) * Math.min(Math.abs(a) - limit, ARCH.sink * dt));
    if (seal.from && Math.sign(s) === -seal.from && Math.abs(s) >= out) {
      seal.leap = ARCH.leapTime;
      seal.deep = seal.duck;
      seal.left = b.name;
      seal.duck = 0;
      seal.from = 0;
      seal.splash = (seal.splash || 0) + 1;
    }
  } else {
    seal.duck = Math.max(0, (seal.duck || 0) - 5 * dt); // out of the channel: it surfaces, never pops
  }

  seal.jump = 0;
  seal.pitch = 0;
  seal.roll = 0;
  seal.lift = seal.duck > 0 ? -ARCH.dive * seal.duck : wet || flat ? 0 : deckY(seal.x, seal.z);
  if (seal.duck > 0) seal.pitch = 0.35 * Math.sin(Math.PI * seal.duck);
  if (on) {
    const dh = slopeAt(on.span, a), sin = Math.sin(seal.heading), cos = Math.cos(seal.heading);
    seal.lift = profile(on.span, a);
    seal.pitch = -Math.atan(dh * (sin * on.fz - cos * on.fx));
    seal.roll = Math.atan(dh * (cos * on.fz + sin * on.fx));
    const fast = Math.abs(seal.vx * on.fz - seal.vz * on.fx) > ARCH.hopSpeed;
    if (fast && seal.deck === on.name && a * seal.deckA <= 0 && !(seal.hop > 0)) seal.hop = ARCH.hopTime;
    seal.deckA = a;
    const note = Math.round(Math.min(1, Math.max(0, a / on.span + 0.5)) * (ARCH.notes - 1));
    if (seal.deck !== on.name || note !== seal.note) {
      seal.note = note;
      seal.plank = (seal.plank || 0) + 1;
    }
  }
  seal.deck = on ? on.name : null;

  if (seal.hop > 0) {
    seal.hop = Math.max(0, seal.hop - dt);
    seal.jump = ARCH.hop * Math.sin(Math.PI * (1 - seal.hop / ARCH.hopTime));
    if (!seal.hop) seal.impact = Math.max(seal.impact, 0.6);
  }
  if (seal.leap > 0) {
    seal.leap = Math.max(0, seal.leap - dt);
    const u = 1 - seal.leap / ARCH.leapTime;
    const air = 1 - seal.duck;
    seal.lift = seal.duck > 0 ? -ARCH.dive * seal.duck : -ARCH.dive * seal.deep * Math.max(0, 1 - u / 0.3);
    seal.jump = ARCH.leap * Math.sin(Math.PI * u) * air;
    seal.pitch = -0.55 * Math.cos(Math.PI * u) * Math.sin(Math.PI * Math.min(1, u * 1.3)) * air;
    if (!seal.leap) seal.splash += 1;
  }
}

export const TROLL_BRIDGE = SPANS.find((b) => b.name === "Moat Road Bridge");
export const TROLL = { eyes: 1, rise: 0.3, down: 5.2, gone: 5.6, near: 14, away: 20, chance: 0.5 };
export const troll = { at: null, near: false, head: [0, 0, 0] };

export function stepTroll(state, t, pup, rand, seen = true) { // seconds into its appearance, or -1; one draw an approach
  const d = Math.hypot(pup.x - TROLL_BRIDGE.x, pup.z - TROLL_BRIDGE.z);
  if (state.at !== null && t - state.at > TROLL.gone) state.at = null;
  if (d > TROLL.away) state.near = false;
  else if (d < TROLL.near && seen && !state.near) {
    state.near = true;
    if (state.at === null && rand() < TROLL.chance) state.at = t;
  }
  return state.at === null ? -1 : t - state.at;
}
