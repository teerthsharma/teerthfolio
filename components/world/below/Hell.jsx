"use client";

// Hell that does things: the surf, the vents and the events as lib/world decides them, in four instanced meshes.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, MeshBasicMaterial, Vector3 } from "three";
import { CLAW, COMET, IDS, IMPS, bowl, hev, stepHell, stepRide } from "../../../lib/world/hell-events";
import { inLava } from "../../../lib/world/hell";
import { getUi, live } from "../../../lib/world/store";
import { VENTS, followVents, sinceBlow, swellOf } from "../../../lib/world/vents";
import { boost } from "../Hunt";
import { buildBody, buildFlipper, buildFoot } from "../Penguins";
import { Pool, Ribbon, dye, flush, inst, merge, put } from "../life/hunt/fx";
import { mulberry32 } from "../life/spawn";
import { SOFT, SOLID, part } from "./kit";

const SEEN = 45;
const DEEP = -0.98;
const TRAIL = 34;
const SHEET = 16;
const HOT = ["#fff0a0", "#ffc52a", "#ff7a14", "#ff3010"], CRIMSON = new Color("#8a0618");
const YELLOW = new Color("#ffe04a"), ORANGE = new Color("#ff7a0a"), RED = new Color("#d0120a"), BLACK = new Color("#14040a"), WHITE = new Color("#fff7c0");
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (k) => k * k * (3 - 2 * k);
const mix = (a, b, k) => a + (b - a) * k;
const floorAt = (x, z) => (inLava(x, z) ? DEEP : 0);
const c3 = new Color(), eye = new Vector3();

// a penguin of hell: the island's body in other colours, two horns, flippers up, all one piece
function imp() {
  const body = buildBody();
  body.deleteAttribute("uv");
  const col = body.attributes.color, dark = new Color("#5a0c2e"), belly = new Color("#ff8a2a"), beak = new Color("#2ee8c8");
  for (let i = 0; i < col.count; i++) {
    const r = col.getX(i), b = col.getZ(i);
    if (r - b > 0.3) c3.copy(beak);
    else c3.copy(dark).lerp(belly, clamp(b));
    col.setXYZ(i, c3.r, c3.g, c3.b);
  }
  const flipper = buildFlipper(), foot = buildFoot(), horn = new ConeGeometry(0.09, 0.34, 6);
  return merge([
    body,
    ...[-1, 1].flatMap((s) => [
      part(horn, "#ff2338", { p: [s * 0.2, 0.98, 0], r: [0, 0, -s * 0.55], k: 1.4 }),
      part(flipper, "#3d0a28", { p: [s * 0.3, 0.6, 0], r: [0, 0, s * 2.15] }),
      part(foot, "#2ee8c8", { p: [s * 0.14, 0.05, 0.08] }),
    ]),
  ]);
}

const CRUST = Array.from({ length: 34 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 34, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});
const RING = (() => {
  const rand = mulberry32(31);
  return [[12, 1.95, 0.22, 0.34, 0.95], [9, 1.3, 0.45, 0.2, 0.8]].flatMap(([n, r, h, more, w]) =>
    Array.from({ length: n }, (_, i) => [((i + rand() * 0.3) / n) * Math.PI * 2, r + rand() * 0.12, h + rand() * more, w * (0.85 + rand() * 0.3)]));
})();

function build() {
  const prism = part(new CylinderGeometry(0.5, 0.56, 1, 6), "#ffffff", { p: [0, 0.5, 0] });
  const rock = inst(prism, SOLID, 220, { colors: true });
  const imps = inst(imp(), SOFT, IMPS.n);
  const hot = new Pool(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ toneMapped: false }), 760, true);
  hot.floor = -0.35;
  const ribbon = new Ribbon(8, TRAIL);
  ribbon.mesh.material.forceSinglePass = true;
  const group = new Group();
  group.add(rock, imps, hot.mesh, ribbon.mesh);
  const history = (n) => Array.from({ length: n }, () => ({ x: 0, z: 0, born: -9, on: false }));
  return {
    group, rock, imps, hot, ribbon,
    wake: history(TRAIL), sheet: history(SHEET), woke: 0, sprayed: 0, lit: -9,
    beat: VENTS.map(() => null), id: null, u: 0, hops: 0, ringAt: -9, ringX: 0, ringZ: 0, rumble: 0,
  };
}

