"use client";
import { useState, useEffect, useRef } from "react";
export function useWalk() {
  const [step, set] = useState(0),
    [direction, turn] = useState(0);
  function walk(next: number) {
    if (next === step) return;
    turn(Math.sign(next - step));
    set(next);
  }
  useEffect(() => {
    const timer = setTimeout(() => turn(0), 680);
    return () => clearTimeout(timer);
  }, [step]);
  return { step, direction, walk };
}
export default function WalkTrack({
  labels,
  title,
  step,
  direction,
  walk,
}: ReturnType<typeof useWalk> & { labels: string[]; title: string }) {
  const rail = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = rail.current!;
    if (el.scrollWidth > el.clientWidth)
      el.scrollTo({
        left:
          ((step + 0.5) * el.scrollWidth) / labels.length - el.clientWidth / 2,
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [step, labels.length]);
  return (
    <nav ref={rail} aria-label={"Walk through " + title} className="walk-rail">
      <div
        className="track"
        style={
          {
            minWidth: labels.length * 64 + "px",
            "--stop-width": 100 / labels.length + "%",
          } as React.CSSProperties
        }
      >
        <div
          className="walker"
          style={{ left: ((step + 0.5) * 100) / labels.length + "%" }}
        >
          <span
            className={"sprite " + (direction ? "walking" : "")}
            style={{ scale: direction < 0 ? "-1 1" : "1" }}
          />
        </div>
        {labels.map((label, i) => (
          <button
            key={i}
            onClick={() => walk(i)}
            aria-current={i === step ? "step" : undefined}
            aria-label={label}
          >
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{String(i + 1).padStart(2, "0")}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
