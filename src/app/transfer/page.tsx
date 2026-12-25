import type { Metadata } from "next";
import { getAlliances, getStateInfo, getStateStats, parseStateMetrics } from "@/lib/queries";
import { PageHero } from "@/components/PageHero";
import { TransferForm } from "@/components/TransferForm";
import { CoordinatorCards } from "@/components/CoordinatorCards";
import { Icon, type IconName } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Transfer" };
export const revalidate = 60;

const reasons: { icon: IconName; title: string; text: string }[] = [
  { icon: "shield", title: "Stable NAP", text: "Top alliances respect a clear Non-Aggression Pact — grow without getting zeroed." },
  { icon: "flame", title: "Organized SvS", text: "Coordinated rally leaders, prep-day guides, and Discord voice during battle." },
  { icon: "trophy", title: "Fair Sunfire rotation", text: "Castle and facilities rotate between alliances so everyone gets rewards." },
  { icon: "users", title: "Active community", text: "Multi-language alliances and helpful veterans for every stage of the game." },
];

export default async function TransferPage({
  searchParams,
}: {
  searchParams: Promise<{ alliance?: string }>;
}) {
  const [{ alliance: requestedTag }, state, stats, allAlliances] = await Promise.all([
    searchParams,
    getStateInfo(),
    getStateStats(),
    getAlliances(),
  ]);
  const metrics = parseStateMetrics(state.metrics);
  const alliances = allAlliances.filter((a) => a.recruiting).map((a) => ({ tag: a.tag, name: a.name }));
  const normalized = requestedTag?.trim().toUpperCase() ?? "";
  const defaultAlliance = alliances.some((a) => a.tag.toUpperCase() === normalized) ? normalized : "";

  return (
    <>
      <PageHero eyebrow={state.transferOpen ? "Transfers open" : "Transfers closed"} title={`Why State ${state.number}?`}>
        We welcome active players looking for an organized, competitive, and friendly state.
      </PageHero>

      <section className="section--tight">
        <Reveal direction="down" className="container stats">
          <div className="stat" style={{ borderColor: "rgb(255 122 61 / 0.35)" }}>
            <div className="stat__value" style={{ color: "var(--c-fire)" }}>{stats.svsWins} / {stats.svsTotal}</div>
            <div className="stat__label">SvS Battle Wins</div>
          </div>
          <div className="stat" style={{ borderColor: "rgb(94 200 255 / 0.35)" }}>
            <div className="stat__value" style={{ color: "var(--c-ice-2)" }}>{metrics.active30d ? metrics.active30d.toLocaleString() : "1,100+"}</div>
            <div className="stat__label">Active Chiefs (30d)</div>
          </div>
          <div className="stat" style={{ borderColor: "rgb(52 211 153 / 0.35)" }}>
            <div className="stat__value" style={{ color: "var(--c-success)" }}>Zero-Hit KE</div>
            <div className="stat__label">Peaceful &amp; Free Alliance Hopping</div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal direction="up" className="container grid" style={{ ["--grid-min" as string]: "15rem" }}>
          {reasons.map((r) => (
            <article key={r.title} className="card stack" style={{ ["--stack-gap" as string]: "0.6rem" }}>
              <span style={{ color: "var(--c-ice)" }}><Icon name={r.icon} size={28} /></span>
              <h3>{r.title}</h3>
              <p className="muted text-sm">{r.text}</p>
            </article>
          ))}
        </Reveal>
      </section>

      <section className="section" style={{ paddingBlockStart: 0 }}>
        <Reveal direction="up" className="container stack" style={{ ["--stack-gap" as string]: "1.25rem" }}>
          <div className="stack" style={{ ["--stack-gap" as string]: "0.35rem" }}>
            <span className="eyebrow">Leadership Contacts</span>
            <h2 style={{ fontSize: "var(--fs-h2)" }}>Transfer Coordinators</h2>
          </div>
          <CoordinatorCards />
        </Reveal>
      </section>

      <section className="section" style={{ paddingBlockStart: 0 }}>
        <div className="container split">
          <Reveal direction="left" className="card stack">
            <h2 style={{ fontSize: "var(--fs-h3)" }}>Requirements & process</h2>
            <ol className="stack muted" style={{ paddingInlineStart: "1.2rem", ["--stack-gap" as string]: "0.5rem" }}>
              <li>Check the power cap for the current transfer window (Special / Ordinary invite).</li>
              <li>Prepare enough Transfer Passes for your power level.</li>
              <li>Submit the form — our council reviews every application.</li>
              <li>Join our Discord for a short chat and alliance placement.</li>
              <li>Transfer during the window and follow the state rules.</li>
            </ol>
            {state.discordUrl ? (
              <a className="btn btn--ghost" href={state.discordUrl} target="_blank" rel="noopener noreferrer" style={{ justifySelf: "start", inlineSize: "fit-content" }}>
                <Icon name="discord" /> Ask on Discord
              </a>
            ) : null}
          </Reveal>

          <Reveal direction="right" delayMs={60} className="card">
            {state.transferOpen ? (
              <TransferForm alliances={alliances} defaultAlliance={defaultAlliance} />
            ) : (
              <p className="empty">The transfer window is currently closed. Follow our Discord for the next opening.</p>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}
