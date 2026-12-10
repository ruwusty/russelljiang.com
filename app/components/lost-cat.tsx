"use client";

import { useEffect, useRef, useState } from "react";

// 45x28 pixel cat, facing right, drawn like the badge cat on the home page:
// black outline, orange fur. k = outline, o = fur, d = stripes, w = pale
// belly, muzzle and feet, p = nose and ears, e = the glint in each eye.
// third size tried: 18 wide was too blocky, 30 still was (russell: "smaller
// individual pixels", but "i dont want it to be too high quality").
export const FRAME_A = [
  ".............................................",
  ".............................k..........k....",
  "............................kok........kok...",
  "......kkkkk.................kook......kook...",
  ".....koodddk................koook....koook...",
  "....kooodddk................kopookkkkoopok...",
  "....kooodddk...............kooodooddoodpook..",
  "...koookkkk................kooodooddoodoook..",
  "...kook....................kooooooddooooook..",
  "..koook...................koooooooooooooook..",
  "..koook...................koooekoooooekoook..",
  "..kddddk..................koookkoooookkoook..",
  "...kook....kkkkkkkkkkkkkkkkoookkoooookkoook..",
  "...koook..koooddooddooddooooooooowwwwoooook..",
  "...kddddkkooooddooddooddoooooooowwppwwooook..",
  "...kooookoooooddooddooddooooooowwwwwwwwoook..",
  "....koooooooooddooddooddoooooooowwkkwwoook...",
  ".....kkkooooooooooooooooooooooooowwwwooook...",
  ".......koooooooooooooooooooooooooooooookk....",
  ".......kooooooooooooooooooooooooookkkkk......",
  "........kooooowwwwwwwwwwwwoooooook...........",
  ".........kooowwwwwwwwwwwwwwooooook...........",
  "..........kooowwwwwwwwwwwwoooooook...........",
  "..........koookoookkkkkkkkoookoook...........",
  "..........koookoook......koookoook...........",
  "..........koookoook......koookoook...........",
  "..........kwwwkwwwk......kwwwkwwwk...........",
  "...........kkk.kkk........kkk.kkk............",
];

export const FRAME_B = [
  ".............................................",
  ".............................k..........k....",
  "............................kok........kok...",
  "......kkkkk.................kook......kook...",
  ".....koodddk................koook....koook...",
  "....kooodddk................kopookkkkoopok...",
  "....kooodddk...............kooodooddoodpook..",
  "...koookkkk................kooodooddoodoook..",
  "...kook....................kooooooddooooook..",
  "..koook...................koooooooooooooook..",
  "..koook...................koooekoooooekoook..",
  "..kddddk..................koookkoooookkoook..",
  "...kook....kkkkkkkkkkkkkkkkoookkoooookkoook..",
  "...koook..koooddooddooddooooooooowwwwoooook..",
  "...kddddkkooooddooddooddoooooooowwppwwooook..",
  "...kooookoooooddooddooddooooooowwwwwwwwoook..",
  "....koooooooooddooddooddoooooooowwkkwwoook...",
  ".....kkkooooooooooooooooooooooooowwwwooook...",
  ".......koooooooooooooooooooooooooooooookk....",
  ".......kooooooooooooooooooooooooookkkkk......",
  "........kooooowwwwwwwwwwwwoooooook...........",
  ".........kooowwwwwwwwwwwwwwoooooook..........",
  ".........koooowwwwwwwwwwwwooooooook..........",
  ".........koookkkoookkkkkkoookkkoook..........",
  ".........koook.koook....koook.koook..........",
  ".........koook.koook....koook.koook..........",
  ".........kwwwk.kwwwk....kwwwk.kwwwk..........",
  "..........kkk...kkk......kkk...kkk...........",
];

const PIXEL_FILL: Record<string, string> = {
  k: "#000000",
  o: "#f0a03c",
  d: "#c87828",
  w: "#ffe1b4",
  p: "#e0789a",
  e: "#ffffff",
};

// screen pixels per sprite pixel: 45 wide comes out at 90, the width the
// walking code assumes
const PX = 2;

export function Sprite({ frame, flip }: { frame: string[]; flip: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${frame[0].length} ${frame.length}`}
      width={frame[0].length * PX}
      height={frame.length * PX}
      style={{
        shapeRendering: "crispEdges",
        transform: flip ? "scaleX(-1)" : undefined,
      }}
      aria-hidden="true"
    >
      {frame.flatMap((row, y) =>
        row.split("").map((ch, x) =>
          ch === "." ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PIXEL_FILL[ch]} />
          )
        )
      )}
    </svg>
  );
}

const WALK_MS = 3200;
const STEP_MS = 260;

export function LostCat() {
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [x, setX] = useState(8);
  const [dir, setDir] = useState(1);
  const [stepFrame, setStepFrame] = useState(false);
  const [fleeing, setFleeing] = useState(false);
  const xRef = useRef(8);
  const lastFleeRef = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // wander: pick a spot, stroll there, pause, repeat
  useEffect(() => {
    if (reduced !== false) return;
    let t: ReturnType<typeof setTimeout>;
    const hop = () => {
      const next = 4 + Math.random() * 78;
      setDir(next > xRef.current ? 1 : -1);
      xRef.current = next;
      setX(next);
      t = setTimeout(hop, WALK_MS + 600 + Math.random() * 2400);
    };
    t = setTimeout(hop, 900);
    return () => clearTimeout(t);
  }, [reduced]);

  // little legs
  useEffect(() => {
    if (reduced !== false) return;
    const tick = setInterval(() => setStepFrame((s) => !s), STEP_MS);
    return () => clearInterval(tick);
  }, [reduced]);

  // it does not want to be caught
  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced !== false) return;
    const area = areaRef.current;
    if (!area) return;
    const now = performance.now();
    if (now - lastFleeRef.current < 900) return;
    const rect = area.getBoundingClientRect();
    const catPx = (xRef.current / 100) * rect.width + 45; // sprite centre
    const mousePx = e.clientX - rect.left;
    if (Math.abs(mousePx - catPx) > 80) return;
    lastFleeRef.current = now;
    const away = mousePx > catPx ? -1 : 1;
    const next = Math.min(82, Math.max(2, xRef.current + away * (24 + Math.random() * 12)));
    setDir(next > xRef.current ? 1 : -1);
    xRef.current = next;
    setFleeing(true);
    setX(next);
    setTimeout(() => setFleeing(false), 750);
  };

  return (
    <div
      ref={areaRef}
      className="relative mt-12 h-[120px]"
      style={{ borderBottom: "1px solid var(--line)" }}
      aria-hidden="true"
      onMouseMove={onMouseMove}
    >
      <div
        className="absolute bottom-0"
        style={{
          left: `${x}%`,
          transition: reduced
            ? undefined
            : fleeing
              ? "left 700ms cubic-bezier(0.25, 0.8, 0.4, 1)"
              : `left ${WALK_MS}ms linear`,
        }}
      >
        <Sprite frame={stepFrame ? FRAME_B : FRAME_A} flip={dir < 0} />
      </div>
    </div>
  );
}
