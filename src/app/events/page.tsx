import type { Metadata } from "next";
import { getUpcomingEvents } from "@/lib/queries";
import { eventCategories } from "@/lib/site";
import { PageHero } from "@/components/PageHero";
import { UtcClock } from "@/components/LocalTime";
import { Reveal } from "@/components/Reveal";
import { EventsBoard, type BoardEvent } from "@/components/EventsBoard";

export const metadata: Metadata = { title: "Events" };
export const revalidate = 60;

export default async function EventsPage() {
  const events = await getUpcomingEvents();
  const categories = Object.entries(eventCategories).map(([key, meta]) => ({
    key,
    label: meta.label,
    color: meta.color,
  }));

  const boardEvents: BoardEvent[] = events.map((e) => ({
    id: e.id,
    title: e.title,
    category: e.category,
    nextAtIso: e.nextAt.toISOString(),
    durationMin: e.durationMin,
    recurrence: e.recurrence,
    live: e.live,
    allianceTag: e.alliance?.tag ?? null,
    allianceColor: e.alliance?.bannerColor ?? null,
  }));

  return (
    <>
      <PageHero eyebrow="Schedule" title="Event Calendar">
        All times are shown in your local time zone automatically. Game reset and event schedules run on UTC.
      </PageHero>

      <section className="section">
        <div className="container stack" style={{ ["--stack-gap" as string]: "1.5rem" }}>
          <Reveal direction="down">
            <p className="card cluster" style={{ justifyContent: "space-between" }}>
              <span>Current state time</span>
              <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem" }}><UtcClock /></strong>
            </p>
          </Reveal>

          <EventsBoard events={boardEvents} categories={categories} />
        </div>
      </section>
    </>
  );
}
