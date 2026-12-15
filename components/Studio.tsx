"use client";
import { useWardrobe } from "./Wardrobe";

import { useState, useEffect, useRef } from "react";
import {
  Volume2,
  VolumeX,
  Settings as Cog,
  Maximize,
  Minimize,
  Shuffle,
  Bookmark,
  Check,
  X,
  HelpCircle,
  MousePointer2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  Outfit,
  Preset,
  State,
  Category,
  pick,
  path,
  states,
  categories,
} from "../game/catalog";
import { initial, Motion, Settings } from "../game/motion";
import PixelCharacter from "./PixelCharacter";
import { Preview } from "./Preview";
import { PixelIcon } from "./icons";
const tabs = {
  outfits: "Outfits",
  tops: "Tops",
  bottoms: "Bottoms",
  outerwear: "Outerwear",
  footwear: "Footwear",
  headwear: "Headwear",
  accessories: "Accessories",
  held: "Held items",
  hair: "Hair",
  effects: "Effects",
  saved: "Saved",
};
type Tab = keyof typeof tabs;
const actions = {
  Wave: "waving",
  Jump: "jumping",
  Dance: "dancing",
  Sit: "sitting",
  Sleep: "sleeping",
} as const;
const options = {
  visible: "Show character",
  float: "Float over page",
  sound: "Sound",
  auto: "Autonomous movement",
  follow: "Follow mouse",
  reduced: "Reduced motion",
};
type Toggle = keyof typeof options;
const same = (a: Outfit, b: Outfit) => categories.every((c) => a[c] === b[c]);
function Switch({ on }: { on: boolean }) {
  return (
    <span className={"toggle " + (on ? "on" : "")}>
      <i />
    </span>
  );
}
export default function Studio() {
  const { items, defaults, presets, outfit, set, catalog } = useWardrobe();
  const [motion] = useState(() => new Motion());
  const [saved, save] = useState<Preset[]>([]);
  const [settings, configure] = useState(initial),
    [ready, loaded] = useState(false);
  const [tab, select] = useState<Tab>("outfits"),
    [modal, open] = useState(""),
    [name, rename] = useState("");
  const [full, expand] = useState(false),
    [dev, debug] = useState(false),
    [preview, test] = useState<State | null>(null),
    [flip, reverse] = useState(false);
  const stage = useRef<HTMLDivElement>(null),
    audio = useRef<AudioContext | null>(null),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem("toshin-v1") || "null");
      if (data) {
        save(data.saved);
        configure({ ...initial, ...data.settings });
      } else
        configure({
          ...initial,
          reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
    } catch {}
    loaded(true);
    if (new URLSearchParams(location.search).has("preview")) {
      debug(true);
      test("idle");
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("toshin-v1", JSON.stringify({ saved, settings }));
      } catch {}
  }, [ready, saved, settings]);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  function play() {
    if (!window.AudioContext) return;
    const ctx = (audio.current ??= new AudioContext());
    const gain = ctx.createGain(),
      tone = ctx.createOscillator();
    tone.type = "square";
    tone.frequency.value = 530;
    tone.frequency.setValueAtTime(790, ctx.currentTime + 0.065);
    gain.gain.value = 0.034;
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
    tone.connect(gain).connect(ctx.destination);
    tone.start();
    tone.stop(ctx.currentTime + 0.2);
  }
  function toggle(k: Toggle) {
    if (k === "sound" && !settings.sound) play();
    if (k === "follow" || k === "auto") motion.act("idle");
    configure({ ...settings, [k]: !settings[k] });
  }
  function random() {
    let o: Outfit = {};
    for (const c of categories) {
      if (
        c === "body" ||
        c === "face" ||
        (!defaults[c] && Math.random() < 0.47)
      )
        continue;
      const item = pick(items.filter((i) => i.category === c));
      if (item) o = catalog.equip(o, item.id + ":" + pick(item.variants).name);
    }
    set(o);
  }
  const looks = tab === "saved" ? saved : presets;
  const chosen = catalog.get(
    outfit[tab as Category] ?? defaults[tab as Category],
  );
  const isLooks = tab === "outfits" || tab === "saved";
  const list = items.filter((i) => i.category === tab);
  return (
    <main
      data-reduced={settings.reduced}
      onClickCapture={(e) => {
        if (settings.sound && (e.target as Element).closest("button")) play();
      }}
    >
      <header className="flex items-center justify-between">
        <h1 className="flex items-center">
          <Preview head catalog={catalog} outfit={outfit} />
          Pixel Toshin
        </h1>
        <div className="flex gap-3">
          <button
            className="square"
            aria-label={settings.sound ? "Mute sound" : "Enable sound"}
            onClick={() => toggle("sound")}
          >
            {settings.sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="square"
            aria-label="Help"
            onClick={() => open("How to play")}
          >
            <HelpCircle />
          </button>
          <button
            className="square"
            aria-label="Settings"
            onClick={() => open("Settings")}
          >
            <Cog />
          </button>
        </div>
      </header>
      <section className={"game panel " + (full ? "full" : "")}>
        <div className="stage" ref={stage}>
          <div className="rock" data-obstacle />
          <PixelCharacter
            {...{ catalog, outfit, settings, motion, stage, preview, flip }}
          />
          {!settings.visible && (
            <button className="btn restore" onClick={() => toggle("visible")}>
              Show Toshin
            </button>
          )}
          <button
            className="square fullscreen"
            aria-label={full ? "Exit fullscreen" : "Fullscreen"}
            onClick={() => expand(!full)}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
        <div className="controls">
          {Object.entries(actions).map(([name, state]) => (
            <button
              key={name}
              disabled={!settings.visible || !!preview}
              onClick={() => motion.act(state)}
            >
              <PixelIcon name={name as keyof typeof actions} />
              {name}
            </button>
          ))}
          <button
            className="follow"
            aria-pressed={settings.follow}
            onClick={() => toggle("follow")}
          >
            <MousePointer2 size={19} />
            Follow mouse
            <Switch on={settings.follow} />
          </button>
        </div>
      </section>
      {dev && (
        <section className="panel flex flex-wrap items-center gap-4 p-4 mt-5">
          Animation preview
          <select
            value={preview ?? ""}
            onChange={(e) => test((e.target.value as State) || null)}
          >
            <option value="">Live</option>
            {states.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) set(catalog.equip(outfit, e.target.value));
            }}
          >
            <option value="">Equip item</option>
            {items.flatMap((i) =>
              i.variants.map((v) => (
                <option key={i.id + v.name} value={i.id + ":" + v.name}>
                  {i.name} · {v.name}
                </option>
              )),
            )}
          </select>
          <button className="btn" onClick={() => reverse(!flip)}>
            Facing {flip ? "left" : "right"}
          </button>
          <button
            onClick={() => {
              debug(false);
              test(null);
            }}
          >
            Exit preview
          </button>
        </section>
      )}
      <section className="wardrobe panel">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center">
            <PixelIcon name="Wardrobe" />
            Wardrobe
          </h2>
          <div className="flex gap-3">
            <button className="btn" aria-label="Randomize" onClick={random}>
              <Shuffle /> <span>Randomize</span>
            </button>
            <button
              className="btn purple"
              aria-label="Save outfit"
              onClick={() => {
                rename("Outfit " + (saved.length + 1));
                open("Save outfit");
              }}
            >
              <Bookmark />
              <span>Save outfit</span>
            </button>
          </div>
        </div>
        <p className="mt-3 text-sm">
          Your look follows you across the site until you refresh. Save
          favorites to wear them again.
        </p>
        <nav>
          {(Object.keys(tabs) as Tab[]).map((k) => (
            <button key={k} aria-pressed={tab === k} onClick={() => select(k)}>
              {tabs[k]}
            </button>
          ))}
        </nav>
        {!isLooks && chosen && (
          <div className="colors flex items-center gap-3 mb-4">
            {chosen.item.name}
            {chosen.item.variants.map((v) => (
              <button
                key={v.name}
                title={v.name}
                aria-label={v.name}
                style={{ background: v.hex }}
                aria-pressed={v === chosen.v}
                onClick={() =>
                  set(catalog.equip(outfit, chosen.item.id + ":" + v.name))
                }
              />
            ))}
          </div>
        )}
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {isLooks ? (
            looks.map((p, i) => (
              <div className="relative" key={i}>
                <button
                  className="card"
                  aria-pressed={same(p.items, outfit)}
                  onClick={() => set(p.items)}
                >
                  <Preview catalog={catalog} outfit={p.items} />
                  <strong>{p.name}</strong>
                  <Check />
                </button>
                {tab === "saved" && (
                  <button
                    aria-label={"Delete " + p.name}
                    className="absolute left-2 top-2"
                    onClick={() => save(saved.filter((_, n) => n !== i))}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))
          ) : (
            <>
              {!defaults[tab as Category] && (
                <button
                  className="card"
                  aria-pressed={!chosen}
                  onClick={() => {
                    const o = { ...outfit };
                    delete o[tab as Category];
                    set(o);
                  }}
                >
                  <X size={40} />
                  <strong>None</strong>
                  <Check />
                </button>
              )}
              {list.map((i) => (
                <button
                  className="card"
                  key={i.id}
                  aria-pressed={i === chosen?.item}
                  onClick={() =>
                    set(
                      catalog.equip(
                        outfit,
                        i.id +
                          (tab === "hair" && chosen ? ":" + chosen.v.name : ""),
                      ),
                    )
                  }
                >
                  <img
                    loading="lazy"
                    src={path(
                      i,
                      (chosen?.item === i ? chosen.v : i.variants[0]).thumbnail,
                    )}
                    alt=""
                  />
                  <strong>{i.name}</strong>
                  <Check />
                </button>
              ))}
            </>
          )}
        </div>
        {tab === "saved" && !saved.length && (
          <p className="empty p-6 text-center">
            Save an outfit to see it here.
          </p>
        )}
      </section>
      <dialog ref={dialog} className="panel" onCancel={() => open("")}>
        <div className="flex items-center justify-between mb-4">
          <h2>{modal}</h2>
          <button onClick={() => open("")} aria-label="Close">
            <X />
          </button>
        </div>
        {modal === "Settings" ? (
          <>
            {(Object.keys(options) as Toggle[]).map((k) => (
              <button
                key={k}
                className="flex justify-between items-center w-full py-2"
                aria-pressed={settings[k]}
                onClick={() => toggle(k)}
              >
                {options[k]}
                <Switch on={settings[k]} />
              </button>
            ))}
            <label className="block mt-3">
              Character size · {settings.size}%
              <input
                className="w-full"
                type="range"
                min="60"
                max="130"
                step="5"
                value={settings.size}
                onChange={(e) =>
                  configure({ ...settings, size: +e.target.value })
                }
              />
            </label>
            <button
              className="btn mt-5"
              onClick={() => {
                configure({ ...settings, visible: true, float: false });
                debug(true);
                test("idle");
                open("");
              }}
            >
              Animation preview
            </button>
          </>
        ) : modal === "Save outfit" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) {
                save([...saved, { name: name.trim(), items: outfit }]);
                select("saved");
                open("");
              }
            }}
          >
            <label>
              Outfit name
              <input
                autoFocus
                className="my-3 p-2 border-2 rounded-lg w-full"
                required
                value={name}
                maxLength={22}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
            <button className="btn purple">
              <Plus />
              Save
            </button>
          </form>
        ) : (
          <p>
            Tap the meadow to walk over, or turn on Follow mouse. Tap Toshin to
            chat or wake him up. Drag him into the air and release to watch him
            land.
            <br />
            <br />
            Try the actions below the meadow. Pick an outfit or mix individual
            pieces, then save your favorites on this device.
          </p>
        )}
      </dialog>
    </main>
  );
}
