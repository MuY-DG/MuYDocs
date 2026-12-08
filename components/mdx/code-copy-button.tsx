"use client";

import { useState } from "react";
import { RiCheckLine, RiFileCopyLine } from "@remixicon/react";
import { cx } from "@/utils/cx";

/**
 * 1:1 BoardUI compact code copy button (`size-7 rounded-2lg hover:bg-background-primary-hover`)
 * with 200ms scale + opacity + blur-2px icon crossfade.
 */
export function CodeCopyButton({
  code,
  className,
}: {
  code: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "已复制代码" : "复制代码"}
      title={copied ? "已复制" : "复制代码"}
      className={cx(
        "relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-2lg transition-colors duration-150 hover:bg-background-primary-hover outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        className,
      )}
    >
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
    </button>
  );
}
