import { list } from "@vercel/blob";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

// the public hit counter. every pageview is already one empty blob under
// hits/ (see ../hit/route.ts), so the total is a walk of that listing: a
// number and nothing else, no paths, no referrers, no hashes. recounted at
// most once an hour, so a busy page cannot make this expensive.
// ponytail: 200 list pages = 200k hits. past that, keep a running total blob
// and stop walking.
export const dynamic = "force-static";
export const revalidate = 3600;

const MAX_PAGES = 200;

export async function GET() {
  try {
    let count = 0;
    let cursor: string | undefined;
    for (let page = 0; page < MAX_PAGES; page++) {
      const res = await list({ prefix: "hits/", limit: 1000, cursor });
      count += res.blobs.length;
      if (!res.hasMore || !res.cursor) break;
      cursor = res.cursor;
    }
    return NextResponse.json({ count });
  } catch {
    // no blob store (or it is down): the counter shows dashes, not a lie
    return NextResponse.json({ count: null });
  }
}
