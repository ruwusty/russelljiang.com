"use client";

import { useState } from "react";
import Link from "next/link";
import { Kaomoji } from "./kaomoji";
import { useSiteAuth } from "./site-auth";
import { NOW_MAX, type HomeContent } from "../lib/home-content";
import { Gif } from "./gif";
import { HitCounter, Marquee } from "./old-web";
import { type LogoName } from "../lib/fetch-logos";
import { FetchArt } from "./fetch-art";
import { SWATCHES } from "./fetch-output";

type Section = "bio" | "background" | "interests" | "now";
type SaveState = "idle" | "saving" | "error";

const textareaStyle = {
  background: "transparent",
  border: "1px solid var(--line)",
  color: "var(--ink)",
  fontFamily: "inherit",
} as const;

const SECTION_HINT: Record<Section, string> = {
  bio: "plain text",
  background: "one row per line, as label: value",
  interests: "one interest per line",
  now: "plain text, line breaks kept. save it empty to take the window down",
};

// neofetch ends on the terminal's colour row; this one ends on the palette

// [file under public/gifs, what it says]
const BLINKIES = [
  ["blinky-c", "i love c"],
  ["blinky-osu", "click the circles!"],
  ["blinky-vim", "how do i use vim again"],
  ["blinky-jpop", "jpop on repeat"],
] as const;

// when this build was made, in sydney's date
const LAST_UPDATED = new Date(process.env.BUILD_DATE ?? Date.now())
  .toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric", timeZone: "Australia/Sydney" })
  .toLowerCase();

