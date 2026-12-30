"use client";

// PAC-SEAL drawn (rules: lib/world/maze.js): blackstone walls lit from the floor, the gate and its torches (the only score), the
// embers and soul flames, the heart and its column of fire, and three penguin imps. Four draw calls, none when far away.

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { BoxGeometry, BufferAttribute, Color, ConeGeometry, CylinderGeometry, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, SphereGeometry } from "three";
import { CRUMBS, EMBERS, FLAMES, HALF, LAYOUT, N, at, createMaze, isWall, stepMaze, uOf, vOf } from "../../../lib/world/maze";
import { TINT, patch } from "../../../lib/world/shading";
import { getUi, live } from "../../../lib/world/store";
import { story } from "../../../lib/world/story";
import { cancelTravel } from "../../../lib/world/travel";
import { mulberry32 } from "../life/spawn";
import { GLOW, LIT, merge, part, quads } from "./kit";

const HIGH = 0.85; // m, the walls: low enough that the pup, flat on its belly, still shows over one
const SEEN = HALF + 32;
// the gate's torches on the west wall and arch, north to south, the order they light in: [u, v, y]
const TORCHES = [[2, HIGH], [4, 3.25], [5, 3.95], [6, 3.95], [7, 3.95], [8, 3.25], [10, HIGH], [12, HIGH]].map(([j, y]) => [at(0), at(j), y]);
const HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."].flatMap((row, j) => [...row].flatMap((c, i) => (c === "#" ? [[(i - 3) * 0.32, (2.5 - j) * 0.32]] : [])));
const SMOKE = 14, MOTES = 70, BEAMS = 3;
const TIER = [4.5, 9, 13, 16];
const WIDE = [4.8, 3.3, 1.9]; // the fire's three skins. The screen ends about 6 m up: the first fire stops short of it, the next does not

const TOP = new Color(), SIDE = new Color(), FOOT = new Color(), C = new Color();
function block(w, h, d, x, y, z, top, side, foot) {
  const g = new BoxGeometry(w, h, d).toNonIndexed();
  g.deleteAttribute("uv");
  const p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3);
  TOP.set(top); SIDE.set(side); FOOT.set(foot);
  for (let i = 0; i < p.count; i++) {
    if (n.getY(i) > 0.5) C.copy(TOP);
    else C.copy(p.getY(i) < 0 ? FOOT : SIDE).multiplyScalar(n.getZ(i) > 0.5 ? 1.2 : 0.75);
    col.set([C.r, C.g, C.b], i * 3);
  }
  g.setAttribute("color", new BufferAttribute(col, 3));
  g.translate(x, y + h / 2, z);
  return g;
}
const cube = new BoxGeometry(1, 1, 1);
const flat = (color, w, h, d, x, y, z, rz = 0, k = 1) => part(cube, color, { p: [x, y, z], r: [0, 0, rz], s: [w, h, d], k });

