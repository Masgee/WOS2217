"use client";

import { useState } from "react";

const EXTS = [".png", ".jpeg", ".jpg", ".webp"];

/**
 * Displays the alliance's uploaded logo from /public/heroes/<TAG>.png
 * (supporting .png/.jpeg/.jpg/.webp), falling back to the Shield Crest if missing.
 */
export function AllianceLogo({
  tag,
  className = "",
}: {
  tag: string;
  className?: string;
}) {
  const clean = tag.trim().toUpperCase();
  const [attempt, setAttempt] = useState(0);
  const src = attempt < EXTS.length ? `/heroes/${clean}${EXTS[attempt]}` : null;

  if (!src) {
    return (
      <div className={`alliance-card__tag ${className}`.trim()} aria-hidden="true">
        {clean}
      </div>
    );
  }

  return (
    <div className={`alliance-logo-frame ${className}`.trim()} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={`${clean} logo`} onError={() => setAttempt((a) => a + 1)} />
    </div>
  );
}
