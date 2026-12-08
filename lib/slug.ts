/**
 * Deterministic heading slugifier supporting both CJK and Latin headings.
 * Shared between TOC extraction and the rehype heading-ID plugin so anchor
 * links always match 1:1.
 */
export function createSlugger() {
  const seen = new Map<string, number>();

  return function slugify(raw: string): string {
    const base = raw
      .trim()
      .toLowerCase()
      // Strip inline markdown formatting if passed from raw markdown text
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_~]/g, "")
      // Keep letters (including CJK), numbers, spaces, and hyphens
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const candidate = base || "section";
    const count = seen.get(candidate) ?? 0;
    seen.set(candidate, count + 1);
    return count === 0 ? candidate : `${candidate}-${count}`;
  };
}
