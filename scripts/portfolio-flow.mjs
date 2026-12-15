import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    baseURL: process.env.URL || "http://localhost:3010",
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  p.setDefaultTimeout(9000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const ready = async () => {
    await p.waitForSelector(".launch", { state: "hidden" });
    await p.waitForFunction(() =>
      document.documentElement.style.getPropertyValue("--toshin-sheet"),
    );
  };
  const look = () => p.evaluate(() => sessionStorage.getItem("last-look"));
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await p.goto("/work/pixel-toshin");
  await ready();
  await click("Midnight suit");
  await click("Hair");
  assert.equal(await p.locator(".wardrobe .card").count(), 15);
  await click("Waves");
  await click("ocean");
  assert.equal(await p.locator(".colors button").count(), 10);
  await p.waitForTimeout(500);
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  const mine = await look();
  assert.equal(JSON.parse(mine).hair, "waves:ocean");
  await p.locator(".topbar .brand").click();
  await p.waitForURL((u) => u.pathname === "/");
  await p.waitForTimeout(1000);
  assert.equal(await look(), mine);
  assert.match(
    await p
      .locator(".rooftop .sprite")
      .evaluate((e) => getComputedStyle(e).backgroundImage),
    /blob:/,
  );
  await p.reload();
  await ready();
  const next = await look();
  assert.notEqual(next, mine);
  await p.reload();
  await ready();
  assert.notEqual(await look(), next);
  console.log("Wardrobe, navigation and fresh looks passed");
  const reverse = async (dest) => {
    await p.waitForURL((u) => u.pathname === dest);
    await p.waitForSelector(".slide-window");
    const start = await p
      .locator(".arriving")
      .evaluate((e) => e.getAnimations()[0].effect.getKeyframes()[0].transform);
    assert.match(start, /translateY\(-/);
    await p.waitForSelector(".slide-window", { state: "hidden" });
  };
  await p.mouse.move(50, 300);
  await p.mouse.wheel(0, -150);
  await reverse("/contact");
  const contact = p.locator("main [data-contact]");
  await contact.hover();
  await p.waitForTimeout(240);
  assert.equal(
    await p
      .locator(".contact-avatar .smile")
      .evaluate((e) => getComputedStyle(e).opacity),
    "1",
  );
  await contact.click({ noWaitAfter: true });
  await p.waitForSelector(".contact-avatar.excited svg");
  await p.waitForTimeout(320);
  const avatar = await p.locator(".contact-avatar").boundingBox();
  for (const [i, x] of [26, 48].entries()) {
    const star = await p.locator(".contact-avatar use").nth(i).boundingBox();
    assert(
      Math.abs(star.x + star.width / 2 - avatar.x - (avatar.width * x) / 74) <
        3,
    );
    assert(
      Math.abs(
        star.y + star.height / 2 - avatar.y - (avatar.height * 41) / 74,
      ) < 3,
    );
  }
  await p.screenshot({ path: "/tmp/contact-shine.png" });
  const cdp = await p.context().newCDPSession(p);
  for (const [type, y] of [
    ["touchStart", 250],
    ["touchMove", 370],
    ["touchEnd", 0],
  ]) {
    await cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y ? [{ x: 160, y }] : [],
    });
  }
  await reverse("/resume");
  await p.keyboard.press("PageUp");
  await reverse("/experience");
  console.log("Reverse wheel, touch, keyboard and contact reactions passed");
  await p.bringToFront();
  await p.goto("/work/pacific-academy");
  await ready();
  await p.waitForTimeout(1200);
  await click("Redesign");
  await p.waitForSelector('.photo-tour img[src$="academy-after.png"]');
  assert.equal(
    await p.locator(".track [aria-current]").getAttribute("aria-label"),
    "Redesign",
  );
  await p.waitForTimeout(900);
  await p.waitForFunction(() => {
    const walker = document.querySelector(".walker").getBoundingClientRect(),
      dot = document
        .querySelector(".track [aria-current]")
        .getBoundingClientRect();
    return (
      Math.abs(walker.x + walker.width / 2 - dot.x - dot.width / 2) < 2 &&
      Number(
        getComputedStyle(document.querySelector(".photo-tour .art-panel"))
          .opacity,
      ) > 0.97
    );
  });
  await p.screenshot({ path: "/tmp/phototour.png" });
  assert.deepEqual(errors, []);
  console.log("Photo tour passed");
} finally {
  await browser.close();
}
