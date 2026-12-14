"use client";

import { useEffect, useState } from "react";

// the site's sounds: short blips made on the spot with web audio. original,
// not samples of any console, and no files to load. ON unless the visitor
// has turned them off (russell, 14 dec 2026: "i want sound to be on by
// default"; it was off by default until then). remembered in localStorage.
const KEY = "rj:sound";
let ctx: AudioContext | null = null;

function soundOn() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

// browsers keep audio shut until the visitor has clicked or pressed a key.
// asking for a context before that only earns a console warning, and notes
// queued on a suspended one all sound at once when it wakes, so: no context
// before the first gesture.
function audio(): AudioContext | null {
  if (!ctx) {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    ctx = new AudioContext();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function blip(notes: number[], each = 0.05, type: OscillatorType = "square", volume = 0.035) {
  try {
    const ctx = audio();
    if (!ctx) return;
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

// the start screen's chime (boot-screen.tsx): four soft bells going up, each
// ringing on under the next. ours, in the spirit of a handheld waking up and
// not a copy of any console's. it rings once: the screen asks for it when it
// appears and again on the tap, and whichever the browser allows first wins.
let rung = false;
export function startupChime() {
  if (rung || !soundOn()) return;
  try {
    const ctx = audio();
    if (!ctx) return;
    rung = true;
    [523.25, 783.99, 1046.5, 1567.98].forEach((hz, i) => {
      const t = ctx.currentTime + i * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  } catch {
    // no audio here: silence is fine
  }
}

// the start screen is a button too, and has its own sound
const CLICKABLE = "a, button:not(.ds-boot), summary, select, input[type=checkbox]";

/** the taskbar's speaker */
export function SoundToggle() {
  const [sound, setSound] = useState(true);

  // after mount: the server cannot know what the visitor chose
  useEffect(() => setSound(soundOn()), []);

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
