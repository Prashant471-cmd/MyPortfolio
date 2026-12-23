import type { Metadata } from "next";
import {
  getPublicNavigation,
  getPublicSettings,
  getPublishedCaseStudies,
  getPublishedPageBySlug,
} from "@/lib/content";
import { BlockRenderer } from "@/components/public/BlockRenderer";
import { DEFAULT_HOME_BLOCKS } from "@/db/default-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, home] = await Promise.all([
    getPublicSettings(),
    getPublishedPageBySlug("/"),
  ]);
  return {
    title: home?.seoTitle || settings.siteName,
    description: home?.seoDescription || settings.valueProp,
    alternates: { canonical: home?.seoCanonical || settings.canonicalUrl },
  };
}

export default async function HomePage() {
  const [settings, { socials }, studies, home] = await Promise.all([
    getPublicSettings(),
    getPublicNavigation(),
    getPublishedCaseStudies(),
    getPublishedPageBySlug("/"),
  ]);

  const blocks = home?.blocks?.length ? home.blocks : DEFAULT_HOME_BLOCKS;

  return (
    <BlockRenderer
      blocks={blocks}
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
