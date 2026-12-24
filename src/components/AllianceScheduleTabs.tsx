"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDuration, formatUtc } from "@/lib/format";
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

const STORAGE_KEY = "s2217:preferred-alliance";

/**
 * Interactive tab switcher for the 5 main alliances' events on the Home page.
 * Remembers the visitor's last chosen alliance in localStorage.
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
  const [selected, setSelected] = useState<string>("ALL");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && (saved === "ALL" || alliances.some((a) => a.tag === saved))) {
        setSelected(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, [alliances]);

  function choose(tag: string) {
    setSelected(tag);
    try {
      window.localStorage.setItem(STORAGE_KEY, tag);
    } catch {
      // ignore storage errors
    }
  }

  const activeAlliance = alliances.find((a) => a.tag === selected) ?? null;
  const visible = selected === "ALL" ? events : events.filter((e) => e.allianceTag === selected);

  return (
    <div className="stack" style={{ ["--stack-gap" as string]: "1.25rem" }}>
      <div className="alliance-tabs" role="tablist" aria-label="Filter alliance schedule">
        <button
          type="button"
          role="tab"
          aria-selected={selected === "ALL"}
          className={`alliance-tab ${selected === "ALL" ? "is-active" : ""}`}
          onClick={() => choose("ALL")}
        >
          {labels.all} ({alliances.length})
        </button>
        {alliances.map((a) => (
          <button
            key={a.tag}
            type="button"
            role="tab"
            aria-selected={selected === a.tag}
            className={`alliance-tab ${selected === a.tag ? "is-active" : ""}`}
            style={{ ["--tab-accent" as string]: a.bannerColor }}
            onClick={() => choose(a.tag)}
          >
            <span className="alliance-tab__dot" aria-hidden="true" />
            [{a.tag}]
          </button>
        ))}
      </div>

      <div role="tabpanel" aria-live="polite">
        {visible.length ? (
          <ul className="event-list">
            {visible.map((e) => (
              <li key={e.id} className="event-item" style={{ ["--accent" as string]: e.allianceColor }}>
                <div className="event-item__date" aria-hidden="true">
                  <span className="event-item__day">{e.day}</span>
                  <span className="event-item__month">{e.month}</span>
                </div>
                <div>
                  <h3>{e.title}</h3>
                  <p className="muted text-sm">
                    <LocalTime iso={e.nextAtIso} fallback={formatUtc(new Date(e.nextAtIso))} /> · {formatDuration(e.durationMin)}
                    {e.recurrence !== "none" ? ` · ${common.repeats} ${e.recurrence}` : ""}
                  </p>
                  {e.description ? <p className="text-sm" style={{ marginBlockStart: "0.25rem" }}>{e.description}</p> : null}
                </div>
                <div className="cluster" style={{ ["--cluster-gap" as string]: "0.4rem" }}>
                  {e.live ? <span className="badge badge--fire">{common.live}</span> : null}
                  <Link
                    href={`/alliances/${e.allianceTag}`}
                    className="badge"
                    style={{ ["--badge" as string]: e.allianceColor, textDecoration: "none" }}
                  >
                    [{e.allianceTag}]
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">{labels.empty}</p>
        )}
      </div>

      {activeAlliance ? (
        <div className="cluster" style={{ justifyContent: "space-between" }}>
          <span className="muted text-sm">
            {labels.viewing} <strong>[{activeAlliance.tag}] {activeAlliance.name}</strong> {labels.scheduleSaved}
          </span>
          <Link href={`/alliances/${activeAlliance.tag}`} className="btn btn--ghost" style={{ minBlockSize: "40px", paddingBlock: "0.4rem" }}>
            {labels.openHub} [{activeAlliance.tag}]{labels.hubWord ? ` ${labels.hubWord}` : ""} <Icon name="arrow" size={16} />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
