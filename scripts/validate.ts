import fs from "node:fs";
import assert from "node:assert/strict";
import { PNG } from "pngjs";
import {
  states,
  categories,
  registry,
  Item,
  Preset,
  Outfit,
} from "../game/catalog";
const root = "public/gear/";
const items: Item[] = [];
for (const dir of fs
  .readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory())) {
  const base = root + dir.name + "/";
  const item: Item = JSON.parse(fs.readFileSync(base + "item.json", "utf8"));
  const check = (ok: unknown, s: string) => assert(ok, dir.name + " " + s);
  check(
    item.id === dir.name &&
      /^[\w-]+$/.test(item.id) &&
      item.name &&
      categories.includes(item.category) &&
      Number.isFinite(item.order),
    "invalid manifest",
  );
  assert.deepEqual(item.anchor, [64, 124]);
  check(
    item.animations.length > 0 &&
      item.animations.every((a) => states.includes(a)) &&
      new Set(item.animations).size === item.animations.length,
    "animations",
  );
  check(
    item.variants.length &&
      new Set(item.variants.map((v) => v.name)).size === item.variants.length,
    "variants",
  );
  for (const [c, m] of Object.entries(item.masks ?? {}))
    check(
      categories.includes(c as any) &&
        m.length === 4 &&
        m.every((n) => Number.isInteger(n) && n >= 0) &&
        m[0] + m[2] <= 128 &&
        m[1] + m[3] <= 128,
      "mask",
    );
  for (const v of item.variants) {
    check(/^[\w-]+$/.test(v.name) && /^#[0-9a-f]{6}$/i.test(v.hex), "color");
    for (const file of [v.thumbnail, v.right, ...(v.left ? [v.left] : [])]) {
      check(
        /^[\w.-]+\.png$/.test(file) && fs.existsSync(base + file),
        "missing " + file,
      );
      const { width, height, data } = PNG.sync.read(
        fs.readFileSync(base + file),
      );
      if (file === v.thumbnail) {
        check(width <= 128 && height <= 128, "thumbnail");
        continue;
      }
      check(
        width === 768 && height === 1536,
        "expected 6 x 12 frames of 128px",
      );
      for (const a of item.animations)
        for (let f = 0; f < 6; f++) {
          let count = 0,
            edge = 0;
          for (let y = 0; y < 128; y++)
            for (let x = 0; x < 128; x++) {
              if (
                data[
                  ((states.indexOf(a) * 128 + y) * width + f * 128 + x) * 4 + 3
                ]
              ) {
                count++;
                if (!x || !y || x === 127 || y === 127) edge++;
              }
            }
          check(
            count > 0 && count < 128 * 128 && !edge,
            file + " " + a + " frame " + f + " empty, opaque or clipped",
          );
        }
    }
  }
  items.push(item);
}
const { defaults, presets }: { defaults: Outfit; presets: Preset[] } =
  JSON.parse(fs.readFileSync(root + "outfits.json", "utf8"));
const catalog = registry(items, defaults);
for (const i of items) {
  for (const id of i.excludes ?? []) assert(catalog.get(id));
  if (i.fallback)
    assert.equal(catalog.get(i.fallback)?.item.category, i.category);
}
for (const o of [defaults, ...presets.map((p) => p.items)])
  for (const [category, key] of Object.entries(o)) {
    const entry = catalog.get(key);
    assert(
      entry &&
        entry.item.category === category &&
        (!key.includes(":") || key.split(":")[1] === entry.v.name),
      key,
    );
  }
console.log(items.length, "items validated");
