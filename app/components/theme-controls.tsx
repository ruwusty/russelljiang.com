"use client";

import { useEffect, useState } from "react";
import { getTheme, setSound, setTheme, soundOn, THEME_EVENT, type Theme } from "../lib/theme";

// the dual-screen theme's sounds: short square-wave blips made on the spot
// with web audio. original, not samples of any console, and no files to
// load. OFF until the visitor turns them on, and only in that theme.
let ctx: AudioContext | null = null;

function blip(notes: number[], each = 0.05, type: OscillatorType = "square", volume = 0.035) {
  try {
    ctx ??= new AudioContext();
    let t = ctx.currentTime;
    for (const hz of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + each);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + each);
      t += each * 0.85;
    }
  } catch {
    // no audio here: silence is fine
  }
}

const SOUNDS = {
  hover: () => blip([1568], 0.02, "square", 0.018),
  select: () => blip([988, 1319]),
  chime: () => blip([659, 880, 1319, 1760], 0.11, "triangle", 0.06),
};

const CLICKABLE = "a, button, summary, select, input[type=checkbox]";

/** the taskbar's theme switch and, in the dual-screen theme, its speaker */
export function ThemeControls() {
  // null until mounted: the server cannot know which theme the visitor chose
  const [theme, setThemeState] = useState<Theme | null>(null);
  const [sound, setSoundState] = useState(false);

  useEffect(() => {
    const sync = () => {
      setThemeState(getTheme());
      setSoundState(soundOn());
    };
    sync();
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  useEffect(() => {
    if (theme !== "ds" || !sound) return;
    let last: Element | null = null;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const hit = (e.target as Element | null)?.closest?.(CLICKABLE) ?? null;
      if (hit && hit !== last) SOUNDS.hover();
      last = hit;
    };
    const click = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.(CLICKABLE)) SOUNDS.select();
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("click", click);
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("click", click);
    };
  }, [theme, sound]);

  if (theme === null) return null;

  return (
    <>
      <button
        type="button"
        className="theme-btn"
        onClick={() => setTheme(theme === "ds" ? "98" : "ds")}
        title={theme === "ds" ? "switch to the windows 98 theme" : "switch to the dual-screen theme"}
      >
        theme: {theme === "ds" ? "dual screen" : "win 98"}
      </button>
      <button
        type="button"
        className="theme-btn only-ds"
        aria-pressed={sound}
        onClick={() => {
          setSound(!sound);
          if (!sound) SOUNDS.chime();
        }}
      >
        sound: {sound ? "on" : "off"}
      </button>
    </>
  );
}
