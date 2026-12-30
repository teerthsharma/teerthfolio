/* global window */
// The island's standing geometry, read off the live page as world-space triangles, for light-bake.mjs.
//   node scripts/light-export.mjs [--url http://localhost:3114] [--out <file>] [--look <tier>]
// The url must serve this tree's build: the file carries the tree's hash, which the bake copies into light.json.
// Read at tier 3 unless --look says so, so with the instance counts T2 and T3 draw (lib/world/detail.js).
// The page is read twice, 5 s apart: what moved in between, is hidden, see-through or additive is dropped.
// Read both printed lists: a thing only idle in those 5 s is kept, a thing that creeps is not seen to move.
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { PLACES } from "../lib/world/places.js";
import { BASE_FLAGS } from "./gpu-adapter.mjs";
import { SCENE_FILE, staticFiles, staticHash, STRIDE } from "./light-bake.mjs";

const opt = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const url = opt("url", "http://localhost:3114"), source = (f) => new URL(`../${f}`, import.meta.url);
const built = source(".next/BUILD_ID"), hash = staticHash();
if (staticFiles().some((f) => statSync(source(f)).mtimeMs > statSync(built).mtimeMs)) throw new Error("the build is older than the sources: build, then export");
if (!(await (await fetch(url)).text()).includes(readFileSync(built, "utf8"))) throw new Error(`${url} does not serve this tree's build`);
const exe = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : undefined);
const software = process.platform === "linux" ? ["--use-gl=angle", "--use-angle=gl-egl"] : [];
const browser = await chromium.launch({ executablePath: exe, headless: true, args: [...BASE_FLAGS, ...software] });
const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
page.on("pageerror", (e) => console.error("PAGE", e.message));
// React's devtools hook, to name each mesh by the components that made it (readable names need `next build --no-mangling`)
await page.addInitScript(() => {
  const roots = (window.__roots = new Set());
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { renderers: new Map(), supportsFiber: true, inject: () => 1, onCommitFiberRoot: (_, r) => roots.add(r), onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, onScheduleFiberRoot() {}, checkDCE() {} };
});
await page.goto(`${url}/?play&hud=off&debug&look=${opt("look", 3)}`);
await page.waitForFunction(() => window.__world?.whole && window.__world.scene, null, { timeout: 600000, polling: 500 });
await page.waitForTimeout(8000);

await page.evaluate(() => {
  const { scene } = window.__world, seen = new Map();
  scene.updateMatrixWorld();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    let visible = true;
    for (let p = o; p; p = p.parent) visible &&= p.visible;
    seen.set(o, { visible, matrix: o.matrixWorld.elements.slice(), position: o.geometry.attributes.position.version, instances: o.isInstancedMesh ? [o.instanceMatrix.version, o.instanceMatrix.array.slice()] : null });
  });
  window.__seen = seen;
});
await page.waitForTimeout(5000);