function walls() {
  const rand = mulberry32(41), parts = [];
  const stone = (i, j, y, h) => {
    const x = at(i), z = at(j), pale = rand() < 0.5;
    parts.push(block(0.99, h, 0.99, x, y, z, "#191328", pale ? "#251c38" : "#1d152d", y ? "#1d152d" : "#a2381c"));
    parts.push(block(0.82, 0.05, 0.82, x, y + h, z, pale ? "#5a4a7e" : "#47395f", "#2a2140", "#2a2140"));
    // the glowing cracks: a crooked line down the face the lens sees, now and then one across the top
    if (rand() < 0.3 && !isWall(i, j + 1)) {
      let cx = x + (rand() - 0.5) * 0.4, cy = y + h * 0.94;
      for (let k = 0; k < 4; k++) {
        const lean = (rand() - 0.5) * 1.9, len = h * (0.14 + rand() * 0.14), dx = Math.sin(lean) * len, dy = Math.cos(lean) * len;
        parts.push(flat(k < 2 ? "#ffa832" : "#ff5a1c", 0.05 - k * 0.008, len * 1.08, 0.012, cx + dx / 2, cy - dy / 2, z + 0.5, lean, 1.25));
        cx += dx;
        cy -= dy;
      }
    }
    if (rand() < 0.13) {
      let cx = x - 0.34, cz = z + (rand() - 0.5) * 0.4;
      for (let k = 0; k < 3; k++) {
        const yaw = (rand() - 0.5) * 1.8, len = 0.18 + rand() * 0.12, dx = Math.cos(yaw) * len, dz = Math.sin(yaw) * len * 0.6;
        parts.push(part(cube, "#ff5a24", { p: [cx + dx / 2, y + h + 0.052, cz + dz / 2], r: [0, -Math.atan2(dz, dx), 0], s: [Math.hypot(dx, dz), 0.012, 0.035], k: 1.2 }));
        cx += dx;
        cz += dz;
      }
    }
  };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (LAYOUT[j][i] === "#") stone(i, j, 0, HIGH);
  // the arch over the gate: two slim posts (the pup shows past them), a lintel, a devil's horns on each and embers under it
  for (const j of [4, 8]) {
    parts.push(block(0.56, 2.25, 0.56, at(0), HIGH, at(j), "#3b3050", "#1d152d", "#5a1c22"), flat("#ff8a2a", 0.6, 0.08, 0.6, at(0), HIGH + 0.02, at(j), 0, 1.3));
    for (const s of [-1, 1]) parts.push(part(new ConeGeometry(0.2, 1.15, 7), "#ff2a3a", { p: [at(0) + s * 0.46, 3.62, at(j)], r: [0, 0, -s * 0.65], k: 1.25 }));
  }
  for (let j = 4; j <= 8; j++) parts.push(block(0.62, 0.6, 1, at(0), 3.1, at(j), "#47395f", "#1d152d", "#1d152d"));
  parts.push(flat("#ff7a2a", 0.66, 0.12, 3.5, at(0), 3.1, at(6), 0, 1.4));
  for (const j of [5, 6, 7]) parts.push(flat("#ffb23a", 0.14, 0.3, 0.14, at(0), 2.92 - (j % 2) * 0.12, at(j), 0, 1.4));
  for (const [u, v, y] of TORCHES) parts.push(flat("#6a4a2a", 0.14, 0.34, 0.14, u, y + 0.17, v), flat("#2a1a14", 0.26, 0.08, 0.26, u, y + 0.36, v));
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    parts.push(part(cube, k % 3 ? "#ff3d7a" : "#ffd23a", { p: [Math.cos(a) * 1.7, 0.02, Math.sin(a) * 1.7], r: [0, -a, 0], s: [0.14, 0.02, 0.34] }));
  }
  const g = merge(parts.map((p) => { p.deleteAttribute("uv"); return p; }));
  parts.forEach((p) => p.dispose());
  return g;
}

function facet() {
  const g = new BoxGeometry(1, 1, 1).toNonIndexed();
  g.deleteAttribute("uv");
  const n = g.attributes.normal, col = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) col.fill(n.getY(i) > 0.5 ? 1 : n.getZ(i) > 0.5 ? 0.82 : 0.55, i * 3, i * 3 + 3);
  g.setAttribute("color", new BufferAttribute(col, 3));
  return g;
}

// an imp: a small round penguin in hell's colours; `blue` is what it turns while it flees
function imp() {
  const ball = new SphereGeometry(1, 14, 10), horn = new ConeGeometry(1, 1, 7);
  const piece = (geo, color, blue, opts) => {
    const g = part(geo, color, opts), b = part(geo, blue, opts);
    g.setAttribute("blue", b.attributes.color);
    return g;
  };
  const parts = [
    piece(ball, "#5a1650", "#2440d8", { p: [0, 0.52, 0], s: [0.46, 0.5, 0.42] }),
    piece(ball, "#5a1650", "#2440d8", { p: [0, 1.0, 0.02], s: 0.37 }),
    piece(ball, "#ff8a2a", "#a8e4ff", { p: [0, 0.48, 0.2], s: [0.32, 0.4, 0.26] }),
    piece(ball, "#ffd2a0", "#e4f4ff", { p: [0, 0.99, 0.23], s: [0.27, 0.21, 0.18] }),
    piece(horn, "#ffb020", "#ffd0e0", { p: [0, 0.94, 0.47], r: [Math.PI / 2, 0, 0], s: [0.09, 0.18, 0.07] }),
    piece(new CylinderGeometry(1, 1, 1, 16), "#12040e", "#04081e", { p: [0, 0.025, 0], s: [0.52, 0.01, 0.46] }),
  ];
  for (const s of [-1, 1]) {
    parts.push(
      piece(ball, "#fff04a", "#ffffff", { p: [s * 0.12, 1.07, 0.37], s: [0.085, 0.1, 0.05], k: 2.4 }),
      piece(ball, "#200410", "#101a60", { p: [s * 0.11, 1.06, 0.42], s: 0.038 }),
      piece(horn, "#ff1f33", "#7ae4ff", { p: [s * 0.24, 1.38, 0.02], r: [0, 0, -s * 0.55], s: [0.1, 0.36, 0.1], k: 1.3 }),
      piece(ball, "#3c0c36", "#16289a", { p: [s * 0.46, 0.6, 0], r: [0, 0, s * 0.45], s: [0.09, 0.3, 0.18] }),
      piece(ball, "#ff7a1a", "#ff9ad0", { p: [s * 0.18, 0.06, 0.18], s: [0.15, 0.07, 0.22] }),
    );
  }
  const g = merge(parts);
  g.scale(1.1, 1.1, 1.1);
  return g;
}
function impMaterial() {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, emissive: "#ffffff", emissiveIntensity: 0.3 });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, TINT);
    shader.vertexShader = `attribute vec3 blue;\nattribute float aFright;\n${patch(shader.vertexShader, [["#include <color_vertex>", "#include <color_vertex>\n  vColor.rgb = mix(vColor.rgb, blue, aFright);"]])}`;
    shader.fragmentShader = patch(shader.fragmentShader, [["#include <emissivemap_fragment>", "totalEmissiveRadiance *= vColor;"]]);
  };
  m.customProgramCacheKey = () => "below-imp";
  return m;
}

