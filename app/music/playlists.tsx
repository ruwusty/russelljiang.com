"use client";

import { useState } from "react";

// russell's own picks (15 dec 2026). the names and notes are his, from
// spotify; a playlist he wrote no note for gets none.
const PLAYLISTS: { id: string; name: string; say?: string; notes?: string[] }[] = [
  { id: "4w6BF51SMsNMjhUSDq6Xap", name: "peak" },
  {
    id: "2mZEYfFNZWagJa79dnEf7I",
    name: "eudaimonia",
    notes: [
      "one giant symphony in four concerts",
      "i (1) fire and fate: fate crashes the party",
      "ii (14) the last laugh: we mock it",
      "iii (28) dance to the death: it bites back",
      "iv (38) until dawn: we make it ours",
      "no shuffle allowed",
    ],
  },
  { id: "3xwgfD5oQfy3uslebTfg0Y", name: "🔙🤾", say: "throwback" },
  { id: "2tHJNoCWW0cvreDY6QgULg", name: "ii-V-I", notes: ["ya like jazz?"] },
];

// spotify's player sets cookies, so it is only loaded once somebody picks a
// playlist, and only ever one at a time
export function Playlists() {
  const [id, setId] = useState<string | null>(null);
  const playing = PLAYLISTS.find((p) => p.id === id);

  return (
    <>
      <div className="playlists">
        {PLAYLISTS.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === id} aria-label={p.say} onClick={() => setId(p.id)}>
            <span className={p.say ? "px-even px-keep" : "px-even"}>{p.name}</span>
          </button>
        ))}
      </div>

      {playing ? (
        <div className="window mt-4">
          <div className="title-bar">
            <div className={`title-bar-text ${playing.say ? "px-keep" : ""}`}>{playing.name}</div>
          </div>
          <div className="window-body">
            {playing.notes?.map((line) => (
              <p key={line} className="m-0 text-[14px]">
                {line}
              </p>
            ))}
            <iframe
              key={playing.id}
              className="playlist-frame"
              src={`https://open.spotify.com/embed/playlist/${playing.id}`}
              title={`spotify player: ${playing.say ?? playing.name}`}
              allow="clipboard-write; encrypted-media; fullscreen"
            />
            <a
              href={`https://open.spotify.com/playlist/${playing.id}`}
              className="site-link text-[14px]"
              target="_blank"
              rel="noopener noreferrer"
            >
              open in spotify
            </a>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-[14px]" style={{ color: "var(--soft)" }}>
          pick one. the player is spotify&rsquo;s, and nothing loads from them until you do.
        </p>
      )}
    </>
  );
}