const stone = (fx, x, y, z, sx, sy, sz, hex, ry = 0, rx = 0, rz = 0) => dye(fx.rock, put(fx.rock, x, y, z, sx, sy, sz, ry, rx, rz), hex);
const glow = (fx, x, y, z, sx, sy, sz, hex, ry = 0, rx = 0, rz = 0) => dye(fx.hot.mesh, put(fx.hot.mesh, x, y, z, sx, sy, sz, ry, rx, rz), hex);
const spray = (fx, n, x, y, z, out, up, size, life, g = 16) => fx.hot.burst(Math.round(n), x, y, z, out, up, size, life, g, HOT, 0.5);
const ember = (fx, x, y, z, wide, up, size) =>
  fx.hot.emit(x + (Math.random() - 0.5) * wide, y, z + (Math.random() - 0.5) * wide, (Math.random() - 0.5) * 0.8, up * (0.5 + Math.random()), (Math.random() - 0.5) * 0.8, size * (0.6 + Math.random()), 0.8 + Math.random(), -0.6, HOT[Math.floor(Math.random() * 4)]);

function circle(fx, strip, x, y, z, r, width, color, alpha) {
  for (let k = 0; k < TRAIL; k++) {
    const a = (k / (TRAIL - 1)) * Math.PI * 2;
    fx.ribbon.set(strip, k, x + Math.cos(a) * r, y, z + Math.sin(a) * r, -Math.sin(a), 0, Math.cos(a), width, color, alpha, null);
  }
}
function cracks(fx, x, y, z, r, n, t, hex, wide = 0.16) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.sin(i * 7.3) * 0.2, jag = i % 2 ? 0.75 : -0.75;
    glow(fx, x + Math.cos(a) * r, y + 0.05, z + Math.sin(a) * r, wide, 0.07, (r * 6.6) / n, hex, -a + jag * 0.5);
    glow(fx, x + Math.cos(a) * r * (1 + 0.17 * jag), y + 0.05, z + Math.sin(a) * r * (1 + 0.17 * jag), wide * 0.7, 0.06, r * 0.34, HOT[(i + Math.floor(t * 5)) % 2 + 1], -a + Math.PI / 2 + jag);
  }
}
function boulder(fx, x, y, z, r, roll) {
  const c = Math.cos(roll), s = Math.sin(roll);
  for (let i = 0; i < CRUST.length; i++) {
    const [px, py, pz] = CRUST[i], qx = px * c - py * s, qy = px * s + py * c;
    if (i % 4 === 1) glow(fx, x + qx * r * 0.86, y + qy * r * 0.86, z + pz * r * 0.86, r * 0.42, r * 0.42, r * 0.42, HOT[1 + (i % 3)], i, 0, roll);
    else stone(fx, x + qx * r * 0.86, y + qy * r * 0.86 - r * 0.2, z + pz * r * 0.86, r * 0.56, r * 0.4, r * 0.56, i % 3 ? "#3b1420" : "#5a2028", i, i * 0.7, roll);
  }
  glow(fx, x, y, z, r * 1.25, r * 1.25, r * 1.25, "#ff5a0e", roll * 0.5, roll, roll);
  glow(fx, x, y, z, r * 1.2, r * 1.2, r * 1.2, "#ffa018", -roll, 0.8, roll * 0.7);
}

