"use client";

import { useEffect, useState } from "react";

type Parts = { d: number; h: number; m: number; s: number };

function diff(target: number): Parts | null {
  const ms = target - Date.now();
  if (ms <= 0) return null;
  const total = Math.floor(ms / 1000);
  return { d: Math.floor(total / 86400), h: Math.floor((total % 86400) / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
}

/** Live countdown to an absolute instant. Renders placeholders on the server to avoid hydration mismatch. */
export function Countdown({
  target,
  liveLabel = "Live now",
  unitLabels = { d: "Days", h: "Hours", m: "Min", s: "Sec" },
}: {
  target: string;
  liveLabel?: string;
  unitLabels?: { d: string; h: string; m: string; s: string };
}) {
  const targetMs = new Date(target).getTime();
  const [parts, setParts] = useState<Parts | null | undefined>(undefined);

  useEffect(() => {
    setParts(diff(targetMs));
    const id = setInterval(() => setParts(diff(targetMs)), 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  if (parts === null) {
    return <p className="badge badge--fire" role="status">{liveLabel}</p>;
  }

  const units: [keyof Parts, string][] = [["d", unitLabels.d], ["h", unitLabels.h], ["m", unitLabels.m], ["s", unitLabels.s]];
  return (
    <div className="countdown" role="timer" aria-label="Time remaining">
      {units.map(([k, label]) => (
        <div key={k} className="countdown__unit">
          <span className="countdown__value">{parts ? String(parts[k]).padStart(2, "0") : "--"}</span>
          <span className="countdown__label">{label}</span>
        </div>
      ))}
    </div>
  );
}
