import Link from "next/link";
import type { ReactNode } from "react";
import {
  RiArrowRightUpLine,
  RiBookOpenLine,
  RiCodeSSlashLine,
  RiCompass3Line,
  RiContrast2Line,
  RiFontSize,
  RiLayoutMasonryLine,
  RiPaletteLine,
  RiSearchEyeLine,
  RiShieldCheckLine,
  RiSparkling2Line,
  RiStackLine,
} from "@remixicon/react";
import { cx } from "@/utils/cx";

const ICON_MAP = {
  code: RiCodeSSlashLine,
  palette: RiPaletteLine,
  typography: RiFontSize,
  layout: RiLayoutMasonryLine,
  search: RiSearchEyeLine,
  spark: RiSparkling2Line,
  book: RiBookOpenLine,
  stack: RiStackLine,
  compass: RiCompass3Line,
  theme: RiContrast2Line,
  shield: RiShieldCheckLine,
} as const;

export type FeatureIconName = keyof typeof ICON_MAP;

/**
 * 1:1 BoardUI nested tray card grid (`rounded-[32px] p-1.5` outer + `rounded-[26px] p-5` inner).
 */
export function CardGrid({
  cols = 2,
  children,
}: {
  cols?: 2 | 3;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "docs-card-block my-4 grid w-full max-w-[820px] gap-1.5 rounded-[32px] bg-background-secondary-default p-1.5 dark:bg-background-primary-default",
        cols === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2",
      )}
    >
      {children}
    </div>
  );
}

export function FeatureCard({
  icon = "stack",
  title,
  description,
  href,
  badge,
}: {
  icon?: FeatureIconName;
  title: string;
  description: string;
  href?: string;
  badge?: string;
}) {
  const Icon = ICON_MAP[icon] ?? RiStackLine;

  const inner = (
    <>
      <div className="flex items-center justify-between gap-2">
        <Icon
          className="size-5 shrink-0 text-accent-600 dark:text-accent-400"
          aria-hidden="true"
        />
        <div className="flex items-center gap-1.5">
          {badge && (
            <span className="rounded-sm bg-badge-new-background px-1.5 py-0.5 text-[10px] leading-4 font-semibold tracking-wide text-badge-new-text uppercase">
              {badge}
            </span>
          )}
          {href && (
            <RiArrowRightUpLine
              className="size-4 text-text-tertiary transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-text-primary"
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-body-semibold text-text-primary">{title}</h3>
        <p className="text-body-regular text-text-secondary">{description}</p>
      </div>
    </>
  );

  const cardClass =
    "group flex flex-col gap-3 rounded-[26px] bg-background-primary-default p-5 shadow-xs transition-colors duration-150 dark:bg-background-secondary-default";

  if (href) {
    return (
      <Link
        href={href}
        className={cx(
          cardClass,
          "button-press-motion hover:bg-background-primary-hover dark:hover:bg-background-secondary-hover outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        )}
      >
        {inner}
      </Link>
    );
  }

  return <div className={cardClass}>{inner}</div>;
}
