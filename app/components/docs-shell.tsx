import Link from "next/link";
import { CatCameo } from "./cat-cameo";
import { CommandProvider, Prompt, StatusBar } from "./command-bar";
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

// a windows 98 window (98.css). the three title-bar buttons are set dressing:
// hidden from assistive tech and out of the tab order, so nobody is offered a
// close button that closes nothing.
function Win({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`window ${className}`}>
      <div className="title-bar">
        <div className="title-bar-text">{title}</div>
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
  const path = `C:\\personal\\${crumb.replace(/\//g, "\\")}`;

  return (
    <CommandProvider>
      <div className="w98-page">
        <a href="#content" className="skip-link">
          skip to content
        </a>

        {/* the page itself is plain html, the way 1998 left it. the windows sit on it. */}
        <header className="w98-masthead">
          <Link href="/" className="w98-name">
            RUSSELL JIANG
          </Link>
          <span className="w98-elsewhere">
            <a href="https://linkedin.com/in/russelljiang" target="_blank" rel="noopener noreferrer">
              linkedin
            </a>
            <a href="mailto:russelljiang@pm.me">email</a>
          </span>
        </header>

        <div className={`w98-desk ${outline ? "w98-desk-outline" : ""}`}>
          <div className="w98-side">
            <Win title="Exploring - C:\site" className="w98-nav">
              <Sidebar />
            </Win>
            <Win title="Status" className="w98-status">
              <StatusStrip />
            </Win>
          </div>

          <Win title={`${path} - Russell Explorer`} className="w98-main">
            {/* the command line, dressed as the address bar */}
            <div className="w98-address">
              <span className="w98-address-label">Address</span>
              <div className="w98-address-field">
                <Prompt />
              </div>
            </div>
            <div className="w98-doc relative">
              <main id="content" className="max-w-[720px]">
                {children}
              </main>
              <CatCameo />
              <RmTheater />
            </div>
          </Win>

          {outline && (
            <div className="w98-outline">
              <Win title="Contents">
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
      </div>
    </CommandProvider>
  );
}
