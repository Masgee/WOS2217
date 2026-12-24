import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import {
  fetchWosState,
  fetchWosSvsHistory,
  fetchWosTopAlliances,
  formatCompact,
} from "./wos-stats";

const DEFAULT_COLORS = ["#5ec8ff", "#a78bfa", "#f59e0b", "#34d399", "#f472b6"];

function mapSvsResult(raw: string | null | undefined): "win" | "loss" | "draw" {
  if (!raw) return "draw";
  const v = raw.toLowerCase();
  if (v === "won" || v === "win" || v === "held") return "win";
  if (v === "lost" || v === "loss") return "loss";
  return "draw";
}

/**
 * Pulls live State 2217 overview, Top 5 alliances, and SvS history from
 * WhiteoutStats.com API v1 and updates PostgreSQL.
 */
export async function syncStateFromWosApi(kid = 2217) {
  const [stateData, svsData, topBoard] = await Promise.all([
    fetchWosState(kid),
    fetchWosSvsHistory(kid).catch(() => null),
    fetchWosTopAlliances(kid, 5).catch(() => []),
  ]);

  const existingState = await prisma.stateInfo.findUnique({ where: { id: 1 } });
  const latestKing = svsData?.svs?.find((s) => s.king?.name)?.king ?? null;

  const top100 = (stateData.board_totals ?? [])
    .filter((b) => b.label && typeof b.total === "number")
    .map((b) => ({ label: b.label!, value: formatCompact(b.total!) }));

  const metrics: Record<string, unknown> = {
    statePower: formatCompact(stateData.power),
    chiefs: stateData.located ?? stateData.player_count ?? 0,
    active7d: stateData.active_7d ?? 0,
    active14d: stateData.active_14d ?? 0,
    active30d: stateData.active_30d ?? stateData.active_players ?? 0,
    totalAlliances: stateData.alliances ?? 0,
    ...(top100.length ? { top100 } : {}),
  };

  await prisma.stateInfo.upsert({
    where: { id: 1 },
    update: {
      number: kid,
      ...(stateData.opened_on ? { openedAt: new Date(stateData.opened_on) } : {}),
      // Keep manually configured current President unless empty
      ...(!existingState?.president && latestKing?.name ? { president: latestKing.name } : {}),
      ...(!existingState?.presidentTag && latestKing?.alliance ? { presidentTag: latestKing.alliance } : {}),
      metrics: metrics as Prisma.InputJsonValue,
    },
    create: {
      id: 1,
      number: kid,
      name: `State ${kid}`,
      openedAt: stateData.opened_on ? new Date(stateData.opened_on) : undefined,
      president: latestKing?.name ?? undefined,
      presidentTag: latestKing?.alliance ?? undefined,
      metrics: metrics as Prisma.InputJsonValue,
    },
  });

  // Sync Top 5 alliances (preserve custom fields like description/language/timezone if already set)
  const syncedTags: string[] = [];
  for (let i = 0; i < topBoard.length; i++) {
    const row = topBoard[i];
    if (!row.abbr) continue;
    const powerM = Math.round(((row.score ?? 0) / 1e6) * 10) / 10;
    const rank = row.rank ?? i + 1;

    await prisma.alliance.upsert({
      where: { tag: row.abbr },
      update: {
        name: row.name ?? row.abbr,
        rank,
        powerM,
        ...(row.leader_name ? { leader: row.leader_name } : {}),
      },
      create: {
        tag: row.abbr,
        name: row.name ?? row.abbr,
        rank,
        leader: row.leader_name ?? "TBA",
        powerM,
        napMember: true,
        recruiting: true,
        bannerColor: DEFAULT_COLORS[i % DEFAULT_COLORS.length],
      },
    });
    syncedTags.push(row.abbr);
  }

  // Re-point any placeholder events if old placeholder alliances are removed, and keep Top 5 clean
  if (syncedTags.length === 5) {
    const primaryAlliance = await prisma.alliance.findUnique({ where: { tag: syncedTags[0] } });
    if (primaryAlliance) {
      const oldPlaceholders = await prisma.alliance.findMany({
        where: { tag: { notIn: syncedTags } },
        select: { id: true },
      });
      if (oldPlaceholders.length) {
        const oldIds = oldPlaceholders.map((a) => a.id);
        await prisma.event.updateMany({
          where: { allianceId: { in: oldIds } },
          data: { allianceId: primaryAlliance.id },
        });
        await prisma.alliance.deleteMany({ where: { id: { in: oldIds } } });
      }
    }
  }

  // Sync completed SvS history records
  let svsSynced = 0;
  const completedSvs = (svsData?.svs ?? []).filter((s) => !s.pending && s.date && s.opponent);
  if (completedSvs.length) {
    await prisma.svsRecord.deleteMany();
    await prisma.svsRecord.createMany({
      data: completedSvs.map((s) => ({
        opponentState: s.opponent!,
        date: new Date(s.date!),
        prepResult: mapSvsResult(s.prep),
        battleResult: mapSvsResult(s.castle),
        notes: s.label ?? (s.season ? `Season ${s.season}` : null),
      })),
    });
    svsSynced = completedSvs.length;
  }

  return {
    ok: true,
    kid,
    president: existingState?.president ?? latestKing?.name ?? null,
    statePower: metrics.statePower,
    topAlliances: syncedTags,
    svsSynced,
  };
}
