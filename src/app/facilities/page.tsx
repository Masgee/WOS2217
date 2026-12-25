import type { Metadata } from "next";
import { fetchWosFacilities, type WosFacility } from "@/lib/wos-stats";
import { getAlliances } from "@/lib/queries";
import { PageHero } from "@/components/PageHero";
import { FacilitiesView } from "@/components/FacilitiesView";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Facilities" };
export const revalidate = 180;

export default async function FacilitiesPage() {
  let facilities: WosFacility[] = [];
  let apiError = false;

  const [alliances] = await Promise.all([
    getAlliances(),
    fetchWosFacilities(2217)
      .then((res) => {
        facilities = res;
      })
      .catch(() => {
        apiError = true;
      }),
  ]);

  const colorByTag = Object.fromEntries(alliances.map((a) => [a.tag.toUpperCase(), a.bannerColor]));

  return (
    <>
      <PageHero eyebrow="Live Map Data" title="State 2217 Facilities">
        Search and filter all 74 state facilities by alliance owner, buff, level, or protection status.
      </PageHero>

      <section className="section">
        <Reveal direction="up" className="container">
          {apiError ? (
            <p className="empty">Live facility data is temporarily unavailable. Check back shortly.</p>
          ) : (
            <FacilitiesView facilities={facilities} colorByTag={colorByTag} />
          )}
        </Reveal>
      </section>
    </>
  );
}
