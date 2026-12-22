import type { MetadataRoute } from "next";
import { getAllPublishedPages, getPublicSettings, getPublishedCaseStudies } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, pages, studies] = await Promise.all([
    getPublicSettings(),
    getAllPublishedPages(),
    getPublishedCaseStudies(),
  ]);
  const base = (settings.canonicalUrl || "https://prashantdeuja.com.np").replace(/\/$/, "");

  const pageEntries = pages
    .filter((p) => !p.seoNoindex)
    .map((p) => ({
      url: p.slug === "/" ? `${base}/` : `${base}/${p.slug.replace(/^\//, "")}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: p.isHome ? 1 : 0.8,
    }));

  const studyEntries = studies.map((c) => ({
    url: `${base}/work/${c.slug}`,
    lastModified: c.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  return [
    ...(pageEntries.length > 0
      ? pageEntries
      : [{ url: `${base}/`, lastModified: new Date(), priority: 1 }]),
    ...studyEntries,
  ];
}
