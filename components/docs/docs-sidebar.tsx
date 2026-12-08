"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import {
  RiArrowDownSLine,
  RiBookOpenLine,
  RiCloseLine,
  RiCodeSSlashLine,
  RiCompass3Line,
  RiFontSize,
  RiLayoutMasonryLine,
  RiPaletteLine,
  RiRocketLine,
  RiSearchLine,
  RiSettings3Line,
  RiSparklingLine,
  RiStackLine,
  RiTerminalBoxLine,
} from "@remixicon/react";
import { siteConfig } from "@/config/site";
import type {
  SidebarGroupItem,
  SidebarLinkItem,
  SidebarSection,
} from "@/lib/docs";
import { Kbd } from "@/components/base/kbd";
import { BrandLogo } from "@/components/docs/brand-logo";
import { cx } from "@/utils/cx";

const STORAGE_KEY = "boarddocs:sidebar:collapsed";

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

const SIDEBAR_ICONS: Record<string, IconComponent> = {
  rocket: RiRocketLine,
  terminal: RiTerminalBoxLine,
  code: RiCodeSSlashLine,
  stack: RiStackLine,
  spark: RiSparklingLine,
  settings: RiSettings3Line,
  palette: RiPaletteLine,
  font: RiFontSize,
  layout: RiLayoutMasonryLine,
  book: RiBookOpenLine,
  compass: RiCompass3Line,
};

function NavBadge({ badge, active }: { badge: string; active: boolean }) {
  const isNew =
    badge.toLowerCase() === "new" || badge === "全新" || badge === "新";
  return (
    <span
      className={cx(
        "ms-auto inline-flex shrink-0 items-center rounded-sm px-1 py-px text-[10px] leading-4 font-semibold tracking-wide uppercase transition-colors duration-150 ease",
        isNew
          ? "bg-badge-new-background text-badge-new-text"
          : cx(
              "bg-background-tertiary-default text-text-secondary",
              active && "bg-background-tertiary-hover",
            ),
      )}
    >
      {badge}
    </span>
  );
}

/** 1:1 BoardUI curved SVG tree connector */
function SidebarTreeConnector({ last }: { last: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 start-[12.5px] w-3 text-foreground-icon-quaternary"
    >
      <span
        className={cx(
          "absolute top-0 start-0 w-px bg-current",
          last ? "bottom-[calc(50%+5px)]" : "-bottom-0.5",
        )}
      />
      <svg
        width="12"
        height="6"
        viewBox="0 0 12 6"
        fill="none"
        className="absolute top-1/2 start-0 -translate-y-[5px] rtl:-scale-x-100"
      >
        <path
          d="M0.5 0 Q0.5 5 5.5 5 H11.5"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>
    </span>
  );
}

function SidebarLinkRow({
  item,
  active,
  last,
  tabIndex,
  onNavigate,
}: {
  item: SidebarLinkItem;
  active: boolean;
  last: boolean;
  tabIndex?: number;
  onNavigate?: () => void;
}) {
  const Icon = item.icon ? SIDEBAR_ICONS[item.icon] : undefined;

  return (
    <Link
      href={item.href}
      tabIndex={tabIndex}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cx(
        "relative flex items-center gap-2 rounded-md py-1.5 pe-2.5 ps-8 text-body-medium transition-colors duration-150 ease outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring",
        active
          ? "bg-background-secondary-hover text-text-primary"
          : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary",
      )}
    >
      <SidebarTreeConnector last={last} />
      {Icon && (
        <Icon
          className="size-4 shrink-0 text-foreground-icon-secondary"
          aria-hidden="true"
        />
      )}
      <span className="truncate">{item.title}</span>
      {item.badge && <NavBadge badge={item.badge} active={active} />}
    </Link>
  );
}

