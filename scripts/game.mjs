import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 970 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const click = (name) =>
    page
      .getByRole("button", { name, exact: true })
      .first()
      .click({ timeout: 4000 });
  const state = (s) =>
    page.locator('[data-state="' + s + '"]').waitFor({ timeout: 4000 });
  await page.goto(
    (process.env.URL ?? "http://localhost:3010") + "/work/pixel-toshin",
    {
      timeout: 90000,
    },
  );
  await page.waitForSelector("[data-loaded] canvas", { timeout: 60000 });
  assert.deepEqual(
    await page
      .locator("[data-loaded] canvas")
      .evaluate((c) => [c.width, c.height]),
    [128, 128],
  );
  await click("Toshin");
  await state("talking");
  for (const [label, s] of [
    ["Wave", "waving"],
    ["Dance", "dancing"],
    ["Sit", "sitting"],
    ["Sleep", "sleeping"],
    ["Toshin", "waving"],
    ["Jump", "jumping"],
  ]) {
    await click(label);
    await state(s);
  }
  await state("idle");
  const actor = page.locator(".actor");
  const box = await actor.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 240, box.y, { steps: 6 });
  await page.getByText("Picked up").waitFor({ timeout: 3000 });
  await page.mouse.up();
  await state("getting-up");
  await state("idle");
  await page.locator(".stage").click({ position: { x: 120, y: 220 } });
  await state("running");
  await click("Follow mouse");
  await page.mouse.move(1100, 330);
  await page.waitForTimeout(700);
  await click("Follow mouse");
  await click("Tops");
  await click("Hoodie");
  await click("red");
  await click("Save outfit");
  await click("Save");
  await page.reload();
  await page.waitForSelector("[data-loaded]");
  await click("Saved");
  await click("Outfit 1");
  assert.equal(
    await page
      .getByRole("button", { name: "Outfit 1", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  await click("Randomize");
  await click("Settings");
  await click("Show character");
  await click("Close");
  assert.equal(await actor.count(), 0);
  await click("Show Toshin");
  await click("Settings");
  await click("Float over page");
  await click("Close");
  await page.waitForSelector(".float-layer [data-loaded]");
  assert((await actor.boundingBox()).y > 680);
  await click("Settings");
  await click("Animation preview");
  for (const s of await page
    .locator("select")
    .first()
    .locator("option")
    .evaluateAll((os) => os.map((o) => o.value).filter(Boolean))) {
    await page.locator("select").first().selectOption(s);
    await state(s);
    await page.waitForTimeout(120);
    assert(
      await page.locator("[data-loaded] canvas").evaluate((c) =>
        c
          .getContext("2d")
          .getImageData(0, 0, 128, 128)
          .data.some((v) => v > 0),
      ),
    );
  }
  await click("Exit preview");
  await click("Outfits");
  await click("Classic");
  for (const width of [820, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForTimeout(300);
    assert(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      "overflow at " + width,
    );
  }
  const frames = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let start = performance.now(),
          count = 0;
        function frame() {
          count++;
          if (performance.now() - start < 1000) requestAnimationFrame(frame);
          else resolve(count);
        }
        requestAnimationFrame(frame);
      }),
  );
  console.log(
    "Browser walkthrough passed. Browser frames in a 1 second sample:",
    frames,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
