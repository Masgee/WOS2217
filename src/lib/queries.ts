import { unstable_cache } from "next/cache";
import type { Alliance, Event } from "@prisma/client";
import { prisma } from "./prisma";
import { cached } from "./cache";

const DAY_MS = 86_400_000;
const STEP_DAYS: Record<string, number> = { daily: 1, every2days: 2, weekly: 7, biweekly: 14 };
const CACHE_OPTS = { revalidate: 60, tags: ["wos-data"] };

/** Roll a recurring event forward to its next (or currently running) occurrence. */
export function nextOccurrence(start: Date, recurrence: string, durationMin: number, now = new Date()): Date {
  const durMs = durationMin * 60_000;
  const ended = (d: Date) => d.getTime() + durMs <= now.getTime();
  if (recurrence === "none" || !ended(start)) return start;

  if (recurrence === "monthly") {
    const d = new Date(start);
    while (ended(d)) d.setUTCMonth(d.getUTCMonth() + 1);
    return d;
  }
  const step = (STEP_DAYS[recurrence] ?? 0) * DAY_MS;
  if (!step) return start;
  const n = Math.max(0, Math.ceil((now.getTime() - durMs - start.getTime()) / step));
  let d = new Date(start.getTime() + n * step);
  if (ended(d)) d = new Date(d.getTime() + step);
  return d;
}

export type UpcomingEvent = Event & { alliance: Alliance | null; nextAt: Date; live: boolean };

export type StateMetrics = {
  statePower?: string;
  chiefs?: number;
  active7d?: number;
  active14d?: number;
  active30d?: number;
  totalAlliances?: number;
  top100?: Array<{ label: string; value: string }>;
};

export function parseStateMetrics(raw: unknown): StateMetrics {
  if (!raw || typeof raw !== "object") return {};
  return raw as StateMetrics;
}

const cachedStateInfo = () =>
  cached("db:state-info", 60, unstable_cache(async () => prisma.stateInfo.findUnique({ where: { id: 1 } }), ["state-info"], CACHE_OPTS));

export async function getStateInfo() {
  const info = await cachedStateInfo();
  if (!info) {
    return {
      id: 1, number: 2217, name: "State 2217", motto: null, language: "English", president: null,
      presidentTag: null, openedAt: null, discordUrl: null, transferOpen: false, metrics: null, updatedAt: new Date(),
    };
  }
  return {
    ...info,
    openedAt: info.openedAt ? new Date(info.openedAt) : null,
    updatedAt: new Date(info.updatedAt),
  };
}

const cachedEvents = () =>
  cached("db:events-all", 60, unstable_cache(async () => prisma.event.findMany({ include: { alliance: true } }), ["events-all"], CACHE_OPTS));

export async function getUpcomingEvents(limit?: number): Promise<UpcomingEvent[]> {
  const now = new Date();
  const events = await cachedEvents();
  const list = events
    .map((e) => {
      const startsAt = new Date(e.startsAt);
      const nextAt = nextOccurrence(startsAt, e.recurrence, e.durationMin, now);
      const live = nextAt <= now && nextAt.getTime() + e.durationMin * 60_000 > now.getTime();
      return {
        ...e,
        startsAt,
        createdAt: new Date(e.createdAt),
        updatedAt: new Date(e.updatedAt),
        alliance: e.alliance
          ? { ...e.alliance, createdAt: new Date(e.alliance.createdAt), updatedAt: new Date(e.alliance.updatedAt) }
          : null,
        nextAt,
        live,
      };
    })
    .filter((e) => e.nextAt.getTime() + e.durationMin * 60_000 > now.getTime())
    .sort((a, b) => a.nextAt.getTime() - b.nextAt.getTime());
  return limit ? list.slice(0, limit) : list;
}

export const getStateStats = () =>
  cached(
    "db:state-stats",
    60,
    unstable_cache(
      async () => {
        const [alliances, svs] = await Promise.all([
          prisma.alliance.aggregate({ _sum: { powerM: true }, _count: true }),
          prisma.svsRecord.findMany({ select: { battleResult: true } }),
        ]);
        return {
          allianceCount: alliances._count,
          totalPowerM: alliances._sum.powerM ?? 0,
          svsWins: svs.filter((s) => s.battleResult === "win").length,
          svsTotal: svs.length,
        };
      },
      ["state-stats"],
      CACHE_OPTS,
    ),
  );

const cachedAlliances = () =>
  cached("db:alliances-all", 60, unstable_cache(async () => prisma.alliance.findMany({ orderBy: [{ rank: "asc" }, { powerM: "desc" }] }), ["alliances-all"], CACHE_OPTS));

export async function getAlliances() {
  const rows = await cachedAlliances();
  return rows.map((a) => ({ ...a, createdAt: new Date(a.createdAt), updatedAt: new Date(a.updatedAt) }));
}

const cachedAnnouncements = () =>
  cached("db:announcements-all", 60, unstable_cache(async () => prisma.announcement.findMany({ orderBy: [{ pinned: "desc" }, { createdAt: "desc" }] }), ["announcements-all"], CACHE_OPTS));

export async function getAnnouncements(limit?: number) {
  const rows = await cachedAnnouncements();
  const mapped = rows.map((a) => ({ ...a, createdAt: new Date(a.createdAt), updatedAt: new Date(a.updatedAt) }));
  return limit ? mapped.slice(0, limit) : mapped;
}

const cachedRules = () =>
  cached("db:rules-all", 60, unstable_cache(async () => prisma.rule.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] }), ["rules-all"], CACHE_OPTS));

export async function getRules() {
  const rows = await cachedRules();
  return rows.map((r) => ({ ...r, updatedAt: new Date(r.updatedAt) }));
}

const cachedGuides = () =>
  cached("db:guides-all", 60, unstable_cache(async () => prisma.guide.findMany({ where: { published: true }, orderBy: { order: "asc" } }), ["guides-all"], CACHE_OPTS));

export async function getGuides() {
  const rows = await cachedGuides();
  return rows.map((g) => ({ ...g, createdAt: new Date(g.createdAt), updatedAt: new Date(g.updatedAt) }));
}

const cachedPresidents = () =>
  cached("db:presidents-all", 60, unstable_cache(async () => prisma.president.findMany({ orderBy: { termStart: "desc" } }), ["presidents-all"], CACHE_OPTS));

export async function getPresidents() {
  const rows = await cachedPresidents();
  return rows.map((p) => ({
    ...p,
    termStart: new Date(p.termStart),
    termEnd: p.termEnd ? new Date(p.termEnd) : null,
  }));
}

const cachedSvsRecords = () =>
  cached("db:svs-records-all", 60, unstable_cache(async () => prisma.svsRecord.findMany({ orderBy: { date: "desc" } }), ["svs-records-all"], CACHE_OPTS));

export async function getSvsRecords() {
  const rows = await cachedSvsRecords();
  return rows.map((s) => ({ ...s, date: new Date(s.date), createdAt: new Date(s.createdAt) }));
}
