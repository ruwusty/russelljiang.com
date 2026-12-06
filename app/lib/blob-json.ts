import { head, put } from "@vercel/blob";

// every editable feature is one json blob. these two are the whole storage
// layer: callers validate what comes back, and treat null as "nothing stored
// yet, or blob not configured" and fall back to their defaults.
//
// `revalidate` (seconds) is for pages that should be cached: a no-store fetch
// forces the whole page to render on every request, whatever the page's own
// `revalidate` says. that is what made /digest slow on a first click.
export async function readJson(path: string, revalidate?: number): Promise<unknown> {
  try {
    const meta = await head(path);
    // blob urls are cdn-cached; the query param + no-store gets the latest write
    const res = revalidate
      ? await fetch(meta.url, { next: { revalidate } })
      : await fetch(`${meta.url}?v=${Date.now()}`, { cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function writeJson(path: string, data: unknown): Promise<void> {
  await put(path, JSON.stringify(data), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}
