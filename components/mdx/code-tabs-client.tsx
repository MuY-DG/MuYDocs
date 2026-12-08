"use client";

import { useState } from "react";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { CodeCopyButton } from "@/components/mdx/code-copy-button";
import { CliCommandLine, PrismCode } from "@/components/mdx/prism-code";

export interface CodeTabItem {
  label: string;
  lang: string;
  code: string;
}

/**
 * 1:1 BoardUI TabbedCodeBlock / CliCommandBlock:
 * - Official BoardUI `SegmentedControl` with smooth sliding white pill
 * - Single-line bash commands use pink/purple `CliCommandLine` in an `h-14` bar
 * - Multi-line snippets animate every line with 18ms staggered blur-in via `motion`
 */
export function CodeTabsClient({ items }: { items: CodeTabItem[] }) {
  const [selectedLabel, setSelectedLabel] = useState(items[0]?.label ?? "");
  const [hasSwitched, setHasSwitched] = useState(false);

  const current = items.find((i) => i.label === selectedLabel) ?? items[0];
  if (!current) return null;

  const trimmed = current.code.replace(/\n$/, "");
  const isSingleLineCli =
    !trimmed.includes("\n") &&
    ["bash", "sh", "shell", "zsh"].includes(current.lang.toLowerCase());

  return (
    <div
      className={
        isSingleLineCli
          ? "my-4 flex w-full max-w-[760px] flex-col gap-0 rounded-2xl bg-background-secondary-default p-1"
          : "my-4 flex w-full max-w-[820px] flex-col gap-0 rounded-2xl bg-background-secondary-default p-1"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <SegmentedControl
          aria-label="切换代码示例"
          className="dark:bg-transparent"
          selectedKeys={new Set([current.label])}
          onSelectionChange={(keys) => {
            const first = [...keys][0];
            if (typeof first === "string" && first !== selectedLabel) {
              setSelectedLabel(first);
              setHasSwitched(true);
            }
          }}
        >
          {items.map((item) => (
            <SegmentedControlItem key={item.label} id={item.label}>
              {item.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>

        <div className="pe-1">
          <CodeCopyButton code={trimmed} />
        </div>
      </div>

      <div className="p-1">
        {isSingleLineCli ? (
          <div className="docs-code-surface flex h-14 items-center overflow-x-auto rounded-xl bg-docs-code-background px-5 py-3">
            <CliCommandLine key={current.label} command={trimmed} />
          </div>
        ) : (
          <div className="docs-code-surface docs-scrollbar max-h-[420px] overflow-auto rounded-xl bg-docs-code-background px-5 py-3">
            <PrismCode
              key={current.label}
              code={trimmed}
              language={current.lang}
              animate={hasSwitched}
            />
          </div>
        )}
      </div>
    </div>
  );
}
