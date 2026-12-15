"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const once = (trigger: Element) => ({
  trigger,
  start: "top bottom-=24",
  once: true,
});

function animatePage(root: HTMLElement) {
  const rise = {
    opacity: 0,
    y: 10,
    duration: 0.56,
    ease: "power3.out",
    clearProps: "opacity,transform",
  };

  root.querySelectorAll(".row, .trail").forEach((row, i) => {
    const timeline = gsap.timeline({ scrollTrigger: once(row) });
    timeline.fromTo(
      row,
      { "--draw": 0 },
      {
        "--draw": 1,
        duration: 0.92,
        ease: "power3.out",
      },
      Math.min(i, 3) * 0.06,
    );
    const labels = row.querySelectorAll(
      ":scope > .mono, :scope > a, :scope > button",
    );
    if (labels.length) timeline.from(labels, { ...rise, stagger: 0.055 }, 0.1);
  });

  root.querySelectorAll(".art-panel, .case-image").forEach((panel, i) => {
    gsap.fromTo(
      panel,
      {
        clipPath: "inset(7% 2% 18% 2% round 26px)",
        y: 18,
        opacity: 0,
      },
      {
        clipPath: "inset(0% 0% 0% 0% round 0px)",
        opacity: 1,
        y: 0,
        ease: "power3.out",
        duration: 0.92,
        delay: (i % 2) * 0.09,
        clearProps: "transform,clipPath,opacity",
        scrollTrigger: once(panel),
      },
    );
  });

  // Keep the parallax inside each frame so its link and caption stay still.
  root
    .querySelectorAll(".project-card .art-panel > *, .portrait > img")
    .forEach((art) => {
      gsap.fromTo(
        art,
        { yPercent: -2.5 },
        {
          yPercent: 2.5,
          ease: "none",
          scrollTrigger: {
            trigger: art.parentElement!,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.45,
          },
        },
      );
    });

  root
    .querySelectorAll(".kicker, .inner .pill, .hello .pill, .intro .pill")
    .forEach((item) => {
      gsap.from(item, {
        ...rise,
        delay: item.matches(".pill") ? 0.24 : 0,
        scrollTrigger: once(item),
      });
    });
}

// Shell remounts this boundary on navigation. Reverting the media context also
// removes scroll listeners and restores inline styles when motion is disabled.
export default function PageMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = ref.current!;
    const media = gsap.matchMedia();
    function start() {
      media.add(
        "(prefers-reduced-motion: no-preference)",
        () => animatePage(root),
        root,
      );
    }
    if (document.documentElement.dataset.launch)
      window.addEventListener("portfolio-ready", start, { once: true });
    else start();
    return () => {
      window.removeEventListener("portfolio-ready", start);
      media.revert();
    };
  }, []);
  return (
    <div ref={ref} id="content" className="route">
      {children}
    </div>
  );
}
