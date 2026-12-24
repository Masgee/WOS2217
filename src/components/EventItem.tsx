import type { UpcomingEvent } from "@/lib/queries";
import { eventCategories } from "@/lib/site";
import { formatDuration, formatUtc } from "@/lib/format";
import { LocalTime } from "./LocalTime";

export function EventItem({ event }: { event: UpcomingEvent }) {
  const cat = eventCategories[event.category] ?? eventCategories.other;
  const d = event.nextAt;
  return (
    <li className="event-item" style={{ ["--accent" as string]: cat.color }}>
      <div className="event-item__date" aria-hidden="true">
        <span className="event-item__day">{d.getUTCDate()}</span>
        <span className="event-item__month">{d.toLocaleString("en", { month: "short", timeZone: "UTC" })}</span>
      </div>
      <div>
        <h3>{event.title}</h3>
        <p className="muted text-sm">
          <LocalTime iso={d.toISOString()} fallback={formatUtc(d)} /> · {formatDuration(event.durationMin)}
          {event.alliance ? ` · [${event.alliance.tag}]` : ""}
          {event.recurrence !== "none" ? ` · repeats ${event.recurrence}` : ""}
        </p>
        {event.description ? <p className="text-sm" style={{ marginBlockStart: "0.25rem" }}>{event.description}</p> : null}
      </div>
      <div className="cluster" style={{ ["--cluster-gap" as string]: "0.4rem" }}>
        {event.live ? <span className="badge badge--fire">Live</span> : null}
        <span className="badge" style={{ ["--badge" as string]: cat.color }}>{cat.label}</span>
      </div>
    </li>
  );
}
