import Link from "next/link";
import {
  getAlliances,
  getAnnouncements,
  getGuides,
  getStateInfo,
  getStateStats,
  getSvsRecords,
  getUpcomingEvents,
  parseStateMetrics,
} from "@/lib/queries";
import { fetchWosPlayer } from "@/lib/wos-stats";
import { daysSince, formatPower, formatUtc } from "@/lib/format";
import { eventCategories } from "@/lib/site";
import { getLocale, getMessages, pickTranslated } from "@/lib/i18n";
import { Countdown } from "@/components/Countdown";
import { LocalTime, UtcClock } from "@/components/LocalTime";
import { EventItem } from "@/components/EventItem";
import { AllianceCard } from "@/components/AllianceCard";
import { AllianceScheduleTabs, type TabEvent } from "@/components/AllianceScheduleTabs";
import { SectionHead } from "@/components/PageHero";
import { Icon, type IconName } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { TiltCard } from "@/components/TiltCard";
import { ChiefModalTrigger } from "@/components/ChiefModalTrigger";
import { PRESIDENT_CHIEF_ID } from "@/lib/chiefs";

export const revalidate = 60;

const levelBadge: Record<string, string> = { info: "", important: "badge--gold", event: "badge--violet", svs: "badge--fire" };
const levelColor: Record<string, string> = { info: "var(--c-ice)", important: "var(--c-gold)", event: "var(--c-violet)", svs: "var(--c-fire)" };

