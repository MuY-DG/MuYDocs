"use client";

import { useState } from "react";
import {
  RiArrowDownSLine,
  RiArrowRightUpLine,
  RiCheckLine,
  RiFileCopyLine,
  RiMarkdownLine,
  RiSparklingLine,
} from "@remixicon/react";
import {
  Dropdown,
  DropdownDivider,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { cx } from "@/utils/cx";

function CopyCheckIcon({ copied }: { copied: boolean }) {
  return (
    <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
      <RiFileCopyLine
        aria-hidden="true"
        className={cx(
          "absolute size-5 text-foreground-icon-secondary transition-all duration-200 ease-out",
          copied
            ? "scale-75 opacity-0 blur-[2px]"
            : "scale-100 opacity-100 blur-0",
        )}
      />
      <RiCheckLine
        aria-hidden="true"
        className={cx(
          "absolute size-5 text-foreground-icon-secondary transition-all duration-200 ease-out",
          copied
            ? "scale-100 opacity-100 blur-0"
            : "scale-75 opacity-0 blur-[2px]",
        )}
      />
    </span>
  );
}

/**
 * 1:1 BoardUI CopyForAi / DocsPageCopy split button powered by BoardUI's
 * official non-modal Dropdown with 150ms fade + scale-95 + blur-2px motion.
 */
export function CopyPageButton({
  title,
  slugPath,
  markdown,
}: {
  title: string;
  slugPath: string;
  markdown: string;
}) {
  const [copiedAction, setCopiedAction] = useState<
    "page" | "markdown" | "prompt" | null
  >(null);
  const [isOpen, setIsOpen] = useState(false);

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  const runCopy = (
    action: "page" | "markdown" | "prompt",
    text: string,
    closeMenu = false,
  ) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedAction(action);
      window.setTimeout(() => setCopiedAction(null), 1600);
      if (closeMenu) {
        window.setTimeout(() => setIsOpen(false), 550);
      }
    });
  };

  const buildAiPrompt = () =>
    [
      `请阅读以下「${title}」文档内容，并基于其中的规范回答后续问题：`,
      "",
      markdown,
    ].join("\n");

  const pageCopied = copiedAction === "page";

  return (
    <div className="flex shrink-0 items-stretch">
      <button
        type="button"
        onClick={() => runCopy("page", markdown)}
        className="inline-flex cursor-pointer items-center justify-center gap-0.5 rounded-s-2lg border border-e-0 border-border-button-default bg-background-primary-default p-2 shadow-xs button-press-motion transition-colors hover:bg-background-primary-hover outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        <CopyCheckIcon copied={pageCopied} />
        <span className="px-1 text-body-medium whitespace-nowrap text-text-primary">
          {pageCopied ? "已复制" : "复制页面"}
        </span>
      </button>

      <Dropdown isOpen={isOpen} onOpenChange={setIsOpen}>
        <DropdownTrigger
          aria-label="复制 AI 选项"
          className="inline-flex cursor-pointer items-center justify-center rounded-e-2lg border border-border-button-default bg-background-primary-default px-1.5 shadow-xs transition-colors hover:bg-background-primary-hover outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <RiArrowDownSLine
            aria-hidden="true"
            className={cx(
              "size-5 shrink-0 text-foreground-icon-secondary transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          />
        </DropdownTrigger>

        <DropdownPopover
          aria-label="复制页面选项"
          placement="bottom end"
          variant="compact"
          className="w-[244px]"
        >
          <DropdownItem
            onSelect={() => runCopy("markdown", markdown, true)}
          >
            <span className="flex items-center gap-2">
              {copiedAction === "markdown" ? (
                <RiCheckLine
                  className="size-4 shrink-0 text-foreground-icon-secondary"
                  aria-hidden="true"
                />
              ) : (
                <RiMarkdownLine
                  className="size-4 shrink-0 text-foreground-icon-secondary"
                  aria-hidden="true"
                />
              )}
              <span className="text-body-medium text-text-primary">
                {copiedAction === "markdown" ? "已复制 Markdown" : "复制 Markdown"}
              </span>
            </span>
          </DropdownItem>

          <DropdownItem
            onSelect={() => runCopy("prompt", buildAiPrompt(), true)}
          >
            <span className="flex items-center gap-2">
              {copiedAction === "prompt" ? (
                <RiCheckLine
                  className="size-4 shrink-0 text-foreground-icon-secondary"
                  aria-hidden="true"
                />
              ) : (
                <RiSparklingLine
                  className="size-4 shrink-0 text-foreground-icon-secondary"
                  aria-hidden="true"
                />
              )}
              <span className="text-body-medium text-text-primary">
                {copiedAction === "prompt" ? "已复制提示词" : "复制给 AI（带上下文）"}
              </span>
            </span>
          </DropdownItem>

          <DropdownDivider />

          <DropdownItem
            onSelect={() => {
              window.open(
                `${basePath}/api/raw/${slugPath}`,
                "_blank",
                "noopener,noreferrer",
              );
              setIsOpen(false);
            }}
          >
            <span className="flex w-full items-center gap-2">
              <RiFileCopyLine
                className="size-4 shrink-0 text-foreground-icon-secondary"
                aria-hidden="true"
              />
              <span className="text-body-medium text-text-primary">
                查看原始 Markdown
              </span>
              <RiArrowRightUpLine
                className="ms-auto size-3.5 shrink-0 text-foreground-icon-quaternary"
                aria-hidden="true"
              />
            </span>
          </DropdownItem>

          <DropdownItem
            onSelect={() => {
              window.open(
                `${basePath}/llms.txt`,
                "_blank",
                "noopener,noreferrer",
              );
              setIsOpen(false);
            }}
          >
            <span className="flex w-full items-center gap-2">
              <RiSparklingLine
                className="size-4 shrink-0 text-foreground-icon-secondary"
                aria-hidden="true"
              />
              <span className="text-body-medium text-text-primary">
                打开 llms.txt 索引
              </span>
              <RiArrowRightUpLine
                className="ms-auto size-3.5 shrink-0 text-foreground-icon-quaternary"
                aria-hidden="true"
              />
            </span>
          </DropdownItem>
        </DropdownPopover>
      </Dropdown>
    </div>
  );
}
