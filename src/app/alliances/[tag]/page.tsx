import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAlliances, getUpcomingEvents } from "@/lib/queries";
import { fetchWosAllianceRoster, formatCompact, type WosRosterMember } from "@/lib/wos-stats";
import { formatPower, formatUtc } from "@/lib/format";
import { Countdown } from "@/components/Countdown";
import { LocalTime, UtcClock } from "@/components/LocalTime";
import { EventItem } from "@/components/EventItem";
import { SectionHead } from "@/components/PageHero";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { TiltCard } from "@/components/TiltCard";
import { AllianceLogo } from "@/components/AllianceLogo";
import { ChiefModalTrigger } from "@/components/ChiefModalTrigger";
import { R5_CHIEF_IDS } from "@/lib/chiefs";

export const revalidate = 60;

type Props = { params: Promise<{ tag: string }> };

async function getAllianceByTag(rawTag: string) {
  const tag = decodeURIComponent(rawTag).trim().toUpperCase();
  const alliances = await getAlliances();
  const alliance = alliances.find((a) => a.tag.toUpperCase() === tag) ?? null;
  return { alliance, all: alliances };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { alliance } = await getAllianceByTag((await params).tag);
  return alliance
    ? { title: `[${alliance.tag}] ${alliance.name}`, description: alliance.description ?? undefined }
    : { title: "Alliance not found" };
}

