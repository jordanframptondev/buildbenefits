import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// Add each new public page here.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }];
}
