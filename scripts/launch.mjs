import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({
    baseURL: process.env.URL || "http://localhost:3010",
    viewport: { width: 390, height: 844 },
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(8000);
  const shot = (name) => p.screenshot({ path: "/tmp/rocket-" + name + ".png" });
  await p.goto("/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("[data-launch=hover] .helmet");
  await shot("wait");
  await p.waitForSelector("[data-launch=fly] .capsule");
  await p.waitForTimeout(260);
  const stats = await p.evaluate(() => {
    const rect = (s) => document.querySelector(s).getBoundingClientRect();
    return [
      rect(".capsule").y,
      rect(".shell-piece").y,
      getComputedStyle(document.querySelector(".exhaust")).opacity,
    ];
  });
  console.log(stats);
  assert(stats[0] < stats[1] && Number(stats[2]) > 0);
  await shot("fly");
  await p.waitForSelector('[data-launch="dock"] .capsule');
  const dock = await p.evaluate(() => {
    const body = document.querySelector(".rooftop").getBoundingClientRect();
    const pilot = document.querySelector(".pilot").getBoundingClientRect();
    return Math.max(
      Math.abs(body.top - pilot.top),
      Math.abs(body.left - pilot.left),
      Math.abs(body.width - pilot.width),
    );
  });
  assert(dock < 1, "rocket capsule must align with the rooftop sprite");
  await p.waitForSelector(".launch", { state: "hidden" });
  await p.waitForTimeout(210);
  await shot("letters");
  await p.waitForTimeout(1000);
  await shot("final");
  assert(
    await p
      .locator("h1 .glyph")
      .evaluateAll(
        (chars) =>
          chars.length === 12 &&
          chars.every((ch) => getComputedStyle(ch).opacity === "1"),
      ),
  );
  await p.locator(".intro a").click();
  await p.getByRole("heading", { name: "Selected work" }).waitFor();
  assert(!(await p.locator(".launch").isVisible()));
  await p.reload();
  await p.locator(".launch-skip").click();
  assert(!(await p.locator(".launch").isVisible()));
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/experience");
  assert(!(await p.locator(".launch").isVisible()));
  assert.equal(
    await p
      .locator("h2 .glyph")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Launch, separation, heading, navigation, skip and reduced motion passed.",
  );
} finally {
  await b.close();
}
