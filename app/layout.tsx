import type { Metadata } from "next";
import { BOOT_SCRIPT, BootScreen } from "./components/boot-screen";
import { HitBeacon } from "./components/hit-beacon";
import "./globals.css";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Russell Jiang",
  url: "https://russelljiang.com",
  sameAs: ["https://linkedin.com/in/russelljiang"],
  jobTitle: "Data Science Student",
  worksFor: {
    "@type": "CollegeOrUniversity",
    name: "UNSW Sydney",
  },
  description:
    "First-year Data Science student at UNSW Sydney. AmusA musician.",
  knowsAbout: [
    "Data Science",
    "Machine Learning",
    "Mathematics",
    "Chemistry",
    "Physics",
    "Clarinet",
    "Saxophone",
    "Guitar",
  ],
};

export const metadata: Metadata = {
  title: "russell jiang",
  description:
    "Data Science student at UNSW Sydney. AmusA musician.",
  keywords: [
    "Russell Jiang",
    "UNSW",
    "Data Science",
    "STEM",
    "AmusA",
    "Sydney",
    "machine learning",
  ],
  metadataBase: new URL("https://russelljiang.com"),
  // no canonical here on purpose: set in the root layout it is inherited by
  // every page, which told google each essay was a copy of the home page
  openGraph: {
    title: "russell jiang",
    description:
      "Data Science student at UNSW Sydney. AmusA musician.",
    url: "https://russelljiang.com",
    siteName: "russell jiang",
    locale: "en_AU",
    type: "profile",
  },
  twitter: {
    card: "summary",
    title: "russell jiang",
    description:
      "Data Science student at UNSW Sydney. AmusA musician.",
  },
  // the site is niche on purpose (russell, 8 dec 2026): only the home page
  // is offered to search engines, and it opts back in in app/page.tsx.
  // everything else travels by link.
  robots: { index: false, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // data-theme: app/ds.css, the site's look, is keyed off it. it layers over
    // bones.css (what is left of 98.css) and win98.css underneath
    // suppressHydrationWarning: the boot script below writes data-booted onto
    // this element before react wakes up
    <html lang="en" data-theme="ds" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <noscript>
          <style>{".ds-boot{display:none}"}</style>
        </noscript>
        <link rel="author" href="/humans.txt" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased">
        {/* ds.css's #px: keeps a letter's solid pixels, drops the faint ones
            beside them (see "keeping the pixel font on the pixel grid") */}
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <filter id="px" x="-10%" y="-50%" width="120%" height="200%" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncA type="discrete" tableValues="0 0 0 1 1" />
            </feComponentTransfer>
          </filter>
          <filter id="px-slant" x="-10%" y="-50%" width="120%" height="200%" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncA type="discrete" tableValues="0 1" />
            </feComponentTransfer>
          </filter>
          <filter id="px-bar" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="discrete" tableValues="0 0 0 1 1" />
              <feFuncG type="discrete" tableValues="0 0 0 1 1" />
              <feFuncB type="discrete" tableValues="0 0 0 1 1" />
            </feComponentTransfer>
          </filter>
        </svg>
        <BootScreen />
        <>
          {children}
          <HitBeacon />
        </>
      </body>
    </html>
  );
}
