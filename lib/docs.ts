import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { siteConfig } from "@/config/site";
import { createSlugger } from "@/lib/slug";

export const DOCS_ROOT = path.join(process.cwd(), "content", "docs");

export interface DocFrontmatter {
  title: string;
  description?: string;
  section?: string;
  /** Optional nested subgroup label (or inferred from subfolder) */
  group?: string;
  order?: number;
  badge?: string;
  icon?: string;
  draft?: boolean;
}

export interface TocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

export interface DocMeta {
  slug: string[];
  slugPath: string;
  href: string;
  title: string;
  description: string;
  section: string;
  sectionLabel: string;
  group?: string;
  groupLabel?: string;
  order: number;
  badge?: string;
  icon?: string;
  filePath: string;
}

export interface DocPageData {
  meta: DocMeta;
  /** MDX body without YAML frontmatter */
  content: string;
  /** Full Markdown document (title + description + body) for Copy Markdown / AI */
  markdown: string;
  toc: TocItem[];
  prev: DocMeta | null;
  next: DocMeta | null;
}

export interface SidebarLinkItem {
  type: "link";
  title: string;
  href: string;
  slugPath: string;
  badge?: string;
  icon?: string;
  order: number;
}

export interface SidebarGroupItem {
  type: "group";
  id: string;
  label: string;
  items: SidebarLinkItem[];
  order: number;
}

export interface SidebarSection {
  id: string;
  label: string;
  defaultCollapsed?: boolean;
  entries: Array<SidebarLinkItem | SidebarGroupItem>;
}

export interface SearchRecord {
  href: string;
  title: string;
  description: string;
  sectionLabel: string;
  groupLabel?: string;
  badge?: string;
  headings: Array<{ id: string; title: string }>;
  bodyText: string;
}

