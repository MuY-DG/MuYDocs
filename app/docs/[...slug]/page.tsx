import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RiGithubFill } from "@remixicon/react";
import { siteConfig } from "@/config/site";
import { getAllDocSlugs, getDocBySlug } from "@/lib/docs";
import { renderMdx } from "@/lib/mdx";
import { BrandLogo } from "@/components/docs/brand-logo";
import { CopyPageButton } from "@/components/docs/copy-page-button";
import { DocsArticleLayout } from "@/components/docs/docs-article-layout";
import { DocsPageMotion } from "@/components/docs/docs-page-motion";
import { DocsPager } from "@/components/docs/docs-pager";
import { ThemeToggle } from "@/components/docs/theme-toggle";

export function generateStaticParams() {
  return getAllDocSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) return {};
  return {
    title: doc.meta.title,
    description: doc.meta.description || siteConfig.description,
  };
}

function BreadcrumbChevron() {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className="size-3 shrink-0 text-text-tertiary rtl:rotate-180"
    >
      <path
        d="M4.5 3L7.14645 5.64645C7.34171 5.84171 7.34171 6.15829 7.14645 6.35355L4.5 9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) notFound();

  const mdxBody = await renderMdx(doc.content);

  return (
    <DocsArticleLayout toc={doc.toc}>
      {/* Exact boardui.com breadcrumb + header block (`gap-8`) */}
      <div className="flex flex-col gap-8">
        <div className="flex w-full items-center justify-between gap-4">
          <nav
            aria-label="文档"
            className="flex min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <ol className="flex items-center gap-2.5 px-1">
              <li className="flex items-center">
                <Link
                  href={`/docs/${siteConfig.defaultSlug}`}
                  className="-mx-1 flex items-center gap-1.5 rounded-md px-1 py-0.5 text-caption-1-medium whitespace-nowrap text-text-tertiary transition-colors duration-150 ease outline-none hover:bg-background-primary-hover hover:text-text-secondary focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <BrandLogo className="size-4" />
                  <span>{siteConfig.name}</span>
                </Link>
              </li>
              <BreadcrumbChevron />
              <li className="flex items-center text-caption-1-medium whitespace-nowrap text-text-tertiary">
                {doc.meta.sectionLabel}
              </li>
              {doc.meta.groupLabel && (
                <>
                  <BreadcrumbChevron />
                  <li className="flex items-center text-caption-1-medium whitespace-nowrap text-text-tertiary">
                    {doc.meta.groupLabel}
                  </li>
                </>
              )}
              <BreadcrumbChevron />
              <li
                aria-current="page"
                className="flex items-center text-caption-1-medium whitespace-nowrap text-text-secondary"
              >
                {doc.meta.title}
              </li>
            </ol>
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <ThemeToggle />
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="flex size-9 items-center justify-center rounded-2lg text-foreground-icon-secondary button-press-motion transition-colors duration-150 ease hover:bg-background-secondary-hover hover:text-foreground-icon-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <RiGithubFill className="size-5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <h1 className="min-w-0 text-title-1-medium text-text-primary">
                {doc.meta.title}
              </h1>
              {doc.meta.badge && (
                <span className="inline-flex items-center rounded-sm bg-badge-new-background px-1.5 py-0.5 text-[11px] leading-4 font-semibold tracking-wide text-badge-new-text uppercase">
                  {doc.meta.badge}
                </span>
              )}
            </div>
            <CopyPageButton
              title={doc.meta.title}
              slugPath={doc.meta.slugPath}
              markdown={doc.markdown}
            />
          </div>

          {doc.meta.description && (
            <p className="text-headline-medium text-text-secondary">
              {doc.meta.description}
            </p>
          )}
        </header>
      </div>

      {/* Rendered MDX Content with subtle 220ms blur-rise transition */}
      <DocsPageMotion>
        <article className="docs-article flex min-w-0 flex-col">
          {mdxBody}
        </article>

        <DocsPager prev={doc.prev} next={doc.next} />
      </DocsPageMotion>
    </DocsArticleLayout>
  );
}
