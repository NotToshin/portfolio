export const states = [
  "idle",
  "walking",
  "running",
  "jumping",
  "waving",
  "blinking",
  "sitting",
  "sleeping",
  "talking",
  "falling",
  "getting-up",
  "dancing",
] as const;
export type State = (typeof states)[number];
export const categories = [
  "body",
  "face",
  "hair",
  "tops",
  "bottoms",
  "outerwear",
  "footwear",
  "headwear",
  "accessories",
  "held",
  "effects",
] as const;
export type Category = (typeof categories)[number];
export type Outfit = Partial<Record<Category, string>>;
export type Variant = {
  name: string;
  hex: string;
  right: string;
  left?: string;
  thumbnail: string;
};
export type Item = {
  id: string;
  name: string;
  category: Category;
  order: number;
  anchor: number[];
  animations: State[];
  variants: Variant[];
  masks?: Partial<Record<Category, number[]>>;
  excludes?: string[];
  fallback?: string;
};
export type Preset = { name: string; items: Outfit };
export const pick = <T>(list: T[]) =>
  list[Math.floor(Math.random() * list.length)];
export const path = (item: Item, file: string) =>
  "/gear/" + item.id + "/" + file;
export function registry(items: Item[], defaults: Outfit) {
  const byId = new Map(items.map((i) => [i.id, i]));
  function get(key = "") {
    const [id, color] = key.split(":");
    const item = byId.get(id);
    if (item)
      return {
        item,
        v: item.variants.find((v) => v.name === color) ?? item.variants[0],
      };
  }
  function equip(o: Outfit, key: string) {
    const next = { ...o },
      i = get(key)?.item;
    if (!i) return next;
    for (const c of categories) {
      const j = get(next[c])?.item;
      if (j && (i.excludes?.includes(j.id) || j.excludes?.includes(i.id)))
        delete next[c];
    }
    next[i.category] = key;
    return next;
  }
  function resolve(o: Outfit, state: State) {
    return categories
      .flatMap((c) => {
        let layer = get(o[c]);
        if (!layer && defaults[c]) layer = get(defaults[c]);
        if (layer && !layer.item.animations.includes(state))
          layer = get(layer.item.fallback ?? defaults[c]);
        return layer?.item.animations.includes(state) ? [layer] : [];
      })
      .sort((a, b) => a.item.order - b.item.order);
  }
  return { get, equip, resolve, items, defaults };
}
export type Catalog = ReturnType<typeof registry>;
