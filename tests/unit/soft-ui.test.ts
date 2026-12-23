import { describe, expect, it } from "vitest";
import { contrastRatio, evaluateThemeContrast } from "@/lib/contrast";
import {
  blockConfigSchema,
  csGalleryBlockSchema,
  galleryBlockSchema,
  pageBlockSchema,
} from "@/lib/validators/blocks";
import { DEFAULT_THEME_TOKENS } from "@/db/default-content";

describe("Soft-UI Design Tokens: WCAG 2.2 AA Contrast", () => {
  it("passes all CMS theme contrast checks on warm alabaster #E7E4DD", () => {
    const checks = evaluateThemeContrast(DEFAULT_THEME_TOKENS.colors);
    for (const c of checks) {
      expect(c.passAA, `${c.label}: ${c.ratio}:1 (${c.foreground} on ${c.background})`).toBe(true);
    }
  });

  it("verifies light theme soft-UI text, orange button, and focus ring contrast", () => {
    expect(contrastRatio("#2C2926", "#E7E4DD")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#56514B", "#E7E4DD")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#56514B", "#DBD6CC")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#A8320A", "#E7E4DD")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#A8320A", "#DBD6CC")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#1D1C1A", "#F97316")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#4B4641", "#C6C1B7")).toBeGreaterThanOrEqual(4.5);
    // Focus ring >= 3:1 against surrounding surface
    expect(contrastRatio("#A8320A", "#E7E4DD")).toBeGreaterThanOrEqual(3.0);
  });

  it("verifies dark theme warm charcoal #1E1D1B contrast pairs", () => {
    expect(contrastRatio("#F2EEE6", "#1E1D1B")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#BBB4A8", "#1E1D1B")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#FB923C", "#1E1D1B")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#B6EBD0", "#1C3D2D")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#F6E2A1", "#423516")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#F8C6C2", "#462221")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#9D978D", "#2A2825")).toBeGreaterThanOrEqual(4.5);
  });
});

describe("Soft-UI Motion & Carousel Schemas", () => {
  it("applies default scroll-reveal motion config on blocks", () => {
    const parsed = blockConfigSchema.parse({ id: "sec-1" });
    expect(parsed.revealEnabled).toBe(true);
    expect(parsed.revealDurationMs).toBe(600);
    expect(parsed.revealStyle).toBe("fade-up");
  });

  it("applies default 2000ms autoplay carousel config on page gallery blocks", () => {
    const parsed = galleryBlockSchema.parse({
      id: "g-1",
      type: "gallery",
      data: {
        images: [{ url: "/media/attendance-1.webp", alt: "Screenshot" }],
      },
    });
    expect(parsed.data.autoplay).toBe(true);
    expect(parsed.data.intervalMs).toBe(2000);
    expect(parsed.data.transition).toBe("fade");
    expect(pageBlockSchema.safeParse(parsed).success).toBe(true);
  });

  it("applies default 2000ms autoplay carousel config on case study gallery blocks", () => {
    const parsed = csGalleryBlockSchema.parse({
      id: "csg-1",
      type: "gallery",
      images: [{ url: "/media/attendance-1.webp", alt: "Screenshot" }],
    });
    expect(parsed.autoplay).toBe(true);
    expect(parsed.intervalMs).toBe(2000);
    expect(parsed.transition).toBe("fade");
  });

  it("rejects out-of-range reveal durations and carousel intervals", () => {
    expect(
      blockConfigSchema.safeParse({ id: "s", revealDurationMs: 50 }).success
    ).toBe(false);
    expect(
      csGalleryBlockSchema.safeParse({
        id: "g",
        type: "gallery",
        intervalMs: 250,
        images: [{ url: "/a.webp", alt: "A" }],
      }).success
    ).toBe(false);
  });
});
