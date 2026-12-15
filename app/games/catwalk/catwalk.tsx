"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { play } from "../../components/sound-toggle";
import { LEVELS, TICKS, draw, load, step, type World } from "../../lib/catwalk";
import { H, W, at, best, box, cat, catArt, setBest, type Ctx } from "../screen";

const KEY = "rj:catwalk"; // how many levels are done

const BOWL = [
  ".kkkkkkkkkk.",
  "kbbobbobbobk",
  "krrrrrrrrrrk",
  "krrwrrrrwrrk",
  ".krrrrrrrrk.",
  "..kkkkkkkk..",
];
const BOWL_INK: Record<string, string> = { k: "#000", b: "#ba4900", o: "#fb9200", r: "#fb0018", w: "#fff" };

function paint(c: Ctx, w: World, art: HTMLImageElement) {
  // the page's own ruled grid
  box(c, "#fff", 0, 0, W, H);
  for (let y = 0; y < H; y += 8) box(c, "#ececec", 0, y, W, 1);
  for (let x = 0; x < W; x += 32) box(c, "#dcdcdc", x, 0, 1, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const s = w.solid[y * W + x];
      if (!s) continue;
      const edge = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => {
        const a = x + dx;
        const b = y + dy;
        return a >= 0 && a < W && b >= 0 && b < H && !w.solid[b * W + a];
      });
      c.fillStyle = s === 2 ? "#0059f3" : edge ? "#000" : (x + y) % 2 ? "#61829a" : "#6f8fa6";
      c.fillRect(x, y, 1, 1);
    }
  }
  const [bx, by] = w.level.bowl;
  BOWL.forEach((row, dy) => [...row].forEach((ch, dx) => ch !== "." && box(c, BOWL_INK[ch], bx - 6 + dx, by - 6 + dy, 1, 1)));
  cat(c, art, w.x, w.y, w.falling ? 1 : Math.floor(w.walked / 7) % 2, w.dir === 1);
}

export function Catwalk() {
  const ref = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const last = useRef<[number, number] | null>(null);
  const going = useRef(false);
  const [level, setLevel] = useState(0);
  const [end, setEnd] = useState<World["state"]>("on");
  const [done, setDone] = useState(0);

  const restart = useCallback((n: number) => {
    world.current = load(LEVELS[n]);
    going.current = false;
    last.current = null;
    setLevel(n);
    setEnd("on");
  }, []);

  // a visitor who comes back starts where they left off
  useEffect(() => {
    const n = Math.min(best(KEY), LEVELS.length);
    setDone(n);
    restart(Math.min(n, LEVELS.length - 1));
  }, [restart]);

  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    const art = catArt();
    let frame = 0;
    let before = performance.now();
    let owed = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      const w = world.current;
      if (!w) return;
      if (going.current && w.state === "on") {
        for (owed += dt * TICKS; owed >= 1 && w.state === "on"; owed--) step(w);
        if (w.state !== "on") {
          const home = w.state === "home";
          play(home ? [784, 988, 1319, 1568] : [330, 220], home ? 0.08 : 0.14, "triangle", 0.07);
          setEnd(w.state);
          if (home) {
            const n = LEVELS.indexOf(w.level) + 1;
            if (n > best(KEY)) setBest(KEY, n);
            setDone((d) => Math.max(d, n));
          }
        }
      }
      if (bar.current) bar.current.style.width = `${(w.ink / w.level.ink) * 100}%`;
      paint(c, w, art);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const pen = (e: React.PointerEvent, from: [number, number] | null) => {
    const w = world.current;
    if (!w || w.state !== "on") return;
    const [x, y] = at(e).map(Math.floor) as [number, number];
    const [a, b] = from ?? [x, y];
    draw(w, a, b, x, y);
    last.current = [x, y];
  };

  const lift = () => {
    if (!last.current) return;
    last.current = null;
    going.current = true;
  };

  const lastLevel = level === LEVELS.length - 1;

  return (
    <div className="game">
      <p className="game-top">
        <span>
          level {level + 1} of {LEVELS.length}
        </span>
        <span>{LEVELS[level].say}</span>
      </p>
      <div className="game-frame">
        <canvas
          ref={ref}
          className="game-screen"
          width={W}
          height={H}
          role="img"
          aria-label="the game: draw ground for the cat with a mouse, a pen or a finger"
          onPointerDown={(e) => {
            if (e.isPrimary) pen(e, null);
          }}
          onPointerMove={(e) => {
            if (!last.current) return;
            // let go outside the screen: the line ended there
            if (!e.buttons) lift();
            else pen(e, last.current);
          }}
          onPointerUp={lift}
          onPointerCancel={lift}
        />
        {end !== "on" && (
          <div className="game-menu" role="status">
            <p>{end === "lost" ? "it'll be back. it's a cat." : lastLevel ? "home, all ten times." : "home."}</p>
            <button type="button" onClick={() => restart(end === "lost" ? level : lastLevel ? 0 : level + 1)}>
              <span className="px-even">{end === "lost" ? "try again" : lastLevel ? "from the top" : "next"}</span>
            </button>
          </div>
        )}
      </div>
      <div className="game-bar" aria-hidden="true">
        <div ref={bar} />
      </div>
      <div className="game-tools">
        <button type="button" onClick={() => restart(level)}>
          <span className="px-even">start over</span>
        </button>
        <label>
          level{" "}
          <select value={level} onChange={(e) => restart(Number(e.target.value))}>
            {LEVELS.map((_, i) => (
              <option key={i} value={i} disabled={i > done}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
