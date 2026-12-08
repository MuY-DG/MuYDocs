"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { RiListUnordered } from "@remixicon/react";
import type { TocItem } from "@/lib/docs";
import { EdgeCollapseHandle } from "@/components/docs/edge-collapse-handle";
import { cx } from "@/utils/cx";

/**
 * 1:1 BoardUI TableOfContents with:
 * - Clean `boardui.com` header (`RiListUnordered` + `在此页面上`)
 * - Whisper-quiet vertically-centered edge handle along the left edge of the TOC
 *   (symmetrical with the left sidebar handle)
 * - Smooth rightward collapse while the main article prose expands rightward
 */
export function TableOfContents({
  items,
  collapsed = false,
  onToggleCollapse,
}: {
  items: TocItem[];
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "0px 0px -66% 0px", threshold: [0, 1] },
    );

    for (const el of elements) observer.observe(el);

    const onScrollBottom = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveId(elements[elements.length - 1].id);
      }
    };
    window.addEventListener("scroll", onScrollBottom, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScrollBottom);
    };
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  return (
    <>
      <aside
        aria-label="右侧页面目录栏"
        className={cx(
          "relative hidden shrink-0 self-stretch xl:block transition-[width,margin] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          collapsed ? "ms-0 w-0" : "ms-12 w-[220px]",
        )}
      >
        <div className="sticky top-0 h-screen">
          {/* Right edge whisper-quiet handle (glued to TOC left edge when open) */}
          {!collapsed && onToggleCollapse && (
            <div className="absolute top-1/2 -start-9 z-30 -translate-y-1/2">
              <EdgeCollapseHandle
                side="right"
                collapsed={false}
                onClick={onToggleCollapse}
              />
            </div>
          )}

          <div className="max-h-screen overflow-x-clip overflow-y-auto pt-14 pb-10 docs-scrollbar">
            <nav
              aria-label="在此页面上"
              aria-hidden={collapsed}
              className={cx(
                "flex w-[220px] flex-col gap-3 transition-[opacity,transform,filter] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                collapsed
                  ? "pointer-events-none translate-x-6 opacity-0 blur-[2px]"
                  : "translate-x-0 opacity-100 blur-0",
              )}
            >
              <p className="flex items-center gap-2 text-body-medium text-text-primary">
                <RiListUnordered
                  className="size-4 text-text-secondary"
                  aria-hidden="true"
                />
                在此页面上
              </p>

              <ul className="relative flex flex-col border-s border-border-button-default">
                {items.map((item) => {
                  const isActive = item.id === activeId;
                  return (
                    <li key={item.id} className="relative flex">
                      {isActive && !collapsed && (
                        <motion.span
                          layoutId="docs-toc-active-rail"
                          aria-hidden="true"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 36,
                          }}
                          className="pointer-events-none absolute inset-y-0 -start-px w-[2px] bg-text-primary"
                        />
                      )}
                      <a
                        href={`#${item.id}`}
                        tabIndex={collapsed ? -1 : undefined}
                        aria-current={isActive ? "location" : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          const el = document.getElementById(item.id);
                          if (el) {
                            el.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                            setActiveId(item.id);
                            window.history.replaceState(null, "", `#${item.id}`);
                          }
                        }}
                        className={cx(
                          "block w-full py-1.5 text-body-medium transition-colors duration-150 ease",
                          item.level === 3 ? "ps-7 text-[13px]" : "ps-4",
                          isActive
                            ? "text-text-primary"
                            : "text-text-tertiary hover:text-text-secondary",
                        )}
                      >
                        {item.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      </aside>

      {/* When TOC is collapsed, keep a symmetrical whisper-quiet handle at viewport right edge */}
      {collapsed && onToggleCollapse && (
        <div className="fixed top-1/2 end-0.5 z-40 hidden -translate-y-1/2 xl:flex">
          <EdgeCollapseHandle
            side="right"
            collapsed
            onClick={onToggleCollapse}
          />
        </div>
      )}
    </>
  );
}