export default async function HomePage() {
  const locale = await getLocale();
  const t = getMessages(locale);

  const [state, stats, allEvents, rawAnnouncements, allAlliances, allGuides, svsList, presProfile] = await Promise.all([
    getStateInfo(),
    getStateStats(),
    getUpcomingEvents(),
    getAnnouncements(3),
    getAlliances(),
    getGuides(),
    getSvsRecords(),
    fetchWosPlayer("293961257").catch(() => null),
  ]);
  const presidentAvatar = presProfile?.player?.avatar_url ?? null;
  const topAlliances = allAlliances.slice(0, 5);
  const latestSvs = svsList[0] ?? null;
  const rawGuides = allGuides.slice(0, 3);

  const announcements = rawAnnouncements.map((a) => pickTranslated(a, locale));
  const guides = rawGuides.map((g) => pickTranslated(g, locale));
  const metrics = parseStateMetrics(state.metrics);

  const stateEvents = allEvents.filter((e) => e.category !== "alliance");
  const nextStateEvent = stateEvents.find((e) => e.category === "svs" || e.category === "castle") ?? stateEvents[0];
  const nextSvsEvent = stateEvents.find((e) => e.category === "svs") ?? nextStateEvent;
  const nextCastleEvent = stateEvents.find((e) => e.category === "castle") ?? nextStateEvent;
  const recruitingCount = topAlliances.filter((a) => a.recruiting).length;

  const allianceEvents: TabEvent[] = allEvents
    .filter((e) => e.category === "alliance" && e.alliance !== null)
    .map((e) => ({
      id: e.id,
      title: e.title,
      nextAtIso: e.nextAt.toISOString(),
      day: e.nextAt.getUTCDate(),
      month: e.nextAt.toLocaleString("en", { month: "short", timeZone: "UTC" }),
      durationMin: e.durationMin,
      recurrence: e.recurrence,
      description: e.description,
      live: e.live,
      allianceTag: e.alliance!.tag,
      allianceColor: e.alliance!.bannerColor,
    }));

  const tabAlliances = topAlliances.map((a) => ({
    id: a.id,
    tag: a.tag,
    name: a.name,
    bannerColor: a.bannerColor,
  }));

  const hubTiles: { href: string; icon: IconName; title: string; subtitle: string; color: string }[] = [
    { href: "/leaderboards", icon: "trophy", title: "Leaderboards", subtitle: `State ${state.number} Top 50 rankings`, color: "var(--c-gold)" },
    { href: "/alliances", icon: "users", title: t.home.hubAlliancesTitle, subtitle: `${recruitingCount} ${t.home.hubAlliancesSub} · ${formatPower(stats.totalPowerM)}`, color: "var(--c-violet)" },
    { href: "/facilities", icon: "compass", title: "74 Facilities", subtitle: "Live owners & protection timers", color: "var(--c-success)" },
    { href: "/rules", icon: "shield", title: t.nav.rules, subtitle: t.home.hubRulesSub, color: "var(--c-success)" },
    { href: "/events", icon: "calendar", title: t.home.hubEventsTitle, subtitle: t.home.hubEventsSub, color: "var(--c-ice)" },
    { href: "/hall-of-fame", icon: "swords", title: t.home.hubSvsTitle, subtitle: `${stats.svsWins} ${t.home.hubSvsSub} ${stats.svsTotal}`, color: "var(--c-fire)" },
    { href: "/guides", icon: "book", title: t.home.hubGuidesTitle, subtitle: `${guides.length}+ ${t.home.hubGuidesSub}`, color: "var(--c-violet)" },
    { href: "/transfer", icon: "flame", title: t.home.hubTransferTitle, subtitle: state.transferOpen ? t.home.hubTransferOpen : t.home.hubTransferClosed, color: "var(--c-fire)" },
  ];

  const countdownUnits = { d: t.common.days, h: t.common.hours, m: t.common.min, s: t.common.sec };

  return (
    <>
      {/* 1. Top Status Bar */}
      <section className="container" aria-label="State status ticker">
        <div className="ticker">
          <div className="ticker-card" style={{ ["--ticker-accent" as string]: "var(--c-fire)" }}>
            <div className="ticker-card__meta">
              <span className="ticker-card__kicker">{t.home.tickerNextSvs}</span>
              <span className="ticker-card__value">{nextSvsEvent ? nextSvsEvent.title : "TBA"}</span>
              {nextSvsEvent ? (
                <span className="muted text-sm">
                  <LocalTime iso={nextSvsEvent.nextAt.toISOString()} fallback={formatUtc(nextSvsEvent.nextAt)} withZone={false} />
                </span>
              ) : null}
            </div>
            <Link href="/events" className="ticker-card__btn">{t.home.tickerSchedule}</Link>
          </div>

          <div className="ticker-card" style={{ ["--ticker-accent" as string]: state.transferOpen ? "var(--c-success)" : "var(--c-muted)" }}>
            <div className="ticker-card__meta">
              <span className="ticker-card__kicker">{t.home.tickerTransfer}</span>
              <span className="ticker-card__value">{state.transferOpen ? `${t.home.tickerOpen} · ${recruitingCount} ${t.home.tickerAlliances}` : t.home.tickerClosed}</span>
              <span className="muted text-sm">State {state.number} {t.home.tickerRecruitment}</span>
            </div>
            <Link href="/transfer" className="ticker-card__btn">{state.transferOpen ? t.home.tickerApply : t.home.tickerDetails}</Link>
          </div>

          <div className="ticker-card" style={{ ["--ticker-accent" as string]: "var(--c-gold)" }}>
            <div className="ticker-card__meta">
              <span className="ticker-card__kicker">{latestSvs ? `${t.home.tickerLastSvs} · vs #${latestSvs.opponentState}` : "Sunfire Castle"}</span>
              <span className="ticker-card__value">
                {latestSvs
                  ? `Prep ${latestSvs.prepResult.toUpperCase()} · Battle ${latestSvs.battleResult.toUpperCase()}`
                  : (nextCastleEvent?.title ?? "Sunfire Rotation")}
              </span>
              <span className="muted text-sm">{t.home.tickerOverall} {stats.svsWins}/{stats.svsTotal} {t.home.tickerBattleWins}</span>
            </div>
            <Link href="/hall-of-fame" className="ticker-card__btn">{t.home.tickerResults}</Link>
          </div>
        </div>
      </section>

      {/* 2. Hero + State Stats */}
      <section className="hero" style={{ paddingBlockStart: "clamp(2rem, 1.5rem + 3vw, 3.5rem)" }}>
        <svg className="hero__backdrop" viewBox="0 0 1200 320" preserveAspectRatio="none" aria-hidden="true">
          <path fill="currentColor" fillOpacity="0.16" d="M0 320 L0 230 L140 160 L270 215 L420 125 L560 200 L600 95 L640 200 L780 130 L930 210 L1080 150 L1200 220 L1200 320 Z" />
          <path fill="currentColor" fillOpacity="0.28" d="M555 215 L555 130 L578 130 L578 105 L600 72 L622 105 L622 130 L645 130 L645 215 Z" />
        </svg>
        <div className="container hero__grid">
          <div>
            <span className="eyebrow">{t.home.eyebrow}</span>
            <div className="hero__number">{state.number}</div>
            <h1 className="hero__title">{state.name}</h1>
            {state.motto ? <p className="hero__motto">{state.motto}</p> : null}
            <div className="honor-seals">
              {state.president ? (
                <ChiefModalTrigger
                  chiefId={PRESIDENT_CHIEF_ID}
                  fallbackName={state.president}
                  roleLabel="President"
                  fallbackAvatar={presidentAvatar ?? undefined}
                  className="honor-seal honor-seal--gold"
                >
                  {presidentAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={presidentAvatar} alt="" style={{ inlineSize: "1.35rem", blockSize: "1.35rem", borderRadius: "50%", objectFit: "cover" }} />
                  ) : (
                    <Icon name="trophy" size={14} />
                  )}
                  {state.president}{state.presidentTag ? ` [${state.presidentTag}]` : ""}
                </ChiefModalTrigger>
              ) : null}
              <span className="honor-seal honor-seal--fire">
                <Icon name="swords" size={14} /> {stats.svsWins}/{stats.svsTotal} SvS
              </span>
              <span className="honor-seal honor-seal--mint">
                <Icon name="shield" size={14} /> Peaceful KE
              </span>
            </div>
            <div className="cluster">
              {state.discordUrl ? (
                <a className="btn btn--primary" href={state.discordUrl} target="_blank" rel="noopener noreferrer">
                  <Icon name="discord" /> {t.home.joinDiscord}
                </a>
              ) : null}
              <Link className="btn btn--ghost" href="/transfer">
                {t.home.transferBtn} {state.number} <Icon name="arrow" size={18} />
              </Link>
            </div>
          </div>

          {nextStateEvent ? (
            <TiltCard className="countdown-card" ariaLabelledBy="next-event-title">
              <div className="cluster" style={{ justifyContent: "space-between" }}>
                <span className="badge" style={{ ["--badge" as string]: (eventCategories[nextStateEvent.category] ?? eventCategories.other).color }}>
                  {nextStateEvent.live ? t.home.stateEventLive : t.home.nextStateEvent}
                </span>
                <span className="muted text-sm">{t.home.stateTime} <UtcClock /></span>
              </div>
              <h2 id="next-event-title" style={{ fontSize: "var(--fs-h3)", marginBlockStart: "1rem" }}>{nextStateEvent.title}</h2>
              <Countdown target={nextStateEvent.nextAt.toISOString()} liveLabel={t.common.liveNow} unitLabels={countdownUnits} />
              <p className="muted text-sm">
                {t.home.yourTime} <LocalTime iso={nextStateEvent.nextAt.toISOString()} fallback={formatUtc(nextStateEvent.nextAt)} />
              </p>
            </TiltCard>
          ) : null}
        </div>
      </section>

      <section id="state-stats" className="section--tight" aria-label="State statistics">
        <div className="container">
          <div className="stats">
            <ChiefModalTrigger
              chiefId={PRESIDENT_CHIEF_ID}
              fallbackName={state.president ?? "President"}
              roleLabel="President"
              fallbackAvatar={presidentAvatar ?? undefined}
              className="stat card--hover"
            >
              <div className="stat__value">{state.president ?? "—"}</div>
              <div className="stat__label">{t.home.statPresident}{state.presidentTag ? ` · [${state.presidentTag}]` : ""} · Click for card</div>
            </ChiefModalTrigger>
            <div className="stat"><div className="stat__value">{metrics.statePower ?? formatPower(stats.totalPowerM)}</div><div className="stat__label">{t.home.statTopPower}</div></div>
            <div className="stat"><div className="stat__value">{metrics.active30d ? `${metrics.active30d.toLocaleString()} / ${(metrics.chiefs ?? 0).toLocaleString()}` : `${stats.svsWins}/${stats.svsTotal}`}</div><div className="stat__label">{metrics.active30d ? t.home.statActiveChiefs : t.home.statSvsWins}</div></div>
            <div className="stat"><div className="stat__value">{state.openedAt ? `${daysSince(state.openedAt)}d` : "—"}</div><div className="stat__label">{t.home.statAge}{state.openedAt ? ` · ${formatUtc(state.openedAt, false)}` : ""}</div></div>
          </div>

          {metrics.top100?.length ? (
            <details className="board-details">
              <summary>
                <span>{t.home.boardTotalsTitle}</span>
                <span className="muted text-sm">
                  {metrics.active7d ? `7d: ${metrics.active7d.toLocaleString()} · 14d: ${(metrics.active14d ?? 0).toLocaleString()} · ` : ""}
                  {metrics.totalAlliances ? `${metrics.totalAlliances} Alliances · ` : ""}
                  {t.home.boardTotalsSub} ▾
                </span>
              </summary>
              <div className="board-grid">
                {metrics.top100.map((item) => (
                  <div key={item.label} className="board-tile">
                    <div className="board-tile__label">{item.label}</div>
                    <div className="board-tile__val">{item.value}</div>
                  </div>
                ))}
              </div>
            </details>
          ) : null}
        </div>
      </section>

      {/* 3. Quick Navigation Grid */}
      <section className="section--tight" aria-label="Quick navigation">
        <Reveal direction="up" className="container">
          <div className="hub-grid">
            {hubTiles.map((tile) => (
              <article key={tile.title} className="hub-tile" style={{ ["--tile-accent" as string]: tile.color }}>
                <div className="hub-tile__icon" aria-hidden="true"><Icon name={tile.icon} size={20} /></div>
                <div className="hub-tile__body">
                  <h3><Link href={tile.href} className="card__link">{tile.title}</Link></h3>
                  <p>{tile.subtitle}</p>
                </div>
                <Icon name="arrow" size={16} className="hub-tile__arrow" />
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 4. Featured Spotlight */}
      <section className="section">
        <Reveal direction="up" delayMs={60} className="container">
          <SectionHead eyebrow={t.home.featuredEyebrow} title={t.home.featuredTitle} />
          <div className="featured-grid">
            <article className="card featured-card">
              <div className="stack" style={{ ["--stack-gap" as string]: "0.6rem" }}>
                <span className="badge badge--fire" style={{ inlineSize: "fit-content" }}>{t.home.stateFocus}</span>
                <h3>{nextCastleEvent?.title ?? "Sunfire Castle & SvS"}</h3>
                <p className="muted text-sm">
                  {nextCastleEvent?.description ?? "Coordinate with NAP alliances for Sunfire Castle rotation and SvS battle rallies."}
                </p>
                {nextCastleEvent ? (
                  <p className="text-sm" style={{ color: "var(--c-ice)" }}>
                    {t.home.starts} <LocalTime iso={nextCastleEvent.nextAt.toISOString()} fallback={formatUtc(nextCastleEvent.nextAt)} />
                  </p>
                ) : null}
              </div>
              <div className="cluster" style={{ ["--cluster-gap" as string]: "0.75rem" }}>
                <Link href="/events" className="btn btn--ghost" style={{ inlineSize: "fit-content" }}>
                  {t.home.fullCalendar}
                </Link>
                <Link href="/facilities" className="text-sm muted">
                  74 Facilities
                </Link>
              </div>
            </article>

            <article className="card featured-card featured-card--gold">
              <div className="stack" style={{ ["--stack-gap" as string]: "0.6rem" }}>
                <span className="badge badge--gold" style={{ inlineSize: "fit-content" }}>{t.home.guidesPrep}</span>
                <h3>{t.home.planBeforeSpending}</h3>
                <p className="muted text-sm">{t.home.guidesLead}</p>
                <ul className="checklist">
                  {guides.map((g) => (
                    <li key={g.id}>
                      <Icon name="check" size={16} />
                      <Link href={`/guides/${g.slug}`} style={{ color: "var(--c-text)", textDecoration: "none" }}>{g.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/guides" className="btn btn--ghost" style={{ inlineSize: "fit-content" }}>
                {t.home.browseGuides} <Icon name="arrow" size={16} />
              </Link>
            </article>

            <article className="card featured-card featured-card--discord">
              <div className="stack" style={{ ["--stack-gap" as string]: "0.6rem" }}>
                <span className="badge" style={{ inlineSize: "fit-content" }}>{t.home.communityHub}</span>
                <h3>State {state.number} Discord</h3>
                <p className="muted text-sm">{t.home.discordLead}</p>
                <ul className="checklist">
                  <li><Icon name="check" size={16} /> {t.home.discordPoint1}</li>
                  <li><Icon name="check" size={16} /> {t.home.discordPoint2}</li>
                  <li><Icon name="check" size={16} /> {t.home.discordPoint3}</li>
                </ul>
              </div>
              {state.discordUrl ? (
                <a href={state.discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary" style={{ inlineSize: "fit-content" }}>
                  <Icon name="discord" size={18} /> {t.home.joinDiscord}
                </a>
              ) : null}
            </article>
          </div>
        </Reveal>
      </section>

      {/* 5. Announcements & State Events */}
      <section className="section" style={{ paddingBlockStart: 0 }}>
        <div className="container split">
          <Reveal direction="left">
            <SectionHead eyebrow={t.home.councilEyebrow} title={t.home.announcements} />
            {announcements.length ? (
              <div className="stack">
                {announcements.map((a) => (
                  <article key={a.id} className="card announcement" style={{ ["--accent" as string]: levelColor[a.level] ?? "var(--c-ice)" }}>
                    <div className="cluster" style={{ ["--cluster-gap" as string]: "0.5rem", marginBlockEnd: "0.5rem" }}>
                      {a.pinned ? <span className="badge badge--gold">{t.home.pinned}</span> : null}
                      <span className={`badge ${levelBadge[a.level] ?? ""}`}>{a.level}</span>
                      <time dateTime={a.createdAt.toISOString()}>{formatUtc(a.createdAt, false)}</time>
                    </div>
                    <h3>{a.title}</h3>
                    <p className="muted">{a.body}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty">{t.home.noAnnouncements}</p>
            )}
          </Reveal>

          <Reveal direction="right" delayMs={80}>
            <SectionHead eyebrow={t.home.stateWide} title={t.home.stateEvents} action={<Link href="/events">{t.home.fullCalendar}</Link>} />
            {stateEvents.length ? (
              <ul className="event-list">{stateEvents.slice(0, 5).map((e) => <EventItem key={e.id} event={e} />)}</ul>
            ) : (
              <p className="empty">{t.home.noStateEvents}</p>
            )}
          </Reveal>
        </div>
      </section>

      {/* 6. 5 Main Alliances Schedule Tabs */}
      <section className="section" id="alliance-schedules">
        <Reveal direction="up" className="container">
          <SectionHead
            eyebrow={t.home.top5Eyebrow}
            title={t.home.allianceSchedules}
            action={<Link href="/alliances">{t.home.compareAll}</Link>}
          />
          <p className="muted" style={{ marginBlockStart: "-1rem", marginBlockEnd: "1.25rem", maxInlineSize: "62ch" }}>
            {t.home.allianceSchedulesDesc}
          </p>
          <AllianceScheduleTabs
            alliances={tabAlliances}
            events={allianceEvents}
            labels={t.tabs}
            common={{ live: t.common.live, repeats: t.common.repeats }}
          />
        </Reveal>
      </section>

      {/* 7. 5 Main Alliances Cards */}
      <section className="section">
        <Reveal direction="up" className="container">
          <SectionHead eyebrow={t.home.unitedNap} title={t.home.fiveMainAlliances} action={<Link href="/alliances">{t.home.allianceDirectory}</Link>} />
          <div className="grid" style={{ ["--grid-min" as string]: "16.5rem" }}>
            {topAlliances.map((a) => <AllianceCard key={a.id} alliance={a} />)}
          </div>
        </Reveal>
      </section>

      {/* 8. Transfer CTA */}
      <section className="section">
        <Reveal direction="up" className="container">
          <div className="cta">
            <div className="stack" style={{ ["--stack-gap" as string]: "0.5rem" }}>
              <span className="eyebrow" style={{ color: "var(--c-fire)" }}>{state.transferOpen ? t.home.transfersOpen : t.home.transfersClosed}</span>
              <h2>{t.home.ctaTitle}</h2>
              <p className="muted">{t.home.ctaDesc}</p>
            </div>
            <Link className="btn btn--fire" href="/transfer">{t.home.ctaBtn} <Icon name="flame" size={18} /></Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
