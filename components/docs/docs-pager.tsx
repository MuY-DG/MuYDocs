import Link from "next/link";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import type { DocMeta } from "@/lib/docs";

export function DocsPager({
  prev,
  next,
}: {
  prev: DocMeta | null;
  next: DocMeta | null;
}) {
  if (!prev && !next) return null;

  return (
    <div className="mt-14 flex flex-col gap-6">
      <nav
        aria-label="文档上下页"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        {prev ? (
          <Link
            href={prev.href}
            aria-label={`上一页：${prev.title}`}
            className="flex flex-col items-start gap-0.5 rounded-xl border border-border-button-default bg-background-primary-default px-3.5 py-2.5 shadow-xs select-none button-press-motion transition-colors duration-150 ease hover:border-border-button-hover hover:bg-background-primary-hover active:border-border-button-active active:bg-background-primary-active outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring"
          >
            <span className="flex items-center gap-1.5 text-body-medium text-text-primary">
              <RiArrowLeftLine
                className="size-[18px] shrink-0"
                aria-hidden="true"
              />
              {prev.title}
            </span>
            <span className="text-caption-1-medium text-text-tertiary">
              {prev.sectionLabel}
            </span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}

        {next ? (
          <Link
            href={next.href}
            aria-label={`下一页：${next.title}`}
            className="flex flex-col items-end gap-0.5 rounded-xl border border-border-button-default bg-background-primary-default px-3.5 py-2.5 shadow-xs select-none button-press-motion transition-colors duration-150 ease hover:border-border-button-hover hover:bg-background-primary-hover active:border-border-button-active active:bg-background-primary-active outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring"
          >
            <span className="flex flex-row-reverse items-center gap-1.5 text-body-medium text-text-primary">
              <RiArrowRightLine
                className="size-[18px] shrink-0"
                aria-hidden="true"
              />
              {next.title}
            </span>
            <span className="text-caption-1-medium text-text-tertiary">
              {next.sectionLabel}
            </span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
      </nav>
    </div>
  );
}
