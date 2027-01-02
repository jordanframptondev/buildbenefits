import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// The brand guide isn't blocked here: search engines have to open it to see that it asks not to be listed.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
