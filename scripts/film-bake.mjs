/* global window, document */
// Bakes a cutscene film: film/scenes/<dock>.js, frame by frame, in real Chrome.
//   node scripts/film-bake.mjs <dock> --still 6.5[,7,8] --out <dir> [--w 1280 --h 720 --ss 2] [--gpu nvidia|intel|cpu]
//        [--sheet <file.jpg> --cols 3]                    and those stills on one contact sheet, in the order given
//   node scripts/film-bake.mjs --serve                      keeps one Chrome open; every bake started meanwhile paints in it, without the start-up or the lock
//   node scripts/film-bake.mjs <dock> --frames <dir>        every frame as PNG, for the encoder
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { withGpuLock } from "./cut-lock.mjs";
import { adapterFlags, BASE_FLAGS } from "./gpu-adapter.mjs";

const args = process.argv.slice(2), dock = args[0], opt = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const exe = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", SHARED = join(tmpdir(), "film-browser.txt");
// cpu paints in software, for a machine with many cores and no display adapter; CHROME_ARGS replaces its flags
const CPU = opt("gpu") === "cpu", CPU_ARGS = process.env.CHROME_ARGS?.split(" ") ?? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const launchArgs = async () => ({ executablePath: exe, headless: true, args: CPU ? CPU_ARGS : [...BASE_FLAGS, ...(await adapterFlags(chromium, exe, opt("gpu", "nvidia")))] });
if (dock === "--serve") {
  const s = await chromium.launchServer(await launchArgs());
  writeFileSync(SHARED, s.wsEndpoint());
  await new Promise((r) => s.on("close", r));
  process.exit();
}
const shared = args.includes("--gpu") ? null : await Promise.resolve().then(() => chromium.connect(readFileSync(SHARED, "utf8"), { timeout: 5000 })).catch(() => null);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPE = { ".js": "text/javascript", ".html": "text/html", ".png": "image/png", ".jpg": "image/jpeg" };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(req.url.split("?")[0])).replace(/^[\\/]+/, "");
  let body;
  try { body = readFileSync(join(root, path)); } catch { return res.writeHead(404).end(); }
  res.writeHead(200, { "content-type": TYPE[extname(path)] ?? "application/octet-stream" }).end(body);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));

await (shared || CPU ? (_, fn) => fn() : withGpuLock)(`film-bake ${dock}`, async () => {
const W = +opt("w", 1920), H = +opt("h", 1080);
const browser = shared ?? await chromium.launch(await launchArgs());
const page = await browser.newPage({ viewport: { width: W, height: H } });
page.on("pageerror", (e) => { console.error(e.message); process.exitCode = 1; });
page.on("console", (m) => m.type() === "error" && console.error(m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/film/index.html?dock=${dock}&w=${W}&h=${H}&ss=${opt("ss", 2)}`);
await page.waitForFunction(() => window.film, null, { timeout: 60000 });
const { dur, fps } = await page.evaluate(() => window.film);

const still = opt("still"), out = opt("out", opt("frames", "."));
mkdirSync(out, { recursive: true });
const grab = async (t, type, name) => {
  const url = await page.evaluate(([s, k]) => { window.frame(s); return document.querySelector("canvas").toDataURL(k, 0.92); }, [t, type]);
  writeFileSync(join(out, name), Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
};
const t0 = performance.now();
if (still) {
  const files = still.split(",").map((s) => `${dock}-${(+s).toFixed(2)}.jpg`);
  for (const [i, s] of still.split(",").entries()) await grab(+s, "image/jpeg", files[i]);
  if (opt("sheet")) {
    const cols = +opt("cols", 3), w = Math.floor(1920 / cols), h = Math.round((w * H) / W);
    const cells = await Promise.all(files.map(async (f, i) => ({ input: await sharp(join(out, f)).resize(w, h).toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h })));
    await sharp({ create: { width: w * cols, height: h * Math.ceil(files.length / cols), channels: 3, background: "#000" } }).composite(cells).jpeg({ quality: 90 }).toFile(opt("sheet"));
  }
} else {
  const n = Math.round(dur * fps), a = +opt("from", 0), b = +opt("to", n);
  for (let i = a; i < b; i++) { await grab(i / fps, "image/png", `${String(i).padStart(5, "0")}.png`); if (i % 48 === 0) console.log(`${i}/${n} ${((performance.now() - t0) / 1000).toFixed(0)} s`); }
}
console.log(`${dock}: ${((performance.now() - t0) / 1000).toFixed(1)} s`);
await page.close();
await browser.close();
});
server.close();
