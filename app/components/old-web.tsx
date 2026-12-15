"use client";

import { useEffect, useState } from "react";

// the small furniture of a 1998 homepage: a hit counter, a cursor
// trail. each is a few lines on purpose. the ideas are borrowed from
// retrostrap's widget list; the code is this site's own.

/** the odometer. a real number: the site's own pageview count (/api/hits). */
export function HitCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/hits")
      .then((r) => r.json())
      .then((j) => typeof j.count === "number" && setCount(j.count))
      .catch(() => {});
  }, []);

  const digits = count === null ? "-------" : String(count).padStart(7, "0");
  return (
    <span className="hit-counter" aria-label={count === null ? "hit counter" : `${count} hits`}>
      <span className="hit-digits" aria-hidden="true">
        {digits.split("").map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </span>
      <span aria-hidden="true"> hits</span>
    </span>
  );
}

const HANDS = 10;
const LAG = 8; // ms between one hand and the next

/** the glow behind the pointer: blurred blue copies of the hand's own outline
 *  (.cursor-glow in win98.css), each a few ms behind the one ahead. at
 *  rest they pile up into one soft shadow down and to the right of the hand;
 *  in motion they smear out along the way it came. mouse only, never under reduced
 *  motion. russell, 15 dec 2026: "i wanted it to be like a silouette like in
 *  wii sports". it was round blobs at the fingertip for a day. */
export function CursorTrail() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const box = document.createElement("div");
    box.className = "cursor-glow";
    box.hidden = true;
    box.setAttribute("aria-hidden", "true");
    const hands = Array.from({ length: HANDS }, () => box.appendChild(document.createElement("span")));
    document.body.appendChild(box);

    // where the pointer has been, oldest first. hand i stands where the pointer
    // was i * LAG ms ago, so the glow retraces the hand's own path. (it was a
    // chain of easings, each hand chasing the last: they strung out and floated
    // in late. russell: "why does it move like that")
    let path: { x: number; y: number; t: number }[] = [];
    let frame = 0;

    const tick = (now: number) => {
      let k = path.length - 1;
      hands.forEach((hand, i) => {
        const t = now - i * LAG;
        while (k > 0 && path[k].t > t) k--;
        const from = path[k];
        const to = path[k + 1] ?? from;
        const part = to === from ? 0 : Math.min(1, Math.max(0, (t - from.t) / (to.t - from.t)));
        hand.style.transform = `translate(${from.x + (to.x - from.x) * part}px, ${from.y + (to.y - from.y) * part}px)`;
      });
      path = path.slice(k);
      frame = path.length > 1 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: MouseEvent) => {
      const t = performance.now();
      // after a rest the hand was here until just now, not gliding since
      const last = path[path.length - 1];
      if (box.hidden) path = [];
      else if (last && t - last.t > 32) path.push({ ...last, t: t - 8 });
      path.push({ x: e.clientX, y: e.clientY, t });
      box.hidden = false;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    // no hand, no glow: text fields and the drawing pads have other cursors
    const onOver = (e: MouseEvent) => {
      box.style.opacity = e.target instanceof Element && getComputedStyle(e.target).cursor.includes("pointer.png") ? "" : "0";
    };
    const onLeave = () => {
      box.hidden = true;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      box.remove();
    };
  }, []);

  return null;
}

/** firefox has no calc-size(), which is how ds.css keeps centred labels on whole
 *  pixels, so there it is done by hand: measure, and nudge by the fraction.
 *  (russell uses zen, which is firefox.) */
