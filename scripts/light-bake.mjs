// Solves the island's still light once and writes it as two maps laid over the island like a chart. No GPU.
//   node scripts/light-bake.mjs [--scene <file of light-export.mjs>] [--commit <sha>] [--threads n]
// public/light/sun.webp     2048^2, lossless. R: share of the sun's disc the ground below the texel sees.
//                           G: height of the first thing the sun ray through the texel meets, sqrt(y / 90).
// public/light/bounce.webp  1024^2. Sky left after occlusion, two bounces and the warm pools, as a factor on the hemisphere light / 1.6.
// The maps are indexed by (x, z), and by (x, z) - y * sun.xz / sun.y for a point above the ground; row 0 is north (flipY false).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isMainThread, Worker, workerData } from "node:worker_threads";
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Ray, Vector3 } from "three";
import { MeshBVH } from "three-mesh-bvh";

// the site's own modules import each other without the .js
register(`data:text/javascript,export async function resolve(s, c, n) { try { return await n(s, c) } catch (e) { if (s.startsWith(".")) return n(s + ".js", c); throw e } }`);
const { LIGHT } = await import("../components/world/palette.js");
const { PLACE_BY_ID } = await import("../lib/world/places.js");
const { PEAK } = await import("../lib/world/peak.js");
const { SEA_Y, WATER_Y } = await import("../lib/world/terrain.js");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SCENE_FILE = path.join(os.tmpdir(), "evilseal-light-scene.bin");
export const STRIDE = 17; // of a triangle: 9 position, 3 albedo, 3 emission, flags (1 ground, 2 lamp), mesh
export const RECT = [-140, -200, 340, 340]; // x0, z0, width, depth: past the mountains, whose shadows fall to the north-east
export const SUN = new Vector3(-14, 26, 12).normalize(); // Island.jsx SUN
export const HEIGHT = 90, SCALE = 1.6, LIGHT_N = 1024;
const SUN_N = 2048, DISC = 0.035, SUN_RAYS = 32, RAYS = 256;
const LAMP_GAIN = 30, LAMP_REACH = 8; // a lamp lens is drawn at paper's brightness; a lamp is far brighter

const linear = (hex, k = 1) => new Color(hex).multiplyScalar(k).toArray();
const HEMI = LIGHT.env + LIGHT.hemiIntensity / Math.PI; // the hemisphere raised to stand for the environment too (boot.js)
const SKY = linear(LIGHT.hemiSky, HEMI), GROUND = linear(LIGHT.hemiGround, HEMI);
const SUNLIGHT = linear(LIGHT.sun, LIGHT.sunIntensity / Math.PI);
const AO = linear(LIGHT.ao);
// Fountain.jsx's point light, baked here because the live one goes
const FOUNTAIN = { at: [PLACE_BY_ID["pr-polychrom-79"].x, PEAK.top + 3, PLACE_BY_ID["pr-polychrom-79"].z], color: linear("#ffd24a", 6), reach: 26 };

export function readScene(file = SCENE_FILE) {
  const buf = readFileSync(file), n = buf.readUInt32LE(0);
  const header = JSON.parse(buf.subarray(4, 4 + n).toString());
  const tris = new Float32Array(new SharedArrayBuffer(header.tris * STRIDE * 4));
  new Uint8Array(tris.buffer).set(buf.subarray(4 + n));
  return { ...header, data: tris };
}

