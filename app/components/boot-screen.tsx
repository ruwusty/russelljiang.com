"use client";

import { useEffect, useRef, useState } from "react";
import { startupChime } from "./sound-toggle";
import { DS_COLOURS, DS_INKS } from "../lib/ds-colours";

// the handheld's start screen, once per tab: the name arrives on the top
// screen, a notice sits on the bottom one, and a tap goes on to the site.
// russell asked for it ("the ds startup sound + animation", 14 dec 2026);
// an earlier boot intro was removed in october, so this is his call to keep.
// the same day he asked for it "a bit more flashy": the screens come up out
// of black, the letters drop in colour and a wave keeps running along them,
// pixel stars twinkle, and on the tap the two screens part (all in ds.css).
//
// it waits for the tap on purpose. browsers play no sound until the visitor
// has clicked or pressed a key, so the tap is what lets the chime be heard.
//
// ours, not the console's: no logo, and the chime is made in sound-toggle.tsx.
const KEY = "rj:booted";

// runs in <head> before the first paint (layout.tsx), so a visitor who has
// already been through it, or a crawler that cannot tap, never sees it.
// html[data-booted] hides the screen in ds.css.
export const BOOT_SCRIPT = `try{if(sessionStorage.getItem("${KEY}")||/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent))document.documentElement.dataset.booted=""}catch(e){}`;

const NAME = "russell jiang";
// the strip under the name: the sixteen colours as sixteen equal blocks
const STRIP = `linear-gradient(to right, ${DS_COLOURS.map((c, i) => `${c} ${(i * 100) / 16}% ${((i + 1) * 100) / 16}%`).join(", ")})`;
// the stars: left %, top %, delay in seconds
const STARS = [
  [12, 22, 0], [86, 18, 0.5], [24, 74, 0.9], [74, 78, 0.3],
  [50, 12, 1.2], [6, 52, 0.7], [93, 56, 1.0], [38, 88, 0.2], [63, 30, 1.4],
];
// how long the screens take to part: ds-boot-part in ds.css
const PART_MS = 450;

export function BootScreen() {
  const [gone, setGone] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if ("booted" in document.documentElement.dataset) {
      setGone(true);
      return;
    }
    button.current?.focus();
    // heard now where the browser already allows sound; otherwise on the tap
    startupChime();
  }, []);

  if (gone) return null;

  const go = () => {
    if (leaving) return;
    startupChime();
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      // nowhere to remember it: it shows again on the next full load
    }
    const done = () => {
      document.documentElement.dataset.booted = "";
      setGone(true);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    setLeaving(true);
    setTimeout(done, PART_MS);
  };

  return (
    <button
      ref={button}
      type="button"
      className="ds-boot"
      data-leaving={leaving ? "" : undefined}
      aria-label="start screen. this site has sound; the speaker in the bottom bar turns it off. press any key or tap to continue"
      onClick={go}
      onKeyDown={(e) => {
        if (["Shift", "Control", "Alt", "Meta", "Tab"].includes(e.key)) return;
        // the site's own keys (j, k, :) must not also fire behind the screen
        e.stopPropagation();
        e.preventDefault();
        go();
      }}
    >
      <span className="ds-boot-top" aria-hidden="true">
        {STARS.map(([x, y, d], i) => (
          <span
            key={i}
            className="ds-boot-star"
            style={{ "--x": `${x}%`, "--y": `${y}%`, "--d": `${d}s`, color: DS_COLOURS[(i * 5 + 2) % DS_COLOURS.length] } as React.CSSProperties}
          />
        ))}
        <span className="ds-boot-name">
          {NAME.split("").map((ch, i) => (
            <span key={i} style={{ "--i": i, "--c": DS_INKS[i % DS_INKS.length] } as React.CSSProperties}>
              {ch === " " ? "\u00a0" : ch}
            </span>
          ))}
        </span>
        <span className="ds-boot-strip" style={{ background: STRIP }} />
      </span>
      <span className="ds-boot-bottom" aria-hidden="true">
        <span className="ds-boot-note">
          <b>warning: health and safety</b>
          before reading, note that this site has sound. the speaker in the bottom bar turns it off.
        </span>
        <span className="ds-boot-go">touch the screen to continue</span>
      </span>
    </button>
  );
}
