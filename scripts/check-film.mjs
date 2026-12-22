/* global window, document */
// The film player when things go wrong: a file that fails, one that never arrives, a replay under the credit, a tab that was hidden.
// Run against a served production build:  node scripts/check-film.mjs [http://localhost:3114]
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { BASE_FLAGS } from "./gpu-adapter.mjs";

const base = process.argv[2] ?? "http://localhost:3114", dock = "home";
const browser = await chromium.launch({ channel: "chrome", headless: true, args: BASE_FLAGS });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
let files = "ok";
await page.route("**/film/*", (r) => (files === "ok" ? r.continue() : files === "fail" ? r.abort() : undefined)); // anything else: no answer, ever
const open = async (state) => {
  files = state;
  await page.goto(`${base}/?play&spawn=${dock}&debug`);
  await page.waitForFunction(() => window.__world?.ready, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.evaluate((d) => window.__replay(d), dock);
};
const arrival = () => page.evaluate(() => window.__world.live.arrival.id);
const playing = (timeout = 8000) => page.waitForFunction(() => { const v = document.querySelector("video"); return v && !v.paused && v.currentTime > 0.5 && v.currentTime < 6; }, null, { timeout }).then(() => true, () => false);
const failed = [];
const check = async (name, run) => { try { await run(); console.log(`ok    ${name}`); } catch (e) { failed.push(name); console.log(`FAIL  ${name}: ${e.message.split("\n")[0]}`); } };

await check("a film that fails leaves the dock its live move", async () => {
  await open("fail");
  await page.waitForTimeout(5000);
  assert.equal(await page.locator("video").count(), 0, "the video is gone");
  assert.equal(await arrival(), dock, "the live move is still playing");
});
await check("Skip ends an arrival whose film never came", async () => {
  await open("stall");
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.__world.live.engineSkip());
  await page.waitForTimeout(1000);
  assert.equal(await arrival(), null);
});
await check("a film plays, and plays again under its own credit", async () => {
  await open("ok");
  assert.ok(await playing(), "first play");
  await page.evaluate(() => window.__world.live.engineSkip());
  await page.waitForFunction(() => window.__world.live.arrival.id === null && document.querySelector("video"), null, { timeout: 8000 });
  await page.evaluate((d) => window.__replay(d), dock);
  assert.ok(await playing(), "the replay");
});
await check("a film paused with its tab goes on when the tab is back", async () => {
  await open("ok");
  assert.ok(await playing(), "first play");
  await page.evaluate(() => { document.querySelector("video").pause(); document.dispatchEvent(new Event("visibilitychange")); });
  assert.ok(await playing(3000), "resumed");
});
await browser.close();
assert.equal(failed.length, 0, `${failed.length} failed`);
