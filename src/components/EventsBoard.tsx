"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDuration, formatUtc } from "@/lib/format";
import { getWosEventsForDate, WOS_ROTATION, type WosIconKey, type WosRotationEvent } from "@/lib/wos-calendar";
import { LocalTime } from "./LocalTime";
import { AllianceLogo } from "./AllianceLogo";

export type BoardEvent = {
  id: number;
  title: string;
  category: string;
  nextAtIso: string;
  durationMin: number;
  recurrence: string;
  live: boolean;
  allianceTag: string | null;
  allianceColor: string | null;
};

type GroupDef = {
  key: string;
  label: string;
  color: string;
};

type EventBucket = {
  key: string;
  label: string;
  code: string;
  accent: string;
  items: BoardEvent[];
};

function EventGlyph({ kind, size = 14 }: { kind: WosIconKey; size?: number }) {
  switch (kind) {
    case "bear":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="6.5" cy="6.5" r="3" />
          <circle cx="17.5" cy="6.5" r="3" />
          <circle cx="12" cy="13.5" r="7.5" />
          <circle cx="9.5" cy="12" r="1.1" fill="#061024" />
          <circle cx="14.5" cy="12" r="1.1" fill="#061024" />
          <ellipse cx="12" cy="15.2" rx="2.3" ry="1.6" fill="#061024" />
        </svg>
      );
    case "cj":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case "cc":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z" />
        </svg>
      );
    case "foundry":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2c2 3 5 5 5 9a5 5 0 1 1-10 0c0-2 1-4 2.5-5.5C9.5 8 11 9 12 9c0-2.5 0-5 0-7z" />
        </svg>
      );
    case "sfc":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 18h18l-2-9-4 3-3-6-3 6-4-3-2 9z" />
        </svg>
      );
    case "ff":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12 2 19 9 12 22 5 9 12 2" />
        </svg>
      );
    case "fish":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s4-5 10-5 8 5 8 5-2 5-8 5-10-5-10-5z" />
          <path d="M20 12l3-3v6l-3-3z" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4M6 4h12v6a6 6 0 0 1-12 0V4zM9 20h6M12 16v4" />
        </svg>
      );
  }
}

function bucketEvents(events: BoardEvent[]): EventBucket[] {
  const buckets: Record<string, EventBucket> = {
    bear: { key: "bear", label: "Bear Trap", code: "BT", accent: "#ff7a3c", items: [] },
    canyon: { key: "canyon", label: "Canyon Clash", code: "CC", accent: "#47b5ff", items: [] },
    foundry: { key: "foundry", label: "Foundry Battle", code: "FB", accent: "#f6c453", items: [] },
    state: { key: "state", label: "State & Other Events", code: "SVS", accent: "#a88bfa", items: [] },
  };

  for (const ev of events) {
    const t = ev.title.toLowerCase();
    if (t.includes("bear")) buckets.bear.items.push(ev);
    else if (t.includes("canyon")) buckets.canyon.items.push(ev);
    else if (t.includes("foundry")) buckets.foundry.items.push(ev);
    else buckets.state.items.push(ev);
  }

  return Object.values(buckets).filter((b) => b.items.length > 0);
}

function occursOnDate(ev: BoardEvent, year: number, month: number, day: number): boolean {
  const base = new Date(ev.nextAtIso);
  const baseUtc = Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate());
  const targetUtc = Date.UTC(year, month, day);
  const diffDays = Math.round((targetUtc - baseUtc) / 86_400_000);
  if (diffDays < 0) return false;
  if (ev.recurrence === "daily") return true;
  if (ev.recurrence === "every2days") return diffDays % 2 === 0;
  if (ev.recurrence === "weekly") return diffDays % 7 === 0;
  if (ev.recurrence === "biweekly") return diffDays % 14 === 0;
  if (ev.recurrence === "monthly") return base.getUTCDate() === day;
  return diffDays === 0;
}

