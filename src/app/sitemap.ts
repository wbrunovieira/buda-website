import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Change the date when the content of the page changes.
  return [{ url: `${SITE}/`, lastModified: "2026-12-24" }];
}
