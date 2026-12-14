"use client";
import { useContext } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Sky from "../components/Sky";
import { Theme } from "../components/Shell";
export default function Home() {
  const { night, time, toggle } = useContext(Theme);
  return (
    <main className="home">
      <div className="scene" aria-hidden="true">
        <div className="city">
          <div className="clouds" />
          <Sky night={night} />
          <div className="skyline" />
          <div className="lights" />
        </div>
      </div>
      <div className="intro text-center">
        <button
          className="clock mono"
          onClick={toggle}
          aria-label="Toggle daylight and night"
        >
          <i />
          Dhaka, BD <span>{time || "--:--"}</span>
        </button>
        <h1>
          <span>Toshin</span> <span>B. Azad</span>
        </h1>
        <p>Software Developer &amp; Entrepreneur</p>
        <Link className="pill" href="/work">
          View my work <ArrowDown size={18} />
        </Link>
      </div>
      <Link
        href="/work/pixel-toshin"
        className="rooftop"
        aria-label="Play with Pixel Toshin"
      >
        <span className="sprite" />
      </Link>
      <div className="sky-controls flex justify-between items-center">
        <span className="mono">{night ? "Night" : "Daylight"}</span>
        <button className="flex gap-2 items-center" onClick={toggle}>
          See {night ? "daylight" : "night"} <ArrowUpRight size={17} />
        </button>
      </div>
    </main>
  );
}
