const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function normalizeHex(input: string): string | null {
  const trimmed = input.trim();
  if (!HEX_RE.test(trimmed)) return null;
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

export function relativeLuminance(hex: string): number {
  const normalized = normalizeHex(hex);
  if (!normalized) return 0;
  const n = Number.parseInt(normalized.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Math.round(ratio * 100) / 100;
}

export interface ContrastCheckResult {
  id: string;
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  passAA: boolean;
  passLarge: boolean;
}

export function evaluateThemeContrast(
  colors: Record<string, string>
): ContrastCheckResult[] {
  const pairs: Array<[string, string, string, string]> = [
    ["ink-canvas", "Primary text on canvas", "--color-ink", "--color-canvas"],
    ["ink-surface", "Primary text on white card", "--color-ink", "--color-surface"],
    ["ink-subtle", "Primary text on subtle band", "--color-ink", "--color-surface-subtle"],
    ["muted-canvas", "Muted text on canvas", "--color-muted", "--color-canvas"],
    ["muted-subtle", "Muted text on subtle band", "--color-muted", "--color-surface-subtle"],
    ["muted-dark", "Muted text on dark slab", "--color-muted-on-dark", "--color-ink"],
    ["accent-light", "Blue link text on canvas", "--color-accent-text", "--color-canvas"],
    ["accent-subtle", "Blue link text on subtle band", "--color-accent-text", "--color-surface-subtle"],
    ["accent-dark", "Blue accent icon/text on dark", "--color-accent-on-dark", "--color-ink"],
  ];

  return pairs.map(([id, label, fgKey, bgKey]) => {
    const fg = colors[fgKey] ?? "#1D1D1F";
    const bg = colors[bgKey] ?? "#F5F5F7";
    const ratio = contrastRatio(fg, bg);
    return {
      id,
      label,
      foreground: fg,
      background: bg,
      ratio,
      passAA: ratio >= 4.5,
      passLarge: ratio >= 3.0,
    };
  });
}
