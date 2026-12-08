"use client";

import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { cx } from "@/utils/cx";

/**
 * Whisper-quiet vertical edge collapse handle:
 * - At rest: a subtle, translucent slim vertical bar (barely visible, non-intrusive)
 * - On proximity hover/focus (generous invisible hit zone): softly materializes
 *   into a crisp slim pill with border, shadow, and directional chevron.
 */
export function EdgeCollapseHandle({
  side,
  collapsed,
  onClick,
  className,
}: {
  side: "left" | "right";
  collapsed: boolean;
  onClick: () => void;
  className?: string;
}) {
  // Direction the arrow points:
  // Left sidebar open -> points left (<) to collapse; collapsed -> points right (>) to expand
  // Right TOC open -> points right (>) to collapse; collapsed -> points left (<) to expand
  const pointsLeft =
    (side === "left" && !collapsed) || (side === "right" && collapsed);

  const label =
    side === "left"
      ? collapsed
        ? "展开左侧导航栏"
        : "收起左侧导航栏"
      : collapsed
        ? "展开右侧目录"
        : "收起右侧目录";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={!collapsed}
      aria-label={label}
      title={label}
      className={cx(
        "group/edge flex h-28 w-8 cursor-pointer items-center justify-center outline-none",
        className,
      )}
    >
      <span
        className={cx(
          "relative flex items-center justify-center rounded-full transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          // Resting state: whisper-quiet subtle vertical hairline pill
          "h-9 w-[5px] border border-transparent bg-foreground-icon-quaternary/45 opacity-45",
          // Hover / focus state: gently reveals a refined translucent pill + chevron
          "group-hover/edge:h-11 group-hover/edge:w-[22px] group-hover/edge:border-border-button-default/90 group-hover/edge:bg-background-primary-default/92 group-hover/edge:opacity-100 group-hover/edge:shadow-xs group-hover/edge:backdrop-blur-sm",
          "group-focus-visible/edge:h-11 group-focus-visible/edge:w-[22px] group-focus-visible/edge:border-border-button-default group-focus-visible/edge:bg-background-primary-default group-focus-visible/edge:opacity-100 group-focus-visible/edge:ring-2 group-focus-visible/edge:ring-border-focus-ring",
          "group-active/edge:scale-95",
        )}
      >
        {pointsLeft ? (
          <RiArrowLeftSLine
            aria-hidden="true"
            className="size-3.5 shrink-0 scale-75 text-foreground-icon-secondary opacity-0 transition-all duration-200 ease-out group-hover/edge:scale-100 group-hover/edge:opacity-100 group-focus-visible/edge:scale-100 group-focus-visible/edge:opacity-100"
          />
        ) : (
          <RiArrowRightSLine
            aria-hidden="true"
            className="size-3.5 shrink-0 scale-75 text-foreground-icon-secondary opacity-0 transition-all duration-200 ease-out group-hover/edge:scale-100 group-hover/edge:opacity-100 group-focus-visible/edge:scale-100 group-focus-visible/edge:opacity-100"
          />
        )}
      </span>
    </button>
  );
}
