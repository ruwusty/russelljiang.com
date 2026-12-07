import { DocsShell } from "./components/docs-shell";
import { HomeEditor } from "./components/home-editor";
import { readHomeContent } from "./lib/home-store";
import type { Metadata } from "next";
import { pickHeroLogo } from "./lib/fetch-logos";

// the one page search engines may list; the root layout says noindex for the rest
export const metadata: Metadata = { robots: { index: true, follow: true } };

export const dynamic = "force-dynamic";

const toc = [
  { label: "Introduction", href: "#introduction" },
  { label: "Background", href: "#background" },
  { label: "Interests", href: "#interests" },
];

export default async function Home() {
  const content = await readHomeContent();
  // force-dynamic already, so a fresh drawing per visit costs nothing
  const logo = pickHeroLogo();

  return (
    <DocsShell crumb="overview" toc={toc}>
      <HomeEditor
        initial={content}
        logo={logo}
        heading={
          <>
            <h1
              className="display text-[26px] xl:text-[30px] leading-[1.3] m-0"
              style={{ color: "var(--ink)" }}
            >
              russell jiang
            </h1>
            <p className="mt-2 text-[14px] lowercase" style={{ color: "var(--soft)" }}>
              education director @ unsw datasoc · 1st-year data science · building sydney scholars · amusa
            </p>
          </>
        }
      />
    </DocsShell>
  );
}
