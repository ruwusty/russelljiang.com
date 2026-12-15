import type { Metadata } from "next";
import { DocsShell } from "../../components/docs-shell";
import { Catwalk } from "./catwalk";

export const metadata: Metadata = {
  title: "walk the cat home — russell jiang",
  description: "The cat walks by itself. You draw the ground.",
};

export default function CatwalkPage() {
  return (
    <DocsShell crumb="games/catwalk" toc={[]}>
      <h1 className="display text-[28px] leading-[1.4]" style={{ color: "var(--ink)" }}>
        walk the cat home
      </h1>
      <p className="mt-2 text-[16px] lowercase" style={{ color: "var(--soft)" }}>
        the cat walks by itself. you draw the ground.
      </p>

      <div className="hrule my-4" />

      <Catwalk />
    </DocsShell>
  );
}
