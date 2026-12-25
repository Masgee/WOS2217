export type WosIconKey = "bear" | "cj" | "cc" | "foundry" | "sfc" | "ff" | "trophy" | "fish";

export type WosRotationEvent = {
  id: string;
  title: string;
  shortTitle: string;
  icon: WosIconKey;
  category: "svs" | "alliance_global" | "mining" | "minigame" | "combat";
  color: string;
  /** Offset in days from the 28-day cycle anchor (Mon Dec 14, 2026 = day 0) */
  startDay: number;
  /** Duration in days (inclusive) */
  durationDays: number;
  /** Short prep/gameplay tip */
  tip: string;
};

/**
 * Anchor: Monday, Dec 14, 2026 (00:00 UTC) = Day 0 of the 28-day WOS state cycle.
 * Core recurring monthly events only (no seasonal/holiday events):
 * - Day 12 (Sat, Dec 26) = Canyon Clash (CC)
 * - Day 13 (Sun, Dec 27) = Foundry Battle (FB)
 * - Day 14..18 (Mon Dec 28..Fri Jan 1) = SvS Prep
 * - Day 19 (Sat Jan 2) = SvS / Sunfire Castle (SFC)
 * - Day 20..22 (Sun Jan 3..Tue Jan 5) = Fishing (post-SvS)
 */
const CYCLE_ANCHOR_UTC = Date.UTC(2026, 11, 14, 0, 0, 0);
const CYCLE_DAYS = 28;
const MS_PER_DAY = 86_400_000;

