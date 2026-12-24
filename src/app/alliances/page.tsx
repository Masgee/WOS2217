import type { Metadata } from "next";
import { getAlliances } from "@/lib/queries";
import { PageHero } from "@/components/PageHero";
import { AllianceCard } from "@/components/AllianceCard";
import { formatPower } from "@/lib/format";

export const metadata: Metadata = { title: "Alliances" };
export const revalidate = 60;

export default async function AlliancesPage() {
  const alliances = await getAlliances();
  const recruiting = alliances.filter((a) => a.recruiting);

  return (
    <>
      <PageHero eyebrow="Directory" title="Alliances of State 2217">
        Every alliance, their leaders, time zones, and whether they are recruiting right now.
      </PageHero>

      <section className="section">
        <div className="container stack" style={{ ["--stack-gap" as string]: "2.5rem" }}>
          {alliances.length ? (
            <div className="grid">{alliances.map((a) => <AllianceCard key={a.id} alliance={a} />)}</div>
          ) : (
            <p className="empty">No alliances registered yet.</p>
          )}

          <div className="table-wrap">
            <table className="table">
              <caption>Power ranking · {recruiting.length} recruiting</caption>
              <thead>
                <tr><th scope="col">#</th><th scope="col">Alliance</th><th scope="col">R5</th><th scope="col">Power</th><th scope="col">Timezone</th><th scope="col">Status</th></tr>
              </thead>
              <tbody>
                {alliances.map((a, i) => (
                  <tr key={a.id}>
                    <td>{a.rank ?? i + 1}</td>
                    <th scope="row">[{a.tag}] {a.name}</th>
                    <td>{a.leader}</td>
                    <td>{formatPower(a.powerM)}</td>
                    <td>{a.timezone}</td>
                    <td>{a.recruiting ? <span className="badge badge--success">Open</span> : <span className="badge badge--muted">Closed</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