export function SnapLabels() {
  useEffect(() => {
    if (CSS.supports("width", "calc-size(auto, size)")) return;
    let frame = 0;
    const snap = () => {
      frame = 0;
      const d = devicePixelRatio;
      // stray glyphs first: their width moves whatever follows them
      const glyphs = [...document.querySelectorAll<HTMLElement>(".px-snap")];
      for (const el of glyphs) el.style.minWidth = "";
      const widths = glyphs.map((el) => el.getBoundingClientRect().width);
      glyphs.forEach((el, i) => (el.style.minWidth = `${Math.ceil(widths[i] * d - 0.05) / d}px`));
      const labels = [...document.querySelectorAll<HTMLElement>(".nav-row .tui-label, .px-even")];
      for (const el of labels) el.style.left = "";
      const xs = labels.map((el) => el.getBoundingClientRect().x * d);
      labels.forEach((el, i) => {
        el.style.position = "relative";
        el.style.left = `${(Math.round(xs[i]) - xs[i]) / d}px`;
      });
    };
    const later = () => (frame ||= requestAnimationFrame(snap));
    // childList only: the typewriter's letters are not new elements
    const watch = new MutationObserver(later);
    watch.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", later);
    void document.fonts.ready.then(later);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("resize", later);
    };
  }, []);

  return null;
}

/** every 98 window drags by its title bar; a double-click on the bar puts it
 *  back. mouse and pen only: on a touch screen a drag is how you scroll.
 *  positions are not remembered, so a new page starts tidy. */
export function DragWindows() {
  useEffect(() => {
    const moved = new WeakMap<HTMLElement, { x: number; y: number }>();
    let win: HTMLElement | null = null;
    let from = { x: 0, y: 0, px: 0, py: 0 };
    let top = 30; // above the taskbar, so a dragged window is never lost under it

    const bar = (t: EventTarget | null) => {
      const el = t instanceof HTMLElement ? t : null;
      if (!el || el.closest(".title-bar-controls")) return null;
      return el.closest<HTMLElement>(".title-bar");
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      const target = bar(e.target)?.closest<HTMLElement>(".window");
      if (!target) return;
      win = target;
      const at = moved.get(win) ?? { x: 0, y: 0 };
      from = { x: at.x, y: at.y, px: e.clientX, py: e.clientY };
      // the main window never comes to the front: it is the desk the small
      // ones sit on (win98.css keeps it at z-index 0)
      if (!win.classList.contains("w98-main")) win.style.zIndex = String(++top);
      e.preventDefault(); // no text selection while dragging
    };
    const move = (e: PointerEvent) => {
      if (!win) return;
      const at = { x: from.x + e.clientX - from.px, y: from.y + e.clientY - from.py };
      moved.set(win, at);
      win.style.transform = `translate(${at.x}px, ${at.y}px)`;
    };
    const up = () => {
      win = null;
    };
    const home = (e: MouseEvent) => {
      const target = bar(e.target)?.closest<HTMLElement>(".window");
      if (!target) return;
      moved.delete(target);
      target.style.transform = "";
      target.style.zIndex = "";
    };

    document.addEventListener("pointerdown", down);
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);
    document.addEventListener("dblclick", home);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
      document.removeEventListener("dblclick", home);
    };
  }, []);

  return null;
}

// the pool for the gifs window: the site's own three (drawn by
// scripts/draw-gifs.py), plus every gif in public/gifs/found/ (listed at
// build in next.config.ts). to add one, drop the file in that folder and
// deploy; nothing here needs editing.
const POOL = [
  "/gifs/handheld.gif",
  "/gifs/doodle.gif",
  "/gifs/globe.gif",
  ...(process.env.FOUND_GIFS ?? "").split(",").filter(Boolean).map((f) => `/gifs/found/${f}`),
];

/** one gif from the pool, a different one each visit; click for another.
 *  picked after mount, so the server and the browser never disagree. under
 *  reduced motion it shows the globe's still and nothing moves. */
export function RandomGif({ className = "w98-gifs-stage" }: { className?: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSrc("/gifs/globe-still.png");
      return;
    }
    setSrc(POOL[Math.floor(Math.random() * POOL.length)]);
  }, []);

  const next = () => {
    if (POOL.length < 2 || src?.endsWith(".png")) return;
    const i = POOL.indexOf(src ?? "");
    setSrc(POOL[(i + 1 + Math.floor(Math.random() * (POOL.length - 1))) % POOL.length]);
  };

  return (
    <button type="button" className={className} onClick={next} aria-label="show another gif">
      {/* a plain img: the files are other people's gifs of any size */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" style={{ maxWidth: "100%", maxHeight: 140 }} />}
    </button>
  );
}