// every file that says where something that stands still is, or what colour it is
export function staticFiles() {
  const moving = /^(store|motion|quality|litTint|shading|cull|merge|looks|moments|awakening|travel|occluders)\.js$/;
  const files = ["data/showcase.json", ...["Island", "Sea", "Harbour", "Districts", "LabDecor", "Instances", "LoopBanner", "life/Radiation", "life/anomalies/LabAnomalies"].map((n) => `components/world/${n}.jsx`)];
  files.push("components/world/palette.js", "components/world/life/spawn.js", "components/world/life/util.js", "lib/quality/modes.js");
  for (const dir of ["land", "monuments", "buildings", "island", "sea"]) for (const f of readdirSync(path.join(ROOT, "components/world", dir), { recursive: true })) if (/\.jsx?$/.test(f)) files.push(`components/world/${dir}/${f}`);
  for (const f of readdirSync(path.join(ROOT, "lib/world"))) if (/\.(js|json)$/.test(f) && !moving.test(f)) files.push(`lib/world/${f}`);
  return files.map((f) => f.replaceAll("\\", "/")).sort();
}

export function staticHash() {
  const h = createHash("sha256");
  for (const f of staticFiles()) h.update(`${f}\n${readFileSync(path.join(ROOT, f), "utf8").replaceAll("\r\n", "\n")}\n`);
  return h.digest("hex").slice(0, 16);
}

// The triangles that pass `keep`, as a tree to shoot rays at. hit.id is the triangle's number in the scene file.
export function tree(data, keep = () => true) {
  const ids = [];
  for (let i = 0; i < data.length / STRIDE; i++) if (keep(data[i * STRIDE + 15])) ids.push(i);
  const pos = new Float32Array(ids.length * 9);
  ids.forEach((id, k) => pos.set(data.subarray(id * STRIDE, id * STRIDE + 9), k * 9));
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  const bvh = new MeshBVH(g), ray = new Ray();
  return (o, d, far = Infinity) => {
    ray.origin.copy(o);
    ray.direction.copy(d);
    const h = bvh.raycastFirst(ray, DoubleSide, 0, far);
    if (h) h.id = ids[Math.floor(h.face.a / 3)];
    return h;
  };
}

// The point a ground texel stands for: the terrain's surface, or the water over it.
export function floorOf(data) {
  const ground = tree(data, (flags) => flags % 2 === 1), o = new Vector3(), down = new Vector3(0, -1, 0);
  return (x, z, p, n) => {
    const h = ground(o.set(x, 200, z), down);
    if (!h || h.point.y < WATER_Y) {
      p.set(x, h ? WATER_Y : SEA_Y, z);
      return n.set(0, 1, 0);
    }
    p.copy(h.point);
    n.copy(h.face.normal);
    return n.y < 0 ? n.negate() : n;
  };
}

// inside something solid: most of the rays going up leave through a back face
const UP = [[0, 1, 0], [0.8, 0.6, 0], [-0.8, 0.6, 0], [0, 0.6, 0.8], [0, 0.6, -0.8]].map((v) => new Vector3(...v));
export const buried = (hit, p) => UP.filter((d) => { const h = hit(p, d); return h && h.face.normal.dot(d) > 0; }).length >= 3;

const radical = (i, base) => { let f = 1, r = 0; for (let k = i; k > 0; k = Math.floor(k / base)) { f /= base; r += f * (k % base); } return r; };
// a direction by cosine about n, from two numbers in [0, 1)
const T = new Vector3(), B = new Vector3();
function about(n, u1, u2, out) {
  T.set(Math.abs(n.x) < 0.9 ? 1 : 0, Math.abs(n.x) < 0.9 ? 0 : 1, 0).cross(n).normalize();
  B.crossVectors(n, T);
  const r = Math.sqrt(u1), a = 2 * Math.PI * u2;
  return out.set(0, 0, 0).addScaledVector(T, r * Math.cos(a)).addScaledVector(B, r * Math.sin(a)).addScaledVector(n, Math.sqrt(1 - u1));
}

