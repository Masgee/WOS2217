"use client";

import { useEffect, useState } from "react";

/**
 * Shows an instant in the visitor's own time zone. The server renders the
 * UTC fallback; the client swaps in the local format after hydration.
 */
export function LocalTime({ iso, fallback, withZone = true }: { iso: string; fallback: string; withZone?: boolean }) {
  const [text, setText] = useState(fallback);

  useEffect(() => {
    setText(
      new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        ...(withZone ? { timeZoneName: "short" } : {}),
      }).format(new Date(iso)),
    );
  }, [iso, withZone]);

  return <time dateTime={iso} title={fallback}>{text}</time>;
}

/** Live clock showing current server (UTC) time — the time zone the game uses. */
export function UtcClock() {
  const [now, setNow] = useState<string>("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{now} UTC</span>;
}
