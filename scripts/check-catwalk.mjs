// node --experimental-strip-types scripts/check-catwalk.mjs
// plays every level of "walk the cat home" (app/lib/catwalk.ts): the lines
// below must bring the cat home within the ink, and doing nothing must not.
import assert from "node:assert";
const { LEVELS, TICKS, draw, load, step } = await import(new URL("../app/lib/catwalk.ts", import.meta.url).href);

const LINES = [
  [[98, 141, 152, 141]],
  [[90, 151, 132, 121]],
  [[68, 111, 122, 131], [178, 131, 222, 131]],
  [[66, 151, 121, 111]],
  [[120, 151, 58, 101]],
  [[68, 91, 192, 61]],
  [[58, 131, 102, 131], [138, 131, 187, 131]],
  [[62, 151, 28, 151]],
  [[58, 171, 91, 141], [105, 141, 151, 106], [165, 106, 211, 71]],
  [[172, 161, 172, 138], [130, 161, 69, 111]],
];
assert.equal(LINES.length, LEVELS.length, "one solution per level");

const run = (level, lines) => {
  const w = load(level);
  for (const line of lines) draw(w, ...line);
  let ticks = 0;
  while (w.state === "on" && ticks < 60 * TICKS) { step(w); ticks++; }
  return { state: w.state, left: w.ink, seconds: ticks / TICKS, x: w.x, y: w.y };
};

let bad = 0;
LEVELS.forEach((level, i) => {
  const solved = run(level, LINES[i]);
  const idle = run(level, []);
  const ok = solved.state === "home" && idle.state !== "home" && solved.left >= 4;
  if (!ok) bad++;
  console.log(ok ? "ok  " : "BAD ", i + 1, "solved:", JSON.stringify(solved), "| untouched:", idle.state);
});
assert.equal(bad, 0, `${bad} levels do not work`);
console.log("catwalk: ok");