function vents(fx, t, dt, seal, reduced) {
  let rumble = 0;
  for (let i = 0; i < VENTS.length; i++) {
    const v = VENTS[i], d = Math.hypot(v.x - seal.x, v.z - seal.z);
    const since = sinceBlow(v, t), swell = swellOf(v, t), beat = Math.floor((t - v.phase) / v.period);
    const blew = fx.beat[i] !== null && beat > fx.beat[i];
    fx.beat[i] = beat;
    if (d > SEEN) continue;
    const near = clamp(1.25 - d / 30), breath = 1 + Math.sin(t * 1.9 + i * 2) * 0.06 + swell * 0.55 + (since < 0.3 ? 0.4 : 0);
    rumble = Math.max(rumble, near * (swell + (since < 0.8 ? 1 - since / 0.8 : 0)));
    const shake = reduced ? 0 : swell * 0.07 * Math.sin(t * 47);
    for (let k = 0; k < RING.length; k++) {
      const [a, r, h, w] = RING[k], wide = r * (1 + swell * 0.1);
      stone(fx, v.x + Math.cos(a) * wide + shake, 0, v.z + Math.sin(a) * wide, w, h * breath, w, k % 3 ? "#4a3560" : "#66487c", -a);
      if (k % 4 === 0) glow(fx, v.x + Math.cos(a) * wide + shake, h * breath + 0.02, v.z + Math.sin(a) * wide, w * 0.4, 0.05, w * 0.4, swell > 0.3 ? HOT[1] : "#c8300c", -a);
    }
    const hex = swell > 0.66 || since < 0.5 ? HOT[0] : swell > 0.25 ? HOT[1] : Math.sin(t * 2.4 + i) > 0 ? HOT[2] : "#e8400c";
    for (let k = 0; k < 2; k++) glow(fx, v.x, 0.12 + 0.24 * swell + k * 0.01, v.z, 1.75, 0.12 + swell * 0.12, 1.75, hex, (k * Math.PI) / 4);
    if (Math.random() < dt * (reduced ? 3 : 7 + 60 * swell) * near) ember(fx, v.x, 0.4, v.z, 2 + swell, 1.6 + 3 * swell, 0.11 + 0.07 * swell);
    if (since < 0.9) {
      const up = v.height * ease(clamp(since / 0.3)), thin = 1 - clamp((since - 0.3) / 0.6);
      for (let k = 0; k < 11; k++) {
        const q = (k + (t * 9) % 1) / 11, w = (1.4 - q * 0.7) * thin;
        glow(fx, v.x + Math.sin(t * 23 + k * 2) * 0.18, 0.3 + up * q, v.z + Math.cos(t * 19 + k) * 0.18, w, w * 1.3, w, HOT[k % 3 === 0 ? 0 : 1 + (k % 2)], t * 6 + k, k);
      }
    }
    if (blew && since < 0.5) {
      spray(fx, reduced ? 20 : 80, v.x, 0.6, v.z, 5, 15, 0.34, 1.5, 22);
      if (d < 26) Object.assign(live.boom, { n: live.boom.n + 1, x: v.x, z: v.z });
    }
  }
  return rumble;
}

