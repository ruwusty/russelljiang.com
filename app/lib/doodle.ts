// a guestbook drawing (russell, 15 dec 2026: "let it have picto chat
// capabilities like draw"): 240 by 80 one-bit pixels, ink or no ink, the
// shape of a message on the handheld's chat. it travels and is stored as
// base64 of the raw bits, row by row, most significant bit first: 2400
// bytes, 3200 characters, always. nothing else can be in one: no image
// format to parse, no colour, no markup. the public endpoint
// (api/guestbook) keeps a drawing only if isDoodle says so.
// check: node --experimental-strip-types scripts/check-doodle.mjs
// ponytail: raw bits, about 3 KB an entry. run-length them, or give each
// drawing its own blob, if the book grows until entries.json is slow to load.
export const DOODLE_W = 240;
export const DOODLE_H = 80;
const BYTES = (DOODLE_W * DOODLE_H) / 8;
const B64_LEN = (BYTES / 3) * 4;

export function isDoodle(v: unknown): v is string {
  return typeof v === "string" && v.length === B64_LEN && /^[A-Za-z0-9+/]+$/.test(v) && /[^A]/.test(v);
}

/** pixels (one byte each, 0 or 1) to the stored string; "" for a blank one */
export function encodeDoodle(pixels: Uint8Array): string {
  const bytes = new Uint8Array(BYTES);
  for (let i = 0; i < pixels.length; i++) if (pixels[i]) bytes[i >> 3] |= 0x80 >> (i & 7);
  const b64 = btoa(String.fromCharCode(...bytes));
  return isDoodle(b64) ? b64 : "";
}

/** the stored string back to pixels, one byte each */
export function decodeDoodle(b64: string): Uint8Array {
  const pixels = new Uint8Array(DOODLE_W * DOODLE_H);
  if (!isDoodle(b64)) return pixels;
  const raw = atob(b64);
  for (let i = 0; i < pixels.length; i++) pixels[i] = (raw.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1;
  return pixels;
}
