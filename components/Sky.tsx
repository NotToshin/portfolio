"use client";
import { useEffect, useRef } from "react";

// A single low-resolution canvas sits between the gradient sky and the city.
export default function Sky({ night }: { night: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0,
      t = 0;
    function box(x: number, y: number, w: number, h: number, color: string) {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    }
    function orb(x: number, y: number, r: number, color: string) {
      for (let dy = -r; dy <= r; dy++) {
        const half = Math.round(Math.sqrt(r * r - dy * dy));
        box(x - half, y + dy, half * 2 + 1, 1, color);
      }
    }
    function draw() {
      c.clearRect(0, 0, 720, 300);
      const span = Math.min(360, (innerWidth * 360) / canvas.clientWidth);
      const sunX = 360 + span * 0.37 + Math.sin(t * 0.14) * 6,
        sunY = 145 + Math.cos(t * 0.21) * 7;
      if (night)
        for (let i = 0; i < 120; i++) {
          const x = (i * 137.13) % 718,
            y = 61 + ((i * i * 1.91) % 118);
          if (Math.abs(x - sunX) < 29 && Math.abs(y - sunY) < 30) continue;
          c.globalAlpha = 0.58 + 0.4 * Math.sin(t * (1 + (i % 4) * 0.3) + i);
          box(x, y, 1, 1, "#fff8de");
          if (i % 13 === 0) {
            box(x - 1, y, 3, 1, "#fff5da");
            box(x, y - 1, 1, 3, "#ffffff");
          }
        }
      c.globalAlpha = 1;
      orb(sunX, sunY, 26, night ? "#fff4c3" : "#fffbe2");
      if (night) {
        c.globalCompositeOperation = "destination-out";
        orb(sunX - 11, sunY - 10, 25, "black");
        c.globalCompositeOperation = "source-over";
      } else
        for (const [i, x0, y0] of [
          [0, 216, 106],
          [1, 228, 112],
          [2, 236, 103],
          [3, 553, 86],
          [4, 567, 81],
          [5, 579, 86],
          [6, 410, 144],
        ]) {
          const x = ((x0 + t * (i < 3 ? 6 : 9)) % 740) - 10,
            y = y0 + 3 * Math.sin(t * 1.5 + i);
          for (let j = -4; j <= 4; j++)
            box(
              x + j,
              y - Math.abs(j) * (0.35 + 0.48 * Math.sin(t * 6 + i)),
              1,
              1,
              "#534265",
            );
        }
      // Anchor the pole inside the visible crop at phone and tablet widths.
      const pole = 360 + Math.min(244, span * 0.68, span - 47);
      box(pole, 94, 2, 120, night ? "#191735" : "#393459");
      for (let i = 0; i < 42; i++) {
        const y = 96 + Math.round((1 + i / 21) * Math.sin(i * 0.19 - t * 3));
        box(pole + 2 + i, y, 1, 24, night ? "#125453" : "#12806d");
        if (Math.abs(i - 18) <= 8) {
          let h = Math.round(Math.sqrt(64 - (i - 18) ** 2));
          box(pole + 2 + i, y + 12 - h, 1, h * 2 + 1, "#ee4b4f");
        }
      }
    }
    function loop(now: number) {
      if (now - last >= 62) {
        t = now / 1000;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(loop);
    }
    function start() {
      cancelAnimationFrame(frame);
      draw();
      if (!motion.matches && !document.hidden)
        frame = requestAnimationFrame(loop);
    }
    const resize = new ResizeObserver(draw);
    resize.observe(canvas);
    motion.addEventListener("change", start);
    document.addEventListener("visibilitychange", start);
    start();
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", start);
      resize.disconnect();
      document.removeEventListener("visibilitychange", start);
    };
  }, [night]);
  return <canvas ref={ref} width={720} height={300} />;
}