const G_EMBER = 0, G_WAY = 2 * (EMBERS.length + CRUMBS.length), G_FLAME = G_WAY + CRUMBS.length, G_TORCH = G_FLAME + 2 * FLAMES.length;
const G_HEART = G_TORCH + TORCHES.length, G_IMP = G_HEART + 2, G_BEAM = G_IMP + 3, G_MOTE = G_BEAM + BEAMS;
function halos() {
  const rand = mulberry32(9), list = [];
  for (const e of [...EMBERS, ...CRUMBS]) list.push({ p: [e.u, 0.5, e.v], s: 1.05, c: "#ffc32a", a: 0.8 }, { p: [e.u, 0.04, e.v], s: 2.4, c: "#ff7a14", a: 0.45, mode: 1 });
  for (const c of CRUMBS) list.push({ p: [c.u, 0, c.v], s: [0.55, 2.4], c: "#ffd24a", a: 0.8, mode: 4 });
  for (const f of FLAMES) list.push({ p: [f.u, 0.9, f.v], s: 1.7, c: "#3fe6ff", a: 0.55 }, { p: [f.u, 0.05, f.v], s: 3, c: "#22bfe8", a: 0.4, mode: 1 });
  for (const [u, v, y] of TORCHES) list.push({ p: [u, y + 0.65, v], s: 1.3, c: "#ff8a2a", a: 0 });
  list.push({ p: [0, 2.7, 0], s: 2.6, c: "#ff2f6a", a: 0.42 }, { p: [0, 0.05, 0], s: 4.2, c: "#ff2f6a", a: 0.34, mode: 1 });
  for (let i = 0; i < 3; i++) list.push({ p: [0, 0.06, 0], s: 1.7, c: "#ff2a2a", a: 0.5, mode: 1 });
  for (const [k, c] of ["#ff3a14", "#ff9a1e", "#fff0a0"].entries()) list.push({ p: [0, 0, 0], s: [WIDE[k], TIER[0]], c, a: 0, mode: 4 });
  for (let i = 0; i < MOTES; i++) list.push({ p: [(rand() - 0.5) * 2, 0.2, (rand() - 0.5) * 1.6], s: 0.12 + rand() * 0.22, c: ["#ffd23a", "#ff7a1a", "#ff3a2a"][i % 3], a: 0.95, speed: 2 + rand() * 4, span: TIER[0], phase: rand() });
  const g = quads(list, 40);
  for (const k of ["aAt", "aSize", "aColor", "aMove"]) g.attributes[k].setUsage(DynamicDrawUsage);
  return g;
}

const K_EMBER = 0, K_FLAME = K_EMBER + EMBERS.length + CRUMBS.length, K_TORCH = K_FLAME + 3 * FLAMES.length;
const K_HEART = K_TORCH + 2 * TORCHES.length, K_SMOKE = K_HEART + HEART.length, CUBES = K_SMOKE + SMOKE;

const o = new Object3D();
const HUE = Object.fromEntries(Object.entries({ gold: "#ffd83a", cyan: "#3fe0ff", white: "#e8ffff", dead: "#4a2428", fire: "#ff7a1a", core: "#ffe070", heart: "#ff2560", shine: "#ff86ac", smoke: "#8a6aa8", ash: "#3c2c50" }).map(([k, v]) => [k, new Color(v)]));

function put(mesh, i, x, y, z, s, turn = 0, color) {
  o.position.set(x, y, z);
  o.rotation.set(0, turn, 0);
  o.scale.setScalar(s);
  o.updateMatrix();
  mesh.setMatrixAt(i, o.matrix);
  if (color) mesh.setColorAt(i, color);
}

