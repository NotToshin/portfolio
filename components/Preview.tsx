import { useEffect, useRef } from "react";
import { Catalog, Outfit } from "../game/catalog";
import { strip } from "../game/render";
export function Preview({
  catalog,
  outfit,
  head = false,
}: {
  catalog: Catalog;
  outfit: Outfit;
  head?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let active = true;
    strip(catalog, outfit, "idle").then((image) => {
      if (!active) return;
      ref.current!.dataset.ready = "true";
      const ctx = ref.current!.getContext("2d")!;
      ctx.clearRect(0, 0, 128, 128);
      if (head) ctx.drawImage(image, 27, 0, 74, 72, 0, 0, 74, 72);
      else ctx.drawImage(image, 0, 0);
    });
    return () => {
      active = false;
    };
  }, [catalog, outfit, head]);
  return <canvas width={head ? 74 : 128} height={head ? 72 : 128} ref={ref} />;
}
