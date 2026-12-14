"use client";
import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";

const sizes = {
  h1: "text-[clamp(44px,6.6vw,110px)] tracking-[-.065em] leading-[1.08]",
  h2: "text-[clamp(23px,2.35vw,40px)] tracking-[-.045em] leading-[1.18]",
  h3: "text-[clamp(19px,1.85vw,30px)] tracking-[-.035em] leading-tight",
};
type Props = {
  as?: keyof typeof sizes;
  children: string;
  className?: string;
  href?: string;
  icon?: ReactNode;
};

export default function Heading({
  as: Tag = "h2",
  children,
  className = "",
  href,
  icon,
}: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const heading = ref.current!;
    if (!("IntersectionObserver" in window)) return;
    heading.dataset.waiting = "true";
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        delete heading.dataset.waiting;
        observer.disconnect();
      }
    });
    observer.observe(heading);
    return () => observer.disconnect();
  }, []);
  const label = children.replaceAll("\n", " ");
  const step = Math.min(42, 430 / label.length);
  let index = 0;
  const content = (
    <>
      <span className="lettering" aria-hidden="true">
        {children.split("\n").map((line, i) => (
          <span className="phrase" key={i}>
            {i > 0 && " "}
            {line.split(" ").map((word, j) => (
              <span key={j}>
                {j > 0 && " "}
                <span className="inline-block whitespace-nowrap">
                  {Array.from(word).map((char) => (
                    <span
                      key={index}
                      className="glyph inline-block"
                      style={{
                        animationDelay: Math.round(step * index++) + "ms",
                      }}
                    >
                      {char}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
      {icon}
    </>
  );
  return (
    <Tag
      ref={ref}
      aria-label={href ? undefined : label}
      className={`heading font-semibold transition-colors duration-300 ${sizes[Tag]} ${className}`}
    >
      {href ? (
        <Link href={href} aria-label={label}>
          {content}
        </Link>
      ) : (
        content
      )}
    </Tag>
  );
}
