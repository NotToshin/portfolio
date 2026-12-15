"use client";
import { ArrowRight } from "lucide-react";
import { useEffect } from "react";

function finish() {
  const root = document.documentElement;
  if (!root.dataset.launch) return;
  delete root.dataset.launch;
  window.dispatchEvent(new Event("portfolio-ready"));
}

export default function Launch() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.launch) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let exit: number;
    const boot = performance.now();
    // Keep the same rocket head, changing its reference frame once it exits the sky.
    const dock = () => {
      if (root.dataset.launch !== "fly") return;
      const roof = document.querySelector<HTMLElement>(".rooftop");
      const pilot = document.querySelector<HTMLElement>(".launch .pilot");
      if (!roof || !pilot) return finish();
      const { left, top, width } = roof.getBoundingClientRect();
      pilot.style.setProperty("--dock-x", left + "px");
      pilot.style.setProperty("--dock-y", top + "px");
      pilot.style.setProperty("--dock-size", width + "px");
      root.dataset.launch = "dock";
      exit = window.setTimeout(finish, 660);
    };
    const sync = () => {
      if (root.dataset.launch === "dock") finish();
    };
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync);
    const launch = async () => {
      await document.fonts.ready;
      if (cancelled || !root.dataset.launch) return;
      exit = window.setTimeout(
        () => {
          if (!root.dataset.launch) return;
          root.dataset.launch = "fly";
          exit = window.setTimeout(dock, 960);
        },
        Math.max(0, 740 - (performance.now() - boot)),
      );
    };
    if (document.readyState === "complete") launch();
    else window.addEventListener("load", launch, { once: true });
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Tab") finish();
    }
    window.addEventListener("keydown", key);
    motion.addEventListener("change", finish);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync);
      clearTimeout(exit);
      motion.removeEventListener("change", finish);
      window.removeEventListener("keydown", key);
      window.removeEventListener("load", launch);
    };
  }, []);
  return (
    <div
      className="launch"
      role="status"
      aria-label="Loading portfolio"
      onClick={finish}
    >
      <div className="stardust" aria-hidden="true">
        {Array.from({ length: 64 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 101) + "%",
              top: ((i * i + 37 * i) % 107) + "%",
              animationDelay: -i * 0.21 + "s",
              opacity: (3 + (i % 7)) / 10,
            }}
          />
        ))}
      </div>
      <div className="pilot" aria-hidden="true">
        <div className="shell-piece" />
        <div className="capsule">
          <svg
            viewBox="0 0 24 44"
            className="exhaust"
            shapeRendering="crispEdges"
          >
            <path
              fill="#ff5531"
              d="M5 0H19V6H22V16H20V23H17V31H14V38H12V43H10V35H8V29H5V21H2V13H4V6H5Z"
            />
            <path
              fill="#ffb331"
              d="M7 0H17V6H19V15H17V20H14V28H12V33H10V26H8V20H6V14H5V8H7Z"
            />
            <path
              fill="#fff5b8"
              d="M9 0H15V5H17V11H15V16H13V22H11V18H9V12H7V6H9Z"
            />
            <path
              fill="#ffaf34"
              d="M0 23H2V28H0ZM21 32H23V36H21ZM5 38H7V41H5Z"
            />
          </svg>
          <div className="helmet" />
        </div>
      </div>
      <div className="launch-label">
        Loading
        <span />
      </div>
      <button type="button" className="launch-skip" aria-label="Skip intro">
        Skip <ArrowRight size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
