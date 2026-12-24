/* global window */
// Captures the island a film opens and closes on: the live site, the playable pup at its dock, the HUD off, the follow camera at rest.
//   node scripts/film-plates.mjs <dock> [--url http://localhost:3114] [--n 24]
// Writes film/plates/<dock>/00.jpg ... at 8 frames a second (drawings on threes). Ignored by git: they are made, not drawn.
import { mkdirSync, rmSync } from "node:fs";
import { chromium } from "playwright";
import { adapterFlags, BASE_FLAGS } from "./gpu-adapter.mjs";

const opt = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const dock = process.argv[2], n = +opt("n", 24), out = `film/plates/${dock}`;
const exe = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : undefined);
// the NVIDIA adapter where there is one, else whatever draws; software GL on a linux box
const adapter = process.platform === "linux" ? ["--use-gl=angle", "--use-angle=gl-egl"] : await adapterFlags(chromium, exe, "nvidia").catch((e) => (console.warn(e.message), []));
const browser = await chromium.launch({ executablePath: exe, headless: true, args: [...BASE_FLAGS, ...adapter] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(`${opt("url", "http://localhost:3114")}/?play&hud=off&engine=none&spawn=${dock}`);
await page.waitForFunction(() => window.__world?.whole, null, { timeout: 600000 });
await page.addStyleTag({ content: ".privacy-link{display:none}" });
await page.waitForTimeout(3000);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const start = performance.now();
let next = start;
for (let i = 0; i < n; i++) {
  await page.waitForTimeout(Math.max(0, next - performance.now()));
  next = Math.max(next + 125, performance.now());
  await page.screenshot({ path: `${out}/${String(i).padStart(2, "0")}.jpg`, type: "jpeg", quality: 92 });
}
console.log(`${dock}: ${n} plates in ${out}, ${((n * 1000) / (performance.now() - start)).toFixed(1)} a second (8 wanted)`);
await browser.close();
