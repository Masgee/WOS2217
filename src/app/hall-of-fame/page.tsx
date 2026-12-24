import type { Metadata } from "next";
import { getPresidents, getSvsRecords } from "@/lib/queries";
import { formatUtc } from "@/lib/format";
import { PageHero } from "@/components/PageHero";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "Hall of Fame" };
export const revalidate = 60;

function Result({ value }: { value: string }) {
  const cls = value === "win" ? "badge--success" : value === "loss" ? "badge--danger" : "badge--muted";
  return <span className={`badge ${cls}`}>{value}</span>;
}

export default async function HallOfFamePage() {
  const [presidents, svs] = await Promise.all([getPresidents(), getSvsRecords()]);

  return (
    <>
      <PageHero eyebrow="Legacy" title="Hall of Fame">
        The leaders who guided State 2217 and the battles that defined us.
      </PageHero>

      <section className="section">
        <div className="container stack" style={{ ["--stack-gap" as string]: "3rem" }}>
          <div>
            <h2 className="cluster" style={{ fontSize: "var(--fs-h2)", marginBlockEnd: "1.5rem" }}><Icon name="trophy" size={28} /> Presidents</h2>
            {presidents.length ? (
              <div className="grid" style={{ ["--grid-min" as string]: "15rem" }}>
                {presidents.map((p) => (
                  <article key={p.id} className="card">
                    {!p.termEnd ? <span className="badge badge--gold">Current</span> : null}
                    <h3 style={{ marginBlockStart: "0.5rem" }}>{p.name}</h3>
                    <p className="muted text-sm">{p.alliance ? `[${p.alliance}] · ` : ""}{formatUtc(p.termStart, false)} – {p.termEnd ? formatUtc(p.termEnd, false) : "present"}</p>
                    {p.note ? <p className="text-sm" style={{ marginBlockStart: "0.5rem" }}>{p.note}</p> : null}
                  </article>
                ))}
              </div>
            ) : <p className="empty">No presidents recorded yet.</p>}
          </div>

          <div className="table-wrap">
            <table className="table">
              <caption>State vs State history</caption>
              <thead><tr><th scope="col">Date</th><th scope="col">Opponent</th><th scope="col">Prep</th><th scope="col">Battle</th><th scope="col">Notes</th></tr></thead>
              <tbody>
                {svs.length ? svs.map((r) => (
                  <tr key={r.id}>
                    <td>{formatUtc(r.date, false)}</td>
                    <th scope="row">State {r.opponentState}</th>
                    <td><Result value={r.prepResult} /></td>
                    <td><Result value={r.battleResult} /></td>
                    <td className="muted">{r.notes ?? "—"}</td>
                  </tr>
                )) : <tr><td colSpan={5} className="muted">No SvS records yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
