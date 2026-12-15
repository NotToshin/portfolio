"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

type Pose = { x: number; y: number; size: number };
const targets =
  ".intro .glyph, .intro p, .intro .pill, .clock, .topbar a, .sky-controls button, .sky-controls .mono";
const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

function perch(el: HTMLElement, pointerX: number): Pose {
  const rect = el.getBoundingClientRect();
  const font = parseFloat(getComputedStyle(el).fontSize);
  const glyph = el.classList.contains("glyph");
  const action = el.classList.contains("pill");
  const title = el.textContent || "";
  const top = action
    ? rect.top
    : rect.top +
      rect.height / 2 -
      font * (glyph && /^[aeosnuz]$/.test(title) ? 0.19 : 0.36);
  // The seated sprite's head starts at row 19 and the shoe soles are at row 124.
  const size = Math.min(
    glyph
      ? clamp(font * 0.75, 58, 104)
      : el.closest(".topbar")
        ? 62
        : action
          ? 43
          : 48,
    Math.max(26, (top - 3) * 1.19),
  );
  const x = el.matches(".intro p")
    ? clamp(pointerX, rect.left + 12, rect.right - 12)
    : rect.left + rect.width / 2;
  return {
    x: clamp(x, size * 0.3, innerWidth - size * 0.3),
    y: top + (size * 4) / 128,
    size,
  };
}

export default function Rooftop() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const roof = document.querySelector<HTMLElement>(".rooftop")!;
    const stage = layer.current!;
    const actor = stage.querySelector<HTMLElement>(".sprite")!;
    const thread = stage.querySelector("path")!;
    const knot = stage.querySelector("circle")!;
    const motion = matchMedia("(prefers-reduced-motion:reduce)");
    let target: HTMLElement | null = null;
    let tween: gsap.core.Tween | undefined;
    let timer = 0,
      pointerX = 0;
    function base() {
      const box = roof.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.bottom, size: box.width };
    }
    let pose = base();
    function render(next: Pose, angle = 0) {
      pose = next;
      actor.style.transform = `translate3d(${next.x}px,${next.y}px,0) rotate(${angle}deg) scale(${next.size / 128})`;
    }
    function reset() {
      clearTimeout(timer);
      timer = 0;
      tween?.kill();
      target = null;
      stage.hidden = true;
      roof.removeAttribute("data-away");
    }
    function travel(el: HTMLElement | null) {
      if (stage.hidden) pose = base();
      tween?.kill();
      target = el;
      const start = pose;
      const end = el ? perch(el, pointerX) : base();
      const dx = end.x - start.x,
        dy = end.y - start.y;
      const distance = Math.hypot(dx, dy);
      const side = dx < 0 ? -1 : 1;
      const rise = Math.min(135, distance * 0.28 + 18);
      const progress = { t: 0 };
      stage.hidden = false;
      stage.dataset.pose = "jump";
      // Move the clock clear of the name while Toshin is perched on it.
      if (!el?.matches(".clock"))
        roof.dataset.away = el?.matches(".glyph") ? "name" : "other";
      else roof.dataset.away ??= "other";
      render(start);
      tween = gsap.to(progress, {
        t: 1,
        duration: clamp(0.38 + distance * 0.00048, 0.42, 0.84),
        ease: "none",
        onUpdate() {
          const t = progress.t;
          const u = clamp((t - 0.14) / 0.86, 0, 1);
          const ease = 1 - (1 - u) ** 2;
          const arc = Math.sin(Math.PI * u);
          const size = start.size + (end.size - start.size) * ease;
          const x = clamp(
            start.x +
              dx * ease +
              side * arc * Math.min(42, Math.abs(dy) * 0.13),
            size * 0.3,
            innerWidth - size * 0.3,
          );
          const y = Math.max(size * 0.98, start.y + dy * ease - rise * arc);
          const angle = side * arc * 14;
          render({ x, y, size }, angle);
          // Project the raised hand through the same rotation as the jumping sprite.
          const radians = (angle * Math.PI) / 180;
          const hand = side * 0.318 * size,
            arm = -0.535 * size;
          const hx = x + hand * Math.cos(radians) - arm * Math.sin(radians);
          const hy = y + hand * Math.sin(radians) + arm * Math.cos(radians);
          const cast = Math.min(1, t / 0.15);
          const ax = hx + (end.x - hx) * cast,
            ay = hy + (end.y - hy) * cast;
          const slack = Math.sin(Math.PI * cast) * 22 + Math.pow(u, 3) * 28;
          thread.setAttribute(
            "d",
            `M${hx} ${hy} Q${(hx + ax) / 2} ${(hy + ay) / 2 + slack} ${ax} ${ay}`,
          );
          knot.setAttribute("cx", String(ax));
          knot.setAttribute("cy", String(ay));
          stage.style.setProperty(
            "--thread",
            String(el ? clamp((0.84 - t) * 6, 0, 1) : 0),
          );
        },
        onComplete() {
          if (!el || !el.isConnected) return reset();
          stage.dataset.pose = "sit";
          render(perch(el, pointerX));
        },
      });
    }
    function leave() {
      if (target && !timer)
        timer = window.setTimeout(() => {
          timer = 0;
          travel(null);
        }, 360);
    }
    function move(e: PointerEvent) {
      if (
        e.pointerType === "touch" ||
        motion.matches ||
        document.documentElement.dataset.launch
      )
        return;
      const el = (e.target as Element).closest<HTMLElement>(targets);
      if (!el || el.textContent === "." || el.closest(".expanded"))
        return leave();
      clearTimeout(timer);
      timer = 0;
      if (
        el === target &&
        (!el.matches(".intro p") || Math.abs(e.clientX - pointerX) < 55)
      )
        return;
      pointerX = e.clientX;
      travel(el);
    }
    document.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", reset);
    window.addEventListener("resize", reset);
    window.addEventListener("scroll", reset, { passive: true });
    motion.addEventListener("change", reset);
    return () => {
      reset();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", reset);
      window.removeEventListener("resize", reset);
      window.removeEventListener("scroll", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);
  return (
    <div hidden className="web-flight" ref={layer} aria-hidden="true">
      <svg width="100%" height="100%">
        <path fill="none" />
        <circle r="3" />
      </svg>
      <span className="sprite" />
    </div>
  );
}