function walkMdxFiles(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkMdxFiles(full, acc);
    } else if (entry.isFile() && /\.mdx?$/i.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

/**
 * Extract h2/h3 headings outside fenced code blocks for the right-hand TOC.
 */
export function extractToc(markdown: string): TocItem[] {
  const slugify = createSlugger();
  const lines = markdown.split(/\r?\n/);
  const items: TocItem[] = [];
  let inFence = false;

  for (const line of lines) {
    if (/^\s*(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;

    const level = match[1].length as 2 | 3;
    const rawTitle = match[2]
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_~]/g, "")
      .trim();

    if (!rawTitle) continue;
    items.push({
      id: slugify(rawTitle),
      title: rawTitle,
      level,
    });
  }

  return items;
}

function stripMdxToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/import\s+.+?from\s+['"][^'"]+['"];?/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_`~|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sectionLabelFor(sectionId: string): string {
  const found = siteConfig.sections.find((s) => s.id === sectionId);
  return found ? found.label : sectionId;
}

function sectionRank(sectionId: string): number {
  const idx = siteConfig.sections.findIndex((s) => s.id === sectionId);
  return idx === -1 ? 999 : idx;
}

function loadRawDocs(): Array<{ meta: DocMeta; content: string }> {
  const files = walkMdxFiles(DOCS_ROOT);
  const docs: Array<{ meta: DocMeta; content: string }> = [];

  for (const filePath of files) {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = matter(raw);
    const fm = parsed.data as Partial<DocFrontmatter>;
    if (fm.draft) continue;

    const rel = path.relative(DOCS_ROOT, filePath).replace(/\\/g, "/");
    const withoutExt = rel.replace(/\.mdx?$/i, "");
    const parts = withoutExt.split("/");
    const slug =
      parts[parts.length - 1] === "index" && parts.length > 1
        ? parts.slice(0, -1)
        : parts;
    const slugPath = slug.join("/");

    const section = fm.section ?? (slug.length > 1 ? slug[0] : "getting-started");
    const group = fm.group;
    const groupLabel = group
      ? siteConfig.groupLabels[group] ?? group
      : undefined;

    const meta: DocMeta = {
      slug,
      slugPath,
      href: `/docs/${slugPath}`,
      title: fm.title ?? slug[slug.length - 1],
      description: fm.description ?? "",
      section,
      sectionLabel: sectionLabelFor(section),
      group,
      groupLabel,
      order: typeof fm.order === "number" ? fm.order : 999,
      badge: fm.badge,
      icon: fm.icon,
      filePath,
    };

    docs.push({ meta, content: parsed.content });
  }

  return docs;
}

export function getSidebarTree(): SidebarSection[] {
  const docs = loadRawDocs().map((d) => d.meta);
  const bySection = new Map<string, DocMeta[]>();

  for (const doc of docs) {
    const list = bySection.get(doc.section) ?? [];
    list.push(doc);
    bySection.set(doc.section, list);
  }

  const sectionIds = Array.from(
    new Set([
      ...siteConfig.sections.map((s) => s.id),
      ...Array.from(bySection.keys()),
    ]),
  ).filter((id) => (bySection.get(id)?.length ?? 0) > 0);

  return sectionIds.map((sectionId) => {
    const cfg = siteConfig.sections.find((s) => s.id === sectionId);
    const items = (bySection.get(sectionId) ?? []).slice().sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return a.title.localeCompare(b.title, "zh-Hans");
    });

    const entries: Array<SidebarLinkItem | SidebarGroupItem> = [];
    const groups = new Map<string, SidebarGroupItem>();

    for (const doc of items) {
      const linkItem: SidebarLinkItem = {
        type: "link",
        title: doc.title,
        href: doc.href,
        slugPath: doc.slugPath,
        badge: doc.badge,
        icon: doc.icon,
        order: doc.order,
      };

      if (doc.group) {
        let groupEntry = groups.get(doc.group);
        if (!groupEntry) {
          groupEntry = {
            type: "group",
            id: `${sectionId}:${doc.group}`,
            label: doc.groupLabel ?? doc.group,
            items: [],
            order: doc.order,
          };
          groups.set(doc.group, groupEntry);
          entries.push(groupEntry);
        }
        groupEntry.items.push(linkItem);
      } else {
        entries.push(linkItem);
      }
    }

    return {
      id: sectionId,
      label: cfg?.label ?? sectionId,
      defaultCollapsed: cfg?.defaultCollapsed,
      entries,
    };
  });
}

/** Flat ordered doc list matching the visual sidebar order (used for DocsPager). */
export function getOrderedDocs(): DocMeta[] {
  const all = loadRawDocs();
  const bySlug = new Map(all.map((d) => [d.meta.slugPath, d.meta]));
  const tree = getSidebarTree();
  const ordered: DocMeta[] = [];

  for (const section of tree) {
    for (const entry of section.entries) {
      if (entry.type === "link") {
        const meta = bySlug.get(entry.slugPath);
        if (meta) ordered.push(meta);
      } else {
        for (const item of entry.items) {
          const meta = bySlug.get(item.slugPath);
          if (meta) ordered.push(meta);
        }
      }
    }
  }

  return ordered;
}

export function getAllDocSlugs(): string[][] {
  return getOrderedDocs().map((doc) => doc.slug);
}

export function getDocBySlug(slug: string[]): DocPageData | null {
  const target = slug.join("/");
  const all = loadRawDocs();
  const found = all.find((d) => d.meta.slugPath === target);
  if (!found) return null;

  const ordered = getOrderedDocs();
  const index = ordered.findIndex((d) => d.slugPath === target);
  const prev = index > 0 ? ordered[index - 1] : null;
  const next = index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null;

  const headerLines = [`# ${found.meta.title}`];
  if (found.meta.description) {
    headerLines.push("", `> ${found.meta.description}`);
  }
  const markdown = `${headerLines.join("\n")}\n\n${found.content.trim()}\n`;

  return {
    meta: found.meta,
    content: found.content,
    markdown,
    toc: extractToc(found.content),
    prev,
    next,
  };
}

export function getSearchIndex(): SearchRecord[] {
  const all = loadRawDocs().sort((a, b) => {
    const rDiff = sectionRank(a.meta.section) - sectionRank(b.meta.section);
    if (rDiff !== 0) return rDiff;
    return a.meta.order - b.meta.order;
  });

  return all.map(({ meta, content }) => ({
    href: meta.href,
    title: meta.title,
    description: meta.description,
    sectionLabel: meta.sectionLabel,
    groupLabel: meta.groupLabel,
    badge: meta.badge,
    headings: extractToc(content).map((h) => ({ id: h.id, title: h.title })),
    bodyText: stripMdxToPlainText(content).slice(0, 1200),
  }));
}

export function generateLlmsTxt(): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const tree = getSidebarTree();
  const all = new Map(loadRawDocs().map((d) => [d.meta.slugPath, d.meta]));

  const lines: string[] = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
  ];

  for (const section of tree) {
    lines.push(`## ${section.label}`, "");
    for (const entry of section.entries) {
      if (entry.type === "link") {
        const doc = all.get(entry.slugPath);
        if (!doc) continue;
        lines.push(
          `- [${doc.title}](${basePath}${doc.href})${doc.description ? `: ${doc.description}` : ""}`,
        );
      } else {
        for (const child of entry.items) {
          const doc = all.get(child.slugPath);
          if (!doc) continue;
          lines.push(
            `- [${entry.label} / ${doc.title}](${basePath}${doc.href})${doc.description ? `: ${doc.description}` : ""}`,
          );
        }
      }
    }
    lines.push("");
  }

  return lines.join("\n");
}
