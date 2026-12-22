import {
  getPublicNavigation,
  getPublicSettings,
  getPublicTheme,
  getPublishedCaseStudies,
  getPublishedPageBySlug,
} from "@/lib/content";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, theme, { nav, socials }, studies, homePage] = await Promise.all([
    getPublicSettings(),
    getPublicTheme(),
    getPublicNavigation(),
    getPublishedCaseStudies(),
    getPublishedPageBySlug("/"),
  ]);

  const headerNav = nav.filter((n) => n.location === "header");
  const skillsBlock = homePage?.blocks.find((b) => b.type === "skills");
  const processCount =
    skillsBlock && skillsBlock.type === "skills" ? skillsBlock.data.items.length : 4;

  return (
    <div data-portfolio-root className="min-h-screen flex flex-col">
      {theme.customCssSanitized && (
        <style
          id="scoped-custom-css"
          dangerouslySetInnerHTML={{ __html: theme.customCssSanitized }}
        />
      )}
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <PublicHeader
        monogram={settings.monogram}
        fullName={`${settings.firstName[0]}${settings.firstName.slice(1).toLowerCase()} ${settings.lastName[0]}${settings.lastName.slice(1).toLowerCase()}`}
        availabilityLabel={settings.availabilityLabel}
        availabilityEnabled={settings.availabilityEnabled}
        navItems={headerNav}
        counts={{ work: studies.length, process: processCount }}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <PublicFooter
        fullName={`${settings.firstName[0]}${settings.firstName.slice(1).toLowerCase()} ${settings.lastName[0]}${settings.lastName.slice(1).toLowerCase()}`}
        copyrightText={settings.copyrightText}
        avatarUrl="/media/portrait-avatar.webp"
        socials={socials}
      />
    </div>
  );
}
