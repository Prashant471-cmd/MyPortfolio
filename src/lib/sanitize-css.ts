import postcss, { type AtRule, type Declaration, type Rule } from "postcss";
import selectorParser from "postcss-selector-parser";

const FORBIDDEN_AT_RULES = new Set([
  "import",
  "font-face",
  "charset",
  "namespace",
  "keyframes",
  "-webkit-keyframes",
  "property",
  "layer",
]);

const FORBIDDEN_PROPS = new Set([
  "behavior",
  "-moz-binding",
  "position", // Prevents UI redressing overlays over navigation / security dialogs
  "z-index",
  "content", // Prevents injecting misleading text via ::before/::after
]);

const DANGEROUS_VALUE_RE =
  /expression\s*\(|javascript:|vbscript:|data:|url\s*\(|@import|behavior\s*:/i;

const MAX_CSS_LENGTH = 8000;
const SCOPE_ATTR = "[data-portfolio-root]";

export interface SanitizedCssResult {
  css: string;
  removed: string[];
  error?: string;
}

function scopeSelector(rawSelector: string): string | null {
  let rejected = false;
  const transformed = selectorParser((selectors) => {
    selectors.each((sel) => {
      const str = sel.toString().trim();
      // Reject selectors attempting to escape root scope or target admin/html/body globally
      if (
        /^(html|body|:root|\*)$/i.test(str) ||
        /\/admin|data-admin/i.test(str)
      ) {
        rejected = true;
        return;
      }
      if (!str.startsWith(SCOPE_ATTR)) {
        const prefixNode = selectorParser.attribute({
          attribute: "data-portfolio-root",
          value: undefined,
          raws: {},
        });
        const comb = selectorParser.combinator({ value: " " });
        sel.prepend(comb);
        sel.prepend(prefixNode);
      }
    });
  }).processSync(rawSelector);

  return rejected ? null : transformed;
}

export function sanitizeScopedCss(raw: string): SanitizedCssResult {
  const input = (raw ?? "").trim();
  if (!input) return { css: "", removed: [] };

  if (input.length > MAX_CSS_LENGTH) {
    return {
      css: "",
      removed: ["Entire stylesheet exceeded 8,000 character limit."],
      error: "Custom CSS must be 8,000 characters or fewer.",
    };
  }

  let root;
  try {
    // Strip CSS comments (prevents sourceMappingURL tricks) & block closing </style> breakouts
    const strippedComments = input.replace(/\/\*[\s\S]*?\*\//g, "");
    root = postcss.parse(strippedComments, { map: false });
  } catch (err) {
    return {
      css: "",
      removed: [],
      error: `Invalid CSS syntax: ${err instanceof Error ? err.message : "parse error"}`,
    };
  }

  const removed: string[] = [];

  root.walkAtRules((atRule: AtRule) => {
    if (FORBIDDEN_AT_RULES.has(atRule.name.toLowerCase())) {
      removed.push(`@${atRule.name}`);
      atRule.remove();
      return;
    }
    // Only allow safe responsive media/supports wrappers
    if (!["media", "supports"].includes(atRule.name.toLowerCase())) {
      removed.push(`@${atRule.name}`);
      atRule.remove();
    }
  });

  root.walkDecls((decl: Declaration) => {
    const prop = decl.prop.toLowerCase().trim();
    const val = decl.value.trim();

    if (FORBIDDEN_PROPS.has(prop)) {
      removed.push(`property:${prop}`);
      decl.remove();
      return;
    }
    if (DANGEROUS_VALUE_RE.test(val)) {
      removed.push(`${prop}: unsafe value`);
      decl.remove();
      return;
    }
    if (decl.important) {
      decl.important = false;
      removed.push(`${prop}: !important stripped`);
    }
  });

  root.walkRules((rule: Rule) => {
    if (!rule.nodes || rule.nodes.length === 0) {
      rule.remove();
      return;
    }
    try {
      const scoped = scopeSelector(rule.selector);
      if (!scoped) {
        removed.push(`selector:${rule.selector}`);
        rule.remove();
        return;
      }
      rule.selector = scoped;
    } catch {
      removed.push(`selector:${rule.selector}`);
      rule.remove();
    }
  });

  const finalCss = root
    .toString()
    .replace(/<\/style/gi, "")
    .replace(/sourceMappingURL/gi, "")
    .trim();

  return {
    css: finalCss,
    removed,
  };
}
