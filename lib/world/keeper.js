// PENGUIN KEEPER: one goal, one ball, a penguin in big mittens. Pure: the ball is an ordinary prop (motion.js moves it and the
// pup shoves it); this decides saves, goals and the fish line. components/world/life/Keeper.jsx draws it.

import { isBelow } from "./below.js";
import { MOTION } from "./motion.js";

const x = -19.5, z = 13.5;
export const PITCH = { x, z, half: 3.2, goalZ: z - 4, spotZ: z + 2, lineZ: z - 3.3, netZ: z - 5.5, crowdX: x - 3.5 };
export const BALL_R = 0.5;
const ICE = 1; // the pitch is ice: the ball gets back this much of MOTION.propFriction's 1.4
export const FISH = 10;
export const CROWD = Array.from({ length: 6 }, (_, i) => ({ x: PITCH.crowdX, z: PITCH.goalZ + 1.6 + i * 0.9 }));

// posts, the net's back and sides, the row of penguins (lib/world/wild.js adds them to the island's solid things)
export const PITCH_COLLIDERS = [
  ...[-1, 1].map((s) => ({ x: x + s * PITCH.half, z: PITCH.goalZ, radius: 0.22 })),
  ...[-1, 1].flatMap((s) => [0.6, 1.25].map((d) => ({ x: x + s * PITCH.half, z: PITCH.goalZ - d, radius: 0.35 }))),
  ...[-2.7, -1.8, -0.9, 0, 0.9, 1.8, 2.7].map((dx) => ({ x: x + dx, z: PITCH.netZ, radius: 0.45 })),
  ...CROWD.map((c) => ({ ...c, radius: 0.45 })),
];

// size: the drawn scale; reach: how far from its middle a ball's centre is stopped; body: what the pup bumps into
export const KEEPERS = [
  { size: 1.5, reach: 1.1, body: 0.6, speed: 1.6, lunge: 0.35, dive: 3.5, react: 0.3 },
  { size: 2.7, reach: 1.45, body: 1.0, speed: 0.9, lunge: 0.15, dive: 2, react: 0.32 },
];

