import Link from "next/link";
import type { Alliance } from "@prisma/client";
import { formatPower } from "@/lib/format";
import { AllianceLogo } from "./AllianceLogo";

export function AllianceCard({ alliance: a }: { alliance: Alliance }) {
  return (
    <article className="card card--hover alliance-card" style={{ ["--banner" as string]: a.bannerColor }}>
      <div className="alliance-card__head">
        <AllianceLogo tag={a.tag} />
        <div>
          <h3>
            <Link href={`/alliances/${a.tag}`} className="card__link">{a.name}</Link>
          </h3>
          <p className="muted text-sm">[{a.tag}]{a.rank ? ` · Rank #${a.rank}` : ""}</p>
        </div>
      </div>
      <div className="cluster" style={{ ["--cluster-gap" as string]: "0.4rem" }}>
        {a.napMember ? <span className="badge">NAP</span> : null}
        {a.recruiting ? <span className="badge badge--success">Recruiting</span> : <span className="badge badge--muted">Closed</span>}
      </div>
      {a.description ? <p className="muted text-sm">{a.description}</p> : null}
      <dl>
        <div><dt>Power</dt><dd>{formatPower(a.powerM)}</dd></div>
        <div><dt>R5</dt><dd>{a.leader}</dd></div>
        <div><dt>Language</dt><dd>{a.language}</dd></div>
        <div><dt>Timezone</dt><dd>{a.timezone}</dd></div>
        {a.minFurnace ? <div><dt>Min. Furnace</dt><dd>{a.minFurnace}</dd></div> : null}
        {a.contact ? <div><dt>Contact</dt><dd>{a.contact}</dd></div> : null}
      </dl>
    </article>
  );
}
