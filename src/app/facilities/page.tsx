import type { Metadata } from "next";
import Link from "next/link";
import { fetchWosFacilities, type WosFacility } from "@/lib/wos-stats";
import { PageHero } from "@/components/PageHero";
import { formatDuration } from "@/lib/format";

export const metadata: Metadata = { title: "Facilities" };
export const revalidate = 180;

const filters = [
  { key: "all", label: "All (74)" },
  { key: "vulnerable", label: "Vulnerable / Open" },
  { key: "protected", label: "Protected" },
  { key: "lv4", label: "Level 4" },
] as const;

export default async function FacilitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter = "all" } = await searchParams;

  let facilities: WosFacility[] = [];
  let apiError = false;
  try {
    facilities = await fetchWosFacilities(2217);
  } catch {
    apiError = true;
  }

  const visible = facilities.filter((f) => {
    if (filter === "vulnerable") return f.is_vulnerable || f.state !== "protected";
    if (filter === "protected") return !f.is_vulnerable && f.state === "protected";
    if (filter === "lv4") return f.level === 4;
    return true;
  });

  const vulnerableCount = facilities.filter((f) => f.is_vulnerable || f.state !== "protected").length;

  return (
    <>
      <PageHero eyebrow="Live Map Data" title="State 2217 Facilities">
        All 74 state facilities with their current controlling alliance, buff bonus, coordinates, and protection status.
      </PageHero>

      <section className="section">
        <div className="container stack" style={{ ["--stack-gap" as string]: "1.5rem" }}>
          <div className="alliance-tabs" role="navigation" aria-label="Filter facilities">
            {filters.map((item) => (
              <Link
                key={item.key}
                href={item.key === "all" ? "/facilities" : `/facilities?filter=${item.key}`}
                className={`alliance-tab ${filter === item.key ? "is-active" : ""}`}
              >
                {item.key === "vulnerable" ? `Vulnerable (${vulnerableCount})` : item.label}
              </Link>
            ))}
          </div>

          {apiError ? (
            <p className="empty">Live facility data is temporarily unavailable. Check back shortly.</p>
          ) : visible.length ? (
            <div className="table-wrap">
              <table className="table">
                <caption>Showing {visible.length} facilities</caption>
                <thead>
                  <tr>
                    <th scope="col">Facility</th>
                    <th scope="col">Lv</th>
                    <th scope="col">Buff</th>
                    <th scope="col">Owner</th>
                    <th scope="col">Coords</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((f) => {
                    const isOpen = f.is_vulnerable || f.state !== "protected";
                    const remMin = f.time_remaining_s ? Math.ceil(f.time_remaining_s / 60) : 0;
                    return (
                      <tr key={f.facility_id}>
                        <th scope="row">{f.name}</th>
                        <td>Lv.{f.level}</td>
                        <td className="muted">{f.buff?.name ? `${f.buff.name}${f.buff.pct ? ` (+${f.buff.pct}%)` : ""}` : "—"}</td>
                        <td>
                          {f.owner?.abbr ? (
                            <Link href={`/alliances/${f.owner.abbr}`} className="badge" style={{ textDecoration: "none" }}>
                              [{f.owner.abbr}]
                            </Link>
                          ) : (
                            <span className="muted">Unoccupied</span>
                          )}
                        </td>
                        <td className="muted">({f.x}, {f.y})</td>
                        <td>
                          {isOpen ? (
                            <span className="badge badge--fire">{f.state ?? "Vulnerable"}</span>
                          ) : (
                            <span className="badge badge--success">
                              Protected{remMin > 0 ? ` · ${formatDuration(remMin)}` : ""}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty">No facilities match this filter.</p>
          )}
        </div>
      </section>
    </>
  );
}
