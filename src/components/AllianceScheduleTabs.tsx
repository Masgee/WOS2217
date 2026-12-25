"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatDuration, formatUtc } from "@/lib/format";
import { AllianceLogo } from "./AllianceLogo";
import { LocalTime } from "./LocalTime";
import { Icon } from "./Icon";

export type TabAlliance = {
  id: number;
  tag: string;
  name: string;
  bannerColor: string;
};

export type TabEvent = {
  id: number;
  title: string;
  nextAtIso: string;
  day: number;
  month: string;
  durationMin: number;
  recurrence: string;
  description: string | null;
  live: boolean;
  allianceTag: string;
  allianceColor: string;
};

type EventCategory = {
  key: string;
  label: string;
  code: string;
  accent: string;
  items: TabEvent[];
};

function groupEvents(items: TabEvent[]): EventCategory[] {
  const groups: Record<string, EventCategory> = {
    bear: { key: "bear", label: "Bear Trap", code: "BT", accent: "#ff7a3c", items: [] },
    canyon: { key: "canyon", label: "Canyon Clash", code: "CC", accent: "#47b5ff", items: [] },
    foundry: { key: "foundry", label: "Foundry Battle", code: "FB", accent: "#f6c453", items: [] },
    other: { key: "other", label: "Other Events", code: "EV", accent: "#a88bfa", items: [] },
  };

  for (const ev of items) {
    const t = ev.title.toLowerCase();
    if (t.includes("bear")) groups.bear.items.push(ev);
    else if (t.includes("canyon")) groups.canyon.items.push(ev);
    else if (t.includes("foundry")) groups.foundry.items.push(ev);
    else groups.other.items.push(ev);
  }

  return Object.values(groups).filter((g) => g.items.length > 0);
}

function getSlotLabel(title: string, key: string): string {
  if (key === "bear") return title.replace(/^Bear Trap\s*/i, "Trap ");
  if (key === "canyon") return title.replace(/^Canyon Clash\s*[–-]\s*/i, "");
  if (key === "foundry") return title.replace(/^Foundry Battle\s*[–-]\s*/i, "");
  return title;
}

/**
 * Left: Vertical 5-alliance list.
 * Right: Appears on hover/click as 1 Tactical Bento Card with 3 mini-boxes side-by-side.
 */
export function AllianceScheduleTabs({
  alliances,
  events,
  labels = {
    all: "All",
    viewing: "Viewing",
    scheduleSaved: "schedule (saved on this device).",
    openHub: "Open",
    hubWord: "hub",
    empty: "No upcoming events scheduled yet.",
  },
  common = { live: "Live", repeats: "repeats" },
}: {
  alliances: TabAlliance[];
  events: TabEvent[];
  labels?: { all: string; viewing: string; scheduleSaved: string; openHub: string; hubWord: string; empty: string };
  common?: { live: string; repeats: string };
}) {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);
  const splitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (splitRef.current && !splitRef.current.contains(e.target as Node)) {
        setActiveTag(null);
        setPinned(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveTag(null);
        setPinned(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  function handleClick(tag: string) {
    if (activeTag === tag && pinned) {
      setActiveTag(null);
      setPinned(false);
    } else {
      setActiveTag(tag);
      setPinned(true);
    }
  }

  function handleHover(tag: string) {
    if (typeof window !== "undefined" && !window.matchMedia("(hover: hover)").matches) return;
    if (!pinned) setActiveTag(tag);
  }

  function handleLeaveSplit() {
    if (!pinned) setActiveTag(null);
  }

  const active = activeTag ? alliances.find((a) => a.tag === activeTag) ?? null : null;
  const activeEvents = active ? events.filter((e) => e.allianceTag === active.tag) : [];
  const categories = groupEvents(activeEvents);
  const nextEventId = activeEvents[0]?.id ?? null;

  return (
    <div ref={splitRef} className="sched-split" onMouseLeave={handleLeaveSplit}>
      {/* Left: 5 alliances stacked vertically */}
      <div className="sched-rail" role="tablist" aria-label="Select alliance schedule">
        {alliances.map((a) => {
          const next = events.find((e) => e.allianceTag === a.tag);
          const isOpen = active?.tag === a.tag;
          return (
            <button
              key={a.tag}
              type="button"
              role="tab"
              aria-selected={isOpen}
              aria-expanded={isOpen}
              className={`sched-card ${isOpen ? "is-active" : ""}`}
              style={{ ["--banner" as string]: a.bannerColor }}
              onClick={() => handleClick(a.tag)}
              onMouseEnter={() => handleHover(a.tag)}
            >
              <AllianceLogo tag={a.tag} className="sched-card__logo" />
              <div className="sched-card__meta" style={{ flex: 1 }}>
                <strong>[{a.tag}] {a.name}</strong>
                <span className="muted text-sm">
                  {next ? (
                    <>
                      {next.title} · <LocalTime iso={next.nextAtIso} fallback={formatUtc(new Date(next.nextAtIso))} withZone={false} />
                    </>
                  ) : (
                    "—"
                  )}
                </span>
              </div>
              <span className="sched-card__chev" aria-hidden="true">›</span>
            </button>
          );
        })}
      </div>

      {/* Right: Timeline Node Card (appears on hover or click) */}
      {active ? (
        <div
          key={active.tag}
          className="sched-tl-card card"
          role="tabpanel"
          aria-live="polite"
          style={{ ["--panel-accent" as string]: active.bannerColor }}
        >
          <div className="sched-bento__header">
            <div className="cluster" style={{ ["--cluster-gap" as string]: "0.75rem" }}>
              <AllianceLogo tag={active.tag} className="sched-card__logo" />
              <div>
                <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem" }}>
                  [{active.tag}] {active.name}
                </strong>
                <div className="muted text-xs">
                  {activeEvents.length} scheduled events
                </div>
              </div>
            </div>
            <Link href={`/alliances/${active.tag}`} className="ticker-card__btn">
              {labels.openHub} [{active.tag}] <Icon name="arrow" size={14} />
            </Link>
          </div>

          {activeEvents.length ? (
            <ol className="sched-tl">
              {activeEvents.map((ev) => {
                const isNext = ev.id === nextEventId;
                const lower = ev.title.toLowerCase();
                const accent = lower.includes("bear")
                  ? "#ff7a3c"
                  : lower.includes("canyon")
                    ? "#47b5ff"
                    : lower.includes("foundry")
                      ? "#f6c453"
                      : "#a88bfa";
                return (
                  <li
                    key={ev.id}
                    className={`sched-tl__item ${isNext ? "is-next" : ""} ${ev.live ? "is-live" : ""}`}
                    style={{ ["--node-accent" as string]: accent }}
                  >
                    <span className="sched-tl__dot" aria-hidden="true" />
                    <div className="sched-tl__box">
                      <div className="sched-tl__left">
                        <span className="sched-tl__title">{ev.title}</span>
                        {ev.live ? (
                          <span className="badge badge--fire">{common.live}</span>
                        ) : isNext ? (
                          <span className="sched-bento__next" style={{ ["--cat-accent" as string]: accent }}>NEXT</span>
                        ) : null}
                      </div>
                      <span className="sched-tl__time muted">
                        <LocalTime iso={ev.nextAtIso} fallback={formatUtc(new Date(ev.nextAtIso))} /> · {formatDuration(ev.durationMin)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="muted text-sm">{labels.empty}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
