"use client";

import { useState, type ReactNode } from "react";
import { RiCheckLine, RiCloseLine, RiFileCopyLine } from "@remixicon/react";
import { cx } from "@/utils/cx";

export interface ColorTokenItem {
  name: string;
  cssVar: string;
  utility: string;
  description?: string;
}

/**
 * 1:1 BoardUI inline FileChip pill (`border-[1.5px] border-docs-file-chip-border bg-docs-file-chip-background`).
 */
export function FileChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg border-[1.5px] border-docs-file-chip-border bg-docs-file-chip-background px-1.5 py-0.5 font-mono text-[13.5px] leading-5 text-docs-file-chip-foreground">
      {children}
    </span>
  );
}

/**
 * 1:1 BoardUI `#color` accent strip preview card from `boardui.com/zh-hans/getting-started`.
 */
export function AccentStrip({
  caption = "accent-100 … accent-700 · text-text-primary · bg-background-secondary-default · border-separator-border",
}: {
  caption?: string;
}) {
  const shades = [
    { label: "accent-100", cls: "bg-accent-100" },
    { label: "accent-200", cls: "bg-accent-200" },
    { label: "accent-300", cls: "bg-accent-300" },
    { label: "accent-400", cls: "bg-accent-400" },
    { label: "accent-500", cls: "bg-accent-500" },
    { label: "accent-600", cls: "bg-accent-600" },
    { label: "accent-700", cls: "bg-accent-700" },
  ];
  const [copied, setCopied] = useState<string | null>(null);

  return (
    <div className="docs-card-block my-4 flex w-full max-w-[820px] flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-5 dark:border-separator-border dark:bg-background-secondary-default">
      <div className="flex gap-1.5">
        {shades.map((s) => (
          <button
            key={s.label}
            type="button"
            title={`点击复制 ${s.cls}`}
            onClick={() => {
              navigator.clipboard?.writeText(s.cls).then(() => {
                setCopied(s.cls);
                window.setTimeout(() => setCopied(null), 1300);
              });
            }}
            className={cx(
              "h-9 flex-1 cursor-pointer rounded-lg button-press-motion transition-transform outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
              s.cls,
            )}
          />
        ))}
      </div>
      <p className="font-mono text-[12px] text-text-tertiary">
        {copied ? `已复制 ${copied}` : caption}
      </p>
    </div>
  );
}

/**
 * Interactive semantic color token swatch grid using BoardUI's nested tray geometry.
 * Every tile renders live with `var(--color-...)` so dark/light toggles update immediately.
 */