function sunRow(j, { hit, floor }, out, valid) {
  const [x0, z0, w, d] = RECT, p = new Vector3(), n = new Vector3(), o = new Vector3(), dir = new Vector3(), down = SUN.clone().negate();
  const disc = Array.from({ length: SUN_RAYS }, (_, k) => {
    const r = DISC * Math.sqrt((k + 0.5) / SUN_RAYS), a = k * 2.39996;
    T.set(0, 1, 0).cross(SUN).normalize();
    B.crossVectors(SUN, T);
    return SUN.clone().addScaledVector(T, r * Math.cos(a)).addScaledVector(B, r * Math.sin(a)).normalize();
  });
  for (let i = 0; i < SUN_N; i++) {
    const x = x0 + ((i + 0.5) / SUN_N) * w, z = z0 + ((j + 0.5) / SUN_N) * d, at = j * SUN_N + i;
    const h = hit(o.set(x, 0, z).addScaledVector(SUN, 200 / SUN.y), down);
    out[at * 2 + 1] = Math.round(Math.sqrt(Math.min(1, Math.max(0, h ? h.point.y : 0) / HEIGHT)) * 255);
    floor(x, z, p, n);
    let seen = 0;
    for (let k = 0; k < SUN_RAYS; k++) {
      // spread over the texel along the surface, 10 cm off it: flat paint on the snow casts nothing
      const jx = ((radical(k + 1, 2) - 0.5) * w) / SUN_N, jz = ((radical(k + 1, 3) - 0.5) * d) / SUN_N;
      o.set(p.x + jx, p.y - (n.x * jx + n.z * jz) / Math.max(n.y, 0.2), p.z + jz).addScaledVector(n, 0.1);
      if (n.dot(disc[k]) > 0 && !hit(o, disc[k])) seen++;
    }
    out[at * 2] = Math.round((seen / SUN_RAYS) * 255);
    valid[at] = seen > 0 || !buried(hit, dir.copy(p).addScaledVector(n, 0.1)) ? 1 : 0;
  }
}

// Traces one point of bounce.webp: its factor on the hemisphere light into `out`, false when the texel is shut inside something.
export function bouncer({ hit, floor, data, lamps }) {
  const pools = lamps.map((l) => ({ at: new Vector3(...l.at), power: l.power }));
  const p = new Vector3(), n = new Vector3(), o = new Vector3(), dir = new Vector3(), h = new Vector3(), nh = new Vector3(), d2 = new Vector3(), h2 = new Vector3(), n2 = new Vector3(), to = new Vector3();
  const seq = Array.from({ length: RAYS }, (_, i) => [(i + 0.5) / RAYS, radical(i, 2), radical(i + 1, 3), radical(i + 1, 5)]);
  // the sun on a point, per channel, added to `sum` through the albedo it is given
  const sunOn = (at, normal) => (normal.dot(SUN) > 0 && !hit(at, SUN) ? normal.dot(SUN) : 0);
  const facing = (found, ray, at, normal) => {
    normal.copy(found.face.normal);
    const back = normal.dot(ray) > 0;
    if (back) normal.negate();
    at.copy(found.point).addScaledVector(normal, 0.02);
    return back;
  };
  const sum = [0, 0, 0];
  return (x, z, out) => {
    floor(x, z, p, n);
    p.addScaledVector(n, 0.05);
    let sky = 0, back = 0;
    sum.fill(0);
    for (const [u1, u2, u3, u4] of seq) {
      const found = hit(p, about(n, u1, u2, dir));
      if (!found) { sky++; continue; }
      if (facing(found, dir, h, nh)) back++;
      const t = found.id * STRIDE, direct = sunOn(h, nh);
      const next = hit(h, about(nh, u3, u4, d2));
      let t2 = 0, direct2 = 0, env;
      if (next) {
        facing(next, d2, h2, n2);
        t2 = next.id * STRIDE;
        direct2 = sunOn(h2, n2);
      }
      for (let c = 0; c < 3; c++) {
        if (next) env = Math.min(0.95, data[t2 + 9 + c]) * (SUNLIGHT[c] * direct2 + GROUND[c] + (SKY[c] - GROUND[c]) * (0.5 + 0.5 * n2.y));
        else env = d2.y > 0 ? SKY[c] : GROUND[c];
        // a lamp's glow is added below, from the lamp itself: a ray would find it only by luck
        sum[c] += Math.min(0.95, data[t + 9 + c]) * (SUNLIGHT[c] * direct + env) + (data[t + 15] >= 2 ? 0 : data[t + 12 + c]);
      }
    }
    const open = sky / RAYS;
    const light = (at3, reach, power) => {
      to.copy(at3).sub(p);
      const r = to.length(), cos = n.dot(to) / r;
      if (r >= reach || cos <= 0 || hit(p, to.divideScalar(r), Math.max(0, r - 0.35))) return 0;
      return (power * cos * (1 - (r / reach) ** 4) ** 2) / Math.PI;
    };
    for (const lamp of pools) {
      if (Math.abs(lamp.at.x - p.x) > LAMP_REACH || Math.abs(lamp.at.z - p.z) > LAMP_REACH) continue;
      const k = light(lamp.at, LAMP_REACH, LAMP_GAIN / (lamp.at.distanceToSquared(p) + 0.25));
      if (k) for (let c = 0; c < 3; c++) sum[c] += k * lamp.power[c] * RAYS;
    }
    o.fromArray(FOUNTAIN.at);
    const k = light(o, FOUNTAIN.reach, 1 / Math.max(0.01, o.distanceToSquared(p)));
    if (k) for (let c = 0; c < 3; c++) sum[c] += k * FOUNTAIN.color[c] * RAYS;
    for (let c = 0; c < 3; c++) out[c] = AO[c] + (1 - AO[c]) * open + sum[c] / RAYS / SKY[c];
    return back < RAYS / 2;
  };
}

