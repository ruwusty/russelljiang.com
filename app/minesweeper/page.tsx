import type { Metadata } from "next";
import { DocsShell } from "../components/docs-shell";
import { Minesweeper } from "./minesweeper";

export const metadata: Metadata = {
  title: "minesweeper — russell jiang",
  description: "Minesweeper, in beginner, intermediate and expert sizes.",
};

export default function MinesweeperPage() {
  return (
    <DocsShell crumb="minesweeper" toc={[]}>
      <h1 className="display text-[28px] leading-[1.4]" style={{ color: "var(--ink)" }}>
        minesweeper
      </h1>
      <p className="mt-2 text-[16px] lowercase" style={{ color: "var(--soft)" }}>
        three sizes, from nine by nine up to expert. the first click is free.
      </p>

      <div className="hrule my-8" />

      <Minesweeper />
    </DocsShell>
  );
}
