// Paints film stills and whole films on a machine with many cores, for scripts/film-remote.mjs.
//   CHROME=<chrome> node film-server.mjs <base dir> [port]     base holds film/ (with plates), lib/film/, scripts/ and node_modules
// POST /stills {dock, files, still, w, h, cols}  ->  {log, sheet, stills: {name: base64}}
// POST /film   {dock, files, crf, home}                ->  {log, webm, mp4}
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { cpus } from "node:os";
import { dirname, join, resolve } from "node:path";
import sharp from "sharp";

const base = resolve(process.argv[2]), port = +(process.argv[3] ?? 3130), THREADS = 16;
const env = { ...process.env, LP_NUM_THREADS: String(THREADS), CHROME_ARGS: "--use-gl=angle --use-angle=gl-egl --ignore-gpu-blocklist" };
const OWN = /^(film\/([\w-]+\/)?[\w-]+\.js|film\/index\.html|lib\/film\/[\w-]+\.js)$/, ID = /^[a-z0-9-]+$/;

// one pool for every request, a tenth of the machine left free
let free = Math.max(1, Math.floor((cpus().length * 0.9) / THREADS));
const waiting = [], late = []; // whole films get every fourth free painter, stills the rest
let turn = 0;
async function slot(fn, queue) {
  if (free > 0) free--; else await new Promise((r) => queue.push(r));
  try { return await fn(); } finally { const next = ++turn % 4 ? waiting.shift() ?? late.shift() : late.shift() ?? waiting.shift(); if (next) next(); else free++; }
}
const run = (cmd, args, cwd, ms = 15 * 60e3) => new Promise((done) => {
  let log = "";
  const p = spawn(cmd, args, { cwd, env, timeout: ms });
  p.stdout.on("data", (d) => { log += d; }); p.stderr.on("data", (d) => { log += d; });
  p.on("error", (e) => done({ code: 1, log: String(e) })); p.on("close", (code) => done({ code, log }));
});

function workspace({ dock, files }) {
  if (!ID.test(dock)) throw new Error("bad dock");
  const dir = mkdtempSync(join(dirname(base), "job-"));
  mkdirSync(join(dir, "film"));
  cpSync(join(base, "scripts"), join(dir, "scripts"), { recursive: true });
  cpSync(join(base, "package.json"), join(dir, "package.json"));
  symlinkSync(join(base, "film", "plates"), join(dir, "film", "plates"));
  symlinkSync(join(base, "node_modules"), join(dir, "node_modules"));
  for (const [name, body] of Object.entries(files)) {
    if (!OWN.test(name)) throw new Error(`refused ${name}`);
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), body);
  }
  return dir;
}
const bake = (dir, dock, args, ms) => slot(() => run("node", ["scripts/film-bake.mjs", dock, "--gpu", "cpu", ...args], dir, ms), args[0] === "--frames" ? late : waiting);
const text = (rs) => [...new Set(rs.flatMap((r) => r.log.split("\n")))].filter((l) => l && !l.includes("404")).join("\n");
const b64 = (f) => readFileSync(f).toString("base64");

async function stills(q, dir) {
  const times = String(q.still).split(",").map(Number).slice(0, 40), w = +(q.w ?? 1280), h = +(q.h ?? 720), cols = +(q.cols ?? 3);
  const parts = []; for (let i = 0; i < times.length; i += 3) parts.push(times.slice(i, i + 3));
  const rs = await Promise.all(parts.map((p) => bake(dir, q.dock, ["--still", p.join(","), "--out", "out", "--w", w, "--h", h].map(String))));
  const names = times.map((t) => `${q.dock}-${t.toFixed(2)}.jpg`), have = new Set(rs.every((r) => r.code !== 0) ? [] : readdirSync(join(dir, "out")));
  const cw = Math.floor(1920 / cols), ch = Math.round((cw * h) / w), ok = names.filter((n) => have.has(n));
  const cells = await Promise.all(names.map(async (n, i) => have.has(n) && { input: await sharp(join(dir, "out", n)).resize(cw, ch).toBuffer(), left: (i % cols) * cw, top: Math.floor(i / cols) * ch }));
  const sheet = await sharp({ create: { width: cw * cols, height: ch * Math.ceil(names.length / cols), channels: 3, background: "#000" } }).composite(cells.filter(Boolean)).jpeg({ quality: 88 }).toBuffer();
  return { log: text(rs), failed: ok.length < names.length, sheet: sheet.toString("base64"), stills: Object.fromEntries(ok.map((n) => [n, b64(join(dir, "out", n))])) };
}

async function film(q, dir) {
  const src = q.files[`film/scenes/${q.dock}.js`], n = Math.round(+/export const dur\s*=\s*([\d.]+)/.exec(src)[1] * 24), step = 12;
  // a painter that dies or runs out of time costs its own frames, not the film: they are painted again, twice at most
  const chunk = async (from, tries = 3) => {
    const to = Math.min(n, from + step), r = await bake(dir, q.dock, ["--frames", `in/${q.dock}`, "--from", String(from), "--to", String(to)], 40 * 60e3);
    return r.code === 0 || tries === 1 ? r : chunk(from, tries - 1);
  };
  const rs = await Promise.all(Array.from({ length: Math.ceil(n / step) }, (_, i) => chunk(i * step)));
  const got = readdirSync(join(dir, "in", q.dock)).length;
  if (got !== n) return { log: `${text(rs)}\n${got} of ${n} frames`, failed: true };
  mkdirSync(join(dir, "out"));
  const e = await run("env", [`CRF=${+(q.crf ?? 56)}`, "bash", "scripts/film-encode.sh", "in", "out", q.dock, String(+(q.home ?? 0))], dir, 60 * 60e3);
  return { log: `${n} frames\n${e.log.slice(-800)}`, failed: e.code !== 0, webm: b64(join(dir, "out", `${q.dock}.webm`)), mp4: b64(join(dir, "out", `${q.dock}.mp4`)) };
}

createServer((req, res) => {
  const send = (code, o) => res.writeHead(code, { "content-type": "application/json" }).end(JSON.stringify(o));
  if (req.method === "GET") return send(200, { free, waiting: waiting.length, late: late.length });
  const chunks = [];
  req.on("data", (c) => chunks.push(c)).on("end", async () => {
    let dir;
    try {
      const q = JSON.parse(Buffer.concat(chunks));
      dir = workspace(q);
      send(200, await (req.url === "/film" ? film : stills)(q, dir));
    } catch (e) { send(400, { log: String(e?.stack ?? e), failed: true }); }
    finally { if (dir) rmSync(dir, { recursive: true, force: true }); }
  });
}).listen(port, "127.0.0.1", () => console.log(`film-server on ${port}, ${free} painters`)).requestTimeout = 0;
