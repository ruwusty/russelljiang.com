import type { Metadata } from "next";
import { DocsShell } from "../../components/docs-shell";
import { Hurry } from "./hurry";

export const metadata: Metadata = {
  title: "hurry — russell jiang",
  description: "Very small games, five seconds each.",
};

export default function HurryPage() {
  return (
    <DocsShell crumb="games/hurry" toc={[]}>
      <h1 className="display text-[28px] leading-[1.4]" style={{ color: "var(--ink)" }}>
        hurry
      </h1>
      <p className="mt-2 text-[16px] lowercase" style={{ color: "var(--soft)" }}>
        one word, five seconds. it gets quicker.
      </p>

      <div className="hrule my-4" />

      <Hurry />
    </DocsShell>
  );
}
