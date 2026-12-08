import Link from "next/link";
import { isValidElement, type ComponentPropsWithoutRef, type ReactElement } from "react";
import { RiLink } from "@remixicon/react";
import { CodeBlock } from "@/components/mdx/code-block";
import { CodeTabs } from "@/components/mdx/code-tabs";
import { Callout } from "@/components/mdx/callout";
import { CardGrid, FeatureCard } from "@/components/mdx/cards";
import { Step, Steps } from "@/components/mdx/steps";
import {
  AccentStrip,
  DoDont,
  FileChip,
  SurfaceElevationDemo,
  TokenSwatches,
  TokenTable,
  TypographyScale,
} from "@/components/mdx/design-system-blocks";
import { cx } from "@/utils/cx";

interface CodeChildProps {
  className?: string;
  children?: string;
  "data-meta"?: string;
}

function parseTitleFromMeta(meta?: string): string | undefined {
  if (!meta) return undefined;
  const match =
    meta.match(/(?:title|filename)=["']([^"']+)["']/) ??
    meta.match(/(?:title|filename)=([^\s]+)/);
  return match?.[1];
}

function MdxPre({ children }: ComponentPropsWithoutRef<"pre">) {
  if (isValidElement(children)) {
    const codeEl = children as ReactElement<CodeChildProps>;
    const className = codeEl.props.className ?? "";
    const langMatch = className.match(/language-([\w-]+)/);
    const lang = langMatch?.[1] ?? "text";
    const title = parseTitleFromMeta(codeEl.props["data-meta"]);
    const rawCode =
      typeof codeEl.props.children === "string"
        ? codeEl.props.children
        : String(codeEl.props.children ?? "");

    return <CodeBlock code={rawCode} lang={lang} title={title} />;
  }

  return (
    <pre className="my-4 overflow-x-auto rounded-xl bg-docs-code-background px-5 py-3 font-mono text-[14px] leading-5">
      {children}
    </pre>
  );
}

/**
 * 1:1 BoardUI typography & prose component mapping:
 * Clean open vertical rhythm (pt-10 sections without heavy horizontal rules),
 * BoardUI composite text utilities, semantic accent links, and crisp inline code.
 */
