// Is the shipped light true, and is it still this island's? No browser.
//   node scripts/light-bake.check.mjs [--scene <file of light-export.mjs>]    hash, seeded rays against sun.webp, seeded texels of bounce.webp
//   node scripts/light-bake.check.mjs --hash-only                             hash alone: has anything that stands still changed since the bake
// Exit 1 when a hash differs, when ground or a mover is answered wrongly more than 1.5 % of the time, when bounce.webp is off the
// texels traced again by a mean above 0.03 (on the land) or 0.1 (by the lamps), or the maps pass 1 MB.
import { existsSync, readFileSync, statSync } from "node:fs";
import sharp from "sharp";
import { Vector3 } from "three";
import { bouncer, buried, findLamps, floorOf, HEIGHT, LIGHT_N, readScene, RECT, SCALE, SCENE_FILE, staticHash, STRIDE, SUN, texelAt, tree } from "./light-bake.mjs";

const opt = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const at = (f) => new URL(`../public/light/${f}`, import.meta.url);
const info = JSON.parse(readFileSync(at("light.json")));
let bad = 0;
const check = (ok, text) => { console.log(`${ok ? "ok  " : "FAIL"} ${text}`); if (!ok) bad++; };

const hash = staticHash();
check(hash === info.hash, `static builders ${hash}, baked from ${info.hash} (commit ${info.commit})${hash === info.hash ? "" : ": export and bake again"}`);
const bytes = statSync(at("sun.webp")).size + statSync(at("bounce.webp")).size;
check(bytes <= 1024 * 1024, `both maps ${(bytes / 1024).toFixed(0)} KB, bar 1024`);

