"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  RiCloseLine,
  RiGithubFill,
  RiMenuLine,
  RiSearchLine,
} from "@remixicon/react";
import { siteConfig } from "@/config/site";
import type { SearchRecord, SidebarSection } from "@/lib/docs";
import { BrandLogo } from "@/components/docs/brand-logo";
import {
  DocsLayoutProvider,
  useDocsLayout,
} from "@/components/docs/docs-layout-context";
import { DocsSidebar, SidebarInner } from "@/components/docs/docs-sidebar";
import { EdgeCollapseHandle } from "@/components/docs/edge-collapse-handle";
import { FloatingThemeDock } from "@/components/docs/floating-theme-dock";
import { SearchDialog } from "@/components/docs/search-dialog";
import { ThemeToggle } from "@/components/docs/theme-toggle";
import { cx } from "@/utils/cx";

function DocsShellInner({
  sections,
  searchRecords,
  children,
}: {
  sections: SidebarSection[];
  searchRecords: SearchRecord[];
  children: ReactNode;
}) {
  const { sidebarCollapsed, toggleSidebar } = useDocsLayout();
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background-full lg:flex-row">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border-button-default bg-background-full/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="打开文档导航"
            className="flex size-9 cursor-pointer items-center justify-center rounded-2lg text-foreground-icon-secondary hover:bg-background-secondary-hover hover:text-text-primary"
          >
            <RiMenuLine className="size-5" />
          </button>
          <Link
            href={`/docs/${siteConfig.defaultSlug}`}
            className="flex items-center gap-2"
          >
            <BrandLogo className="size-5" />
            <span className="text-body-semibold text-text-primary">
              {siteConfig.name}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="快速搜索"
            className="flex size-9 cursor-pointer items-center justify-center rounded-2lg text-foreground-icon-secondary hover:bg-background-secondary-hover hover:text-text-primary"
          >
            <RiSearchLine className="size-5" />
          </button>
          <ThemeToggle />
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub 仓库"
            className="flex size-9 items-center justify-center rounded-2lg text-foreground-icon-secondary hover:bg-background-secondary-hover hover:text-text-primary"
          >
            <RiGithubFill className="size-5" />
          </a>
        </div>
      </div>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/35 backdrop-blur-[2px] lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="relative m-2.5 flex h-[calc(100vh-20px)] w-[280px] max-w-[85vw] flex-col gap-3 overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default p-3 shadow-sidebar"
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="关闭导航"
              className="absolute top-3 end-3 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-background-tertiary-default text-foreground-icon-secondary hover:text-text-primary"
            >
              <RiCloseLine className="size-4" />
            </button>
            <SidebarInner
              sections={sections}
              onOpenSearch={() => {
                setDrawerOpen(false);
                setSearchOpen(true);
              }}
              onNavigate={() => setDrawerOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Desktop floating rounded sidebar (smoothly collapsible leftward) */}
      <DocsSidebar
        sections={sections}
        collapsed={sidebarCollapsed}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Left whisper-quiet vertically-centered edge handle */}
      <div
        className={cx(
          "fixed top-1/2 z-40 hidden -translate-y-1/2 lg:flex transition-[inset-inline-start] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          sidebarCollapsed ? "start-0.5" : "start-[272px]",
        )}
      >
        <EdgeCollapseHandle
          side="left"
          collapsed={sidebarCollapsed}
          onClick={toggleSidebar}
        />
      </div>

      {/* Main + Right TOC viewport */}
      <div className="min-w-0 flex-1">{children}</div>

      {/* Global Command Palette Search */}
      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        records={searchRecords}
      />

      {/* 1:1 BoardUI Bottom-Right Floating Accent + Theme Dock */}
      <FloatingThemeDock />
    </div>
  );
}

export function DocsShell({
  sections,
  searchRecords,
  children,
}: {
  sections: SidebarSection[];
  searchRecords: SearchRecord[];
  children: ReactNode;
}) {
  return (
    <DocsLayoutProvider>
      <DocsShellInner sections={sections} searchRecords={searchRecords}>
        {children}
      </DocsShellInner>
    </DocsLayoutProvider>
  );
}
