import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({
    baseURL: process.env.URL || "http://localhost:3010",
    viewport: { width: 1366, height: 768 },
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(6000);
  const shot = async (name) =>
    p.screenshot({ path: "/tmp/flight-" + name + ".png" });
  await p.goto("/");
  await p.waitForSelector("[data-launch=dock]");
  await shot("attach");
  await p.waitForFunction(() => !document.documentElement.dataset.launch);
  await p.waitForTimeout(1250);
  await shot("roof");
  const name = p.locator("h1 .glyph");
  const work = p.locator(".topbar nav a").first();
  const flight = p.locator(".web-flight");
  const landing = async (target, label) => {
    await target.hover();
    await p.waitForSelector(".web-flight[data-pose=sit]");
    const dest = await target.boundingBox();
    const pos = await flight.locator(".sprite").boundingBox();
    console.log(label, pos.x, pos.y, pos.width);
    assert(Math.abs(dest.x + dest.width / 2 - pos.x - pos.width / 2) < 2);
    assert(pos.y + pos.height * 0.14 >= -1);
    assert(
      await target.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2),
        );
      }),
    );
    await shot(label);
  };
  await name.first().hover();
  await p.waitForSelector(".web-flight[data-pose=jump]");
  await p.waitForTimeout(125);
  assert(await flight.locator("path").getAttribute("d"));
  await shot("jump");
  await landing(name.first(), "T");
  await landing(name.nth(6), "B");
  await landing(name.nth(8), "A");
  await landing(work, "work");
  await landing(p.locator(".intro .pill"), "view");
  await p.mouse.move(22, 320);
  await flight.waitFor({ state: "hidden" });
  assert(await p.locator(".rooftop .sprite").isVisible());
  for (const [width, height] of [
    [390, 844],
    [320, 640],
    [1024, 768],
    [1440, 900],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(150);
    const roof = await p.locator(".rooftop").boundingBox();
    const pill = await p.locator(".intro .pill").boundingBox();
    assert(
      roof.y >= pill.y + pill.height,
      "Rooftop overlaps button at " + width,
    );
    await shot("width" + width);
  }
  await name.first().hover();
  await name.nth(8).hover();
  await landing(work, "retarget");
  await work.click();
  await p.waitForURL("**/work");
  assert.equal(await flight.count(), 0);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/");
  await name.first().hover();
  assert(!(await flight.isVisible()));
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
