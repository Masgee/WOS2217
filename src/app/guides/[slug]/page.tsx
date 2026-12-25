import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getLocale, pickTranslated } from "@/lib/i18n";
import { guideCategories } from "@/lib/site";
import { PageHero } from "@/components/PageHero";
import { BearHuntGuide } from "@/components/BearHuntGuide";
import { HeroTierGuide } from "@/components/HeroTierGuide";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

async function getGuide(slug: string) {
  return prisma.guide.findFirst({ where: { slug, published: true } });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await getGuide((await params).slug);
  return guide ? { title: guide.title, description: guide.summary } : { title: "Guide not found" };
}

export default async function GuidePage({ params }: Props) {
  const locale = await getLocale();
  const rawGuide = await getGuide((await params).slug);
  if (!rawGuide) notFound();
  const guide = pickTranslated(rawGuide, locale);

  return (
    <>
      <PageHero eyebrow={guideCategories[guide.category] ?? "Guide"} title={guide.title}>{guide.summary}</PageHero>
      <section className="section">
        <div className="container stack" style={{ ["--stack-gap" as string]: "2rem" }}>
          {guide.slug === "bear-hunt" ? (
            <BearHuntGuide locale={locale} />
          ) : guide.slug.includes("tier") || guide.slug.includes("hero") ? (
            <HeroTierGuide locale={locale} />
          ) : (
            /* Content is stored as plain text. Upgrade path: store Markdown and render with a sanitizing renderer. */
            <article className="prose card" style={{ maxInlineSize: "none" }}>
              {guide.content.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
            </article>
          )}
          <Link href="/guides">← Back to all guides</Link>
        </div>
      </section>
    </>
  );
}