// the wake that cools from yellow to red to black, and the two curling sheets off the pup's sides
function surf(fx, t, dt, seal, reduced) {
  const deep = seal.flight > 0 ? 0 : clamp(((seal.surf ?? 0) - 0.3) / 0.5), fast = deep * clamp((seal.speed - 4.5) / 6);
  const [head] = fx.wake;
  const jumped = Math.hypot(seal.x - head.x, seal.z - head.z) > 6;
  if (jumped) for (const p of [...fx.wake, ...fx.sheet]) Object.assign(p, { x: seal.x, z: seal.z, born: -9, on: false });
  for (const [list, every, key] of [[fx.wake, 0.09, "woke"], [fx.sheet, 0.028, "sprayed"]]) {
    if (t - fx[key] < every) continue;
    fx[key] = t;
    const last = list.pop();
    list.unshift(Object.assign(last, { x: seal.x, z: seal.z, born: t, on: deep > 0.2 && seal.speed > 1.5 && inLava(seal.x, seal.z) }));
    if (last.on) fx.lit = t;
  }
  if (t - fx.lit > 3.3) return;
  for (let k = 0; k < TRAIL; k++) {
    const p = k ? fx.wake[k - 1] : seal, q = fx.wake[Math.min(k, TRAIL - 1)], age = k ? t - p.born : 0;
    const on = k ? p.on : deep > 0.2 && seal.speed > 1.5;
    const alpha = on ? clamp((3.1 - age) / 0.6) : 0, tx = p.x - q.x || 0.001, tz = p.z - q.z;
    // the rim cools first and goes to black crust; the core runs yellow, then red, then black
    if (age < 0.5) c3.copy(ORANGE).lerp(RED, age / 0.5);
    else c3.copy(RED).lerp(BLACK, clamp((age - 0.5) / 0.8));
    fx.ribbon.set(0, k, p.x, DEEP + 0.05, p.z, tx, 0, tz, 1.9 - 0.3 * age, c3, alpha * 0.95, null);
    if (age < 0.35) c3.copy(WHITE).lerp(YELLOW, age / 0.35);
    else if (age < 1.1) c3.copy(YELLOW).lerp(RED, (age - 0.35) / 0.75);
    else c3.copy(RED).lerp(BLACK, clamp((age - 1.1) / 0.9));
    fx.ribbon.set(1, k, p.x, DEEP + 0.07, p.z, tx, 0, tz, 0.85 - 0.18 * age, c3, alpha, null);
  }
  if (fast < 0.05) return;
  const vx = seal.vx / seal.speed, vz = seal.vz / seal.speed;
  for (let side = 0; side < 2; side++) {
    const s = side ? 1 : -1, lx = -vz * s, lz = vx * s;
    for (let k = 0; k < SHEET; k++) {
      const p = k ? fx.sheet[k] : seal, a = k / (SHEET - 1), on = !k || p.on ? fast : 0;
      const h = Math.sin(Math.PI * Math.min(1, 0.22 + a * 0.78)) * 2.2 * fast * (1 + 0.22 * Math.sin(k * 2.4 - t * 19)), out = 0.7 + 2.3 * a + h * 0.22;
      const x = p.x + lx * out, z = p.z + lz * out, lean = 0.55 + a * 0.5, n = Math.hypot(lean, 1);
      const dx = (lx * lean) / n, dy = 1 / n, dz = (lz * lean) / n;
      const mid = DEEP + 0.05 + h / 2;
      eye.set(x + dy * vz, mid + dz * vx - dx * vz, z - dy * vx); // Ribbon widens across tangent x (eye - point): this makes it d
      c3.copy(ORANGE).lerp(RED, clamp(a * 2.5)).lerp(CRIMSON, clamp(a * 2 - 0.8));
      fx.ribbon.set(2 + side, k, x, mid, z, vx, 0, vz, h * 1.15, c3, on * (1 - a * a) * 0.95, eye);
      c3.copy(WHITE).lerp(YELLOW, clamp(a * 2)).lerp(ORANGE, clamp(a * 2 - 1));
      const cx = x + lx * h * 0.5, cz = z + lz * h * 0.5, cy = DEEP + h * (1.02 - 0.25 * a);
      fx.ribbon.set(4 + side, k, cx, cy, cz, vx, 0, vz, 0.55 * (1 - a) + 0.1, c3, on * (1 - a * a), null);
      if (!reduced && on && k > 1 && Math.random() < dt * 4 * fast) fx.hot.emit(cx, cy, cz, lx * 3 + seal.vx * 0.3, 2 + Math.random() * 3, lz * 3 + seal.vz * 0.3, 0.1 + Math.random() * 0.14, 0.5, 18, HOT[Math.floor(Math.random() * 3)]);
    }
    for (let k = SHEET; k < TRAIL; k++) {
      const p = fx.sheet[SHEET - 1];
      fx.ribbon.set(2 + side, k, p.x, DEEP, p.z, vx, 0, vz, 0, RED, 0, null);
      fx.ribbon.set(4 + side, k, p.x, DEEP, p.z, vx, 0, vz, 0, RED, 0, null);
    }
  }
}

