import type { Metadata } from "next";
import { getAlliances, getStateInfo } from "@/lib/queries";
import { PageHero } from "@/components/PageHero";
import { TransferForm } from "@/components/TransferForm";
import { Icon, type IconName } from "@/components/Icon";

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
  const [{ alliance: requestedTag }, state, allAlliances] = await Promise.all([
    searchParams,
    getStateInfo(),
    getAlliances(),
  ]);
  const alliances = allAlliances.filter((a) => a.recruiting).map((a) => ({ tag: a.tag, name: a.name }));
  const normalized = requestedTag?.trim().toUpperCase() ?? "";
  const defaultAlliance = alliances.some((a) => a.tag.toUpperCase() === normalized) ? normalized : "";

  return (
    <>
      <PageHero eyebrow={state.transferOpen ? "Transfers open" : "Transfers closed"} title={`Why State ${state.number}?`}>
        We welcome active players looking for an organized, competitive, and friendly state.
      </PageHero>

      <section className="section">
        <div className="container grid" style={{ ["--grid-min" as string]: "15rem" }}>
          {reasons.map((r) => (
            <article key={r.title} className="card stack" style={{ ["--stack-gap" as string]: "0.6rem" }}>
              <span style={{ color: "var(--c-ice)" }}><Icon name={r.icon} size={28} /></span>
              <h3>{r.title}</h3>
              <p className="muted text-sm">{r.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingBlockStart: 0 }}>
        <div className="container split">
          <div className="card stack">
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
          </div>

          <div className="card">
            {state.transferOpen ? (
              <TransferForm alliances={alliances} defaultAlliance={defaultAlliance} />
            ) : (
              <p className="empty">The transfer window is currently closed. Follow our Discord for the next opening.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