function build() {
  const stones = new Mesh(walls(), LIT);
  const cubes = new InstancedMesh(facet(), new MeshBasicMaterial({ vertexColors: true }), CUBES);
  const body = imp(), fright = new InstancedBufferAttribute(new Float32Array(3), 1);
  fright.setUsage(DynamicDrawUsage);
  body.setAttribute("aFright", fright);
  const imps = new InstancedMesh(body, impMaterial(), 3);
  const glows = halos(), glow = new Mesh(glows, GLOW);
  glow.renderOrder = 3;
  for (const mesh of [cubes, imps]) mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  for (let i = 0; i < CUBES; i++) put(cubes, i, 0, 0, 0, 0, 0, HUE.gold);
  for (const mesh of [stones, cubes, imps, glow]) mesh.frustumCulled = false;
  const group = new Group();
  group.name = "maze";
  group.add(stones, cubes, imps, glow);
  return {
    group, cubes, imps, fright, glows, m: createMaze(), rand: mulberry32(Date.now() & 0xffff),
    puff: { at: -9, u: 0, v: 0 }, seen: { caught: live.maze.caught, bonk: live.maze.bonk }, won: false, time: 0,
    calm: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  };
}

const alpha = (g, i, a) => { g.attributes.aColor.array[i * 4 + 3] = a; };
const move = (g, i, x, y, z) => g.attributes.aAt.setXYZ(i, x, y, z);