const { meshes, floats, lights } = await page.evaluate((STRIDE) => {
  const { scene } = window.__world;
  scene.updateMatrixWorld();
  const names = new Map();
  const name = (fiber, chain) => {
    for (let f = fiber; f; f = f.sibling) {
      const t = f.type, n = typeof t === "function" ? t.displayName || t.name : t?.type?.name;
      const here = n ? [...chain, n] : chain;
      if (f.tag === 5 && f.stateNode?.object?.isObject3D) names.set(f.stateNode.object, here.slice(-3).join(">"));
      name(f.child, here);
    }
  };
  for (const r of window.__roots) name(r.current.child, []);
  const nameOf = (o) => { for (; o; o = o.parent) if (names.has(o)) return names.get(o); return "?"; };

  const differ = (a, b) => a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]) > 1e-4);
  const why = (o) => {
    for (let p = o; p; p = p.parent) if (/^(seal|cutscene|static-merge)$/.test(p.name)) return `the ${p.name}`;
    const was = window.__seen.get(o), m = [o.material].flat()[0];
    let visible = m.visible;
    for (let p = o; p; p = p.parent) visible &&= p.visible;
    if (!was) return "mounted late";
    if (!visible || !was.visible) return "hidden";
    if (differ(o.matrixWorld.elements, was.matrix)) return "moves";
    if (o.geometry.attributes.position.version !== was.position || o.geometry.attributes.position.usage === 35048) return "reshaped"; // 35048: DynamicDrawUsage
    // an instanced mesh whose matrices are written again, idle or not, belongs to something that moves
    if (was.instances && (o.instanceMatrix.version !== was.instances[0] || differ(o.instanceMatrix.array, was.instances[1]) || o.instanceMatrix.usage === 35048)) return "instances written per frame";
    // a pool not thrown yet (puffs, confetti, splashes): every copy in one spot
    if (was.instances && o.count > 1 && o.instanceMatrix.array.subarray(16, o.count * 16).every((v, i) => v === o.instanceMatrix.array[i % 16])) return "unused pool";
    if (m.blending === 2) return "additive";
    if (m.transparent && m.opacity < 0.75) return "see-through";
    // a hand-written shader is a solid thing (the statue, the hill's rock) unless it blends over what is behind it
    if (!m.color && (m.transparent || m.depthWrite === false)) return "effect shader";
    return "";
  };

  const meshes = [], chunks = [], lights = [];
  const V = () => [0, 0, 0];
  const point = (out, p, i, e) => {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    for (let k = 0; k < 3; k++) out[k] = e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k];
  };
  const mul = (a, b) => Array.from({ length: 16 }, (_, i) => { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + (i % 4)] * b[((i >> 2) * 4) + k]; return s; });

  scene.traverse((o) => {
    if (o.isLight) lights.push(`${o.type} #${o.color.getHexString()} x${o.intensity}${o.visible ? "" : " hidden"}`);
    if (!o.isMesh) return;
    const reason = why(o), g = o.geometry, mats = [o.material].flat(), p = g.attributes.position, col = g.attributes.color;
    const count = Math.min(g.index ? g.index.count : p.count, g.drawRange.start + g.drawRange.count) - g.drawRange.start;
    if (!g.boundingSphere) g.computeBoundingSphere();
    const c = g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
    if (o.isInstancedMesh && o.count) { o.computeBoundingSphere(); c.copy(o.boundingSphere.center).applyMatrix4(o.matrixWorld); }
    const copies = o.isInstancedMesh ? o.count : 1;
    // userData.litTint and essential mark the ground among others; its cache key or its GROUND define names it
    const terrain = mats[0].defines?.GROUND !== undefined || Boolean(mats[0].customProgramCacheKey?.().startsWith("snow-regions"));
    const info = { name: nameOf(o), reason, terrain, x: c.x, z: c.z, tris: (count / 3) * copies, copies, shape: g.type.replace("Geometry", ""), color: mats[0].color?.getHexString() ?? "" };
    meshes.push(info);
    if (reason) return;

    const out = new Float32Array((count / 3) * copies * STRIDE);
    const a = V(), b = V(), d = V();
    let n = 0;
    for (let k = 0; k < copies; k++) {
      let e = o.matrixWorld.elements;
      if (o.isInstancedMesh) e = mul(e, o.instanceMatrix.array.subarray(k * 16, k * 16 + 16));
      const det = e[0] * (e[5] * e[10] - e[6] * e[9]) - e[4] * (e[1] * e[10] - e[2] * e[9]) + e[8] * (e[1] * e[6] - e[2] * e[5]);
      if (!(Math.abs(det) >= 1e-12)) continue; // NaN too: a count past the matrices there are (tier 4)
      const tint = o.instanceColor ? o.instanceColor.array.subarray(k * 3, k * 3 + 3) : [1, 1, 1];
      let emissive = 0;
      const first = n;
      for (let t = g.drawRange.start; t < g.drawRange.start + count; t += 3) {
        const m = mats.length > 1 ? mats[g.groups.find((q) => t >= q.start && t < q.start + q.count)?.materialIndex ?? 0] : mats[0];
        const [i, j, l] = [0, 1, 2].map((q) => (g.index ? g.index.getX(t + q) : t + q));
        point(a, p, i, e); point(b, p, det > 0 ? j : l, e); point(d, p, det > 0 ? l : j, e);
        const at = n * STRIDE;
        out.set(a, at); out.set(b, at + 3); out.set(d, at + 6);
        const vc = m.vertexColors && col ? [0, 1, 2].map((q) => (col.getComponent(i, q) + col.getComponent(j, q) + col.getComponent(l, q)) / 3) : [1, 1, 1];
        const base = (m.color ? [m.color.r, m.color.g, m.color.b] : [0.2, 0.2, 0.2]).map((v, q) => v * vc[q] * tint[q]); // a written shader states no colour
        out.set(base, at + 9);
        const glow = m.emissive ? [m.emissive.r, m.emissive.g, m.emissive.b].map((v) => v * m.emissiveIntensity) : m.userData.lamp ?? [0, 0, 0];
        out.set(glow, at + 12);
        out[at + 15] = terrain ? 1 : 0;
        out[at + 16] = meshes.length - 1;
        if (Math.max(...glow) > 0.05) {
          const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
          emissive += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2;
        }
        n++;
      }
      // a small glowing part is a lamp (the bake lights the ground from it); a large one is only a bright surface
      if (emissive > 0 && emissive <= 3) for (let q = first; q < n; q++) if (Math.max(out[q * STRIDE + 12], out[q * STRIDE + 13], out[q * STRIDE + 14]) > 0.05) out[q * STRIDE + 15] += 2;
    }
    chunks.push(out.subarray(0, n * STRIDE));
  });
  const floats = chunks.reduce((s, c) => s + c.length, 0), all = new Float32Array(floats);
  chunks.reduce((s, c) => (all.set(c, s), s + c.length), 0);
  window.__tris = new Uint8Array(all.buffer);
  return { meshes, floats, lights };
}, STRIDE);

