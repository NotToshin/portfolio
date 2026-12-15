import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    baseURL: process.env.URL || "http://localhost:3010",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.setDefaultTimeout(5500);
  const shot = async (name) => {
    await p.waitForTimeout(800);
    await p.screenshot({ path: "/tmp/" + name + ".png" });
  };
  await p.goto("/");
  await p.waitForSelector(".launch", { state: "hidden" });
  await p.waitForFunction(
    () => document.querySelector(".clock span").innerText !== "--:--",
  );
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [320, 640],
    [820, 1024],
    [1440, 960],
  ]) {
    await p.setViewportSize({ width, height });
    await shot("home" + width);
    const canvas = () =>
      p.locator(".city canvas").evaluate((c) => c.toDataURL());
    const before = await canvas();
    await p.waitForTimeout(300);
    assert.notEqual(before, await canvas(), "sky should animate");
    await p.locator(".sky-controls button").click();
    await shot("theme" + width);
  }
  await p.locator(".intro a").click();
  await shot("work");
  await p.locator('a[href="/work/oikko"]').first().click();
  await shot("oikko");
  for (let i = 1; i < 6; i++) {
    await p.locator(".track button").nth(i).click();
    assert.equal(
      await p.locator(".track button").nth(i).getAttribute("aria-current"),
      "step",
    );
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("tour");
  await p.locator(".hamburger").click();
  await p.locator('#navigation a[href="/experience"]').click();
  await p.getByRole("heading", { name: "Software Team Lead" }).waitFor();
  await p.locator(".contact-pill").click();
  await p.locator("main [data-contact]").waitFor();
  await p.locator("main [data-contact]").hover();
  await shot("contact");
  await p.goto("/resume");
  const download = p.waitForEvent("download");
  await p.locator("[download]").click();
  assert.deepEqual(
    fs.readFileSync(await (await download).path()),
    fs.readFileSync("public/Toshin-Bin-Azad-CV.pdf"),
  );
  for (const route of [
    "/",
    "/work",
    "/work/oikko",
    "/work/pacific-academy",
    "/work/pacific-constech",
    "/work/mars-constech",
    "/about",
    "/contact",
    "/experience",
    "/resume",
    "/skills",
    "/work/pixel-toshin",
  ]) {
    await p.goto(route);
    await p.locator("main h1").first().waitFor();
    if (route.endsWith("toshin")) {
      await p.waitForSelector("[data-loaded] canvas");
      await shot("game");
    }
    assert.doesNotMatch(await p.locator("body").innerText(), /@|\+880/);
    for (const width of [320, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 844 });
      await p.waitForTimeout(90);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route + " overflow " + width,
      );
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "Navigation, responsive layouts, themed sky, contact labels, tour, CV bytes and pages passed.",
  );
} finally {
  await browser.close();
}
await import("./launch.mjs");
await import("./flight.mjs");
await import("./work-slide.mjs");
await import("./reveal.mjs");
await import("./pages.mjs");
await import("./game.mjs");