export function HomeEditor({
  initial,
  heading,
  logo,
}: {
  initial: HomeContent;
  heading: React.ReactNode;
  /** picked per request by the page, so ssr and hydration agree */
  logo: LogoName;
}) {
  const { password } = useSiteAuth();
  const [content, setContent] = useState(initial);
  const [editing, setEditing] = useState<Section | null>(null);
  const [draft, setDraft] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const openEdit = (section: Section) => {
    setDraft(
      section === "bio"
        ? content.bio
        : section === "background"
          ? content.background.map((r) => `${r.label}: ${r.value}`).join("\n")
          : section === "now"
            ? (content.now ?? "")
            : content.interests.join("\n")
    );
    setSaveState("idle");
    setEditing(section);
  };

  const save = async () => {
    if (!password || !editing || saveState === "saving") return;

    let next: HomeContent;
    if (editing === "bio") {
      const bio = draft.trim();
      if (!bio) return;
      next = { ...content, bio };
    } else if (editing === "now") {
      // empty is allowed here: it removes the file, and the window with it
      const now = draft.trim().slice(0, NOW_MAX);
      const { now: _now, nowDate: _nowDate, ...rest } = content;
      next = now ? { ...rest, now, nowDate: new Date().toISOString() } : rest;
    } else if (editing === "background") {
      const background = draft
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const i = line.indexOf(":");
          return i === -1
            ? { label: line.slice(0, 40), value: "" }
            : {
                label: line.slice(0, i).trim().slice(0, 40),
                value: line.slice(i + 1).trim().slice(0, 160),
              };
        })
        .filter((row) => row.label);
      if (background.length === 0) return;
      next = { ...content, background };
    } else {
      const interests = draft
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => line.slice(0, 200));
      if (interests.length === 0) return;
      next = { ...content, interests };
    }

    setSaveState("saving");
    try {
      const res = await fetch("/api/home", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          "x-site-password": password,
        },
        body: JSON.stringify(next),
      });
      if (!res.ok) {
        setSaveState("error");
        return;
      }
      setContent(next);
      setEditing(null);
      setSaveState("idle");
    } catch {
      setSaveState("error");
    }
  };

  const editButton = (section: Section) =>
    password && editing !== section ? (
      <button onClick={() => openEdit(section)} className="tui-btn text-[13px] ml-2">
        [edit]
      </button>
    ) : null;

  const editor = (section: Section, rows: number) =>
    editing === section ? (
      <div className="mt-3 flex flex-col gap-1.5">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={rows}
          spellCheck={false}
          className="w-full px-2 py-1.5 text-[14px] leading-[1.7] outline-none resize-y"
          style={textareaStyle}
          aria-label={`edit ${section}`}
        />
        <span
          className="flex items-baseline gap-3 text-[13px] lowercase"
          style={{ color: "var(--soft)" }}
        >
          <button onClick={save} className="tui-btn text-[13px]" style={{ color: "var(--rose)" }}>
            {saveState === "saving" ? "[saving…]" : "[save]"}
          </button>
          <button onClick={() => setEditing(null)} className="tui-btn text-[13px]">
            [cancel]
          </button>
          <span>{SECTION_HINT[section]}</span>
          {saveState === "error" && <span style={{ color: "var(--accent)" }}>save failed</span>}
        </span>
      </div>
    ) : null;

  return (
    <>
      <div className="mb-8">
        <Marquee>
          welcome to russell&apos;s homepage · sign the guestbook · say hi to the cat · minesweeper is free ·
          this page is best viewed with your eyes
        </Marquee>
      </div>

      {/* an ascii drawing left (one of HERO_LOGOS, a different one each visit), who-am-i right. the ascii logos live on in `fastfetch` */}
      <section
        id="introduction"
        className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-10"
      >
        <FetchArt name={logo} className="m-0 pt-1" />
        <div className="min-w-0 flex-1">
          {heading}
          <div
            className="mt-3 mb-3 text-[14px] leading-none select-none overflow-hidden whitespace-nowrap"
            style={{ color: "var(--faint)" }}
            aria-hidden="true"
          >
            {"─".repeat(48)}
          </div>
          <div id="background">
            {editing === "background" ? (
              editor("background", 6)
            ) : (
              <dl className="m-0 text-[15px] grid grid-cols-1 gap-x-3 sm:grid-cols-[minmax(0,112px)_1fr] sm:gap-y-0.5">
                {content.background.map((row) => (
                  <div key={row.label} className="contents">
                    <dt className="truncate" style={{ color: "var(--accent)" }}>
                      {row.label}
                    </dt>
                    <dd className="m-0 mb-2 sm:mb-0" style={{ color: "var(--ink)" }}>
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-4 flex items-center gap-0" aria-hidden="true">
              {SWATCHES.map((v) => (
                <span key={v} className="swatch" style={{ background: v }} />
              ))}
              {editButton("background")}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-12">
        {editing === "bio" ? (
          editor("bio", 6)
        ) : (
          <p className="text-[16px] leading-[1.85]" style={{ color: "var(--ink)" }}>
            {content.bio}
            {editButton("bio")}
          </p>
        )}
      </div>

      <p className="mt-6 mb-0">
        <Gif name="found/welcome" width={280} height={150} alt="welcome" animated />
      </p>

      {/* the welcome every 1998 homepage had. fixed copy, not part of the blob */}
      <p className="mt-6 text-[16px] leading-[1.85] lowercase" style={{ color: "var(--ink)" }}>
        welcome to my homepage. have a look around: the menus open, the address bar takes commands
        (try typing <code>help</code>), and there is a cat in here somewhere. before you go, please{" "}
        <Link href="/guestbook">sign the guestbook</Link>.
      </p>

      {/* now.txt: what i'm up to, in notepad. shown once there is something
          to show; logged in, the empty window is there to write the first one */}
      {(content.now || password) && (
        <div className="window notepad mt-8" aria-label="now.txt">
          <div className="title-bar">
            <div className="title-bar-text">now.txt - notepad</div>
          </div>
          <div className="window-body">
            {editing === "now" ? (
              editor("now", 8)
            ) : (
              <>
                <pre className="notepad-text">{content.now || "(empty. nothing is happening.)"}</pre>
                {editButton("now")}
              </>
            )}
          </div>
          {content.nowDate && (
            <div className="status-bar">
              <p className="status-bar-field">
                saved{" "}
                {new Date(content.nowDate)
                  .toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric", timeZone: "Australia/Sydney" })
                  .toLowerCase()}
              </p>
            </div>
          )}
        </div>
      )}

      <p className="mt-8 mb-0">
        <Gif name="under-construction" width={176} height={34} alt="under construction" animated />
      </p>

      <aside
        className="comment mt-3 pl-4 text-[14px] leading-[1.9] lowercase"
        style={{ borderLeft: "2px solid var(--rose)", color: "var(--soft)" }}
      >
        <span style={{ color: "var(--rose)" }}>note</span> — this site is a work
        in progress. check back occasionally — or don&apos;t.{" "}
        <Kaomoji slot="home-note" fallback="¯\_(ツ)_/¯" className="text-[14px]" />
      </aside>

      <h2
        id="interests"
        className="mt-14 text-[15px] lowercase tracking-[0.15em]"
        style={{ color: "var(--ink)" }}
      >
        <span style={{ color: "var(--accent)" }}>##</span> interests
        {editButton("interests")}
      </h2>
      {editing === "interests" ? (
        editor("interests", 13)
      ) : (
        <ul className="mt-4 text-[16px] leading-[1.55] list-disc pl-10" style={{ color: "var(--ink)" }}>
          {/* a plain html list: the browser's own bullets, the 1998 way */}
          {content.interests.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}

      {/* the badges every 1998 homepage collected. 88x31, as the law required */}
      <p className="mt-12 mb-0 flex flex-wrap items-center justify-center gap-2">
        <Link href="/guestbook" className="tui-item">
          <Gif name="sign-guestbook" width={88} height={31} alt="sign my guestbook" animated />
        </Link>
        <Gif name="made-with-notepad" width={88} height={31} alt="made with notepad" />
        <Gif name="best-viewed" width={88} height={31} alt="best viewed at 800x600" />
        {/* the cat lives on the 404 */}
        <Link href="/404" className="tui-item">
          <Gif name="cat-powered" width={88} height={31} alt="powered by one cat" />
        </Link>
      </p>

      {/* blinkies: 150x20, the bumper stickers of 1999. drawn by scripts/draw-gifs.py.
          their own row under the badges, both centred: left-aligned, the two rows
          read as a grid that didn't line up, and mixed they wrapped mid-set */}
      <p className="mt-3 mb-0 flex flex-wrap items-center justify-center gap-2">
        {BLINKIES.map(([name, alt]) => (
          <Gif key={name} name={name} width={150} height={20} alt={alt} animated />
        ))}
      </p>

      {/* a real count (the site's own pageviews) and a real date (the last deploy) */}
      <p className="mt-6 mb-0 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] lowercase" style={{ color: "var(--soft)" }}>
        <HitCounter />
        <span>last updated: {LAST_UPDATED}</span>
      </p>
    </>
  );
}