// the world x, z at the middle of bounce texel (i, j)
export const texelAt = (i, j) => [RECT[0] + ((i + 0.5) / LIGHT_N) * RECT[2], RECT[1] + ((j + 0.5) / LIGHT_N) * RECT[3]];

function bounceRow(j, texel, out, valid) {
  for (let i = 0; i < LIGHT_N; i++) {
    const at = j * LIGHT_N + i;
    valid[at] = texel(...texelAt(i, j), out.subarray(at * 3, at * 3 + 3)) ? 1 : 0;
  }
}

// the lamps of the island: the glowing triangles of small parts, gathered by the metre
export function findLamps(data) {
  const cells = new Map(), a = new Vector3(), b = new Vector3(), c = new Vector3();
  for (let t = 0; t < data.length; t += STRIDE) {
    if (data[t + 15] < 2) continue;
    a.fromArray(data, t); b.fromArray(data, t + 3); c.fromArray(data, t + 6);
    const mid = a.clone().add(b).add(c).divideScalar(3), area = b.sub(a).cross(c.sub(a)).length() / 2;
    const key = mid.toArray().map(Math.floor).join();
    const cell = cells.get(key) ?? cells.set(key, { area: 0, at: new Vector3(), glow: [0, 0, 0] }).get(key);
    cell.area += area;
    cell.at.addScaledVector(mid, area);
    for (let k = 0; k < 3; k++) cell.glow[k] += data[t + 12 + k] * area;
  }
  // a small closed shape shows a quarter of its surface to any side
  return [...cells.values()].filter((l) => l.area > 0).map((l) => ({ at: l.at.divideScalar(l.area).toArray(), power: l.glow.map((g) => (g / l.area) * Math.min(1, l.area) / 4) }));
}

// texels nothing open stands on take their neighbours', so no dark rim bleeds out from under a wall
function dilate(values, valid, size, channels, rounds, only) {
  for (let r = 0; r < rounds; r++) {
    const done = [];
    for (let j = 1; j < size - 1; j++) for (let i = 1; i < size - 1; i++) {
      const at = j * size + i;
      if (valid[at]) continue;
      const around = [at - 1, at + 1, at - size, at + size, at - size - 1, at - size + 1, at + size - 1, at + size + 1].filter((q) => valid[q]);
      if (!around.length) continue;
      for (const c of only) values[at * channels + c] = around.reduce((s, q) => s + values[q * channels + c], 0) / around.length;
      done.push(at);
    }
    for (const at of done) valid[at] = 1;
  }
}

