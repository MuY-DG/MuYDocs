"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Dialog as AriaDialog,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
} from "react-aria-components";
import {
  RiArrowDownLine,
  RiArrowUpLine,
  RiCloseCircleFill,
  RiCornerDownLeftLine,
  RiFileTextLine,
  RiHashtag,
  RiSearchLine,
} from "@remixicon/react";
import type { SearchRecord } from "@/lib/docs";
import { Kbd } from "@/components/base/kbd";
import {
  ScrollFade,
  useScrollFade,
} from "@/components/foundations/scroll-fade/scroll-fade";
import { cx } from "@/utils/cx";

interface SearchHit {
  key: string;
  href: string;
  title: string;
  subtitle: string;
  sectionLabel: string;
  kind: "page" | "heading";
  score: number;
}

function searchDocs(records: SearchRecord[], query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return records.slice(0, 9).map((doc) => ({
      key: doc.href,
      href: doc.href,
      title: doc.title,
      subtitle: doc.sectionLabel,
      sectionLabel: doc.sectionLabel,
      kind: "page",
      score: 1,
    }));
  }

  const hits: SearchHit[] = [];

  for (const doc of records) {
    const titleLow = doc.title.toLowerCase();
    const descLow = doc.description.toLowerCase();
    const bodyLow = doc.bodyText.toLowerCase();
    const secLow = doc.sectionLabel.toLowerCase();

    let pageScore = 0;
    if (titleLow === q) pageScore += 120;
    else if (titleLow.includes(q)) pageScore += 80;
    if (descLow.includes(q)) pageScore += 45;
    if (secLow.includes(q)) pageScore += 25;
    if (bodyLow.includes(q)) pageScore += 20;

    if (pageScore > 0) {
      let snippet = doc.sectionLabel;
      if (!titleLow.includes(q) && bodyLow.includes(q)) {
        const idx = bodyLow.indexOf(q);
        if (idx >= 0) {
          const start = Math.max(0, idx - 20);
          const end = Math.min(doc.bodyText.length, idx + q.length + 40);
          snippet = `${start > 0 ? "…" : ""}${doc.bodyText.slice(start, end)}${
            end < doc.bodyText.length ? "…" : ""
          }`;
        }
      }

      hits.push({
        key: doc.href,
        href: doc.href,
        title: doc.title,
        subtitle: snippet,
        sectionLabel: doc.sectionLabel,
        kind: "page",
        score: pageScore,
      });
    }

    for (const h of doc.headings) {
      if (h.title.toLowerCase().includes(q)) {
        hits.push({
          key: `${doc.href}#${h.id}`,
          href: `${doc.href}#${h.id}`,
          title: h.title,
          subtitle: doc.title,
          sectionLabel: doc.sectionLabel,
          kind: "heading",
          score: 65,
        });
      }
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 12);
}

/**
 * 1:1 BoardUI CommandPalette motion architecture:
 * - black/20 scrim fading in/out over 150ms
 * - panel lifts 10px, scales from 0.98, and sharpens from 4px blur over 200ms
 * - single gliding highlight pill smoothly sliding between active rows
 * - list container eases its height smoothly over 200ms as results filter
 * - rows fade & rise 4px in via @starting-style + progressive top ScrollFade
 */
