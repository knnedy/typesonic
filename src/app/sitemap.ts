import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// History is personal, so only the public pages are listed.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/about`, changeFrequency: "monthly", priority: 0.6 },
  ];
}
