"use client";

import { useEffect, useState } from "react";
import { useSiteAuth } from "../components/site-auth";
import { posts } from "../lib/posts";

interface Analytics {
  total: number;
  days: { day: string; views: number; uniques: number }[];
  pages: [string, number][];
  refs: [string, number][];
  sources: [string, number][];
}

interface SiteStats {
  guestbookEntries: number | null;
  guestbookLatest: string | null;
  vimRuns: number | null;
  vimBest: string | null;
  booksReading: number | null;
  booksQueued: number | null;
  booksRead: number | null;
  currentlyLines: number | null;
  kaomojiSet: number | null;
}

async function fetchJson(path: string): Promise<unknown> {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

function daysAgo(iso: string): string {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

export function Stats() {
  const [stats, setStats] = useState<SiteStats | null>(null);
  const { password } = useSiteAuth();
  const [hits, setHits] = useState<Analytics | null>(null);

  // the access log, owner-only
  useEffect(() => {
    if (!password) {
      setHits(null);
      return;
    }
    let cancelled = false;
    fetch("/api/analytics?days=7", { headers: { "x-site-password": password } })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled) setHits(json);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [password]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const [guestbook, vim, library, currently, kaomoji] = await Promise.allSettled([
        fetchJson("/api/guestbook"),
        fetchJson("/api/vim-scores"),
        fetchJson("/api/library"),
        fetchJson("/api/currently"),
        fetchJson("/api/kaomoji"),
      ]);

      const next: SiteStats = {
        guestbookEntries: null,
        guestbookLatest: null,
        vimRuns: null,
        vimBest: null,
        booksReading: null,
        booksQueued: null,
        booksRead: null,
        currentlyLines: null,
        kaomojiSet: null,
      };

      if (guestbook.status === "fulfilled") {
        const entries = (guestbook.value as { entries?: { ts: string }[] }).entries;
        if (Array.isArray(entries)) {
          next.guestbookEntries = entries.length;
          next.guestbookLatest = entries.length
            ? entries[entries.length - 1].ts
            : null;
        }
      }
      if (vim.status === "fulfilled") {
        const boards = (vim.value as {
          boards?: Record<string, { time: number }[]>;
        }).boards;
        if (boards) {
          const all = Object.values(boards).flat();
          next.vimRuns = all.length;
          next.vimBest = all.length
            ? `${Math.min(...all.map((r) => r.time)).toFixed(1)}s`
            : null;
        }
      }
      if (library.status === "fulfilled") {
        const books = (library.value as { books?: { status: string }[] }).books;
        const shelf = Array.isArray(books) ? books : [];
        next.booksReading = shelf.filter((b) => b.status === "reading").length || null;
        next.booksQueued = shelf.filter((b) => b.status === "to-read").length || null;
        next.booksRead = shelf.filter((b) => b.status === "read").length;
      }
      if (currently.status === "fulfilled") {
        const items = (currently.value as { items?: string[] }).items;
        if (Array.isArray(items)) next.currentlyLines = items.length;
      }
      if (kaomoji.status === "fulfilled") {
        const slots = (kaomoji.value as { slots?: Record<string, string> }).slots;
        if (slots) {
          next.kaomojiSet = Object.values(slots).filter((v) => v.length > 0).length;
        }
      }

      if (!cancelled) setStats(next);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const row = (label: string, value: string | null) => (
    <div className="contents" key={label}>
      <dt className="text-[14px]" style={{ color: "var(--soft)" }}>
        {label}
      </dt>
      <dd style={{ color: value ? "var(--soft)" : "var(--faint)" }}>{value ?? "…"}</dd>
    </div>
  );

  return (
    <div id="numbers">
      <div className="trail flex items-center gap-2 text-[14px]" style={{ color: "var(--soft)" }}>
        <span className="px-snap" style={{ color: "var(--rose)" }}>❯</span>
        <span>cat /proc/site</span>
      </div>

      <dl
        className="mt-4 text-[15px] grid grid-cols-[110px_1fr] sm:grid-cols-[160px_1fr] gap-y-1 lowercase break-words"
        style={{ color: "var(--soft)" }}
      >
        {row(
          "guestbook",
          stats?.guestbookEntries === null || !stats
            ? null
            : `${stats.guestbookEntries} signatures${
                stats.guestbookLatest ? ` · latest ${daysAgo(stats.guestbookLatest)}` : ""
              }`
        )}
        {row(
          "vim trial",
          stats?.vimRuns === null || !stats
            ? null
            : `${stats.vimRuns} runs on the boards${stats.vimBest ? ` · fastest ${stats.vimBest}` : ""}`
        )}
        {row(
          "library",
          !stats || stats.booksRead === null
            ? null
            : `${stats.booksReading ?? 0} open · ${stats.booksQueued ?? 0} queued · ${stats.booksRead} read`
        )}
        {row(
          "currently",
          stats?.currentlyLines === null || !stats ? null : `${stats.currentlyLines} rotating lines`
        )}
        {row(
          "kaomoji",
          stats?.kaomojiSet === null || !stats ? null : `${stats.kaomojiSet} of 5 slots occupied`
        )}
        {row("essays", `${posts.filter((p) => p.href).length} published`)}
        {row("analytics", "home-made. no cookies, no ips, owner-only")}
      </dl>

      {password && hits && (
        <div className="mt-10">
          <div className="trail flex items-center gap-2 text-[14px]" style={{ color: "var(--soft)" }}>
            <span className="px-snap" style={{ color: "var(--rose)" }}>❯</span>
            <span>tail -n 7 access.log</span>
          </div>
          <dl
            className="mt-4 text-[15px] grid grid-cols-[110px_1fr] sm:grid-cols-[160px_1fr] gap-y-1 lowercase break-words"
            style={{ color: "var(--soft)" }}
          >
            {row("7 days", `${hits.total} views`)}
            {row(
              "by day",
              hits.days.map((d) => `${d.day.slice(5)} ${d.views}/${d.uniques}`).join(" · ") + " (views/people)"
            )}
            {row("pages", hits.pages.length ? hits.pages.map(([p, n]) => `${p} ${n}`).join(" · ") : "nothing yet")}
            {row("referrers", hits.refs.length ? hits.refs.map(([r, n]) => `${r} ${n}`).join(" · ") : "nobody sent anyone")}
            {row("?ref=", hits.sources.length ? hits.sources.map(([s, n]) => `${s} ${n}`).join(" · ") : "no tagged links yet")}
          </dl>
        </div>
      )}

      <p className="mt-8 text-[13px] lowercase" style={{ color: "var(--soft)" }}>
        the bonsai is not listed. your tree lives in your browser, not my database.
      </p>
    </div>
  );
}
