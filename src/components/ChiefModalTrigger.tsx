"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type ChiefData = {
  chiefId: string;
  nickName: string;
  state: number | null;
  powerText: string;
  killsText: string;
  furnaceLevel: string;
  vip: number | null;
  alliance: string | null;
  allianceRank: string | null;
  avatarUrl: string | null;
  ranks: { power_rank?: number; kills_rank?: number; furnace_rank?: number } | null;
};

const memCache = new Map<string, ChiefData>();

/**
 * Interactive Chief profile trigger:
 * - On desktop: hovering reveals a floating Chief Profile Card rendered via Portal
 *   (escaping all parent transform/overflow stacking contexts) and hides on leave.
 * - On touch / click: tapping pins it open; tapping outside or Esc closes it.
 */
export function ChiefModalTrigger({
  chiefId,
  fallbackName,
  roleLabel,
  fallbackAvatar,
  fallbackAlliance,
  fallbackTerm,
  fallbackNote,
  className = "",
  children,
}: {
  chiefId?: string | null;
  fallbackName: string;
  roleLabel?: string;
  fallbackAvatar?: string;
  fallbackAlliance?: string | null;
  fallbackTerm?: string | null;
  fallbackNote?: string | null;
  className?: string;
  children: React.ReactNode;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [data, setData] = useState<ChiefData | null>(() => (chiefId ? memCache.get(chiefId) ?? null : null));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updatePosition() {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cardW = Math.min(window.innerWidth * 0.92, 416);
    const estH = 290;
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - cardW - 12));
    const fitsBelow = rect.bottom + 8 + estH <= window.innerHeight;
    const top = fitsBelow ? rect.bottom + 8 : Math.max(12, rect.top - estH - 8);
    setPos({ top, left });
  }

  async function ensureLoaded() {
    if (!chiefId) return;
    if (memCache.has(chiefId)) {
      setData(memCache.get(chiefId)!);
      return;
    }
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/player/${encodeURIComponent(chiefId)}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to load chief data.");
      } else {
        memCache.set(chiefId, json);
        setData(json);
      }
    } catch {
      setError("Network error while loading chief profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!wrapRef.current?.contains(target) && !popRef.current?.contains(target)) {
        setOpen(false);
        setPinned(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setPinned(false);
      }
    };
    const onScroll = () => {
      if (open) updatePosition();
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  function cancelClose() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function scheduleClose() {
    if (pinned) return;
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  }

  function onHover() {
    if (!window.matchMedia("(hover: hover)").matches) return;
    cancelClose();
    updatePosition();
    setOpen(true);
    void ensureLoaded();
  }

  function onClick() {
    cancelClose();
    if (open && pinned) {
      setOpen(false);
      setPinned(false);
    } else {
      updatePosition();
      setOpen(true);
      setPinned(true);
      void ensureLoaded();
    }
  }

  const avatar = data?.avatarUrl ?? fallbackAvatar ?? null;

  const popover =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={popRef}
            className="chief-popover"
            style={{ top: pos.top, left: pos.left }}
            role="region"
            aria-label={data?.nickName ?? fallbackName}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            <div className="chief-dialog__body">
              <div className="coord-card__head">
                <div className="coord-card__avatar">
                  {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatar} alt={data?.nickName ?? fallbackName} />
                  ) : (
                    <span>{fallbackName.slice(0, 2).toUpperCase()}</span>
                  )}
                </div>
                <div className="stack" style={{ ["--stack-gap" as string]: "0.28rem" }}>
                  <div className="cluster" style={{ ["--cluster-gap" as string]: "0.35rem" }}>
                    {roleLabel ? <span className="badge badge--gold">{roleLabel}</span> : null}
                    {(data?.alliance ?? fallbackAlliance) ? (
                      <span className="badge">
                        [{data?.alliance ?? fallbackAlliance}]{data?.allianceRank ? ` · ${data.allianceRank}` : ""}
                      </span>
                    ) : null}
                    {data?.state ? <span className="badge badge--muted">State #{data.state}</span> : null}
                  </div>
                  <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.18rem" }}>
                    {data?.nickName || fallbackName}
                  </strong>
                  <span className="muted text-sm">
                    {chiefId ? `ID: ${chiefId}` : fallbackTerm ?? "State #2217"}
                    {data?.vip ? ` · VIP ${data.vip}` : ""}
                  </span>
                </div>
              </div>

              {loading ? (
                <p className="muted text-sm">Loading live profile…</p>
              ) : error ? (
                <p className="alert alert--error text-sm">{error}</p>
              ) : data ? (
                <div className="stats" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0.6rem" }}>
                  <div className="stat" style={{ padding: "0.75rem 0.9rem" }}>
                    <div className="stat__value" style={{ fontSize: "1.25rem" }}>{data.powerText}</div>
                    <div className="stat__label">Power{data.ranks?.power_rank ? ` · #${data.ranks.power_rank}` : ""}</div>
                  </div>
                  <div className="stat" style={{ padding: "0.75rem 0.9rem" }}>
                    <div className="stat__value" style={{ fontSize: "1.25rem" }}>{data.killsText}</div>
                    <div className="stat__label">Kills{data.ranks?.kills_rank ? ` · #${data.ranks.kills_rank}` : ""}</div>
                  </div>
                  <div className="stat" style={{ padding: "0.75rem 0.9rem" }}>
                    <div className="stat__value" style={{ fontSize: "1.25rem" }}>{data.furnaceLevel}</div>
                    <div className="stat__label">Furnace{data.ranks?.furnace_rank ? ` · #${data.ranks.furnace_rank}` : ""}</div>
                  </div>
                  <div className="stat" style={{ padding: "0.75rem 0.9rem" }}>
                    <div className="stat__value" style={{ fontSize: "1.25rem" }}>{data.vip ? `VIP ${data.vip}` : "—"}</div>
                    <div className="stat__label">Status</div>
                  </div>
                </div>
              ) : !chiefId ? (
                <div className="stats" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0.6rem" }}>
                  {fallbackTerm ? (
                    <div className="stat" style={{ padding: "0.75rem 0.9rem" }}>
                      <div className="stat__value" style={{ fontSize: "0.95rem" }}>{fallbackTerm}</div>
                      <div className="stat__label">Term</div>
                    </div>
                  ) : null}
                  {fallbackNote ? (
                    <div className="stat" style={{ padding: "0.75rem 0.9rem" }}>
                      <div className="stat__value" style={{ fontSize: "0.95rem" }}>{fallbackNote}</div>
                      <div className="stat__label">Record</div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <span
      ref={wrapRef}
      className="chief-wrap"
      onMouseEnter={onHover}
      onMouseLeave={scheduleClose}
    >
      <button type="button" onClick={onClick} aria-expanded={open} className={`chief-trigger ${className}`.trim()}>
        {children}
      </button>
      {popover}
    </span>
  );
}