async function main() {
  const { default: sharp } = await import("sharp");
  const opt = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
  const t0 = performance.now();
  const { data, tris, hash } = readScene(opt("scene", SCENE_FILE));
  const lamps = findLamps(data), threads = Number(opt("threads", Math.min(48, os.availableParallelism())));
  const shared = (Type, n) => new Type(new SharedArrayBuffer(n * Type.BYTES_PER_ELEMENT));
  const job = { data, lamps, next: shared(Int32Array, 1), sun: shared(Uint8Array, SUN_N * SUN_N * 2), sunValid: shared(Uint8Array, SUN_N * SUN_N), bounce: shared(Float32Array, LIGHT_N * LIGHT_N * 3), bounceValid: shared(Uint8Array, LIGHT_N * LIGHT_N) };
  console.log(`${tris} triangles, ${lamps.length} lamp cells, ${threads} threads`);
  await Promise.all(Array.from({ length: threads }, () => new Promise((resolve, reject) => {
    const w = new Worker(new URL(import.meta.url), { workerData: job });
    w.on("error", reject);
    w.on("exit", (code) => (code ? reject(new Error(`worker exit ${code}`)) : resolve()));
  })));
  console.log(`traced in ${((performance.now() - t0) / 1000).toFixed(0)} s`);

  dilate(job.sun, job.sunValid, SUN_N, 2, 6, [0]);
  dilate(job.bounce, job.bounceValid, LIGHT_N, 3, 6, [0, 1, 2]);
  const dir = path.join(ROOT, "public/light");
  mkdirSync(dir, { recursive: true });
  const sun = Buffer.alloc(SUN_N * SUN_N * 3);
  for (let i = 0; i < SUN_N * SUN_N; i++) { sun[i * 3] = job.sun[i * 2]; sun[i * 3 + 1] = job.sun[i * 2 + 1]; }
  const bounce = Buffer.alloc(LIGHT_N * LIGHT_N * 3);
  let clipped = 0;
  job.bounce.forEach((v, i) => { if (v > SCALE) clipped++; bounce[i] = Math.round(Math.min(1, v / SCALE) * 255); });
  const a = await sharp(sun, { raw: { width: SUN_N, height: SUN_N, channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile(path.join(dir, "sun.webp"));
  const b = await sharp(bounce, { raw: { width: LIGHT_N, height: LIGHT_N, channels: 3 } }).webp({ quality: 90, smartSubsample: true, effort: 6 }).toFile(path.join(dir, "bounce.webp"));
  let commit = opt("commit");
  try { commit ??= execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { commit = "unknown"; }
  writeFileSync(path.join(dir, "light.json"), JSON.stringify({ rect: RECT, flipY: false, height: HEIGHT, scale: SCALE, hash, commit }) + "\n");
  console.log(`sun.webp ${a.size} B, bounce.webp ${b.size} B, together ${((a.size + b.size) / 1024).toFixed(0)} KB; ${((100 * clipped) / job.bounce.length).toFixed(2)}% of bounce values above ${SCALE}; ${((performance.now() - t0) / 1000).toFixed(0)} s`);
}

if (!isMainThread) {
  const { data, lamps, next, sun, sunValid, bounce, bounceValid } = workerData;
  const scene = { hit: tree(data), floor: floorOf(data) }, texel = bouncer({ ...scene, data, lamps });
  for (let j; (j = Atomics.add(next, 0, 1)) < SUN_N + LIGHT_N;) {
    if (j < SUN_N) sunRow(j, scene, sun, sunValid);
    else bounceRow(j - SUN_N, texel, bounce, bounceValid);
  }
} else if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  await main();
}
