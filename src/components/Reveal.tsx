"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Scroll-reveal wrapper using IntersectionObserver.
 * Animates sections smoothly from below, left, or right when scrolled into view.
 */
export function Reveal({
  children,
  direction = "up",
  delayMs = 0,
  className = "",
  style,
}: {
  children: React.ReactNode;
  direction?: "up" | "down" | "left" | "right";
  delayMs?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal reveal--${direction} ${visible ? "is-visible" : ""} ${className}`.trim()}
      style={{ ...(delayMs ? { transitionDelay: `${delayMs}ms` } : {}), ...style }}
    >
      {children}
    </div>
  );
}
