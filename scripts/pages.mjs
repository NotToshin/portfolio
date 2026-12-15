import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    baseURL: process.env.URL || "http://localhost:3010",
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text().slice(0, 160));
  });
  page.setDefaultTimeout(7500);
  await page.addInitScript(() => {
    window.played = new Set();
    document.addEventListener("animationstart", ({ target }) => {
      if (target.matches("p > span > span"))
        window.played.add(target.closest("p"));
    });
  });
  const shot = (name) =>
    page.screenshot({ path: "/tmp/motion-" + name + ".png" });
  const settled = async () => {
    await page.waitForFunction(() =>
      [...document.querySelectorAll("main p")].every(
        (p) =>
          window.played.has(p) &&
          !p.children.length &&
          getComputedStyle(p).opacity === "1",
      ),
    );
  };
  await page.goto("/resume");
  await page.waitForSelector(".launch", { state: "hidden" });
  await page.waitForTimeout(240);
  await shot("enter");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await settled();
  assert.equal(await page.locator(".entries p").count(), 6);
  await page.locator(".entries p").nth(1).hover();
  await page.waitForTimeout(520);
  await shot("resume");
  for (const url of [
    "/skills",
    "/experience",
    "/about",
    "/work",
    "/work/oikko",
    "/work/pacific-academy",
    "/work/mars-constech",
    "/work/pacific-constech",
    "/contact",
    "/",
  ]) {
    const nav = page.locator('a[href="' + url + '"]').first();
    if (await nav.count()) await nav.click();
    else await page.goto(url);
    await page.waitForURL("**" + url);
    await page.waitForSelector(".launch", { state: "hidden" });
    await page.waitForTimeout(400);
    for (let i = 0; url !== "/" && i < 4; i++) {
      await page.evaluate(() => scrollBy(0, 560));
      await page.waitForTimeout(200);
    }
    await settled();
    if (url === "/work/oikko") {
      await page.locator(".track button").nth(3).click();
      await settled();
    }
    assert(
      await page
        .locator("main .art-panel,.inner .pill,.hello .pill,.intro .pill")
        .evaluateAll((els) =>
          els.every((el) => Number(getComputedStyle(el).opacity) > 0.95),
        ),
      url,
    );
    console.log("Reveals passed", url);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/resume");
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => window.played.size), 0);
  assert(
    await page
      .locator(".entries p")
      .evaluateAll((ps) =>
        ps.every(
          (p) => getComputedStyle(p).opacity === "1" && !p.children.length,
        ),
      ),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