export function TokenSwatches({ items }: { items: ColorTokenItem[] }) {
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  const handleCopy = async (token: string) => {
    try {
      await navigator.clipboard.writeText(token);
      setCopiedVar(token);
      window.setTimeout(() => setCopiedVar(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="docs-card-block my-4 grid w-full max-w-[820px] gap-1.5 rounded-[32px] bg-background-secondary-default p-1.5 sm:grid-cols-2 lg:grid-cols-3 dark:bg-background-primary-default">
      {items.map((item) => {
        const isCopied = copiedVar === item.utility;
        return (
          <button
            key={item.cssVar}
            type="button"
            onClick={() => handleCopy(item.utility)}
            className="group flex cursor-pointer flex-col gap-3 rounded-[26px] bg-background-primary-default p-3.5 text-start shadow-xs button-press-motion transition-colors duration-150 hover:bg-background-primary-hover dark:bg-background-secondary-default dark:hover:bg-background-secondary-hover outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <div
              className="h-14 w-full rounded-xl border border-border-button-default/80"
              style={{ backgroundColor: `var(${item.cssVar})` }}
            />
            <div className="flex flex-col gap-1 px-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-body-semibold text-text-primary">
                  {item.name}
                </span>
                <span className="relative inline-flex size-4 shrink-0 items-center justify-center text-foreground-icon-secondary">
                  <RiFileCopyLine
                    aria-hidden="true"
                    className={cx(
                      "absolute size-3.5 transition-all duration-200 ease-out",
                      isCopied
                        ? "scale-75 opacity-0 blur-[2px]"
                        : "scale-100 opacity-60 blur-0 group-hover:opacity-100",
                    )}
                  />
                  <RiCheckLine
                    aria-hidden="true"
                    className={cx(
                      "absolute size-3.5 text-text-primary transition-all duration-200 ease-out",
                      isCopied
                        ? "scale-100 opacity-100 blur-0"
                        : "scale-75 opacity-0 blur-[2px]",
                    )}
                  />
                </span>
              </div>
              <code className="truncate font-mono text-[12.5px] text-docs-file-chip-foreground">
                {item.utility}
              </code>
              {item.description && (
                <span className="line-clamp-2 text-caption-1-regular text-text-tertiary">
                  {item.description}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

export interface TypeScaleItem {
  name: string;
  utility: string;
  specs: string;
  sample?: string;
}

const TYPOGRAPHY_CLASS_WHITELIST: Record<string, string> = {
  "text-display-3-semibold": "text-display-3-semibold",
  "text-title-1-medium": "text-title-1-medium",
  "text-title-2-medium": "text-title-2-medium",
  "text-title-3-semibold": "text-title-3-semibold",
  "text-title-3-medium": "text-title-3-medium",
  "text-headline-medium": "text-headline-medium",
  "text-headline-regular": "text-headline-regular",
  "text-headline-semibold": "text-headline-semibold",
  "text-body-semibold": "text-body-semibold",
  "text-body-medium": "text-body-medium",
  "text-body-regular": "text-body-regular",
  "text-caption-1-semibold": "text-caption-1-semibold",
  "text-caption-1-medium": "text-caption-1-medium",
  "text-caption-1-regular": "text-caption-1-regular",
  "text-caption-2-semibold": "text-caption-2-semibold",
};

/**
 * 1:1 BoardUI `#typography` specimen card with crisp `border-t border-separator-border` rows.
 */
export function TypographyScale({ items }: { items: TypeScaleItem[] }) {
  return (
    <div className="docs-card-block my-4 flex w-full max-w-[820px] flex-col rounded-2xl border border-border-button-default bg-background-primary-default px-5 py-2 dark:border-separator-border dark:bg-background-secondary-default">
      {items.map((item, idx) => {
        const typeClass =
          TYPOGRAPHY_CLASS_WHITELIST[item.utility] ?? "text-body-regular";
        return (
          <div
            key={item.utility}
            className={cx(
              "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5 py-3.5",
              idx > 0 && "border-t border-separator-border",
            )}
          >
            <span className={cx(typeClass, "text-text-primary")}>
              {item.sample ?? "让数据与文档井然有序。"}
            </span>
            <span className="flex items-center gap-2.5 font-mono text-[12px] text-text-tertiary">
              <span className="text-text-secondary">{item.utility}</span>
              <span>·</span>
              <span>{item.specs}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

export interface TokenTableRow {
  token: string;
  value: string;
  usage: string;
}

export function TokenTable({
  rows,
  columns = ["Token / 配置项", "默认值 / 映射", "说明"],
}: {
  rows: TokenTableRow[];
  columns?: [string, string, string];
}) {
  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default dark:border-separator-border dark:bg-background-secondary-default">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-start">
          <thead>
            <tr className="border-b border-separator-border bg-background-secondary-default/70 dark:bg-background-tertiary-default/40">
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-4 py-2.5 text-start text-caption-1-semibold text-text-tertiary uppercase"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-separator-border">
            {rows.map((row) => (
              <tr
                key={row.token}
                className="transition-colors hover:bg-background-secondary-default/45"
              >
                <td className="px-4 py-3 align-top">
                  <code className="rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-[13px] text-text-primary dark:bg-background-tertiary-default">
                    {row.token}
                  </code>
                </td>
                <td className="px-4 py-3 align-top font-mono text-[13px] text-text-secondary">
                  {row.value}
                </td>
                <td className="px-4 py-3 align-top text-body-regular text-text-secondary">
                  {row.usage}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DoDont({
  doTitle = "推荐做法（Do）",
  dontTitle = "避免做法（Don't）",
  doItems,
  dontItems,
}: {
  doTitle?: string;
  dontTitle?: string;
  doItems: string[];
  dontItems: string[];
}) {
  return (
    <div className="docs-card-block my-4 grid w-full max-w-[820px] gap-1.5 rounded-[32px] bg-background-secondary-default p-1.5 sm:grid-cols-2 dark:bg-background-primary-default">
      <div className="flex flex-col gap-3 rounded-[26px] bg-background-primary-default p-5 shadow-xs dark:bg-background-secondary-default">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full bg-status-lime-background text-status-lime-text">
            <RiCheckLine className="size-4" aria-hidden="true" />
          </span>
          <h4 className="text-body-semibold text-text-primary">{doTitle}</h4>
        </div>
        <ul className="flex flex-col gap-2">
          {doItems.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-body-regular text-text-secondary"
            >
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-status-lime-text" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3 rounded-[26px] bg-background-primary-default p-5 shadow-xs dark:bg-background-secondary-default">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full bg-status-rose-background text-status-rose-text">
            <RiCloseLine className="size-4" aria-hidden="true" />
          </span>
          <h4 className="text-body-semibold text-text-primary">{dontTitle}</h4>
        </div>
        <ul className="flex flex-col gap-2">
          {dontItems.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-body-regular text-text-secondary"
            >
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-status-rose-text" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SurfaceElevationDemo() {
  return (
    <div className="docs-card-block my-4 w-full max-w-[820px] rounded-[32px] border border-border-button-default bg-background-full p-5 dark:border-separator-border">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-caption-1-semibold text-text-tertiary uppercase">
          Layer 0 · 画布层 (bg-background-full)
        </span>
        <span className="font-mono text-[12px] text-text-tertiary">
          Light #FFFFFF / Dark #121212
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[24px] bg-background-secondary-default p-3">
          <p className="mb-2.5 px-1 text-caption-1-semibold text-text-tertiary">
            Layer 1 · 托盘/侧栏层 (bg-background-secondary-default)
          </p>
          <div className="flex flex-col gap-2 rounded-[18px] bg-background-primary-default p-4 shadow-card">
            <span className="text-body-semibold text-text-primary">
              Layer 2 · 内容卡片 (bg-background-primary-default)
            </span>
            <span className="text-caption-1-regular text-text-secondary">
              通过外层托盘{" "}
              <code className="rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-[12px] text-text-primary">
                rounded-[32px] p-1.5
              </code>{" "}
              与内层{" "}
              <code className="rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-[12px] text-text-primary">
                rounded-[26px]
              </code>{" "}
              形成同心圆角与柔和深度。
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-border-button-white bg-background-secondary-default p-4 shadow-sidebar">
          <div className="flex flex-col gap-1.5">
            <span className="text-body-semibold text-text-primary">
              Floating Rail · 悬浮侧栏投影
            </span>
            <span className="flex flex-wrap items-center gap-1 text-caption-1-regular text-text-secondary">
              <code className="rounded-md bg-background-primary-default px-1.5 py-0.5 font-mono text-[12px] text-text-primary">
                rounded-3xl
              </code>
              +
              <code className="rounded-md bg-background-primary-default px-1.5 py-0.5 font-mono text-[12px] text-text-primary">
                border-border-button-white
              </code>
              +
              <code className="rounded-md bg-background-primary-default px-1.5 py-0.5 font-mono text-[12px] text-text-primary">
                shadow-sidebar
              </code>
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-full bg-background-tertiary-default px-3 py-1.5">
            <span className="text-caption-1-medium text-text-secondary">
              Layer 3 · 控件槽位 (bg-background-tertiary-default)
            </span>
            <span className="rounded-full bg-kbd-background px-1.5 py-0.5 text-caption-2-semibold text-kbd-foreground">
              ⌘K
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
