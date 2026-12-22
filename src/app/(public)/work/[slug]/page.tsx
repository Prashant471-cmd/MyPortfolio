import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedCaseStudies } from "@/lib/content";
import { CaseStudyRenderer } from "@/components/public/CaseStudyRenderer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const list = await getPublishedCaseStudies();
  const project = list.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: project.seoTitle || `${project.title} — Prashant Deuja`,
    description: project.seoDescription || project.overview,
    alternates: project.seoCanonical ? { canonical: project.seoCanonical } : undefined,
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const list = await getPublishedCaseStudies();
  const idx = list.findIndex((p) => p.slug === slug);
  if (idx < 0) notFound();

  const project = list[idx];
  const nextProject = list.length > 1 ? list[(idx + 1) % list.length] : null;

  return <CaseStudyRenderer project={project} nextProject={nextProject} />;
}
