"use client";
import { useEffect, useRef, useState } from "react";
import { Motion, Settings, clamp } from "../game/motion";
import { Catalog, Outfit, State } from "../game/catalog";
import { Preview } from "./Preview";
import { gsap } from "gsap";

export default function PixelCharacter({
  catalog,
  outfit,
  settings,
  motion,
  preview,
  flip,
  stage,
}: {
  catalog: Catalog;
  outfit: Outfit;
  settings: Settings;
  motion: Motion;
  preview: State | null;
  flip: boolean;
  stage: React.RefObject<HTMLDivElement | null>;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null),
    actor = useRef<HTMLButtonElement>(null),
    shadow = useRef<HTMLDivElement>(null),
    bubble = useRef<HTMLDivElement>(null);
  const latest = useRef(outfit);
  const [label, setLabel] = useState("Idle"),
    [speech, setSpeech] = useState("Hey, I'm Toshin!");
  useEffect(() => {
    latest.current = outfit;
  }, [outfit]);
  useEffect(() => {
    const m = motion;
    m.settings = settings;
    if (preview) {
      m.target = null;
      m.x = m.width / 2;
      m.left = flip;
      m.y = 0;
      m.ttl = 0;
    } else if (m.preview) {
      m.enter("idle");
      m.quiet = 0;
    }
    m.preview = preview;
    m.resize(m.width, m.height);
  }, [settings, motion, preview, flip]);
  useEffect(() => {
    if (!settings.visible) return;
    const floating = settings.float;
    const world = floating ? layer.current! : stage.current!,
      button = actor.current!,
      shade = shadow.current!,
      m = motion;
    const input: HTMLElement = floating ? document.documentElement : world;
    let obstacles: { x: number; w: number; h: number }[] = [];
    function resize() {
      m.resize(world.clientWidth, world.clientHeight);
      obstacles = Array.from(
        world.querySelectorAll<HTMLElement>("[data-obstacle]"),
      )
        .filter((el) => el.offsetWidth)
        .map((el) => ({
          x: el.offsetLeft + el.offsetWidth / 2,
          w: el.offsetWidth,
          h: el.offsetHeight,
        }));
    }
    const observer = new ResizeObserver(resize);
    observer.observe(world);
    resize();
    let down: null | {
      x: number;
      y: number;
      startX: number;
      startY: number;
      id: number;
    } = null;
    function press(e: PointerEvent) {
      if (
        document.querySelector("dialog[open]") ||
        m.preview ||
        e.button !== 0 ||
        down
      )
        return;
      if (button.contains(e.target as Node)) {
        button.setPointerCapture(e.pointerId);
        down = {
          x: e.clientX,
          y: e.clientY,
          startX: m.x,
          startY: m.y,
          id: e.pointerId,
        };
      } else if (
        !(e.target as Element).closest(
          "button,input,select,a,textarea,label,[role=button],nav",
        )
      )
        m.move(e.clientX - world.getBoundingClientRect().left);
    }
    function move(e: PointerEvent) {
      if (
        (!down && !m.settings.follow) ||
        document.querySelector("dialog[open]")
      )
        return;
      if (down && down.id === e.pointerId) {
        const dx = e.clientX - down.x,
          dy = e.clientY - down.y;
        if (!m.drag && Math.hypot(dx, dy) < 4) return;
        if (!m.drag) {
          m.drag = true;
          m.enter("falling");
          m.say("Wheee!");
          m.target = null;
          m.pending = null;
        }
        m.x = down.startX + dx;
        m.y = down.startY - dy;
        m.bounds();
      } else if (!down && m.settings.follow && e.pointerType === "mouse")
        m.move(e.clientX - world.getBoundingClientRect().left, true, true);
    }
    function release(e: PointerEvent) {
      if (!down || down.id !== e.pointerId) return;
      down = null;
      if (m.drag) {
        m.ttl = 0;
        m.drop();
      } else m.act(m.state === "sleeping" ? "waving" : "talking");
    }
    input.addEventListener("pointerdown", press);
    input.addEventListener("pointermove", move);
    input.addEventListener("lostpointercapture", release);
    input.addEventListener("pointerup", release);
    input.addEventListener("pointercancel", release);
    let last = "",
      said = "",
      pos = "",
      disposed = false,
      stop: (() => void) | undefined;
    function checkContent() {
      if (!floating) return;
      const x = m.x,
        y = m.floor - m.y;
      const covered = document
        .elementsFromPoint(x, y - m.size * 0.45)
        .some(
          (el) =>
            !world.contains(el) &&
            el.closest("button,a,input,select,textarea,nav,[role=button]"),
        );
      world.classList.toggle("covered", covered);
    }
    if (floating) window.addEventListener("scroll", checkContent, true);
    function update(dt: number) {
      if (!down || m.drag) m.step(dt, obstacles);
      const state = m.drag
        ? "Picked up"
        : m.state === "blinking"
          ? "Idle"
          : m.state[0].toUpperCase() + m.state.slice(1).replace("-", " ");
      if (last !== state) {
        setLabel(state);
        last = state;
      }
      if (world.dataset.state !== m.state) world.dataset.state = m.state;
      const msg = m.preview
        ? ""
        : m.state === "sleeping"
          ? "Z z z…"
          : m.ttl > 0
            ? m.message
            : "";
      if (said !== msg) {
        setSpeech(msg);
        said = msg;
      }
      const x = Math.round(m.x),
        y = Math.round(m.floor - m.y),
        size = Math.round(m.size);
      const current = [x, y, size, m.floor].join(",");
      if (floating && !m.drag && !down && pos !== current) {
        checkContent();
      }
      if (pos !== current) {
        pos = current;
        button.style.width = size + "px";
        button.style.height = size + "px";
        button.style.transform =
          "translate(" +
          Math.round(x - size / 2) +
          "px," +
          Math.round(y - size * 0.969) +
          "px)";
        shade.style.cssText =
          "width:" +
          size * 0.55 +
          "px;left:" +
          x +
          "px;top:" +
          m.floor +
          "px;opacity:" +
          Math.max(0.12, 0.34 - m.y * 0.002);
        bubble.current!.style.left = clamp(x, 95, m.width - 95) + "px";
        bubble.current!.style.top = Math.max(51, y - size * 0.94 - 12) + "px";
      }
    }
    update(0);
    import("../game/phaser").then(({ mount }) => {
      if (!disposed)
        stop = mount(host.current!, m, catalog, () => latest.current, update);
    });
    return () => {
      disposed = true;
      delete world.dataset.state;
      window.removeEventListener("scroll", checkContent, true);
      stop?.();
      observer.disconnect();
      m.drag = false;
      input.removeEventListener("pointerdown", press);
      input.removeEventListener("pointermove", move);
      input.removeEventListener("lostpointercapture", release);
      input.removeEventListener("pointerup", release);
      input.removeEventListener("pointercancel", release);
    };
  }, [stage, motion, catalog, settings.visible, settings.float]);
  useEffect(() => {
    if (bubble.current && speech && !settings.reduced)
      gsap.fromTo(
        bubble.current,
        { scale: 0.8 },
        { scale: 1, duration: 0.26, ease: "back.out(2)" },
      );
  }, [speech, settings.reduced]);
  if (!settings.visible) return null;
  return (
    <div ref={layer} className={settings.float ? "float-layer" : ""}>
      <div className="status">
        <i />
        {label}
      </div>
      <div className="shadow-foot" ref={shadow} />
      <button
        aria-label="Toshin"
        ref={actor}
        className="actor"
        onClick={(e) => {
          if (!e.detail) motion.act("talking");
        }}
      >
        <Preview catalog={catalog} outfit={outfit} />
        <div ref={host} />
      </button>
      <div ref={bubble} className="bubble" hidden={!speech}>
        {speech}
        {speech === "Hey, I'm Toshin!" && <span className="heart" />}
      </div>
    </div>
  );
}
