import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { redirects } from "@/db/schema";
import {
  getPublicNavigation,
  getPublicSettings,
  getPublishedCaseStudies,
  getPublishedPageBySlug,
} from "@/lib/content";
import { BlockRenderer } from "@/components/public/BlockRenderer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(`/${slug}`);
  if (!page) return {};
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription,
    robots: page.seoNoindex ? { index: false, follow: false } : undefined,
    alternates: page.seoCanonical ? { canonical: page.seoCanonical } : undefined,
  };
}

export default async function DynamicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const normalized = `/${slug}`;

  // Check managed redirects first
  try {
    const db = await getDb();
    const [rule] = await db
      .select()
      .from(redirects)
      .where(eq(redirects.fromPath, normalized))
      .limit(1);
    if (rule && rule.enabled) {
      redirect(rule.toPath);
    }
  } catch {
    // ignore DB errors during static fallback
  }

  const [page, settings, { socials }, studies] = await Promise.all([
    getPublishedPageBySlug(normalized),
    getPublicSettings(),
    getPublicNavigation(),
    getPublishedCaseStudies(),
  ]);

  if (!page) notFound();

  return (
    <BlockRenderer
      blocks={page.blocks}
      caseStudies={studies}
      socials={socials}
      settings={{
        email: settings.email,
        location: settings.location,
        availabilityLabel: settings.availabilityLabel,
        availabilityEnabled: settings.availabilityEnabled,
      }}
    />
  );
}
