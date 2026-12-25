/* global window */
// Bakes the picture the loading curtain shows: the overview as it stands when the curtain lifts (azimuth 0, CameraRig.jsx).
//   node scripts/island-poster.mjs [http://localhost:3114]       writes public/poster/island-{wide,tall}.avif; run it when the island changes
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { withGpuLock } from "./cut-lock.mjs";
import { adapterFlags, BASE_FLAGS } from "./gpu-adapter.mjs";

const site = process.argv[2] ?? "http://localhost:3114", exe = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : undefined);
mkdirSync("public/poster", { recursive: true });
await withGpuLock("island-poster", async () => {
  // the NVIDIA adapter where there is one, else whatever draws; software GL on a linux box
  const adapter = process.platform === "linux" ? ["--use-gl=angle", "--use-angle=gl-egl"] : await adapterFlags(chromium, exe, "nvidia").catch((e) => (console.warn(e.message), []));
  const browser = await chromium.launch({ executablePath: exe, headless: true, args: [...BASE_FLAGS, ...adapter] });
  try {
    for (const [name, width] of [["wide", 2160], ["tall", 720]]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      await page.goto(`${site}/?hud=off`);
      await page.waitForFunction(() => window.__world?.whole, null, { timeout: 600000 });
      await page.addStyleTag({ content: "body * { visibility: hidden !important } body canvas { visibility: visible !important }" });
      await page.waitForTimeout(3000);
      const { size } = await sharp(await page.screenshot({ timeout: 600000 })).avif({ quality: 50, effort: 7 }).toFile(`public/poster/island-${name}.avif`);
      console.log(name, `${(size / 1024).toFixed(0)} KB`);
      await page.close();
    }
  } finally { await browser.close(); }
});
