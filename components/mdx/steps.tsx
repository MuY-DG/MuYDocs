import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { cx } from "@/utils/cx";

/**
 * 1:1 BoardUI `InstallStep` vertical timeline:
 * - Square `size-8 rounded-2lg` bordered badge with `shadow-xs`
 * - Vertical `w-px flex-1 bg-docs-install-rail` connecting rail
 * - `text-headline-medium text-text-primary` step label
 */
export function Steps({ children }: { children: ReactNode }) {
  const list = Children.toArray(children).filter(Boolean);

  return (
    <ol className="my-5 flex flex-col">
      {list.map((child, idx) => {
        if (isValidElement<{ stepNumber?: number; isLast?: boolean }>(child)) {
          return cloneElement(
            child as ReactElement<{ stepNumber?: number; isLast?: boolean }>,
            {
              stepNumber: idx + 1,
              isLast: idx === list.length - 1,
            },
          );
        }
        return child;
      })}
    </ol>
  );
}

export function Step({
  title,
  stepNumber = 1,
  isLast = false,
  children,
}: {
  title: string;
  stepNumber?: number;
  isLast?: boolean;
  children: ReactNode;
}) {
  return (
    <li className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-2lg border border-border-button-default bg-background-primary-default text-body-medium text-text-primary shadow-xs">
          {stepNumber}
        </div>
        {!isLast && <div className="w-px flex-1 bg-docs-install-rail" />}
      </div>

      <div
        className={cx(
          "flex min-w-0 flex-1 flex-col gap-3",
          isLast ? "pb-0" : "pb-8",
        )}
      >
        <div className="flex min-h-8 flex-wrap items-center gap-1.5 pt-1 text-headline-medium text-text-primary">
          {title}
        </div>
        <div className="text-body-regular text-text-secondary [&>p]:my-0 [&>p+p]:mt-2">
          {children}
        </div>
      </div>
    </li>
  );
}
