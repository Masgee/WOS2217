import type { Metadata } from "next";
import Link from "next/link";
import { fetchWosPlayerFull, formatCompact } from "@/lib/wos-stats";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Chief Lookup" };
export const revalidate = 300;

const PRESIDENT_ID = "293961257";

const FEATURED_CHIEFS = [
  { id: "293961257", label: "우주 wooju (President · [ZOE])" },
  { id: "289022118", label: "KOMUTAN CANGO ([ZOE])" },
  { id: "306343455", label: "༄豆奶 두유এ ([DWN])" },
  { id: "333387993", label: "바 다Bada ([ZOA])" },
];

const STAT_LABELS: Array<[string, string]> = [
  ["troop_power", "Troop Power"],
  ["hero_total_power", "Hero Total"],
  ["research_power", "Research Power"],
  ["expert_power", "Expert Power"],
  ["pet_power", "Pet Power"],
  ["chief_charm_power", "Chief Charm"],
  ["chief_gear_power", "Chief Gear"],
  ["building_power", "Building Power"],
];

export default async function PlayersPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id: rawId } = await searchParams;
  const chiefId = rawId && /^\d{6,12}$/.test(rawId.trim()) ? rawId.trim() : PRESIDENT_ID;

  let data: Awaited<ReturnType<typeof fetchWosPlayerFull>> | null = null;
  let errorMsg = "";
  try {
    data = await fetchWosPlayerFull(chiefId);
  } catch {
    errorMsg = `Could not load player #${chiefId}. Verify the Chief ID or try again shortly.`;
  }

  const p = data?.profile.player;
  const ranks = data?.profile.ranks;
  const troops = data?.profile.troops ?? [];
  const stats = data?.stats?.stats ?? null;

  return (
    <>
      <PageHero eyebrow="Live Chief Profile" title="Player Lookup">
        Inspect any player&apos;s live in-game profile, avatar, state ranks, troop tiers, and power breakdown by Chief ID.
      </PageHero>

      <section className="section">
        <div className="container stack" style={{ ["--stack-gap" as string]: "1.5rem" }}>
          <form method="GET" action="/players" className="fac-toolbar">
            <input
              type="search"
              name="id"
              defaultValue={chiefId}
              placeholder="Enter 6–12 digit Chief ID (e.g. 293961257)…"
              pattern="\d{6,12}"
              inputMode="numeric"
              aria-label="Chief ID"
              className="fac-search"
            />
            <button type="submit" className="btn btn--primary" style={{ minBlockSize: "42px", paddingBlock: "0.4rem" }}>
              Look up Chief
            </button>
          </form>

          <div className="cluster" style={{ ["--cluster-gap" as string]: "0.45rem" }}>
            {FEATURED_CHIEFS.map((c) => (
              <Link
                key={c.id}
                href={`/players?id=${c.id}`}
                className={`alliance-tab ${chiefId === c.id ? "is-active" : ""}`}
                style={{ minBlockSize: "34px", padding: "0.25rem 0.75rem" }}
              >
                {c.label}
              </Link>
            ))}
          </div>

          {errorMsg || !p ? (
            <p className="empty">{errorMsg || "Player not found."}</p>
          ) : (
            <div className="stack" style={{ ["--stack-gap" as string]: "1.5rem" }}>
              {/* Profile Header Card */}
              <article className="card coord-card" style={{ ["--coord-accent" as string]: "var(--c-ice)" }}>
                <div className="coord-card__head">
                  <div className="coord-card__avatar" style={{ inlineSize: "5.25rem", blockSize: "5.25rem" }}>
                    {p.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.avatar_url} alt={p.nick_name ?? "Chief avatar"} />
                    ) : (
                      <span>{(p.nick_name ?? "CH").slice(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="stack" style={{ ["--stack-gap" as string]: "0.4rem" }}>
                    <div className="cluster" style={{ ["--cluster-gap" as string]: "0.45rem" }}>
                      {chiefId === PRESIDENT_ID ? <span className="badge badge--gold">State 2217 President</span> : null}
                      {p.alliance?.abbr ? (
                        <Link href={`/alliances/${p.alliance.abbr}`} className="badge" style={{ textDecoration: "none" }}>
                          [{p.alliance.abbr}] {p.alliance.rank_label ?? ""}
                        </Link>
                      ) : null}
                      {p.kid ? <span className="badge badge--muted">State #{p.kid}</span> : null}
                    </div>
                    <h2 style={{ fontSize: "var(--fs-h2)" }}>{p.nick_name ?? `Chief ${chiefId}`}</h2>
                    <span className="muted text-sm">
                      Chief ID: {p.chief_id ?? chiefId}
                      {p.vip ? ` · VIP ${p.vip}` : ""}
                    </span>
                  </div>
                </div>
              </article>

              {/* Core Stats */}
              <div className="stats">
                <div className="stat">
                  <div className="stat__value">{formatCompact(p.power)}</div>
                  <div className="stat__label">Power{ranks?.power_rank ? ` · Rank #${ranks.power_rank}` : ""}</div>
                </div>
                <div className="stat">
                  <div className="stat__value">{formatCompact(p.kills)}</div>
                  <div className="stat__label">Kills{ranks?.kills_rank ? ` · Rank #${ranks.kills_rank}` : ""}</div>
                </div>
                <div className="stat">
                  <div className="stat__value">{p.furnace_level ?? "—"}</div>
                  <div className="stat__label">Furnace{ranks?.furnace_rank ? ` · Rank #${ranks.furnace_rank}` : ""}</div>
                </div>
                <div className="stat">
                  <div className="stat__value">{ranks?.migrant_score ? formatCompact(ranks.migrant_score) : "—"}</div>
                  <div className="stat__label">Migrant Score{ranks?.migrant_rank ? ` · #${ranks.migrant_rank}` : ""}</div>
                </div>
              </div>

              {/* Troop Levels */}
              {troops.length ? (
                <div className="card stack" style={{ ["--stack-gap" as string]: "0.75rem" }}>
                  <h3 style={{ fontSize: "var(--fs-h3)" }}>Highest Troop Tiers</h3>
                  <div className="cluster">
                    {troops.map((t, i) => (
                      <span key={`${t.type ?? i}`} className="badge" style={{ padding: "0.45rem 0.9rem", fontSize: "0.85rem" }}>
                        {t.type ?? "Troop"} · T{t.tier ?? "?"}{t.fire_crystal_level ? ` · FC${t.fire_crystal_level}` : ""}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Power Breakdown */}
              {stats ? (
                <div className="card stack" style={{ ["--stack-gap" as string]: "1rem" }}>
                  <h3 style={{ fontSize: "var(--fs-h3)" }}>Power Breakdown</h3>
                  <div className="board-grid" style={{ padding: 0 }}>
                    {STAT_LABELS.map(([key, label]) => {
                      const entry = stats[key];
                      const val = typeof entry === "object" && entry ? entry.value : typeof entry === "number" ? entry : null;
                      const rank = typeof entry === "object" && entry ? entry.rank : null;
                      return (
                        <div key={key} className="board-tile">
                          <div className="board-tile__label">{label}</div>
                          <div className="board-tile__val">{formatCompact(val)}</div>
                          {rank ? <div className="muted text-sm">Rank #{rank}</div> : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
