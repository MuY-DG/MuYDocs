"use client";

import type { ReactNode } from "react";
import type { TocItem } from "@/lib/docs";
import { useDocsLayout } from "@/components/docs/docs-layout-context";
import { TableOfContents } from "@/components/docs/table-of-contents";
import { cx } from "@/utils/cx";

/**
 * Coordinates `<main>` reading width with both left sidebar & right TOC collapse state:
 * - Both open: `max-w-[820px]` (cards/code/prose aligned seamlessly)
 * - One collapsed: `max-w-[980px]` (prose smoothly widens while cards & code stay ~820px)
 * - Both collapsed: `max-w-[1100px]` (comfortable wide prose reading mode)
 */
export function DocsArticleLayout({
  toc,
  children,
}: {
  toc: TocItem[];
  children: ReactNode;
}) {
  const { sidebarCollapsed, tocCollapsed, toggleToc } = useDocsLayout();
  const hasToc = toc.length > 0;
  const effectiveTocCollapsed = !hasToc || tocCollapsed;
  const bothCollapsed = sidebarCollapsed && effectiveTocCollapsed;

  const mainWidthClass = bothCollapsed
    ? "max-w-[1100px]"
    : sidebarCollapsed || effectiveTocCollapsed
      ? "max-w-[980px]"
      : "max-w-[820px]";

  return (
    <div className="mx-auto flex w-full max-w-[1280px] justify-center px-6 pt-8 pb-14 sm:px-10 lg:pt-10">
      <main
        data-both-collapsed={bothCollapsed ? "true" : undefined}
        className={cx(
          "flex w-full min-w-0 flex-1 flex-col gap-3 transition-[max-width] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          mainWidthClass,
        )}
      >
        {children}
      </main>

      {hasToc && (
        <TableOfContents
          items={toc}
          collapsed={tocCollapsed}
          onToggleCollapse={toggleToc}
        />
      )}
    </div>
  );
}