if (!process.argv.includes("--hash-only")) {
  const file = opt("scene", SCENE_FILE);
  if (!existsSync(file)) { console.log(`FAIL no ${file}, so no ray was traced: light-export.mjs writes it`); process.exit(1); }
  const scene = readScene(file), { data, names } = scene;
  check(scene.hash === hash, `${file} exported from ${scene.hash}${scene.hash === hash ? "" : ": not this tree, export again"}`);
  const sun = await sharp(readFileSync(at("sun.webp"))).raw().toBuffer({ resolveWithObject: true });
  const N = sun.info.width, C = sun.info.channels;
  const [x0, z0, w, d] = RECT;
  // as the GPU reads it: bilinear between texel centres
  const read = (x, z, c) => {
    const u = ((x - x0) / w) * N - 0.5, v = ((z - z0) / d) * N - 0.5, i = Math.floor(u), j = Math.floor(v), f = u - i, e = v - j;
    const t = (m, n) => sun.data[(Math.min(N - 1, Math.max(0, n)) * N + Math.min(N - 1, Math.max(0, m))) * C + c] / 255;
    return (t(i, j) * (1 - f) + t(i + 1, j) * f) * (1 - e) + (t(i, j + 1) * (1 - f) + t(i + 1, j + 1) * f) * e;
  };
  const smooth = (a, b, x) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  // the two reads of the live shader (lib/world/shading.js): ground takes R where it lies, anything else G along the sun ray
  const ground = (p) => read(p.x, p.z, 0);
  const thing = (p, n) => {
    const x = p.x + n.x * 0.15, y = p.y + n.y * 0.15, z = p.z + n.z * 0.15;
    const top = read(x - (y * SUN.x) / SUN.y, z - (y * SUN.z) / SUN.y, 1) ** 2 * HEIGHT;
    return smooth(top * 0.98 - 0.45, top * 0.99 - 0.15, Math.max(y, 0));
  };

  const hit = tree(data), floor = floorOf(data);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), p = new Vector3(), n = new Vector3(), o = new Vector3();
  const lit = (from, normal) => (hit(o.copy(from).addScaledVector(normal, 0.03), SUN) ? 0 : 1);

  // points of the surfaces `keep` picks that face the sun, spread by area
  const surface = (keep, count, read) => {
    const ids = [], area = [];
    let sum = 0;
    for (let t = 0; t < data.length / STRIDE; t++) {
      const i = t * STRIDE;
      if (!keep(data[i + 15], data[i + 16])) continue;
      a.fromArray(data, i); b.fromArray(data, i + 3).sub(a); c.fromArray(data, i + 6).sub(a);
      sum += b.cross(c).length() / 2;
      ids.push(i); area.push(sum);
    }
    let wrong = 0, m = 0, dark = 0;
    for (let tries = 0; m < count && tries < count * 20; tries++) {
      const r = rnd() * sum;
      let lo = 0, hi = area.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (area[mid] < r) lo = mid + 1; else hi = mid; }
      a.fromArray(data, ids[lo]); b.fromArray(data, ids[lo] + 3).sub(a); c.fromArray(data, ids[lo] + 6).sub(a);
      let u = rnd(), v = rnd();
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      n.crossVectors(b, c).normalize();
      p.copy(a).addScaledVector(b, u).addScaledVector(c, v);
      // only what can be seen: above the water, facing the sun, not shut inside a shape, nothing lying on it (paths, paint, snow caps)
      if (n.dot(SUN) < 0.05 || p.y < -0.3 || buried(hit, o.copy(p).addScaledVector(n, 0.05)) || hit(o.copy(p).addScaledVector(n, 0.002), n, 0.12)) continue;
      const truth = lit(p, n);
      m++; dark += 1 - truth;
      if (Math.abs(read(p, n) - truth) > 0.5) wrong++;
    }
    return { m, dark: (100 * dark) / m, wrong: (100 * wrong) / m };
  };
  const say = (name, r) => `${name}: ${r.m} points, ${r.dark.toFixed(0)}% in shadow, wrong ${r.wrong.toFixed(2)}%`;

  const g = surface((flags) => flags % 2 === 1, 2000, ground);
  check(g.wrong <= 1.5, `${say("ground", g)}, bar 1.5`);

  // a mover: anywhere from the floor to 2.5 m above it, over the walked land
  let wrong = 0, m = 0, dark = 0;
  while (m < 2000) {
    const r = 116 * Math.sqrt(rnd()), t = 2 * Math.PI * rnd(); // places.js ISLAND_RADIUS
    floor(r * Math.cos(t), r * Math.sin(t), p, n);
    p.y += rnd() * 2.5;
    n.set(0, 1, 0);
    if (buried(hit, p)) continue;
    const truth = lit(p, n);
    m++; dark += 1 - truth;
    if (Math.abs(thing(p, n) - truth) > 0.5) wrong++;
  }
  const mover = { m, dark: (100 * dark) / m, wrong: (100 * wrong) / m };
  check(mover.wrong <= 1.5, `${say("movers", mover)}, bar 1.5`);

  // bounce.webp: texels traced again as the bake traced them, over the walked land and round the lamps, where a lost pool shows
  const map = await sharp(readFileSync(at("bounce.webp"))).raw().toBuffer({ resolveWithObject: true });
  const lamps = findLamps(data), texel = bouncer({ hit, floor, data, lamps }), traced = [0, 0, 0];
  const bounce = (name, bar, pick) => {
    let m = 0, sum = 0;
    while (m < 300) {
      const [x, z] = pick(), i = Math.floor(((x - x0) / w) * LIGHT_N), j = Math.floor(((z - z0) / d) * LIGHT_N);
      if (!texel(...texelAt(i, j), traced)) continue;
      const k = (j * LIGHT_N + i) * map.info.channels;
      m++; sum += Math.max(...traced.map((v, c) => Math.abs((map.data[k + c] / 255) * SCALE - Math.min(SCALE, v))));
    }
    check(sum / m <= bar, `bounce ${name}: ${m} texels traced again, mean difference ${(sum / m).toFixed(3)}, bar ${bar}`);
  };
  const around = (cx, cz, reach) => { const r = reach * Math.sqrt(rnd()), t = 2 * Math.PI * rnd(); return [cx + r * Math.cos(t), cz + r * Math.sin(t)]; };
  bounce("on the land", 0.03, () => around(0, 0, 116));
  bounce("by the lamps", 0.1, () => { const l = lamps[Math.floor(rnd() * lamps.length)]; return around(l.at[0], l.at[2], 2); });

  // what stands on the ground, group by group, for the record (risk R1: steep carved rock)
  const groups = new Map();
  for (let t = 0; t < data.length / STRIDE; t++) {
    const i = t * STRIDE;
    if (data[i + 15] % 2 === 1) continue;
    const name = names[data[i + 16]];
    a.fromArray(data, i); b.fromArray(data, i + 3).sub(a); c.fromArray(data, i + 6).sub(a);
    const g = groups.get(name) ?? groups.set(name, { area: 0, meshes: new Set() }).get(name);
    g.area += b.cross(c).length() / 2;
    g.meshes.add(data[i + 16]);
  }
  const big = [...groups].filter(([name]) => !/>Sea( @|$)/.test(name)).sort((x, y) => y[1].area - x[1].area).slice(0, 12); // the sea plane lies below the floor
  for (const [name, g] of big) console.log(`     ${say(name, surface((flags, mesh) => flags % 2 === 0 && g.meshes.has(mesh), 400, thing))}, ${g.area.toFixed(0)} m2`);
  console.log(`     ${say("every standing thing", surface((flags) => flags % 2 === 0, 4000, thing))}`);
}
process.exit(bad ? 1 : 0);
