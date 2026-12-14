"use client";

import { useEffect, useState } from "react";

// the site's sounds: short square-wave blips made on the spot with web
// audio. original, not samples of any console, and no files to load. OFF
// until the visitor turns them on (remembered in localStorage).
const KEY = "rj:sound";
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

/** the taskbar's speaker */
export function SoundToggle() {
  const [sound, setSound] = useState(false);

  // after mount: the server cannot know what the visitor chose
  useEffect(() => {
    try {
      setSound(localStorage.getItem(KEY) === "on");
    } catch {
      // private mode: stays off
    }
  }, []);

  useEffect(() => {
    if (!sound) return;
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
  }, [sound]);

  return (
    <button
      type="button"
      className="sound-btn"
      aria-pressed={sound}
      onClick={() => {
        const next = !sound;
        setSound(next);
        try {
          localStorage.setItem(KEY, next ? "on" : "off");
        } catch {
          // nothing to remember it in
        }
        if (next) SOUNDS.chime();
      }}
    >
      sound: {sound ? "on" : "off"}
    </button>
  );
}
