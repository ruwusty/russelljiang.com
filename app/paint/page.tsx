import type { Metadata } from "next";
import { DocsShell } from "../components/docs-shell";
import { Paint } from "./paint";

export const metadata: Metadata = {
  title: "paint — russell jiang",
  description: "A small paint program. Seven tools, twenty-eight colours.",
};

export default function PaintPage() {
  return (
    <DocsShell crumb="paint" toc={[]}>
      <h1 className="display text-[28px] leading-[1.4]" style={{ color: "var(--ink)" }}>
        paint
      </h1>
      <p className="mt-2 text-[16px] lowercase" style={{ color: "var(--soft)" }}>
        seven tools, twenty-eight colours. nothing is saved unless you save it.
      </p>

      <div className="hrule my-8" />

      <Paint />
    </DocsShell>
  );
}
