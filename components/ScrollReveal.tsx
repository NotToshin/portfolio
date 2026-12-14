"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./ScrollReveal.module.css";

// Keep native wrapping, text selection and a single reading order for screen readers.
function measure(p: HTMLParagraphElement) {
  const range = document.createRange();
  range.selectNodeContents(p);
  const box = p.getBoundingClientRect();
  const lines = Array.from(range.getClientRects()).filter(
    (rect) => rect.width > 0,
  );
  const images: string[] = [],
    positions: string[] = [],
    sizes: string[] = [];
  lines.forEach((rect, i) => {
    const y = Math.round((i * box.height) / lines.length);
    const bottom = Math.ceil(((i + 1) * box.height) / lines.length);
    const width = Math.ceil(rect.right - box.left);
    // The feather starts outside the text and clears its right edge completely.
    const edge = `calc(clamp(0, var(--read) - ${i}, 1) * ${width + 64}px - 64px)`;
    images.push(
      `linear-gradient(to right, #000 ${edge}, rgb(0 0 0 / 15%) calc(${edge} + 64px))`,
    );
    positions.push(`0 ${y}px`);
    sizes.push(`100% ${bottom - y}px`);
  });
  p.style.maskImage = images.join(",");
  p.style.maskSize = sizes.join(",");
  p.style.maskPosition = positions.join(",");
  return lines.length;
}

export default function ScrollReveal({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = frame.current!;
    const panel = root.firstElementChild as HTMLElement;
    const paragraphs = Array.from(
      panel.querySelectorAll<HTMLParagraphElement>("p.bodycopy"),
    );
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (
      !CSS.supports(
        "mask-image",
        "linear-gradient(to right, black, transparent)",
      )
    )
      return;
    let start = 0,
      distance = 1,
      count = 0,
      tick = 0;
    let offsets: number[] = [];
    function paint() {
      tick = 0;
      if (!count) return;
      const read =
        Math.min(1, Math.max(0, (window.scrollY - start) / distance)) * count;
      paragraphs.forEach((p, i) =>
        p.style.setProperty("--read", String(read - offsets[i])),
      );
    }
    function reset() {
      count = 0;
      root.style.removeProperty("--room");
      panel.style.removeProperty("--pin");
      for (const p of paragraphs)
        for (const property of [
          "mask-image",
          "mask-size",
          "mask-position",
          "--read",
        ])
          p.style.removeProperty(property);
    }
    function layout() {
      if (motion.matches) {
        reset();
        return;
      }
      count = 0;
      offsets = paragraphs.map((p) => {
        const offset = count;
        count += measure(p);
        return offset;
      });
      const top = root.getBoundingClientRect().top + window.scrollY;
      const height = panel.offsetHeight;
      const first =
        paragraphs[0].getBoundingClientRect().top -
        panel.getBoundingClientRect().top;
      start = Math.max(0, top + first - innerHeight * 0.83);
      distance = count * 54;
      // Reserve only the extra scrolling needed on short pages.
      root.style.setProperty(
        "--room",
        Math.max(0, innerHeight - top + start + distance - 112) + "px",
      );
      panel.style.setProperty(
        "--pin",
        Math.min(top, (innerHeight - height) * 0.42) + "px",
      );
      paint();
    }
    function scroll() {
      if (!tick) tick = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(layout);
    observer.observe(panel);
    observer.observe(document.body);
    window.addEventListener("resize", layout);
    window.addEventListener("scroll", scroll, { passive: true });
    motion.addEventListener("change", layout);
    document.fonts.addEventListener("loadingdone", layout);
    layout();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", scroll);
      motion.removeEventListener("change", layout);
      document.fonts.removeEventListener("loadingdone", layout);
      cancelAnimationFrame(tick);
      reset();
    };
  }, []);
  return (
    <div ref={frame} className={styles.frame}>
      <div className="split">{children}</div>
    </div>
  );
}
