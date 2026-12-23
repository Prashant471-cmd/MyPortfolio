import { notFound } from "next/navigation";
import { verifyPreviewToken } from "@/lib/preview";
import {
  getDraftCaseStudyBySlug,
  getDraftPageBySlug,
  getPublicNavigation,
  getPublicSettings,
  getPublishedCaseStudies,
} from "@/lib/content";
import { BlockRenderer } from "@/components/public/BlockRenderer";
import { CaseStudyRenderer } from "@/components/public/CaseStudyRenderer";

export const dynamic = "force-dynamic";

export default async function DraftPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const verified = await verifyPreviewToken(token);
  if (!verified) notFound();

  const [settings, { socials }, studies] = await Promise.all([
    getPublicSettings(),
    getPublicNavigation(),
    getPublishedCaseStudies(),
  ]);

  if (verified.entityType === "page") {
    const page = await getDraftPageBySlug(verified.slug);
    if (!page) notFound();
    return (
      <div data-portfolio-root>
        <div className="sticky top-0 z-50 bg-[color:var(--nm-slab-bg)] text-[color:var(--nm-ink-on-dark)] text-xs font-semibold px-4 py-2 text-center shadow-[var(--nm-elev-2)]">
          Draft Preview — {page.title} ({page.status})
        </div>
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
      </div>
    );
  }

  const cs = await getDraftCaseStudyBySlug(verified.slug);
  if (!cs) notFound();
  return (
    <div data-portfolio-root>
      <div className="sticky top-0 z-50 bg-[color:var(--nm-slab-bg)] text-[color:var(--nm-ink-on-dark)] text-xs font-semibold px-4 py-2 text-center shadow-[var(--nm-elev-2)]">
        Draft Preview — {cs.title} ({cs.status})
      </div>
      <CaseStudyRenderer project={cs} nextProject={null} />
    </div>
  );
}