function draw(fx, t) {
  const { m, cubes, glows, imps, calm } = fx, live3 = calm ? 0 : t;
  for (let i = 0; i < EMBERS.length + CRUMBS.length; i++) {
    const crumb = i - EMBERS.length, e = crumb < 0 ? EMBERS[i] : CRUMBS[crumb];
    const there = crumb < 0 ? !m.eaten[i] : !m.crumbs[crumb];
    put(cubes, K_EMBER + i, e.u, 0.45 + 0.09 * Math.sin(live3 * 3 + i), e.v, there ? 0.3 : 0, live3 * 1.7 + i);
    alpha(glows, G_EMBER + 2 * i, there ? 0.8 : 0);
    alpha(glows, G_EMBER + 2 * i + 1, there ? 0.45 : 0.08);
    if (crumb >= 0) alpha(glows, G_WAY + crumb, there ? 0.8 : 0);
  }
  for (let i = 0; i < FLAMES.length; i++) {
    const f = FLAMES[i], there = m.flames[i] ? 0 : 1;
    for (let k = 0; k < 3; k++) {
      const s = there * [0.42, 0.28, 0.16][k] * (1 + 0.12 * Math.sin(live3 * 9 + k * 2 + i));
      put(cubes, K_FLAME + 3 * i + k, f.u + 0.06 * Math.sin(live3 * 7 + k * 3), 0.62 + k * 0.32, f.v, s, live3 * 2 + k, k ? HUE.white : HUE.cyan);
    }
    alpha(glows, G_FLAME + 2 * i, there * 0.55);
    alpha(glows, G_FLAME + 2 * i + 1, there * 0.4);
  }
  const lit = Math.floor((TORCHES.length * (EMBERS.length - m.left)) / EMBERS.length);
  TORCHES.forEach(([u, v, y], i) => {
    const on = i < lit, flick = 1 + 0.18 * Math.sin(live3 * 11 + i * 2.3);
    put(cubes, K_TORCH + 2 * i, u, y + (on ? 0.56 : 0.44), v, on ? 0.34 * flick : 0.16, on ? live3 * 3 : 0, on ? HUE.fire : HUE.dead);
    put(cubes, K_TORCH + 2 * i + 1, u, y + 0.78, v, on ? 0.2 * (2 - flick) : 0, -live3 * 4, HUE.core);
    alpha(glows, G_TORCH + i, on ? 0.75 * flick : 0);
  });
  const open = m.won ? (calm ? 1 : Math.min(1, m.wonFor / 0.8)) : 0;
  const beat = calm || m.won ? 1 : 1 + 0.07 * Math.max(0, Math.sin(t * 5)) ** 3;
  HEART.forEach(([x, y], i) => {
    const side = x > 0.01 ? 1 : -1;
    put(cubes, K_HEART + i, x * beat + side * open * 1.25, 2.75 + y * beat + 0.08 * Math.sin(live3 * 2), 0, 0.33, 0, y > 0.6 && x < 0 ? HUE.shine : HUE.heart);
  });
  alpha(glows, G_HEART, m.won ? 0.6 : 0.42);
  const tier = TIER[Math.max(0, Math.min(TIER.length, story.maze) - 1)], rise = m.won ? (calm ? 1 : Math.min(1, m.wonFor / 0.7)) : 0;
  const { aSize, aMove } = glows.attributes;
  [0.85, 0.95, 1].forEach((a, k) => {
    aSize.array[(G_BEAM + k) * 2] = WIDE[k] * Math.sqrt(tier / TIER[0]);
    aSize.array[(G_BEAM + k) * 2 + 1] = tier * rise * (calm ? 1 : 1 + 0.06 * Math.sin(t * 13 + k * 2));
    alpha(glows, G_BEAM + k, rise ? a : 0);
  });
  for (let i = 0; i < MOTES; i++) {
    aMove.array[(G_MOTE + i) * 4 + 1] = tier;
    alpha(glows, G_MOTE + i, rise && !calm ? 0.95 : 0);
  }
  const blue = m.fright > 0 && (m.fright > 1.6 || calm || Math.sin(t * 18) > 0) ? 1 : 0;
  m.imps.forEach((one, i) => {
    let { u, v } = one, turn = Math.atan2(one.du, one.dv), pitch = 0;
    const home = one.wait > 0;
    let y = calm ? 0 : Math.abs(Math.sin(t * (home ? 3 : 9) + i * 2)) * (home ? 0.06 : 0.14);
    if (m.won) {
      [u, v] = [[-2.7, 0.7], [2.7, 0.7], [0, -2.5]][i];
      turn = Math.atan2(uOf(live.seal.x) - u, vOf(live.seal.z) - v);
      pitch = calm ? 0.55 : 0.85 * Math.max(0, Math.sin(t * 2.6)) ** 0.6;
      y = 0;
    }
    o.position.set(u, y, v);
    o.rotation.set(pitch, turn, calm || m.won ? 0 : Math.sin(t * 9 + i * 2) * 0.14, "YXZ");
    o.scale.setScalar(1);
    o.updateMatrix();
    imps.setMatrixAt(i, o.matrix);
    fx.fright.array[i] = m.won ? 0 : blue;
    move(glows, G_IMP + i, u, 0.06, v);
    C.set(blue && !m.won ? "#2a8cff" : "#ff2a2a");
    glows.attributes.aColor.setXYZ(G_IMP + i, C.r, C.g, C.b);
  });
  const age = (t - fx.puff.at) / 0.9;
  for (let i = 0; i < SMOKE; i++) {
    const a = i * 2.4, r = 0.3 + (1 - (1 - age) ** 2) * (0.8 + (i % 3) * 0.4);
    const s = age >= 0 && age < 1 ? (0.55 - (i % 3) * 0.1) * (1 - age) : 0;
    put(cubes, K_SMOKE + i, fx.puff.u + Math.cos(a) * r, 0.4 + (i % 5) * 0.22 + age * 1.1, fx.puff.v + Math.sin(a) * r * 0.7, s, a, i % 2 ? HUE.smoke : HUE.ash);
  }
  cubes.instanceMatrix.needsUpdate = cubes.instanceColor.needsUpdate = imps.instanceMatrix.needsUpdate = true;
  fx.fright.needsUpdate = true;
  glows.attributes.aColor.needsUpdate = glows.attributes.aAt.needsUpdate = aSize.needsUpdate = aMove.needsUpdate = true;
}

export default function Maze() {
  const fx = useMemo(build, []);
  useFrame(({ clock }, delta) => {
    const ui = getUi(), seal = live.seal, t = clock.elapsedTime, counts = live.maze;
    const u = uOf(seal.x), v = vOf(seal.z);
    fx.group.position.set(seal.x - u, 0, seal.z - v);
    fx.group.visible = Math.max(Math.abs(u), Math.abs(v)) < SEEN;
    if (ui.below && ui.linked && !ui.open && !ui.list && !ui.settings && !ui.crossing && !live.arrival.id) {
      stepMaze(fx.m, seal, Math.min(delta, 0.1), fx.rand, counts, fx.calm);
    }
    counts.share = 1 - fx.m.left / EMBERS.length;
    counts.state = fx.m;
    if (counts.caught !== fx.seen.caught) {
      cancelTravel(live);
      Object.assign(fx.puff, { at: t, u: counts.caughtU, v: counts.caughtV });
    }
    if (counts.bonk !== fx.seen.bonk) Object.assign(fx.puff, { at: t, u: counts.bonkU, v: counts.bonkV });
    Object.assign(fx.seen, { caught: counts.caught, bonk: counts.bonk });
    if (fx.group.visible) draw(fx, t);
  });
  return <primitive object={fx.group} />;
}
