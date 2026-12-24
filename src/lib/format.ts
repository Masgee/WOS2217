/** Format power stored in millions: 4820 -> "4.82B", 950 -> "950M". */
export function formatPower(powerM: number): string {
  if (powerM >= 1000) return `${(powerM / 1000).toFixed(2)}B`;
  return `${Math.round(powerM)}M`;
}

/** Format a date as a stable UTC string (server-rendered, no hydration mismatch). */
export function formatUtc(date: Date, withTime = true): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" } : {}),
  }).format(date) + (withTime ? " UTC" : "");
}

export function formatDuration(min: number): string {
  if (min >= 1440 && min % 1440 === 0) return `${min / 1440}d`;
  if (min >= 60) return `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ""}`;
  return `${min}m`;
}

export function daysSince(date: Date): number {
  return Math.floor((Date.now() - date.getTime()) / 86_400_000);
}