const DRAW = {
  comet(fx, u, t, dt, seal, born, crossed, reduced) {
    const y = floorAt(hev.x, hev.z), k = u / COMET.fall;
    const at = (q) => [hev.x - hev.dir * 9 * (1 - q), y + 0.55 + 13 * (1 - q) ** 1.3, hev.z - 8 * (1 - q)];
    if (u < COMET.fall) {
      const [x, h, z] = at(k);
      boulder(fx, x, h, z, 1.15, t * 7);
      for (let i = 0; i < TRAIL; i++) {
        const q = Math.max(0, k - (i / TRAIL) * 0.45), [ax, ay, az] = at(q), [bx, by, bz] = at(q + 0.02);
        c3.copy(WHITE).lerp(ORANGE, clamp(i / 8)).lerp(RED, clamp((i - 8) / 20));
        eye.set(ax, ay + 20, az + 12);
        fx.ribbon.set(6, i, ax, ay, az, bx - ax, by - ay, bz - az, 1.3 * (1 - i / TRAIL), c3, q > 0 ? 1 - i / TRAIL : 0, eye);
        if (i === 0) fx.ribbon.set(6, 0, ax, ay, az, bx - ax, by - ay, bz - az, 1.9, c3, 0.9, eye);
      }
      circle(fx, 7, hev.x, y + 0.08, hev.z, 2.6 - 1.2 * k, 0.22 + 0.2 * k, ORANGE, 0.5 + 0.5 * Math.abs(Math.sin(u * 9)));
      if (Math.random() < dt * 40) ember(fx, x, h, z, 0.8, 1, 0.22);
      if (Math.random() < dt * 25) ember(fx, hev.x, y + 0.1, hev.z, 3, 2, 0.12);
      return k;
    }
    if (crossed(COMET.fall)) spray(fx, reduced ? 16 : 60, hev.x, y + 0.4, hev.z, 7, 8, 0.34, 1);
    const v = u - COMET.fall, left = 1 - clamp((v - COMET.lie) / COMET.out);
    if (!hev.won) {
      boulder(fx, hev.x, y + 0.85 * left, hev.z, 1.05 * left, 0.4);
      cracks(fx, hev.x, y, hev.z, 1.8 * left, 11, reduced ? 0 : t, "#ff5a10", 0.16);
      circle(fx, 7, hev.x, y + 0.09, hev.z, 2.35 + Math.sin(t * 5) * 0.18, 0.32, YELLOW, 0.85 * left);
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7, lick = (0.7 + 0.5 * Math.sin(t * 11 + i * 2.3)) * left;
        glow(fx, hev.x + Math.cos(a) * 1.05 * left, y + 0.5 + lick * 0.6, hev.z + Math.sin(a) * 0.9 * left, 0.3 * left, lick * 1.3, 0.3 * left, HOT[1 + (i % 3)], a + t * 2);
      }
      for (let n = dt * 34 * left; n > Math.random(); n--) ember(fx, hev.x, y + 0.9, hev.z, 1.1, 3.2, 0.2);
    }
    return 0;
  },

  imps(fx, u, t, dt) {
    const sink = clamp((u - IMPS.dur + 0.5) / 0.5) * 2.4;
    for (let i = 0; i < hev.run.length; i++) {
      const f = hev.run[i];
      let x = f.x, z = f.z, y = Math.abs(Math.sin(t * 13 + i * 1.7)) * 0.3, pitch = 0.22, yaw = hev.dir * (Math.PI / 2 - 0.55), roll = Math.sin(t * 13 + i * 1.7) * 0.24;
      if (!f.on) {
        const a = Math.max(0, t - f.at), air = Math.min(a, 0.62), side = (i % 3 === 0 ? -1 : 1) * 2.2;
        x += hev.dir * air * 5.5;
        z += side * air;
        y = Math.max(0.2, 7.5 * a - 12 * a * a);
        pitch = a < 0.62 ? -a * 12.6 : -1.45;
        yaw += a < 0.62 ? a * 6 : 3.7;
      }
      put(fx.imps, x, floorAt(x, z) + y - sink, z, 1.45, 1.45, 1.45, yaw, pitch, roll);
      if (f.on && Math.random() < dt * 6) ember(fx, x - hev.dir * 0.3, floorAt(x, z) + 0.1, z, 0.3, 1.5, 0.12);
    }
    const b = hev.ball, y = floorAt(b.x, b.z);
    boulder(fx, b.x, y + 1.7 - sink * 1.4 + Math.abs(Math.sin(b.roll * 2)) * 0.14, b.z, 1.75, -hev.dir * b.roll);
    circle(fx, 7, b.x, y + 0.07, b.z, 1.7, 0.9, ORANGE, 0.55 * (1 - sink / 2.4));
    for (let n = dt * 70; n > Math.random(); n--) {
      const side = (Math.random() - 0.5) * 2.6;
      fx.hot.emit(b.x - hev.dir * 1.4, y + 0.3, b.z + side, -hev.dir * (1 + Math.random() * 5), 2 + Math.random() * 6, side, 0.14 + Math.random() * 0.3, 0.8, 18, HOT[Math.floor(Math.random() * 4)]);
    }
    return clamp(1.3 - Math.abs(b.x - live.seal.x) / 24);
  },

  claw(fx, u, t, dt, seal, born, crossed, reduced) {
    const y = floorAt(hev.x, hev.z);
    if (u < CLAW.ring) {
      const k = ease(clamp(u / CLAW.ring));
      cracks(fx, hev.x, y, hev.z, 4.6 - 1.4 * k, 20, reduced ? 0 : t, !reduced && u % 0.36 < 0.18 ? HOT[0] : HOT[2], 0.14 + 0.16 * k);
      circle(fx, 6, hev.x, y + 0.04, hev.z, 4.6 - 1.4 * k, 1.1 * k, RED, 0.75);
      if (Math.random() < dt * 40) { const a = Math.random() * 6.28; ember(fx, hev.x + Math.cos(a) * 3.2, y, hev.z + Math.sin(a) * 3.2, 0.4, 3, 0.16); }
      return k;
    }
    const rise = ease(clamp((u - CLAW.ring - 0.25) / 0.6)), shut = ease(clamp((u - CLAW.shut + 0.18) / 0.18));
    const open = hev.won ? ease(clamp((u - CLAW.slap + 0.4) / 0.28)) : 0, slam = hev.won ? clamp((u - CLAW.slap + 0.12) / 0.12) ** 2 : 0;
    const sink = ease(clamp((u - (hev.won ? CLAW.sink : CLAW.shut + 0.9)) / 0.7));
    const fade = 1 - sink;
    circle(fx, 6, hev.x, y + 0.04, hev.z, CLAW.reach, 1.4, u < CLAW.shut ? RED : BLACK, 0.7 * fade);
    cracks(fx, hev.x, y, hev.z, CLAW.reach * fade + 0.01, 14, reduced ? 0 : t, !reduced && u < CLAW.shut && u % 0.36 < 0.18 ? HOT[0] : "#ff4a0c", 0.22 * fade + 0.01);
    for (let f = 0; f < 4; f++) {
      const a = (f / 4) * Math.PI * 2 + Math.PI / 4, ry = Math.atan2(-Math.cos(a), -Math.sin(a));
      let px = hev.x + Math.cos(a) * 2.55, py = y - 4.6 * (1 - rise) - 4.6 * sink, pz = hev.z + Math.sin(a) * 2.55;
      const trembling = slam >= 1 && !reduced ? Math.sin(t * 40 + f) * 0.05 : 0;
      for (let i = 0; i < 3; i++) {
        const bent = mix([-0.4, 0, 0.4][i], [0.12, 0.85, 1.65][i], shut), lifted = mix(bent, [-0.15, 0.25, 0.5][i], open);
        const lean = mix(lifted, [-1.25, -1.5, -1.62][i], slam) + trembling, w = 1.3 - 0.27 * i, len = 1.5 - 0.1 * i;
        stone(fx, px, py, pz, w, len, w, i % 2 ? "#6a4a84" : "#4d3566", ry, lean);
        glow(fx, px, py, pz, w * 0.82, 0.16, w * 0.82, "#ff6a10", ry, lean);
        px += Math.sin(lean) * Math.sin(ry) * len;
        py += Math.cos(lean) * len;
        pz += Math.sin(lean) * Math.cos(ry) * len;
      }
      glow(fx, px, py, pz, 0.45, 0.45, 0.45, HOT[1], ry, 0.8, 0.8);
    }
    if (crossed(CLAW.ring + 0.25)) spray(fx, reduced ? 12 : 44, hev.x, y + 0.2, hev.z, 7, 7, 0.34, 0.9);
    if (crossed(CLAW.shut)) spray(fx, reduced ? 8 : 26, hev.x, y + 3, hev.z, 5, 4, 0.3, 0.7);
    if (hev.won && crossed(CLAW.slap)) spray(fx, reduced ? 20 : 90, hev.x, y + 0.3, hev.z, 13, 6, 0.4, 1);
    const wave = (u - CLAW.slap) / 0.6;
    if (hev.won && wave >= 0 && wave < 1) circle(fx, 7, hev.x, y + 0.15, hev.z, 2 + 8 * ease(wave), 1.3 * (1 - wave) + 0.1, ORANGE, 1 - wave);
    return u < CLAW.shut ? 1 : u < CLAW.shut + 0.4 || (hev.won && Math.abs(u - CLAW.slap) < 0.4) ? 0.7 : 0;
  },
};

