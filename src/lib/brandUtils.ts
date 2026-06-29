import type { BrandSettings } from "../types/brand";

export function contrastColor(hex: string) {
  const normalized = hex.replace("#", "");
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? "#172126" : "#ffffff";
}

export function generateCssTokens(brand: BrandSettings) {
  const lines = [":root {"];
  addColors(lines, "primary", brand.colors.primary);
  addColors(lines, "secondary", brand.colors.secondary);
  addColors(lines, "accent", brand.colors.accent);
  lines.push("");
  lines.push(`  --font-display: '${brand.typography.display.family}', ${brand.typography.display.fallback};`);
  lines.push(`  --font-mono: '${brand.typography.mono.family}', ${brand.typography.mono.fallback};`);
  lines.push("");
  brand.spacing.forEach((item) => lines.push(`  ${item.token}: ${item.value};`));
  lines.push("}");
  return lines.join("\n");
}

function addColors(lines: string[], group: string, colors: { hex: string }[]) {
  colors.forEach((color, index) => {
    lines.push(`  --color-${group}-${index + 1}: ${color.hex};`);
  });
}
