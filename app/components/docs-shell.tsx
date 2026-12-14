import Link from "next/link";
import { CatCameo } from "./cat-cameo";
import { CommandProvider, MenuBar, Prompt, StatusBar } from "./command-bar";
import { Kaomoji } from "./kaomoji";
import { CursorTrail, DragWindows, RandomGif } from "./old-web";
import { RmTheater } from "./rm-theater";
import { Sidebar } from "./sidebar";
import { StatusStrip } from "./status-strip";

export interface TocItem {
  label: string;
  href: string;
}

interface DocsShellProps {
  crumb: string;
  toc: TocItem[];
  children: React.ReactNode;
}

// the deployed commit, shown in the taskbar. vercel sets this at build;
// locally it is simply absent.
const COMMIT = (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 7) || "dev";

const PAGE_ICONS = ["overview", "writing", "digest", "library", "projects", "guestbook", "vim", "bonsai", "games", "paint", "minesweeper"];

// a windows 98 window (98.css). the three title-bar buttons are set dressing:
// hidden from assistive tech and out of the tab order, so nobody is
// offered a close button that closes nothing. `label` is the english name a
// screen reader gets when the visible title is set in wingdings.
function Win({
  title,
  label,
  icon,
  dsTitle,
  className = "",
  children,
}: {
  title: string;
  label?: string;
  /** a page icon from public/icons, shown at the left of the title bar */
  icon?: string;
  /** what the title bar says in the dual-screen theme, where c:\ paths make no sense */
  dsTitle?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`window ${className}`} aria-label={label ?? title}>
      <div className="title-bar">
        <div className={`title-bar-text ${label ? "wd" : ""}`} aria-hidden={label ? "true" : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {icon && <img src={`/icons/${icon}.png`} width={16} height={16} alt="" className="title-icon" />}
          {dsTitle ? (
            <>
              <span className="only-98">{title}</span>
              <span className="only-ds">{dsTitle}</span>
            </>
          ) : (
            title
          )}
        </div>
        <div className="title-bar-controls" aria-hidden="true">
          <button tabIndex={-1} aria-label="Minimize" />
          <button tabIndex={-1} aria-label="Maximize" />
          <button tabIndex={-1} aria-label="Close" />
        </div>
      </div>
      <div className="window-body">{children}</div>
    </section>
  );
}

export function DocsShell({ crumb, toc, children }: DocsShellProps) {
  // a one-entry outline is a label, not a map; give main the room instead
  const outline = toc.length > 1;
  const path = `c:\\personal\\${crumb.replace(/\//g, "\\")}`;
  // the page's own icon (public/icons, drawn by scripts/draw-gifs.py); pages
  // outside the nav get the folder
  const section = crumb.split("/")[0];
  const icon = PAGE_ICONS.includes(section) ? section : "projects";

  return (
    <CommandProvider>
      <div className="w98-page">
        <a href="#content" className="skip-link">
          skip to content
        </a>

        {/* the page itself is plain html, the way 1998 left it. the windows sit on it. */}
        <header className="w98-masthead">
          <span>
            <Link href="/" className="w98-name">
              russell jiang
            </Link>
            <span className="w98-welcome wd" aria-hidden="true">
              {/* capitals on purpose: wingdings' lowercase is mostly look-alike
                  circles and squares, its capitals are hands, flags and faces.
                  J is the smiley, standing in for L (a frown) and M (a bomb),
                  which russell did not want greeting people */}
              WEJCOJE
            </span>
            <Kaomoji slot="title" fallback="(´。• ᵕ •。`)" className="w98-kaomoji" />

          </span>
          <span className="w98-elsewhere">
            <a href="https://linkedin.com/in/russelljiang" target="_blank" rel="noopener noreferrer">
              linkedin
            </a>
            <a href="mailto:russelljiang@pm.me">email</a>
          </span>
        </header>

        <div className={`w98-desk ${outline ? "w98-desk-outline" : ""}`}>
          <div className="w98-side">
            <Win title="Explorer" label="site navigation" className="w98-nav">
              <Sidebar />
            </Win>
            <Win title="Status" label="status" className="w98-status">
              <StatusStrip />
            </Win>
            {/* a different gif every visit; click for another. desktop only */}
            <Win title="gifs" className="w98-gifs">
              <RandomGif />
            </Win>
          </div>

          <Win title={`${path} - russell explorer`} dsTitle={crumb} icon={icon} className="w98-main">
            <MenuBar />
            {/* the command line, dressed as the address bar */}
            <div className="w98-address">
              <span className="w98-address-label wd" aria-hidden="true">
                Address
              </span>
              <div className="w98-address-field">
                <Prompt />
              </div>
            </div>
            <div className="w98-doc relative">
              <main
                id="content"
                className={`max-w-[720px] ${section === "overview" ? "" : "page-iconed"}`}
                style={{ "--page-icon": `url(/icons/${icon}.png)` } as React.CSSProperties}
              >
                {children}
              </main>
              <CatCameo />
              <RmTheater />
            </div>
          </Win>

          {outline && (
            <div className="w98-outline">
              <Win title="Contents" label="on this page">
                <ul className="tree-view">
                  {toc.map((item) => (
                    <li key={item.href}>
                      <a href={item.href} className="lowercase">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </Win>
            </div>
          )}
        </div>

        <StatusBar crumb={crumb} commit={COMMIT} />
        <CursorTrail />
        <DragWindows />
      </div>
    </CommandProvider>
  );
}
