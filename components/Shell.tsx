"use client";
import usePageSlide from "./usePageSlide";
import PageMotion from "./PageMotion";
import Launch from "./Launch";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useState, useEffect, useRef } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { gsap } from "gsap";
const links = [
  ["/work", "Work"],
  ["/about", "About"],
  ["/experience", "Experience"],
  ["/resume", "Résumé"],
];
export const Theme = createContext({
  night: false,
  time: "",
  toggle: () => {},
});
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  hour: "2-digit",
  minute: "2-digit",
});
const reduced = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false),
    [night, setNight] = useState(false),
    [time, setTime] = useState("");
  const cursor = useRef<HTMLImageElement>(null),
    brand = useRef<HTMLImageElement>(null),
    menu = useRef<HTMLButtonElement>(null);
  const manual = useRef<boolean | null>(null);
  usePageSlide(path, open);
  function apply(value: boolean) {
    document.documentElement.dataset.theme = value ? "night" : "day";
    setNight(value);
  }
  function toggle() {
    manual.current = !night;
    apply(!night);
  }
  useEffect(() => {
    function tick() {
      const now = new Date(),
        hr = (now.getUTCHours() + 6) % 24;
      setTime(clock.format(now));
      apply(manual.current ?? (hr < 6 || hr >= 18));
    }
    tick();
    const timer = setInterval(tick, 15000);
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
    }
    window.addEventListener("keydown", close);
    const pointer = cursor.current!,
      logo = brand.current!;
    let reset: number;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced()) {
        hide();
        return;
      }
      pointer.style.display = "block";
      pointer.style.transform =
        "translate3d(" +
        Math.min(innerWidth - 34, e.clientX + 12) +
        "px," +
        Math.min(innerHeight - 34, e.clientY + 12) +
        "px,0)";
    };
    function hide() {
      pointer.style.display = "none";
    }
    function react(e: MouseEvent) {
      const happy = (e.target as Element).closest("[data-contact]");
      clearTimeout(reset);
      const avatar = document.querySelector(".contact-avatar");
      avatar?.classList.toggle("excited", !!happy);
      const change = (name: string) => {
        pointer.src = logo.src = "/people/" + name + ".png";
      };
      change(happy ? "happy" : "wink");
      reset = window.setTimeout(
        () => {
          change("head");
          avatar?.classList.remove("excited");
        },
        happy ? 1600 : 200,
      );
    }
    document.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", hide);
    document.addEventListener("click", react, true);
    function enter() {
      if (reduced()) return;
      gsap.fromTo(
        ".topbar > *",
        { y: -12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.055,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    }
    if (document.documentElement.dataset.launch)
      window.addEventListener("portfolio-ready", enter, { once: true });
    else enter();
    return () => {
      window.removeEventListener("portfolio-ready", enter);
      clearInterval(timer);
      clearTimeout(reset);
      window.removeEventListener("keydown", close);
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      document.removeEventListener("click", react, true);
    };
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [path]);
  return (
    <Theme.Provider value={{ night, time, toggle }}>
      <Launch />
      <a href="#content" className="skip">
        Skip to content
      </a>
      <header className="topbar flex items-center justify-between">
        <Link
          href="/"
          className="brand flex items-center"
          onClick={() => setOpen(false)}
        >
          <img
            ref={brand}
            className="pixel"
            alt=""
            src="/people/head.png"
            width="46"
            height="46"
          />
          Toshin
        </Link>
        <nav
          aria-label="Portfolio"
          id="navigation"
          className={open ? "expanded" : ""}
        >
          {links.map(([url, name]) => (
            <Link
              key={url}
              href={url}
              aria-current={
                path.startsWith(url) ||
                (url === "/experience" && path === "/skills")
                  ? "page"
                  : undefined
              }
              onClick={() => setOpen(false)}
            >
              {name}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            className="pill contact-pill"
            data-contact
            href="/contact"
            onClick={() => setOpen(false)}
          >
            Contact Toshin <ArrowUpRight size={18} />
          </Link>
          <button
            type="button"
            ref={menu}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="navigation"
            className="hamburger"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {open && (
        <button
          className="veil"
          aria-label="Dismiss menu"
          onClick={() => setOpen(false)}
        />
      )}
      <PageMotion key={path}>{children}</PageMotion>
      <img
        ref={cursor}
        alt=""
        src="/people/head.png"
        className="pointer pixel"
        width={32}
        height={32}
      />
    </Theme.Provider>
  );
}
