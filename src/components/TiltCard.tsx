"use client";

import { useRef } from "react";

/**
 * 3D interactive card: whichever corner or edge the cursor hovers over
 * presses smoothly inward, with a subtle cursor-tracking highlight.
 */
export function TiltCard({
  children,
  className = "",
  maxDeg = 9,
  ariaLabelledBy,
}: {
  children: React.ReactNode;
  className?: string;
  maxDeg?: number;
  ariaLabelledBy?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  function onPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const nx = px - 0.5; // -0.5 left .. +0.5 right
    const ny = py - 0.5; // -0.5 top .. +0.5 bottom

    // Positive rotateY presses right edge inward; negative rotateX presses top edge inward.
    const rx = (-ny * 2 * maxDeg).toFixed(2);
    const ry = (nx * 2 * maxDeg).toFixed(2);

    el.style.setProperty("--rx", `${rx}deg`);
    el.style.setProperty("--ry", `${ry}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  }

  function onPointerLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  return (
    <aside
      ref={ref}
      aria-labelledby={ariaLabelledBy}
      className={`tilt-card ${className}`.trim()}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </aside>
  );
}
