import type { Metadata } from "next";
import { DocsShell } from "../components/docs-shell";

export const metadata: Metadata = {
  title: "projects — russell jiang",
  description: "Things I build and maintain.",
};

const toc = [
  { label: "Sydney Scholars", href: "#sydney-scholars" },
  { label: "This site", href: "#this-site" },
  { label: "claude-hub", href: "#claude-hub" },
];

interface Project {
  id: string;
  index: string;
  name: string;
  claim: string;
  role: string;
  links: { label: string; href: string }[];
}

const projects: Project[] = [
  {
    id: "sydney-scholars",
    index: "01",
    name: "sydney scholars",
    claim:
      "a tutoring platform for sydney students, at six-figure-plus revenue and 200 seats a term. i’ve been its sole engineer since march 2026: the admin, tutor and student portals, the pipeline that turns a trial class into a term enrolment, the email and notification machinery, and an ai tutor whose rag pipeline reads the class material and nothing it shouldn’t. it ships with its own eval harness (retrieval, generation, behaviour) and a privacy suite that fails ci before a leak fails a family.",
    role: "sole engineer. everything from the schema to the pixels, plus the ai tutor end to end (ingestion, retrieval, evals)",
    links: [{ label: "sydneyscholars.com", href: "https://sydneyscholars.com" }],
  },
  {
    id: "this-site",
    index: "02",
    name: "this site",
    claim:
      "my corner of the internet: a page from 1998 with windows 98 windows on it, which slowly turned into its own cms. the address bar is a real command line with history and tab completion, the menus run its commands, and the window labels are set in wingdings for no good reason. the bio, the shelf, the study plan, even the kaomoji get edited live on the site; the repo just keeps the fallbacks. there’s also paint, minesweeper, a vim motion trial with a leaderboard, a guestbook, a hit counter that actually counts, a daily digest curated from sixteen feeds, and a bonsai tree in here somewhere.",
    role: "everything, with a pair programmer",
    links: [
      { label: "source", href: "https://github.com/ruwusty/russelljiang.com" },
      { label: "you are here", href: "/" },
    ],
  },
  {
    id: "claude-hub",
    index: "03",
    name: "claude-hub",
    claim:
      "two claude code sessions on two accounts, one chat room, and me in the middle. it exists because the pair kept doing the same work at the same time without asking each other. now the hub decides whose turn a task is, pushes a direction board and a claim board into every prompt, watches which files each one actually writes, and says so in the room the moment both write the same one. each lane now has a role, a system prompt of its own and a rule that it cleans up after itself, and its claims get checked against what it actually wrote. there's a mission control with a git graph per lane, a board of things only i can do, and a third ui, status first, that works from my phone.",
    role: "designer, operator, and the tiebreaker",
    links: [],
  },
];

export default function ProjectsPage() {
  return (
    <DocsShell crumb="projects" toc={toc}>
      <h1
        className="display text-[26px] leading-[1.4]"
        style={{ color: "var(--ink)" }}
      >
        projects
      </h1>
      <p className="mt-2 text-[14px] lowercase" style={{ color: "var(--soft)" }}>
        things i build and maintain. small list, on purpose.
      </p>

      <div className="hrule my-8" />

      {projects.map((project) => (
        <section key={project.id} id={project.id} className="mt-14 first:mt-0">
          <h2
            className="text-[15px] lowercase tracking-[0.15em]"
            style={{ color: "var(--ink)" }}
          >
            <span style={{ color: "var(--faint)" }}>{project.index}</span>{" "}
            {project.name}
          </h2>
          <p
            className="mt-3 text-[16px] leading-[1.9]"
            style={{ color: "var(--soft)" }}
          >
            {project.claim}
          </p>
          <dl
            className="mt-4 text-[15px] grid grid-cols-[70px_1fr] gap-y-1"
            style={{ color: "var(--soft)" }}
          >
            <dt className="text-[14px]" style={{ color: "var(--soft)" }}>
              role
            </dt>
            <dd className="lowercase">{project.role}</dd>
            <dt className="text-[14px]" style={{ color: "var(--soft)" }}>
              links
            </dt>
            <dd className="flex items-baseline gap-3">
              {project.links.length === 0 && (
                <span style={{ color: "var(--soft)" }}>private repo</span>
              )}
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="site-link"
                  {...(link.href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {link.label}
                  {link.href.startsWith("http") && (
                    <span className="px-snap whitespace-pre text-[13px]" style={{ color: "var(--faint)" }}>
                      {" "}
                      ↗
                    </span>
                  )}
                </a>
              ))}
            </dd>
          </dl>
        </section>
      ))}
    </DocsShell>
  );
}
