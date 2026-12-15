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


/** the glow behind the pointer: blurred blue copies of the hand's own outline
 *  (.cursor-glow in win98.css), each easing after the one ahead of it. at
 *  rest they pile up into one soft shadow down and to the right of the hand;
 *  in motion they string out behind it. mouse only, never under reduced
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
    const hands = Array.from({ length: 5 }, () => ({ el: box.appendChild(document.createElement("span")), x: 0, y: 0 }));
    document.body.appendChild(box);

    let to = { x: 0, y: 0 };
    let frame = 0;
    let before = 0;

    const tick = (now: number) => {
      // by the clock, not by the frame, so it trails the same at 60 and 144hz
      const pull = 1 - Math.exp(-Math.min(now - before, 50) / 28);
      before = now;
      let ahead = to;
      let moving = false;
      for (const h of hands) {
        h.x += (ahead.x - h.x) * pull;
        h.y += (ahead.y - h.y) * pull;
        h.el.style.transform = `translate(${h.x}px, ${h.y}px)`;
        moving ||= Math.abs(to.x - h.x) + Math.abs(to.y - h.y) > 0.2;
        ahead = h;
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: MouseEvent) => {
      to = { x: e.clientX, y: e.clientY };
      if (box.hidden) {
        for (const h of hands) Object.assign(h, to);
        box.hidden = false;
      }
      if (!frame) {
        before = performance.now();
        frame = requestAnimationFrame(tick);
      }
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
