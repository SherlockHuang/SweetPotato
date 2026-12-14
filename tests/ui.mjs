import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve } from "node:path";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const context = await browser.newContext({
    viewport: { width: 1160, height: 760 },
  });
  await context.route("http://localhost/**", (route) => {
    const file =
      new URL(route.request().url()).pathname.slice(1) || "index.html";
    return route.fulfill({
      path: resolve("web", file),
      ...(file.endsWith("mjs") ? { contentType: "text/javascript" } : {}),
    });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.clock.install({ time: new Date(2026, 5, 1, 11, 59) });
  await page.clock.pauseAt(new Date(2026, 5, 1, 12));
  await page.goto("http://localhost/");
  const click = (selector) => page.locator(selector).click();
  const read = (selector) => page.locator(selector).innerText();
  await page.waitForSelector("#action svg");
  if (process.env.SCREENSHOT)
    await page.screenshot({ path: "target/desktop.png" });
  await click("#duration");
  await page.fill("#custom input", "1");
  await click("#custom button");
  await page.fill("#name", "Read <chapter 1>");
  await page.press("#name", "Enter");
  assert.equal(await read("#pick span"), "Read <chapter 1>");
  await click("#action");
  await page.clock.fastForward(12500);
  const panel = await context.newPage();
  await panel.goto("http://localhost/panel.html");
  assert.equal(await panel.innerText("span"), "Read <chapter 1>");
  await click("#action");
  assert.match(await read("#log"), /12 sec/);
  await click("#action");
  await page.clock.fastForward(61000);
  await page.waitForSelector("dialog[open]");
  assert.match(await read("dialog"), /First step/);
  await click(".primary");
  await click("#list button:first-child");
  await click("#done");
  assert.match(await read("#list"), /Read <chapter 1>/);
  await click("#float");
  await page.reload();
  await page.waitForSelector("#action svg");
  assert.equal(await page.getAttribute("#float", "aria-pressed"), "false");
  await click("#awards");
  assert.equal(await page.locator("#content .accent").count(), 1);
  await click("#close");
  await click("#report");
  for (const tab of ["Day", "Week", "Month"]) {
    await click("button:text-is('" + tab + "')");
    assert.match(await read("#content .numbers"), /2 sessions/);
  }
  await click("#close");
  await page.setViewportSize({ width: 420, height: 580 });
  await page.waitForSelector("aside", { state: "hidden" });
  await click("#sidebar");
  await page.waitForSelector("#name");
  assert.deepEqual(errors, []);
  console.log("UI checks passed");
} finally {
  await browser.close();
}
