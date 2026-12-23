import type { Metadata } from "next";
import { StyleguideShowcase } from "@/components/soft-ui/StyleguideShowcase";

export const metadata: Metadata = {
  title: "Soft-UI Design System Styleguide — Prashant Deuja",
  description:
    "Unified borderless soft-UI token sheet, component states, scroll-reveal motion, and pill-dot carousel shared by the portfolio and admin studio.",
};

export default function StyleguidePage() {
  return <StyleguideShowcase />;
}
