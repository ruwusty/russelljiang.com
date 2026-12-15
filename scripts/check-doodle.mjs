// node --experimental-strip-types scripts/check-doodle.mjs
// the guestbook drawing's codec and its gate (app/lib/doodle.ts)
import assert from "node:assert";
const { DOODLE_W, DOODLE_H, isDoodle, encodeDoodle, decodeDoodle } = await import(new URL("../app/lib/doodle.ts", import.meta.url).href);

const px = new Uint8Array(DOODLE_W * DOODLE_H);
assert.equal(encodeDoodle(px), "", "a blank drawing is no drawing");
for (const i of [0, 7, 8, 239, 240, 9999, px.length - 1]) px[i] = 1;
const b64 = encodeDoodle(px);
assert.equal(b64.length, 3200);
assert.ok(isDoodle(b64));
assert.deepEqual(decodeDoodle(b64), px, "round trip");
for (const bad of [null, 42, "", b64.slice(1), b64 + "A", "A".repeat(3200), "<".repeat(3200), b64.slice(0, -1) + "=", { length: 3200 }]) {
  assert.ok(!isDoodle(bad), `rejected: ${String(bad).slice(0, 12)}`);
}
assert.equal(decodeDoodle("nonsense").some(Boolean), false, "a bad string decodes to blank");
console.log("doodle: ok");
