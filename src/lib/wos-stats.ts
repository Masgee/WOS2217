import { unstable_cache } from "next/cache";
import { cached } from "./cache";

/**
 * Client for WhiteoutStats.com API v1 (https://api.whiteoutstats.com/v1).
 * Uses WOS_STATS_API_KEY from environment variables (server-only).
 */

const BASE_URL = "https://api.whiteoutstats.com/v1";

function getApiKey(): string {
  const key = process.env.WOS_STATS_API_KEY;
  if (!key) throw new Error("WOS_STATS_API_KEY is not configured.");
  return key;
}

async function wosFetch<T>(path: string, revalidateSec = 0): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      Accept: "application/json",
    },
    ...(revalidateSec > 0 ? { next: { revalidate: revalidateSec } } : { cache: "no-store" as const }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`WhiteoutStats ${path} failed (${res.status}): ${body.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toLocaleString("en-US");
}

export type WosStateResponse = {
  ok?: boolean;
  kid?: number;
  name?: string;
  player_count?: number;
  located?: number;
  active_players?: number;
  active_7d?: number;
  active_14d?: number;
  active_30d?: number;
  alliances?: number;
  age_days?: number;
  opened_on?: string;
  power?: number;
  board_totals?: Array<{ type?: number; key?: string; label?: string; total?: number }>;
  state?: WosStateResponse;
};

export type WosRankRow = {
  rank?: number;
  aid?: number;
  abbr?: string;
  alliance_abbr?: string;
  name?: string;
  uid?: number;
  chief_id?: number;
  nick_name?: string;
  score?: number;
  leader_name?: string;
  member_count?: number;
};

export type WosRankBoardResponse = {
  ok?: boolean;
  boards?: Array<{ key?: string; name?: string; kind?: string; rows?: WosRankRow[] }>;
  rows?: WosRankRow[];
  ranks?: WosRankRow[];
};

export type WosRosterMember = {
  uid?: number;
  chief_id?: number;
  fid?: number;
  nick_name?: string;
  power?: number;
  furnace_level?: string | number;
  kills?: number;
  alliance_rank?: number;
  alliance_rank_label?: string;
};

export type WosAllianceResponse = {
  ok?: boolean;
  alliance?: {
    aid?: number;
    name?: string;
    abbr?: string;
    kid?: number;
    power?: number;
    count?: number;
    leader_name?: string;
    power_rank?: number;
  };
  members?: WosRosterMember[];
};

export type WosSvsHistoryResponse = {
  ok?: boolean;
  prep_won?: number;
  prep_lost?: number;
  castle_won?: number;
  castle_lost?: number;
  castle_held?: number;
  svs?: Array<{
    season?: number | null;
    date?: string;
    opponent?: number | null;
    prep?: string | null;
    castle?: string | null;
    result?: string | null;
    label?: string | null;
    pending?: boolean;
    king?: { uid?: number; name?: string; alliance?: string } | null;
  }>;
};

export type WosFacility = {
  facility_id: number;
  name: string;
  level: number;
  x: number;
  y: number;
  buff?: { name?: string; value?: number; pct?: number };
  state?: string;
  is_vulnerable?: boolean;
  owner?: { aid?: number; abbr?: string; name?: string } | null;
  time_remaining_s?: number;
};

export type WosFacilitiesResponse = {
  ok?: boolean;
  kid?: number;
  count?: number;
  facilities?: WosFacility[];
};

export type WosPlayerResponse = {
  ok?: boolean;
  chief_id?: number;
  player?: {
    uid?: number;
    chief_id?: number;
    nick_name?: string;
    kid?: number;
    power?: number;
    furnace_level?: string | number;
    vip?: number;
    kills?: number;
    avatar_url?: string | null;
    alliance?: { abbr?: string; name?: string; rank_label?: string } | null;
  };
  ranks?: {
    power_rank?: number;
    kills_rank?: number;
    furnace_rank?: number;
    migrant_score?: number;
    migrant_rank?: number;
    labyrinth?: number;
  };
  troops?: Array<{ type?: string; tier?: number; fire_crystal_level?: number }>;
};

export type WosPlayerStatsResponse = {
  ok?: boolean;
  stats?: Record<string, { value?: number; rank?: number } | number | null>;
};

export async function fetchWosState(kid = 2217): Promise<WosStateResponse> {
  const data = await wosFetch<WosStateResponse>(`/states/${kid}`);
  return data.state ?? data;
}

export async function fetchWosBoard(kid = 2217, board = "alliance_power", limit = 25, revalidateSec = 300): Promise<WosRankRow[]> {
  const load = async () => {
    const data = await wosFetch<WosRankBoardResponse>(
      `/states/${kid}/ranks?board=${encodeURIComponent(board)}&limit=${limit}`,
      revalidateSec,
    );
    const rows = data.boards?.[0]?.rows ?? data.rows ?? data.ranks ?? [];
    return [...rows].sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999) || (b.score ?? 0) - (a.score ?? 0));
  };
  if (revalidateSec <= 0) return load();
  return cached(`wos:board:${kid}:${board}:${limit}`, revalidateSec, unstable_cache(load, ["wos-board", String(kid), board, String(limit)], { revalidate: revalidateSec }));
}

export async function fetchWosTopAlliances(kid = 2217, limit = 5) {
  return fetchWosBoard(kid, "alliance_power", limit, 0);
}

export async function fetchWosAllianceRoster(kid = 2217, tag: string): Promise<WosAllianceResponse> {
  return cached(
    `wos:roster:${kid}:${tag.toUpperCase()}`,
    300,
    unstable_cache(
      () => wosFetch<WosAllianceResponse>(`/alliances/${kid}/${encodeURIComponent(tag)}?include=info,roster`, 300),
      ["wos-roster", String(kid), tag.toUpperCase()],
      { revalidate: 300 },
    ),
  );
}

export async function fetchWosSvsHistory(kid = 2217) {
  return wosFetch<WosSvsHistoryResponse>(`/states/${kid}/svs/history`);
}

export async function fetchWosFacilities(kid = 2217): Promise<WosFacility[]> {
  return cached(
    `wos:facilities:${kid}`,
    180,
    unstable_cache(
      async () => {
        const data = await wosFetch<WosFacilitiesResponse>(`/states/${kid}/facilities`, 180);
        return data.facilities ?? [];
      },
      ["wos-facilities", String(kid)],
      { revalidate: 180 },
    ),
  );
}

export async function fetchWosPlayer(chiefId: string): Promise<WosPlayerResponse> {
  return cached(
    `wos:player:${chiefId}`,
    300,
    () => wosFetch<WosPlayerResponse>(`/players/${encodeURIComponent(chiefId)}?include=base`, 300),
  );
}

export async function fetchWosPlayerFull(chiefId: string): Promise<{
  profile: WosPlayerResponse;
  stats: WosPlayerStatsResponse | null;
}> {
  return cached(
    `wos:player-full:${chiefId}`,
    300,
    async () => {
      const [profile, stats] = await Promise.all([
        wosFetch<WosPlayerResponse>(`/players/${encodeURIComponent(chiefId)}?include=base,ranks,troops`, 300),
        wosFetch<WosPlayerStatsResponse>(`/players/${encodeURIComponent(chiefId)}/stats`, 300).catch(() => null),
      ]);
      return { profile, stats };
    },
  );
}
