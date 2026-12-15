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
  copy.removeAttribute("id");
  copy.style.top = -window.scrollY + "px";
  const originals = home.querySelectorAll("canvas");
  copy.querySelectorAll("canvas").forEach((canvas, index) => {
    const original = originals[index];
    if (original.width && original.height)
      canvas.getContext("2d")?.drawImage(original, 0, 0);
  });
  const frame = document.createElement("div");
  frame.className = "slide-window";
  frame.append(copy);
  return frame;
}

export default function usePageSlide(path: string, menuOpen: boolean) {
  const outgoing = useRef<{
    to: string;
    reverse: boolean;
    frame?: HTMLDivElement;
  } | null>(null);
  const lastWheel = useRef(-Infinity);
  const menu = useRef(menuOpen);
  useLayoutEffect(() => {
    menu.current = menuOpen;
  }, [menuOpen]);

  useLayoutEffect(() => {
    const previous = outgoing.current;
    outgoing.current = null;
    const content = document.getElementById("content");
    if (!content) return;
    const arriving = previous?.to === path;
    if (arriving) window.scrollTo(0, 0);
    const frame = arriving && previous.frame;
    if (!frame || reduced()) return;
    document.body.append(frame);
    content.classList.add("arriving");
    const distance = frame.offsetHeight * (previous.reverse ? -1 : 1);
    const options = { duration: 720, easing: "cubic-bezier(.65,0,.16,1)" };
    const exit = frame.firstElementChild!.animate(
      [
        { transform: "translateY(0)" },
        { transform: `translateY(${-distance}px)` },
      ],
      options,
    );
    const enter = content.animate(
      [
        { transform: `translateY(${distance}px)` },
        { transform: "translateY(0)" },
      ],
      options,
    );
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      frame.remove();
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
  }, [path]);

  useLayoutEffect(() => {
    const content = document.getElementById("content");
    if (!content?.querySelector("main")) return;
    // Follow the visible chapter link, including changes during the OIKKO tour.
    function nextLink() {
      return (
        content!.querySelector<HTMLAnchorElement>("a[data-next-page]") ??
        (path.startsWith("/work/")
          ? document.querySelector<HTMLAnchorElement>(
              '#navigation a[href="/work"]',
            )
          : path === "/contact"
            ? document.querySelector<HTMLAnchorElement>("a.brand")
            : null)
      );
    }
    const preceding: Record<string, string> = {
      "/": "/contact",
      "/work": "/",
      "/about": "/work",
      "/experience": "/about",
      "/skills": "/experience",
      "/resume": "/experience",
      "/contact": "/resume",
    };
    let reverse = false;
    const atTop = () => window.scrollY <= 2;
    const atBottom = () =>
      window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let total = 0,
      last = 0,
      locked = false,
      timeout = 0;
    let touch:
      { x: number; y: number; top: boolean; bottom: boolean } | undefined;
    function available() {
      return (
        !menu.current &&
        !document.documentElement.dataset.launch &&
        !document.querySelector(".arriving, dialog[open], .studio .full")
      );
    }
    function navigate(back: boolean) {
      if (locked) return;
      const target = preceding[path] ?? "/work";
      const link = back
        ? document.querySelector<HTMLAnchorElement>(
            `.topbar a[href="${target}"]`,
          )
        : nextLink();
      reverse = back;
      link?.click();
      reverse = false;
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
        !anchor ||
        !anchor.getAttribute("href")?.startsWith("/") ||
        anchor.origin !== location.origin ||
        anchor.pathname === path ||
        anchor.hasAttribute("download") ||
        anchor.target === "_blank"
      )
        return;
      if (locked) {
        e.preventDefault();
        return;
      }
      locked = true;
      outgoing.current = {
        to: anchor.pathname,
        reverse,
        frame: reduced() ? undefined : snapshot(content!),
      };
      timeout = window.setTimeout(() => {
        locked = false;
        outgoing.current = null;
      }, 5000);
    }
    function nested(target: EventTarget | null) {
      let el = target instanceof Element ? target : null;
      while (el && el !== document.body) {
        if (
          el.matches(".studio canvas, textarea, select") ||
          (el.scrollHeight > el.clientHeight &&
            /auto|scroll/.test(getComputedStyle(el).overflowY))
        )
          return true;
        el = el.parentElement;
      }
      return false;
    }
    // Require a fresh gesture after reaching the footer or changing routes.
    let blocked = true;
    function wheel(e: WheelEvent) {
      if (e.timeStamp - lastWheel.current > 180) blocked = false;
      lastWheel.current = e.timeStamp;
      const back = e.deltaY < 0;
      if (!available() || !(back ? atTop() : atBottom()) || nested(e.target))
        blocked = true;
      if (
        blocked ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.defaultPrevented ||
        Math.abs(e.deltaX) >= Math.abs(e.deltaY)
      ) {
        total = 0;
        return;
      }
      if (e.timeStamp - last > 180 || total * e.deltaY < 0) total = 0;
      last = e.timeStamp;
      total +=
        e.deltaY *
        (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (Math.abs(total) >= 36) {
        blocked = true;
        navigate(back);
      }
    }
    function start(e: TouchEvent) {
      touch =
        available() && !nested(e.target) && e.touches.length === 1
          ? {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
              top: atTop(),
              bottom: path === "/" || atBottom(),
            }
          : undefined;
    }
    function end(e: TouchEvent) {
      if (!touch || !available() || e.touches.length) return;
      const dy = touch.y - e.changedTouches[0].clientY;
      const dx = touch.x - e.changedTouches[0].clientX;
      const edge = dy < 0 ? touch.top && atTop() : touch.bottom && atBottom();
      touch = undefined;
      if (edge && Math.abs(dy) >= 50 && Math.abs(dy) > Math.abs(dx) * 1.3)
        navigate(dy < 0);
    }
    function key(e: KeyboardEvent) {
      if (
        !available() ||
        e.defaultPrevented ||
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        (e.shiftKey && e.key !== " ") ||
        nested(e.target) ||
        (e.target as Element).closest(
          "button,input,textarea,select,[contenteditable]",
        )
      )
        return;
      const back =
        ["PageUp", "ArrowUp"].includes(e.key) || (e.shiftKey && e.key === " ");
      if (
        back
          ? atTop()
          : atBottom() && ["PageDown", "ArrowDown", " "].includes(e.key)
      ) {
        e.preventDefault();
        navigate(back);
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
