"use client";

import { useLayoutEffect, useRef } from "react";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Preserve just the outgoing visual while the real Next.js route mounts.
function snapshot(home: HTMLElement) {
  const copy = home.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.setAttribute("aria-hidden", "true");
  copy.classList.add("departing");
  copy.querySelector(".rooftop")?.removeAttribute("data-away");
  const sky = home.querySelector("canvas");
  if (sky) copy.querySelector("canvas")?.getContext("2d")?.drawImage(sky, 0, 0);
  const frame = document.createElement("div");
  frame.className = "slide-window";
  frame.append(copy);
  return frame;
}

export default function useWorkSlide(path: string, menuOpen: boolean) {
  const outgoing = useRef<HTMLDivElement | null>(null);
  const menu = useRef(menuOpen);
  useLayoutEffect(() => {
    menu.current = menuOpen;
  }, [menuOpen]);

  useLayoutEffect(() => {
    const previous = outgoing.current;
    outgoing.current = null;
    if (path === "/work" && previous && !reduced()) {
      const content = document.getElementById("content")!;
      const work = content.querySelector("main");
      if (!work) return;
      document.body.append(previous);
      content.classList.add("arriving");
      const distance = previous.offsetHeight;
      const options = { duration: 720, easing: "cubic-bezier(.65,0,.16,1)" };
      const exit = previous.firstElementChild!.animate(
        [
          { transform: "translateY(0)" },
          { transform: `translateY(-${distance}px)` },
        ],
        options,
      );
      const enter = work.animate(
        [
          { transform: `translateY(${distance}px)` },
          { transform: "translateY(0)" },
        ],
        options,
      );
      const motion = matchMedia("(prefers-reduced-motion: reduce)");
      const finish = () => {
        previous.remove();
        content.classList.remove("arriving");
        exit.cancel();
        enter.cancel();
        window.removeEventListener("resize", finish);
        motion.removeEventListener("change", finish);
      };
      enter.onfinish = finish;
      window.addEventListener("resize", finish);
      motion.addEventListener("change", finish);
      return finish;
    }
    if (path !== "/") return;
    const home = document.querySelector<HTMLElement>(".home");
    const link = home?.querySelector<HTMLAnchorElement>(
      '.intro a[href="/work"]',
    );
    if (!home || !link) return;
    const atBottom = () =>
      window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let total = 0,
      last = 0,
      locked = false,
      timeout = 0;
    let touch: { x: number; y: number } | undefined;
    function available() {
      return !menu.current && !document.documentElement.dataset.launch;
    }
    function navigate() {
      if (!locked) link!.click();
    }
    function capture(e: MouseEvent) {
      if (
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        e.defaultPrevented
      )
        return;
      const anchor = (e.target as Element).closest("a");
      if (
        anchor?.getAttribute("href") !== "/work" ||
        anchor.target === "_blank"
      )
        return;
      if (locked) {
        e.preventDefault();
        return;
      }
      locked = true;
      if (!reduced()) outgoing.current = snapshot(home!);
      timeout = window.setTimeout(() => {
        locked = false;
        outgoing.current = null;
      }, 5000);
    }
    function wheel(e: WheelEvent) {
      if (
        !available() ||
        !atBottom() ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.defaultPrevented ||
        e.deltaY <= 0 ||
        Math.abs(e.deltaX) >= e.deltaY
      ) {
        total = 0;
        return;
      }
      if (e.timeStamp - last > 180) total = 0;
      last = e.timeStamp;
      total +=
        e.deltaY *
        (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (total >= 36) navigate();
    }
    function start(e: TouchEvent) {
      touch =
        available() && e.touches.length === 1
          ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
          : undefined;
    }
    function end(e: TouchEvent) {
      if (!touch || !available() || !atBottom() || e.touches.length) return;
      const dy = touch.y - e.changedTouches[0].clientY;
      const dx = touch.x - e.changedTouches[0].clientX;
      touch = undefined;
      if (dy >= 50 && dy > Math.abs(dx) * 1.3) navigate();
    }
    function key(e: KeyboardEvent) {
      if (
        !available() ||
        !atBottom() ||
        e.defaultPrevented ||
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      )
        return;
      if (
        (e.target as Element).closest(
          "button,input,textarea,select,[contenteditable]",
        )
      )
        return;
      if (["PageDown", "ArrowDown", " "].includes(e.key)) {
        e.preventDefault();
        navigate();
      }
    }
    document.addEventListener("click", capture, true);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("click", capture, true);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
      window.removeEventListener("keydown", key);
    };
  }, [path]);
}
