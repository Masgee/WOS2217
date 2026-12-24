"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type StateSummary = {
  president: string | null;
  presidentTag: string | null;
  motto: string | null;
  discordUrl: string | null;
  transferOpen: boolean;
};

type AnnouncementItem = {
  id: number;
  title: string;
  body: string;
  level: string;
  pinned: boolean;
  author: string | null;
};

type TransferItem = {
  id: number;
  playerName: string;
  playerId: string;
  currentState: number;
  powerM: number;
  furnaceLevel: string;
  desiredAlliance: string | null;
  discord: string | null;
  message: string | null;
  status: string;
};

type EventRow = {
  id: number;
  title: string;
  category: string;
  startsAtIso: string;
  durationMin: number;
  recurrence: string;
  allianceTag: string | null;
};

export function AdminLogin() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    setBusy(false);
    if (!res.ok) {
      setErr("Invalid ADMIN_TOKEN.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card form" style={{ maxInlineSize: "28rem", marginInline: "auto" }}>
      <h2 style={{ fontSize: "var(--fs-h3)" }}>Council Sign In</h2>
      <p className="muted text-sm">Enter the State 2217 Admin Token to manage announcements, events, and transfer applications.</p>
      <div className="field">
        <label htmlFor="admin-token">Admin Token</label>
        <input id="admin-token" type="password" value={token} onChange={(e) => setToken(e.target.value)} required autoComplete="current-password" />
      </div>
      {err ? <p className="alert alert--error">{err}</p> : null}
      <button className="btn btn--primary" type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function AdminDashboard({
  state,
  announcements,
  transfers,
  events,
  alliances,
}: {
  state: StateSummary;
  announcements: AnnouncementItem[];
  transfers: TransferItem[];
  events: EventRow[];
  alliances: { id: number; tag: string; name: string }[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "announcements" | "transfers" | "events">("overview");
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.refresh();
  }

  async function syncWos() {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/sync-wos", { method: "POST" });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg({ kind: "error", text: json.error ?? "Sync failed." });
      return;
    }
    setMsg({ kind: "success", text: `Synced! Power: ${json.statePower} · SvS records: ${json.svsSynced}` });
    router.refresh();
  }

  async function saveState(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/state", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        president: fd.get("president") || null,
        presidentTag: fd.get("presidentTag") || null,
        motto: fd.get("motto") || null,
        discordUrl: fd.get("discordUrl") || null,
        transferOpen: fd.get("transferOpen") === "on",
      }),
    });
    setBusy(false);
    setMsg(res.ok ? { kind: "success", text: "State settings saved." } : { kind: "error", text: "Failed to save state settings." });
    if (res.ok) router.refresh();
  }

  async function createAnnouncement(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await fetch("/api/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: fd.get("title"),
        body: fd.get("body"),
        level: fd.get("level"),
        pinned: fd.get("pinned") === "on",
        author: fd.get("author") || "Council",
        notifyDiscord: fd.get("notifyDiscord") === "on",
      }),
    });
    setBusy(false);
    if (!res.ok) {
      setMsg({ kind: "error", text: "Failed to publish announcement." });
      return;
    }
    form.reset();
    setMsg({ kind: "success", text: "Announcement published (auto-translated if GEMINI_API_KEY is set)." });
    router.refresh();
  }

  async function togglePin(a: AnnouncementItem) {
    await fetch(`/api/announcements/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: !a.pinned }),
    });
    router.refresh();
  }

  async function deleteAnnouncement(id: number) {
    await fetch(`/api/announcements/${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function setTransferStatus(id: number, status: string) {
    await fetch(`/api/transfer/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  async function deleteTransfer(id: number) {
    await fetch(`/api/transfer/${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function createEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const allianceIdRaw = fd.get("allianceId") as string;
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: fd.get("title"),
        category: fd.get("category"),
        startsAt: `${fd.get("startsAt")}:00Z`,
        durationMin: Number(fd.get("durationMin")) || 60,
        recurrence: fd.get("recurrence"),
        allianceId: allianceIdRaw ? Number(allianceIdRaw) : undefined,
      }),
    });
    setBusy(false);
    if (!res.ok) {
      setMsg({ kind: "error", text: "Failed to add event." });
      return;
    }
    form.reset();
    setMsg({ kind: "success", text: "Event added." });
    router.refresh();
  }

  async function deleteEvent(id: number) {
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="stack" style={{ ["--stack-gap" as string]: "1.5rem" }}>
      <div className="cluster" style={{ justifyContent: "space-between" }}>
        <div className="alliance-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "overview"} className={`alliance-tab ${tab === "overview" ? "is-active" : ""}`} onClick={() => setTab("overview")}>
            Overview &amp; Sync
          </button>
          <button type="button" role="tab" aria-selected={tab === "announcements"} className={`alliance-tab ${tab === "announcements" ? "is-active" : ""}`} onClick={() => setTab("announcements")}>
            Announcements ({announcements.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === "transfers"} className={`alliance-tab ${tab === "transfers" ? "is-active" : ""}`} onClick={() => setTab("transfers")}>
            Transfers ({transfers.filter((t) => t.status === "pending").length} pending)
          </button>
          <button type="button" role="tab" aria-selected={tab === "events"} className={`alliance-tab ${tab === "events" ? "is-active" : ""}`} onClick={() => setTab("events")}>
            Events ({events.length})
          </button>
        </div>
        <button type="button" className="btn btn--ghost" onClick={logout} style={{ minBlockSize: "40px", paddingBlock: "0.35rem" }}>
          Sign out
        </button>
      </div>

      {msg ? <p className={`alert ${msg.kind === "success" ? "alert--success" : "alert--error"}`}>{msg.text}</p> : null}

      {tab === "overview" ? (
        <div className="split">
          <div className="card stack">
            <h2 style={{ fontSize: "var(--fs-h3)" }}>WhiteoutStats Live Sync</h2>
            <p className="muted text-sm">Pull latest State 2217 power, active chiefs, Top 5 alliances, and SvS history from WhiteoutStats.com into Neon.</p>
            <div>
              <button type="button" className="btn btn--primary" onClick={syncWos} disabled={busy}>
                {busy ? "Syncing…" : "Sync WhiteoutStats Now"}
              </button>
            </div>
          </div>

          <form onSubmit={saveState} className="card form">
            <h2 style={{ fontSize: "var(--fs-h3)" }}>State Settings</h2>
            <div className="form__row">
              <div className="field">
                <label htmlFor="st-pres">Current President</label>
                <input id="st-pres" name="president" defaultValue={state.president ?? ""} />
              </div>
              <div className="field">
                <label htmlFor="st-tag">President Alliance Tag</label>
                <input id="st-tag" name="presidentTag" defaultValue={state.presidentTag ?? ""} maxLength={10} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="st-motto">Motto</label>
              <input id="st-motto" name="motto" defaultValue={state.motto ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="st-discord">Discord Invite URL</label>
              <input id="st-discord" name="discordUrl" defaultValue={state.discordUrl ?? ""} />
            </div>
            <label className="cluster" style={{ cursor: "pointer" }}>
              <input type="checkbox" name="transferOpen" defaultChecked={state.transferOpen} />
              <span>Transfer window open</span>
            </label>
            <button className="btn btn--fire" type="submit" disabled={busy}>Save settings</button>
          </form>
        </div>
      ) : null}

      {tab === "announcements" ? (
        <div className="split">
          <form onSubmit={createAnnouncement} className="card form">
            <h2 style={{ fontSize: "var(--fs-h3)" }}>Publish Announcement</h2>
            <div className="field">
              <label htmlFor="ann-title">Title</label>
              <input id="ann-title" name="title" required minLength={3} maxLength={120} />
            </div>
            <div className="field">
              <label htmlFor="ann-body">Message</label>
              <textarea id="ann-body" name="body" required minLength={3} />
            </div>
            <div className="form__row">
              <div className="field">
                <label htmlFor="ann-level">Level</label>
                <select id="ann-level" name="level" defaultValue="info">
                  <option value="info">info</option>
                  <option value="important">important</option>
                  <option value="event">event</option>
                  <option value="svs">svs</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="ann-author">Author</label>
                <input id="ann-author" name="author" defaultValue="Council" />
              </div>
            </div>
            <div className="cluster">
              <label className="cluster" style={{ cursor: "pointer" }}>
                <input type="checkbox" name="pinned" /> <span>Pin to top</span>
              </label>
              <label className="cluster" style={{ cursor: "pointer" }}>
                <input type="checkbox" name="notifyDiscord" defaultChecked /> <span>Send to Discord</span>
              </label>
            </div>
            <button className="btn btn--primary" type="submit" disabled={busy}>Publish</button>
          </form>

          <div className="stack">
            {announcements.map((a) => (
              <article key={a.id} className="card stack" style={{ ["--stack-gap" as string]: "0.5rem" }}>
                <div className="cluster" style={{ justifyContent: "space-between" }}>
                  <span className="badge">{a.level}{a.pinned ? " · pinned" : ""}</span>
                  <div className="cluster">
                    <button type="button" className="ticker-card__btn" onClick={() => togglePin(a)}>{a.pinned ? "Unpin" : "Pin"}</button>
                    <button type="button" className="ticker-card__btn" onClick={() => deleteAnnouncement(a.id)}>Delete</button>
                  </div>
                </div>
                <h3>{a.title}</h3>
                <p className="muted text-sm">{a.body}</p>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "transfers" ? (
        <div className="table-wrap">
          <table className="table">
            <caption>Transfer Applications ({transfers.length})</caption>
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">State</th>
                <th scope="col">Power / FC</th>
                <th scope="col">Target</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transfers.length ? transfers.map((tr) => (
                <tr key={tr.id}>
                  <th scope="row">
                    {tr.playerName}
                    <div className="muted text-sm">ID: {tr.playerId}{tr.discord ? ` · ${tr.discord}` : ""}</div>
                  </th>
                  <td>#{tr.currentState}</td>
                  <td>{tr.powerM}M · {tr.furnaceLevel}</td>
                  <td>{tr.desiredAlliance ? `[${tr.desiredAlliance}]` : "Any"}</td>
                  <td><span className={`badge ${tr.status === "accepted" ? "badge--success" : tr.status === "rejected" ? "badge--danger" : "badge--gold"}`}>{tr.status}</span></td>
                  <td>
                    <div className="cluster" style={{ ["--cluster-gap" as string]: "0.35rem" }}>
                      <button type="button" className="ticker-card__btn" onClick={() => setTransferStatus(tr.id, "accepted")}>Accept</button>
                      <button type="button" className="ticker-card__btn" onClick={() => setTransferStatus(tr.id, "rejected")}>Reject</button>
                      <button type="button" className="ticker-card__btn" onClick={() => deleteTransfer(tr.id)}>Del</button>
                    </div>
                  </td>
                </tr>
              )) : <tr><td colSpan={6} className="muted">No transfer applications yet.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === "events" ? (
        <div className="split">
          <form onSubmit={createEvent} className="card form">
            <h2 style={{ fontSize: "var(--fs-h3)" }}>Add Scheduled Event (UTC)</h2>
            <div className="field">
              <label htmlFor="ev-title">Event Title</label>
              <input id="ev-title" name="title" required placeholder="Bear Hunt" />
            </div>
            <div className="form__row">
              <div className="field">
                <label htmlFor="ev-cat">Category</label>
                <select id="ev-cat" name="category" defaultValue="alliance">
                  <option value="alliance">Alliance</option>
                  <option value="state">State</option>
                  <option value="castle">Sunfire Castle</option>
                  <option value="svs">SvS</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="ev-all">Alliance (optional)</label>
                <select id="ev-all" name="allianceId" defaultValue="">
                  <option value="">State-wide</option>
                  {alliances.map((a) => <option key={a.id} value={a.id}>[{a.tag}] {a.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form__row">
              <div className="field">
                <label htmlFor="ev-start">Start (UTC)</label>
                <input id="ev-start" name="startsAt" type="datetime-local" required />
              </div>
              <div className="field">
                <label htmlFor="ev-rec">Recurrence</label>
                <select id="ev-rec" name="recurrence" defaultValue="biweekly">
                  <option value="none">Once</option>
                  <option value="daily">Daily</option>
                  <option value="every2days">Every 2 days (Bear Trap)</option>
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Biweekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="ev-dur">Duration (min)</label>
                <input id="ev-dur" name="durationMin" type="number" defaultValue={30} min={5} />
              </div>
            </div>
            <button className="btn btn--primary" type="submit" disabled={busy}>Add Event</button>
          </form>

          <div className="stack">
            {events.map((ev) => (
              <div key={ev.id} className="card cluster" style={{ justifyContent: "space-between" }}>
                <div>
                  <strong>{ev.title}</strong> {ev.allianceTag ? <span className="badge">[{ev.allianceTag}]</span> : null}
                  <div className="muted text-sm">{ev.startsAtIso.slice(0, 16).replace("T", " ")} UTC · {ev.durationMin}m · {ev.recurrence}</div>
                </div>
                <button type="button" className="ticker-card__btn" onClick={() => deleteEvent(ev.id)}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