export default async function AllianceHubPage({ params }: Props) {
  const { alliance, all } = await getAllianceByTag((await params).tag);
  if (!alliance) notFound();

  const allEvents = await getUpcomingEvents();
  const events = allEvents.filter((e) => e.allianceId === alliance.id);

  const next = events[0] ?? null;

  let roster: WosRosterMember[] = [];
  try {
    const res = await fetchWosAllianceRoster(2217, alliance.tag);
    roster = (res.members ?? []).sort((a, b) => (b.power ?? 0) - (a.power ?? 0));
  } catch {
    roster = [];
  }

  return (
    <>
      <section className="page-hero alliance-hero" style={{ ["--banner" as string]: alliance.bannerColor }}>
        <div className="container stack" style={{ ["--stack-gap" as string]: "1.5rem" }}>
          <nav className="alliance-switcher" aria-label="Switch alliance hub">
            <Link href="/alliances" className="alliance-tab">← All alliances</Link>
            {all.slice(0, 5).map((item) => (
              <Link
                key={item.tag}
                href={`/alliances/${item.tag}`}
                aria-current={item.id === alliance.id ? "page" : undefined}
                className={`alliance-tab ${item.id === alliance.id ? "is-active" : ""}`}
                style={{ ["--tab-accent" as string]: item.bannerColor }}
              >
                <span className="alliance-tab__dot" aria-hidden="true" />
                [{item.tag}]
              </Link>
            ))}
          </nav>

          <div className="hero__grid">
            <div>
              <div className="alliance-card__head" style={{ marginBlockEnd: "1rem" }}>
                <AllianceLogo tag={alliance.tag} className="alliance-hero__tag" />
                <div>
                  <span className="eyebrow" style={{ color: alliance.bannerColor }}>
                    Alliance hub{alliance.rank ? ` · Rank #${alliance.rank}` : ""}
                  </span>
                  <h1 style={{ fontSize: "var(--fs-h1)", marginBlock: "0.25rem 0" }}>{alliance.name}</h1>
                </div>
              </div>

              <div className="cluster" style={{ ["--cluster-gap" as string]: "0.5rem", marginBlockEnd: "1rem" }}>
                {alliance.napMember ? <span className="badge">NAP Member</span> : null}
                {alliance.recruiting ? <span className="badge badge--success">Recruiting</span> : <span className="badge badge--muted">Recruitment Closed</span>}
                <span className="badge badge--muted">{alliance.timezone}</span>
              </div>

              {alliance.description ? <p className="muted" style={{ maxInlineSize: "58ch", marginBlockEnd: "1.5rem" }}>{alliance.description}</p> : null}

              <div className="cluster">
                <Link href={`/transfer?alliance=${encodeURIComponent(alliance.tag)}`} className="btn btn--fire">
                  Apply to [{alliance.tag}] <Icon name="arrow" size={18} />
                </Link>
                <Link href="/events" className="btn btn--ghost">Full state calendar</Link>
              </div>
            </div>

            {next ? (
              <TiltCard className="countdown-card" ariaLabelledBy="alliance-next-event">
                <div className="cluster" style={{ justifyContent: "space-between" }}>
                  <span className="badge" style={{ ["--badge" as string]: alliance.bannerColor }}>
                    {next.live ? "Happening now" : `Next [${alliance.tag}] event`}
                  </span>
                  <span className="muted text-sm"><UtcClock /></span>
                </div>
                <h2 id="alliance-next-event" style={{ fontSize: "var(--fs-h3)", marginBlockStart: "1rem" }}>{next.title}</h2>
                <Countdown target={next.nextAt.toISOString()} />
                <p className="muted text-sm">
                  Your time: <LocalTime iso={next.nextAt.toISOString()} fallback={formatUtc(next.nextAt)} />
                </p>
              </TiltCard>
            ) : (
              <div className="card">
                <p className="muted">No upcoming events assigned to [{alliance.tag}] yet.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section--tight" aria-label="Alliance details">
        <Reveal direction="down" className="container stats">
          <div className="stat"><div className="stat__value">{formatPower(alliance.powerM)}</div><div className="stat__label">Alliance power</div></div>
          {R5_CHIEF_IDS[alliance.tag] ? (
            <ChiefModalTrigger chiefId={R5_CHIEF_IDS[alliance.tag]} fallbackName={alliance.leader} roleLabel={`[${alliance.tag}] R5`} className="stat card--hover">
              <div className="stat__value">{alliance.leader}</div>
              <div className="stat__label">R5 Leader · Click for card</div>
            </ChiefModalTrigger>
          ) : (
            <div className="stat"><div className="stat__value">{alliance.leader}</div><div className="stat__label">R5 Leader</div></div>
          )}
          <div className="stat"><div className="stat__value">{alliance.minFurnace ?? "Open"}</div><div className="stat__label">Min. Furnace</div></div>
          <div className="stat"><div className="stat__value" style={{ fontSize: "1.35rem" }}>{alliance.language}</div><div className="stat__label">Main language</div></div>
        </Reveal>
      </section>

      <section className="section">
        <div className="container stack" style={{ ["--stack-gap" as string]: "2rem" }}>
          <Reveal direction="left">
            <SectionHead eyebrow="Schedule" title={`[${alliance.tag}] upcoming events`} />
            {events.length ? (
              <ul className="event-list">
                {events.map((e) => <EventItem key={e.id} event={e} />)}
              </ul>
            ) : (
              <p className="empty">No Bear Hunt, Foundry, or Crazy Joe times posted for [{alliance.tag}] yet.</p>
            )}
          </Reveal>
          {alliance.contact ? (
            <p className="card muted text-sm">
              Contact R4/R5: <strong style={{ color: "var(--c-text)" }}>{alliance.contact}</strong>
            </p>
          ) : null}

          {roster.length ? (
            <Reveal direction="up" className="stack" delayMs={60}>
              <SectionHead eyebrow="Live Roster" title={`[${alliance.tag}] members (${roster.length})`} />
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">Rank</th>
                      <th scope="col">Chief</th>
                      <th scope="col">Furnace</th>
                      <th scope="col">Power</th>
                      <th scope="col">Kills</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roster.slice(0, 50).map((m, idx) => (
                      <tr key={`${m.uid ?? m.chief_id ?? "m"}-${idx}`}>
                        <td>{idx + 1}</td>
                        <td><span className="badge badge--muted">{m.alliance_rank_label ?? `R${m.alliance_rank ?? 1}`}</span></td>
                        <th scope="row">{m.nick_name ?? m.chief_id ?? "Unknown"}</th>
                        <td>{m.furnace_level ?? "—"}</td>
                        <td style={{ fontVariantNumeric: "tabular-nums" }}>{formatCompact(m.power)}</td>
                        <td className="muted" style={{ fontVariantNumeric: "tabular-nums" }}>{formatCompact(m.kills)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>
    </>
  );
}
