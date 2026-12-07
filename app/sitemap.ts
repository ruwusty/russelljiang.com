import type { MetadataRoute } from "next";

// only the home page is indexable (see the robots note in app/layout.tsx),
// so it is the only page worth telling a crawler about
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://russelljiang.com", changeFrequency: "monthly", priority: 1 }];
}
