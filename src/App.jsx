import { useEffect, useState } from "react";
import { projects } from "@/data/portfolio";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { WorkSection } from "@/components/WorkSection";
import { ProcessAccordion } from "@/components/ProcessAccordion";
import { AboutSection } from "@/components/AboutSection";
import { ContactFooter } from "@/components/ContactFooter";
import { CaseStudyView } from "@/components/CaseStudyView";
import { BackToTop } from "@/components/BackToTop";

function getSlugFromHash() {
  const hash = window.location.hash;
  if (hash.startsWith("#/work/")) {
    const slug = hash.replace("#/work/", "").split(/[?#]/)[0];
    return projects.some((p) => p.slug === slug) ? slug : null;
  }
  return null;
}

export default function App() {
  const [activeSlug, setActiveSlug] = useState(() => getSlugFromHash());

  useEffect(() => {
    const onHashChange = () => {
      setActiveSlug(getSlugFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const openProject = (slug) => {
    window.location.hash = `#/work/${slug}`;
    setActiveSlug(slug);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const goHome = () => {
    if (window.location.hash) {
      window.history.pushState(null, "", window.location.pathname + window.location.search);
    }
    setActiveSlug(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateSection = (id) => {
    const scrollToEl = () => {
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    if (activeSlug) {
      window.history.pushState(null, "", window.location.pathname + window.location.search);
      setActiveSlug(null);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(scrollToEl);
      });
    } else {
      scrollToEl();
    }
  };

  const activeIndex = projects.findIndex((p) => p.slug === activeSlug);
  const activeProject = activeIndex >= 0 ? projects[activeIndex] : null;
  const nextProject =
    activeIndex >= 0 ? projects[(activeIndex + 1) % projects.length] : null;

  useEffect(() => {
    if (activeProject) {
      document.title = `${activeProject.title} — Prashant Deuja`;
      const heading = document.getElementById("case-study-title");
      if (heading) heading.focus({ preventScroll: true });
    } else {
      document.title = "Prashant Deuja — UI/UX Designer & Front-end Developer";
    }
  }, [activeProject]);

  return (
    <div className="min-h-screen flex flex-col bg-[color:var(--color-canvas)] text-[color:var(--color-ink)]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header
        activeSlug={activeSlug}
        onNavigateSection={navigateSection}
        onGoHome={goHome}
      />

      <main id="main-content" className="flex-1">
        {activeProject ? (
          <CaseStudyView
            project={activeProject}
            nextProject={nextProject}
            onBack={() => navigateSection("work")}
            onOpenProject={openProject}
          />
        ) : (
          <>
            <Hero onExploreWork={() => navigateSection("work")} />
            <WorkSection onOpenProject={openProject} />
            <ProcessAccordion />
            <AboutSection />
          </>
        )}
      </main>

      <ContactFooter onGoHome={goHome} />
      <BackToTop />
    </div>
  );
}