function buildGoogleCalUrl(title: string, startIso: string, durationMin: number, details: string): string {
  const start = new Date(startIso);
  const end = new Date(start.getTime() + durationMin * 60_000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `[State 2217] ${title}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function findNextWosDate(shortTitle: string, fromYear: number, fromMonth: number, fromDay: number) {
  const startUtc = Date.UTC(fromYear, fromMonth, fromDay);
  for (let i = 0; i < 35; i++) {
    const d = new Date(startUtc + i * 86_400_000);
    const list = getWosEventsForDate(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    if (list.some((w) => w.shortTitle === shortTitle)) {
      return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate() };
    }
  }
  return null;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const QUICK_HIGHLIGHTS = ["SFC / SvS", "CC", "Foundry", "CJ", "Frostfire", "Mancing"];

export function EventsBoard({
  events,
}: {
  events: BoardEvent[];
  categories?: GroupDef[];
}) {
  const now = new Date();
  const [view, setView] = useState<"calendar" | "accordion">("calendar");
  const [scope, setScope] = useState<"all" | "wos" | "alliance">("all");
  const [allianceFilter, setAllianceFilter] = useState<string>("all");
  const [highlightTitle, setHighlightTitle] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});
  const [copiedDay, setCopiedDay] = useState(false);

  const [cursor, setCursor] = useState<{ year: number; month: number }>({
    year: now.getUTCFullYear(),
    month: now.getUTCMonth(),
  });
  const [selectedDay, setSelectedDay] = useState<{ year: number; month: number; day: number }>({
    year: now.getUTCFullYear(),
    month: now.getUTCMonth(),
    day: now.getUTCDate(),
  });
  const [openKeys, setOpenKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const savedAlliance = localStorage.getItem("s2217_cal_alliance");
      if (savedAlliance) setAllianceFilter(savedAlliance);
      const savedMarks = localStorage.getItem("s2217_cal_bookmarks");
      if (savedMarks) setBookmarks(JSON.parse(savedMarks));
    } catch {
      // ignore
    }
  }, []);

  const allianceTags = useMemo(() => {
    const tags = new Set<string>();
    for (const e of events) if (e.allianceTag) tags.add(e.allianceTag);
    return Array.from(tags);
  }, [events]);

  const scopedAllianceEvents = useMemo(() => {
    if (allianceFilter === "all") return events;
    return events.filter((e) => e.allianceTag === allianceFilter);
  }, [events, allianceFilter]);

  const buckets = useMemo(() => bucketEvents(scopedAllianceEvents), [scopedAllianceEvents]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(cursor.year, cursor.month, 1));
    const startOffset = (firstDay.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(cursor.year, cursor.month + 1, 0)).getUTCDate();
    const cells: Array<{ day: number | null }> = [];
    for (let i = 0; i < startOffset; i++) cells.push({ day: null });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d });
    while (cells.length % 7 !== 0) cells.push({ day: null });
    return cells;
  }, [cursor]);

  function selectAlliance(tag: string) {
    setAllianceFilter(tag);
    try {
      localStorage.setItem("s2217_cal_alliance", tag);
    } catch {
      // ignore
    }
  }

  function toggleBookmark(key: string) {
    setBookmarks((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem("s2217_cal_bookmarks", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function shiftMonth(delta: number) {
    const next = new Date(Date.UTC(cursor.year, cursor.month + delta, 1));
    setCursor({ year: next.getUTCFullYear(), month: next.getUTCMonth() });
  }

  function jumpToday() {
    const t = new Date();
    setCursor({ year: t.getUTCFullYear(), month: t.getUTCMonth() });
    setSelectedDay({ year: t.getUTCFullYear(), month: t.getUTCMonth(), day: t.getUTCDate() });
  }

  function jumpToWosEvent(shortTitle: string) {
    if (highlightTitle === shortTitle) {
      setHighlightTitle(null);
      return;
    }
    setHighlightTitle(shortTitle);
    const next = findNextWosDate(shortTitle, now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    if (next) {
      setCursor({ year: next.year, month: next.month });
      setSelectedDay(next);
    }
  }

  const selectedDateKey = `${selectedDay.year}-${selectedDay.month + 1}-${selectedDay.day}`;

  const selectedWos = useMemo(
    () => (scope === "alliance" ? [] : getWosEventsForDate(selectedDay.year, selectedDay.month, selectedDay.day)),
    [scope, selectedDay]
  );

  const selectedAlliance = useMemo(
    () =>
      scope === "wos"
        ? []
        : scopedAllianceEvents.filter((ev) => occursOnDate(ev, selectedDay.year, selectedDay.month, selectedDay.day)),
    [scope, scopedAllianceEvents, selectedDay]
  );

  async function copyDaySchedule() {
    const header = `📅 State 2217 — ${selectedDay.day} ${MONTHS[selectedDay.month]} ${selectedDay.year}`;
    const wosLines = selectedWos.map((w) => `• [WOS] ${w.title}`);
    const allLines = selectedAlliance.map((ev) => {
      const tag = ev.allianceTag ? `[${ev.allianceTag}] ` : "";
      const time = formatUtc(new Date(ev.nextAtIso));
      return `• ${tag}${ev.title} — ${time} (${formatDuration(ev.durationMin)})`;
    });
    const text = [header, ...wosLines, ...allLines].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDay(true);
      setTimeout(() => setCopiedDay(false), 1800);
    } catch {
      // ignore
    }
  }

  function handleDayKeyDown(e: React.KeyboardEvent, dayNum: number) {
    const delta =
      e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "ArrowDown" ? 7 : e.key === "ArrowUp" ? -7 : 0;
    if (!delta) return;
    e.preventDefault();
    const target = new Date(Date.UTC(cursor.year, cursor.month, dayNum + delta));
    setCursor({ year: target.getUTCFullYear(), month: target.getUTCMonth() });
    setSelectedDay({ year: target.getUTCFullYear(), month: target.getUTCMonth(), day: target.getUTCDate() });
  }

  return (
    <div className="dcal-wrap">
      {/* Top Bar: View Mode + Alliance Filter */}
      <div className="dcal-toolbar">
        <div className="eboard__pills" role="tablist" aria-label="Events view mode">
          <button
            type="button"
            role="tab"
            aria-selected={view === "calendar"}
            className={`eboard__pill ${view === "calendar" ? "is-active" : ""}`}
            onClick={() => setView("calendar")}
          >
            Digital Calendar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "accordion"}
            className={`eboard__pill ${view === "accordion" ? "is-active" : ""}`}
            onClick={() => setView("accordion")}
          >
            Alliance Categories ({buckets.length})
          </button>
        </div>

        <div className="eboard__pills" role="group" aria-label="Alliance filter">
          <button
            type="button"
            className={`eboard__pill ${allianceFilter === "all" ? "is-active" : ""}`}
            onClick={() => selectAlliance("all")}
          >
            All Alliances
          </button>
          {allianceTags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`eboard__pill ${allianceFilter === tag ? "is-active" : ""}`}
              onClick={() => selectAlliance(tag)}
            >
              [{tag}]
            </button>
          ))}
        </div>
      </div>

      {view === "calendar" ? (
        <>
          {/* Quick-Jump & Legend Bar */}
          <div className="dcal-quick">
            <div className="eboard__pills" role="group" aria-label="Calendar scope">
              <button
                type="button"
                className={`eboard__pill ${scope === "all" ? "is-active" : ""}`}
                onClick={() => setScope("all")}
              >
                All
              </button>
              <button
                type="button"
                className={`eboard__pill ${scope === "wos" ? "is-active" : ""}`}
                onClick={() => setScope("wos")}
              >
                WOS Only
              </button>
              <button
                type="button"
                className={`eboard__pill ${scope === "alliance" ? "is-active" : ""}`}
                onClick={() => setScope("alliance")}
              >
                Alliance Only
              </button>
            </div>

            <div className="dcal-jump" role="group" aria-label="Quick jump to WOS event">
              <span className="muted text-xs">Find:</span>
              {QUICK_HIGHLIGHTS.map((name) => {
                const meta = WOS_ROTATION.find((w) => w.shortTitle === name);
                const isOn = highlightTitle === name;
                return (
                  <button
                    key={name}
                    type="button"
                    className={`dcal-jump__pill ${isOn ? "is-active" : ""}`}
                    style={{ ["--jump-color" as string]: meta?.color ?? "#47b5ff" }}
                    onClick={() => jumpToWosEvent(name)}
                  >
                    {meta ? <EventGlyph kind={meta.icon} size={12} /> : null}
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* FULL-WIDTH BIG DIGITAL CALENDAR */}
          <div className="dcal dcal--full card">
            <div className="dcal__head">
              <strong className="dcal__month">
                {MONTHS[cursor.month]} {cursor.year}
              </strong>
              <div className="dcal__nav">
                <button type="button" className="dcal__btn" onClick={() => shiftMonth(-1)} aria-label="Previous month">
                  ‹
                </button>
                <button type="button" className="dcal__btn dcal__btn--today" onClick={jumpToday}>
                  Today
                </button>
                <button type="button" className="dcal__btn" onClick={() => shiftMonth(1)} aria-label="Next month">
                  ›
                </button>
              </div>
            </div>

            <div className="dcal__weekdays">
              {WEEKDAYS.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>

            <div className="dcal__grid">
              {calendarCells.map((cell, idx) => {
                if (!cell.day) return <div key={`empty-${idx}`} className="dcal__cell is-empty" />;
                const dayNum = cell.day;

                const wosList = scope === "alliance" ? [] : getWosEventsForDate(cursor.year, cursor.month, dayNum);
                const dayAlliance =
                  scope === "wos"
                    ? []
                    : scopedAllianceEvents.filter((ev) => occursOnDate(ev, cursor.year, cursor.month, dayNum));

                const hasBear = dayAlliance.some((ev) => ev.title.toLowerCase().includes("bear"));
                const bearCount = dayAlliance.filter((ev) => ev.title.toLowerCase().includes("bear")).length;

                const isToday =
                  cursor.year === now.getUTCFullYear() &&
                  cursor.month === now.getUTCMonth() &&
                  dayNum === now.getUTCDate();
                const isSelected =
                  cursor.year === selectedDay.year &&
                  cursor.month === selectedDay.month &&
                  dayNum === selectedDay.day;

                const hasHighlight =
                  highlightTitle !== null && wosList.some((w) => w.shortTitle === highlightTitle);
                const cellDateKey = `${cursor.year}-${cursor.month + 1}-${dayNum}`;
                const hasBookmark = Object.keys(bookmarks).some(
                  (k) => bookmarks[k] && k.startsWith(`${cellDateKey}:`)
                );

                return (
                  <button
                    key={dayNum}
                    type="button"
                    className={`dcal__cell dcal__cell--big ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""} ${hasHighlight ? "is-highlighted" : ""}`}
                    onClick={() => setSelectedDay({ year: cursor.year, month: cursor.month, day: dayNum })}
                    onKeyDown={(e) => handleDayKeyDown(e, dayNum)}
                  >
                    <div className="dcal__cell-top">
                      <span className="dcal__day">{dayNum}</span>
                      <div className="dcal__cell-icons">
                        {hasBear ? (
                          <span className="dcal__bear-badge" title={`Bear Trap (${bearCount})`}>
                            <EventGlyph kind="bear" size={14} />
                          </span>
                        ) : null}
                        {hasBookmark ? <span className="dcal__star" title="Bookmarked">★</span> : null}
                      </div>
                    </div>

                    <div className="dcal__chips">
                      {hasBear ? (
                        <span className="dcal__chip dcal__chip--icon" style={{ ["--chip-color" as string]: "#ff7a3c" }}>
                          <EventGlyph kind="bear" size={11} />
                          <span>BT{allianceFilter !== "all" ? ` [${allianceFilter}]` : ` (${bearCount})`}</span>
                        </span>
                      ) : null}
                      {wosList.map((w) => (
                        <span
                          key={w.id}
                          className={`dcal__chip dcal__chip--icon ${highlightTitle === w.shortTitle ? "is-match" : ""}`}
                          style={{ ["--chip-color" as string]: w.color }}
                          title={w.title}
                        >
                          <EventGlyph kind={w.icon} size={11} />
                          <span>{w.shortTitle}</span>
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full-Width Selected Day Detail Panel Below */}
          <aside className="dcal-detail dcal-detail--wide card" aria-live="polite">
            <div className="dcal-detail__head">
              <div>
                <span className="dcal-detail__eyebrow">SELECTED DATE (UTC)</span>
                <h3>
                  {selectedDay.day} {MONTHS[selectedDay.month]} {selectedDay.year}
                </h3>
              </div>
              {(selectedWos.length > 0 || selectedAlliance.length > 0) ? (
                <button type="button" className="dcal-action-btn" onClick={copyDaySchedule}>
                  {copiedDay ? "Copied ✓" : "Copy Day"}
                </button>
              ) : null}
            </div>

            <div className="dcal-detail__cols">
              {selectedWos.length > 0 ? (
                <div className="dcal-detail__section">
                  <div className="dcal-detail__label">WOS State Events</div>
                  <div className="dcal-detail__list">
                    {selectedWos.map((w: WosRotationEvent) => {
                      const bKey = `${selectedDateKey}:wos:${w.id}`;
                      const isStarred = !!bookmarks[bKey];
                      const dayIso = new Date(Date.UTC(selectedDay.year, selectedDay.month, selectedDay.day, 0, 0, 0)).toISOString();
                      return (
                        <div
                          key={w.id}
                          className="dcal-detail__item"
                          style={{ ["--item-color" as string]: w.color }}
                        >
                          <div className="dcal-detail__item-head">
                            <div className="dcal-detail__item-title">
                              <span style={{ color: w.color, display: "inline-flex" }}>
                                <EventGlyph kind={w.icon} size={15} />
                              </span>
                              <strong>{w.title}</strong>
                            </div>
                            <div className="dcal-detail__actions">
                              <button
                                type="button"
                                className={`dcal-star-btn ${isStarred ? "is-starred" : ""}`}
                                onClick={() => toggleBookmark(bKey)}
                                title={isStarred ? "Remove bookmark" : "Bookmark event"}
                                aria-label="Bookmark event"
                              >
                                {isStarred ? "★" : "☆"}
                              </button>
                              <a
                                href={buildGoogleCalUrl(w.title, dayIso, 60, w.tip)}
                                target="_blank"
                                rel="noreferrer"
                                className="dcal-gcal-btn"
                                title="Add to Google Calendar"
                              >
                                +GCal
                              </a>
                            </div>
                          </div>
                          <p className="muted text-xs">{w.tip}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {selectedAlliance.length > 0 ? (
                <div className="dcal-detail__section">
                  <div className="dcal-detail__label">Alliance Schedules ({selectedAlliance.length})</div>
                  <div className="dcal-detail__list">
                    {selectedAlliance.map((ev) => {
                      const bKey = `${selectedDateKey}:ev:${ev.id}`;
                      const isStarred = !!bookmarks[bKey];
                      const exactStart = new Date(ev.nextAtIso);
                      const targetStartIso = new Date(
                        Date.UTC(
                          selectedDay.year,
                          selectedDay.month,
                          selectedDay.day,
                          exactStart.getUTCHours(),
                          exactStart.getUTCMinutes()
                        )
                      ).toISOString();

                      return (
                        <div
                          key={ev.id}
                          className="dcal-detail__item"
                          style={{ ["--item-color" as string]: ev.allianceColor ?? "#47b5ff" }}
                        >
                          <div className="dcal-detail__item-head">
                            <div className="cluster" style={{ ["--cluster-gap" as string]: "0.5rem" }}>
                              {ev.allianceTag ? <AllianceLogo tag={ev.allianceTag} className="eboard__logo" /> : null}
                              <div>
                                <strong style={{ fontSize: "0.86rem" }}>{ev.title}</strong>
                                <div className="muted text-xs">
                                  {ev.allianceTag ? `[${ev.allianceTag}] · ` : ""}
                                  <LocalTime iso={targetStartIso} fallback={formatUtc(new Date(targetStartIso))} /> · {formatDuration(ev.durationMin)}
                                </div>
                              </div>
                            </div>
                            <div className="dcal-detail__actions">
                              <button
                                type="button"
                                className={`dcal-star-btn ${isStarred ? "is-starred" : ""}`}
                                onClick={() => toggleBookmark(bKey)}
                                title={isStarred ? "Remove bookmark" : "Bookmark event"}
                                aria-label="Bookmark event"
                              >
                                {isStarred ? "★" : "☆"}
                              </button>
                              <a
                                href={buildGoogleCalUrl(
                                  `${ev.allianceTag ? `[${ev.allianceTag}] ` : ""}${ev.title}`,
                                  targetStartIso,
                                  ev.durationMin,
                                  `Whiteout Survival State 2217 (${ev.recurrence})`
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="dcal-gcal-btn"
                                title="Add to Google Calendar"
                              >
                                +GCal
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            {selectedWos.length === 0 && selectedAlliance.length === 0 ? (
              <p className="muted text-sm">No events scheduled for this date.</p>
            ) : null}
          </aside>
        </>
      ) : (
        <div className="eacc">
          {buckets.map((bucket) => {
            const isOpen = !!openKeys[bucket.key];
            const nextEv = bucket.items[0];
            const hasLive = bucket.items.some((e) => e.live);

            return (
              <section
                key={bucket.key}
                className={`eacc__card ${isOpen ? "is-open" : ""}`}
                style={{ ["--acc-color" as string]: bucket.accent }}
              >
                <button
                  type="button"
                  className="eacc__trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenKeys((prev) => ({ ...prev, [bucket.key]: !prev[bucket.key] }))}
                >
                  <div className="eacc__left">
                    <span className="eacc__orb" aria-hidden="true">{bucket.code}</span>
                    <div className="eacc__titles">
                      <div className="eacc__title-row">
                        <strong>{bucket.label}</strong>
                        {hasLive ? <span className="badge badge--fire">Live</span> : null}
                      </div>
                      {nextEv ? (
                        <span className="muted text-xs">
                          Next: {nextEv.allianceTag ? `[${nextEv.allianceTag}] ` : ""}
                          <LocalTime iso={nextEv.nextAtIso} fallback={formatUtc(new Date(nextEv.nextAtIso))} />
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="eacc__right">
                    <span className="eacc__count">{bucket.items.length} schedules</span>
                    <span className="eacc__chev" aria-hidden="true">›</span>
                  </div>
                </button>

                {isOpen ? (
                  <div className="eacc__body">
                    <div className="eboard__grid">
                      {bucket.items.map((ev) => (
                        <article
                          key={ev.id}
                          className={`eboard__card ${ev.live ? "is-live" : ""}`}
                          style={{ ["--ev-accent" as string]: ev.allianceColor ?? bucket.accent }}
                        >
                          <div className="eboard__card-top">
                            {ev.allianceTag ? (
                              <AllianceLogo tag={ev.allianceTag} className="eboard__logo" />
                            ) : (
                              <span className="eboard__dot" aria-hidden="true" />
                            )}
                            <div className="eboard__card-title">
                              <strong>{ev.title}</strong>
                              <div className="eboard__badges">
                                {ev.allianceTag ? <span className="eboard__tag">[{ev.allianceTag}]</span> : null}
                                {ev.live ? <span className="badge badge--fire">Live</span> : null}
                              </div>
                            </div>
                          </div>

                          <div className="eboard__card-meta">
                            <LocalTime iso={ev.nextAtIso} fallback={formatUtc(new Date(ev.nextAtIso))} />
                            <span className="muted"> · {formatDuration(ev.durationMin)} · {ev.recurrence}</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
