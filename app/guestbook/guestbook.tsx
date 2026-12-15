"use client";

import { useEffect, useState } from "react";
import { useSiteAuth } from "../components/site-auth";
import { DoodlePad, DoodleView } from "./doodle";

const NAME_MAX = 24;
const MESSAGE_MAX = 140;

interface Entry {
  id: string;
  name: string;
  message: string;
  drawing?: string;
  ts: string;
}

// muted, paper-friendly tones; same name always hashes to the same colour
const NAME_COLORS = [
  "#6f8f6a", // moss
  "#9a6a4f", // clay
  "#a8895a", // ochre
  "#5f8a8b", // pond teal
  "#8a7a9e", // wisteria
  "#9d7081", // dusty rose
];

function nameColor(name: string): string {
  let hash = 0;
  for (const ch of name.toLowerCase()) {
    hash = (hash * 31 + (ch.codePointAt(0) ?? 0)) >>> 0;
  }
  return NAME_COLORS[hash % NAME_COLORS.length];
}

// "12 nov 2026", the way a guestbook dates an entry
function signedOn(ts: string): string {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return ts.slice(0, 10);
  return d
    .toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric", timeZone: "Australia/Sydney" })
    .toLowerCase();
}

// seconds since 1970, the way a log would stamp it
function unixTime(ts: string): string {
  const ms = new Date(ts).getTime();
  return Number.isNaN(ms) ? ts : String(Math.floor(ms / 1000));
}

export function Guestbook() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [drawing, setDrawing] = useState("");
  // a new number gives the pad a new key, which empties it
  const [pad, setPad] = useState(0);
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { password } = useSiteAuth();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/guestbook", { cache: "no-store" });
        const json = await res.json();
        if (!cancelled && Array.isArray(json.entries)) {
          setEntries([...json.entries].reverse());
        }
      } catch {
        if (!cancelled) setEntries([]);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const sign = async () => {
    const trimmed = message.trim();
    if ((!trimmed && !drawing) || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: name.trim(), message: trimmed, drawing, website }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(typeof json.error === "string" ? json.error : "something broke");
        return;
      }
      if (json.entry) {
        setEntries((current) => [json.entry, ...(current ?? [])]);
        setMessage("");
        setDrawing("");
        setPad((n) => n + 1);
      }
    } catch {
      setError("something broke — try again");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id: string) => {
    if (!password) return;
    const res = await fetch("/api/guestbook", {
      method: "DELETE",
      headers: {
        "content-type": "application/json",
        "x-site-password": password,
      },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setEntries((current) => (current ?? []).filter((e) => e.id !== id));
    }
  };

  return (
    <>
      {/* sign: a real form in a group box, the way a 1998 guestbook asked */}
      <form
        id="sign"
        onSubmit={(e) => {
          e.preventDefault();
          sign();
        }}
      >
        <fieldset>
          <legend>sign my guestbook</legend>
          <div className="field-row-stacked" style={{ maxWidth: 240 }}>
            <label htmlFor="gb-name">your name:</label>
            <input
              id="gb-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={NAME_MAX}
              placeholder="anon"
            />
          </div>
          <div className="field-row-stacked">
            {/* a label for a canvas names nothing a screen reader can use: the
                pad carries its own aria-label, and this is only the caption */}
            <span>draw something:</span>
            <DoodlePad key={pad} onChange={setDrawing} />
          </div>
          <div className="field-row-stacked">
            <label htmlFor="gb-message">and/or write something:</label>
            <textarea
              id="gb-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={MESSAGE_MAX}
              placeholder="say something"
            />
          </div>
          {/* honeypot: humans never see this */}
          <input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ display: "none" }}
          />
          <div className="field-row" style={{ marginTop: 10 }}>
            <button type="submit" disabled={submitting || (!message.trim() && !drawing)}>
              <span className="px-even">{submitting ? "signing…" : "sign guestbook"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setName("");
                setMessage("");
                setDrawing("");
                setPad((n) => n + 1);
              }}
            >
              <span className="px-even">clear</span>
            </button>
            <span style={{ marginLeft: "auto" }}>
              {message.length}/{MESSAGE_MAX}
            </span>
          </div>
          <p aria-live="polite" style={{ margin: "8px 0 0" }}>
            {error ? <span style={{ color: "#b00000" }}>{error}</span> : "be nice. a drawing, 140 characters, or both."}
          </p>
        </fieldset>
      </form>

      {/* entries: messages in a chat room, newest first */}
      <div id="entries" className="mt-12">
        <h2 className="text-[19px] lowercase" style={{ color: "var(--ink)" }}>
          what people wrote
          {entries && entries.length > 0 && (
            <span className="text-[15px] font-normal" style={{ color: "var(--soft)" }}>
              {" "}
              ({entries.length} {entries.length === 1 ? "entry" : "entries"})
            </span>
          )}
        </h2>

        {entries === null ? (
          <p className="mt-4 text-[16px] lowercase">loading…</p>
        ) : entries.length === 0 ? (
          <p className="mt-4 text-[16px] lowercase">nobody has signed yet. be the first.</p>
        ) : (
          // newest first, so the oldest entry is no. 1. the number is the
          // entry's place in the list, not stored: removing one renumbers
          // the ones after it.
          <ul className="picto-room">
            {entries.map((entry, i) => (
              <li key={entry.id} className="picto-msg">
                {/* the name tab wears the signer's colour from the name palette */}
                <header style={{ "--tab": nameColor(entry.name) } as React.CSSProperties}>{entry.name}</header>
                {entry.drawing && <DoodleView data={entry.drawing} by={entry.name} />}
                {entry.message && <span>{entry.message}</span>}
                <small className="picto-meta">
                  #{entries.length - i} ·{" "}
                  {/* the date a person would read; the unix time it used to show
                      read as a mystery number, so it moved to the hover */}
                  <time dateTime={entry.ts} title={`unix time ${unixTime(entry.ts)}`}>
                    {signedOn(entry.ts)}
                  </time>
                  {password && (
                    <>
                      {" "}
                      <button
                        onClick={() => remove(entry.id)}
                        className="tui-btn"
                        aria-label={`remove entry by ${entry.name}`}
                      >
                        [remove]
                      </button>
                    </>
                  )}
                </small>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
