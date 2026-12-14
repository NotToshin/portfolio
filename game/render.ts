import { Catalog, Outfit, State, path, states } from "./catalog";
const cache = new Map<string, Promise<HTMLImageElement>>();
function load(url: string) {
  if (!cache.has(url)) {
    const image = new Image();
    image.src = url;
    cache.set(
      url,
      image
        .decode()
        .then(() => image)
        .catch((error) => {
          cache.delete(url);
          throw error;
        }),
    );
    if (cache.size > 24) cache.delete(cache.keys().next().value!);
  }
  return cache.get(url)!;
}
// Composite once per outfit, direction and animation. Phaser samples the six frames.
export async function strip(c: Catalog, o: Outfit, state: State, left = false) {
  const layers = c.resolve(o, state);
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const temp = document.createElement("canvas");
  temp.width = 768;
  temp.height = 128;
  const t = temp.getContext("2d")!;
  const images = await Promise.all(
    layers.map(async ({ item, v }) => {
      try {
        return await load(path(item, (left && v.left) || v.right));
      } catch {
        const fallback = c.get(item.fallback ?? c.defaults[item.category]);
        if (fallback)
          return load(path(fallback.item, fallback.v.right)).catch(() => null);
      }
    }),
  );
  layers.forEach(({ item, v }, i) => {
    const image = images[i];
    if (!image) return;
    t.clearRect(0, 0, 768, 128);
    t.drawImage(
      image,
      0,
      128 * states.indexOf(state),
      768,
      128,
      0,
      0,
      768,
      128,
    );
    for (const layer of layers) {
      const mask = layer.item.masks?.[item.category];
      if (mask)
        for (let f = 0; f < 6; f++)
          t.clearRect(f * 128 + mask[0], mask[1], mask[2], mask[3]);
    }
    ctx.save();
    if (left && !v.left) {
      ctx.scale(-1, 1);
      for (let f = 0; f < 6; f++)
        ctx.drawImage(temp, f * 128, 0, 128, 128, -128 * (f + 1), 0, 128, 128);
    } else ctx.drawImage(temp, 0, 0);
    ctx.restore();
  });
  return canvas;
}
