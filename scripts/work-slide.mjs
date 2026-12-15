import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    baseURL: process.env.URL || "http://localhost:3010",
    viewport: { width: 1366, height: 768 },
    hasTouch: true,
  });
  page.setDefaultTimeout(5500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const ready = async () => {
    await page.waitForURL((url) => url.pathname === "/");
    await page.waitForSelector(".home");
    await page.waitForSelector(".launch", { state: "hidden" });
    await page.waitForTimeout(400);
  };
  const transition = async (name) => {
    await page.waitForSelector(".slide-window");
    assert.equal(
      await page.locator(".slide-window").evaluate((el) => el.clientWidth),
      await page.evaluate(() => innerWidth),
    );
    const frames = await page.evaluate(() => {
      const panels = [
        document.querySelector(".departing"),
        document.querySelector(".arriving"),
      ];
      return panels.map((panel) =>
        panel
          .getAnimations()[0]
          .effect.getKeyframes()
          .map((frame) => frame.transform),
      );
    });
    console.log(name, frames);
    assert.match(frames[0][1], /translateY\(-/);
    assert.equal(frames[0][1].replace("-", ""), frames[1][0]);
    await page.waitForTimeout(260);
    await page.screenshot({ path: "/tmp/slide-" + name + ".png" });
    await page.waitForSelector(".slide-window", { state: "detached" });
    await page.waitForURL("**/work");
    await page.waitForTimeout(1000);
    await page.screenshot({ path: "/tmp/work-" + name + ".png" });
    assert.equal(await page.evaluate(() => scrollY), 0);
    assert(
      await page
        .locator(".art-panel")
        .first()
        .evaluate((e) => Number(getComputedStyle(e).opacity) > 0.95),
    );
    await page.goBack();
    await ready();
  };
  await page.goto("/");
  await ready();
  await page.mouse.wheel(0, -120);
  await page.mouse.wheel(0, 5);
  await page.mouse.wheel(180, 10);
  await page.waitForTimeout(240);
  assert.equal(new URL(page.url()).pathname, "/");
  await page.mouse.wheel(0, 110);
  await transition("wheel");
  await page.locator(".intro a").click();
  await transition("click");
  await page.keyboard.press("PageDown");
  await transition("key");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".hamburger").click();
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(200);
  assert.equal(new URL(page.url()).pathname, "/");
  await page.locator(".hamburger").click();
  const cdp = await page.context().newCDPSession(page);
  for (const [type, y] of [
    ["touchStart", 600],
    ["touchMove", 480],
    ["touchEnd", 0],
  ]) {
    await cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y ? [{ x: 200, y }] : [],
    });
  }
  await transition("swipe");
  const advance = async (target, click = false) => {
    await page.evaluate(() =>
      scrollTo(0, document.documentElement.scrollHeight),
    );
    await page.waitForTimeout(350);
    if (click) await page.locator(".trail a[data-next-page]").click();
    else await page.mouse.wheel(0, 150);
    await page.waitForURL((url) => url.pathname === target);
    await page.waitForSelector(".slide-window");
    await page.waitForSelector(".slide-window", { state: "detached" });
    assert.equal(await page.evaluate(() => scrollY), 0);
    console.log("Advanced to", target);
  };
  await advance("/work");
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(250);
  assert.equal(new URL(page.url()).pathname, "/work");
  assert(await page.evaluate(() => scrollY > 0));
  await advance("/about");
  await advance("/experience", true);
  await advance("/resume");
  await advance("/contact");
  await advance("/");
  await page.setViewportSize({ width: 1366, height: 768 });
  for (const [from, to] of [
    ["/skills", "/resume"],
    ["/work/oikko", "/work"],
    ["/work/pacific-academy", "/work"],
    ["/work/pixel-toshin", "/work"],
  ]) {
    await page.goto(from);
    await page.mouse.move(50, 300);
    await page.waitForSelector(".launch", { state: "hidden" });
    await page.waitForFunction(
      () =>
        document.querySelector(".brand img")?.complete &&
        document.fonts.status === "loaded",
    );
    await page.waitForFunction(() => !document.documentElement.dataset.launch);
    console.log("Starting from", from);
    await advance(to);
  }
  await page.goto("/");
  await ready();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".intro a").click();
  await page.waitForURL("**/work");
  assert.equal(await page.locator(".slide-window").count(), 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
