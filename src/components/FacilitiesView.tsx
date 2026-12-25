"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { WosFacility } from "@/lib/wos-stats";
import { formatDuration } from "@/lib/format";

export function FacilitiesView({
  facilities,
  colorByTag,
}: {
  facilities: WosFacility[];
  colorByTag: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<"all" | "vulnerable" | "4" | "3" | "2" | "1">("all");
  const [ownerFilter, setOwnerFilter] = useState<string>("ALL");

  const owners = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of facilities) {
      const tag = f.owner?.abbr?.toUpperCase() ?? "OPEN";
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [facilities]);

  const vulnerableCount = useMemo(
    () => facilities.filter((f) => f.is_vulnerable || f.state !== "protected").length,
    [facilities],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facilities
      .filter((f) => {
        const isOpen = f.is_vulnerable || f.state !== "protected";
        if (level === "vulnerable" && !isOpen) return false;
        if (["4", "3", "2", "1"].includes(level) && String(f.level) !== level) return false;

        const tag = f.owner?.abbr?.toUpperCase() ?? "OPEN";
        if (ownerFilter !== "ALL" && tag !== ownerFilter) return false;

        if (!q) return true;
        return (
          f.name.toLowerCase().includes(q) ||
          (f.buff?.name ?? "").toLowerCase().includes(q) ||
          tag.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.level - a.level || a.facility_id - b.facility_id);
  }, [facilities, level, ownerFilter, query]);

  return (
    <div className="stack" style={{ ["--stack-gap" as string]: "1.25rem" }}>
      {/* Filter toolbar */}
      <div className="fac-toolbar">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search facility, buff, or tag (e.g. Defense, ZOE)…"
          aria-label="Search facilities"
          className="fac-search"
        />
        <div className="alliance-tabs" role="tablist" aria-label="Filter by status or level">
          {[
            { k: "all", label: `All (${facilities.length})` },
            { k: "vulnerable", label: `Vulnerable (${vulnerableCount})` },
            { k: "4", label: "Lv.4" },
            { k: "3", label: "Lv.3" },
            { k: "2", label: "Lv.2" },
            { k: "1", label: "Lv.1" },
          ].map((item) => (
            <button
              key={item.k}
              type="button"
              role="tab"
              aria-selected={level === item.k}
              className={`alliance-tab ${level === item.k ? "is-active" : ""}`}
              style={{ minBlockSize: "38px", padding: "0.3rem 0.8rem" }}
              onClick={() => setLevel(item.k as typeof level)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clickable owner filter strip */}
      <div className="cluster" style={{ ["--cluster-gap" as string]: "0.45rem" }}>
        <button
          type="button"
          className={`alliance-tab ${ownerFilter === "ALL" ? "is-active" : ""}`}
          style={{ minBlockSize: "34px", padding: "0.25rem 0.7rem" }}
          onClick={() => setOwnerFilter("ALL")}
        >
          All Owners
        </button>
        {owners.map(([tag, count]) => {
          const accent = tag === "OPEN" ? "var(--c-muted)" : (colorByTag[tag] ?? "var(--c-ice)");
          return (
            <button
              key={tag}
              type="button"
              className={`alliance-tab ${ownerFilter === tag ? "is-active" : ""}`}
              style={{ minBlockSize: "34px", padding: "0.25rem 0.7rem", ["--tab-accent" as string]: accent }}
              onClick={() => setOwnerFilter(ownerFilter === tag ? "ALL" : tag)}
            >
              <span className="alliance-tab__dot" aria-hidden="true" />
              {tag === "OPEN" ? "Unoccupied" : `[${tag}]`} · {count}
            </button>
          );
        })}
      </div>

      {/* Clean tactical table */}
      {rows.length ? (
        <div className="table-wrap">
          <table className="table">
            <caption>Showing {rows.length} of {facilities.length} facilities</caption>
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
              {rows.map((f) => {
                const isOpen = f.is_vulnerable || f.state !== "protected";
                const remMin = f.time_remaining_s ? Math.ceil(f.time_remaining_s / 60) : 0;
                const tag = f.owner?.abbr;
                const tagColor = tag ? (colorByTag[tag.toUpperCase()] ?? "var(--c-ice)") : "var(--c-muted)";
                return (
                  <tr key={f.facility_id}>
                    <th scope="row">{f.name}</th>
                    <td><span className="badge badge--muted">Lv.{f.level}</span></td>
                    <td className="muted">
                      {f.buff?.name ? `${f.buff.name}${f.buff.pct ? ` (+${f.buff.pct}%)` : ""}` : "—"}
                    </td>
                    <td>
                      {tag ? (
                        <Link
                          href={`/alliances/${tag}`}
                          className="badge"
                          style={{ ["--badge" as string]: tagColor, textDecoration: "none" }}
                        >
                          [{tag}]
                        </Link>
                      ) : (
                        <span className="muted">Unoccupied</span>
                      )}
                    </td>
                    <td className="muted" style={{ fontVariantNumeric: "tabular-nums" }}>({f.x}, {f.y})</td>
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
        <p className="empty">No facilities match your search or filter.</p>
      )}
    </div>
  );
}
