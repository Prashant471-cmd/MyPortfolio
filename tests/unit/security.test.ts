import { describe, expect, it } from "vitest";
import {
  decryptSecret,
  encryptSecret,
  generateBackupCodes,
  hashBackupCode,
  safeEqualHex,
} from "@/lib/crypto";
import { contrastRatio, evaluateThemeContrast } from "@/lib/contrast";
import { canPerform } from "@/lib/rbac";
import { sanitizeScopedCss } from "@/lib/sanitize-css";
import { sanitizeRichText, stripAllHtml } from "@/lib/sanitize-html";
import { validateImageSignature } from "@/lib/media";
import {
  figmaEmbedUrlSchema,
  pageBlockSchema,
  caseStudyBlockSchema,
  safeHrefSchema,
  videoUrlSchema,
} from "@/lib/validators/blocks";
import { DEFAULT_HOME_BLOCKS, DEFAULT_THEME_TOKENS } from "@/db/default-content";

describe("Security: Cryptography", () => {
  it("encrypts and decrypts TOTP secrets via AES-256-GCM", () => {
    const secret = "JBSWY3DPEHPK3PXP";
    const enc = encryptSecret(secret);
    expect(enc).not.toContain(secret);
    expect(enc.split(".")).toHaveLength(3);
    expect(decryptSecret(enc)).toBe(secret);
  });

  it("generates and hashes unique backup codes", () => {
    const codes = generateBackupCodes(8);
    expect(codes).toHaveLength(8);
    const h1 = hashBackupCode(codes[0]);
    const h2 = hashBackupCode(codes[0].toLowerCase().replace("-", ""));
    expect(safeEqualHex(h1, h2)).toBe(true);
  });
});

describe("Security: HTML & XSS Sanitization", () => {
  it("strips scripts, event handlers, and javascript: URLs", () => {
    const dirty =
      `<p>Hello <script>alert(1)</script><img src=x onerror="alert(2)">` +
      `<a href="javascript:alert(3)">Bad</a>` +
      `<a href="https://example.com">Good</a></p>`;
    const clean = sanitizeRichText(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain('href="https://example.com"');
    expect(clean).toContain('rel="noopener noreferrer"');
  });

  it("strips all HTML tags for plain-text contact messages", () => {
    expect(stripAllHtml("<b>Hi</b> <script>x()</script>")).toBe("Hi");
  });
});

describe("Security: PostCSS AST Custom CSS Sanitizer", () => {
  it("scopes safe rules inside [data-portfolio-root] and removes unsafe constructs", () => {
    const raw = `
      @import url("https://evil.example/x.css");
      html { background: red; }
      .hero-card { color: #1d1d1f !important; position: fixed; background-image: url("https://evil.example/track.png"); padding: 12px; }
    `;
    const result = sanitizeScopedCss(raw);
    expect(result.error).toBeUndefined();
    expect(result.css).not.toContain("@import");
    expect(result.css).not.toContain("html");
    expect(result.css).not.toContain("position");
    expect(result.css).not.toContain("evil.example");
    expect(result.css).not.toContain("!important");
    expect(result.css).toContain("[data-portfolio-root] .hero-card");
    expect(result.css).toContain("padding: 12px");
    expect(result.removed.length).toBeGreaterThanOrEqual(4);
  });

  it("blocks oversized stylesheets", () => {
    const res = sanitizeScopedCss(".a { color: red; }".repeat(600));
    expect(res.error).toBeDefined();
    expect(res.css).toBe("");
  });

  it("strips </style> breakout and sourceMappingURL comments", () => {
    const res = sanitizeScopedCss(
      `.a { color: #1d1d1f; } /*# sourceMappingURL=../../secret.map */ .b { content: "</style><script>alert(1)</script>"; }`
    );
    expect(res.css).not.toContain("</style");
    expect(res.css).not.toContain("sourceMappingURL");
    expect(res.css).not.toContain("<script");
  });
});

describe("Security: File Signature & Upload Validator", () => {
  it("rejects PHP spoofed as JPG and SVG containing script", async () => {
    await expect(
      validateImageSignature(Buffer.from("<?php echo 'pwn'; ?>"))
    ).rejects.toThrow();
    await expect(
      validateImageSignature(Buffer.from("<svg><script>alert(1)</script></svg>"))
    ).rejects.toThrow();
    await expect(validateImageSignature(Buffer.alloc(0))).rejects.toThrow();
  });

  it("accepts a real minimal PNG magic header", async () => {
    const realPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    await expect(validateImageSignature(realPng)).resolves.toBe("image/png");
  });
});

describe("Validators: URLs & Block Schemas", () => {
  it("validates safe URLs and rejects javascript:/data:", () => {
    expect(safeHrefSchema.safeParse("https://prashantdeuja.com.np").success).toBe(true);
    expect(safeHrefSchema.safeParse("mailto:a@b.com").success).toBe(true);
    expect(safeHrefSchema.safeParse("/work/melo-web-app").success).toBe(true);
    expect(safeHrefSchema.safeParse("javascript:alert(1)").success).toBe(false);
    expect(safeHrefSchema.safeParse("data:text/html,<script>").success).toBe(false);
  });

  it("restricts Figma and video embeds to safe HTTPS hosts", () => {
    expect(figmaEmbedUrlSchema.safeParse("https://www.figma.com/embed?url=abc").success).toBe(true);
    expect(figmaEmbedUrlSchema.safeParse("https://evil.com/figma").success).toBe(false);
    expect(videoUrlSchema.safeParse("https://www.youtube-nocookie.com/embed/xyz").success).toBe(true);
    expect(videoUrlSchema.safeParse("https://attacker.com/v.mp4").success).toBe(false);
  });

  it("validates all default home page blocks", () => {
    for (const block of DEFAULT_HOME_BLOCKS) {
      const parsed = pageBlockSchema.safeParse(block);
      expect(parsed.success, `Block ${block.type} failed`).toBe(true);
    }
  });

  it("validates case study blocks", () => {
    const res = caseStudyBlockSchema.safeParse({
      id: "m1",
      type: "metrics",
      heading: "Results",
      items: [{ value: "8+", label: "Screens" }],
    });
    expect(res.success).toBe(true);
  });
});

describe("Accessibility: WCAG Contrast Calculator", () => {
  it("verifies default palette meets WCAG 2.2 AA (>= 4.5:1)", () => {
    const checks = evaluateThemeContrast(DEFAULT_THEME_TOKENS.colors);
    expect(checks.every((c) => c.passAA)).toBe(true);
    expect(contrastRatio("#1D1D1F", "#F5F5F7")).toBeCloseTo(15.46, 1);
    expect(contrastRatio("#AAAAAA", "#F5F5F7")).toBeLessThan(3);
  });
});

describe("Authorization: RBAC Matrix", () => {
  it("allows owner everything and restricts sensitive actions from editor", () => {
    expect(canPerform("owner", "theme:write")).toBe(true);
    expect(canPerform("owner", "messages:read")).toBe(true);
    expect(canPerform("owner", "backups:import")).toBe(true);
    expect(canPerform("owner", "users:manage")).toBe(true);

    expect(canPerform("editor", "pages:write")).toBe(true);
    expect(canPerform("editor", "case_studies:write")).toBe(true);
    expect(canPerform("editor", "theme:write")).toBe(false);
    expect(canPerform("editor", "messages:read")).toBe(false);
    expect(canPerform("editor", "backups:export")).toBe(false);
    expect(canPerform("editor", "users:manage")).toBe(false);
    expect(canPerform("editor", "audit:read")).toBe(false);
  });
});