function SidebarGroupBlock({
  group,
  pathname,
  open,
  onNavigate,
}: {
  group: SidebarGroupItem;
  pathname: string;
  open: boolean;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex flex-col">
      <div className="px-2.5 pt-1.5 pb-0.5 text-caption-1-medium text-text-tertiary">
        {group.label}
      </div>
      <div className="relative flex flex-col gap-0.5">
        {group.items.map((item, idx) => (
          <SidebarLinkRow
            key={item.href}
            item={item}
            active={pathname === item.href}
            last={idx === group.items.length - 1}
            tabIndex={open ? undefined : -1}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * 1:1 BoardUI inline morphing quick-search pill inside the sidebar,
 * paired with a ⌘K shortcut badge that opens the full Command Palette.
 */
function SidebarQuickSearch({
  value,
  onChange,
  onOpenCommandPalette,
}: {
  value: string;
  onChange: (next: string) => void;
  onOpenCommandPalette: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activate = useCallback(() => {
    setEditing(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  const clearAndClose = useCallback(() => {
    onChange("");
    setEditing(false);
  }, [onChange]);

  useEffect(() => {
    if (!editing) return;
    const onDocClick = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !wrapRef.current?.contains(event.target) &&
        !value
      ) {
        setEditing(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [editing, value]);

  if (editing) {
    return (
      <div
        ref={wrapRef}
        className="flex w-full items-center gap-2 rounded-full bg-background-tertiary-default py-2 pe-2.5 ps-2 ring-2 ring-inset ring-border-button-active transition-[background-color,box-shadow] duration-[var(--input-transition-ms)] ease"
      >
        <RiSearchLine
          className="size-5 shrink-0 text-foreground-icon-secondary"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          aria-label="筛选侧边栏文档"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              clearAndClose();
            }
          }}
          placeholder="筛选文档…"
          className="min-w-0 flex-1 bg-transparent text-body-medium text-text-primary outline-none placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="button"
          onClick={clearAndClose}
          aria-label="清除搜索"
          className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-background-tertiary-hover text-foreground-icon-secondary transition-colors duration-150 hover:text-text-primary"
        >
          <RiCloseLine className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center gap-1 rounded-full bg-background-tertiary-default p-1.5 ps-2 transition-colors duration-150 hover:bg-background-tertiary-hover/55">
      <button
        type="button"
        onClick={activate}
        aria-label="筛选侧边栏文档"
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-0.5 text-start outline-none"
      >
        <RiSearchLine
          className="size-5 shrink-0 text-foreground-icon-secondary"
          aria-hidden="true"
        />
        <span className="truncate text-body-medium text-text-secondary">
          快速搜索
        </span>
      </button>
      <button
        type="button"
        onClick={onOpenCommandPalette}
        title="打开全局命令搜索 (⌘K)"
        aria-label="打开全局命令搜索"
        className="shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        <Kbd className="transition-colors duration-150 hover:bg-background-tertiary-hover">
          ⌘K
        </Kbd>
      </button>
    </div>
  );
}

export function SidebarInner({
  sections,
  onOpenSearch,
  onNavigate,
}: {
  sections: SidebarSection[];
  onOpenSearch: () => void;
  onNavigate?: () => void;
}) {
  const pathname = (usePathname() ?? "").replace(/\/+$/, "");
  const [filterQuery, setFilterQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validIds = new Set(sections.map((s) => s.id));
          setCollapsed(
            new Set(
              parsed.filter(
                (item): item is string =>
                  typeof item === "string" && validIds.has(item),
              ),
            ),
          );
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [sections]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...collapsed]));
    } catch {
      // Ignore storage errors
    }
  }, [collapsed, hydrated]);

  const toggleSection = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const normalizedQuery = filterQuery.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return sections;

    return sections
      .map((section) => {
        const sectionMatches = section.label
          .toLowerCase()
          .includes(normalizedQuery);
        const nextEntries: SidebarSection["entries"] = [];

        for (const entry of section.entries) {
          if (entry.type === "link") {
            if (
              sectionMatches ||
              entry.title.toLowerCase().includes(normalizedQuery) ||
              entry.slugPath.toLowerCase().includes(normalizedQuery)
            ) {
              nextEntries.push(entry);
            }
          } else {
            const groupMatches = entry.label
              .toLowerCase()
              .includes(normalizedQuery);
            const matchedItems = entry.items.filter(
              (item) =>
                sectionMatches ||
                groupMatches ||
                item.title.toLowerCase().includes(normalizedQuery) ||
                item.slugPath.toLowerCase().includes(normalizedQuery),
            );
            if (matchedItems.length > 0) {
              nextEntries.push({ ...entry, items: matchedItems });
            }
          }
        }

        return { ...section, entries: nextEntries };
      })
      .filter((section) => section.entries.length > 0);
  }, [sections, normalizedQuery]);

  const forceOpen = Boolean(normalizedQuery);

  return (
    <>
      <Link
        href={`/docs/${siteConfig.defaultSlug}`}
        onClick={onNavigate}
        className="flex w-full items-center gap-2 px-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        <BrandLogo />
        <span className="text-title-3-semibold text-text-primary">
          {siteConfig.name}
        </span>
        <span className="ms-auto rounded-sm bg-background-tertiary-default px-1.5 py-0.5 text-[10px] leading-4 font-semibold tracking-wide text-text-secondary uppercase">
          {siteConfig.version}
        </span>
      </Link>

      <SidebarQuickSearch
        value={filterQuery}
        onChange={setFilterQuery}
        onOpenCommandPalette={onOpenSearch}
      />

      <nav
        aria-label="文档导航"
        className="docs-scrollbar -mr-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pe-1"
      >
        {filteredSections.length > 0 ? (
          filteredSections.map((section) => {
            const isOpen = forceOpen || !collapsed.has(section.id);

            return (
              <div key={section.id} className="flex flex-col gap-0.5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  disabled={forceOpen}
                  onClick={() => toggleSection(section.id)}
                  className={cx(
                    "flex w-full items-center justify-between rounded-md px-2.5 pt-2 pb-1 text-caption-1-semibold tracking-wide text-text-tertiary uppercase transition-colors duration-150 ease hover:bg-background-secondary-hover outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring",
                    forceOpen ? "cursor-default" : "cursor-pointer",
                  )}
                >
                  <span className="-translate-y-px">{section.label}</span>
                  <RiArrowDownSLine
                    aria-hidden="true"
                    className={cx(
                      "size-4 shrink-0 -translate-y-px transition-transform duration-300 ease-in-out",
                      !isOpen && "-rotate-90",
                    )}
                  />
                </button>

                {/* 1:1 BoardUI smooth 300ms CSS Grid height + opacity collapse */}
                <div
                  aria-hidden={!isOpen}
                  className={cx(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "pointer-events-none grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="relative flex flex-col gap-0.5">
                      {section.entries.map((entry, idx) =>
                        entry.type === "link" ? (
                          <SidebarLinkRow
                            key={entry.href}
                            item={entry}
                            active={pathname === entry.href}
                            last={
                              idx === section.entries.length - 1 ||
                              section.entries[idx + 1]?.type === "group"
                            }
                            tabIndex={isOpen ? undefined : -1}
                            onNavigate={onNavigate}
                          />
                        ) : (
                          <SidebarGroupBlock
                            key={entry.id}
                            group={entry}
                            pathname={pathname}
                            open={isOpen}
                            onNavigate={onNavigate}
                          />
                        ),
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-1 px-4 text-center">
            <p className="text-body-medium text-text-primary">
              未找到匹配文档
            </p>
            <button
              type="button"
              onClick={onOpenSearch}
              className="cursor-pointer text-caption-1-medium text-accent-500 hover:underline"
            >
              按 ⌘K 搜全文与章节
            </button>
          </div>
        )}
      </nav>
    </>
  );
}

export function DocsSidebar({
  sections,
  onOpenSearch,
  collapsed = false,
}: {
  sections: SidebarSection[];
  onOpenSearch: () => void;
  collapsed?: boolean;
}) {
  return (
    <div
      aria-hidden={collapsed}
      className={cx(
        "hidden shrink-0 lg:block transition-[width] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        collapsed ? "w-0 overflow-hidden" : "w-[284px]",
      )}
    >
      <aside
        className={cx(
          "sticky top-3 m-3 flex h-[calc(100vh-24px)] w-[260px] flex-col gap-3 overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default p-3 shadow-sidebar transition-[opacity,transform,filter] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          collapsed
            ? "pointer-events-none -translate-x-6 opacity-0 blur-[2px]"
            : "translate-x-0 opacity-100 blur-0",
        )}
      >
        <SidebarInner sections={sections} onOpenSearch={onOpenSearch} />
      </aside>
    </div>
  );
}
