# russelljiang.com — conventions

personal site for Russell Jiang. it looks like the firmware of a mid-2000s
dual-screen handheld: a lined grid, white message boxes with name tabs, glassy
tinted buttons, one pixel font. russell went "all in" on this on 14 dec 2026
("the ds is something i was actually alive for"), replacing the windows 98
look of 6 dec, which itself replaced a terminal look; both are in git history.
read this before changing anything visual or touching content.

## design rules (hard)

- THE LOOK (14 dec 2026): `app/ds.css`, after spiritov's ds.css
  (github.com/spiritov/ds.css, mit; russell pointed at it: "try something
  like ds.css"). the page is the lined grid; the masthead and the taskbar are
  the slate bars along the top and bottom of the screen; the main window is
  the grey lined chat window, its title a black bar, the document a white
  message box; every other `.window` is a white box whose title bar is a
  coloured name tab; nav rows are tinted buttons; `h2`s in the document are
  black bars. accent `#0059f3`, visited `#8a00d3`, focus ring `#e36100`. the
  font is "ds-system" for document and chrome alike. its own pixel is a tenth
  of its size, so `--ds-fs: 10px` is one screen pixel per font pixel and
  `--ds-big: 20px` is two, both sharp. it was ds.css's 17px, then 13px
  (russell: "the pixel font is too big", "the specific pixels should be
  smaller"), then 10px, "like the calendar", on 14 dec 2026. at 150% display
  scaling the three variables are a third bigger: two device pixels per font
  pixel, about the physical size on his laptop panel that 10px is on his
  monitor. all small text is forced to `--ds-fs` and headings to `--ds-big`
  by attribute selectors on the tailwind size utilities; tune the
  variables, not the pages. "the ds colours" are the handheld's sixteen, in
  `app/lib/ds-colours.ts`: use that list, do not pick new ones. courier stays for what must line up.
- the pixel font smears when its text starts on a fraction of a pixel, and
  chrome on windows will put it there (russell, 15 dec 2026: "some stuff is
  blurry again"). the two causes and their fixes are written at the top of
  `ds.css`: a glyph the font lacks (wrap it in `.px-snap`, or add it to the
  courier `unicode-range`), and centring a label of odd width. after adding
  centred text or a new symbol, check that the text still starts on a whole
  pixel. sizes other than 10px and 20px cannot be sharp at all. on top of that
  windows' cleartype smears every stem sideways, so at 100% and 150% text goes
  through the one-bit filter `#px` (rule 4 in `ds.css`). text the filter
  misses looks soft beside the rest: give it an element without a background
  and add that to the rule. block characters and kaomoji opt out with
  `.px-keep`; centred labels take `.px-even`. no italics: `em` is letter-spaced.
- russell's browser is ZEN, which is firefox. look at every visual change in
  firefox as well as chrome: on 15 dec 2026 a text fix checked only in chrome
  ate half of his nav labels. headless firefox takes `--remote-debugging-port`
  and speaks webdriver bidi.
- the side column carries a clock and this month's calendar
  (`ds-widgets.tsx`, desktop only, sydney time): what the handheld showed on
  its top screen. our own markup, not ds.css's 140kb web components. the
  second hand is one more animation; under reduced motion it is not drawn
  and the face moves once a minute. both are sized after ds.css's own
  widgets, the calendar in the font at 10px: one screen pixel per font pixel
  (russell: "u see here how the pixels r much smaller"). the favicon (`app/icon.svg`) and the link
  preview (`opengraph-image.tsx`) are the same message box in miniature.
- ds.css is NOT imported (its rules live in cascade layers and lose to
  every unlayered rule of ours; its components are fixed-size). `app/ds.css` borrows its images and
  font, vendored in `public/ds/` with its licence, and its recipes: 8px
  `border-image` boxes whose corners are solid black and must be clipped
  (`--ds-cut4`), grey button images tinted with `background-blend-mode:
  hard-light`. the font file states no licence; like the found gifs, russell
  accepted that. never add the console maker's logo or real sounds.
- it is still a LAYER over windows 98. `data-theme="ds"` is written into
  `<html>` in `layout.tsx` and every rule in `ds.css` is keyed off it;
  `bones.css` and `win98.css` still draw the bones (windows, buttons, fields,
  the minesweeper and paint widgets), and the markup still uses their class
  names (`.window`, `.title-bar`, `.w98-*`). the bullets below that describe
  silver, bevels, times new roman and wingdings describe that underlayer,
  not what a visitor sees.
- `app/bones.css` is what is left of 98.css, which was an npm dependency
  until 14 dec 2026 (russell: "do the rest so badges and cleanup"). it is
  98.css's own rules with the same selectors and values, minus its pixel
  font, its scrollbars and the components the site never used; its header
  says how it was checked (delete a rule in the browser, compare every
  element's computed style on every page at two widths; then a pixel
  comparison of all 17 pages against the old build). `ds.css` overrides it
  rule by rule and relies on its specificity, so do not "tidy" a selector
  there. folding the three files into one, and dropping the
  `html[data-theme="ds"]` prefix, is still not done: it would touch every
  rule for no visible gain.
- the sounds (`sound-toggle.tsx`, the taskbar's speaker) are web-audio blips
  made on the spot: a hover tick, a select chirp, a chime. ON unless the
  visitor has turned them off (russell, 14 dec 2026: "i want sound to be on
  by default"; they were off by default before). browsers play nothing until
  the visitor has clicked or pressed a key, and the code asks for no audio
  before then.
- the start screen (`boot-screen.tsx`, mounted in `layout.tsx`): once per
  tab, two screens one over the other. a notice on the bottom one says the
  site has sound; a tap or any key switches the top one on, and the name
  lands there a letter at a time WITH its sound (a tick per letter, then the
  chime: `startupChime` in `sound-toggle.tsx`, timed to the css), and the
  site follows by itself; a second tap skips ahead. the animation waits for
  the tap because a browser plays no sound before one. until 15 dec 2026 it
  ran silently on load and the chime came after the tap (russell: "shouldnt
  the startup animation have sound?", "the sound isnt after u click"). an inline script in
  `<head>` sets `html[data-booted]` so it never flashes on a second page
  load, and skips it for crawlers and headless browsers. russell asked for it
  ("the ds startup sound + animation"); the october boot intro he found wack
  was a different thing. the chime and the screen are ours: he asked whether
  a site of ripped console sounds would work, and the answer was no, not in
  a public repo. if he supplies a file himself, that is his call.
- underneath, the idea was two layers. the PAGE is unstyled html from 1998: white, times
  new roman, default blue underlined links that go purple once visited, a
  bold italic name at the top. everything stays lowercase, as it always has
  (russell: "can u still have the all lowercase vibes"): the name, page
  headings, window titles, paths. the WINDOWS on it are windows 98, after
  98.css (mit; see `bones.css`): silver, bevelled, navy gradient title bars.
- stylesheets: `app/layout.tsx` imports only `globals.css`, whose first
  lines @import, in this order, `bones.css`, `win98.css` (layout of the
  windows), then `ds.css`; tailwind's utilities follow. one chain on
  purpose: as separate imports the dev server looked right and production
  shipped an unstyled guestbook form. verify styling against `next build &&
  next start`, never only `next dev`.
- there is NO css reset. preflight is off in `tailwind.config.ts`, and the
  hand import of it that `globals.css` carried until 14 dec 2026 did nothing
  in production (the build turned its `layer()` into a media query that
  never matches), so the whole look was built without one: boxes are
  content-box. do not turn a reset on without re-checking every page.
- palette via css vars in `app/globals.css` only: `--bg #ffffff`, `--ink
  #000000`, `--soft #222222`, `--faint #404040`, `--line #808080`, `--accent
  #000080` (the title-bar navy: selection bars, headings, the caret),
  `--rose` (same navy, kept so old call sites still resolve), `--ok #006400`
  (meaning only: discord online, a valid plan). link blue `#0000ee` and
  visited purple `#551a8b` are the browser defaults, written out. text sits
  on white AND on silver `#c0c0c0`: check contrast against both before
  changing any of them (faint on silver is 5.6:1). curated exceptions as
  before: guestbook name palette, library spines, discord song colours, the
  amp's slot leds, and the bonsai's sakura pinks (`SAKURA` in
  `app/bonsai/bonsai.tsx`; russell asked for a pink tree).
- the guestbook is a chat room (`.picto-room` in `ds.css`; russell: "the
  guestbook will be like picochat"): each entry is a message box with the
  signer's name on a tab in their colour from the name palette, newest
  first. a message can be a drawing, text, or both (15 dec 2026; russell:
  "let it have picto chat capabilities like draw"): 240x80 one-bit pixels,
  stored as base64 of the raw bits. `isDoodle` in `app/lib/doodle.ts` is the
  only gate and both the endpoint and the page go through it; nothing but ink
  can be in one. `node --experimental-strip-types scripts/check-doodle.mjs`
  checks it. drawings go live at once, like text; `[remove]` deletes either.
  the home page has a
  `now.txt` notepad window: the `now` field of the home blob, edited on the
  site while logged in, hidden from visitors while it is empty. never write
  its text for him.
- there is NO dark mode and no theme switch. a switch between windows 98 and
  this look existed for an hour on 14 dec 2026 and was removed when russell
  went all in. the `theme` command stays as a one-line joke. do not add a
  dark theme without asking.
- three fonts, by job (`--font-serif`, `--font-ui`, `--font-mono` in
  `:root`): times new roman for the document; a ui font for window chrome
  (98.css's pixel font until it was removed; ds.css points both at
  "ds-system"); courier new for anything that must line up in columns (the prompt, ascii art, the
  vim buffer). "RJ Glyphs" in `public/fonts/` still backs the mono stack for
  symbols. maple mono is gone. body 16px; page text sizes are tailwind
  `text-[Npx]` utilities.
- the wingdings twist: the CHROME's labels are plain english words (File,
  Edit, Address, Start, Explorer, Status, Contents, welcome) set in
  wingdings via the `.wd` class, so they read as symbols; the CONTENT stays
  readable english. the chrome was japanese for a day, then nearly chinese;
  russell: "maybe not japanese or chinese", "what if it was like wingdings"
  (7 dec 2026). every such label is decoration: `aria-hidden`, with an
  english `aria-label` on the window or control. windows and macos ship the
  font; elsewhere `.wd` falls back to the pixel ui font and the words are
  simply readable. never embed wingdings (it is microsoft's), and keep it
  out of `opengraph-image.tsx`.
- layout: `app/components/docs-shell.tsx`. a masthead (name + linkedin +
  email), then windows where the terminal panes used to be: the nav
  ("exploring c:\site"), status, a "gifs" window (desktop only; shows one gif from a small pool,
  a different one each visit, click for another: `RandomGif` in `old-web.tsx`),
  the main window (decorative menu bar, the
  command line dressed as the address bar, then `.w98-doc`, a white sunken
  document capped at 720px), and a contents window at xl when the page's toc
  has 2+ entries. the nav + status column is sticky at lg; below lg the nav
  is one sideways-scrolling row above main and status drops below it. the
  `StatusBar` is the taskbar, pinned to the bottom of the viewport. title-bar
  buttons are set dressing: `aria-hidden`, out of the tab order. every window
  drags by its title bar and a double-click on the bar puts it back
  (`DragWindows` in `old-web.tsx`; mouse and pen only, nothing remembered).
- selection is the navy bar with white text (current nav row, hovered list
  rows via `.list-row`/`.list-head`). text buttons like [login] use
  `.tui-btn` and read as hyperlinks; a real `<button>` without that class
  gets the grey 98 button, so choose on purpose. `.hrule` is an etched
  two-tone rule.
- mdx essays get their outline from their own `## headings`
  (`outlineFor()` in `essay-layout.tsx`); essay body is `--ink`, capped at
  90ch (540px; russell chose it over 70ch and full width on 15 dec 2026; the
  two hand-rolled essays wrap their body in the same `max-w-[90ch]`), and `**bold**` renders in the accent. an essay's numbered headings
  (`.essay-h2`, on the mdx ones and the two hand-rolled ones) are plain 20px
  text, NOT black bars, and there is no rule above a part title: with a bar
  every few paragraphs the page was all lines (russell: "theres so many
  lines"). only part titles keep the bar.
- animations, the complete list: the blinking cursors (`.cursor-block` in
  currently, `.caret-cell` in the prompt), the currently typewriter, the
  library spine hover-lift (`.spine`), and the cat cameo (`cat-walk`). that
  is FIVE, plus the gifs: the under-construction banner, the blinking
  guestbook badge and a row of four blinkies (150x20, about russell: add or
  reword them in `BLINKIES` in the script and in `home-editor.tsx`) on the home page, the three in the gifs window (the spinning globe, a handheld
  whose pen draws a wave, a heart doodled in a message box: `public/gifs/`,
  drawn by `python scripts/draw-gifs.py`), and the found gifs in
  `public/gifs/found/`, taken from the internet archive's geocities
  collection (gifcities.org) or supplied by russell. any gif dropped in that
  folder joins the side column's gifs window automatically (the list is
  built in `next.config.ts`). seven are in it since 15 dec 2026: four he picked off a shortlist (a joystick, sparkles, a note, a computer) and three mario 64 ones he asked for; sources in the folder's README. the home page's
  `welcome.gif` banner went on 15 dec 2026 (russell: "now the welcome gif
  looks out of place", "remove welcome gif"), and four found ones were rotated out on 14 dec 2026 for the two drawn
  ones (russell: "rotated out for some more nds style ones"). russell rejected the first five picks (two
  computers, a smiley, an envelope, a cat): let him choose these, do not
  pick for him. their ownership is unknown; he
  accepted that. watch every frame of a found gif before adding one: an
  innocent-looking banner turned out to advertise a hoax site. each animated gif has a `-still.png` that `<Gif animated>`
  serves under reduced motion. also the old-web furniture in `app/components/old-web.tsx`: the glow behind the cursor (blurred blue copies of the hand's own outline that retrace its path a few ms apart and settle into a shadow, `.cursor-glow`; russell: "like a silouette like in wii sports". mouse only), off under reduced motion. the home page's marquee
  was removed on 10 dec 2026 at russell's request. every page has a 16x16
  pixel icon in `public/icons/`, drawn by the same script and named after
  its nav label. they follow famfamfam's silk set (2005, cc by 2.5: style
  studied, no pixels taken): outlines in a dark shade of the thing's own
  colour, a lighter inner edge, two or three shades a colour (russell, 15 dec
  2026: the first set, flat with black outlines, looked ai). each shows in the nav row and in the main window's title bar.
  a new page needs one. the hit counter on
  the home page is real: `/api/hits` counts the site's own pageview blobs,
  cached for an hour. the ideas come from retrostrap's widget list; russell
  chose to take inspiration, not the library ("all those small things are
  what give it that quirk"). the petals went with the redesign. always respect
  `prefers-reduced-motion`. adding one means adding it HERE. the start
  screen (above) has its own set, all in `ds.css` under `.ds-boot`: the
  screens coming up out of black, the letters dropping in colour and the wave
  that keeps running along them, the twinkling pixel stars, the sixteen-colour strip
  growing under the name, the blinking prompt, and the two screens parting on
  the tap (russell, 14 dec 2026: "can u make the startup intro a bit more
  flashy"). under reduced motion none of it moves and the tap goes straight
  to the site.
- the reference site is also chaotic on purpose (pop-ups, junk to click).
  this site is the restrained version. ask before adding pop-ups or fake
  dialogs.
- the cursor is a FOUND file, like the found gifs: `wii-pointer-blue-ccw.cur`
  from the "wii" set on rw-designer.com (by "cursor mania", licence "custom
  (contact author)"), converted to `public/cursors/pointer.png` pixel for
  pixel, hot spot 8 2 (named at the end of `win98.css`). russell pointed at
  the pack and asked for that file: two drawings of ours came first and he
  turned both down ("not faithful to the original", "i dont want ur
  recreation", "i want like the literally exact same curosr"). its ownership
  is not ours and the design is the console maker's; he chose it. do not
  redraw or "improve" it. the same image serves over links: the console's
  pointer did not change either. png, not svg: safari ignores svg cursors.
- two canvas minigames (15 dec 2026; russell, offered four: "both i like both
  of them"; "it doesnt have to be a daily game"). `hurry`: five-second tasks,
  one a factory in `app/games/hurry/tasks.ts`; to add one, write it and put it
  in `TASKS`. `catwalk`: the rules and the levels are in `app/lib/catwalk.ts`
  and `node --experimental-strip-types scripts/check-catwalk.mjs` plays every
  level, so a new one needs a solution there. both draw a 256x192 screen at 2x
  with `app/games/screen.ts`; words go in the page, never on the canvas. they
  hang off `/games`, not the nav, which is long enough. both move only once
  the visitor starts them.
- `/music` is four of russell's spotify playlists (15 dec 2026; he sent the
  links). the list is `PLAYLISTS` in `app/music/playlists.tsx`; names and
  notes are his, from spotify. spotify's embed loads only when somebody picks
  one, so the site itself still sets no cookies. he does not want a "what i
  listen to" line on the home page: "i listen to a lot of diff genres", "and
  it always changes".
- the badges on the home page are drawn as the site's tinted buttons, and
  say things a handheld would ("made with a stylus", "best viewed at
  256x192"). they were bevelled windows 98 badges until 14 dec 2026.
- kaomoji appear only through the `<Kaomoji>` slot component
  (`app/components/kaomoji.tsx`) — never hardcode new ones into pages.
- pixel art is the second layer of personality (10 dec 2026; russell: "i dont
  want it to be just windows 98", "it just needs flair and character"). all of
  it is drawn by `scripts/draw-gifs.py` in one style: flat colour, black
  outline, banded gradients, a small pixel font that exists only inside the
  images. the badges, blinkies, page icons, the under-construction banner, the
  home page's computer (`hero-pc.gif`, a blinking cursor: one more animation).
  the cat is NOT drawn by us (15 dec 2026): it is a found geocities gif, both
  frames in `public/gifs/found/cat.png`, shown at 2px each by `Sprite` in
  `lost-cat.tsx` on the 404, `/404`, the bonsai and the cameo, with two edits
  he asked for, a plain tail and a pink ribbon (`scripts/cat-ribbon.py`). russell picked
  it off a sheet after four drawn ones ("i still dont like the cat design"):
  do not redraw it. he likes SMALL pixels:
  draw at 1x or 2x, never 3x or more. the home hero was ascii art until he
  went off it; the ascii logos remain in `fastfetch` only.

## architecture

- next.js 15 app router, tailwind v3, no ui libraries.
- editable content lives in vercel blob, one json blob per feature, behind
  api routes in `app/api/*` (all storage goes through `readJson` /
  `writeJson` in `app/lib/blob-json.ts`): public GET, password-gated PUT via
  `x-site-password` header → `passwordOk()` in `app/api/_lib/auth.ts`
  (timing-safe, env `SITE_PASSWORD`).
- client auth = `useSiteAuth()` in `app/components/site-auth.tsx`
  (sessionStorage `site_pw`, broadcasts changes via window event so all
  components unlock together). one password for everything.
- **the blob is the source of truth.** the defaults in components
  (DEFAULT_ITEMS, DEFAULT_COURSES, DEFAULT_PRESETS, DEFAULT_BOOKS) are
  imported straight from `backups/*.json`, which a weekly action refreshes
  from the live site (DEFAULT_HOME is still hand-written in
  `app/lib/home-content.ts`). they are
  first-run seeds and outage fallbacks only — to change live content, edit
  on the site while logged in, or PUT to the api. do not edit the defaults
  expecting the site to change.
- exception: the home page (`app/page.tsx`) reads its blob server-side
  (force-dynamic) so bio/background/interests stay in the SSR html for seo.
  keep it that way.
- public-write endpoints (guestbook, vim-scores) have honeypots, per-ip
  cooldowns (ips keyed-hashed via `ipHash()` in `app/api/_lib/auth.ts`,
  never raw, and blanked once the cooldown has passed), length caps, validation. keep all of
  these when touching them.
- analytics: home-made, owner-only. `app/components/hit-beacon.tsx` posts
  `{path, referrer}` to `POST /api/hit` on every route change (production
  only, skipped while the owner is logged in, bots filtered by user-agent).
  the route writes ONE EMPTY BLOB PER PAGEVIEW at
  `hits/<sydney-day>/<hash>,<path>,<referrer-host>,<?ref= tag>.txt` — the data is the
  pathname, so `GET /api/analytics?days=7` (site password) aggregates with
  `list()` and never fetches bodies. the hash is sha256(day + ip + ua): one
  count per visitor per day, unlinkable across days, no raw ip ever stored.
  rendered on `/stats` when logged in. no cookies. list-based counting is
  fine to ~10k hits/day; past that, move to a counter store.
- daily digest: `app/lib/digest.ts` fetches ~16 rss/atom/hn sources (ai labs,
  eng/ml blogs, capped arxiv, aggregators), dedups,
  caps, then calls the gemini api (`gemini-3.5-flash` free tier, structured
  json output) to pick ~12 items — swapping providers is localized to the
  `curate()` function. cron `app/api/cron/digest` runs `0 20 * * *` (6–7am
  sydney, dst-safe) protected by `CRON_SECRET`; manual run via POST
  `app/api/cron/digest/trigger` with `x-trigger-secret` (env
  `DIGEST_TRIGGER_SECRET`) or the owner-only [refresh] button (site password).
  output stored in blob `digest/latest.json` + dated archive; `/digest` reads
  it. env `GEMINI_API_KEY` required (`GEMINI_MODEL` optional override).
  locally there's no blob token, so in `next dev` the page falls back to an
  invented fixture (`app/lib/digest-fixture.ts`, via `readDigestForPage()`
  in `digest-store.ts`; `DIGEST_FIXTURE=off` shows the empty state). the
  generator reads the blob directly and production never sees the fixture.

## routes

only `/` is indexable. the root layout sets `robots: noindex` for every page
and `app/page.tsx` opts the home page back in; the sitemap lists the home
page alone. russell wants the site niche: found by his name, the rest by
link (8 dec 2026). a new page needs nothing to stay hidden.

public: `/` `/writing` `/writing/vibe-coding-wont-save-you`
`/writing/the-same-shape-everywhere` `/writing/the-boulder-and-the-ladder`
`/writing/the-tutor-that-refuses-to-answer`
`/writing/the-ladder-builds-the-belief`
`/writing/the-wrong-side-of-the-black-box`
`/digest` `/library` `/music` `/guestbook` `/vim`
`/bonsai` `/projects` `/games` `/games/hurry` `/games/catwalk` `/paint` `/minesweeper`. unlisted + noindex: `/plan` `/presets`, `/stats`
(`:stats`), `/404` (the tamagotchi cat), and gated drafts under `/writing/*`.
nav lives in
`app/components/sidebar.tsx` (j/k + enter navigation). the command line is
`app/components/command-bar.tsx`: a `Prompt` under the crumb on every page
(`:` focuses it, `/` focuses it with `grep ` prefilled) and a `StatusBar` at
the bottom that carries mode · hints · ruler and NO input and NO output — the
prompt moved up top on 15 sep 2026 because a footer reads as a side feature,
and a command's output prints under the prompt like stdout, staying until the
next command, esc, or `clear`. the caret is a blinking inverse-video cell
(`.caret-cell`) drawn over a hidden real `<input>`; the prompt sits in the
main window's address bar. tab completion is
fish-style: ghost text after the caret, tab or → accepts, and the candidates
(`COMMANDS` / `ARGS` in command-bar.tsx) sit on the line below.
commands: `ls`, `cat <page>` (alias `go`), `grep <term>` (searches
`app/lib/posts.ts`), `fastfetch` (alias `neofetch`: the visitor's own
browser/os/screen beside a random logo from `app/lib/fetch-logos.ts`, never
the same twice running; output in `fetch-output.tsx`), plus the older ones.
↑/↓ walk the prompt's history (localStorage `rj:history`, never a login
line).
new pages go in the sidebar AND `ROUTES` in command-bar.tsx; new essays go in
`app/lib/posts.ts` (the writing index and `grep` both read it).

## writing

new essays use the mdx pipeline — **read `docs/WRITING.md`** for the two-file
pattern (`content.mdx` + `page.tsx` with `EssayLayout`), the wiring checklist
(index, sitemap, CLAUDE.md), and the voice/typography rules. the two oldest
essays are hand-rolled jsx; leave them.

## scripts

- `node scripts/backup-blobs.mjs [base-url]` — snapshot all blob content to
  `backups/` (sanitised, via public api). run occasionally, commit the diff.

## workflow

- `npx tsc --noEmit` before every commit. conventional commits
  (`feat:`/`fix:`/`docs:`/`refactor:`), no attribution lines.
- push straight to master; vercel auto-deploys production. previews are
  unused. env vars (`SITE_PASSWORD`, `BLOB_READ_WRITE_TOKEN`) live in vercel;
  local copies in gitignored `.env.local` (dev password: `changeme`).
- `npm run build` while `npm run dev` is running corrupts `.next` — restart
  the dev server after building.
- the repo is PUBLIC. never commit secrets, raw ips, or anything from
  `.env.local`; backups must come from the public api (sanitised), not raw
  blob reads.

## voice

lowercase, dry. the jokes are still shell jokes; the windows are new. kaomoji budget: at most one per section,
restraint is the point. when writing copy, fewer words and no corporate tone.
russell co-writes essays with credited co-authors; don't call the tutoring
platform anything other than "sydney scholars".

humour is part of the design system — russell explicitly wants it. puns and
easter eggs in the house style are encouraged: `❯ cat ./this-page` finding an
actual cat on the 404, `:q` → "E37: this is not vim", `:wq` → "nothing to
write. nowhere to quit to.", the unlisted `osu` / `cytus` / `` ` `` (osu!'s
quick-retry key) commands, fastfetch's `offset +0ms (calibrated)`, the vim trial's buffer lines, "references :P".
the rule of restraint still applies: one wink per page, deadpan delivery,
never explain the joke.