const bytes = Buffer.alloc(floats * 4), STEP = 3 << 20;
for (let at = 0; at < bytes.length; at += STEP) {
  const b64 = await page.evaluate(([at, STEP]) => {
    const u = window.__tris.subarray(at, at + STEP);
    let s = "";
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }, [at, STEP]);
  bytes.write(b64, at, "base64");
}
await browser.close();

// each mesh by name: the components that made it, and the place it stands at
const near = (m) => PLACES.map((p) => [Math.hypot(p.x - m.x, p.z - m.z) - (p.radius ?? 0), p.id]).sort((a, b) => a[0] - b[0]).find(([d]) => d < 4)?.[1] ?? "";
const names = meshes.map((m) => `${m.name}${near(m) ? ` @${near(m)}` : ""}`);
for (const kept of [true, false]) {
  const rows = new Map();
  meshes.forEach((m, i) => {
    if (!m.reason !== kept) return;
    const key = `${kept ? "" : `[${m.reason}] `}${names[i]}`;
    const r = rows.get(key) ?? rows.set(key, { meshes: 0, tris: 0, shapes: new Set() }).get(key);
    r.meshes++; r.tris += m.tris; r.shapes.add(`${m.shape}${m.copies > 1 ? `x${m.copies}` : ""} #${m.color}${m.terrain ? " terrain" : ""}`);
  });
  console.log(`\n${kept ? "KEPT" : "DROPPED"} (${meshes.filter((m) => !m.reason === kept).length} meshes, ${Math.round(meshes.filter((m) => !m.reason === kept).reduce((s, m) => s + m.tris, 0))} triangles)`);
  for (const [key, r] of [...rows].sort()) console.log(`  ${key}: ${r.meshes} mesh, ${Math.round(r.tris)} tris; ${[...r.shapes].slice(0, 6).join(", ")}${r.shapes.size > 6 ? `, +${r.shapes.size - 6}` : ""}`);
}
console.log(`\nlights on the page (none is read; the bake has its own): ${lights.join("; ")}`);

const header = Buffer.from(JSON.stringify({ tris: floats / STRIDE, hash, names }));
const pad = Buffer.alloc((4 - (header.length % 4)) % 4, " "), size = Buffer.alloc(4);
size.writeUInt32LE(header.length + pad.length);
const out = opt("out", SCENE_FILE);
writeFileSync(out, Buffer.concat([size, header, pad, bytes]));
console.log(`${floats / STRIDE} triangles -> ${out}`);
