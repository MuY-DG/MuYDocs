import type { ReactNode } from "react";
import {
  RiAlertLine,
  RiErrorWarningLine,
  RiInformationLine,
  RiLightbulbLine,
} from "@remixicon/react";
import { cx } from "@/utils/cx";

type CalloutType = "info" | "tip" | "warning" | "danger";

const CALLOUT_STYLES: Record<
  CalloutType,
  {
    badge: string;
    icon: typeof RiInformationLine;
    defaultTitle: string;
  }
> = {
  info: {
    badge: "bg-status-blue-background text-status-blue-text",
    icon: RiInformationLine,
    defaultTitle: "说明",
  },
  tip: {
    badge: "bg-status-lime-background text-status-lime-text",
    icon: RiLightbulbLine,
    defaultTitle: "建议",
  },
  warning: {
    badge: "bg-status-yellow-background text-status-yellow-text",
    icon: RiAlertLine,
    defaultTitle: "注意",
  },
  danger: {
    badge: "bg-status-rose-background text-status-rose-text",
    icon: RiErrorWarningLine,
    defaultTitle: "重要警告",
  },
};

export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}) {
  const cfg = CALLOUT_STYLES[type];
  const Icon = cfg.icon;

  return (
    <div className="my-5 w-full max-w-[820px] rounded-2xl border border-border-button-default bg-background-secondary-default/75 p-4 dark:bg-background-secondary-default/55">
      <div className="flex items-start gap-3">
        <span
          className={cx(
            "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg",
            cfg.badge,
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-body-semibold text-text-primary">
            {title ?? cfg.defaultTitle}
          </p>
          <div className="text-body-regular text-text-secondary [&>p]:my-0 [&>p+p]:mt-2">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
