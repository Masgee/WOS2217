"use client";

import { useRef, useState } from "react";

type Status = { kind: "idle" | "sending" | "success" | "error"; message?: string };
type FieldErrors = Record<string, string[] | undefined>;
type LookupState = { kind: "idle" | "loading" | "found" | "error"; note?: string };

export function TransferForm({
  alliances,
  defaultAlliance = "",
}: {
  alliances: { tag: string; name: string }[];
  defaultAlliance?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [lookup, setLookup] = useState<LookupState>({ kind: "idle" });

  async function verifyPlayerId() {
    const form = formRef.current;
    if (!form) return;
    const idInput = form.elements.namedItem("playerId") as HTMLInputElement | null;
    const id = idInput?.value.trim() ?? "";
    if (!/^\d{6,12}$/.test(id)) {
      setLookup({ kind: "error", note: "Enter a 6–12 digit Player ID first." });
      idInput?.focus();
      return;
    }

    setLookup({ kind: "loading" });
    try {
      const res = await fetch(`/api/player/${encodeURIComponent(id)}`);
      const json = await res.json();
      if (!res.ok) {
        setLookup({ kind: "error", note: json.error ?? "Player not found." });
        return;
      }

      const setVal = (name: string, val: string | number | null | undefined) => {
        if (val === null || val === undefined || val === "") return;
        const el = form.elements.namedItem(name) as HTMLInputElement | null;
        if (el) el.value = String(val);
      };
      setVal("playerName", json.nickName);
      setVal("currentState", json.state);
      setVal("powerM", json.powerM);
      setVal("furnaceLevel", json.furnaceLevel);

      setLookup({
        kind: "found",
        note: `Verified: ${json.nickName || id}${json.state ? ` (State #${json.state})` : ""}${json.alliance ? ` · [${json.alliance}]` : ""}`,
      });
    } catch {
      setLookup({ kind: "error", note: "Could not reach verification server." });
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      (form.querySelector(":invalid") as HTMLElement | null)?.focus();
      form.reportValidity();
      return;
    }
    setStatus({ kind: "sending" });
    setErrors({});
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrors(json.issues ?? {});
        setStatus({ kind: "error", message: json.error ?? "Something went wrong." });
        const first = json.issues ? Object.keys(json.issues)[0] : null;
        if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
        return;
      }
      form.reset();
      setLookup({ kind: "idle" });
      setStatus({ kind: "success", message: "Application received! Our council will contact you on Discord or in-game mail." });
    } catch {
      setStatus({ kind: "error", message: "Network error — please try again." });
    }
  }

  const err = (name: string) => errors[name]?.[0];
  const described = (name: string, hint?: boolean) =>
    [hint ? `${name}-hint` : null, err(name) ? `${name}-error` : null].filter(Boolean).join(" ") || undefined;

  return (
    <form ref={formRef} className="form" method="post" action="/api/transfer" onSubmit={onSubmit} noValidate aria-labelledby="transfer-form-title">
      <h2 id="transfer-form-title" style={{ fontSize: "var(--fs-h3)" }}>Transfer application</h2>

      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="playerId">Player ID <span aria-hidden="true">*</span></label>
          <div className="cluster" style={{ ["--cluster-gap" as string]: "0.5rem", flexWrap: "nowrap" }}>
            <input id="playerId" name="playerId" required inputMode="numeric" pattern="\d{6,12}" autoComplete="off" autoCorrect="off" spellCheck={false} aria-invalid={!!err("playerId")} aria-describedby={described("playerId", true)} />
            <button type="button" className="btn btn--ghost" onClick={verifyPlayerId} disabled={lookup.kind === "loading"} style={{ borderRadius: "var(--radius-sm)", minBlockSize: "48px", paddingInline: "0.9rem" }}>
              {lookup.kind === "loading" ? "Checking…" : "Verify"}
            </button>
          </div>
          <span id="playerId-hint" className="hint">6–12 digits. Click Verify to auto-fill your stats.</span>
          {lookup.kind === "found" ? <span className="hint" style={{ color: "var(--c-success)" }}>{lookup.note}</span> : null}
          {lookup.kind === "error" ? <span className="error">{lookup.note}</span> : null}
          {err("playerId") ? <span id="playerId-error" className="error">{err("playerId")}</span> : null}
        </div>
        <div className="field">
          <label htmlFor="playerName">In-game name <span aria-hidden="true">*</span></label>
          <input id="playerName" name="playerName" required minLength={2} maxLength={40} autoComplete="nickname" aria-invalid={!!err("playerName")} aria-describedby={described("playerName")} />
          {err("playerName") ? <span id="playerName-error" className="error">{err("playerName")}</span> : null}
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="currentState">Current state <span aria-hidden="true">*</span></label>
          <input id="currentState" name="currentState" required inputMode="numeric" pattern="\d{1,4}" aria-invalid={!!err("currentState")} aria-describedby={described("currentState")} />
          {err("currentState") ? <span id="currentState-error" className="error">{err("currentState")}</span> : null}
        </div>
        <div className="field">
          <label htmlFor="powerM">Power (millions) <span aria-hidden="true">*</span></label>
          <input id="powerM" name="powerM" required inputMode="decimal" pattern="\d+(\.\d+)?" aria-invalid={!!err("powerM")} aria-describedby={described("powerM", true)} />
          <span id="powerM-hint" className="hint">e.g. 85.4 for 85.4M</span>
          {err("powerM") ? <span id="powerM-error" className="error">{err("powerM")}</span> : null}
        </div>
        <div className="field">
          <label htmlFor="furnaceLevel">Furnace level <span aria-hidden="true">*</span></label>
          <input id="furnaceLevel" name="furnaceLevel" required maxLength={10} aria-invalid={!!err("furnaceLevel")} aria-describedby={described("furnaceLevel", true)} />
          <span id="furnaceLevel-hint" className="hint">e.g. F30, FC3</span>
          {err("furnaceLevel") ? <span id="furnaceLevel-error" className="error">{err("furnaceLevel")}</span> : null}
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="desiredAlliance">Preferred alliance</label>
          <select id="desiredAlliance" name="desiredAlliance" defaultValue={defaultAlliance}>
            <option value="">No preference</option>
            {alliances.map((a) => (
              <option key={a.tag} value={a.tag}>[{a.tag}] {a.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="discord">Discord username</label>
          <input id="discord" name="discord" maxLength={40} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="message">Tell us about yourself</label>
        <textarea id="message" name="message" maxLength={1000} />
      </div>

      <div aria-live="polite" role="status">
        {status.kind === "success" ? <p className="alert alert--success">{status.message}</p> : null}
        {status.kind === "error" ? <p className="alert alert--error">{status.message}</p> : null}
      </div>

      <div>
        <button className="btn btn--fire" type="submit" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : "Submit application"}
        </button>
      </div>
    </form>
  );
}
