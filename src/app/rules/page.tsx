import type { Metadata } from "next";
import { getRules } from "@/lib/queries";
import { getLocale, pickTranslated } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";
import { ruleCategories } from "@/lib/site";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Rules & NAP" };
export const revalidate = 60;

export default async function RulesPage() {
  const locale = await getLocale();
  const rawRules = await getRules();
  const rules = rawRules.map((r) => pickTranslated(r, locale));
  const groups = Object.entries(ruleCategories)
    .map(([key, label]) => ({ key, label, items: rules.filter((r) => r.category === key) }))
    .filter((g) => g.items.length);
  const lastUpdate = rules.reduce<Date | null>((m, r) => (!m || r.updatedAt > m ? r.updatedAt : m), null);

  return (
    <>
      <PageHero eyebrow="Diplomacy" title="State Rules & NAP">
        The agreements every alliance in State 2217 follows. Breaking these rules may lead to sanctions decided by the council.
      </PageHero>

      <section className="section">
        <div className="container rules-layout">
          <Reveal direction="left">
            <nav className="toc card" aria-label="Rule categories">
              <p className="eyebrow" style={{ marginBlockEnd: "0.75rem" }}>Sections</p>
              <ol>
                {groups.map((g) => <li key={g.key}><a href={`#${g.key}`}>{g.label}</a></li>)}
              </ol>
              {lastUpdate ? <p className="muted text-sm" style={{ marginBlockStart: "1rem" }}>Last updated {lastUpdate.toISOString().slice(0, 10)}</p> : null}
            </nav>
          </Reveal>

          <div className="stack" style={{ ["--stack-gap" as string]: "2.5rem" }}>
            {groups.length ? (
              groups.map((g, i) => (
                <Reveal key={g.key} direction={i % 2 === 0 ? "right" : "up"}>
                  <section id={g.key} className="rule-group" aria-labelledby={`${g.key}-title`}>
                    <h2 id={`${g.key}-title`}>{g.label}</h2>
                    <div className="stack" style={{ ["--stack-gap" as string]: "0.75rem" }}>
                      {g.items.map((r) => (
                        <article key={r.id} className="rule">
                          <h3>{r.title}</h3>
                          <p>{r.body}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                </Reveal>
              ))
            ) : (
              <p className="empty">Rules have not been published yet.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