export function SearchDialog({
  open,
  onClose,
  records,
}: {
  open: boolean;
  onClose: () => void;
  records: SearchRecord[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const shownRef = useRef(false);
  const settledRef = useRef(false);

  const {
    progress: fadeProgress,
    onScroll: onFadeScroll,
    reset: resetFade,
  } = useScrollFade();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => searchDocs(records, query), [records, query]);

  const placeHighlight = useCallback((index: number) => {
    const glow = glowRef.current;
    const row = rowRefs.current.get(index);
    if (!glow) return;
    if (!row || !row.isConnected) {
      glow.style.opacity = "0";
      shownRef.current = false;
      return;
    }

    const geometry = `translate(${row.offsetLeft}px, ${row.offsetTop}px)`;
    if (!shownRef.current) {
      glow.style.transition = "none";
      glow.style.transform = geometry;
      glow.style.width = `${row.offsetWidth}px`;
      glow.style.height = `${row.offsetHeight}px`;
      void glow.offsetHeight;
      glow.style.transition = "";
    }

    glow.style.transform = geometry;
    glow.style.width = `${row.offsetWidth}px`;
    glow.style.height = `${row.offsetHeight}px`;
    glow.style.opacity = "1";
    shownRef.current = true;
  }, []);

  const resizeFrame = useCallback((animate: boolean) => {
    const frame = frameRef.current;
    if (!frame) return;
    const from = frame.style.height;
    frame.style.height = "auto";
    const to = `${frame.offsetHeight}px`;
    if (!animate || !from || from === to) {
      frame.style.height = to;
      return;
    }
    frame.style.height = from;
    void frame.offsetHeight;
    frame.style.height = to;
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      shownRef.current = false;
      settledRef.current = false;
      resetFade();
      requestAnimationFrame(() => inputRef.current?.focus());
      const timer = window.setTimeout(() => {
        settledRef.current = true;
      }, 240);
      return () => window.clearTimeout(timer);
    }
  }, [open, resetFade]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useLayoutEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      resizeFrame(settledRef.current);
      placeHighlight(activeIndex);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, results, activeIndex, resizeFrame, placeHighlight]);

  const navigateTo = (href: string) => {
    onClose();
    router.push(href);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => {
        const next = results.length > 0 ? (prev + 1) % results.length : 0;
        rowRefs.current.get(next)?.scrollIntoView({ block: "nearest" });
        return next;
      });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => {
        const next =
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0;
        rowRefs.current.get(next)?.scrollIntoView({ block: "nearest" });
        return next;
      });
    } else if (event.key === "Enter" && results[activeIndex]) {
      event.preventDefault();
      navigateTo(results[activeIndex].href);
    } else if (event.key === "Escape") {
      event.preventDefault();
      if (query) {
        setQuery("");
      } else {
        onClose();
      }
    }
  };

  return (
    <AriaModalOverlay
      isOpen={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      isDismissable
      className="group/palette fixed inset-x-0 top-0 z-100 flex h-dvh items-start justify-center px-4 pt-[12vh]"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-black/20 transition-opacity duration-150 ease-out group-data-[entering]/palette:opacity-0 group-data-[exiting]/palette:opacity-0"
      />

      <AriaModal
        className={cx(
          "relative flex max-h-[min(520px,76vh)] w-full max-w-[540px] flex-col outline-none",
          "transition-[opacity,translate,scale,filter] duration-200 ease-out",
          "data-[entering]:opacity-0 data-[exiting]:opacity-0",
          "motion-safe:data-[entering]:translate-y-2.5 motion-safe:data-[entering]:scale-[0.98] motion-safe:data-[entering]:blur-[4px]",
          "motion-safe:data-[exiting]:translate-y-2 motion-safe:data-[exiting]:scale-[0.98] motion-safe:data-[exiting]:blur-[3px]",
        )}
      >
        <AriaDialog
          aria-label="文档快速搜索"
          className="flex min-h-0 flex-1 flex-col overflow-clip rounded-2xl border border-border-button-default bg-background-primary-default shadow-sidebar outline-none [--color-kbd-background:var(--color-kbd-subtle-background)]"
        >
          <div onKeyDown={handleKeyDown} className="flex min-h-0 flex-1 flex-col">
            {/* 44px search row matching BoardUI CommandPalette */}
          <div className="flex h-11 shrink-0 items-center gap-2.5 border-b border-separator-border px-3.5">
            <RiSearchLine
              className="size-4 shrink-0 text-foreground-icon-secondary"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索文档标题、章节或关键词…"
              className="min-w-0 flex-1 bg-transparent text-body-medium text-text-primary placeholder:text-text-tertiary outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="清空搜索"
              tabIndex={query ? 0 : -1}
              className={cx(
                "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-icon-tertiary transition-[opacity,scale] duration-150 ease-out hover:text-foreground-icon-primary",
                query
                  ? "scale-100 opacity-100"
                  : "pointer-events-none scale-75 opacity-0",
              )}
            >
              <RiCloseCircleFill className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Height-eased results viewport with gliding highlight track & progressive ScrollFade */}
          <div
            ref={frameRef}
            className="relative flex min-h-0 flex-col transition-[height] duration-200 ease-out motion-reduce:transition-none"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div ref={trackRef} className="absolute inset-x-0 top-0">
                <div
                  ref={glowRef}
                  className="absolute top-0 left-0 rounded-2lg bg-dropdown-item-hover-background opacity-0 transition-[transform,height,width,opacity] duration-150 ease-out motion-reduce:transition-none"
                />
              </div>
            </div>

            <div
              ref={listRef}
              role="listbox"
              aria-label="搜索结果"
              onScroll={(event) => {
                onFadeScroll(event);
                if (trackRef.current) {
                  trackRef.current.style.transform = `translateY(${-event.currentTarget.scrollTop}px)`;
                }
              }}
              className="docs-scrollbar relative flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1.5 outline-none"
            >
              {results.length === 0 ? (
                <div className="flex min-h-28 flex-col items-center justify-center gap-1 px-4 text-center text-body-medium text-text-tertiary transition-[opacity,translate] duration-200 ease-out starting:translate-y-1 starting:opacity-0">
                  <span>未找到与 “{query}” 匹配的文档</span>
                  <span className="text-caption-1-regular">
                    试试搜索 “颜色”、“排版”、“Token” 或 “架构”
                  </span>
                </div>
              ) : (
                results.map((hit, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={hit.key}
                      ref={(el) => {
                        if (el) rowRefs.current.set(idx, el);
                        else rowRefs.current.delete(idx);
                      }}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(hit.href)}
                      className="flex w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-2lg px-2 py-1.5 text-start outline-none transition-[opacity,translate] duration-200 ease-out starting:opacity-0 motion-safe:starting:translate-y-1"
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-2.5">
                        {hit.kind === "heading" ? (
                          <RiHashtag
                            className="size-4 shrink-0 text-foreground-icon-secondary"
                            aria-hidden="true"
                          />
                        ) : (
                          <RiFileTextLine
                            className="size-4 shrink-0 text-foreground-icon-secondary"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate text-body-medium text-text-primary">
                          {hit.title}
                        </span>
                      </span>
                      <span className="max-w-[180px] shrink-0 truncate text-body-2-regular text-text-tertiary">
                        {hit.subtitle}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <ScrollFade progress={fadeProgress} />
          </div>

          {/* 36px footer with BoardUI subtle Kbd hints */}
          <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-t border-separator-border px-3.5 text-body-2-regular text-text-tertiary">
            <span className="flex items-center gap-1.5">
              <Kbd aria-label="向上">
                <RiArrowUpLine className="size-3" aria-hidden="true" />
              </Kbd>
              <Kbd aria-label="向下">
                <RiArrowDownLine className="size-3" aria-hidden="true" />
              </Kbd>
              切换
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd aria-label="回车">
                <RiCornerDownLeftLine className="size-3" aria-hidden="true" />
              </Kbd>
              打开
            </span>
          </div>
          </div>
        </AriaDialog>
      </AriaModal>
    </AriaModalOverlay>
  );
}
