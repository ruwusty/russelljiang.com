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

/** for the games: the same blips, silent when the taskbar's speaker is off */
export function play(notes: number[], each?: number, type?: OscillatorType, volume?: number) {
  if (soundOn()) blip(notes, each, type, volume);
}

const SOUNDS = {
  hover: () => blip([1568], 0.02, "square", 0.018),
  select: () => blip([988, 1319]),
  chime: () => blip([659, 880, 1319, 1760], 0.11, "triangle", 0.06),
};

// the start screen's sound (boot-screen.tsx), ours and not a copy of any
// console's: a tick as each letter of the name lands, climbing a five-note
// scale, then four soft bells going up, each ringing on under the next, as
// the strip grows. all of it goes on the audio clock at once, on the tap that
// starts the animation, so it keeps time with ds.css: ds-boot-letter lands
// letter i at 0.7s + i * 70ms, ds-boot-strip starts at 1.6s. change those
// together. without a name (reduced motion: nothing drops) it is the bells
// alone. it rings once.
const SCALE = [0, 2, 4, 7, 9];
let rung = false;
export function startupChime(name = "") {
  if (rung || !soundOn()) return;
  try {
    const ctx = audio();
    if (!ctx) return;
    rung = true;
    const now = ctx.currentTime;
    const note = (hz: number, t: number, peak: number, ring: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.02, ring / 4));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + ring);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + ring + 0.05);
    };
    [...name].forEach((ch, i) => {
      if (ch !== " ") note(392 * 2 ** (Math.floor(i / 5) + SCALE[i % 5] / 12), now + 0.7 + i * 0.07, 0.05, 0.09);
    });
    const bells = now + (name ? 1.6 : 0);
    [523.25, 783.99, 1046.5, 1567.98].forEach((hz, i) => note(hz, bells + i * 0.13, 0.09, 1.1));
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
      <span>{`sound: ${sound ? "on" : "off"}`}</span>
    </button>
  );
}