export function makeKeeper() {
  const ball = { kind: "beachball", x, z: PITCH.spotZ, y: 0, vx: 0, vz: 0, radius: BALL_R, mass: 0.6, spin: 0, hit: 0 };
  return { ball, big: false, fish: 0, goals: 0, saves: 0, lift: 0, mode: "ready", t: 0, now: 0, x, seen: x, since: -1, dive: 0, lunge: 0, cool: 0, idle: 0, away: 0, from: [x, PITCH.spotZ, 0], prevX: x, prevZ: PITCH.spotZ, netX: 0, netAt: -9, swapAt: -9, liftAt: -9 };
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const set = (K, mode) => { K.mode = mode; K.t = 0; K.idle = 0; };
const still = (b) => { b.vx = b.vz = b.spin = 0; };

function toss(K, world) {
  const i = world.props.indexOf(K.ball);
  if (i !== -1) world.props.splice(i, 1);
  still(K.ball);
  K.from[0] = K.ball.x;
  K.from[1] = K.ball.z;
  K.from[2] = K.ball.y;
  set(K, "toss");
}

function home(K, world) {
  Object.assign(K.ball, { x, z: PITCH.spotZ, y: 0, hit: 0 });
  still(K.ball);
  K.prevX = x;
  K.prevZ = PITCH.spotZ;
  if (!world.props.includes(K.ball)) world.props.push(K.ball);
  set(K, "ready");
}

function save(K, world, L) {
  const b = K.ball, v = Math.hypot(b.vx, b.vz);
  K.saves += 1;
  K.cool = 0.6;
  L.squeak += 1;
  if (v < 6) {
    const i = world.props.indexOf(b);
    if (i !== -1) world.props.splice(i, 1);
    still(b);
    set(K, "held");
  } else {
    b.vz = Math.abs(b.vz) * 0.3 + 3;
    b.vx = (b.x - K.x) * 3;
    b.z = Math.max(b.z, PITCH.lineZ + 0.35);
    b.hit = 1;
  }
}

function play(K, dt, world, L) {
  const b = K.ball, spec = KEEPERS[+K.big], line = PITCH.lineZ, range = PITCH.half - spec.body * 0.7;
  const slick = Math.exp(ICE * dt);
  b.vx *= slick;
  b.vz *= slick;
  K.seen += (b.x - K.seen) * (1 - Math.exp(-dt / 0.15));
  const coming = b.vz < -2.5 && b.z > line && b.z - line < 8;
  if (coming) {
    K.since = K.since < 0 ? 0 : K.since + dt;
    if (K.since >= spec.react && !K.dive) {
      const d = b.x + (b.vx * (line - b.z)) / b.vz - K.x;
      if (Math.abs(d) > spec.body * 0.5) { K.dive = Math.sign(d); K.lunge = spec.lunge; }
    }
  } else if (K.cool <= 0) { K.since = -1; K.dive = 0; K.lunge = 0; }
  if (K.dive) {
    const s = Math.min(K.lunge, spec.dive * dt);
    K.x += K.dive * s;
    K.lunge -= s;
  } else {
    const v = spec.speed * (coming ? 0.3 : 1) * dt;
    K.x += clamp(clamp(K.seen, x - range, x + range) - K.x, -v, v);
  }
  K.x = clamp(K.x, x - range, x + range);

  // swept, so a slow frame cannot carry the ball through him or past the line unseen
  const zc = line + 0.3;
  const crossed = K.prevZ > zc && b.z <= zc && Math.abs(K.prevX + ((b.x - K.prevX) * (K.prevZ - zc)) / (K.prevZ - b.z) - K.x) < spec.reach;
  const touched = b.z > PITCH.goalZ && Math.hypot(b.x - K.x, b.z - line) < spec.body + BALL_R;
  if (K.cool <= 0 && (crossed || touched)) {
    if (crossed) { b.x = K.prevX + ((b.x - K.prevX) * (K.prevZ - zc)) / (K.prevZ - b.z); b.z = zc; }
    save(K, world, L);
    return;
  }
  if (K.prevZ > PITCH.goalZ && b.z <= PITCH.goalZ && Math.abs(b.x - x) < PITCH.half) {
    K.goals += 1;
    K.netX = b.x - x;
    K.netAt = K.now;
    b.vx *= 0.25;
    b.vz *= 0.25;
    if (K.fish < FISH && ++K.fish === FISH) K.lift = 3;
    L.cheer.n += 1;
    L.cheer.x = x;
    L.cheer.z = PITCH.goalZ + 0.6;
    set(K, "goal");
    return;
  }
  const far = Math.hypot(b.x - x, b.z - PITCH.spotZ);
  K.idle = Math.hypot(b.vx, b.vz) < 0.4 && far > 0.4 ? K.idle + dt : 0;
  if (far > 10 || b.z < PITCH.netZ - 0.6 || K.idle > (Math.hypot(L.seal.x - b.x, L.seal.z - b.z) < 4 ? 6 : 1.5)) toss(K, world);
}

export function tickKeeper(K, dt, world, L) {
  if (world.hold) return;
  const seal = L.seal, near = Math.hypot(seal.x - x, seal.z - z);
  K.now += dt;
  K.t += dt;
  K.cool -= dt;
  K.away = near > 30 ? K.away + dt : 0;
  if (K.away > 20 && (K.fish || K.big || K.mode !== "ready")) {
    K.fish = K.lift = 0;
    K.big = false;
    K.x = K.seen = x;
    home(K, world);
  }
  if (isBelow(seal.x)) return; // nobody moves or slows the ball down there: the game waits
  if (K.lift && seal.flight === 0 && !seal.water && near < 14 && K.mode !== "goal") {
    K.lift -= 1;
    K.liftAt = K.now;
    Object.assign(seal, { vx: 0, vz: 0, speed: 0, airHeight: 4.5, flight: 1.1, flightTime: 1.1 });
    L.cheer.n += 1;
    L.cheer.x = seal.x;
    L.cheer.z = seal.z;
  }

  const b = K.ball, line = PITCH.lineZ;
  if (K.mode === "ready") play(K, dt, world, L);
  else if (K.mode === "held") {
    b.x = K.x;
    const { size } = KEEPERS[+K.big];
    b.z = line + 0.4 * size;
    b.y = 0.36 * size - BALL_R;
    if (K.t > 0.9) toss(K, world);
  } else if (K.mode === "goal") {
    if (K.t > 2.4) {
      if (K.fish >= FISH / 2 && !K.big) { K.big = true; K.swapAt = K.now; }
      toss(K, world);
    }
  } else if (K.t >= 0.75) home(K, world);
  else {
    const k = K.t / 0.75;
    b.x = K.from[0] + (x - K.from[0]) * k;
    b.z = K.from[1] + (PITCH.spotZ - K.from[1]) * k;
    b.y = Math.sin(Math.PI * k) * KEEPERS[+K.big].size * 1.8 + K.from[2] * (1 - k);
  }
  if (K.mode !== "ready") { K.since = -1; K.dive = K.lunge = 0; }
  K.prevX = b.x;
  K.prevZ = b.z;

  const dx = seal.x - K.x, dz = seal.z - line, d = Math.hypot(dx, dz) || 1e-6, min = KEEPERS[+K.big].body + MOTION.sealRadius;
  if (d < min && !seal.air) {
    seal.x = K.x + (dx / d) * min;
    seal.z = line + (dz / d) * min;
    const into = (seal.vx * dx + seal.vz * dz) / d;
    if (into < 0) { seal.vx -= (into * dx) / d; seal.vz -= (into * dz) / d; }
  }
}
