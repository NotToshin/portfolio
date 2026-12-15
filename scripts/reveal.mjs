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
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.starts = [];
    document.addEventListener("animationstart", ({ target }) => {
      if (!target.matches("p.bodycopy > span > span")) return;
      const style = getComputedStyle(target);
      const anim = target.getAnimations()[0];
      window.starts.push({
        group: target.closest("p").textContent.slice(0, 6),
        clip: getComputedStyle(target.parentElement).overflow,
        duration: style.animationDuration,
        delay: parseFloat(style.animationDelay),
        curve: style.animationTimingFunction,
        will: style.willChange,
        frames: anim?.effect
          .getKeyframes()
          .map(({ opacity, filter, transform }) => ({
            opacity,
            filter,
            transform,
          })),
      });
    });
  });
  for (const [width, height] of [
    [1366, 768],
    [320, 480],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/about");
    await page.waitForSelector(".launch", { state: "hidden" });
    if (width === 320) {
      assert.equal(await page.evaluate(() => window.starts.length), 0);
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    }
    await page.waitForFunction(() => window.starts.length >= 2);
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll("p.bodycopy")).every(
        (p) => !p.style.opacity && !p.children.length,
      ),
    );
    const starts = await page.evaluate(() => window.starts);
    console.log(width, starts.length, starts[0]);
    assert(starts.length >= 4);
    for (const group of new Set(starts.map((a) => a.group))) {
      const lines = starts.filter((a) => a.group === group);
      lines.forEach((a, i) =>
        assert(
          Math.abs(a.delay - (group === "I buil" ? 0.26 : 0) - i * 0.12) <
            0.001,
        ),
      );
    }
    for (const anim of starts) {
      assert.equal(anim.clip, "hidden");
      assert.equal(anim.duration, "0.8s");
      assert.equal(anim.curve, "cubic-bezier(0.16, 1, 0.3, 1)");
      assert.equal(anim.will, "transform, filter, opacity");
      assert.equal(anim.frames[0].filter, "blur(8px)");
      assert.equal(anim.frames[0].opacity, "0");
      assert.equal(anim.frames[1].opacity, "1");
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    assert.equal(
      await page.evaluate(() => window.starts.length),
      starts.length,
    );
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  assert(
    await page
      .locator("p.bodycopy")
      .evaluateAll(
        (list) =>
          list.length === 2 &&
          list.every(
            (p) => !p.children.length && getComputedStyle(p).opacity === "1",
          ),
      ),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
