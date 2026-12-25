import type { Metadata } from "next";
import Link from "next/link";
import { fetchWosBoard, formatCompact, type WosRankRow } from "@/lib/wos-stats";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Leaderboards" };
export const revalidate = 300;

const boards = [
  { key: "kills", label: "Kills", kind: "player" },
  { key: "troop_power", label: "Troop Power", kind: "player" },
  { key: "alliance_power", label: "Alliance Power", kind: "alliance" },
  { key: "alliance_kills", label: "Alliance Kills", kind: "alliance" },
  { key: "hero_total", label: "Hero Total", kind: "player" },
  { key: "chief_gear", label: "Chief Gear", kind: "player" },
  { key: "chief_charm", label: "Chief Charm", kind: "player" },
  { key: "pet_power", label: "Pet Power", kind: "player" },
  { key: "migrant_score", label: "Migrant Score", kind: "player" },
  { key: "furnace", label: "Furnace", kind: "player" },
  { key: "personal_power", label: "Personal Power", kind: "player" },
] as const;

export default async function LeaderboardsPage({
  searchParams,
}: {
  searchParams: Promise<{ board?: string }>;
}) {
  const { board: rawBoard = "kills" } = await searchParams;
  const active = boards.find((b) => b.key === rawBoard) ?? boards[0];

  let rows: WosRankRow[] = [];
  let apiError = false;
  try {
    rows = await fetchWosBoard(2217, active.key, 50, 300);
  } catch {
    apiError = true;
  }

  return (
    <>
      <PageHero eyebrow="Live Rankings" title="State 2217 Leaderboards">
        Top 50 players and alliances in State 2217 across power, kills, heroes, gear, and pets.
      </PageHero>

      <section className="section">
        <div className="container stack" style={{ ["--stack-gap" as string]: "1.5rem" }}>
          <Reveal direction="down">
            <div className="alliance-tabs" role="navigation" aria-label="Leaderboard categories">
              {boards.map((b) => (
                <Link
                  key={b.key}
                  href={`/leaderboards?board=${b.key}`}
                  className={`alliance-tab ${active.key === b.key ? "is-active" : ""}`}
                >
                  {b.label}
                </Link>
              ))}
            </div>
          </Reveal>

          <Reveal direction="up">
            {apiError ? (
              <p className="empty">Live leaderboard data is temporarily unavailable.</p>
            ) : rows.length ? (
            <div className="table-wrap">
              <table className="table">
                <caption>{active.label} · Top {rows.length}</caption>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">{active.kind === "alliance" ? "Alliance" : "Chief"}</th>
                    {active.kind === "alliance" ? <th scope="col">Leader</th> : null}
                    <th scope="col">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => {
                    const tag = r.alliance_abbr ?? r.abbr;
                    return (
                    <tr key={`${active.key}-${r.uid ?? r.chief_id ?? r.aid ?? "row"}-${i}`}>
                      <td>{r.rank ?? i + 1}</td>
                      <th scope="row">
                        {active.kind === "alliance" && tag ? (
                          <Link href={`/alliances/${tag}`} style={{ textDecoration: "none", color: "var(--c-ice)" }}>
                            [{tag}] {r.name}
                          </Link>
                        ) : (
                          <>
                            {tag ? <span className="badge badge--muted" style={{ marginInlineEnd: "0.45rem" }}>[{tag}]</span> : null}
                            {r.nick_name ?? r.name ?? r.chief_id ?? "Unknown"}
                          </>
                        )}
                      </th>
                      {active.kind === "alliance" ? <td className="muted">{r.leader_name ?? "—"}</td> : null}
                      <td style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>
                        {active.key === "furnace" ? (r.score || "—") : (r.score ? formatCompact(r.score) : "—")}
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            ) : (
              <p className="empty">No ranking rows available for this board yet.</p>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}
