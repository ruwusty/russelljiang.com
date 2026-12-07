# russelljiang.com

a personal site that looks like 1998: a plain white page in times new roman,
with windows 98 windows on it, with the window labels set in wingdings. a working command line
lives in the address bar. every piece of content is editable on the live
site, so it never needs a redeploy to change.

## the look

- two layers. the page is unstyled html: default blue links, a bold italic
  name. the windows on it are [98.css](https://jdan.github.io/98.css/):
  silver, bevelled, navy title bars, pixel font.
- the chrome's labels are set in wingdings; the content is in plain english.
- times new roman for reading, the 98 pixel font for chrome, courier new for
  anything that has to line up. no dark mode: 98 didn't have one.
- inspired by [saus.gratis](https://saus.gratis/), with less chaos.

## the command line is real

the prompt is the address bar of the main window, on every page. `:` focuses it, `/`
focuses it with `grep ` already typed. tab or → accepts the ghost
completion, ↑/↓ walk your history.

| command | does |
| --- | --- |
| `ls` | list pages |
| `cat <page>` / `go <page>` | open one |
| `grep <term>` | search the writing |
| `fastfetch [logo]` | system info for *your* machine, next to one of 14 ascii logos. `-l` lists them |
| `tea [min]` | a timer, for tea |
| `whoami` | introductions |
| `login` / `logout` | owner mode |
| `clear` | clear the output |

a few more aren't in `help`. vim users will find one straight away.

`j` / `k` + `enter` move through the nav.

## the site is its own cms

content lives in vercel blob, one json blob per feature, behind small api
routes. reads are public, writes are checked server-side against one site
password. log in and edit controls appear in place: textareas, a popup
editor with line numbers for the `currently` list, drag and drop for the
planner. visitors never see any of it.

| content | route |
| --- | --- |
| home bio / background / interests | `/api/home` |
| `currently` rotation | `/api/currently` |
| kaomoji slots | `/api/kaomoji` |
| library shelf | `/api/library` |
| course planner | `/api/plan` |
| amp presets | `/api/presets` |
| guestbook (public writes) | `/api/guestbook` |
| vim trial leaderboard (public writes) | `/api/vim-scores` |

the home page reads its blob on the server so the content stays in the html
for search engines. the fallbacks components import from `backups/` are first-run
seeds and outage cover, nothing more. public writes get honeypots, hashed-ip
cooldowns, length caps and validation.

## pages

- **`/writing`**: essays, written in mdx and listed as a k9s-style table.
- **`/digest`**: a daily reading list. a cron fetches about sixteen feeds
  every morning, gemini picks the dozen worth reading, and the page lays
  them out like a terminal readout.
- **`/library`**: a shelf of book spines you can pull out and rearrange.
- **`/vim`**: a vim-motions time trial with a written guide and global and
  personal leaderboards.
- **`/bonsai`**: a tree that grows in real time whether you water it or not.
- **`/guestbook`**: like the old web.
- **`/projects`**: a short list, on purpose.
- **`/paint`**: a small paint program in a 98 window. seven tools, a brush you can size and shape, the old
  28-colour palette, save as png.
- **`/minesweeper`**: beginner, intermediate and expert boards. the first click is free.
- **`/games`**: two small daily games, linked out.

## stack

next.js 15 · react 19 · tailwind 3 · 98.css · vercel blob · gemini for the
digest. no cms, no
third-party analytics: page views are counted by the site itself, one empty
blob per view, no cookies, no raw ips.

## scripts

```sh
node scripts/backup-blobs.mjs [base-url]   # snapshot all blob content into backups/
```

---

built with a pair programmer. the models are getting smarter, so should you ■
