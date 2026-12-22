import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      title="Back to top"
      className="on-dark btn-primary-dark fixed bottom-5 right-5 md:bottom-8 md:right-8 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full"
    >
      <ChevronUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
