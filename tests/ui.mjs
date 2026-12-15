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
  // Stand in for Tauri's event bridge between the two browser pages.
  await context.addInitScript(() => {
    const channel = new BroadcastChannel("timer-test");
    window.completionAlerts = 0;
    window.startAlerts = 0;
    window.windowActions = [];
    let maximized = false;
    const desktop = {
      isFullscreen: async () => false,
      isMaximized: async () => maximized,
      onResized: () => {},
      minimize: () => window.windowActions.push("minimize"),
      toggleMaximize: () => {
        maximized = !maximized;
        window.windowActions.push(maximized ? "maximize" : "restore");
      },
      close: () => window.windowActions.push("close"),
    };
    window.__TAURI__ = {
      window: { getCurrentWindow: () => desktop },
      core: { invoke: async (name) => {
        if (name === "celebrate") window.completionAlerts++;
        if (name === "start_chime") window.startAlerts++;
      } },
      event: {
        listen(name, handler) {
          channel.addEventListener("message", ({ data }) => {
            if (data.name === name) handler(data);
          });
        },
        emitTo(target, name, payload) {
          channel.postMessage({ target, name, payload });
        },
      },
    };
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.clock.install({ time: new Date(2026, 5, 1, 11, 59) });
  await page.clock.pauseAt(new Date(2026, 5, 1, 12));
  await page.goto("http://localhost/");
  const click = (selector) => page.locator(selector).click();
  const read = (selector) => page.locator(selector).innerText();
  await page.waitForSelector("#action svg");
  assert.equal(await page.locator("header[data-tauri-drag-region]").count(), 1);
  assert.equal(await page.locator("header img, header strong").count(), 0);
  await click("#maximize");
  await click('[aria-label="Restore"]');
  await click("#minimize");
  await click("#quit");
  assert.deepEqual(await page.evaluate(() => window.windowActions),
    ["maximize", "restore", "minimize", "close"]);
  await page.mouse.move(1, 1);
  if (process.env.SCREENSHOT)
    await page.screenshot({ path: "target/desktop.png" });
  const wallpaper = () => page.locator("body").evaluate(el => getComputedStyle(el).backgroundImage);
  await click("#background");
  if (process.env.SCREENSHOT)
    await page.locator("#wallpaper").screenshot({ path: "target/background.png" });
  await page.setInputFiles("#image-file", {
    name: "invalid.png", mimeType: "image/png", buffer: Buffer.from("bad image"),
  });
  await page.waitForSelector("#image-error:not(:empty)");
  assert.match(await wallpaper(), /fern.png/);
  await page.setInputFiles("#image-file", "icons/icon.png");
  await page.waitForSelector('#preview[style*="blob:"]');
  await click("#cancel-wallpaper");
  assert.match(await wallpaper(), /fern.png/);
  await click("#background");
  await page.setInputFiles("#image-file", "icons/icon.png");
  await page.waitForSelector('#preview[style*="blob:"]');
  await page.press("#dim", "ArrowRight");
  await click("#apply-image");
  await page.waitForSelector("#wallpaper", { state: "hidden" });
  assert.match(await wallpaper(), /blob:/);
  await page.reload();
  await page.waitForSelector("#background:enabled");
  assert.match(await wallpaper(), /blob:/);
  await click("#background");
  assert.equal(await page.inputValue("#dim"), "30");
  await click("#restore-image");
  await click("#apply-image");
  await page.waitForSelector("#wallpaper", { state: "hidden" });
  await page.reload();
  await page.waitForSelector("#background:enabled");
  assert.match(await wallpaper(), /fern.png/);
  await click("#duration");
  await page.fill("#custom input", "1");
  await click("#custom button");
  await page.fill("#name", "Read <chapter 1>");
  await page.press("#name", "Enter");
  assert.equal(await read("#pick span"), "Read <chapter 1>");
  await click("#action");
  assert.equal(await page.evaluate(() => window.startAlerts), 1);
  await page.waitForSelector("aside", { state: "hidden" });
  assert.ok(await page.isVisible("#quit"));
  assert.equal(await read(".controls"), "Read <chapter 1>");
  assert.equal(await page.getAttribute("#action", "aria-label"), "End");
  if (process.env.SCREENSHOT)
    await page.screenshot({ path: "target/focusing.png" });
  await page.clock.fastForward(12500);
  const panel = await context.newPage();
  panel.on("pageerror", err => errors.push(err.message));
  await panel.setViewportSize({ width: 240, height: 68 });
  await panel.goto("http://localhost/panel.html");
  const lineWidth = () => panel.locator("#track i").evaluate(el => el.getBoundingClientRect().width);
  assert.ok(Math.abs(await lineWidth() - 50) < 0.1);
  const lights = page.locator("#fireflies i").first();
  assert.equal(await lights.evaluate(el => el.getAnimations()[0].playState), "running");
  assert.equal(await panel.innerText("span"), "Read <chapter 1>");
  const end = panel.getByRole("button", { name: "End" });
  assert.ok(await end.isEnabled());
  if (process.env.SCREENSHOT)
    await panel.screenshot({ path: "target/mini.png" });
  await click("#pause");
  await panel.waitForSelector('[aria-label="Resume"]');
  await page.clock.fastForward(90000);
  assert.equal(await lights.evaluate(el => el.getAnimations()[0].playState), "paused");
  assert.ok(Math.abs(await lineWidth() - 50) < 0.1);
  assert.equal(await panel.locator("#track i").evaluate(el => getComputedStyle(el, "::after").animationPlayState), "paused");
  await page.reload();
  await page.waitForSelector("#pause:not([hidden])");
  assert.equal(await read("time"), "00:48");
  assert.equal(await panel.innerText("b"), "00:48");
  assert.ok(await end.isEnabled());
  await click("#pause");
  await panel.waitForSelector('[aria-label="Pause"]');
  assert.equal(await lights.evaluate(el => el.getAnimations()[0].playState), "running");
  await click("#action");
  assert.equal(await page.locator("dialog.finished").count(), 0);
  assert.equal(await page.evaluate(() => window.completionAlerts), 0);
  assert.equal(await page.evaluate(() => window.startAlerts), 0);
  await page.waitForSelector("#log .row");
  assert.match(await read("#log"), /12 sec/);
  await panel.waitForSelector("#end:disabled");
  await click("#list .label");
  await click("#action");
  await panel.getByText("Next: Read <chapter 1>").waitFor();
  await page.clock.fastForward(40000);
  await panel.setViewportSize({ width: 240, height: 196 });
  await panel.click("#pick");
  if (process.env.SCREENSHOT)
    await panel.screenshot({ path: "target/choices.png", animations: "disabled" });
  await panel.getByRole("menuitemradio", { name: "Read <chapter 1>" }).click();
  await panel.waitForSelector("#task-popup", { state: "hidden" });
  await page.locator("#pick span").getByText("Read <chapter 1>").waitFor();
  await page.clock.fastForward(10000);
  await click("#pick");
  await page.keyboard.press("Escape");
  assert.equal(await page.getAttribute("#pick", "aria-expanded"), "false");
  await click("#pick");
  await page.getByRole("menuitemradio", { name: "Free focus" }).click();
  await panel.getByText("Next: Read <chapter 1>").waitFor();
  await page.clock.fastForward(61000);
  await page.waitForSelector("dialog[open]");
  assert.equal(await page.locator("dialog[open]").evaluate(el => getComputedStyle(el, "::backdrop").animationName), "ripple");
  assert.match(await read("dialog[open]"), /First step/);
  assert.match(await read("dialog[open]"), /Time for a break/);
  await panel.evaluate(() => window.__TAURI__.event.emitTo("main", "deadline", Date.now()));
  await page.clock.fastForward(1000);
  assert.equal(await page.evaluate(() => window.completionAlerts), 1);
  assert.equal(await page.evaluate(() => window.startAlerts), 1);
  if (process.env.SCREENSHOT)
    await page.locator("dialog[open]").screenshot({ path: "target/break.png", animations: "disabled" });
  await click("#content .primary");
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
  for (const [tab, bars] of [["Day", 24], ["Last 7 days", 7], ["Week", 7], ["Month", 30]]) {
    await click("button:text-is('" + tab + "')");
    assert.match(await read("#content .numbers"), /2 sessions/);
    assert.equal(await page.locator(".bucket").count(), bars);
    assert.equal(await page.locator(".rank span").first().innerText(), "Free focus");
    await page.locator(".bucket:has(i)").first().click();
    assert.match(await read(".chart-caption"), /1 min 12 sec/);
    assert.deepEqual(await page.locator(".rank small").allTextContents(), ["50 sec", "22 sec"]);
    assert.equal(await page.locator('.bucket[aria-pressed="true"]').count(), 1);
    await click("#reset-chart");
    assert.equal(await read("#by-task h3"), "Time by task");
    await click('[aria-label="Previous"]');
    assert.equal(await read(".chart-caption"), "No focus time recorded");
    await click('[aria-label="Next"]');
  }
  await click("#close");
  await page.setViewportSize({ width: 420, height: 580 });
  await page.waitForSelector("aside", { state: "hidden" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click("#action");
  assert.equal(await lights.isVisible(), false);
  assert.equal(await page.locator("main").evaluate(el => getComputedStyle(el).transitionDuration), "0s");
  await click("#action");
  assert.equal(await page.isVisible("aside"), false);
  await click("#sidebar");
  await page.waitForSelector("#name");
  const controls = await page.locator(".window-buttons").boundingBox();
  const summary = await page.locator("#summary").boundingBox();
  assert.ok(controls.x > 90 && controls.y + controls.height <= summary.y);
  await click("#report");
  await click("button:text-is('Month')");
  assert.ok(await page.locator("dialog[open]").evaluate(d => d.scrollWidth <= d.clientWidth));
  assert.deepEqual(errors, []);
  console.log("UI checks passed");
} finally {
  await browser.close();
}