export default function Hell() {
  const fx = useMemo(build, []);
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useEffect(() => {
    if (/[?&]debug\b/.test(window.location.search)) Object.assign(window, { __hell: { hev, vents: VENTS, ids: IDS, fx } });
  }, [fx]);
  useFrame(({ size }, delta) => {
    const t = live.now || 0, dt = Math.min(delta, 0.05), s = live.seal, ui = getUi();
    if (!ui.below || !ui.ready) { hev.id = null; s.heave = s.wag = live.rumble = 0; fx.beat.fill(null); return; }
    followVents(s.x, s.z);
    const paused = Boolean(ui.cutscene || ui.open || ui.list || ui.crossing);
    const busy = paused || !ui.started || Boolean(live.travelTo || live.film || live.arrival.id) || s.flight > 0 || t < live.banter.at + live.banter.up;
    const did = stepHell(t, Math.min(delta, 0.25), s, { busy, paused, wide: Math.min(14, (10 * size.width) / size.height) });
    if (did.boost) boost(s, did.boost);
    if (did.squeak) live.squeak += did.squeak;
    if (did.shove) { [s.vx, s.vz] = did.shove; s.impact = 1; bowl(s, t); }
    if (did.slam) Object.assign(live.boom, { n: live.boom.n + 1, x: hev.x, z: hev.z });
    if (did.ring) { fx.ringAt = t; live.cheer.n += 1; Object.assign(live.cheer, { x: s.x, z: s.z - 5 }); spray(fx, reduced ? 16 : 60, s.x, floorAt(s.x, s.z) + 0.5, s.z, 9, 6, 0.3, 0.9); }
    stepRide(s, t, reduced);

    const { rock, imps, hot, ribbon } = fx;
    rock.count = imps.count = 0;
    ribbon.clear();
    hot.step(dt, t); // the specks first: the pool rewrites the count, and what is placed by hand goes after
    let rumble = vents(fx, t, dt, s, reduced);
    surf(fx, t, dt, s, reduced);
    if (s.hops && s.hops !== fx.hops) spray(fx, reduced ? 10 : 30, s.x, 0.4, s.z, 4, 6, 0.22, 0.8);
    fx.hops = s.hops;
    const born = hev.id !== fx.id;
    if (born) { fx.id = hev.id; fx.u = -1; }
    if (hev.id) {
      const u = t - hev.at, was = fx.u;
      rumble = Math.max(rumble, DRAW[hev.id](fx, u, t, dt, s, born, (at) => was < at && u >= at, reduced));
      fx.u = u;
    }
    const ring = (t - fx.ringAt) / 0.9;
    if (ring >= 0 && ring < 1 && hev.id !== "claw") {
      const r = 1 + 8 * ring * (2 - ring), y = floorAt(s.x, s.z);
      circle(fx, 6, s.x, y + 0.25, s.z, r, 1.3 * (1 - ring) + 0.2, c3.copy(ORANGE).lerp(RED, ring), 0.85 * (1 - ring * ring));
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2, tall = (1 - ring) * (1 + 0.7 * Math.sin(i * 2.6 + t * 17));
        glow(fx, s.x + Math.cos(a) * r, y + tall * 0.55, s.z + Math.sin(a) * r, 0.34 * (1 - ring), tall * 1.4, 0.34 * (1 - ring), HOT[i % 4], -a, 0, 0.2 * Math.sin(i));
      }
    }
    live.rumble = rumble;
    flush(rock);
    flush(imps);
    flush(hot.mesh);
    ribbon.flush();
  }, -1.4);
  return <primitive object={fx.group} />;
}
