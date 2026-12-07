"use client";

import { useEffect, useState } from "react";

// minesweeper, in the three sizes it always came in. the first click is
// always safe (the mines are laid after it). left click opens, right click
// flags; on a touch screen the "flag" checkbox turns a tap into a flag.

const LEVELS = {
  beginner: { w: 9, h: 9, mines: 10 },
  intermediate: { w: 16, h: 16, mines: 40 },
  expert: { w: 30, h: 16, mines: 99 },
} as const;
type LevelName = keyof typeof LEVELS;
type Level = (typeof LEVELS)[LevelName];

interface Cell {
  mine: boolean;
  open: boolean;
  flag: boolean;
  near: number;
}

type State = "ready" | "playing" | "won" | "lost";

const blank = (lv: Level): Cell[] =>
  Array.from({ length: lv.w * lv.h }, () => ({ mine: false, open: false, flag: false, near: 0 }));

function neighbours(lv: Level, i: number): number[] {
  const x = i % lv.w;
  const y = Math.floor(i / lv.w);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < lv.w && ny < lv.h) out.push(ny * lv.w + nx);
    }
  }
  return out;
}

// lay the mines anywhere but the first cell clicked and the cells around it
function lay(lv: Level, first: number): Cell[] {
  const cells = blank(lv);
  const safe = new Set([first, ...neighbours(lv, first)]);
  let placed = 0;
  while (placed < lv.mines) {
    const i = Math.floor(Math.random() * cells.length);
    if (cells[i].mine || safe.has(i)) continue;
    cells[i].mine = true;
    placed++;
  }
  cells.forEach((c, i) => {
    c.near = neighbours(lv, i).filter((n) => cells[n].mine).length;
  });
  return cells;
}

// open a cell; an empty one opens everything around it, and so on outward
function open(lv: Level, cells: Cell[], start: number): Cell[] {
  const next = cells.map((c) => ({ ...c }));
  const queue = [start];
  while (queue.length) {
    const i = queue.pop()!;
    const c = next[i];
    if (c.open || c.flag) continue;
    c.open = true;
    if (!c.mine && c.near === 0) queue.push(...neighbours(lv, i));
  }
  return next;
}

export function Minesweeper() {
  const [name, setName] = useState<LevelName>("beginner");
  const lv = LEVELS[name];
  const [cells, setCells] = useState<Cell[]>(() => blank(lv));
  const [state, setState] = useState<State>("ready");
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [hit, setHit] = useState(-1); // the mine that ended it

  useEffect(() => {
    if (state !== "playing") return;
    const id = setInterval(() => setSeconds((s) => Math.min(999, s + 1)), 1000);
    return () => clearInterval(id);
  }, [state]);

  const reset = (to: LevelName = name) => {
    setName(to);
    setCells(blank(LEVELS[to]));
    setState("ready");
    setSeconds(0);
    setHit(-1);
  };

  const flag = (i: number) => {
    if (state === "won" || state === "lost" || cells[i].open) return;
    setCells(cells.map((c, k) => (k === i ? { ...c, flag: !c.flag } : c)));
  };

  const dig = (i: number) => {
    if (state === "won" || state === "lost" || cells[i].flag || cells[i].open) return;
    const board = state === "ready" ? lay(lv, i) : cells;
    const next = open(lv, board, i);
    if (next[i].mine) {
      // show every mine; only the one that was hit goes red
      setHit(i);
      setCells(next.map((c) => (c.mine ? { ...c, open: true } : c)));
      setState("lost");
      return;
    }
    const won = next.every((c) => c.mine || c.open);
    setCells(won ? next.map((c) => (c.mine ? { ...c, flag: true } : c)) : next);
    setState(won ? "won" : "playing");
  };

  const left = lv.mines - cells.filter((c) => c.flag).length;
  // the button the smiley used to be: it says what pressing it gets you
  const face = state === "won" ? "again" : state === "lost" ? "retry" : "new";
  const pad = (n: number) => String(Math.max(0, n)).padStart(3, "0");

  return (
    // on a narrow screen a board can be wider than the page: it scrolls inside this box
    <div className="mines-scroll">
      <div className="window mines">
        <div className="title-bar">
          <div className="title-bar-text">minesweeper</div>
        </div>
        <div className="window-body">
          <div className="field-row" style={{ marginBottom: 8 }}>
            <label htmlFor="mines-level">game:</label>
            <select id="mines-level" value={name} onChange={(e) => reset(e.target.value as LevelName)}>
              {(Object.keys(LEVELS) as LevelName[]).map((n) => (
                <option key={n} value={n}>
                  {n} ({LEVELS[n].w}x{LEVELS[n].h}, {LEVELS[n].mines} mines)
                </option>
              ))}
            </select>
          </div>

          <div className="mines-head">
            <span className="mines-lcd" aria-label={`${left} mines left`}>
              {pad(left)}
            </span>
            <button type="button" className="mines-face" onClick={() => reset()} aria-label="new game">
              {face}
            </button>
            <span className="mines-lcd" aria-label={`${seconds} seconds`}>
              {pad(seconds)}
            </span>
          </div>

          <div
            className="mines-grid"
            role="grid"
            aria-label="minefield"
            // expert is 30 across: smaller cells so the whole window fits the page
            style={{ "--cell": lv.w > 16 ? "22px" : "26px", gridTemplateColumns: `repeat(${lv.w}, var(--cell))` } as React.CSSProperties}
            onContextMenu={(e) => e.preventDefault()}
          >
            {cells.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`mines-cell ${c.open ? "open" : ""} ${i === hit ? "boom" : ""}`}
                data-near={c.open && !c.mine ? c.near : undefined}
                aria-label={`row ${Math.floor(i / lv.w) + 1} column ${(i % lv.w) + 1}: ${
                  c.open ? (c.mine ? "mine" : c.near || "empty") : c.flag ? "flagged" : "closed"
                }`}
                onClick={() => (flagMode ? flag(i) : dig(i))}
                onContextMenu={(e) => {
                  e.preventDefault();
                  flag(i);
                }}
              >
                {c.open ? (c.mine ? "*" : c.near || "") : c.flag ? "!" : ""}
              </button>
            ))}
          </div>

          <div className="field-row" style={{ marginTop: 8 }}>
            <input id="mines-flag" type="checkbox" checked={flagMode} onChange={(e) => setFlagMode(e.target.checked)} />
            <label htmlFor="mines-flag">flag (or right click)</label>
          </div>
        </div>
        <div className="status-bar">
          <p className="status-bar-field" aria-live="polite">
            {state === "won"
              ? `cleared in ${seconds}s`
              : state === "lost"
                ? "boom. try again"
                : `${lv.w}x${lv.h} · ${lv.mines} mines`}
          </p>
        </div>
      </div>
    </div>
  );
}
