"use client";

import { useState } from "react";
import Link from "next/link";
import { Kaomoji } from "./kaomoji";
import { useSiteAuth } from "./site-auth";
import type { HomeContent } from "../lib/home-content";
import { Gif } from "./gif";
import { SWATCHES } from "./fetch-output";

type Section = "bio" | "background" | "interests";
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
};

// neofetch ends on the terminal's colour row; this one ends on the palette

export function HomeEditor({
  initial,
  heading,
}: {
  initial: HomeContent;
  heading: React.ReactNode;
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
      {/* the globe left, who-am-i right. the ascii logos live on in `fastfetch` */}
      <section
        id="introduction"
        className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-10"
      >
        <Gif name="globe" width={120} height={120} alt="a spinning globe" animated />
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

      {/* found gifs, from the internet archive's geocities collection (see
          public/gifs/found/README.txt). the envelope is the email link. */}
      <p className="mt-6 mb-0 flex flex-wrap items-end gap-x-6 gap-y-3">
        <Gif name="found/computer" width={120} height={83} alt="a computer" animated />
        <Gif name="found/smiley" width={120} height={120} alt="a bouncing smiley" animated />
        <Gif name="found/computer-face" width={125} height={125} alt="a computer with a face, typing" animated />
        <a href="mailto:russelljiang@pm.me" className="tui-item">
          <Gif name="found/email" width={90} height={60} alt="email me" animated />
        </a>
        <Gif name="found/cat" width={126} height={141} alt="a fluffy white cat pawing at the screen" animated />
      </p>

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
      <p className="mt-12 mb-0 flex flex-wrap gap-2">
        <Link href="/guestbook" className="tui-item">
          <Gif name="sign-guestbook" width={88} height={31} alt="sign my guestbook" animated />
        </Link>
        <Gif name="made-with-notepad" width={88} height={31} alt="made with notepad" />
        <Gif name="best-viewed" width={88} height={31} alt="best viewed at 800x600" />
        <Gif name="cat-powered" width={88} height={31} alt="powered by one cat" />
      </p>
    </>
  );
}
