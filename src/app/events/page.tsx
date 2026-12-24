import type { Metadata } from "next";
import { getUpcomingEvents } from "@/lib/queries";
import { eventCategories } from "@/lib/site";
import { PageHero } from "@/components/PageHero";
import { EventItem } from "@/components/EventItem";
import { UtcClock } from "@/components/LocalTime";

export const metadata: Metadata = { title: "Events" };
export const revalidate = 60;

export default async function EventsPage() {
  const events = await getUpcomingEvents();
  const groups = Object.entries(eventCategories)
    .map(([key, meta]) => ({ key, ...meta, items: events.filter((e) => e.category === key) }))
    .filter((g) => g.items.length);

  return (
    <>
      <PageHero eyebrow="Schedule" title="Event Calendar">
        All times are shown in your local time zone automatically. Game reset and event schedules run on UTC.
      </PageHero>

      <section className="section">
        <div className="container stack" style={{ ["--stack-gap" as string]: "2.5rem" }}>
          <p className="card cluster" style={{ justifyContent: "space-between" }}>
            <span>Current state time</span>
            <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem" }}><UtcClock /></strong>
          </p>

          {groups.length ? (
            groups.map((g) => (
              <section key={g.key} aria-labelledby={`cat-${g.key}`}>
                <h2 id={`cat-${g.key}`} style={{ fontSize: "var(--fs-h3)", marginBlockEnd: "1rem", color: g.color }}>{g.label}</h2>
                <ul className="event-list">{g.items.map((e) => <EventItem key={e.id} event={e} />)}</ul>
              </section>
            ))
          ) : (
            <p className="empty">No upcoming events scheduled.</p>
          )}
        </div>
      </section>
    </>
  );
}
