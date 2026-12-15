import type { Metadata } from "next";
import { DocsShell } from "../components/docs-shell";
import { Playlists } from "./playlists";

export const metadata: Metadata = {
  title: "music — russell jiang",
  description: "Four of my playlists.",
};

export default function MusicPage() {
  return (
    <DocsShell crumb="music" toc={[]}>
      <h1 className="display text-[28px] leading-[1.4]" style={{ color: "var(--ink)" }}>
        music
      </h1>
      <p className="mt-2 text-[16px] lowercase" style={{ color: "var(--soft)" }}>
        four playlists, very little in common.
      </p>

      <div className="hrule my-8" />

      <Playlists />
    </DocsShell>
  );
}
