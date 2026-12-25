import type { Metadata } from "next";
import Link from "next/link";
import { getGuides } from "@/lib/queries";
import { getLocale, pickTranslated } from "@/lib/i18n";
import { guideCategories } from "@/lib/site";
import { PageHero } from "@/components/PageHero";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Guides" };
export const revalidate = 60;

export default async function GuidesPage() {
  const locale = await getLocale();
  const rawGuides = await getGuides();
  const guides = rawGuides.map((g) => pickTranslated(g, locale));

  return (
    <>
      <PageHero eyebrow="Knowledge base" title="Guides & Tools">
        Strategy guides written by State 2217 veterans — from your first furnace to SvS battle day.
      </PageHero>
      <section className="section">
        <Reveal direction="up" className="container">
          {guides.length ? (
            <div className="grid">
              {guides.map((g) => (
                <article key={g.id} className="card card--hover stack" style={{ ["--stack-gap" as string]: "0.6rem" }}>
                  <span className="badge badge--violet" style={{ justifySelf: "start", inlineSize: "fit-content" }}>{guideCategories[g.category] ?? g.category}</span>
                  <h3><Link className="card__link" href={`/guides/${g.slug}`}>{g.title}</Link></h3>
                  <p className="muted text-sm">{g.summary}</p>
                  <span className="cluster text-sm" style={{ color: "var(--c-ice)", ["--cluster-gap" as string]: "0.35rem" }}>Read guide <Icon name="arrow" size={16} /></span>
                </article>
              ))}
            </div>
          ) : (
            <p className="empty">No guides published yet.</p>
          )}
        </Reveal>
      </section>
    </>
  );
}
