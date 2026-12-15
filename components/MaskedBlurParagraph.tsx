"use client";

import { useLayoutEffect, useRef } from "react";
import { SplitText } from "gsap/SplitText";
import styles from "./MaskedBlurParagraph.module.css";

export type MaskedBlurParagraphProps = {
  text: string;
  className?: string;
  /** Seconds before the first line starts. */
  delay?: number;
  /** Seconds between line starts. */
  staggerDelay?: number;
  /** Pixels as a number, or a CSS length such as "0.5rem". */
  blurAmount?: number | string;
};

export default function MaskedBlurParagraph({
  text,
  className,
  delay = 0,
  staggerDelay = 0.12,
  blurAmount = 8,
}: MaskedBlurParagraphProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const paragraph = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!text.trim() || motion.matches || !("IntersectionObserver" in window))
      return;

    let split: SplitText | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let start: number | undefined;
        split = SplitText.create(paragraph, {
          type: "lines",
          tag: "span",
          mask: "lines",
          autoSplit: true,
          linesClass: styles.line,
          onSplit({ lines, masks }) {
            // Keep the original timeline when a resize or a font load changes wrapping.
            const now = performance.now();
            start ??= now;
            const elapsed = (now - start) / 1000;
            masks.forEach(
              (mask) => ((mask as HTMLElement).style.overflow = "hidden"),
            );
            // Long case studies should become readable as quickly as a short bio.
            const step = Math.min(
              staggerDelay,
              1.2 / Math.max(1, lines.length - 1),
            );
            lines.forEach((line, index) => {
              const style = (line as HTMLElement).style;
              style.animationDelay = delay + index * step - elapsed + "s";
              style.setProperty(
                "--reveal-blur",
                typeof blurAmount === "number" ? blurAmount + "px" : blurAmount,
              );
            });
            if (!lines.length) queueMicrotask(finish);
          },
        });
        paragraph.style.removeProperty("opacity");
      },
      { rootMargin: "-50px" },
    );

    function observe() {
      observer.observe(paragraph);
    }
    function finishedLine(event: AnimationEvent) {
      const lines = split?.lines;
      if (!lines || !(event.target instanceof HTMLElement)) return;
      event.target.style.willChange = "auto";
      if (event.target === lines[lines.length - 1]) finish();
    }
    function finish() {
      observer.disconnect();
      window.removeEventListener("portfolio-ready", observe);
      motion.removeEventListener("change", finish);
      paragraph.removeEventListener("animationend", finishedLine);
      paragraph.style.removeProperty("opacity");
      // Return to native selectable text and release the temporary compositing layers.
      split?.revert();
    }
    paragraph.style.opacity = "0";
    paragraph.addEventListener("animationend", finishedLine);
    motion.addEventListener("change", finish);
    if (document.documentElement.dataset.launch) {
      window.addEventListener("portfolio-ready", observe, { once: true });
    } else observe();
    return finish;
  }, [text, delay, staggerDelay, blurAmount]);

  return (
    <p key={text} ref={ref} className={className}>
      {text}
    </p>
  );
}
