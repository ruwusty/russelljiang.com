"use client";

import { useEffect, useRef, useState } from "react";
import { DOODLE_H, DOODLE_W, decodeDoodle, encodeDoodle } from "../lib/doodle";

// the drawing side of the guestbook: a pad to draw a message on, and the
// canvas that shows one. ink only, on the ruled lines the css puts behind
// the canvas. the format and its limits are in lib/doodle.ts.

function paint(canvas: HTMLCanvasElement | null, pixels: Uint8Array) {
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(DOODLE_W, DOODLE_H);
  // black where there is ink, clear everywhere else
  for (let i = 0; i < pixels.length; i++) if (pixels[i]) img.data[i * 4 + 3] = 255;
  ctx.putImageData(img, 0, 0);
}

export function DoodleView({ data, by }: { data: string; by: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => paint(ref.current, decodeDoodle(data)), [data]);
  return (
    <canvas ref={ref} className="picto-doodle" width={DOODLE_W} height={DOODLE_H} role="img" aria-label={`a drawing by ${by}`} />
  );
}

/** the pad. `onChange` gets the stored string, or "" while it is blank.
 *  to empty it from outside, give it a new `key`. */
export function DoodlePad({ onChange }: { onChange: (data: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pixels = useRef(new Uint8Array(DOODLE_W * DOODLE_H));
  const last = useRef<[number, number] | null>(null);
  const [eraser, setEraser] = useState(false);
  const [thick, setThick] = useState(false);

  const at = (e: React.PointerEvent): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.floor(((e.clientX - r.left) * DOODLE_W) / r.width),
      Math.floor(((e.clientY - r.top) * DOODLE_H) / r.height),
    ];
  };

  // a square of ink (or of nothing): 1px or 3px for the pen, 5px or 9px rubbed out
  const dot = (x: number, y: number) => {
    const reach = (thick ? 1 : 0) + (eraser ? 2 + (thick ? 1 : 0) : 0);
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        const px = x + dx;
        const py = y + dy;
        if (px >= 0 && px < DOODLE_W && py >= 0 && py < DOODLE_H) pixels.current[py * DOODLE_W + px] = eraser ? 0 : 1;
      }
    }
  };

  // every pixel between two pointer positions, so a fast stroke has no gaps
  const stroke = (to: [number, number]) => {
    const from = last.current ?? to;
    const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), 1);
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(from[0] + ((to[0] - from[0]) * i) / steps), Math.round(from[1] + ((to[1] - from[1]) * i) / steps));
    }
    last.current = to;
    paint(ref.current, pixels.current);
  };

  const lift = () => {
    if (!last.current) return;
    last.current = null;
    onChange(encodeDoodle(pixels.current));
  };

  return (
    <div className="picto-pad">
      <canvas
        ref={ref}
        className="picto-doodle"
        width={DOODLE_W}
        height={DOODLE_H}
        role="img"
        aria-label="drawing area: draw a message with a mouse, a pen or a finger. optional"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          stroke(at(e));
        }}
        onPointerMove={(e) => {
          if (last.current) stroke(at(e));
        }}
        onPointerUp={lift}
        onPointerCancel={lift}
      />
      <div className="picto-tools">
        <button type="button" aria-pressed={!eraser} onClick={() => setEraser(false)}>
          <span className="px-even">pen</span>
        </button>
        <button type="button" aria-pressed={eraser} onClick={() => setEraser(true)}>
          <span className="px-even">eraser</span>
        </button>
        <button type="button" aria-pressed={thick} onClick={() => setThick(!thick)}>
          <span className="px-even">thick</span>
        </button>
        <button
          type="button"
          onClick={() => {
            pixels.current.fill(0);
            paint(ref.current, pixels.current);
            onChange("");
          }}
        >
          <span className="px-even">wipe</span>
        </button>
      </div>
    </div>
  );
}
