import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    baseURL: process.env.URL || "http://localhost:3040",
  });
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  let live = JSON.parse(
      fs.readFileSync("public/projects/catalog.json", "utf8"),
    ),
    next;
  const initial = live.length;
  let conflict = true,
    requests = 0,
    cover;
  await p.route("**/projects/test-project-abcdefabcdef.webp", (route) =>
    route.fulfill({ body: cover, contentType: "image/webp" }),
  );
  await p.route("https://api.github.com/**", async (route) => {
    const r = route.request();
    const path = new URL(r.url()).pathname.split("/portfolio/")[1];
    const body = r.postDataJSON();
    let out = {};
    if (path === "commits/main")
      out = { sha: "stub", commit: { tree: { sha: "old" } } };
    else if (path.startsWith("contents/"))
      out = {
        content: Buffer.from(JSON.stringify(conflict ? [] : live)).toString(
          "base64",
        ),
      };
    else if (path === "git/blobs") {
      assert(body.content.length > 100);
      cover = Buffer.from(body.content, "base64");
      out = { sha: "abcdefabcdefabcd" };
    } else if (path === "git/trees") {
      assert.equal(body.base_tree, "old");
      next = JSON.parse(body.tree.at(-1).content);
      out = { sha: "tree" };
    } else if (path === "git/commits") out = { sha: "new" };
    else if (path === "git/refs/heads/main") {
      assert.equal(r.method(), "PATCH");
      assert.equal(body.force, false);
      live = next;
      requests++;
    } else throw Error(path);
    await route.fulfill({ json: out });
  });
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const fill = (key, text) => p.getByLabel(key).fill(text);
  const [email, pass] = fs.readFileSync(0, "utf8").split(/\r?\n/);
  await p.goto("/studio");
  assert.equal((await p.request.get("/studio?asset=client")).status(), 401);
  await fill("Email", email);
  await fill("Password", pass);
  await click("Sign in");
  await p.getByText("Pacific Academy", { exact: true }).first().waitFor();
  await p.screenshot({ path: "/tmp/studio.png", fullPage: true });
  await click("New project");
  await fill("Project title", "Test project");
  await fill("Category", "Development");
  await fill("Description", "This is a private test");
  await fill("Live website", "javascript:bad");
  await click("Publish");
  await p.getByRole("alert").waitFor();
  await fill("Live website", "https://example.com");
  await p
    .locator("input[type=file]:not([multiple])")
    .setInputFiles("public/people/head.png");
  await p.getByLabel("Image description").waitFor();
  await fill("Image description", "Pixel portrait");
  await p
    .locator("input[multiple]")
    .setInputFiles(["public/people/wink.png", "public/people/happy.png"]);
  await fill("Photo 1 description", "First image");
  await fill("Photo 2 description", "Second image");
  await p.getByRole("button", { name: "Earlier" }).last().click();
  await p.reload();
  await p.getByText("Test project", { exact: true }).first().click();
  assert.equal(
    await p.getByLabel("Project address").inputValue(),
    "test-project",
  );
  for (const width of [320, 390, 768, 1400]) {
    await p.setViewportSize({ width, height: 900 });
    assert(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      "editor overflow " + width,
    );
  }
  await p.screenshot({ path: "/tmp/editor.png" });
  await click("Publish");
  const confirm = async (label = "Confirm publish") => {
    await fill("GitHub fine-grained token", "test-credential");
    await click(label);
  };
  await confirm();
  await p.getByText(/newer version/).waitFor();
  assert.equal(requests, 0);
  conflict = false;
  await confirm();
  await p.getByText(/Saved to GitHub/).waitFor();
  assert.equal(live[0].image, "test-project-abcdefabcdef.webp");
  assert.equal(live[0].slug, "test-project");
  assert.deepEqual(
    live[0].photos.map((f) => f.label),
    ["happy", "wink"],
  );
  assert(live[0].photos.every((f) => f.image.endsWith(".webp")));
  if (process.env.FIXTURE_DIR) {
    fs.writeFileSync(
      process.env.FIXTURE_DIR + "/catalog.json",
      JSON.stringify(live),
    );
    fs.writeFileSync(process.env.FIXTURE_DIR + "/" + live[0].image, cover);
  }
  assert(
    !JSON.stringify(await p.context().storageState()).includes(
      "test-credential",
    ),
  );
  await p.getByText("Test project", { exact: true }).first().click();
  await click("Unpublish");
  await confirm("Confirm unpublish");
  await p.locator("dialog").waitFor({ state: "hidden" });
  assert.equal(live.length, initial);
  assert.equal(requests, 2);
  for (const width of [320, 390, 768, 1400]) {
    await p.setViewportSize({ width, height: 900 });
    assert(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      "dashboard overflow " + width,
    );
  }
  await click("Sign out");
  await p.getByRole("button", { name: "Sign in" }).waitFor();
  assert.equal((await p.request.get("/studio?asset=client")).status(), 401);
  assert.deepEqual(errors, []);
  console.log(
    "Draft persistence, image upload, validation, conflict detection, mocked publishing, unpublish, and responsive layouts passed.",
  );
} finally {
  await browser.close();
}