export const WOS_ROTATION: WosRotationEvent[] = [
  // Week 1 (Day 0–6)
  {
    id: "koif-1",
    title: "King of Icefield",
    shortTitle: "KOIF",
    icon: "trophy",
    category: "combat",
    color: "#60a5fa",
    startDay: 0,
    durationDays: 7,
    tip: "Event poin harian (Construction, Hero, Troops, Gather).",
  },
  {
    id: "am-1",
    title: "Alliance Mobilization",
    shortTitle: "Mobilization",
    icon: "trophy",
    category: "alliance_global",
    color: "#34d399",
    startDay: 0,
    durationDays: 6,
    tip: "Ambil misi poin tinggi (200+ pts) untuk hadiah maksimal.",
  },
  {
    id: "cj-1",
    title: "Crazy Joe (CJ)",
    shortTitle: "CJ",
    icon: "cj",
    category: "alliance_global",
    color: "#f97316",
    startDay: 1,
    durationDays: 1,
    tip: "Kirim reinforce ke kota anggota aliansi; kosongkan kota sendiri.",
  },
  {
    id: "cj-2",
    title: "Crazy Joe (CJ)",
    shortTitle: "CJ",
    icon: "cj",
    category: "alliance_global",
    color: "#f97316",
    startDay: 3,
    durationDays: 1,
    tip: "Gelombang kedua Crazy Joe minggu ini.",
  },
  {
    id: "sfc-mid",
    title: "Sunfire Castle (SFC)",
    shortTitle: "SFC",
    icon: "sfc",
    category: "svs",
    color: "#f59e0b",
    startDay: 5,
    durationDays: 1,
    tip: "Perebutan Sunfire Castle internal state (rotasi presiden).",
  },

  // Week 2 (Day 7–13) — includes Dec 24–27
  {
    id: "ac-1",
    title: "Alliance Championship",
    shortTitle: "Champ",
    icon: "trophy",
    category: "alliance_global",
    color: "#a78bfa",
    startDay: 7,
    durationDays: 7,
    tip: "Daftar lane terbaik sebelum fase pendaftaran ditutup.",
  },
  {
    id: "frostfire-1",
    title: "Frostfire Mine",
    shortTitle: "Frostfire",
    icon: "ff",
    category: "mining",
    color: "#38bdf8",
    startDay: 8,
    durationDays: 1,
    tip: "Pilih slot jam nyaman; fokus skill gather & serang tambang level tinggi.",
  },
  {
    id: "canyon-1",
    title: "Canyon Clash (CC)",
    shortTitle: "CC",
    icon: "cc",
    category: "combat",
    color: "#47b5ff",
    startDay: 12,
    durationDays: 1,
    tip: "Sabtu — Legion 1 & Legion 2 sesuai jadwal aliansi masing-masing.",
  },
  {
    id: "foundry-1",
    title: "Foundry Battle",
    shortTitle: "Foundry",
    icon: "foundry",
    category: "combat",
    color: "#f6c453",
    startDay: 13,
    durationDays: 1,
    tip: "Minggu — Pastikan sudah daftar legion sebelum match dimulai.",
  },

  // Week 3 (Day 14–20) — SvS Week + Post-SvS Fishing
  {
    id: "svs-prep",
    title: "SvS Preparation",
    shortTitle: "SvS Prep",
    icon: "sfc",
    category: "svs",
    color: "#fb923c",
    startDay: 14,
    durationDays: 5,
    tip: "Gunakan speedups, shards, & charm/gear sesuai hari tema SvS.",
  },
  {
    id: "svs-battle",
    title: "SvS & Sunfire Castle (SFC)",
    shortTitle: "SFC / SvS",
    icon: "sfc",
    category: "svs",
    color: "#ef4444",
    startDay: 19,
    durationDays: 1,
    tip: "Pertempuran Sunfire Castle lintas state — koordinasi di Discord/Voice.",
  },
  {
    id: "fishing-1",
    title: "Icefield Fishing (Mancing)",
    shortTitle: "Mancing",
    icon: "fish",
    category: "minigame",
    color: "#22d3ee",
    startDay: 20,
    durationDays: 3,
    tip: "Event Mancing pasca-SvS! Kumpulkan poin ikan langka & skin/ornamen.",
  },

  // Week 4 (Day 21–27)
  {
    id: "cj-3",
    title: "Crazy Joe (CJ)",
    shortTitle: "CJ",
    icon: "cj",
    category: "alliance_global",
    color: "#f97316",
    startDay: 22,
    durationDays: 1,
    tip: "Kirim reinforce ke kota anggota aliansi; kosongkan kota sendiri.",
  },
  {
    id: "frostfire-2",
    title: "Frostfire Mine",
    shortTitle: "Frostfire",
    icon: "ff",
    category: "mining",
    color: "#38bdf8",
    startDay: 22,
    durationDays: 1,
    tip: "Putaran kedua Frostfire Mine bulan ini.",
  },
  {
    id: "cj-4",
    title: "Crazy Joe (CJ)",
    shortTitle: "CJ",
    icon: "cj",
    category: "alliance_global",
    color: "#f97316",
    startDay: 24,
    durationDays: 1,
    tip: "Gelombang kedua Crazy Joe minggu ini.",
  },
  {
    id: "canyon-2",
    title: "Canyon Clash (CC)",
    shortTitle: "CC",
    icon: "cc",
    category: "combat",
    color: "#47b5ff",
    startDay: 26,
    durationDays: 1,
    tip: "Sabtu — Legion 1 & Legion 2 sesuai jadwal aliansi masing-masing.",
  },
  {
    id: "foundry-2",
    title: "Foundry Battle",
    shortTitle: "Foundry",
    icon: "foundry",
    category: "combat",
    color: "#f6c453",
    startDay: 27,
    durationDays: 1,
    tip: "Minggu — Pastikan sudah daftar legion sebelum match dimulai.",
  },
];

/**
 * Returns all WOS state rotation events active on a given UTC date (YYYY-MM-DD).
 */
export function getWosEventsForDate(year: number, monthIndex: number, day: number): WosRotationEvent[] {
  const targetUtc = Date.UTC(year, monthIndex, day, 0, 0, 0);
  const diffDays = Math.floor((targetUtc - CYCLE_ANCHOR_UTC) / MS_PER_DAY);
  const cycleDay = ((diffDays % CYCLE_DAYS) + CYCLE_DAYS) % CYCLE_DAYS;

  return WOS_ROTATION.filter((ev) => {
    const endDay = ev.startDay + ev.durationDays - 1;
    if (endDay < CYCLE_DAYS) {
      return cycleDay >= ev.startDay && cycleDay <= endDay;
    }
    return cycleDay >= ev.startDay || cycleDay <= endDay % CYCLE_DAYS;
  });
}
