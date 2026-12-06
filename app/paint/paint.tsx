"use client";

import { useEffect, useRef, useState } from "react";

// a small paint program in a 98 window. one canvas, seven tools, the old
// 28-colour palette. nothing is uploaded: the drawing lives in the page and
// leaves only if the visitor saves it.

const W = 480;
const H = 320;
const UNDO_MAX = 20;

const TOOLS = ["pencil", "brush", "eraser", "fill", "line", "rect", "oval"] as const;
type Tool = (typeof TOOLS)[number];

// the palette paint shipped with, dark row over light row
const PALETTE = [
  "#000000", "#808080", "#800000", "#808000", "#008000", "#008080", "#000080",
  "#800080", "#808040", "#004040", "#0080ff", "#004080", "#4000ff", "#804000",
  "#ffffff", "#c0c0c0", "#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff",
  "#ff00ff", "#ffff80", "#00ff80", "#80ffff", "#8080ff", "#ff0080", "#ff8040",
];

const WIDTH: Record<Tool, number> = { pencil: 1, brush: 5, eraser: 10, fill: 1, line: 2, rect: 2, oval: 2 };

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

// the bucket: spread from one pixel across everything of exactly its colour
function flood(ctx: CanvasRenderingContext2D, x0: number, y0: number, hex: string) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const at = (x: number, y: number) => (y * W + x) * 4;
  const start = at(x0, y0);
  const from = [d[start], d[start + 1], d[start + 2]];
  const to = rgb(hex);
  if (from[0] === to[0] && from[1] === to[1] && from[2] === to[2]) return;
  const stack = [[x0, y0]];
  while (stack.length) {
    const [x, y] = stack.pop()!;
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const i = at(x, y);
    if (d[i] !== from[0] || d[i + 1] !== from[1] || d[i + 2] !== from[2]) continue;
    d[i] = to[0];
    d[i + 1] = to[1];
    d[i + 2] = to[2];
    d[i + 3] = 255;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  ctx.putImageData(img, 0, 0);
}

export function Paint() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>("pencil");
  const [colour, setColour] = useState("#000000");
  const undoRef = useRef<ImageData[]>([]);
  // a drag in progress: where it began, and the picture before it (shapes
  // are redrawn from that picture on every move)
  const dragRef = useRef<{ x: number; y: number; before: ImageData } | null>(null);

  const ctx = () => canvasRef.current!.getContext("2d", { willReadFrequently: true })!;

  const clear = () => {
    const c = ctx();
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, W, H);
  };

  useEffect(() => {
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const snapshot = () => {
    undoRef.current.push(ctx().getImageData(0, 0, W, H));
    if (undoRef.current.length > UNDO_MAX) undoRef.current.shift();
  };

  const undo = () => {
    const last = undoRef.current.pop();
    if (last) ctx().putImageData(last, 0, 0);
  };

  // the canvas is drawn at 480x320 and shown at whatever width fits
  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(W - 1, Math.floor(((e.clientX - r.left) / r.width) * W))),
      y: Math.max(0, Math.min(H - 1, Math.floor(((e.clientY - r.top) / r.height) * H))),
    };
  };

  const style = (c: CanvasRenderingContext2D) => {
    c.strokeStyle = tool === "eraser" ? "#ffffff" : colour;
    c.lineWidth = WIDTH[tool];
    c.lineCap = tool === "pencil" ? "butt" : "round";
    c.lineJoin = "round";
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = point(e);
    const c = ctx();
    snapshot();
    if (tool === "fill") {
      flood(c, x, y, colour);
      return;
    }
    dragRef.current = { x, y, before: c.getImageData(0, 0, W, H) };
    style(c);
    c.beginPath();
    c.moveTo(x + 0.5, y + 0.5);
    c.lineTo(x + 0.5, y + 0.5);
    c.stroke();
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const { x, y } = point(e);
    const c = ctx();
    style(c);
    if (tool === "pencil" || tool === "brush" || tool === "eraser") {
      c.lineTo(x + 0.5, y + 0.5);
      c.stroke();
      return;
    }
    // a shape: put the picture back, then draw it at its current size
    c.putImageData(drag.before, 0, 0);
    c.beginPath();
    if (tool === "line") {
      c.moveTo(drag.x + 0.5, drag.y + 0.5);
      c.lineTo(x + 0.5, y + 0.5);
    } else if (tool === "rect") {
      c.rect(drag.x + 0.5, drag.y + 0.5, x - drag.x, y - drag.y);
    } else {
      c.ellipse((drag.x + x) / 2, (drag.y + y) / 2, Math.abs(x - drag.x) / 2, Math.abs(y - drag.y) / 2, 0, 0, Math.PI * 2);
    }
    c.stroke();
  };

  const up = () => {
    dragRef.current = null;
  };

  const save = () => {
    const a = document.createElement("a");
    a.href = canvasRef.current!.toDataURL("image/png");
    a.download = "untitled.png";
    a.click();
  };

  return (
    <div className="window paint" style={{ maxWidth: 620 }}>
      <div className="title-bar">
        <div className="title-bar-text">untitled - paint</div>
      </div>
      <div className="window-body">
        <div className="paint-top">
          <button
            type="button"
            onClick={() => {
              snapshot();
              clear();
            }}
          >
            new
          </button>
          <button type="button" onClick={undo}>
            undo
          </button>
          <button type="button" onClick={save}>
            save as png
          </button>
        </div>

        <div className="paint-work">
          <div className="paint-tools" role="toolbar" aria-label="tools">
            {TOOLS.map((t) => (
              <button key={t} type="button" aria-pressed={tool === t} onClick={() => setTool(t)}>
                {t}
              </button>
            ))}
          </div>
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="paint-canvas"
            aria-label="drawing canvas"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          />
        </div>

        <div className="paint-palette">
          <span className="paint-current" style={{ background: colour }} aria-label={`current colour ${colour}`} />
          <div className="paint-swatches" role="group" aria-label="colours">
            {PALETTE.map((p) => (
              <button
                key={p}
                type="button"
                className="paint-swatch"
                style={{ background: p }}
                aria-label={p}
                aria-pressed={colour === p}
                onClick={() => setColour(p)}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="status-bar">
        <p className="status-bar-field">for help, there is no help</p>
        <p className="status-bar-field">
          {tool} · {W}x{H}
        </p>
      </div>
    </div>
  );
}
