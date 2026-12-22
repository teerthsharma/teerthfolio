// film-bake on another machine: sends the film's source to scripts/film-server.mjs, writes back the pictures. Opens no browser here.
//   node scripts/film-remote.mjs <dock> --still 0.5,2,3.5 --out <dir> [--sheet <file.jpg> --cols 3 --w 1280 --h 720]
//   node scripts/film-remote.mjs <dock> --film <dir> [--crf 56]        the whole film, painted and encoded: <dock>.webm and <dock>.mp4
// FILM_SERVER (default http://127.0.0.1:3130) is usually an ssh tunnel.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2), dock = args[0], opt = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = { "film/index.html": readFileSync(join(root, "film/index.html"), "utf8") };
for (const d of ["film", "film/cast", "film/scenes", "lib/film"]) {
  for (const f of readdirSync(join(root, d))) if (f.endsWith(".js") && (d !== "film/scenes" || f === `${dock}.js`)) files[`${d}/${f}`] = readFileSync(join(root, d, f), "utf8");
}
const whole = opt("film"), out = whole ?? opt("out", ".");
const body = JSON.stringify({ dock, files, still: opt("still"), w: opt("w"), h: opt("h"), cols: opt("cols"), crf: opt("crf"), home: whole && (await import(`../lib/film/${dock}.js`)).default.home });
const t0 = performance.now();
const post = () => new Promise((done, fail) => {
  const q = request(new URL(whole ? "/film" : "/stills", process.env.FILM_SERVER ?? "http://127.0.0.1:3130"), { method: "POST" }, (res) => {
    const c = []; res.on("data", (d) => c.push(d)).on("end", () => done(JSON.parse(Buffer.concat(c)))).on("error", fail);
  });
  q.on("error", fail); q.end(body);
});
// a tunnel that drops comes back within seconds
let r;
for (let n = 0; !r; n++) r = await post().catch(async (e) => { if (n > 7) throw e; await new Promise((ok) => setTimeout(ok, 5000)); });
mkdirSync(out, { recursive: true });
const save = (f, b) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, Buffer.from(b, "base64")); };
for (const [name, b] of Object.entries(r.stills ?? {})) save(join(out, name), b);
if (r.sheet && opt("sheet")) save(opt("sheet"), r.sheet);
for (const k of ["webm", "mp4"]) if (r[k]) save(join(out, `${dock}.${k}`), r[k]);
if (r.log) console.log(r.log);
console.log(`${dock}: ${((performance.now() - t0) / 1000).toFixed(1)} s`);
if (r.failed) process.exitCode = 1;
