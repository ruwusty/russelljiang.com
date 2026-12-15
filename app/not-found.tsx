import type { Metadata } from "next";
import { DocsShell } from "./components/docs-shell";
import { LostCat } from "./components/lost-cat";

export const metadata: Metadata = {
  title: "404 — russell jiang",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <DocsShell crumb="404" toc={[]}>
      <h1
        className="display text-[26px] leading-[1.4]"
        style={{ color: "var(--ink)" }}
      >
        page not found
      </h1>
      <p className="mt-2 text-[14px] lowercase" style={{ color: "var(--soft)" }}>
        E404: no such file or directory
      </p>

      <div className="hrule my-8" />

      <div className="trail flex items-center gap-2 text-[14px]" style={{ color: "var(--soft)" }}>
        <span className="px-snap" style={{ color: "var(--rose)" }}>❯</span>
        <span>cat ./this-page</span>
      </div>
      <p className="mt-2 text-[15px] leading-[1.9] lowercase" style={{ color: "var(--soft)" }}>
        cat: ./this-page: no such file or directory.
        <br />
        we did, however, find an actual cat. it&apos;s also lost.
      </p>

      <LostCat />

      <p className="mt-4 text-[13px] lowercase" style={{ color: "var(--soft)" }}>
        j/k to navigate, enter to open · or :go home ·{" "}
        <a href="/404" className="site-link">
          the cat lives at /404, if you want to visit properly
        </a>
      </p>
    </DocsShell>
  );
}
