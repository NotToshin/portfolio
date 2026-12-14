import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    baseURL: process.env.URL || "http://localhost:3010",
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/about");
  await page.waitForSelector(".launch", { state: "hidden" });
  const read = () =>
    page.locator("p.bodycopy").evaluateAll((ps) =>
      ps.map((p) => {
        const style = getComputedStyle(p);
        return {
          read: Number(style.getPropertyValue("--read")),
          count: style.maskImage.split("linear-gradient").length - 1,
          mask: style.maskImage.includes("0.15"),
          top: p.getBoundingClientRect().top,
        };
      }),
    );
  const scroll = async (y) => {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(120);
    return read();
  };
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [320, 640],
    [820, 1180],
    [1920, 1200],
  ]) {
    await page.setViewportSize({ width, height });
    const start = await scroll(0);
    assert(start.every((p) => p.count > 0 && p.read <= 0 && p.mask));
    const end = await scroll(10000);
    console.log("Verified scroll reveal at", width);
    assert(end.every((p) => p.read >= p.count));
    const mid = await scroll(
      (await page.evaluate(() => window.scrollY)) * 0.33,
    );
    assert(mid[0].read > 0 && mid[0].read < mid[0].count);
    if (width === 1366 || width === 390)
      await page.screenshot({ path: "/tmp/reveal-" + width + ".png" });
    assert.deepEqual(
      (await scroll(0)).map((p) => p.read),
      start.map((p) => p.read),
    );
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(150);
  assert((await read()).every((p) => !p.mask));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