export const mdxComponents = {
  // Custom technical & design-system MDX blocks
  Callout,
  CardGrid,
  FeatureCard,
  Steps,
  Step,
  CodeTabs,
  AccentStrip,
  FileChip,
  TokenSwatches,
  TypographyScale,
  TokenTable,
  DoDont,
  SurfaceElevationDemo,

  h2: ({
    id,
    children,
    className,
    ...props
  }: ComponentPropsWithoutRef<"h2">) => (
    <h2
      id={id}
      className={cx(
        "group mt-10 mb-3 scroll-mt-14 text-title-2-medium text-text-primary first:mt-6",
        className,
      )}
      {...props}
    >
      <span className="inline-flex items-center gap-2">
        {children}
        {id && (
          <a
            href={`#${id}`}
            aria-label="复制章节链接"
            className="inline-flex size-6 items-center justify-center rounded-md text-text-tertiary opacity-0 transition-opacity duration-150 group-hover:opacity-100 hover:bg-background-secondary-hover hover:text-text-primary"
          >
            <RiLink className="size-4" aria-hidden="true" />
          </a>
        )}
      </span>
    </h2>
  ),

  h3: ({
    id,
    children,
    className,
    ...props
  }: ComponentPropsWithoutRef<"h3">) => (
    <h3
      id={id}
      className={cx(
        "group mt-7 mb-2 scroll-mt-14 text-title-3-medium text-text-primary",
        className,
      )}
      {...props}
    >
      <span className="inline-flex items-center gap-1.5">
        {children}
        {id && (
          <a
            href={`#${id}`}
            aria-label="复制小节链接"
            className="inline-flex size-5 items-center justify-center rounded-md text-text-tertiary opacity-0 transition-opacity duration-150 group-hover:opacity-100 hover:bg-background-secondary-hover hover:text-text-primary"
          >
            <RiLink className="size-3.5" aria-hidden="true" />
          </a>
        )}
      </span>
    </h3>
  ),

  h4: ({ className, ...props }: ComponentPropsWithoutRef<"h4">) => (
    <h4
      className={cx("mt-5 mb-1.5 text-body-semibold text-text-primary", className)}
      {...props}
    />
  ),

  p: ({ className, ...props }: ComponentPropsWithoutRef<"p">) => (
    <p
      className={cx(
        "my-2 text-body-regular leading-6 text-text-secondary",
        className,
      )}
      {...props}
    />
  ),

  a: ({ href = "", className, ...props }: ComponentPropsWithoutRef<"a">) => {
    const isExternal = /^https?:\/\//.test(href);
    const linkClass = cx(
      "text-accent-500 transition-colors hover:underline underline-offset-4",
      className,
    );

    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className={linkClass}
          {...props}
        />
      );
    }

    return <Link href={href} className={linkClass} {...props} />;
  },

  ul: ({ className, ...props }: ComponentPropsWithoutRef<"ul">) => (
    <ul
      className={cx(
        "my-3 flex list-disc flex-col gap-1.5 ps-5 text-body-regular leading-6 text-text-secondary marker:text-text-tertiary",
        className,
      )}
      {...props}
    />
  ),

  ol: ({ className, ...props }: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className={cx(
        "my-3 flex list-decimal flex-col gap-1.5 ps-5 text-body-regular leading-6 text-text-secondary marker:text-text-tertiary",
        className,
      )}
      {...props}
    />
  ),

  li: ({ className, ...props }: ComponentPropsWithoutRef<"li">) => (
    <li className={cx("ps-0.5", className)} {...props} />
  ),

  strong: ({ className, ...props }: ComponentPropsWithoutRef<"strong">) => (
    <strong className={cx("font-medium text-text-primary", className)} {...props} />
  ),

  blockquote: ({
    className,
    ...props
  }: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className={cx(
        "my-4 rounded-e-xl border-s-2 border-border-button-hover bg-background-secondary-default/60 py-2.5 ps-4 pe-4 text-body-regular text-text-secondary [&>p]:my-0",
        className,
      )}
      {...props}
    />
  ),

  hr: ({ className, ...props }: ComponentPropsWithoutRef<"hr">) => (
    <hr
      className={cx("my-8 border-separator-border", className)}
      {...props}
    />
  ),

  code: ({ className, ...props }: ComponentPropsWithoutRef<"code">) => (
    <code
      className={cx(
        "rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-[13px] text-text-primary",
        className,
      )}
      {...props}
    />
  ),

  pre: MdxPre,

  table: ({ className, ...props }: ComponentPropsWithoutRef<"table">) => (
    <div className="my-4 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default dark:border-separator-border dark:bg-background-secondary-default">
      <div className="overflow-x-auto">
        <table
          className={cx("w-full border-collapse text-start", className)}
          {...props}
        />
      </div>
    </div>
  ),

  thead: ({ className, ...props }: ComponentPropsWithoutRef<"thead">) => (
    <thead
      className={cx(
        "border-b border-separator-border bg-background-secondary-default/70 dark:bg-background-tertiary-default/40",
        className,
      )}
      {...props}
    />
  ),

  tr: ({ className, ...props }: ComponentPropsWithoutRef<"tr">) => (
    <tr
      className={cx(
        "border-b border-separator-border last:border-b-0 transition-colors hover:bg-background-secondary-default/45",
        className,
      )}
      {...props}
    />
  ),

  th: ({ className, ...props }: ComponentPropsWithoutRef<"th">) => (
    <th
      className={cx(
        "px-4 py-2.5 text-start text-caption-1-semibold text-text-tertiary uppercase",
        className,
      )}
      {...props}
    />
  ),

  td: ({ className, ...props }: ComponentPropsWithoutRef<"td">) => (
    <td
      className={cx(
        "px-4 py-3 align-top text-body-regular text-text-secondary",
        className,
      )}
      {...props}
    />
  ),
};
