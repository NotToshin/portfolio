"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  registry,
  pick,
  states,
  type Outfit,
  type Item,
  type Preset,
  type Catalog,
} from "../game/catalog";
import { strip } from "../game/render";

type Gear = { items: Item[]; defaults: Outfit; presets: Preset[] };
const Wardrobe = createContext<
  (Gear & { catalog: Catalog; outfit: Outfit; set: (o: Outfit) => void }) | null
>(null);
export const useWardrobe = () => useContext(Wardrobe)!;

export function WardrobeProvider({
  gear,
  children,
}: {
  gear: Gear;
  children: ReactNode;
}) {
  const { items, defaults, presets } = gear;
  const catalog = useMemo(() => registry(items, defaults), [items, defaults]);
  const [selection, set] = useState<Outfit | null>(null);
  const outfit = selection ?? presets[0].items;
  useEffect(() => {
    let last = "";
    try {
      last = sessionStorage.getItem("last-look") ?? "";
    } catch {}
    const choices = presets.filter((p) => JSON.stringify(p.items) !== last);
    set(pick(choices.length ? choices : presets).items);
  }, [presets]);
  useEffect(() => {
    if (!selection) return;
    try {
      sessionStorage.setItem("last-look", JSON.stringify(selection));
    } catch {}
    let stale = false;
    let url = "";
    // The site uses the same rows and masks as the Phaser wardrobe.
    const sheet = document.createElement("canvas");
    sheet.width = 768;
    sheet.height = 128 * states.length;
    const ctx = sheet.getContext("2d")!;
    Promise.all(
      states.map(async (state, i) => {
        const row = await strip(catalog, selection, state);
        if (!stale) ctx.drawImage(row, 0, i * 128);
      }),
    ).then(() => {
      if (!stale)
        sheet.toBlob((blob) => {
          if (!blob || stale) return;
          url = URL.createObjectURL(blob);
          document.documentElement.style.setProperty(
            "--toshin-sheet",
            'url("' + url + '")',
          );
        });
    });
    return () => {
      stale = true;
      if (url) {
        URL.revokeObjectURL(url);
        document.documentElement.style.removeProperty("--toshin-sheet");
      }
    };
  }, [selection, catalog]);
  return (
    <Wardrobe.Provider value={{ ...gear, catalog, outfit, set }}>
      {children}
    </Wardrobe.Provider>
  );
}
