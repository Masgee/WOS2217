"use client";

import Link from "next/link";
import { useState } from "react";
import { TiltCard } from "./TiltCard";
import { ChiefModalTrigger } from "./ChiefModalTrigger";

type Coordinator = {
  chiefId: string;
  name: string;
  tag: string;
  role: string;
  languages: string;
  note: string;
  accent: string;
  imageBase: string;
};

const COORDINATORS: Coordinator[] = [
  {
    chiefId: "270092543",
    name: "এ 유리아 YuƦia এ",
    tag: "ZOA",
    role: "Transfer Coordinator",
    languages: "Korean · English",
    note: "Click card to view live stats, or contact in-game / Discord for Special Invites.",
    accent: "#a78bfa",
    imageBase: "/heroes/Yuria",
  },
  {
    chiefId: "330238636",
    name: "BP",
    tag: "DWN",
    role: "Transfer Coordinator",
    languages: "Multi-language · English",
    note: "Click card to view live stats, or contact in-game / Discord for alliance matching.",
    accent: "#34d399",
    imageBase: "/heroes/BP",
  },
];

const EXTS = [".png", ".jpeg", ".jpg", ".webp"];

function CoordinatorAvatar({ name, imageBase, accent }: { name: string; imageBase: string; accent: string }) {
  const [attempt, setAttempt] = useState(0);
  const src = attempt < EXTS.length ? `${imageBase}${EXTS[attempt]}` : null;

  return (
    <div className="coord-card__avatar" style={{ ["--coord-accent" as string]: accent }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} onError={() => setAttempt((a) => a + 1)} />
      ) : (
        <span aria-hidden="true">{name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "TR"}</span>
      )}
    </div>
  );
}

export function CoordinatorCards() {
  return (
    <div className="split">
      {COORDINATORS.map((c) => (
        <TiltCard key={c.tag} className="card coord-card" maxDeg={6}>
          <div className="coord-card__accent" style={{ background: c.accent }} aria-hidden="true" />
          <div className="coord-card__head">
            <CoordinatorAvatar name={c.name} imageBase={c.imageBase} accent={c.accent} />
            <div className="stack" style={{ ["--stack-gap" as string]: "0.35rem" }}>
              <div className="cluster" style={{ ["--cluster-gap" as string]: "0.45rem" }}>
                <Link
                  href={`/alliances/${c.tag}`}
                  className="badge"
                  style={{ ["--badge" as string]: c.accent, textDecoration: "none" }}
                >
                  [{c.tag}]
                </Link>
                <span className="badge badge--gold">{c.role}</span>
              </div>
              <ChiefModalTrigger
                chiefId={c.chiefId}
                fallbackName={c.name}
                roleLabel="Transfer Coordinator"
                fallbackAvatar={`${c.imageBase}.png`}
              >
                <h3 style={{ fontSize: "1.25rem", textDecoration: "underline", textUnderlineOffset: "0.2em" }}>{c.name}</h3>
              </ChiefModalTrigger>
              <span className="muted text-sm">{c.languages} · ID {c.chiefId}</span>
            </div>
          </div>
          <p className="muted text-sm">{c.note}</p>
        </TiltCard>
      ))}
    </div>
  );
}
