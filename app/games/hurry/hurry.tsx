"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { play } from "../../components/sound-toggle";
import { H, W, at, best, catArt, setBest } from "../screen";
import { TASKS, type Task } from "./tasks";

const KEY = "rj:hurry";
const WORD = 0.8; // seconds the order stands there before the clock starts
const AFTER = 0.7; // and how long the result does

type Phase = "idle" | "word" | "play" | "after" | "over";

/** five seconds a task, a little less after every third win, never under 2.2 */
const secondsFor = (score: number) => Math.max(2.2, 5 * 0.9 ** Math.floor(score / 3));

export function Hurry() {
  const ref = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [ui, setUi] = useState({ phase: "idle" as Phase, word: "", score: 0, lives: 3, ok: true, round: 0 });
  const [record, setRecord] = useState(0);
  // the loop's own copy: react state is only for what is written on the page
  const g = useRef({ phase: "idle" as Phase, clock: 0, score: 0, lives: 3, round: 0, dealt: -1, ticks: 0, task: null as Task | null });

  useEffect(() => setRecord(best(KEY)), []);

  const deal = useCallback(() => {
    const s = g.current;
    // any task but the one just played
    const pick = (s.dealt + 1 + Math.floor(Math.random() * (TASKS.length - (s.dealt < 0 ? 0 : 1)))) % TASKS.length;
    s.dealt = pick;
    s.task = TASKS[pick](Math.floor(s.score / 3));
    s.phase = "word";
    s.clock = 0;
    s.ticks = 0;
    s.round++;
    setUi({ phase: "word", word: s.task.word, score: s.score, lives: s.lives, ok: true, round: s.round });
    play([784, 1047], 0.06);
  }, []);

  const start = () => {
    ref.current?.parentElement?.scrollIntoView({ block: "nearest" }); // on a short window the bottom is cut off
    Object.assign(g.current, { score: 0, lives: 3, dealt: -1 });
    deal();
  };

  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    const art = catArt();
    let frame = 0;
    let before = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      const s = g.current;
      if (!s.task || s.phase === "idle" || s.phase === "over") return;
      s.clock += dt;
      const seconds = secondsFor(s.score);
      if (s.phase === "word" && s.clock >= WORD) {
        s.phase = "play";
        s.clock = 0;
        setUi((u) => ({ ...u, phase: "play" }));
      } else if (s.phase === "play") {
        const part = Math.min(1, s.clock / seconds);
        s.task.tick(dt, part);
        if (bar.current) bar.current.style.width = `${(1 - part) * 100}%`;
        // three ticks as the time runs out
        const ticks = Math.floor((part - 0.55) / 0.15);
        if (ticks > s.ticks && part < 1) {
          s.ticks = ticks;
          play([1568], 0.03, "square", 0.025);
        }
        if (part >= 1 && s.task.state === "on") s.task.state = s.task.wait ? "won" : "lost";
        if (s.task.state !== "on") {
          const ok = s.task.state === "won";
          if (ok) s.score++;
          else s.lives--;
          play(ok ? [988, 1319, 1568] : [330, 220], ok ? 0.07 : 0.14, ok ? "square" : "triangle", ok ? 0.035 : 0.08);
          s.phase = "after";
          s.clock = 0;
          setUi((u) => ({ ...u, phase: "after", ok, score: s.score, lives: s.lives }));
        }
      } else if (s.phase === "after") {
        s.task.tick(dt, 1);
        if (s.clock >= AFTER) {
          if (s.lives > 0) deal();
          else {
            s.phase = "over";
            setUi((u) => ({ ...u, phase: "over" }));
            if (s.score > best(KEY)) {
              setBest(KEY, s.score);
              setRecord(s.score);
            }
          }
        }
      }
      s.task.draw(c, art);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [deal]);

  const playing = () => g.current.phase === "play" && g.current.task?.state === "on";

  return (
    <div className="game">
      <p className="game-top" aria-live="polite">
        <span>score {ui.score}</span>
        <span>lives {ui.lives}</span>
        <span>best {record}</span>
      </p>
      <div className="game-frame">
        <canvas
          ref={ref}
          className="game-screen"
          width={W}
          height={H}
          role="img"
          aria-label="the game: played with a mouse, a pen or a finger"
          onPointerDown={(e) => playing() && g.current.task!.press(...at(e))}
          onPointerMove={(e) => playing() && g.current.task!.move(...at(e), e.buttons > 0)}
        />
        {ui.phase === "word" && (
          <p key={ui.round} className="game-word">
            <span className="px-even">{ui.word}</span>
          </p>
        )}
        {ui.phase === "after" && (
          <p key={`r${ui.round}`} className="game-word">
            <span className="px-even">{ui.ok ? "ok!" : "nope"}</span>
          </p>
        )}
        {(ui.phase === "idle" || ui.phase === "over") && (
          <div className="game-menu">
            <p>{ui.phase === "idle" ? "do what it says. three misses and you're out." : `that's it. you got through ${ui.score}.`}</p>
            <button type="button" onClick={start}>
              <span className="px-even">{ui.phase === "idle" ? "start" : "again"}</span>
            </button>
          </div>
        )}
      </div>
      <div className="game-bar" aria-hidden="true">
        <div ref={bar} />
      </div>
    </div>
  );
}
